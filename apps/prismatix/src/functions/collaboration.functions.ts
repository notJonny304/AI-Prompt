import Ably from 'ably';
import { signedInFn, ZiteError } from 'zitejs/start';
import { z } from 'zod/v3';
import { zite } from 'zitejs/db';

export const collaborationToken = signedInFn({ method: 'POST', description: 'Creates a short-lived Ably token for an authenticated Prismatix collaborator' })
  .validator(z.object({ projectKey: z.string().min(4).max(60) }))
  .handler(async ({ data, context }) => {
    const row = await zite.prismatixProjects.findOne({ filters: { projectKey: data.projectKey }, fields: ['owner', 'members', 'shareCode', 'deleted'] });
    const owners = [row?.owner ?? []].flat() as string[];
    let members: string[] = [];
    try { members = JSON.parse(row?.members || '[]'); } catch { members = []; }
    if (!row || row.deleted || !row.shareCode || (!owners.includes(context.user.id) && !members.includes(context.user.id))) {
      throw new ZiteError('FORBIDDEN', 'You do not have access to this shared canvas.');
    }
    const key = process.env.ZITE_ABLYAPIKEY;
    if (!key) throw new ZiteError('Prismatix collaboration is not configured yet.', 'INTERNAL_ERROR');
    const client = new Ably.Rest({ key });
    try {
      return await client.auth.createTokenRequest({
        clientId: context.user.id,
        capability: {
          [`prismatix:canvas:${data.projectKey}`]: ['publish', 'subscribe', 'presence']
        },
        ttl: 60 * 60 * 1000
      });
    } catch {
      throw new ZiteError('Could not authorize this collaboration session.', 'INTERNAL_ERROR');
    }
  });
