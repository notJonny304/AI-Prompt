import { useNavigate, useSearch } from '@tanstack/react-router';
import Viewer from '../components/Viewer';
import ProjectVersionHistory from '../components/ProjectVersionHistory';
import { dataKey, drive, loadData } from '../lib/drive';

/** Opens a template website saved in the drive, with edits saved back to it. */
export default function SiteProject() {
  const search = useSearch({ strict: false }) as { p?: string }; const nav = useNavigate(); const id = search.p ?? '';
  const d = loadData<{ title: string; html: string; origin?: string }>(id);
  const name = drive.list().find(p => p.id === id)?.name ?? d?.title ?? 'Website';
  if (!d) return <p className="p-10 text-center text-muted-foreground">This website isn't in your drive anymore.</p>;
  return <><div className="mx-auto flex max-w-7xl justify-end px-4 pt-3 sm:px-6"><ProjectVersionHistory projectId={id} /></div><Viewer key={id} name={name} html={d.html} onClose={() => nav({ to: '/studio' })}
    onSave={html => { localStorage.setItem(dataKey(id), JSON.stringify({ ...d, html })); if (d.origin) localStorage.setItem(d.origin, html); drive.touch(id); }} /></>;
}
