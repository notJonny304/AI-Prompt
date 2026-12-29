import { Popover, PopoverContent, PopoverTrigger } from '@project/components/ui/popover';
import ElementPicker from '../studio/ElementPicker';

/** Picks a built-in graphic element (stored as an SVG data URL). */
export default function ElementField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <Popover><PopoverTrigger asChild>
        <button className="flex w-full items-center gap-3 rounded-lg border border-border p-2 text-left text-sm hover:bg-accent">
          {value ? <img src={value} alt="" className="h-10 w-10 object-contain" /> : <span className="h-10 w-10 rounded bg-muted" />}<span>Choose element…</span>
        </button></PopoverTrigger>
        <PopoverContent className="w-[360px] p-2" align="start"><ElementPicker onPick={(_, src) => onChange(src)} /></PopoverContent></Popover>
    </div>
  );
}
