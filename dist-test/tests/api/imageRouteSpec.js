"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const sharp_1 = __importDefault(require("sharp"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const app_1 = __importDefault(require("../../src/app"));
const request = (0, supertest_1.default)(app_1.default);
const FULL_DIR = path_1.default.join(process.cwd(), 'images', 'full');
const THUMB_DIR = path_1.default.join(process.cwd(), 'images', 'thumb');
describe('GET /api/images', () => {
    const testImageName = 'routetest';
    const testImagePath = path_1.default.join(FULL_DIR, `${testImageName}.jpg`);
    beforeAll(async () => {
        if (!fs_1.default.existsSync(FULL_DIR)) {
            fs_1.default.mkdirSync(FULL_DIR, { recursive: true });
        }
        // Create a valid 200×200 JPEG test fixture using Sharp
        await (0, sharp_1.default)({
            create: { width: 200, height: 200, channels: 3, background: { r: 200, g: 100, b: 50 } },
        })
            .jpeg()
            .toFile(testImagePath);
    });
    afterAll(() => {
        // Remove only thumbnails produced by this suite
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
    // ─── Success ─────────────────────────────────────────────────────────────────
    describe('Success scenarios', () => {
        it('should return 200 with Content-Type image/jpeg for valid params', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&width=100&height=100`);
            expect(response.status).toBe(200);
            expect(response.headers['content-type']).toContain('image/jpeg');
        });
        it('should return 200 on a repeated request (served from cache)', async () => {
            // Prime the cache
            await request.get(`/api/images?filename=${testImageName}&width=200&height=200`);
            // Second request must also succeed
            const response = await request.get(`/api/images?filename=${testImageName}&width=200&height=200`);
            expect(response.status).toBe(200);
        });
    });
    // ─── Missing parameters ───────────────────────────────────────────────────────
    describe('Error: missing parameters', () => {
        it('should return 400 with "filename" in message when filename is absent', async () => {
            const response = await request.get('/api/images?width=100&height=100');
            expect(response.status).toBe(400);
            expect(response.body.error).toContain('filename');
        });
        it('should return 400 with "width" in message when width is absent', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&height=100`);
            expect(response.status).toBe(400);
            expect(response.body.error).toContain('width');
        });
        it('should return 400 with "height" in message when height is absent', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&width=100`);
            expect(response.status).toBe(400);
            expect(response.body.error).toContain('height');
        });
    });
    // ─── Invalid filename ─────────────────────────────────────────────────────────
    describe('Error: invalid filename', () => {
        it('should return 400 for filename with path-traversal characters (../)', async () => {
            const response = await request.get('/api/images?filename=../etc/passwd&width=100&height=100');
            expect(response.status).toBe(400);
        });
        it('should return 400 for filename with special characters', async () => {
            const response = await request.get('/api/images?filename=my%20file!&width=100&height=100');
            expect(response.status).toBe(400);
        });
    });
    // ─── Invalid width / height ───────────────────────────────────────────────────
    describe('Error: invalid width or height values', () => {
        it('should return 400 when width is alphabetic (e.g. "abc")', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&width=abc&height=100`);
            expect(response.status).toBe(400);
            expect(response.body.error).toContain('Width');
        });
        it('should return 400 when width has trailing non-digit chars (e.g. "500f")', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&width=500f&height=100`);
            expect(response.status).toBe(400);
            expect(response.body.error).toContain('Width');
        });
        it('should return 400 when width is a decimal (e.g. "1.5")', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&width=1.5&height=100`);
            expect(response.status).toBe(400);
            expect(response.body.error).toContain('Width');
        });
        it('should return 400 when width is zero', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&width=0&height=100`);
            expect(response.status).toBe(400);
        });
        it('should return 400 when width is negative', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&width=-10&height=100`);
            expect(response.status).toBe(400);
        });
        it('should return 400 when height is alphabetic (e.g. "xyz")', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&width=100&height=xyz`);
            expect(response.status).toBe(400);
            expect(response.body.error).toContain('Height');
        });
        it('should return 400 when height has trailing non-digit chars (e.g. "500f")', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&width=100&height=500f`);
            expect(response.status).toBe(400);
            expect(response.body.error).toContain('Height');
        });
        it('should return 400 when height is a decimal (e.g. "1.5")', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&width=100&height=1.5`);
            expect(response.status).toBe(400);
            expect(response.body.error).toContain('Height');
        });
        it('should return 400 when height is zero', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&width=100&height=0`);
            expect(response.status).toBe(400);
        });
        it('should return 400 when height is negative', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&width=100&height=-5`);
            expect(response.status).toBe(400);
        });
    });
    // ─── File not found ───────────────────────────────────────────────────────────
    describe('Error: image file not found', () => {
        it('should return 404 when the source image does not exist in images/full/', async () => {
            const response = await request.get('/api/images?filename=does_not_exist&width=100&height=100');
            expect(response.status).toBe(404);
            expect(response.body.error).toContain('not found');
        });
        it('should return 404 for a filename with valid chars but no matching file', async () => {
            const response = await request.get('/api/images?filename=fjord123&width=200&height=200');
            expect(response.status).toBe(404);
            expect(response.body.error).toContain('not found');
        });
    });
});
//# sourceMappingURL=imageRouteSpec.js.map