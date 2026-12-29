import { useRef, useEffect, useState } from 'react';

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  trail: { x: number; y: number }[];
  trailLength: number;
  crackle: boolean;
};

export default function EnhancedFireworksShow() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sparksRef = useRef<Spark[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // --- 15 Customization Features via State ---
  const [autoMode, setAutoMode] = useState(true); // 1
  const [fireworkShape, setFireworkShape] = useState<'sphere' | 'heart' | 'star' | 'ring' | 'spiral'>('sphere'); // 2
  const [sparkCount, setSparkCount] = useState(120); // 3
  const [minSpeed, setMinSpeed] = useState(2); // 4
  const [maxSpeed, setMaxSpeed] = useState(7); // 5
  const [sparkSize, setSparkSize] = useState(2); // 6
  const [gravity, setGravity] = useState(0.06); // 7
  const [airResistance, setAirResistance] = useState(0.97); // 8
  const [trailLength, setTrailLength] = useState(8); // 9
  const [glowIntensity, setGlowIntensity] = useState(4); // 10
  const [baseHue, setBaseHue] = useState(200); // 11
  const [hueVariance, setHueVariance] = useState(40); // 12
  const [fadeSpeed, setFadeSpeed] = useState(80); // 13 (Maps to life duration)
  const [crackleChance, setCrackleChance] = useState(30); // 14 (Percentage of crackling side-bursts)
  const [launchInterval, setLaunchInterval] = useState(35); // 15 (Frame cadence for auto launches)

  // Fullscreen Handlers
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleFSChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFSChange);
    return () => document.removeEventListener('fullscreenchange', handleFSChange);
  }, []);

  // Responsive Canvas Sizing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resizeCanvas = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      canvas.width = rect?.width || 800;
      canvas.height = rect?.height || 500;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [isFullscreen]);

  // Burst Spawning Engine
  const burst = (cx: number, cy: number) => {
    const ps = sparksRef.current;
    const hue = baseHue === -1 ? Math.random() * 360 : baseHue;

    for (let i = 0; i < sparkCount; i++) {
      let vx = 0;
      let vy = 0;
      const angle = (i / sparkCount) * Math.PI * 2;
      const speed = minSpeed + Math.random() * (maxSpeed - minSpeed);

      // Shape physics calculations
      if (fireworkShape === 'sphere') {
        const randAngle = angle + (Math.random() - 0.5) * 0.2;
        vx = Math.cos(randAngle) * speed;
        vy = Math.sin(randAngle) * speed;
      } else if (fireworkShape === 'ring') {
        vx = Math.cos(angle) * maxSpeed;
        vy = Math.sin(angle) * maxSpeed;
      } else if (fireworkShape === 'heart') {
        // Parametric equations scaled down to normal velocity bounds
        const t = angle;
        vx = (16 * Math.pow(Math.sin(t), 3)) * (speed / 16);
        vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * (speed / 16);
      } else if (fireworkShape === 'star') {
        const spikes = 5;
        const rMin = speed * 0.4;
        const rMax = speed;
        const r = i % 2 === 0 ? rMax : rMin;
        const starAngle = (i / sparkCount) * Math.PI * 2;
        vx = Math.cos(starAngle) * r;
        vy = Math.sin(starAngle) * r;
      } else if (fireworkShape === 'spiral') {
        const spiralRadius = speed * (i / sparkCount) * 1.5;
        vx = Math.cos(angle * 3) * spiralRadius;
        vy = Math.sin(angle * 3) * spiralRadius;
      }

      const life = (fadeSpeed * 0.7) + Math.random() * (fadeSpeed * 0.6);
      const computedColor = `hsl(${hue + (Math.random() - 0.5) * hueVariance}, 95%, ${60 + Math.random() * 20}%)`;

      ps.push({
        x: cx,
        y: cy,
        vx,
        vy,
        life,
        maxLife: life,
        color: computedColor,
        size: sparkSize * (0.6 + Math.random() * 0.8),
        trail: [],
        trailLength: trailLength,
        crackle: Math.random() * 100 < crackleChance
      });
    }
  };

  // Main Render Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let autoTimer = 0;
    let animationId: number;

    const draw = () => {
      const W = canvas.width;
      const H = canvas.height;

      // Dark alpha trail background for ghosting motion blur
      ctx.fillStyle = 'rgba(6, 6, 12, 0.15)';
      ctx.fillRect(0, 0, W, H);

      // Auto launcher cadence ticking
      if (autoMode) {
        autoTimer++;
        if (autoTimer % Math.max(5, launchInterval) === 0) {
          burst(
            150 + Math.random() * (W - 300),
            100 + Math.random() * (H - 250)
          );
        }
      }

      const ps = sparksRef.current;

      // Process updates and draws back-to-front
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];

        // Maintain tail history positions
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > p.trailLength) {
          p.trail.shift();
        }

        // Apply updated physics calculations
        p.x += p.vx;
        p.y += p.vy;
        p.vy += gravity;
        p.vx *= airResistance;
        p.vy *= airResistance;
        p.life--;

        // Sub-burst secondary crackle trigger logic
        if (p.life <= 0) {
          if (p.crackle && Math.random() > 0.4) {
            // Mini spark sound micro bursts
            for (let j = 0; j < 3; j++) {
              const miniAngle = Math.random() * Math.PI * 2;
              const miniSpeed = 0.5 + Math.random() * 1.5;
              ps.push({
                x: p.x,
                y: p.y,
                vx: Math.cos(miniAngle) * miniSpeed,
                vy: Math.sin(miniAngle) * miniSpeed - 0.2,
                life: 15 + Math.random() * 15,
                maxLife: 30,
                color: '#fff5ea',
                size: p.size * 0.5,
                trail: [],
                trailLength: 2,
                crackle: false
              });
            }
          }
          ps.splice(i, 1);
          continue;
        }

        const alpha = p.life / p.maxLife;

        // Render Tail Paths
        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let k = 1; k < p.trail.length; k++) {
            ctx.lineTo(p.trail[k].x, p.trail[k].y);
          }
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size * 0.6 * alpha;
          ctx.globalAlpha = alpha * 0.4;
          ctx.stroke();
        }

        // High Graphic Glowing Particle Drawing Passes
        ctx.globalCompositeOperation = 'screen'; // Force beautiful additive color overlays
        
        // 1. Core Particle Spark Center
        ctx.globalAlpha = Math.min(1, alpha * 1.2);
        ctx.fillStyle = '#ffffff'; // White super heated cores
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha * 0.6, 0, Math.PI * 2);
        ctx.fill();

        // 2. Main Color Shroud Inner Core
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
        ctx.fill();

        // 3. Wide Outer Radial Atmospheric Glow Aura
        if (glowIntensity > 0) {
          ctx.globalAlpha = alpha * (glowIntensity * 0.08);
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * glowIntensity * alpha, 0, Math.PI * 2);
          ctx.fill();
        }

        // Revert blending back to safe default composition
        ctx.globalCompositeOperation = 'source-over';
      }

      ctx.globalAlpha = 1;
      animationId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animationId);
  }, [autoMode, fireworkShape, sparkCount, minSpeed, maxSpeed, sparkSize, gravity, airResistance, trailLength, glowIntensity, baseHue, hueVariance, fadeSpeed, crackleChance, launchInterval]);

  // Click Trigger Handler
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const clickY = ((e.clientY - rect.top) / rect.height) * canvas.height;
    burst(clickX, clickY);
  };

  return (
    <div 
      ref={containerRef} 
      className={`relative w-full overflow-hidden bg-slate-950 font-sans select-none ${
        isFullscreen ? 'h-screen w-screen' : 'h-[600px] rounded-2xl border border-slate-800'
      }`}
    >
      {/* Canvas Graphics Context Rendering Node */}
      <canvas
        ref={canvasRef}
        onClick={handleCanvasClick}
        className="absolute inset-0 w-full h-full cursor-crosshair block"
      />

      {/* Control Configuration Floating HUD Overlay Dashboard Panel */}
      <div className="absolute top-4 left-4 z-10 max-h-[calc(100%-2rem)] w-80 overflow-y-auto rounded-xl border border-slate-800/80 bg-slate-900/85 backdrop-blur-md p-4 text-slate-200 shadow-2xl transition-all scrollbar-thin">
        <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
          <h3 className="text-sm font-bold">🎇 Show Controls</h3>
          <button
            onClick={() => {
              if (!containerRef.current) return;
              if (!document.fullscreenElement) containerRef.current.requestFullscreen();
              else document.exitFullscreen();
            }}
            className="text-[10px] px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 transition"
          >
            {isFullscreen ? 'Exit Fullscreen' : '💻 Fullscreen'}
          </button>
        </div>

        {/* Main Toggles */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-slate-400">1. Auto Pilot Launch</span>
          <button
            onClick={() => setAutoMode(!autoMode)}
            className={`rounded-md px-3 py-1 text-[11px] font-bold transition-all ${
              autoMode ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'
            }`}
          >
            {autoMode ? 'ACTIVE' : 'MUTED'}
          </button>
        </div>

        {/* Shape Selection */}
        <div className="mb-3 space-y-1.5">
          <span className="text-xs text-slate-400">2. Geometry Explode Shape</span>
          <div className="grid grid-cols-5 gap-1">
            {(['sphere', 'heart', 'star', 'ring', 'spiral'] as const).map((shape) => (
              <button
                key={shape}
                onClick={() => setFireworkShape(shape)}
                className={`rounded p-1.5 text-[10px] font-medium capitalize border transition ${
                  fireworkShape === shape
                    ? 'bg-indigo-600 border-indigo-400 text-white shadow-md'
                    : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:border-slate-700'
                }`}
              >
                {shape}
              </button>
            ))}
          </div>
        </div>

        {/* Sliders Area */}
        <div className="space-y-2.5">
          {[
            { label: '3. Shell Payload (Spark Count)', value: sparkCount, set: setSparkCount, min: 20, max: 300, step: 5, suffix: '' },
            { label: '4. Min Speed', value: minSpeed, set: setMinSpeed, min: 0.5, max: 5, step: 0.1, suffix: '' },
            { label: '5. Max Speed', value: maxSpeed, set: setMaxSpeed, min: 5, max: 15, step: 0.5, suffix: '' },
            { label: '6. Core Spark Size', value: sparkSize, set: setSparkSize, min: 0.5, max: 5, step: 0.1, suffix: 'px' },
            { label: '7. Gravity Pull', value: gravity, set: setGravity, min: 0, max: 0.2, step: 0.01, suffix: '' },
            { label: '8. Air Drag Friction', value: airResistance, set: setAirResistance, min: 0.92, max: 1, step: 0.01, suffix: '' },
            { label: '9. Trail Length', value: trailLength, set: setTrailLength, min: 0, max: 20, step: 1, suffix: '' },
            { label: '10. Glow Intensity', value: glowIntensity, set: setGlowIntensity, min: 0, max: 15, step: 1, suffix: '' },
            { label: '11. Base Hue', value: baseHue, set: setBaseHue, min: 0, max: 360, step: 1, suffix: '°' },
            { label: '12. Hue Variance', value: hueVariance, set: setHueVariance, min: 0, max: 180, step: 1, suffix: '°' },
            { label: '13. Fade Speed (Life)', value: fadeSpeed, set: setFadeSpeed, min: 20, max: 200, step: 5, suffix: '' },
            { label: '14. Crackle Chance', value: crackleChance, set: setCrackleChance, min: 0, max: 100, step: 5, suffix: '%' },
            { label: '15. Launch Interval', value: launchInterval, set: setLaunchInterval, min: 5, max: 100, step: 5, suffix: 'f' },
          ].map(s => (
            <div key={s.label}>
              <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                <span>{s.label}</span>
                <span className="font-mono text-indigo-400">{s.value}{s.suffix}</span>
              </div>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={s.value}
                onChange={(e) => s.set(Number(e.target.value))}
                className="w-full h-1 accent-indigo-500 bg-slate-950 rounded"
              />
            </div>
          ))}
        </div>

        <p className="text-[10px] text-slate-600 text-center mt-3">Click anywhere on the canvas to launch a burst</p>
      </div>
    </div>
  );
}
