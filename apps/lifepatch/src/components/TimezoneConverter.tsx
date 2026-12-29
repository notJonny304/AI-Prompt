import { useState, useEffect } from 'react';

const ZONES = [
  'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'America/Sao_Paulo', 'Europe/London', 'Europe/Paris', 'Europe/Berlin',
  'Europe/Moscow', 'Asia/Dubai', 'Asia/Kolkata', 'Asia/Shanghai',
  'Asia/Tokyo', 'Asia/Seoul', 'Australia/Sydney', 'Pacific/Auckland',
];

export default function TimezoneConverter() {
  const [fromZone, setFromZone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York');
  const [now, setNow] = useState(new Date());

  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);

  const fmt = (zone: string) => {
    try {
      return new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true, weekday: 'short' }).format(now);
    } catch { return '—'; }
  };

  const offset = (zone: string) => {
    try {
      const s = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'shortOffset' }).format(now);
      return s.split(', ').pop() || '';
    } catch { return ''; }
  };

  const localHour = (zone: string) => {
    try { return parseInt(new Intl.DateTimeFormat('en-US', { timeZone: zone, hour: 'numeric', hour12: false }).format(now)); }
    catch { return 12; }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Your timezone</label>
        <select value={fromZone} onChange={(e) => setFromZone(e.target.value)} className="w-full rounded-lg bg-muted border border-border px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 appearance-none cursor-pointer">
          {ZONES.map((z) => <option key={z} value={z}>{z.replace(/_/g, ' ')}</option>)}
        </select>
      </div>
      <div className="space-y-1.5">
        {ZONES.map((zone) => {
          const h = localHour(zone);
          const isDay = h >= 7 && h < 20;
          const isCurrent = zone === fromZone;
          return (
            <div key={zone} className={`flex items-center gap-3 px-3 py-2 rounded-lg transition ${isCurrent ? 'bg-primary/10 border border-primary/20' : 'bg-muted/40 border border-transparent hover:bg-muted/60'}`}>
              <span className="text-sm">{isDay ? '☀️' : '🌙'}</span>
              <div className="flex-1 min-w-0">
                <p className={`text-sm truncate ${isCurrent ? 'text-primary font-medium' : 'text-foreground'}`}>{zone.split('/').pop()?.replace(/_/g, ' ')}</p>
                <p className="text-[10px] text-muted-foreground">{offset(zone)}</p>
              </div>
              <span className={`text-sm font-mono ${isCurrent ? 'text-primary font-semibold' : 'text-foreground'}`}>{fmt(zone)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
