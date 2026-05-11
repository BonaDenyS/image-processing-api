import sharp from 'sharp';
import path from 'path';
import fs from 'fs';

export interface ImageProcessOptions {
  filename: string;
  width: number;
  height: number;
}

export interface ImageProcessResult {
  outputPath: string;
  fromCache: boolean;
}

function imagesDir(...segments: string[]): string {
  return path.join(process.cwd(), 'images', ...segments);
}

export function ensureThumbDir(): void {
  const thumbDir = imagesDir('thumb');
  if (!fs.existsSync(thumbDir)) {
    fs.mkdirSync(thumbDir, { recursive: true });
  }
}

export function getThumbPath(filename: string, width: number, height: number): string {
  const name = path.parse(filename).name;
  return imagesDir('thumb', `${name}_${width}x${height}.jpg`);
}

export function getFullImagePath(filename: string): string {
  const name = path.parse(filename).name;
  return imagesDir('full', `${name}.jpg`);
}

export async function processImage(options: ImageProcessOptions): Promise<ImageProcessResult> {
  const { filename, width, height } = options;

  if (!filename || typeof filename !== 'string' || filename.trim() === '') {
    throw new Error('Filename is required');
  }

  if (!Number.isFinite(width) || width <= 0) {
    throw new Error('Width must be a positive number');
  }

  if (!Number.isFinite(height) || height <= 0) {
    throw new Error('Height must be a positive number');
  }

  const inputPath = getFullImagePath(filename);

  if (!fs.existsSync(inputPath)) {
    throw new Error(`Image not found: ${filename}`);
  }

  ensureThumbDir();

  const outputPath = getThumbPath(filename, width, height);

  if (fs.existsSync(outputPath)) {
    return { outputPath, fromCache: true };
  }

  await sharp(inputPath).resize(width, height).jpeg({ quality: 90 }).toFile(outputPath);

  return { outputPath, fromCache: false };
}
