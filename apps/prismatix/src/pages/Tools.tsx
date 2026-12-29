import { Suspense } from 'react';
import { Link, useParams } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { Skeleton } from '@project/components/ui/skeleton';
import { TOOLS } from '../lib/toolsList';
import { WipBadge } from '../components/tools/AiWip';

export default function Tools() {
  const { id } = useParams({ strict: false }) as { id?: string };
  const tool = TOOLS.find(t => t.id === id);
  if (tool) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Link to="/tools" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={16} /> All tools</Link>
        <h1 className="flex flex-wrap items-center gap-3 text-3xl font-semibold tracking-tight">{tool.name}{tool.wip && <WipBadge />}</h1>
        <p className="mb-6 mt-1 text-muted-foreground">{tool.desc}</p>
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
          <Suspense fallback={<Skeleton className="h-96 w-full" />}><tool.C /></Suspense>
        </div>
      </div>
    );
  }
  const groups = [...new Set(TOOLS.map(t => t.group))];
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-4xl font-semibold tracking-tight">Designer <span className="prism-text">tools</span></h1>
      <p className="mt-2 text-muted-foreground">Studios for 3D, motion, pixel art, music, particles and prototyping — plus live design utilities.</p>
      {groups.map(g => (
        <section key={g} className="mt-10">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{g}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.filter(t => t.group === g).map(t => (
              <Link key={t.id} to="/tools/$id" params={{ id: t.id }} className={`rounded-xl border bg-card/60 p-5 transition hover:border-primary/50 hover:bg-card ${t.wip ? 'border-dashed border-amber-400/30 opacity-80' : t.featured ? 'border-primary/30 bg-gradient-to-br from-primary/10 to-transparent' : 'border-border'}`}>
                <div className="flex flex-wrap items-center gap-2 font-medium">{t.name}{t.wip && <WipBadge />}</div>
                <div className="mt-1 text-sm text-muted-foreground">{t.desc}</div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
