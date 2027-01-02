import { z } from 'zod/v3';
import { publicFn, ZiteError } from 'zitejs/start';
import { integrations } from 'zitejs/integrations';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ELEMENTS } from '../studio/elements';

const PAGE = `{"layout":"title|bullets|section|stat|columns|quote|closing","title":"","subtitle":"","bullets":[""],"stat":"","statLabel":"","notes":"","image":"a vivid description of background artwork, no text in it","elements":["id"]}`;
const DECK = `{"title":"","colors":["#hex"],"pages":[${PAGE}]}. "colors" stays empty unless the brief names specific colors to use. "elements" holds 1-3 ids from the element list that illustrate that page's content, different from page to page.`;
const RULES: Record<string, (n: number) => string> = {
  slides: n => `Design a presentation of exactly ${n} slides with a clear story arc. Mix the layouts and never use the same one twice in a row. Speaker notes on every slide. Return JSON: ${DECK}`,
  video: n => `Storyboard a motion-graphics video of exactly ${n} scenes: a hook first, a call to action last, mixed layouts. Very short on-screen text (titles under 7 words). Return JSON: ${DECK}`,
  poster: () => `Design one poster. title under 6 words, subtitle one line, bullets = up to 3 short details (date, place, offer), stat = a short call to action. Return JSON with exactly one page: ${DECK}`,
  doc: n => `Write a specific, well-crafted document of about ${n} words. Return JSON {"title":"","html":"","elements":["id"]} where html uses only h1, h2, h3, p, ul, ol, li, strong, em, mark, blockquote, hr, table, tbody, tr, th, td, and elements holds up to 5 ids from the element list that suit the sections.`,
};
/** A random creative angle, so two requests on one topic don't come out alike. */
const ANGLES = ['Open with a surprising question.', 'Tell it as a story with a beginning, turning point and payoff.', 'Contrast common myths with what is true.', 'Structure it as before versus after.', 'Lead with a vivid scenario the audience has lived.', 'Build it as a countdown to the most important point.', 'Frame it as a practical playbook.', 'Trace it as a timeline.', 'Start from the conclusion, then prove it.'];
const FORMATS = ['a magazine feature with pull quotes', 'a question-and-answer piece', 'a briefing with a summary table', 'a field guide with short entries', 'a numbered playbook', 'a narrative essay', 'a report with findings and recommendations', 'a myth-versus-fact explainer'];
const any = (a: string[]) => a[Math.floor(Math.random() * a.length)];

export const aiCreate = publicFn({ method: 'POST', description: 'Plans slideshows, videos, posters and documents with Gemini' })
  .validator(z.object({ kind: z.enum(['slides', 'video', 'poster', 'doc']), prompt: z.string().max(4000), existingContent: z.string().max(50000).optional(), count: z.number().int().min(1).max(2000), tone: z.string().max(40), fontStyle: z.string().max(40).optional(), theme: z.string().max(40).optional() }))
  .handler(async ({ data }) => {
    if (data.prompt.trim().length < 3) throw new ZiteError('BAD_REQUEST', 'Describe what you want first.');
    const count = data.kind === 'doc' ? data.count : Math.min(data.count, 14);
    const ids = ELEMENTS.filter(e => !e.id.startsWith('emoji-') && (!data.theme || e.cat === data.theme)).map(e => e.id);
    const { accessToken } = await integrations.get('gemini');
    const model = new GoogleGenerativeAI(accessToken).getGenerativeModel({
      model: 'gemini-3.5-flash-lite',
      generationConfig: { responseMimeType: 'application/json', temperature: 1.3 },
      systemInstruction: `You are an inventive designer and writer who never falls back on a template. ${RULES[data.kind](count)}\nTypography art direction: ${data.fontStyle || 'infer from the brief'}. Treat font styles as visual design categories: fancy/luxury/elegant = refined high-contrast serifs or graceful scripts (Playfair Display, Cormorant Garamond, Bodoni Moda, DM Serif Display, or tasteful calligraphy); vintage/retro = nostalgic display serifs and characterful rounded/slab styles; editorial/fashion = high-contrast magazine serif paired with a restrained sans; playful = rounded friendly display or handwritten; bold = condensed heavy display; futuristic/tech = geometric techno or monospaced. Use the requested category consistently, with a complementary highly readable body font. Never interpret 'fancy' as merely bold or generic sans-serif.\nElement list: ${ids.join(', ')}`, 
    });
    const approach = data.kind === 'doc' ? `Write it as ${any(FORMATS)}, unless the brief asks for another format.` : data.kind === 'poster' ? 'Find an unexpected, specific headline.' : `${any(ANGLES)} Follow the brief if it asks for a different structure.`;
    const editContext = data.existingContent ? '\nEXISTING PROJECT TO EDIT (source of truth; preserve useful content and identity, apply the requested changes rather than starting unrelated work):\n' + data.existingContent.slice(0, 48000) + '\n' : ''; 
    const res = await model.generateContent(`${data.tone ? `Tone: ${data.tone}\n` : ''}Approach: ${approach}\nBrief: ${data.prompt}${editContext}`);
    try {
      return { json: JSON.stringify(JSON.parse(res.response.text().replace(/^```(?:json)?\s*|\s*```$/g, ''))) };
    } catch {
      throw new ZiteError('BAD_REQUEST', 'The AI reply was incomplete. Please try again.');
    }
  });
