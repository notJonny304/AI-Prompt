import { doc } from './fx';

export const NEBULA = doc('Nebula AI', 'family=Inter:wght@400;500;700;800', `
body{background:#05060c;color:#e9ecff;font-family:Inter,sans-serif;overflow-x:hidden}
#net{position:fixed;inset:0;z-index:0}.wrap{position:relative;z-index:1}
.progress{background:linear-gradient(90deg,#7cf,#b8f,#f7a)}
nav{position:sticky;top:14px;margin:14px auto 0;max-width:1100px;display:flex;align-items:center;justify-content:space-between;padding:12px 18px;border-radius:16px;background:rgba(20,22,40,.55);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,.08);z-index:5}
nav b{font-weight:800;letter-spacing:-.02em}nav .l a{margin:0 14px;font-size:14px;color:#a8aed0;transition:color .2s}nav .l a:hover{color:#fff}
.btn{display:inline-block;padding:12px 22px;border-radius:12px;font-weight:600;font-size:15px;cursor:pointer;border:0}
.b1{background:linear-gradient(135deg,#7cf,#b8f);color:#05060c;box-shadow:0 10px 40px -10px #9af}.b2{background:rgba(255,255,255,.06);color:#fff;border:1px solid rgba(255,255,255,.14)}
.hero{max-width:1000px;margin:0 auto;text-align:center;padding:130px 24px 80px}
.tag{display:inline-flex;gap:8px;align-items:center;padding:6px 14px 6px 6px;border-radius:99px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);font-size:13px;color:#c5cbef}.tag i{font-style:normal;background:#b8f;color:#05060c;border-radius:99px;padding:2px 9px;font-weight:700}
h1{font-size:clamp(44px,8vw,96px);line-height:.98;letter-spacing:-.045em;margin:26px 0 22px;font-weight:800}
h1 em{font-style:normal;background:linear-gradient(90deg,#7cf,#b8f,#f7a,#7cf);background-size:300%;-webkit-background-clip:text;color:transparent;animation:sh 6s linear infinite}@keyframes sh{to{background-position:300%}}
.hero p{font-size:19px;color:#a8aed0;max-width:560px;margin:0 auto 36px;line-height:1.6}
.shot{max-width:1060px;margin:40px auto 0;border-radius:20px;padding:1px;background:linear-gradient(160deg,rgba(124,204,255,.6),rgba(255,255,255,.04) 40%,rgba(247,170,255,.5))}
.shot>div{border-radius:19px;background:#0b0d1a;height:420px;display:grid;grid-template-columns:200px 1fr;overflow:hidden}
.side{border-right:1px solid #1b1f38;padding:18px}.side div{height:10px;border-radius:5px;background:#1b1f38;margin:14px 0}.side div:nth-child(2){width:70%;background:#2c3466}
.main{padding:24px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px;align-content:start}.kpi{background:#11142a;border-radius:14px;padding:16px;border:1px solid #1b1f38}.kpi b{font-size:28px;display:block;margin-top:6px}.kpi small{color:#7a80a8}
.chart{grid-column:1/-1;height:210px;background:#11142a;border-radius:14px;border:1px solid #1b1f38;position:relative;overflow:hidden}
.chart path{stroke-dasharray:1400;stroke-dashoffset:1400;animation:draw 3s .6s ease forwards}@keyframes draw{to{stroke-dashoffset:0}}
.logos{padding:70px 0;color:#5c6290;font-weight:700;font-size:22px;letter-spacing:.06em;mask-image:linear-gradient(90deg,transparent,#000 15%,#000 85%,transparent)}
section.s{max-width:1100px;margin:0 auto;padding:90px 24px}h2{font-size:clamp(32px,5vw,54px);letter-spacing:-.035em;line-height:1.05;font-weight:800;margin-bottom:14px}.sub{color:#a8aed0;font-size:18px;max-width:520px}
.bento{display:grid;grid-template-columns:repeat(6,1fr);grid-auto-rows:220px;gap:16px;margin-top:48px}
.card{position:relative;border-radius:20px;background:#0c0f20;border:1px solid #1c2142;padding:26px;overflow:hidden}
.card::before{content:'';position:absolute;inset:0;background:radial-gradient(400px circle at var(--mx,50%) var(--my,50%),rgba(150,170,255,.16),transparent 45%);opacity:0;transition:opacity .3s}.card:hover::before{opacity:1}
.card h3{font-size:21px;margin-bottom:8px}.card p{color:#8f95bd;font-size:15px;line-height:1.5}
.c1{grid-column:span 4;grid-row:span 2}.c2{grid-column:span 2}.c3{grid-column:span 2}.c4{grid-column:span 3}.c5{grid-column:span 3}
.orb{position:absolute;right:-60px;bottom:-60px;width:320px;height:320px;border-radius:50%;background:conic-gradient(from 0deg,#7cf,#b8f,#f7a,#7cf);filter:blur(30px);opacity:.55;animation:spin 10s linear infinite}@keyframes spin{to{transform:rotate(1turn)}}
.ring{position:absolute;right:40px;bottom:40px;width:180px;height:180px;border-radius:50%;border:1px dashed #3a4280;animation:spin 30s linear infinite}.ring::after{content:'';position:absolute;top:-6px;left:50%;width:12px;height:12px;border-radius:50%;background:#7cf;box-shadow:0 0 20px #7cf}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;text-align:center;padding:60px 0;border-block:1px solid #1c2142}.stats b{font-size:52px;font-weight:800;letter-spacing:-.04em;background:linear-gradient(#fff,#8ea0ff);-webkit-background-clip:text;color:transparent}.stats span{display:block;color:#8f95bd;margin-top:4px}
.toggle{display:inline-flex;background:#0c0f20;border:1px solid #1c2142;border-radius:12px;padding:4px;margin:28px 0 36px}.toggle button{background:none;border:0;color:#a8aed0;padding:9px 18px;border-radius:9px;font:600 14px Inter;cursor:pointer}.toggle .on{background:#1e2448;color:#fff}
.plans{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.plan{border-radius:20px;padding:30px;background:#0c0f20;border:1px solid #1c2142}.plan.hot{background:linear-gradient(#0c0f20,#0c0f20) padding-box,linear-gradient(160deg,#7cf,#b8f,#f7a) border-box;border:1px solid transparent;transform:translateY(-12px);box-shadow:0 30px 80px -30px #9af}
.plan .p{font-size:48px;font-weight:800;margin:14px 0}.plan .p small{font-size:16px;color:#8f95bd}.plan li{list-style:none;color:#a8aed0;margin:10px 0;font-size:15px}.plan li::before{content:'✓ ';color:#7cf}
.cta{text-align:center;border-radius:28px;padding:90px 24px;background:radial-gradient(ellipse at top,#26306a,#0b0d1a 70%);border:1px solid #232a55;position:relative;overflow:hidden}
footer{text-align:center;color:#5c6290;padding:50px;font-size:14px}
@media(max-width:800px){.bento{grid-template-columns:1fr}.bento .card{grid-column:auto!important;grid-row:auto!important}.stats,.plans{grid-template-columns:1fr 1fr}.shot>div{grid-template-columns:1fr}.side{display:none}nav .l{display:none}}`,
`<canvas id="net"></canvas><div class="progress"></div><div class="wrap">
<nav><b>◈ Nebula</b><div class="l"><a href="#f">Platform</a><a href="#p">Pricing</a><a href="#c">Customers</a></div><a class="btn b1" style="padding:9px 16px" data-mag>Start free</a></nav>
<header class="hero"><span class="tag"><i>NEW</i>Nebula 3 agents are live →</span>
<h1 class="split-host">Intelligence that<br><em>thinks in orbit.</em></h1>
<p>Nebula connects your data, your tools and your team into one living system of AI agents that work while you sleep.</p>
<a class="btn b1" data-mag>Launch your first agent</a> &nbsp; <a class="btn b2" data-mag>▶ Watch the film</a>
<div class="shot" data-r="s" data-tilt="6"><div><div class="side"><div></div><div></div><div></div><div></div><div></div></div><div class="main">
<div class="kpi"><small>Agents online</small><b data-count="1284">0</b></div><div class="kpi"><small>Tasks today</small><b data-count="48210">0</b></div><div class="kpi"><small>Hours saved</small><b data-count="932" data-suf="h">0</b></div>
<div class="chart"><svg viewBox="0 0 800 210" preserveAspectRatio="none" width="100%" height="100%"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#7cf"/><stop offset="1" stop-color="#f7a"/></linearGradient></defs><path d="M0 170 C80 160 120 120 200 130 S320 60 400 80 S520 150 600 90 S720 30 800 40" fill="none" stroke="url(#g)" stroke-width="3"/></svg></div></div></div></div></header>
<div class="logos marquee"><div>ORBITAL · VANTA · HELIX · QUASAR · LUMEN · STRATA · NOVA · KEPLER · ORBITAL · VANTA · HELIX · QUASAR · LUMEN · STRATA · NOVA · KEPLER ·</div></div>
<section class="s" id="f"><h2 data-r>Everything orbits<br>around your work.</h2><p class="sub" data-r data-d="100">A platform built from the ground up for autonomous, auditable AI.</p>
<div class="bento"><div class="card c1" data-tilt="5" data-r><h3>Agent Studio</h3><p>Design multi-step agents visually. Branch, loop, hand off to humans, and ship in minutes.</p><div class="orb"></div><div class="ring"></div></div>
<div class="card c2" data-tilt data-r data-d="80"><h3>Memory</h3><p>Long-term context across every conversation.</p></div><div class="card c3" data-tilt data-r data-d="160"><h3>Guardrails</h3><p>Policies that agents can't talk their way around.</p></div>
<div class="card c4" data-tilt data-r><h3>400+ connectors</h3><p>Slack, Salesforce, Postgres, GitHub and everything between.</p></div><div class="card c5" data-tilt data-r data-d="80"><h3>Realtime traces</h3><p>Watch every thought, tool call and token as it happens.</p></div></div></section>
<section class="s" id="c"><div class="stats"><div data-r><b data-count="99.99" data-suf="%">0</b><span>Uptime</span></div><div data-r data-d="80"><b data-count="12" data-suf="M">0</b><span>Agent runs / day</span></div><div data-r data-d="160"><b data-count="4800" data-suf="+">0</b><span>Teams</span></div><div data-r data-d="240"><b data-count="38" data-suf="ms">0</b><span>Median latency</span></div></div></section>
<section class="s" id="p" style="text-align:center"><h2 data-r>Simple, cosmic pricing</h2><div class="toggle"><button class="on" data-m="1">Monthly</button><button data-m=".8">Yearly −20%</button></div>
<div class="plans"><div class="plan" data-r><h3>Starter</h3><div class="p">$<span data-base="0">0</span><small>/mo</small></div><ul><li>3 agents</li><li>1k runs</li><li>Community support</li></ul></div>
<div class="plan hot" data-r data-d="100"><h3>Pro</h3><div class="p">$<span data-base="49">49</span><small>/mo</small></div><ul><li>Unlimited agents</li><li>100k runs</li><li>Realtime traces</li><li>Priority support</li></ul></div>
<div class="plan" data-r data-d="200"><h3>Enterprise</h3><div class="p">$<span data-base="199">199</span><small>/mo</small></div><ul><li>SSO & audit logs</li><li>Private cloud</li><li>Dedicated engineer</li></ul></div></div></section>
<section class="s"><div class="cta" data-r="s"><h2>Ready for liftoff?</h2><p class="sub" style="margin:0 auto 30px">Your first 1,000 runs are on us.</p><a class="btn b1" data-mag>Start building — free</a></div></section>
<footer>© 2026 Nebula Labs · Built with Prismatix</footer></div>`,
`(function(){var c=document.getElementById('net'),x=c.getContext('2d'),W,H,P=[],m={x:-999,y:-999};function rs(){W=c.width=innerWidth;H=c.height=innerHeight}rs();addEventListener('resize',rs);addEventListener('mousemove',function(e){m.x=e.clientX;m.y=e.clientY});
for(var i=0;i<90;i++)P.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.4,vy:(Math.random()-.5)*.4});
(function f(){x.clearRect(0,0,W,H);P.forEach(function(p){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;var dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy);if(d<140){p.x+=dx/d*1.5;p.y+=dy/d*1.5}x.fillStyle='rgba(170,190,255,.7)';x.beginPath();x.arc(p.x,p.y,1.4,0,7);x.fill()});
for(var i=0;i<P.length;i++)for(var j=i+1;j<P.length;j++){var d=Math.hypot(P[i].x-P[j].x,P[i].y-P[j].y);if(d<120){x.strokeStyle='rgba(140,160,255,'+(1-d/120)*.25+')';x.beginPath();x.moveTo(P[i].x,P[i].y);x.lineTo(P[j].x,P[j].y);x.stroke()}}requestAnimationFrame(f)})();
document.querySelectorAll('.toggle button').forEach(function(b){b.onclick=function(){document.querySelectorAll('.toggle button').forEach(function(o){o.classList.remove('on')});b.classList.add('on');document.querySelectorAll('[data-base]').forEach(function(s){s.textContent=Math.round(+s.dataset.base*+b.dataset.m)})}})})();`);

