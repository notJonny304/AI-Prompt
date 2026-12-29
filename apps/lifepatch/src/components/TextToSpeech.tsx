import { useState, useEffect } from 'react';
import { Play, Square, Pause } from 'lucide-react';

export default function TextToSpeech() {
  const [text, setText] = useState('');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceIdx, setVoiceIdx] = useState(0);
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const load = () => {
      const v = speechSynthesis.getVoices();
      if (v.length) setVoices(v);
    };
    load();
    speechSynthesis.addEventListener('voiceschanged', load);
    return () => speechSynthesis.removeEventListener('voiceschanged', load);
  }, []);

  const speak = () => {
    if (paused) { speechSynthesis.resume(); setPaused(false); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (voices[voiceIdx]) u.voice = voices[voiceIdx];
    u.rate = rate;
    u.pitch = pitch;
    u.onend = () => { setSpeaking(false); setPaused(false); };
    u.onerror = () => { setSpeaking(false); setPaused(false); };
    speechSynthesis.speak(u);
    setSpeaking(true);
    setPaused(false);
  };

  const pause = () => { speechSynthesis.pause(); setPaused(true); };
  const stop = () => { speechSynthesis.cancel(); setSpeaking(false); setPaused(false); };

  return (
    <div className="space-y-4">
      <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Type or paste text to read aloud…" className="w-full h-32 rounded-lg bg-muted/50 border border-border px-4 py-3 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-primary/40 placeholder:text-muted-foreground" />
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Voice</label>
        <select value={voiceIdx} onChange={(e) => setVoiceIdx(+e.target.value)} className="w-full rounded-lg bg-muted/50 border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/40">
          {voices.map((v, i) => <option key={i} value={i}>{v.name} ({v.lang})</option>)}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground"><span>Speed</span><span>{rate}x</span></div>
          <input type="range" min={0.5} max={2} step={0.1} value={rate} onChange={(e) => setRate(+e.target.value)} className="w-full accent-[hsl(var(--primary))] h-1.5" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground"><span>Pitch</span><span>{pitch}</span></div>
          <input type="range" min={0.5} max={2} step={0.1} value={pitch} onChange={(e) => setPitch(+e.target.value)} className="w-full accent-[hsl(var(--primary))] h-1.5" />
        </div>
      </div>
      <div className="flex gap-2">
        <button onClick={speak} disabled={!text.trim()} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition disabled:opacity-40">
          {paused ? <Play className="w-4 h-4" /> : <Play className="w-4 h-4" />} {paused ? 'Resume' : 'Speak'}
        </button>
        {speaking && !paused && <button onClick={pause} className="px-4 py-2.5 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground transition"><Pause className="w-4 h-4" /></button>}
        {speaking && <button onClick={stop} className="px-4 py-2.5 rounded-lg border border-border text-sm text-destructive hover:bg-destructive/10 transition"><Square className="w-4 h-4" /></button>}
      </div>
    </div>
  );
}
