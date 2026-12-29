import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const loadPreferences = signedInFn({
  method: 'GET',
  description: 'Loads saved user preferences (bookmarks, usage, theme)',
})
  .validator(z.object({}))
  .handler(async ({ context }): Promise<any> => {
    const { records } = await zite.userPreferences.findAll({
      filters: { owner: context.user.id },
    });
    const get = (key: string) => records.find(r => r.preferenceKey === key)?.data;
    return {
      bookmarks: JSON.parse(get('bookmarks') || '[]'),
      usageMap: JSON.parse(get('usageMap') || '{}'),
      themeConfig: JSON.parse(get('themeConfig') || 'null'),
      username: get('username') || null,
    };
  });