export const MAISON = doc('Maison Lumière', 'family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400&family=Manrope:wght@400;600', `
body{background:#0f0d0b;color:#efe6d8;font-family:Manrope,sans-serif;overflow-x:hidden}
.progress{background:#c9a36a}.serif{font-family:'Cormorant Garamond',serif}
nav{position:fixed;inset:0 0 auto;display:flex;justify-content:space-between;align-items:center;padding:26px 48px;z-index:10;mix-blend-mode:difference;color:#fff;font-size:13px;letter-spacing:.25em;text-transform:uppercase}
.hero{height:100vh;position:relative;overflow:hidden;display:grid;place-items:center;text-align:center}
.layer{position:absolute;inset:-10%}.l1{background:radial-gradient(ellipse at 30% 40%,#5a3a1d,transparent 55%),radial-gradient(ellipse at 75% 65%,#3c2412,transparent 50%),#120e0a}
.l2{background:radial-gradient(circle at 50% 120%,rgba(201,163,106,.45),transparent 50%)}
.candle{position:absolute;width:6px;height:6px;border-radius:50%;background:#ffd28a;box-shadow:0 0 30px 10px rgba(255,190,100,.5);animation:fl 2.5s ease-in-out infinite alternate}@keyframes fl{to{opacity:.55;transform:scale(.8)}}
.hero h1{font-family:'Cormorant Garamond',serif;font-weight:400;font-size:clamp(56px,11vw,150px);line-height:.9;letter-spacing:-.02em;position:relative}
.hero h1 i{color:#c9a36a}.hero p{letter-spacing:.4em;text-transform:uppercase;font-size:12px;margin-top:28px;opacity:.7;position:relative}
.scroll{position:absolute;bottom:34px;left:50%;width:1px;height:70px;background:linear-gradient(#c9a36a,transparent);animation:sd 2s infinite}@keyframes sd{0%{transform:scaleY(0);transform-origin:top}50%{transform:scaleY(1);transform-origin:top}51%{transform-origin:bottom}100%{transform:scaleY(0);transform-origin:bottom}}
.intro{max-width:900px;margin:0 auto;padding:160px 24px;text-align:center;font-size:clamp(26px,3.6vw,44px);line-height:1.35}
.intro span{color:#c9a36a;font-style:italic}
.menu{max-width:1100px;margin:0 auto;padding:40px 24px 140px}.menu h2{font-size:14px;letter-spacing:.35em;text-transform:uppercase;color:#c9a36a;margin-bottom:30px}
.dish{display:flex;align-items:baseline;gap:20px;padding:28px 0;border-top:1px solid #2a241d;cursor:pointer;transition:padding .4s}.dish:hover{padding-left:24px}
.dish h3{font-family:'Cormorant Garamond',serif;font-size:clamp(28px,4vw,46px);font-weight:400}.dish .d{flex:1;color:#9c8f7d;font-size:14px}.dish .pr{font-family:'Cormorant Garamond',serif;font-size:28px;color:#c9a36a}
#peek{position:fixed;width:260px;height:320px;border-radius:200px 200px 12px 12px;pointer-events:none;z-index:20;opacity:0;transform:translate(-50%,-50%) scale(.6) rotate(-6deg);transition:opacity .3s,transform .4s cubic-bezier(.2,.8,.2,1);box-shadow:0 40px 80px rgba(0,0,0,.6)}#peek.on{opacity:1;transform:translate(-50%,-50%) scale(1) rotate(-3deg)}
.gal{height:300vh;position:relative}.gal .stick{position:sticky;top:0;height:100vh;overflow:hidden;display:flex;align-items:center}
.track{display:flex;gap:40px;padding-left:10vw;will-change:transform}.ph{flex:0 0 46vh;height:62vh;border-radius:8px;position:relative;overflow:hidden}.ph b{position:absolute;bottom:20px;left:22px;font-family:'Cormorant Garamond',serif;font-size:32px;font-weight:400}
.res{max-width:640px;margin:0 auto;padding:140px 24px;text-align:center}.res h2{font-family:'Cormorant Garamond',serif;font-size:64px;font-weight:400;margin-bottom:40px}
.fs{display:grid;grid-template-columns:1fr 1fr;gap:16px}.fs input,.fs select{background:transparent;border:0;border-bottom:1px solid #3a3128;color:#efe6d8;padding:14px 4px;font:15px Manrope;outline:none;transition:border .3s}.fs input:focus{border-color:#c9a36a}
.fs button{grid-column:1/-1;margin-top:20px;padding:18px;background:#c9a36a;color:#0f0d0b;border:0;font:600 13px Manrope;letter-spacing:.3em;text-transform:uppercase;cursor:pointer;transition:letter-spacing .4s}.fs button:hover{letter-spacing:.45em}
footer{text-align:center;padding:60px;color:#6d6252;font-size:13px;letter-spacing:.2em}`,
`<div class="progress"></div><nav><span>Maison Lumière</span><span>Menu · Reserve</span></nav>
<header class="hero"><div class="layer l1" data-par=".35"></div><div class="layer l2" data-par=".15"></div>
<i class="candle" style="left:18%;top:62%"></i><i class="candle" style="left:80%;top:55%;animation-delay:-.8s"></i><i class="candle" style="left:64%;top:78%;animation-delay:-1.4s"></i><i class="candle" style="left:32%;top:30%;animation-delay:-.4s"></i>
<div><h1>Maison<br><i>Lumière</i></h1><p>Paris · Since 1924 · Two Michelin Stars</p></div><div class="scroll"></div></header>
<p class="intro serif" data-r>A table set by candlelight, where every course is <span>a quiet act of devotion</span> to the season and the soil.</p>
<section class="menu"><h2 data-r>Le Menu d'Hiver</h2>
<div class="dish" data-r data-c="#6b2d1a,#c9763a"><h3>Coquille Saint-Jacques</h3><span class="d">Brown butter, celeriac, black truffle</span><span class="pr">48</span></div>
<div class="dish" data-r data-c="#2d3b1a,#8aa05a"><h3>Pigeon en Croûte</h3><span class="d">Foie gras, Savoy cabbage, jus</span><span class="pr">64</span></div>
<div class="dish" data-r data-c="#3a1a2d,#a0506e"><h3>Betterave Rôtie</h3><span class="d">Smoked crème, hazelnut, sorrel</span><span class="pr">32</span></div>
<div class="dish" data-r data-c="#3b2a12,#e0b060"><h3>Soufflé au Grand Marnier</h3><span class="d">Crème anglaise, candied orange</span><span class="pr">24</span></div></section>
<div id="peek"></div>
<section class="gal"><div class="stick"><div class="track">
<div class="ph" style="background:linear-gradient(160deg,#c9a36a,#4a2e14)"><b>The Salon</b></div><div class="ph" style="background:linear-gradient(200deg,#8a4b2a,#1b120a)"><b>Le Cellier</b></div><div class="ph" style="background:linear-gradient(140deg,#e7d2b0,#6b4b2a)"><b>Pâtisserie</b></div><div class="ph" style="background:linear-gradient(180deg,#3a2a1a,#c98a4a)"><b>Terrasse</b></div><div class="ph" style="background:linear-gradient(120deg,#5a1e12,#d08a5a)"><b>Chef's Table</b></div></div></div></section>
<section class="res"><h2 data-r>Reserve a table</h2><form class="fs" data-r onsubmit="event.preventDefault();this.querySelector('button').textContent='Merci — see you soon ✦'"><input placeholder="Name" required><input placeholder="Email" type="email" required><input type="date" required><select><option>2 guests</option><option>4 guests</option><option>6 guests</option></select><button>Request reservation</button></form></section>
<footer>12 RUE DU FAUBOURG · PARIS</footer>`,
`(function(){var pk=document.getElementById('peek');document.querySelectorAll('.dish').forEach(function(d){d.addEventListener('mouseenter',function(){var c=d.dataset.c.split(',');pk.style.background='radial-gradient(circle at 40% 35%,'+c[1]+','+c[0]+' 70%)';pk.classList.add('on')});d.addEventListener('mouseleave',function(){pk.classList.remove('on')})});addEventListener('mousemove',function(e){pk.style.left=e.clientX+'px';pk.style.top=e.clientY+'px'});
var g=document.querySelector('.gal'),t=document.querySelector('.track');addEventListener('scroll',function(){var r=g.getBoundingClientRect(),p=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)));t.style.transform='translateX('+(-p*(t.scrollWidth-innerWidth*.8))+'px)'},{passive:true})})();`);

