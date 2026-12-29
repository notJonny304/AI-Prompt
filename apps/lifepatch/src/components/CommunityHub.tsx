import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, MessageCircle, Heart, Shield, AlertCircle } from 'lucide-react';
import { getCommunityMessages, type GetCommunityMessagesOutputType } from '../functions/getCommunityMessages.functions';
import { postCommunityMessage } from '../functions/postCommunityMessage.functions';
import { likeCommunityMessage } from '../functions/likeCommunityMessage.functions';
import { useAuth } from 'zitejs/auth';

type Msg = GetCommunityMessagesOutputType['messages'][number];

const CHAT_TOPICS = [
  { id: 'general', label: '💬 General', color: 'from-blue-500/20 to-cyan-500/10' },
  { id: 'feature-requests', label: '💡 Feature Requests', color: 'from-amber-500/20 to-orange-500/10' },
  { id: 'tips-tricks', label: '🎯 Tips & Tricks', color: 'from-emerald-500/20 to-green-500/10' },
  { id: 'show-off', label: '🏆 Show Off', color: 'from-purple-500/20 to-fuchsia-500/10' },
  { id: 'bugs', label: '🐛 Bug Reports', color: 'from-rose-500/20 to-red-500/10' },
  { id: 'random', label: '🎲 Random', color: 'from-pink-500/20 to-rose-500/10' },
];

