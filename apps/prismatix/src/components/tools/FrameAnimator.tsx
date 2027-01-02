import { useCallback, useEffect, useRef, useState } from 'react';
import { Brush, Eraser, Minus, Square, Circle, Plus, Copy, Trash2, Play, Pause, SkipBack, SkipForward, Download, Sparkles, Layers, Eye } from 'lucide-react';
import { toast } from 'sonner';
import ProjectVersionHistory from '../ProjectVersionHistory';
import AiAnimation, { type Plan } from './AiAnimation';
import { dataKey, drive, loadData, useProjectId } from '../../lib/drive';

type Tool = 'pen' | 'eraser' | 'line' | 'rect' | 'ellipse';
type Frame = { id: string; image: string };
const W = 800, H = 450;
const blank = () => { const c=document.createElement('canvas'); c.width=W; c.height=H; return c.toDataURL('image/png'); };
const uid = () => Math.random().toString(36).slice(2,10);
const svgUrl = (s:string) => 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);

function planFrames(plan:Plan, count=12): Frame[] {
  return Array.from({length:count},(_,fi)=>{
    const t=fi/count;
    const shapes=plan.objects.map((o,i)=>{
      const phase=t*Math.PI*2*o.speed+o.phase;
      let dx=0,dy=0;
      if(o.motion==='orbit'||o.motion==='spiral'){dx=Math.cos(phase)*.055;dy=Math.sin(phase)*.055;}
      else if(o.motion==='wave'){dx=Math.sin(phase*1.4)*.08;dy=Math.cos(phase*1.8+i)*.035;}
      else if(o.motion==='figure8'){dx=Math.sin(phase)*.07;dy=Math.sin(phase*2)*.04;}
      else if(o.motion==='sweep'){dx=Math.sin(phase)*.12;}
      else if(o.motion==='pulse'){dx=Math.sin(phase)*.012;dy=Math.cos(phase)*.012;}
      else {dx=Math.sin(phase+i)*.035;dy=Math.cos(phase*.8+i)*.035;}
      const x=(o.x+dx)*W,y=(o.y+dy)*H,s=o.size*(.82+.18*Math.sin(phase*1.2));
      const common=`fill="${o.color}" stroke="${o.accent}" stroke-width="3"`;
      if(o.shape==='ring') return `<circle cx="${x}" cy="${y}" r="${s*.42}" fill="none" stroke="${o.color}" stroke-width="8"/>`;
      if(o.shape==='line'||o.shape==='ribbon') return `<path d="M ${x-s} ${y} Q ${x} ${y-s*.7} ${x+s} ${y+s*.2}" fill="none" stroke="${o.color}" stroke-width="${o.shape==='ribbon'?Math.max(8,s*.16):4}" stroke-linecap="round"/>`;
      if(o.shape==='star') return `<polygon points="${Array.from({length:10},(_,j)=>{const a=j*Math.PI/5-Math.PI/2,r=j%2?s*.22:s*.5;return (x+Math.cos(a)*r)+','+(y+Math.sin(a)*r)}).join(' ')}" ${common}/>`;
      if(o.shape==='text') return `<text x="${x}" y="${y}" text-anchor="middle" font-size="${Math.max(18,s*.28)}" font-weight="800" fill="${o.color}">${(o.label||'').replace(/[<>&]/g,'')}</text>`;
      if(o.shape==='spiral'||o.shape==='blob') return `<path d="${Array.from({length:45},(_,j)=>{const a=j*.23+phase,r=o.shape==='spiral'?j/45*s*.5:s*(.34+.08*Math.sin(j*.7+phase));return (j?'L':'M')+(x+Math.cos(a)*r)+' '+(y+Math.sin(a)*r)}).join(' ')}" fill="${o.shape==='blob'?o.color:'none'}" ${o.shape==='spiral'?'stroke="'+o.color+'" stroke-width="5"':'/'} />`;
      return `<ellipse cx="${x}" cy="${y}" rx="${s*.5}" ry="${s*.38}" ${common}/>`;
    }).join('');
    return {id:uid(),image:svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${shapes}</svg>`)};
  });
}

export default function FrameAnimator(){
  const projectId=useProjectId('frame-animation');
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const previewRef=useRef<HTMLCanvasElement|null>(null);
  const drawing=useRef(false); const start=useRef<{x:number;y:number}|null>(null); const before=useRef<string>('');
  const [frames,setFrames]=useState<Frame[]>([{id:uid(),image:''}]);
  const [index,setIndex]=useState(0); const [tool,setTool]=useState<Tool>('pen');
  const [color,setColor]=useState('#ffffff'); const [size,setSize]=useState(6); const [background,setBackground]=useState('#161821');
  const [fps,setFps]=useState(12); const [onion,setOnion]=useState(true); const [playing,setPlaying]=useState(false);
  const [showAI,setShowAI]=useState(false); const [ready,setReady]=useState(false);
  const current=frames[index];
  const paint=useCallback((image:string,ghost?:string)=>{
    const c=canvasRef.current;if(!c)return;const ctx=c.getContext('2d');if(!ctx)return;
    ctx.clearRect(0,0,W,H);
    const draw=(src:string,alpha:number)=>{if(!src)return;const img=new Image();img.onload=()=>{ctx.globalAlpha=alpha;ctx.drawImage(img,0,0,W,H);ctx.globalAlpha=1;};img.src=src;};
    if(ghost)draw(ghost,.2);draw(image,1);
  },[background]);
  useEffect(()=>{if(!projectId)return;const d=loadData<{frames?:Frame[];fps?:number;background?:string}>(projectId);if(d?.frames?.length){setFrames(d.frames);setFps(d.fps??12);}if(d?.background)setBackground(d.background);setReady(true);},[projectId]);
  useEffect(()=>{if(!ready||!projectId)return;localStorage.setItem(dataKey(projectId),JSON.stringify({title:'Frame animation',frames,fps,background}));drive.touch(projectId,'Frame animation');},[ready,projectId,frames,fps,background]);
  useEffect(()=>{const prev=onion&&index>0?frames[index-1]?.image:'';paint(current?.image||'',prev);},[current,index,frames,onion,paint]);
  useEffect(()=>{if(!playing)return;const id=window.setInterval(()=>setIndex(i=>(i+1)%frames.length),1000/Math.max(1,fps));return()=>clearInterval(id);},[playing,fps,frames.length]);
  const point=(e:React.PointerEvent<HTMLCanvasElement>)=>{const r=e.currentTarget.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};};
  const commit=()=>{const c=canvasRef.current;if(!c)return;const image=c.toDataURL('image/png');setFrames(fs=>fs.map((f,i)=>i===index?{...f,image}:f));};
  const down=(e:React.PointerEvent<HTMLCanvasElement>)=>{if(playing)return;e.currentTarget.setPointerCapture(e.pointerId);const p=point(e);drawing.current=true;start.current=p;before.current=current?.image||'';previewRef.current=document.createElement('canvas');previewRef.current.width=W;previewRef.current.height=H;previewRef.current.getContext('2d')!.drawImage(e.currentTarget,0,0);const ctx=e.currentTarget.getContext('2d')!;ctx.globalAlpha=1;ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=size;ctx.strokeStyle=tool==='eraser'?'#161821':color;ctx.fillStyle=color;if(tool==='pen'||tool==='eraser'){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+.1,p.y+.1);ctx.stroke();}};
  const move=(e:React.PointerEvent<HTMLCanvasElement>)=>{if(!drawing.current||!start.current)return;const p=point(e),s=start.current,c=e.currentTarget;let ctx=c.getContext('2d')!;if(tool==='pen'||tool==='eraser'){ctx.strokeStyle=tool==='eraser'?'#161821':color;ctx.lineWidth=tool==='eraser'?size*3:size;ctx.lineTo(p.x,p.y);ctx.stroke();return;}ctx.clearRect(0,0,W,H);if(previewRef.current)ctx.drawImage(previewRef.current,0,0);ctx.strokeStyle=color;ctx.lineWidth=size;ctx.beginPath();if(tool==='line'){ctx.moveTo(s.x,s.y);ctx.lineTo(p.x,p.y);}else if(tool==='rect'){ctx.rect(s.x,s.y,p.x-s.x,p.y-s.y);}else ctx.ellipse((s.x+p.x)/2,(s.y+p.y)/2,Math.abs(p.x-s.x)/2,Math.abs(p.y-s.y)/2,0,0,Math.PI*2);ctx.stroke();};
  const up=()=>{if(!drawing.current)return;drawing.current=false;start.current=null;commit();};
  const add=()=>{const f={id:uid(),image:blank()};setFrames(fs=>[...fs.slice(0,index+1),f,...fs.slice(index+1)]);setIndex(index+1);};
  const duplicate=()=>{const f={...current,id:uid()};setFrames(fs=>[...fs.slice(0,index+1),f,...fs.slice(index+1)]);setIndex(index+1);};
  const remove=()=>{if(frames.length===1){setFrames([{id:uid(),image:blank()}]);setIndex(0);return;}setFrames(fs=>fs.filter((_,i)=>i!==index));setIndex(Math.max(0,index-1));};
  const applyAI=(p:Plan)=>{const f=planFrames(p,Math.max(8,Math.min(24,Math.round(fps*1.5))));setFrames(f);setIndex(0);setPlaying(false);setShowAI(false);toast.success('AI animation added as editable frame artwork. Draw on any frame to customize it.');};
  const exportPng=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;const ctx=c.getContext('2d')!;ctx.fillStyle=background;ctx.fillRect(0,0,W,H);const img=new Image();img.onload=()=>{ctx.drawImage(img,0,0,W,H);const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='prismatix-frame.png';a.click();};img.src=current?.image||blank();};
  const exportSheet=()=>{const c=document.createElement('canvas');c.width=W*frames.length;c.height=H;const ctx=c.getContext('2d')!;let i=0;const next=()=>{if(i>=frames.length){const a=document.createElement('a');a.href=c.toDataURL('image/png');a.download='prismatix-sprite-sheet.png';a.click();return;}const img=new Image();img.onload=()=>{ctx.fillStyle=background;ctx.fillRect(i*W,0,W,H);ctx.drawImage(img,i*W,0,W,H);i++;next();};img.src=frames[i].image||blank();};next();};
  return <div className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3"><div><h2 className="font-semibold">Frame Animator</h2><p className="text-xs text-muted-foreground">Draw frame by frame · autosaves to Prismatix Drive</p></div><div className="flex items-center gap-2">{projectId&&<ProjectVersionHistory projectId={projectId}/>}<button onClick={()=>setShowAI(v=>!v)} className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"><Sparkles size={15}/> {showAI?'Close AI':'AI animation generator'}</button></div></div>
    {showAI&&<div className="rounded-xl border border-primary/30 bg-card p-3"><AiAnimation onApply={applyAI}/></div>}
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3">
      {([{id:'pen',icon:Brush,label:'Pen'},{id:'eraser',icon:Eraser,label:'Eraser'},{id:'line',icon:Minus,label:'Line'},{id:'rect',icon:Square,label:'Rectangle'},{id:'ellipse',icon:Circle,label:'Ellipse'}] as const).map(t=><button key={t.id} onClick={()=>setTool(t.id)} className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm ${tool===t.id?'border-primary bg-primary/10 text-primary':'border-border'}`}><t.icon size={15}/>{t.label}</button>)}
      <label className="flex items-center gap-2 text-xs">Pen color <input type="color" value={color} onChange={e=>setColor(e.target.value)} className="h-8 w-9"/></label><label className="ml-auto flex items-center gap-2 text-xs">Background <input type="color" value={background} onChange={e=>setBackground(e.target.value)} className="h-8 w-9"/></label>
      <label className="flex items-center gap-2 text-xs">Brush <input type="range" min="1" max="36" value={size} onChange={e=>setSize(+e.target.value)}/>{size}px</label>
      <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={onion} onChange={e=>setOnion(e.target.checked)}/>Onion skin <Eye size={13}/></label>
    </div>
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_220px]">
      <div className="min-w-0 space-y-3"><div className="overflow-hidden rounded-xl border border-border" style={{background}}><canvas ref={canvasRef} width={W} height={H} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} className="block h-auto w-full touch-none cursor-crosshair" style={{background}}/></div>
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3"><button onClick={()=>setPlaying(v=>!v)} className="rounded-lg bg-primary p-2 text-primary-foreground">{playing?<Pause size={16}/>:<Play size={16}/>}</button><button onClick={()=>setIndex(0)} className="rounded-lg border border-border p-2"><SkipBack size={15}/></button><button onClick={()=>setIndex(Math.min(frames.length-1,index+1))} className="rounded-lg border border-border p-2"><SkipForward size={15}/></button><label className="text-xs">FPS <select value={fps} onChange={e=>setFps(+e.target.value)} className="ml-1 rounded border border-border bg-background p-1">{[6,8,10,12,15,18,24,30].map(n=><option key={n}>{n}</option>)}</select></label><span className="text-xs text-muted-foreground">Frame {index+1} / {frames.length}</span><button onClick={exportPng} className="ml-auto inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs"><Download size={13}/> PNG</button><button onClick={exportSheet} className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-xs"><Layers size={13}/> Sprite sheet</button></div></div>
      <aside className="space-y-2 rounded-xl border border-border bg-card p-3"><div className="flex items-center justify-between"><b className="text-sm">Frames</b><span className="text-xs text-muted-foreground">{frames.length} total</span></div><div className="grid max-h-[440px] grid-cols-2 gap-2 overflow-auto">{frames.map((f,i)=><button key={f.id} onClick={()=>{setPlaying(false);setIndex(i);}} className={`overflow-hidden rounded-lg border text-left ${i===index?'border-primary ring-1 ring-primary':'border-border'}`}><div className="aspect-video" style={{background}}><img src={f.image||blank()} className="h-full w-full object-contain" /></div><div className="px-2 py-1 text-[11px]">Frame {i+1}</div></button>)}</div><div className="grid grid-cols-3 gap-1"><button onClick={add} className="rounded-lg border border-border p-2 text-xs"><Plus size={14} className="mx-auto"/>Add</button><button onClick={duplicate} className="rounded-lg border border-border p-2 text-xs"><Copy size={14} className="mx-auto"/>Copy</button><button onClick={remove} className="rounded-lg border border-border p-2 text-xs text-destructive"><Trash2 size={14} className="mx-auto"/>Delete</button></div></aside>
    </div>
    <p className="text-xs text-muted-foreground">Tip: create a rough pose on one frame, duplicate it, then adjust the next pose. Onion skin shows the previous frame as a faint guide.</p>
  </div>;
}
