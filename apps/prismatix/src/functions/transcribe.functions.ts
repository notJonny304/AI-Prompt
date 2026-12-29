import { z } from 'zod/v3';
import { publicFn, ZiteError } from 'zitejs/start';
import { integrations } from 'zitejs/integrations';
import { GoogleGenerativeAI } from '@google/generative-ai';

export const transcribe = publicFn({
  method: 'POST',
  description: 'Transcribes a video or audio file into timed caption lines with Gemini',
})
  .validator(z.object({ url: z.string().url(), mime: z.string().optional() }))
  .handler(async ({ data: input }) => {
    const res = await fetch(input.url);
    if (!res.ok) throw new ZiteError({ code: 'BAD_REQUEST', message: 'Could not read file', userFacingMessage: 'Could not read that file.' });
    const buf = new Uint8Array(await res.arrayBuffer());
    if (buf.length > 19_000_000) throw new ZiteError({ code: 'BAD_REQUEST', message: 'too large', userFacingMessage: 'This clip is too large to transcribe (max about 19 MB). Try a shorter clip.' });
    let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    const mime = input.mime || res.headers.get('content-type') || 'video/mp4';
    const { accessToken } = await integrations.get('gemini');
    const model = new GoogleGenerativeAI(accessToken).getGenerativeModel({ model: 'gemini-3.5-flash-lite', generationConfig: { responseMimeType: 'application/json' } });
    const out = await model.generateContent([
      { inlineData: { mimeType: mime, data: btoa(bin) } },
      'Transcribe all speech in this media as subtitles. Return JSON: {"captions":[{"start":seconds,"end":seconds,"text":"..."}]}. Keep each caption under 8 words, timed precisely to the speech. If there is no speech, return {"captions":[]}.',
    ]);
    const parsed = JSON.parse(out.response.text().replace(/^```(?:json)?\s*|\s*```$/g, ''));
    const captions = (parsed.captions ?? []).filter((c: { text?: string }) => c.text?.trim()).map((c: { start: number; end: number; text: string }) => ({ start: +c.start || 0, end: +c.end || (+c.start || 0) + 2, text: String(c.text).trim() }));
    return { captions };
  });
