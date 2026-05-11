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

/** Returns an absolute path inside images/<subdir>. Uses process.cwd() so the
 *  path is correct regardless of compilation output directory depth. */
function imagesDir(...segments: string[]): string {
  return path.join(process.cwd(), 'images', ...segments);
}

/** Ensure the thumbnail cache directory exists. */
export function ensureThumbDir(): void {
  const thumbDir = imagesDir('thumb');
  if (!fs.existsSync(thumbDir)) {
    fs.mkdirSync(thumbDir, { recursive: true });
  }
}

/** Returns the absolute path for a cached thumbnail. */
export function getThumbPath(filename: string, width: number, height: number): string {
  const name = path.parse(filename).name;
  return imagesDir('thumb', `${name}_${width}x${height}.jpg`);
}

/** Returns the absolute path for a source image. */
export function getFullImagePath(filename: string): string {
  const name = path.parse(filename).name;
  return imagesDir('full', `${name}.jpg`);
}

/**
 * Resizes the source image to the requested dimensions.
 * Returns the output path and whether the result was served from cache.
 *
 * Throws descriptive Error instances for all failure scenarios so callers
 * can map them to appropriate HTTP status codes.
 */
export async function processImage(options: ImageProcessOptions): Promise<ImageProcessResult> {
  const { filename, width, height } = options;

  if (!filename || filename.trim() === '') {
    throw new Error('Filename is required');
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(filename)) {
    throw new Error('Invalid filename. Use only letters, numbers, underscores, and hyphens.');
  }

  if (!Number.isFinite(width) || !Number.isInteger(width) || width <= 0) {
    throw new Error('Width must be a positive integer greater than zero');
  }

  if (!Number.isFinite(height) || !Number.isInteger(height) || height <= 0) {
    throw new Error('Height must be a positive integer greater than zero');
  }

  const inputPath = getFullImagePath(filename);

  if (!fs.existsSync(inputPath)) {
    throw new Error(`Image not found: ${filename}`);
  }

  ensureThumbDir();

  const outputPath = getThumbPath(filename, width, height);

  // Serve from cache if the thumbnail already exists
  if (fs.existsSync(outputPath)) {
    return { outputPath, fromCache: true };
  }

  await sharp(inputPath).resize(width, height).jpeg({ quality: 90 }).toFile(outputPath);

  return { outputPath, fromCache: false };
}
