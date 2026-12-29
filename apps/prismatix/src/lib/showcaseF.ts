import { doc } from './fx';

export const LUMEN = doc('Lumen Architects', 'family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@300;500', `
body{background:#ebe7df;color:#16140f;font-family:'Inter Tight',sans-serif;overflow-x:hidden}.progress{background:#16140f}
h1,h2,h3{font-family:'Instrument Serif',serif;font-weight:400}
nav{display:flex;justify-content:space-between;padding:26px 5vw;font-size:13px;letter-spacing:.14em;text-transform:uppercase}
.hero{padding:6vh 5vw 0}.hero h1{font-size:clamp(70px,15vw,260px);line-height:.82;letter-spacing:-.03em}.hero h1 .o{color:transparent;-webkit-text-stroke:1.5px #16140f;transition:color .6s}.hero h1 .o:hover{color:#16140f}
.hero p{max-width:420px;margin:30px 0 0 auto;font-size:17px;line-height:1.7;opacity:.75}
.reveal{margin:80px 5vw 0;height:70vh;border-radius:6px;overflow:hidden;clip-path:inset(30% 20% 30% 20%);transition:clip-path 1.6s cubic-bezier(.7,0,.2,1)}.reveal.in{clip-path:inset(0)}
.reveal div{height:100%;background:linear-gradient(160deg,#c9b99a 0%,#7d6b52 45%,#2c2418 100%);position:relative;transform:scale(1.3);transition:transform 2s cubic-bezier(.2,.8,.2,1)}.reveal.in div{transform:scale(1)}
.bld{position:absolute;bottom:0;background:#16140fcc}.b1{left:10%;width:18%;height:60%}.b2{left:30%;width:12%;height:82%;background:#16140fee}.b3{left:44%;width:24%;height:46%}.b4{left:70%;width:14%;height:70%;background:#16140fdd}
.bld::after{content:'';position:absolute;inset:10% 14%;background:repeating-linear-gradient(#e8c98a55 0 6px,transparent 6px 24px)}
.proj{padding:140px 5vw}.row{display:grid;grid-template-columns:80px 1fr 200px 100px;align-items:center;padding:30px 0;border-top:1px solid #16140f33;position:relative}.row h3{font-size:clamp(36px,5vw,72px);line-height:1;transition:transform .6s cubic-bezier(.2,.8,.2,1),font-style .3s}.row:hover h3{transform:translateX(30px);font-style:italic}
.row .th{position:absolute;right:20%;top:50%;width:220px;height:150px;border-radius:4px;opacity:0;transform:translateY(-50%) scale(.8) rotate(-4deg);transition:all .5s cubic-bezier(.2,.8,.2,1);pointer-events:none}.row:hover .th{opacity:1;transform:translateY(-50%) scale(1) rotate(3deg)}
.contact{padding:120px 5vw 160px;text-align:center}.contact h2{font-size:clamp(50px,10vw,170px);line-height:.9}.contact a{display:inline-block;margin-top:30px;border-bottom:1px solid;font-size:20px;padding-bottom:4px}
@media(max-width:800px){.row{grid-template-columns:50px 1fr}.row span:nth-child(3),.row span:nth-child(4),.row .th{display:none}}`,
`<div class="progress"></div><nav><span>Lumen ©</span><span>Copenhagen — Lisbon</span></nav>
<header class="hero"><h1 data-r>Buildings <span class="o">that</span><br>hold <span class="o">light</span>.</h1><p data-r data-d="200">A 30-person studio designing homes, libraries and public spaces around one material: daylight.</p></header>
<div class="reveal" data-r><div><span class="bld b1"></span><span class="bld b2"></span><span class="bld b3"></span><span class="bld b4"></span></div></div>
<section class="proj"><div class="row" data-r><span>01</span><h3>Harbour Library</h3><span>Aarhus, 2026</span><span>Civic</span><i class="th" style="background:linear-gradient(135deg,#a89a7d,#3d3428)"></i></div>
<div class="row" data-r><span>02</span><h3>Casa Sombra</h3><span>Alentejo, 2025</span><span>Residential</span><i class="th" style="background:linear-gradient(135deg,#e2c9a3,#9b6b3f)"></i></div>
<div class="row" data-r><span>03</span><h3>The Glass Hall</h3><span>Oslo, 2025</span><span>Culture</span><i class="th" style="background:linear-gradient(135deg,#bcd3d6,#3e5c63)"></i></div>
<div class="row" data-r><span>04</span><h3>Forest Chapel</h3><span>Sweden, 2024</span><span>Sacred</span><i class="th" style="background:linear-gradient(135deg,#9fb38a,#2e3a24)"></i></div></section>
<section class="contact"><h2 data-r>Let's draw<br><i>something.</i></h2><a data-mag>studio@lumen.archi</a></section>`);

