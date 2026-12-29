import { Clock, Star, Ticket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { currency } from '../../lib/format';
import type { Movie } from '../../types';
import { FavouriteButton } from '../ui/FavouriteButton';
import { ImageWithFallback } from '../ui/ImageWithFallback';
import { TiltCard } from '../ui/TiltCard';

export function MovieCard({ movie }: { movie: Movie }) {
  return (
    <TiltCard>
      <Link to={`/movies/${movie.id}`} className="glass group block h-full overflow-hidden rounded-3xl p-3 transition hover:border-violet-400/40">
        <div className="relative aspect-[3/4] overflow-hidden rounded-2xl">
          <ImageWithFallback
            src={movie.poster}
            label={movie.title}
            tone="purple"
            alt={`${movie.title} poster`}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-midnight-950/90 via-transparent to-transparent" />
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-midnight-950/70 px-2.5 py-1 text-[11px] font-bold text-amber-300 backdrop-blur">
            <Star className="h-3 w-3 fill-amber-300" /> {movie.rating}
          </span>
          <span className="absolute right-14 top-3 rounded-full border border-white/20 bg-midnight-950/60 px-2 py-1 text-[10px] font-semibold text-white backdrop-blur">
            {movie.certificate}
          </span>
          <FavouriteButton
            category="movie"
            itemId={movie.id}
            title={movie.title}
            subtitle={`${movie.genre.join(' · ')} · ${movie.rating}★`}
            image={movie.poster}
            className="absolute right-3 top-3 !h-8 !w-8"
          />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white/90">
            <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {movie.duration}</span>
            <span className="font-bold text-cyan-300">From {currency(movie.priceFrom)}</span>
          </div>
        </div>
        <div className="p-3 pb-1">
          <h3 className="truncate text-base font-bold text-slate-900 transition group-hover:text-violet-600 dark:text-white dark:group-hover:text-violet-300">
            {movie.title}
          </h3>
          <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">{movie.genre.join(' · ')} · {movie.language[0]}</p>
          <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-3 dark:border-white/10">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              {movie.showtimes.length} showtimes today
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-violet-600 dark:text-violet-300">
              Book <Ticket className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
      </Link>
    </TiltCard>
  );
}
