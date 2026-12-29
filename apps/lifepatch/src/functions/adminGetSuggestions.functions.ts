import { z } from 'zod/v3';
import { publicFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const adminGetSuggestions = publicFn({
  method: 'POST',
  description: 'Lists all suggestions for the admin panel (password-protected)',
})
  .validator(z.object({
    password: z.string(),
  }))
  .handler(async ({ data: input }) => {
    if (input.password !== process.env.ZITE_ADMIN_PASSWORD) {
      throw new ZiteError({ code: 'UNAUTHORIZED', message: 'Invalid admin password' });
    }

    const { records } = await zite.suggestions.findAll({
      limit: 500,
    });

    // Sort newest first
    const sorted = records.sort((a, b) => {
      const da = a.submittedAt ? new Date(a.submittedAt).getTime() : 0;
      const db = b.submittedAt ? new Date(b.submittedAt).getTime() : 0;
      return db - da;
    });

    return {
      suggestions: sorted.map(s => ({
        id: s.id,
        title: s.title || '',
        body: s.body || null,
        username: s.username || null,
        status: s.status || null,
        submittedAt: s.submittedAt || null,
      })),
    };
  });

export type AdminGetSuggestionsOutputType = Awaited<ReturnType<typeof adminGetSuggestions>>;
