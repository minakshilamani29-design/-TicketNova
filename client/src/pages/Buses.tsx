import { ArrowLeftRight, Bus as BusIcon, Clock, Filter, MapPin, RotateCcw, ShieldCheck, Star, Ticket, Wifi } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BookingPageHeader } from '../components/ui/BookingPageHeader';
import { BookingProgress } from '../components/ui/BookingProgress';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { FavouriteButton } from '../components/ui/FavouriteButton';
import { PreviewNotice } from '../components/ui/PreviewNotice';
import { SeatMap } from '../components/ui/SeatMap';
import { ListSkeleton } from '../components/ui/Skeleton';
import { useBookingDraft } from '../context/BookingContext';
import { useCatalog } from '../context/CatalogContext';
import { useToast } from '../context/ToastContext';
import { currency, formatDate, todayISO } from '../lib/format';
import type { Bus } from '../types';

export function Buses() {
  const { catalog, loading } = useCatalog();
  const { setDraft } = useBookingDraft();
  const { error } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const buses = catalog?.buses ?? [];

  const [from, setFrom] = useState(params.get('from') || 'Bengaluru');
  const [to, setTo] = useState(params.get('to') || 'Hyderabad');
  const [date, setDate] = useState(params.get('date') || todayISO());
  const [operatorFilter, setOperatorFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [maxPrice, setMaxPrice] = useState('All');
  const [sortBy, setSortBy] = useState('departure');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [seats, setSeats] = useState<string[]>([]);
  const [boardingIdx, setBoardingIdx] = useState(0);
  const [droppingIdx, setDroppingIdx] = useState(0);

  const search = (e: FormEvent) => {
    e.preventDefault();
    setExpandedId(null);
    setSeats([]);
  };

  const operators = useMemo(() => ['All', ...Array.from(new Set(buses.map((b) => b.operator)))], [buses]);

  const results = useMemo(() => {
    const list = buses.filter((b) => b.from === from && b.to === to
      && (operatorFilter === 'All' || b.operator === operatorFilter)
      && (typeFilter === 'All' || b.busType === typeFilter)
      && (maxPrice === 'All' || b.price <= Number(maxPrice)));
    return [...list].sort((a, b) => {
      if (sortBy === 'price') return a.price - b.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return a.departTime.localeCompare(b.departTime);
    });
  }, [buses, from, to, operatorFilter, typeFilter, maxPrice, sortBy]);

  const expand = (bus: Bus) => {
    if (expandedId === bus.id) {
      setExpandedId(null);
      setSeats([]);
      return;
    }
    setExpandedId(bus.id);
    setSeats([]);
    setBoardingIdx(0);
    setDroppingIdx(0);
    window.setTimeout(() => document.getElementById(`bus-${bus.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
  };

  const proceed = (bus: Bus) => {
    if (!seats.length) return error('Please select at least one seat.');
    setDraft({
      category: 'bus',
      itemId: bus.id,
      itemTitle: `${bus.operator} · ${bus.busType}`,
      subtitle: `${bus.from} → ${bus.to} · ${seats.length} seat${seats.length > 1 ? 's' : ''}`,
      image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=80',
      date,
      time: bus.departTime,
      routeOrVenue: `${bus.boardingPoints[boardingIdx].name} → ${bus.droppingPoints[droppingIdx].name}`,
      seats,
      passengerCount: seats.length,
      unitPrice: bus.price,
      subtotal: bus.price * seats.length,
      meta: {
        Operator: bus.operator,
        'Bus type': bus.busType,
        'Boarding point': `${bus.boardingPoints[boardingIdx].name} (${bus.boardingPoints[boardingIdx].time})`,
        'Dropping point': `${bus.droppingPoints[droppingIdx].name} (${bus.droppingPoints[droppingIdx].time})`,
        'Duration': bus.duration,
      },
    });
    navigate('/checkout');
  };

  return (
    <div>
      <BookingPageHeader
        eyebrow="Road Travel"
        title="Bus Tickets"
        subtitle="Compare operators, AC / non-AC, sleeper and seater buses, then pick your exact berth and boarding point."
        icon={BusIcon}
        image="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1600&q=80"
        tone="pink"
      />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 rounded-2xl bg-white/50 p-4 dark:bg-white/[0.03]"><BookingProgress current="discover" /></div>
        <PreviewNotice className="mb-6" />
        <form onSubmit={search} className="glass rounded-3xl p-5 sm:p-6">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-4">
              <label className="label" htmlFor="bs-from">From</label>
              <select id="bs-from" className="input" value={from} onChange={(e) => { setFrom(e.target.value); setExpandedId(null); }}>
                {['Bengaluru', 'Mumbai', 'Hyderabad', 'Pune', 'Goa'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="flex items-end justify-center md:col-span-1">
              <button type="button" onClick={() => { setFrom(to); setTo(from); setExpandedId(null); }} className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-violet-600 dark:border-white/10 dark:bg-white/[0.05]" aria-label="Swap cities">
                <ArrowLeftRight className="h-4 w-4" />
              </button>
            </div>
            <div className="md:col-span-4">
              <label className="label" htmlFor="bs-to">To</label>
              <select id="bs-to" className="input" value={to} onChange={(e) => { setTo(e.target.value); setExpandedId(null); }}>
                {['Hyderabad', 'Goa', 'Pune', 'Bengaluru', 'Mumbai'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="md:col-span-3">
              <label className="label" htmlFor="bs-date">Travel date</label>
              <input id="bs-date" type="date" min={todayISO()} className="input" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          </div>
        </form>

        <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Bus operators</h2>
            <p className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-violet-600 dark:text-violet-300">{from} → {to}</span> · {formatDate(date)} · {results.length} buses
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select aria-label="Filter bus operator" className="input !w-auto !py-2 text-xs" value={operatorFilter} onChange={(e) => setOperatorFilter(e.target.value)}>
              {operators.map((o) => <option key={o} value={o}>{o === 'All' ? 'All operators' : o}</option>)}
            </select>
            <select aria-label="Filter bus type" className="input !w-auto !py-2 text-xs" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              {['All', 'AC Sleeper', 'Non-AC Sleeper', 'AC Seater', 'Non-AC Seater'].map((t) => <option key={t}>{t === 'All' ? 'All bus types' : t}</option>)}
            </select>
            <select aria-label="Maximum fare" className="input !w-auto !py-2 text-xs" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}>
              <option value="All">Any fare</option>
              <option value="800">Up to ₹800</option>
              <option value="1500">Up to ₹1,500</option>
            </select>
            <select aria-label="Sort buses" className="input !w-auto !py-2 text-xs" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="departure">Sort: Departure</option>
              <option value="price">Sort: Lowest fare</option>
              <option value="rating">Sort: Top rated</option>
            </select>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {loading ? <ListSkeleton count={4} /> : results.length === 0 ? (
            <EmptyState
              icon={BusIcon}
              title="No buses match these filters"
              description="Try Bengaluru → Hyderabad, Mumbai → Goa or Mumbai → Pune, or clear the active filters."
              action={<Button variant="outline" onClick={() => { setFrom('Bengaluru'); setTo('Hyderabad'); setOperatorFilter('All'); setTypeFilter('All'); setMaxPrice('All'); setSortBy('departure'); }}>Reset filters <RotateCcw className="h-3.5 w-3.5" /></Button>}
            />
          ) : results.map((bus) => {
            const expanded = expandedId === bus.id;
            return (
              <div id={`bus-${bus.id}`} key={bus.id} className="glass rounded-3xl p-5 transition hover:border-violet-400/30">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-500/20 to-violet-500/20 text-fuchsia-500 ring-1 ring-fuchsia-400/20">
                      <BusIcon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white">{bus.operator}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="rounded-full bg-violet-500/10 px-2 py-0.5 font-semibold text-violet-600 dark:text-violet-300">{bus.busType}</span>
                        <span className="inline-flex items-center gap-1"><Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {bus.rating}</span>
                        <span>·</span><span>{bus.seatsTotal - bus.bookedSeats.length} seats free (simulated)</span>
                      </p>
                    </div>
                    <FavouriteButton
                      category="bus"
                      itemId={bus.id}
                      title={`${bus.operator} · ${bus.busType}`}
                      subtitle={`${bus.from} → ${bus.to} · ${bus.departTime}`}
                      image="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=80"
                      meta={{ from, to }}
                      className="!h-8 !w-8"
                    />
                  </div>
                  <div className="flex items-center gap-4 sm:gap-8">
                    <div className="text-center"><p className="text-lg font-extrabold text-slate-900 dark:text-white">{bus.departTime}</p><p className="text-xs text-slate-500 dark:text-slate-400">{bus.from}</p></div>
                    <div className="text-center"><p className="flex items-center gap-1 text-[10px] text-slate-400"><Clock className="h-3 w-3" /> {bus.duration}</p><div className="my-1 h-px w-16 bg-gradient-to-r from-fuchsia-400 to-cyan-400 sm:w-24" /><p className="text-[10px] text-slate-400">Direct</p></div>
                    <div className="text-center"><p className="text-lg font-extrabold text-slate-900 dark:text-white">{bus.arriveTime}</p><p className="text-xs text-slate-500 dark:text-slate-400">{bus.to}</p></div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-extrabold text-violet-600 dark:text-cyan-300">{currency(bus.price)}</p>
                    <Button size="sm" variant={expanded ? 'secondary' : 'primary'} className="mt-1.5" onClick={() => expand(bus)}>
                      {expanded ? 'Hide seats' : 'Select seats'}
                    </Button>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {bus.amenities.map((a) => <span key={a} className="chip !px-2.5 !py-0.5 !text-[10px]">{a === 'Wi-Fi' ? <Wifi className="h-3 w-3" /> : <ShieldCheck className="h-3 w-3" />}{a}</span>)}
                </div>

                {expanded && (
                  <div className="mt-5 space-y-5 border-t border-slate-200/70 pt-5 dark:border-white/10">
                    <div className="grid gap-5 lg:grid-cols-2">
                      <div className="space-y-3">
                        <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"><MapPin className="h-3.5 w-3.5 text-violet-500" /> Boarding points</h4>
                        <div className="grid gap-2">
                          {bus.boardingPoints.map((p, i) => (
                            <button key={p.name} onClick={() => setBoardingIdx(i)} className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${boardingIdx === i ? 'border-violet-500 bg-violet-500/10 font-bold text-violet-700 dark:text-violet-300' : 'border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300'}`}>
                              <span>{p.name}</span><span>{p.time}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-3">
                        <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400"><MapPin className="h-3.5 w-3.5 text-cyan-500" /> Dropping points</h4>
                        <div className="grid gap-2">
                          {bus.droppingPoints.map((p, i) => (
                            <button key={p.name} onClick={() => setDroppingIdx(i)} className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${droppingIdx === i ? 'border-cyan-500 bg-cyan-500/10 font-bold text-cyan-700 dark:text-cyan-300' : 'border-slate-200 text-slate-600 dark:border-white/10 dark:text-slate-300'}`}>
                              <span>{p.name}</span><span>{p.time}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <SeatMap
                      layout={bus.busType.includes('Sleeper') ? 'sleeper' : 'seater'}
                      bookedSeats={bus.bookedSeats}
                      selectedSeats={seats}
                      onToggle={(s) => setSeats((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : prev.length >= 6 ? prev : [...prev, s])}
                      maxSeats={6}
                      pricePerSeat={bus.price}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-100/70 px-4 py-3 dark:bg-white/[0.04]">
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        Board at <strong>{bus.boardingPoints[boardingIdx].name}</strong> · Drop at <strong>{bus.droppingPoints[droppingIdx].name}</strong>
                      </p>
                      <Button icon={<Ticket className="h-4 w-4" />} onClick={() => proceed(bus)} disabled={!seats.length}>
                        Book {seats.length || ''} seat{seats.length === 1 ? '' : 's'} · {currency(bus.price * seats.length)}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
