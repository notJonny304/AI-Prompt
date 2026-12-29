import { useEffect, useRef } from 'react';
import { animState, charState } from './anim';
import { fxCss, fxParts } from './textfx';
import { cropBox, imfCss } from './imagefx';
import { fillCss, gradEnds, rgba, shapeD, type El, type Scene } from './types';

type ElProps = { el: El; t: number; editing?: boolean; onCommitText?: (text: string) => void; onDown?: (e: React.PointerEvent) => void; onDbl?: () => void };

function Letters({ el, text, t }: { el: El; text: string; t: number }) {
  let i = 0, wi = 0; const n = text.length;
  return <>{text.split('\n').map((line, li) => {
    const words = line.split(' ');
    return (
      <div key={li} style={{ minHeight: '1.2em' }}>{words.map((word, wj) => {
        const node = (
          <span key={wj} style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>{[...word].map((ch, k) => {
            const c = charState(el, i++, wi, n, t, ch);
            return <span key={k} style={{ display: 'inline-block', opacity: c.o, transform: `translate(${c.dx}px,${c.dy}px) rotate(${c.r}deg) scale(${c.s * c.sx},${c.s})`, filter: c.blur ? `blur(${c.blur}px)` : undefined, color: c.hue !== undefined ? `hsl(${c.hue} 95% 62%)` : undefined }}>{c.ch ?? ch}</span>;
          })}</span>
        );
        wi++; i++;
        return wj < words.length - 1 ? [node, ' '] : node;
      })}</div>
    );
  })}</>;
}

function TextBody({ el, text, editing, onCommit, center, t }: { el: El; text: string; editing?: boolean; onCommit?: (t: string) => void; center: boolean; t: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!editing || !ref.current) return;
    const n = ref.current; n.focus();
    const r = document.createRange(); r.selectNodeContents(n); const s = getSelection(); s?.removeAllRanges(); s?.addRange(r);
  }, [editing]);
  const fx = fxParts(el);
  const style: React.CSSProperties = {
    fontFamily: `"${el.font}"`, fontSize: el.size, fontWeight: el.weight, fontStyle: el.italic ? 'italic' : 'normal', textAlign: el.align,
    letterSpacing: el.spacing, lineHeight: 1.2, whiteSpace: 'pre-wrap', wordBreak: 'break-word', outline: 'none', width: '100%',
    color: el.gradText ? 'transparent' : el.color,
    ...(el.gradText ? { backgroundImage: fillCss(el.fill.kind === 'solid' ? { ...el.fill, kind: 'linear' } : el.fill), WebkitBackgroundClip: 'text', backgroundClip: 'text' } : {}),
    ...fxCss(el),
    ...(fx.chrome ? { textShadow: undefined, filter: `drop-shadow(0 ${fx.shadows[0].y}px ${fx.shadows[0].b}px rgba(0,0,0,.55))` } : {}),
  };
  const animated = !editing && isFinite(t) && (el.textAnim ?? 'none') !== 'none';
  const hl: React.CSSProperties | undefined = fx.highlight ? { backgroundImage: `linear-gradient(transparent 52%, ${fx.highlight} 52%, ${fx.highlight} 92%, transparent 92%)`, WebkitBoxDecorationBreak: 'clone', boxDecorationBreak: 'clone' } : undefined;
  return (
    <div className={center ? 'absolute inset-0 flex items-center px-2' : ''} style={{ pointerEvents: editing ? 'auto' : undefined }}>
      <div ref={ref} style={style} contentEditable={editing} suppressContentEditableWarning
        onBlur={e => editing && onCommit?.(e.currentTarget.innerText)}
        onKeyDown={e => { e.stopPropagation(); if (e.key === 'Escape') (e.target as HTMLElement).blur(); }}
        onPointerDown={e => editing && e.stopPropagation()}>{editing ? el.text : animated ? <Letters el={el} text={text} t={t} /> : hl ? <span style={hl}>{text}</span> : text}</div>
    </div>
  );
}

function Shape({ el }: { el: El }) {
  const gid = `g-${el.id}`; const e = gradEnds(el.fill.angle, el.w, el.h);
  const paint = el.fill.kind === 'solid' ? el.fill.a : `url(#${gid})`;
  return (
    <svg width={el.w} height={el.h} className="absolute inset-0 overflow-visible">
      {el.fill.kind === 'linear' && <defs><linearGradient id={gid} gradientUnits="userSpaceOnUse" {...e}><stop offset="0" stopColor={el.fill.a} /><stop offset="1" stopColor={el.fill.b} /></linearGradient></defs>}
      {el.fill.kind === 'radial' && <defs><radialGradient id={gid}><stop offset="0" stopColor={el.fill.a} /><stop offset="1" stopColor={el.fill.b} /></radialGradient></defs>}
      {el.type === 'line'
        ? <path d={shapeD('line', el.w, el.h, 0)} stroke={paint} strokeWidth={el.strokeW || 6} strokeLinecap="round" fill="none" />
        : <path d={shapeD(el.type, el.w, el.h, el.radius)} fill={paint} stroke={el.strokeW ? el.stroke : 'none'} strokeWidth={el.strokeW} />}
    </svg>
  );
}

