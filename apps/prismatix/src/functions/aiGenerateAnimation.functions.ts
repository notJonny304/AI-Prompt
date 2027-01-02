import { z } from 'zod/v3';
import { publicFn, ZiteError } from 'zitejs/start';
import { integrations } from 'zitejs/integrations';


const Shape = z.enum(['orb', 'ring', 'polygon', 'ribbon', 'star', 'line', 'text', 'spiral', 'blob']);
const Motion = z.enum(['orbit', 'drift', 'pulse', 'wave', 'spiral', 'float', 'sweep', 'scatter', 'figure8', 'custom']);
const Plan = z.object({
  title: z.string(), concept: z.string(), background: z.string(),
  palette: z.array(z.string()).min(3).max(8),
  objects: z.array(z.object({
    shape: Shape, x: z.number().min(0).max(1), y: z.number().min(0).max(1),
    size: z.number().min(12).max(260), color: z.string(), accent: z.string(),
    motion: Motion, speed: z.number().min(.1).max(3), phase: z.number(),
    rotation: z.number(), detail: z.number().min(0).max(1), label: z.string().optional(),
  })).min(5).max(18),
});

const SHAPES = ['orb', 'ring', 'polygon', 'ribbon', 'star', 'line', 'text', 'spiral', 'blob'] as const;
const MOTIONS = ['orbit', 'drift', 'pulse', 'wave', 'spiral', 'float', 'sweep', 'scatter', 'figure8', 'custom'] as const;
const numberIn = (value: unknown, fallback: number, min: number, max: number) => {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
};
const colorIn = (value: unknown, fallback: string) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
function normalizePlan(value: unknown) {
  if (!value || typeof value !== 'object') throw new Error('Invalid animation response');
  const raw = value as Record<string, unknown>;
  const rawPalette = Array.isArray(raw.palette) ? raw.palette : [];
  const palette = rawPalette.slice(0, 8).map((c, i) => colorIn(c, ['#8b7bff', '#2ef2c4', '#ff5fa2', '#ffd166'][i % 4]));
  while (palette.length < 3) palette.push(['#8b7bff', '#2ef2c4', '#ff5fa2'][palette.length]);
  const rawObjects = Array.isArray(raw.objects) ? raw.objects : [];
  const objects = rawObjects.slice(0, 18).map((item, i) => {
    const o = item && typeof item === 'object' ? item as Record<string, unknown> : {};
    const shape = SHAPES.includes(o.shape as typeof SHAPES[number]) ? o.shape as typeof SHAPES[number] : SHAPES[i % SHAPES.length];
    const motion = MOTIONS.includes(o.motion as typeof MOTIONS[number]) ? o.motion as typeof MOTIONS[number] : MOTIONS[i % MOTIONS.length];
    return {
      shape, x: numberIn(o.x, .15 + (i % 4) * .22, 0, 1), y: numberIn(o.y, .2 + (i % 3) * .28, 0, 1),
      size: numberIn(o.size, 48 + (i % 5) * 18, 12, 260), color: colorIn(o.color, palette[i % palette.length]),
      accent: colorIn(o.accent, palette[(i + 1) % palette.length]), motion,
      speed: numberIn(o.speed, 1, .1, 3), phase: numberIn(o.phase, i * .73, -1000, 1000),
      rotation: numberIn(o.rotation, i * .31, -1000, 1000), detail: numberIn(o.detail, .5, 0, 1),
      ...(typeof o.label === 'string' ? { label: o.label.slice(0, 80) } : {}),
    };
  });
  while (objects.length < 5) {
    const i = objects.length;
    objects.push({ shape: SHAPES[i % SHAPES.length], x: .12 + i * .17, y: .25 + (i % 2) * .45, size: 64 + i * 8, color: palette[i % palette.length], accent: palette[(i + 1) % palette.length], motion: MOTIONS[i % MOTIONS.length], speed: 1, phase: i * .8, rotation: i * .3, detail: .5 });
  }
  return Plan.parse({
    title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.slice(0, 100) : 'Untitled motion study',
    concept: typeof raw.concept === 'string' && raw.concept.trim() ? raw.concept.slice(0, 500) : 'An original animated composition.',
    background: colorIn(raw.background, '#101326'), palette, objects,
  });
}

