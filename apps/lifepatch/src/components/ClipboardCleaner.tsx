import { useState } from 'react';
import { Clipboard, Check, Copy, AlertCircle, Sparkles } from 'lucide-react';
import { usePrivacy, PrivacyBlockedNotice } from './usePrivacy';

const TRACKING_PARAMS = [
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
  'fbclid', 'gclid', 'dclid', 'msclkid', 'twclid', 'igshid',
  'mc_cid', 'mc_eid', 'ref', 'source', 'campaign_id', 'ad_id',
  '_ga', '_gl', 'yclid', 'zanpid', 'spm', 'scm',
];

const EXAMPLES = [
  { label: 'Facebook share', url: 'https://example.com/article?utm_source=facebook&utm_medium=social&utm_campaign=summer_sale&fbclid=IwAR3xyz123' },
  { label: 'Google Ads', url: 'https://store.example.com/product/shoes?gclid=abc123&utm_source=google&utm_medium=cpc&utm_campaign=shoes_q3' },
  { label: 'Newsletter', url: 'https://blog.example.com/post/ai-trends?utm_source=newsletter&utm_medium=email&mc_cid=9f8e7d6c&mc_eid=a1b2c3' },
];

export default function ClipboardCleaner() {
  const privacy = usePrivacy();
  const [input, setInput] = useState('');
  const [cleaned, setCleaned] = useState('');
  const [removed, setRemoved] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const cleanUrl = (raw?: string) => {
    const text = (raw ?? input).trim();
    if (!text) return;
    setError('');
    try {
      const url = new URL(text);
      const found: string[] = [];
      const params = new URLSearchParams(url.search);
      for (const key of [...params.keys()]) {
        if (TRACKING_PARAMS.includes(key.toLowerCase())) {
          found.push(`${key}=${params.get(key)}`);
          params.delete(key);
        }
      }
      url.search = params.toString();
      setCleaned(url.toString());
      setRemoved(found);
    } catch {
      setError('That doesn\'t look like a valid URL. Make sure it starts with http:// or https://');
      setCleaned('');
      setRemoved([]);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const text = e.clipboardData.getData('text');
    if (text) {
      e.preventDefault();
      setInput(text);
      setTimeout(() => cleanUrl(text), 50);
    }
  };

  const loadExample = (url: string) => {
    setInput(url);
    cleanUrl(url);
  };

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(cleaned);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (privacy.blockClipboard) return <PrivacyBlockedNotice feature="clipboard access" />;

  return (
    <div className="space-y-4">
      <textarea
        value={input}
        onChange={(e) => { setInput(e.target.value); setError(''); }}
        onPaste={handlePaste}
        placeholder="Paste a URL with tracking parameters — it auto-cleans on paste!"
        className="w-full h-24 rounded-lg bg-muted border border-border p-4 text-sm font-mono text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
      />

      {/* Example buttons */}
      <div className="flex flex-wrap gap-2">
        <span className="text-xs text-muted-foreground py-1">Try:</span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex.label}
            onClick={() => loadExample(ex.url)}
            className="text-xs px-2.5 py-1 rounded-full border border-border bg-secondary/50 text-muted-foreground hover:text-foreground hover:border-primary/30 transition"
          >
            <Sparkles className="w-3 h-3 inline mr-1" />{ex.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2 text-xs text-destructive bg-destructive/10 rounded-lg px-3 py-2">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {error}
        </div>
      )}

      <button
        onClick={() => cleanUrl()}
        disabled={!input.trim()}
        className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:brightness-110 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        <Clipboard className="w-4 h-4" /> Strip Trackers
      </button>

      {cleaned && (
        <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="rounded-lg bg-muted/60 border border-border p-4 flex items-start gap-3">
            <p className="flex-1 text-sm font-mono break-all text-primary">{cleaned}</p>
            <button
              onClick={copyToClipboard}
              className="shrink-0 p-2 rounded-md hover:bg-secondary transition"
              title="Copy clean URL"
            >
              {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
            </button>
          </div>
          {removed.length > 0 ? (
            <div className="text-xs text-muted-foreground space-y-1">
              <p className="font-medium text-destructive">{removed.length} tracker{removed.length > 1 ? 's' : ''} removed:</p>
              <div className="flex flex-wrap gap-1">
                {removed.map((r, i) => (
                  <span key={i} className="inline-block px-2 py-0.5 rounded bg-destructive/10 text-destructive text-xs font-mono">{r}</span>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-xs text-primary/70 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" /> This URL is already clean — no trackers found!
            </p>
          )}
        </div>
      )}
    </div>
  );
}
