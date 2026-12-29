import { useState, useEffect } from 'react';
import { Globe } from 'lucide-react';

const ZONES = [
  { label: 'New York', tz: 'America/New_York', emoji: '🗽' },
  { label: 'London', tz: 'Europe/London', emoji: '🇬🇧' },
  { label: 'Paris', tz: 'Europe/Paris', emoji: '🇫🇷' },
  { label: 'Tokyo', tz: 'Asia/Tokyo', emoji: '🇯🇵' },
  { label: 'Sydney', tz: 'Australia/Sydney', emoji: '🇦🇺' },
  { label: 'Dubai', tz: 'Asia/Dubai', emoji: '🇦🇪' },
  { label: 'Singapore', tz: 'Asia/Singapore', emoji: '🇸🇬' },
  { label: 'São Paulo', tz: 'America/Sao_Paulo', emoji: '🇧🇷' },
  { label: 'Mumbai', tz: 'Asia/Kolkata', emoji: '🇮🇳' },
  { label: 'Los Angeles', tz: 'America/Los_Angeles', emoji: '🌴' },
  { label: 'Berlin', tz: 'Europe/Berlin', emoji: '🇩🇪' },
  { label: 'Seoul', tz: 'Asia/Seoul', emoji: '🇰🇷' },
];

export default function WorldClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(id); }, []);

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {ZONES.map(z => {
          const t = now.toLocaleTimeString('en-US', { timeZone: z.tz, hour: '2-digit', minute: '2-digit', second: '2-digit' });
          const d = now.toLocaleDateString('en-US', { timeZone: z.tz, weekday: 'short', month: 'short', day: 'numeric' });
          const h = parseInt(now.toLocaleTimeString('en-US', { timeZone: z.tz, hour: 'numeric', hour12: false }));
          const isNight = h < 6 || h >= 21;
          return (
            <div key={z.tz} className={`rounded-xl border border-border p-3 transition ${isNight ? 'bg-card/40' : 'bg-card'}`}>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">{z.emoji}</span>
                <span className="text-xs font-bold truncate">{z.label}</span>
                {isNight && <span className="text-[9px]">🌙</span>}
              </div>
              <p className="text-base font-mono font-bold tabular-nums">{t}</p>
              <p className="text-[10px] text-muted-foreground">{d}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
