import { z } from 'zod/v3';
import { signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';

const META = ['projectKey', 'owner', 'kind', 'name', 'shareCode', 'members', 'rev', 'deleted'] as const;
const KIND = z.enum(['slides', 'poster', 'video', 'whiteboard', 'website', 'site', 'animation', 'frame-animation', 'tool', 'doc', 'canvas']);
const KEY = z.string().min(4).max(60);
const MAX = 1_000_000;
type Row = { id: string; projectKey?: string; owner?: string | string[]; kind?: string; name?: string; data?: string; shareCode?: string; members?: string; rev?: string; deleted?: boolean };

const ids = (v: unknown) => [v ?? []].flat() as string[];
const members = (r: Row): string[] => { try { return JSON.parse(r.members || '[]'); } catch { return []; } };
const isOwner = (r: Row, u: string) => ids(r.owner).includes(u);
const canUse = (r: Row, u: string) => !r.deleted && (isOwner(r, u) || members(r).includes(u));
const rand = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
const meta = (r: Row, u: string) => ({ key: r.projectKey!, kind: r.kind!, name: r.name ?? '', rev: r.rev ?? '', deleted: !!r.deleted, owner: isOwner(r, u), code: r.shareCode || '', shared: !!r.shareCode });

async function byKey(key: string) {
  return (await zite.prismatixProjects.findOne({ filters: { projectKey: key } })) as Row | undefined;
}
async function mine(key: string, userId: string) {
  const r = await byKey(key);
  if (!r || !canUse(r, userId)) throw new ZiteError('NOT_FOUND', 'Project not found');
  return r;
}

export const cloudList = signedInFn({ method: 'GET', description: 'Lists the projects the signed-in user owns or has joined' })
  .handler(async ({ context }) => {
    const u = context.user.id;
    const [own, joined] = await Promise.all([
      zite.prismatixProjects.findAll({ filters: { owner: u }, fields: [...META], limit: 2000 }),
      zite.prismatixProjects.findAll({ filters: { members: { contains: u } }, fields: [...META], limit: 2000 }),
    ]);
    const rows = new Map([...own.records, ...joined.records].map(r => [r.id, r as Row]));
    return [...rows.values()].filter(r => canUse(r, u) || (r.deleted && isOwner(r, u))).map(r => meta(r, u));
  });

export const cloudPull = signedInFn({ method: 'GET', description: 'Returns one project if it changed since the given revision' })
  .validator(z.object({ key: KEY, rev: z.string().optional() }))
  .handler(async ({ data, context }) => {
    const r = await mine(data.key, context.user.id);
    if (data.rev && data.rev === r.rev) return null;
    return { ...meta(r, context.user.id), data: r.data ?? '' };
  });

export const cloudPush = signedInFn({ method: 'POST', description: 'Saves a project to the signed-in user\'s cloud drive' })
  .validator(z.object({ key: KEY, kind: KIND, name: z.string().max(200), data: z.string().max(MAX), baseRev: z.string().optional() }))
  .handler(async ({ data, context }) => {
    const u = context.user.id;
    const r = await byKey(data.key);
    const rev = rand(12);
    const record = { name: data.name, data: data.data, rev, updatedMs: Date.now() };
    if (!r) {
      await zite.prismatixProjects.create({ record: { ...record, projectKey: data.key, owner: u, kind: data.kind, shareCode: '', members: '[]', deleted: false } });
      return { ok: true as const, rev };
    }
    if (!canUse(r, u)) throw new ZiteError('FORBIDDEN', 'You no longer have access to this project');
    const clash = () => mine(data.key, u).then(x => ({ ok: false as const, rev: x.rev ?? '', data: x.data ?? '' }));
    if (r.rev !== data.baseRev) return clash();
    await zite.prismatixProjects.update({ id: r.id, record });
    // Two saves can land together; only the one that stuck counts as saved.
    const after = await zite.prismatixProjects.findOne({ id: r.id, fields: ['rev'] });
    return after?.rev === rev ? { ok: true as const, rev } : clash();
  });

export const cloudRemove = signedInFn({ method: 'POST', description: 'Deletes a project you own, or leaves one shared with you' })
  .validator(z.object({ key: KEY }))
  .handler(async ({ data, context }) => {
    const u = context.user.id;
    const r = await byKey(data.key);
    if (!r || !canUse(r, u)) return { ok: true };
    const record = isOwner(r, u) ? { deleted: true, data: '', shareCode: '', members: '[]' } : { members: JSON.stringify(members(r).filter(m => m !== u)) };
    await zite.prismatixProjects.update({ id: r.id, record });
    return { ok: true };
  });

export const cloudShare = signedInFn({ method: 'POST', description: 'Creates or turns off the invite code for a project you own' })
  .validator(z.object({ key: KEY, on: z.boolean() }))
  .handler(async ({ data, context }) => {
    const r = await mine(data.key, context.user.id);
    if (!isOwner(r, context.user.id)) throw new ZiteError('FORBIDDEN', 'Only the owner can manage sharing');
    if (r.kind === 'site') throw new ZiteError('BAD_REQUEST', 'Template sites can\'t be shared');
    const code = data.on ? r.shareCode || rand(10) : '';
    await zite.prismatixProjects.update({ id: r.id, record: data.on ? { shareCode: code } : { shareCode: '', members: '[]' } });
    return { code };
  });

export const cloudJoin = signedInFn({ method: 'POST', description: 'Joins a project using its invite code' })
  .validator(z.object({ code: z.string().min(6).max(20) }))
  .handler(async ({ data, context }) => {
    const u = context.user.id;
    const code = data.code.toUpperCase().replace(/[^A-Z0-9]/g, '');
    const r = code ? ((await zite.prismatixProjects.findOne({ filters: { shareCode: code } })) as Row | undefined) : undefined;
    if (!r || r.deleted) throw new ZiteError('NOT_FOUND', 'That code doesn\'t match a shared project');
    if (!canUse(r, u)) await zite.prismatixProjects.update({ id: r.id, record: { members: JSON.stringify([...members(r), u]) } });
    return { ...meta(r, u), data: r.data ?? '' };
  });