export const PIXEL = doc('Pixel Forge Games', 'family=Press+Start+2P&family=VT323', `
body{background:#1a1033;color:#fff;font-family:'VT323',monospace;font-size:22px;overflow-x:hidden;image-rendering:pixelated}.progress{background:#ffd23f;height:6px}
h1,h2,h3,.px{font-family:'Press Start 2P',monospace}
.crt{position:fixed;inset:0;pointer-events:none;z-index:40;background:repeating-linear-gradient(#0000 0 2px,#0003 2px 4px);animation:fl .15s infinite}@keyframes fl{50%{opacity:.85}}
nav{display:flex;justify-content:space-between;padding:22px 5vw;font-family:'Press Start 2P';font-size:12px}nav a{margin-left:20px;color:#ffd23f}
.hero{min-height:84vh;display:grid;place-items:center;text-align:center;position:relative;overflow:hidden;padding:0 20px}
.hero h1{font-size:clamp(30px,7vw,90px);line-height:1.2;color:#ffd23f;text-shadow:6px 6px 0 #ff3e88,12px 12px 0 #3ee8ff}
.hero p{margin:30px auto;max-width:560px;font-size:26px}
.press{display:inline-block;padding:18px 26px;background:#ff3e88;font-family:'Press Start 2P';font-size:14px;box-shadow:6px 6px 0 #000;transition:transform .08s,box-shadow .08s;cursor:pointer}.press:active{transform:translate(6px,6px);box-shadow:0 0 0 #000}.press:hover{background:#ff5d9c}
.blink{animation:bk 1s steps(1) infinite}@keyframes bk{50%{opacity:0}}
.spr{position:absolute;font-size:40px;animation:bn 2s steps(4) infinite}@keyframes bn{50%{transform:translateY(-24px)}}
.games{display:grid;grid-template-columns:repeat(3,1fr);gap:26px;padding:100px 5vw}.g{background:#2a1b52;border:4px solid #fff;box-shadow:8px 8px 0 #000;padding:22px;transition:transform .15s}.g:hover{transform:translate(-4px,-4px);box-shadow:12px 12px 0 #ffd23f}
.g .art{height:170px;display:grid;place-items:center;font-size:80px;margin-bottom:16px;border:4px solid #000}.g h3{font-size:14px;line-height:1.6;color:#3ee8ff}
.hp{height:16px;border:3px solid #fff;margin-top:10px}.hp i{display:block;height:100%;background:#4cff4c;width:0;transition:width 1.4s steps(10)}.in .hp i{width:var(--w)}
.score{text-align:center;padding:40px 20px 140px}.score h2{font-size:clamp(18px,3vw,32px);color:#ffd23f}.score b{display:block;font-family:'Press Start 2P';font-size:clamp(30px,6vw,64px);margin:24px 0;color:#4cff4c}
@media(max-width:820px){.games{grid-template-columns:1fr}}`,
`<div class="crt"></div><div class="progress"></div><nav><span>PIXEL FORGE</span><div><a>GAMES</a><a>JOBS</a></div></nav>
<header class="hero"><span class="spr" style="left:10%;top:20%">👾</span><span class="spr" style="right:12%;top:30%;animation-delay:.5s">🍄</span><span class="spr" style="left:20%;bottom:16%;animation-delay:1s">⭐</span><span class="spr" style="right:20%;bottom:20%;animation-delay:1.5s">🪙</span>
<div><h1 data-r>PIXEL<br>FORGE</h1><p data-r>We make tiny games with enormous hearts. 3 million players and counting.</p><a class="press" id="coin">INSERT COIN</a><p class="blink px" style="font-size:12px;margin-top:30px">PRESS START</p></div></header>
<section class="games"><div class="g" data-r><div class="art" style="background:#3ee8ff">🐸</div><h3>FROG QUEST II</h3><p>Hop through 120 handcrafted levels.</p><div class="hp"><i style="--w:90%"></i></div></div>
<div class="g" data-r data-d="100"><div class="art" style="background:#ff3e88">🚀</div><h3>STAR DRIFTER</h3><p>Roguelike space racing at 60fps.</p><div class="hp"><i style="--w:70%"></i></div></div>
<div class="g" data-r data-d="200"><div class="art" style="background:#ffd23f">🏰</div><h3>CASTLE CRUMBS</h3><p>Co-op tower defense with friends.</p><div class="hp"><i style="--w:100%"></i></div></div></section>
<section class="score"><h2>HIGH SCORE</h2><b id="sc">000000</b><p>Press INSERT COIN to add to the score.</p></section>`,
`(function(){var s=0,el=document.getElementById('sc');document.getElementById('coin').onclick=function(e){e.preventDefault();s+=Math.floor(Math.random()*900+100);el.textContent=String(s).padStart(6,'0');var c=document.createElement('span');c.textContent='🪙';c.style.cssText='position:fixed;left:'+e.clientX+'px;top:'+e.clientY+'px;font-size:30px;pointer-events:none;transition:all .8s cubic-bezier(.2,.8,.2,1);z-index:60';document.body.appendChild(c);requestAnimationFrame(function(){c.style.transform='translateY(-140px) rotate(360deg)';c.style.opacity='0'});setTimeout(function(){c.remove()},900)}})();`);

