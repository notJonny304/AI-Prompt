import { doc } from './fx';

export const HALO = doc('Halo — Wireless Audio', 'family=Manrope:wght@300;500;800', `
body{background:#0b0b0d;color:#f2f2f2;font-family:'Manrope',sans-serif;overflow-x:hidden;--c:#ff4d2e}.progress{background:var(--c)}
nav{display:flex;justify-content:space-between;align-items:center;padding:24px 6vw}nav b{letter-spacing:.3em;font-weight:800}nav a{margin-left:26px;font-size:14px;opacity:.7}
.hero{display:grid;grid-template-columns:1fr 1fr;align-items:center;min-height:86vh;padding:0 6vw;gap:40px}
.hero h1{font-size:clamp(50px,8vw,124px);font-weight:800;line-height:.9;letter-spacing:-.05em}.hero h1 em{font-style:normal;color:var(--c);transition:color .6s}
.hero p{opacity:.65;font-size:18px;max-width:420px;margin:22px 0 30px;line-height:1.7}
.disc{position:relative;width:min(440px,80vw);aspect-ratio:1;margin:auto;border-radius:50%;background:conic-gradient(from 0deg,var(--c),#111 30%,var(--c) 50%,#111 80%,var(--c));animation:rot 8s linear infinite;box-shadow:0 0 120px -10px var(--c);transition:box-shadow .6s}
.disc::after{content:'';position:absolute;inset:18%;border-radius:50%;background:radial-gradient(circle at 35% 30%,#3a3a3f,#0b0b0d 70%);box-shadow:inset 0 0 40px #000}@keyframes rot{to{transform:rotate(360deg)}}
.sw{display:flex;gap:12px;margin-top:20px}.sw button{width:34px;height:34px;border-radius:50%;border:2px solid #fff3;cursor:pointer;transition:transform .3s}.sw button:hover{transform:scale(1.2)}
.btn{display:inline-block;padding:16px 32px;border-radius:99px;background:var(--c);color:#0b0b0d;font-weight:800;transition:background .6s}
#viz{width:100%;height:220px;display:block}
.spec{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:#ffffff1a;margin:0 6vw;border-radius:24px;overflow:hidden}.spec div{background:#0b0b0d;padding:40px 24px}.spec b{font-size:48px;font-weight:800;display:block;color:var(--c);transition:color .6s}.spec small{opacity:.6}
.quote{padding:140px 6vw;text-align:center}.quote h2{font-size:clamp(34px,5vw,70px);font-weight:300;letter-spacing:-.03em;max-width:1000px;margin:auto;line-height:1.1}.quote h2 b{font-weight:800}
@media(max-width:820px){.hero{grid-template-columns:1fr}.spec{grid-template-columns:1fr 1fr}nav div{display:none}}`,
`<div class="progress"></div><nav><b>HALO</b><div><a>Headphones</a><a>Earbuds</a><a>Support</a></div></nav>
<header class="hero"><div><h1 data-r>Silence,<br><em>tuned</em><br>to you.</h1><p data-r data-d="120">Halo One adapts its noise cancelling 200 times a second, so the world fades and your music doesn't.</p><a class="btn" data-mag data-r data-d="240">Buy — $349</a>
<div class="sw" data-r data-d="320"><button style="background:#ff4d2e" data-c="#ff4d2e" aria-label="Ember"></button><button style="background:#3ad4ff" data-c="#3ad4ff" aria-label="Glacier"></button><button style="background:#c6ff3a" data-c="#c6ff3a" aria-label="Lime"></button><button style="background:#e7e7e7" data-c="#e7e7e7" aria-label="Pearl"></button></div></div>
<div class="disc" data-r="s"></div></header>
<section style="padding:60px 0"><canvas id="viz"></canvas></section>
<section class="spec"><div data-r><b><span data-count="60">0</span>h</b><small>Battery life</small></div><div data-r data-d="100"><b>-<span data-count="42">0</span>dB</b><small>Noise cancelling</small></div><div data-r data-d="200"><b><span data-count="248">0</span>g</b><small>Featherlight</small></div><div data-r data-d="300"><b><span data-count="10">0</span>min</b><small>For 5 hours of play</small></div></section>
<section class="quote"><h2 data-r>“The <b>best-sounding</b> headphones we've tested this year. It's not close.”</h2><p data-r style="opacity:.5;margin-top:24px">— Sound &amp; Vision</p></section>`,
`(function(){document.querySelectorAll('.sw button').forEach(function(b){b.onclick=function(){document.body.style.setProperty('--c',b.dataset.c)}});
var c=document.getElementById('viz'),x=c.getContext('2d'),t=0;function rs(){c.width=c.clientWidth;c.height=220}rs();addEventListener('resize',rs);
(function f(){t+=.03;x.clearRect(0,0,c.width,c.height);var col=getComputedStyle(document.body).getPropertyValue('--c'),n=Math.floor(c.width/8);x.fillStyle=col;for(var i=0;i<n;i++){var h=(Math.sin(i*.18+t*2)*.5+.5)*(Math.sin(i*.05-t)*.5+.5)*180+6;x.globalAlpha=.35+.65*(h/186);x.fillRect(i*8,110-h/2,5,h)}x.globalAlpha=1;requestAnimationFrame(f)})()})();`);

