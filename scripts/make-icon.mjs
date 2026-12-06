import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BUILD = path.join(ROOT, 'build');
const SIZE = 1024;

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  crcTable[n] = c >>> 0;
}

function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type, 'ascii');
  const body = Buffer.concat([typeBuffer, data]);
  const out = Buffer.alloc(8 + data.length + 4);
  out.writeUInt32BE(data.length, 0);
  typeBuffer.copy(out, 4);
  data.copy(out, 8);
  out.writeUInt32BE(crc32(body), 8 + data.length);
  return out;
}

function encodePng(width, height, rgba) {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 6;
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

function hex(value) {
  const text = value.replace('#', '');
  return [parseInt(text.slice(0, 2), 16), parseInt(text.slice(2, 4), 16), parseInt(text.slice(4, 6), 16)];
}

function createCanvas(size) {
  return { size, data: new Uint8ClampedArray(size * size * 4) };
}

function blend(canvas, x, y, color, alpha) {
  if (alpha <= 0 || x < 0 || y < 0 || x >= canvas.size || y >= canvas.size) return;
  const index = (y * canvas.size + x) * 4;
  const data = canvas.data;
  const a = Math.min(1, alpha);
  const dstA = data[index + 3] / 255;
  const outA = a + dstA * (1 - a);
  if (outA <= 0) return;
  data[index] = Math.round((color[0] * a + data[index] * dstA * (1 - a)) / outA);
  data[index + 1] = Math.round((color[1] * a + data[index + 1] * dstA * (1 - a)) / outA);
  data[index + 2] = Math.round((color[2] * a + data[index + 2] * dstA * (1 - a)) / outA);
  data[index + 3] = Math.round(outA * 255);
}

function roundRectSdf(x, y, left, top, right, bottom, radius) {
  const cx = (left + right) / 2;
  const cy = (top + bottom) / 2;
  const hx = (right - left) / 2;
  const hy = (bottom - top) / 2;
  const qx = Math.abs(x - cx) - (hx - radius);
  const qy = Math.abs(y - cy) - (hy - radius);
  const outside = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
  const inside = Math.min(Math.max(qx, qy), 0);
  return outside + inside - radius;
}

function fillRoundRect(canvas, left, top, right, bottom, radius, color, alpha = 1) {
  const x0 = Math.max(0, Math.floor(left - 2));
  const y0 = Math.max(0, Math.floor(top - 2));
  const x1 = Math.min(canvas.size - 1, Math.ceil(right + 2));
  const y1 = Math.min(canvas.size - 1, Math.ceil(bottom + 2));
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const distance = roundRectSdf(x + 0.5, y + 0.5, left, top, right, bottom, radius);
      const coverage = Math.min(1, Math.max(0, 0.5 - distance));
      if (coverage > 0) blend(canvas, x, y, color, coverage * alpha);
    }
  }
}

function strokeRoundRect(canvas, left, top, right, bottom, radius, width, color, alpha = 1) {
  const half = width / 2;
  const x0 = Math.max(0, Math.floor(left - width - 2));
  const y0 = Math.max(0, Math.floor(top - width - 2));
  const x1 = Math.min(canvas.size - 1, Math.ceil(right + width + 2));
  const y1 = Math.min(canvas.size - 1, Math.ceil(bottom + width + 2));
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const distance = roundRectSdf(x + 0.5, y + 0.5, left, top, right, bottom, radius);
      const coverage = Math.min(1, Math.max(0, 0.5 - (Math.abs(distance) - half)));
      if (coverage > 0) blend(canvas, x, y, color, coverage * alpha);
    }
  }
}

function fillGradientRoundRect(canvas, left, top, right, bottom, radius, topColor, bottomColor) {
  const x0 = Math.max(0, Math.floor(left - 2));
  const y0 = Math.max(0, Math.floor(top - 2));
  const x1 = Math.min(canvas.size - 1, Math.ceil(right + 2));
  const y1 = Math.min(canvas.size - 1, Math.ceil(bottom + 2));
  for (let y = y0; y <= y1; y += 1) {
    const t = Math.min(1, Math.max(0, (y - top) / (bottom - top)));
    const color = [
      Math.round(topColor[0] + (bottomColor[0] - topColor[0]) * t),
      Math.round(topColor[1] + (bottomColor[1] - topColor[1]) * t),
      Math.round(topColor[2] + (bottomColor[2] - topColor[2]) * t)
    ];
    for (let x = x0; x <= x1; x += 1) {
      const distance = roundRectSdf(x + 0.5, y + 0.5, left, top, right, bottom, radius);
      const coverage = Math.min(1, Math.max(0, 0.5 - distance));
      if (coverage > 0) blend(canvas, x, y, color, coverage);
    }
  }
}

function fillCircle(canvas, cx, cy, radius, color, alpha = 1) {
  const x0 = Math.floor(cx - radius - 2);
  const y0 = Math.floor(cy - radius - 2);
  const x1 = Math.ceil(cx + radius + 2);
  const y1 = Math.ceil(cy + radius + 2);
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const coverage = Math.min(1, Math.max(0, 0.5 - (Math.hypot(x + 0.5 - cx, y + 0.5 - cy) - radius)));
      if (coverage > 0) blend(canvas, x, y, color, coverage * alpha);
    }
  }
}

