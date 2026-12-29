import { useUpload } from 'zitejs/upload';
import { toast } from 'sonner';
import { Upload, X } from 'lucide-react';

export function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block space-y-1.5"><span className="text-xs text-muted-foreground">{label}</span>{children}</label>;
}

export function ColorField({ label, value, onChange, onClear }: { label: string; value?: string; onChange: (v: string) => void; onClear?: () => void }) {
  return (
    <Row label={label}>
      <div className="flex items-center gap-2">
        <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-border" style={{ background: value || 'repeating-conic-gradient(#333 0 25%,#222 0 50%) 0 0/10px 10px' }}>
          <input type="color" value={value || '#000000'} onChange={e => onChange(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
        </span>
        <input value={value ?? ''} placeholder="Theme default" onChange={e => onChange(e.target.value)} className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-background px-2 font-mono text-xs" />
        {onClear && value && <button onClick={onClear} className="rounded p-1 text-muted-foreground hover:text-foreground" aria-label="Reset"><X size={14} /></button>}
      </div>
    </Row>
  );
}

export function RangeField({ label, value, min, max, step = 1, unit = '', onChange }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void }) {
  return (
    <Row label={`${label}: ${value}${unit}`}>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)} className="w-full accent-[hsl(var(--primary))]" />
    </Row>
  );
}

export function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const { upload, isUploading } = useUpload();
  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try { const { url } = await upload(f); onChange(url); toast.success('Image uploaded'); } catch { toast.error('Upload failed, try a smaller image'); }
  };
  return (
    <Row label={label}>
      {value && <img src={value} alt="" className="mb-2 h-24 w-full rounded-lg object-cover" />}
      <div className="flex gap-2">
        <input value={value} onChange={e => onChange(e.target.value)} placeholder="Paste image URL" className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-background px-2 text-xs" />
        <span className="relative inline-flex h-9 items-center gap-1 rounded-lg border border-border px-2 text-xs hover:bg-accent">
          <Upload size={13} />{isUploading ? '…' : 'Upload'}
          <input type="file" accept="image/*" disabled={isUploading} onChange={pick} className="absolute inset-0 cursor-pointer opacity-0" />
        </span>
      </div>
    </Row>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-lg border border-border p-0.5">
      {options.map(o => <button key={o} onClick={() => onChange(o)} className={`flex-1 rounded-md px-2 py-1 text-xs capitalize ${value === o ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}>{o}</button>)}
    </div>
  );
}