export const VERDANT = doc('Verdant — Plant Studio', 'family=Fraunces:opsz,wght@9..144,300;9..144,700&family=Work+Sans:wght@400;500', `
body{background:#eef1e6;color:#1d2b1f;font-family:'Work Sans',sans-serif;overflow-x:hidden}.progress{background:#3f7d4a}
h1,h2,h3{font-family:'Fraunces',serif;font-weight:300}
nav{display:flex;justify-content:space-between;padding:26px 6vw;align-items:center}nav b{font-family:'Fraunces';font-size:26px;font-weight:700}nav a{margin-left:24px;font-size:14px}
.hero{min-height:90vh;position:relative;display:grid;place-items:center;text-align:center;overflow:hidden}
.hero h1{font-size:clamp(56px,11vw,180px);line-height:.88;letter-spacing:-.04em;position:relative;z-index:2}.hero h1 i{color:#3f7d4a}
.vine{position:absolute;inset:0;width:100%;height:100%;z-index:1}.vine path{fill:none;stroke:#3f7d4a;stroke-width:3;stroke-linecap:round}
.leaf{position:absolute;font-size:60px;z-index:0;filter:drop-shadow(0 10px 20px #1d2b1f22)}
.btn{display:inline-block;margin-top:30px;padding:16px 34px;background:#1d2b1f;color:#eef1e6;border-radius:99px;position:relative;z-index:2}
.shop{padding:120px 6vw;display:grid;grid-template-columns:repeat(4,1fr);gap:22px}.shop h2{grid-column:1/-1;font-size:clamp(40px,6vw,84px);margin-bottom:20px}
.p{background:#fff;border-radius:28px;padding:22px;transition:transform .5s cubic-bezier(.2,.8,.2,1),box-shadow .5s}.p:hover{transform:translateY(-10px) rotate(-1deg);box-shadow:0 30px 60px -30px #1d2b1f55}
.pot{height:220px;border-radius:20px;display:grid;place-items:end center;font-size:110px;overflow:hidden}.pot span{transition:transform .8s cubic-bezier(.2,.8,.2,1);transform-origin:bottom}.p:hover .pot span{transform:scale(1.15) rotate(4deg)}
.p h3{font-size:24px;margin-top:16px}.p div.r{display:flex;justify-content:space-between;margin-top:6px;opacity:.7}
.care{background:#1d2b1f;color:#eef1e6;padding:140px 6vw;display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:center}.care h2{font-size:clamp(40px,5.5vw,76px);line-height:1}
.bar{margin:18px 0}.bar small{opacity:.7}.bar i{display:block;height:8px;border-radius:9px;background:#ffffff1a;margin-top:8px;overflow:hidden}.bar i b{display:block;height:100%;width:0;background:linear-gradient(90deg,#9fd88a,#3f7d4a);transition:width 1.6s cubic-bezier(.2,.8,.2,1)}.in .bar i b{width:var(--w)}
@media(max-width:860px){.shop{grid-template-columns:1fr 1fr}.care{grid-template-columns:1fr}nav div{display:none}}`,
`<div class="progress"></div><nav><b>verdant</b><div><a>Shop</a><a>Care</a><a>Workshops</a></div></nav>
<header class="hero"><svg class="vine" viewBox="0 0 1440 800" preserveAspectRatio="none"><path id="v1" d="M-20 700 C200 600 260 420 420 460 S640 700 760 520 S980 160 1160 260 S1380 520 1470 380"/><path id="v2" d="M-20 140 C180 220 300 80 480 160 S760 360 900 220 S1200 40 1470 120" style="opacity:.45"/></svg>
<span class="leaf" data-par="-.2" style="left:8%;top:18%">🌿</span><span class="leaf" data-par=".25" style="right:10%;top:22%">🪴</span><span class="leaf" data-par="-.12" style="left:16%;bottom:14%">🍃</span><span class="leaf" data-par=".18" style="right:18%;bottom:10%">🌱</span>
<div><h1 data-r>Grow<br><i>something</i><br>slower.</h1><a class="btn" data-mag data-r data-d="200">Find your plant</a></div></header>
<section class="shop"><h2 data-r>Bestsellers</h2>
<div class="p" data-r><div class="pot" style="background:#dfe7cf"><span>🪴</span></div><h3>Monstera</h3><div class="r"><span>Easy care</span><b>$48</b></div></div>
<div class="p" data-r data-d="100"><div class="pot" style="background:#f3e3d3"><span>🌵</span></div><h3>Saguaro</h3><div class="r"><span>Sun lover</span><b>$36</b></div></div>
<div class="p" data-r data-d="200"><div class="pot" style="background:#dbe8ea"><span>🌿</span></div><h3>Fern</h3><div class="r"><span>Shade happy</span><b>$29</b></div></div>
<div class="p" data-r data-d="300"><div class="pot" style="background:#efe0ec"><span>🌸</span></div><h3>Orchid</h3><div class="r"><span>Show-off</span><b>$54</b></div></div></section>
<section class="care"><h2 data-r>Every plant comes with a care plan.</h2><div data-r><div class="bar"><small>Light · bright, indirect</small><i><b style="--w:75%"></b></i></div><div class="bar"><small>Water · once a week</small><i><b style="--w:45%"></b></i></div><div class="bar"><small>Humidity · loves a mist</small><i><b style="--w:85%"></b></i></div><div class="bar"><small>Difficulty · beginner</small><i><b style="--w:20%"></b></i></div></div></section>`,
`(function(){var ps=[document.getElementById('v1'),document.getElementById('v2')];ps.forEach(function(p){var L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;p.dataset.l=L});
function d(){var k=Math.min(1,.35+scrollY/(innerHeight*.8));ps.forEach(function(p){p.style.strokeDashoffset=p.dataset.l*(1-k)})}addEventListener('scroll',d,{passive:true});setTimeout(d,100)})();`);

