import { ArrowLeft, CalendarDays, Check, Clock, MapPin, Minus, Plus, Star, Ticket, User } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useEffect } from 'react';
import { BookingPageHeader } from '../components/ui/BookingPageHeader';
import { BookingProgress } from '../components/ui/BookingProgress';
import { Button } from '../components/ui/Button';
import { FavouriteButton } from '../components/ui/FavouriteButton';
import { ImageWithFallback } from '../components/ui/ImageWithFallback';
import { PreviewNotice } from '../components/ui/PreviewNotice';
import { Skeleton } from '../components/ui/Skeleton';
import { useBookingDraft } from '../context/BookingContext';
import { useCatalog } from '../context/CatalogContext';
import { useToast } from '../context/ToastContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { currency, formatDate } from '../lib/format';

export function EventDetail() {
  const { id } = useParams();
  const { catalog, loading } = useCatalog();
  const { setDraft } = useBookingDraft();
  const { error } = useToast();
  const { recordView } = useWorkspace();
  const navigate = useNavigate();
  const event = catalog?.events.find((e) => e.id === id);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  useEffect(() => {
    if (event) recordView('event', event.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event?.id]);

  if (loading) return <div className="mx-auto max-w-6xl space-y-5 px-4 py-12"><Skeleton className="h-72 w-full rounded-3xl" /><Skeleton className="h-80 w-full rounded-3xl" /></div>;
  if (!event) return <div className="mx-auto max-w-3xl px-4 py-20 text-center"><h1 className="text-2xl font-bold">Event not found</h1><Link to="/events" className="mt-4 inline-block text-violet-500 underline">Back to events</Link></div>;

  const change = (tierId: string, max: number, delta: number) =>
    setQuantities((prev) => ({ ...prev, [tierId]: Math.min(max, Math.max(0, (prev[tierId] || 0) + delta)) }));

  const breakdown = event.ticketTiers
    .filter((t) => (quantities[t.id] || 0) > 0)
    .map((t) => ({ name: t.name, quantity: quantities[t.id], price: t.price }));
  const count = breakdown.reduce((s, b) => s + b.quantity, 0);
  const subtotal = breakdown.reduce((s, b) => s + b.quantity * b.price, 0);

  const proceed = () => {
    if (!count) return error('Select at least one ticket to continue.');
    setDraft({
      category: 'event',
      itemId: event.id,
      itemTitle: event.title,
      subtitle: breakdown.map((b) => `${b.name} × ${b.quantity}`).join(' · '),
      image: event.image,
      date: event.date,
      time: event.time,
      routeOrVenue: `${event.venue}, ${event.city}`,
      seats: [],
      tierBreakdown: breakdown,
      passengerCount: count,
      unitPrice: Math.round(subtotal / count),
      subtotal,
      meta: {
        'Event type': event.category,
        Organizer: event.organizer,
        Venue: `${event.venue}, ${event.city}`,
        'Ticket tiers': breakdown.map((b) => `${b.name} × ${b.quantity}`).join(', '),
      },
    });
    navigate('/checkout');
  };

  return (
    <div>
      <BookingPageHeader
        eyebrow={event.category}
        title={event.title}
        subtitle={`${event.venue}, ${event.city} · ${formatDate(event.date)} · ${event.time}`}
        icon={CalendarDays}
        image={event.image}
        tone="pink"
      />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-5"><BookingProgress current="select" /></div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link to="/events" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 transition hover:text-violet-600 dark:text-slate-300 dark:hover:text-violet-300">
            <ArrowLeft className="h-4 w-4" /> All events
          </Link>
          <div className="flex items-center gap-2">
            <PreviewNotice />
            <FavouriteButton
              category="event"
              itemId={event.id}
              title={event.title}
              subtitle={`${event.city} · ${event.venue}`}
              image={event.image}
            />
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-6">
            <div className="glass overflow-hidden rounded-3xl p-3">
              <div className="relative aspect-[16/9] overflow-hidden rounded-2xl">
                <ImageWithFallback src={event.image} label={event.title} tone="pink" alt={event.title} className="h-full w-full object-cover" />
                <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-midnight-950/70 px-3 py-1 text-xs font-bold text-amber-300 backdrop-blur">
                  <Star className="h-3.5 w-3.5 fill-amber-300" /> {event.rating}
                </span>
              </div>
              <div className="p-4">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">About this event</h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{event.description}</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200/70 p-4 dark:border-white/10">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300"><CalendarDays className="h-4 w-4" /> Date &amp; time</p>
                    <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">{formatDate(event.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400"><Clock className="h-3.5 w-3.5" /> {event.time}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/70 p-4 dark:border-white/10">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300"><MapPin className="h-4 w-4" /> Venue</p>
                    <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">{event.venue}</p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{event.city} · Organised by {event.organizer}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">{event.tags.map((t) => <span key={t} className="chip">{t}</span>)}</div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="glass rounded-3xl p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Select tickets</h2>
                <span className="text-[11px] text-slate-400">Simulated availability</span>
              </div>
              <div className="mt-5 space-y-3">
                {event.ticketTiers.map((tier) => {
                  const q = quantities[tier.id] || 0;
                  return (
                    <div key={tier.id} className={`rounded-2xl border p-4 transition ${q > 0 ? 'border-violet-500 bg-violet-500/5' : 'border-slate-200/80 dark:border-white/10'}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-extrabold text-slate-900 dark:text-white">{tier.name}</p>
                          <p className="mt-1 text-lg font-extrabold text-violet-600 dark:text-cyan-300">{currency(tier.price)}</p>
                          <p className="text-[10px] text-emerald-600 dark:text-emerald-400">{tier.available} tickets left · simulated</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button type="button" onClick={() => change(tier.id, Math.min(10, tier.available), -1)} disabled={q === 0} className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700 disabled:opacity-40 dark:border-white/15 dark:text-white" aria-label={`Decrease ${tier.name} tickets`}><Minus className="h-3.5 w-3.5" /></button>
                          <span className="w-6 text-center text-sm font-bold text-slate-900 dark:text-white">{q}</span>
                          <button type="button" onClick={() => change(tier.id, Math.min(10, tier.available), 1)} disabled={q >= Math.min(10, tier.available)} className="flex h-8 w-8 items-center justify-center rounded-lg border border-violet-500/40 bg-violet-500/10 text-violet-600 disabled:opacity-40 dark:text-violet-300" aria-label={`Increase ${tier.name} tickets`}><Plus className="h-3.5 w-3.5" /></button>
                        </div>
                      </div>
                      <ul className="mt-3 space-y-1 border-t border-slate-200/70 pt-2.5 dark:border-white/10">
                        {tier.perks.map((p) => <li key={p} className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400"><Check className="h-3 w-3 text-emerald-500" /> {p}</li>)}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="glass rounded-3xl p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 dark:text-slate-400">Tickets selected</span>
                <span className="font-bold text-slate-900 dark:text-white">{count}</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">Subtotal</span>
                <span className="text-2xl font-extrabold text-violet-600 dark:text-cyan-300">{currency(subtotal)}</span>
              </div>
              <Button size="lg" fullWidth className="mt-4" icon={<Ticket className="h-4 w-4" />} disabled={!count} onClick={proceed}>
                Continue to checkout
              </Button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-400"><User className="h-3 w-3" /> Attendee details collected at the next step · unpaid draft only — payment gateway coming soon</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
