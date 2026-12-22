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
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-paper/95 backdrop-blur-sm lg:flex">
        <div className="flex items-center gap-3 px-6 pt-7 pb-6">
          <motion.div whileHover={{ rotate: 8, scale: 1.04 }} transition={{ type: 'spring', stiffness: 400, damping: 20 }}>
            <BrandMark size={36} />
          </motion.div>
          <div>
            <p className="font-display text-xl leading-none font-medium tracking-tight text-forest">
              Sweety
            </p>
            <p className="mt-1 text-[11px] font-medium tracking-[0.08em] text-ink-muted uppercase">
              Journal
            </p>
          </div>
        </div>

        <nav aria-label="Main navigation" className="flex-1 space-y-1 px-3 py-2">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => {
            const active = isRouteActive(to, end);
            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={`relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active ? 'text-forest' : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-sage border border-sage-strong/60"
                  />
                )}
                <Icon className="relative z-10 h-[18px] w-[18px] shrink-0" />
                <span className="relative z-10">{label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-line p-4">
          <div className="flex items-center gap-3 rounded-xl border border-line/60 bg-ivory/80 p-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest text-xs font-semibold text-ivory">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-ink">{user?.name}</p>
              <p className="truncate text-xs text-ink-muted">{user?.email}</p>
            </div>
          </div>
          <motion.button
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={handleLogout}
            disabled={logout.isPending}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-paper px-3 py-2 text-xs font-medium text-ink-secondary transition-colors hover:bg-sand hover:text-ink disabled:opacity-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            {logout.isPending ? 'Signing out…' : 'Sign out'}
          </motion.button>
          <p className="mt-3 px-1 text-[11px] leading-snug text-ink-muted">
            Personal journal only. Not intended for medical advice or diagnosis.
          </p>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-paper/95 px-4 py-3 backdrop-blur-sm lg:hidden">
        <div className="flex items-center gap-2.5">
          <BrandMark size={30} />
          <span className="font-display text-lg font-medium text-forest">Sweety</span>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={logout.isPending}
          aria-label="Sign out"
          className="inline-flex items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:bg-sand hover:text-ink"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </header>

      {/* Main Content */}
      <main className="pb-24 lg:pl-64 lg:pb-12">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-10 lg:py-9">
          <Outlet />
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-around border-t border-line bg-paper/95 px-2 py-2 backdrop-blur-sm lg:hidden"
      >
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => {
          const active = isRouteActive(to, end);
          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={`relative flex min-w-[88px] flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-medium transition-colors ${
                active ? 'text-forest' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobile-active-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-sage"
                />
              )}
              <Icon className="relative z-10 h-[18px] w-[18px]" />
              <span className="relative z-10">{label}</span>
            </NavLink>
          );
        })}
      </nav>
    </div>
  );
}
