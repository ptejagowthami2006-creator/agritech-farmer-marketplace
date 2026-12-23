import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Search,
  ShoppingBag,
  LogOut,
  UserCircle,
  MessageSquareWarning,
  Home,
} from 'lucide-react';
import Logo from '../components/Logo';
import NotificationBell from '../components/NotificationBell';
import CartDrawer from '../components/CartDrawer';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { resolveImageUrl } from '../services/api';
import { ROLE_META } from '../utils/constants';

const DashboardLayout = ({ title, subtitle, navItems = [], activeTab, onTabChange, children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, logout } = useAuth();
  const { itemCount, setIsOpen } = useCart();
  const navigate = useNavigate();

  const roleInfo = ROLE_META[user?.role] || ROLE_META.customer;

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/marketplace?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-forest-950 text-forest-100">
      <div className="flex h-16 items-center justify-between border-b border-forest-800/70 px-5">
        <Logo light size="sm" />
        <button
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-forest-300 hover:bg-forest-900 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Role indicator */}
      <div className="px-5 py-4">
        <div className="rounded-xl bg-forest-900/90 p-3 ring-1 ring-forest-800">
          <p className="text-[10px] font-bold uppercase tracking-widest text-harvest-300">Workspace</p>
          <p className="mt-0.5 text-sm font-bold text-white">{roleInfo.label}</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.id ? activeTab === item.id : false;

          if (item.to) {
            return (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-forest-200/85 transition hover:bg-forest-900 hover:text-white"
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{item.label}</span>
              </Link>
            );
          }

          return (
            <button
              key={item.id}
              onClick={() => {
                onTabChange?.(item.id);
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-forest-700 text-white shadow-sm'
                  : 'text-forest-200/80 hover:bg-forest-900 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge > 0 && (
                <span className="rounded-full bg-harvest-500 px-2 py-0.5 text-[10px] font-bold text-white">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="my-3 border-t border-forest-800/70 pt-3">
          <Link
            to="/profile"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-forest-200/80 transition hover:bg-forest-900 hover:text-white"
          >
            <UserCircle className="h-4 w-4" /> My Profile
          </Link>
          <Link
            to="/complaints"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-forest-200/80 transition hover:bg-forest-900 hover:text-white"
          >
            <MessageSquareWarning className="h-4 w-4" /> Support & Complaints
          </Link>
          <Link
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-forest-200/80 transition hover:bg-forest-900 hover:text-white"
          >
            <Home className="h-4 w-4" /> Back to Home
          </Link>
        </div>
      </nav>

      <div className="border-t border-forest-800/70 p-4">
        <button
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest-900 px-3 py-2.5 text-sm font-semibold text-forest-100 transition hover:bg-rose-600 hover:text-white"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-cream-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="absolute inset-0 bg-forest-950/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-64 max-w-[85vw] shadow-2xl">
            <SidebarContent />
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-forest-100 bg-white/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-forest-100 text-forest-800 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <form onSubmit={handleSearch} className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-700/50" />
              <input
                type="text"
                placeholder="Search produce, grains, spices..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 rounded-xl border border-forest-100 bg-cream-50 py-2 pl-9 pr-3 text-sm text-forest-950 placeholder-forest-900/40 focus:border-forest-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-forest-500/20 lg:w-80"
              />
            </form>
          </div>

          <div className="flex items-center gap-2.5">
            {user?.role !== 'admin' && user?.role !== 'landowner' && (
              <button
                onClick={() => setIsOpen(true)}
                aria-label="Open Cart"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-forest-100 bg-white text-forest-800 transition hover:bg-forest-50"
              >
                <ShoppingBag className="h-4 w-4" />
                {itemCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-harvest-500 px-1 text-[10px] font-bold text-white">
                    {itemCount}
                  </span>
                )}
              </button>
            )}

            <NotificationBell />

            <Link
              to="/profile"
              className="flex items-center gap-2.5 rounded-xl border border-forest-100 bg-white py-1.5 pl-1.5 pr-3 transition hover:bg-forest-50"
            >
              {user?.profilePhoto ? (
                <img
                  src={resolveImageUrl(user.profilePhoto)}
                  alt={user.name}
                  className="h-7 w-7 rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-forest-700 text-xs font-bold text-white">
                  {user?.name?.[0]?.toUpperCase() || 'U'}
                </div>
              )}
              <div className="hidden text-left leading-tight sm:block">
                <p className="max-w-[120px] truncate text-xs font-bold text-forest-950">{user?.name}</p>
                <p className="text-[10px] font-medium text-forest-700/70">{roleInfo.label}</p>
              </div>
            </Link>
          </div>
        </header>

        {/* Page Body */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {(title || subtitle) && (
            <div className="mb-6">
              {title && <h1 className="font-display text-2xl font-bold text-forest-950 sm:text-3xl">{title}</h1>}
              {subtitle && <p className="mt-1 text-sm text-forest-900/65">{subtitle}</p>}
            </div>
          )}
          {children}
        </main>
      </div>

      <CartDrawer />
    </div>
  );
};

export default DashboardLayout;
