import { useState, useRef, useEffect } from 'react';
import { Copy, Check, RotateCcw, Maximize2, Minimize2, Plus, Minus, Palette, History, Sparkles } from 'lucide-react';

interface ColorItem {
  hex: string;
  name: string;
  weight: number;
}

function hexToRgb(hex: string) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { r, g, b };
}

function rgbToHex(r: number, g: number, b: number) {
  return '#' + [r, g, b].map(c => Math.round(Math.max(0, Math.min(255, c))).toString(16).padStart(2, '0')).join('');
}

// Advanced Subtractive CMY mixing with weighting support
function mixWeightedColors(colors: ColorItem[]): string {
  if (!colors.length) return '#222222';
  
  const totalWeight = colors.reduce((acc, c) => acc + c.weight, 0);
  if (totalWeight === 0) return '#222222';

  let totalC = 0, totalM = 0, totalY = 0;

  colors.forEach(c => {
    const { r, g, b } = hexToRgb(c.hex);
    const weightFraction = c.weight / totalWeight;
    
    totalC += (1 - r / 255) * weightFraction;
    totalM += (1 - g / 255) * weightFraction;
    totalY += (1 - b / 255) * weightFraction;
  });

  return rgbToHex(
    Math.round((1 - totalC) * 255),
    Math.round((1 - totalM) * 255),
    Math.round((1 - totalY) * 255)
  );
}

// Calculate color relationships for the Harmonies panel
function getHarmonies(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  
  // Complementary
  const comp = rgbToHex(255 - r, 255 - g, 255 - b);
  
  // High contrast tint / shade
  const isLight = r + g + b > 380;
  const contrastText = isLight ? '#0f172a' : '#f8fafc';
  
  return { comp, isLight, contrastText };
}

const PALETTE_OPTIONS = [
  { hex: '#ef4444', name: 'Crimson' },
  { hex: '#3b82f6', name: 'Royal Blue' },
  { hex: '#eab308', name: 'Amber Yellow' },
  { hex: '#22c55e', name: 'Emerald' },
  { hex: '#ffffff', name: 'Pure White' },
  { hex: '#09090b', name: 'True Black' },
  { hex: '#f97316', name: 'Vibrant Orange' },
  { hex: '#a855f7', name: 'Deep Purple' },
  { hex: '#ec4899', name: 'Hot Pink' },
  { hex: '#78350f', name: 'Burnt Sienna' },
  { hex: '#06b6d4', name: 'Cyan' },
  { hex: '#d946ef', name: 'Magenta' },
];