export const OCEANIC = doc('Oceanic Trust', 'family=Familjen+Grotesk:wght@400;600;700&family=Newsreader:ital,opsz@1,6..72', `
body{background:#e6f4f6;color:#05243a;font-family:'Familjen Grotesk',sans-serif;overflow-x:hidden}.progress{background:#00a6b4}
#bub{position:fixed;inset:0;z-index:0;pointer-events:none}main{position:relative;z-index:1}
nav{display:flex;justify-content:space-between;align-items:center;padding:24px 6vw}nav b{font-size:20px}nav a{margin-left:24px}
.hero{min-height:84vh;display:grid;place-items:center;text-align:center;position:relative;overflow:hidden;padding:0 20px}
.hero h1{font-size:clamp(54px,10vw,160px);font-weight:700;letter-spacing:-.05em;line-height:.9}.hero h1 em{font-family:'Newsreader',serif;font-weight:400;color:#00a6b4}
.wave{position:absolute;bottom:-2px;left:0;width:200%;height:140px;animation:wv 12s linear infinite}.wave.w2{animation-duration:18s;opacity:.5;height:170px}@keyframes wv{to{transform:translateX(-50%)}}
.btn{display:inline-block;margin-top:30px;padding:16px 34px;border-radius:99px;background:#05243a;color:#e6f4f6;font-weight:600}
.deep{background:linear-gradient(#05243a,#020d16);color:#e6f4f6;padding:120px 6vw;position:relative}
.depth{position:sticky;top:30px;float:right;font-family:'Newsreader';font-style:italic;font-size:22px;opacity:.75}
.zone{min-height:60vh;display:flex;flex-direction:column;justify-content:center;max-width:640px}.zone small{letter-spacing:.25em;color:#5fe0e8;font-size:12px}.zone h2{font-size:clamp(38px,5vw,72px);line-height:1;margin:14px 0}.zone p{opacity:.75;font-size:18px;line-height:1.7}.zone .cr{font-size:70px;margin-top:20px;animation:sw 4s ease-in-out infinite}@keyframes sw{50%{transform:translateX(30px) rotate(-6deg)}}
.give{padding:140px 6vw;text-align:center}.give h2{font-size:clamp(40px,7vw,110px);letter-spacing:-.04em;line-height:.95}.amt{display:flex;justify-content:center;gap:12px;margin-top:34px;flex-wrap:wrap}.amt button{padding:14px 26px;border-radius:99px;border:2px solid #05243a;background:none;font:inherit;font-weight:700;cursor:pointer;transition:all .3s}.amt button:hover,.amt button.on{background:#00a6b4;border-color:#00a6b4;color:#fff;transform:translateY(-3px)}
.imp{margin-top:20px;font-family:'Newsreader';font-style:italic;font-size:22px;min-height:30px}`,
`<canvas id="bub"></canvas><div class="progress"></div><main>
<nav><b>≈ oceanic</b><div><a>Our work</a><a>Dive in</a></div></nav>
<header class="hero"><div><h1 data-r>Protect the<br><em>blue heart</em><br>of the planet.</h1><a class="btn" data-mag data-r data-d="200">Dive in ↓</a></div>
<svg class="wave w2" viewBox="0 0 2880 170" preserveAspectRatio="none"><path d="M0 80 Q360 10 720 80 T1440 80 T2160 80 T2880 80 V170 H0z" fill="#05243a"/></svg><svg class="wave" viewBox="0 0 2880 140" preserveAspectRatio="none"><path d="M0 70 Q360 0 720 70 T1440 70 T2160 70 T2880 70 V140 H0z" fill="#05243a"/></svg></header>
<section class="deep"><div class="depth">depth: <span id="dp">0</span> m</div>
<div class="zone" data-r><small>0 — 200 M · SUNLIGHT ZONE</small><h2>Where 90% of ocean life lives.</h2><p>We restore 40 reefs a year with local divers and 3D-printed coral frames.</p><div class="cr">🐠</div></div>
<div class="zone" data-r><small>200 — 1000 M · TWILIGHT ZONE</small><h2>The largest migration on Earth.</h2><p>Every night, billions of creatures rise to feed. We map it to protect it.</p><div class="cr">🦑</div></div>
<div class="zone" data-r><small>1000 M + · MIDNIGHT ZONE</small><h2>Darker than space. Less explored too.</h2><p>Our deep-sea drones have discovered 31 new species since 2024.</p><div class="cr">🐙</div></div></section>
<section class="give"><h2 data-r>Adopt a piece<br>of ocean.</h2><div class="amt"><button data-i="12 m² of seagrass replanted">$15</button><button class="on" data-i="1 coral frame planted on a reef">$40</button><button data-i="A day of drone mapping">$100</button><button data-i="A whole reef adopted in your name">$500</button></div><p class="imp" id="imp">= 1 coral frame planted on a reef</p></section></main>`,
`(function(){var c=document.getElementById('bub'),x=c.getContext('2d'),B=[];function rs(){c.width=innerWidth;c.height=innerHeight}rs();addEventListener('resize',rs);for(var i=0;i<50;i++)B.push({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:2+Math.random()*8,v:.3+Math.random()*1.2});
(function f(){x.clearRect(0,0,c.width,c.height);B.forEach(function(b){b.y-=b.v;b.x+=Math.sin(b.y*.02)*.4;if(b.y<-20){b.y=c.height+20;b.x=Math.random()*c.width}x.strokeStyle='rgba(0,166,180,.35)';x.lineWidth=1.5;x.beginPath();x.arc(b.x,b.y,b.r,0,7);x.stroke()});requestAnimationFrame(f)})();
var dp=document.getElementById('dp'),dz=document.querySelector('.deep');addEventListener('scroll',function(){var r=dz.getBoundingClientRect(),k=Math.max(0,Math.min(1,-r.top/(r.height-innerHeight)));dp.textContent=Math.round(k*k*3800).toLocaleString()},{passive:true});
document.querySelectorAll('.amt button').forEach(function(b){b.onclick=function(){document.querySelectorAll('.amt button').forEach(function(o){o.classList.remove('on')});b.classList.add('on');document.getElementById('imp').textContent='= '+b.dataset.i}})})();`);

