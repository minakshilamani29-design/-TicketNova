import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bus,
  CalendarDays,
  Check,
  ChevronDown,
  Copy,
  Film,
  Headphones,
  MapPin,
  Plane,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket,
  Train,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import { currency } from '../../lib/format';
import type { Catalog } from '../../types';
import { EventCard } from '../cards/EventCard';
import { MovieCard } from '../cards/MovieCard';
import { ImageWithFallback } from '../ui/ImageWithFallback';
import { SectionHeading } from '../ui/SectionHeading';

const categoryLinks = [
  { to: '/movies', label: 'Movies', desc: 'Blockbusters & indie gems', icon: Film, gradient: 'from-violet-600 to-purple-500', count: '8 films' },
  { to: '/flights', label: 'Flights', desc: 'Domestic & international', icon: Plane, gradient: 'from-blue-600 to-cyan-500', count: '10 routes' },
  { to: '/trains', label: 'Trains', desc: 'Rajdhani to Vande Bharat', icon: Train, gradient: 'from-cyan-600 to-teal-500', count: '8 trains' },
  { to: '/buses', label: 'Buses', desc: 'Sleeper, seater & AC', icon: Bus, gradient: 'from-fuchsia-600 to-violet-500', count: '8 operators' },
  { to: '/events', label: 'Events', desc: 'Concerts, fests & workshops', icon: CalendarDays, gradient: 'from-pink-600 to-orange-500', count: '8 events' },
];

