import { doc } from './fx';

export const ATELIER = doc('Atelier Noa', 'family=Syne:wght@500;800&family=Inter:wght@400;500', `
body{background:#ecebe6;color:#111;font-family:Inter,sans-serif;cursor:none;overflow-x:hidden}.progress{background:#111}
#cur{position:fixed;width:14px;height:14px;border-radius:50%;background:#111;pointer-events:none;z-index:99;transform:translate(-50%,-50%);transition:width .3s,height .3s,background .3s;mix-blend-mode:difference;background:#fff}#cur.big{width:90px;height:90px}
nav{display:flex;justify-content:space-between;padding:28px 40px;font-size:14px}nav a{margin-left:28px;position:relative}nav a::after{content:'';position:absolute;left:0;bottom:-3px;height:1px;width:100%;background:#111;transform:scaleX(0);transform-origin:right;transition:transform .4s}nav a:hover::after{transform:scaleX(1);transform-origin:left}
.hero{padding:10vh 40px 6vh}.hero h1{font-family:Syne;font-weight:800;font-size:clamp(60px,13vw,210px);line-height:.85;letter-spacing:-.05em;text-transform:uppercase}
.hero .row{display:flex;justify-content:space-between;align-items:end;margin-top:30px;gap:20px;flex-wrap:wrap}.hero p{max-width:380px;font-size:18px;line-height:1.5}
.badge{width:130px;height:130px;animation:spin 14s linear infinite}@keyframes spin{to{transform:rotate(1turn)}}
.mq{font-family:Syne;font-weight:800;font-size:clamp(50px,8vw,120px);text-transform:uppercase;padding:30px 0;border-block:1px solid #111;background:#111;color:#ecebe6}.mq span{-webkit-text-stroke:1px #ecebe6;color:transparent}
.work{padding:80px 40px}.work h2{font-size:13px;letter-spacing:.2em;text-transform:uppercase;margin-bottom:24px;opacity:.6}
.proj{display:grid;grid-template-columns:60px 1fr auto;align-items:center;padding:34px 0;border-top:1px solid #11111133;transition:color .4s,padding .4s;position:relative}.proj:hover{padding-left:20px;color:#ecebe6}
.proj::before{content:'';position:absolute;inset:0;background:#111;transform:scaleY(0);transform-origin:bottom;transition:transform .5s cubic-bezier(.7,0,.2,1);z-index:-1}.proj:hover::before{transform:scaleY(1)}
.proj h3{font-family:Syne;font-size:clamp(32px,5vw,70px);font-weight:500;letter-spacing:-.03em}.proj small{opacity:.6}
#prev{position:fixed;width:340px;height:240px;border-radius:14px;pointer-events:none;z-index:50;transform:translate(-50%,-50%) scale(0);transition:transform .45s cubic-bezier(.2,.8,.2,1);overflow:hidden}#prev.on{transform:translate(-50%,-50%) scale(1)}
#prev div{position:absolute;inset:0;display:grid;place-items:center;font:800 40px Syne;color:#fff}
.about{display:grid;grid-template-columns:1fr 1fr;gap:60px;padding:120px 40px;font-size:clamp(22px,2.8vw,36px);line-height:1.3}
.about ul{list-style:none;font-size:16px}.about li{display:flex;justify-content:space-between;padding:14px 0;border-bottom:1px solid #11111122}
.contact{padding:120px 40px;background:#111;color:#ecebe6;text-align:center}.contact a{font-family:Syne;font-weight:800;font-size:clamp(40px,9vw,140px);letter-spacing:-.04em;display:inline-block;background:linear-gradient(90deg,#ff5f2e,#ffd02e,#2effc1,#ff5f2e);background-size:300%;-webkit-background-clip:text;color:transparent;animation:g 5s linear infinite}@keyframes g{to{background-position:300%}}
@media(max-width:800px){.about{grid-template-columns:1fr}body{cursor:auto}#cur{display:none}}`,
`<div id="cur"></div><div id="prev"><div></div></div><div class="progress"></div>
<nav><b>NOA®</b><div><a href="#w">Work</a><a href="#a">About</a><a href="#c">Contact</a></div></nav>
<header class="hero"><h1 class="split">Noa Lindqvist</h1><div class="row"><p data-r>Independent designer & creative developer crafting brands and websites that feel alive.</p>
<svg class="badge" viewBox="0 0 100 100"><path id="cp" d="M50 50m-38 0a38 38 0 1 1 76 0a38 38 0 1 1-76 0" fill="none"/><text font-size="10.5" letter-spacing="3"><textPath href="#cp">AVAILABLE FOR WORK · 2027 · AVAILABLE ·</textPath></text><circle cx="50" cy="50" r="6" fill="#ff5f2e"/></svg></div></header>
<div class="mq marquee"><div>Brand <span>Identity</span> ✺ Web <span>Design</span> ✺ Motion ✺ Brand <span>Identity</span> ✺ Web <span>Design</span> ✺ Motion ✺</div></div>
<section class="work" id="w"><h2>Selected work (2023—2026)</h2>
<div class="proj" data-r data-c="#ff5f2e" data-n="Kiln"><small>01</small><h3>Kiln Ceramics</h3><small>Brand · Web</small></div>
<div class="proj" data-r data-c="#2e6bff" data-n="Tidal"><small>02</small><h3>Tidal Records</h3><small>Identity · Motion</small></div>
<div class="proj" data-r data-c="#16a37a" data-n="Fern"><small>03</small><h3>Fern & Fable</h3><small>E-commerce</small></div>
<div class="proj" data-r data-c="#c02e9a" data-n="Halo"><small>04</small><h3>Halo Museum</h3><small>Exhibition · Web</small></div></section>
<section class="about" id="a"><p data-r>I've spent ten years helping founders, museums and musicians turn their ideas into things people remember.</p><ul data-r data-d="150"><li><span>Awwwards SOTD</span><span>×7</span></li><li><span>FWA of the day</span><span>×3</span></li><li><span>Type Directors Club</span><span>2025</span></li><li><span>Clients</span><span>60+</span></li></ul></section>
<section class="contact" id="c"><p data-r style="opacity:.6;margin-bottom:20px">Have a project in mind?</p><a data-r href="#">hello@noa.studio</a></section>`,
`(function(){var c=document.getElementById('cur'),pv=document.getElementById('prev'),tx=0,ty=0,x=0,y=0;addEventListener('mousemove',function(e){tx=e.clientX;ty=e.clientY});(function f(){x+=(tx-x)*.18;y+=(ty-y)*.18;c.style.left=x+'px';c.style.top=y+'px';pv.style.left=x+'px';pv.style.top=y+'px';requestAnimationFrame(f)})();
document.querySelectorAll('a,.proj').forEach(function(el){el.addEventListener('mouseenter',function(){c.classList.add('big')});el.addEventListener('mouseleave',function(){c.classList.remove('big')})});
document.querySelectorAll('.proj').forEach(function(p){p.addEventListener('mouseenter',function(){pv.style.background='linear-gradient(135deg,'+p.dataset.c+',#111)';pv.firstChild.textContent=p.dataset.n;pv.classList.add('on')});p.addEventListener('mouseleave',function(){pv.classList.remove('on')})})})();`);

