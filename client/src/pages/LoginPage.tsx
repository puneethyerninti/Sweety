import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';
import { useCurrentUser, useLogin } from '../hooks/useAuth';
import { ApiError } from '../lib/api';
import { loginFormSchema, type LoginFormValues } from '../lib/validation';

export function LoginPage() {
  const { data: user, isLoading } = useCurrentUser();
  const login = useLogin();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  });

  if (!isLoading && user) {
    return <Navigate to="/" replace />;
  }

  const from =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/';

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await login.mutateAsync(values);
      navigate(from, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError('root', { message: err.message });
      } else {
        setError('root', { message: 'Unable to sign in right now. Please try again.' });
      }
    }
  };

  return (
    <div className="grid min-h-screen bg-ivory lg:grid-cols-[1.05fr_1fr]">
      {/* Brand Panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-forest p-12 text-ivory lg:flex">
        <div className="flex items-center gap-3">
          <BrandMark size={38} className="ring-1 ring-ivory/20 rounded-[11px]" />
          <div>
            <p className="font-display text-xl leading-none font-medium">Sweety</p>
            <p className="mt-1 text-[11px] tracking-[0.12em] text-[#A9C0B0] uppercase">
              Journal
            </p>
          </div>
        </div>

        <div className="max-w-md">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#E6A391] uppercase">
            A little more clarity, every day.
          </p>
          <h1 className="font-display mt-4 text-4xl leading-[1.15] font-normal tracking-tight text-ivory">
            A quiet place for your four daily moments.
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-[#C8D8CD]">
            Record fasting and post-meal glucose readings with calm consistency, revisit
            any day in your calendar, and see clear daily, month-to-date, and monthly
            summaries.
          </p>

          <div className="mt-9 grid grid-cols-4 gap-2.5 border-t border-ivory/15 pt-7">
            {['Morning', 'Breakfast', 'Lunch', 'Dinner'].map((moment, idx) => (
              <div key={moment} className="rounded-xl bg-ivory/8 px-3 py-3">
                <p className="text-[11px] text-[#A9C0B0] tabular-nums">0{idx + 1}</p>
                <p className="mt-1 text-xs font-medium text-ivory">{moment}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-[#8FA897]">
          Personal glucose tracking journal · Not medical advice.
        </p>
      </div>

      {/* Form Panel */}
      <div className="flex flex-col items-center justify-center px-5 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <BrandMark size={34} />
            <div>
              <p className="font-display text-lg leading-none font-medium text-forest">
                Sweety
              </p>
              <p className="text-[11px] text-ink-muted">A little more clarity, every day.</p>
            </div>
          </div>

          <h2 className="font-display text-3xl font-medium tracking-tight text-ink">
            Welcome back
          </h2>
          <p className="mt-2 text-sm text-ink-secondary">
            Sign in to continue your Sweety Journal.
          </p>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="sweety-card mt-8 space-y-5 p-6 sm:p-8"
          >
            {errors.root?.message && (
              <div
                role="alert"
                className="rounded-xl border border-coral-line bg-coral-soft px-4 py-3 text-sm text-ink"
              >
                {errors.root.message}
              </div>
            )}

            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-ink">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register('email')}
                className={`mt-1.5 w-full rounded-xl border bg-ivory/60 px-3.5 py-2.5 text-sm text-ink transition-colors focus:bg-paper ${
                  errors.email ? 'border-coral' : 'border-line hover:border-line-strong'
                }`}
              />
              {errors.email && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-coral">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-ink">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  {...register('password')}
                  className={`w-full rounded-xl border bg-ivory/60 py-2.5 pr-11 pl-3.5 text-sm text-ink transition-colors focus:bg-paper ${
                    errors.password ? 'border-coral' : 'border-line hover:border-line-strong'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-ink-muted hover:text-ink"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-coral">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={login.isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-medium text-ivory transition-colors hover:bg-forest-hover disabled:opacity-60"
            >
              {login.isPending ? 'Signing in…' : 'Sign in'}
              {!login.isPending && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-secondary">
            New to Sweety?{' '}
            <Link
              to="/register"
              className="font-semibold text-forest underline decoration-sage-strong underline-offset-4 transition-colors hover:decoration-forest"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
