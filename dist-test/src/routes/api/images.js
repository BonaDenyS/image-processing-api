"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const imageProcessor_1 = require("../../utilities/imageProcessor");
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    const { filename, width, height } = req.query;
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
    const parsedWidth = parseInt(width, 10);
    const parsedHeight = parseInt(height, 10);
    if (isNaN(parsedWidth) || parsedWidth <= 0) {
        res.status(400).json({ error: 'Width must be a positive integer' });
        return;
    }
    if (isNaN(parsedHeight) || parsedHeight <= 0) {
        res.status(400).json({ error: 'Height must be a positive integer' });
        return;
    }
    try {
        const result = await (0, imageProcessor_1.processImage)({
            filename: filename,
            width: parsedWidth,
            height: parsedHeight,
        });
        console.log(`Image ${filename} at ${parsedWidth}x${parsedHeight} - ${result.fromCache ? 'served from cache' : 'processed and cached'}`);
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