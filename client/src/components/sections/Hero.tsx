import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Bus,
  CalendarDays,
  Film,
  MapPin,
  Plane,
  Search,
  Sparkles,
  Train,
  TrendingUp,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCatalog } from '../../context/CatalogContext';
import { addDaysISO, todayISO } from '../../lib/format';
import type { Category } from '../../types';
import { ImageWithFallback } from '../ui/ImageWithFallback';

const tabs: { id: Category; label: string; icon: typeof Film }[] = [
  { id: 'movie', label: 'Movies', icon: Film },
  { id: 'flight', label: 'Flights', icon: Plane },
  { id: 'train', label: 'Trains', icon: Train },
  { id: 'bus', label: 'Buses', icon: Bus },
  { id: 'event', label: 'Events', icon: CalendarDays },
];

const words = ['Movies', 'Flights', 'Trains', 'Buses', 'Live Events'];

export function Hero() {
  const navigate = useNavigate();
  const { catalog } = useCatalog();
  const [tab, setTab] = useState<Category>('movie');
  const [wordIndex, setWordIndex] = useState(0);
  const [form, setForm] = useState({
    city: 'Mumbai',
    query: '',
    date: todayISO(),
    returnDate: addDaysISO(4),
    tripType: 'one-way',
    from: 'New Delhi',
    to: 'Mumbai',
    passengers: 1,
    cabin: 'Economy',
    travelClass: '3A',
    eventCategory: 'All',
  });

  // Rotating highlight word
  useEffect(() => {
    const id = window.setInterval(() => setWordIndex((i) => (i + 1) % words.length), 2600);
    return () => window.clearInterval(id);
  }, []);

  const cities = Array.from(new Set(catalog?.movies.flatMap((m) => m.showtimes.map((s) => s.city)) ?? ['Mumbai', 'New Delhi', 'Bengaluru', 'Pune', 'Hyderabad']));
  const stations = Array.from(new Set([
    ...(catalog?.trains.flatMap((t) => [t.from, t.to]) ?? []),
    ...(catalog?.buses.flatMap((b) => [b.from, b.to]) ?? []),
    'New Delhi', 'Mumbai', 'Bengaluru', 'Goa', 'Pune', 'Hyderabad', 'Chennai',
  ]));

  const search = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (tab === 'movie') {
      params.set('city', form.city);
      if (form.query) params.set('q', form.query);
    } else if (tab === 'flight') {
      params.set('from', form.from);
      params.set('to', form.to);
      params.set('date', form.date);
      params.set('passengers', String(form.passengers));
      params.set('cabin', form.cabin);
      if (form.tripType === 'round-trip') params.set('returnDate', form.returnDate);
    } else if (tab === 'train') {
      params.set('from', form.from);
      params.set('to', form.to);
      params.set('date', form.date);
      params.set('class', form.travelClass);
    } else if (tab === 'bus') {
      params.set('from', form.from);
      params.set('to', form.to);
      params.set('date', form.date);
    } else {
      params.set('city', form.city);
      params.set('category', form.eventCategory);
      if (form.query) params.set('q', form.query);
    }
    navigate(`/${tab === 'movie' ? 'movies' : tab === 'flight' ? 'flights' : tab === 'train' ? 'trains' : tab === 'bus' ? 'buses' : 'events'}?${params.toString()}`);
  };

  const input = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value })),
  });

  return (
    <section className="relative isolate overflow-hidden pb-16 pt-10 sm:pt-16 lg:pb-24">
      <div className="absolute inset-0 -z-20">
        <ImageWithFallback
          src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1920&q=80"
          label="Cinema"
          tone="purple"
          alt="Cinematic background"
          className="h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-midnight-950/80 via-midnight-950/85 to-slate-50 dark:to-midnight-950" />
      </div>
      <div className="pointer-events-none absolute -top-24 left-1/4 -z-10 h-96 w-96 rounded-full bg-violet-600/25 blur-[110px] animate-float" />
      <div className="pointer-events-none absolute right-10 top-24 -z-10 h-72 w-72 rounded-full bg-cyan-500/20 blur-[100px] animate-float [animation-delay:2s]" />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-1.5 text-xs font-semibold text-violet-600 backdrop-blur dark:text-violet-300"
          >
            <Sparkles className="h-3.5 w-3.5" />
            One platform · Five worlds of experiences
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            className="text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-6xl lg:text-7xl dark:text-white"
          >
            Your Ticket to{' '}
            <span className="relative inline-block min-w-[5ch] align-bottom">
              <AnimatePresence mode="wait">
                <motion.span
                  key={words[wordIndex]}
                  initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, y: -18, filter: 'blur(6px)' }}
                  transition={{ duration: 0.35 }}
                  className="gradient-text inline-block"
                >
                  {words[wordIndex]}
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300"
          >
            Discover blockbuster movies, flights, trains, buses and unforgettable live events — with interactive seats, smart search and downloadable ticket previews.
          </motion.p>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.28 }} className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5"><TrendingUp className="h-4 w-4 text-nova-cyan" /> Preview inventory</span>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <span>Zero real payments</span>
            <span className="text-slate-300 dark:text-slate-700">·</span>
            <Link to="/assistant" className="inline-flex items-center gap-1 font-semibold text-violet-600 hover:underline dark:text-violet-300"><Sparkles className="h-3.5 w-3.5" /> Ask Nova Assistant</Link>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.32, duration: 0.5 }}
          className="glass-strong mx-auto mt-11 max-w-5xl rounded-3xl p-3 sm:p-4"
        >
          <div className="flex gap-1.5 overflow-x-auto pb-3" role="tablist" aria-label="Booking category">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${
                  tab === id
                    ? 'btn-gradient text-white'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.06]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={search} className="rounded-2xl bg-slate-50/80 p-4 dark:bg-midnight-900/60">
            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
              >
                {tab === 'movie' && (
                  <>
                    <div>
                      <label className="label" htmlFor="hero-movie-city">City</label>
                      <select id="hero-movie-city" className="input" {...input('city')}>
                        {cities.map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="lg:col-span-2">
                      <label className="label" htmlFor="hero-movie-q">Movie or genre</label>
                      <input id="hero-movie-q" className="input" placeholder="e.g. Nebula Drift, Sci-Fi" {...input('query')} />
                    </div>
                    <div>
                      <label className="label" htmlFor="hero-movie-date">Date</label>
                      <input id="hero-movie-date" type="date" min={todayISO()} className="input" {...input('date')} />
                    </div>
                    <div className="flex items-end">
                      <button type="submit" className="btn-gradient flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white">
                        <Search className="h-4 w-4" /> Explore
                      </button>
                    </div>
                  </>
                )}

                {tab === 'flight' && (
                  <>
                    <div>
                      <label className="label" htmlFor="hero-flight-from">From</label>
                      <select id="hero-flight-from" className="input" {...input('from')}>
                        {['New Delhi', 'Mumbai', 'Bengaluru', 'Hyderabad', 'Chennai', 'Pune'].map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label" htmlFor="hero-flight-to">To</label>
                      <select id="hero-flight-to" className="input" {...input('to')}>
                        {['Mumbai', 'New Delhi', 'Goa', 'Dubai', 'Singapore', 'Chennai', 'Bengaluru'].map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label" htmlFor="hero-flight-date">Departure</label>
                      <input id="hero-flight-date" type="date" min={todayISO()} className="input" {...input('date')} />
                    </div>
                    <div>
                      <label className="label" htmlFor="hero-flight-trip">Trip</label>
                      <select id="hero-flight-trip" className="input" {...input('tripType')}>
                        <option value="one-way">One-way</option>
                        <option value="round-trip">Round-trip</option>
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button type="submit" className="btn-gradient flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white">
                        <Search className="h-4 w-4" /> Search flights
                      </button>
                    </div>
                  </>
                )}

                {tab === 'train' && (
                  <>
                    <div>
                      <label className="label" htmlFor="hero-train-from">From station</label>
                      <select id="hero-train-from" className="input" {...input('from')}>
                        {stations.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label" htmlFor="hero-train-to">To station</label>
                      <select id="hero-train-to" className="input" {...input('to')}>
                        {stations.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label" htmlFor="hero-train-date">Journey date</label>
                      <input id="hero-train-date" type="date" min={todayISO()} className="input" {...input('date')} />
                    </div>
                    <div>
                      <label className="label" htmlFor="hero-train-class">Class</label>
                      <select id="hero-train-class" className="input" {...input('travelClass')}>
                        {['All', '3A', '2A', '1A', 'SL', 'CC', 'EC'].map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button type="submit" className="btn-gradient flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white">
                        <Search className="h-4 w-4" /> Find trains
                      </button>
                    </div>
                  </>
                )}

                {tab === 'bus' && (
                  <>
                    <div>
                      <label className="label" htmlFor="hero-bus-from">From</label>
                      <select id="hero-bus-from" className="input" {...input('from')}>
                        {['Bengaluru', 'Mumbai', 'Hyderabad', 'Pune', 'Goa'].map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label" htmlFor="hero-bus-to">To</label>
                      <select id="hero-bus-to" className="input" {...input('to')}>
                        {['Hyderabad', 'Goa', 'Pune', 'Bengaluru', 'Mumbai'].map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label" htmlFor="hero-bus-date">Travel date</label>
                      <input id="hero-bus-date" type="date" min={todayISO()} className="input" {...input('date')} />
                    </div>
                    <div className="hidden lg:block">
                      <span className="label">Comfort</span>
                      <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
                        <MapPin className="h-4 w-4 text-nova-cyan" /> AC &amp; Sleeper
                      </div>
                    </div>
                    <div className="flex items-end">
                      <button type="submit" className="btn-gradient flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white">
                        <Search className="h-4 w-4" /> Search buses
                      </button>
                    </div>
                  </>
                )}

                {tab === 'event' && (
                  <>
                    <div>
                      <label className="label" htmlFor="hero-event-city">City</label>
                      <select id="hero-event-city" className="input" {...input('city')}>
                        {['All', 'Mumbai', 'New Delhi', 'Bengaluru', 'Pune', 'Hyderabad', 'Goa'].map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label" htmlFor="hero-event-type">Type</label>
                      <select id="hero-event-type" className="input" {...input('eventCategory')}>
                        {['All', 'Concert', 'Festival', 'Workshop', 'College Event', 'Exhibition'].map((c) => <option key={c}>{c}</option>)}
                      </select>
                    </div>
                    <div className="lg:col-span-2">
                      <label className="label" htmlFor="hero-event-q">Search events</label>
                      <input id="hero-event-q" className="input" placeholder="Concert, jazz, hackathon..." {...input('query')} />
                    </div>
                    <div className="flex items-end">
                      <button type="submit" className="btn-gradient flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white">
                        <Search className="h-4 w-4" /> Discover
                      </button>
                    </div>
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-3 text-[11px] text-slate-500 dark:text-slate-400">
            <span>Quick suggestions: <button type="button" onClick={() => { setTab('flight'); setForm((f) => ({ ...f, from: 'New Delhi', to: 'Mumbai' })); }} className="font-semibold text-violet-600 hover:underline dark:text-violet-300">DEL → BOM</button> · <button type="button" onClick={() => { setTab('bus'); setForm((f) => ({ ...f, from: 'Bengaluru', to: 'Hyderabad' })); }} className="font-semibold text-violet-600 hover:underline dark:text-violet-300">BLR → HYD</button></span>
            <span className="inline-flex items-center gap-1">Simulated preview fares in INR <ArrowRight className="h-3 w-3" /></span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
