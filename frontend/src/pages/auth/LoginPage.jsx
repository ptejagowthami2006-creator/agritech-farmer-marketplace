import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, Sprout } from 'lucide-react';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import { getDashboardPath, heroFarm } from '../../utils/constants';

const DEMO_ACCOUNTS = [
  { role: 'Farmer', email: 'farmer@agritech.com' },
  { role: 'Buyer', email: 'buyer@agritech.com' },
  { role: 'Business', email: 'business@agritech.com' },
  { role: 'Goshala', email: 'goshala@agritech.com' },
  { role: 'Landowner', email: 'landowner@agritech.com' },
  { role: 'Admin', email: 'admin@agritech.com' },
];

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      toast.success(`Welcome back, ${user.name}!`);
      const redirectTo = location.state?.from?.pathname || getDashboardPath(user.role);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password@123');
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Visual Side */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-forest-950 p-10 text-white lg:flex">
        <img
          src={heroFarm}
          alt="Farmland sunrise"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-950/50 to-forest-950/70" />
        <div className="relative">
          <Logo light />
        </div>
        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-harvest-200 backdrop-blur">
            <Sprout className="h-3.5 w-3.5" /> Direct Agricultural Trade
          </span>
          <h2 className="mt-4 font-display text-4xl font-bold leading-tight">
            One platform for every harvest, order & acre.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-forest-100/80">
            Sign in to access your role-specific workspace — manage crops, place wholesale orders,
            review land leases, or administer the platform.
          </p>
        </div>
      </div>

      {/* Form Side */}
      <div className="flex flex-col justify-center bg-cream-50 px-4 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>

          <h1 className="font-display text-3xl font-bold text-forest-950">Welcome Back</h1>
          <p className="mt-1.5 text-sm text-forest-900/65">
            Sign in to continue to your AgriTech dashboard.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label className="label-text">Email Address</label>
              <input
                type="email"
                required
                className="input-field"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="label-text mb-1">Password</label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-forest-700 hover:text-forest-900"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  className="input-field pr-10"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-forest-700/60 hover:text-forest-900"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3">
              {loading ? 'Signing in...' : 'Sign In'} <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Demo Credentials Helper */}
          <div className="mt-7 rounded-2xl border border-forest-100 bg-white p-4 shadow-card">
            <p className="text-[11px] font-bold uppercase tracking-wider text-forest-800/70">
              Demo Accounts (Seeded Password: <code className="text-forest-700">Password@123</code>)
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => fillDemo(acc.email)}
                  className="rounded-lg border border-forest-100 bg-cream-50 px-2.5 py-1 text-xs font-semibold text-forest-800 transition hover:border-forest-300 hover:bg-forest-50"
                >
                  {acc.role}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-forest-900/70">
            New to AgriTech?{' '}
            <Link to="/register" className="font-bold text-forest-700 hover:text-forest-900">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
