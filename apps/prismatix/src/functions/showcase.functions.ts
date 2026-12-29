import { z } from 'zod';
import { publicFn, signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';

const TABLE = zite.showcaseWorks;
const view = (r: any, userId?: string) => {let likedIds:string[]=[];try{likedIds=JSON.parse(r.likedUserIds||'[]')}catch{};return { id:r.id,title:r.title||'Untitled project',description:r.description||'',kind:r.projectType||'Other',data:r.projectData||'',previewUrl:r.previewUrl||'',creator:r.creatorName||'Prismatix creator',likes:r.likes||0,tags:r.tags||'',createdAt:r.createdAt||'',liked:!!userId&&likedIds.includes(userId),published:!!r.published };};

export const listShowcase = publicFn({method:'GET',description:'Lists published Prismatix Showcase projects'})
 .handler(async({context})=>{const {records}=await TABLE.findAll({filters:{published:true},sort:[{field:'likes',direction:'desc'}],limit:200,fields:['title','description','projectType','projectData','previewUrl','creatorName','likes','likedUserIds','tags','published','createdAt']});return records.map(r=>view(r,context.user?.id));});

export const publishShowcase = signedInFn({method:'POST',description:'Publishes a creator project to Prismatix Showcase'})
 .validator(z.object({title:z.string().min(1).max(100),description:z.string().max(1000),kind:z.enum(['Website','Animation','Slides','Video','Poster','Illustration','3D','Other']),data:z.string().max(180000),previewUrl:z.string().url().optional().or(z.literal('')),tags:z.string().max(250)}))
 .handler(async({data,context})=>{const r=await TABLE.create({record:{title:data.title,description:data.description,projectType:data.kind,projectData:data.data,previewUrl:data.previewUrl||null,creatorName:context.user.name||context.user.firstName||'Prismatix creator',likes:0,likedUserIds:'[]',tags:data.tags,published:true}});return {id:r.id};});

export const likeShowcase = signedInFn({method:'POST',description:'Likes or unlikes a Showcase project'})
 .validator(z.object({id:z.string()}))
 .handler(async({data,context})=>{const r=await TABLE.findOne({id:data.id});if(!r||!r.published)throw new ZiteError('NOT_FOUND','This Showcase project is no longer available.');let ids:string[]=[];try{ids=JSON.parse(r.likedUserIds||'[]')}catch{};const had=ids.includes(context.user.id);ids=had?ids.filter(x=>x!==context.user.id):[...ids,context.user.id];await TABLE.update({id:r.id,record:{likedUserIds:JSON.stringify(ids),likes:ids.length}});return {liked:!had,likes:ids.length};});
