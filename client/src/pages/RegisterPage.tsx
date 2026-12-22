import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';
import { useCurrentUser, useRegister } from '../hooks/useAuth';
import { ApiError } from '../lib/api';
import { registerFormSchema, type RegisterFormValues } from '../lib/validation';

export function RegisterPage() {
  const { data: user, isLoading } = useCurrentUser();
  const registerMutation = useRegister();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: { name: '', email: '', password: '' },
  });

  if (!isLoading && user) {
    return <Navigate to="/" replace />;
  }

  const onSubmit = async (values: RegisterFormValues) => {
    try {
      await registerMutation.mutateAsync(values);
      navigate('/', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.fieldErrors) {
          for (const [field, message] of Object.entries(err.fieldErrors)) {
            if (field === 'name' || field === 'email' || field === 'password') {
              setError(field, { type: 'server', message });
            }
          }
        }
        setError('root', { message: err.message });
      } else {
        setError('root', {
          message: 'Unable to create your account right now. Please try again.',
        });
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
            Start your journal
          </p>
          <h1 className="font-display mt-4 text-4xl leading-[1.15] font-normal tracking-tight text-ivory">
            Simple daily habits build lasting clarity.
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-[#C8D8CD]">
            Your readings are private to your account, validated with care, and summarized
            automatically as you log morning and post-meal moments.
          </p>

          <ul className="mt-8 space-y-3 border-t border-ivory/15 pt-7 text-sm text-[#DCE7DF]">
            <li className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E6A391]" />
              Four structured moments each calendar day
            </li>
            <li className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E6A391]" />
              Daily, month-to-date, and previous-month reports
            </li>
            <li className="flex items-center gap-2.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E6A391]" />
              Secure HttpOnly session authentication
            </li>
          </ul>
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
            Create your account
          </h2>
          <p className="mt-2 text-sm text-ink-secondary">
            Begin tracking your daily readings in under a minute.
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
              <label htmlFor="register-name" className="block text-sm font-medium text-ink">
                Full name
              </label>
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                placeholder="Aarav Sharma"
                {...register('name')}
                className={`mt-1.5 w-full rounded-xl border bg-ivory/60 px-3.5 py-2.5 text-sm text-ink transition-colors focus:bg-paper ${
                  errors.name ? 'border-coral' : 'border-line hover:border-line-strong'
                }`}
              />
              {errors.name && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-coral">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="register-email" className="block text-sm font-medium text-ink">
                Email address
              </label>
              <input
                id="register-email"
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
              <label htmlFor="register-password" className="block text-sm font-medium text-ink">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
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
              {errors.password ? (
                <p role="alert" className="mt-1.5 text-xs font-medium text-coral">
                  {errors.password.message}
                </p>
              ) : (
                <p className="mt-1.5 text-xs text-ink-muted">Use at least 8 characters.</p>
              )}
            </div>

            <button
              type="submit"
              disabled={registerMutation.isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 py-3 text-sm font-medium text-ivory transition-colors hover:bg-forest-hover disabled:opacity-60"
            >
              {registerMutation.isPending ? 'Creating account…' : 'Create account'}
              {!registerMutation.isPending && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-secondary">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-forest underline decoration-sage-strong underline-offset-4 transition-colors hover:decoration-forest"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
