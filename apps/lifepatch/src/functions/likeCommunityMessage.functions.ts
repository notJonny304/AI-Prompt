import { z } from 'zod/v3';
import { publicFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const likeCommunityMessage = publicFn({
  method: 'POST',
  description: 'Likes a community message',
})
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data: input }) => {
    const msg = await zite.communityMessages.findOne({ id: input.id });
    if (!msg) throw new Error('Message not found');
    const newLikes = (msg.likes || 0) + 1;
    await zite.communityMessages.update({ id: input.id, record: { likes: newLikes } });
    return { likes: newLikes };
  });
