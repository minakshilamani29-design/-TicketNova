import { ArrowLeft, Calendar, Clock, ExternalLink, Film, MapPin, Play, Star, Ticket, Users, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BookingPageHeader } from '../components/ui/BookingPageHeader';
import { BookingProgress } from '../components/ui/BookingProgress';
import { Button } from '../components/ui/Button';
import { FavouriteButton } from '../components/ui/FavouriteButton';
import { ImageWithFallback } from '../components/ui/ImageWithFallback';
import { PreviewNotice } from '../components/ui/PreviewNotice';
import { SeatMap } from '../components/ui/SeatMap';
import { Skeleton } from '../components/ui/Skeleton';
import { useBookingDraft } from '../context/BookingContext';
import { useCatalog } from '../context/CatalogContext';
import { useToast } from '../context/ToastContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { addDaysISO, currency, formatDate } from '../lib/format';

export function MovieDetail() {
  const { id } = useParams();
  const { catalog, loading } = useCatalog();
  const { setDraft } = useBookingDraft();
  const { error } = useToast();
  const { recordView } = useWorkspace();
  const navigate = useNavigate();
  const movie = catalog?.movies.find((m) => m.id === id);

  const [dateIndex, setDateIndex] = useState(0);
  const [showtimeId, setShowtimeId] = useState<string>('');
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [seats, setSeats] = useState<string[]>([]);
  const dates = Array.from({ length: 5 }, (_, i) => addDaysISO(i));

  useEffect(() => {
    if (movie?.showtimes.length) setShowtimeId(movie.showtimes[0].id);
    setSeats([]);
    setTrailerOpen(false);
    if (movie) recordView('movie', movie.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movie?.id]);

  useEffect(() => {
    if (!trailerOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setTrailerOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [trailerOpen]);

  if (loading) {
    return <div className="mx-auto max-w-7xl space-y-5 px-4 py-12"><Skeleton className="h-80 w-full rounded-3xl" /><Skeleton className="h-64 w-full rounded-3xl" /></div>;
  }
  if (!movie) {
    return <div className="mx-auto max-w-3xl px-4 py-20 text-center"><h1 className="text-2xl font-bold">Movie not found</h1><Link to="/movies" className="mt-4 inline-block text-violet-500 underline">Back to movies</Link></div>;
  }

  const showtime = movie.showtimes.find((s) => s.id === showtimeId) ?? movie.showtimes[0];
  const date = dates[dateIndex];
  const toggleSeat = (seat: string) => {
    setSeats((prev) => prev.includes(seat) ? prev.filter((s) => s !== seat) : prev.length >= 10 ? prev : [...prev, seat]);
  };
  const subtotal = seats.length * showtime.price;

  const proceed = () => {
    if (!seats.length) return error('Please select at least one seat.');
    setDraft({
      category: 'movie',
      itemId: movie.id,
      itemTitle: movie.title,
      subtitle: `${showtime.format} · ${showtime.time}`,
      image: movie.poster,
      date,
      time: showtime.time,
      routeOrVenue: `${showtime.theatre}, ${showtime.city}`,
      seats,
      passengerCount: seats.length,
      unitPrice: showtime.price,
      subtotal,
      meta: { Theatre: showtime.theatre, City: showtime.city, Format: showtime.format, Screen: showtime.screen, Certificate: movie.certificate },
    });
    navigate('/checkout');
  };

  return (
    <div>
      <BookingPageHeader
        eyebrow="Now Showing"
        title={movie.title}
        subtitle={movie.tagline}
        icon={Film}
        image={movie.backdrop}
        tone="purple"
      />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-5"><BookingProgress current="select" /></div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link to="/movies" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-violet-600 dark:text-slate-300 dark:hover:text-violet-300">
            <ArrowLeft className="h-4 w-4" /> All movies
          </Link>
          <div className="flex items-center gap-2">
            <PreviewNotice />
            <FavouriteButton
              category="movie"
              itemId={movie.id}
              title={movie.title}
              subtitle={`${movie.genre.join(' · ')} · ${movie.rating}★`}
              image={movie.poster}
            />
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
          <div>
            <div className="glass overflow-hidden rounded-3xl p-3">
              <ImageWithFallback src={movie.poster} label={movie.title} alt={`${movie.title} poster`} className="aspect-[3/4] w-full rounded-2xl object-cover" />
              <div className="p-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-amber-400"><Star className="h-4 w-4 fill-amber-400" /> {movie.rating} / 10</span>
                  <span className="chip">{movie.certificate}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {movie.genre.map((g) => <span key={g} className="chip">{g}</span>)}
                </div>
                <div className="mt-4 space-y-2 border-t border-slate-200/70 pt-4 text-xs text-slate-600 dark:border-white/10 dark:text-slate-300">
                  <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-violet-500" /> {movie.duration}</p>
                  <p className="flex items-center gap-2"><Calendar className="h-4 w-4 text-violet-500" /> {formatDate(movie.releaseDate)}</p>
                  <p className="flex items-center gap-2"><Users className="h-4 w-4 text-violet-500" /> Dir. {movie.director}</p>
                  <p className="flex items-start gap-2"><Film className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" /> {movie.language.join(', ')}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="glass rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">About the film</h2>
                <button
                  type="button"
                  onClick={() => setTrailerOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/40 bg-violet-500/10 px-3 py-1.5 text-xs font-bold text-violet-700 transition hover:bg-violet-500/20 dark:text-violet-300"
                >
                  <Play className="h-3.5 w-3.5 fill-current" /> Watch trailer
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{movie.description}</p>
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400"><strong className="text-slate-700 dark:text-slate-200">Cast:</strong> {movie.cast.join(', ')}</p>
            </div>

            <div className="glass rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Select date &amp; showtime</h2>
                <span className="text-xs text-slate-500 dark:text-slate-400">Simulated availability</span>
              </div>
              <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                {dates.map((d, i) => (
                  <button
                    key={d}
                    onClick={() => { setDateIndex(i); setSeats([]); }}
                    className={`min-w-[84px] rounded-2xl border px-3 py-2.5 text-center transition ${
                      dateIndex === i
                        ? 'border-transparent bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-glow'
                        : 'border-slate-200 bg-white/60 text-slate-700 hover:border-violet-400 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300'
                    }`}
                  >
                    <span className="block text-[10px] font-semibold uppercase opacity-80">{i === 0 ? 'Today' : formatDate(d, { weekday: 'short' })}</span>
                    <span className="block text-sm font-bold">{formatDate(d, { day: 'numeric', month: 'short' })}</span>
                  </button>
                ))}
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {movie.showtimes.map((s) => {
                  const left = Math.max(0, 70 - s.bookedSeats.length);
                  const active = s.id === showtime.id;
                  return (
                    <button
                      key={s.id}
                      onClick={() => { setShowtimeId(s.id); setSeats([]); }}
                      className={`rounded-2xl border p-4 text-left transition ${
                        active
                          ? 'border-violet-500 bg-violet-500/10 ring-1 ring-violet-400/40'
                          : 'border-slate-200 bg-white/60 hover:border-violet-400 dark:border-white/10 dark:bg-white/[0.03]'
                      }`}
                    >
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white">{s.time}</p>
                      <p className="mt-1 flex items-center gap-1 truncate text-[11px] text-slate-500 dark:text-slate-400"><MapPin className="h-3 w-3 shrink-0" /> {s.city}</p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">{s.theatre}</p>
                      <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5 text-[11px] dark:border-white/10">
                        <span className="font-semibold text-violet-600 dark:text-violet-300">{s.format}</span>
                        <span className="font-bold text-slate-900 dark:text-white">{currency(s.price)}</span>
                      </div>
                      <p className="mt-1 text-[10px] text-emerald-600 dark:text-emerald-400">{left} seats left · simulated</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <SeatMap layout="cinema" bookedSeats={showtime.bookedSeats} selectedSeats={seats} onToggle={toggleSeat} pricePerSeat={showtime.price} />

            <div className="glass flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{showtime.theatre} · {showtime.format}</p>
                <p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{currency(subtotal)}</p>
                <p className="text-[11px] text-slate-400">{seats.length} seat{seats.length === 1 ? '' : 's'} × {currency(showtime.price)} · simulated price</p>
              </div>
              <Button size="lg" icon={<Ticket className="h-4 w-4" />} onClick={proceed} disabled={!seats.length}>
                Continue to checkout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {trailerOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-midnight-950/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`${movie.title} trailer`}
          onClick={() => setTrailerOpen(false)}
        >
          <div className="glass-strong relative w-full max-w-3xl overflow-hidden rounded-3xl p-4 shadow-2xl sm:p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">{movie.title} · Trailer</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Preview catalog · trailer availability depends on the rights holder</p>
              </div>
              <button type="button" onClick={() => setTrailerOpen(false)} aria-label="Close trailer" className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:border-violet-400 dark:border-white/10 dark:text-slate-300">
                <X className="h-4 w-4" />
              </button>
            </div>
            {movie.trailerUrl && /^https:\/\/(www\.)?(youtube-nocookie\.com|youtube\.com)\/embed\/[\w-]+/.test(movie.trailerUrl) ? (
              <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
                <iframe
                  src={movie.trailerUrl}
                  title={`${movie.title} official trailer`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            ) : (
              <div className="relative aspect-video overflow-hidden rounded-2xl">
                <ImageWithFallback src={movie.backdrop} label={movie.title} alt={`${movie.title} backdrop`} className="h-full w-full object-cover" />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-midnight-950/75 p-6 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-cyan-300 backdrop-blur"><Play className="h-6 w-6" /></span>
                  <p className="max-w-md text-sm font-bold text-white">No embedded trailer is attached to this preview listing yet.</p>
                  <p className="max-w-md text-xs text-slate-300">Authorised trailer embeds can be added to the movie catalog once rights and URLs are confirmed. You can search for public trailers externally:</p>
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${movie.title} official trailer`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl btn-gradient px-4 py-2 text-xs font-bold text-white"
                  >
                    Search trailers on YouTube <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
