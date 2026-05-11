# Image Processing API

A Node.js/Express API that resizes and caches images on demand using the Sharp library.

## Setup

```bash
npm install
```

## Scripts

| Command | Description |
|---|---|
| `npm run build` | Compiles TypeScript to JavaScript in `dist/` |
| `npm start` | Starts the production server (run `build` first) |
| `npm test` | Runs the Jasmine test suite |
| `npm run lint` | Runs ESLint on source and test files |
| `npm run format` | Formats source and test files with Prettier |

## Project Structure

```
ImageProcessingAPI/
├── src/
│   ├── index.ts                  # Server entry point
│   ├── app.ts                    # Express app factory
│   ├── routes/
│   │   ├── index.ts              # Route aggregator
│   │   └── api/
│   │       └── images.ts         # /api/images route
│   └── utilities/
│       └── imageProcessor.ts     # Sharp image processing module
├── tests/
│   ├── api/
│   │   └── imageRouteSpec.ts     # Supertest endpoint tests
│   └── utilities/
│       └── imageProcessorSpec.ts # Unit tests for image processor
├── images/
│   ├── full/                     # Original source images (JPG)
│   └── thumb/                    # Cached resized images (auto-generated)
└── dist/                         # Compiled JS output
```

## API Endpoint

### `GET /api/images`

Resizes a source image to the specified dimensions and returns it. Results are cached to disk — repeated requests with the same parameters are served from the cache.

**Query Parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `filename` | string | Yes | Name of the image (without `.jpg` extension) in `images/full/` |
| `width` | integer | Yes | Target width in pixels (must be > 0) |
| `height` | integer | Yes | Target height in pixels (must be > 0) |

**Example**

```
GET http://localhost:3000/api/images?filename=fjord&width=400&height=300
```

Returns the resized JPEG image.

**Error Responses**

| Status | Condition |
|---|---|
| 400 | Missing `filename`, `width`, or `height` parameter |
| 400 | `width` or `height` is not a positive integer |
| 404 | Source image file not found in `images/full/` |
| 500 | Unexpected server error |

## Adding Images

Place `.jpg` images in the `images/full/` directory. Reference them by filename (without extension) via the API.

## Caching

Processed thumbnails are stored in `images/thumb/` using the naming convention `<filename>_<width>x<height>.jpg`. The server checks for the cached file before reprocessing.

## Development

To run the dev server with live TypeScript compilation:

```bash
npm run build && npm start
```
