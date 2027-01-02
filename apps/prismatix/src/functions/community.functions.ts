import { z } from 'zod/v3';
import { publicFn, signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const listCommunity = publicFn({ method: 'GET', description: 'Lists recent Prismatix community discussions and feature suggestions' })
  .handler(async () => {
    const [posts, ideas] = await Promise.all([
      zite.communityMessages.findAll({ sort: [{ field: 'postedAt', direction: 'desc' }], limit: 100, fields: ['message','username','topic','author','likes','postedAt'] }),
      zite.suggestions.findAll({ sort: [{ field: 'submittedAt', direction: 'desc' }], limit: 100, fields: ['title','body','username','author','status','submittedAt'] }),
    ]);
    return {
      posts: posts.records.map(r => ({ id:r.id, message:r.message||'', username:r.username||'Prismatix creator', topic:r.topic||'General', likes:r.likes||0, postedAt:r.postedAt||'' })),
      ideas: ideas.records.map(r => ({ id:r.id, title:r.title||'', body:r.body||'', username:r.username||'Prismatix creator', status:r.status||'New', submittedAt:r.submittedAt||'' })),
    };
  });

export const postCommunityMessage = signedInFn({ method: 'POST', description: 'Posts a message to the Prismatix community discussion' })
  .validator(z.object({ message:z.string().trim().min(2).max(1200), topic:z.enum(['General','Showcase feedback','Collaboration','Help & tips']) }))
  .handler(async ({data,context}) => {
    await zite.communityMessages.create({record:{message:data.message,username:context.user.name||context.user.firstName||'Prismatix creator',topic:data.topic,author:context.user.id,isAdmin:false,likes:0}});
    return {ok:true};
  });

export const suggestCommunityFeature = signedInFn({ method: 'POST', description: 'Submits a feature suggestion for Prismatix' })
  .validator(z.object({ title:z.string().trim().min(3).max(100), body:z.string().trim().min(5).max(1200) }))
  .handler(async ({data,context}) => {
    await zite.suggestions.create({record:{title:data.title,body:data.body,username:context.user.name||context.user.firstName||'Prismatix creator',author:context.user.id,status:'New'}});
    return {ok:true};
  });