export const NOIR = doc('NOIR Film Festival', 'family=Bodoni+Moda:ital,wght@0,500;0,800;1,500&family=Inter+Tight:wght@400;600', `
body{background:#080808;color:#eee;font-family:'Inter Tight',sans-serif;overflow-x:hidden}.progress{background:#e8c37a}
h1,h2{font-family:'Bodoni Moda',serif}
.grain{position:fixed;inset:-50%;z-index:50;pointer-events:none;opacity:.08;background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence baseFrequency='.9'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");animation:gr .4s steps(3) infinite}@keyframes gr{50%{transform:translate(-4%,3%)}}
nav{display:flex;justify-content:space-between;padding:24px 5vw;font-size:12px;letter-spacing:.3em;text-transform:uppercase;position:relative;z-index:5}
.hero{height:100vh;position:relative;display:grid;place-items:center;overflow:hidden}
.hero h1{font-size:clamp(80px,19vw,320px);font-weight:800;letter-spacing:-.03em;line-height:.8;text-align:center}
.dim{color:#1c1c1c}.lit{position:absolute;inset:0;display:grid;place-items:center;color:#e8c37a;-webkit-mask:radial-gradient(circle 220px at var(--x,50%) var(--y,50%),#000 30%,transparent 100%);mask:radial-gradient(circle 220px at var(--x,50%) var(--y,50%),#000 30%,transparent 100%)}
.tag{position:absolute;bottom:8vh;width:100%;text-align:center;letter-spacing:.4em;font-size:12px;opacity:.6}
.reel{padding:120px 0}.reel h2{font-size:clamp(40px,6vw,88px);padding:0 5vw 40px;font-style:italic;font-weight:500}
.strip{display:flex;gap:24px;padding:0 5vw;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}.film{flex:0 0 min(380px,78vw);scroll-snap-align:start;border:10px solid #151515;border-left-width:22px;border-right-width:22px;position:relative;background:#111;transition:transform .5s}.film:hover{transform:scale(1.03) rotate(-1deg)}
.film::before,.film::after{content:'';position:absolute;top:0;bottom:0;width:10px;background:repeating-linear-gradient(#080808 0 10px,transparent 10px 22px)}.film::before{left:-17px}.film::after{right:-17px}
.frame{height:440px;display:flex;flex-direction:column;justify-content:flex-end;padding:24px}.frame small{letter-spacing:.25em;opacity:.6;font-size:11px}.frame h3{font-family:'Bodoni Moda';font-size:34px;margin:6px 0}
.sched{padding:60px 5vw 140px;max-width:1000px;margin:auto}.sched div{display:grid;grid-template-columns:120px 1fr auto;gap:20px;padding:22px 0;border-top:1px solid #ffffff1f;transition:color .3s,padding .3s}.sched div:hover{color:#e8c37a;padding-left:14px}.sched b{font-family:'Bodoni Moda';font-size:22px}
@media(max-width:700px){.sched div{grid-template-columns:80px 1fr}.sched div span:last-child{display:none}}`,
`<div class="grain"></div><div class="progress"></div><nav><span>NOIR · 27th Edition</span><span>Oct 14—22</span></nav>
<header class="hero" id="hero"><h1 class="dim">NOIR</h1><div class="lit"><h1>NOIR</h1></div><p class="tag">MOVE YOUR LIGHT ACROSS THE SCREEN</p></header>
<section class="reel"><h2 data-r>In competition</h2><div class="strip">
<div class="film" data-r><div class="frame" style="background:linear-gradient(180deg,#1a1a2e,#5c3a21)"><small>FRANCE · 112 MIN</small><h3>La Dernière Lumière</h3><p style="opacity:.6">A lighthouse keeper's last night.</p></div></div>
<div class="film" data-r data-d="100"><div class="frame" style="background:linear-gradient(180deg,#0f2027,#2c5364)"><small>JAPAN · 98 MIN</small><h3>Blue Hour</h3><p style="opacity:.6">Two strangers, one missed train.</p></div></div>
<div class="film" data-r data-d="200"><div class="frame" style="background:linear-gradient(180deg,#2b0b0b,#8a1c1c)"><small>MEXICO · 124 MIN</small><h3>Sangre Dulce</h3><p style="opacity:.6">A family recipe, a family secret.</p></div></div>
<div class="film" data-r data-d="300"><div class="frame" style="background:linear-gradient(180deg,#111,#555)"><small>USA · 87 MIN</small><h3>Static</h3><p style="opacity:.6">The radio that only plays tomorrow.</p></div></div></div></section>
<section class="sched"><div data-r><b>Oct 14</b><span>Opening Gala — La Dernière Lumière</span><span>Grand Palais</span></div><div data-r><b>Oct 16</b><span>Midnight Noir: double feature</span><span>Cinema Rex</span></div><div data-r><b>Oct 19</b><span>Masterclass with the jury</span><span>Studio 4</span></div><div data-r><b>Oct 22</b><span>Awards &amp; closing night</span><span>Grand Palais</span></div></section>`,
`(function(){var h=document.getElementById('hero');h.addEventListener('pointermove',function(e){var r=h.getBoundingClientRect();h.style.setProperty('--x',e.clientX-r.left+'px');h.style.setProperty('--y',e.clientY-r.top+'px')})})();`);

