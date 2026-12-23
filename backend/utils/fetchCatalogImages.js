const fs = require('fs');
const path = require('path');

const PROD_DIR = path.join(__dirname, '..', 'uploads', 'products');
const LAND_DIR = path.join(__dirname, '..', 'uploads', 'lands');
fs.mkdirSync(PROD_DIR, { recursive: true });
fs.mkdirSync(LAND_DIR, { recursive: true });

const UA = 'AgriTechMarketplaceDemo/1.0 (https://localhost; educational-project)';

// Exact Wikipedia article titles for high-accuracy botanical/product photos
const PRODUCT_IMAGE_SOURCES = {
  // Vegetables (28)
  'tomato': ['Tomato'],
  'onion': ['Onion', 'Red_onion'],
  'potato': ['Potato'],
  'brinjal': ['Eggplant'],
  'ladys-finger': ['Okra'],
  'carrot': ['Carrot'],
  'cabbage': ['Cabbage'],
  'cauliflower': ['Cauliflower'],
  'beans': ['Green_bean', 'Common_bean'],
  'peas': ['Pea'],
  'capsicum': ['Bell_pepper'],
  'cucumber': ['Cucumber'],
  'drumstick': ['Moringa_oleifera'],
  'bitter-gourd': ['Momordica_charantia'],
  'bottle-gourd': ['Calabash'],
  'ridge-gourd': ['Luffa_acutangula', 'Luffa'],
  'pumpkin': ['Pumpkin'],
  'radish': ['Radish'],
  'beetroot': ['Beetroot'],
  'green-chilli': ['Chili_pepper'],
  'ginger': ['Ginger'],
  'garlic': ['Garlic'],
  'curry-leaves': ['Curry_tree'],
  'coriander': ['Coriander'],
  'mint': ['Mentha'],
  'spinach': ['Spinach'],
  'lemon': ['Lemon'],
  'sweet-potato': ['Sweet_potato'],

  // Fruits (15)
  'banana': ['Banana'],
  'mango': ['Mango'],
  'apple': ['Apple'],
  'orange': ['Orange_(fruit)'],
  'grapes': ['Grape'],
  'papaya': ['Papaya'],
  'watermelon': ['Watermelon'],
  'pineapple': ['Pineapple'],
  'guava': ['Guava'],
  'pomegranate': ['Pomegranate'],
  'coconut': ['Coconut'],
  'sapota': ['Manilkara_zapota'],
  'custard-apple': ['Annona_squamosa', 'Sugar-apple'],
  'jackfruit': ['Jackfruit'],
  'dragon-fruit': ['Pitaya'],

  // Grains & Pulses (13)
  'rice': ['Rice'],
  'wheat': ['Wheat'],
  'maize': ['Maize'],
  'ragi': ['Finger_millet'],
  'jowar': ['Sorghum'],
  'bajra': ['Pearl_millet'],
  'toor-dal': ['Pigeon_pea'],
  'moong-dal': ['Mung_bean'],
  'chana': ['Chickpea'],
  'groundnut': ['Peanut'],
  'sesame': ['Sesame'],
  'urad-dal': ['Vigna_mungo'],
  'green-gram': ['Mung_bean'],

  // Dairy & Others (8)
  'milk': ['Milk'],
  'curd': ['Dahi_(curd)', 'Yogurt'],
  'paneer': ['Paneer'],
  'ghee': ['Ghee'],
  'butter': ['Butter'],
  'eggs': ['Egg_as_food'],
  'honey': ['Honey'],
  'jaggery': ['Jaggery'],

  // Spices (9)
  'turmeric': ['Turmeric'],
  'red-chilli-powder': ['Chili_powder', 'Cayenne_pepper'],
  'black-pepper': ['Black_pepper'],
  'cumin': ['Cumin'],
  'mustard': ['Mustard_seed'],
  'cardamom': ['Cardamom'],
  'cloves': ['Clove'],
  'cinnamon': ['Cinnamon'],
  'tamarind': ['Tamarind'],
};

