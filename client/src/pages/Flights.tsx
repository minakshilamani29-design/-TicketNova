import { ArrowLeftRight, ArrowRight, Briefcase, Clock, Filter, Luggage, Plane, RotateCcw, ShieldCheck, Star, Ticket } from 'lucide-react';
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
import { addDaysISO, currency, formatDate, todayISO } from '../lib/format';
import type { CabinClass, Flight } from '../types';

export function Flights() {
  const { catalog, loading } = useCatalog();
  const { setDraft } = useBookingDraft();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const flights = catalog?.flights ?? [];

  const [tripType, setTripType] = useState(params.get('returnDate') ? 'round-trip' : 'one-way');
  const [from, setFrom] = useState(params.get('from') || 'New Delhi');
  const [to, setTo] = useState(params.get('to') || 'Mumbai');
  const [date, setDate] = useState(params.get('date') || todayISO());
  const [returnDate, setReturnDate] = useState(params.get('returnDate') || addDaysISO(4));
  const [passengers, setPassengers] = useState(Number(params.get('passengers')) || 1);
  const [cabin, setCabin] = useState(params.get('cabin') || 'Economy');
  const [airlineFilter, setAirlineFilter] = useState('All');
  const [stopsFilter, setStopsFilter] = useState('All');
  const [maxPrice, setMaxPrice] = useState('All');
  const [refundableOnly, setRefundableOnly] = useState(false);
  const [sortBy, setSortBy] = useState('price');
  const [leg, setLeg] = useState<'outbound' | 'return'>('outbound');
  const [outbound, setOutbound] = useState<{ flight: Flight; cabinClass: CabinClass } | null>(null);

  const airportNames: Record<string, string> = {
    DEL: 'Indira Gandhi International Airport', BOM: 'Chhatrapati Shivaji Maharaj International',
    BLR: 'Kempegowda International Airport', GOI: 'Dabolim / Manohar International',
    DXB: 'Dubai International Airport', SIN: 'Changi Airport',
    HYD: 'Rajiv Gandhi International Airport', MAA: 'Chennai International Airport',
    CCU: 'Netaji Subhas Chandra Bose International',
  };
  const airports = useMemo<PlaceOption[]>(() => {
    const map = new Map<string, PlaceOption>();
    flights.forEach((f) => {
      for (const [label, code] of [[f.from, f.fromCode], [f.to, f.toCode]] as const) {
        if (!map.has(label)) map.set(label, { label, code, hint: airportNames[code] || 'Airport' });
      }
    });
    return [...map.values()].sort((a, b) => a.label.localeCompare(b.label));
  }, [flights]);
  const airlines = useMemo(() => ['All', ...Array.from(new Set(flights.map((f) => f.airline)))], [flights]);

  const search = (e: FormEvent) => {
    e.preventDefault();
    setLeg('outbound');
    setOutbound(null);
  };

  const activeFrom = leg === 'outbound' ? from : to;
  const activeTo = leg === 'outbound' ? to : from;

  const results = useMemo(() => {
    const list = flights.filter((f) => {
      const matchRoute = f.from === activeFrom && f.to === activeTo;
      return matchRoute
        && (airlineFilter === 'All' || f.airline === airlineFilter)
        && (stopsFilter === 'All' || (stopsFilter === '0' ? f.stops === 0 : f.stops > 0))
        && (maxPrice === 'All' || f.price <= Number(maxPrice))
        && (!refundableOnly || f.refundable);
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'price') return a.price - b.price;
      if (sortBy === 'departure') return a.departTime.localeCompare(b.departTime);
      if (sortBy === 'duration') return a.duration.localeCompare(b.duration);
      if (sortBy === 'rating') return b.rating - a.rating;
      return 0;
    });
  }, [flights, from, to, tripType, leg, activeFrom, activeTo, airlineFilter, stopsFilter, maxPrice, refundableOnly, sortBy]);

  const choose = (flight: Flight, chosen: CabinClass) => {
    if (tripType === 'round-trip' && leg === 'outbound') {
      setOutbound({ flight, cabinClass: chosen });
      setLeg('return');
      window.scrollTo({ top: 340, behavior: 'smooth' });
      return;
    }
    const outboundPrice = outbound?.cabinClass.price ?? 0;
    const unitPrice = outboundPrice + chosen.price;
    const subtitle = tripType === 'round-trip'
      ? `${outbound?.flight.airline} + ${flight.airline} · Round-trip · ${cabin}`
      : `${flight.airline} · ${flight.code} · ${chosen.type}`;
    const route = tripType === 'round-trip'
      ? `${outbound?.flight.fromCode} ⇄ ${outbound?.flight.toCode} (${outbound?.flight.from} ↔ ${outbound?.flight.to})`
      : `${flight.fromCode} → ${flight.toCode}`;
    setDraft({
      category: 'flight',
      itemId: tripType === 'round-trip' ? `${outbound?.flight.id}+${flight.id}` : flight.id,
      itemTitle: tripType === 'round-trip' ? `${outbound?.flight.from} ⇄ ${outbound?.flight.to}` : `${flight.from} → ${flight.to}`,
      subtitle,
      image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=900&q=80',
      date: tripType === 'round-trip' ? `${date} → ${returnDate}` : date,
      time: tripType === 'round-trip' ? `${outbound?.flight.departTime} / ${flight.departTime}` : flight.departTime,
      routeOrVenue: route,
      seats: [],
      passengerCount: passengers,
      unitPrice,
      subtotal: unitPrice * passengers,
      meta: {
        'Trip type': tripType === 'round-trip' ? 'Round-trip' : 'One-way',
        'Outbound': outbound ? `${outbound.flight.code} · ${outbound.cabinClass.type} · ${outbound.flight.departTime}` : `${flight.code} · ${chosen.type} · ${flight.departTime}`,
        ...(tripType === 'round-trip' ? { 'Return': `${flight.code} · ${chosen.type} · ${flight.departTime}` } : {}),
        'Baggage': flight.baggage,
      },
    });
    navigate('/checkout');
  };

  return (
    <div>
      <BookingPageHeader
        eyebrow="Air Travel"
        title="Flight Tickets"
        subtitle="Compare airlines, cabin classes and fares on simulated domestic and international routes."
        icon={Plane}
        image="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1600&q=80"
        tone="blue"
      />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 rounded-2xl bg-white/50 p-4 dark:bg-white/[0.03]"><BookingProgress current="discover" /></div>
        <PreviewNotice className="mb-6" />
        <form onSubmit={search} className="glass rounded-3xl p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100/70 p-1 dark:border-white/10 dark:bg-white/[0.04]">
              {['one-way', 'round-trip'].map((t) => (
                <button key={t} type="button" onClick={() => { setTripType(t); setOutbound(null); setLeg('outbound'); }} className={`rounded-lg px-4 py-2 text-xs font-bold capitalize transition ${tripType === t ? 'btn-gradient text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                  {t === 'one-way' ? 'One-way' : 'Round-trip'}
                </button>
              ))}
            </div>
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">All fares and seats are simulated</span>
          </div>
          <div className="grid gap-3 md:grid-cols-12">
            <div className="md:col-span-3">
              <AutocompleteField id="fl-from" label="From airport" options={airports} value={from} onChange={setFrom} placeholder="City or IATA code" />
            </div>
            <div className="flex items-end justify-center md:col-span-1">
              <button type="button" onClick={() => { setFrom(to); setTo(from); }} className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-violet-600 transition hover:border-violet-500 dark:border-white/10 dark:bg-white/[0.05]" aria-label="Swap origin and destination">
                <ArrowLeftRight className="h-4 w-4" />
              </button>
            </div>
            <div className="md:col-span-3">
              <AutocompleteField id="fl-to" label="To airport" options={airports} value={to} onChange={setTo} placeholder="City or IATA code" />
            </div>
            <div className="md:col-span-2">
              <label className="label" htmlFor="fl-date">Departure</label>
              <input id="fl-date" type="date" min={todayISO()} className="input" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className="label" htmlFor="fl-return">Return {tripType === 'one-way' ? '(optional)' : ''}</label>
              <input id="fl-return" type="date" min={date} className="input disabled:opacity-40" value={returnDate} disabled={tripType === 'one-way'} onChange={(e) => setReturnDate(e.target.value)} />
            </div>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3 md:col-span-12 lg:grid-cols-4">
            <div>
              <label className="label" htmlFor="fl-pax">Passengers</label>
              <select id="fl-pax" className="input" value={passengers} onChange={(e) => setPassengers(Number(e.target.value))}>
                {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n} passenger{n > 1 ? 's' : ''}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="fl-cabin">Preferred cabin</label>
              <select id="fl-cabin" className="input" value={cabin} onChange={(e) => setCabin(e.target.value)}>
                {['Economy', 'Premium Economy', 'Business'].map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="flex items-end sm:col-span-2 lg:col-span-2">
              <Button type="submit" size="lg" fullWidth icon={<Plane className="h-4 w-4" />}>Search flights</Button>
            </div>
          </div>
        </form>

        {tripType === 'round-trip' && outbound && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-500/10 px-5 py-3 text-sm">
            <span className="font-semibold text-emerald-700 dark:text-emerald-300">
              ✓ Outbound selected: {outbound.flight.airline} {outbound.flight.code} · {outbound.cabinClass.type} · {currency(outbound.cabinClass.price)}
            </span>
            <button onClick={() => { setOutbound(null); setLeg('outbound'); }} className="text-xs font-semibold text-violet-600 underline dark:text-violet-300">Change outbound</button>
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              {tripType === 'round-trip' ? (leg === 'outbound' ? 'Select outbound flight' : 'Select return flight') : 'Available flights'}
            </h2>
            <p className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-violet-600 dark:text-violet-300">{activeFrom} → {activeTo}</span>
              <span>·</span>
              {formatDate(leg === 'return' ? returnDate : date)}
              <span>·</span> {results.length} simulated results
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select aria-label="Filter by airline" className="input !w-auto !py-2 text-xs" value={airlineFilter} onChange={(e) => setAirlineFilter(e.target.value)}>
              {airlines.map((a) => <option key={a}>{a === 'All' ? 'All airlines' : a}</option>)}
            </select>
            <select aria-label="Filter by stops" className="input !w-auto !py-2 text-xs" value={stopsFilter} onChange={(e) => setStopsFilter(e.target.value)}>
              <option value="All">Any stops</option>
              <option value="0">Non-stop</option>
              <option value="1+">1+ stops</option>
            </select>
            <select aria-label="Maximum fare" className="input !w-auto !py-2 text-xs" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}>
              <option value="All">Any fare</option>
              <option value="6000">Up to ₹6,000</option>
              <option value="12000">Up to ₹12,000</option>
              <option value="25000">Up to ₹25,000</option>
            </select>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white/60 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300">
              <input type="checkbox" checked={refundableOnly} onChange={(e) => setRefundableOnly(e.target.checked)} className="accent-violet-600" />
              Refundable only
            </label>
            <select aria-label="Sort flights" className="input !w-auto !py-2 text-xs" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="price">Sort: Lowest fare</option>
              <option value="departure">Sort: Departure</option>
              <option value="duration">Sort: Shortest</option>
              <option value="rating">Sort: Top rated</option>
            </select>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {loading ? <ListSkeleton count={4} /> : results.length === 0 ? (
            <EmptyState
              icon={Plane}
              title="No flights on this route in our preview catalogue"
              description="Try popular pairs like New Delhi → Mumbai, Mumbai → Goa, Bengaluru → New Delhi, or New Delhi → Dubai."
              action={<Button variant="outline" onClick={() => { setFrom('New Delhi'); setTo('Mumbai'); setAirlineFilter('All'); setStopsFilter('All'); }}>Show DEL → BOM <RotateCcw className="h-3.5 w-3.5" /></Button>}
            />
          ) : results.map((f) => (
            <div key={f.id} className="glass rounded-3xl p-5 transition hover:border-violet-400/30">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-blue-500/20 text-violet-500 ring-1 ring-violet-400/20">
                    <Plane className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">{f.airline} <span className="font-medium text-slate-400">· {f.code}</span></p>
                    <p className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {f.rating}
                      <span>·</span> {f.baggage} baggage
                      {f.refundable && <><span>·</span> <span className="text-emerald-600 dark:text-emerald-400">Refundable</span></>}
                    </p>
                  </div>
                  <FavouriteButton
                    category="flight"
                    itemId={f.id}
                    title={`${f.from} → ${f.to}`}
                    subtitle={`${f.airline} · ${f.code} · ${f.departTime}`}
                    image="https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=900&q=80"
                    meta={{ from: activeFrom, to: activeTo }}
                    className="!h-8 !w-8"
                  />
                </div>
                <div className="flex items-center gap-4 sm:gap-7">
                  <div className="text-center">
                    <p className="text-lg font-extrabold text-slate-900 dark:text-white">{f.departTime}</p>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{f.fromCode}</p>
                  </div>
                  <div className="text-center">
                    <p className="flex items-center gap-1 text-[10px] font-semibold text-slate-400"><Clock className="h-3 w-3" /> {f.duration}</p>
                    <div className="my-1 h-px w-16 bg-gradient-to-r from-violet-400 to-cyan-400 sm:w-24" />
                    <p className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">{f.stops === 0 ? 'Non-stop' : `${f.stops} stop`}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-extrabold text-slate-900 dark:text-white">{f.arriveTime}</p>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{f.toCode}</p>
                  </div>
                </div>
              </div>
              <div className="mt-5 grid gap-3 border-t border-slate-200/70 pt-4 sm:grid-cols-3 dark:border-white/10">
                {f.cabinClasses.map((cc) => (
                  <div key={cc.type} className={`flex items-center justify-between gap-2 rounded-2xl border p-3.5 ${cabin === cc.type ? 'border-violet-400/50 bg-violet-500/5' : 'border-slate-200/80 dark:border-white/10'}`}>
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white"><Briefcase className="h-3.5 w-3.5 text-violet-500" /> {cc.type}</p>
                      <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">{cc.seatsLeft} seats left · simulated</p>
                      <p className="mt-1.5 text-base font-extrabold text-violet-600 dark:text-cyan-300">{currency(cc.price)}</p>
                    </div>
                    <Button size="sm" variant={cabin === cc.type ? 'primary' : 'outline'} icon={<Ticket className="h-3.5 w-3.5" />} onClick={() => choose(f, cc)}>
                      Select
                    </Button>
                  </div>
                ))}
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-[10px] text-slate-400"><Luggage className="h-3 w-3" /> {f.baggage} check-in · {f.refundable ? 'Refundable fare (simulated)' : 'Non-refundable fare (simulated)'} · <ShieldCheck className="h-3 w-3" /> No real payment</p>
            </div>
          ))}
        </div>
        {results.length > 0 && (
          <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            Tip: use coupon <strong className="text-violet-600 dark:text-violet-300">FIRSTFLIGHT</strong> at checkout <ArrowRight className="h-3 w-3" />
          </p>
        )}
      </div>
    </div>
  );
}
