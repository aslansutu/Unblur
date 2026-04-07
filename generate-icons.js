#!/usr/bin/env node
// Generates icons/icon16.png, icons/icon48.png, icons/icon128.png
// Uses only Node.js built-ins — no npm install required.

const zlib = require('zlib');
const fs = require('fs');
const path = require('path');

// CRC32 for PNG chunk integrity
const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = (c & 1) ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[i] = c;
  }
  return t;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = crcTable[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const t = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.concat([t, data]);
  const out = Buffer.alloc(4 + 4 + data.length + 4);
  out.writeUInt32BE(data.length, 0);
  t.copy(out, 4);
  data.copy(out, 8);
  out.writeUInt32BE(crc32(crcBuf), 8 + data.length);
  return out;
}

function makePNG(size, draw) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type: RGB
  // compression, filter, interlace = 0

  const raw = [];
  for (let y = 0; y < size; y++) {
    raw.push(0); // filter: None
    for (let x = 0; x < size; x++) {
      const [r, g, b] = draw(x, y, size);
      raw.push(r, g, b);
    }
  }

  const compressed = zlib.deflateSync(Buffer.from(raw));
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))]);
}

// Icon design: deep blue background, white eye with dark pupil
function draw(x, y, size) {
  const BG  = [30, 30, 46];   // dark blue-ish
  const FG  = [255, 255, 255]; // white
  const PUP = [30, 30, 46];   // pupil matches bg

  // Normalize to [-1, 1]
  const nx = (x / (size - 1)) * 2 - 1;
  const ny = (y / (size - 1)) * 2 - 1;

  // Rounded square background with slight padding
  const pad = 0.85;
  if (Math.abs(nx) > pad || Math.abs(ny) > pad) return BG;

  // Eye outline: horizontal ellipse
  const eyeOuter = (nx * nx) / (0.72 * 0.72) + (ny * ny) / (0.38 * 0.38) < 1;
  // Iris
  const iris = nx * nx + ny * ny < 0.16 * 0.16 * (size * size / 16);
  // Pupil (scale with size so it looks right at all resolutions)
  const r = 0.18;
  const pupil = nx * nx + ny * ny < r * r;

  if (pupil)    return PUP;
  if (iris)     return [137, 180, 250]; // blue-300
  if (eyeOuter) return FG;
  return BG;
}

const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) fs.mkdirSync(iconsDir);

for (const size of [16, 48, 128]) {
  const outPath = path.join(iconsDir, `icon${size}.png`);
  fs.writeFileSync(outPath, makePNG(size, draw));
  console.log(`Created ${outPath}`);
}