export const CHROMA = doc('Chroma Paint Co.', 'family=Syne:wght@500;800&family=DM+Sans:wght@400;500', `
body{background:#fffaf2;color:#1b1b1b;font-family:'DM Sans',sans-serif;overflow-x:hidden;--p:#ff5a36}.progress{background:var(--p)}
h1,h2,h3{font-family:'Syne',sans-serif;font-weight:800}
.goo{position:fixed;inset:0;z-index:0;pointer-events:none;filter:url(#gf)}.goo i{position:absolute;border-radius:50%;width:180px;height:180px;margin:-90px 0 0 -90px;left:0;top:0;opacity:.85}
main{position:relative;z-index:1}
nav{display:flex;justify-content:space-between;padding:24px 5vw;align-items:center}nav b{font-family:'Syne';font-size:24px}nav a{margin-left:22px}
.hero{min-height:86vh;display:grid;place-items:center;text-align:center;padding:0 20px}.hero h1{font-size:clamp(60px,12vw,200px);line-height:.85;letter-spacing:-.05em;mix-blend-mode:multiply}
.hero p{font-size:19px;margin:26px auto 0;max-width:480px;opacity:.75}
.sw{display:grid;grid-template-columns:repeat(6,1fr);gap:0;margin:0 5vw;border-radius:26px;overflow:hidden;height:420px}
.chip{display:flex;flex-direction:column;justify-content:flex-end;padding:20px;color:#fff;cursor:pointer;transition:flex .6s cubic-bezier(.2,.8,.2,1)}.sw{display:flex}.chip{flex:1}.chip:hover{flex:3.2}.chip b{font-family:'Syne';font-size:22px;white-space:nowrap}.chip small{opacity:.8;white-space:nowrap}
.mix{padding:140px 5vw;display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:center}.mix h2{font-size:clamp(40px,6vw,90px);line-height:.95}
.pot{aspect-ratio:1;max-width:400px;margin:auto;border-radius:50%;background:var(--p);box-shadow:inset -30px -30px 80px #0003,0 40px 80px -30px var(--p);transition:background .8s,box-shadow .8s;display:grid;place-items:center;color:#fff;font-family:'Syne';font-size:30px;font-weight:800}
.dots{display:flex;gap:10px;margin-top:26px;flex-wrap:wrap}.dots button{width:44px;height:44px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px #0002;cursor:pointer;transition:transform .3s}.dots button:hover{transform:scale(1.2) rotate(10deg)}
@media(max-width:800px){.mix{grid-template-columns:1fr}.sw{height:300px}nav div{display:none}}`,
`<svg width="0" height="0" style="position:absolute"><filter id="gf"><feGaussianBlur in="SourceGraphic" stdDeviation="18"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 30 -12"/></filter></svg>
<div class="goo" id="goo"><i style="background:#ff5a36"></i><i style="background:#ffb400"></i><i style="background:#2f6bff"></i><i style="background:#14c38e"></i><i style="background:#ff4fa3"></i></div>
<div class="progress"></div><main><nav><b>chroma.</b><div><a>Colors</a><a>Samples</a><a>Stores</a></div></nav>
<header class="hero"><div><h1 data-r>Paint<br>loud.</h1><p data-r data-d="150">Zero-VOC paint in 400 colors that look even better on your wall than on your screen. Move your mouse to mix.</p></div></header>
<section class="sw" data-r><div class="chip" style="background:#ff5a36"><b>Tangerine Dream</b><small>CH-014 · warm</small></div><div class="chip" style="background:#ffb400"><b>Saffron Hour</b><small>CH-102 · warm</small></div><div class="chip" style="background:#14c38e"><b>Mint Condition</b><small>CH-221 · fresh</small></div><div class="chip" style="background:#2f6bff"><b>Deep End</b><small>CH-305 · cool</small></div><div class="chip" style="background:#7b4bff"><b>Ultraviolet</b><small>CH-341 · cool</small></div><div class="chip" style="background:#1b1b1b"><b>After Dark</b><small>CH-400 · neutral</small></div></section>
<section class="mix"><div><h2 data-r>Find your<br>color in<br>a click.</h2><div class="dots" data-r><button style="background:#ff5a36" data-c="#ff5a36" aria-label="Tangerine"></button><button style="background:#ffb400" data-c="#ffb400" aria-label="Saffron"></button><button style="background:#14c38e" data-c="#14c38e" aria-label="Mint"></button><button style="background:#2f6bff" data-c="#2f6bff" aria-label="Deep End"></button><button style="background:#7b4bff" data-c="#7b4bff" aria-label="Ultraviolet"></button><button style="background:#ff4fa3" data-c="#ff4fa3" aria-label="Flamingo"></button></div></div><div class="pot" id="pot" data-r="s">Order a sample</div></section></main>`,
`(function(){var g=[].slice.call(document.querySelectorAll('#goo i')),mx=innerWidth/2,my=innerHeight/2,P=g.map(function(){return{x:mx,y:my}});addEventListener('pointermove',function(e){mx=e.clientX;my=e.clientY});var t=0;
(function f(){t+=.01;P.forEach(function(p,i){var tx=i===0?mx:P[i-1].x+Math.cos(t*2+i)*40,ty=i===0?my:P[i-1].y+Math.sin(t*2+i)*40;p.x+=(tx-p.x)*(.18-i*.025);p.y+=(ty-p.y)*(.18-i*.025);g[i].style.transform='translate('+p.x+'px,'+p.y+'px)'});requestAnimationFrame(f)})();
document.querySelectorAll('.dots button').forEach(function(b){b.onclick=function(){document.body.style.setProperty('--p',b.dataset.c)}})})();`);

