import { motion } from 'framer-motion';
import { BarChart3, BookText, LayoutDashboard, LogOut } from 'lucide-react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useCurrentUser, useLogout } from '../hooks/useAuth';
import { BrandMark } from './BrandMark';
import { useToast } from './Toast';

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
    <div className="min-h-screen text-ink">
      {/* Bespoke Editorial Top Bar */}
      <header className="sticky top-0 z-30 border-b border-line/90 bg-ivory/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Brand */}
          <NavLink to="/" className="group flex items-center gap-2.5 focus-visible:outline-none">
            <motion.div
              whileHover={{ rotate: 10, scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            >
              <BrandMark size={32} />
            </motion.div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-xl font-medium tracking-tight text-forest">
                Sweety
              </span>
              <span className="hidden font-mono-meta text-[10px] tracking-[0.14em] text-ink-muted uppercase sm:inline">
                Journal
              </span>
            </div>
          </NavLink>

          {/* Center Pill Navigation (Desktop & Tablet) */}
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-1 rounded-full border border-line bg-paper p-1 shadow-[0_1px_2px_rgba(19,42,32,0.04)] md:flex"
          >
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => {
              const active = isRouteActive(to, end);
              return (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={`relative flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                    active ? 'text-ivory' : 'text-ink-secondary hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="top-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-forest"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Right User Identity + Sign out */}
          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-2 rounded-full border border-line bg-paper py-1 pr-3 pl-1 sm:flex">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-sage text-[11px] font-semibold text-forest">
                {initials}
              </div>
              <span className="max-w-[140px] truncate text-xs font-medium text-ink">
                {user?.name}
              </span>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={handleLogout}
              disabled={logout.isPending}
              aria-label="Sign out"
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:border-line-strong hover:bg-sand hover:text-ink disabled:opacity-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {logout.isPending ? 'Signing out…' : 'Sign out'}
              </span>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Main Editorial Canvas */}
      <main className="pb-28 md:pb-14">
        <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8 lg:pt-10">
          <Outlet />
        </div>
      </main>

      {/* Subtle Footer Disclaimer (Desktop) */}
      <footer className="hidden border-t border-line/70 py-6 md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 text-xs text-ink-muted sm:px-6 lg:px-8">
          <span>Sweety Journal · A little more clarity, every day.</span>
          <span>Personal glucose tracking log only · Not intended for medical advice or diagnosis.</span>
        </div>
      </footer>

      {/* Mobile Floating Dock Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-4 bottom-4 z-30 flex items-center justify-around rounded-2xl border border-line-strong/80 bg-paper/95 p-1.5 shadow-[var(--shadow-elevated)] backdrop-blur-md md:hidden"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => {
          const active = isRouteActive(to, end);
          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={`relative flex flex-1 flex-col items-center gap-0.5 rounded-xl py-2 text-[11px] font-semibold transition-colors ${
                active ? 'text-ivory' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobile-dock-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-forest"
                />
              )}
              <Icon className="relative z-10 h-4 w-4" />
              <span className="relative z-10">{label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
