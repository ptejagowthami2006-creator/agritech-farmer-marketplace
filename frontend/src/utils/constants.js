import heroFarm from '../assets/hero-farm.jpg';
import marketplaceProduce from '../assets/marketplace-produce.jpg';
import grainsHarvest from '../assets/grains-harvest.jpg';
import landLeasing from '../assets/land-leasing.jpg';
import goshalaDairy from '../assets/goshala-dairy.jpg';

export { heroFarm, marketplaceProduce, grainsHarvest, landLeasing, goshalaDairy };

export const ROLE_META = {
  farmer: { label: 'Farmer', color: 'bg-forest-100 text-forest-800', dashboard: '/dashboard/farmer' },
  customer: { label: 'Customer / Buyer', color: 'bg-sky-100 text-sky-800', dashboard: '/dashboard/buyer' },
  business: { label: 'Agri Business', color: 'bg-harvest-100 text-harvest-800', dashboard: '/dashboard/business' },
  goshala: { label: 'Goshala', color: 'bg-emerald-100 text-emerald-800', dashboard: '/dashboard/goshala' },
  landowner: { label: 'Landowner', color: 'bg-amber-100 text-amber-800', dashboard: '/dashboard/landowner' },
  admin: { label: 'Administrator', color: 'bg-purple-100 text-purple-800', dashboard: '/dashboard/admin' },
};

export const PRODUCT_CATEGORIES = [
  'All',
  'Vegetables',
  'Fruits',
  'Grains & Pulses',
  'Dairy & Others',
  'Spices',
  'Dairy & Goshala',
  'Seeds & Fertilizers',
  'Organic Produce',
  'Fodder',
];

export const PRODUCT_UNITS = ['kg', 'quintal', 'ton', 'litre', 'liter', 'dozen', 'bundle', 'piece', 'bag'];

export const LAND_TYPES = [
  'All',
  'Agricultural Land',
  'Farm Land',
  'Coconut Farm',
  'Mango Orchard',
  'Banana Plantation',
  'Paddy Field',
  'Vegetable Farm',
  'Organic Farm',
  'Dairy Farm Land',
  'Poultry Farm Land',
  'Dry Land',
  'Wet Land / Irrigated Land',
  'Horticulture Land',
  'Plantation Land',
];

export const INDIAN_LOCATIONS = [
  'All',
  'Tirupati',
  'Chittoor',
  'Nellore',
  'Guntur',
  'Vijayawada',
  'Kadapa',
  'Anantapur',
  'Kurnool',
  'Rajahmundry',
  'Warangal',
  'Hyderabad',
  'Hyderabad outskirts',
  'Nalgonda',
];

export const SOIL_TYPES = [
  'All',
  'Red Soil',
  'Black Soil',
  'Alluvial',
  'Black (Regur)',
  'Red',
  'Laterite',
  'Loamy',
  'Sandy',
  'Clay',
  'Mixed',
];

export const WATER_SOURCES = [
  'All',
  'Borewell',
  'Canal',
  'River',
  'Pond',
  'Canal Irrigation',
  'Well',
  'River / Lake',
  'Drip Irrigation',
  'Rainfed',
];

export const COMPLAINT_CATEGORIES = [
  'Product Quality',
  'Order & Delivery',
  'Payment Issue',
  'Land Leasing',
  'Account & Technical',
  'Fraud / Misconduct',
  'Other',
];

export const ORDER_STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-800 border-amber-200',
  Accepted: 'bg-sky-100 text-sky-800 border-sky-200',
  Processing: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  Shipped: 'bg-purple-100 text-purple-800 border-purple-200',
  Delivered: 'bg-forest-100 text-forest-800 border-forest-200',
  Cancelled: 'bg-rose-100 text-rose-800 border-rose-200',
};

export const LEASE_STATUS_STYLES = {
  Pending: 'bg-amber-100 text-amber-800',
  Accepted: 'bg-forest-100 text-forest-800',
  Rejected: 'bg-rose-100 text-rose-800',
  Cancelled: 'bg-slate-100 text-slate-700',
};

export const COMPLAINT_STATUS_STYLES = {
  Open: 'bg-rose-100 text-rose-800',
  'In Review': 'bg-amber-100 text-amber-800',
  Resolved: 'bg-forest-100 text-forest-800',
  Closed: 'bg-slate-100 text-slate-700',
};

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(Number(amount) || 0);

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatRelativeTime = (dateStr) => {
  if (!dateStr) return '';
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(dateStr);
};

export const getProductFallbackImage = (category) => {
  if (['Grains', 'Pulses', 'Spices'].includes(category)) return grainsHarvest;
  if (['Dairy & Goshala', 'Seeds & Fertilizers'].includes(category)) return goshalaDairy;
  if (['Fruits', 'Fodder'].includes(category)) return heroFarm;
  return marketplaceProduce;
};

export const getDashboardPath = (role) => ROLE_META[role]?.dashboard || '/dashboard/buyer';

export const formatLocation = (loc) => {
  if (!loc) return 'India';
  return [loc.village, loc.district, loc.state].filter(Boolean).join(', ') || 'India';
};
