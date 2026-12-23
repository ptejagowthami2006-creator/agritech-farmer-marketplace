import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  ShoppingBag,
  LayoutDashboard,
  LogOut,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';
import Logo from '../components/Logo';
import CartDrawer from '../components/CartDrawer';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { getDashboardPath } from '../utils/constants';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/marketplace', label: 'Marketplace' },
  { to: '/land-leasing', label: 'Land Leasing' },
  { to: '/#services', label: 'Services', hash: true },
  { to: '/#contact', label: 'Contact', hash: true },
];

const PublicLayout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount, setIsOpen } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <header className="sticky top-0 z-40 border-b border-forest-100/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Logo />

          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) =>
              link.hash ? (
                <a
                  key={link.label}
                  href={link.to}
                  className="rounded-lg px-3.5 py-2 text-sm font-semibold text-forest-900/75 transition hover:bg-forest-50 hover:text-forest-900"
                >
                  {link.label}
                </a>
              ) : (
                <NavLink
                  key={link.label}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-forest-50 text-forest-800'
                        : 'text-forest-900/75 hover:bg-forest-50 hover:text-forest-900'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              )
            )}
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsOpen(true)}
              aria-label="Open cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-forest-100 bg-white text-forest-800 transition hover:bg-forest-50"
            >
              <ShoppingBag className="h-4 w-4" />
              {itemCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-harvest-500 px-1 text-[10px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </button>

            {isAuthenticated ? (
              <div className="hidden items-center gap-2 md:flex">
                <Link to={getDashboardPath(user.role)} className="btn-primary py-2 px-4">
                  <LayoutDashboard className="h-4 w-4" /> Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  title="Log out"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-forest-100 text-forest-700 transition hover:bg-rose-50 hover:text-rose-600"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="hidden items-center gap-2 md:flex">
                <Link to="/login" className="btn-secondary py-2 px-4">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary py-2 px-4">
                  Get Started
                </Link>
              </div>
            )}

            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-forest-100 text-forest-900 md:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="border-t border-forest-100 bg-white px-4 pb-5 pt-3 md:hidden">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) =>
                link.hash ? (
                  <a
                    key={link.label}
                    href={link.to}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-semibold text-forest-900 hover:bg-forest-50"
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    key={link.label}
                    to={link.to}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-sm font-semibold text-forest-900 hover:bg-forest-50"
                  >
                    {link.label}
                  </Link>
                )
              )}
              <div className="mt-3 flex flex-col gap-2 border-t border-forest-100 pt-3">
                {isAuthenticated ? (
                  <>
                    <Link
                      to={getDashboardPath(user.role)}
                      onClick={() => setMobileOpen(false)}
                      className="btn-primary w-full"
                    >
                      Go to Dashboard
                    </Link>
                    <button onClick={handleLogout} className="btn-secondary w-full">
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-secondary w-full">
                      Sign In
                    </Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary w-full">
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-forest-950 text-forest-100">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-1">
              <Logo light />
              <p className="mt-4 text-sm leading-relaxed text-forest-200/75">
                Connecting farmers, consumers, agricultural businesses, goshalas, and landowners on
                one transparent digital platform.
              </p>
            </div>
            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-harvest-300">Platform</h4>
              <ul className="mt-4 space-y-2.5 text-sm text-forest-200/80">
                <li><Link to="/marketplace" className="hover:text-white">Product Marketplace</Link></li>
                <li><Link to="/land-leasing" className="hover:text-white">Agricultural Land Leasing</Link></li>
                <li><Link to="/register" className="hover:text-white">Farmer Registration</Link></li>
                <li><Link to="/register" className="hover:text-white">Business & Goshala Hub</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-harvest-300">Support</h4>
              <ul className="mt-4 space-y-2.5 text-sm text-forest-200/80">
                <li><Link to="/complaints" className="hover:text-white">Complaint Resolution</Link></li>
                <li><a href="/#about" className="hover:text-white">About AgriTech</a></li>
                <li><a href="/#benefits" className="hover:text-white">Platform Benefits</a></li>
                <li><a href="/#contact" className="hover:text-white">Contact Team</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-sm font-bold uppercase tracking-wider text-harvest-300">Reach Us</h4>
              <ul className="mt-4 space-y-3 text-sm text-forest-200/80">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-harvest-400" />
                  <span>Agri Tech Innovation Hub, Tirupati, Andhra Pradesh</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-harvest-400" />
                  <span>support@agritech-platform.in</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-harvest-400" />
                  <span>+91 1800-120-AGRI</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-forest-800/80 pt-6 text-xs text-forest-300/70 sm:flex-row">
            <p>© {new Date().getFullYear()} AgriTech – Empowering Farmers Through Digital Technology.</p>
            <p>Built for direct, fair, and transparent agricultural trade.</p>
          </div>
        </div>
      </footer>

      <CartDrawer />
    </div>
  );
};

export default PublicLayout;
