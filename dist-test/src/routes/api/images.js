"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const imageProcessor_1 = require("../../utilities/imageProcessor");
const router = (0, express_1.Router)();
/**
 * Validates that a string represents a strict positive integer
 * (rejects decimals, trailing chars like "500f", negatives, zero).
 */
function isPositiveInt(value) {
    return /^\d+$/.test(value) && Number(value) > 0;
}
/**
 * Validates that a filename contains only safe characters.
 * Allows letters, digits, underscores, and hyphens.
 * Prevents path traversal (../) and special characters.
 */
function isValidFilename(value) {
    return /^[a-zA-Z0-9_-]+$/.test(value);
}
/**
 * GET /api/images?filename=<name>&width=<w>&height=<h>
 *
 * Resizes a source JPG from images/full/ to the requested dimensions.
 * Caches the result in images/thumb/ — repeated requests are served
 * from the cached file without reprocessing.
 *
 * Query params:
 *   filename  - image name without extension (e.g. fjord)
 *   width     - positive integer (e.g. 400)
 *   height    - positive integer (e.g. 300)
 */
router.get('/', async (req, res) => {
    const { filename, width, height } = req.query;
    // --- Missing parameter checks ---
    if (!filename) {
        res.status(400).json({ error: 'Missing required parameter: filename' });
        return;
    }
    if (!width) {
        res.status(400).json({ error: 'Missing required parameter: width' });
        return;
    }
    if (!height) {
        res.status(400).json({ error: 'Missing required parameter: height' });
        return;
    }
    // --- Filename format validation ---
    if (!isValidFilename(filename)) {
        res
            .status(400)
            .json({ error: 'Invalid filename. Use only letters, numbers, underscores, and hyphens.' });
        return;
    }
    // --- Width validation: must be a strict positive integer ---
    if (!isPositiveInt(width)) {
        res.status(400).json({
            error: 'Width must be a positive integer greater than zero (e.g. 400)',
        });
        return;
    }
    // --- Height validation: must be a strict positive integer ---
    if (!isPositiveInt(height)) {
        res.status(400).json({
            error: 'Height must be a positive integer greater than zero (e.g. 300)',
        });
        return;
    }
    const parsedWidth = Number(width);
    const parsedHeight = Number(height);
    try {
        const result = await (0, imageProcessor_1.processImage)({
            filename: filename,
            width: parsedWidth,
            height: parsedHeight,
        });
        console.log(`[Image] ${filename} ${parsedWidth}x${parsedHeight} — ${result.fromCache ? 'cache hit' : 'processed & cached'}`);
        res.status(200).sendFile(result.outputPath);
    }
    catch (error) {
        if (error instanceof Error) {
            if (error.message.startsWith('Image not found')) {
                res.status(404).json({ error: error.message });
            }
            else {
                res.status(400).json({ error: error.message });
            }
        }
        else {
            res.status(500).json({ error: 'An unexpected error occurred' });
        }
    }
});
exports.default = router;
//# sourceMappingURL=images.js.map