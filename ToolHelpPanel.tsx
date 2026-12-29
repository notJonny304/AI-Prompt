// components/ToolHelpPanel.tsx
import { HelpCircle, Info, Keyboard, Layers, ExternalLink } from 'lucide-react';

type Tool = { id: string; label: string; subtitle: string; icon: any };
type Category = { label: string; emoji: string; tools: Tool[] };

const TOOL_SHORTCUTS = [
  { keys: 'Esc', description: 'Return to the dashboard' },
  { keys: '↑ / ↓', description: 'Jump to the next / previous tool' },
  { keys: 'Alt + P', description: 'Toggle this help panel' },
  { keys: 'Alt + S', description: 'Jump to search' },
];
Add custom help  pages for every single tool
Add specific FAQs for every single tool
Also add new instructions so the user can 
//For creative and fun tools add help pages

export default function ToolHelpPanel({
  tool,
  category,
  onOpenFullHelp,
}: {
  tool: Tool;
  category?: Category;
  onOpenFullHelp: () => void;
}) {
  const Icon = tool.icon;
  const siblings = category?.tools.filter((t) => t.id !== tool.id).slice(0, 4) ?? [];

  return (
    <div className="rounded-2xl border border-border bg-card p-5 md:p-6 space-y-5">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center ring-1 ring-primary/20 shrink-0">
          <Icon className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="text-sm font-bold flex items-center gap-1.5">
            <Info size={14} className="text-primary" /> About {tool.label}
          </h3>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{tool.subtitle}</p>
        </div>
      </div>

      <div className="rounded-lg border border-border/70 bg-muted/30 px-4 py-3">
        <p className="text-xs text-muted-foreground leading-relaxed">
          This tool runs entirely in your browser — anything you type or generate here stays on
          your device unless the tool explicitly says otherwise. Use the ★ icon next to the title
          to bookmark it for quick access from the dashboard.
        </p>
      </div>

      <section>
        <h4 className="flex items-center gap-2 text-xs font-bold text-foreground mb-2">
          <Keyboard size={14} className="text-primary" /> Shortcuts while using tools
        </h4>
        <div className="grid gap-1.5">
          {TOOL_SHORTCUTS.map((s) => (
            <div
              key={s.keys}
              className="flex items-center justify-between rounded-md border border-border px-3 py-1.5 bg-background"
            >
              <span className="text-xs text-muted-foreground">{s.description}</span>
              <kbd className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-muted border border-border">
                {s.keys}
              </kbd>
            </div>
          ))}
        </div>
      </section>

      {category && (
        <section>
          <h4 className="flex items-center gap-2 text-xs font-bold text-foreground mb-2">
            <Layers size={14} className="text-primary" /> More in {category.emoji} {category.label}
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {siblings.map((t) => (
              <span
                key={t.id}
                className="text-[11px] px-2 py-1 rounded-full border border-border text-muted-foreground"
              >
                {t.label}
              </span>
            ))}
          </div>
        </section>
      )}

      <button
        onClick={onOpenFullHelp}
        className="w-full flex items-center justify-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg border border-border hover:border-primary/40 hover:text-primary transition"
      >
        <HelpCircle size={14} /> View full Help & Shortcuts guide <ExternalLink size={12} />
      </button>
    </div>
  );
}