import { ArrowUpRight, Bus, CalendarDays, Film, Mail, MapPin, Plane, ShieldCheck, Train } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import { Logo } from '../ui/Logo';

const categories = [
  { to: '/movies', label: 'Movies', icon: Film },
  { to: '/flights', label: 'Flights', icon: Plane },
  { to: '/trains', label: 'Trains', icon: Train },
  { to: '/buses', label: 'Buses', icon: Bus },
  { to: '/events', label: 'Events', icon: CalendarDays },
];

export function Footer() {
  const { success } = useToast();

  return (
    <footer className="no-print relative mt-20 overflow-hidden border-t border-slate-200/80 bg-white/80 dark:border-white/10 dark:bg-midnight-900/80">
      <div className="pointer-events-none absolute -top-32 left-1/3 h-64 w-96 rounded-full bg-violet-500/10 blur-3xl" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Your Ticket to Everything. One beautifully unified place to discover and book movies, flights, trains, buses and live experiences.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-amber-400/25 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-700 dark:text-amber-300">
              <ShieldCheck className="h-4 w-4 shrink-0" /> Preview inventory · no real payments
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">Explore</h4>
            <ul className="mt-4 space-y-2.5">
              {categories.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <Link to={to} className="inline-flex items-center gap-2 text-sm text-slate-600 transition hover:text-violet-600 dark:text-slate-400 dark:hover:text-violet-300">
                    <Icon className="h-4 w-4" /> {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">Account &amp; Company</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/dashboard" className="transition hover:text-violet-600 dark:hover:text-violet-300">Dashboard</Link></li>
              <li><Link to="/my-bookings" className="transition hover:text-violet-600 dark:hover:text-violet-300">My Bookings</Link></li>
              <li><Link to="/assistant" className="transition hover:text-violet-600 dark:hover:text-violet-300">Smart Search Assistant</Link></li>
              <li><Link to="/profile" className="transition hover:text-violet-600 dark:hover:text-violet-300">Profile Settings</Link></li>
              <li><Link to="/about" className="transition hover:text-violet-600 dark:hover:text-violet-300">About Us</Link></li>
              <li><Link to="/contact" className="transition hover:text-violet-600 dark:hover:text-violet-300">Contact Us</Link></li>
              <li><Link to="/help" className="transition hover:text-violet-600 dark:hover:text-violet-300">Help Centre</Link></li>
              <li><Link to="/faq" className="transition hover:text-violet-600 dark:hover:text-violet-300">Frequently Asked Questions</Link></li>
              <li><Link to="/admin" className="transition hover:text-violet-600 dark:hover:text-violet-300">Admin Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white">Stay in the loop</h4>
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">Get simulated offers and new launch alerts first.</p>
            <form
              className="mt-4 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                const input = (e.currentTarget.elements.namedItem('email') as HTMLInputElement);
                if (input.value.trim()) {
                  success('Subscribed! (Simulated — no email was sent.)');
                  input.value = '';
                }
              }}
            >
              <label className="sr-only" htmlFor="footer-email">Email address</label>
              <input id="footer-email" name="email" type="email" required placeholder="you@example.com" className="input !py-2.5" />
              <button type="submit" className="btn-gradient shrink-0 rounded-xl px-3.5" aria-label="Subscribe">
                <ArrowUpRight className="h-5 w-5" />
              </button>
            </form>
            <div className="mt-5 space-y-1.5 text-xs text-slate-500 dark:text-slate-400">
              <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" /> Built for travellers worldwide</p>
              <p className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> hello@ticketnova.app</p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-6 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
          <p>© {new Date().getFullYear()} TicketNova 2.0. Your Ticket to Everything.</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link to="/privacy" className="transition hover:text-violet-600 dark:hover:text-violet-300">Privacy Policy <span className="text-[9px] font-bold uppercase text-amber-500">Draft</span></Link>
            <Link to="/terms" className="transition hover:text-violet-600 dark:hover:text-violet-300">Terms <span className="text-[9px] font-bold uppercase text-amber-500">Draft</span></Link>
            <Link to="/cancellation-refund" className="transition hover:text-violet-600 dark:hover:text-violet-300">Cancellation &amp; Refund <span className="text-[9px] font-bold uppercase text-amber-500">Draft</span></Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
