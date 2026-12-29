import { BLOCK_MAP, esc, type Bg, type Block, type Page, type Theme } from './blocks';
import { FX_JS } from '../lib/fx';
import { FX_RUNTIME_JS } from './fxRuntime';

export const BLOCK_CSS = `
.pw .b-tb{max-width:820px;margin:0 auto}.pw .b-tb.row{display:flex;flex-wrap:wrap;gap:12px;justify-content:inherit}.pw .b-q blockquote{font-size:clamp(22px,3vw,32px);line-height:1.35;font-style:italic;margin-bottom:12px}
.pw .b-list{padding-left:24px;font-size:18px;line-height:1.9;text-align:left}.pw .b-list li::marker{color:var(--ac)}
.pw .b-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:40px}.pw .b-cols h3{font-size:24px;margin-bottom:10px}
.pw .b-hr{border:0;height:1px;max-width:1120px;margin:0 auto;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--fg) 30%,transparent),transparent)}
.pw{background:var(--bg);color:var(--fg);font-family:var(--ff),system-ui,sans-serif;line-height:1.5;-webkit-font-smoothing:antialiased}
.pw *{box-sizing:border-box}.pw section{position:relative;overflow:hidden}.pw .in-w{max-width:1120px;margin:0 auto;padding:0 24px}
.pw h1,.pw h2,.pw h3,.pw .h1,.pw .h2{font-family:var(--hf),var(--ff),sans-serif;margin:0;letter-spacing:-.03em;line-height:1.05;font-weight:700}
.pw .h1{font-size:clamp(40px,6.5vw,80px)}.pw .h2{font-size:clamp(30px,4.2vw,50px);margin-bottom:12px}.pw h3{font-size:20px;margin:10px 0 6px}
.pw p{margin:0}.pw .lead{font-size:19px;opacity:.78;max-width:640px;margin:16px 0 30px}.pw [style*="center"] .lead{margin-left:auto;margin-right:auto}
.pw .muted{opacity:.65}.pw a{color:inherit;text-decoration:none;cursor:pointer}
.pw .btn{display:inline-block;padding:14px 26px;border-radius:var(--rad);background:var(--ac);color:var(--bg);font-weight:600;border:0;font:inherit;font-weight:600;cursor:pointer;transition:transform .25s,box-shadow .25s,filter .25s;box-shadow:0 10px 30px -12px var(--ac)}
.pw .btn:hover{transform:translateY(-2px);filter:brightness(1.08);box-shadow:0 16px 40px -12px var(--ac)}.pw .btn.ghost{background:transparent;color:var(--fg);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--fg) 25%,transparent)}.pw .btn.sm{padding:9px 16px;font-size:14px}
.pw .row{display:flex;gap:12px;flex-wrap:wrap}.pw [style*="center"] .row{justify-content:center}
.pw .card{background:var(--sf);border-radius:calc(var(--rad)*1.6);padding:28px;border:1px solid color-mix(in srgb,var(--fg) 8%,transparent);position:relative;overflow:hidden;transition:transform .3s,box-shadow .3s}
.pw .card::before{content:'';position:absolute;inset:0;background:radial-gradient(360px circle at var(--mx,50%) var(--my,50%),color-mix(in srgb,var(--ac) 18%,transparent),transparent 50%);opacity:0;transition:opacity .3s;pointer-events:none}.pw .card:hover::before{opacity:1}
.pw .pill{display:inline-block;padding:6px 14px;border-radius:99px;font-size:13px;background:color-mix(in srgb,var(--ac) 14%,transparent);color:var(--ac);margin-bottom:20px}
.pw .media{width:100%;border-radius:calc(var(--rad)*1.6);display:block;object-fit:cover;aspect-ratio:4/3}
.pw .ph{display:grid;place-items:center;background:linear-gradient(135deg,color-mix(in srgb,var(--ac) 35%,var(--sf)),var(--sf));color:color-mix(in srgb,var(--fg) 55%,transparent);font-size:14px}
.pw .b-nav{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}.pw .b-nav b{font-size:20px}.pw .b-nav .links{display:flex;gap:26px;opacity:.75;flex-wrap:wrap}
.pw .b-hero{position:relative;padding:40px 0}.pw .fxl{position:absolute;inset:-120px -40vw;z-index:0;pointer-events:none}.pw .b-hero>*:not(.fxl){position:relative;z-index:1}
.pw .fx-aurora .fxl{background:radial-gradient(40% 50% at 25% 30%,color-mix(in srgb,var(--ac) 45%,transparent),transparent),radial-gradient(35% 45% at 75% 40%,color-mix(in srgb,var(--ac) 25%,#ff5fa2 30%),transparent);filter:blur(50px);animation:pw-drift 12s ease-in-out infinite alternate}
.pw .fx-grid .fxl{background-image:linear-gradient(color-mix(in srgb,var(--fg) 8%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--fg) 8%,transparent) 1px,transparent 1px);background-size:44px 44px;mask-image:radial-gradient(ellipse at center,#000 20%,transparent 70%)}
.pw .fx-flow .h1{background:linear-gradient(90deg,var(--fg),var(--ac),var(--fg));background-size:200%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:pw-flow 5s linear infinite}
.pw .fx-stars .fxl{background-image:radial-gradient(1.5px 1.5px at 20% 30%,var(--fg),transparent),radial-gradient(1px 1px at 70% 20%,var(--fg),transparent),radial-gradient(1.5px 1.5px at 40% 70%,var(--ac),transparent),radial-gradient(1px 1px at 85% 65%,var(--fg),transparent),radial-gradient(1px 1px at 10% 80%,var(--ac),transparent);background-size:300px 300px;opacity:.6;animation:pw-twinkle 4s ease-in-out infinite alternate}
@keyframes pw-drift{to{transform:translate(6%,8%) scale(1.15)}}@keyframes pw-flow{to{background-position:200%}}@keyframes pw-twinkle{to{opacity:.25}}
.pw .b-split{display:grid;grid-template-columns:1.1fr 1fr;gap:48px;align-items:center}
.pw .b-logos .mq{overflow:hidden;white-space:nowrap;margin-top:16px;mask-image:linear-gradient(90deg,transparent,#000 15%,#000 85%,transparent)}.pw .b-logos .mq>div{display:inline-flex;gap:60px;animation:pw-mq 26s linear infinite;font-weight:700;font-size:20px;letter-spacing:.08em;opacity:.55}.pw .b-logos .mq span{padding-right:60px}@keyframes pw-mq{to{transform:translateX(-50%)}}
.pw .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:20px;margin-top:36px}
.pw .ic{width:46px;height:46px;border-radius:var(--rad);display:grid;place-items:center;font-size:22px;background:color-mix(in srgb,var(--ac) 15%,transparent)}
.pw .b-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:24px}.pw .b-stats b{display:block;font-size:clamp(38px,5vw,56px);font-family:var(--hf);letter-spacing:-.03em;color:var(--ac)}
.pw .b-img .crop{width:100%}.pw .b-el{display:flex;justify-content:var(--jc,center)}.pw .b-el img{object-fit:contain}
.pw .b-elrow{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:32px;text-align:center}.pw .b-elrow img{width:110px;height:110px;margin:0 auto 12px;display:block}
.pw .b-scatter{position:relative;min-height:340px;display:grid;place-items:center;text-align:center}.pw .b-scatter img{position:absolute;width:120px;height:120px}.pw .b-scatter img:nth-child(1){left:6%;top:10%;width:170px;height:170px}.pw .b-scatter img:nth-child(2){right:8%;top:6%}.pw .b-scatter img:nth-child(3){left:14%;bottom:4%}.pw .b-scatter img:nth-child(4){right:14%;bottom:10%;width:90px;height:90px}
.pw .ea-float{animation:ea-float 3s ease-in-out infinite}.pw .ea-bobble{animation:ea-bob 1.4s ease-in-out infinite}.pw .ea-spin{animation:ea-spin 8s linear infinite}.pw .ea-pulse{animation:ea-pulse 2s ease-in-out infinite}.pw .ea-wiggle{animation:ea-wig 1.2s ease-in-out infinite}.pw .ea-pendulum{animation:ea-pend 2.4s ease-in-out infinite;transform-origin:50% 0}.pw .ea-tilt{animation:ea-tilt 4s ease-in-out infinite}.pw .ea-hue{animation:ea-hue 6s linear infinite}.pw .ea-zoomIn{animation:ea-zoom 1s cubic-bezier(.2,1.4,.4,1) both}.pw .ea-dropIn{animation:ea-drop 1s cubic-bezier(.3,1.6,.5,1) both}.pw .ea-kenburns img,.pw img.ea-kenburns{animation:ea-kb 14s ease-in-out infinite alternate}.pw .crop.ea-kenburns img{animation:ea-kb 14s ease-in-out infinite alternate}
@keyframes ea-float{50%{transform:translateY(-14px)}}@keyframes ea-bob{50%{transform:translateY(-10px) rotate(4deg)}}@keyframes ea-spin{to{transform:rotate(360deg)}}@keyframes ea-pulse{50%{transform:scale(1.08)}}@keyframes ea-wig{25%{transform:rotate(-7deg)}75%{transform:rotate(7deg)}}@keyframes ea-pend{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}@keyframes ea-tilt{0%,100%{transform:perspective(600px) rotateY(-25deg)}50%{transform:perspective(600px) rotateY(25deg)}}@keyframes ea-hue{to{filter:hue-rotate(360deg)}}@keyframes ea-zoom{from{opacity:0;transform:scale(.4)}}@keyframes ea-drop{from{opacity:0;transform:translateY(-120px)}}@keyframes ea-kb{to{transform:scale(1.18) translate(-3%,-2%)}}
.pw figure{margin:0}.pw figcaption{margin-top:10px;font-size:14px}.pw .b-img .media{aspect-ratio:auto;max-height:620px}
.pw .b-video{aspect-ratio:16/9;max-width:960px;margin:0 auto}.pw .b-video iframe{width:100%;height:100%;border:0;border-radius:calc(var(--rad)*1.6)}
.pw .b-test{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:20px}.pw blockquote{margin:0}.pw .q{font-size:21px;line-height:1.45;margin-bottom:18px;font-family:var(--hf)}.pw cite{font-style:normal;font-size:14px}
.pw .b-price .hot{box-shadow:0 0 0 2px var(--ac),0 30px 60px -30px var(--ac);transform:translateY(-8px)}.pw .pr{margin:14px 0}.pw .pr span{font-size:44px;font-weight:700;font-family:var(--hf)}.pw .b-price .btn{margin-top:22px;width:100%;text-align:center}
.pw details{border-bottom:1px solid color-mix(in srgb,var(--fg) 12%,transparent);padding:18px 0;max-width:760px}.pw [style*="center"] details{margin:0 auto;text-align:left}.pw summary{font-weight:600;font-size:18px;cursor:pointer}.pw details p{margin-top:10px}
.pw .b-cta{padding:70px 30px;background:radial-gradient(ellipse at top,color-mix(in srgb,var(--ac) 30%,var(--sf)),var(--sf) 70%)}
.pw .b-contact form{display:grid;gap:12px;max-width:520px;margin-top:10px}.pw [style*="center"] form{margin:10px auto 0}.pw input,.pw textarea{font:inherit;padding:14px 16px;border-radius:var(--rad);border:1px solid color-mix(in srgb,var(--fg) 15%,transparent);background:var(--sf);color:var(--fg);outline:none}.pw input:focus,.pw textarea:focus{border-color:var(--ac)}
.pw .b-foot{display:flex;gap:20px;align-items:center;justify-content:space-between;flex-wrap:wrap;font-size:14px}.pw .b-foot .links{display:flex;gap:20px;opacity:.7}
.pw .tilt{transition:transform .25s ease}
.pw .an-fade{opacity:0;transform:translateY(30px);transition:opacity .9s,transform .9s cubic-bezier(.2,.8,.2,1)}.pw .an-zoom{opacity:0;transform:scale(.92);transition:opacity .9s,transform .9s cubic-bezier(.2,.8,.2,1)}.pw .an-slide{opacity:0;transform:translateX(-50px);transition:opacity .9s,transform .9s cubic-bezier(.2,.8,.2,1)}.pw .in{opacity:1!important;transform:none!important}
.pw .b-parts{position:relative;min-height:380px;display:grid;place-items:center;color:var(--ac)}.pw .b-parts canvas{position:absolute;inset:-80px -40vw;width:calc(100% + 80vw);height:calc(100% + 160px)}.pw .pt-in{position:relative;color:var(--fg);pointer-events:none}
.pw .b-motion .stage{position:relative;height:180px;max-width:520px;margin:0 auto 30px;display:flex;align-items:center;justify-content:center;gap:18px}.pw .b-motion i{display:block;width:34px;height:34px;border-radius:30%;background:var(--ac);box-shadow:0 10px 30px -8px var(--ac)}.pw .b-motion i:nth-child(2n){background:color-mix(in srgb,var(--ac) 50%,var(--fg));border-radius:50%}
.pw .mo-float i{animation:pm-float 2.4s ease-in-out infinite alternate}.pw .mo-pulse i{animation:pm-pulse 1.6s ease-in-out infinite}.pw .mo-bounce i{animation:pm-bounce .9s cubic-bezier(.3,0,.5,1) infinite alternate}.pw .mo-morph i{animation:pm-morph 3s ease-in-out infinite}.pw .mo-wave i{animation:pm-wave 1.4s ease-in-out infinite}
.pw .mo-orbit .stage i{position:absolute;left:50%;top:50%;margin:-17px;animation:pm-orbit 5s linear infinite}.pw .b-motion i:nth-child(2){animation-delay:-.3s}.pw .b-motion i:nth-child(3){animation-delay:-.6s}.pw .b-motion i:nth-child(4){animation-delay:-.9s}.pw .b-motion i:nth-child(5){animation-delay:-1.2s}.pw .mo-orbit i:nth-child(2){animation-delay:-1s}.pw .mo-orbit i:nth-child(3){animation-delay:-2s}.pw .mo-orbit i:nth-child(4){animation-delay:-3s}.pw .mo-orbit i:nth-child(5){animation-delay:-4s}
@keyframes pm-float{to{transform:translateY(-40px) rotate(20deg)}}@keyframes pm-pulse{50%{transform:scale(1.5);opacity:.6}}@keyframes pm-bounce{from{transform:translateY(40px) scaleY(.8)}to{transform:translateY(-50px)}}@keyframes pm-morph{0%,100%{border-radius:50%;transform:rotate(0)}50%{border-radius:8%;transform:rotate(180deg) scale(1.3)}}@keyframes pm-wave{50%{transform:translateY(-30px)}}@keyframes pm-orbit{from{transform:rotate(0) translateX(80px) rotate(0)}to{transform:rotate(360deg) translateX(80px) rotate(-360deg)}}
.pw .b-music{display:flex;align-items:center;gap:20px;max-width:560px;margin:0 auto;text-align:left}.pw .pmx-play{flex:none;width:58px;height:58px;border-radius:50%;border:0;background:var(--ac);color:var(--bg);font-size:20px;cursor:pointer;box-shadow:0 10px 30px -10px var(--ac)}.pw .mu-t{flex:1;min-width:0}.pw .eq{display:flex;gap:4px;align-items:flex-end;height:30px}.pw .eq i{width:5px;height:6px;background:var(--ac);border-radius:2px}.pw .b-music.on .eq i{animation:pm-eq .5s ease-in-out infinite alternate}.pw .eq i:nth-child(2){animation-delay:-.2s!important}.pw .eq i:nth-child(3){animation-delay:-.35s!important}.pw .eq i:nth-child(4){animation-delay:-.1s!important}@keyframes pm-eq{to{height:30px}}
@media(max-width:760px){.pw .b-split{grid-template-columns:1fr}.pw .b-nav .links{display:none}}`;

