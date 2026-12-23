import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sprout,
  ShoppingBasket,
  Landmark,
  ShieldCheck,
  TrendingUp,
  Users,
  Truck,
  Leaf,
  ClipboardCheck,
  Send,
  Mail,
  Phone,
  MapPin,
  Store,
  HeartHandshake,
  CheckCircle2,
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import ProductCard from '../components/ProductCard';
import LandCard from '../components/LandCard';
import { useToast } from '../context/ToastContext';
import api, { getErrorMessage } from '../services/api';
import { heroFarm, marketplaceProduce, grainsHarvest, goshalaDairy, landLeasing } from '../utils/constants';

const SERVICES = [
  {
    icon: ShoppingBasket,
    title: 'Direct Produce Marketplace',
    desc: 'Farmers list fresh vegetables, grains, fruits, spices, and organic produce directly to consumers and agri businesses with zero middlemen.',
  },
  {
    icon: Landmark,
    title: 'Agricultural Land Leasing',
    desc: 'Landowners publish verified farmland with soil type, acreage, and irrigation details. Farmers browse and submit lease requests transparently.',
  },
  {
    icon: Store,
    title: 'Wholesale Business Sourcing',
    desc: 'Juice shops, retail stores, and food processors discover bulk harvest quantities, weekly special offers, and reliable farmer suppliers.',
  },
  {
    icon: HeartHandshake,
    title: 'Goshala & Dairy Ecosystem',
    desc: 'Goshalas connect directly with farms for fresh fodder supply while offering authentic A2 dairy products and organic vermicompost.',
  },
  {
    icon: Truck,
    title: 'End-to-End Order Tracking',
    desc: 'From Pending to Accepted, Processing, Shipped, and Delivered — every order is tracked with real-time status history and notifications.',
  },
  {
    icon: ClipboardCheck,
    title: 'Complaint & Dispute Resolution',
    desc: 'Dedicated administrator oversight ensures fair trade practices, verified listings, and prompt resolution of buyer or farmer complaints.',
  },
];

const BENEFITS = [
  {
    icon: TrendingUp,
    title: 'Higher Farmer Earnings',
    desc: 'Eliminating multiple intermediaries helps farmers keep more of every harvest’s true market value.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-Based Security',
    desc: 'Tailored dashboards and protected JWT workflows for Farmers, Buyers, Businesses, Goshalas, Landowners, and Admins.',
  },
  {
    icon: Users,
    title: 'Direct Community Connection',
    desc: 'Transparent seller details, real-time notifications, and centralized order histories build lasting trust.',
  },
  {
    icon: Leaf,
    title: 'Smart Inventory Visibility',
    desc: 'Low-stock alerts, daily/weekly special offers, and instant availability toggles simplify farm management.',
  },
];

