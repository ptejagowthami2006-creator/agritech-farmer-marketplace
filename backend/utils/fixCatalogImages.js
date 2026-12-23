const fs = require('fs');
const path = require('path');

const PROD_DIR = path.join(__dirname, '..', 'uploads', 'products');
const LAND_DIR = path.join(__dirname, '..', 'uploads', 'lands');
fs.mkdirSync(PROD_DIR, { recursive: true });
fs.mkdirSync(LAND_DIR, { recursive: true });

// Fresh start: remove old product/land images so no wrong file survives.
for (const dir of [PROD_DIR, LAND_DIR]) {
  for (const f of fs.readdirSync(dir)) {
    if (f !== '.gitkeep') fs.unlinkSync(path.join(dir, f));
  }
}

const UA = 'AgriTechMarketplaceDemo/1.0 (educational-project; contact: dev@localhost)';
const SLEEP_MS = 1500;
const MIN_BYTES = 12000;
const MAX_BYTES = 2000000;

const PRODUCT_TERMS = {
  tomato: ['ripe tomatoes', 'tomato'],
  onion: ['red onions', 'onion bulbs'],
  potato: ['potatoes', 'red potatoes'],
  brinjal: ['eggplant fruit', 'aubergine'],
  'ladys-finger': ['okra pods', "lady's finger"],
  carrot: ['carrots', 'carrot bowl'],
  cabbage: ['cabbage head', 'cabbage'],
  cauliflower: ['cauliflower head', 'cauliflower'],
  beans: ['green beans', 'french beans'],
  peas: ['green peas bowl', 'green peas'],
  capsicum: ['bell peppers', 'capsicum'],
  cucumber: ['cucumbers', 'cucumber'],
  drumstick: ['moringa drumsticks', 'drumstick vegetable', 'moringa pods'],
  'bitter-gourd': ['bitter gourd', 'bitter melon', 'karela vegetable'],
  'bottle-gourd': ['bottle gourd', 'lauki', 'calabash fruit'],
  'ridge-gourd': ['ridge gourd', 'luffa acutangula'],
  pumpkin: ['pumpkin fruit', 'pumpkin'],
  radish: ['radish', 'white radish'],
  beetroot: ['beetroot', 'beets'],
  'green-chilli': ['green chillies', 'green chili'],
  ginger: ['ginger root', 'fresh ginger root'],
  garlic: ['garlic bulbs', 'garlic'],
  'curry-leaves': ['curry leaves', 'curry leaf'],
  coriander: ['fresh coriander', 'cilantro bunch', 'coriander leaves'],
  mint: ['mint leaves', 'fresh mint leaves'],
  spinach: ['spinach leaves', 'fresh spinach'],
  lemon: ['lemons', 'yellow lemons'],
  'sweet-potato': ['sweet potatoes', 'sweet potato'],
  banana: ['bananas', 'banana fruit'],
  mango: ['mangoes', 'mango fruit'],
  apple: ['apples', 'red apples'],
  orange: ['oranges', 'fresh oranges'],
  grapes: ['green grapes bunch', 'green grapes'],
  papaya: ['papaya fruit', 'papaya'],
  watermelon: ['watermelon', 'fresh watermelon'],
  pineapple: ['pineapple fruit', 'pineapple'],
  guava: ['guava fruit', 'guava'],
  pomegranate: ['pomegranate fruit', 'pomegranate'],
  coconut: ['coconut', 'fresh coconuts'],
  sapota: ['sapodilla fruit', 'sapota fruit', 'chikoo'],
  'custard-apple': ['custard apple fruit', 'sugar apple', 'sitaphal'],
  jackfruit: ['jackfruit fruit', 'jackfruit'],
  'dragon-fruit': ['dragon fruit', 'pitaya fruit'],
  rice: ['raw rice grains', 'rice grains'],
  wheat: ['wheat grains', 'wheat'],
  maize: ['maize grains', 'corn grains'],
  ragi: ['finger millet grain', 'ragi'],
  jowar: ['sorghum grain', 'jowar grain'],
  bajra: ['pearl millet grain', 'bajra'],
  'toor-dal': ['toor dal', 'split pigeon peas', 'arhar dal'],
  'moong-dal': ['moong dal', 'split mung beans', 'yellow moong dal'],
  chana: ['chickpeas bowl', 'kabuli chana', 'white chickpeas'],
  groundnut: ['groundnuts', 'peanuts in bowl'],
  sesame: ['sesame seeds'],
  'urad-dal': ['urad dal', 'black gram'],
  'green-gram': ['green gram beans', 'whole mung beans'],
  milk: ['glass of milk', 'fresh milk'],
  curd: ['curd bowl', 'dahi bowl', 'yogurt bowl'],
  paneer: ['paneer cubes', 'fresh paneer'],
  ghee: ['ghee bowl', 'pure cow ghee'],
  butter: ['fresh butter', 'butter slab'],
  eggs: ['brown eggs', 'country eggs'],
  honey: ['honey jar', 'raw honey jar'],
  jaggery: ['jaggery block', 'gur jaggery'],
  turmeric: ['turmeric powder', 'turmeric powder bowl'],
  'red-chilli-powder': ['red chilli powder', 'chili powder'],
  'black-pepper': ['black peppercorns', 'black pepper'],
  cumin: ['cumin seeds', 'jeera seeds'],
  mustard: ['mustard seeds', 'black mustard seeds'],
  cardamom: ['cardamom pods', 'green cardamom pods'],
  cloves: ['cloves spice', 'clove buds'],
  cinnamon: ['cinnamon sticks', 'ceylon cinnamon bark'],
  tamarind: ['tamarind pods', 'seedless tamarind'],
};