export const BLOOM = doc('Bloom Skincare', 'family=Fraunces:opsz,wght@9..144,300;9..144,600&family=DM+Sans:wght@400;500', `
body{background:#fbf3ee;color:#3a2a2a;font-family:'DM Sans',sans-serif;overflow-x:hidden}.progress{background:#e58a8a}
nav{display:flex;justify-content:space-between;align-items:center;padding:24px 6vw}nav b{font-family:Fraunces;font-size:28px;font-weight:600}nav a{margin-left:26px;font-size:15px}
.cart{background:#3a2a2a;color:#fbf3ee;padding:10px 20px;border-radius:99px}
.hero{display:grid;grid-template-columns:1.1fr 1fr;align-items:center;padding:4vh 6vw 10vh;gap:40px}
.hero h1{font-family:Fraunces;font-weight:300;font-size:clamp(48px,7vw,100px);line-height:1;letter-spacing:-.03em}.hero h1 i{font-weight:600;color:#d0646a}
.hero p{font-size:19px;line-height:1.6;margin:26px 0 34px;max-width:440px;opacity:.8}
.btn{display:inline-block;padding:16px 32px;border-radius:99px;background:#d0646a;color:#fff;font-weight:500;box-shadow:0 14px 30px -10px #d0646a;transition:transform .3s,box-shadow .3s}.btn:hover{transform:translateY(-3px);box-shadow:0 20px 40px -10px #d0646a}
.goo{position:relative;height:520px;filter:url(#goo)}.goo i{position:absolute;border-radius:50%;background:linear-gradient(135deg,#f6b3a8,#e2737a);animation:float 9s ease-in-out infinite}
.goo i:nth-child(1){width:300px;height:300px;left:15%;top:15%}.goo i:nth-child(2){width:180px;height:180px;left:50%;top:10%;animation-delay:-3s;animation-duration:7s;background:linear-gradient(135deg,#ffd7b5,#f59e7a)}.goo i:nth-child(3){width:150px;height:150px;left:20%;top:60%;animation-delay:-5s;animation-duration:11s}.goo i:nth-child(4){width:120px;height:120px;left:62%;top:55%;animation-delay:-1s;background:linear-gradient(135deg,#f9c9d4,#d0646a)}
@keyframes float{33%{transform:translate(40px,-50px) scale(1.1)}66%{transform:translate(-30px,40px) scale(.9)}}
.bottle{position:absolute;left:38%;top:22%;width:120px;height:260px;border-radius:30px 30px 20px 20px;background:linear-gradient(90deg,rgba(255,255,255,.75),rgba(255,255,255,.35));backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.8);box-shadow:0 30px 60px -20px rgba(120,40,40,.4);animation:bob 5s ease-in-out infinite;display:grid;place-items:center;font-family:Fraunces;font-size:22px;writing-mode:vertical-rl}@keyframes bob{50%{transform:translateY(-16px) rotate(2deg)}}
.bottle::before{content:'';position:absolute;top:-34px;width:44px;height:36px;background:#3a2a2a;border-radius:8px 8px 2px 2px}
.prods{padding:60px 6vw 120px}.prods h2{font-family:Fraunces;font-weight:300;font-size:56px;text-align:center;margin-bottom:50px}
.pg{display:grid;grid-template-columns:repeat(4,1fr);gap:24px}.pc{background:#fff;border-radius:28px;padding:22px;transition:transform .4s,box-shadow .4s}.pc:hover{transform:translateY(-10px);box-shadow:0 30px 50px -25px rgba(120,40,40,.35)}
.pi{height:220px;border-radius:20px;display:grid;place-items:center;margin-bottom:16px;position:relative;overflow:hidden}.pi span{width:60px;height:140px;border-radius:18px;background:rgba(255,255,255,.7);box-shadow:0 20px 30px -15px rgba(0,0,0,.3);transition:transform .5s}.pc:hover .pi span{transform:rotate(-8deg) scale(1.08)}
.pc h3{font-family:Fraunces;font-weight:600;font-size:20px}.pc .row{display:flex;justify-content:space-between;margin-top:8px;opacity:.75}
.quote{background:#3a2a2a;color:#fbf3ee;padding:120px 6vw;text-align:center;position:relative;overflow:hidden}.qs{font-family:Fraunces;font-weight:300;font-size:clamp(28px,4vw,52px);line-height:1.25;max-width:900px;margin:0 auto;min-height:3.8em;transition:opacity .5s}.who{margin-top:24px;opacity:.6}
.news{padding:100px 6vw;text-align:center}.news form{display:flex;max-width:460px;margin:30px auto 0;background:#fff;border-radius:99px;padding:6px}.news input{flex:1;border:0;background:none;padding:0 20px;font:16px 'DM Sans';outline:none}
@media(max-width:860px){.hero{grid-template-columns:1fr}.pg{grid-template-columns:1fr 1fr}}`,
`<svg width="0" height="0" style="position:absolute"><filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="18"/><feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 22 -9"/></filter></svg><div class="progress"></div>
<nav><b>bloom.</b><div><a>Shop</a><a>Rituals</a><a>Journal</a><a class="cart">Bag (2)</a></div></nav>
<header class="hero"><div><h1 data-r>Skin that feels like <i>spring</i>, all year.</h1><p data-r data-d="120">Botanical serums cold-pressed from Nordic wildflowers. Clinically gentle, endlessly glowing.</p><a class="btn" data-r data-d="240" data-mag>Shop the ritual</a></div>
<div style="position:relative"><div class="goo"><i></i><i></i><i></i><i></i></div><div class="bottle">Petal Serum</div></div></header>
<section class="prods"><h2 data-r>The essentials</h2><div class="pg">
<div class="pc" data-r data-tilt="8"><div class="pi" style="background:#fde2dc"><span></span></div><h3>Petal Serum</h3><div class="row"><span>30ml</span><b>$42</b></div></div>
<div class="pc" data-r data-d="80" data-tilt="8"><div class="pi" style="background:#fff0d9"><span></span></div><h3>Honey Balm</h3><div class="row"><span>50ml</span><b>$34</b></div></div>
<div class="pc" data-r data-d="160" data-tilt="8"><div class="pi" style="background:#e6f0e2"><span></span></div><h3>Moss Mist</h3><div class="row"><span>100ml</span><b>$28</b></div></div>
<div class="pc" data-r data-d="240" data-tilt="8"><div class="pi" style="background:#ece3f5"><span></span></div><h3>Night Elixir</h3><div class="row"><span>30ml</span><b>$56</b></div></div></div></section>
<section class="quote"><p class="qs" id="q"></p><p class="who" id="qw"></p></section>
<section class="news"><h2 style="font-family:Fraunces;font-weight:300;font-size:44px" data-r>Join the garden</h2><form data-r onsubmit="event.preventDefault();this.innerHTML='<p style=&quot;padding:14px;margin:auto&quot;>Welcome to the garden 🌸</p>'"><input type="email" placeholder="Your email" required><button class="btn">Subscribe</button></form></section>`,
`(function(){var Q=[['“My skin has never looked this calm. It feels like a slow morning in a jar.”','— Maya R., Copenhagen'],['“The Petal Serum replaced four products. My bathroom shelf thanks you.”','— Jonas K., Berlin'],['“Glow without the glitter. Exactly what I wanted.”','— Priya S., London']],i=0,q=document.getElementById('q'),w=document.getElementById('qw');function s(){q.style.opacity=0;setTimeout(function(){q.textContent=Q[i][0];w.textContent=Q[i][1];q.style.opacity=1;i=(i+1)%Q.length},400)}s();setInterval(s,4500)})();`);

