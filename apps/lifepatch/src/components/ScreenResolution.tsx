import { useState, useEffect } from 'react';
import { Copy, Check } from 'lucide-react';
import { usePrivacy, PrivacyBlockedNotice } from './usePrivacy';

export default function ScreenResolution() {
  const privacy = usePrivacy();
  const [info, setInfo] = useState({ sw: 0, sh: 0, vw: 0, vh: 0, dpr: 1, cd: 24, orient: '' });
  const [copied, setCopied] = useState('');

  useEffect(() => {
    const update = () => setInfo({
      sw: screen.width, sh: screen.height,
      vw: window.innerWidth, vh: window.innerHeight,
      dpr: window.devicePixelRatio,
      cd: (screen as unknown as Record<string, number>).colorDepth || 24,
      orient: screen.orientation?.type || 'unknown',
    });
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  if (privacy.blockDeviceInfo) return <PrivacyBlockedNotice feature="device info access" />;

  const items = [
    { label: 'Screen', value: `${info.sw} × ${info.sh}` },
    { label: 'Viewport', value: `${info.vw} × ${info.vh}` },
    { label: 'Device Pixel Ratio', value: `${info.dpr}x` },
    { label: 'Effective Resolution', value: `${Math.round(info.sw * info.dpr)} × ${Math.round(info.sh * info.dpr)}` },
    { label: 'Color Depth', value: `${info.cd}-bit` },
    { label: 'Orientation', value: info.orient.replace(/-/g, ' ') },
  ];

  const copy = (label: string, val: string) => { navigator.clipboard.writeText(val); setCopied(label); setTimeout(() => setCopied(''), 1200); };

  return (
    <div className="space-y-3">
      {items.map((item) => (
        <button key={item.label} onClick={() => copy(item.label, item.value)} className="w-full flex items-center justify-between rounded-lg bg-muted/40 border border-border px-4 py-3 hover:border-primary/30 transition group">
          <span className="text-xs text-muted-foreground uppercase tracking-wider">{item.label}</span>
          <span className="text-sm font-mono font-medium text-foreground flex items-center gap-2">
            {item.value}
            {copied === item.label ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5 opacity-0 group-hover:opacity-60 transition" />}
          </span>
        </button>
      ))}
    </div>
  );
}
