import { useState } from 'react';
import { Send, Lightbulb, CheckCircle2 } from 'lucide-react';
import { submitSuggestion } from '../functions/submitSuggestion.functions';
import { motion, AnimatePresence } from 'framer-motion';

export default function SuggestionsPage({ username }: { username: string }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) return;
    setSending(true);
    try {
      await submitSuggestion({ data: { title: title.trim(), body: body.trim() || undefined, username: username || undefined } });
      setSent(true);
      setTitle('');
      setBody('');
      setTimeout(() => setSent(false), 4000);
    } catch {
      alert('Failed to submit suggestion. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/20 to-yellow-500/10 flex items-center justify-center ring-1 ring-amber-500/30">
          <Lightbulb className="w-5 h-5 text-amber-500" />
        </div>
        <div>
          <h2 className="text-lg font-bold">Suggestions</h2>
          <p className="text-xs text-muted-foreground">Help us improve LifePatch — suggest features, tools, or improvements</p>
        </div>
      </div>

      <AnimatePresence>
        {sent && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="flex items-center gap-2 rounded-xl bg-green-500/10 border border-green-500/20 p-4 text-sm text-green-400">
            <CheckCircle2 className="w-4 h-4 shrink-0" /> Thanks! Your suggestion has been submitted.
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-3">
        <div>
          <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5 block">Title *</label>
          <input value={title} onChange={e => setTitle(e.target.value)} maxLength={200}
            placeholder="e.g. Add a Pomodoro widget to the dashboard"
            className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition" />
        </div>
        <div>
          <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5 block">Details (optional)</label>
          <textarea value={body} onChange={e => setBody(e.target.value)} maxLength={2000} rows={4}
            placeholder="Describe your idea in more detail..."
            className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition resize-none" />
        </div>

        {username && (
          <p className="text-[10px] text-muted-foreground">Submitting as <strong className="text-foreground">{username}</strong></p>
        )}

        <button onClick={handleSubmit} disabled={!title.trim() || sending}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition">
          <Send className="w-3.5 h-3.5" /> {sending ? 'Sending...' : 'Submit Suggestion'}
        </button>
      </div>
    </div>
  );
}
