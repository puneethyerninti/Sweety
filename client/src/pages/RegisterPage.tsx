import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Eye, EyeOff, Moon, Sun } from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';
import { AuthAmbientPanel } from '../components/motion/AuthAmbientPanel';
import { useTheme } from '../components/ThemeProvider';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { useCurrentUser, useRegister } from '../hooks/useAuth';
import { ApiError } from '../lib/api';
import { registerFormSchema, type RegisterFormValues } from '../lib/validation';

export function RegisterPage() {
  const { data: user, isLoading } = useCurrentUser();
  const registerMutation = useRegister();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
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
    <div className="bg-background text-foreground grid min-h-screen lg:grid-cols-2">
      <AuthAmbientPanel
        eyebrow="Start your journal"
        headline="Simple daily habits build lasting clarity."
        description="Your readings are private to your account, validated with care, and summarized automatically across daily, month-to-date, and previous-month views."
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
              <CardTitle className="text-2xl">Create your account</CardTitle>
              <CardDescription>
                Begin tracking your daily readings in under a minute.
              </CardDescription>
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
                  <Label htmlFor="register-name">Full name</Label>
                  <Input
                    id="register-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Aarav Sharma"
                    aria-invalid={Boolean(errors.name)}
                    {...register('name')}
                  />
                  {errors.name && (
                    <p role="alert" className="text-destructive text-xs font-medium">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="register-email">Email address</Label>
                  <Input
                    id="register-email"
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
                  <Label htmlFor="register-password">Password</Label>
                  <div className="relative">
                    <Input
                      id="register-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      placeholder="At least 8 characters"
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
                  {errors.password ? (
                    <p role="alert" className="text-destructive text-xs font-medium">
                      {errors.password.message}
                    </p>
                  ) : (
                    <p className="text-muted-foreground text-xs">Use at least 8 characters.</p>
                  )}
                </div>

                <Button type="submit" disabled={registerMutation.isPending} className="w-full">
                  {registerMutation.isPending ? 'Creating account…' : 'Create account'}
                  {!registerMutation.isPending && <ArrowRight className="size-4" />}
                </Button>
              </form>
            </CardContent>
          </Card>

          <p className="text-muted-foreground text-center text-sm">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-foreground font-medium underline underline-offset-4 hover:opacity-80"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
