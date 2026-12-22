import { BarChart3, BookText, LayoutDashboard, LogOut, Moon, Sun } from 'lucide-react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useCurrentUser, useLogout } from '../hooks/useAuth';
import { BrandMark } from './BrandMark';
import { useTheme } from './ThemeProvider';
import { useToast } from './Toast';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Separator } from './ui/separator';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/readings', label: 'Readings', icon: BookText, end: false },
  { to: '/reports', label: 'Reports', icon: BarChart3, end: false },
];

export function Layout() {
  const { data: user } = useCurrentUser();
  const logout = useLogout();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = async () => {
    try {
      await logout.mutateAsync();
      showToast('Signed out of Sweety.');
      navigate('/login');
    } catch {
      showToast('Could not sign out. Please try again.', 'error');
    }
  };

  const initials = (user?.name || 'S')
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() || '')
    .join('');

  const isRouteActive = (to: string, end: boolean) =>
    end ? location.pathname === to : location.pathname.startsWith(to);

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      {/* Shadcn Header Bar */}
      <header className="bg-background/90 supports-[backdrop-filter]:bg-background/75 sticky top-0 z-30 border-b backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left: Brand + Desktop Nav */}
          <div className="flex items-center gap-6">
            <NavLink to="/" className="flex items-center gap-2.5 focus-visible:outline-none">
              <BrandMark size={28} />
              <div className="flex items-center gap-2">
                <span className="text-base font-semibold tracking-tight">Sweety</span>
                <Badge variant="secondary" className="hidden font-mono-meta text-[10px] sm:inline-flex">
                  Journal
                </Badge>
              </div>
            </NavLink>

            <Separator orientation="vertical" className="hidden h-5 md:block" />

            <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => {
                const active = isRouteActive(to, end);
                return (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    className={`inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-secondary text-secondary-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    }`}
                  >
                    <Icon className="size-4" />
                    <span>{label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Right: Theme Toggle + User Pill + Sign Out */}
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>

            <div className="hidden items-center gap-2 rounded-md border px-2.5 py-1 sm:flex">
              <Avatar className="size-6">
                <AvatarFallback className="bg-primary text-primary-foreground text-[10px] font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <span className="max-w-[140px] truncate text-xs font-medium">{user?.name}</span>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={logout.isPending}
              aria-label="Sign out"
            >
              <LogOut className="size-3.5" />
              <span className="hidden sm:inline">
                {logout.isPending ? 'Signing out…' : 'Sign out'}
              </span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 md:pb-12">
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>

      {/* Footer (Desktop) */}
      <footer className="hidden border-t py-5 md:block">
        <div className="text-muted-foreground mx-auto flex max-w-6xl items-center justify-between px-4 text-xs sm:px-6 lg:px-8">
          <span>Sweety Journal · A little more clarity, every day.</span>
          <span>Personal glucose tracking log only · Not intended for medical advice or diagnosis.</span>
        </div>
      </footer>

      {/* Mobile Bottom Dock */}
      <nav
        aria-label="Mobile navigation"
        className="bg-card/95 fixed inset-x-3 bottom-3 z-30 flex items-center justify-around rounded-xl border p-1 shadow-lg backdrop-blur-md md:hidden"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => {
          const active = isRouteActive(to, end);
          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-2 text-[11px] font-medium transition-colors ${
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="size-4" />
              <span>{label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