export const NEXUS = doc('Nexus — Dev Platform', 'family=Geist:wght@400;600;800&family=Geist+Mono', `
body{background:#000;color:#ededed;font-family:'Geist',sans-serif;overflow-x:hidden}.progress{background:#fff}
nav{display:flex;justify-content:space-between;align-items:center;padding:18px 6vw;border-bottom:1px solid #ffffff14;position:sticky;top:0;background:#000c;backdrop-filter:blur(10px);z-index:9}nav b{font-weight:800}nav a{margin-left:22px;font-size:14px;color:#888}nav a:hover{color:#fff}
.hero{text-align:center;padding:120px 20px 60px;position:relative}.hero::before{content:'';position:absolute;left:50%;top:-200px;width:900px;height:600px;margin-left:-450px;background:radial-gradient(closest-side,#3b82f655,transparent);z-index:-1}
.hero h1{font-size:clamp(48px,8vw,120px);font-weight:800;letter-spacing:-.06em;line-height:.95;background:linear-gradient(180deg,#fff,#888);-webkit-background-clip:text;color:transparent}
.hero p{color:#888;font-size:19px;max-width:560px;margin:24px auto 34px}
.btn{display:inline-block;padding:13px 24px;border-radius:10px;background:#fff;color:#000;font-weight:600;margin:4px}.btn.d{background:#111;color:#fff;border:1px solid #333}
kbd{font-family:'Geist Mono';font-size:12px;border:1px solid #333;border-radius:6px;padding:2px 6px;color:#aaa}
.term{max-width:820px;margin:40px auto 0;border-radius:16px;border:1px solid #222;background:#0a0a0a;text-align:left;overflow:hidden;box-shadow:0 40px 120px -40px #3b82f6}.term .hd{padding:12px 16px;border-bottom:1px solid #1a1a1a;font-family:'Geist Mono';font-size:12px;color:#666}
.term pre{font-family:'Geist Mono';font-size:14px;line-height:1.8;padding:22px;min-height:230px;white-space:pre-wrap;color:#aaa}.term pre b{color:#3b82f6;font-weight:400}.term pre i{color:#22c55e;font-style:normal}
.bento{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:240px;gap:14px;padding:120px 6vw;max-width:1300px;margin:auto}
.bx{border-radius:20px;border:1px solid #1f1f1f;background:#0a0a0a;padding:26px;position:relative;overflow:hidden}.bx.w{grid-column:span 2}.bx h3{font-size:20px;margin-bottom:6px}.bx p{color:#888;font-size:15px}
.bx::before{content:'';position:absolute;inset:0;background:radial-gradient(300px circle at var(--mx,50%) var(--my,50%),#ffffff12,transparent 60%);opacity:0;transition:opacity .3s}.bx:hover::before{opacity:1}
.dep{display:flex;gap:6px;margin-top:30px;flex-wrap:wrap}.dep span{width:22px;height:22px;border-radius:5px;background:#22c55e;opacity:.15;animation:dp 3s ease-in-out infinite}@keyframes dp{50%{opacity:1}}
.globe{position:absolute;right:-60px;bottom:-60px;width:260px;height:260px;border-radius:50%;background:repeating-radial-gradient(circle,#3b82f633 0 1px,transparent 1px 14px),repeating-linear-gradient(90deg,#3b82f622 0 1px,transparent 1px 18px);animation:gl 30s linear infinite}@keyframes gl{to{transform:rotate(360deg)}}
@media(max-width:860px){.bento{grid-template-columns:1fr}.bx.w{grid-column:auto}nav div{display:none}}`,
`<div class="progress"></div><nav><b>▲ nexus</b><div><a>Docs</a><a>Pricing</a><a>Changelog</a></div></nav>
<header class="hero"><h1 data-r>Ship faster than<br>you can think.</h1><p data-r data-d="120">Push your code, get a global URL in 4 seconds. Previews for every branch, rollbacks in one click. Press <kbd>⌘</kbd> <kbd>K</kbd> anywhere.</p><div data-r data-d="200"><a class="btn" data-mag>Start deploying</a><a class="btn d" data-mag>Talk to sales</a></div>
<div class="term" data-r="s"><div class="hd">~/my-app — zsh</div><pre id="tm"></pre></div></header>
<section class="bento"><div class="bx w" data-r><h3>Instant previews</h3><p>Every pull request gets its own live URL, shareable in a click.</p><div class="dep" id="dep"></div></div><div class="bx" data-r data-d="100"><h3>Edge network</h3><p>110 regions. Your users are always 20ms away.</p><div class="globe"></div></div>
<div class="bx" data-r><h3>Zero config</h3><p>We detect 40+ frameworks automatically.</p></div><div class="bx w" data-r data-d="100"><h3>Observability built in</h3><p>Logs, traces and Web Vitals for every deploy, no plugins needed.</p><svg viewBox="0 0 600 100" width="100%" height="100" style="margin-top:20px"><polyline points="0,80 60,70 120,74 180,40 240,52 300,30 360,44 420,20 480,28 540,12 600,18" fill="none" stroke="#3b82f6" stroke-width="2"/></svg></div></section>`,
`(function(){var L=['<b>$</b> nexus deploy','<i>✓</i> Detected framework: React + Vite','<i>✓</i> Installed dependencies in 2.1s','<i>✓</i> Built in 1.4s','<i>✓</i> Uploaded to 110 edge regions','','<b>→</b> Live at https://my-app.nexus.dev  <i>(3.9s)</i>'],el=document.getElementById('tm'),i=0;function n(){if(i>=L.length){setTimeout(function(){el.innerHTML='';i=0;n()},4000);return}el.innerHTML+=L[i]+'\\n';i++;setTimeout(n,i===1?900:450)}setTimeout(n,800);
var d=document.getElementById('dep');for(var k=0;k<36;k++){var s=document.createElement('span');s.style.animationDelay=(k*.08)+'s';d.appendChild(s)}
document.querySelectorAll('.bx').forEach(function(b){b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect();b.style.setProperty('--mx',e.clientX-r.left+'px');b.style.setProperty('--my',e.clientY-r.top+'px')})})})();`);
