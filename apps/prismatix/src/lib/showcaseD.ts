import { doc } from './fx';

export const AURORA = doc('Aurora OS', 'family=Outfit:wght@300;500;700;800', `
body{background:#030712;color:#e8ecff;font-family:'Outfit',sans-serif;overflow-x:hidden}.progress{background:linear-gradient(90deg,#5eead4,#a78bfa,#f472b6)}
#au{position:fixed;inset:0;z-index:-1;width:100%;height:100%}
nav{position:sticky;top:14px;z-index:20;margin:14px auto 0;max-width:900px;display:flex;justify-content:space-between;align-items:center;padding:12px 22px;border-radius:99px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);backdrop-filter:blur(18px)}nav a{margin-left:22px;font-size:14px;opacity:.75}nav b{font-weight:800;letter-spacing:.04em}
.hero{min-height:92vh;display:grid;place-items:center;text-align:center;padding:80px 20px 40px}
.hero h1{font-size:clamp(52px,10vw,150px);font-weight:800;letter-spacing:-.05em;line-height:.9;background:linear-gradient(120deg,#fff 20%,#a5f3fc 40%,#c4b5fd 60%,#fff 80%);background-size:250% 100%;-webkit-background-clip:text;color:transparent;animation:sh 6s linear infinite}@keyframes sh{to{background-position:-250% 0}}
.hero p{font-size:20px;opacity:.7;max-width:560px;margin:22px auto 34px;font-weight:300}
.btn{display:inline-block;padding:16px 32px;border-radius:99px;background:#fff;color:#030712;font-weight:700;margin:0 6px}.btn.g{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.2)}
.win{max-width:1000px;margin:20px auto 0;border-radius:22px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(24px);box-shadow:0 60px 120px -40px #000;transform:perspective(1400px) rotateX(18deg);transition:transform 1.2s cubic-bezier(.2,.8,.2,1);overflow:hidden}.win.in{transform:perspective(1400px) rotateX(0)}
.bar{display:flex;gap:8px;padding:14px 18px;border-bottom:1px solid rgba(255,255,255,.1)}.bar i{width:12px;height:12px;border-radius:50%;background:#ff5f57}.bar i:nth-child(2){background:#febc2e}.bar i:nth-child(3){background:#28c840}
.desk{display:grid;grid-template-columns:200px 1fr;min-height:360px}.side{padding:18px;border-right:1px solid rgba(255,255,255,.08);font-size:14px;opacity:.75;line-height:2.3}
.apps{padding:28px;display:grid;grid-template-columns:repeat(4,1fr);gap:18px}.app{aspect-ratio:1;border-radius:24px;display:grid;place-items:center;font-size:40px;transition:transform .35s cubic-bezier(.2,.8,.2,1)}.app:hover{transform:translateY(-8px) scale(1.06)}
.f{max-width:1100px;margin:0 auto;padding:140px 24px;display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.gc{position:relative;padding:32px;border-radius:26px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);overflow:hidden}.gc::before{content:'';position:absolute;inset:0;background:radial-gradient(400px circle at var(--mx,50%) var(--my,50%),rgba(167,139,250,.25),transparent 50%);opacity:0;transition:opacity .3s}.gc:hover::before{opacity:1}
.gc h3{font-size:24px;margin:16px 0 8px}.gc p{opacity:.65;line-height:1.55}.gc .e{font-size:34px}
.big{text-align:center;padding:60px 24px 160px}.big h2{font-size:clamp(40px,7vw,96px);font-weight:800;letter-spacing:-.04em;line-height:1}
@media(max-width:800px){.f{grid-template-columns:1fr}.desk{grid-template-columns:1fr}.side{display:none}.apps{grid-template-columns:repeat(3,1fr)}nav div{display:none}}`,
`<canvas id="au"></canvas><div class="progress"></div>
<nav><b>◐ aurora</b><div><a>Features</a><a>Apps</a><a>Download</a></div></nav>
<header class="hero"><div><h1 class="split">Calm computing.</h1><p data-r>An operating system that feels like light through glass. Fast, private, and quietly beautiful.</p><div data-r data-d="200"><a class="btn" data-mag>Download Aurora 3</a><a class="btn g" data-mag>Watch the film</a></div></div></header>
<section style="padding:0 20px"><div class="win" data-r="s"><div class="bar"><i></i><i></i><i></i></div><div class="desk"><div class="side">◎ Home<br>✦ Focus<br>◷ Timeline<br>☁ Drive<br>⚙ Settings</div>
<div class="apps"><div class="app" style="background:linear-gradient(135deg,#5eead4,#0ea5e9)">✉️</div><div class="app" style="background:linear-gradient(135deg,#c4b5fd,#7c3aed)">🎧</div><div class="app" style="background:linear-gradient(135deg,#fda4af,#e11d48)">📷</div><div class="app" style="background:linear-gradient(135deg,#fde68a,#f59e0b)">🗒️</div><div class="app" style="background:linear-gradient(135deg,#86efac,#16a34a)">🗺️</div><div class="app" style="background:linear-gradient(135deg,#93c5fd,#2563eb)">💬</div><div class="app" style="background:linear-gradient(135deg,#f0abfc,#c026d3)">🎨</div><div class="app" style="background:linear-gradient(135deg,#e2e8f0,#64748b)">⚙️</div></div></div></div></section>
<section class="f"><div class="gc" data-tilt="8" data-r><div class="e">🫧</div><h3>Glass everywhere</h3><p>Real-time blur and light that reacts to what's behind every window.</p></div><div class="gc" data-tilt="8" data-r data-d="100"><div class="e">🔒</div><h3>Private by design</h3><p>On-device intelligence. Your files never leave your machine.</p></div><div class="gc" data-tilt="8" data-r data-d="200"><div class="e">⚡</div><h3>Boots in 3 seconds</h3><p>A brand new kernel tuned for instant everything.</p></div>
<div class="gc" data-tilt="8" data-r><div class="e">🌙</div><h3>Focus modes</h3><p>Your desktop reshapes itself for work, play and sleep.</p></div><div class="gc" data-tilt="8" data-r data-d="100"><div class="e">🔋</div><h3>All-day battery</h3><p>Up to 40% longer on the same hardware.</p></div><div class="gc" data-tilt="8" data-r data-d="200"><div class="e">🧩</div><h3>Runs your apps</h3><p>Over 2 million apps, plus your favorite web tools.</p></div></section>
<section class="big"><h2 data-r>Free for every<br>device you own.</h2><p data-r style="opacity:.6;margin:20px 0 30px">Download size: 2.1 GB · Works on Macs and PCs from 2018</p><a class="btn" data-mag data-r>Get Aurora →</a></section>`,
`(function(){var c=document.getElementById('au'),x=c.getContext('2d'),w,h,t=0;function rs(){w=c.width=innerWidth/3;h=c.height=innerHeight/3}rs();addEventListener('resize',rs);
(function f(){t+=.004;x.fillStyle='#030712';x.fillRect(0,0,w,h);x.globalCompositeOperation='lighter';var cols=['94,234,212','167,139,250','244,114,182'];for(var k=0;k<3;k++){var g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba('+cols[k]+',0)');g.addColorStop(.5,'rgba('+cols[k]+',.35)');g.addColorStop(1,'rgba('+cols[k]+',0)');x.fillStyle=g;x.beginPath();x.moveTo(0,h);for(var i=0;i<=w;i+=4){x.lineTo(i,h*.35+Math.sin(i*.012+t*(k+1)*2+k)*h*.15+Math.sin(i*.03-t*3)*h*.05)}x.lineTo(w,h);x.closePath();x.fill()}x.globalCompositeOperation='source-over';requestAnimationFrame(f)})();
document.querySelectorAll('.gc').forEach(function(el){el.addEventListener('mousemove',function(e){var r=el.getBoundingClientRect();el.style.setProperty('--mx',e.clientX-r.left+'px');el.style.setProperty('--my',e.clientY-r.top+'px')})})})();`);