const LandingPage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [featuredLands, setFeaturedLands] = useState([]);
  const [loadingPreview, setLoadingPreview] = useState(true);
  const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const toast = useToast();

  useEffect(() => {
    const loadPreviews = async () => {
      try {
        const [prodRes, landRes] = await Promise.all([
          api.get('/products?limit=4&sort=newest'),
          api.get('/lands?limit=3&sort=newest'),
        ]);
        setFeaturedProducts(prodRes.data.products || []);
        setFeaturedLands(landRes.data.lands || []);
      } catch {
        // Leave empty arrays gracefully if backend is starting up
      } finally {
        setLoadingPreview(false);
      }
    };
    loadPreviews();
  }, []);

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await api.post('/contact', contactForm);
      toast.success(data.message || 'Message sent successfully!');
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <PublicLayout>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-forest-950">
        <img
          src={heroFarm}
          alt="Lush green agricultural fields at sunrise"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950/95 via-forest-950/75 to-forest-900/35" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
          <div className="max-w-2xl animate-fade-in-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-harvest-300/40 bg-forest-900/60 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-harvest-200 backdrop-blur">
              <Sprout className="h-3.5 w-3.5" /> Centralized Digital Agricultural Platform
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              Empowering Farmers Through Digital Technology
            </h1>
            <p className="mt-5 text-base leading-relaxed text-forest-100/90 sm:text-lg">
              Bridge the gap between fields and markets. Connect directly with buyers, agricultural
              businesses, goshalas, and landowners — manage produce, orders, inventory, and land
              leases from one transparent platform.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/register" className="btn-harvest px-6 py-3.5 text-base shadow-lg">
                Get Started <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/marketplace"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-base font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                Explore Marketplace
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-6 text-sm text-forest-100/85">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-harvest-300" /> Zero Intermediaries
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-harvest-300" /> 6 Dedicated Role Portals
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-harvest-300" /> Verified Land Leasing
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT AGRITECH */}
      <section id="about" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="grid grid-cols-2 gap-4">
            <img
              src={marketplaceProduce}
              alt="Fresh harvested vegetables in woven baskets"
              className="h-60 w-full rounded-2xl object-cover shadow-soft sm:h-72"
            />
            <img
              src={grainsHarvest}
              alt="Organic grains and spices in burlap sacks"
              className="mt-8 h-60 w-full rounded-2xl object-cover shadow-soft sm:h-72"
            />
            <img
              src={goshalaDairy}
              alt="Traditional goshala and dairy farm"
              className="-mt-4 col-span-2 h-48 w-full rounded-2xl object-cover shadow-soft sm:h-56"
            />
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-forest-600">
              About AgriTech
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
              Reimagining Agriculture Without Barriers
            </h2>
            <p className="mt-4 text-base leading-relaxed text-forest-900/75">
              Traditional agricultural supply chains rely on layers of intermediaries that erode
              farmer profits, obscure market pricing, and delay critical communication. Finding
              fertile farmland for lease or sourcing fresh bulk produce remains fragmented and slow.
            </p>
            <p className="mt-3 text-base leading-relaxed text-forest-900/75">
              AgriTech solves this with a single, centralized digital ecosystem uniting{' '}
              <strong className="text-forest-900">
                Farmers, Customers, Agricultural Businesses, Goshalas, Landowners, and Administrators
              </strong>
              — empowering transparent pricing, streamlined order tracking, inventory intelligence,
              and accountable governance.
            </p>
            <div className="mt-7 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-forest-100 bg-white p-4 shadow-card">
                <p className="font-display text-2xl font-bold text-forest-800">6 Roles</p>
                <p className="mt-1 text-xs font-medium text-forest-900/60">
                  Secure, permission-scoped dashboards
                </p>
              </div>
              <div className="rounded-2xl border border-forest-100 bg-white p-4 shadow-card">
                <p className="font-display text-2xl font-bold text-harvest-600">100% Direct</p>
                <p className="mt-1 text-xs font-medium text-forest-900/60">
                  Farm-to-buyer orders & land lease requests
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OUR SERVICES */}
      <section id="services" className="bg-forest-900 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-harvest-300">
              Our Services
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">
              Everything Agricultural Trade Needs
            </h2>
            <p className="mt-3 text-sm text-forest-100/80 sm:text-base">
              Purpose-built modules designed around the real workflows of Indian farmers, buyers,
              rural businesses, and landowners.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <div
                  key={service.title}
                  className="rounded-2xl border border-forest-700/80 bg-forest-800/50 p-6 transition hover:-translate-y-0.5 hover:bg-forest-800"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-harvest-500/20 text-harvest-300 ring-1 ring-harvest-400/30">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-white">{service.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-forest-100/75">{service.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* MARKETPLACE PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-forest-600">
              Fresh From Farms
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
              Agricultural Marketplace Preview
            </h2>
          </div>
          <Link to="/marketplace" className="btn-secondary">
            View All Products <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loadingPreview ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="card h-80 animate-pulse bg-cream-100" />
            ))}
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {[
              { img: marketplaceProduce, title: 'Fresh Vegetables & Greens', sub: 'Daily farm harvests with special offers' },
              { img: grainsHarvest, title: 'Grains, Pulses & Spices', sub: 'Wholesale sacks straight from growers' },
              { img: goshalaDairy, title: 'Goshala A2 Dairy & Compost', sub: 'Pure traditional products & natural manure' },
            ].map((item) => (
              <Link
                key={item.title}
                to="/marketplace"
                className="card group overflow-hidden hover:shadow-elevated"
              >
                <img
                  src={item.img}
                  alt={item.title}
                  className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="p-4">
                  <h3 className="font-bold text-forest-950">{item.title}</h3>
                  <p className="mt-1 text-xs text-forest-900/60">{item.sub}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* LAND LEASING PREVIEW */}
      <section className="border-y border-forest-100 bg-cream-100/70 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-forest-600">
                Grow Together
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
                Agricultural Land Leasing
              </h2>
            </div>
            <Link to="/land-leasing" className="btn-primary">
              Browse Farmland <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {featuredLands.length > 0 ? (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {featuredLands.map((land) => (
                <LandCard key={land._id} land={land} />
              ))}
            </div>
          ) : (
            <div className="card mt-8 grid overflow-hidden md:grid-cols-2">
              <img
                src={landLeasing}
                alt="Fertile farmland ready for leasing"
                className="h-64 w-full object-cover md:h-full"
              />
              <div className="flex flex-col justify-center p-8">
                <h3 className="font-display text-2xl font-bold text-forest-950">
                  Connect Landowners & Cultivating Farmers
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-forest-900/70">
                  Discover irrigated plots with transparent acreage, soil type, water availability,
                  and flexible seasonal or annual rental terms. Landowners review and approve lease
                  requests online in one place.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to="/land-leasing" className="btn-primary">
                    Explore Land Listings
                  </Link>
                  <Link to="/register" className="btn-secondary">
                    List Your Land
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* PLATFORM BENEFITS */}
      <section id="benefits" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-forest-600">
            Why AgriTech
          </span>
          <h2 className="mt-2 font-display text-3xl font-bold text-forest-950 sm:text-4xl">
            Built for Fairness, Speed & Trust
          </h2>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="card p-6 hover:shadow-elevated transition-shadow">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-100 text-forest-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-forest-950">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-forest-900/65">{b.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="border-t border-forest-100 bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <span className="text-xs font-bold uppercase tracking-widest text-forest-600">
                Contact Us
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-forest-950">
                Have Questions? Let’s Talk.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-forest-900/70">
                Whether you are a farmer ready to sell online, a business sourcing bulk harvests, a
                goshala, or a landowner listing farmland, our team is ready to help.
              </p>

              <div className="mt-8 space-y-4">
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-forest-950">Office</p>
                    <p className="text-sm text-forest-900/65">Agri Tech Innovation Hub, Tirupati, Andhra Pradesh</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                    <Mail className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-forest-950">Email</p>
                    <p className="text-sm text-forest-900/65">support@agritech-platform.in</p>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-50 text-forest-700">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-forest-950">Farmer Helpline</p>
                    <p className="text-sm text-forest-900/65">+91 1800-120-AGRI (Mon–Sat, 8 AM – 8 PM)</p>
                  </div>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleContactSubmit}
              className="card space-y-4 bg-cream-50/70 p-6 sm:p-8 lg:col-span-3"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-text">Your Name</label>
                  <input
                    required
                    className="input-field"
                    placeholder="e.g. Ramesh Patel"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label-text">Email Address</label>
                  <input
                    required
                    type="email"
                    className="input-field"
                    placeholder="you@example.com"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="label-text">Subject</label>
                <input
                  required
                  className="input-field"
                  placeholder="Marketplace onboarding, land leasing, or partnership"
                  value={contactForm.subject}
                  onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">Message</label>
                <textarea
                  required
                  minLength={10}
                  rows={4}
                  className="input-field"
                  placeholder="Tell us how we can support you..."
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                />
              </div>
              <button type="submit" disabled={sending} className="btn-primary px-6 py-3">
                <Send className="h-4 w-4" /> {sending ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
};

export default LandingPage;
