import { useRef, useEffect, useState, useCallback } from 'react'; 
import { RotateCcw, ZoomIn, ZoomOut, Zap, Eye, Compass, Palette } from 'lucide-react'; 

// Predefined landmark coordinates for easy jumping
const PRESETS = [
  { name: 'Default Mandelbrot', cx: -0.5, cy: 0, zoom: 200, type: 'mandelbrot' },
  { name: 'Seahorse Valley', cx: -0.743643887037158704752191506114774, cy: 0.131825904205311970493132056385139, zoom: 30000, type: 'mandelbrot' },
  { name: 'Elephant Valley', cx: 0.275, cy: 0.0, zoom: 1200, type: 'mandelbrot' },
  { name: 'Triple Spiral Valley', cx: -0.088, cy: 0.654, zoom: 25000, type: 'mandelbrot' },
  { name: 'Classic Julia Dendrite', cx: 0, cy: 0, zoom: 180, type: 'julia', jx: -0.4, jy: 0.6 },
  { name: 'San Marco Fractal', cx: 0, cy: 0, zoom: 180, type: 'julia', jx: -0.75, jy: 0.11 }
];

export default function MandelbrotExplorer() { 
  const canvasRef = useRef<HTMLCanvasElement>(null); 
  const [type, setType] = useState<'mandelbrot' | 'julia'>('mandelbrot');
  const [cx, setCx] = useState(-0.5); 
  const [cy, setCy] = useState(0); 
  const [zoom, setZoom] = useState(200); 
  const [maxIter, setMaxIter] = useState(150); 
  const [hue, setHue] = useState(200); 
  const [palette, setPalette] = useState<'hsl' | 'electric' | 'fire' | 'neon' | 'mono'>('hsl');
  
  // Julia Set constant parameters
  const [jx, setJx] = useState(-0.7);
  const [jy, setJy] = useState(0.27015);

  // Mouse hover coordinate tracking
  const [hoverCoord, setHoverCoord] = useState({ r: 0, i: 0 });

  const render = useCallback(() => { 
    const canvas = canvasRef.current; 
    if (!canvas) return; 
    const ctx = canvas.getContext('2d')!; 
    const W = canvas.width, H = canvas.height; 
    const img = ctx.createImageData(W, H); 

    for (let px = 0; px < W; px++) { 
      for (let py = 0; py < H; py++) { 
        // Convert screen pixels to complex coordinates
        let x0 = (px - W / 2) / zoom + cx; 
        let y0 = (py - H / 2) / zoom + cy; 
        
        let x = x0, y = y0;
        
        // If Mandelbrot, sequence starts at 0. If Julia, sequence starts at pixel coordinate
        if (type === 'mandelbrot') {
          x = 0;
          y = 0;
        }

        let iter = 0; 
        while (x * x + y * y <= 4 && iter < maxIter) { 
          let xt = 0;
          if (type === 'mandelbrot') {
            xt = x * x - y * y + x0; 
            y = 2 * x * y + y0; 
          } else {
            xt = x * x - y * y + jx; 
            y = 2 * x * y + jy; 
          }
          x = xt; 
          iter++; 
        } 

        const i = (py * W + px) * 4; 
        if (iter === maxIter) { 
          img.data[i] = img.data[i + 1] = img.data[i + 2] = 0; 
        } else { 
          const t = iter / maxIter; 
          let r = 0, g = 0, b = 0;

          // Multi-palette algorithms
          switch (palette) {
            case 'hsl': {
              const h = (hue + t * 360) % 360; 
              [r, g, b] = hslToRgb(h / 360, 0.8, 0.3 + t * 0.4); 
              break;
            }
            case 'electric':
              r = Math.floor(Math.sin(t * 3) * 50 + 50);
              g = Math.floor(Math.sin(t * 5 + 1) * 100 + 155);
              b = Math.floor(Math.sin(t * 7 + 2) * 100 + 155);
              break;
            case 'fire':
              r = Math.floor(Math.min(255, t * 600));
              g = Math.floor(Math.min(255, Math.max(0, t * 600 - 200)));
              b = Math.floor(Math.min(255, Math.max(0, t * 600 - 450)));
              break;
            case 'neon':
              r = Math.floor((Math.sin(t * 10) + 1) * 127);
              g = Math.floor((Math.cos(t * 20) + 1) * 127);
              b = Math.floor((Math.sin(t * 5) + 1) * 127);
              break;
            case 'mono':
              const gray = Math.floor(t * 255);
              r = g = b = gray;
              break;
          }

          img.data[i] = r; 
          img.data[i + 1] = g; 
          img.data[i + 2] = b; 
        } 
        img.data[i + 3] = 255; 
      } 
    } 
    ctx.putImageData(img, 0, 0); 
  }, [cx, cy, zoom, maxIter, hue, type, jx, jy, palette]); 

  useEffect(() => { 
    render(); 
  }, [render]); 

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => { 
    const canvas = canvasRef.current!; 
    const rect = canvas.getBoundingClientRect(); 
    const px = (e.clientX - rect.left) / rect.width * canvas.width; 
    const py = (e.clientY - rect.top) / rect.height * canvas.height; 
    
    setCx(prev => (px - canvas.width / 2) / zoom + prev); 
    setCy(prev => (py - canvas.height / 2) / zoom + prev); 
    setZoom(z => z * 2); 
  }; 

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width * canvas.width;
    const py = (e.clientY - rect.top) / rect.height * canvas.height;
    
    // Live update coordinates for the tracker display
    setHoverCoord({
      r: (px - canvas.width / 2) / zoom + cx,
      i: (py - canvas.height / 2) / zoom + cy
    });
  };

  const loadPreset = (preset: typeof PRESETS[0]) => {
    setType(preset.type as 'mandelbrot' | 'julia');
    setCx(preset.cx);
    setCy(preset.cy);
    setZoom(preset.zoom);
    if (preset.jx !== undefined && preset.jy !== undefined) {
      setJx(preset.jx);
      setJy(preset.jy);
    }
  };

  return ( 
    <div className="space-y-4 max-w-2xl mx-auto p-4 bg-background text-foreground border rounded-2xl shadow-sm"> 
      
      {/* Dynamic Header Toolbar */}
      <div className="flex items-center justify-between gap-2 flex-wrap border-b pb-3">
        <div className="flex items-center gap-1.5">
          <button 
            onClick={() => setType('mandelbrot')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${type === 'mandelbrot' ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'}`}
          >
            Mandelbrot Set
          </button>
          <button 
            onClick={() => setType('julia')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${type === 'julia' ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-muted/80'}`}
          >
            Julia Set
          </button> <span className="text-xs px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-400 font-normal">v2.0</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap"> 
          <button onClick={() => { setType('mandelbrot'); setCx(-0.5); setCy(0); setZoom(200); }} className="px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground text-xs hover:bg-secondary/80 transition flex items-center gap-1.5"><RotateCcw className="w-3 h-3" /> Reset</button> 
          <button onClick={() => setZoom(z => z * 2)} className="px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground text-xs hover:bg-secondary/80 transition flex items-center gap-1.5"><ZoomIn className="w-3 h-3" /> Zoom In</button> 
          <button onClick={() => setZoom(z => Math.max(25, z / 2))} className="px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground text-xs hover:bg-secondary/80 transition flex items-center gap-1.5"><ZoomOut className="w-3 h-3" /> Zoom Out</button> 
        </div> 
      </div>

      {/* Exploration Presets */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1 text-xs font-medium text-muted-foreground"><Compass className="w-3.5 h-3.5" /> Warp to Landmarks</div>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.name}
              onClick={() => loadPreset(p)}
              className="text-[11px] px-2 py-1 bg-muted hover:bg-primary hover:text-primary-foreground rounded transition border border-transparent"
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Control Adjustment Panel */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-muted/40 p-3 rounded-xl border"> 
        <div className="space-y-3">
          <div className="flex items-center gap-2"> 
            <span className="text-[11px] text-muted-foreground w-16">Iterations</span> 
            <input type="range" min={30} max={600} value={maxIter} onChange={e => setMaxIter(+e.target.value)} className="flex-1 accent-primary h-1" /> 
            <span className="text-[11px] font-mono text-muted-foreground w-8 text-right">{maxIter}</span> 
          </div> 
          
          <div className="flex items-center gap-2"> 
            <span className="text-[11px] text-muted-foreground w-16">HSL Hue</span> 
            <input type="range" min={0} max={360} value={hue} onChange={e => setHue(+e.target.value)} className="flex-1 accent-primary h-1" disabled={palette !== 'hsl'} /> 
            <span className="text-[11px] font-mono text-muted-foreground w-8 text-right">{hue}</span> 
          </div> 
        </div>

        <div className="space-y-3">
          {/* Custom Color Themes */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-muted-foreground w-16 flex items-center gap-0.5"><Palette className="w-3 h-3" /> Theme</span>
            <select 
              value={palette} 
              onChange={(e) => setPalette(e.target.value as any)}
              className="flex-1 text-[11px] bg-background border rounded px-1.5 py-1 text-xs"
            >
              <option value="hsl">HSL Color Wheel</option>
              <option value="electric">Electric Cyber Blue</option>
              <option value="fire">Deep Magma Fire</option>
              <option value="neon">Psychedelic Neon</option>
              <option value="mono">Retro Grayscale</option>
            </select>
          </div>

          {/* Real-time Julia Modifier controls */}
          {type === 'julia' && (
            <div className="space-y-1.5 border-t pt-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-muted-foreground w-16">Constant R</span>
                <input type="range" min={-200} max={200} value={jx * 100} onChange={e => setJx(+e.target.value / 100)} className="flex-1 accent-primary h-1" />
                <span className="text-[11px] font-mono text-muted-foreground w-10 text-right">{(jx).toFixed(2)}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-muted-foreground w-16">Constant I</span>
                <input type="range" min={-200} max={200} value={jy * 100} onChange={e => setJy(+e.target.value / 100)} className="flex-1 accent-primary h-1" />
                <span className="text-[11px] font-mono text-muted-foreground w-10 text-right">{(jy).toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Viewport & Real-time Info Trackers */}
      <div className="flex-1 relative group">
        <canvas
          ref={canvasRef}
          width={500}
          height={500}
          onClick={handleClick}
          onMouseMove={handleMouseMove}
          className="w-full cursor-crosshair block rounded-xl border border-border"
          style={{ aspectRatio: '1' }}
        />
        {/* Floating Telemetry Screen Overlay */}
        <div className="absolute top-2 left-2 bg-background/80 backdrop-blur-sm rounded-lg p-2 text-[10px] font-mono text-muted-foreground space-y-0.5 pointer-events-none">
          <div>X: {cx.toFixed(5)}</div>
          <div>Y: {cy.toFixed(5)}</div>
          <div>Zoom: {zoom.toLocaleString()}x</div>
          <div>Cursor: {hoverCoord.r.toFixed(4)} + {hoverCoord.i.toFixed(4)}i</div>
        </div>
        <p className="text-[10px] text-muted-foreground/60 text-center mt-2">💡 Pro-Tip: Use high iterations (300+) when deeply zoomed in to capture infinite boundary resolution.</p>
      </div>
    </div>
  );
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  let r: number, g: number, b: number;
  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}