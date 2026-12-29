import { useState, useEffect } from 'react';
import { Copy, Check, RefreshCw } from 'lucide-react';
import { usePrivacy, PrivacyBlockedNotice } from './usePrivacy';

type Info = { ip: string; hostname?: string; city?: string; region?: string; country?: string; loc?: string; org?: string; timezone?: string };

export default function IpInfo() {
  const privacy = usePrivacy();
  const [info, setInfo] = useState<Info | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');

  const load = async () => {
    setLoading(true); setError('');
    try {
      const r = await fetch('https://ipinfo.io/json?token=');
      if (!r.ok) throw new Error('Failed');
      setInfo(await r.json());
    } catch {
      // fallback
      try {
        const r2 = await fetch('https://api.ipify.org?format=json');
        const d = await r2.json();
        setInfo({ ip: d.ip });
      } catch { setError('Could not fetch IP info.'); }
    }
    setLoading(false);
  };

  useEffect(() => { if (!privacy.blockIp) load(); }, [privacy.blockIp]);

  const copy = (label: string, val: string) => { navigator.clipboard.writeText(val); setCopied(label); setTimeout(() => setCopied(''), 1200); };

  const items = info ? [
    { label: 'IP Address', value: info.ip },
    info.city && { label: 'City', value: info.city },
    info.region && { label: 'Region', value: info.region },
    info.country && { label: 'Country', value: info.country },
    info.loc && { label: 'Location', value: info.loc },
    info.org && { label: 'ISP', value: info.org },
    info.timezone && { label: 'Timezone', value: info.timezone },
  ].filter(Boolean) as { label: string; value: string }[] : [];

  if (privacy.blockIp) return <PrivacyBlockedNotice feature="IP address access" />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">Your public IP information</p>
        <button onClick={load} disabled={loading} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:text-foreground transition disabled:opacity-40">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {loading && !info && <div className="text-center py-8 text-sm text-muted-foreground">Loading…</div>}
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