export const CRYPTA = doc('Crypta — Digital Vaults', 'family=Sora:wght@300;600;800&family=JetBrains+Mono', `
body{background:#05040a;color:#ecebff;font-family:'Sora',sans-serif;overflow-x:hidden}.progress{background:linear-gradient(90deg,#7b5cff,#00e5ff)}
nav{display:flex;justify-content:space-between;align-items:center;padding:22px 6vw}nav b{font-weight:800;font-size:20px}nav a{margin-left:24px;font-size:14px;opacity:.7}
.tick{border-block:1px solid #ffffff14;font-family:'JetBrains Mono';font-size:13px;padding:12px 0}.tick span{margin-right:40px}.up{color:#3dffa2}.dn{color:#ff5d7a}
.hero{display:grid;grid-template-columns:1.1fr 1fr;align-items:center;min-height:82vh;padding:0 6vw;gap:30px}
.hero h1{font-size:clamp(46px,7vw,108px);font-weight:800;line-height:.95;letter-spacing:-.05em}.hero h1 span{background:linear-gradient(90deg,#7b5cff,#00e5ff);-webkit-background-clip:text;color:transparent}
.hero p{opacity:.65;font-size:18px;margin:22px 0 30px;max-width:460px;line-height:1.7}
.btn{display:inline-block;padding:16px 30px;border-radius:14px;background:linear-gradient(90deg,#7b5cff,#00e5ff);color:#05040a;font-weight:800}
.scene{perspective:900px;height:380px;display:grid;place-items:center}.cube{width:200px;height:200px;position:relative;transform-style:preserve-3d;animation:cb 14s linear infinite}
.cube div{position:absolute;inset:0;border:1px solid #7b5cff88;background:linear-gradient(135deg,#7b5cff22,#00e5ff11);box-shadow:inset 0 0 40px #7b5cff55;display:grid;place-items:center;font-size:50px;backdrop-filter:blur(4px)}
.f1{transform:translateZ(100px)}.f2{transform:rotateY(180deg) translateZ(100px)}.f3{transform:rotateY(90deg) translateZ(100px)}.f4{transform:rotateY(-90deg) translateZ(100px)}.f5{transform:rotateX(90deg) translateZ(100px)}.f6{transform:rotateX(-90deg) translateZ(100px)}
@keyframes cb{to{transform:rotateX(360deg) rotateY(720deg)}}
.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;padding:100px 6vw}
.bc{position:relative;border-radius:22px;padding:30px;background:#0c0a18;overflow:hidden}.bc::before{content:'';position:absolute;inset:-2px;background:conic-gradient(from var(--a,0deg),transparent 70%,#00e5ff,#7b5cff,transparent);animation:bm 4s linear infinite;z-index:0}.bc::after{content:'';position:absolute;inset:1px;border-radius:21px;background:#0c0a18;z-index:0}.bc>*{position:relative;z-index:1}
@property --a{syntax:'<angle>';inherits:false;initial-value:0deg}@keyframes bm{to{--a:360deg}}
.bc h3{font-size:22px;margin:14px 0 8px}.bc p{opacity:.6;line-height:1.6}.bc .n{font-family:'JetBrains Mono';color:#00e5ff;font-size:13px}
.chart{margin:0 6vw 140px;border-radius:26px;background:#0c0a18;border:1px solid #ffffff14;padding:30px}.chart svg path{stroke-dasharray:2000;stroke-dashoffset:2000;transition:stroke-dashoffset 3s ease}.chart.in svg path{stroke-dashoffset:0}
@media(max-width:860px){.hero,.cards{grid-template-columns:1fr}nav div{display:none}}`,
`<div class="progress"></div><nav><b>◈ crypta</b><div><a>Vaults</a><a>Security</a><a>Docs</a></div></nav>
<div class="tick marquee"><div><span>BTC <b class="up">▲ 2.4%</b></span><span>ETH <b class="up">▲ 1.1%</b></span><span>SOL <b class="dn">▼ 0.8%</b></span><span>ADA <b class="up">▲ 4.2%</b></span><span>DOT <b class="dn">▼ 1.6%</b></span><span>AVAX <b class="up">▲ 3.0%</b></span><span>BTC <b class="up">▲ 2.4%</b></span><span>ETH <b class="up">▲ 1.1%</b></span><span>SOL <b class="dn">▼ 0.8%</b></span><span>ADA <b class="up">▲ 4.2%</b></span><span>DOT <b class="dn">▼ 1.6%</b></span><span>AVAX <b class="up">▲ 3.0%</b></span></div></div>
<header class="hero"><div><h1 data-r>Your keys.<br><span>Unbreakable.</span></h1><p data-r data-d="120">Multi-party vaults that split every key across five secure enclaves. No single point of failure, ever.</p><a class="btn" data-mag data-r data-d="240">Open a vault</a></div>
<div class="scene" data-r="s"><div class="cube"><div class="f1">◈</div><div class="f2">🔐</div><div class="f3">⛓</div><div class="f4">🛡</div><div class="f5">◈</div><div class="f6">✦</div></div></div></header>
<section class="cards"><div class="bc" data-r><span class="n">01 / MPC</span><h3>Split keys</h3><p>Keys never exist in one place — not even for a millisecond.</p></div><div class="bc" data-r data-d="100"><span class="n">02 / POLICY</span><h3>Smart approvals</h3><p>Require 3 of 5 teammates for any transfer above your limit.</p></div><div class="bc" data-r data-d="200"><span class="n">03 / AUDIT</span><h3>Every move logged</h3><p>Tamper-proof history, exportable for your accountant.</p></div></section>
<section class="chart" data-r><small style="opacity:.6">Assets secured</small><div style="font-size:46px;font-weight:800">$<span data-count="4.8">0</span>B</div>
<svg viewBox="0 0 1000 220" width="100%" height="220"><defs><linearGradient id="cg" x1="0" x2="1"><stop offset="0" stop-color="#7b5cff"/><stop offset="1" stop-color="#00e5ff"/></linearGradient></defs><path d="M0 200 C80 190 120 160 200 170 S320 110 400 120 S520 60 600 80 S760 30 840 40 S960 10 1000 8" fill="none" stroke="url(#cg)" stroke-width="4"/></svg></section>`);

