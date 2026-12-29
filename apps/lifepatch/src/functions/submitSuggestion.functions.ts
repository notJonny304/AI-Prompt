import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const submitSuggestion = signedInFn({
  method: 'POST',
  description: 'Submits a suggestion from a signed-in user',
})
  .validator(z.object({
    title: z.string().min(1).max(200),
    body: z.string().max(2000).optional(),
    username: z.string().max(50).optional(),
  }))
  .handler(async ({ data: input, context }) => {
    const record = await zite.suggestions.create({
      record: {
        title: input.title,
        body: input.body || null,
        username: input.username || null,
        author: context.user.id,
        status: 'New',
      },
    });
    return { id: record.id };
  });
