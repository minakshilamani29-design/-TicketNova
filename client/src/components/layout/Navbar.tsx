import { AnimatePresence, motion } from 'framer-motion';
import {
  Bell, Bus, CalendarDays, Film, LayoutDashboard, LogOut, Menu, Plane,
  Search, Sparkles, Ticket, Train, User, X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCatalog } from '../../context/CatalogContext';
import { useToast } from '../../context/ToastContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { Avatar } from '../ui/Avatar';
import { Logo } from '../ui/Logo';
import { ThemeToggle } from '../ui/ThemeToggle';

const navItems = [
  { to: '/movies', label: 'Movies', icon: Film },
  { to: '/flights', label: 'Flights', icon: Plane },
  { to: '/trains', label: 'Trains', icon: Train },
  { to: '/buses', label: 'Buses', icon: Bus },
  { to: '/events', label: 'Events', icon: CalendarDays },
];

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition ${
    isActive
      ? 'bg-violet-500/12 text-violet-700 dark:text-violet-300'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white'
  }`;

export function Navbar() {
  const { user, logout } = useAuth();
  const { info } = useToast();
  const { unreadCount } = useWorkspace();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchRef = useRef<HTMLDivElement>(null);
  const { catalog } = useCatalog();
  const location = useLocation();
  const navigate = useNavigate();

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !catalog) return [];
    const matches: { label: string; sub: string; to: string; type: string }[] = [];
    for (const m of catalog.movies) {
      const cities = m.showtimes.map((s) => s.city).join(' ');
      if (`${m.title} ${m.genre.join(' ')} ${m.language.join(' ')} ${cities}`.toLowerCase().includes(q)) {
        matches.push({ label: m.title, sub: `Movie · ${m.language.join('/')} · ${m.genre.slice(0, 2).join(', ')}`, to: `/movies/${m.id}`, type: 'movie' });
      }
    }
    for (const e of catalog.events) {
      if (`${e.title} ${e.category} ${e.city} ${e.venue}`.toLowerCase().includes(q)) {
        matches.push({ label: e.title, sub: `Event · ${e.category} · ${e.city}`, to: `/events/${e.id}`, type: 'event' });
      }
    }
    for (const f of catalog.flights) {
      if (`${f.from} ${f.to} ${f.airline} ${f.code} ${f.fromCode} ${f.toCode}`.toLowerCase().includes(q)) {
        matches.push({ label: `${f.from} → ${f.to}`, sub: `Flight · ${f.airline} · ${f.code}`, to: '/flights', type: 'flight' });
      }
    }
    for (const t of catalog.trains) {
      if (`${t.from} ${t.to} ${t.name} ${t.number}`.toLowerCase().includes(q)) {
        matches.push({ label: `${t.from} → ${t.to}`, sub: `Train · ${t.name}`, to: '/trains', type: 'train' });
      }
    }
    for (const b of catalog.buses) {
      if (`${b.from} ${b.to} ${b.operator} ${b.busType}`.toLowerCase().includes(q)) {
        matches.push({ label: `${b.from} → ${b.to}`, sub: `Bus · ${b.operator}`, to: '/buses', type: 'bus' });
      }
    }
    return matches.slice(0, 7);
  }, [catalog, searchQuery]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!searchOpen) return;
    const onClick = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [searchOpen]);

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    if (searchResults[0]) {
      navigate(searchResults[0].to);
    } else {
      navigate('/assistant');
    }
    setSearchOpen(false);
    setSearchQuery('');
  };

  const handleLogout = () => {
    logout();
    info('Signed out. See you soon!');
    navigate('/');
  };

  return (
    <header
      className={`no-print sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'border-b border-slate-200/70 bg-white/85 shadow-sm backdrop-blur-2xl dark:border-white/10 dark:bg-midnight-950/85'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="shrink-0" aria-label="TicketNova home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 xl:flex" aria-label="Booking categories">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={navLinkClass}>
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
          <span className="mx-1 h-5 w-px bg-slate-200 dark:bg-white/10" />
          <NavLink to="/assistant" className={navLinkClass}>
            <Sparkles className="h-4 w-4 text-cyan-400" />
            Assistant
          </NavLink>
          <NavLink to="/dashboard" className={navLinkClass}>
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <div className="relative hidden md:block" ref={searchRef}>
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white/70 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-violet-400 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300"
              aria-label="Search TicketNova"
              aria-expanded={searchOpen}
            >
              <Search className="h-4 w-4" />
              <span className="hidden lg:inline">Search movies, trips, events…</span>
            </button>
            <AnimatePresence>
              {searchOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  className="glass-strong absolute right-0 mt-2 w-[min(380px,90vw)] rounded-2xl p-3 shadow-2xl"
                >
                  <form onSubmit={submitSearch} className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      autoFocus
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Try Interstellar, Mumbai, Nova20…"
                      aria-label="Global search"
                      className="input pl-9 pr-9 text-sm"
                    />
                    {searchQuery && (
                      <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear search" className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"><X className="h-3.5 w-3.5" /></button>
                    )}
                  </form>
                  {searchQuery.trim() ? (
                    <div className="mt-2 max-h-72 space-y-1 overflow-y-auto" role="listbox" aria-label="Search results">
                      {searchResults.length ? searchResults.map((r, i) => (
                        <Link
                          key={`${r.to}-${r.label}-${i}`}
                          to={r.to}
                          onClick={() => { setSearchOpen(false); setSearchQuery(''); }}
                          className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm transition hover:bg-violet-500/10"
                        >
                          <span className="min-w-0">
                            <span className="block truncate font-bold text-slate-900 dark:text-white">{r.label}</span>
                            <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">{r.sub}</span>
                          </span>
                          <span className="shrink-0 rounded-full bg-violet-500/10 px-2 py-0.5 text-[10px] font-bold uppercase text-violet-600 dark:text-violet-300">{r.type}</span>
                        </Link>
                      )) : (
                        <button type="button" onClick={submitSearch} className="w-full rounded-xl p-3 text-left text-xs font-semibold text-violet-600 hover:bg-violet-500/10 dark:text-violet-300">
                          No exact catalog match — ask Nova about “{searchQuery.trim()}” →
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {navItems.map(({ to, label }) => (
                        <Link key={to} to={to} onClick={() => setSearchOpen(false)} className="rounded-lg border border-slate-200/80 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:border-violet-400 hover:text-violet-600 dark:border-white/10 dark:text-slate-300">
                          {label}
                        </Link>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <Link
            to="/assistant"
            className="hidden items-center gap-1.5 rounded-xl border border-violet-400/30 bg-violet-500/10 px-3 py-2 text-xs font-bold text-violet-700 transition hover:bg-violet-500/20 xl:inline-flex dark:text-violet-200"
            aria-label="Open Smart Search Assistant"
          >
            <Sparkles className="h-3.5 w-3.5" /> Ask Nova
          </Link>
          {user && (
            <Link
              to="/dashboard?tab=notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white/70 text-slate-700 transition hover:border-violet-400 dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
              aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
          )}
          <ThemeToggle />
          {user ? (
            <div className="relative hidden sm:block">
              <button
                onClick={() => setProfileOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white/80 px-3 py-2 text-sm font-semibold text-slate-800 transition hover:border-violet-400 dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
              >
                <Avatar user={user} className="h-6 w-6 text-[11px]" />
                <span className="max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
              </button>
              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    className="glass-strong absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl p-1.5"
                    role="menu"
                  >
                    <div className="border-b border-slate-200/70 px-3 py-2.5 dark:border-white/10">
                      <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{user.name}</p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
                    </div>
                    <Link to="/dashboard" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-slate-700 transition hover:bg-violet-500/10 hover:text-violet-600 dark:text-slate-200 dark:hover:text-violet-300" role="menuitem">
                      <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </Link>
                    <Link to="/profile" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-slate-700 transition hover:bg-violet-500/10 hover:text-violet-600 dark:text-slate-200 dark:hover:text-violet-300" role="menuitem">
                      <User className="h-4 w-4" /> Profile
                    </Link>
                    <Link to="/my-bookings" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-slate-700 transition hover:bg-violet-500/10 hover:text-violet-600 dark:text-slate-200 dark:hover:text-violet-300" role="menuitem">
                      <Ticket className="h-4 w-4" /> My Bookings
                    </Link>
                    <Link to="/dashboard?tab=favourites" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-slate-700 transition hover:bg-violet-500/10 hover:text-violet-600 dark:text-slate-200 dark:hover:text-violet-300" role="menuitem">
                      <Sparkles className="h-4 w-4" /> Saved &amp; recent
                    </Link>
                    {user.role === 'admin' && (
                      <Link to="/admin" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-slate-700 transition hover:bg-violet-500/10 hover:text-violet-600 dark:text-slate-200 dark:hover:text-violet-300" role="menuitem">
                        <LayoutDashboard className="h-4 w-4" /> Admin Dashboard
                      </Link>
                    )}
                    <button onClick={handleLogout} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400" role="menuitem">
                      <LogOut className="h-4 w-4" /> Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:text-violet-600 dark:text-slate-200 dark:hover:text-violet-300">
                Log in
              </Link>
              <Link to="/register" className="btn-gradient rounded-xl px-4 py-2 text-sm font-semibold text-white">
                Sign up
              </Link>
            </div>
          )}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white/70 text-slate-700 xl:hidden dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="max-h-[78vh] overflow-y-auto border-t border-slate-200/70 bg-white/95 backdrop-blur-xl xl:hidden dark:border-white/10 dark:bg-midnight-900/95"
          >
            <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4" aria-label="Mobile navigation">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold ${isActive ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300' : 'text-slate-700 dark:text-slate-200'}`}>
                  <Icon className="h-4 w-4" /> {label}
                </NavLink>
              ))}
              <div className="my-2 h-px bg-slate-200 dark:bg-white/10" />
              <NavLink to="/assistant" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-violet-600 dark:text-violet-300"><Sparkles className="h-4 w-4" /> Smart Search Assistant</NavLink>
              <NavLink to="/dashboard" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200"><LayoutDashboard className="h-4 w-4" /> Dashboard</NavLink>
              <NavLink to="/my-bookings" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200"><Ticket className="h-4 w-4" /> My Bookings</NavLink>
              <NavLink to="/dashboard?tab=notifications" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200"><Bell className="h-4 w-4" /> Notifications {unreadCount > 0 && <span className="rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">{unreadCount}</span>}</NavLink>
              <NavLink to="/about" className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300">About Us</NavLink>
              <NavLink to="/help" className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300">Help Centre</NavLink>
              <NavLink to="/faq" className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300">FAQ</NavLink>
              <NavLink to="/contact" className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 dark:text-slate-300">Contact Us</NavLink>
              <div className="my-2 h-px bg-slate-200 dark:bg-white/10" />
              {user ? (
                <>
                  <Link to="/profile" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200"><User className="h-4 w-4" /> Profile ({user.name})</Link>
                  {user.role === 'admin' && <Link to="/admin" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-violet-600 dark:text-violet-300"><LayoutDashboard className="h-4 w-4" /> Admin Dashboard</Link>}
                  <button onClick={handleLogout} className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-rose-600"><LogOut className="h-4 w-4" /> Sign out</button>
                </>
              ) : (
                <div className="flex gap-2 px-1 pt-1">
                  <Link to="/login" className="flex-1 rounded-xl border border-slate-200 py-2.5 text-center text-sm font-semibold dark:border-white/15">Log in</Link>
                  <Link to="/register" className="btn-gradient flex-1 rounded-xl py-2.5 text-center text-sm font-semibold text-white">Sign up</Link>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
