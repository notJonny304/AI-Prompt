import { z } from 'zod/v3';
import { publicFn, ZiteError } from 'zitejs/start';
import { integrations } from 'zitejs/integrations';
import { GoogleGenerativeAI } from '@google/generative-ai';

const SYSTEM = `You are Prismatix Studio, an elite product designer, UX strategist, accessibility specialist and senior front-end engineer.
Return ONLY one complete, valid, self-contained HTML5 document. No markdown fences or commentary.
Create a coherent, distinctive, polished production-quality website, not a generic template.
DESIGN:
- Infer information architecture and visual direction from industry, audience, brand personality and conversion goal. Invent a memorable visual system: palette, typography, spacing, shapes, icon style and motion language.
- Use strong editorial hierarchy, generous rhythm, carefully composed grids, excellent whitespace and micro-interactions. Avoid generic gradients, repetitive cards and empty hero space unless requested.
- Include semantic navigation, compelling hero, 4-8 useful sections tailored to the brief, credible specific copy, calls to action and complete footer. Never use lorem ipsum.
- Use CSS custom properties and reusable patterns. Include mobile menu, focus states, reduced-motion support, responsive layout from 360px upward and no horizontal overflow.
- Use inline SVG, CSS art, gradients and decorative visuals. You may load one or two Google Fonts. No external JS libraries.
FUNCTIONALITY:
- Make navigation anchors work. Make mobile menu, tabs, accordions, filters, sliders, modals and visible controls functional when present.
- Forms validate inputs, prevent reload and show accessible success state; never imply real payment, booking or backend submission occurred.
- Add subtle scroll reveals and one signature visual effect suited to the brief. Respect prefers-reduced-motion.
- Every interactive element has accessible name, keyboard behavior and visible focus.
TECHNICAL:
- One document starting <!doctype html>, CSS in style elements, vanilla JS at end of body. No build step, no external scripts, no eval.
- Use realistic content. Never invent customer logos, testimonials, certifications, statistics or guarantees; label sample content clearly.
- Ensure balanced tags, valid CSS/JS and complete document, not fragments.`;

export const aiGenerateSite = publicFn({
  method: 'POST',
  description: 'Builds or edits a complete, responsive website with Gemini',
})
.validator(z.object({
  prompt: z.string().min(3).max(5000),
  currentHtml: z.string().max(100000).optional(),
}))
.handler(async ({ data }) => {
  const prompt = data.prompt.trim();
  if (prompt.length < 3) throw new ZiteError('BAD_REQUEST', 'Describe the website or change first.');

  try {
    // Use the workspace's existing Gemini connection so website generation
    // does not depend on the exhausted OpenAI API balance.
    const { accessToken } = await integrations.get('gemini');
    const model = new GoogleGenerativeAI(accessToken).getGenerativeModel({
      model: 'gemini-3.5-flash-lite',
      generationConfig: { temperature: 0.82, maxOutputTokens: 16000 },
      systemInstruction: SYSTEM,
    });
    const userPrompt = data.currentHtml
      ? `CURRENT WEBSITE HTML (preserve working features, content and identity unless asked to change them):
\n${data.currentHtml.slice(0, 80000)}
\nUSER CHANGE REQUEST:
${prompt}
Return the entire updated HTML document. Do not omit unchanged sections.`
      : `WEBSITE BRIEF:
${prompt}
Create the complete website now. Make sensible design and content decisions wherever the brief is open-ended.`;
    const result = await model.generateContent(userPrompt);
    const raw = result.response.text().trim();
    const html = raw.replace(/^```(?:html)?\s*/i, '').replace(/\s*```$/, '').trim();
    const lower = html.toLowerCase();
    if (!lower.startsWith('<!doctype html') || !lower.includes('<html') || !lower.includes('<body') || !lower.includes('</html>')) {
      throw new ZiteError('BAD_REQUEST', 'The AI returned an incomplete website. Please retry; your existing design is unchanged.');
    }
    return { html };
  } catch (error) {
    if (error instanceof ZiteError) throw error;
    console.error('Gemini website generation failed:', error);
    throw new ZiteError('INTERNAL_ERROR', 'Website generation is temporarily unavailable. Please try again in a moment. Your existing design is unchanged.');
  }
});