const LAND_IMAGE_QUERIES = [
  { slug: 'land-agricultural-1', wiki: ['Farmland', 'Agricultural_land'] },
  { slug: 'land-farm-1', wiki: ['Farm', 'Agriculture_in_India'] },
  { slug: 'land-coconut-1', wiki: ['Coconut', 'Arecaceae'] },
  { slug: 'land-mango-1', wiki: ['Mango', 'Orchard'] },
  { slug: 'land-banana-1', wiki: ['Banana_plantation', 'Banana'] },
  { slug: 'land-paddy-1', wiki: ['Paddy_field'] },
  { slug: 'land-vegetable-1', wiki: ['Vegetable_farming', 'Market_garden'] },
  { slug: 'land-organic-1', wiki: ['Organic_farming'] },
  { slug: 'land-dairy-1', wiki: ['Dairy_farming'] },
  { slug: 'land-poultry-1', wiki: ['Poultry_farming'] },
  { slug: 'land-dry-1', wiki: ['Dryland_farming', 'Arid'] },
  { slug: 'land-wet-1', wiki: ['Irrigation', 'Canal'] },
  { slug: 'land-horticulture-1', wiki: ['Horticulture', 'Greenhouse'] },
  { slug: 'land-plantation-1', wiki: ['Plantation', 'Tea_plantation'] },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const fetchWikiImageUrl = async (titles) => {
  const candidates = [];
  for (const title of titles) {
    try {
      const res = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`,
        { headers: { 'User-Agent': UA } }
      );
      if (!res.ok) continue;
      const data = await res.json();
      if (data.thumbnail?.source && !data.thumbnail.source.toLowerCase().includes('.svg')) {
        candidates.push(data.thumbnail.source);
      }
      if (data.originalimage?.source && !data.originalimage.source.toLowerCase().includes('.svg')) {
        candidates.push(data.originalimage.source);
      }
    } catch {
      // Try next title
    }
  }
  return candidates;
};

const downloadFile = async (url, outPath) => {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const ctype = res.headers.get('content-type') || '';
  if (!ctype.startsWith('image/')) throw new Error(`Not image: ${ctype}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 3000) throw new Error(`Too small: ${buf.length}`);
  fs.writeFileSync(outPath, buf);
  return buf.length;
};

const run = async () => {
  const result = { products: {}, lands: {} };
  const prodEntries = Object.entries(PRODUCT_IMAGE_SOURCES);
  console.log(`Fetching images for ${prodEntries.length} products and ${LAND_IMAGE_QUERIES.length} land types...`);

  for (const [slug, titles] of prodEntries) {
    const outPath = path.join(PROD_DIR, `${slug}.jpg`);
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 5000) {
      result.products[slug] = `/uploads/products/${slug}.jpg`;
      continue;
    }
    const urls = await fetchWikiImageUrl(titles);
    let saved = false;
    for (const url of urls) {
      try {
        const bytes = await downloadFile(url, outPath);
        result.products[slug] = `/uploads/products/${slug}.jpg`;
        console.log(`  [OK] product:${slug} (${Math.round(bytes / 1024)} KB)`);
        saved = true;
        break;
      } catch (err) {
        // try next candidate
      }
    }
    if (!saved) {
      console.warn(`  [MISS] product:${slug}`);
    }
    await sleep(180);
  }

  for (const item of LAND_IMAGE_QUERIES) {
    const outPath = path.join(LAND_DIR, `${item.slug}.jpg`);
    if (fs.existsSync(outPath) && fs.statSync(outPath).size > 5000) {
      result.lands[item.slug] = `/uploads/lands/${item.slug}.jpg`;
      continue;
    }
    const urls = await fetchWikiImageUrl(item.wiki);
    let saved = false;
    for (const url of urls) {
      try {
        const bytes = await downloadFile(url, outPath);
        result.lands[item.slug] = `/uploads/lands/${item.slug}.jpg`;
        console.log(`  [OK] land:${item.slug} (${Math.round(bytes / 1024)} KB)`);
        saved = true;
        break;
      } catch (err) {
        // try next candidate
      }
    }
    if (!saved) {
      console.warn(`  [MISS] land:${item.slug}`);
    }
    await sleep(180);
  }

  const manifestPath = path.join(__dirname, 'catalogImages.json');
  fs.writeFileSync(manifestPath, JSON.stringify(result, null, 2));
  console.log(`\nDone! Saved ${Object.keys(result.products).length}/${prodEntries.length} products and ${Object.keys(result.lands).length}/${LAND_IMAGE_QUERIES.length} land images.`);
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
