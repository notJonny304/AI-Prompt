import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const recordBookmark = signedInFn({
  method: 'POST',
  description: 'Records or removes a tool bookmark for the signed-in user',
})
  .validator(z.object({
    toolId: z.string(),
    action: z.enum(['add', 'remove']),
  }))
  .handler(async ({ data: input, context }) => {
    if (input.action === 'add') {
      // Upsert — don't duplicate if already bookmarked
      await zite.toolBookmarks.bulkCreate({
        records: [{ toolId: input.toolId, user: context.user.id }],
        matchOn: ['toolId', 'user'],
      });
    } else {
      // Find and delete the bookmark
      const existing = await zite.toolBookmarks.findOne({
        filters: { toolId: input.toolId, user: context.user.id },
      });
      if (existing) {
        await zite.toolBookmarks.delete({ id: existing.id });
      }
    }
    return { success: true };
  });
