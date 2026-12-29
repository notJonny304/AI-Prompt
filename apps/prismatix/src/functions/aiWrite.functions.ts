import { z } from 'zod/v3';
import { publicFn } from 'zitejs/start';
import { integrations } from 'zitejs/integrations';
import { GoogleGenerativeAI } from '@google/generative-ai';

const TASKS: Record<string, string> = {
  improve: 'Improve the writing: clearer, more vivid, same meaning and language.',
  shorter: 'Make it noticeably shorter while keeping the key points.',
  longer: 'Expand it with more useful detail, in the same voice.',
  fix: 'Fix spelling, grammar and punctuation only. Change nothing else.',
  formal: 'Rewrite in a professional, formal tone.',
  casual: 'Rewrite in a friendly, casual tone.',
  summarize: 'Summarize it as a short paragraph followed by 3-5 bullet points.',
  bullets: 'Turn it into a well-organised bulleted list.',
  continue: 'Continue writing naturally from where the text ends. Return only the new text.',
  translate: 'Translate it into the requested language.',
  custom: 'Follow the instruction.',
};

export const aiWrite = publicFn({
  method: 'POST',
  description: 'Rewrites, summarizes or continues document text with Gemini',
})
  .validator(z.object({ task: z.string(), text: z.string(), instruction: z.string().optional() }))
  .handler(async ({ data: input }) => {
    const text = input.text.slice(0, 12000);
    if (!text.trim() && input.task !== 'custom') throw new Error('Select or write some text first.');
    const { accessToken } = await integrations.get('gemini');
    const model = new GoogleGenerativeAI(accessToken).getGenerativeModel({
      model: 'gemini-3.5-flash-lite',
      systemInstruction: 'You are a writing assistant inside a document editor. Reply ONLY with simple HTML (p, h2, h3, ul, ol, li, strong, em, blockquote). No markdown, no code fences, no commentary.',
    });
    const task = TASKS[input.task] ?? TASKS.custom;
    const prompt = `${task}${input.instruction ? `\nInstruction: ${input.instruction.slice(0, 500)}` : ''}\n\nText:\n"""${text}"""`;
    const res = await model.generateContent(prompt);
    const html = res.response.text().replace(/^```(?:html)?\s*|\s*```$/g, '').trim();
    return { html };
  });