export const KOI = doc('Koi — Tea House', 'family=Shippori+Mincho:wght@400;700;800&family=Zen+Kaku+Gothic+New:wght@400;500', `
body{background:#f3efe6;color:#1b1a17;font-family:'Zen Kaku Gothic New',sans-serif;overflow-x:hidden}.progress{background:#c2402e}
#rip{position:fixed;inset:0;z-index:0;pointer-events:none}main{position:relative;z-index:1}
h1,h2,h3{font-family:'Shippori Mincho',serif}
nav{display:flex;justify-content:space-between;align-items:center;padding:26px 6vw}nav b{font-family:'Shippori Mincho',serif;font-size:24px}nav b span{color:#c2402e}nav a{margin-left:28px;font-size:14px;letter-spacing:.12em}
.hero{min-height:88vh;display:grid;grid-template-columns:1fr auto;align-items:center;padding:0 6vw;gap:40px;position:relative}
.hero h1{font-size:clamp(56px,9vw,140px);line-height:.95;font-weight:800;letter-spacing:-.02em}.hero h1 em{font-style:normal;color:#c2402e}
.hero p{max-width:440px;margin-top:26px;font-size:18px;line-height:1.8;opacity:.75}
.vt{writing-mode:vertical-rl;font-family:'Shippori Mincho',serif;font-size:clamp(40px,6vw,88px);font-weight:800;color:#c2402e;letter-spacing:.2em}
.sun{position:absolute;right:16vw;top:16vh;width:260px;height:260px;border-radius:50%;background:#c2402e;z-index:-1;opacity:.92}
.btn{display:inline-block;margin-top:34px;padding:16px 34px;border:1.5px solid #1b1a17;border-radius:99px;font-weight:500;letter-spacing:.08em;transition:background .3s,color .3s}.btn:hover{background:#1b1a17;color:#f3efe6}
.menu{padding:120px 6vw;display:grid;grid-template-columns:1fr 1.3fr;gap:60px}.menu h2{font-size:clamp(40px,5vw,72px);line-height:1}
.item{display:flex;gap:16px;align-items:baseline;padding:22px 0;border-bottom:1px solid #1b1a1722;transition:padding .4s}.item:hover{padding-left:16px}.item h3{font-size:26px}.item .dots{flex:1;border-bottom:1px dotted #1b1a1755}.item b{font-family:'Shippori Mincho',serif;font-size:22px;color:#c2402e}.item small{display:block;opacity:.6;margin-top:4px;font-size:14px}
.cer{background:#1b1a17;color:#f3efe6;padding:140px 6vw;display:grid;grid-template-columns:repeat(4,1fr);gap:24px;text-align:center}.cer h2{grid-column:1/-1;font-size:clamp(36px,5vw,64px);margin-bottom:40px}.cer div{padding:30px 10px;border-top:1px solid #f3efe633}.cer b{font-family:'Shippori Mincho',serif;font-size:56px;color:#e0a96d;display:block}.cer p{opacity:.7;margin-top:8px}
.visit{padding:140px 6vw;text-align:center}.visit h2{font-size:clamp(46px,8vw,120px);line-height:.95}
@media(max-width:820px){.hero,.menu{grid-template-columns:1fr}.vt{display:none}.sun{width:160px;height:160px;right:6vw}.cer{grid-template-columns:1fr 1fr}nav div{display:none}}`,
`<canvas id="rip"></canvas><div class="progress"></div><main>
<nav><b>鯉 Koi<span>.</span></b><div><a>MENU</a><a>CEREMONY</a><a>VISIT</a></div></nav>
<header class="hero"><div class="sun" data-par=".15"></div><div><h1 data-r>Slow tea<br>for a <em>fast</em><br>world.</h1><p data-r data-d="150">A Kyoto-style tea house in the middle of the city. Hand-whisked matcha, seasonal wagashi, and an hour of quiet. Click anywhere to make a ripple.</p><a class="btn" data-mag data-r data-d="300">Reserve a seat</a></div><div class="vt" data-r="s">一期一会</div></header>
<section class="menu"><div><h2 data-r>The<br>menu</h2><p data-r style="margin-top:20px;opacity:.7;line-height:1.8;max-width:320px">Leaves sourced from three family farms in Uji, picked by hand each spring.</p></div><div>
<div class="item" data-r><div><h3>Ceremonial Matcha</h3><small>Whisked to order · Uji, first harvest</small></div><span class="dots"></span><b>¥1,200</b></div>
<div class="item" data-r><div><h3>Hojicha Latte</h3><small>Roasted green tea · oat milk</small></div><span class="dots"></span><b>¥950</b></div>
<div class="item" data-r><div><h3>Gyokuro Flight</h3><small>Three shade-grown teas, tasted slowly</small></div><span class="dots"></span><b>¥2,400</b></div>
<div class="item" data-r><div><h3>Seasonal Wagashi</h3><small>Changes with the moon · ask today's</small></div><span class="dots"></span><b>¥700</b></div></div></section>
<section class="cer"><h2 data-r>The ceremony</h2><div data-r><b>01</b><p>Purify the bowl</p></div><div data-r data-d="100"><b>02</b><p>Sift the matcha</p></div><div data-r data-d="200"><b>03</b><p>Whisk in an M shape</p></div><div data-r data-d="300"><b>04</b><p>Turn, bow and sip</p></div></section>
<section class="visit"><h2 data-r>Come sit<br>with us.</h2><p data-r style="margin-top:20px;opacity:.7">12 Willow Lane · Open daily 10–7 · No laptops after 3pm</p><a class="btn" data-mag data-r>Book the tatami room</a></section></main>`,
`(function(){var c=document.getElementById('rip'),x=c.getContext('2d'),R=[],P=[];function rs(){c.width=innerWidth;c.height=innerHeight}rs();addEventListener('resize',rs);
addEventListener('click',function(e){R.push({x:e.clientX,y:e.clientY,r:0,a:1});R.push({x:e.clientX,y:e.clientY,r:-30,a:1})});
for(var i=0;i<18;i++)P.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,s:6+Math.random()*8,v:.4+Math.random()*.8,r:Math.random()*6,o:Math.random()*6});
(function f(){x.clearRect(0,0,c.width,c.height);R.forEach(function(q){q.r+=2.2;q.a-=.008;if(q.r>0){x.strokeStyle='rgba(194,64,46,'+Math.max(0,q.a)*.5+')';x.lineWidth=1.5;x.beginPath();x.ellipse(q.x,q.y,q.r,q.r*.45,0,0,7);x.stroke()}});R=R.filter(function(q){return q.a>0});
P.forEach(function(p){p.y+=p.v;p.x+=Math.sin(p.y*.01+p.o)*.6;p.r+=.01;if(p.y>c.height+20){p.y=-20;p.x=Math.random()*c.width}x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle='rgba(240,160,170,.75)';x.beginPath();x.ellipse(0,0,p.s,p.s*.55,0,0,7);x.fill();x.restore()});requestAnimationFrame(f)})()})();`);

