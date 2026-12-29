import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Play, Pause, RotateCcw, Download, Maximize2, Minimize2, MousePointer2,
  Wind, Sparkles, Save, ClipboardCopy, ClipboardPaste, Settings2, Shuffle,
} from 'lucide-react';

const THEMES = {
  matrix: '#00ff41',
  cyberpunk: '#ff2bd6',
  ocean: '#00d1ff',
  amber: '#ffb000',
  blood: '#ff1414',
  ghost: '#e5e5e5',
};

const CHARSETS = {
  katakana: 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789',
  binary: '01',
  hex: '0123456789ABCDEF',
  ascii: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*',
  emoji: '💀☠️👾🤖💻🔒🔑⚡',
  greek: 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩαβγδεζηθικλμνξοπρστυφχψω',
  runes: 'ᚠᚢᚦᚨᚱᚲᚷᚹᚻᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ',
};

const FONT_FAMILIES = [
  { label: 'Monospace', value: 'monospace' },
  { label: 'Courier New', value: '"Courier New", monospace' },
  { label: 'Georgia (serif)', value: 'Georgia, serif' },
  { label: 'Segoe UI', value: '"Segoe UI", sans-serif' },
  { label: 'Comic Sans', value: '"Comic Sans MS", cursive' },
];

const DEFAULT_PRESETS = [
  { name: 'Classic Matrix', cfg: { color: THEMES.matrix, charset: 'katakana', customChars: '', speed: 50, fontSize: 14, trail: 5, reverse: false, glitch: true, rainbow: false, windStrength: 0, density: 1, bgColor: '#000000', brightHead: true, fontFamily: 'monospace', bold: false, vignette: false } },
  { name: 'Cyberpunk Neon', cfg: { color: THEMES.cyberpunk, charset: 'ascii', customChars: '', speed: 70, fontSize: 16, trail: 8, reverse: false, glitch: true, rainbow: false, windStrength: 15, density: 1.1, bgColor: '#0a0014', brightHead: true, fontFamily: 'monospace', bold: true, vignette: true } },
  { name: 'Ghost Protocol', cfg: { color: THEMES.ghost, charset: 'binary', customChars: '', speed: 35, fontSize: 13, trail: 3, reverse: true, glitch: false, rainbow: false, windStrength: 0, density: 1.4, bgColor: '#000000', brightHead: false, fontFamily: '"Courier New", monospace', bold: false, vignette: true } },
  { name: 'Blood Moon', cfg: { color: THEMES.blood, charset: 'runes', customChars: '', speed: 60, fontSize: 15, trail: 12, reverse: false, glitch: true, rainbow: false, windStrength: 5, density: 0.9, bgColor: '#120000', brightHead: true, fontFamily: 'monospace', bold: true, vignette: true } },
  { name: 'Neon Wind', cfg: { color: THEMES.ocean, charset: 'greek', customChars: '', speed: 55, fontSize: 14, trail: 6, reverse: false, glitch: false, rainbow: true, windStrength: 30, density: 1, bgColor: '#000000', brightHead: true, fontFamily: 'monospace', bold: false, vignette: false } },
];

function hexToRgba(hex, alpha) {
  const clean = hex.replace('#', '');
  const bigint = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean, 16);
  const r = (bigint >> 16) & 255, g = (bigint >> 8) & 255, b = bigint & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

