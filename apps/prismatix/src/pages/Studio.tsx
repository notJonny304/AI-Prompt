import { Link, useNavigate } from '@tanstack/react-router';
import Drive from '../components/Drive';
import { drive, KINDS, loadData, useDrive, type Kind, type Project } from '../lib/drive';
import { motion } from 'framer-motion';
import { PenTool, Presentation, Image as ImageIcon, Clapperboard, FileText, LayoutDashboard, Sparkles, ArrowRight, Palette, Type, Box, Wand2, ScanEye, Shapes, Layers, ImagePlus, SwatchBook, Brush, Bone, Images, FolderOpen } from 'lucide-react';

const STUDIOS = [
  { to: '/studio/whiteboard', icon: PenTool, name: 'Whiteboard', desc: 'An infinite canvas for ideas. Sticky notes, shapes, images, text and freehand drawing.', grad: 'from-cyan-400/30 to-sky-600/10', kind: 'whiteboard' as Kind | null },
  { to: '/studio/slides', icon: Presentation, name: 'Slides', desc: 'Presentations with layouts, themes, gradients, animations, transitions, speaker notes and PDF export.', grad: 'from-amber-400/30 to-orange-600/10', kind: 'slides' as Kind | null },
  { to: '/studio/poster', icon: ImageIcon, name: 'Poster & Graphics', desc: 'Create posters, social graphics, thumbnails, banners and invitations with editable layers, shapes, text effects and templates.', grad: 'from-fuchsia-400/30 to-pink-600/10', kind: 'poster' as Kind | null },
  { to: '/studio/video', icon: Clapperboard, name: 'Video', desc: 'Build videos frame by frame with animated text, color grades, shades and transitions, then export.', grad: 'from-emerald-400/30 to-teal-600/10', kind: 'video' as Kind | null },
  { to: '/studio/docs', icon: FileText, name: 'Docs', desc: 'Write documents with slash commands, AI rewriting, checklists, tables, outline, find & replace, paper styles and Word/PDF export.', grad: 'from-blue-400/30 to-indigo-600/10', kind: null as Kind | null },
];
const DESIGN_TOOLS = [
  { id: 'ai-image', name: 'AI Image Generator', desc: 'Generate original images with style and aspect-ratio controls.', icon: ImagePlus, group: 'AI creation' },
  { id: 'ai-brand', name: 'Brand Kit Studio', desc: 'Develop brand direction, colors, typography and visual rules.', icon: SwatchBook, group: 'Brand system' },
  { id: 'ai-svg', name: 'AI SVG Illustrator', desc: 'Create editable vector illustrations from a text brief.', icon: Shapes, group: 'AI creation' },
  { id: 'ai-critic', name: 'Design Critic', desc: 'Get feedback on hierarchy, typography, color and accessibility.', icon: ScanEye, group: 'Design review' },
  { id: 'ai-director', name: 'AI Creative Director', desc: 'Plan a full creative project, art direction, asset list and production workflow.', icon: Sparkles, group: 'Creative planning' },
  { id: 'vector-workshop', name: 'Vector Workshop', desc: 'Create editable shape-and-type compositions and export SVG or PNG.', icon: Shapes, group: 'Illustration' },
  { id: 'reference-board', name: 'Reference Board', desc: 'Collect visual inspiration, sketches and notes in a reusable moodboard.', icon: ImagePlus, group: 'Workflow' },
  { id: 'paint-studio', name: 'Digital Painting Studio', desc: 'Paint with pressure-aware brushes, stabilizer, opacity and undo/redo.', icon: Brush, group: 'Illustration' },
  { id: 'rig-studio', name: '2D Character Rigging', desc: 'Build a bone skeleton, pose joints, set keyframes and export rig data.', icon: Bone, group: 'Animation' },
  { id: 'batch-images', name: 'Batch Image Processor', desc: 'Resize and convert multiple images locally in one workflow.', icon: Images, group: 'Workflow' },
  { id: 'modeler', name: '3D Modeler', desc: 'Build 3D scenes, customize materials and animate objects.', icon: Box, group: '3D & mockups' },
  { id: 'fonts', name: 'Font Preview', desc: 'Compare typefaces and find a typography direction.', icon: Type, group: 'Typography' },
  { id: 'palette', name: 'Color Palette Generator', desc: 'Create and explore coordinated color palettes.', icon: Palette, group: 'Color' },
  { id: 'generative', name: 'Generative Art', desc: 'Make original patterns, flow fields and abstract artwork.', icon: Wand2, group: 'Creative effects' },
  { id: 'wireframe', name: 'Wireframe & Prototype', desc: 'Sketch interfaces, connect screens and test a clickable flow.', icon: Layers, group: 'UI & prototyping' },
];
const MORE = [
  { to: '/builder', search: { new: '1' }, icon: LayoutDashboard, name: 'New website' },
  { to: '/ai', search: {}, icon: Sparkles, name: 'AI Website Designer' },
] as const;

