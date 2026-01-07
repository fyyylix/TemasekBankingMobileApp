// This script generates placeholder icons for the app
// Run: node generate-icons.js

const fs = require('fs');
const path = require('path');

// Simple 1x1 pixel PNG in base64 (placeholder - replace with real icons)
// For a real app, use proper 1024x1024 icon.png, 1024x1024 splash.png, etc.

// Create a simple colored PNG using raw bytes
function createSimplePNG(width, height, r, g, b) {
  // This creates a minimal valid PNG
  // For production, use a proper image library or design tool
  
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  
  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData.writeUInt8(8, 8); // bit depth
  ihdrData.writeUInt8(2, 9); // color type (RGB)
  ihdrData.writeUInt8(0, 10); // compression
  ihdrData.writeUInt8(0, 11); // filter
  ihdrData.writeUInt8(0, 12); // interlace
  
  const ihdrCrc = crc32(Buffer.concat([Buffer.from('IHDR'), ihdrData]));
  const ihdr = Buffer.concat([
    Buffer.from([0, 0, 0, 13]),
    Buffer.from('IHDR'),
    ihdrData,
    Buffer.from([(ihdrCrc >> 24) & 0xff, (ihdrCrc >> 16) & 0xff, (ihdrCrc >> 8) & 0xff, ihdrCrc & 0xff])
  ]);
  
  // IDAT chunk (image data)
  const rawData = [];
  for (let y = 0; y < height; y++) {
    rawData.push(0); // filter byte
    for (let x = 0; x < width; x++) {
      rawData.push(r, g, b);
    }
  }
  
  const compressed = deflate(Buffer.from(rawData));
  const idatCrc = crc32(Buffer.concat([Buffer.from('IDAT'), compressed]));
  const idatLen = Buffer.alloc(4);
  idatLen.writeUInt32BE(compressed.length, 0);
  const idat = Buffer.concat([
    idatLen,
    Buffer.from('IDAT'),
    compressed,
    Buffer.from([(idatCrc >> 24) & 0xff, (idatCrc >> 16) & 0xff, (idatCrc >> 8) & 0xff, idatCrc & 0xff])
  ]);
  
  // IEND chunk
  const iendCrc = crc32(Buffer.from('IEND'));
  const iend = Buffer.concat([
    Buffer.from([0, 0, 0, 0]),
    Buffer.from('IEND'),
    Buffer.from([(iendCrc >> 24) & 0xff, (iendCrc >> 16) & 0xff, (iendCrc >> 8) & 0xff, iendCrc & 0xff])
  ]);
  
  return Buffer.concat([signature, ihdr, idat, iend]);
}

// Simple CRC32 implementation
function crc32(data) {
  let crc = 0xffffffff;
  const table = [];
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[i] = c;
  }
  for (let i = 0; i < data.length; i++) {
    crc = table[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

// Simple deflate (using zlib)
function deflate(data) {
  const zlib = require('zlib');
  return zlib.deflateSync(data);
}

// Generate icons
const assetsDir = path.join(__dirname, 'assets');

// Icon (1024x1024) - Dark blue with accent
console.log('Generating icon.png...');
fs.writeFileSync(path.join(assetsDir, 'icon.png'), createSimplePNG(1024, 1024, 26, 26, 46));

// Adaptive icon (1024x1024)
console.log('Generating adaptive-icon.png...');
fs.writeFileSync(path.join(assetsDir, 'adaptive-icon.png'), createSimplePNG(1024, 1024, 233, 69, 96));

// Splash (1284x2778 for modern phones)
console.log('Generating splash.png...');
fs.writeFileSync(path.join(assetsDir, 'splash.png'), createSimplePNG(1284, 2778, 26, 26, 46));

// Favicon (48x48)
console.log('Generating favicon.png...');
fs.writeFileSync(path.join(assetsDir, 'favicon.png'), createSimplePNG(48, 48, 26, 26, 46));

console.log('✅ Icons generated successfully!');
console.log('');
console.log('NOTE: These are placeholder solid-color icons.');
console.log('For a production app, replace with proper designed icons:');
console.log('  - icon.png: 1024x1024 app icon');
console.log('  - adaptive-icon.png: 1024x1024 foreground for Android');
console.log('  - splash.png: 1284x2778 splash screen');
console.log('  - favicon.png: 48x48 web favicon');