function fillLine(canvas, x0, y0, x1, y1, width, color, alpha = 1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const length = Math.hypot(dx, dy) || 1;
  const steps = Math.ceil(length / 1.5);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    fillCircle(canvas, x0 + dx * t, y0 + dy * t, width / 2, color, alpha);
  }
}

function downsample(canvas, target) {
  const out = createCanvas(target);
  const block = canvas.size / target;
  for (let y = 0; y < target; y += 1) {
    const sy0 = Math.floor(y * block);
    const sy1 = Math.max(sy0 + 1, Math.floor((y + 1) * block));
    for (let x = 0; x < target; x += 1) {
      const sx0 = Math.floor(x * block);
      const sx1 = Math.max(sx0 + 1, Math.floor((x + 1) * block));
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      let count = 0;
      for (let sy = sy0; sy < sy1; sy += 1) {
        for (let sx = sx0; sx < sx1; sx += 1) {
          const index = (sy * canvas.size + sx) * 4;
          const alpha = canvas.data[index + 3] / 255;
          r += canvas.data[index] * alpha;
          g += canvas.data[index + 1] * alpha;
          b += canvas.data[index + 2] * alpha;
          a += alpha;
          count += 1;
        }
      }
      const outIndex = (y * target + x) * 4;
      if (a > 0) {
        out.data[outIndex] = Math.round(r / a);
        out.data[outIndex + 1] = Math.round(g / a);
        out.data[outIndex + 2] = Math.round(b / a);
        out.data[outIndex + 3] = Math.round((a / count) * 255);
      }
    }
  }
  return out;
}

function createIconCanvas() {
  const canvas = createCanvas(SIZE);
  const bgTop = hex('#1c2233');
  const bgBottom = hex('#0f121b');
  const border = hex('#343b52');
  const backFill = hex('#222a3d');
  const backStroke = hex('#5f7fd4');
  const frontFill = hex('#2b344d');
  const frontStroke = hex('#90afff');
  const line = hex('#b6c5ee');
  const lineMuted = hex('#7383aa');
  const accent = hex('#6f97ff');

  fillGradientRoundRect(canvas, 40, 40, 984, 984, 216, bgTop, bgBottom);
  strokeRoundRect(canvas, 56, 56, 968, 968, 202, 4, border, 0.85);

  fillRoundRect(canvas, 246, 274, 626, 518, 38, [0, 0, 0], 0.28);
  fillRoundRect(canvas, 232, 252, 612, 496, 36, backFill);
  strokeRoundRect(canvas, 232, 252, 612, 496, 36, 20, backStroke);
  fillRoundRect(canvas, 262, 282, 582, 466, 22, backFill);
  fillLine(canvas, 276, 314, 432, 314, 14, backStroke, 0.85);
  fillCircle(canvas, 536, 314, 10, accent);
  fillCircle(canvas, 568, 314, 10, backStroke, 0.7);

  fillRoundRect(canvas, 380, 394, 812, 720, 42, [0, 0, 0], 0.34);
  fillRoundRect(canvas, 360, 372, 792, 700, 40, frontFill);
  strokeRoundRect(canvas, 360, 372, 792, 700, 40, 24, frontStroke);

  fillRoundRect(canvas, 396, 408, 756, 664, 24, [0, 0, 0], 0);
  fillLine(canvas, 360, 456, 792, 456, 3, frontStroke, 0.25);

  fillLine(canvas, 410, 500, 660, 500, 22, line);
  fillLine(canvas, 410, 552, 706, 552, 16, lineMuted);
  fillLine(canvas, 410, 592, 622, 592, 16, lineMuted);
  fillLine(canvas, 410, 632, 566, 632, 16, accent, 0.9);

  fillCircle(canvas, 420, 416, 11, accent);
  fillCircle(canvas, 456, 416, 11, lineMuted);
  fillCircle(canvas, 492, 416, 11, lineMuted, 0.65);

  return canvas;
}

function buildIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const entries = [];
  let offset = 6 + images.length * 16;
  for (const image of images) {
    const entry = Buffer.alloc(16);
    entry[0] = image.size >= 256 ? 0 : image.size;
    entry[1] = image.size >= 256 ? 0 : image.size;
    entry[2] = 0;
    entry[3] = 0;
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(image.data.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += image.data.length;
    entries.push(entry);
  }
  return Buffer.concat([header, ...entries, ...images.map((image) => image.data)]);
}

mkdirSync(BUILD, { recursive: true });
const master = createIconCanvas();
const sizes = [16, 24, 32, 48, 64, 128, 256];
const images = sizes.map((size) => {
  const canvas = size === SIZE ? master : downsample(master, size);
  return { size, data: encodePng(size, size, Buffer.from(canvas.data)) };
});
writeFileSync(path.join(BUILD, 'icon.ico'), buildIco(images));
const png512 = downsample(master, 512);
writeFileSync(path.join(BUILD, 'icon.png'), encodePng(512, 512, Buffer.from(png512.data)));
console.log(`Wrote build/icon.ico (${sizes.join(', ')} px) and build/icon.png (512 px).`);
