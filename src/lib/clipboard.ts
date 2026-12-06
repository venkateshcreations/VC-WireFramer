import type { Asset, WFElement } from '../types';

const PREFIX = 'VC-WF-CLIPBOARD:1:';

export interface ClipboardPayload {
  kind: 'vc-wireframer-elements';
  elements: WFElement[];
  assets: Asset[];
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function encodeClipboard(payload: ClipboardPayload): string {
  return `${PREFIX}${bytesToBase64(new TextEncoder().encode(JSON.stringify(payload)))}`;
}

export function decodeClipboard(text: string): ClipboardPayload | null {
  if (!text.startsWith(PREFIX)) return null;
  try {
    const bytes = base64ToBytes(text.slice(PREFIX.length));
    const raw = JSON.parse(new TextDecoder().decode(bytes)) as ClipboardPayload;
    if (raw?.kind !== 'vc-wireframer-elements' || !Array.isArray(raw.elements)) return null;
    return { kind: raw.kind, elements: raw.elements, assets: Array.isArray(raw.assets) ? raw.assets : [] };
  } catch {
    return null;
  }
}