function timeAgo(ts: string | null) {
  if (!ts) return '';
  const s = Math.floor((Date.now() - new Date(ts).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export default function CommunityHub({ username }: { username: string }) {
  const { user, isLoading: authLoading } = useAuth();
  const [activeTopic, setActiveTopic] = useState('general');
  const [messages, setMessages] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [adminPrompt, setAdminPrompt] = useState(false);
  const [adminPw, setAdminPw] = useState('');
  const [pendingMsg, setPendingMsg] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const initialLoadDone = useRef(false);

  const loadMessages = useCallback(async (topic: string, showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      const data = await getCommunityMessages({ data: { topic } });
      setMessages(data.messages);
    } catch { /* ignore */ }
    if (showLoader) setLoading(false);
  }, []);

  useEffect(() => {
    initialLoadDone.current = false;
    setMessages([]);
    loadMessages(activeTopic, true).then(() => { initialLoadDone.current = true; });
  }, [activeTopic, loadMessages]);

  // Auto-refresh messages every 5 seconds — silent (no loading screen, no scroll reset)
  useEffect(() => {
    const interval = setInterval(() => {
      if (initialLoadDone.current) loadMessages(activeTopic);
    }, 5000);
    return () => clearInterval(interval);
  }, [activeTopic, loadMessages]);

  const prevCountRef = useRef(0);
  useEffect(() => {
    if (messages.length > prevCountRef.current) {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
    prevCountRef.current = messages.length;
  }, [messages.length]);

  const send = async () => {
    const raw = text.trim();
    if (!raw) return;
    const name = username || 'Guest';

    // Check for #admin suffix
    if (raw.endsWith('#admin')) {
      setPendingMsg(raw.slice(0, -6).trim());
      setAdminPrompt(true);
      setText('');
      return;
    }

    setSending(true);
    setError('');
    try {
      const res = await postCommunityMessage({ data: { message: raw, username: name, topic: activeTopic } });
      setMessages(prev => [...prev, { id: res.id, message: raw, username: name, topic: activeTopic, isAdmin: res.isAdmin, likes: 0, postedAt: new Date().toISOString() }]);
      setText('');
    } catch (e: any) {
      setError(e?.message || 'Failed to send message. Try again.');
    }
    setSending(false);
  };

  const sendWithAdmin = async () => {
    if (!pendingMsg) return;
    const name = username || 'Guest';
    setSending(true);
    setError('');
    try {
      const res = await postCommunityMessage({ data: { message: pendingMsg, username: name, topic: activeTopic, adminPassword: adminPw || undefined } });
      setMessages(prev => [...prev, { id: res.id, message: pendingMsg, username: name, topic: activeTopic, isAdmin: res.isAdmin, likes: 0, postedAt: new Date().toISOString() }]);
    } catch (e: any) {
      setError(e?.message || 'Failed to send message.');
    }
    setAdminPrompt(false);
    setAdminPw('');
    setPendingMsg('');
    setSending(false);
  };

  const like = async (id: string) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, likes: m.likes + 1 } : m));
    try {
      await likeCommunityMessage({ data: { id } });
    } catch {
      setMessages(prev => prev.map(m => m.id === id ? { ...m, likes: m.likes - 1 } : m));
    }
  };

  const noUsername = false; // Always allow chatting — uses 'Guest' as fallback

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-display, var(--font-sans))' }}>
          🏘️ COMMUNITY HUB
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Chat with other LifePatch users — real people, real conversations.</p>
      </div>

      {/* Topic tabs */}
      <div className="flex overflow-x-auto gap-1.5 bg-muted/30 p-1 rounded-xl border border-border/50">
        {CHAT_TOPICS.map(t => (
          <button key={t.id} onClick={() => setActiveTopic(t.id)}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap transition flex items-center gap-1.5 ${activeTopic === t.id ? 'bg-card text-foreground shadow-sm border border-border' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50 border border-transparent'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="border border-border rounded-xl overflow-hidden bg-card">
        <div ref={scrollRef} className="h-[400px] overflow-y-auto p-4 space-y-3">
          {loading ? (
            <div className="flex items-center justify-center h-full text-muted-foreground text-sm">Loading...</div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
              <MessageCircle className="w-8 h-8 mb-2 opacity-30" />
              <p className="text-sm">No messages in this topic yet.</p>
              <p className="text-xs opacity-60">Be the first to say something!</p>
            </div>
          ) : messages.map(m => (
            <div key={m.id} className="group">
              <div className="flex items-start gap-2.5">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold ${m.isAdmin ? 'bg-red-500/15 text-red-400 ring-1 ring-red-500/30' : 'bg-primary/10 text-primary'}`}>
                  {m.isAdmin ? <Shield className="w-3.5 h-3.5" /> : m.username[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs font-bold text-foreground">{m.username}</span>
                    {m.isAdmin && <span className="text-[9px] font-bold text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded-full">ADMIN</span>}
                    <span className="text-[9px] text-muted-foreground">{timeAgo(m.postedAt)}</span>
                  </div>
                  <p className="text-sm text-foreground/90 mt-0.5">{m.message}</p>
                </div>
                <button onClick={() => like(m.id)} className="opacity-0 group-hover:opacity-100 flex items-center gap-1 text-[10px] text-muted-foreground hover:text-rose-400 transition shrink-0 pt-1">
                  <Heart className="w-3 h-3" /> {m.likes > 0 && m.likes}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="border-t border-border p-3 space-y-2">
          {error && (
            <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {error}
            </div>
          )}
          {noUsername ? (
            <div className="flex items-center gap-2 text-sm text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Set a username first (click the ✏️ icon next to your name in the sidebar) before posting.</span>
            </div>
          ) : (
            <div className="flex gap-2">
              <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && !sending && send()}
                placeholder={`Message #${activeTopic} as ${username || 'Guest'}...`}
                className="flex-1 bg-muted/30 border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary/50" />
              <button onClick={send} disabled={!text.trim() || sending}
                className="bg-primary text-primary-foreground p-2 rounded-lg disabled:opacity-40 transition hover:opacity-90 shrink-0">
                <Send className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Admin password prompt modal */}
      {adminPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => { setAdminPrompt(false); setAdminPw(''); setPendingMsg(''); }}>
          <div className="bg-card border border-border rounded-2xl p-6 w-full max-w-sm shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-2 mb-3">
              <Shield className="w-5 h-5 text-red-400" />
              <h3 className="text-sm font-bold">Admin Verification</h3>
            </div>
            <p className="text-xs text-muted-foreground mb-4">Enter the admin password to post as Admin.</p>
            <input type="password" value={adminPw} onChange={e => setAdminPw(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendWithAdmin()}
              placeholder="Admin password"
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition mb-3" />
            <div className="flex gap-2 justify-end">
              <button onClick={() => { setAdminPrompt(false); setAdminPw(''); setPendingMsg(''); }} className="px-4 py-2 rounded-lg text-xs text-muted-foreground hover:text-foreground transition">Cancel</button>
              <button onClick={sendWithAdmin} disabled={sending}
                className="px-4 py-2 rounded-lg bg-red-500 text-white text-xs font-medium hover:brightness-110 disabled:opacity-40 transition">
                {sending ? 'Posting...' : 'Post as Admin'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
