import { useState, type FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { useLogin } from '../hooks/useAdminMutations';

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isSessionExpired = searchParams.get('expired') === 'true';
  const loginMutation = useLogin();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please enter both email and password');
      return;
    }

    loginMutation.mutate(
      { email: email.trim(), password },
      {
        onSuccess: (res) => {
          if (res?.success === false) {
            toast.error(res.message || 'Invalid email or password');
            return;
          }
          const authToken = res?.token?.trim();
          if (!authToken) {
            toast.error('Authentication token was not returned by server');
            return;
          }
          const resolvedRole = (
            res?.role ??
            res?.user?.role ??
            res?.admin?.role ??
            ''
          ).toLowerCase();
          if (resolvedRole && resolvedRole !== 'admin') {
            toast.error('Admin access is required.');
            return;
          }
          const userEmail =
            res?.user?.email || res?.admin?.email || email.trim();
          const adminUser = res?.user
            ? { ...res.user, role: res.user.role ?? res.role }
            : res?.admin
              ? { ...res.admin, role: res.admin.role ?? res.role }
              : undefined;
          login(authToken, userEmail, rememberMe, adminUser);
          toast.success(res?.message || 'Signed in successfully');
          navigate('/dashboard', { replace: true });
        },
        onError: (err) => {
          const message = isAxiosError<{ message?: string; error?: string }>(
            err
          )
            ? err.response?.data?.message ||
              err.response?.data?.error ||
              err.message
            : err instanceof Error
              ? err.message
              : 'Invalid email or password';
          toast.error(message);
        },
      }
    );
  };

  return (
    <div className="flex min-h-screen bg-linear-to-b from-[#F5F5F5] to-[#EEF2F6] text-[#0F172A]">
      {/* Brand Panel */}
      <div className="relative hidden w-[44%] flex-col justify-between overflow-hidden bg-linear-to-br from-[#0070BB] to-[#005A99] p-12 text-white lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 -bottom-24 h-96 w-96 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        <div className="relative flex items-center gap-3">
          <img
            src="/newGrandiantLogo.png"
            alt="Gradiant"
            className="h-12 w-12 object-contain"
          />
          <span className="text-base font-semibold tracking-tight text-white">
            Gradiant
          </span>
        </div>

        <div className="relative max-w-sm space-y-3">
          <span className="inline-flex rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-medium text-white">
            Admin Portal
          </span>
          <h1 className="text-2xl font-semibold tracking-tight text-white">
            Gradiant Administration
          </h1>
          <p className="text-sm leading-relaxed text-sky-100">
            Internal console for managing administrators, student accounts, AI
            interaction logs, and push notifications.
          </p>
        </div>

        <div className="relative flex items-center justify-between border-t border-white/15 pt-6 text-xs text-sky-100/80">
          <span>© {new Date().getFullYear()} Gradiant</span>
          <span>Admin Console</span>
        </div>
      </div>

      {/* Sign-In Form */}
      <div className="flex flex-1 flex-col justify-between bg-linear-to-b from-[#F5F5F5] to-[#EEF2F6] px-6 py-8 sm:px-12">
        {/* Mobile/Tablet Header */}
        <div className="flex items-center gap-2.5 lg:hidden">
          <img
            src="/newGrandiantLogo.png"
            alt="Gradiant"
            className="h-10 w-10 object-contain"
          />
          <span className="text-sm font-semibold text-[#0F172A]">
            Gradiant
          </span>
        </div>

        <div className="mx-auto my-auto w-full max-w-100 py-12">
          <div className="rounded-2xl border border-[#DCE4EE] bg-white p-7 shadow-[0_10px_30px_rgba(15,23,42,0.05)] sm:p-8">
            <div className="mb-8">
              <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
                Sign in
              </h2>
              <p className="mt-1.5 text-sm text-[#64748B]">
                Enter your administrator email and password.
              </p>
            </div>

            {isSessionExpired && (
              <div
                role="status"
                className="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-800"
              >
                Your session expired. Please sign in again.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-medium text-[#334155]"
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
                  className="w-full rounded-lg border border-[#DCE4EE] bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B]/70 transition focus:border-[#0070BB] focus:ring-2 focus:ring-[#0070BB]/15 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-[#334155]"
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
                    className="w-full rounded-lg border border-[#DCE4EE] bg-white py-2.5 pr-10 pl-3.5 text-sm text-[#0F172A] placeholder:text-[#64748B]/70 transition focus:border-[#0070BB] focus:ring-2 focus:ring-[#0070BB]/15 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-[#64748B] hover:text-[#334155]"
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
                <label className="flex cursor-pointer items-center gap-2 text-xs text-[#334155]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-[#DCE4EE] accent-[#0070BB]"
                  />
                  <span>Keep me signed in</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={loginMutation.isPending}
                className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0070BB] px-4 py-2.5 text-sm font-medium text-white shadow-sm shadow-[#0070BB]/25 transition hover:bg-[#005A99] focus:ring-2 focus:ring-[#0070BB]/30 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loginMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <span>Sign in</span>
                )}
              </button>
            </form>

            <p className="mt-6 border-t border-[#DCE4EE]/80 pt-5 text-xs text-[#64748B]">
              Access is restricted to authorized Gradiant administrators.
            </p>
          </div>
        </div>

        <div className="text-xs text-[#64748B] lg:hidden">
          © {new Date().getFullYear()} Gradiant
        </div>
      </div>
    </div>
  );
}
