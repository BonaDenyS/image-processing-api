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
        await (0, sharp_1.default)({
            create: { width: 200, height: 200, channels: 3, background: { r: 200, g: 100, b: 50 } },
        })
            .jpeg()
            .toFile(testImagePath);
    });
    afterAll(() => {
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
    describe('Success scenarios', () => {
        it('should return 200 and an image when valid params are provided', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&width=100&height=100`);
            expect(response.status).toBe(200);
            expect(response.headers['content-type']).toContain('image/jpeg');
        });
        it('should return 200 and serve from cache on repeated request', async () => {
            await request.get(`/api/images?filename=${testImageName}&width=200&height=200`);
            const response = await request.get(`/api/images?filename=${testImageName}&width=200&height=200`);
            expect(response.status).toBe(200);
        });
    });
    describe('Error scenarios — missing parameters', () => {
        it('should return 400 when filename is missing', async () => {
            const response = await request.get('/api/images?width=100&height=100');
            expect(response.status).toBe(400);
            expect(response.body.error).toContain('filename');
        });
        it('should return 400 when width is missing', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&height=100`);
            expect(response.status).toBe(400);
            expect(response.body.error).toContain('width');
        });
        it('should return 400 when height is missing', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&width=100`);
            expect(response.status).toBe(400);
            expect(response.body.error).toContain('height');
        });
    });
    describe('Error scenarios — invalid parameter values', () => {
        it('should return 400 when width is not a number', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&width=abc&height=100`);
            expect(response.status).toBe(400);
            expect(response.body.error).toContain('Width');
        });
        it('should return 400 when height is not a number', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&width=100&height=xyz`);
            expect(response.status).toBe(400);
            expect(response.body.error).toContain('Height');
        });
        it('should return 400 when width is zero', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&width=0&height=100`);
            expect(response.status).toBe(400);
        });
        it('should return 400 when height is negative', async () => {
            const response = await request.get(`/api/images?filename=${testImageName}&width=100&height=-5`);
            expect(response.status).toBe(400);
        });
    });
    describe('Error scenarios — file not found', () => {
        it('should return 404 when the image file does not exist', async () => {
            const response = await request.get('/api/images?filename=does_not_exist&width=100&height=100');
            expect(response.status).toBe(404);
            expect(response.body.error).toContain('not found');
        });
    });
});
//# sourceMappingURL=imageRouteSpec.js.map