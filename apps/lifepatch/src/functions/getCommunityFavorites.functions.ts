import { z } from 'zod/v3';
import { publicFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const getCommunityFavorites = publicFn({
  method: 'GET',
  description: 'Returns the top 8 most-bookmarked tools across all users',
})
  .validator(z.object({}))
  .handler(async () => {
    const result = await zite.sql({
      query: `
        SELECT "toolId", COUNT(DISTINCT "user"->>0) AS "bookmarkCount"
        FROM "ToolBookmarks"
        WHERE "toolId" IS NOT NULL
        GROUP BY "toolId"
        ORDER BY "bookmarkCount" DESC
        LIMIT 8
      `,
    });

    return {
      favorites: result.rows.map(r => ({
        toolId: String(r.toolId),
        bookmarkCount: Number(r.bookmarkCount),
      })),
    };
  });

export type GetCommunityFavoritesOutputType = Awaited<ReturnType<typeof getCommunityFavorites>>;
