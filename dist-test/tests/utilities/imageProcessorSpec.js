"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sharp_1 = __importDefault(require("sharp"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const imageProcessor_1 = require("../../src/utilities/imageProcessor");
const THUMB_DIR = path_1.default.join(process.cwd(), 'images', 'thumb');
const FULL_DIR = path_1.default.join(process.cwd(), 'images', 'full');
describe('imageProcessor utility', () => {
    const testImageName = 'testimage';
    const testImagePath = path_1.default.join(FULL_DIR, `${testImageName}.jpg`);
    beforeAll(async () => {
        if (!fs_1.default.existsSync(FULL_DIR)) {
            fs_1.default.mkdirSync(FULL_DIR, { recursive: true });
        }
        // Use Sharp itself to create a valid test JPEG (200×200 solid-colour image)
        await (0, sharp_1.default)({
            create: { width: 200, height: 200, channels: 3, background: { r: 100, g: 150, b: 200 } },
        })
            .jpeg()
            .toFile(testImagePath);
    });
    afterAll(() => {
        // Remove only the thumbnails created by this suite
        const thumbPattern = new RegExp(`^${testImageName}_\\d+x\\d+\\.jpg$`);
        if (fs_1.default.existsSync(THUMB_DIR)) {
            fs_1.default.readdirSync(THUMB_DIR)
                .filter((f) => thumbPattern.test(f))
                .forEach((f) => fs_1.default.unlinkSync(path_1.default.join(THUMB_DIR, f)));
        }
        if (fs_1.default.existsSync(testImagePath)) {
            fs_1.default.unlinkSync(testImagePath);
        }
    });
    // ─── Path helpers ────────────────────────────────────────────────────────────
    describe('getFullImagePath', () => {
        it('should return the correct full image path', () => {
            const result = (0, imageProcessor_1.getFullImagePath)('fjord');
            expect(result).toContain(path_1.default.join('images', 'full', 'fjord.jpg'));
        });
    });
    describe('getThumbPath', () => {
        it('should return the correct thumbnail path with dimensions', () => {
            const result = (0, imageProcessor_1.getThumbPath)('fjord', 200, 200);
            expect(result).toContain(path_1.default.join('images', 'thumb', 'fjord_200x200.jpg'));
        });
    });
    describe('ensureThumbDir', () => {
        it('should create the thumb directory if it does not exist', () => {
            (0, imageProcessor_1.ensureThumbDir)();
            expect(fs_1.default.existsSync(THUMB_DIR)).toBeTrue();
        });
    });
    // ─── processImage — success paths ────────────────────────────────────────────
    describe('processImage — success', () => {
        it('should process a valid image and save the resized file', async () => {
            const result = await (0, imageProcessor_1.processImage)({ filename: testImageName, width: 100, height: 100 });
            expect(result.outputPath).toContain(`${testImageName}_100x100.jpg`);
            expect(fs_1.default.existsSync(result.outputPath)).toBeTrue();
            expect(result.fromCache).toBeFalse();
        });
        it('should report fromCache=true on a repeated request for the same dimensions', async () => {
            // First call processes and caches
            await (0, imageProcessor_1.processImage)({ filename: testImageName, width: 150, height: 150 });
            // Second call should hit the cache
            const result = await (0, imageProcessor_1.processImage)({ filename: testImageName, width: 150, height: 150 });
            expect(result.fromCache).toBeTrue();
        });
        it('should report fromCache=false for dimensions not yet cached', async () => {
            const thumbPath = (0, imageProcessor_1.getThumbPath)(testImageName, 77, 77);
            if (fs_1.default.existsSync(thumbPath))
                fs_1.default.unlinkSync(thumbPath);
            const result = await (0, imageProcessor_1.processImage)({ filename: testImageName, width: 77, height: 77 });
            expect(result.fromCache).toBeFalse();
        });
    });
    // ─── processImage — error paths ──────────────────────────────────────────────
    describe('processImage — invalid filename', () => {
        it('should throw when filename is an empty string', async () => {
            await expectAsync((0, imageProcessor_1.processImage)({ filename: '', width: 100, height: 100 })).toBeRejectedWithError(/Filename is required/);
        });
        it('should throw when filename contains path-traversal characters', async () => {
            await expectAsync((0, imageProcessor_1.processImage)({ filename: '../etc/passwd', width: 100, height: 100 })).toBeRejectedWithError(/Invalid filename/);
        });
        it('should throw when image file does not exist in images/full/', async () => {
            await expectAsync((0, imageProcessor_1.processImage)({ filename: 'nonexistent', width: 100, height: 100 })).toBeRejectedWithError(/Image not found/);
        });
    });
    describe('processImage — invalid width/height', () => {
        it('should throw when width is zero', async () => {
            await expectAsync((0, imageProcessor_1.processImage)({ filename: testImageName, width: 0, height: 100 })).toBeRejectedWithError(/Width must be a positive integer/);
        });
        it('should throw when width is negative', async () => {
            await expectAsync((0, imageProcessor_1.processImage)({ filename: testImageName, width: -50, height: 100 })).toBeRejectedWithError(/Width must be a positive integer/);
        });
        it('should throw when height is zero', async () => {
            await expectAsync((0, imageProcessor_1.processImage)({ filename: testImageName, width: 100, height: 0 })).toBeRejectedWithError(/Height must be a positive integer/);
        });
        it('should throw when height is negative', async () => {
            await expectAsync((0, imageProcessor_1.processImage)({ filename: testImageName, width: 100, height: -1 })).toBeRejectedWithError(/Height must be a positive integer/);
        });
    });
});
//# sourceMappingURL=imageProcessorSpec.js.map