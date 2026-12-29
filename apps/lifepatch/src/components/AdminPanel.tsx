import { useState, useEffect } from 'react';
import { Shield, LogIn, LogOut, RefreshCw, CheckCircle2, XCircle, Eye, Clock } from 'lucide-react';
import { adminGetSuggestions, type AdminGetSuggestionsOutputType } from '../functions/adminGetSuggestions.functions';
import { adminUpdateSuggestion } from '../functions/adminUpdateSuggestion.functions';
import { motion } from 'framer-motion';

type Suggestion = AdminGetSuggestionsOutputType['suggestions'][number];

const STATUS_COLORS: Record<string, string> = {
  New: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
  Reviewed: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/20',
  Accepted: 'bg-green-500/15 text-green-400 border-green-500/20',
  Declined: 'bg-red-500/15 text-red-400 border-red-500/20',
};

export default function AdminPanel() {
  const [password, setPassword] = useState('');
  const [authed, setAuthed] = useState(false);
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [storedPw, setStoredPw] = useState('');

  const login = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await adminGetSuggestions({ data: { password } });
      setSuggestions(data.suggestions);
      setAuthed(true);
      setStoredPw(password);
    } catch {
      setError('Invalid password');
    } finally {
      setLoading(false);
    }
  };

  const refresh = async () => {
    setLoading(true);
    try {
      const data = await adminGetSuggestions({ data: { password: storedPw } });
      setSuggestions(data.suggestions);
    } catch { /* ignore */ }
    setLoading(false);
  };

  const updateStatus = async (id: string, status: 'New' | 'Reviewed' | 'Accepted' | 'Declined') => {
    try {
      await adminUpdateSuggestion({ data: { password: storedPw, id, status } });
      setSuggestions(prev => prev.map(s => s.id === id ? { ...s, status } : s));
    } catch { /* ignore */ }
  };

  useEffect(() => { if (authed) refresh(); }, [authed]);

  if (!authed) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-full max-w-sm space-y-4">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500/20 to-orange-500/10 flex items-center justify-center ring-1 ring-red-500/30">
              <Shield className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Admin Panel</h2>
              <p className="text-xs text-muted-foreground">Enter the admin password to continue</p>
            </div>
          </div>
          <input type="password" value={password} onChange={e => { setPassword(e.target.value); setError(''); }}
            onKeyDown={e => e.key === 'Enter' && login()}
            placeholder="Admin password"
            className="w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition" />
          {error && <p className="text-xs text-red-400">{error}</p>}
          <button onClick={login} disabled={!password || loading}
            className="flex items-center gap-2 w-full justify-center px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium text-sm hover:brightness-110 disabled:opacity-40 transition">
            <LogIn className="w-3.5 h-3.5" /> {loading ? 'Checking...' : 'Login'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500/20 to-orange-500/10 flex items-center justify-center ring-1 ring-red-500/30">
            <Shield className="w-5 h-5 text-red-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold">Admin Panel</h2>
            <p className="text-xs text-muted-foreground">{suggestions.length} suggestion{suggestions.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={refresh} disabled={loading}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-lg border border-border hover:border-primary/20 transition">
            <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
          <button onClick={() => { setAuthed(false); setStoredPw(''); setPassword(''); }}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-lg border border-border hover:border-red-500/20 transition">
            <LogOut className="w-3 h-3" /> Logout
          </button>
        </div>
      </div>

      {suggestions.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground text-sm">No suggestions yet.</div>
      ) : (
        <div className="space-y-3">
          {suggestions.map(s => (
            <motion.div key={s.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-border bg-card p-4 space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold">{s.title}</h3>
                  {s.body && <p className="text-xs text-muted-foreground mt-1 whitespace-pre-wrap">{s.body}</p>}
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${STATUS_COLORS[s.status || 'New'] || STATUS_COLORS.New}`}>
                  {s.status || 'New'}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-border/50">
                <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                  {s.username && <span>by <strong className="text-foreground">{s.username}</strong></span>}
                  {s.submittedAt && (
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(s.submittedAt).toLocaleDateString()}</span>
                  )}
                </div>
                <div className="flex gap-1">
                  <button onClick={() => updateStatus(s.id, 'Reviewed')} title="Mark Reviewed" className="p-1 rounded hover:bg-yellow-500/10 transition"><Eye className="w-3.5 h-3.5 text-yellow-400" /></button>
                  <button onClick={() => updateStatus(s.id, 'Accepted')} title="Accept" className="p-1 rounded hover:bg-green-500/10 transition"><CheckCircle2 className="w-3.5 h-3.5 text-green-400" /></button>
                  <button onClick={() => updateStatus(s.id, 'Declined')} title="Decline" className="p-1 rounded hover:bg-red-500/10 transition"><XCircle className="w-3.5 h-3.5 text-red-400" /></button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
