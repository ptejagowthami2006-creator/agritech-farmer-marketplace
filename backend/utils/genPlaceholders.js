const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

const PROD_DIR = path.join(__dirname, '..', 'uploads', 'products');
const LAND_DIR = path.join(__dirname, '..', 'uploads', 'lands');
fs.mkdirSync(PROD_DIR, { recursive: true });
fs.mkdirSync(LAND_DIR, { recursive: true });

// Clear old product/land images.
for (const dir of [PROD_DIR, LAND_DIR]) {
  for (const f of fs.readdirSync(dir)) {
    if (f !== '.gitkeep') fs.unlinkSync(path.join(dir, f));
  }
}

function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
  }
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type);
  const crcBuf = Buffer.alloc(4);
  const all = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(all), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function makePng(w, h, r, g, b) {
  const sig = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2; // RGB 8-bit
  const rowSize = 1 + w * 3;
  const raw = Buffer.alloc(h * rowSize);
  for (let y = 0; y < h; y++) {
    const off = y * rowSize;
    raw[off] = 0; // filter none
    for (let x = 0; x < w; x++) {
      raw[off + 1 + x * 3] = r;
      raw[off + 2 + x * 3] = g;
      raw[off + 3 + x * 3] = b;
    }
  }
  const idat = chunk('IDAT', zlib.deflateRawSync(raw));
  return Buffer.concat([sig, chunk('IHDR', ihdr), idat, chunk('IEND', Buffer.alloc(0))]);
}

function hashColor(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  h = Math.abs(h);
  const r = 120 + (h % 90);
  const g = 100 + ((h >> 8) % 90);
  const b = 130 + ((h >> 16) % 70);
  return [r, g, b];
}

const RAW_PRODUCT_SLUGS = [
  'tomato','onion','potato','brinjal','ladys-finger','carrot','cabbage','cauliflower','beans','peas',
  'capsicum','cucumber','drumstick','bitter-gourd','bottle-gourd','ridge-gourd','pumpkin','radish',
  'beetroot','green-chilli','ginger','garlic','curry-leaves','coriander','mint','spinach','lemon',
  'sweet-potato','banana','mango','apple','orange','grapes','papaya','watermelon',
  'pineapple','guava','pomegranate','coconut','sapota','custard-apple','jackfruit','dragon-fruit',
  'rice','wheat','maize','ragi','jowar','bajra','toor-dal','moong-dal','chana','groundnut','sesame',
  'urad-dal','green-gram','milk','curd','paneer','ghee','butter','eggs','honey','jaggery',
  'turmeric','red-chilli-powder','black-pepper','cumin','mustard','cardamom','cloves','cinnamon',
  'tamarind',
];

const LAND_SLUGS = [
  'land-agricultural-1','land-farm-1','land-coconut-1','land-mango-1','land-banana-1','land-paddy-1',
  'land-vegetable-1','land-organic-1','land-dairy-1','land-poultry-1','land-dry-1','land-wet-1',
  'land-horticulture-1','land-plantation-1',
];

const manifest = { products: {}, lands: {} };

for (const slug of RAW_PRODUCT_SLUGS) {
  const [r, g, b] = hashColor('prod-' + slug);
  const buf = makePng(800, 600, r, g, b);
  const out = path.join(PROD_DIR, slug + '.png');
  fs.writeFileSync(out, buf);
  manifest.products[slug] = `/uploads/products/${slug}.png`;
}

for (const slug of LAND_SLUGS) {
  const [r, g, b] = hashColor('land-' + slug);
  const buf = makePng(800, 500, r, g, b);
  const out = path.join(LAND_DIR, slug + '.png');
  fs.writeFileSync(out, buf);
  manifest.lands[slug] = `/uploads/lands/${slug}.png`;
}

fs.writeFileSync(path.join(__dirname, 'catalogImages.json'), JSON.stringify(manifest, null, 2));
console.log(`Generated ${RAW_PRODUCT_SLUGS.length} product + ${LAND_SLUGS.length} land placeholder images.`);
console.log('catalogImages.json updated.');
