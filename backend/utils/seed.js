const dotenv = require('dotenv');
const mongoose = require('mongoose');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const connectDB = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const LandListing = require('../models/LandListing');
const LeaseRequest = require('../models/LeaseRequest');
const fs = require('fs');
const Complaint = require('../models/Complaint');
const Notification = require('../models/Notification');
const { buildProducts, buildLands } = require('./catalogData');

const PRODUCT_IMAGE_URLS = {
  tomato: 'https://images.unsplash.com/photo-1607305387299-a3d9611cd469?auto=format&fit=crop&w=1200&q=85',
  onion: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=1200&q=85',
  potato: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=1200&q=85',
  brinjal: 'https://images.unsplash.com/photo-1787697783618-e7c77ee2a753?auto=format&fit=crop&w=1200&q=85',
  'ladys-finger': 'https://images.unsplash.com/photo-1558408525-1092038389ae?auto=format&fit=crop&w=1200&q=85',
  carrot: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?auto=format&fit=crop&w=1200&q=85',
  cabbage: 'https://images.unsplash.com/photo-1611105637889-3afd7295bdbf?auto=format&fit=crop&w=1200&q=85',
  cauliflower: 'https://images.unsplash.com/photo-1566842600175-97dca489844f?auto=format&fit=crop&w=1200&q=85',
  beans: 'https://images.unsplash.com/photo-1574963835594-61eede2070dc?auto=format&fit=crop&w=1200&q=85',
  peas: 'https://images.unsplash.com/photo-1690023614293-ac2ba2eb0731?auto=format&fit=crop&w=1200&q=85',
  capsicum: 'https://images.unsplash.com/photo-1693664132235-1b7050b45da5?auto=format&fit=crop&w=1200&q=85',
  cucumber: 'https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?auto=format&fit=crop&w=1200&q=85',
  drumstick: 'https://images.unsplash.com/photo-1789921528172-65452da09883?auto=format&fit=crop&w=1200&q=85',
  'bitter-gourd': 'https://images.unsplash.com/photo-1764415438484-b5b28e5234be?auto=format&fit=crop&w=1200&q=85',
  'bottle-gourd': 'https://images.unsplash.com/photo-1786840583154-1589b93bdf01?auto=format&fit=crop&w=1200&q=85',
  'ridge-gourd': 'https://images.unsplash.com/photo-1759156632043-eab44e007e67?auto=format&fit=crop&w=1200&q=85',
  pumpkin: 'https://images.unsplash.com/photo-1692680919402-95fc56f99225?auto=format&fit=crop&w=1200&q=85',
  radish: 'https://images.unsplash.com/photo-1638116282510-128dd635bbf7?auto=format&fit=crop&w=1200&q=85',
  beetroot: 'https://images.unsplash.com/photo-1744028982670-67ca067bedfa?auto=format&fit=crop&w=1200&q=85',
  'green-chilli': 'https://images.unsplash.com/photo-1599987141071-f5810d32e21a?auto=format&fit=crop&w=1200&q=85',
  ginger: 'https://images.unsplash.com/photo-1630623093145-f606591c2546?auto=format&fit=crop&w=1200&q=85',
  garlic: 'https://images.unsplash.com/photo-1654727433983-1b72489e291e?auto=format&fit=crop&w=1200&q=85',
  'curry-leaves': 'https://images.unsplash.com/photo-1789194980416-35d3d64cc805?auto=format&fit=crop&w=1200&q=85',
  coriander: 'https://images.unsplash.com/photo-1535189487909-a262ad10c165?auto=format&fit=crop&w=1200&q=85',
  mint: 'https://images.unsplash.com/photo-1618130070080-91f4d55a2383?auto=format&fit=crop&w=1200&q=85',
  spinach: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=1200&q=85',
  lemon: 'https://images.unsplash.com/photo-1608322368735-b6b6ec262af7?auto=format&fit=crop&w=1200&q=85',
  'sweet-potato': 'https://images.unsplash.com/photo-1730815048561-45df6f7f331d?auto=format&fit=crop&w=1200&q=85',
  banana: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=1200&q=85',
  mango: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?auto=format&fit=crop&w=1200&q=85',
  apple: 'https://images.unsplash.com/photo-1630563451961-ac2ff27616ab?auto=format&fit=crop&w=1200&q=85',
  orange: 'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?auto=format&fit=crop&w=1200&q=85',
  grapes: 'https://images.unsplash.com/photo-1637715924886-cbe4485f90b9?auto=format&fit=crop&w=1200&q=85',
  papaya: 'https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?auto=format&fit=crop&w=1200&q=85',
  watermelon: 'https://images.unsplash.com/photo-1589984662646-e7b2e4962f18?auto=format&fit=crop&w=1200&q=85',
  pineapple: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=1200&q=85',
  guava: 'https://images.unsplash.com/photo-1536511132770-e5058c7e8c46?auto=format&fit=crop&w=1200&q=85',
  pomegranate: 'https://images.unsplash.com/photo-1615485925600-97237c4fc1ec?auto=format&fit=crop&w=1200&q=85',
  coconut: 'https://images.unsplash.com/photo-1560769680-ba2f3767c785?auto=format&fit=crop&w=1200&q=85',
  jackfruit: 'https://images.unsplash.com/photo-1777732785969-9ec0a5dd1078?auto=format&fit=crop&w=1200&q=85',
  'dragon-fruit': 'https://images.unsplash.com/photo-1635843110565-cb35d1c03d86?auto=format&fit=crop&w=1200&q=85',
  rice: 'https://images.unsplash.com/photo-1705147289789-6df2593f1b1e?auto=format&fit=crop&w=1200&q=85',
  wheat: 'https://images.unsplash.com/photo-1708521203160-2a1e7c8f774a?auto=format&fit=crop&w=1200&q=85',
  maize: 'https://images.unsplash.com/photo-1563139205-b6d0e303ad58?auto=format&fit=crop&w=1200&q=85',
  ragi: 'https://images.unsplash.com/photo-1724418020207-144b3ba54d2d?auto=format&fit=crop&w=1200&q=85',
  jowar: 'https://images.unsplash.com/photo-1792130910504-a5226d9a98ab?auto=format&fit=crop&w=1200&q=85',
  bajra: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=1200&q=85',
  'toor-dal': 'https://images.unsplash.com/photo-1612869538502-b5baa439abd7?auto=format&fit=crop&w=1200&q=85',
  'moong-dal': 'https://images.unsplash.com/photo-1702041357314-db5826c96f04?auto=format&fit=crop&w=1200&q=85',
  chana: 'https://images.unsplash.com/photo-1644432757699-bb5a01e8fb0e?auto=format&fit=crop&w=1200&q=85',
  groundnut: 'https://images.unsplash.com/photo-1724058663142-e6e1a5e89f2d?auto=format&fit=crop&w=1200&q=85',
  sesame: 'https://images.unsplash.com/photo-1701189975806-97b11541ec82?auto=format&fit=crop&w=1200&q=85',
  'urad-dal': 'https://images.unsplash.com/photo-1709229851054-a09c8f7bd7e3?auto=format&fit=crop&w=1200&q=85',
  'green-gram': 'https://images.unsplash.com/photo-1788629531410-06a8e0a393a3?auto=format&fit=crop&w=1200&q=85',
  milk: 'https://images.unsplash.com/photo-1639151082235-406d8eb262b9?auto=format&fit=crop&w=1200&q=85',
  curd: 'https://images.unsplash.com/photo-1571212515416-fef01fc43637?auto=format&fit=crop&w=1200&q=85',
  paneer: 'https://images.unsplash.com/photo-1661349008073-136bed6e6788?auto=format&fit=crop&w=1200&q=85',
  ghee: 'https://images.unsplash.com/photo-1573812461383-e5f8b759d12e?auto=format&fit=crop&w=1200&q=85',
  butter: 'https://images.unsplash.com/photo-1770998868042-7ee81050b2ce?auto=format&fit=crop&w=1200&q=85',
  eggs: 'https://images.unsplash.com/photo-1559738928-5d5dc5c2458d?auto=format&fit=crop&w=1200&q=85',
  honey: 'https://images.unsplash.com/photo-1573697610008-4c72b4e9508f?auto=format&fit=crop&w=1200&q=85',
  turmeric: 'https://images.unsplash.com/photo-1781773338964-bc0e969d2973?auto=format&fit=crop&w=1200&q=85',
  'red-chilli-powder': 'https://images.unsplash.com/photo-1625921133217-8d978f7872b8?auto=format&fit=crop&w=1200&q=85',
  'black-pepper': 'https://images.unsplash.com/photo-1649951806971-ad0e00408773?auto=format&fit=crop&w=1200&q=85',
  cumin: 'https://images.unsplash.com/photo-1587493053604-f943541023aa?auto=format&fit=crop&w=1200&q=85',
  mustard: 'https://images.unsplash.com/photo-1701188543419-f2e932565056?auto=format&fit=crop&w=1200&q=85',
  cardamom: 'https://images.unsplash.com/photo-1560766034-644aeff135df?auto=format&fit=crop&w=1200&q=85',
  cloves: 'https://images.unsplash.com/photo-1596831695567-91772a11a7a3?auto=format&fit=crop&w=1200&q=85',
  cinnamon: 'https://images.unsplash.com/photo-1553499944-e4297a0af1bd?auto=format&fit=crop&w=1200&q=85',
  tamarind: 'https://cdn.pixabay.com/photo/2020/04/04/01/33/tamarind-5000523_1280.png',
};

