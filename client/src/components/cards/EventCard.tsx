import { CalendarDays, MapPin, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { currency, formatDate } from '../../lib/format';
import type { EventItem } from '../../types';
import { FavouriteButton } from '../ui/FavouriteButton';
import { ImageWithFallback } from '../ui/ImageWithFallback';
import { TiltCard } from '../ui/TiltCard';

export function EventCard({ event }: { event: EventItem }) {
  return (
    <TiltCard>
      <Link to={`/events/${event.id}`} className="glass group block h-full overflow-hidden rounded-3xl p-3 transition hover:border-cyan-400/40">
        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
          <ImageWithFallback src={event.image} label={event.title} tone="cyan" alt={event.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-midnight-950/85 via-transparent to-transparent" />
          <span className="absolute left-3 top-3 rounded-full bg-violet-600/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
            {event.category}
          </span>
          <span className="absolute right-14 top-3 inline-flex items-center gap-1 rounded-full bg-midnight-950/70 px-2 py-1 text-[11px] font-bold text-amber-300">
            <Star className="h-3 w-3 fill-amber-300" /> {event.rating}
          </span>
          <FavouriteButton
            category="event"
            itemId={event.id}
            title={event.title}
            subtitle={`${event.city} · ${event.venue}`}
            image={event.image}
            className="absolute right-3 top-3 !h-8 !w-8"
          />
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-xs font-semibold text-white">
            <CalendarDays className="h-3.5 w-3.5 text-cyan-300" /> {formatDate(event.date, { day: 'numeric', month: 'short' })} · {event.time}
          </div>
        </div>
        <div className="p-3 pb-1">
          <h3 className="truncate text-base font-bold text-slate-900 transition group-hover:text-violet-600 dark:text-white dark:group-hover:text-violet-300">{event.title}</h3>
          <p className="mt-1 flex items-center gap-1 truncate text-xs text-slate-500 dark:text-slate-400">
            <MapPin className="h-3.5 w-3.5 shrink-0" /> {event.venue}, {event.city}
          </p>
          <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-3 dark:border-white/10">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">Tickets from</span>
            <span className="text-sm font-extrabold text-violet-600 dark:text-cyan-300">
              {currency(Math.min(...event.ticketTiers.map((t) => t.price)))}
            </span>
          </div>
        </div>
      </Link>
    </TiltCard>
  );
}
