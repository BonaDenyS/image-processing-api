"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ensureThumbDir = ensureThumbDir;
exports.getThumbPath = getThumbPath;
exports.getFullImagePath = getFullImagePath;
exports.processImage = processImage;
const sharp_1 = __importDefault(require("sharp"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
/** Returns an absolute path inside images/<subdir>. Uses process.cwd() so the
 *  path is correct regardless of compilation output directory depth. */
function imagesDir(...segments) {
    return path_1.default.join(process.cwd(), 'images', ...segments);
}
/** Ensure the thumbnail cache directory exists. */
function ensureThumbDir() {
    const thumbDir = imagesDir('thumb');
    if (!fs_1.default.existsSync(thumbDir)) {
        fs_1.default.mkdirSync(thumbDir, { recursive: true });
    }
}
/** Returns the absolute path for a cached thumbnail. */
function getThumbPath(filename, width, height) {
    const name = path_1.default.parse(filename).name;
    return imagesDir('thumb', `${name}_${width}x${height}.jpg`);
}
/** Returns the absolute path for a source image. */
function getFullImagePath(filename) {
    const name = path_1.default.parse(filename).name;
    return imagesDir('full', `${name}.jpg`);
}
/**
 * Resizes the source image to the requested dimensions.
 * Returns the output path and whether the result was served from cache.
 *
 * Throws descriptive Error instances for all failure scenarios so callers
 * can map them to appropriate HTTP status codes.
 */
async function processImage(options) {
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
    if (!fs_1.default.existsSync(inputPath)) {
        throw new Error(`Image not found: ${filename}`);
    }
    ensureThumbDir();
    const outputPath = getThumbPath(filename, width, height);
    // Serve from cache if the thumbnail already exists
    if (fs_1.default.existsSync(outputPath)) {
        return { outputPath, fromCache: true };
    }
    await (0, sharp_1.default)(inputPath).resize(width, height).jpeg({ quality: 90 }).toFile(outputPath);
    return { outputPath, fromCache: false };
}
//# sourceMappingURL=imageProcessor.js.map