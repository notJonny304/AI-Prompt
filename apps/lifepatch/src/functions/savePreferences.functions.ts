import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const savePreferences = signedInFn({
  method: 'POST',
  description: 'Saves user preferences (bookmarks, usage, theme)',
})
  .validator(z.object({
    bookmarks: z.array(z.string()).optional(),
    usageMap: z.record(z.number()).optional(),
    themeConfig: z.any().optional(),
  }))
  .handler(async ({ data: input, context }) => {
    const entries: { key: string; value: string }[] = [];
    if (input.bookmarks !== undefined) entries.push({ key: 'bookmarks', value: JSON.stringify(input.bookmarks) });
    if (input.usageMap !== undefined) entries.push({ key: 'usageMap', value: JSON.stringify(input.usageMap) });
    if (input.themeConfig !== undefined) entries.push({ key: 'themeConfig', value: JSON.stringify(input.themeConfig) });

    for (const { key, value } of entries) {
      await zite.userPreferences.bulkCreate({
        records: [{ preferenceKey: key, owner: context.user.id, data: value }],
        matchOn: ['preferenceKey', 'owner'],
      });
    }

    return { success: true };
  });