export const SYNTH = doc('SYNTH/LABS', 'family=Space+Grotesk:wght@400;700&family=IBM+Plex+Mono:wght@400;600', `
body{background:#0a0a0a;color:#d7ffd9;font-family:'IBM Plex Mono',monospace;overflow-x:hidden}.progress{background:#39ff6a}
#mx{position:fixed;inset:0;z-index:-1;opacity:.28}
h1,h2,h3{font-family:'Space Grotesk',sans-serif}
nav{display:flex;justify-content:space-between;padding:18px 4vw;border-bottom:1px solid #39ff6a33;font-size:13px;text-transform:uppercase;letter-spacing:.1em;background:#0a0a0acc;position:sticky;top:0;z-index:5;backdrop-filter:blur(8px)}nav a{margin-left:24px}nav a:hover{color:#39ff6a}
.hero{min-height:90vh;padding:12vh 4vw 0;position:relative}
.hero h1{font-size:clamp(56px,13vw,220px);line-height:.82;letter-spacing:-.06em;color:#fff;text-transform:uppercase}.hero h1 span{color:#39ff6a}
.term{margin-top:40px;max-width:620px;border:1px solid #39ff6a55;background:#0a0a0add;padding:18px 20px;font-size:14px;line-height:1.9;box-shadow:0 0 40px #39ff6a22}.term b{color:#39ff6a}.cur{display:inline-block;width:9px;height:17px;background:#39ff6a;vertical-align:middle;animation:bl 1s steps(1) infinite}@keyframes bl{50%{opacity:0}}
.work{padding:120px 4vw}.work h2{font-size:clamp(40px,7vw,110px);color:#fff;letter-spacing:-.04em;margin-bottom:40px}
.row{display:grid;grid-template-columns:80px 1fr 1fr 120px;gap:20px;padding:28px 0;border-top:1px solid #39ff6a33;align-items:center;transition:background .2s,color .2s,padding .3s;cursor:pointer}.row:hover{background:#39ff6a;color:#0a0a0a;padding-left:20px}.row h3{font-size:clamp(22px,3vw,40px)}.row:hover h3{color:#0a0a0a}.row h3{color:#fff}
.svc{display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid #39ff6a33;border-left:1px solid #39ff6a33;margin:0 4vw}.svc div{padding:40px 28px;border-right:1px solid #39ff6a33;border-bottom:1px solid #39ff6a33;min-height:260px;transition:background .3s}.svc div:hover{background:#39ff6a11}.svc b{font-size:12px;color:#39ff6a}.svc h3{font-size:30px;color:#fff;margin:60px 0 10px}.svc p{opacity:.7;font-size:14px;line-height:1.7}
.end{padding:160px 4vw;text-align:center}.end h2{font-size:clamp(44px,9vw,150px);color:#fff;letter-spacing:-.05em;line-height:.9}.end a{display:inline-block;margin-top:40px;padding:20px 40px;background:#39ff6a;color:#0a0a0a;font-weight:600;text-transform:uppercase;letter-spacing:.1em}
@media(max-width:800px){.svc{grid-template-columns:1fr}.row{grid-template-columns:50px 1fr}.row span:nth-child(3),.row span:nth-child(4){display:none}nav div{display:none}}`,
`<canvas id="mx"></canvas><div class="progress"></div>
<nav><span>SYNTH/LABS ©2027</span><div><a data-scr>Work</a><a data-scr>Services</a><a data-scr>Contact</a></div></nav>
<header class="hero"><h1><span data-scr>Synth</span><br><span style="color:#fff" data-scr>etic</span><br>Labs_</h1>
<div class="term" data-r><b>$</b> whoami<br>&gt; a creative technology studio for brands that refuse to be boring<br><b>$</b> ls ./capabilities<br>&gt; webgl · generative · ai · interactive installations<br><b>$</b> <span class="cur"></span></div></header>
<section class="work"><h2 data-r>Selected work</h2>
<div class="row" data-r><span>001</span><h3 data-scr>Neon Atlas</h3><span>WebGL world map</span><span>2026</span></div>
<div class="row" data-r><span>002</span><h3 data-scr>Echo Chamber</h3><span>Generative sound</span><span>2026</span></div>
<div class="row" data-r><span>003</span><h3 data-scr>Quiet Machines</h3><span>AI installation</span><span>2025</span></div>
<div class="row" data-r><span>004</span><h3 data-scr>Paper Rockets</h3><span>Interactive campaign</span><span>2025</span></div></section>
<section class="svc"><div data-r><b>[01]</b><h3>Creative code</h3><p>Shaders, particles and physics that make people stop scrolling.</p></div><div data-r data-d="100"><b>[02]</b><h3>Brand worlds</h3><p>Identity systems that move, react and evolve with your audience.</p></div><div data-r data-d="200"><b>[03]</b><h3>AI products</h3><p>Useful, human-centred tools built on the latest models.</p></div></section>
<section class="end"><h2 data-r>Let's build<br>something weird.</h2><a data-mag>hello@synthlabs.dev</a></section>`,
`(function(){var c=document.getElementById('mx'),x=c.getContext('2d'),cols,drops,fs=16,ch='アイウエオカキクケコサシスセソ01<>/{}[]#$%&*+=';function rs(){c.width=innerWidth;c.height=innerHeight;cols=Math.floor(c.width/fs);drops=[];for(var i=0;i<cols;i++)drops[i]=Math.random()*-50}rs();addEventListener('resize',rs);
setInterval(function(){x.fillStyle='rgba(10,10,10,.12)';x.fillRect(0,0,c.width,c.height);x.fillStyle='#39ff6a';x.font=fs+'px IBM Plex Mono';for(var i=0;i<cols;i++){x.fillText(ch[Math.floor(Math.random()*ch.length)],i*fs,drops[i]*fs);if(drops[i]*fs>c.height&&Math.random()>.975)drops[i]=0;drops[i]++}},50);
var G='!<>-_/[]{}=+*^?#';document.querySelectorAll('[data-scr]').forEach(function(el){var orig=el.textContent,run=false;el.addEventListener('mouseenter',function(){if(run)return;run=true;var f=0;var iv=setInterval(function(){el.textContent=orig.split('').map(function(c,i){return i<f/2?orig[i]:(c===' '?' ':G[Math.floor(Math.random()*G.length)])}).join('');f++;if(f/2>=orig.length){clearInterval(iv);el.textContent=orig;run=false}},30)})})})();`);

