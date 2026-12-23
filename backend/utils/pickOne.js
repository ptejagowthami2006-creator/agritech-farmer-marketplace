const fs = require('fs');
const path = require('path');

const UA = 'AgriTechMarketplaceDemo/1.0 (educational-project; contact: dev@localhost)';
const SLEEP_MS = 2000;
const MAX_BYTES = 2000000;

// One precise search term per slug - top filtered candidate is the proposed pick.
const TERMS = {
  // Products
  tomato: 'ripe red tomatoes bowl',
  onion: 'red onions',
  potato: 'red potatoes',
  brinjal: 'eggplant',
  'ladys-finger': 'okra pods',
  carrot: 'carrots bowl',
  cabbage: 'cabbage head',
  cauliflower: 'cauliflower head',
  beans: 'green beans bowl',
  peas: 'green peas bowl',
  capsicum: 'bell peppers bowl',
  cucumber: 'cucumber',
  drumstick: 'moringa drumsticks',
  'bitter-gourd': 'bitter melon',
  'bottle-gourd': 'bottle gourd',
  'ridge-gourd': 'ridge gourd',
  pumpkin: 'pumpkin',
  radish: 'radish',
  beetroot: 'beetroot',
  'green-chilli': 'green chillies',
  ginger: 'ginger root',
  garlic: 'garlic bulbs',
  'curry-leaves': 'curry leaves',
  coriander: 'coriander leaves',
  mint: 'mint leaves',
  spinach: 'spinach leaves',
  lemon: 'lemons',
  'sweet-potato': 'sweet potatoes',
  banana: 'bananas',
  mango: 'mangoes',
  apple: 'red apples',
  orange: 'oranges',
  grapes: 'green grapes',
  papaya: 'papaya',
  watermelon: 'watermelon',
  pineapple: 'pineapple',
  guava: 'guava',
  pomegranate: 'pomegranate',
  coconut: 'coconuts',
  sapota: 'sapodilla',
  'custard-apple': 'custard apple',
  jackfruit: 'jackfruit',
  'dragon-fruit': 'dragon fruit',
  rice: 'rice grains',
  wheat: 'wheat grains',
  maize: 'maize grains',
  ragi: 'finger millet',
  jowar: 'sorghum grain',
  bajra: 'pearl millet grain',
  'toor-dal': 'split pigeon peas',
  'moong-dal': 'split mung beans',
  chana: 'chickpeas',
  groundnut: 'peanuts',
  sesame: 'sesame seeds',
  'urad-dal': 'black gram',
  'green-gram': 'green gram',
  milk: 'milk glass',
  curd: 'curd',
  paneer: 'paneer',
  ghee: 'ghee',
  butter: 'butter',
  eggs: 'eggs',
  honey: 'honey jar',
  jaggery: 'jaggery',
  turmeric: 'turmeric powder',
  'red-chilli-powder': 'red chili powder',
  'black-pepper': 'black peppercorns',
  cumin: 'cumin seeds',
  mustard: 'mustard seeds',
  cardamom: 'cardamom pods',
  cloves: 'cloves',
  cinnamon: 'cinnamon sticks',
  tamarind: 'tamarind',
  // Lands
  'land-agricultural-1': 'farmland',
  'land-farm-1': 'farm field',
  'land-coconut-1': 'coconut farm',
  'land-mango-1': 'mango orchard',
  'land-banana-1': 'banana plantation',
  'land-paddy-1': 'paddy field',
  'land-vegetable-1': 'vegetable farm',
  'land-organic-1': 'organic farm',
  'land-dairy-1': 'dairy farm',
  'land-poultry-1': 'poultry farm',
  'land-dry-1': 'dryland farmland',
  'land-wet-1': 'irrigated field',
  'land-horticulture-1': 'plant nursery',
  'land-plantation-1': 'crop plantation',
};

