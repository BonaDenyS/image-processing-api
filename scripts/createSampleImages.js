/**
 * Creates sample JPG images in images/full/ for testing the API.
 * Run with:  npm run setup
 */

const sharp = require('sharp');
const path = require('path');
const fs = require('fs');

const FULL_DIR = path.join(__dirname, '..', 'images', 'full');

if (!fs.existsSync(FULL_DIR)) {
  fs.mkdirSync(FULL_DIR, { recursive: true });
}

const samples = [
  { name: 'fjord', r: 52, g: 101, b: 164 },
  { name: 'encenadaport', r: 180, g: 120, b: 60 },
  { name: 'icelandwaterfall', r: 100, g: 160, b: 200 },
  { name: 'santamonica', r: 240, g: 180, b: 80 },
];

async function main() {
  for (const img of samples) {
    const dest = path.join(FULL_DIR, `${img.name}.jpg`);
    if (fs.existsSync(dest)) {
      console.log(`  skip  ${img.name}.jpg  (already exists)`);
      continue;
    }
    await sharp({
      create: {
        width: 1920,
        height: 1080,
        channels: 3,
        background: { r: img.r, g: img.g, b: img.b },
      },
    })
      .jpeg({ quality: 80 })
      .toFile(dest);
    console.log(`created ${img.name}.jpg`);
  }
  console.log('\nDone. Place your own .jpg files in images/full/ to use them with the API.\n');
}

main().catch((err) => {
  console.error('Error creating sample images:', err.message);
  process.exit(1);
});