export const PULSE = doc('PULSE Festival', 'family=Anton&family=Space+Mono:wght@400;700', `
body{background:#07000f;color:#fff;font-family:'Space Mono',monospace;overflow-x:hidden}.progress{background:linear-gradient(90deg,#ff2fd6,#2ff3ff)}
.hero{min-height:100vh;display:grid;place-items:center;text-align:center;position:relative;overflow:hidden;perspective:600px}
.floor{position:absolute;bottom:-20%;left:-50%;right:-50%;height:70%;background-image:linear-gradient(#ff2fd6 1px,transparent 1px),linear-gradient(90deg,#ff2fd6 1px,transparent 1px);background-size:60px 60px;transform:rotateX(70deg);animation:grid 1.2s linear infinite;mask-image:linear-gradient(transparent,#000 60%);opacity:.6}@keyframes grid{to{background-position:0 60px}}
.sun{position:absolute;top:18%;width:340px;height:340px;border-radius:50%;background:linear-gradient(#ffe02f,#ff2fd6 70%);-webkit-mask:repeating-linear-gradient(#000 0 18px,transparent 18px 24px);mask:repeating-linear-gradient(180deg,#000 0 60%,transparent 60% 64%,#000 64% 72%,transparent 72% 77%,#000 77% 84%,transparent 84% 90%,#000 90%);filter:drop-shadow(0 0 60px #ff2fd6)}
.title{font-family:Anton;font-size:clamp(90px,22vw,300px);line-height:.85;position:relative;letter-spacing:.02em;text-shadow:0 0 30px #ff2fd6,0 0 80px #ff2fd6}
.title::before,.title::after{content:attr(data-t);position:absolute;inset:0;mix-blend-mode:screen}.title::before{color:#2ff3ff;animation:gl 2.5s infinite steps(1)}.title::after{color:#ff2fd6;animation:gl 3s infinite reverse steps(1)}
@keyframes gl{0%,90%{transform:none;clip-path:none}92%{transform:translate(-6px,2px);clip-path:inset(20% 0 50% 0)}94%{transform:translate(6px,-2px);clip-path:inset(60% 0 10% 0)}96%{transform:translate(-3px);clip-path:inset(40% 0 30% 0)}}
.date{position:relative;letter-spacing:.4em;font-size:14px;margin-top:10px;color:#2ff3ff}
.cd{display:flex;gap:16px;justify-content:center;margin-top:36px;position:relative}.cd div{border:1px solid #ff2fd6;padding:14px 18px;min-width:84px;background:rgba(255,47,214,.08);box-shadow:0 0 20px rgba(255,47,214,.3) inset}.cd b{font:400 40px Anton;display:block}.cd small{font-size:10px;letter-spacing:.2em;opacity:.7}
.lineup{padding:120px 6vw;text-align:center}.lineup h2{font-size:13px;letter-spacing:.5em;color:#2ff3ff;margin-bottom:40px}
.act{font-family:Anton;font-size:clamp(46px,9vw,130px);line-height:1;color:transparent;-webkit-text-stroke:1.5px #ff2fd6;transition:color .3s,text-shadow .3s;cursor:default;text-transform:uppercase}.act:hover{color:#ff2fd6;text-shadow:0 0 40px #ff2fd6}.act.s{font-size:clamp(28px,5vw,64px);-webkit-text-stroke-color:#2ff3ff}.act.s:hover{color:#2ff3ff;text-shadow:0 0 40px #2ff3ff}
.tix{display:grid;grid-template-columns:repeat(3,1fr);gap:26px;padding:60px 6vw 140px}
.tk{border-radius:18px;padding:30px;position:relative;overflow:hidden;background:#140422;border:1px solid #3a1550;min-height:300px;display:flex;flex-direction:column;justify-content:space-between}
.tk::after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(47,243,255,.25) 45%,rgba(255,47,214,.3) 55%,transparent 70%);background-size:250% 250%;background-position:var(--mx,50%) var(--my,50%);mix-blend-mode:color-dodge;pointer-events:none}
.tk h3{font:400 40px Anton}.tk .p{font:400 64px Anton;color:#2ff3ff}.tk button{background:#ff2fd6;color:#07000f;border:0;padding:14px;font:700 14px 'Space Mono';letter-spacing:.2em;cursor:pointer}
@media(max-width:800px){.tix{grid-template-columns:1fr}.cd div{min-width:64px}}`,
`<div class="progress"></div><header class="hero"><div class="sun" data-par=".2"></div><div class="floor"></div><div><h1 class="title" data-t="PULSE">PULSE</h1><p class="date">JULY 17—19 · DESERT VALLEY · 2027</p>
<div class="cd"><div><b id="d">00</b><small>DAYS</small></div><div><b id="h">00</b><small>HRS</small></div><div><b id="m">00</b><small>MIN</small></div><div><b id="s">00</b><small>SEC</small></div></div></div></header>
<section class="lineup"><h2 data-r>— THE LINEUP —</h2><div class="act" data-r>Neon Tiger</div><div class="act" data-r>Kavinsky Club</div><div class="act" data-r>Lumi Rae</div><div class="act s" data-r>Static Bloom · Ocho · Vapor Kids · Delta Mirage</div></section>
<section class="tix"><div class="tk" data-tilt="14" data-r><div><small>GENERAL</small><h3>WEEKEND</h3></div><div class="p">$189</div><button>GET TICKET</button></div>
<div class="tk" data-tilt="14" data-r data-d="100" style="border-color:#ff2fd6"><div><small>MOST POPULAR</small><h3>VIP GLOW</h3></div><div class="p">$349</div><button>GET TICKET</button></div>
<div class="tk" data-tilt="14" data-r data-d="200"><div><small>LIMITED</small><h3>BACKSTAGE</h3></div><div class="p">$799</div><button>GET TICKET</button></div></section>`,
`(function(){var t=new Date(new Date().getFullYear()+1,6,17).getTime();function p(n){return String(n).padStart(2,'0')}function u(){var d=Math.max(0,t-Date.now());document.getElementById('d').textContent=p(Math.floor(d/864e5));document.getElementById('h').textContent=p(Math.floor(d/36e5)%24);document.getElementById('m').textContent=p(Math.floor(d/6e4)%60);document.getElementById('s').textContent=p(Math.floor(d/1e3)%60)}u();setInterval(u,1000);document.querySelectorAll('.tk button').forEach(function(b){b.onclick=function(){b.textContent='ADDED ✓'}})})();`);