export const VOLT = doc('Volt GT', 'family=Archivo:wght@400;700;900&family=JetBrains+Mono', `
body{background:#000;color:#fff;font-family:Archivo,sans-serif;overflow-x:hidden}.progress{background:#d4ff3a}
nav{position:fixed;top:0;left:0;right:0;display:flex;justify-content:space-between;padding:22px 40px;z-index:10;font:12px 'JetBrains Mono';letter-spacing:.15em}nav b{font:900 18px Archivo;letter-spacing:-.02em}
.hero{height:100vh;display:grid;place-items:center;position:relative;overflow:hidden}
.huge{font-weight:900;font-size:clamp(90px,24vw,360px);letter-spacing:-.06em;line-height:.8;color:transparent;-webkit-text-stroke:1px rgba(255,255,255,.25);position:absolute;white-space:nowrap}
.car{position:relative;width:min(760px,90vw);aspect-ratio:3/1}
.body{position:absolute;inset:18% 4% 26%;border-radius:45% 55% 18% 18%/80% 90% 20% 20%;background:linear-gradient(180deg,var(--paint,#d4ff3a),#1a1a1a 140%);box-shadow:inset 0 -20px 40px rgba(0,0,0,.6),0 40px 60px -20px var(--paint,#d4ff3a);transition:background .6s,box-shadow .6s}
.glass{position:absolute;left:30%;right:30%;top:8%;height:30%;border-radius:60% 60% 10% 10%;background:linear-gradient(180deg,#223,#000);border:1px solid #333}
.wheel{position:absolute;bottom:4%;width:19%;aspect-ratio:1;border-radius:50%;background:repeating-conic-gradient(#222 0 15deg,#555 15deg 30deg);border:8px solid #111;box-shadow:0 0 0 3px #333;animation:rot .6s linear infinite}.w1{left:12%}.w2{right:12%}@keyframes rot{to{transform:rotate(1turn)}}
.road{position:absolute;bottom:22%;left:0;right:0;height:2px;background:repeating-linear-gradient(90deg,#d4ff3a 0 40px,transparent 40px 80px);animation:road .4s linear infinite;opacity:.5}@keyframes road{to{background-position:-80px 0}}
.paints{position:absolute;bottom:60px;display:flex;gap:12px}.paints button{width:28px;height:28px;border-radius:50%;border:2px solid #333;cursor:pointer;transition:transform .2s}.paints button:hover{transform:scale(1.2)}
.story{height:400vh;position:relative}.story .stick{position:sticky;top:0;height:100vh;display:grid;grid-template-columns:1fr 1fr;align-items:center;padding:0 8vw;gap:40px}
.spec{font:12px 'JetBrains Mono';letter-spacing:.2em;color:#d4ff3a}.val{font-weight:900;font-size:clamp(80px,14vw,200px);letter-spacing:-.05em;line-height:.9}.unit{font-size:24px;color:#888}
.desc{font-size:22px;line-height:1.5;color:#aaa;max-width:420px}
.gauge{width:min(420px,40vw);aspect-ratio:1;border-radius:50%;background:conic-gradient(#d4ff3a calc(var(--g,0)*270deg),#1a1a1a 0 270deg,transparent 0);transform:rotate(-135deg);-webkit-mask:radial-gradient(circle,transparent 60%,#000 61%);mask:radial-gradient(circle,transparent 60%,#000 61%);justify-self:center}
.dots{position:absolute;right:30px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:10px}.dots i{width:6px;height:6px;border-radius:50%;background:#333;transition:all .3s}.dots i.on{background:#d4ff3a;height:24px;border-radius:3px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:2px;background:#222;margin:0 auto}.grid div{background:#000;padding:60px 40px;transition:background .4s}.grid div:hover{background:#0f1200}.grid b{display:block;font-size:42px;font-weight:900;color:#d4ff3a}
.order{text-align:center;padding:160px 20px}.order h2{font-size:clamp(50px,9vw,130px);font-weight:900;letter-spacing:-.05em;line-height:.9}
.ob{display:inline-block;margin-top:40px;padding:22px 48px;background:#d4ff3a;color:#000;font-weight:900;border-radius:99px;position:relative;overflow:hidden}.ob::after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.7) 50%,transparent 70%);transform:translateX(-100%);animation:shn 2.5s infinite}@keyframes shn{to{transform:translateX(100%)}}
@media(max-width:800px){.story .stick{grid-template-columns:1fr}.grid{grid-template-columns:1fr}}`,
`<div class="progress"></div><nav><b>VOLT</b><span>GT · 2027</span></nav>
<header class="hero"><div class="huge" data-par=".3">VOLT GT</div><div class="car" data-r="s"><div class="road"></div><div class="glass"></div><div class="body"></div><div class="wheel w1"></div><div class="wheel w2"></div></div>
<div class="paints"><button style="background:#d4ff3a" data-p="#d4ff3a"></button><button style="background:#ff3a5c" data-p="#ff3a5c"></button><button style="background:#3ad4ff" data-p="#3ad4ff"></button><button style="background:#e8e8e8" data-p="#e8e8e8"></button><button style="background:#ff9a1f" data-p="#ff9a1f"></button></div></header>
<section class="story"><div class="stick"><div><div class="spec" id="sk">0—100 KM/H</div><div class="val"><span id="sv">2.1</span><span class="unit" id="su">s</span></div><p class="desc" id="sd">Three motors. One relentless surge. Faster than you can finish the thought.</p></div><div class="gauge" id="gg"></div></div><div class="dots"><i class="on"></i><i></i><i></i><i></i></div></section>
<div class="grid"><div data-r><b data-count="1020" data-suf="hp">0</b>Peak output</div><div data-r data-d="100"><b data-count="720" data-suf="km">0</b>WLTP range</div><div data-r data-d="200"><b data-count="18" data-suf="min">0</b>10—80% charge</div></div>
<section class="order"><h2 data-r>Drive the<br>future first.</h2><a class="ob" data-mag>Reserve yours →</a></section>`,
`(function(){document.querySelectorAll('[data-p]').forEach(function(b){b.onclick=function(){document.documentElement.style.setProperty('--paint',b.dataset.p)}});
var S=[['0—100 KM/H',2.1,'s','Three motors. One relentless surge. Faster than you can finish the thought.'],['TOP SPEED',322,'km/h','Aero-sculpted at every edge, stable at speeds most cars only dream about.'],['RANGE',720,'km','A 120 kWh structural pack that turns road trips into a single charge.'],['WEIGHT',1840,'kg','Carbon monocoque. Lighter than its gas-powered rivals.']];
var st=document.querySelector('.story'),dots=document.querySelectorAll('.dots i'),last=-1;addEventListener('scroll',function(){var r=st.getBoundingClientRect(),p=Math.min(.999,Math.max(0,-r.top/(r.height-innerHeight))),i=Math.floor(p*4),lp=(p*4)%1;document.getElementById('gg').style.setProperty('--g',lp);if(i!==last){last=i;var s=S[i];document.getElementById('sk').textContent=s[0];document.getElementById('su').textContent=s[2];document.getElementById('sd').textContent=s[3];dots.forEach(function(d,k){d.classList.toggle('on',k===i)})}var s2=S[i];document.getElementById('sv').textContent=s2[1]<10?(s2[1]*Math.min(1,lp*1.4)).toFixed(1):Math.round(s2[1]*Math.min(1,lp*1.4))},{passive:true})})();`);
