import { z } from 'zod/v3';
import { publicFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const adminUpdateSuggestion = publicFn({
  method: 'POST',
  description: 'Updates a suggestion status from the admin panel',
})
  .validator(z.object({
    password: z.string(),
    id: z.string(),
    status: z.enum(['New', 'Reviewed', 'Accepted', 'Declined']),
  }))
  .handler(async ({ data: input }) => {
    if (input.password !== process.env.ZITE_ADMIN_PASSWORD) {
      throw new ZiteError({ code: 'UNAUTHORIZED', message: 'Invalid admin password' });
    }
    await zite.suggestions.update({ id: input.id, record: { status: input.status } });
    return { success: true };
  });
