import { z } from 'zod/v3';
import { publicFn } from 'zitejs/start';
import { integrations } from 'zitejs/integrations';
import { GoogleGenerativeAI } from '@google/generative-ai';

const MODES = {
  critic: 'Act as a senior visual-design director. Critique the supplied design brief or description. Give prioritized, actionable feedback on hierarchy, spacing, typography, color, accessibility, consistency, and concrete next steps. Be specific, constructive, and concise.',
  brand: 'Create a complete, distinctive mini brand system from the brief. Include brand positioning, audience, personality, a memorable name direction, a 5-color palette with HEX values and roles, typography pairing suggestions, logo concept, visual motifs, and practical usage rules. Avoid generic advice.',
  svg: 'Create one polished, original, self-contained SVG illustration from the brief. Return ONLY valid SVG markup. Use a viewBox, accessible title, inline vector shapes and gradients where useful. No scripts, external resources, foreignObject, event handlers, or embedded raster images. Keep it editable and reasonably concise.',
  director: 'Act as an experienced creative director and production strategist. Turn the brief into a distinctive, actionable creative plan. Include: project goal and audience; creative concept and differentiating hook; art direction with mood, composition, color palette with HEX values, typography direction and visual motifs; deliverables and asset checklist; a step-by-step production workflow mapped to relevant Prismatix tools (Design Studio, Vector Workshop, Pixel Art, 3D Modeler, Motion Animator, Frame Animator, AI Image Generator, Slides, Video, Website Builder); quality checks; and realistic milestones. Give concrete, original recommendations, not generic advice. Do not claim you created assets or edited projects.',
} as const;

export const aiCreative = publicFn({ method: 'POST', description: 'Generates creative direction, design critiques, brand systems or editable SVG artwork with Gemini' })
  .validator(z.object({ mode: z.enum(['critic', 'brand', 'svg', 'director']), prompt: z.string().min(3).max(5000), context: z.string().max(8000).optional() }))
  .handler(async ({ data }) => {
    const { accessToken } = await integrations.get('gemini');
    const model = new GoogleGenerativeAI(accessToken).getGenerativeModel({
      model: 'gemini-3.5-flash-lite',
      generationConfig: { temperature: data.mode === 'svg' ? 0.9 : 0.75, maxOutputTokens: data.mode === 'svg' ? 7000 : 3000 },
      systemInstruction: MODES[data.mode],
    });
    const result = await model.generateContent(`Creative brief:\n${data.prompt}\n\nAdditional context:\n${(data.context || 'None').slice(0, 8000)}`);
    const output = result.response.text().replace(/^```(?:svg|xml|html)?\s*|\s*```$/g, '').trim();
    if (!output) throw new Error('The AI did not return a result. Try a more detailed brief.');
    if (data.mode === 'svg' && !/^<svg[\s>]/i.test(output)) throw new Error('The AI did not return valid SVG markup. Please try again.');
    return { output };
  });
