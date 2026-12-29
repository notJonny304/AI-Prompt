import { z } from 'zod/v3';
import { publicFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const getCommunityMessages = publicFn({
  method: 'GET',
  description: 'Lists community messages for a topic',
})
  .validator(z.object({
    topic: z.string().min(1),
  }))
  .handler(async ({ data: input }) => {
    const { records } = await zite.communityMessages.findAll({
      filters: { topic: input.topic },
      limit: 200,
    });
    const sorted = records.sort((a, b) => {
      const da = a.postedAt ? new Date(a.postedAt).getTime() : 0;
      const db = b.postedAt ? new Date(b.postedAt).getTime() : 0;
      return da - db;
    });
    return {
      messages: sorted.map(m => ({
        id: m.id,
        message: m.message || '',
        username: m.username || 'Anonymous',
        topic: m.topic || '',
        isAdmin: m.isAdmin || false,
        likes: m.likes || 0,
        postedAt: m.postedAt || null,
      })),
    };
  });

export type GetCommunityMessagesOutputType = Awaited<ReturnType<typeof getCommunityMessages>>;
