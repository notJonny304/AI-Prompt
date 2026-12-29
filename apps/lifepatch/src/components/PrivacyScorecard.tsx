import { useState } from 'react';
import { Eye, EyeOff, Copy, Shield } from 'lucide-react';

export default function PrivacyScorecard() {
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const questions = [
    { id: 'vpn', q: 'I use a VPN regularly' },
    { id: '2fa', q: 'I have 2FA enabled on critical accounts' },
    { id: 'manager', q: 'I use a password manager' },
    { id: 'unique', q: 'I use unique passwords for each site' },
    { id: 'phishing', q: 'I can identify phishing emails' },
    { id: 'updates', q: 'I keep my software updated' },
    { id: 'social', q: 'I limit personal info on social media' },
    { id: 'backup', q: 'I back up my data regularly' },
    { id: 'encrypt', q: 'I encrypt sensitive files' },
    { id: 'browser', q: 'I use privacy-focused browser settings' },
    { id: 'wifi', q: 'I avoid unsecured public Wi-Fi' },
    { id: 'permissions', q: 'I review app permissions regularly' },
  ];
  const score = Object.values(answers).filter(Boolean).length;
  const total = questions.length;
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;
  const grade = pct >= 90 ? 'A+' : pct >= 80 ? 'A' : pct >= 70 ? 'B' : pct >= 60 ? 'C' : pct >= 40 ? 'D' : 'F';
  const color = pct >= 70 ? '#10b981' : pct >= 40 ? '#f59e0b' : '#ef4444';

  return (
    <div className="space-y-5">
      <div className="text-center p-6 rounded-2xl border border-border bg-card/50">
        <div className="text-5xl font-black font-mono mb-2" style={{ color }}>{grade}</div>
        <div className="text-sm text-muted-foreground">Privacy Score: <span className="font-bold text-foreground">{pct}%</span></div>
        <div className="w-full h-2 bg-muted rounded-full mt-3 overflow-hidden">
          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
        </div>
      </div>
      <div className="space-y-2">
        {questions.map(q => (
          <button key={q.id} onClick={() => setAnswers(a => ({ ...a, [q.id]: !a[q.id] }))}
            className={`w-full flex items-center gap-3 p-3 rounded-lg border text-left text-sm transition ${answers[q.id] ? 'border-green-500/30 bg-green-500/5' : 'border-border hover:border-primary/20'}`}>
            <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition ${answers[q.id] ? 'border-green-500 bg-green-500' : 'border-border'}`}>
              {answers[q.id] && <Shield className="w-3 h-3 text-white" />}
            </div>
            <span className={answers[q.id] ? 'text-foreground' : 'text-muted-foreground'}>{q.q}</span>
          </button>
        ))}
      </div>
      <p className="text-[10px] text-muted-foreground text-center">This is a self-assessment tool. Check the habits that apply to you.</p>
    </div>
  );
}
