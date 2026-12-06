import { describe, expect, it } from 'vitest';
import { decodeClipboard, encodeClipboard } from '../../src/lib/clipboard';
import { element } from './helpers';

describe('clipboard payloads', () => {
  it('round-trips elements and assets with unicode text', () => {
    const payload = {
      kind: 'vc-wireframer-elements' as const,
      elements: [element('one', 10, 20, 100, 40, { text: 'Hello — wireframe' })],
      assets: [
        {
          id: 'asset-1',
          name: 'image.png',
          mime: 'image/png',
          dataUrl: 'data:image/png;base64,AAAA',
          width: 4,
          height: 2,
          createdAt: '2025-01-01T00:00:00.000Z'
        }
      ]
    };
    const encoded = encodeClipboard(payload);
    expect(encoded.startsWith('VC-WF-CLIPBOARD:1:')).toBe(true);
    expect(decodeClipboard(encoded)).toEqual(payload);
  });

  it('rejects foreign or malformed payloads', () => {
    expect(decodeClipboard('not a clipboard')).toBeNull();
    expect(decodeClipboard('VC-WF-CLIPBOARD:1:%%%%')).toBeNull();
    expect(decodeClipboard('VC-WF-CLIPBOARD:1:' + btoa('{"kind":"other"}'))).toBeNull();
  });

  it('defaults missing assets to an empty array', () => {
    const encoded = encodeClipboard({
      kind: 'vc-wireframer-elements',
      elements: [],
      assets: []
    });
    const decoded = decodeClipboard(encoded);
    expect(decoded?.assets).toEqual([]);
  });
});
