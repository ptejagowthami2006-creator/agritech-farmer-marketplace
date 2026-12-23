import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout, ShoppingBag, Store, HeartHandshake, Landmark, ArrowRight } from 'lucide-react';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import { getDashboardPath } from '../../utils/constants';

const ROLE_OPTIONS = [
  { id: 'farmer', title: 'Farmer', desc: 'Sell produce, manage stock & lease land', icon: Sprout },
  { id: 'customer', title: 'Customer / Buyer', desc: 'Buy fresh produce directly from farms', icon: ShoppingBag },
  { id: 'business', title: 'Agri Business', desc: 'Shops, juice bars & bulk sourcing', icon: Store },
  { id: 'goshala', title: 'Goshala', desc: 'Source fodder, sell A2 dairy & compost', icon: HeartHandshake },
  { id: 'landowner', title: 'Landowner', desc: 'List farmland & manage lease requests', icon: Landmark },
];

const RegisterPage = () => {
  const [form, setForm] = useState({
    role: 'farmer',
    name: '',
    email: '',
    password: '',
    phone: '',
    organizationName: '',
    farmSize: '',
    district: '',
    state: '',
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await register({
        role: form.role,
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        organizationName: form.organizationName,
        farmSize: form.farmSize,
        location: { district: form.district, state: form.state },
      });
      toast.success('Account created successfully!');
      navigate(getDashboardPath(user.role), { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center justify-between">
          <Logo />
          <Link to="/login" className="text-sm font-semibold text-forest-700 hover:text-forest-900">
            Already have an account? Sign In
          </Link>
        </div>

        <div className="card p-6 sm:p-8">
          <h1 className="font-display text-3xl font-bold text-forest-950">Create Your AgriTech Account</h1>
          <p className="mt-1.5 text-sm text-forest-900/65">
            Choose your role below to unlock your tailored agricultural workspace.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-6">
            {/* Role selection */}
            <div>
              <label className="label-text mb-2.5">Select Your Role</label>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {ROLE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const selected = form.role === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setForm({ ...form, role: opt.id })}
                      className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                        selected
                          ? 'border-forest-600 bg-forest-50 ring-2 ring-forest-600/20'
                          : 'border-forest-100 bg-white hover:border-forest-300'
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                          selected ? 'bg-forest-700 text-white' : 'bg-cream-100 text-forest-700'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <p className="mt-2.5 text-sm font-bold text-forest-950">{opt.title}</p>
                      <p className="mt-0.5 text-xs text-forest-900/60">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Personal Details */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label-text">Full Name</label>
                <input
                  required
                  className="input-field"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">Email Address</label>
                <input
                  required
                  type="email"
                  className="input-field"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">Password</label>
                <input
                  required
                  minLength={6}
                  type="password"
                  className="input-field"
                  placeholder="Minimum 6 characters"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">Phone Number</label>
                <input
                  className="input-field"
                  placeholder="+91 98765 43210"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>

              {(form.role === 'business' || form.role === 'goshala') && (
                <div className="sm:col-span-2">
                  <label className="label-text">
                    {form.role === 'goshala' ? 'Goshala / Sanctuary Name' : 'Business / Shop Name'}
                  </label>
                  <input
                    className="input-field"
                    placeholder={form.role === 'goshala' ? 'e.g. Shri Kamdhenu Goshala' : 'e.g. FreshPress Juice Co.'}
                    value={form.organizationName}
                    onChange={(e) => setForm({ ...form, organizationName: e.target.value })}
                  />
                </div>
              )}

              {form.role === 'farmer' && (
                <div className="sm:col-span-2">
                  <label className="label-text">Approximate Farm Size (Optional)</label>
                  <input
                    className="input-field"
                    placeholder="e.g. 5 Acres"
                    value={form.farmSize}
                    onChange={(e) => setForm({ ...form, farmSize: e.target.value })}
                  />
                </div>
              )}

              <div>
                <label className="label-text">District</label>
                <input
                  className="input-field"
                  placeholder="e.g. Nashik"
                  value={form.district}
                  onChange={(e) => setForm({ ...form, district: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">State</label>
                <input
                  className="input-field"
                  placeholder="e.g. Maharashtra"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 text-base">
              {loading ? 'Creating account...' : 'Create Account'} <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
