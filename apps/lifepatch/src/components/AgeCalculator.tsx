import { useState } from 'react';
import { Calendar } from 'lucide-react';

export default function AgeCalculator() {
  const [birthdate, setBirthdate] = useState('');

  const calc = () => {
    if (!birthdate) return null;
    const bd = new Date(birthdate + 'T00:00:00');
    const now = new Date();
    if (isNaN(bd.getTime()) || bd > now) return null;

    let years = now.getFullYear() - bd.getFullYear();
    let months = now.getMonth() - bd.getMonth();
    let days = now.getDate() - bd.getDate();
    if (days < 0) { months--; days += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); }
    if (months < 0) { years--; months += 12; }

    const totalDays = Math.floor((now.getTime() - bd.getTime()) / 86400000);
    const totalWeeks = Math.floor(totalDays / 7);
    const totalMonths = years * 12 + months;
    const totalHours = totalDays * 24;

    const nextBd = new Date(now.getFullYear(), bd.getMonth(), bd.getDate());
    if (nextBd <= now) nextBd.setFullYear(nextBd.getFullYear() + 1);
    const daysUntilBd = Math.ceil((nextBd.getTime() - now.getTime()) / 86400000);

    return { years, months, days, totalDays, totalWeeks, totalMonths, totalHours, daysUntilBd };
  };

  const age = calc();

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Date of Birth</label>
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="date" value={birthdate} onChange={(e) => setBirthdate(e.target.value)} className="w-full rounded-lg bg-muted border border-border pl-10 pr-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition" />
        </div>
      </div>
      {age && (
        <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="rounded-lg bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20 p-5 text-center">
            <p className="text-4xl font-bold text-primary font-mono">{age.years}</p>
            <p className="text-sm text-muted-foreground mt-1">years, {age.months} months, {age.days} days</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { label: 'Total Days', value: age.totalDays.toLocaleString() },
              { label: 'Total Weeks', value: age.totalWeeks.toLocaleString() },
              { label: 'Total Months', value: age.totalMonths.toLocaleString() },
              { label: 'Total Hours', value: age.totalHours.toLocaleString() },
            ].map((s) => (
              <div key={s.label} className="rounded-lg bg-muted/60 border border-border p-3 text-center">
                <p className="text-sm font-bold font-mono text-foreground">{s.value}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-center text-muted-foreground">🎂 Next birthday in <span className="text-primary font-semibold">{age.daysUntilBd}</span> day{age.daysUntilBd !== 1 ? 's' : ''}</p>
        </div>
      )}
    </div>
  );
}
