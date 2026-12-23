import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail, CheckCircle2 } from 'lucide-react';
import Logo from '../../components/Logo';
import { useToast } from '../../context/ToastContext';
import api, { getErrorMessage } from '../../services/api';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const toast = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setResult(data);
      toast.success(data.message);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream-50 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Logo />
        </div>
        <div className="card p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-forest-950">Reset Password</h1>
          <p className="mt-1.5 text-sm text-forest-900/65">
            Enter your registered email address to generate password reset instructions.
          </p>

          {result ? (
            <div className="mt-6 rounded-2xl border border-forest-200 bg-forest-50 p-4">
              <div className="flex items-start gap-2.5 text-sm text-forest-900">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" />
                <div>
                  <p className="font-semibold">{result.message}</p>
                  {result.resetToken && (
                    <div className="mt-3 space-y-2 text-xs">
                      <p className="text-forest-800/80">
                        Demo reset link ready (SMTP disabled in local mode):
                      </p>
                      <Link
                        to={`/reset-password/${result.resetToken}`}
                        className="btn-primary w-full py-2"
                      >
                        Proceed to Reset Password
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="label-text">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-600/60" />
                  <input
                    required
                    type="email"
                    className="input-field pl-10"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                {loading ? 'Processing...' : 'Send Reset Instructions'}
              </button>
            </form>
          )}

          <div className="mt-6 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700 hover:text-forest-900"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
