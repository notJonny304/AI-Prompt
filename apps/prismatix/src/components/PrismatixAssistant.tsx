import { useEffect,useRef,useState } from 'react';
import { useLocation,useNavigate } from '@tanstack/react-router';
import { Bot,ChevronDown,Loader2,Send,Sparkles,X,Play,CheckCircle2,ClipboardList } from 'lucide-react';
import { toast } from 'sonner';
import { prismatixAssistant } from '../functions/prismatixAssistant.functions';
import { aiCreate } from '../functions/aiCreate.functions';
import { aiCreative } from '../functions/aiCreative.functions';
import { aiGenerateSite } from '../functions/aiGenerateSite.functions';
import { generateFreeImage } from '../lib/freeImage';
import { drive,KINDS,useDrive,loadData,saveSiteToDrive,type Kind } from '../lib/drive';
import { buildScene,type AiPlan } from '../studio/aiBuild';
import { pickLook,inferFontStyle } from '../studio/aiStyle';
import { newDoc } from '../docs/store';
import { TOOLS } from '../lib/toolsList';
import { aiGenerateAnimation } from '../functions/aiGenerateAnimation.functions';

type Message={role:'user'|'assistant';text:string};
type ToolOperation={op:'set'|'add'|'remove';path:string;value?:unknown};
type Action={type:'create_project'|'open_project'|'rename_project'|'duplicate_project'|'delete_project'|'create_studio_project'|'update_studio_project'|'create_ai_asset'|'open_tool'|'create_animation'|'edit_tool_project';projectId?:string;toolId?:string;kind?:Kind|'doc';assetKind?:'image'|'brand'|'svg'|'critic'|'director'|'website';name?:string;prompt?:string;count?:number;tone?:string;append?:boolean;operations?:ToolOperation[]};
type Plan={status:'questions'|'ready';kind?:'slides'|'poster'|'video'|'doc';title?:string;brief?:string;count?:number;tone?:string;outline?:string[]};
const START:Message={role:'assistant',text:'Hi! I’m Prismatix Agent. I can find and work with your projects, create Studio content, and help plan larger projects. Switch on Plan Mode when you want to approve a plan before anything is created.'};
const readProjectContent=(id:string,kind:string)=>{
 try{
  let value:unknown=localStorage.getItem('pmx-proj:'+id);
  if(!value&&kind==='doc'){const docs=JSON.parse(localStorage.getItem('pmx-docs')||'[]') as Array<{id:string;title:string;html:string}>;value=docs.find(x=>x.id===id)||null;}
  if(!value)return '';
  let parsed:unknown=value;
  if(typeof value==='string'){try{parsed=JSON.parse(value);}catch{return value.slice(0,12000);}}
  const parts:string[]=[];
  const walk=(v:unknown,path:string,depth:number)=>{
   if(parts.join(' ').length>48000||depth>7||v==null)return;
   if(typeof v==='string'){
    if(v.startsWith('data:')||(v.length>20000&&(v.startsWith('http://')||v.startsWith('https://'))))return;
    parts.push(path+': '+v.slice(0,5000));return;
   }
   if(typeof v==='number'||typeof v==='boolean'){parts.push(path+': '+String(v));return;}
   if(Array.isArray(v)){v.slice(0,120).forEach((item,i)=>walk(item,path+'['+i+']',depth+1));return;}
   if(typeof v==='object')Object.entries(v as Record<string,unknown>).forEach(([key,item])=>walk(item,path?path+'.'+key:key,depth+1));
  };
  walk(parsed,'',0);return parts.join('\\n').slice(0,50000);
 }catch{return '';}
};
const pointerParts=(path:string)=>path.split('/').slice(1).map(x=>x.replace(/~1/g,'/').replace(/~0/g,'~'));
const applyToolOperations=(root:Record<string,unknown>,operations:ToolOperation[])=>{
 const apply=(target:unknown,parts:string[],op:ToolOperation)=>{
  if(!parts.length)throw new Error('An edit path is required.');
  let parent=target as Record<string,unknown>|unknown[];
  for(const part of parts.slice(0,-1)){
   if(parent==null||typeof parent!=='object'||!(part in parent))throw new Error('Could not find edit path segment: '+part);
   parent=(parent as Record<string,unknown>)[part] as Record<string,unknown>|unknown[];
  }
  const key=parts[parts.length-1];
  if(parent==null||typeof parent!=='object')throw new Error('The edit target is not an object or array.');
  if(op.op==='add'){
   const list=(parent as Record<string,unknown>)[key];
   if(!Array.isArray(list))throw new Error('Add operations must target an existing array.');
   list.push(op.value);return;
  }
  if(op.op==='remove'){
   if(Array.isArray(parent)){const index=Number(key);if(!Number.isInteger(index)||index<0||index>=parent.length)throw new Error('Invalid array index: '+key);parent.splice(index,1);}
   else {if(!(key in parent))throw new Error('Could not find property: '+key);delete (parent as Record<string,unknown>)[key];}
   return;
  }
  (parent as Record<string,unknown>)[key]=op.value;
 };
 for(const op of operations){
  const parts=pointerParts(op.path);
  if(parts[0]==='state'&&parts[1]==='storage'&&parts.length>=3){
   const key=parts[2],storage=(root.state as {storage?:Record<string,string>}|undefined)?.storage;
   if(!storage||typeof storage[key]!=='string')throw new Error('The saved tool data for '+key+' is unavailable.');
   let parsed:unknown;try{parsed=JSON.parse(storage[key]);}catch{throw new Error('The saved tool data for '+key+' is not editable JSON.');}
   apply(parsed,parts.slice(3),op);storage[key]=JSON.stringify(parsed);
  }else apply(root,parts,op);
 }
};
export default function PrismatixAssistant(){
 const loc=useLocation(),nav=useNavigate(),projects=useDrive();
 const [open,setOpen]=useState(false),[messages,setMessages]=useState<Message[]>([START]),[input,setInput]=useState(''),[busy,setBusy]=useState(false),[pending,setPending]=useState<Action|null>(null),[done,setDone]=useState(false),[planMode,setPlanMode]=useState(false),[plan,setPlan]=useState<Plan|null>(null);
 const end=useRef<HTMLDivElement>(null),context='Page: '+loc.pathname+'; query: '+JSON.stringify(loc.search);
 useEffect(()=>{end.current?.scrollIntoView({behavior:'smooth'});},[messages,open,pending,plan]);
 const catalog=()=>projects.map(p=>({id:p.id,name:p.name,kind:p.kind,updated:p.updated,content:readProjectContent(p.id,p.kind)}));
 const send=async(value=input,forcePlan=planMode)=>{
  const prompt=value.trim();if(!prompt||busy)return;
  const history=messages.slice(-16);setMessages(m=>[...m,{role:'user',text:prompt}]);setInput('');setBusy(true);setPending(null);setDone(false);
  try{
   const r=await prismatixAssistant({data:{message:prompt,context,mode:forcePlan?'plan':'agent',history,projects:catalog(),tools:TOOLS.filter(t=>!t.wip).map(t=>({id:t.id,name:t.name,description:t.desc}))}});
   setMessages(m=>[...m,{role:'assistant',text:r.reply}]);
   if(forcePlan){setPlan(r.plan as Plan|null);setPending(r.action as Action|null);}
   else setPending(r.action as Action|null);
  }catch(e){toast.error(e instanceof Error?e.message:'Prismatix Agent could not respond.');}finally{setBusy(false);}
 };
 const saveAgentDocument=(title:string,html:string)=>{
  const d={...newDoc('Blank'),id:Math.random().toString(36).slice(2,10),title,html,updated:Date.now()};
  const existing=JSON.parse(localStorage.getItem('pmx-docs')||'[]') as typeof d[];
  localStorage.setItem('pmx-docs',JSON.stringify([d,...existing]));drive.adopt(d.id,'doc',d.title);
  toast.success('Created '+d.title);void nav({href:'/studio/docs?p='+d.id});
 };
 const createAiAsset=async(a:Action)=>{
  if(!a.assetKind||!a.prompt)throw new Error('Describe the AI asset you want.');
  if(a.assetKind==='website'){
   const result=await aiGenerateSite({data:{prompt:a.prompt}});
   const id=saveSiteToDrive('agent-'+Date.now(),a.name||'AI Website',result.html);
   toast.success('Created '+(a.name||'AI Website'));await nav({href:'/site?p='+id});return;
  }
  if(a.assetKind==='image'){
   const result=await generateFreeImage({prompt:a.prompt,style:a.tone||'Any',aspect:'1:1'});
   const src=result.images[0];if(!src)throw new Error('The image generator returned no image.');
   saveAgentDocument(a.name||'AI Image · '+a.prompt.slice(0,48),'<h1>'+ (a.name||'AI generated image') +'</h1><p>'+a.prompt.replace(/</g,'&lt;')+'</p><img src="'+src+'" alt="AI generated artwork" />');return;
  }
  const mode=a.assetKind==='brand'?'brand':a.assetKind==='svg'?'svg':a.assetKind==='critic'?'critic':'director';
  const result=await aiCreative({data:{mode,prompt:a.prompt,context:'Created by Prismatix Agent for the user. Save the complete output in a document.'}});
  if(mode==='svg'){
   const uri='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(result.output);
   saveAgentDocument(a.name||'AI SVG Illustration','<h1>'+ (a.name||'AI SVG Illustration') +'</h1><img src="'+uri+'" alt="AI-generated vector illustration" /><pre><code>'+result.output.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</code></pre>');return;
  }
  const escaped=result.output.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  saveAgentDocument(a.name||({brand:'AI Brand Kit',critic:'AI Design Critique',director:'Creative Direction Plan'}[mode]),'<h1>'+({brand:'AI Brand Kit',critic:'AI Design Critique',director:'Creative Direction Plan'}[mode])+'</h1><pre>'+escaped+'</pre>');
 };
 const createStudio=async(a:Action)=>{
  if(a.type==='create_ai_asset'){await createAiAsset(a);return;}
  if(!a.kind||!a.prompt)throw new Error('The project brief is incomplete.');
  if(a.kind==='doc'){
   const res=await aiCreate({data:{kind:'doc',prompt:a.prompt,tone:a.tone||'',fontStyle:inferFontStyle(a.prompt,a.tone||''),count:600}});
   const parsed=JSON.parse(res.json) as {title:string;html:string};
   const d={...newDoc('Blank'),id:Math.random().toString(36).slice(2,10),title:a.name||parsed.title,html:parsed.html,updated:Date.now()};
   const existing=JSON.parse(localStorage.getItem('pmx-docs')||'[]') as typeof d[];
   localStorage.setItem('pmx-docs',JSON.stringify([d,...existing]));drive.adopt(d.id,'doc',d.title);
   toast.success('Created '+d.title);await nav({href:'/studio/docs?p='+d.id});return;
  }
  const kind=a.kind as 'slides'|'poster'|'video';
  const res=await aiCreate({data:{kind,prompt:a.prompt,tone:a.tone||'',fontStyle:inferFontStyle(a.prompt,a.tone||''),count:kind==='poster'?1:Math.max(4,Math.min(14,a.count||8))}});
  const p=JSON.parse(res.json) as AiPlan;
  if(!p.pages?.length)throw new Error('The AI did not return any usable pages.');
  const choices={colors:'',fonts:inferFontStyle(a.prompt,a.tone||''),background:'',motion:'',tone:a.tone||''};
  const look=pickLook(choices),size=kind==='poster'?{W:1200,H:1800}:{W:1600,H:900};
  const scenes=p.pages.map((pg,i)=>buildScene(p,pg,i,size.W,size.H,kind,look,{amount:'few',theme:''}));
  let data:unknown;
  if(kind==='slides')data={title:a.name||p.title,wide:true,slides:scenes,active:0};
  else if(kind==='video')data={title:a.name||p.title,size:'16:9',frames:scenes,active:0};
  else data={title:a.name||p.title,ratio:'2:3',cw:2,ch:3,scene:scenes[0]};
  const project=drive.create(kind,data,a.name||p.title);
  const path=kind==='slides'?'/studio/slides':kind==='video'?'/studio/video':'/studio/poster';
  toast.success('Created '+project.name);await nav({href:path+'?p='+project.id});
 };
 const updateStudio=async(a:Action)=>{
  const project=projects.find(x=>x.id===a.projectId);
  if(!project)throw new Error('I could not find the project to update.');
  const kind=(a.kind||project.kind) as 'slides'|'poster'|'video'|'doc'|'animation';
  if(!a.prompt)throw new Error('The update brief is missing.');
  if(kind==='doc'){
   const result=await aiCreate({data:{kind:'doc',prompt:a.prompt,existingContent:readProjectContent(project.id,project.kind),tone:a.tone||'',fontStyle:inferFontStyle(a.prompt,a.tone||''),count:600}});
   const parsed=JSON.parse(result.json) as {title:string;html:string};
   const docs=JSON.parse(localStorage.getItem('pmx-docs')||'[]') as Array<{id:string;title:string;html:string;updated:number}>;
   const current=docs.find(d=>d.id===project.id);if(!current)throw new Error('The document content is unavailable.');
   const next=docs.map(d=>d.id===project.id?{...d,title:a.name||d.title,html:a.append?d.html+'\\n'+parsed.html:parsed.html,updated:Date.now()}:d);
   localStorage.setItem('pmx-docs',JSON.stringify(next));drive.rename(project.id,a.name||current.title);toast.success('Updated '+(a.name||current.title));window.location.reload();return;
  }
  if(kind==='animation'){
   const current=loadData<Record<string,unknown>>(project.id);if(!current)throw new Error('The saved animation content is unavailable.');
   const generated=await aiGenerateAnimation({data:{prompt:a.prompt,existingPlan:readProjectContent(project.id,project.kind),style:'Match the existing animation',mood:a.tone||'Cinematic',palette:'Preserve or improve existing palette',complexity:10,motion:'Follow the requested changes',aspect:'16:9',duration:10,seed:String(Date.now())}});
   const plan=generated.plan,base={x:0,y:0,rot:0,scale:1,opacity:1,blur:0,skew:0,radius:16};
   const layers=plan.objects.map((o,i)=>{const shape=o.shape==='text'?'text':['ring','orb'].includes(o.shape)?'circle':['star','polygon'].includes(o.shape)?'star':'rect';const x=(o.x-.5)*520,y=(o.y-.5)*320;const p0={...base,x,y,rot:o.rotation*57.3,scale:.72,opacity:.72};const p1={...base,x:x+Math.cos(o.phase)*80*o.speed,y:y+Math.sin(o.phase)*60*o.speed,rot:o.rotation*57.3+180,scale:1.12,opacity:1};const p2={...base,x:x-Math.cos(o.phase)*65*o.speed,y:y-Math.sin(o.phase)*45*o.speed,rot:o.rotation*57.3+360,scale:.88,opacity:.82};return{id:Math.random().toString(36).slice(2,8),name:o.label||shape+' '+(i+1),shape,color:o.color||plan.palette[i%plan.palette.length]||'#8b7bff',w:Math.max(28,o.size),h:Math.max(28,o.size),text:o.label||'Prismatix',visible:true,keys:[{t:0,p:p0,ease:'easeInOut'},{t:.5,p:p1,ease:'easeInOut'},{t:1,p:p2,ease:'easeInOut'}]};});
   const next={...current,title:a.name||String(current.title||plan.title),layers,bg:plan.background||current.bg};
   localStorage.setItem('pmx-proj:'+project.id,JSON.stringify(next));drive.touch(project.id,String(next.title));toast.success('Updated '+String(next.title));window.location.reload();return;
  }
  if(!['slides','poster','video'].includes(kind))throw new Error('AI updates currently support slides, posters, videos, documents and animations.');
  const result=await aiCreate({data:{kind,prompt:a.prompt,existingContent:readProjectContent(project.id,project.kind),tone:a.tone||'',fontStyle:inferFontStyle(a.prompt,a.tone||''),count:kind==='poster'?1:Math.max(4,Math.min(14,a.count||6))}});
  const generated=JSON.parse(result.json) as AiPlan;
  if(!generated.pages?.length)throw new Error('The AI did not return usable content.');
  const look=pickLook({colors:'',fonts:inferFontStyle(a.prompt,a.tone||''),background:'',motion:'',tone:a.tone||''});
  const size=kind==='poster'?{W:1200,H:1800}:{W:1600,H:900};
  const scenes=generated.pages.map((pg,i)=>buildScene(generated,pg,i,size.W,size.H,kind,look,{amount:'few',theme:''}));
  const current=loadData<Record<string,unknown>>(project.id);if(!current)throw new Error('The saved project content is unavailable.');
  let next:Record<string,unknown>;
  if(kind==='slides'){
   const oldSlides=Array.isArray(current.slides)?current.slides:[];
   next={...current,title:a.name||String(current.title||generated.title),slides:a.append?[...oldSlides,...scenes]:scenes,active:a.append?oldSlides.length:0};
  }else if(kind==='video'){
   const oldFrames=Array.isArray(current.frames)?current.frames:[];
   next={...current,title:a.name||String(current.title||generated.title),frames:a.append?[...oldFrames,...scenes]:scenes,active:a.append?oldFrames.length:0};
  }else next={...current,title:a.name||String(current.title||generated.title),scene:scenes[0]};
  localStorage.setItem('pmx-proj:'+project.id,JSON.stringify(next));drive.touch(project.id,String(next.title));
  toast.success('Updated '+String(next.title));window.location.reload();
 };
 const createAnimation=async(a:Action)=>{
  if(!a.prompt?.trim())throw new Error('Describe the animation you want.');
  const generated=await aiGenerateAnimation({data:{prompt:a.prompt,style:'Abstract 3D',mood:'Cinematic',palette:'AI-selected',complexity:10,motion:'Let AI decide',aspect:'16:9',duration:10,seed:String(Date.now())}});
  const plan=generated.plan;
  const base={x:0,y:0,rot:0,scale:1,opacity:1,blur:0,skew:0,radius:16};
  const layers=plan.objects.map((o,i)=>{
   const shape=o.shape==='text'?'text':['ring','orb'].includes(o.shape)?'circle':['star','polygon'].includes(o.shape)?'star':'rect';
   const x=(o.x-.5)*520,y=(o.y-.5)*320;
   const p0={...base,x,y,rot:o.rotation*57.3,scale:.72,opacity:.72};
   const p1={...base,x:x+Math.cos(o.phase)*80*o.speed,y:y+Math.sin(o.phase)*60*o.speed,rot:o.rotation*57.3+180,scale:1.12,opacity:1};
   const p2={...base,x:x-Math.cos(o.phase)*65*o.speed,y:y-Math.sin(o.phase)*45*o.speed,rot:o.rotation*57.3+360,scale:.88,opacity:.82};
   return {id:Math.random().toString(36).slice(2,8),name:o.label||shape+' '+(i+1),shape,color:o.color||plan.palette[i%plan.palette.length]||'#8b7bff',w:Math.max(28,o.size),h:Math.max(28,o.size),text:o.label||'Prismatix',visible:true,keys:[{t:0,p:p0,ease:'easeInOut'},{t:.5,p:p1,ease:'easeInOut'},{t:1,p:p2,ease:'easeInOut'}]};
  });
  const title=a.name||plan.title||'AI Motion Animation';
  const project=drive.create('animation',{title,layers,dur:Math.max(3,Math.min(30,10)),bg:plan.background||'#0b0b12',trail:false,loop:true,alt:false},title);
  toast.success('Created editable animation: '+project.name);
  await nav({href:'/tools/animator?p='+project.id});
 };
 const run=async(actionOverride?:Action)=>{
  const a=actionOverride||pending;if(!a||busy)return;
  if(a.type==='update_studio_project'){
   setBusy(true);try{await updateStudio(a);setDone(true);}catch(e){toast.error(e instanceof Error?e.message:'Could not update project.');}finally{setBusy(false);}return;
  }
  if(a.type==='create_animation'){
   setBusy(true);try{await createAnimation(a);setDone(true);}catch(e){toast.error(e instanceof Error?e.message:'Could not create animation.');}finally{setBusy(false);}return;
  }
  if(a.type==='edit_tool_project'){
   const project=projects.find(x=>x.id===a.projectId&&x.kind==='tool');
   if(!project)return toast.error('I could not match a saved tool project.');
   if(!a.operations?.length)return toast.error('The agent did not provide any concrete tool edits.');
   if(a.operations.some(x=>x.op==='remove')&&!window.confirm('Remove the selected item(s) from “'+project.name+'”?'))return;
   setBusy(true);try{
    const raw=localStorage.getItem('pmx-proj:'+project.id);if(!raw)throw new Error('Saved tool project data is unavailable.');
    const current=JSON.parse(raw) as Record<string,unknown>;applyToolOperations(current,a.operations);
    localStorage.setItem('pmx-proj:'+project.id,JSON.stringify(current));
    if(a.name?.trim())drive.rename(project.id,a.name.trim());
    drive.touch(project.id,a.name?.trim()||project.name);toast.success('Updated '+(a.name?.trim()||project.name));setDone(true);
    let toolId=String(current.toolId||'');if(!toolId)throw new Error('Updated project, but its tool identifier is missing.');
    await nav({href:'/tools/'+toolId+'?p='+project.id});window.location.reload();
   }catch(e){toast.error(e instanceof Error?e.message:'Could not edit the tool project.');}finally{setBusy(false);}return;
  }
  if(a.type==='open_tool'){
   const tool=TOOLS.find(t=>t.id===a.toolId&&!t.wip);if(!tool)return toast.error('I could not find that available Studio tool.');
   setDone(true);await nav({href:'/tools/'+tool.id});return;
  }
  if(a.type==='create_studio_project'||a.type==='create_ai_asset'){
   setBusy(true);try{await createStudio(a);setDone(true);}catch(e){toast.error(e instanceof Error?e.message:'Could not create project.');}finally{setBusy(false);}return;
  }
  if(a.type==='create_project'){if(!a.kind)return toast.error('Choose a project type.');const p=drive.create(a.kind,undefined,a.name||KINDS[a.kind].fallback);setDone(true);const path=a.kind==='animation'?'/tools/animator':a.kind==='frame-animation'?'/tools/frame-animator':KINDS[a.kind].path;toast.success('Created '+p.name);void nav({href:path+'?p='+p.id});return;}
  const p=projects.find(x=>x.id===a.projectId);if(!p)return toast.error('I could not match that project. Ask me to find it by name or describe its contents.');
  if(a.type==='open_project'){setDone(true);const path=p.kind==='animation'?'/tools/animator':p.kind==='frame-animation'?'/tools/frame-animator':KINDS[p.kind].path;if(p.kind==='tool'){let toolId='interior-3d';try{toolId=JSON.parse(localStorage.getItem('pmx-proj:'+p.id)||'{}').toolId||toolId;}catch{}void nav({href:'/tools/'+toolId+'?p='+p.id});}else void nav({href:path+'?p='+p.id});return;}
  if(a.type==='delete_project'&&!window.confirm('Delete “'+p.name+'” permanently?'))return;
  if(a.type==='rename_project'){
   if(!a.name?.trim())return toast.error('New name is missing.');
   if(p.kind==='doc'){const docs=JSON.parse(localStorage.getItem('pmx-docs')||'[]') as Array<{id:string;title:string;updated:number}>;localStorage.setItem('pmx-docs',JSON.stringify(docs.map(d=>d.id===p.id?{...d,title:a.name!.trim(),updated:Date.now()}:d)));}
   drive.rename(p.id,a.name.trim());toast.success('Project renamed.');
  }
  if(a.type==='duplicate_project'){
   if(p.kind==='doc'){
    const docs=JSON.parse(localStorage.getItem('pmx-docs')||'[]') as Array<{id:string;title:string;updated:number;[key:string]:unknown}>;
    const source=docs.find(d=>d.id===p.id);
    if(!source)return toast.error('Document content is unavailable.');
    const id=Math.random().toString(36).slice(2,10),copy={...source,id,title:source.title+' (copy)',updated:Date.now()};
    localStorage.setItem('pmx-docs',JSON.stringify([copy,...docs]));drive.adopt(id,'doc',copy.title);toast.success('Created '+copy.title);
   }else{const copy=drive.duplicate(p.id);toast.success(copy?'Created '+copy.name:'Could not duplicate project.');}
  }
  if(a.type==='delete_project'){
   if(p.kind==='doc'){const docs=JSON.parse(localStorage.getItem('pmx-docs')||'[]') as Array<{id:string}>;localStorage.setItem('pmx-docs',JSON.stringify(docs.filter(d=>d.id!==p.id)));}
   drive.remove(p.id);toast.success('Project deleted.');
  }
  setDone(true);
 };
 const approvePlan=()=>{if(!plan||plan.status!=='ready'||!plan.kind)return;const a:Action={type:'create_studio_project',kind:plan.kind,name:plan.title,prompt:plan.brief,count:plan.count,tone:plan.tone};setPending(a);void run(a);};
 const label=pending?.type==='create_project'?'Create project':pending?.type==='create_studio_project'?'Generate '+(pending.kind||'project'):pending?.type==='create_ai_asset'?'Generate '+(pending.assetKind||'AI asset'):pending?.type==='create_animation'?'Create AI animation':pending?.type==='open_tool'?'Open Studio tool':pending?.type==='update_studio_project'?'Update project':pending?.type==='edit_tool_project'?'Edit tool project':pending?.type==='open_project'?'Open project':pending?.type==='rename_project'?'Rename project':pending?.type==='duplicate_project'?'Duplicate project':'Delete project';
 return <>{open&&<section className="fixed bottom-20 right-3 z-[70] flex h-[min(760px,84vh)] w-[min(460px,calc(100vw-24px))] flex-col overflow-hidden rounded-2xl border border-border bg-background/95 shadow-2xl backdrop-blur-xl sm:bottom-24 sm:right-6" aria-label="Prismatix AI agent">
 <header className="flex items-center gap-3 border-b border-border px-4 py-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/15 text-primary"><Sparkles size={18}/></span><div className="min-w-0 flex-1"><p className="text-sm font-semibold">Prismatix Agent</p><p className="text-[11px] text-muted-foreground">{projects.length} projects in workspace · {planMode?'Plan Mode':'Agent Mode'}</p></div><button onClick={()=>setOpen(false)} aria-label="Minimize" className="rounded-lg p-2 hover:bg-accent"><ChevronDown size={17}/></button><button onClick={()=>setOpen(false)} aria-label="Close" className="rounded-lg p-2 hover:bg-accent"><X size={16}/></button></header>
 <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2"><div className="flex items-center gap-2 text-xs"><ClipboardList size={14} className={planMode?'text-primary':'text-muted-foreground'}/><span className="font-medium">Plan Mode</span><span className="text-muted-foreground">Approve before creating</span></div><button onClick={()=>{setPlanMode(v=>!v);setPlan(null);setPending(null);}} className={'rounded-full border px-3 py-1 text-xs font-semibold '+(planMode?'border-primary bg-primary/10 text-primary':'border-border text-muted-foreground')}>{planMode?'On':'Off'}</button></div>
 <div className="flex-1 space-y-3 overflow-y-auto p-3">{messages.map((m,i)=><div key={i} className={m.role==='user'?'ml-8 rounded-2xl rounded-br-sm bg-primary px-3 py-2.5 text-sm text-primary-foreground':'mr-5 rounded-2xl rounded-bl-sm border border-border bg-card px-3 py-2.5 text-sm leading-relaxed'}>{m.text}</div>)}{busy&&<div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-3 text-xs text-muted-foreground"><Loader2 size={14} className="animate-spin"/> Working on your request…</div>}
 {plan&&<div className="rounded-xl border border-primary/30 bg-primary/[.06] p-3"><div className="flex items-center gap-2 text-xs font-semibold text-primary"><ClipboardList size={14}/>{plan.status==='ready'?'Proposed project plan':'Planning · more details needed'}</div>{plan.title&&<p className="mt-2 text-sm font-semibold">{plan.title}</p>}{plan.outline&&<ol className="mt-2 list-decimal space-y-1 pl-5 text-xs">{plan.outline.map((x,i)=><li key={i}>{x}</li>)}</ol>}{plan.status==='ready'?<button onClick={approvePlan} disabled={busy} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-50"><CheckCircle2 size={14}/>Approve plan & create</button>:<p className="mt-2 text-[11px] text-muted-foreground">Answer the questions above and I’ll refine the plan.</p>}</div>}
 {pending&&<div className="rounded-xl border border-primary/30 bg-primary/[.06] p-3"><div className="flex items-center gap-2 text-xs font-semibold text-primary"><Sparkles size={14}/> Action ready</div><p className="mt-1 text-sm font-medium">{label}</p>{pending.name&&<p className="text-xs text-muted-foreground">{pending.name}</p>}{pending.projectId&&<p className="text-xs text-muted-foreground">{projects.find(p=>p.id===pending.projectId)?.name||'Selected project'}</p>}<button onClick={()=>void run()} disabled={done||busy} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-60">{done?<CheckCircle2 size={14}/>:<Play size={13}/>} {done?'Completed':label}</button></div>}<div ref={end}/></div>
 <div className="border-t border-border p-3"><div className="mb-2 flex flex-wrap gap-1.5">{['Create a slideshow for my dog','Find my website project','Make a plan for a launch campaign'].map(x=><button key={x} onClick={()=>{if(x.startsWith('Make a plan')){setPlanMode(true);setPlan(null);void send(x,true);}else void send(x);}} disabled={busy} className="rounded-full border border-border px-2.5 py-1 text-[10px] text-muted-foreground hover:border-primary/50">{x}</button>)}</div><form onSubmit={e=>{e.preventDefault();void send();}} className="flex items-center gap-2 rounded-xl border border-border bg-card px-2"><input value={input} onChange={e=>setInput(e.target.value)} placeholder={planMode?'Describe what you want to plan…':'Ask Prismatix to create, find or edit…'} className="h-11 min-w-0 flex-1 bg-transparent px-2 text-sm outline-none"/><button disabled={!input.trim()||busy} aria-label="Send" className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground disabled:opacity-40"><Send size={15}/></button></form></div></section>}
 <button onClick={()=>setOpen(v=>!v)} aria-label={open?'Close Prismatix Agent':'Open Prismatix Agent'} title="Prismatix Agent" className="fixed bottom-4 right-4 z-[71] inline-flex h-12 items-center gap-2 rounded-full border border-primary/40 bg-background/90 px-4 text-sm font-semibold shadow-xl backdrop-blur transition hover:-translate-y-0.5 sm:bottom-6 sm:right-6"><span className="grid h-7 w-7 place-items-center rounded-full bg-primary text-primary-foreground"><Bot size={16}/></span><span>Prismatix Agent</span></button></>;
}