const fs = require('fs');
const path = require('path');

const UA = 'AgriTechMarketplaceDemo/1.0 (educational-project; contact: dev@localhost)';
const SLEEP_MS = 2000;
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
  'teasle',
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const apiGet = async (url) => {
  let lastErr;
  for (let attempt = 0; attempt < 8; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (res.status === 429 || res.status === 503) {
        await sleep(12000 * (attempt + 1));
        continue;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      lastErr = err;
      await sleep(4000 * (attempt + 1));
    }
  }
  throw lastErr;
};

const searchFiles = async (terms, isLand) => {
  const out = [];
  for (const term of terms) {
    const url =
      `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(term)}` +
      `&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url%7Csize%7Cmime%7Cwidth%7Cheight&format=json`;
    let data;
    try {
      data = await apiGet(url);
    } catch (err) {
      console.warn(`    API error "${term}": ${err.message}`);
      await sleep(SLEEP_MS);
      continue;
    }
    const pages = data.query && data.query.pages ? Object.values(data.query.pages) : [];
    for (const page of pages) {
      const info = (page.imageinfo || [])[0];
      if (!info || !info.url) continue;
      const title = (page.title || '').toLowerCase();
      if (!info.url.startsWith('https://upload.wikimedia.org/')) continue;
      if (!/image\/(jpeg|jpg|png|webp)/i.test(info.mime || '')) continue;
      if ((info.size || 0) > MAX_BYTES || (info.size || 0) < 15000) continue;
      if ((info.width || 0) < 400 || (info.height || 0) < 300) continue;
      if (!isLand && PRODUCT_BAD_WORDS.some((w) => title.includes(w))) continue;
      out.push({
        title: page.title,
        url: info.url,
        mime: info.mime,
        size: info.size,
        w: info.width,
        h: info.height,
        term,
      });
    }
    await sleep(SLEEP_MS);
  }
  return out;
};

const run = async () => {
  const candidates = { products: {}, lands: {} };
  const processBucket = async (map, key, isLand) => {
    for (const [slug, terms] of Object.entries(map)) {
      try {
        const found = await searchFiles(terms, isLand);
        // de-duplicate by url
        const seen = new Set();
        const uniq = found.filter((c) => (seen.has(c.url) ? false : seen.add(c.url) || true));
        candidates[key][slug] = uniq.slice(0, 8);
        console.log(`\n== ${slug} ==`);
        uniq.slice(0, 6).forEach((c, i) =>
          console.log(`   ${i}. [${c.mime.split('/')[1]} ${Math.round(c.size / 1024)}KB ${c.w}x${c.h}] ${c.title}  (term: ${c.term})`)
        );
        if (uniq.length === 0) console.log('   (no candidates)');
      } catch (err) {
        console.warn(`\n== ${slug} == ERROR ${err.message}`);
      }
      await sleep(SLEEP_MS);
    }
  };

  await processBucket(PRODUCT_TERMS, 'products', false);
  await processBucket(LAND_TERMS, 'lands', true);

  fs.writeFileSync(path.join(__dirname, 'candidates.json'), JSON.stringify(candidates, null, 2));
  console.log('\nCandidates saved to backend/utils/candidates.json');
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
