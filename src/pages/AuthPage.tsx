import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Shield } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.tsx';
import { api, ApiError } from '../services/api.ts';
import { isValidEmail } from '../utils/sanitize.ts';
import { SetupBanner } from '../components/SetupBanner.tsx';

interface AuthPageProps {
  searchQuery: string;
  navigate: (to: string) => void;
  onNotify: (kind: 'success' | 'error' | 'info', text: string) => void;
}

type AuthMode = 'login' | 'register' | 'forgot' | 'reset' | 'bootstrap';

export function AuthPage({ searchQuery, navigate, onNotify }: AuthPageProps) {
  const { user, status, setSession } = useAuth();
  const initialMode = new URLSearchParams(searchQuery).get('mode') === 'register' ? 'register' : 'login';
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [canBootstrap, setCanBootstrap] = useState(false);

  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    const param = new URLSearchParams(searchQuery).get('mode');
    if (param === 'register' || param === 'login' || param === 'forgot') {
      setMode(param);
    }
  }, [searchQuery]);

  useEffect(() => {
    if (user) {
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    }
  }, [user, navigate]);

  useEffect(() => {
    if (!status?.sheetsConfigured) return;
    api.getAdminBootstrapStatus()
      .then((res) => setCanBootstrap(res.canBootstrap))
      .catch(() => setCanBootstrap(false));
  }, [status?.sheetsConfigured]);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError('');
    setInfo('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    const cleanEmail = email.trim().toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setError('Enter a valid email address.');
      return;
    }

    if ((mode === 'register' || mode === 'bootstrap') && !name.trim()) {
      setError('Enter your full name.');
      return;
    }
    if (mode === 'register' && password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (mode === 'bootstrap' && password.length < 10) {
      setError('Administrator password must be at least 10 characters long.');
      return;
    }
    if (mode === 'login' && !password) {
      setError('Enter your password.');
      return;
    }
    if (mode === 'reset' && (!resetToken.trim() || password.length < 8)) {
      setError('Enter the reset code and a new password of at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await api.login({ email: cleanEmail, password });
        setSession(res.token, res.user);
        onNotify('success', `Signed in as ${res.user.name}.`);
        navigate(res.user.role === 'admin' ? '/admin' : '/dashboard');
      } else if (mode === 'register') {
        const res = await api.register({ name: name.trim(), company: company.trim(), email: cleanEmail, password });
        setSession(res.token, res.user);
        onNotify('success', 'Account created in Google Sheets.');
        navigate('/dashboard');
      } else if (mode === 'bootstrap') {
        const res = await api.bootstrapAdmin({ name: name.trim(), company: company.trim(), email: cleanEmail, password });
        setSession(res.token, res.user);
        onNotify('success', 'Initial administrator account created.');
        navigate('/admin');
      } else if (mode === 'forgot') {
        const res = await api.forgotPassword(cleanEmail);
        setInfo(res.message);
        setMode('reset');
      } else if (mode === 'reset') {
        const res = await api.resetPassword({ email: cleanEmail, token: resetToken.trim(), newPassword: password });
        setInfo(res.message);
        setPassword('');
        setResetToken('');
        setMode('login');
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Authentication request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[80vh] py-14 px-4 sm:px-6">
      <div className="max-w-xl mx-auto space-y-6">
        {status && !status.sheetsConfigured && (
          <SetupBanner
            title="Connect Google Sheets to enable accounts"
            description="User registration, login, and password resets store salted scrypt password hashes in your Google Sheets Users tab. Until GOOGLE_APPS_SCRIPT_URL and GOOGLE_APPS_SCRIPT_SECRET are configured, account actions are unavailable."
            onOpenSetup={() => navigate('/setup')}
          />
        )}

        {status?.sheetsConfigured && canBootstrap && mode !== 'bootstrap' && (
          <div className="p-4 rounded-xl border border-blue-200 bg-blue-50 text-blue-950 flex items-center justify-between gap-4">
            <div className="flex items-start gap-2.5">
              <Shield className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold">First-run administrator setup available</p>
                <p className="text-xs text-blue-900 mt-0.5">
                  No administrator account exists in the Users sheet yet. Claim the initial admin account before sharing this deployment.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => switchMode('bootstrap')}
              className="px-3.5 py-2 text-xs font-semibold rounded-md bg-navy-900 text-white whitespace-nowrap"
            >
              Claim Admin
            </button>
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-xl p-7 sm:p-9">
          <div className="mb-6">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-navy-900">
              {mode === 'login' && 'Sign in to Pageframe'}
              {mode === 'register' && 'Create your free account'}
              {mode === 'forgot' && 'Reset your password'}
              {mode === 'reset' && 'Enter password reset code'}
              {mode === 'bootstrap' && 'Claim initial administrator account'}
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              {mode === 'login' && 'Access your saved landing pages, templates, and Google Sheets workspace.'}
              {mode === 'register' && 'Includes 3 monthly AI landing page generations on the Free plan.'}
              {mode === 'forgot' && 'Requires EMAIL_WEBHOOK_URL to deliver one-time reset codes.'}
              {mode === 'reset' && 'Paste the reset code sent to your email and choose a new password.'}
              {mode === 'bootstrap' && 'Locks automatically once an active administrator is created.'}
            </p>
          </div>

          {(mode === 'login' || mode === 'register') && (
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 mb-6">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`py-2 text-xs font-semibold rounded-md ${mode === 'login' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600'}`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`py-2 text-xs font-semibold rounded-md ${mode === 'register' ? 'bg-white text-navy-900 shadow-xs' : 'text-slate-600'}`}
              >
                Register
              </button>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
            {(mode === 'register' || mode === 'bootstrap') && (
              <>
                <div>
                  <label htmlFor="auth-name" className="block text-xs font-semibold text-slate-700 mb-1">Full name</label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Tariq Mahmood"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="auth-company" className="block text-xs font-semibold text-slate-700 mb-1">Company or studio (optional)</label>
                  <input
                    id="auth-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. Kestrel Cloud"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 mb-1">Work email</label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
              />
            </div>

            {mode === 'reset' && (
              <div>
                <label htmlFor="auth-token" className="block text-xs font-semibold text-slate-700 mb-1">Reset code</label>
                <input
                  id="auth-token"
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                />
              </div>
            )}

            {mode !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-700">
                    {mode === 'reset' ? 'New password' : 'Password'}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => switchMode('forgot')}
                      className="text-xs font-medium text-blue-700 hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  id="auth-password"
                  type="password"
                  required
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'bootstrap' ? 'Minimum 10 characters' : 'Minimum 8 characters'}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:border-blue-600 focus:outline-none"
                />
              </div>
            )}

            {error && (
              <div role="alert" className="flex items-start gap-2 p-3 rounded-md border border-red-200 bg-red-50 text-red-900 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-700" />
                <span>{error}</span>
              </div>
            )}

            {info && (
              <div role="status" className="flex items-start gap-2 p-3 rounded-md border border-emerald-200 bg-emerald-50 text-emerald-950 text-xs">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                <span>{info}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !status?.sheetsConfigured}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white rounded-md brand-gradient brand-gradient-hover disabled:opacity-50"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {mode === 'login' && 'Sign In'}
                {mode === 'register' && 'Create Account'}
                {mode === 'forgot' && 'Send Reset Code'}
                {mode === 'reset' && 'Update Password'}
                {mode === 'bootstrap' && 'Create Administrator Account'}
              </span>
            </button>
          </form>

          {(mode === 'forgot' || mode === 'reset' || mode === 'bootstrap') && (
            <div className="mt-5 pt-4 border-t border-slate-100 text-center">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="text-xs font-semibold text-slate-700 hover:text-navy-900"
              >
                Return to Sign In
              </button>
            </div>
          )}

          <p className="mt-6 text-[11px] text-slate-500 text-center">
            Passwords are hashed server-side with salted scrypt. Session tokens remain in memory and are never stored in browser localStorage.
          </p>
        </div>
      </div>
    </div>
  );
}
