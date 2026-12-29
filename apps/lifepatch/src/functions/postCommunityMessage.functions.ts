import { z } from 'zod/v3';
import { publicFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const postCommunityMessage = publicFn({
  method: 'POST',
  description: 'Posts a message to the community chat',
})
  .validator(z.object({
    message: z.string().min(1).max(2000),
    username: z.string().min(1).max(50),
    topic: z.string().min(1),
    adminPassword: z.string().optional(),
  }))
  .handler(async ({ data: input, context }) => {
    const isAdmin = !!input.adminPassword && input.adminPassword === process.env.ZITE_ADMIN_PASSWORD;
    const record = await zite.communityMessages.create({
      record: {
        message: input.message,
        username: input.username,
        topic: input.topic,
        author: context.user?.id ?? null,
        isAdmin: isAdmin,
        likes: 0,
      },
    });
    return { id: record.id, isAdmin };
  });
