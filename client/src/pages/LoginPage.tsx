import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Eye, EyeOff, Moon, Sun } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';
import { AuthAmbientPanel } from '../components/motion/AuthAmbientPanel';
import { useTheme } from '../components/ThemeProvider';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { useCurrentUser, useLogin } from '../hooks/useAuth';
import { ApiError } from '../lib/api';
import { loginFormSchema, type LoginFormValues } from '../lib/validation';

export function LoginPage() {
  const { data: user, isLoading } = useCurrentUser();
  const login = useLogin();
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  });

  const fillDemoAccount = () => {
    setValue('email', 'demo@sweety.journal', { shouldValidate: true });
    setValue('password', 'SweetyDemo123!', { shouldValidate: true });
  };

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
    <div className="bg-background text-foreground grid min-h-screen lg:grid-cols-2">
      <AuthAmbientPanel
        eyebrow="A little more clarity, every day."
        headline="A quiet place for your four daily moments."
        description="Record fasting and post-meal glucose readings with calm consistency, revisit any day in your calendar, and see clear daily, month-to-date, and monthly summaries."
      />

      <div className="relative flex flex-col items-center justify-center px-5 py-12 sm:px-8">
        <div className="absolute top-4 right-4">
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </Button>
        </div>

        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center gap-2.5 lg:hidden">
            <BrandMark size={32} />
            <div>
              <p className="text-base font-semibold leading-none">Sweety</p>
              <p className="text-muted-foreground mt-1 text-xs">
                A little more clarity, every day.
              </p>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Welcome back</CardTitle>
              <CardDescription>Sign in to continue your Sweety Journal.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
                {errors.root?.message && (
                  <div
                    role="alert"
                    className="border-destructive/40 bg-destructive/10 text-destructive rounded-lg border px-3.5 py-2.5 text-sm"
                  >
                    {errors.root.message}
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="login-email">Email address</Label>
                  <Input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    {...register('email')}
                  />
                  {errors.email && (
                    <p role="alert" className="text-destructive text-xs font-medium">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="login-password">Password</Label>
                  <div className="relative">
                    <Input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      aria-invalid={Boolean(errors.password)}
                      {...register('password')}
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1"
                    >
                      {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p role="alert" className="text-destructive text-xs font-medium">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <Button type="submit" disabled={login.isPending} className="w-full">
                  {login.isPending ? 'Signing in…' : 'Sign in'}
                  {!login.isPending && <ArrowRight className="size-4" />}
                </Button>

                <div className="border-t pt-3">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={fillDemoAccount}
                    className="w-full text-xs"
                  >
                    Fill demo account (demo@sweety.journal)
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <p className="text-muted-foreground text-center text-sm">
            New to Sweety?{' '}
            <Link
              to="/register"
              className="text-foreground font-medium underline underline-offset-4 hover:opacity-80"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