export const ATLAS = doc('ATLAS Training Club', 'family=Anton&family=Barlow:wght@400;600;800', `
body{background:#f2f0eb;color:#111;font-family:'Barlow',sans-serif;overflow-x:hidden}.progress{background:#ff3d00}
h1,h2{font-family:'Anton',sans-serif;text-transform:uppercase;font-weight:400}
nav{display:flex;justify-content:space-between;align-items:center;padding:20px 5vw;background:#111;color:#f2f0eb;font-weight:800;letter-spacing:.06em}nav a{margin-left:22px;font-weight:600}
.hero{position:relative;min-height:88vh;overflow:hidden;background:#111;color:#f2f0eb;display:flex;flex-direction:column;justify-content:center;padding:0 5vw}
.stripes{position:absolute;inset:0;background:repeating-linear-gradient(-55deg,transparent 0 60px,#ff3d0014 60px 120px);animation:st 6s linear infinite}@keyframes st{to{background-position:0 340px}}
.hero h1{font-size:clamp(70px,15vw,250px);line-height:.85;position:relative;transform:skewY(calc(var(--v,0) * 1deg));transition:transform .25s}.hero h1 span{color:#ff3d00;display:block}
.hero p{position:relative;font-size:20px;max-width:480px;margin-top:20px;opacity:.8}
.btn{display:inline-block;margin-top:30px;padding:20px 38px;background:#ff3d00;color:#111;font-weight:800;letter-spacing:.08em;text-transform:uppercase;clip-path:polygon(0 0,100% 0,94% 100%,0 100%);position:relative;transition:transform .2s}.btn:hover{transform:translateX(6px)}
.big{font-family:'Anton';font-size:clamp(60px,12vw,200px);white-space:nowrap;padding:30px 0;color:transparent;-webkit-text-stroke:2px #111}.big div span{color:#ff3d00;-webkit-text-stroke:0}
.cls{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:0 5vw 100px}.c{background:#111;color:#f2f0eb;padding:34px;min-height:340px;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden;transition:background .4s}.c:hover{background:#ff3d00;color:#111}
.c h2{font-size:56px;line-height:.9}.c .n{font-family:'Anton';font-size:120px;position:absolute;right:-10px;top:-20px;opacity:.12;transition:transform .5s}.c:hover .n{transform:scale(1.3) rotate(-8deg)}
.nums{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;padding:40px 5vw 140px}.nums b{font-family:'Anton';font-size:clamp(60px,9vw,140px);display:block;line-height:1;color:#ff3d00}.nums small{font-weight:800;letter-spacing:.2em}
@media(max-width:800px){.cls,.nums{grid-template-columns:1fr}nav div{display:none}}`,
`<div class="progress"></div><nav><span>ATLAS ▲</span><div><a>Classes</a><a>Coaches</a><a>Join</a></div></nav>
<header class="hero"><div class="stripes"></div><h1 id="kt">Lift<span>Heavy.</span>Live<span>Long.</span></h1><p data-r>Strength, conditioning and community. First week is on us.</p><div><a class="btn" data-mag>Claim free week</a></div></header>
<div class="big marquee"><div><span>STRONGER</span> EVERY DAY · <span>STRONGER</span> EVERY DAY · <span>STRONGER</span> EVERY DAY · </div></div>
<section class="cls"><div class="c" data-r><span class="n">01</span><small>45 MIN · ALL LEVELS</small><h2>Barbell<br>Club</h2></div><div class="c" data-r data-d="100"><span class="n">02</span><small>30 MIN · INTENSE</small><h2>Engine<br>Room</h2></div><div class="c" data-r data-d="200"><span class="n">03</span><small>60 MIN · RECOVERY</small><h2>Mobility<br>Lab</h2></div></section>
<section class="nums"><div data-r><b><span data-count="1200">0</span>+</b><small>MEMBERS</small></div><div data-r data-d="100"><b><span data-count="85">0</span></b><small>CLASSES / WEEK</small></div><div data-r data-d="200"><b><span data-count="24">0</span>/7</b><small>OPEN</small></div></section>`,
`(function(){var k=document.getElementById('kt'),ly=scrollY,v=0;addEventListener('scroll',function(){v=Math.max(-8,Math.min(8,(scrollY-ly)*.3));ly=scrollY},{passive:true});(function f(){v*=.9;k.style.setProperty('--v',v.toFixed(2));requestAnimationFrame(f)})()})();`);