const loadImageManifest = () => {
  const manifestPath = path.join(__dirname, 'catalogImages.json');
  if (fs.existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      for (const [slug, imagePath] of Object.entries(manifest.products || {})) {
        if (typeof imagePath === 'string' && imagePath.endsWith('.png')) {
          manifest.products[slug] = imagePath.replace(/\.png$/i, '.jpg');
        }
      }
      for (const [slug, imagePath] of Object.entries(manifest.lands || {})) {
        if (typeof imagePath === 'string' && imagePath.endsWith('.png')) {
          manifest.lands[slug] = imagePath.replace(/\.png$/i, '.jpg');
        }
      }
      return manifest;
    } catch {
      return { products: {}, lands: {}, landCredits: {} };
    }
  }
  return { products: {}, lands: {} };
};

const DEMO_USERS = [
  {
    name: 'Admin AgriTech',
    email: 'admin@agritech.com',
    password: 'Password@123',
    role: 'admin',
    phone: '+91 98000 00001',
    organizationName: 'AgriTech Platform Operations',
    bio: 'Central platform administrator overseeing marketplace quality, users, and dispute resolution.',
    location: { address: 'Agri Tech Innovation Hub', village: '', district: 'Tirupati', state: 'Andhra Pradesh' },
  },
  {
    name: 'Ramesh Patel',
    email: 'farmer@agritech.com',
    password: 'Password@123',
    role: 'farmer',
    phone: '+91 98765 43210',
    farmSize: '12 Acres',
    bio: 'Third-generation farmer specializing in organic vegetables, heirloom grains, and seasonal fruits.',
    location: { address: 'Kheda Farm Lane', village: 'Nadiad', district: 'Kheda', state: 'Gujarat', pincode: '387001' },
  },
  {
    name: 'Suresh Deshmukh',
    email: 'farmer2@agritech.com',
    password: 'Password@123',
    role: 'farmer',
    phone: '+91 98234 56789',
    farmSize: '8.5 Acres',
    bio: 'Growing pesticide-free onions, grapes, tomatoes, and spices using drip irrigation in Nashik.',
    location: { address: 'Pimpalgaon Road', village: 'Niphad', district: 'Nashik', state: 'Maharashtra', pincode: '422303' },
  },
  {
    name: 'Ananya Sharma',
    email: 'buyer@agritech.com',
    password: 'Password@123',
    role: 'customer',
    phone: '+91 99112 23344',
    bio: 'Household buyer passionate about fresh, traceable produce directly from local farmers.',
    location: { address: '42 Green Enclave', village: '', district: 'Pune', state: 'Maharashtra', pincode: '411007' },
  },
  {
    name: 'FreshPress Juice Co.',
    email: 'business@agritech.com',
    password: 'Password@123',
    role: 'business',
    phone: '+91 98450 11223',
    organizationName: 'FreshPress Cold-Pressed Juices & Mart',
    bio: 'Agricultural retail business sourcing bulk fresh fruits, vegetables, and herbs every week.',
    location: { address: '18 Market Yard', village: '', district: 'Ahmedabad', state: 'Gujarat', pincode: '380009' },
  },
  {
    name: 'Kamdhenu Goshala',
    email: 'goshala@agritech.com',
    password: 'Password@123',
    role: 'goshala',
    phone: '+91 97654 32100',
    organizationName: 'Shri Kamdhenu Seva Goshala',
    bio: 'Traditional indigenous Gir cow sanctuary producing pure A2 ghee, organic vermicompost, and sourcing green fodder.',
    location: { address: 'Gaushala Marg', village: 'Vrindavan', district: 'Mathura', state: 'Uttar Pradesh', pincode: '281121' },
  },
  {
    name: 'Vikram Reddy',
    email: 'landowner@agritech.com',
    password: 'Password@123',
    role: 'landowner',
    phone: '+91 98880 77665',
    bio: 'Agricultural landowner offering fertile, irrigated farmland on flexible seasonal and annual leases.',
    location: { address: 'Canal View Estate', village: 'Shamirpet', district: 'Medchal', state: 'Telangana', pincode: '500078' },
  },
];