function ImgBody({ el }: { el: El }) {
  const cb = cropBox(el); const m = el.mask && el.mask !== 'none' ? `path('${shapeD(el.mask as El['type'], el.w, el.h, el.mask === 'rect' ? Math.max(el.radius, 24) : el.radius)}')` : undefined;
  return (
    <div className="relative h-full w-full overflow-hidden" style={{ borderRadius: m ? undefined : el.radius, clipPath: m, border: el.strokeW && !m ? `${el.strokeW}px solid ${el.stroke}` : undefined }}>
      <img src={el.src} alt="" draggable={false} className={cb ? 'absolute max-w-none' : 'h-full w-full object-cover'} style={cb ?? undefined} />
    </div>
  );
}

export function ElView({ el, t, editing, onCommitText, onDown, onDbl }: ElProps) {
  const a = animState(el, t);
  const glowC = el.type === 'text' ? el.color : el.fill.a;
  const filter = [imfCss(el.imf, a.hue), a.gray ? `grayscale(${a.gray})` : '', el.blur + a.blur ? `blur(${el.blur + a.blur}px)` : '', el.shadow ? `drop-shadow(0 ${el.shadow / 3}px ${el.shadow}px rgba(0,0,0,.5))` : '', el.glow + a.glow ? `drop-shadow(0 0 ${el.glow + a.glow}px ${glowC})` : ''].filter(Boolean).join(' ');
  const text = el.text.slice(0, Math.ceil(el.text.length * a.chars));
  return (
    <div onPointerDown={onDown} onDoubleClick={onDbl} data-el={el.id}
      style={{ position: 'absolute', left: el.x, top: el.y, width: el.w, height: el.h, opacity: el.opacity * a.o, filter: filter || undefined, clipPath: a.clip || undefined,
        transform: `${a.ry ? 'perspective(800px) ' : ''}translate(${a.dx}px,${a.dy}px) rotate(${el.rot + a.r}deg) rotateY(${a.ry}deg) skewX(${a.skew}deg) scale(${a.s * a.sx},${a.s * a.sy})`, cursor: onDown && !el.locked ? 'move' : undefined }}>
      {el.type === 'text' && <TextBody el={el} text={text} editing={editing} onCommit={onCommitText} center={false} t={t} />}
      {el.type === 'image' && (el.src
        ? <ImgBody el={el} />
        : <div className="grid h-full w-full place-items-center bg-muted text-xs text-muted-foreground" style={{ borderRadius: el.radius }}>Image</div>)}
      {el.type === 'path' && el.d && (
        <svg width={el.w} height={el.h} viewBox={`0 0 ${el.vw} ${el.vh}`} preserveAspectRatio="none" className="overflow-visible">
          <path d={el.d} fill="none" stroke={el.color} strokeWidth={el.strokeW} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {!['text', 'image', 'path'].includes(el.type) && <><Shape el={el} />{(el.text || editing) && <TextBody el={el} text={text} editing={editing} onCommit={onCommitText} center t={t} />}</>}
    </div>
  );
}

const SHADE_FILTER: Record<string, (a: number) => string> = {
  noir: a => `grayscale(1) contrast(${1 + a * .6})`, sepia: a => `sepia(${a + .3})`, vivid: a => `saturate(${1 + a * 1.5}) contrast(1.1)`, dream: a => `saturate(1.2) brightness(1.05) blur(${a * .6}px)`,
};

export function ShadeOverlay({ scene }: { scene: Scene }) {
  const { kind, color, amount } = scene.shade;
  const bg = kind === 'tint' ? rgba(color, amount) : kind === 'vignette' ? `radial-gradient(ellipse at center, ${rgba(color, 0)} 35%, ${rgba(color, Math.min(1, amount * 1.6))})`
    : kind === 'gradient' ? `linear-gradient(to bottom, ${rgba(color, 0)}, ${rgba(color, Math.min(1, amount * 1.6))})` : kind === 'duotone' ? rgba(color, amount + .3) : '';
  if (!bg) return null;
  return <div className="pointer-events-none absolute inset-0" style={{ background: bg, mixBlendMode: kind === 'duotone' ? 'color' : undefined }} />;
}

/** Non-interactive render of a scene at logical size W×H (scale it with a wrapper). */
export function SceneView({ scene, W, H, t = Infinity, children, renderEl }: { scene: Scene; W: number; H: number; t?: number; children?: React.ReactNode; renderEl?: (el: El) => React.ReactNode }) {
  const f = SHADE_FILTER[scene.shade.kind];
  return (
    <div className="absolute left-0 top-0 overflow-hidden" style={{ width: W, height: H, background: fillCss(scene.bg) }}>
      {scene.bgImg && <img src={scene.bgImg} alt="" className="absolute inset-0 h-full w-full object-cover" draggable={false} />}
      <div className="absolute inset-0" style={{ filter: f ? f(scene.shade.amount) : undefined }}>
        {scene.els.map(el => renderEl ? renderEl(el) : <ElView key={el.id} el={el} t={t} />)}
      </div>
      <ShadeOverlay scene={scene} />
      {children}
    </div>
  );
}

/** Scales a W×H scene to fit a box of the given width. */
export function Thumb({ scene, W, H, width, t }: { scene: Scene; W: number; H: number; width: number; t?: number }) {
  const z = width / W;
  return (
    <div className="pointer-events-none relative overflow-hidden" style={{ width, height: H * z }}>
      <div style={{ transform: `scale(${z})`, transformOrigin: '0 0', width: W, height: H }}><SceneView scene={scene} W={W} H={H} t={t} /></div>
    </div>
  );
}
