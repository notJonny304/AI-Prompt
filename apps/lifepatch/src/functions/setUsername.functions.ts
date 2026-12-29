import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const setUsername = signedInFn({
  method: 'POST',
  description: 'Sets or updates the display username for the signed-in user',
})
  .validator(z.object({
    username: z.string().min(1).max(50),
  }))
  .handler(async ({ data: input, context }) => {
    await zite.userPreferences.bulkCreate({
      records: [{ preferenceKey: 'username', owner: context.user.id, data: input.username }],
      matchOn: ['preferenceKey', 'owner'],
    });
    return { success: true };
  });
