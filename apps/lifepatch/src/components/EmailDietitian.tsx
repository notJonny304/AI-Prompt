import { useState } from 'react';
import { Scissors, ArrowRight, Copy, Check, Sparkles, RotateCcw } from 'lucide-react';

const SAMPLE_TEXT = `Hi team,

I just wanted to basically reach out to let you know that I honestly think that the project is going really well. In my opinion, we should probably definitely consider moving the deadline up. I believe that the fact that we are actually ahead of schedule is quite impressive. 

In terms of next steps, I think that we should perhaps schedule a meeting to sort of discuss our progress. It is important to note that as you know, the client is very happy with our work. At the end of the day, I really just want to make sure we are all clearly on the same page.

To be honest, I'm quite literally amazed at how well everything is going. Needless to say, the team has done an obviously great job.

Best regards`;

// ---- Smart rewriting engine ----

const FILLER_PHRASES: [RegExp, string][] = [
  [/\bi just wanted to basically reach out to let you know that\b/gi, ''],
  [/\bi just wanted to let you know that\b/gi, ''],
  [/\bi just wanted to reach out to\b/gi, ''],
  [/\bi just wanted to\b/gi, 'I'],
  [/\bit is important to note that\b/gi, ''],
  [/\bneedless to say,?\s*/gi, ''],
  [/\bas you know,?\s*/gi, ''],
  [/\bat the end of the day,?\s*/gi, ''],
  [/\bas a matter of fact,?\s*/gi, ''],
  [/\bin my opinion,?\s*/gi, ''],
  [/\bto be honest,?\s*/gi, ''],
  [/\bi think that\b/gi, ''],
  [/\bi believe that\b/gi, ''],
  [/\bthe fact that\b/gi, ''],
  [/\bin terms of\b/gi, 'for'],
  [/\bwith regard to\b/gi, 'about'],
  [/\bin order to\b/gi, 'to'],
  [/\bdue to the fact that\b/gi, 'because'],
  [/\bfor the purpose of\b/gi, 'to'],
  [/\bin the event that\b/gi, 'if'],
  [/\bat this point in time\b/gi, 'now'],
  [/\bat the present time\b/gi, 'now'],
  [/\bprior to\b/gi, 'before'],
  [/\bsubsequent to\b/gi, 'after'],
  [/\bin the near future\b/gi, 'soon'],
  [/\bon a daily basis\b/gi, 'daily'],
  [/\bin a timely manner\b/gi, 'promptly'],
  [/\bmake a decision\b/gi, 'decide'],
  [/\btake into consideration\b/gi, 'consider'],
  [/\bhas the ability to\b/gi, 'can'],
  [/\bis able to\b/gi, 'can'],
  [/\bwould like to\b/gi, 'want to'],
  [/\bin spite of the fact that\b/gi, 'although'],
  [/\bgiven the fact that\b/gi, 'since'],
];

const FILLER_WORDS_RE = /\b(just|really|very|actually|basically|literally|honestly|simply|quite|rather|somewhat|perhaps|maybe|probably|definitely|certainly|obviously|clearly|essentially|kind of|sort of)\b\s*/gi;

