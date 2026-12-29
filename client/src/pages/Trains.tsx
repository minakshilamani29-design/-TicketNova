import { ArrowLeftRight, CalendarDays, Clock, Filter, RotateCcw, Star, Ticket, Train as TrainIcon } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AutocompleteField, type PlaceOption } from '../components/ui/AutocompleteField';
import { BookingPageHeader } from '../components/ui/BookingPageHeader';
import { BookingProgress } from '../components/ui/BookingProgress';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { FavouriteButton } from '../components/ui/FavouriteButton';
import { PreviewNotice } from '../components/ui/PreviewNotice';
import { ListSkeleton } from '../components/ui/Skeleton';
import { useBookingDraft } from '../context/BookingContext';
import { useCatalog } from '../context/CatalogContext';
import { currency, formatDate, todayISO } from '../lib/format';
import type { Train, TrainClass } from '../types';

const extraStations: PlaceOption[] = [
  { label: 'Howrah', code: 'HWH', hint: 'Howrah Junction' },
  { label: 'Varanasi', code: 'BSB', hint: 'Varanasi Junction' },
  { label: 'Hyderabad', code: 'HYB', hint: 'Hyderabad Deccan' },
];

export function Trains() {
  const { catalog, loading } = useCatalog();
  const { setDraft } = useBookingDraft();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const trains = catalog?.trains ?? [];
  const stations = useMemo<PlaceOption[]>(() => {
    const map = new Map<string, PlaceOption>();
    trains.forEach((t) => {
      for (const [label, code] of [[t.from, t.fromCode], [t.to, t.toCode]] as const) {
        if (!map.has(label)) map.set(label, { label, code, hint: 'Railway station' });
      }
    });
    extraStations.forEach((s) => { if (!map.has(s.label)) map.set(s.label, s); });
    return [...map.values()].sort((a, b) => a.label.localeCompare(b.label));
  }, [trains]);

  const [from, setFrom] = useState(params.get('from') || 'New Delhi');
  const [to, setTo] = useState(params.get('to') || 'Mumbai Central');
  const [date, setDate] = useState(params.get('date') || todayISO());
  const [classFilter, setClassFilter] = useState(params.get('class') || 'All');
  const [sortBy, setSortBy] = useState('departure');
  const [maxPrice, setMaxPrice] = useState('All');
  const [passengers, setPassengers] = useState(1);

  const search = (e: FormEvent) => e.preventDefault();

  const results = useMemo(() => {
    const list = trains.filter((t) =>
      (t.from === from && t.to === to || from === 'Mumbai' && t.to.includes('Mumbai') || to === 'Mumbai' && t.from.includes('Mumbai'))
      && (classFilter === 'All' || t.classes.some((c) => c.type === classFilter))
      && (maxPrice === 'All' || t.classes.some((c) => c.price <= Number(maxPrice))),
    );
    return [...list].sort((a, b) => {
      if (sortBy === 'price') return Math.min(...a.classes.map((c) => c.price)) - Math.min(...b.classes.map((c) => c.price));
      if (sortBy === 'duration') return a.duration.localeCompare(b.duration);
      return a.departTime.localeCompare(b.departTime);
    });
  }, [trains, from, to, classFilter, maxPrice, sortBy]);

  const select = (train: Train, cls: TrainClass) => {
    setDraft({
      category: 'train',
      itemId: train.id,
      itemTitle: train.name,
      subtitle: `${train.number} · ${cls.type} · ${passengers} passenger${passengers > 1 ? 's' : ''}`,
      image: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=900&q=80',
      date,
      time: train.departTime,
      routeOrVenue: `${train.from} (${train.fromCode}) → ${train.to} (${train.toCode})`,
      seats: [],
      passengerCount: passengers,
      unitPrice: cls.price,
      subtotal: cls.price * passengers,
      meta: {
        'Train number': train.number,
        'Travel class': cls.type,
        'Simulated status': cls.status,
        'Running days': train.runningDays,
        'Duration': train.duration,
      },
    });
    navigate('/checkout');
  };

  return (
    <div>
      <BookingPageHeader
        eyebrow="Rail Travel"
        title="Train Tickets"
        subtitle="Find Rajdhani, Shatabdi, Vande Bharat and more with simulated coach-wise seat availability."
        icon={TrainIcon}
        image="https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1600&q=80"
        tone="cyan"
      />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 rounded-2xl bg-white/50 p-4 dark:bg-white/[0.03]"><BookingProgress current="discover" /></div>
        <PreviewNotice className="mb-6" />
        <form onSubmit={search} className="glass rounded-3xl p-5 sm:p-6">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-3">
              <AutocompleteField id="tr-from" label="From station" options={stations} value={from} onChange={setFrom} placeholder="Station name or code" />
            </div>
            <div className="flex items-end justify-center md:col-span-1">
              <button type="button" onClick={() => { setFrom(to); setTo(from); }} className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-violet-600 dark:border-white/10 dark:bg-white/[0.05]" aria-label="Swap stations">
                <ArrowLeftRight className="h-4 w-4" />
              </button>
            </div>
            <div className="md:col-span-3">
              <AutocompleteField id="tr-to" label="To station" options={stations} value={to} onChange={setTo} placeholder="Station name or code" />
            </div>
            <div className="md:col-span-2">
              <label className="label" htmlFor="tr-date">Journey date</label>
              <input id="tr-date" type="date" min={todayISO()} className="input" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="md:col-span-3">
              <label className="label" htmlFor="tr-class">Travel class</label>
              <select id="tr-class" className="input" value={classFilter} onChange={(e) => setClassFilter(e.target.value)}>
                {['All', '3A', '2A', '1A', 'SL', 'CC', 'EC'].map((c) => <option key={c}>{c === 'All' ? 'All classes' : c}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <div>
              <label className="label" htmlFor="tr-pax">Passengers</label>
              <select id="tr-pax" className="input !w-40" value={passengers} onChange={(e) => setPassengers(Number(e.target.value))}>
                {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} passenger{n > 1 ? 's' : ''}</option>)}
              </select>
            </div>
            <div className="flex items-end"><Button type="submit" size="lg" icon={<TrainIcon className="h-4 w-4" />}>Search trains</Button></div>
          </div>
        </form>

        <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Trains &amp; simulated availability</h2>
            <p className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-violet-600 dark:text-violet-300">{from} → {to}</span> · {formatDate(date)} · {results.length} trains
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select aria-label="Maximum fare" className="input !w-auto !py-2 text-xs" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}>
              <option value="All">Any fare</option>
              <option value="1000">Up to ₹1,000</option>
              <option value="2500">Up to ₹2,500</option>
              <option value="5000">Up to ₹5,000</option>
            </select>
            <select aria-label="Sort trains" className="input !w-auto !py-2 text-xs" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="departure">Sort: Departure</option>
              <option value="duration">Sort: Duration</option>
              <option value="price">Sort: Lowest fare</option>
            </select>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {loading ? <ListSkeleton count={4} /> : results.length === 0 ? (
            <EmptyState
              icon={TrainIcon}
              title="No trains found for this pair in preview data"
              description="Try New Delhi → Mumbai Central, Bengaluru City → Chennai Central, Pune Junction → Mumbai CSMT, or Mumbai CSMT → Goa Madgaon."
              action={<Button variant="outline" onClick={() => { setFrom('New Delhi'); setTo('Mumbai Central'); setClassFilter('All'); }}>New Delhi → Mumbai Central <RotateCcw className="h-3.5 w-3.5" /></Button>}
            />
          ) : results.map((t) => (
            <div key={t.id} className="glass rounded-3xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 text-cyan-500 ring-1 ring-cyan-400/20">
                    <TrainIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">{t.name}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>#{t.number}</span><span>·</span>
                      <span className="inline-flex items-center gap-1"><Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {t.rating}</span>
                      <span>·</span><span>{t.runningDays}</span>
                    </p>
                  </div>
                  <FavouriteButton
                    category="train"
                    itemId={t.id}
                    title={t.name}
                    subtitle={`${t.number} · ${t.from} → ${t.to}`}
                    image="https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=900&q=80"
                    meta={{ from, to }}
                    className="!h-8 !w-8"
                  />
                </div>
                <div className="flex items-center gap-4 sm:gap-8">
                  <div className="text-center"><p className="text-lg font-extrabold text-slate-900 dark:text-white">{t.departTime}</p><p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t.fromCode}</p></div>
                  <div className="text-center"><p className="flex items-center gap-1 text-[10px] text-slate-400"><Clock className="h-3 w-3" /> {t.duration}</p><div className="my-1 h-px w-16 bg-gradient-to-r from-cyan-400 to-violet-400 sm:w-24" /><p className="text-[10px] text-slate-400">Simulated</p></div>
                  <div className="text-center"><p className="text-lg font-extrabold text-slate-900 dark:text-white">{t.arriveTime}</p><p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{t.toCode}</p></div>
                </div>
              </div>
              <div className="mt-4 grid gap-3 border-t border-slate-200/70 pt-4 sm:grid-cols-3 dark:border-white/10">
                {t.classes.filter((c) => classFilter === 'All' || c.type === classFilter).map((cls) => (
                  <div key={cls.type} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 p-3.5 dark:border-white/10">
                    <div>
                      <p className="text-xs font-extrabold text-slate-900 dark:text-white">{cls.type}</p>
                      <p className={`mt-0.5 text-[10px] font-semibold ${cls.status === 'Available' ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                        {cls.status} · {cls.available} seats
                      </p>
                      <p className="mt-1.5 text-base font-extrabold text-violet-600 dark:text-cyan-300">{currency(cls.price)}</p>
                    </div>
                    <Button size="sm" variant="outline" icon={<Ticket className="h-3.5 w-3.5" />} onClick={() => select(t, cls)}>Book</Button>
                  </div>
                ))}
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[10px] text-slate-400"><CalendarDays className="h-3 w-3" /> Simulated seat availability · no real reservation is made</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