export const aiGenerateAnimation = publicFn({
  method: 'POST',
  description: 'Creates an original, bespoke motion-graphics animation plan with OpenAI',
})
.validator(z.object({
  prompt: z.string().min(3).max(2400), existingPlan: z.string().max(20000).optional(),
  style: z.string().max(60), mood: z.string().max(60), palette: z.string().max(80),
  complexity: z.number().int().min(5).max(18), motion: z.string().max(60),
  aspect: z.string().max(12), duration: z.number().min(3).max(30),
  seed: z.string().max(80),
}))
.handler(async ({ data }) => {
  if (data.prompt.trim().length < 3) throw new ZiteError('BAD_REQUEST', 'Describe the animation you want first.');
  const { accessToken } = await integrations.get('openai');
  const systemInstruction = `You are a boundary-pushing motion designer. Invent one original motion-graphics composition from scratch. Do NOT use a fixed scene template, standard intro, repeated layout, or predictable arrangement. Treat every brief as a new art direction problem. Make the composition specific to the subject and give every object its own role, motion, scale, timing phase and relationship to the others. Vary visual density, negative space, asymmetry, rhythm and depth. Avoid generic centered-logo compositions unless explicitly requested. Return ONLY JSON matching:
{"title":"short evocative title","concept":"one sentence art direction","background":"#hex","palette":["#hex"],"objects":[{"shape":"orb|ring|polygon|ribbon|star|line|text|spiral|blob","x":0.5,"y":0.5,"size":90,"color":"#hex","accent":"#hex","motion":"orbit|drift|pulse|wave|spiral|float|sweep|scatter|figure8|custom","speed":1,"phase":0,"rotation":0,"detail":0.5,"label":"optional short text"}]}
Use 5 to ${data.complexity} objects. Coordinates are normalized 0..1. Choose colors from or complementary to the requested palette. Size is pixels in a 960x540 reference frame. Keep text concise. Ensure visual and motion variety within the composition.`;

  const nonce = data.seed + '-' + Math.random().toString(36).slice(2, 12);
  const prompt = [
    `Creative brief: ${data.prompt.trim()}`,
    `Visual style: ${data.style}. Mood: ${data.mood}. Palette direction: ${data.palette}.`,
    `Motion character: ${data.motion}. Canvas: ${data.aspect}. Intended duration: ${data.duration} seconds.`,
    `Object count target: ${data.complexity}.`,
    `Unique variation key: ${nonce}. This must produce a different art direction and arrangement from previous generations, not a preset.`,
    ...(data.existingPlan ? [`Existing animation to revise: ${data.existingPlan.slice(0, 19000)}. Preserve the parts not contradicted by the requested changes; revise this composition instead of ignoring it.`] : []),
  ].join('\n');
  const response = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: 'gpt-4.1', temperature: 1.25, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: systemInstruction }, { role: 'user', content: prompt }] }) });
  if (!response.ok) throw new ZiteError(`OpenAI animation generation failed (${response.status}). Please retry.`, 'INTERNAL_ERROR');
  const payload = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
  try {
    const responseText = (payload.choices?.[0]?.message?.content || '').trim();
    const firstBrace = responseText.indexOf('{');
    const lastBrace = responseText.lastIndexOf('}');
    if (firstBrace < 0 || lastBrace <= firstBrace) throw new Error('No JSON object returned');
    const parsed = normalizePlan(JSON.parse(responseText.slice(firstBrace, lastBrace + 1)) );
    return { plan: parsed, variation: nonce };
  } catch (error) {
    console.error('AI animation response could not be normalized', error);
    throw new ZiteError('BAD_REQUEST', 'The AI returned an incomplete animation. Please try generating again.');
  }
});
