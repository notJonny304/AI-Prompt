import { useState } from 'react';
import { SunMoon } from 'lucide-react';

const MOCK_PAGE_HTML = `
<div style="padding:24px;max-width:600px;">
  <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px;">
    <div style="width:36px;height:36px;border-radius:8px;background:#4285f4;"></div>
    <span style="font-size:18px;font-weight:700;">TechBlog Daily</span>
  </div>
  <div style="background:#f5f5f5;border-radius:12px;padding:20px;margin-bottom:16px;">
    <h2 style="font-size:16px;margin:0 0 8px;">Why Dark Mode Matters for Eye Health</h2>
    <p style="font-size:13px;color:#555;line-height:1.6;margin:0;">Studies show that prolonged exposure to bright screens can cause digital eye strain, headaches, and disrupted sleep patterns. Dark mode reduces blue light emission and creates a comfortable reading experience, especially in low-light environments.</p>
  </div>
  <div style="display:flex;gap:12px;margin-bottom:16px;">
    <div style="flex:1;background:#e8e8e8;border-radius:8px;padding:16px;">
      <div style="width:100%;height:8px;background:#ccc;border-radius:4px;margin-bottom:8px;"></div>
      <div style="width:70%;height:8px;background:#ddd;border-radius:4px;"></div>
    </div>
    <div style="flex:1;background:#e8e8e8;border-radius:8px;padding:16px;">
      <div style="width:100%;height:8px;background:#ccc;border-radius:4px;margin-bottom:8px;"></div>
      <div style="width:50%;height:8px;background:#ddd;border-radius:4px;"></div>
    </div>
  </div>
  <button style="background:#4285f4;color:white;border:none;padding:10px 20px;border-radius:8px;font-size:13px;font-weight:600;">Read More Articles</button>
</div>
`;

export default function DarkModePreviewer() {
  const [dark, setDark] = useState(false);
  const [brightness, setBrightness] = useState(92);
  const [contrast, setContrast] = useState(100);

  const darkFilter = dark
    ? `invert(${brightness / 100}) hue-rotate(180deg) contrast(${contrast}%)`
    : 'none';

  return (
    <div className="space-y-5">
      {/* Toggle */}
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">
          {dark ? 'Dark mode applied' : 'Viewing original (light)'}
        </span>
        <button
          onClick={() => setDark(!dark)}
          className={`relative w-14 h-7 rounded-full transition-colors ${dark ? 'bg-primary' : 'bg-secondary'}`}
        >
          <span
            className={`absolute top-0.5 w-6 h-6 rounded-full bg-foreground/90 transition-all flex items-center justify-center ${
              dark ? 'left-7' : 'left-0.5'
            }`}
          >
            <SunMoon className="w-3.5 h-3.5 text-background" />
          </span>
        </button>
      </div>

      {/* Adjustment sliders (only when dark mode on) */}
      {dark && (
        <div className="space-y-3 rounded-lg bg-muted/60 border border-border p-4 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Brightness</span>
              <span className="font-mono text-primary">{brightness}%</span>
            </div>
            <input
              type="range" min={60} max={100} value={brightness}
              onChange={(e) => setBrightness(Number(e.target.value))}
              className="w-full accent-primary h-1 rounded-full appearance-none bg-secondary cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Contrast</span>
              <span className="font-mono text-primary">{contrast}%</span>
            </div>
            <input
              type="range" min={70} max={150} value={contrast}
              onChange={(e) => setContrast(Number(e.target.value))}
              className="w-full accent-primary h-1 rounded-full appearance-none bg-secondary cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
            />
          </div>
          <button
            onClick={() => { setBrightness(92); setContrast(100); }}
            className="text-xs text-muted-foreground hover:text-primary transition"
          >
            Reset to defaults
          </button>
        </div>
      )}

      {/* Split preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Original</span>
          <div
            className="rounded-lg border border-border overflow-hidden bg-white"
            dangerouslySetInnerHTML={{ __html: MOCK_PAGE_HTML }}
          />
        </div>
        <div className="space-y-2">
          <span className="text-xs font-medium uppercase tracking-wider flex items-center gap-1.5">
            <span className={dark ? 'text-primary' : 'text-muted-foreground'}>Dark Mode</span>
            {dark && <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />}
          </span>
          <div
            className="rounded-lg border border-border overflow-hidden transition-all duration-500"
            style={{
              filter: darkFilter,
              background: dark ? '#111' : 'white',
            }}
            dangerouslySetInnerHTML={{ __html: MOCK_PAGE_HTML }}
          />
        </div>
      </div>

      {/* CSS output */}
      {dark && (
        <div className="rounded-lg bg-muted/60 border border-border p-3">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1.5">CSS Filter Applied</p>
          <code className="text-xs font-mono text-primary break-all">filter: {darkFilter};</code>
        </div>
      )}
    </div>
  );
}