export const themeVars = (t: Theme) => ({ '--bg': t.bg, '--fg': t.fg, '--ac': t.accent, '--sf': t.surface, '--rad': `${t.radius}px`, '--ff': `'${t.font}'`, '--hf': `'${t.heading}'` });
export const fontsHref = (t: Theme) => `https://fonts.googleapis.com/css2?${[...new Set([t.font, t.heading])].map(f => `family=${f.replace(/ /g, '+')}:wght@400;500;600;700;800`).join('&')}&display=swap`;

export function bgCss(o: Bg) {
  const fade = (c: string) => (o.bgImg && /^#[0-9a-f]{6}$/i.test(c) ? `${c}aa` : c);
  const layers: string[] = [];
  if (o.g1 && o.g2) layers.push(`linear-gradient(${o.ga ?? 135}deg,${fade(o.g1)},${fade(o.g2)})`);
  if (o.bgImg) layers.push(`url('${o.bgImg.replace(/['"()]/g, '')}')`);
  return layers.length ? `background-image:${layers.join(',')};background-size:cover;background-position:center;` : '';
}

export function sectionStyle(b: Block) {
  const st = b.style;
  return `padding:${st.pad}px 0;text-align:${st.align};${st.bg ? `background-color:${st.bg};` : ''}${bgCss(st)}${st.color ? `color:${st.color};--fg:${st.color};` : ''}${st.accent ? `--ac:${st.accent};` : ''}${st.radius != null ? `--rad:${st.radius}px;` : ''}${st.scale ? `zoom:${st.scale};` : ''}`;
}

export function innerStyle(b: Block) {
  return b.style.width ? `max-width:${b.style.width}px` : '';
}

export function blockHtml(b: Block, ed: boolean) {
  const def = BLOCK_MAP[b.type];
  return def ? def.render(b.props, { ed }) : '';
}

export const SITE_NAV_CSS = `.pw .site-nav{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:6px 18px;flex-wrap:wrap;padding:14px 28px;background:color-mix(in srgb,var(--bg,#0b0b10) 82%,transparent);backdrop-filter:blur(12px);border-bottom:1px solid color-mix(in srgb,currentColor 12%,transparent)}.pw .site-nav b{margin-right:auto;font-size:18px}.pw .site-nav a{color:inherit;text-decoration:none;opacity:.7;font-size:15px;padding:4px 2px;border-bottom:2px solid transparent;cursor:pointer;background:none;border-top:0;border-left:0;border-right:0;font:inherit}.pw .site-nav a:hover{opacity:1}.pw .site-nav a.on{opacity:1;border-bottom-color:var(--accent,currentColor)}`;
const slug = (n: string, i: number) => (n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'page') + (i ? '' : '');

export function exportPage(page: Page, pages?: { id: string; name: string; blocks: Page['blocks'] }[]) {
  const vars = Object.entries(themeVars(page.theme)).map(([k, v]) => `${k}:${v}`).join(';');
  const secs = (blocks: Page['blocks']) => blocks.map(b => {
    const an = b.style.anim !== 'none' ? ` an-${b.style.anim}" data-r="` : '';
    return `<section class="blk${an}" style="${sectionStyle(b)}"><div class="in-w" style="${innerStyle(b)}">${blockHtml(b, false)}</div></section>`;
  }).join('\n');
  let body = secs(page.blocks);
  if (pages && pages.length > 1) {
    const ids = pages.map((p, i) => `${slug(p.name, i)}-${i + 1}`);
    const nav = `<nav class="site-nav"><b>${esc(page.title)}</b>${pages.map((p, i) => `<a href="#${ids[i]}" data-pg="${ids[i]}">${esc(p.name)}</a>`).join('')}</nav>`;
    body = nav + pages.map((p, i) => `<div class="site-pg" id="pg-${ids[i]}"${i ? ' hidden' : ''}>${secs(p.blocks)}</div>`).join('\n') +
      `<script>function pmxGo(){var h=location.hash.slice(1),f=document.getElementById('pg-'+h)?h:'${ids[0]}';document.querySelectorAll('.site-pg').forEach(function(e){e.hidden=e.id!=='pg-'+f});document.querySelectorAll('.site-nav a').forEach(function(a){a.classList.toggle('on',a.dataset.pg===f)});window.scrollTo(0,0)}addEventListener('hashchange',pmxGo);pmxGo()</script>`;
  }
  const tiltJs = `<script>document.querySelectorAll('.tilt').forEach(function(el){el.addEventListener('mousemove',function(e){var r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform='perspective(900px) rotateY('+x*8+'deg) rotateX('+(-y*8)+'deg)';el.style.setProperty('--mx',(x+.5)*100+'%');el.style.setProperty('--my',(y+.5)*100+'%')});el.addEventListener('mouseleave',function(){el.style.transform=''})})</script>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(page.title)}</title><link href="${fontsHref(page.theme)}" rel="stylesheet"><style>*{margin:0;padding:0;box-sizing:border-box}html{scroll-behavior:smooth}:root{${vars}}${BLOCK_CSS}${SITE_NAV_CSS}</style></head><body class="pw" style="${bgCss(page.theme)}${page.theme.bgImg ? 'background-attachment:fixed;' : ''}">\n${body}\n${FX_JS}${tiltJs}${FX_RUNTIME_JS}</body></html>`;
}