const PRODUCT_BAD_WORDS = [
  'glass', 'sculpture', 'sculpt', 'statue', 'rot', 'disease', 'diseased', 'blight',
  'macaroni', 'cheese', 'idli', 'dosa', 'gotsu', 'curry', 'samosa', 'pakora', 'thali',
  'biryani', 'pulao', 'noodles', 'beef', 'pork', 'meat', 'chicken', 'mutton', 'fish',
  'shrimp', 'dish', 'cuisine', 'meal', 'cooked', 'cook', 'cooking', 'recipe',
  'restaurant', 'fried', 'roast', 'salad', 'soup', 'stew', 'panoramio', 'travel',
  'bazaar', 'supermarket', 'shop', 'brand', 'label', 'masala', 'spice box',
  'spice jar', 'jar of', 'powder packet', 'hanging from', 'growing on', 'on the plant',
  'on tree', 'in orchard', 'plantation', 'seedling', 'nursery', 'botanical',
  'herbarium', 'specimen', 'pressed', 'flower', 'flowers', 'blossom', 'svg', 'icon',
  'logo', 'koehler', 'kohler', 'medizinal', 'pflanzen', 'varianten', 'kantola',
  'teasle', 'seed head', 'inflorescence', 'infructescence', 'field stand',
];

const SEED_PRODUCTS = new Set([
  'rice','wheat','maize','ragi','jowar','bajra','toor-dal','moong-dal','chana',
  'groundnut','sesame','urad-dal','green-gram',
]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const apiGet = async (url) => {
  let lastErr;
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (res.status === 429 || res.status === 503) {
        await sleep(15000 * (attempt + 1));
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      lastErr = err;
      await sleep(6000 * (attempt + 1));
    }
  }
  throw lastErr;
};

const pickOne = async (term, isLand) => {
  const url =
    `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(term)}` +
    `&gsrnamespace=6&gsrlimit=10&prop=imageinfo&iiprop=url%7Csize%7Cmime%7Cwidth%7Cheight&format=json`;
  const data = await apiGet(url);
  const pages = data.query && data.query.pages ? Object.values(data.query.pages) : [];
  const bad = isLand ? [] : PRODUCT_BAD_WORDS;
  for (const page of pages) {
    const info = (page.imageinfo || [])[0];
    if (!info || !info.url) continue;
    const title = (page.title || '').toLowerCase();
    if (!info.url.startsWith('https://upload.wikimedia.org/')) continue;
    if (!/image\/(jpeg|jpg|png)/i.test(info.mime || '')) continue;
    if ((info.size || 0) > MAX_BYTES || (info.size || 0) < 15000) continue;
    if ((info.width || 0) < 400 || (info.height || 0) < 300) continue;
    if (bad.some((w) => title.includes(w))) continue;
    if (!isLand && !SEED_PRODUCTS.has(page.title.replace(/^File:/i, '').split(' ')[0].toLowerCase())) {
      // nothing extra
    }
    return { title: page.title, url: info.url, mime: info.mime, size: info.size, w: info.width, h: info.height, term };
  }
  return null;
};

const run = async () => {
  const picks = {};
  const misses = [];
  for (const [slug, term] of Object.entries(TERMS)) {
    const isLand = slug.startsWith('land-');
    let pick;
    try {
      pick = await pickOne(term, isLand);
    } catch (err) {
      console.warn(`== ${slug} == API ERROR ${err.message}`);
      misses.push(slug);
      await sleep(SLEEP_MS);
      continue;
    }
    if (pick) {
      picks[slug] = pick;
      console.log(`OK   ${slug} | ${pick.title} | ${pick.mime.split('/')[1]} ${Math.round(pick.size / 1024)}KB | ${pick.url}`);
    } else {
      misses.push(slug);
      console.warn(`MISS ${slug} | term: ${term}`);
    }
    await sleep(SLEEP_MS);
  }
  fs.writeFileSync(path.join(__dirname, 'picks.json'), JSON.stringify({ picks, misses }, null, 2));
  console.log(`\nPicks: ${Object.keys(picks).length}/${Object.keys(TERMS).length}; Misses: ${misses.length}`);
  if (misses.length) console.log('Misses:', misses.join(', '));
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