export default function Studio() {
  const nav = useNavigate();
  const projects = useDrive().sort((a, b) => b.updated - a.updated);
  const open = (s: (typeof STUDIOS)[number]) => nav({ href: s.kind ? `${s.to}?p=${drive.create(s.kind).id}` : s.to });
  const openProject = (p: Project) => {
    if (p.kind === 'tool') { const d = loadData<{ toolId?: string }>(p.id); void nav({ href: '/tools/' + (d?.toolId ?? 'interior-3d') + '?p=' + p.id }); }
    else if (p.kind === 'animation') void nav({ href: '/tools/animator?p=' + p.id });
    else if (p.kind === 'frame-animation') void nav({ href: '/tools/frame-animator?p=' + p.id });
    else void nav({ href: KINDS[p.kind].path + '?p=' + p.id });
  };
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <p className="text-xs font-semibold uppercase tracking-[.2em] text-primary">Prismatix Creative Suite</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-5xl">What are you making today?</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">A connected workspace for graphics, presentations, video, documents and AI-assisted design. Start a project or open a specialist tool below. Projects save to your Prismatix Drive.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {STUDIOS.map((s, i) => (
          <motion.div key={s.to} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .06 }}>
            <button onClick={() => open(s)} className="group relative flex h-full w-full flex-col text-left overflow-hidden rounded-2xl border border-border bg-card/60 p-6 backdrop-blur transition hover:-translate-y-1 hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/10">
              <div className={`pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gradient-to-br ${s.grad} blur-2xl transition group-hover:scale-125`} />
              <s.icon className="relative text-primary" size={28} />
              <h2 className="relative mt-4 text-xl font-semibold">{s.name}</h2>
              <p className="relative mt-1.5 flex-1 text-sm text-muted-foreground">{s.desc}</p>
              <span className="relative mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary">{s.kind ? `New ${s.name.toLowerCase()}` : 'Open'} <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span>
            </button>
          </motion.div>
        ))}
      </div>
      <div className="mt-6 flex flex-wrap gap-2">{MORE.map(m => (
        <Link key={m.to} to={m.to} search={m.search} className="inline-flex items-center gap-2 rounded-xl border border-border bg-card/40 px-4 py-2.5 text-sm hover:border-primary/50"><m.icon size={16} className="text-primary" /> {m.name}</Link>
      ))}</div>
      <section className="mt-10">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-primary">Continue creating</p><h2 className="mt-1 text-2xl font-bold">Your Studio projects</h2><p className="mt-1 text-sm text-muted-foreground">Jump straight back into any saved project.</p></div><span className="text-xs text-muted-foreground">{projects.length} saved</span></div>
        {projects.length ? <div className="flex gap-2 overflow-x-auto pb-2">{projects.slice(0, 12).map(p => <button key={p.id} onClick={() => openProject(p)} className="flex min-w-[190px] max-w-[230px] items-center gap-2 rounded-xl border border-border bg-card/60 px-3 py-3 text-left transition hover:border-primary/60 hover:bg-accent"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><FolderOpen size={17}/></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{p.name}</span><span className="block truncate text-[11px] text-muted-foreground">{KINDS[p.kind].label}</span></span><ArrowRight size={14} className="shrink-0 text-primary"/></button>)}</div> : <p className="rounded-xl border border-dashed border-border p-5 text-sm text-muted-foreground">Your saved projects will appear here for one-tap access.</p>}
      </section>
      <section className="mt-12">
        <div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[.18em] text-primary">Specialist tools</p><h2 className="mt-1 text-2xl font-bold">Design toolkit</h2><p className="mt-1 text-sm text-muted-foreground">Focused tools that complement the main Studio editors.</p></div><Link to="/tools" className="shrink-0 text-sm font-medium text-primary hover:underline">All tools <ArrowRight className="ml-1 inline" size={14} /></Link></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DESIGN_TOOLS.map((t, i) => <motion.div key={t.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .035 }}>
            <Link to="/tools/$id" params={{ id: t.id }} className="group flex h-full gap-3 rounded-xl border border-border bg-card/50 p-4 transition hover:border-primary/50 hover:bg-accent/40">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><t.icon size={19} /></span>
              <span className="min-w-0"><span className="block text-sm font-semibold group-hover:text-primary">{t.name}</span><span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{t.desc}</span><span className="mt-2 block text-[10px] uppercase tracking-wider text-muted-foreground">{t.group}</span></span>
            </Link>
          </motion.div>)}
        </div>
      </section>
      <Drive />
    </div>
  );
}
