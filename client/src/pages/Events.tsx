import { CalendarDays, Search, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EventCard } from '../components/cards/EventCard';
import { BookingPageHeader } from '../components/ui/BookingPageHeader';
import { BookingProgress } from '../components/ui/BookingProgress';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { PreviewNotice } from '../components/ui/PreviewNotice';
import { CardGridSkeleton } from '../components/ui/Skeleton';
import { useCatalog } from '../context/CatalogContext';

const categories = ['All', 'Concert', 'Festival', 'Workshop', 'College Event', 'Exhibition'];

export function Events() {
  const { catalog, loading } = useCatalog();
  const [params] = useSearchParams();
  const [category, setCategory] = useState(params.get('category') || 'All');
  const [city, setCity] = useState(params.get('city') !== 'All' ? params.get('city') || 'All' : 'All');
  const [query, setQuery] = useState(params.get('q') || '');
  const [sortBy, setSortBy] = useState('date');
  const [maxPrice, setMaxPrice] = useState('All');

  const events = catalog?.events ?? [];
  const cities = useMemo(() => ['All', ...Array.from(new Set(events.map((e) => e.city)))], [events]);
  const priceTiers = ['All', '1000', '2000', '5000'];
  const filtered = events.filter((e) => {
    if (category !== 'All' && e.category !== category) return false;
    if (city !== 'All' && e.city !== city) return false;
    if (maxPrice !== 'All' && Math.min(...e.ticketTiers.map((t) => t.price)) > Number(maxPrice)) return false;
    if (query.trim() && ![e.title, e.venue, e.description, ...e.tags].join(' ').toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  }).sort((a, b) => {
    if (sortBy === 'price') return Math.min(...a.ticketTiers.map((t) => t.price)) - Math.min(...b.ticketTiers.map((t) => t.price));
    if (sortBy === 'rating') return b.rating - a.rating;
    return a.date.localeCompare(b.date);
  });

  const reset = () => { setCategory('All'); setCity('All'); setQuery(''); setMaxPrice('All'); setSortBy('date'); };

  return (
    <div>
      <BookingPageHeader
        eyebrow="Live Experiences"
        title="Events &amp; Tickets"
        subtitle="From stadium concerts, cultural festivals and exhibitions to hands-on workshops and college fests — choose General, Premium or VIP passes."
        icon={CalendarDays}
        image="https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1600&q=80"
        tone="pink"
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 rounded-2xl bg-white/50 p-4 dark:bg-white/[0.03]"><BookingProgress current="discover" /></div>
        <PreviewNotice className="mb-6" />
        <div className="glass mb-6 rounded-3xl p-4 sm:p-5">
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <button key={c} onClick={() => setCategory(c)} className={`rounded-xl px-4 py-2 text-xs font-bold transition ${category === c ? 'btn-gradient text-white' : 'border border-slate-200 bg-white/60 text-slate-600 hover:border-violet-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300'}`}>
                {c === 'All' ? 'All events' : c}
              </button>
            ))}
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-12">
            <div className="relative sm:col-span-8">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input aria-label="Search events" className="input pl-10" placeholder="Search events, venues, tags..." value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="sr-only" htmlFor="ev-city">City</label>
              <select id="ev-city" className="input" value={city} onChange={(e) => setCity(e.target.value)}>
                {cities.map((c) => <option key={c} value={c}>{c === 'All' ? 'All cities' : c}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="sr-only" htmlFor="ev-price">Maximum starting price</label>
              <select id="ev-price" className="input" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}>
                {priceTiers.map((p) => <option key={p} value={p}>{p === 'All' ? 'Any price' : `Up to ₹${Number(p).toLocaleString('en-IN')}`}</option>)}
              </select>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"><Sparkles className="h-3.5 w-3.5 text-violet-500" /> Showing {filtered.length} simulated events · ticket availability is simulated</p>
            <div className="flex flex-wrap items-center gap-2">
              <label className="sr-only" htmlFor="ev-sort">Sort events</label>
              <select id="ev-sort" className="input !w-auto !py-1.5 text-xs" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="date">Sort: Soonest</option>
                <option value="price">Sort: Lowest price</option>
                <option value="rating">Sort: Top rated</option>
              </select>
              {(category !== 'All' || city !== 'All' || query || maxPrice !== 'All') && <Button variant="ghost" size="sm" onClick={reset}>Reset</Button>}
            </div>
          </div>
        </div>

        {loading ? <CardGridSkeleton count={6} /> : filtered.length === 0 ? (
          <EmptyState icon={CalendarDays} title="No events match your filters" description="Try another category or city to discover upcoming simulated experiences." onAction={reset} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((e) => <EventCard key={e.id} event={e} />)}
          </div>
        )}
      </div>
    </div>
  );
}
