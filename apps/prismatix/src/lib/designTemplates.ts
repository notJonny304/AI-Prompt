export type DesignCategory = 'Websites' | 'Scrolling' | 'Buttons' | 'Cards' | '3D' | 'Liquid' | 'Loaders' | 'Text';

export type DesignTemplate = {
  id: string;
  name: string;
  category: DesignCategory;
  description: string;
  height?: number;
  html: string;
  css: string;
};

const center = `body{margin:0;min-height:100vh;display:grid;place-items:center;font-family:'Inter',system-ui,sans-serif;}`;

const autoScroll = `<script>(()=>{let u=false,d=1;['wheel','touchstart','mousedown','keydown'].forEach(e=>addEventListener(e,()=>u=true,{passive:true}));setInterval(()=>{if(u)return;const m=document.documentElement.scrollHeight-innerHeight;if(scrollY>=m-1)d=-1;else if(scrollY<=0)d=1;scrollBy(0,d*3)},16)})()</script>`;
const reveal = `<script>const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('in',e.isIntersecting)),{threshold:.2});document.querySelectorAll('.rv').forEach(el=>io.observe(el))</script>`;

export const DESIGN_TEMPLATES: DesignTemplate[] = [
  // ───────── WEBSITES ─────────
  {
    id: 'aurora-saas', name: 'Aurora SaaS Landing', category: 'Websites', height: 520,
    description: 'Hero with drifting aurora blobs, glass nav and staggered fade-in.',
    html: `<nav class="nav"><b>◆ Aurora</b><div><a>Product</a><a>Pricing</a><a>Docs</a></div><button>Get started</button></nav>
<section class="hero"><div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>
<span class="pill">✨ New: AI workflows</span>
<h1>Ship ideas at the<br/><em>speed of light</em></h1>
<p>The all-in-one workspace for teams who move fast and build beautiful things.</p>
<div class="ctas"><button class="primary">Start free</button><button class="ghost">Watch demo ▸</button></div></section>`,
    css: `body{margin:0;background:#07070d;color:#fff;font-family:system-ui,sans-serif;overflow:hidden;min-height:100vh}
.nav{display:flex;justify-content:space-between;align-items:center;padding:18px 32px;backdrop-filter:blur(12px);background:rgba(255,255,255,.04);border-bottom:1px solid rgba(255,255,255,.08);position:relative;z-index:2;animation:down .8s ease both}
.nav a{margin:0 12px;opacity:.7;font-size:14px;cursor:pointer}.nav a:hover{opacity:1}
.nav button{background:#fff;color:#000;border:0;border-radius:999px;padding:8px 16px;font-weight:600}
.hero{position:relative;text-align:center;padding:70px 20px}
.blob{position:absolute;border-radius:50%;filter:blur(70px);opacity:.55;animation:drift 12s ease-in-out infinite alternate}
.b1{width:320px;height:320px;background:#7c3aed;left:5%;top:0}.b2{width:280px;height:280px;background:#06b6d4;right:8%;top:40px;animation-delay:-4s}.b3{width:240px;height:240px;background:#f43f5e;left:40%;top:180px;animation-delay:-8s}
.pill,h1,p,.ctas{position:relative;animation:up .9s cubic-bezier(.2,.8,.2,1) both}
.pill{display:inline-block;padding:6px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.2);font-size:13px;background:rgba(255,255,255,.06)}
h1{font-size:54px;line-height:1.05;margin:22px 0 14px;letter-spacing:-.03em;animation-delay:.15s}
em{font-style:normal;background:linear-gradient(90deg,#a78bfa,#22d3ee,#fb7185);-webkit-background-clip:text;color:transparent;background-size:200%;animation:shine 4s linear infinite}
p{opacity:.7;max-width:460px;margin:0 auto 28px;animation-delay:.3s}.ctas{animation-delay:.45s}
.ctas button{padding:12px 22px;border-radius:12px;font-weight:600;margin:0 6px;cursor:pointer;transition:transform .2s}
.ctas button:hover{transform:translateY(-3px)}.primary{background:linear-gradient(135deg,#7c3aed,#06b6d4);border:0;color:#fff;box-shadow:0 10px 30px -10px #7c3aed}.ghost{background:transparent;border:1px solid rgba(255,255,255,.25);color:#fff}
@keyframes drift{to{transform:translate(60px,40px) scale(1.2)}}@keyframes up{from{opacity:0;transform:translateY(30px)}}@keyframes down{from{opacity:0;transform:translateY(-20px)}}@keyframes shine{to{background-position:200%}}`,
  },
  {
    id: 'editorial-portfolio', name: 'Editorial Portfolio', category: 'Websites', height: 520,
    description: 'Serif-led portfolio with marquee ticker and reveal-on-load project grid.',
    html: `<header><span>Mara Lindqvist</span><span>Designer — Stockholm</span></header>
<h1 class="big">Quiet<br/><i>interfaces</i> for<br/>loud ideas.</h1>
<div class="marquee"><div>BRANDING ✦ MOTION ✦ PRODUCT ✦ TYPE ✦ BRANDING ✦ MOTION ✦ PRODUCT ✦ TYPE ✦ </div></div>
<div class="grid"><div class="card c1">Nordlys</div><div class="card c2">Fika App</div><div class="card c3">Ljus Type</div></div>`,
    css: `@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,600;1,400&display=swap');
body{margin:0;background:#f4efe6;color:#1c1917;font-family:system-ui;padding:24px 32px}
header{display:flex;justify-content:space-between;font-size:13px;text-transform:uppercase;letter-spacing:.1em;animation:fade 1s both}
.big{font-family:Fraunces,serif;font-size:62px;line-height:.95;margin:30px 0;letter-spacing:-.02em}
.big{clip-path:inset(0 0 100% 0);animation:reveal 1.2s cubic-bezier(.7,0,.2,1) .2s forwards}
i{color:#c2410c}
.marquee{overflow:hidden;border-block:1px solid #1c1917;padding:10px 0;white-space:nowrap;font-weight:600}
.marquee div{display:inline-block;animation:mq 14s linear infinite}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:20px}
.card{height:120px;border-radius:4px;display:flex;align-items:flex-end;padding:12px;color:#fff;font-family:Fraunces,serif;font-size:20px;animation:up .8s both;transition:transform .4s}
.card:hover{transform:translateY(-6px) rotate(-1deg)}
.c1{background:linear-gradient(135deg,#0f766e,#134e4a);animation-delay:.6s}.c2{background:linear-gradient(135deg,#c2410c,#7c2d12);animation-delay:.75s}.c3{background:linear-gradient(135deg,#1e293b,#475569);animation-delay:.9s}
@keyframes reveal{to{clip-path:inset(0 0 0 0)}}@keyframes mq{to{transform:translateX(-50%)}}@keyframes up{from{opacity:0;transform:translateY(40px)}}@keyframes fade{from{opacity:0}}`,
  },
  {
    id: 'neo-brutal-shop', name: 'Neo-Brutalist Shop', category: 'Websites', height: 520,
    description: 'Chunky borders, hard shadows and bouncy product cards.',
    html: `<div class="top">FREE SHIPPING OVER $50 ★ FREE SHIPPING OVER $50 ★</div>
<nav><b>SNACKO.</b><button>CART (2)</button></nav>
<h1>Snacks that<br/><span>slap.</span></h1>
<div class="row"><div class="p" style="--c:#ffd60a">🍩<b>Donut Bites</b><small>$6</small></div><div class="p" style="--c:#ff70a6">🍓<b>Berry Pop</b><small>$4</small></div><div class="p" style="--c:#70d6ff">🧊<b>Ice Chips</b><small>$5</small></div></div>`,
    css: `body{margin:0;background:#fffbeb;font-family:'Arial Black',system-ui;color:#000}
.top{background:#000;color:#ffd60a;padding:6px;font-size:12px;white-space:nowrap;animation:slide 8s linear infinite}
nav{display:flex;justify-content:space-between;padding:16px 28px;font-size:22px}
nav button{border:3px solid #000;background:#ff70a6;font-weight:900;padding:8px 14px;box-shadow:4px 4px 0 #000;cursor:pointer;transition:.15s}
nav button:hover{transform:translate(-2px,-2px);box-shadow:6px 6px 0 #000}
h1{font-size:60px;margin:10px 28px;line-height:.95}h1 span{background:#ffd60a;padding:0 10px;border:3px solid #000;display:inline-block;animation:wob 2s ease-in-out infinite}
.row{display:flex;gap:16px;padding:20px 28px}
.p{flex:1;background:var(--c);border:3px solid #000;box-shadow:6px 6px 0 #000;padding:16px;display:flex;flex-direction:column;font-size:40px;animation:pop .6s cubic-bezier(.3,1.6,.5,1) both;transition:.2s;cursor:pointer}
.p:nth-child(2){animation-delay:.1s}.p:nth-child(3){animation-delay:.2s}
.p:hover{transform:rotate(-3deg) scale(1.04)}.p b{font-size:16px;margin-top:8px}.p small{font-size:14px}
@keyframes wob{50%{transform:rotate(-4deg)}}@keyframes pop{from{transform:scale(0)}}@keyframes slide{from{transform:translateX(0)}to{transform:translateX(-30%)}}`,
  },
  {
    id: 'glass-dashboard', name: 'Glass Dashboard', category: 'Websites', height: 520,
    description: 'Frosted glass panels over a moving gradient with animated stat bars.',
    html: `<div class="bg"></div><div class="wrap"><aside><b>◎ Orbit</b><a class="on">Overview</a><a>Revenue</a><a>Customers</a><a>Settings</a></aside>
<main><h2>Good morning, Alex</h2><div class="stats"><div class="s"><small>Revenue</small><b>$48.2k</b><i style="--w:78%"></i></div><div class="s"><small>Users</small><b>12,904</b><i style="--w:62%"></i></div><div class="s"><small>Churn</small><b>1.8%</b><i style="--w:22%"></i></div></div>
<div class="chart">${Array.from({ length: 14 }, (_, i) => `<span style="--h:${30 + ((i * 37) % 60)}%;--d:${i * 0.06}s"></span>`).join('')}</div></main></div>`,
    css: `body{margin:0;font-family:system-ui;color:#fff;min-height:100vh}
.bg{position:fixed;inset:0;background:linear-gradient(120deg,#0ea5e9,#8b5cf6,#ec4899,#f59e0b);background-size:300% 300%;animation:g 10s ease infinite}
.wrap{position:relative;display:flex;gap:16px;padding:20px}
aside,main{background:rgba(255,255,255,.14);backdrop-filter:blur(18px);border:1px solid rgba(255,255,255,.3);border-radius:20px;padding:18px}
aside{width:140px;display:flex;flex-direction:column;gap:8px}aside a{padding:8px 10px;border-radius:10px;font-size:14px;cursor:pointer}aside a.on,aside a:hover{background:rgba(255,255,255,.2)}
main{flex:1}h2{margin:0 0 14px}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.s{background:rgba(255,255,255,.12);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:4px}
.s b{font-size:22px}.s i{height:6px;border-radius:9px;background:rgba(255,255,255,.25);position:relative;overflow:hidden}
.s i::after{content:'';position:absolute;inset:0;width:var(--w);background:#fff;border-radius:9px;animation:grow 1.4s cubic-bezier(.2,.8,.2,1) both}
.chart{display:flex;align-items:flex-end;gap:8px;height:150px;margin-top:16px}
.chart span{flex:1;height:var(--h);background:linear-gradient(to top,rgba(255,255,255,.3),#fff);border-radius:6px 6px 2px 2px;animation:rise 1s cubic-bezier(.2,.8,.2,1) var(--d) both}
@keyframes g{50%{background-position:100% 50%}}@keyframes grow{from{width:0}}@keyframes rise{from{height:0}}`,
  },
  {
    id: 'cyber-launch', name: 'Cyberpunk Launch', category: 'Websites', height: 520,
    description: 'Neon grid horizon, scanlines and flickering glitch headline.',
    html: `<div class="sun"></div><div class="grid"></div><div class="scan"></div>
<div class="content"><h1 data-t="NEON//CITY">NEON//CITY</h1><p>Launching 2077.12.31 — reserve your implant</p><button>▸ JACK IN</button></div>`,
    css: `body{margin:0;height:100vh;background:#0a0014;overflow:hidden;font-family:'Courier New',monospace;color:#fff;perspective:300px}
.sun{position:absolute;left:50%;top:18%;width:220px;height:220px;transform:translateX(-50%);border-radius:50%;background:linear-gradient(#ffd319,#ff2975 60%,#8c1eff);box-shadow:0 0 80px #ff2975;-webkit-mask:repeating-linear-gradient(transparent 0 12px,#000 12px 22px)}
.grid{position:absolute;bottom:-40%;left:-50%;width:200%;height:90%;background-image:linear-gradient(#ff2975 2px,transparent 2px),linear-gradient(90deg,#ff2975 2px,transparent 2px);background-size:50px 50px;transform:rotateX(70deg);animation:run 1s linear infinite;box-shadow:0 0 60px #ff2975 inset}
.scan{position:absolute;inset:0;background:repeating-linear-gradient(transparent 0 2px,rgba(0,0,0,.25) 2px 4px);pointer-events:none}
.content{position:relative;text-align:center;padding-top:60px}
h1{font-size:58px;margin:0;position:relative;text-shadow:0 0 10px #f0f,0 0 30px #0ff;animation:flick 3s infinite}
h1::before,h1::after{content:attr(data-t);position:absolute;inset:0}h1::before{color:#0ff;animation:gl 2s infinite;clip-path:inset(0 0 60% 0)}h1::after{color:#f0f;animation:gl 2.5s infinite reverse;clip-path:inset(60% 0 0 0)}
p{color:#0ff;letter-spacing:.2em;font-size:13px}button{background:transparent;border:2px solid #0ff;color:#0ff;padding:12px 26px;font-family:inherit;font-weight:bold;box-shadow:0 0 20px #0ff;cursor:pointer;transition:.2s}button:hover{background:#0ff;color:#000}
@keyframes run{to{background-position:0 50px}}@keyframes flick{0%,95%,100%{opacity:1}96%{opacity:.4}}@keyframes gl{0%,100%{transform:translate(0)}20%{transform:translate(-3px,2px)}40%{transform:translate(3px,-2px)}}`,
  },
  {
    id: 'minimal-agency', name: 'Minimal Agency', category: 'Websites', height: 520,
    description: 'Big type, cursor-following spotlight and staggered services list.',
    html: `<div class="spot"></div><nav><b>studio/ok</b><span>Work · About · Contact</span></nav>
<h1>We design<br/>brands people<br/><u>remember.</u></h1>
<ul><li><span>01</span>Brand identity<i>→</i></li><li><span>02</span>Web experiences<i>→</i></li><li><span>03</span>Motion systems<i>→</i></li></ul>
<script>document.addEventListener('mousemove',e=>{document.querySelector('.spot').style.transform='translate('+(e.clientX-150)+'px,'+(e.clientY-150)+'px)'})</script>`,
    css: `body{margin:0;background:#fafaf9;color:#0c0a09;font-family:system-ui;padding:24px 36px;overflow:hidden;cursor:crosshair}
.spot{position:fixed;left:0;top:0;width:300px;height:300px;border-radius:50%;background:radial-gradient(#fde68a,transparent 70%);pointer-events:none;transition:transform .15s ease-out;z-index:0}
nav,h1,ul{position:relative}nav{display:flex;justify-content:space-between;font-size:14px}
h1{font-size:56px;line-height:1;letter-spacing:-.04em;margin:36px 0}h1 u{text-decoration-thickness:6px;text-underline-offset:8px;text-decoration-color:#f59e0b}
h1{animation:up 1s cubic-bezier(.2,.8,.2,1) both}
ul{list-style:none;padding:0;margin:0}li{display:flex;gap:20px;align-items:center;border-top:1px solid #d6d3d1;padding:14px 0;font-size:20px;animation:up .7s both;transition:padding .3s}
li:nth-child(1){animation-delay:.3s}li:nth-child(2){animation-delay:.42s}li:nth-child(3){animation-delay:.54s}
li span{font-size:12px;color:#a8a29e}li i{margin-left:auto;font-style:normal;transition:transform .3s}li:hover{padding-left:12px}li:hover i{transform:translateX(8px)}
@keyframes up{from{opacity:0;transform:translateY(24px)}}`,
  },

  // ───────── SCROLLING ─────────
  {
    id: 'scroll-reveal-story', name: 'Scroll Reveal Story', category: 'Scrolling', height: 520,
    description: 'Sections fade, slide and scale in as you scroll, with a reading progress bar.',
    html: `<div class="bar" id="bar"></div>
<section class="hero"><h1>Scroll down ↓</h1><p>A story told in motion.</p></section>
${['Chapter one: the spark', 'Chapter two: the build', 'Chapter three: the launch', 'Chapter four: the future'].map((t, i) => `<section class="ch"><div class="rv ${['l', 'r', 'z', 'l'][i]}"><small>0${i + 1}</small><h2>${t}</h2><p>Every element here animates in when it enters the viewport and out again when it leaves.</p></div></section>`).join('')}
${reveal}<script>addEventListener('scroll',()=>{const m=document.documentElement.scrollHeight-innerHeight;document.getElementById('bar').style.width=(scrollY/m*100)+'%'})</script>${autoScroll}`,
    css: `body{margin:0;font-family:system-ui;background:#0c0a09;color:#fafaf9}
.bar{position:fixed;top:0;left:0;height:4px;width:0;background:linear-gradient(90deg,#f59e0b,#ef4444);z-index:9}
.hero{height:100vh;display:grid;place-content:center;text-align:center}.hero h1{font-size:56px;margin:0;animation:bob 1.5s ease-in-out infinite}
.ch{min-height:80vh;display:grid;place-items:center;padding:40px}
.rv{max-width:420px;opacity:0;transition:all 1s cubic-bezier(.2,.8,.2,1)}.rv.l{transform:translateX(-80px)}.rv.r{transform:translateX(80px)}.rv.z{transform:scale(.7)}.rv.in{opacity:1;transform:none}
.rv small{color:#f59e0b;font-weight:700}.rv h2{font-size:34px;margin:6px 0}.rv p{opacity:.7}
@keyframes bob{50%{transform:translateY(10px)}}`,
  },
  {
    id: 'scroll-parallax', name: 'Parallax Mountains', category: 'Scrolling', height: 520,
    description: 'Layered mountains move at different speeds as you scroll.',
    html: `<div class="scene"><div class="sky"></div><div class="sun" data-s=".2"></div><div class="m m1" data-s=".5"></div><div class="m m2" data-s=".3"></div><div class="m m3" data-s=".1"></div><h1 data-s=".7">WANDER</h1></div>
<section><h2>Find your trail.</h2><p>Parallax layers each move at their own speed to create depth while you scroll.</p></section>
<script>addEventListener('scroll',()=>document.querySelectorAll('[data-s]').forEach(el=>el.style.transform='translateY('+scrollY*el.dataset.s+'px)'))</script>${autoScroll}`,
    css: `body{margin:0;font-family:system-ui}
.scene{position:relative;height:110vh;overflow:hidden}.sky{position:absolute;inset:0;background:linear-gradient(#fb923c,#f472b6 50%,#7c3aed)}
.sun{position:absolute;left:50%;top:20%;width:160px;height:160px;margin-left:-80px;border-radius:50%;background:#fde68a;box-shadow:0 0 80px #fde68a}
.m{position:absolute;left:-10%;right:-10%;bottom:0}.m1{height:60%;background:#6d28d9;clip-path:polygon(0 60%,15% 20%,30% 55%,45% 10%,60% 50%,75% 15%,90% 45%,100% 30%,100% 100%,0 100%)}
.m2{height:45%;background:#4c1d95;clip-path:polygon(0 40%,20% 10%,40% 50%,55% 20%,75% 60%,90% 25%,100% 50%,100% 100%,0 100%)}
.m3{height:28%;background:#1e1b4b;clip-path:polygon(0 30%,25% 60%,50% 20%,70% 55%,100% 25%,100% 100%,0 100%)}
h1{position:absolute;top:30%;width:100%;text-align:center;font-size:90px;letter-spacing:.2em;color:#fff;margin:0;text-shadow:0 10px 30px rgba(0,0,0,.3)}
section{position:relative;background:#1e1b4b;color:#fff;padding:80px 40px;min-height:70vh;text-align:center}section h2{font-size:40px;margin:0}section p{opacity:.7;max-width:420px;margin:12px auto}`,
  },
  {
    id: 'scroll-stack-cards', name: 'Sticky Stacking Cards', category: 'Scrolling', height: 520,
    description: 'Cards pin and stack on top of each other while scrolling.',
    html: `<header><h1>How it works</h1><p>Scroll ↓</p></header>
${[['Plan', '#f43f5e'], ['Design', '#f59e0b'], ['Build', '#10b981'], ['Launch', '#3b82f6']].map(([t, c], i) => `<div class="card" style="--c:${c};--i:${i}"><span>0${i + 1}</span><h2>${t}</h2><p>Sticky positioning makes each card pin and stack neatly over the last.</p></div>`).join('')}
<footer>That's it ✨</footer>${autoScroll}`,
    css: `body{margin:0;font-family:system-ui;background:#f5f5f4;padding:0 24px}
header{height:60vh;display:grid;place-content:center;text-align:center}header h1{font-size:48px;margin:0}
.card{position:sticky;top:calc(30px + var(--i)*24px);height:300px;margin-bottom:60px;border-radius:24px;padding:32px;background:var(--c);color:#fff;box-shadow:0 -10px 40px rgba(0,0,0,.15)}
.card span{opacity:.7;font-weight:700}.card h2{font-size:48px;margin:8px 0}.card p{max-width:360px;opacity:.9}
footer{height:60vh;display:grid;place-items:center;font-size:28px;font-weight:700}`,
  },
  {
    id: 'scroll-horizontal', name: 'Horizontal Scroll Gallery', category: 'Scrolling', height: 520,
    description: 'Scrolling down slides a gallery sideways.',
    html: `<div class="intro"><h1>Collection</h1><p>Scroll down to slide →</p></div>
<div class="track" id="t"><div class="pin"><div class="row" id="r">${['🏔️ Alps', '🏝️ Bali', '🏜️ Sahara', '🌋 Iceland', '🗻 Fuji', '🌌 Atacama'].map((x, i) => `<div class="p" style="--h:${i * 55}">${x}</div>`).join('')}</div></div></div>
<div class="intro"><h1>Fin.</h1></div>
<script>const t=document.getElementById('t'),r=document.getElementById('r');addEventListener('scroll',()=>{const b=t.getBoundingClientRect(),p=Math.min(Math.max(-b.top/(b.height-innerHeight),0),1);r.style.transform='translateX('+(-p*(r.scrollWidth-innerWidth))+'px)'})</script>${autoScroll}`,
    css: `body{margin:0;font-family:system-ui;background:#111;color:#fff}
.intro{height:70vh;display:grid;place-content:center;text-align:center}.intro h1{font-size:56px;margin:0}
.track{height:300vh}.pin{position:sticky;top:0;height:100vh;overflow:hidden;display:flex;align-items:center}
.row{display:flex;gap:24px;padding:0 40px;will-change:transform}
.p{flex:0 0 300px;height:380px;border-radius:24px;display:flex;align-items:flex-end;padding:24px;font-size:28px;font-weight:800;background:linear-gradient(160deg,hsl(var(--h) 80% 60%),hsl(calc(var(--h) + 40) 70% 30%))}`,
  },
  {
    id: 'scroll-text-fill', name: 'Scroll Text Highlight', category: 'Scrolling', height: 520,
    description: 'Words light up one by one as you scroll through a manifesto.',
    html: `<div class="sp"></div><div class="wrap" id="w"><p id="p">${'We believe great design is invisible. It gets out of the way, respects your time, and makes hard things feel effortless. Every pixel should earn its place.'.split(' ').map(w => `<span>${w}</span>`).join(' ')}</p></div><div class="sp"></div>
<script>const s=[...document.querySelectorAll('#p span')],w=document.getElementById('w');addEventListener('scroll',()=>{const b=w.getBoundingClientRect(),p=Math.min(Math.max((innerHeight*.6-b.top)/b.height,0),1);s.forEach((el,i)=>el.classList.toggle('on',i/s.length<p))})</script>${autoScroll}`,
    css: `body{margin:0;background:#fafaf9;font-family:Georgia,serif}.sp{height:60vh}
.wrap{min-height:120vh;padding:0 40px}p{position:sticky;top:20vh;font-size:38px;line-height:1.3;max-width:640px;margin:0 auto}
span{color:#d6d3d1;transition:color .4s}span.on{color:#0c0a09}`,
  },
  {
    id: 'scroll-zoom-hero', name: 'Zoom-Through Hero', category: 'Scrolling', height: 520,
    description: 'Headline scales up and fades as you scroll into the page.',
    html: `<div class="tall"><div class="stage"><h1 id="h">DIVE</h1><div class="bg" id="bg"></div></div></div><section><h2>You're in.</h2><p>Scroll-linked scale and opacity create a cinematic entrance.</p></section>
<script>addEventListener('scroll',()=>{const p=Math.min(scrollY/innerHeight,1);document.getElementById('h').style.transform='scale('+(1+p*12)+')';document.getElementById('h').style.opacity=1-p;document.getElementById('bg').style.opacity=p})</script>${autoScroll}`,
    css: `body{margin:0;font-family:system-ui;background:#000}.tall{height:200vh}.stage{position:sticky;top:0;height:100vh;display:grid;place-items:center;overflow:hidden}
h1{font-size:120px;margin:0;font-weight:900;background:linear-gradient(135deg,#22d3ee,#a855f7);-webkit-background-clip:text;color:transparent;position:relative;z-index:1}
.bg{position:absolute;inset:0;background:radial-gradient(#a855f7,#1e1b4b);opacity:0}
section{min-height:80vh;background:#1e1b4b;color:#fff;text-align:center;padding:80px 30px}section h2{font-size:44px;margin:0}section p{opacity:.7}`,
  },

  // ───────── BUTTONS ─────────
  {
    id: 'btn-gradient-border', name: 'Spinning Gradient Border', category: 'Buttons',
    description: 'Conic gradient border that rotates forever.',
    html: `<button class="b"><span>Explore</span></button>`,
    css: `${center}body{background:#09090b}
@property --a{syntax:'<angle>';initial-value:0deg;inherits:false}
.b{position:relative;padding:3px;border:0;border-radius:14px;background:conic-gradient(from var(--a),#f43f5e,#a855f7,#06b6d4,#22c55e,#f43f5e);animation:spin 3s linear infinite;cursor:pointer}
.b span{display:block;padding:14px 32px;background:#09090b;color:#fff;border-radius:11px;font-weight:600;font-size:16px}
.b:hover{filter:drop-shadow(0 0 16px #a855f7)}@keyframes spin{to{--a:360deg}}`,
  },
  {
    id: 'btn-shine', name: 'Shine Sweep', category: 'Buttons',
    description: 'A light streak sweeps across on loop and hover.',
    html: `<button class="b">Get Premium</button>`,
    css: `${center}body{background:#f1f5f9}
.b{position:relative;overflow:hidden;padding:14px 34px;border:0;border-radius:12px;background:linear-gradient(135deg,#0f172a,#334155);color:#fff;font-weight:600;font-size:16px;cursor:pointer;box-shadow:0 10px 25px -8px #0f172a}
.b::after{content:'';position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.5),transparent);transform:skewX(-20deg);animation:sh 2.6s ease-in-out infinite}
@keyframes sh{0%{left:-60%}60%,100%{left:130%}}`,
  },
  {
    id: 'btn-3d-press', name: '3D Press', category: 'Buttons',
    description: 'Chunky depth that squishes down when pressed.',
    html: `<button class="b">PRESS ME</button>`,
    css: `${center}body{background:#fef3c7}
.b{padding:16px 36px;border:0;border-radius:16px;background:#f97316;color:#fff;font-weight:900;font-size:18px;letter-spacing:.05em;cursor:pointer;box-shadow:0 8px 0 #c2410c,0 14px 20px rgba(0,0,0,.2);transition:.1s;animation:bob 2s ease-in-out infinite}
.b:active{transform:translateY(8px);box-shadow:0 0 0 #c2410c,0 4px 8px rgba(0,0,0,.2);animation:none}
@keyframes bob{50%{transform:translateY(-4px)}}`,
  },
  {
    id: 'btn-neon', name: 'Neon Pulse', category: 'Buttons',
    description: 'Breathing neon glow with a fill-on-hover.',
    html: `<button class="b">Connect</button>`,
    css: `${center}body{background:#020617}
.b{padding:14px 36px;background:transparent;border:2px solid #22d3ee;color:#22d3ee;border-radius:10px;font-size:16px;font-weight:600;letter-spacing:.1em;cursor:pointer;animation:p 2s ease-in-out infinite;transition:.3s}
.b:hover{background:#22d3ee;color:#020617;box-shadow:0 0 40px #22d3ee}
@keyframes p{50%{box-shadow:0 0 25px #22d3ee,inset 0 0 12px #22d3ee;text-shadow:0 0 8px #22d3ee}}`,
  },
  {
    id: 'btn-magnetic', name: 'Magnetic Blob', category: 'Buttons',
    description: 'Follows your cursor with an elastic pull.',
    html: `<button class="b" id="b">Hover near me</button>
<script>const b=document.getElementById('b');document.addEventListener('mousemove',e=>{const r=b.getBoundingClientRect();const x=e.clientX-(r.left+r.width/2),y=e.clientY-(r.top+r.height/2);const d=Math.hypot(x,y);b.style.transform=d<150?'translate('+x*.35+'px,'+y*.35+'px)':'translate(0,0)'})</script>`,
    css: `${center}body{background:#ecfccb}
.b{padding:18px 34px;border:0;border-radius:999px;background:#365314;color:#ecfccb;font-size:16px;font-weight:600;cursor:pointer;transition:transform .35s cubic-bezier(.3,1.8,.5,1);box-shadow:0 12px 30px -10px #365314}`,
  },
  {
    id: 'btn-liquid-fill', name: 'Liquid Fill', category: 'Buttons',
    description: 'Wavy liquid rises up inside the button on hover.',
    html: `<button class="b"><span>Dive in</span><i></i></button>`,
    css: `${center}body{background:#e0f2fe}
.b{position:relative;overflow:hidden;padding:16px 40px;border:2px solid #0369a1;border-radius:14px;background:#fff;color:#0369a1;font-weight:700;font-size:16px;cursor:pointer}
.b span{position:relative;z-index:1;transition:color .4s}
.b i{position:absolute;left:-50%;width:200%;height:200%;top:100%;background:#0369a1;border-radius:40%;animation:w 4s linear infinite;transition:top .6s ease}
.b:hover i{top:-40%}.b:hover span{color:#fff}@keyframes w{to{transform:rotate(360deg)}}`,
  },
  {
    id: 'btn-ripple', name: 'Material Ripple', category: 'Buttons',
    description: 'Click ripples spread from where you tap.',
    html: `<button class="b" id="b">Click anywhere on me</button>
<script>document.getElementById('b').onclick=e=>{const b=e.currentTarget,r=b.getBoundingClientRect(),s=document.createElement('span');s.style.left=(e.clientX-r.left)+'px';s.style.top=(e.clientY-r.top)+'px';b.appendChild(s);setTimeout(()=>s.remove(),700)}</script>`,
    css: `${center}body{background:#fdf2f8}
.b{position:relative;overflow:hidden;padding:16px 32px;border:0;border-radius:12px;background:#db2777;color:#fff;font-weight:600;font-size:15px;cursor:pointer}
.b span{position:absolute;width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.6);transform:translate(-50%,-50%) scale(0);animation:r .7s ease-out}
@keyframes r{to{transform:translate(-50%,-50%) scale(40);opacity:0}}`,
  },
  {
    id: 'btn-pill-group', name: 'Sliding Toggle Group', category: 'Buttons',
    description: 'Segmented control with a sliding highlight.',
    html: `<div class="g" id="g"><i></i><button class="on">Monthly</button><button>Yearly</button><button>Lifetime</button></div>
<script>const g=document.getElementById('g'),i=g.querySelector('i');g.querySelectorAll('button').forEach((b,n)=>b.onclick=()=>{g.querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on');i.style.transform='translateX('+n*100+'%)'})</script>`,
    css: `${center}body{background:#f8fafc}
.g{position:relative;display:flex;background:#e2e8f0;padding:5px;border-radius:14px}
.g i{position:absolute;top:5px;left:5px;width:110px;height:calc(100% - 10px);background:#fff;border-radius:10px;box-shadow:0 4px 12px rgba(0,0,0,.1);transition:transform .4s cubic-bezier(.3,1.4,.5,1)}
.g button{position:relative;width:110px;padding:10px;border:0;background:none;font-weight:600;color:#64748b;cursor:pointer;transition:color .3s}.g button.on{color:#0f172a}`,
  },

  // ───────── CARDS ─────────
  {
    id: 'card-tilt', name: '3D Tilt Card', category: 'Cards',
    description: 'Card tilts toward your cursor with a glare highlight.',
    html: `<div class="c" id="c"><div class="glare" id="gl"></div><small>PREMIUM</small><h2>Midnight Card</h2><p>•••• 4829</p></div>
<script>const c=document.getElementById('c'),gl=document.getElementById('gl');c.onmousemove=e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform='rotateY('+x*24+'deg) rotateX('+-y*24+'deg)';gl.style.background='radial-gradient(circle at '+(x+.5)*100+'% '+(y+.5)*100+'%,rgba(255,255,255,.35),transparent 50%)'};c.onmouseleave=()=>{c.style.transform='';gl.style.background=''}</script>`,
    css: `${center}body{background:#18181b;perspective:900px}
.c{position:relative;width:300px;height:180px;border-radius:18px;padding:22px;box-sizing:border-box;color:#fff;background:linear-gradient(135deg,#1e1b4b,#4c1d95 50%,#be185d);box-shadow:0 30px 60px -20px #000;transition:transform .15s;transform-style:preserve-3d;animation:float 4s ease-in-out infinite}
.glare{position:absolute;inset:0;border-radius:inherit}small{letter-spacing:.2em;opacity:.7}h2{margin:10px 0;transform:translateZ(40px)}p{font-family:monospace;font-size:18px;margin-top:30px;transform:translateZ(30px)}
@keyframes float{50%{translate:0 -8px}}`,
  },
  {
    id: 'card-flip', name: 'Flip Card', category: 'Cards',
    description: 'Hover to flip and reveal the back side.',
    html: `<div class="s"><div class="i"><div class="f">🌋<h3>Iceland</h3><small>hover to flip</small></div><div class="b"><h3>7 days</h3><p>Glaciers, hot springs & northern lights.</p><button>Book — $1,290</button></div></div></div>`,
    css: `${center}body{background:#ecfeff;perspective:1000px}
.s{width:240px;height:300px}.i{position:relative;width:100%;height:100%;transition:transform .8s cubic-bezier(.4,1.4,.5,1);transform-style:preserve-3d}.s:hover .i{transform:rotateY(180deg)}
.f,.b{position:absolute;inset:0;border-radius:20px;backface-visibility:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;text-align:center}
.f{background:linear-gradient(160deg,#0e7490,#164e63);color:#fff;font-size:64px}.f h3{font-size:22px;margin:8px 0 0}.f small{font-size:12px;opacity:.6;animation:bl 1.5s infinite}
.b{background:#fff;transform:rotateY(180deg);box-shadow:0 20px 40px -15px #0e7490}.b button{margin-top:12px;padding:10px 16px;border:0;border-radius:10px;background:#0e7490;color:#fff;font-weight:600}
@keyframes bl{50%{opacity:.2}}`,
  },
  {
    id: 'card-pricing', name: 'Glowing Pricing', category: 'Cards',
    description: 'Three-tier pricing with a highlighted, breathing middle plan.',
    html: `<div class="row"><div class="p"><h4>Starter</h4><b>$0</b><ul><li>1 project</li><li>Community</li></ul><button>Choose</button></div><div class="p hot"><span>POPULAR</span><h4>Pro</h4><b>$19</b><ul><li>Unlimited</li><li>Priority help</li></ul><button>Choose</button></div><div class="p"><h4>Team</h4><b>$49</b><ul><li>10 seats</li><li>SSO</li></ul><button>Choose</button></div></div>`,
    css: `${center}body{background:#0c0a09;color:#fafaf9}
.row{display:flex;gap:14px;align-items:center}
.p{width:150px;padding:20px;border-radius:18px;background:#1c1917;border:1px solid #292524;animation:up .7s both;transition:transform .3s}.p:hover{transform:translateY(-6px)}
.p:nth-child(2){animation-delay:.1s}.p:nth-child(3){animation-delay:.2s}
.hot{position:relative;padding:28px 20px;border-color:#f59e0b;animation:up .7s .1s both,glow 2.5s ease-in-out infinite}.hot span{position:absolute;top:-10px;left:50%;transform:translateX(-50%);background:#f59e0b;color:#000;font-size:10px;font-weight:800;padding:3px 10px;border-radius:99px}
h4{margin:0;opacity:.7}b{font-size:32px;display:block;margin:6px 0}ul{padding:0;list-style:none;font-size:13px;opacity:.7;line-height:1.8}
button{width:100%;padding:9px;border-radius:10px;border:0;background:#292524;color:#fff;font-weight:600}.hot button{background:#f59e0b;color:#000}
@keyframes up{from{opacity:0;transform:translateY(30px)}}@keyframes glow{50%{box-shadow:0 0 40px -6px #f59e0b}}`,
  },
  {
    id: 'card-profile', name: 'Animated Profile', category: 'Cards',
    description: 'Avatar with orbiting ring and counting stats.',
    html: `<div class="c"><div class="av"><div class="ring"></div>🦊</div><h3>Riley Fox</h3><p>Motion designer</p><div class="st"><div><b class="n" data-to="248">0</b><small>Posts</small></div><div><b class="n" data-to="18400">0</b><small>Followers</small></div><div><b class="n" data-to="312">0</b><small>Following</small></div></div><button>Follow</button></div>
<script>document.querySelectorAll('.n').forEach(el=>{const t=+el.dataset.to;let s=null;const f=ts=>{s=s||ts;const p=Math.min((ts-s)/1500,1);el.textContent=Math.floor(t*(1-Math.pow(1-p,3))).toLocaleString();if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)})</script>`,
    css: `${center}body{background:linear-gradient(135deg,#fde68a,#fca5a5)}
.c{width:260px;background:#fff;border-radius:24px;padding:24px;text-align:center;box-shadow:0 30px 60px -20px rgba(0,0,0,.3);animation:up .8s cubic-bezier(.2,.8,.2,1) both}
.av{position:relative;width:84px;height:84px;margin:0 auto;border-radius:50%;background:#fff7ed;display:grid;place-items:center;font-size:44px}
.ring{position:absolute;inset:-6px;border-radius:50%;border:3px solid transparent;border-top-color:#f97316;border-right-color:#ec4899;animation:spin 2s linear infinite}
h3{margin:14px 0 2px}p{margin:0;color:#78716c;font-size:14px}.st{display:flex;justify-content:space-around;margin:18px 0}.st b{display:block;font-size:18px}.st small{font-size:11px;color:#a8a29e}
button{width:100%;padding:11px;border:0;border-radius:12px;background:#0c0a09;color:#fff;font-weight:600;cursor:pointer}
@keyframes spin{to{transform:rotate(360deg)}}@keyframes up{from{opacity:0;transform:translateY(30px) scale(.95)}}`,
  },

  // ───────── 3D ─────────
  {
    id: '3d-cube', name: 'Rotating Cube', category: '3D',
    description: 'A pure-CSS 3D cube with gradient faces.',
    html: `<div class="sc"><div class="cube"><div class="f f1">1</div><div class="f f2">2</div><div class="f f3">3</div><div class="f f4">4</div><div class="f f5">5</div><div class="f f6">6</div></div></div>`,
    css: `${center}body{background:radial-gradient(#1e293b,#020617);perspective:800px}
.cube{width:140px;height:140px;position:relative;transform-style:preserve-3d;animation:r 8s linear infinite}
.f{position:absolute;inset:0;display:grid;place-items:center;font:900 48px system-ui;color:#fff;border:1px solid rgba(255,255,255,.4);background:linear-gradient(135deg,rgba(56,189,248,.7),rgba(168,85,247,.7));backdrop-filter:blur(2px)}
.f1{transform:translateZ(70px)}.f2{transform:rotateY(180deg) translateZ(70px)}.f3{transform:rotateY(90deg) translateZ(70px)}.f4{transform:rotateY(-90deg) translateZ(70px)}.f5{transform:rotateX(90deg) translateZ(70px)}.f6{transform:rotateX(-90deg) translateZ(70px)}
@keyframes r{to{transform:rotateX(360deg) rotateY(720deg)}}`,
  },
  {
    id: '3d-text', name: 'Extruded 3D Text', category: '3D',
    description: 'Stacked shadows create deep, swaying 3D type.',
    html: `<h1>POP</h1>`,
    css: `${center}body{background:#fde047;perspective:600px}
h1{font:900 140px/1 'Arial Black',system-ui;color:#fff;margin:0;text-shadow:${Array.from({ length: 14 }, (_, i) => `${i + 1}px ${i + 1}px 0 ${i < 13 ? '#ef4444' : 'rgba(0,0,0,.3)'}`).join(',')};animation:sw 3s ease-in-out infinite}
@keyframes sw{0%,100%{transform:rotateY(-15deg) rotateX(8deg)}50%{transform:rotateY(15deg) rotateX(-8deg)}}`,
  },
  {
    id: '3d-carousel', name: '3D Carousel', category: '3D',
    description: 'Cards orbit in a ring through 3D space.',
    html: `<div class="ring">${['🌸', '🌊', '🔥', '🌙', '⚡', '🍀', '💎', '🎈'].map((e, i) => `<div class="it" style="--i:${i}">${e}</div>`).join('')}</div>`,
    css: `${center}body{background:linear-gradient(#0f172a,#312e81);perspective:1000px;overflow:hidden}
.ring{position:relative;width:110px;height:140px;transform-style:preserve-3d;animation:spin 14s linear infinite}
.it{position:absolute;inset:0;display:grid;place-items:center;font-size:54px;border-radius:16px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.3);backdrop-filter:blur(6px);transform:rotateY(calc(var(--i)*45deg)) translateZ(230px);box-shadow:0 0 30px rgba(129,140,248,.4)}
@keyframes spin{from{transform:rotateX(-12deg) rotateY(0)}to{transform:rotateX(-12deg) rotateY(360deg)}}`,
  },
  {
    id: '3d-layers', name: 'Exploding Layers', category: '3D',
    description: 'Isometric UI layers that separate and stack.',
    html: `<div class="st">${['#f43f5e', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'].map((c, i) => `<div class="l" style="--i:${i};--c:${c}"></div>`).join('')}</div>`,
    css: `${center}body{background:#f5f5f4}
.st{position:relative;width:200px;height:200px;transform:rotateX(60deg) rotateZ(-45deg);transform-style:preserve-3d}
.l{position:absolute;inset:0;border-radius:24px;background:var(--c);opacity:.85;box-shadow:0 0 0 2px rgba(255,255,255,.5) inset;animation:ex 3s ease-in-out infinite alternate}
@keyframes ex{from{transform:translateZ(calc(var(--i)*6px))}to{transform:translateZ(calc(var(--i)*40px))}}`,
  },
  {
    id: '3d-sphere', name: 'Wireframe Globe', category: '3D',
    description: 'Spinning globe made of rotated rings.',
    html: `<div class="g">${Array.from({ length: 12 }, (_, i) => `<i style="--i:${i}"></i>`).join('')}${Array.from({ length: 5 }, (_, i) => `<b style="--i:${i}"></b>`).join('')}</div>`,
    css: `${center}body{background:#030712;perspective:900px}
.g{position:relative;width:220px;height:220px;transform-style:preserve-3d;animation:s 12s linear infinite}
.g i{position:absolute;inset:0;border:1.5px solid rgba(52,211,153,.7);border-radius:50%;transform:rotateY(calc(var(--i)*15deg));box-shadow:0 0 8px rgba(52,211,153,.4)}
.g b{position:absolute;left:50%;top:50%;width:calc(220px - var(--i)*40px);height:calc(220px - var(--i)*40px);border:1.5px solid rgba(34,211,238,.6);border-radius:50%;transform:translate(-50%,-50%) rotateX(90deg)}
@keyframes s{to{transform:rotateX(-20deg) rotateY(360deg)}}`,
  },

  // ───────── LIQUID ─────────
  {
    id: 'liquid-blob', name: 'Morphing Liquid Blob', category: 'Liquid',
    description: 'Organic blob that morphs shape and colour endlessly.',
    html: `<div class="b"></div>`,
    css: `${center}body{background:#0b0b12}
.b{width:260px;height:260px;background:linear-gradient(135deg,#ff6ec4,#7873f5,#4adede);background-size:200% 200%;animation:m 8s ease-in-out infinite,c 6s ease infinite;box-shadow:0 0 80px rgba(120,115,245,.5)}
@keyframes m{0%,100%{border-radius:42% 58% 70% 30%/45% 45% 55% 55%}33%{border-radius:70% 30% 46% 54%/30% 29% 71% 70%}66%{border-radius:28% 72% 38% 62%/63% 52% 48% 37%}}
@keyframes c{50%{background-position:100% 100%}}`,
  },
  {
    id: 'liquid-gooey', name: 'Gooey Metaballs', category: 'Liquid',
    description: 'SVG goo filter melts bouncing balls together.',
    html: `<svg width="0" height="0"><filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="12"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9"/></filter></svg>
<div class="w">${Array.from({ length: 6 }, (_, i) => `<span style="--i:${i}"></span>`).join('')}</div>`,
    css: `${center}body{background:#fff7ed}
.w{position:relative;width:300px;height:300px;filter:url(#goo)}
.w span{position:absolute;left:50%;top:50%;width:80px;height:80px;margin:-40px;border-radius:50%;background:#f97316;animation:o calc(3s + var(--i)*.7s) ease-in-out infinite alternate}
.w span:nth-child(even){background:#ec4899}
@keyframes o{0%{transform:rotate(calc(var(--i)*60deg)) translateX(0)}100%{transform:rotate(calc(var(--i)*60deg + 180deg)) translateX(100px)}}`,
  },
  {
    id: 'liquid-wave-page', name: 'Liquid Wave Footer Page', category: 'Liquid', height: 480,
    description: 'Landing section with layered liquid waves rolling underneath.',
    html: `<div class="c"><h1>Ocean Notes</h1><p>Calm, tidal journaling for busy minds.</p><button>Start writing</button></div>
<svg class="w" viewBox="0 0 1440 320" preserveAspectRatio="none"><path class="a" d="M0,160 C320,260 420,60 720,160 C1020,260 1120,60 1440,160 L1440,320 L0,320Z"/><path class="b" d="M0,200 C360,120 480,280 720,200 C960,120 1080,280 1440,200 L1440,320 L0,320Z"/></svg>`,
    css: `body{margin:0;height:100vh;background:linear-gradient(#e0f2fe,#bae6fd);font-family:system-ui;overflow:hidden;color:#0c4a6e}
.c{text-align:center;padding-top:70px;animation:up 1s both}h1{font-size:52px;margin:0}p{opacity:.8}button{padding:12px 24px;border:0;border-radius:99px;background:#0369a1;color:#fff;font-weight:600;cursor:pointer}
.w{position:absolute;bottom:0;width:200%;height:220px}
.a{fill:#0ea5e9;opacity:.6;animation:mv 7s linear infinite}.b{fill:#0369a1;animation:mv 11s linear infinite reverse}
@keyframes mv{to{transform:translateX(-50%)}}@keyframes up{from{opacity:0;transform:translateY(20px)}}`,
  },
  {
    id: 'liquid-glass-ripple', name: 'Liquid Glass Distortion', category: 'Liquid',
    description: 'Animated SVG turbulence warps text like water.',
    html: `<svg width="0" height="0"><filter id="liq"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="2" seed="3"><animate attributeName="baseFrequency" dur="10s" values="0.012 0.03;0.02 0.05;0.012 0.03" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" scale="30"/></filter></svg>
<h1>liquid</h1>`,
    css: `${center}body{background:linear-gradient(135deg,#134e4a,#0f172a)}
h1{font:900 120px/1 system-ui;margin:0;background:linear-gradient(90deg,#5eead4,#a5f3fc,#f0abfc);-webkit-background-clip:text;color:transparent;filter:url(#liq)}`,
  },
  {
    id: 'liquid-lava-bg', name: 'Lava Background Hero', category: 'Liquid', height: 480,
    description: 'Hero section floating over slow lava-lamp blobs.',
    html: `<div class="lava">${Array.from({ length: 7 }, (_, i) => `<span style="--i:${i}"></span>`).join('')}</div><div class="c"><h1>Melt the noise.</h1><p>Focus music that flows.</p></div>`,
    css: `body{margin:0;height:100vh;background:#1a0b2e;overflow:hidden;font-family:system-ui;color:#fff}
.lava{position:absolute;inset:0;filter:blur(30px) contrast(18);background:#1a0b2e}
.lava span{position:absolute;left:calc(var(--i)*14%);bottom:-80px;width:120px;height:120px;border-radius:50%;background:#ff4d6d;animation:rise calc(8s + var(--i)*1.3s) ease-in-out infinite alternate}
.lava span:nth-child(odd){background:#ff9e00}
.c{position:relative;text-align:center;padding-top:140px;mix-blend-mode:screen}h1{font-size:56px;margin:0;animation:up 1.2s both}p{opacity:.8}
@keyframes rise{to{transform:translateY(-480px) scale(1.4)}}@keyframes up{from{opacity:0;letter-spacing:.3em}}`,
  },

  // ───────── LOADERS ─────────
  {
    id: 'load-dots', name: 'Bouncing Dots', category: 'Loaders',
    description: 'Classic three-dot bounce with colour shift.',
    html: `<div class="d"><i></i><i></i><i></i></div>`,
    css: `${center}body{background:#faf5ff}.d{display:flex;gap:10px}.d i{width:18px;height:18px;border-radius:50%;background:#9333ea;animation:b .6s ease-in-out infinite alternate}.d i:nth-child(2){animation-delay:.2s;background:#c026d3}.d i:nth-child(3){animation-delay:.4s;background:#db2777}@keyframes b{to{transform:translateY(-24px)}}`,
  },
  {
    id: 'load-orbit', name: 'Orbit Loader', category: 'Loaders',
    description: 'Concentric rings spinning at different speeds.',
    html: `<div class="o"><i></i><i></i><i></i></div>`,
    css: `${center}body{background:#0f172a}.o{position:relative;width:110px;height:110px}.o i{position:absolute;inset:0;border-radius:50%;border:4px solid transparent;border-top-color:#38bdf8;animation:s 1s linear infinite}.o i:nth-child(2){inset:14px;border-top-color:#a78bfa;animation-duration:1.4s;animation-direction:reverse}.o i:nth-child(3){inset:28px;border-top-color:#f472b6;animation-duration:.8s}@keyframes s{to{transform:rotate(360deg)}}`,
  },
  {
    id: 'load-bars', name: 'Equalizer Bars', category: 'Loaders',
    description: 'Audio-style equalizer bars.',
    html: `<div class="e">${Array.from({ length: 6 }, (_, i) => `<i style="--d:${i * 0.12}s"></i>`).join('')}</div>`,
    css: `${center}body{background:#052e16}.e{display:flex;gap:6px;height:60px;align-items:flex-end}.e i{width:10px;height:100%;background:linear-gradient(#4ade80,#16a34a);border-radius:4px;animation:q 1s ease-in-out var(--d) infinite;transform-origin:bottom}@keyframes q{0%,100%{transform:scaleY(.2)}50%{transform:scaleY(1)}}`,
  },

  // ───────── TEXT ─────────
  {
    id: 'text-typewriter', name: 'Typewriter Headline', category: 'Text',
    description: 'Typing animation with a blinking caret.',
    html: `<h1>Hello, designer.</h1>`,
    css: `${center}body{background:#fffbeb}h1{font:700 40px 'Courier New',monospace;color:#78350f;overflow:hidden;white-space:nowrap;border-right:4px solid #78350f;width:16ch;animation:t 3s steps(16) infinite alternate,c .7s step-end infinite}@keyframes t{from{width:0}}@keyframes c{50%{border-color:transparent}}`,
  },
  {
    id: 'text-gradient-flow', name: 'Flowing Gradient Text', category: 'Text',
    description: 'Rainbow gradient that flows through the letters.',
    html: `<h1>Imagine more.</h1>`,
    css: `${center}body{background:#000}h1{font:900 64px system-ui;margin:0;background:linear-gradient(90deg,#f43f5e,#f59e0b,#84cc16,#06b6d4,#8b5cf6,#f43f5e);background-size:300%;-webkit-background-clip:text;color:transparent;animation:f 5s linear infinite}@keyframes f{to{background-position:300%}}`,
  },
  {
    id: 'text-wave-letters', name: 'Wavy Letters', category: 'Text',
    description: 'Each letter bobs on its own wave.',
    html: `<h1>${'Wavelength'.split('').map((ch, i) => `<span style="--i:${i}">${ch}</span>`).join('')}</h1>`,
    css: `${center}body{background:#ecfeff}h1{font:900 60px system-ui;color:#0e7490;margin:0}h1 span{display:inline-block;animation:w 1.4s ease-in-out calc(var(--i)*.08s) infinite}@keyframes w{50%{transform:translateY(-20px);color:#06b6d4}}`,
  },
];

export const DESIGN_CATEGORIES: DesignCategory[] = ['Websites', 'Scrolling', 'Buttons', 'Cards', '3D', 'Liquid', 'Loaders', 'Text'];

export function buildDoc(t: DesignTemplate) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}${t.css}</style></head><body>${t.html}</body></html>`;
}
