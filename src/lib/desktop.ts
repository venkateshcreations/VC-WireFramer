import type { Asset, ImageFileResult } from '../types';
import { uid } from './id';

export function getDesktop() {
  if (typeof window === 'undefined') return undefined;
  return window.wireframer;
}

export const isDesktop = (() => {
  if (typeof window === 'undefined') return false;
  return Boolean(window.wireframer);
})();

export function measureImage(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined') {
      resolve({ width: 400, height: 300 });
      return;
    }
    const image = new Image();
    image.onload = () => resolve({ width: image.naturalWidth || 400, height: image.naturalHeight || 300 });
    image.onerror = () => resolve({ width: 400, height: 300 });
    image.src = dataUrl;
  });
}

export async function imageFileToAsset(file: ImageFileResult): Promise<Asset> {
  const size = await measureImage(file.dataUrl);
  return {
    id: uid('asset'),
    name: file.name,
    mime: file.mime,
    dataUrl: file.dataUrl,
    width: size.width,
    height: size.height,
    createdAt: new Date().toISOString()
  };
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the image.'));
    reader.readAsDataURL(file);
  });
}

export async function imageFromFile(file: File): Promise<Asset | null> {
  if (!file.type.startsWith('image/')) return null;
  const dataUrl = await fileToDataUrl(file);
  return imageFileToAsset({ name: file.name, mime: file.type, dataUrl });
}

function pickImagesInBrowser(): Promise<Asset[]> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.addEventListener('change', async () => {
      const files = Array.from(input.files ?? []);
      const assets: Asset[] = [];
      for (const file of files) {
        const asset = await imageFromFile(file);
        if (asset) assets.push(asset);
      }
      resolve(assets);
    });
    input.addEventListener('cancel', () => resolve([]));
    input.click();
  });
}

export async function pickImages(): Promise<Asset[]> {
  const desktop = getDesktop();
  if (!desktop) return pickImagesInBrowser();
  const files = await desktop.image.open();
  const assets: Asset[] = [];
  for (const file of files) {
    assets.push(await imageFileToAsset(file));
  }
  return assets;
}

export function openExternal(url: string): void {
  const desktop = getDesktop();
  if (desktop) {
    void desktop.shell.openExternal(url);
    return;
  }
  if (/^https?:\/\//i.test(url)) window.open(url, '_blank', 'noopener,noreferrer');
}

export function downloadData(data: string, fileName: string, encoding: 'base64' | 'utf8' = 'utf8', mime = 'application/octet-stream'): void {
  const href = encoding === 'base64' ? `data:${mime};base64,${data}` : `data:${mime};charset=utf-8,${encodeURIComponent(data)}`;
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
}
