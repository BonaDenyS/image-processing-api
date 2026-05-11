import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import {
  processImage,
  getThumbPath,
  getFullImagePath,
  ensureThumbDir,
} from '../../src/utilities/imageProcessor';

const THUMB_DIR = path.join(process.cwd(), 'images', 'thumb');
const FULL_DIR = path.join(process.cwd(), 'images', 'full');

describe('imageProcessor utility', () => {
  const testImageName = 'testimage';
  const testImagePath = path.join(FULL_DIR, `${testImageName}.jpg`);

  beforeAll(async () => {
    if (!fs.existsSync(FULL_DIR)) {
      fs.mkdirSync(FULL_DIR, { recursive: true });
    }
    await sharp({
      create: { width: 200, height: 200, channels: 3, background: { r: 100, g: 150, b: 200 } },
    })
      .jpeg()
      .toFile(testImagePath);
  });

  afterAll(() => {
    const thumbPattern = new RegExp(`^${testImageName}_\\d+x\\d+\\.jpg$`);
    if (fs.existsSync(THUMB_DIR)) {
      fs.readdirSync(THUMB_DIR)
        .filter((f) => thumbPattern.test(f))
        .forEach((f) => fs.unlinkSync(path.join(THUMB_DIR, f)));
    }
    if (fs.existsSync(testImagePath)) {
      fs.unlinkSync(testImagePath);
    }
  });

  describe('getFullImagePath', () => {
    it('should return the correct full image path', () => {
      const result = getFullImagePath('fjord');
      expect(result).toContain(path.join('images', 'full', 'fjord.jpg'));
    });
  });

  describe('getThumbPath', () => {
    it('should return the correct thumbnail path with dimensions', () => {
      const result = getThumbPath('fjord', 200, 200);
      expect(result).toContain(path.join('images', 'thumb', 'fjord_200x200.jpg'));
    });
  });

  describe('ensureThumbDir', () => {
    it('should create the thumb directory if it does not exist', () => {
      ensureThumbDir();
      expect(fs.existsSync(THUMB_DIR)).toBeTrue();
    });
  });

  describe('processImage', () => {
    it('should process a valid image and return the output path', async () => {
      const result = await processImage({
        filename: testImageName,
        width: 100,
        height: 100,
      });

      expect(result.outputPath).toContain(`${testImageName}_100x100.jpg`);
      expect(fs.existsSync(result.outputPath)).toBeTrue();
    });

    it('should serve from cache on second request for same dimensions', async () => {
      await processImage({ filename: testImageName, width: 150, height: 150 });

      const result = await processImage({
        filename: testImageName,
        width: 150,
        height: 150,
      });

      expect(result.fromCache).toBeTrue();
    });

    it('should not use cache for different dimensions', async () => {
      const thumbPath = getThumbPath(testImageName, 77, 77);
      if (fs.existsSync(thumbPath)) fs.unlinkSync(thumbPath);

      const result = await processImage({
        filename: testImageName,
        width: 77,
        height: 77,
      });

      expect(result.fromCache).toBeFalse();
    });

    it('should throw an error for a missing image file', async () => {
      await expectAsync(
        processImage({ filename: 'nonexistent', width: 100, height: 100 }),
      ).toBeRejectedWithError(/Image not found/);
    });

    it('should throw an error when filename is empty', async () => {
      await expectAsync(
        processImage({ filename: '', width: 100, height: 100 }),
      ).toBeRejectedWithError(/Filename is required/);
    });

    it('should throw an error when width is zero', async () => {
      await expectAsync(
        processImage({ filename: testImageName, width: 0, height: 100 }),
      ).toBeRejectedWithError(/Width must be a positive number/);
    });

    it('should throw an error when height is negative', async () => {
      await expectAsync(
        processImage({ filename: testImageName, width: 100, height: -1 }),
      ).toBeRejectedWithError(/Height must be a positive number/);
    });
  });
});
