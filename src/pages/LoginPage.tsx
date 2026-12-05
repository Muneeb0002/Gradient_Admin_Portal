import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import logoImg from '../assets/logo.jpg';
import { useAuth } from '../context/AuthContext';

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('superadmin@gradiant.app');
  const [password, setPassword] = useState('••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error('Please enter your email address');
      return;
    }

    setSubmitting(true);
    window.setTimeout(() => {
      // Login bypassed (no API call) for UI development
      login('dev-bypass-token', email.trim());
      toast.success('Signed in');
      setSubmitting(false);
      navigate('/dashboard', { replace: true });
    }, 400);
  };

  return (
    <div className="flex min-h-screen bg-white text-slate-900">
      {/* Left Panel — Clean Editorial Brand Surface (Desktop) */}
      <div className="relative hidden w-[44%] flex-col justify-between bg-[#162032] p-12 text-white lg:flex">
        {/* Subtle hairline grid pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        <div className="relative flex items-center gap-3">
          <img
            src={logoImg}
            alt="Gradiant"
            className="h-10 w-10 rounded-lg object-cover ring-1 ring-white/15"
          />
          <span className="text-base font-semibold tracking-tight text-white">
            Gradiant
          </span>
        </div>

        <div className="relative max-w-sm space-y-3">
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Gradiant Administration
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Internal console for managing administrators, student accounts, AI
            interaction logs, and push notifications.
          </p>
        </div>

        <div className="relative flex items-center justify-between border-t border-white/10 pt-6 text-xs text-slate-400">
          <span>© {new Date().getFullYear()} Gradiant</span>
          <span>Admin Console</span>
        </div>
      </div>

      {/* Right Panel — Crisp Sign-In Form */}
      <div className="flex flex-1 flex-col justify-between bg-slate-50/50 px-6 py-8 sm:px-12 lg:bg-white">
        {/* Mobile/Tablet Header */}
        <div className="flex items-center gap-2.5 lg:hidden">
          <img
            src={logoImg}
            alt="Gradiant"
            className="h-9 w-9 rounded-lg object-cover ring-1 ring-slate-200"
          />
          <span className="text-sm font-semibold text-slate-900">
            Gradiant
          </span>
        </div>

        <div className="mx-auto my-auto w-full max-w-[360px] py-12">
          <div className="mb-8">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
              Sign in
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Enter your administrator email and password.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@gradiant.app"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-10 pl-3.5 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#0d9488] focus:ring-2 focus:ring-[#0d9488]/15 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded border-slate-300 accent-[#0d9488]"
                />
                <span>Keep me signed in</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0d9488] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#0f766e] focus:ring-2 focus:ring-[#0d9488]/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Sign in</span>
              )}
            </button>
          </form>

          <p className="mt-8 text-xs text-slate-400">
            Access is restricted to authorized Gradiant administrators.
          </p>
        </div>

        <div className="text-xs text-slate-400 lg:hidden">
          © {new Date().getFullYear()} Gradiant
        </div>
      </div>
    </div>
  );
}
