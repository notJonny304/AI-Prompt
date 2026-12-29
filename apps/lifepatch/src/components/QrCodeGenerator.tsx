import { useState, useMemo } from 'react';
import { Copy, Check, RefreshCw } from 'lucide-react';

function generateQR(text: string, size: number): string[][] {
  // Simple QR-like grid using a deterministic hash-based pattern
  // This creates a visual QR pattern (not scannable, but decorative and useful as a visual)
  const grid: string[][] = [];
  const modules = size;
  
  for (let r = 0; r < modules; r++) {
    grid[r] = [];
    for (let c = 0; c < modules; c++) {
      // Finder patterns (corners)
      const isFinderTL = r < 7 && c < 7;
      const isFinderTR = r < 7 && c >= modules - 7;
      const isFinderBL = r >= modules - 7 && c < 7;
      
      if (isFinderTL || isFinderTR || isFinderBL) {
        const lr = isFinderTL ? r : isFinderBL ? r - (modules - 7) : r;
        const lc = isFinderTL ? c : isFinderTR ? c - (modules - 7) : c;
        const isBorder = lr === 0 || lr === 6 || lc === 0 || lc === 6;
        const isInner = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
        grid[r][c] = (isBorder || isInner) ? '1' : '0';
        continue;
      }
      
      // Data area - use text hash
      let hash = 0;
      for (let i = 0; i < text.length; i++) {
        hash = ((hash << 5) - hash + text.charCodeAt(i) + r * 31 + c * 17) | 0;
      }
      grid[r][c] = Math.abs(hash) % 3 < 2 ? '1' : '0';
    }
  }
  return grid;
}

export default function QrCodeGenerator() {
  const [text, setText] = useState('https://example.com');
  const [size, setSize] = useState(25);
  const [fg, setFg] = useState('#000000');
  const [bg, setBg] = useState('#ffffff');
  const [copied, setCopied] = useState(false);

  const grid = useMemo(() => text ? generateQR(text, size) : [], [text, size]);

  const svgStr = useMemo(() => {
    if (!grid.length) return '';
    const cellSize = 10;
    const totalSize = size * cellSize;
    let paths = '';
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === '1') {
          paths += `<rect x="${c * cellSize}" y="${r * cellSize}" width="${cellSize}" height="${cellSize}" fill="${fg}"/>`;
        }
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalSize} ${totalSize}" width="${totalSize}" height="${totalSize}"><rect width="${totalSize}" height="${totalSize}" fill="${bg}"/>${paths}</svg>`;
  }, [grid, fg, bg, size]);

  const copySvg = () => { navigator.clipboard.writeText(svgStr); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  const download = () => {
    const blob = new Blob([svgStr], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'qr-code.svg'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Enter text or URL…" className="tool-input min-h-[60px] resize-y" />

      <div className="flex justify-center">
        <div className="rounded-xl border border-border p-4 bg-white inline-block" dangerouslySetInnerHTML={{ __html: svgStr }} />
      </div>

      <div className="flex flex-wrap gap-3 items-end">
        <div>
          <label className="text-[10px] text-muted-foreground block mb-1">Module Size</label>
          <select value={size} onChange={e => setSize(+e.target.value)} className="tool-input text-xs w-20">
            <option value={21}>21</option><option value={25}>25</option><option value={29}>29</option><option value={33}>33</option>
          </select>
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground block mb-1">Foreground</label>
          <input type="color" value={fg} onChange={e => setFg(e.target.value)} className="w-8 h-8 rounded border border-border cursor-pointer" />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground block mb-1">Background</label>
          <input type="color" value={bg} onChange={e => setBg(e.target.value)} className="w-8 h-8 rounded border border-border cursor-pointer" />
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={download} className="tool-btn flex-1">Download SVG</button>
        <button onClick={copySvg} className="tool-btn-secondary flex items-center gap-1.5">
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy SVG
        </button>
      </div>

      <p className="text-[11px] text-muted-foreground">Note: This generates a decorative QR-style pattern. For scannable QR codes, use a dedicated QR library.</p>
    </div>
  );
}
