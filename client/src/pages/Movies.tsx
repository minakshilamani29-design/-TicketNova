import { Clapperboard, Film, Search, SlidersHorizontal, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MovieCard } from '../components/cards/MovieCard';
import { BookingPageHeader } from '../components/ui/BookingPageHeader';
import { BookingProgress } from '../components/ui/BookingProgress';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { PreviewNotice } from '../components/ui/PreviewNotice';
import { CardGridSkeleton } from '../components/ui/Skeleton';
import { useCatalog } from '../context/CatalogContext';

export function Movies() {
  const { catalog, loading } = useCatalog();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('q') || '');
  const [genre, setGenre] = useState('All');
  const [language, setLanguage] = useState('All');
  const [rating, setRating] = useState('All');
  const [city, setCity] = useState(params.get('city') || 'All');
  const [sortBy, setSortBy] = useState('rating');

  const movies = catalog?.movies ?? [];
  const genres = useMemo(() => ['All', ...Array.from(new Set(movies.flatMap((m) => m.genre)))], [movies]);
  const languages = useMemo(() => ['All', ...Array.from(new Set(movies.flatMap((m) => m.language)))], [movies]);
  const cities = useMemo(() => ['All', ...Array.from(new Set(movies.flatMap((m) => m.showtimes.map((s) => s.city))))], [movies]);

  const filtered = movies.filter((m) => {
    const q = query.trim().toLowerCase();
    if (q && ![m.title, m.description, m.director, ...m.genre, ...m.cast].join(' ').toLowerCase().includes(q)) return false;
    if (genre !== 'All' && !m.genre.includes(genre)) return false;
    if (language !== 'All' && !m.language.includes(language)) return false;
    if (rating !== 'All' && m.rating < Number(rating)) return false;
    if (city !== 'All' && !m.showtimes.some((s) => s.city === city)) return false;
    return true;
  }).sort((a, b) => {
    if (sortBy === 'price') return a.priceFrom - b.priceFrom;
    if (sortBy === 'title') return a.title.localeCompare(b.title);
    return b.rating - a.rating;
  });

  const reset = () => {
    setQuery('');
    setGenre('All');
    setLanguage('All');
    setRating('All');
    setCity('All');
    setParams({});
  };

  return (
    <div>
      <BookingPageHeader
        eyebrow="Cinema"
        title="Movie Tickets"
        subtitle="Browse the latest releases, compare formats and pick your exact seats with an interactive cinema map."
        icon={Film}
        image="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1600&q=80"
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 rounded-2xl bg-white/50 p-4 dark:bg-white/[0.03]"><BookingProgress current="discover" /></div>
        <PreviewNotice className="mb-6" />
        <div className="glass mb-8 rounded-3xl p-4 sm:p-5">
          <div className="grid gap-3 md:grid-cols-12">
            <div className="relative md:col-span-3">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input aria-label="Search movies" className="input pl-10" placeholder="Title, actor, director..." value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <label className="sr-only" htmlFor="movie-genre">Genre</label>
              <select id="movie-genre" className="input" value={genre} onChange={(e) => setGenre(e.target.value)}>
                {genres.map((g) => <option key={g} value={g}>{g === 'All' ? 'All genres' : g}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="sr-only" htmlFor="movie-lang">Language</label>
              <select id="movie-lang" className="input" value={language} onChange={(e) => setLanguage(e.target.value)}>
                {languages.map((l) => <option key={l} value={l}>{l === 'All' ? 'All languages' : l}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="sr-only" htmlFor="movie-rating">Rating</label>
              <select id="movie-rating" className="input" value={rating} onChange={(e) => setRating(e.target.value)}>
                <option value="All">Any rating</option>
                <option value="8">8.0+ ★</option>
                <option value="8.5">8.5+ ★</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="sr-only" htmlFor="movie-city">City</label>
              <select id="movie-city" className="input" value={city} onChange={(e) => setCity(e.target.value)}>
                {cities.map((c) => <option key={c} value={c}>{c === 'All' ? 'All cities' : c}</option>)}
              </select>
            </div>
            <div className="md:col-span-1" />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5"><SlidersHorizontal className="h-3.5 w-3.5" /> Showing {filtered.length} of {movies.length} simulated movies</span>
            <div className="flex flex-wrap items-center gap-2">
              <label className="sr-only" htmlFor="movie-sort">Sort movies</label>
              <select id="movie-sort" className="input !w-auto !py-1.5 text-xs" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="rating">Sort: Top rated</option>
                <option value="price">Sort: Lowest price</option>
                <option value="title">Sort: A–Z</option>
              </select>
              {(query || genre !== 'All' || language !== 'All' || rating !== 'All' || city !== 'All') && <Button variant="ghost" size="sm" onClick={reset}>Reset filters</Button>}
            </div>
          </div>
        </div>

        {loading ? (
          <CardGridSkeleton count={6} />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Clapperboard} title="No movies match your filters" description="Try a different genre, language or city to see more simulated showtimes." onAction={reset} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filtered.map((m) => <MovieCard key={m.id} movie={m} />)}
          </div>
        )}

        <div className="mt-10 flex items-center gap-2 rounded-2xl border border-violet-400/20 bg-violet-500/5 px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
          <Star className="h-4 w-4 shrink-0 text-amber-400" />
          Seat availability, showtimes and ticket prices are simulated for demonstration.
        </div>
      </div>
    </div>
  );
}
