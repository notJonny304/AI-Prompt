import { Construction } from 'lucide-react';

const INFO: Record<string, { title: string; points: string[] }> = {
  image: { title: 'AI Image Generator', points: ['Describe a picture in plain words and get an image back', 'Style presets: photo, 3D render, illustration, pixel art', 'Send results straight into the builder or visual editor'] },
  bgremove: { title: 'AI Background Remover', points: ['Drop in a photo and cut out the subject automatically', 'Swap in a solid color, gradient or new scene', 'Download as a transparent PNG'] },
  video: { title: 'AI Video Generator', points: ['Turn a prompt or a still image into a short clip', 'Loopable hero videos for websites', 'Export as MP4 or WebM'] },
};

export function WipBadge() {
  return <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300"><Construction size={11} /> Work in Progress</span>;
}

export default function AiWip({ kind }: { kind: keyof typeof INFO }) {
  const i = INFO[kind];
  return (
    <div className="mx-auto max-w-xl py-10 text-center">
      <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl border border-amber-400/40 bg-amber-400/10 text-amber-300"><Construction size={30} /></div>
      <WipBadge />
      <h2 className="mt-4 text-2xl font-semibold">{i.title} is a Work in Progress</h2>
      <p className="mt-2 text-muted-foreground">This tool isn't available yet. It's still being built and can't generate anything right now.</p>
      <div className="mt-6 rounded-xl border border-dashed border-border p-5 text-left">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Planned features</div>
        <ul className="space-y-1.5 text-sm">{i.points.map(p => <li key={p} className="flex gap-2"><span className="text-amber-300">◆</span>{p}</li>)}</ul>
      </div>
    </div>
  );
}