export const ORBITAL = doc('Orbital — Space Travel', 'family=Unbounded:wght@400;700;900&family=Sora:wght@300;400;600', `
body{background:#000;color:#fff;font-family:'Sora',sans-serif;overflow-x:hidden}.progress{background:linear-gradient(90deg,#ff8a3d,#ffd36e)}
#st{position:fixed;inset:0;z-index:-1}
h1,h2,h3{font-family:'Unbounded',sans-serif}
nav{display:flex;justify-content:space-between;align-items:center;padding:24px 5vw;position:relative;z-index:3}nav b{font-family:'Unbounded';letter-spacing:.2em;font-size:14px}nav a{margin-left:26px;font-size:13px;opacity:.75;letter-spacing:.08em}
.hero{min-height:94vh;display:grid;grid-template-columns:1.1fr 1fr;align-items:center;padding:0 5vw;gap:30px}
.hero h1{font-size:clamp(44px,7.4vw,118px);font-weight:900;line-height:.92;letter-spacing:-.03em}.hero h1 span{background:linear-gradient(90deg,#ff8a3d,#ffd36e);-webkit-background-clip:text;color:transparent}
.hero p{font-size:18px;opacity:.7;max-width:460px;margin:24px 0 34px;line-height:1.7;font-weight:300}
.btn{display:inline-block;padding:17px 34px;border-radius:99px;background:linear-gradient(90deg,#ff8a3d,#ffd36e);color:#120700;font-weight:600}
.planet{position:relative;width:min(460px,80vw);aspect-ratio:1;margin:auto}.ball{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 30% 30%,#ffd9a8,#ff8a3d 35%,#7a2400 70%,#1a0500);box-shadow:inset -40px -30px 80px #000,0 0 120px #ff8a3d55;overflow:hidden}
.ball::before{content:'';position:absolute;inset:0;background:repeating-linear-gradient(170deg,transparent 0 22px,rgba(0,0,0,.18) 22px 34px,transparent 34px 60px);animation:spin 18s linear infinite;width:200%}@keyframes spin{to{transform:translateX(-50%)}}
.ring{position:absolute;left:-22%;right:-22%;top:44%;height:12%;border-radius:50%;border:10px solid rgba(255,211,110,.55);transform:rotate(-16deg);box-shadow:0 0 30px rgba(255,211,110,.3)}
.moon{position:absolute;width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 30% 30%,#fff,#888);top:50%;left:50%;margin:-22px;animation:orb 9s linear infinite}@keyframes orb{from{transform:rotate(0) translateX(min(300px,52vw)) rotate(0)}to{transform:rotate(360deg) translateX(min(300px,52vw)) rotate(-360deg)}}
.trips{padding:140px 5vw}.trips h2,.lift h2{font-size:clamp(36px,5.6vw,84px);font-weight:900;letter-spacing:-.03em;margin-bottom:50px}
.tg{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}.tc{border-radius:28px;padding:30px;min-height:420px;display:flex;flex-direction:column;justify-content:flex-end;position:relative;overflow:hidden;border:1px solid #ffffff1f;background:#0b0b10}
.tc .orb{position:absolute;top:30px;right:30px;width:150px;height:150px;border-radius:50%;transition:transform 1s cubic-bezier(.2,.8,.2,1)}.tc:hover .orb{transform:scale(1.25) translate(-20px,20px)}
.tc small{opacity:.6;letter-spacing:.15em;font-size:11px}.tc h3{font-size:30px;margin:8px 0}.tc b{color:#ffd36e;font-size:20px}
.lift{padding:60px 5vw 140px;display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:center}
.count{display:flex;gap:16px;flex-wrap:wrap}.count div{flex:1;min-width:110px;border:1px solid #ffffff22;border-radius:22px;padding:24px;text-align:center}.count b{font-family:'Unbounded';font-size:44px;display:block}.count small{opacity:.6;letter-spacing:.15em;font-size:11px}
@media(max-width:860px){.hero,.lift{grid-template-columns:1fr}.tg{grid-template-columns:1fr}nav div{display:none}}`,
`<canvas id="st"></canvas><div class="progress"></div>
<nav><b>ORBITAL</b><div><a>VOYAGES</a><a>FLEET</a><a>TRAINING</a></div></nav>
<header class="hero"><div><h1 data-r>The weekend<br>trip that<br><span>leaves Earth.</span></h1><p data-r data-d="150">Zero-g sunsets, a night on the lunar ring, and the best view of home there is. Scroll to warp.</p><a class="btn" data-mag data-r data-d="300">Reserve your seat</a></div>
<div class="planet" data-r="s"><div class="ring" style="z-index:0"></div><div class="ball"></div><div class="ring" style="clip-path:inset(50% 0 0 0)"></div><div class="moon"></div></div></header>
<section class="trips"><h2 data-r>Voyages</h2><div class="tg">
<div class="tc" data-tilt="10" data-r><div class="orb" style="background:radial-gradient(circle at 30% 30%,#9fe8ff,#1f6bff 50%,#02103a)"></div><small>LOW ORBIT · 3 DAYS</small><h3>Blue Marble</h3><p style="opacity:.65">16 sunrises a day from the Cupola lounge.</p><b>From $240k</b></div>
<div class="tc" data-tilt="10" data-r data-d="100"><div class="orb" style="background:radial-gradient(circle at 30% 30%,#fff,#9a9a9a 50%,#1a1a1a)"></div><small>LUNAR · 8 DAYS</small><h3>Sea of Tranquility</h3><p style="opacity:.65">Walk where Apollo landed, then sleep on the ring.</p><b>From $1.2M</b></div>
<div class="tc" data-tilt="10" data-r data-d="200"><div class="orb" style="background:radial-gradient(circle at 30% 30%,#ffc2a0,#d3471b 50%,#3a0d00)"></div><small>MARS FLYBY · 7 MONTHS</small><h3>Red Horizon</h3><p style="opacity:.65">The longest, quietest road trip in history.</p><b>Waitlist</b></div></div></section>
<section class="lift"><div><h2 data-r>Next launch</h2><p data-r style="opacity:.7;line-height:1.7">Cape Canaveral, Pad 39B. Crew of six. Window opens at dawn.</p></div><div class="count" data-r><div><b id="cd-d">00</b><small>DAYS</small></div><div><b id="cd-h">00</b><small>HOURS</small></div><div><b id="cd-m">00</b><small>MIN</small></div><div><b id="cd-s">00</b><small>SEC</small></div></div></section>`,
`(function(){var c=document.getElementById('st'),x=c.getContext('2d'),S=[],w,h,v=.002,lastY=scrollY;function rs(){w=c.width=innerWidth;h=c.height=innerHeight}rs();addEventListener('resize',rs);for(var i=0;i<600;i++)S.push({x:Math.random()*2-1,y:Math.random()*2-1,z:Math.random()});
addEventListener('scroll',function(){v=Math.min(.05,v+Math.abs(scrollY-lastY)*.0004);lastY=scrollY},{passive:true});
(function f(){v+=(.002-v)*.04;x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,0,w,h);for(var i=0;i<S.length;i++){var s=S[i],pz=s.z;s.z-=v;if(s.z<=.01){s.z=1;s.x=Math.random()*2-1;s.y=Math.random()*2-1;pz=1}var k=w*.5,sx=s.x/s.z*k+w/2,sy=s.y/s.z*k+h/2,px=s.x/pz*k+w/2,py=s.y/pz*k+h/2;x.strokeStyle='rgba(255,'+(200+Math.floor(55*s.z))+',220,'+(1-s.z)+')';x.lineWidth=(1-s.z)*2.4;x.beginPath();x.moveTo(px,py);x.lineTo(sx,sy);x.stroke()}requestAnimationFrame(f)})();
var T=Date.now()+((23*24+7)*3600+42*60)*1000;function p(n){return(n<10?'0':'')+n}setInterval(function(){var d=Math.max(0,T-Date.now())/1000;document.getElementById('cd-d').textContent=p(Math.floor(d/86400));document.getElementById('cd-h').textContent=p(Math.floor(d%86400/3600));document.getElementById('cd-m').textContent=p(Math.floor(d%3600/60));document.getElementById('cd-s').textContent=p(Math.floor(d%60))},1000)})();`);
