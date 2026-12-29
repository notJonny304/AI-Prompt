import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

export default function MarkdownPreview() {
  const [md, setMd] = useState(`# Hello World\n\nThis is a **markdown** preview tool.\n\n- Item one\n- Item two\n- Item three\n\n> Blockquotes work too!\n\n\`\`\`\nconst greeting = "Hello!";\nconsole.log(greeting);\n\`\`\`\n\n---\n\n*Italic*, **bold**, and \`inline code\`.\n\n[Links](https://example.com) also work.`);
  const [copied, setCopied] = useState(false);

  const toHtml = (text: string) => {
    // Handle code blocks first (before escaping)
    const codeBlocks: string[] = [];
    let processed = text.replace(/```([\s\S]*?)```/g, (_, code) => {
      codeBlocks.push(code.trim());
      return `__CODE_BLOCK_${codeBlocks.length - 1}__`;
    });

    // Escape HTML
    processed = processed.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    // Restore code blocks
    processed = processed.replace(/__CODE_BLOCK_(\d+)__/g, (_, i) => {
      const code = codeBlocks[+i].replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return `<pre class="bg-muted rounded-lg p-3 my-2 overflow-x-auto"><code class="text-xs font-mono text-primary">${code}</code></pre>`;
    });

    return processed
      .replace(/^### (.+)$/gm, '<h3 class="text-base font-bold mt-4 mb-2 text-foreground">$1</h3>')
      .replace(/^## (.+)$/gm, '<h2 class="text-lg font-bold mt-4 mb-2 text-foreground">$1</h2>')
      .replace(/^# (.+)$/gm, '<h1 class="text-xl font-bold mt-4 mb-2 text-foreground">$1</h1>')
      .replace(/^&gt; (.+)$/gm, '<blockquote class="border-l-2 border-primary/40 pl-3 text-muted-foreground italic my-2">$1</blockquote>')
      .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc text-sm">$1</li>')
      .replace(/^---$/gm, '<hr class="border-border my-4" />')
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-primary underline" target="_blank">$1</a>')
      .replace(/`([^`]+)`/g, '<code class="bg-muted px-1.5 py-0.5 rounded text-xs font-mono text-primary">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br />');
  };

  const copy = () => { navigator.clipboard.writeText(md); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Markdown</label>
            <button onClick={copy} className="text-xs text-muted-foreground hover:text-primary transition flex items-center gap-1">{copied ? <><Check className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}</button>
          </div>
          <textarea value={md} onChange={(e) => setMd(e.target.value)} className="w-full h-64 rounded-lg bg-muted border border-border p-4 text-sm font-mono text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 transition" />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Preview</label>
          <div className="w-full h-64 rounded-lg bg-muted/60 border border-border p-4 text-sm text-foreground overflow-auto" dangerouslySetInnerHTML={{ __html: toHtml(md) }} />
        </div>
      </div>
      <p className="text-xs text-muted-foreground text-center">{md.trim().split(/\s+/).filter(Boolean).length} words · {md.length} chars</p>
    </div>
  );
}
