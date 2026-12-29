import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, BarChart3, Bus, CalendarDays, CreditCard, Film, LayoutDashboard, Menu, Plane, Ticket, Train, Users, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../ui/Avatar';
import { DemoBanner } from '../ui/DemoBanner';
import { Logo } from '../ui/Logo';
import { ThemeToggle } from '../ui/ThemeToggle';

const links = [
  { to: '/admin', label: 'Overview', icon: BarChart3, end: true },
  { to: '/admin/bookings', label: 'Bookings', icon: Ticket },
  { to: '/admin/catalog/movies', label: 'Movies', icon: Film },
  { to: '/admin/catalog/flights', label: 'Flights', icon: Plane },
  { to: '/admin/catalog/trains', label: 'Trains', icon: Train },
  { to: '/admin/catalog/buses', label: 'Buses', icon: Bus },
  { to: '/admin/catalog/events', label: 'Events', icon: CalendarDays },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
];

export function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const location = useLocation();

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link to="/admin"><Logo /></Link>
        <button onClick={() => setOpen(false)} className="rounded-lg p-1 text-slate-400 lg:hidden" aria-label="Close sidebar"><X className="h-5 w-5" /></button>
      </div>
      <div className="px-5 py-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Control centre</p>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Admin navigation">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? 'bg-gradient-to-r from-violet-600/25 to-cyan-500/10 text-violet-300 ring-1 ring-violet-400/25'
                  : 'text-slate-400 hover:bg-white/[0.05] hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        <Link to="/" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-400 transition hover:text-white">
          <ArrowLeft className="h-4 w-4" /> Back to website
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-midnight-950">
      <DemoBanner />
      <div className="flex min-h-[calc(100vh-30px)]">
        <aside className="no-print hidden w-64 shrink-0 border-r border-white/10 bg-midnight-900 lg:block">{sidebar}</aside>
        <AnimatePresence>
          {open && (
            <div className="fixed inset-0 z-[90] lg:hidden">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="absolute inset-0 bg-midnight-950/75 backdrop-blur-sm" />
              <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} className="relative h-full w-64 border-r border-white/10 bg-midnight-900">{sidebar}</motion.aside>
            </div>
          )}
        </AnimatePresence>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-xl sm:px-6 dark:border-white/10 dark:bg-midnight-900/85">
            <div className="flex items-center gap-3">
              <button onClick={() => setOpen(true)} className="rounded-xl border border-slate-200 p-2 text-slate-700 lg:hidden dark:border-white/10 dark:text-white" aria-label="Open navigation"><Menu className="h-5 w-5" /></button>
              <div>
                <p className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white"><LayoutDashboard className="h-4 w-4 text-violet-500" /> TicketNova Admin</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{location.pathname.split('/').filter(Boolean).join(' / ') || 'overview'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="hidden rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 text-[11px] font-bold text-violet-600 sm:inline-block dark:text-violet-300">ADMIN</span>
              <ThemeToggle />
              <Avatar user={user} className="h-9 w-9 text-xs" />
            </div>
          </header>
          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
