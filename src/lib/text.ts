type MeasureContext = CanvasRenderingContext2D | null;

let context: MeasureContext | undefined;
const cache = new Map<string, number>();
const MAX_CACHE = 6000;

function getContext(): MeasureContext {
  if (context !== undefined) return context;
  try {
    const canvas = document.createElement('canvas');
    context = canvas.getContext('2d');
  } catch {
    context = null;
  }
  return context;
}

function fontString(size: number, family: string, weight: number, style: string): string {
  return `${style} ${weight} ${size}px ${family}`;
}

export function measureLine(
  text: string,
  size: number,
  family: string,
  weight = 400,
  style = 'normal',
  letterSpacing = 0
): number {
  if (!text) return 0;
  const key = `${size}|${family}|${weight}|${style}|${letterSpacing}|${text}`;
  const cached = cache.get(key);
  if (cached !== undefined) return cached;
  const ctx = getContext();
  let width: number;
  if (ctx) {
    ctx.font = fontString(size, family, weight, style);
    width = ctx.measureText(text).width;
  } else {
    width = text.length * size * 0.55;
  }
  width += Math.max(0, text.length - 1) * letterSpacing;
  if (cache.size > MAX_CACHE) cache.clear();
  cache.set(key, width);
  return width;
}

export interface TextLayoutOptions {
  maxWidth: number;
  fontSize: number;
  fontFamily: string;
  fontWeight: number;
  fontStyle: string;
  letterSpacing: number;
  maxLines?: number;
}

export function wrapText(text: string, options: TextLayoutOptions): string[] {
  const { maxWidth, fontSize, fontFamily, fontWeight, fontStyle, letterSpacing, maxLines } = options;
  const source = text ?? '';
  const paragraphs = source.split('\n');
  const lines: string[] = [];
  const limit = maxWidth > 1 ? maxWidth : Infinity;

  for (const paragraph of paragraphs) {
    if (paragraph === '') {
      lines.push('');
      continue;
    }
    const words = paragraph.split(/(\s+)/).filter((w) => w.length > 0);
    let current = '';
    for (const word of words) {
      const candidate = current + word;
      if (measureLine(candidate.trimEnd(), fontSize, fontFamily, fontWeight, fontStyle, letterSpacing) <= limit || current === '') {
        if (current === '' && measureLine(word, fontSize, fontFamily, fontWeight, fontStyle, letterSpacing) > limit) {
          let chunk = '';
          for (const char of word) {
            if (measureLine(chunk + char, fontSize, fontFamily, fontWeight, fontStyle, letterSpacing) > limit && chunk) {
              lines.push(chunk);
              chunk = char;
            } else {
              chunk += char;
            }
          }
          current = chunk;
        } else {
          current = candidate;
        }
      } else {
        lines.push(current.trimEnd());
        current = word.trimStart();
      }
      if (maxLines && lines.length >= maxLines) break;
    }
    if (current || paragraph === '') lines.push(current.trimEnd());
    if (maxLines && lines.length >= maxLines) break;
  }

  if (maxLines && lines.length > maxLines) {
    const trimmed = lines.slice(0, maxLines);
    const last = trimmed[trimmed.length - 1] ?? '';
    trimmed[trimmed.length - 1] = last.length > 3 ? `${last.slice(0, Math.max(0, last.length - 1))}…` : '…';
    return trimmed;
  }
  return lines;
}

export function textBlockHeight(lines: number, fontSize: number, lineHeight: number, paragraphSpacing = 0): number {
  if (!lines) return 0;
  return lines * fontSize * lineHeight + Math.max(0, lines - 1) * paragraphSpacing;
}

export function clearTextMeasureCache(): void {
  cache.clear();
}