const LAND_TERMS = {
  'land-agricultural-1': ['farmland', 'agricultural field'],
  'land-farm-1': ['farm field', 'farmland'],
  'land-coconut-1': ['coconut farm', 'coconut grove'],
  'land-mango-1': ['mango orchard', 'mango trees'],
  'land-banana-1': ['banana plantation', 'banana farm'],
  'land-paddy-1': ['paddy field', 'rice paddy'],
  'land-vegetable-1': ['vegetable farm', 'market garden'],
  'land-organic-1': ['organic farm', 'organic vegetable farm'],
  'land-dairy-1': ['dairy farm', 'dairy farmland'],
  'land-poultry-1': ['poultry farm', 'chicken farm'],
  'land-dry-1': ['dryland farming', 'arid farmland', 'dry land farm'],
  'land-wet-1': ['irrigated field', 'canal irrigation', 'wetland agriculture'],
  'land-horticulture-1': ['horticulture farm', 'plant nursery', 'greenhouse farm'],
  'land-plantation-1': ['crop plantation', 'agricultural plantation'],
};

const PRODUCT_BAD_WORDS = [
  'field', 'farm', 'plantation', 'orchard', 'grove', 'tree', 'trees', 'growing',
  'cultivation', 'seedling', 'nursery', 'greenhouse', 'illustration', 'drawing',
  'painting', 'sketch', 'engraving', 'botanical', 'herbarium', 'specimen',
  'pressed', 'flower', 'flowers', 'blossom', 'svg', 'icon', 'logo',
  'koehler', 'kohler', 'medizinal', 'pflanzen', 'varianten', 'noodles', 'beef',
  'pork', 'meat', 'chicken', 'mutton', 'fish', 'dish', 'cuisine', 'meal', 'cooked',
  'cook', 'cooking', 'curry', 'recipe', 'restaurant', 'thali', 'fried', 'roast',
  'salad', 'soup', 'stew', 'panoramio', 'travel', 'bazaar', 'supermarket',
  'shop', 'packet', 'brand', 'label', 'packet', 'masala', 'powder packet',
  'spice box', 'spice jar', 'jar of',
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const apiGet = async (url) => {
  let lastErr;
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (res.status === 429) {
        await sleep(8000 * (attempt + 1));
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      lastErr = err;
      await sleep(2000 * (attempt + 1));
    }
  }
  throw lastErr;
};

