# Image Processing API

A Node.js / Express API that resizes and caches images on demand using the Sharp library.

---

## Quick Start

```bash
npm install          # install dependencies
npm run setup        # create sample images in images/full/
npm run build        # compile TypeScript → dist/
npm start            # start the server on port 3000
```

Then open your browser or use curl:

```
http://localhost:3000/api/images?filename=fjord&width=400&height=300
```

---

## All npm Scripts

| Script | What it does |
|---|---|
| `npm run build` | Compiles TypeScript source (`src/`) → `dist/` |
| `npm start` | Starts the production server (run `build` first) |
| `npm test` | Compiles tests then runs the Jasmine suite (32 specs) |
| `npm run lint` | Runs ESLint on `src/` and `tests/` |
| `npm run format` | Formats source and test files with Prettier |
| `npm run setup` | Generates four sample JPEG images in `images/full/` |

---

## Project Structure

```
ImageProcessingAPI/
├── src/
│   ├── index.ts                    # Server entry point (port binding)
│   ├── app.ts                      # Express app factory
│   ├── routes/
│   │   ├── index.ts                # Route aggregator
│   │   └── api/
│   │       └── images.ts           # GET /api/images handler
│   └── utilities/
│       └── imageProcessor.ts       # Sharp processing module (imported by route)
├── tests/
│   ├── api/
│   │   └── imageRouteSpec.ts       # SuperTest endpoint tests (20 specs)
│   └── utilities/
│       └── imageProcessorSpec.ts   # Unit tests for the processor (12 specs)
├── images/
│   ├── full/                       # Source images (.jpg) — add yours here
│   └── thumb/                      # Cached resized images (auto-generated)
├── scripts/
│   └── createSampleImages.js       # Generates sample images via Sharp
└── dist/                           # Compiled JS output (git-ignored)
```

---

## API Endpoint

### `GET /api/images`

Resizes a source JPEG to the requested dimensions and returns it.  
The first request processes and saves the thumbnail; subsequent requests with the same
parameters are served instantly from the `images/thumb/` cache.

**Query Parameters**

| Parameter | Type | Required | Description |
|---|---|---|---|
| `filename` | string | ✅ | Name of the image **without** extension (letters, digits, `_`, `-` only) |
| `width` | positive integer | ✅ | Output width in pixels |
| `height` | positive integer | ✅ | Output height in pixels |

**Example requests**

```
# Valid — returns resized JPEG
GET /api/images?filename=fjord&width=400&height=300

# Valid — served from cache on second call
GET /api/images?filename=fjord&width=400&height=300
```

---

## Error Responses

All errors are returned as JSON with an appropriate HTTP status code.

### 400 Bad Request

| Scenario | Example | Response body |
|---|---|---|
| Missing `filename` | `?width=100&height=100` | `{"error":"Missing required parameter: filename"}` |
| Missing `width` | `?filename=fjord&height=100` | `{"error":"Missing required parameter: width"}` |
| Missing `height` | `?filename=fjord&width=100` | `{"error":"Missing required parameter: height"}` |
| Invalid filename chars | `?filename=../etc/passwd` | `{"error":"Invalid filename. Use only letters, numbers, underscores, and hyphens."}` |
| Non-numeric width | `?width=abc&height=100` | `{"error":"Width must be a positive integer greater than zero (e.g. 400)"}` |
| Trailing chars in width | `?width=500f&height=100` | `{"error":"Width must be a positive integer greater than zero (e.g. 400)"}` |
| Decimal width | `?width=1.5&height=100` | `{"error":"Width must be a positive integer greater than zero (e.g. 400)"}` |
| Zero / negative width | `?width=0&height=100` | `{"error":"Width must be a positive integer greater than zero (e.g. 400)"}` |
| Same rules apply to height | `?width=100&height=500f` | `{"error":"Height must be a positive integer greater than zero (e.g. 300)"}` |

### 404 Not Found

| Scenario | Example | Response body |
|---|---|---|
| Source image missing | `?filename=fjord123&width=200&height=200` | `{"error":"Image not found: fjord123"}` |

### 500 Internal Server Error

Returned only for truly unexpected errors (not user input related).

---

## Adding Your Own Images

1. Copy a `.jpg` file into `images/full/`  
2. Reference it by filename (without the extension) in the API URL

```
# If you added  images/full/mountains.jpg
GET /api/images?filename=mountains&width=800&height=600
```

---

## Caching

Resized thumbnails are stored as `images/thumb/<filename>_<width>x<height>.jpg`.  
Deleting `images/thumb/` clears the cache; the server recreates it automatically on the
next request.