const WEAK_OPENERS: [RegExp, string][] = [
  [/^I wanted to let you know that\s*/i, ''],
  [/^I wanted to say that\s*/i, ''],
  [/^I'm writing to let you know\s*/i, ''],
  [/^I'm reaching out to\s*/i, ''],
  [/^This is just to say that\s*/i, ''],
  [/^I hope this email finds you well\.?\s*/i, ''],
];

const PASSIVE_TO_ACTIVE: [RegExp, string][] = [
  [/\bwe are (\w+) of schedule\b/gi, "we're $1 of schedule"],
  [/\bwe are all (\w+)\b/gi, "we're all $1"],
  [/\bI am (\w+)\b/gi, "I'm $1"],
  [/\bwe should probably\b/gi, "let's"],
  [/\bwe should\b/gi, "let's"],
  [/\bdo not\b/gi, "don't"],
  [/\bcan not\b/gi, "can't"],
  [/\bwill not\b/gi, "won't"],
  [/\bwould not\b/gi, "wouldn't"],
  [/\bit is\b/gi, "it's"],
  [/\bthat is\b/gi, "that's"],
];

const REDUNDANT_PAIRS: [RegExp, string][] = [
  [/\babsolutely essential\b/gi, 'essential'],
  [/\bbasic fundamentals\b/gi, 'fundamentals'],
  [/\bcompletely finished\b/gi, 'finished'],
  [/\bend result\b/gi, 'result'],
  [/\bfuture plans\b/gi, 'plans'],
  [/\bpast history\b/gi, 'history'],
  [/\beach and every\b/gi, 'every'],
  [/\bfirst and foremost\b/gi, 'first'],
  [/\bvarious different\b/gi, 'various'],
  [/\btrue facts?\b/gi, 'facts'],
];

function rewriteEmail(text: string): { result: string; changes: string[] } {
  let result = text;
  const changes: string[] = [];

  // Step 1: Replace wordy phrases with concise equivalents
  for (const [pattern, replacement] of FILLER_PHRASES) {
    const before = result;
    result = result.replace(pattern, replacement);
    if (result !== before) changes.push(`Replaced wordy phrase with "${replacement || '(removed)'}"`);
  }

  // Step 2: Remove standalone filler words
  const fillersBefore = result;
  result = result.replace(FILLER_WORDS_RE, '');
  if (result !== fillersBefore) changes.push('Removed filler words (just, really, very, etc.)');

  // Step 3: Remove weak sentence openers
  const sentences = result.split(/(?<=[.!?])\s+/);
  const cleaned = sentences.map(s => {
    let out = s;
    for (const [pattern, replacement] of WEAK_OPENERS) {
      out = out.replace(pattern, replacement);
    }
    return out;
  });
  result = cleaned.join(' ');

  // Step 4: Passive → active / contractions
  for (const [pattern, replacement] of PASSIVE_TO_ACTIVE) {
    const before = result;
    result = result.replace(pattern, replacement);
    if (result !== before) changes.push(`Tightened phrasing: "${replacement}"`);
  }

  // Step 5: Redundant pairs
  for (const [pattern, replacement] of REDUNDANT_PAIRS) {
    const before = result;
    result = result.replace(pattern, replacement);
    if (result !== before) changes.push(`Removed redundancy: "${replacement}"`);
  }

  // Step 6: Cleanup
  result = result
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .replace(/([.!?])\s*([a-z])/g, (_, p, c) => `${p} ${c.toUpperCase()}`) // capitalize after period
    .replace(/^\s+/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  // Capitalize first letter of each paragraph
  result = result.replace(/(^|\n\n)([a-z])/g, (_, pre, c) => pre + c.toUpperCase());

  return { result, changes: [...new Set(changes)] };
}

export default function EmailDietitian() {
  const [draft, setDraft] = useState('');
  const [processed, setProcessed] = useState<{ result: string; changes: string[] } | null>(null);
  const [copied, setCopied] = useState(false);

  const handleTrim = () => {
    if (!draft.trim()) return;
    setProcessed(rewriteEmail(draft));
  };

  const copyResult = async () => {
    if (!processed) return;
    await navigator.clipboard.writeText(processed.result);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const wordCount = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;
  const origWords = wordCount(draft);
  const newWords = processed ? wordCount(processed.result) : 0;
  const reduction = origWords > 0 && processed ? Math.round(((origWords - newWords) / origWords) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Draft</label>
            <button
              onClick={() => { setDraft(SAMPLE_TEXT); setProcessed(null); }}
              className="text-xs text-muted-foreground hover:text-primary transition flex items-center gap-1"
            >
              <Sparkles className="w-3 h-3" /> Try Sample
            </button>
          </div>
          <textarea
            value={draft}
            onChange={(e) => { setDraft(e.target.value); setProcessed(null); }}
            placeholder="Paste your wordy email draft here…"
            className="w-full h-52 rounded-lg bg-muted border border-border p-4 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
          />
          <p className="text-xs text-muted-foreground">{origWords} words · {draft.length} chars</p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-1">
              <ArrowRight className="w-3 h-3" /> Rewritten Version
            </label>
            <div className="flex items-center gap-2">
              {processed && (
                <>
                  <button onClick={handleTrim} className="text-xs text-muted-foreground hover:text-primary transition flex items-center gap-1" title="Re-process">
                    <RotateCcw className="w-3 h-3" />
                  </button>
                  <button onClick={copyResult} className="text-xs text-muted-foreground hover:text-primary transition flex items-center gap-1">
                    {copied ? <><Check className="w-3 h-3" /> Copied!</> : <><Copy className="w-3 h-3" /> Copy</>}
                  </button>
                </>
              )}
            </div>
          </div>
          <div className="w-full h-52 rounded-lg bg-muted/60 border border-border p-4 text-sm text-foreground overflow-auto">
            {processed ? (
              <p className="leading-relaxed whitespace-pre-wrap">{processed.result}</p>
            ) : (
              <p className="text-muted-foreground italic">Click &quot;Rewrite It&quot; to see results…</p>
            )}
          </div>
          {processed && (
            <p className="text-xs text-muted-foreground">{newWords} words · {processed.result.length} chars</p>
          )}
        </div>
      </div>

      <button
        onClick={handleTrim}
        disabled={!draft.trim()}
        className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:brightness-110 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        <Scissors className="w-4 h-4" /> Rewrite It
      </button>

      {processed && (
        <div className="space-y-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-lg bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20 p-4 text-center">
              <p className="text-2xl font-bold text-primary font-mono">{reduction}%</p>
              <p className="text-xs text-muted-foreground mt-1">shorter</p>
            </div>
            <div className="rounded-lg bg-gradient-to-r from-accent/5 to-accent/10 border border-accent/20 p-4 text-center">
              <p className="text-2xl font-bold text-accent font-mono">{origWords - newWords}</p>
              <p className="text-xs text-muted-foreground mt-1">words cut</p>
            </div>
            <div className="rounded-lg bg-muted/40 border border-border p-4 text-center">
              <p className="text-2xl font-bold font-mono">{processed.changes.length}</p>
              <p className="text-xs text-muted-foreground mt-1">rewrites</p>
            </div>
          </div>

          {processed.changes.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">What changed:</p>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {processed.changes.map((c, i) => (
                  <p key={i} className="text-xs text-muted-foreground pl-3 relative before:content-['→'] before:absolute before:left-0 before:text-primary">{c}</p>
                ))}
              </div>
            </div>
          )}

          <p className="text-[11px] text-muted-foreground">Rewrites wordy phrases, removes filler words, uses contractions, eliminates redundancies, and tightens sentence structure — all locally, no data sent anywhere.</p>
        </div>
      )}
    </div>
  );
}
