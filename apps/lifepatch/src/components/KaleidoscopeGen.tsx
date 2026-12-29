import { useRef, useEffect, useState } from 'react';
import { Download, RotateCcw, Maximize2, Minimize2, Play, Pause, Sparkles } from 'lucide-react';

export default function KaleidoscopeGen() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Custom Controls State
  const [segments, setSegments] = useState(12);
  const [hue, setHue] = useState(180);
  const [speed, setSpeed] = useState(1);
  const [complexity, setComplexity] = useState(5);
  const [drawMode, setDrawMode] = useState<'circles' | 'lines' | 'triangles'>('triangles');
  const [blendMode, setBlendMode] = useState<GlobalCompositeOperation>('screen');
  const [symmetryType, setSymmetryType] = useState<'mirror' | 'rotational'>('mirror');
  const [isPaused, setIsPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  // Mouse tracking for interactive distortion
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  // Handle Fullscreen state change triggers
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Responsive canvas resizing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      canvas.width = rect?.width || 600;
      canvas.height = rect?.height || 600;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [isFullscreen]);

  // Main Render Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let t = 0;

    const draw = () => {
      const W = canvas.width;
      const H = canvas.height;
      const cx = W / 2;
      const cy = H / 2;
      const radius = Math.min(W, H) / 2;

      // Smooth mouse easing interpolation
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.1;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.1;

      // Gentle trail accumulation effect
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(10, 10, 15, 0.08)';
      ctx.fillRect(0, 0, W, H);

      // Apply the elective visual blend layer
      ctx.globalCompositeOperation = blendMode;

      if (!isPaused) {
        t += 0.006 * speed;
      }

      const angleStep = (Math.PI * 2) / segments;
      const mx = (mouseRef.current.x / W) * 150;
      const my = (mouseRef.current.y / H) * 150;

      for (let seg = 0; seg < segments; seg++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angleStep * seg);

        // Conditional Mirror Symmetry flips every alternate slice
        if (symmetryType === 'mirror' && seg % 2 === 1) {
          ctx.scale(1, -1);
        }

        for (let i = 0; i < complexity; i++) {
          // Mathematical orbital positioning with integrated mouse distortion
          const r = (radius * 0.2) + Math.sin(t + i * 0.8) * (radius * 0.25) + (i * (radius * 0.05)) + mx;
          const a = Math.cos(t * 0.5 + i) * (radius * 0.15) + my;
          const size = Math.max(2, 6 + Math.sin(t * 2 + i) * 5);
          const currentHue = (hue + i * (360 / complexity) + t * 30) % 360;

          ctx.fillStyle = `hsla(${currentHue}, 85%, 60%, 0.5)`;
          ctx.strokeStyle = `hsla(${currentHue}, 75%, 50%, 0.25)`;
          ctx.lineWidth = 1.5;

          ctx.beginPath();
          if (drawMode === 'circles') {
            ctx.arc(r, a, size, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          } else if (drawMode === 'lines') {
            ctx.moveTo(0, 0);
            ctx.lineTo(r, a);
            ctx.lineTo(r + size * 2, a + size * 2);
            ctx.stroke();
          } else if (drawMode === 'triangles') {
            ctx.moveTo(r, a);
            ctx.lineTo(r + size * 2, a - size);
            ctx.lineTo(r - size, a + size * 2);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      animationId = requestAnimationFrame(draw);
    };

    animationId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animationId);
  }, [segments, hue, speed, complexity, drawMode, blendMode, symmetryType, isPaused]);

  // Mouse move wrapper
  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    mouseRef.current.targetX = e.clientX - rect.left - canvas.width / 2;
    mouseRef.current.targetY = e.clientY - rect.top - canvas.height / 2;
  };

  // Touch support for mobiles/tablets
  const handleTouchMove = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (e.touches.length === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    mouseRef.current.targetX = e.touches[0].clientX - rect.left - canvas.width / 2;
    mouseRef.current.targetY = e.touches[0].clientY - rect.top - canvas.height / 2;
  };

  // Fullscreen trigger toggle
  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  };

  // Export Capture Canvas utility
  const saveImage = () => {
    const c = canvasRef.current;
    if (!c) return;
    const a = document.createElement('a');
    a.download = `kaleidoscope-${Date.now()}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
  };

  // Flash reset utility
  const clearCanvas = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0a0a0f';
    ctx.fillRect(0, 0, c.width, c.height);
  };

  return (
    <div ref={containerRef} className="flex flex-col lg:flex-row gap-6 bg-zinc-950 p-6 rounded-2xl border border-zinc-800 text-zinc-200 select-none w-full max-w-6xl mx-auto h-[85vh] lg:h-[700px] overflow-hidden">
      
      {/* Settings Panel Dashboard */}
      <div className="w-full lg:w-80 flex flex-col gap-5 overflow-y-auto pr-2 custom-scrollbar shrink-0 justify-between">
        <div className="space-y-5">
          <div className="flex items-center gap-2 border-b border-zinc-800 pb-3">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <h2 className="font-bold text-base tracking-wide text-zinc-100">Kaleidoscope Engine           <span className="text-xs px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-400 font-normal">v2.0</span></h2>
          </div>

          {/* Main Range Sliders Group */}
          <div className="space-y-4">
            {[
              { label: 'Slices / Segments', val: segments, setter: setSegments, min: 4, max: 32, step: 2 },
              { label: 'Base Hue Angle', val: hue, setter: setHue, min: 0, max: 360, step: 1 },
              { label: 'Evolution Speed', val: speed, setter: setSpeed, min: 0, max: 4, step: 0.1 },
              { label: 'Particle Density', val: complexity, setter: setComplexity, min: 1, max: 15, step: 1 },
            ].map(p => (
              <div key={p.label} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-zinc-400 font-medium">{p.label}</span>
                  <span className="font-mono text-indigo-400 font-semibold bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800">{p.val}</span>
                </div>
                <input 
                  type="range" min={p.min} max={p.max} step={p.step} value={p.val} 
                  onChange={e => p.setter(+e.target.value)} 
                  className="w-full accent-indigo-500 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer" 
                />
              </div>
            ))}
          </div>

          {/* Shape Selector Radio-Style Buttons */}
          <div className="space-y-2">
            <span className="text-xs text-zinc-400 font-medium">Geometry Style</span>
            <div className="grid grid-cols-3 gap-1 bg-zinc-900 p-1 rounded-lg border border-zinc-800">
              {(['circles', 'lines', 'triangles'] as const).map(mode => (
                <button
                  key={mode} onClick={() => setDrawMode(mode)}
                  className={`text-xs capitalize py-1.5 rounded-md font-medium transition ${drawMode === mode ? 'bg-indigo-600 text-white shadow' : 'text-zinc-400 hover:text-zinc-200'}`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Extra Advanced Feature Triggers */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="space-y-1.5">
              <span className="text-xs text-zinc-400 font-medium">Symmetry Model</span>
              <select 
                value={symmetryType} onChange={e => setSymmetryType(e.target.value as any)}
                className="w-full text-xs bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-300 focus:outline-none focus:border-indigo-500"
              >
                <option value="mirror">Reflective Mirror</option>
                <option value="rotational">Vortex Spiral</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs text-zinc-400 font-medium">Luminosity Filter</span>
              <select 
                value={blendMode} onChange={e => setBlendMode(e.target.value as any)}
                className="w-full text-xs bg-zinc-900 border border-zinc-800 rounded-lg p-2 text-zinc-300 focus:outline-none focus:border-indigo-500"
              >
                <option value="screen">Neon Glow (Screen)</option>
                <option value="overlay">Overlaid Fill</option>
                <option value="lighter">Additive Intensity</option>
              </select>
            </div>
          </div>
        </div>

        {/* Global Operational Action Bars */}
        <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-800">
          <button onClick={() => setIsPaused(!isPaused)} className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 transition">
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {isPaused ? 'Resume' : 'Freeze'}
          </button>
          <button onClick={clearCanvas} className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 transition">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button onClick={saveImage} className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 border border-emerald-500 text-xs font-semibold text-white transition">
            <Download className="w-3.5 h-3.5" /> Capture
          </button>
          <button onClick={toggleFullscreen} className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 transition">
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            {isFullscreen ? 'Exit Window' : 'Full Screen'}
          </button>
        </div>
      </div>

      {/* Interactive Render Canvas Viewport Window */}
      <div className="flex-1 relative group flex items-center justify-center bg-zinc-950 rounded-xl overflow-hidden border border-zinc-800/60">
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onTouchMove={handleTouchMove}
          className="w-full h-full block object-contain cursor-crosshair"
        />
        <p className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[10px] text-zinc-500 opacity-60 pointer-events-none">
          Move your cursor over the screen to alter the geometry structure.
        </p>
      </div>
    </div>
  );
}