export default function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState(50);
  const [color, setColor] = useState(THEMES.matrix);
  const [fontSize, setFontSize] = useState(14);
  const [charset, setCharset] = useState('katakana');
  const [customChars, setCustomChars] = useState('');
  const [trail, setTrail] = useState(5);
  const [reverse, setReverse] = useState(false);
  const [glitch, setGlitch] = useState(true);
  const [mouseReact, setMouseReact] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  // new customization state
  const [density, setDensity] = useState(1); // column spacing multiplier
  const [windStrength, setWindStrength] = useState(0); // horizontal sway
  const [rainbow, setRainbow] = useState(false);
  const [bgColor, setBgColor] = useState('#000000');
  const [brightHead, setBrightHead] = useState(true);
  const [vignette, setVignette] = useState(false);
  const [fontFamily, setFontFamily] = useState('monospace');
  const [bold, setBold] = useState(false);
  const [pauseOnHover, setPauseOnHover] = useState(false);

  // presets / config panel
  const [presets, setPresets] = useState(DEFAULT_PRESETS);
  const [presetNameInput, setPresetNameInput] = useState('');
  const [showConfig, setShowConfig] = useState(false);
  const [importText, setImportText] = useState('');
  const [copyStatus, setCopyStatus] = useState('');

  const animRef = useRef<number>(0);
  const dropsRef = useRef<number[]>([]);
  const lastRef = useRef(0);
  const mouseRef = useRef({ x: -1000, y: -1000, active: false });
  const burstsRef = useRef<{ x: number; y: number; life: number }[]>([]);

  const currentConfig = {
    color, charset, customChars, speed, fontSize, trail, reverse, glitch, mouseReact,
    density, windStrength, rainbow, bgColor, brightHead, fontFamily, bold, vignette, pauseOnHover,
  };

  const applyConfig = useCallback((cfg) => {
    if (cfg.color !== undefined) setColor(cfg.color);
    if (cfg.charset !== undefined) setCharset(cfg.charset);
    if (cfg.customChars !== undefined) setCustomChars(cfg.customChars);
    if (cfg.speed !== undefined) setSpeed(cfg.speed);
    if (cfg.fontSize !== undefined) setFontSize(cfg.fontSize);
    if (cfg.trail !== undefined) setTrail(cfg.trail);
    if (cfg.reverse !== undefined) setReverse(cfg.reverse);
    if (cfg.glitch !== undefined) setGlitch(cfg.glitch);
    if (cfg.mouseReact !== undefined) setMouseReact(cfg.mouseReact);
    if (cfg.density !== undefined) setDensity(cfg.density);
    if (cfg.windStrength !== undefined) setWindStrength(cfg.windStrength);
    if (cfg.rainbow !== undefined) setRainbow(cfg.rainbow);
    if (cfg.bgColor !== undefined) setBgColor(cfg.bgColor);
    if (cfg.brightHead !== undefined) setBrightHead(cfg.brightHead);
    if (cfg.fontFamily !== undefined) setFontFamily(cfg.fontFamily);
    if (cfg.bold !== undefined) setBold(cfg.bold);
    if (cfg.vignette !== undefined) setVignette(cfg.vignette);
    if (cfg.pauseOnHover !== undefined) setPauseOnHover(cfg.pauseOnHover);
  }, []);

  const resetRain = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const colWidth = fontSize * density;
    dropsRef.current = Array(Math.ceil(canvas.offsetWidth / colWidth)).fill(0).map(() => Math.random() * -50);
  }, [fontSize, density]);

  const takeScreenshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `matrix-rain-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const toggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.();
      setFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setFullscreen(false);
    }
  };

  const randomizeAll = () => {
    const themeVals = Object.values(THEMES);
    const charsetKeys = Object.keys(CHARSETS);
    applyConfig({
      color: themeVals[Math.floor(Math.random() * themeVals.length)],
      charset: charsetKeys[Math.floor(Math.random() * charsetKeys.length)],
      customChars: '',
      speed: 20 + Math.floor(Math.random() * 70),
      fontSize: 10 + Math.floor(Math.random() * 12),
      trail: 2 + Math.floor(Math.random() * 20),
      reverse: Math.random() > 0.7,
      glitch: Math.random() > 0.3,
      rainbow: Math.random() > 0.7,
      windStrength: Math.random() > 0.5 ? Math.floor(Math.random() * 30) : 0,
      density: 0.7 + Math.random() * 1.5,
      brightHead: Math.random() > 0.3,
      bold: Math.random() > 0.6,
      vignette: Math.random() > 0.5,
    });
  };

  const saveCurrentPreset = () => {
    const name = presetNameInput.trim();
    if (!name) return;
    setPresets(prev => [...prev, { name, cfg: currentConfig }]);
    setPresetNameInput('');
  };

  const copyConfig = async () => {
    const json = JSON.stringify(currentConfig, null, 2);
    try {
      await navigator.clipboard.writeText(json);
      setCopyStatus('Copied!');
    } catch {
      setImportText(json);
      setCopyStatus('Selected below');
    }
    setTimeout(() => setCopyStatus(''), 1500);
  };

  const importConfig = () => {
    try {
      const parsed = JSON.parse(importText);
      applyConfig(parsed);
      setCopyStatus('Imported!');
    } catch {
      setCopyStatus('Invalid JSON');
    }
    setTimeout(() => setCopyStatus(''), 1500);
  };

  useEffect(() => {
    const handler = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  // keyboard shortcuts
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === ' ') { e.preventDefault(); setRunning(r => !r); }
      else if (e.key.toLowerCase() === 'r') resetRain();
      else if (e.key.toLowerCase() === 'f') toggleFullscreen();
      else if (e.key.toLowerCase() === 's') takeScreenshot();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [resetRain]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
      resetRain();
    };
    resize();
    window.addEventListener('resize', resize);

    const handleMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
    };
    const handleLeave = () => { mouseRef.current.active = false; };
    const handleClick = (e) => {
      const rect = canvas.getBoundingClientRect();
      burstsRef.current.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, life: 1 });
    };
    canvas.addEventListener('mousemove', handleMove);
    canvas.addEventListener('mouseleave', handleLeave);
    canvas.addEventListener('click', handleClick);

    const draw = (time) => {
      const effectivelyPaused = !running || (pauseOnHover && mouseRef.current.active);
      if (effectivelyPaused) { animRef.current = requestAnimationFrame(draw); return; }
      const interval = 100 - speed;
      if (time - lastRef.current < interval) { animRef.current = requestAnimationFrame(draw); return; }
      lastRef.current = time;

      const w = canvas.offsetWidth, h = canvas.offsetHeight;
      ctx.fillStyle = hexToRgba(bgColor, trail / 100);
      ctx.fillRect(0, 0, w, h);
      ctx.font = `${bold ? 'bold ' : ''}${fontSize}px ${fontFamily}`;
      ctx.textAlign = 'center';

      const charSet = customChars.trim() || CHARSETS[charset];
      const mouse = mouseRef.current;
      const colWidth = fontSize * density;

      dropsRef.current.forEach((y, i) => {
        const windX = windStrength ? Math.sin(time / 1000 + i * 0.5) * windStrength : 0;
        const colX = i * colWidth + colWidth / 2 + windX;
        const rowY = reverse ? h - y * fontSize : y * fontSize;
        const char = charSet[Math.floor(Math.random() * charSet.length)];

        let boost = 0;
        if (mouseReact && mouse.active) {
          const dist = Math.hypot(colX - mouse.x, rowY - mouse.y);
          if (dist < 80) boost = 1 - dist / 80;
        }

        const isGlitch = glitch && Math.random() > 0.985;
        const isHead = brightHead && Math.random() > 0.85;
        let baseColor = color;
        if (rainbow) {
          const hue = (time * 0.05 + i * 8) % 360;
          baseColor = `hsl(${hue}, 100%, 60%)`;
        }
        ctx.fillStyle = isGlitch || isHead ? '#ffffff' : baseColor;
        ctx.globalAlpha = Math.min(1, 0.75 + Math.random() * 0.25 + boost * 0.3);
        ctx.shadowColor = rainbow ? baseColor : color;
        ctx.shadowBlur = boost > 0 ? 12 * boost : 0;
        ctx.fillText(char, colX, rowY);
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;

        const speedMult = 1 + boost * 2;
        if (rowY > h && Math.random() > 0.975) {
          dropsRef.current[i] = 0;
        } else {
          dropsRef.current[i] += speedMult;
        }
      });

      burstsRef.current = burstsRef.current.filter(b => b.life > 0);
      burstsRef.current.forEach(b => {
        ctx.strokeStyle = color;
        ctx.globalAlpha = b.life;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(b.x, b.y, (1 - b.life) * 100, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
        b.life -= 0.03;
      });

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => {
      if (animRef.current != null) cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', handleMove);
      canvas.removeEventListener('mouseleave', handleLeave);
      canvas.removeEventListener('click', handleClick);
    };
  }, [running, speed, color, fontSize, charset, customChars, trail, reverse, glitch, mouseReact,
      density, windStrength, rainbow, bgColor, brightHead, fontFamily, bold, pauseOnHover, resetRain]);

  return (
    <div className="space-y-4">
      <div
        ref={containerRef}
        className="relative rounded-xl overflow-hidden border border-border"
        style={{ height: fullscreen ? '100vh' : 300, backgroundColor: bgColor }}
      >
        <canvas ref={canvasRef} className="w-full h-full cursor-crosshair" />
        {vignette && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(0,0,0,0) 40%, rgba(0,0,0,0.85) 100%)' }}
          />
        )}
        <button
          onClick={toggleFullscreen}
          className="absolute top-2 right-2 p-1.5 rounded-md bg-black/50 hover:bg-black/70 text-white/80 hover:text-white transition-colors"
          title={fullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        >
          {fullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* primary controls */}
      <div className="flex flex-wrap gap-3 items-end">
        <button onClick={() => setRunning(!running)} className="tool-btn flex items-center gap-2">
          {running ? <><Pause className="w-3.5 h-3.5" /> Pause</> : <><Play className="w-3.5 h-3.5" /> Play</>}
        </button>
        <button onClick={resetRain} className="tool-btn flex items-center gap-2">
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
        <button onClick={takeScreenshot} className="tool-btn flex items-center gap-2">
          <Download className="w-3.5 h-3.5" /> Save PNG
        </button>
        <button onClick={randomizeAll} className="tool-btn flex items-center gap-2">
          <Shuffle className="w-3.5 h-3.5" /> Randomize
        </button>

        <div>
          <label className="text-[10px] text-muted-foreground block mb-1">Speed</label>
          <input type="range" min={10} max={100} value={speed} onChange={e => setSpeed(+e.target.value)} className="w-24 accent-primary" />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground block mb-1">Size</label>
          <input type="range" min={8} max={24} value={fontSize} onChange={e => setFontSize(+e.target.value)} className="w-20 accent-primary" />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground block mb-1">Trail</label>
          <input type="range" min={1} max={30} value={trail} onChange={e => setTrail(+e.target.value)} className="w-20 accent-primary" title="Lower = longer trail" />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground block mb-1">Density</label>
          <input type="range" min={0.5} max={3} step={0.1} value={density} onChange={e => setDensity(+e.target.value)} className="w-20 accent-primary" title="Column spacing" />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground block mb-1 flex items-center gap-1"><Wind className="w-3 h-3" /> Wind</label>
          <input type="range" min={0} max={30} value={windStrength} onChange={e => setWindStrength(+e.target.value)} className="w-20 accent-primary" />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground block mb-1">Color</label>
          <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-8 h-8 rounded border border-border cursor-pointer" disabled={rainbow} />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground block mb-1">Background</label>
          <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} className="w-8 h-8 rounded border border-border cursor-pointer" />
        </div>
      </div>

      {/* charset & typography */}
      <div className="flex flex-wrap gap-3 items-end">
        <div>
          <label className="text-[10px] text-muted-foreground block mb-1">Charset</label>
          <select value={charset} onChange={e => setCharset(e.target.value)} className="tool-input text-xs w-28" disabled={!!customChars.trim()}>
            {Object.keys(CHARSETS).map(k => <option key={k} value={k}>{k[0].toUpperCase() + k.slice(1)}</option>)}
          </select>
        </div>
        <div className="flex-1 min-w-[160px]">
          <label className="text-[10px] text-muted-foreground block mb-1">Custom characters (overrides charset)</label>
          <input
            type="text"
            value={customChars}
            onChange={e => setCustomChars(e.target.value)}
            placeholder="e.g. your own text or symbols"
            className="tool-input text-xs w-full"
          />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground block mb-1">Font</label>
          <select value={fontFamily} onChange={e => setFontFamily(e.target.value)} className="tool-input text-xs w-32">
            {FONT_FAMILIES.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
        </div>
      </div>

      {/* theme swatches */}
      <div className="flex flex-wrap gap-4 items-center">
        <div>
          <label className="text-[10px] text-muted-foreground block mb-1">Theme</label>
          <div className="flex gap-1.5">
            {Object.entries(THEMES).map(([name, hex]) => (
              <button
                key={name}
                onClick={() => setColor(hex)}
                title={name}
                className="w-6 h-6 rounded-full border-2 transition-transform hover:scale-110"
                style={{ backgroundColor: hex, borderColor: color === hex && !rainbow ? '#fff' : 'transparent' }}
              />
            ))}
          </div>
        </div>

        <label className="flex items-center gap-1.5 text-xs cursor-pointer select-none">
          <input type="checkbox" checked={reverse} onChange={e => setReverse(e.target.checked)} className="accent-primary" />
          Rise up
        </label>
        <label className="flex items-center gap-1.5 text-xs cursor-pointer select-none">
          <input type="checkbox" checked={glitch} onChange={e => setGlitch(e.target.checked)} className="accent-primary" />
          Glitch flashes
        </label>
        <label className="flex items-center gap-1.5 text-xs cursor-pointer select-none">
          <input type="checkbox" checked={brightHead} onChange={e => setBrightHead(e.target.checked)} className="accent-primary" />
          Bright sparks
        </label>
        <label className="flex items-center gap-1.5 text-xs cursor-pointer select-none">
          <input type="checkbox" checked={rainbow} onChange={e => setRainbow(e.target.checked)} className="accent-primary" />
          <Sparkles className="w-3 h-3" /> Rainbow mode
        </label>
        <label className="flex items-center gap-1.5 text-xs cursor-pointer select-none">
          <input type="checkbox" checked={bold} onChange={e => setBold(e.target.checked)} className="accent-primary" />
          Bold text
        </label>
        <label className="flex items-center gap-1.5 text-xs cursor-pointer select-none">
          <input type="checkbox" checked={vignette} onChange={e => setVignette(e.target.checked)} className="accent-primary" />
          Vignette
        </label>
        <label className="flex items-center gap-1.5 text-xs cursor-pointer select-none">
          <input type="checkbox" checked={mouseReact} onChange={e => setMouseReact(e.target.checked)} className="accent-primary" />
          <MousePointer2 className="w-3 h-3" /> Mouse glow
        </label>
        <label className="flex items-center gap-1.5 text-xs cursor-pointer select-none">
          <input type="checkbox" checked={pauseOnHover} onChange={e => setPauseOnHover(e.target.checked)} className="accent-primary" />
          Pause on hover
        </label>
      </div>

      {/* presets */}
      <div className="space-y-2 border-t border-border pt-3">
        <label className="text-[10px] text-muted-foreground block">Presets</label>
        <div className="flex flex-wrap gap-2">
          {presets.map(p => (
            <button key={p.name} onClick={() => applyConfig(p.cfg)} className="tool-btn text-xs">
              {p.name}
            </button>
          ))}
        </div>
        <div className="flex gap-2 items-center">
          <input
            type="text"
            value={presetNameInput}
            onChange={e => setPresetNameInput(e.target.value)}
            placeholder="Name this look..."
            className="tool-input text-xs w-40"
          />
          <button onClick={saveCurrentPreset} className="tool-btn flex items-center gap-1.5 text-xs">
            <Save className="w-3 h-3" /> Save as preset
          </button>
          <button onClick={() => setShowConfig(s => !s)} className="tool-btn flex items-center gap-1.5 text-xs">
            <Settings2 className="w-3 h-3" /> {showConfig ? 'Hide' : 'Import/Export'} config
          </button>
          {copyStatus && <span className="text-[10px] text-muted-foreground">{copyStatus}</span>}
        </div>

        {showConfig && (
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <label className="text-[10px] text-muted-foreground block mb-1">Export (current settings)</label>
              <textarea readOnly value={JSON.stringify(currentConfig, null, 2)} className="tool-input text-[10px] w-full h-28 font-mono" />
              <button onClick={copyConfig} className="tool-btn flex items-center gap-1.5 text-xs mt-1">
                <ClipboardCopy className="w-3 h-3" /> Copy
              </button>
            </div>
            <div>
              <label className="text-[10px] text-muted-foreground block mb-1">Import (paste settings JSON)</label>
              <textarea value={importText} onChange={e => setImportText(e.target.value)} className="tool-input text-[10px] w-full h-28 font-mono" />
              <button onClick={importConfig} className="tool-btn flex items-center gap-1.5 text-xs mt-1">
                <ClipboardPaste className="w-3 h-3" /> Apply
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="text-[10px] text-muted-foreground">
        Click inside the canvas for a burst ripple. Keyboard: Space = pause/play, R = reset, F = fullscreen, S = save PNG.
      </p>
    </div>
  );
}