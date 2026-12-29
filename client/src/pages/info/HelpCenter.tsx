import { BookOpen, ChevronDown, CreditCard, Heart, MessageSquare, Search, Sparkles, Ticket } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { InfoPage, InfoSection } from './InfoPage';

export const faqs = [
  {
    q: 'Are the prices, seats and showtimes real?',
    a: 'No. TicketNova currently operates in preview mode. All listings, fares, seat maps and availability are simulated previews, not genuine provider availability. No reservation is made with any airline, railway, bus operator, cinema or event organiser.',
  },
  {
    q: 'Will I be charged for a booking?',
    a: 'No. Payment gateway integration is coming soon and no gateway is connected. You can select a preferred payment method and save an unpaid booking draft, but no charge is made and no confirmed ticket is issued. Card numbers, CVV, UPI PINs and banking credentials are never collected.',
  },
  {
    q: 'Can I pay with UPI, cards, net banking or wallets?',
    a: 'You can select your preferred option (Google Pay, PhonePe, Paytm UPI, BHIM; Visa, Mastercard, RuPay; net banking; and mobile wallets). Actual payment processing is disabled until an authorized gateway is explicitly connected.',
  },
  {
    q: 'How do I manage my unpaid drafts?',
    a: 'Open My Bookings → Unpaid drafts to review or remove a saved draft. Because no payment has been taken, there are no charges to refund.',
  },
  {
    q: 'How do favourites and recently viewed work?',
    a: 'When signed in, tap the heart on a movie, event or listing to save it to your dashboard. Recently viewed listings are also tracked automatically so you can resume exploring.',
  },
  {
    q: 'How does the Smart Search Assistant work?',
    a: 'Describe what you want in plain language — routes, cities, genres, budgets or refund questions. Nova searches the preview catalog and links you to matching results and category filters.',
  },
];

export function HelpCenter() {
  const [open, setOpen] = useState<number | null>(0);
  const [search, setSearch] = useState('');

  const visible = faqs.map((f, i) => ({ ...f, i })).filter((f) =>
    `${f.q} ${f.a}`.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <InfoPage
      eyebrow="Help Centre"
      title="Answers, guides and quick links"
      subtitle="Find out how preview bookings, payments, cancellations and account features work."
      image="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1600&q=80"
      tone="purple"
    >
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { to: '/assistant', label: 'Smart Assistant', desc: 'Ask in plain language', icon: Sparkles },
          { to: '/dashboard?tab=bookings', label: 'My bookings', desc: 'Tickets & cancellations', icon: Ticket },
          { to: '/dashboard?tab=support', label: 'Support centre', desc: 'Open a ticket', icon: MessageSquare },
          { to: '/dashboard?tab=favourites', label: 'Favourites', desc: 'Saved listings', icon: Heart },
        ].map(({ to, label, desc, icon: Icon }) => (
          <Link key={to} to={to} className="glass rounded-2xl p-4 transition hover:border-violet-400/40 hover:-translate-y-0.5">
            <Icon className="h-5 w-5 text-violet-400" />
            <p className="mt-2 text-sm font-bold text-slate-900 dark:text-white">{label}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{desc}</p>
          </Link>
        ))}
      </div>

      <InfoSection title="Frequently asked questions">
        <div className="relative mb-4">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <label htmlFor="help-search" className="sr-only">Search help articles</label>
          <input id="help-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search questions…" className="input !pl-10" />
        </div>
        <div className="space-y-2">
          {visible.length === 0 ? <p className="text-sm text-slate-500">No matching questions. Try another term or <Link to="/contact" className="text-violet-500 underline">contact support</Link>.</p> : visible.map((f) => (
            <div key={f.i} className="rounded-2xl border border-slate-200/70 bg-white/50 dark:border-white/10 dark:bg-white/[0.03]">
              <button
                type="button"
                onClick={() => setOpen(open === f.i ? null : f.i)}
                aria-expanded={open === f.i}
                className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-bold text-slate-900 dark:text-white"
              >
                <span>{f.q}</span>
                <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition ${open === f.i ? 'rotate-180' : ''}`} />
              </button>
              {open === f.i && <p className="border-t border-slate-200/70 px-4 py-3.5 text-xs leading-relaxed text-slate-600 dark:border-white/10 dark:text-slate-300">{f.a}</p>}
            </div>
          ))}
        </div>
      </InfoSection>

      <InfoSection title="Still need a hand?">
        <p className="flex flex-wrap items-center gap-3">
          <BookOpen className="h-4 w-4 text-violet-400" />
          <span>Visit <Link to="/contact" className="font-semibold text-violet-600 underline dark:text-violet-300">Contact Us</Link> or review our <Link to="/cancellation-refund" className="font-semibold text-violet-600 underline dark:text-violet-300">draft cancellation policy</Link>.</span>
          <CreditCard className="ml-2 h-4 w-4 text-cyan-400" />
        </p>
      </InfoSection>
    </InfoPage>
  );
}
