import { useDraggable } from '@dnd-kit/core';
import { Navigation, Sparkles, Columns2, Building2, LayoutGrid, BarChart3, Images, Image, Video, AlignLeft, Quote, CreditCard, HelpCircle, Megaphone, Mail, MoveVertical, PanelBottom, Type, Heading, RectangleHorizontal, Tag, List, Minus, Smile, Shapes, Sparkle, type LucideIcon } from 'lucide-react';
import { BLOCKS } from './blocks';

export const ICONS: Record<string, LucideIcon> = { navbar: Navigation, hero: Sparkles, heroSplit: Columns2, logos: Building2, features: LayoutGrid, stats: BarChart3, gallery: Images, image: Image, video: Video, text: AlignLeft, testimonial: Quote, pricing: CreditCard, faq: HelpCircle, cta: Megaphone, contact: Mail, spacer: MoveVertical, footer: PanelBottom, textbox: Type, heading: Heading, button: RectangleHorizontal, badge: Tag, quote: Quote, list: List, columns: Columns2, divider: Minus, element: Smile, elementRow: Shapes, elementScatter: Sparkle };

function Item({ type, label, onAdd }: { type: string; label: string; onAdd: (t: string) => void }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: `new:${type}` });
  const Icon = ICONS[type] ?? LayoutGrid;
  return (
    <button ref={setNodeRef} {...attributes} {...listeners} onClick={() => onAdd(type)}
      className={`flex flex-col items-center gap-1.5 rounded-lg border border-border bg-background/60 p-3 text-xs text-muted-foreground transition hover:border-primary/60 hover:text-foreground ${isDragging ? 'opacity-40' : ''}`}>
      <Icon size={18} />{label}
    </button>
  );
}

export default function Palette({ onAdd }: { onAdd: (t: string) => void }) {
  const groups = [...new Set(BLOCKS.map(b => b.group))];
  return (
    <div className="space-y-5 p-4">
      <p className="text-xs text-muted-foreground">Drag anything onto the page, or click to add it below the selected block. Click any text on the page to type.</p>
      {groups.map(g => (
        <div key={g}>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{g}</h4>
          <div className="grid grid-cols-2 gap-2">
            {BLOCKS.filter(b => b.group === g).map(b => <Item key={b.type} type={b.type} label={b.label} onAdd={onAdd} />)}
          </div>
        </div>
      ))}
    </div>
  );
}
