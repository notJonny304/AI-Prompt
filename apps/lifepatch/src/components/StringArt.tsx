import { useRef, useEffect, useState } from 'react';
import { Download, RotateCcw, Maximize, Minimize } from 'lucide-react';

export default function AdvancedStringArt() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // Customization State
  const [points, setPoints] = useState(120);
  const [skip, setSkip] = useState(37);
  const [asymmetry, setAsymmetry] = useState(12); // Alters step intervals dynamically
  const [randomness, setRandomness] = useState(0); // Adds noisy geometric deviations
  
  // Color & Style State
  const [hue, setHue] = useState(200);
  const [hueRange, setHueRange] = useState(120);
  const [opacity, setOpacity] = useState(0.35);
  const [lineWidth, setLineWidth] = useState(0.8);
  const [layers, setLayers] = useState(1);
  const [bgColor, setBgColor] = useState('#05050a');

  // Animation State
  const [shape, setShape] = useState<'circle' | 'square' | 'star' | 'spiral'>('circle');
  const [rotation, setRotation] = useState(0);
  const [isAnimated, setIsAnimated] = useState(false);

  // Animation Loop
  useEffect(() => {
    if (!isAnimated) return;
    let animId: number;
    const update = () => {
      setRotation(prev => (prev + 0.2) % 360);
      animId = requestAnimationFrame(update);
    };
    animId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animId);
  }, [isAnimated]);

  // Render Logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const S = canvas.width;
    const cx = S / 2;
    const cy = S / 2;
    const rad = S * 0.44;

    // Background
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, S, S);

    // Generate Points Anchor Array
    const pts: [number, number][] = [];
    const rotationRad = (rotation * Math.PI) / 180;

    for (let i = 0; i < points; i++) {
      const baseAngle = (i / points) * Math.PI * 2 + rotationRad;
      let x = cx;
      let y = cy;

      // Handle structural anchor layouts
      if (shape === 'circle') {
        x = cx + Math.cos(baseAngle) * rad;
        y = cy + Math.sin(baseAngle) * rad;
      } else if (shape === 'square') {
        const side = Math.floor(((i / points) * 4)) % 4;
        const f = ((i / points) * 4) % 1;
        let sx = 0, sy = 0;
        if (side === 0) { sx = -rad + f * 2 * rad; sy = -rad; }
        else if (side === 1) { sx = rad; sy = -rad + f * 2 * rad; }
        else if (side === 2) { sx = rad - f * 2 * rad; sy = rad; }
        else { sx = -rad; sy = rad - f * 2 * rad; }
        
        // Apply manual rotation to square coordinates
        x = cx + sx * Math.cos(rotationRad) - sy * Math.sin(rotationRad);
        y = cy + sx * Math.sin(rotationRad) + sy * Math.cos(rotationRad);
      } else if (shape === 'star') {
        const spikes = 5;
        const pAngle = (i / points) * Math.PI * 2;
        const r = i % 2 === 0 ? rad : rad * 0.4;
        x = cx + Math.cos(pAngle + rotationRad) * r;
        y = cy + Math.sin(pAngle + rotationRad) * r;
      } else if (shape === 'spiral') {
        const factor = i / points;
        x = cx + Math.cos(baseAngle * 3) * rad * factor;
        y = cy + Math.sin(baseAngle * 3) * rad * factor;
      }

      // Inject deliberate asymmetry / distortion noise if desired
      if (randomness > 0) {
        // Seeded pseudo-randomness based on node index to prevent flickering
        const noiseX = Math.sin(i * 999) * randomness;
        const noiseY = Math.cos(i * 888) * randomness;
        x += noiseX;
        y += noiseY;
      }

      pts.push([x, y]);
    }

    // Drawing Strings Matrix
    ctx.lineWidth = lineWidth;

    for (let l = 0; l < layers; l++) {
      const layerOffset = l * 3; 

      for (let i = 0; i < points; i++) {
        // Asymmetric algorithm breakdown: breaking perfect reflections
        // Adding an asymmetric offset multiplier shifts step indexes unevenly
        const asymmetricShift = Math.floor(Math.sin(i) * asymmetry);
        const j = Math.abs(i * skip + layerOffset + asymmetricShift) % points;

        const progress = i / points;
        const currentHue = (hue + progress * hueRange + l * 25) % 360;

        ctx.strokeStyle = `hsla(${currentHue}, 85%, 55%, ${opacity})`;
        ctx.beginPath();
        ctx.moveTo(pts[i][0], pts[i][1]);
        ctx.lineTo(pts[j][0], pts[j][1]);
        ctx.stroke();
      }
    }
  }, [points, skip, asymmetry, randomness, hue, hueRange, opacity, lineWidth, layers, bgColor, shape, rotation]);

  const handleRandomize = () => {
    setPoints(Math.floor(40 + Math.random() * 200));
    setSkip(Math.floor(5 + Math.random() * 80));
    setAsymmetry(Math.floor(Math.random() * 40));
    setRandomness(Math.floor(Math.random() * 25));
    setHue(Math.floor(Math.random() * 360));
    setHueRange(Math.floor(Math.random() * 260));
    setLayers(Math.floor(1 + Math.random() * 3));
  };

  const handleSave = () => {
    const c = canvasRef.current;
    if (!c) return;
    const a = document.createElement('a');
    a.download = `asymmetric-stringart-${Date.now()}.png`;
    a.href = c.toDataURL();
    a.click();
  };

  // Fullscreen support
  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) containerRef.current.requestFullscreen();
    else document.exitFullscreen();
  };

  return (
    <div ref={containerRef} className="flex flex-col lg:flex-row gap-6 p-4 max-w-6xl mx-auto items-start">
      {/* Settings Panel */}
      <div className="w-full lg:w-96 space-y-5 bg-card border border-border p-5 rounded-xl">
        <div>
          <h3 className="text-sm font-semibold mb-2">Base Layout Shape</h3>
          <div className="grid grid-cols-4 gap-1.5">
            {(['circle', 'square', 'star', 'spiral'] as const).map(s => (
              <button
                key={s}
                onClick={() => setShape(s)}
                className={`px-2 py-1.5 rounded-lg text-xs font-medium border capitalize transition ${
                  s === shape ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold">Geometry & Asymmetry</h3>
          
          {[
            { label: 'Points', val: points, set: setPoints, min: 10, max: 300, step: 1 },
            { label: 'Skip Step', val: skip, set: setSkip, min: 1, max: 150, step: 1 },
            { label: 'Asymmetry', val: asymmetry, set: setAsymmetry, min: 0, max: 50, step: 1 },
            { label: 'Distortion', val: randomness, set: setRandomness, min: 0, max: 60, step: 1 },
          ].map(p => (
            <div key={p.label} className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{p.label}</span>
                <span className="font-mono text-[11px]">{p.val}</span>
              </div>
              <input type="range" min={p.min} max={p.max} step={p.step} value={p.val} onChange={e => p.set(+e.target.value)} className="w-full accent-primary h-1" />
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold">Color & Rendering</h3>
          
          {[
            { label: 'Base Hue', val: hue, set: setHue, min: 0, max: 360, step: 1 },
            { label: 'Hue Range', val: hueRange, set: setHueRange, min: 0, max: 360, step: 1 },
            { label: 'Opacity', val: opacity, set: setOpacity, min: 0.05, max: 1, step: 0.01 },
            { label: 'Line Weight', val: lineWidth, set: setLineWidth, min: 0.1, max: 4, step: 0.1 },
            { label: 'Density Layers', val: layers, set: setLayers, min: 1, max: 4, step: 1 },
          ].map(p => (
            <div key={p.label} className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{p.label}</span>
                <span className="font-mono text-[11px]">{p.val}</span>
              </div>
              <input type="range" min={p.min} max={p.max} step={p.step} value={p.val} onChange={e => p.set(+e.target.value)} className="w-full accent-primary h-1" />
            </div>
          ))}

          <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
            <span>Background Tint</span>
            <div className="flex gap-2">
              {['#05050a', '#1a0b2e', '#0b1c1e', '#1f130b'].map(c => (
                <button 
                  key={c} 
                  onClick={() => setBgColor(c)}
                  className={`w-5 h-5 rounded-full border transition ${bgColor === c ? 'ring-2 ring-primary border-white' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-2 border-t border-border">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Live Engine Rotation</span>
            <button
              onClick={() => setIsAnimated(!isAnimated)}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition ${
                isAnimated ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30' : 'bg-muted border-border text-muted-foreground'
              }`}
            >
              {isAnimated ? 'ON' : 'OFF'}
            </button>
          </div>
          {!isAnimated && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Manual Angle</span>
                <span className="font-mono text-[11px]">{rotation}°</span>
              </div>
              <input type="range" min={0} max={360} step={1} value={rotation} onChange={e => setRotation(+e.target.value)} className="w-full accent-primary h-1" />
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-2">
          <button onClick={handleRandomize} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-muted border border-border text-xs font-medium text-muted-foreground hover:text-foreground transition">
            <RotateCcw className="w-3.5 h-3.5" /> Randomize
          </button>
          <button onClick={handleSave} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-primary/10 border border-primary/30 text-xs font-medium text-primary hover:bg-primary/20 transition">
            <Download className="w-3.5 h-3.5" /> Export
          </button>
          <button onClick={toggleFullscreen} className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-muted border border-border text-xs font-medium text-muted-foreground hover:text-foreground transition">
            {isFullscreen ? <Minimize className="w-3.5 h-3.5" /> : <Maximize className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Canvas Viewport */}
      <div className="flex-1 flex items-center justify-center">
        <canvas ref={canvasRef} width={600} height={600} className="w-full h-auto block bg-black rounded-xl border border-border" style={{ aspectRatio: '1' }} />
      </div>
    </div>
  );
}
