import { useState } from 'react';
import { Search, Keyboard, ChevronDown, ChevronUp, HelpCircle, Zap, Palette, Shield, Heart, Wrench, Calculator } from 'lucide-react';

const SHORTCUTS = [
  { keys: 'Alt + S / Alt + E', description: 'Focus the search bar' },
  { keys: 'Alt + H', description: 'Return to the dashboard' },
  { keys: 'Alt + P', description: 'Toggle the help panel' },
  { keys: '↑ / ↓ Arrow keys', description: 'Navigate between tools' },
  { keys: 'Escape', description: 'Go back to home' },
];

const CATEGORIES_INFO = [
  { icon: Wrench, label: 'Developer Tools', description: 'JSON formatters, regex testers, code minifiers, encoders, and more.' },
  { icon: Shield, label: 'Security & Privacy', description: 'Password generators, hash tools, encryption, steganography, and privacy auditing.' },
  { icon: Zap, label: 'Productivity', description: 'Pomodoro timers, to-do lists, habit trackers, expense tracking, and GPA calculator.' },
  { icon: Calculator, label: 'Math & Converters', description: 'Unit converters, calculators, percentage tools, and number base converters.' },
  { icon: Palette, label: 'Design & Creative', description: 'Color tools, gradient generators, CSS effects, pixel art editor, and font previews.' },
  { icon: Heart, label: 'Health & Wellness', description: 'BMI calculator, breathing exercises, sleep calculator, hydration tracking, and more.' },
];

const FAQ: { q: string; a: string }[] = [
  { q: 'How do I find a specific tool?', a: 'Use the search bar in the sidebar (Alt+S) to filter tools by name or description. You can also browse by category.' },
  { q: 'Can I bookmark my favorite tools?', a: 'Yes! Click the bookmark icon on any tool to save it. Bookmarked tools appear in a dedicated section on the dashboard.' },
  { q: 'Is my data saved?', a: 'Most tools save your data locally in your browser using localStorage. Your data stays on your device and is not sent to any server.' },
  { q: 'How do I customize the theme?', a: 'Click the theme customizer button (gear icon) in the sidebar to change colors, accent, font size, and border radius.' },
  { q: 'Can I use keyboard shortcuts?', a: 'Yes! LifePatch supports several keyboard shortcuts. See the Keyboard Shortcuts section above for the full list.' },
  { q: 'What are the external tools?', a: 'Some tools (like Mouse Gestures and Forge-n-Fight) are separate apps that open in a new tab. They are highlighted with an "External" badge.' },
];

function FAQItem({ item }: { item: { q: string; a: string } }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-accent/50 transition-colors">
        <span className="text-sm font-medium text-foreground">{item.q}</span>
        {open ? <ChevronUp size={16} className="text-muted-foreground shrink-0" /> : <ChevronDown size={16} className="text-muted-foreground shrink-0" />}
      </button>
      {open && (
        <div className="px-4 pb-3 text-sm text-muted-foreground">{item.a}</div>
      )}
    </div>
  );
}

export default function LifepatchHelpPage() {
  const [search, setSearch] = useState('');

  const filteredFAQ = search
    ? FAQ.filter(f => f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase()))
    : FAQ;

  const filteredCategories = search
    ? CATEGORIES_INFO.filter(c => c.label.toLowerCase().includes(search.toLowerCase()) || c.description.toLowerCase().includes(search.toLowerCase()))
    : CATEGORIES_INFO;

  return (
    <div className="space-y-8">
      {/* Search */}
      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search help topics…"
          className="w-full rounded-lg border border-border bg-background pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </div>

      {/* Keyboard Shortcuts */}
      <section>
        <h3 className="flex items-center gap-2 text-sm font-bold text-foreground mb-3">
          <Keyboard size={16} className="text-primary" /> Keyboard Shortcuts
        </h3>
        <div className="grid gap-2">
          {SHORTCUTS.map(s => (
            <div key={s.keys} className="flex items-center justify-between rounded-lg border border-border px-4 py-2.5 bg-card">
              <span className="text-sm text-muted-foreground">{s.description}</span>
              <kbd className="text-xs font-mono px-2 py-1 rounded bg-muted text-foreground border border-border">{s.keys}</kbd>
            </div>
          ))}
        </div>
      </section>

      {/* Categories Overview */}
      {filteredCategories.length > 0 && (
        <section>
          <h3 className="flex items-center gap-2 text-sm font-bold text-foreground mb-3">
            <HelpCircle size={16} className="text-primary" /> Tool Categories
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {filteredCategories.map(c => (
              <div key={c.label} className="rounded-lg border border-border p-4 bg-card">
                <div className="flex items-center gap-2 mb-1">
                  <c.icon size={16} className="text-primary" />
                  <span className="text-sm font-semibold text-foreground">{c.label}</span>
                </div>
                <p className="text-xs text-muted-foreground">{c.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQ */}
      {filteredFAQ.length > 0 && (
        <section>
          <h3 className="flex items-center gap-2 text-sm font-bold text-foreground mb-3">
            <Zap size={16} className="text-primary" /> Frequently Asked Questions
          </h3>
          <div className="grid gap-2">
            {filteredFAQ.map(f => <FAQItem key={f.q} item={f} />)}
          </div>
        </section>
      )}

      {filteredFAQ.length === 0 && filteredCategories.length === 0 && (
        <p className="text-center text-sm text-muted-foreground py-8">No results found for "{search}"</p>
      )}
    </div>
  );
}
