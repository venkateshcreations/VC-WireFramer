import { renderToStaticMarkup } from 'react-dom/server';
import { BoardSvg } from '../components/board/BoardSvg';
import type { Board, Project } from '../types';
import { sanitizeFileName } from '../lib/project';
import { downloadData, getDesktop } from '../lib/desktop';

export type ExportFormat = 'png' | 'svg' | 'pdf';

export interface BoardExportOptions {
  format: ExportFormat;
  scale?: number;
  background?: boolean;
  boardIds?: string[];
}

export interface ExportResult {
  paths: string[];
  format: ExportFormat;
  count: number;
}

function svgMarkup(board: Board, project: Project, background = true): string {
  const markup = renderToStaticMarkup(<BoardSvg board={board} project={project} background={background} />);
  return markup.replace(
    '<svg ',
    `<svg width="${board.width}" height="${board.height}" xmlns="http://www.w3.org/2000/svg" `
  );
}

function loadSvgImage(svg: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not rasterize the board.'));
    };
    image.src = url;
  });
}

export async function svgToPngDataUrl(
  svg: string,
  width: number,
  height: number,
  scale = 2
): Promise<string> {
  const image = await loadSvgImage(svg);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas rendering is unavailable.');
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/png');
}

function base64FromArrayBuffer(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let index = 0; index < bytes.length; index += chunk) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk));
  }
  return btoa(binary);
}

async function boardToPdfBase64(board: Board, project: Project, scale: number): Promise<string> {
  const { jsPDF } = await import('jspdf');
  const svg = svgMarkup(board, project, true);
  const png = await svgToPngDataUrl(svg, board.width, board.height, scale);
  const pdf = new jsPDF({
    orientation: board.width >= board.height ? 'landscape' : 'portrait',
    unit: 'px',
    format: [board.width, board.height],
    compress: true,
    hotfixes: ['px_scaling']
  });
  pdf.addImage(png, 'PNG', 0, 0, board.width, board.height, undefined, 'FAST');
  return base64FromArrayBuffer(pdf.output('arraybuffer'));
}

function fileNameFor(board: Board, format: ExportFormat, index?: number): string {
  const base = sanitizeFileName(board.name, 'Board');
  const prefix = index === undefined ? '' : `${String(index + 1).padStart(2, '0')}-`;
  return `${prefix}${base}.${format}`;
}

async function writeSingle(
  data: string,
  encoding: 'base64' | 'utf8',
  format: ExportFormat,
  defaultName: string,
  mime: string
): Promise<string | null> {
  const desktop = getDesktop();
  if (desktop) {
    const result = await desktop.exports.save({ data, encoding, format, defaultName });
    return result?.path ?? null;
  }
  downloadData(data, defaultName, encoding, mime);
  return defaultName;
}

export async function exportBoards(
  project: Project,
  boardIds: string[],
  options: BoardExportOptions
): Promise<ExportResult> {
  const boards = project.boards.filter((board) => !board.hidden && boardIds.includes(board.id));
  if (!boards.length) throw new Error('There are no boards to export.');
  const scale = Math.max(1, Math.min(4, options.scale ?? 2));
  const background = options.background ?? true;
  const paths: string[] = [];

  if (boards.length === 1) {
    const board = boards[0];
    const name = fileNameFor(board, options.format);
    if (options.format === 'svg') {
      const svg = svgMarkup(board, project, background);
      const path = await writeSingle(svg, 'utf8', 'svg', name, 'image/svg+xml');
      if (path) paths.push(path);
    } else if (options.format === 'png') {
      const png = await svgToPngDataUrl(svgMarkup(board, project, background), board.width, board.height, scale);
      const path = await writeSingle(png.replace(/^data:image\/png;base64,/, ''), 'base64', 'png', name, 'image/png');
      if (path) paths.push(path);
    } else {
      const pdf = await boardToPdfBase64(board, project, scale);
      const path = await writeSingle(pdf, 'base64', 'pdf', name, 'application/pdf');
      if (path) paths.push(path);
    }
    return { paths, format: options.format, count: paths.length };
  }

  const desktop = getDesktop();
  let directory: string | null = null;
  if (desktop) {
    directory = await desktop.exports.chooseDirectory();
    if (!directory) return { paths: [], format: options.format, count: 0 };
  }

  for (let index = 0; index < boards.length; index += 1) {
    const board = boards[index];
    const name = fileNameFor(board, options.format, index);
    if (options.format === 'svg') {
      const svg = svgMarkup(board, project, background);
      if (desktop && directory) {
        const result = await desktop.exports.writeInto({ dir: directory, fileName: name, data: svg, encoding: 'utf8' });
        if (result?.path) paths.push(result.path);
      } else {
        downloadData(svg, name, 'utf8', 'image/svg+xml');
        paths.push(name);
      }
    } else if (options.format === 'png') {
      const png = await svgToPngDataUrl(svgMarkup(board, project, background), board.width, board.height, scale);
      const base64 = png.replace(/^data:image\/png;base64,/, '');
      if (desktop && directory) {
        const result = await desktop.exports.writeInto({ dir: directory, fileName: name, data: base64, encoding: 'base64' });
        if (result?.path) paths.push(result.path);
      } else {
        downloadData(base64, name, 'base64', 'image/png');
        paths.push(name);
      }
    } else {
      const pdf = await boardToPdfBase64(board, project, scale);
      if (desktop && directory) {
        const result = await desktop.exports.writeInto({ dir: directory, fileName: name, data: pdf, encoding: 'base64' });
        if (result?.path) paths.push(result.path);
      } else {
        downloadData(pdf, name, 'base64', 'application/pdf');
        paths.push(name);
      }
    }
  }

  return { paths, format: options.format, count: paths.length };
}

export async function exportBoardDataUrl(
  board: Board,
  project: Project,
  scale = 2,
  background = true
): Promise<string> {
  return svgToPngDataUrl(svgMarkup(board, project, background), board.width, board.height, scale);
}

export async function copyBoardAsPng(board: Board, project: Project, scale = 2): Promise<boolean> {
  const desktop = getDesktop();
  if (!desktop) return false;
  const png = await exportBoardDataUrl(board, project, scale, true);
  return desktop.clipboard.writeImage(png);
}

export async function copyBoardAsSvg(board: Board, project: Project): Promise<boolean> {
  const desktop = getDesktop();
  const svg = svgMarkup(board, project, true);
  if (desktop) {
    await desktop.clipboard.writeText(svg);
    return true;
  }
  return false;
}
