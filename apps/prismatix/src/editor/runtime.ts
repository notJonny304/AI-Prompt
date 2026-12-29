// In-page engine for the no-code visual editor. Injected into any website's HTML.
// It records which DOM changes come from the site's own scripts (so export stays clean),
// and handles selection, text editing, drag reordering, drops and style edits via postMessage.
const RUNTIME = String.raw`(function(){
if(window.__pmx)return;
var P=window.__pmx={gen:new WeakSet(),orig:new Map(),snap:new Map(),owned:new WeakSet(),uProps:new Map(),uAttrs:new Map()};
var inScript=false,loaded=false,editMode=true,sel=null,hov=null,editing=null,drag=false,drop=null;
function isUi(n){return n&&n.nodeType===1&&!!(n.closest&&n.closest('[data-pmx-ui]'))}
function handle(recs,scriptMade){recs.forEach(function(m){var t=m.target;
 if(t.nodeType===1&&isUi(t))return;
 if(m.type==='attributes'){var o=P.orig.get(t);if(!o){o={};P.orig.set(t,o)}if(!(m.attributeName in o))o[m.attributeName]=m.oldValue;return}
 if(!scriptMade)return;
 if(m.type==='characterData'){var p=t.parentElement;if(p&&P.snap.has(p))P.owned.add(p);return}
 m.addedNodes.forEach(function(n){if(n.nodeType===1&&n.tagName!=='SCRIPT'&&!isUi(n))P.gen.add(n)});
 if(m.removedNodes.length&&P.snap.has(t))P.owned.add(t);
})}
var mo=new MutationObserver(function(r){handle(r,inScript||loaded)});
mo.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeOldValue:true,characterData:true});
function snapshot(){document.querySelectorAll('*').forEach(function(el){if(!P.snap.has(el)&&!P.gen.has(el)&&!isUi(el)&&el.getElementsByTagName('*').length<=20)P.snap.set(el,el.innerHTML)})}
window.__pmxB=function(){handle(mo.takeRecords(),false);snapshot();inScript=true};
window.__pmxA=function(){handle(mo.takeRecords(),true);inScript=false};
function user(fn){handle(mo.takeRecords(),inScript||loaded);try{fn()}finally{mo.takeRecords()}}
function post(m){parent.postMessage(Object.assign({__pmx:1},m),'*')}
function hex(c){var m=c&&c.match(/\d+(\.\d+)?/g);if(!m)return'#000000';if(m.length===4&&+m[3]===0)return'';return'#'+m.slice(0,3).map(function(v){return(+v|0).toString(16).padStart(2,'0')}).join('')}
function info(){if(!sel)return post({type:'select',info:null});var cs=getComputedStyle(sel);
 post({type:'select',info:{tag:sel.tagName.toLowerCase(),isImg:sel.tagName==='IMG',src:sel.getAttribute('src')||'',href:sel.tagName==='A'?sel.getAttribute('href')||'':null,
 color:hex(cs.color),bg:hex(cs.backgroundColor),fontSize:parseFloat(cs.fontSize)||16,fontWeight:+cs.fontWeight||400,pad:parseFloat(cs.paddingTop)||0,radius:parseFloat(cs.borderTopLeftRadius)||0,
 align:cs.textAlign,opacity:+cs.opacity,width:Math.round(sel.getBoundingClientRect().width),hasText:!!sel.textContent.trim(),text:sel.textContent.trim().slice(0,60)}})}
function setProp(el,k,v){var u=P.uProps.get(el)||{};u[k]=v;P.uProps.set(el,u);el.style.setProperty(k,v,'important')}
function setAttr(el,k,v){var u=P.uAttrs.get(el)||{};u[k]=v;P.uAttrs.set(el,u);el.setAttribute(k,v)}
var PH='data:image/svg+xml;utf8,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><rect width="100%" height="100%" fill="#8884"/><text x="50%" y="50%" fill="#888" font-family="sans-serif" font-size="28" text-anchor="middle">Your image</text></svg>');
var KINDS={
 heading:'<h2 style="font-size:44px;line-height:1.1;margin:16px 0;font-weight:800">Your new heading</h2>',
 text:'<p style="font-size:18px;line-height:1.65;margin:12px auto;max-width:680px;opacity:.85">Click twice to edit this text box. Write anything you like here.</p>',
 button:'<a href="#" style="display:inline-block;margin:12px 6px;padding:14px 30px;border-radius:999px;border:2px solid currentColor;font-weight:700">Click me</a>',
 image:function(s){return'<img src="'+(s||PH)+'" alt="" style="display:block;width:100%;max-width:760px;margin:20px auto;border-radius:18px;object-fit:cover">'},
 divider:'<hr style="border:none;border-top:1px solid currentColor;opacity:.2;margin:28px auto;max-width:1100px">',
 spacer:'<div style="height:64px"></div>',
 quote:'<blockquote style="font-size:26px;line-height:1.4;font-style:italic;max-width:760px;margin:28px auto;padding-left:24px;border-left:4px solid currentColor">“Something wonderful a customer said about you.”</blockquote>',
 list:'<ul style="font-size:18px;line-height:1.9;margin:16px auto;max-width:600px;padding-left:24px"><li>First great point</li><li>Second great point</li><li>Third great point</li></ul>',
 cards:'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:20px;max-width:1100px;margin:28px auto;padding:0 20px"><div style="padding:28px;border-radius:18px;border:1px solid rgba(127,127,127,.3)"><h3 style="font-size:22px;margin-bottom:8px">Feature one</h3><p style="opacity:.75">Describe it in a sentence.</p></div><div style="padding:28px;border-radius:18px;border:1px solid rgba(127,127,127,.3)"><h3 style="font-size:22px;margin-bottom:8px">Feature two</h3><p style="opacity:.75">Describe it in a sentence.</p></div><div style="padding:28px;border-radius:18px;border:1px solid rgba(127,127,127,.3)"><h3 style="font-size:22px;margin-bottom:8px">Feature three</h3><p style="opacity:.75">Describe it in a sentence.</p></div></div>',
 section:'<section style="padding:110px 24px;text-align:center"><h2 style="font-size:48px;line-height:1.1;font-weight:800;margin-bottom:16px">A brand new section</h2><p style="font-size:19px;opacity:.8;max-width:620px;margin:0 auto 28px">Drag things in here, edit the text, and change the colors on the right.</p><a href="#" style="display:inline-block;padding:14px 30px;border-radius:999px;border:2px solid currentColor;font-weight:700">Get started</a></section>',
 video:'<div style="max-width:860px;margin:28px auto;aspect-ratio:16/9;border-radius:18px;overflow:hidden"><iframe src="https://www.youtube.com/embed/dQw4w9WgXcQ" style="width:100%;height:100%;border:0" allowfullscreen></iframe></div>'};
function build(kind,src){var h=KINDS[kind];if(!h)return null;var w=document.createElement('div');w.innerHTML=typeof h==='function'?h(src):h;var el=w.firstElementChild;el.setAttribute('data-pmx-user','');return el}
function bodyEnd(){var b=document.body,last=null;for(var i=0;i<b.children.length;i++){var c=b.children[i];if(c.tagName!=='SCRIPT'&&!isUi(c))last=c}return last}
function insertEl(el,target,after){user(function(){if(target&&target.parentNode){target.parentNode.insertBefore(el,after?target.nextSibling:target)}else{var l=bodyEnd();if(l&&l.tagName==='FOOTER')l.parentNode.insertBefore(el,l);else if(l)l.parentNode.insertBefore(el,l.nextSibling);else document.body.appendChild(el)}});select(el);el.scrollIntoView({block:'center',behavior:'smooth'})}
function pick(x,y){var els=document.elementsFromPoint(x,y);for(var i=0;i<els.length;i++){var e=els[i];if(!isUi(e))return e}return null}
function dropTarget(x,y){var t=pick(x,y);if(!t||t===document.documentElement)return null;if(t===document.body){return null}if(sel&&drag&&(t===sel||sel.contains(t)))return null;
 var r=t.getBoundingClientRect(),pd=t.parentElement?getComputedStyle(t.parentElement):null,row=pd&&(pd.display.indexOf('flex')>-1&&pd.flexDirection.indexOf('row')===0||pd.display.indexOf('grid')>-1&&t.parentElement.children.length>1&&r.width<innerWidth*.6);
 var after=row?x>r.left+r.width/2:y>r.top+r.height/2;return{t:t,after:after,row:row,r:r}}
var ui,box,hbox,tag,line,css;
function mk(s){var d=document.createElement('div');d.setAttribute('data-pmx-ui','');d.style.cssText=s;return d}
function setup(){ui=mk('position:fixed;inset:0;pointer-events:none;z-index:2147483647');
 hbox=mk('position:fixed;border:1px dashed #7cf;pointer-events:none;display:none;border-radius:4px');
 box=mk('position:fixed;border:2px solid #8b7bff;box-shadow:0 0 0 4000px rgba(10,8,30,0);pointer-events:none;display:none;border-radius:4px');
 tag=mk('position:absolute;left:-2px;top:-26px;pointer-events:auto;cursor:grab;background:#8b7bff;color:#fff;font:600 11px/1 system-ui;padding:6px 8px;border-radius:6px 6px 0 0;white-space:nowrap;user-select:none');
 line=mk('position:fixed;background:#2ef2c4;box-shadow:0 0 12px #2ef2c4;pointer-events:none;display:none;border-radius:2px');
 box.appendChild(tag);ui.appendChild(hbox);ui.appendChild(box);ui.appendChild(line);document.body.appendChild(ui);
 css=document.createElement('style');css.setAttribute('data-pmx-ui','');document.head.appendChild(css);applyMode();
 tag.addEventListener('pointerdown',function(e){if(!sel)return;e.preventDefault();drag=true;tag.setPointerCapture(e.pointerId);tag.style.cursor='grabbing'});
 tag.addEventListener('pointermove',function(e){if(drag){drop=dropTarget(e.clientX,e.clientY);showLine()}});
 tag.addEventListener('pointerup',function(){if(!drag)return;drag=false;tag.style.cursor='grab';line.style.display='none';if(drop){var d=drop;user(function(){d.t.parentNode.insertBefore(sel,d.after?d.t.nextSibling:d.t)});post({type:'changed'})}drop=null});
 (function loop(){place(box,sel);place(hbox,hov&&hov!==sel&&editMode&&!drag?hov:null);requestAnimationFrame(loop)})()}
function place(b,el){if(!el||!el.isConnected){b.style.display='none';return}var r=el.getBoundingClientRect();b.style.display='block';b.style.left=r.left+'px';b.style.top=r.top+'px';b.style.width=r.width+'px';b.style.height=r.height+'px'}
function showLine(){if(!drop){line.style.display='none';return}var r=drop.r;line.style.display='block';if(drop.row){line.style.left=(drop.after?r.right:r.left)-2+'px';line.style.top=r.top+'px';line.style.width='4px';line.style.height=r.height+'px'}else{line.style.left=r.left+'px';line.style.top=(drop.after?r.bottom:r.top)-2+'px';line.style.width=r.width+'px';line.style.height='4px'}}
function applyMode(){css.textContent=editMode?'*{cursor:default!important}[contenteditable]{cursor:text!important;outline:2px dashed #2ef2c4!important;outline-offset:3px}':'';if(!editMode){stopEdit();sel=null;info()}}
function select(el){if(editing&&editing!==el)stopEdit();sel=el;if(sel){tag.textContent='⠿ '+sel.tagName.toLowerCase()+(sel.className&&typeof sel.className==='string'?' .'+sel.className.split(' ')[0]:'')}info()}
function stopEdit(){if(!editing)return;var e=editing;editing=null;user(function(){e.removeAttribute('contenteditable');e.removeAttribute('spellcheck')});post({type:'changed'})}
function startEdit(el){if(!el||el.tagName==='IMG')return;if(editing===el)return;stopEdit();editing=el;user(function(){el.setAttribute('contenteditable','true');el.setAttribute('spellcheck','false')});el.focus()}
document.addEventListener('beforeinput',function(){handle(mo.takeRecords(),inScript||loaded)},true);
document.addEventListener('input',function(){mo.takeRecords();post({type:'changed'})},true);
document.addEventListener('mousemove',function(e){if(editMode)hov=pick(e.clientX,e.clientY)},true);
document.addEventListener('click',function(e){if(!editMode||isUi(e.target))return;if(editing&&editing.contains(e.target)){e.preventDefault();return}e.preventDefault();e.stopPropagation();var t=e.target;if(t===document.body||t===document.documentElement)return select(null);select(t)},true);
document.addEventListener('dblclick',function(e){if(!editMode||isUi(e.target))return;e.preventDefault();var t=e.target;if(t.tagName==='IMG')return post({type:'replaceImage'});select(t);startEdit(t)},true);
document.addEventListener('submit',function(e){if(editMode)e.preventDefault()},true);
document.addEventListener('keydown',function(e){if(!editMode)return;if(e.key==='Escape'){if(editing)stopEdit();else select(null)}if((e.key==='Delete'||e.key==='Backspace')&&sel&&!editing){e.preventDefault();cmd({cmd:'delete'})}if(e.key==='Enter'&&sel&&!editing){e.preventDefault();startEdit(sel)}},true);
document.addEventListener('dragover',function(e){if(!editMode)return;e.preventDefault();drop=dropTarget(e.clientX,e.clientY);showLine()});
document.addEventListener('dragleave',function(e){if(!e.relatedTarget){line.style.display='none'}});
document.addEventListener('drop',function(e){if(!editMode)return;e.preventDefault();line.style.display='none';var k=e.dataTransfer.getData('text/plain');if(k.indexOf('pmx:')!==0)return;var parts=k.slice(4).split('|');var el=build(parts[0],parts[1]);if(!el)return;var d=drop;drop=null;insertEl(el,d&&d.t,d&&d.after);post({type:'changed'});if(parts[0]==='image'&&!parts[1])post({type:'replaceImage'})});
function exportHtml(){stopEdit();handle(mo.takeRecords(),true);var live=document.documentElement,clone=live.cloneNode(true),rm=[];
 function fix(x,y){var o=P.orig.get(x);if(o)for(var k in o){if(o[k]===null)y.removeAttribute(k);else y.setAttribute(k,o[k])}var a=P.uAttrs.get(x);if(a)for(var k2 in a)y.setAttribute(k2,a[k2]);var p=P.uProps.get(x);if(p)for(var k3 in p)y.style.setProperty(k3,p[k3]);y.removeAttribute('contenteditable');if(y.getAttribute('style')==='')y.removeAttribute('style')}
 function walk(a,b){for(var i=0;i<a.children.length;i++){var x=a.children[i],y=b.children[i];if(x.hasAttribute('data-pmx-ui')||P.gen.has(x)){rm.push(y);continue}fix(x,y);if(x.hasAttribute('data-pmx-user')){y.removeAttribute('data-pmx-user');y.querySelectorAll('[contenteditable],[data-pmx-user]').forEach(function(z){z.removeAttribute('contenteditable');z.removeAttribute('data-pmx-user')});continue}if(P.owned.has(x)){y.innerHTML=P.snap.get(x);continue}walk(x,y)}}
 fix(live,clone);walk(live,clone);rm.forEach(function(n){n.remove()});return'<!doctype html>\n'+clone.outerHTML}
function cmd(d){var c=d.cmd,v=d.value;
 if(c==='mode'){editMode=!!v;return applyMode()}
 if(c==='export')return post({type:'html',html:exportHtml(),id:d.id});
 if(c==='insert'){var el=build(v.kind,v.src);if(el)insertEl(el,sel,true);post({type:'changed'});return}
 if(c==='deselect')return select(null);
 if(!sel)return;
 if(c==='style'){user(function(){setProp(sel,v.prop,v.value)});info()}
 else if(c==='attr'){user(function(){setAttr(sel,v.name,v.value)});info()}
 else if(c==='bgimage'){user(function(){setProp(sel,'background-image','url("'+v+'")');setProp(sel,'background-size','cover');setProp(sel,'background-position','center')});info()}
 else if(c==='delete'){var s=sel;select(null);user(function(){s.remove()})}
 else if(c==='duplicate'){var n=sel.cloneNode(true);n.setAttribute('data-pmx-user','');user(function(){sel.parentNode.insertBefore(n,sel.nextSibling)});select(n)}
 else if(c==='up'){var p=sel.previousElementSibling;if(p)user(function(){p.parentNode.insertBefore(sel,p)})}
 else if(c==='down'){var nx=sel.nextElementSibling;if(nx)user(function(){nx.parentNode.insertBefore(sel,nx.nextSibling)})}
 else if(c==='parent'){if(sel.parentElement&&sel.parentElement!==document.body&&sel.parentElement!==document.documentElement)select(sel.parentElement)}
 else if(c==='edit')startEdit(sel);
 else if(c==='format'){document.execCommand(v.name,false,v.arg)}
 post({type:'changed'})}
addEventListener('message',function(e){var d=e.data;if(d&&d.__pmxCmd)cmd(d)});
document.addEventListener('DOMContentLoaded',function(){handle(mo.takeRecords(),false);snapshot();loaded=true;setup();post({type:'ready'})});
})();`;

/** Prepares any website's HTML for the visual editor. */
export function prepareForEditor(html: string) {
  let n = 0;
  const wrapped = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, m => {
    n++;
    return `<script data-pmx-ui>__pmxB()</script>${m}<script data-pmx-ui>__pmxA()</script>`;
  });
  const rt = `<script data-pmx-ui>${RUNTIME}</script>`;
  void n;
  return /<head[^>]*>/i.test(wrapped) ? wrapped.replace(/<head[^>]*>/i, m => m + rt) : rt + wrapped;
}

export const EDITOR_KINDS = ['heading', 'text', 'button', 'image', 'list', 'quote', 'cards', 'section', 'divider', 'spacer', 'video'] as const;
export type EditorKind = (typeof EDITOR_KINDS)[number];