const searchFiles = async (terms) => {
  for (const term of terms) {
    const url =
      `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(term)}` +
      `&gsrnamespace=6&gsrlimit=15&prop=imageinfo&iiprop=url%7Csize%7Cmime%7Cwidth%7Cheight&format=json`;
    let data;
    try {
      data = await apiGet(url);
    } catch (err) {
      console.warn(`    API error for term "${term}": ${err.message}`);
      await sleep(SLEEP_MS);
      continue;
    }
    const pages = data.query && data.query.pages ? Object.values(data.query.pages) : [];
    const candidates = [];
    for (const page of pages) {
      const info = (page.imageinfo || [])[0];
      if (!info || !info.url) continue;
      const title = (page.title || '').toLowerCase();
      if (!info.url.startsWith('https://upload.wikimedia.org/')) continue;
      if (!/image\/(jpeg|jpg|png|webp)/i.test(info.mime || '')) continue;
      if ((info.size || 0) > MAX_BYTES) continue;
      if ((info.width || 0) < 400 || (info.height || 0) < 300) continue;
      if (PRODUCT_BAD_WORDS.some((w) => title.includes(w))) continue;
      const boost = terms.some((t) => t.split(' ').some((w) => w.length > 3 && title.includes(w.toLowerCase()))) ? 2 : 0;
      const sizeScore = Math.min(info.size || 0, 500000);
      candidates.push({ url: info.url, title: page.title, score: boost + sizeScore / 100000, mime: info.mime, size: info.size });
    }
    if (candidates.length > 0) {
      candidates.sort((a, b) => b.score - a.score);
      return candidates[0];
    }
    await sleep(SLEEP_MS);
  }
  return null;
};

const extFor = (mime) => {
  if (/jpeg|jpg/i.test(mime)) return '.jpg';
  if (/png/i.test(mime)) return '.png';
  if (/webp/i.test(mime)) return '.webp';
  return '.jpg';
};

const downloadFile = async (url, outPath) => {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const ctype = res.headers.get('content-type') || '';
  if (!ctype.startsWith('image/')) throw new Error(`Not image: ${ctype}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < MIN_BYTES) throw new Error(`Too small: ${buf.length}`);
  if (buf.length > MAX_BYTES) throw new Error(`Too large: ${buf.length}`);
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isWebp = buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP';
  if (!isJpeg && !isPng && !isWebp) throw new Error(`Unsupported image format: ${ctype}`);
  fs.writeFileSync(outPath, buf);
  return buf.length;
};

const run = async () => {
  const manifest = { products: {}, lands: {} };
  const misses = [];

  const processBucket = async (dir, termsMap, prefix) => {
    for (const [slug, terms] of Object.entries(termsMap)) {
      const outPath = path.join(dir, `${slug}.jpg`);
      let saved = false;
      const pick = await searchFiles(terms);
      if (pick) {
        const ext = extFor(pick.mime);
        const finalPath = path.join(dir, `${slug}${ext}`);
        try {
          const bytes = await downloadFile(pick.url, finalPath);
          manifest[prefix][slug] = `/uploads/${prefix}/${slug}${ext}`;
          console.log(`  [OK] ${prefix}:${slug} (${Math.round(bytes / 1024)} KB) <- ${pick.title}`);
          saved = true;
        } catch (err) {
          console.warn(`  [DOWNLOAD-FAIL] ${prefix}:${slug} <- ${pick.title}: ${err.message}`);
        }
      }
      if (!saved) {
        misses.push(`${prefix}:${slug}`);
        console.warn(`  [MISS] ${prefix}:${slug}`);
      }
      await sleep(SLEEP_MS);
    }
  };

  await processBucket(PROD_DIR, PRODUCT_TERMS, 'products');
  await processBucket(LAND_DIR, LAND_TERMS, 'lands');

  const manifestPath = path.join(__dirname, 'catalogImages.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(`\nDone. Saved ${Object.keys(manifest.products).length}/73 products and ${Object.keys(manifest.lands).length}/14 lands.`);
  if (misses.length) console.log('MISSES:', misses.join(', '));
  else console.log('No misses.');
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
