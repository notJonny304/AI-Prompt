/** Free classic Pollinations images. No key. One image about every 45s per IP, max 768px on a side. */

export class ImageBusyError extends Error {
  constructor() {
    super('The free image service allows about one image a minute. Wait a moment and try again.');
    this.name = 'ImageBusyError';
  }
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

/** Fit an aspect ratio inside a 768×768 box — larger sizes come back as HTTP 402. */
export function imageSize(aspect?: string): [number, number] {
  if (aspect === '16:9') return [768, 432];
  if (aspect === '9:16') return [432, 768];
  if (aspect === '4:3') return [768, 576];
  if (aspect === '3:4') return [576, 768];
  return [768, 768];
}

function toDataUrl(bytes: Uint8Array, mime: string) {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return `data:${mime};base64,${btoa(binary)}`;
}

function isImage(bytes: Uint8Array) {
  if (bytes.length < 1000) return false;
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
  const png = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  return jpeg || png;
}

export async function generateFreeImage(input: { prompt: string; style?: string; aspect?: string }) {
  const prompt = input.prompt.trim().slice(0, 800);
  if (prompt.length < 3) throw new Error('Describe the image you want first.');
  const stylePart = input.style && input.style !== 'Any' ? `${input.style} style, ` : '';
  const full = `${stylePart}${prompt}`;
  const [w, h] = imageSize(input.aspect);

  for (let attempt = 0; attempt < 3; attempt++) {
    const seed = Math.floor(Math.random() * 1e9);
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(full)}?width=${w}&height=${h}&nologo=true&seed=${seed}`;
    let res: Response;
    try {
      res = await fetch(url, { headers: { Accept: 'image/*' } });
    } catch {
      throw new Error('Could not reach the image service. Check your connection and try again.');
    }
    if (res.status === 402 || res.status === 429) {
      const wait = Math.min(50, Number(res.headers.get('retry-after') || 45));
      await res.arrayBuffer().catch(() => undefined);
      if (attempt === 2) break;
      await sleep((wait + 1) * 1000);
      continue;
    }
    if (!res.ok) throw new Error(`Image service returned ${res.status}. Try again in a moment.`);
    const bytes = new Uint8Array(await res.arrayBuffer());
    if (!isImage(bytes)) throw new Error('Image service returned an unexpected response. Try a different prompt.');
    const mime = (res.headers.get('content-type') || 'image/jpeg').split(';')[0];
    return { images: [toDataUrl(bytes, mime)], note: 'Generated with the free image service' };
  }
  throw new ImageBusyError();
}
