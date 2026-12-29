import { z } from 'zod/v3';
import { publicFn } from 'zitejs/start';
import { integrations } from 'zitejs/integrations';
import { generateFreeImage } from '../lib/freeImage';

const MODELS = ['gemini-2.5-flash-image', 'gemini-3.1-flash-lite-image', 'gemini-nano-banana-3'];

async function geminiImage(prompt: string, aspect?: string) {
  const { accessToken } = await integrations.get('gemini');
  const text = `Generate an image. ${aspect ? `Aspect ratio ${aspect}. ` : ''}${prompt}`;
  let last = '';
  for (const model of MODELS) {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': accessToken },
      body: JSON.stringify({
        contents: [{ parts: [{ text }] }],
        generationConfig: { responseModalities: ['IMAGE'], imageConfig: aspect ? { aspectRatio: aspect } : undefined },
      }),
    });
    const data: any = await res.json().catch(() => ({}));
    if (res.status === 429) { last = 'Gemini image quota is used up on the free plan.'; continue; }
    if (!res.ok) { last = data?.error?.message || res.statusText; continue; }
    const parts: any[] = data?.candidates?.[0]?.content?.parts ?? [];
    const images = parts.filter(p => p.inlineData?.data).map(p => `data:${p.inlineData.mimeType || 'image/png'};base64,${p.inlineData.data}`);
    if (images.length) return { images, note: 'Generated with Gemini' };
    last = parts.map(p => p.text).filter(Boolean).join(' ') || 'Gemini returned no image.';
  }
  throw new Error(last || 'Gemini image generation failed.');
}

export const aiGenerateImage = publicFn({
  method: 'POST',
  description: 'Generates an image from a text description',
})
  .validator(z.object({ prompt: z.string(), style: z.string().optional(), aspect: z.string().optional() }))
  .handler(async ({ data: input }) => {
    try {
      return await generateFreeImage(input);
    } catch (freeErr) {
      try {
        const stylePart = input.style && input.style !== 'Any' ? `${input.style} style, ` : '';
        return await geminiImage(`${stylePart}${input.prompt.trim()}`, input.aspect);
      } catch (geminiErr) {
        const freeMsg = freeErr instanceof Error ? freeErr.message : '';
        const gemMsg = geminiErr instanceof Error ? geminiErr.message : '';
        if (/quota/i.test(gemMsg) && freeMsg) throw new Error(freeMsg);
        throw new Error(gemMsg || freeMsg || 'Image generation failed. Try again in a moment.');
      }
    }
  });