const seedDatabase = async ({ connect = true, closeConnection = true, reset = false } = {}) => {
  const shouldReset = reset || process.argv.includes('--reset');
  if (connect) {
    await connectDB();
  }

  if (shouldReset) {
    console.log('Clearing existing collections (--reset flag detected)...');
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
      LandListing.deleteMany({}),
      LeaseRequest.deleteMany({}),
      Complaint.deleteMany({}),
      Notification.deleteMany({}),
    ]);
  }

  // Upsert demo users safely without duplicating
  const userMap = {};
  for (const data of DEMO_USERS) {
    let user = await User.findOne({ email: data.email });
    if (!user) {
      user = await User.create(data);
      console.log(`Created demo ${data.role}: ${data.email}`);
    } else {
      console.log(`Existing demo ${data.role}: ${data.email}`);
    }
    userMap[data.email] = user;
  }

  const farmer1 = userMap['farmer@agritech.com'];
  const farmer2 = userMap['farmer2@agritech.com'];
  const buyer = userMap['buyer@agritech.com'];
  const business = userMap['business@agritech.com'];
  const goshala = userMap['goshala@agritech.com'];
  const landowner = userMap['landowner@agritech.com'];
  const admin = userMap['admin@agritech.com'];

  const imageManifest = loadImageManifest();
  imageManifest.products = { ...imageManifest.products, ...PRODUCT_IMAGE_URLS };

  const removedProducts = await Product.deleteMany({
    $or: [
      { name: /fenugreek|methi/i },
      { name: /snake[\s_-]*gourd/i },
      { tags: { $in: ['fenugreek', 'methi', 'snake-gourd'] } },
    ],
  });
  if (removedProducts.deletedCount > 0) {
    console.log(`Removed ${removedProducts.deletedCount} retired fenugreek and snake gourd product(s).`);
  }

  const productCount = await Product.countDocuments();
  let products = [];
  const catalogProducts = buildProducts(
    { farmer1: farmer1._id, farmer2: farmer2._id, goshala: goshala._id },
    imageManifest
  );
  if (productCount < 70) {
    if (productCount > 0) await Product.deleteMany({});
    products = await Product.insertMany(catalogProducts);
    console.log(`Seeded ${products.length} marketplace products across India.`);
  } else {
    await Product.bulkWrite(
      catalogProducts.map(({ name, category, images }) => ({
        updateOne: {
          filter: { name, category },
          update: { $set: { images } },
        },
      }))
    );
    products = await Product.find();
    console.log(`Updated product images from catalog (${productCount} products already exist).`);
  }

  const landCount = await LandListing.countDocuments();
  let lands = [];
  const catalogLands = buildLands(landowner._id, imageManifest);
  if (landCount < 20) {
    if (landCount > 0) await LandListing.deleteMany({});
    lands = await LandListing.insertMany(catalogLands);
    console.log(`Seeded ${lands.length} agricultural land listings across India.`);
  } else {
    lands = await LandListing.find();
    await LandListing.bulkWrite(
      catalogLands.map(({ title, images, imageCredit }) => ({
        updateOne: {
          filter: { owner: landowner._id, title },
          update: {
            $set: {
              images,
              ...(imageCredit ? { imageCredit } : {}),
            },
          },
        },
      }))
    );
    console.log(`Skipping lands seed (${landCount} already exist).`);
  }

  const orderCount = await Order.countDocuments();
  if (orderCount === 0 && products.length >= 4) {
    const p1 = products[0];
    const p2 = products[1];
    const p3 = products[2];
    const p6 = products[5];

    await Order.insertMany([
      {
        orderNumber: 'AGR-20261215-1042',
        buyer: buyer._id,
        seller: farmer1._id,
        items: [
          {
            product: p1._id,
            name: p1.name,
            image: p1.images[0] || '',
            price: 35.7,
            originalPrice: p1.price,
            unit: p1.unit,
            quantity: 5,
            subtotal: 178.5,
          },
          {
            product: p2._id,
            name: p2.name,
            image: p2.images[0] || '',
            price: p2.price,
            originalPrice: p2.price,
            unit: p2.unit,
            quantity: 10,
            subtotal: 380,
          },
        ],
        totalAmount: 558.5,
        shippingAddress: {
          fullName: buyer.name,
          phone: buyer.phone,
          address: '42 Green Enclave',
          village: '',
          district: 'Pune',
          state: 'Maharashtra',
          pincode: '411007',
        },
        paymentMethod: 'UPI',
        paymentStatus: 'paid',
        status: 'Delivered',
        statusHistory: [
          { status: 'Pending', note: 'Order placed', updatedBy: buyer._id, updatedAt: new Date(Date.now() - 5 * 86400000) },
          { status: 'Accepted', note: 'Confirmed harvest availability', updatedBy: farmer1._id, updatedAt: new Date(Date.now() - 4 * 86400000) },
          { status: 'Shipped', note: 'Dispatched via local transport', updatedBy: farmer1._id, updatedAt: new Date(Date.now() - 2 * 86400000) },
          { status: 'Delivered', note: 'Received in fresh condition', updatedBy: farmer1._id, updatedAt: new Date(Date.now() - 86400000) },
        ],
      },
      {
        orderNumber: 'AGR-20261220-2088',
        buyer: business._id,
        seller: farmer2._id,
        items: [
          {
            product: p3._id,
            name: p3.name,
            image: p3.images[0] || '',
            price: 25.2,
            originalPrice: p3.price,
            unit: p3.unit,
            quantity: 50,
            subtotal: 1260,
          },
        ],
        totalAmount: 1260,
        shippingAddress: {
          fullName: business.organizationName,
          phone: business.phone,
          address: '18 Market Yard',
          village: '',
          district: 'Ahmedabad',
          state: 'Gujarat',
          pincode: '380009',
        },
        paymentMethod: 'Bank Transfer',
        paymentStatus: 'pending',
        status: 'Processing',
        statusHistory: [
          { status: 'Pending', note: 'Bulk weekly order placed', updatedBy: business._id, updatedAt: new Date(Date.now() - 2 * 86400000) },
          { status: 'Accepted', note: 'Accepted by seller', updatedBy: farmer2._id, updatedAt: new Date(Date.now() - 86400000) },
          { status: 'Processing', note: 'Grading and packing into mesh sacks', updatedBy: farmer2._id, updatedAt: new Date() },
        ],
      },
      {
        orderNumber: 'AGR-20261221-3190',
        buyer: buyer._id,
        seller: goshala._id,
        items: [
          {
            product: p6._id,
            name: p6.name,
            image: p6.images[0] || '',
            price: p6.price,
            originalPrice: p6.price,
            unit: p6.unit,
            quantity: 2,
            subtotal: 2700,
          },
        ],
        totalAmount: 2700,
        shippingAddress: {
          fullName: buyer.name,
          phone: buyer.phone,
          address: '42 Green Enclave',
          village: '',
          district: 'Pune',
          state: 'Maharashtra',
          pincode: '411007',
        },
        paymentMethod: 'COD',
        paymentStatus: 'pending',
        status: 'Pending',
        statusHistory: [
          { status: 'Pending', note: 'Order awaiting Goshala confirmation', updatedBy: buyer._id, updatedAt: new Date() },
        ],
      },
    ]);
    console.log('Seeded 3 sample orders.');
  }

  const leaseCount = await LeaseRequest.countDocuments();
  if (leaseCount === 0 && lands.length >= 2) {
    await LeaseRequest.insertMany([
      {
        land: lands[0]._id,
        farmer: farmer1._id,
        owner: landowner._id,
        durationValue: 1,
        durationUnit: 'year',
        startDate: new Date(Date.now() + 14 * 86400000),
        proposedPrice: 92000,
        intendedUse: 'Organic vegetables and seasonal wheat rotation',
        message: 'We have 15+ years of organic farming experience and maintain soil health with compost.',
        status: 'Pending',
      },
      {
        land: lands[1]._id,
        farmer: goshala._id,
        owner: landowner._id,
        durationValue: 2,
        durationUnit: 'season',
        startDate: new Date(Date.now() + 30 * 86400000),
        proposedPrice: 34000,
        intendedUse: 'Green fodder cultivation (Napier grass & maize) for sanctuary cows',
        message: 'Looking for reliable irrigated land to grow fresh fodder year-round.',
        status: 'Accepted',
        ownerResponse: 'Happy to support the goshala! Please contact to sign the lease agreement.',
      },
    ]);
    console.log('Seeded 2 sample lease requests.');
  }

  const complaintCount = await Complaint.countDocuments();
  if (complaintCount === 0) {
    await Complaint.insertMany([
      {
        ticketNumber: 'CMP-2026-10421',
        user: buyer._id,
        category: 'Order & Delivery',
        subject: 'Slight delay in courier status update',
        description: 'My previous order arrived fresh, though the tracking update lagged by half a day after dispatch.',
        priority: 'Low',
        status: 'Resolved',
        adminRemarks: 'Thank you for the feedback. We coordinated with the dispatch partner to update statuses promptly.',
        resolvedBy: admin._id,
        resolvedAt: new Date(Date.now() - 86400000),
      },
      {
        ticketNumber: 'CMP-2026-20588',
        user: farmer2._id,
        category: 'Payment Issue',
        subject: 'Clarification needed on bulk buyer settlement',
        description: 'Requesting confirmation on bank transfer reference timeline for wholesale orders over ₹10,000.',
        priority: 'Medium',
        status: 'Open',
      },
    ]);
    console.log('Seeded 2 sample complaints.');
  }

  const notifCount = await Notification.countDocuments();
  if (notifCount === 0) {
    await Notification.insertMany([
      {
        recipient: farmer1._id,
        title: 'Low Stock Alert',
        message: 'Green Napier Fodder Bundles has only 6 bundles remaining.',
        type: 'product',
        link: '/dashboard/farmer?tab=inventory',
      },
      {
        recipient: farmer2._id,
        title: 'Order Processing',
        message: 'Order AGR-20261220-2088 from FreshPress Juice Co. is currently in Processing.',
        type: 'order',
        link: '/dashboard/farmer?tab=orders',
      },
      {
        recipient: landowner._id,
        title: 'Pending Lease Request',
        message: 'Ramesh Patel requested to lease "Fertile Canal-Irrigated Farmland near Shamirpet".',
        type: 'lease',
        link: '/dashboard/landowner?tab=requests',
      },
      {
        recipient: admin._id,
        title: 'Open Complaint Ticket',
        message: 'CMP-2026-20588 requires administrator review.',
        type: 'complaint',
        link: '/dashboard/admin?tab=complaints',
      },
    ]);
    console.log('Seeded initial notifications.');
  }

  console.log('\nSeed complete! Demo accounts (Password for all: Password@123):');
  DEMO_USERS.forEach((u) => console.log(`  [${u.role.padEnd(9)}] ${u.email}`));
  if (closeConnection) {
    await mongoose.connection.close();
  }
};

if (require.main === module) {
  seedDatabase().catch((error) => {
    console.error('Seed error:', error);
    process.exit(1);
  });
}

module.exports = seedDatabase;
module.exports.DEMO_USERS = DEMO_USERS;