export function CategoryShowcase() {
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Explore" title="Everything worth booking, in one place" subtitle="Pick a world and jump straight into interactive search, live simulated availability and instant digital tickets." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {categoryLinks.map(({ to, label, desc, icon: Icon, gradient, count }, i) => (
          <motion.div key={to} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}>
            <Link to={to} className="glass group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl p-5 transition hover:-translate-y-1 hover:border-violet-400/40">
              <div className={`absolute -right-8 -top-8 h-28 w-28 rounded-full bg-gradient-to-br ${gradient} opacity-20 blur-2xl transition group-hover:opacity-40`} />
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-lg`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="mt-8">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{label}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{desc}</p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs font-semibold dark:border-white/10">
                <span className="text-slate-400">{count}</span>
                <ArrowRight className="h-4 w-4 text-violet-500 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export function TrendingMovies({ catalog }: { catalog: Catalog }) {
  const movies = catalog.movies.filter((m) => m.trending).slice(0, 4);
  return (
    <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Now showing" icon={Film} title="Trending in cinemas" subtitle="Pick your seat, choose your showtime and skip the queue with a digital QR ticket." actionLabel="All movies" actionTo="/movies" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {movies.map((m) => <MovieCard key={m.id} movie={m} />)}
      </div>
    </section>
  );
}

export function PopularDestinations({ catalog }: { catalog: Catalog }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Wanderlust" icon={Plane} title="Popular destinations" subtitle="Inspired by simulated flight routes — from Goa weekends to Tokyo nights." actionLabel="Search flights" actionTo="/flights" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {catalog.destinations.map((dst, i) => (
          <motion.div key={dst.id} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
            <Link to="/flights" className="glass group relative block h-64 overflow-hidden rounded-3xl p-3">
              <ImageWithFallback src={dst.image} label={dst.name} tone="blue" alt={dst.name} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-midnight-950/95 via-midnight-950/25 to-transparent" />
              <span className="absolute right-5 top-5 rounded-full border border-white/20 bg-midnight-950/50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-cyan-300 backdrop-blur">{dst.tag}</span>
              <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between p-5">
                <div>
                  <p className="flex items-center gap-1 text-xs font-medium text-slate-300"><MapPin className="h-3.5 w-3.5 text-cyan-300" /> {dst.country}</p>
                  <h3 className="mt-0.5 text-xl font-extrabold text-white">{dst.name}</h3>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wider text-slate-300">Flights from</p>
                  <p className="text-lg font-extrabold text-cyan-300">{currency(dst.fromPrice)}</p>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export function UpcomingEvents({ catalog }: { catalog: Catalog }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Live & upcoming" icon={CalendarDays} title="Events to remember" subtitle="Concerts, festivals, hands-on workshops and college celebrations with General, VIP and Premium passes." actionLabel="Browse all events" actionTo="/events" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {catalog.events.slice(0, 3).map((e) => <EventCard key={e.id} event={e} />)}
      </div>
    </section>
  );
}

export function PromotionalOffers({ catalog }: { catalog: Catalog }) {
  const { success } = useToast();
  return (
    <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Deals" icon={Sparkles} title="Offers that make it sweeter" subtitle="Apply any of these demo coupon codes at checkout to see instant dynamic pricing." />
      <div className="grid gap-5 md:grid-cols-3">
        {catalog.offers.map((offer, i) => (
          <motion.div key={offer.id} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${offer.gradient} p-6 text-white shadow-card`}>
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
            <span className="inline-block rounded-full border border-white/30 bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em]">{offer.badge}</span>
            <h3 className="mt-4 text-xl font-extrabold leading-snug">{offer.title}</h3>
            <p className="mt-2 text-sm text-white/85">{offer.subtitle}</p>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(offer.code).catch(() => {});
                success(`Code ${offer.code} copied — apply it at checkout!`);
              }}
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-dashed border-white/50 bg-white/15 px-3.5 py-2 text-xs font-bold tracking-wider transition hover:bg-white/25"
            >
              <Copy className="h-3.5 w-3.5" /> {offer.code} <span className="font-medium opacity-80">COPY</span>
            </button>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export function FeaturedServices() {
  const features = [
    { icon: Zap, title: 'Interactive seat maps', desc: 'Choose exact cinema, bus and sleeper seats with clear available, selected and booked states.' },
    { icon: ShieldCheck, title: 'Transparent simulated pricing', desc: 'See every fee, class multiplier and coupon discount before you confirm — no hidden charges.' },
    { icon: Ticket, title: 'Unpaid booking drafts', desc: 'Save your preferred payment method and booking details as a draft — payment gateway integration coming soon.' },
    { icon: Headphones, title: 'Full booking lifecycle', desc: 'Track history, view ticket details and simulate cancellations from your account.' },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Why TicketNova" title="Designed for effortless booking" subtitle="Thoughtful interactions, premium visuals and a consistent flow across all five categories." centered />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, desc }, i) => (
          <motion.div key={title} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }} className="glass rounded-3xl p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 text-violet-400 ring-1 ring-violet-400/20">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="mt-5 text-base font-bold text-slate-900 dark:text-white">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export function CustomerReviews({ catalog }: { catalog: Catalog }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Loved by travellers" icon={Star} title="What our demo guests say" subtitle="Sample testimonials illustrating the TicketNova experience." centered />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {catalog.reviews.map((r, i) => (
          <motion.div key={r.id} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }} className="glass flex flex-col rounded-3xl p-6">
            <div className="flex gap-0.5 text-amber-400">
              {Array.from({ length: r.rating }, (_, j) => <Star key={j} className="h-4 w-4 fill-amber-400" />)}
            </div>
            <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-700 dark:text-slate-300">“{r.quote}”</p>
            <div className="mt-5 flex items-center gap-3 border-t border-slate-200/70 pt-4 dark:border-white/10">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 text-xs font-bold text-white">{r.name.charAt(0)}</span>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-slate-900 dark:text-white">{r.name}</p>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">{r.role}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export function FaqSection({ catalog }: { catalog: Catalog }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="mx-auto max-w-4xl px-4 pt-20 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Good to know" title="Frequently asked questions" centered />
      <div className="space-y-3">
        {catalog.faqs.map((item, i) => (
          <div key={item.q} className="glass overflow-hidden rounded-2xl">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              aria-expanded={open === i}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-slate-900 dark:text-white"
            >
              {item.q}
              <ChevronDown className={`h-4 w-4 shrink-0 text-violet-500 transition-transform ${open === i ? 'rotate-180' : ''}`} />
            </button>
            {open === i && (
              <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="px-5 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {item.a}
              </motion.p>
            )}
          </div>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to="/register" className="btn-gradient rounded-xl px-6 py-3 text-sm font-semibold text-white">Create your free account <Check className="h-4 w-4" /></Link>
        <Link to="/my-bookings" className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-violet-500 dark:border-white/15 dark:text-white">View sample bookings</Link>
      </div>
    </section>
  );
}