export default function EnhancedColorMixer() {
  const [selectedColors, setSelectedColors] = useState<ColorItem[]>([]);
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  
  const containerRef = useRef<HTMLDivElement>(null);

  const resultHex = mixWeightedColors(selectedColors);
  const { comp, isLight, contrastText } = getHarmonies(resultHex);

  // Fullscreen controller
  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch (err) {
      console.error("Fullscreen toggle failed:", err);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const handleSelectColor = (hex: string, name: string) => {
    setSelectedColors(prev => {
      const exists = prev.find(c => c.hex === hex);
      if (exists) {
        return prev.filter(c => c.hex !== hex);
      }
      return [...prev, { hex, name, weight: 1 }];
    });
  };

  const updateWeight = (hex: string, increment: boolean) => {
    setSelectedColors(prev => prev.map(c => {
      if (c.hex === hex) {
        const newWeight = increment ? c.weight + 1 : c.weight - 1;
        return { ...c, weight: Math.max(1, Math.min(10, newWeight)) };
      }
      return c;
    }));
  };

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const saveToHistory = () => {
    if (selectedColors.length > 0 && !history.includes(resultHex)) {
      setHistory(prev => [resultHex, ...prev.slice(0, 11)]);
    }
  };

  return (
    <div 
      ref={containerRef} 
      className={`w-full mx-auto select-none transition-all duration-500 bg-slate-950 text-slate-100 flex flex-col p-6 font-sans ${
        isFullscreen ? 'h-screen p-10 justify-center max-w-none' : 'max-w-4xl rounded-3xl border border-slate-800 shadow-2xl'
      }`}
    >
      {/* Header bar */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-2">
          <Palette className="w-6 h-6 text-teal-400 animate-pulse" />
          <h2 className="text-xl font-bold tracking-tight bg-gradient-to-r from-teal-400 via-indigo-400 to-pink-400 bg-clip-text text-transparent">
            Alchemy Color Mixer Studio  <span className="text-xs px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-400 font-normal">v2.0</span>
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={toggleFullscreen} 
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-600 transition-all text-slate-400 hover:text-white"
            title="Toggle Studio Viewport"
          >
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
          <button 
            onClick={() => { setSelectedColors([]); }} 
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-rose-950/40 text-rose-300 border border-rose-900/50 hover:bg-rose-900/40 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Clear Workbench
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left Control Deck (7 columns) */}
        <div className="md:col-span-7 space-y-6">
          
          {/* Swatches Deck */}
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-4">
              Base Components
            </span>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
              {PALETTE_OPTIONS.map(color => {
                const activeItem = selectedColors.find(c => c.hex === color.hex);
                return (
                  <button
                    key={color.hex}
                    onClick={() => handleSelectColor(color.hex, color.name)}
                    className={`relative p-2 rounded-xl border flex flex-col items-center gap-1.5 transition-all group ${
                      activeItem 
                        ? 'bg-slate-800/80 border-teal-500 shadow-[0_0_15px_rgba(20,184,166,0.2)] scale-105' 
                        : 'bg-slate-950/40 border-slate-800 hover:border-slate-700 hover:scale-[1.02]'
                    }`}
                  >
                    <div 
                      className="w-full aspect-square rounded-lg shadow-inner transition-transform group-hover:scale-95" 
                      style={{ 
                        background: color.hex, 
                        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.3)',
                        border: color.hex === '#ffffff' ? '1px solid #334155' : '1px solid rgba(255,255,255,0.05)'
                      }} 
                    />
                    <span className="text-[10px] text-slate-400 font-medium truncate max-w-full text-center">
                      {color.name}
                    </span>
                    {activeItem && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-teal-400 animate-ping" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ratios & Mix Proportions Block */}
          {selectedColors.length > 0 && (
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block">
                Mixing Proportions & Weights
              </span>
              <div className="max-h-48 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {selectedColors.map((color) => (
                  <div key={color.hex} className="flex items-center justify-between bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/60">
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full border border-slate-700 shadow-sm" style={{ background: color.hex }} />
                      <span className="text-xs font-semibold text-slate-200">{color.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => updateWeight(color.hex, false)}
                        className="p-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-mono font-bold text-teal-400 min-w-16 text-center bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                        Parts: {color.weight}
                      </span>
                      <button 
                        onClick={() => updateWeight(color.hex, true)}
                        className="p-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Output Engine (5 columns) */}
        <div className="md:col-span-5 space-y-6">

          {/* Live Result Display */}
          <div
            className="relative rounded-2xl overflow-hidden border border-slate-800 shadow-xl aspect-square flex flex-col items-center justify-center transition-all duration-500"
            style={{ background: resultHex }}
          >
            <div className={`p-4 rounded-2xl backdrop-blur-md flex flex-col items-center gap-2 ${isLight ? 'bg-black/10' : 'bg-white/10'}`}>
              <span className="text-3xl font-black tracking-tight" style={{ color: contrastText }}>
                {resultHex.toUpperCase()}
              </span>
              {selectedColors.length > 0 && (
                <button
                  onClick={saveToHistory}
                  className={`text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-lg border transition ${
                    isLight ? 'border-black/20 bg-black/10 hover:bg-black/20 text-slate-900' : 'border-white/20 bg-white/10 hover:bg-white/20 text-white'
                  }`}
                >
                  <Sparkles className="w-3 h-3 inline mr-1" /> Save Swatch
                </button>
              )}
            </div>
          </div>

          {/* Complementary Preview */}
          {selectedColors.length > 0 && (
            <div className="flex gap-3">
              <div className="flex-1 rounded-xl h-10 border border-slate-800 shadow-inner" style={{ background: resultHex }} />
              <div className="flex-1 rounded-xl h-10 border border-slate-800 shadow-inner" style={{ background: comp }} />
            </div>
          )}

          {/* Copy Hex Button */}
          <button
            onClick={() => copyToClipboard(resultHex.toUpperCase())}
            disabled={selectedColors.length === 0}
            className="w-full py-3 rounded-xl text-sm font-bold border border-slate-800 bg-slate-900 hover:bg-slate-800 disabled:opacity-30 transition flex items-center justify-center gap-2"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied!' : `Copy ${resultHex.toUpperCase()}`}
          </button>

          {/* History Palette */}
          {history.length > 0 && (
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-3">
                <History className="w-3.5 h-3.5" /> Saved Swatches
              </span>
              <div className="flex flex-wrap gap-2">
                {history.map((hHex, idx) => (
                  <div
                    key={idx}
                    onClick={() => copyToClipboard(hHex)}
                    className="w-8 h-8 rounded-lg border border-white/10 cursor-pointer shadow-md hover:scale-110 active:scale-95 transition"
                    style={{ background: hHex }}
                    title={hHex.toUpperCase()}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
