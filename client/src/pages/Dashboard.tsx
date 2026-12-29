import { motion } from 'framer-motion';
import {
  ArrowRight, Bell, CalendarClock, CheckCircle2, Clock, Download, Heart,
  HelpCircle, History, LayoutGrid, MessageSquare, Plus, RotateCcw, Send, ShieldAlert, Ticket, Trash2,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookingProgress } from '../components/ui/BookingProgress';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ImageWithFallback } from '../components/ui/ImageWithFallback';
import { PreviewNotice } from '../components/ui/PreviewNotice';
import { Skeleton } from '../components/ui/Skeleton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useWorkspace } from '../context/WorkspaceContext';
import { api } from '../lib/api';
import { currency, formatDate } from '../lib/format';
import { downloadTicketPreview } from '../lib/ticketPreview';
import type { Booking, Category, Favourite, RecentViewItem, SupportTicket } from '../types';

type Tab = 'overview' | 'bookings' | 'favourites' | 'recent' | 'notifications' | 'support' | 'refunds';

const tabs: { id: Tab; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutGrid },
  { id: 'bookings', label: 'Bookings', icon: Ticket },
  { id: 'favourites', label: 'Favourites', icon: Heart },
  { id: 'recent', label: 'Recently viewed', icon: History },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'support', label: 'Support centre', icon: HelpCircle },
  { id: 'refunds', label: 'Cancellation & refunds', icon: RotateCcw },
];

function routeForItem(category: Category, itemId: string, meta?: Record<string, string>): string {
  if (category === 'movie') return `/movies/${itemId}`;
  if (category === 'event') return `/events/${itemId}`;
  if (category === 'flight' && meta?.from && meta?.to) {
    return `/flights?from=${encodeURIComponent(meta.from)}&to=${encodeURIComponent(meta.to)}`;
  }
  if (category === 'train' && meta?.from && meta?.to) {
    return `/trains?from=${encodeURIComponent(meta.from)}&to=${encodeURIComponent(meta.to)}`;
  }
  if (category === 'bus' && meta?.from && meta?.to) {
    return `/buses?from=${encodeURIComponent(meta.from)}&to=${encodeURIComponent(meta.to)}`;
  }
  return `/${category}s`;
}

export function Dashboard() {
  const { user } = useAuth();
  const { success, error } = useToast();
  const {
    favourites, recentlyViewed, notifications, supportTickets, unreadCount,
    loading: workspaceLoading, toggleFavourite, markNotificationRead,
    markAllNotificationsRead, refresh: refreshWorkspace,
  } = useWorkspace();
  const [params, setParams] = useSearchParams();
  const activeTab = (tabs.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'overview') as Tab;
  const setTab = (tab: Tab) => setParams(tab === 'overview' ? {} : { tab });

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [ticketForm, setTicketForm] = useState({
    subject: '', category: 'booking' as SupportTicket['category'], message: '', bookingReference: '',
  });
  const [submittingTicket, setSubmittingTicket] = useState(false);

  const loadBookings = async () => {
    setBookingsLoading(true);
    try {
      setBookings(await api.get<Booking[]>('bookings'));
    } catch (err) {
      error((err as Error).message);
    } finally {
      setBookingsLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
    refreshWorkspace();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const cancel = async (booking: Booking) => {
    if (!window.confirm(`Cancel booking ${booking.reference}?`)) return;
    setCancelling(booking.id);
    try {
      const updated = await api.post<Booking>(`bookings/${booking.id}/cancel`);
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      success('Preview booking cancelled. Refund status updated.');
      refreshWorkspace();
    } catch (err) {
      error((err as Error).message);
    } finally {
      setCancelling(null);
    }
  };

  const submitTicket = async (e: FormEvent) => {
    e.preventDefault();
    setSubmittingTicket(true);
    try {
      await api.post<SupportTicket>('dashboard/support/tickets', ticketForm);
      success('Support ticket created (preview mode — no live agent assigned).');
      setTicketForm({ subject: '', category: 'booking', message: '', bookingReference: '' });
      refreshWorkspace();
    } catch (err) {
      error((err as Error).message);
    } finally {
      setSubmittingTicket(false);
    }
  };

  const cancelledBookings = bookings.filter((b) => b.status === 'cancelled');

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-violet-300">
            <LayoutGrid className="h-3.5 w-3.5" /> Your TicketNova space
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Welcome back, {user?.name.split(' ')[0]}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Manage bookings, saved picks, notifications, refunds and support in one place.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/assistant"><Button variant="outline" icon={<SparkleIcon />}>Ask Nova</Button></Link>
          {user?.role === 'admin' && <Link to="/admin"><Button variant="outline" icon={<LayoutGrid className="h-4 w-4" />}>Admin</Button></Link>}
          <Link to="/profile"><Button icon={<ArrowRight className="h-4 w-4" />}>Edit profile</Button></Link>
        </div>
      </div>

      <PreviewNotice className="mb-6" />

      <div className="no-print mb-8 flex gap-1.5 overflow-x-auto rounded-2xl border border-slate-200/70 bg-white/60 p-1.5 dark:border-white/10 dark:bg-white/[0.04]">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
              activeTab === id
                ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-600 hover:bg-violet-500/10 hover:text-violet-600 dark:text-slate-300 dark:hover:text-violet-300'
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
            {id === 'notifications' && unreadCount > 0 && (
              <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] text-white">{unreadCount}</span>
            )}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Total bookings', value: bookings.length, icon: Ticket, tab: 'bookings' as Tab, tone: 'text-violet-400' },
              { label: 'Saved favourites', value: favourites.length, icon: Heart, tab: 'favourites' as Tab, tone: 'text-rose-400' },
              { label: 'Unread alerts', value: unreadCount, icon: Bell, tab: 'notifications' as Tab, tone: 'text-cyan-400' },
              { label: 'Support tickets', value: supportTickets.length, icon: MessageSquare, tab: 'support' as Tab, tone: 'text-amber-400' },
            ].map((s) => (
              <button key={s.label} onClick={() => setTab(s.tab)} className="glass group rounded-2xl p-5 text-left transition hover:border-violet-400/40 hover:-translate-y-0.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{s.label}</span>
                  <s.icon className={`h-5 w-5 ${s.tone}`} />
                </div>
                <p className="mt-3 text-3xl font-extrabold text-slate-900 dark:text-white">{s.value}</p>
                <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-violet-600 dark:text-violet-300">
                  View <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" />
                </p>
              </button>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="glass rounded-3xl p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><CalendarClock className="h-5 w-5 text-violet-400" /> Recent bookings</h2>
                <button onClick={() => setTab('bookings')} className="text-xs font-bold text-violet-600 dark:text-violet-300">View all →</button>
              </div>
              {bookingsLoading ? <Skeleton className="h-40 w-full rounded-2xl" /> : bookings.length === 0 ? (
                <EmptyState icon={Ticket} title="No bookings yet" description="Explore movies, flights, trains, buses or events to create a preview booking." />
              ) : (
                <div className="space-y-3">
                  {bookings.slice(0, 4).map((b) => (
                    <div key={b.id} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white/50 p-3 dark:border-white/10 dark:bg-white/[0.03]">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{b.itemTitle}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{b.reference} · {formatDate(b.date)}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${b.status === 'draft' ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : b.status === 'confirmed' ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/15 text-rose-500'}`}>{b.status === 'draft' ? 'Unpaid draft' : b.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="glass rounded-3xl p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><History className="h-5 w-5 text-cyan-400" /> Recently viewed</h2>
                <button onClick={() => setTab('recent')} className="text-xs font-bold text-violet-600 dark:text-violet-300">View all →</button>
              </div>
              {recentlyViewed.length === 0 ? (
                <EmptyState icon={History} title="Nothing here yet" description="Listings you open will appear here so you can pick up where you left off." />
              ) : (
                <div className="space-y-3">
                  {recentlyViewed.slice(0, 4).map((r) => (
                    <Link key={`${r.category}-${r.itemId}`} to={routeForItem(r.category, r.itemId)} className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/50 p-2.5 transition hover:border-violet-400/40 dark:border-white/10 dark:bg-white/[0.03]">
                      <ImageWithFallback src={r.image} label={r.title} tone="purple" alt="" className="h-11 w-11 shrink-0 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{r.title}</p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">{r.subtitle || r.category}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <BookingProgress current="ticket" />
          {bookingsLoading ? <Skeleton className="h-48 w-full rounded-3xl" /> : bookings.length === 0 ? (
            <EmptyState icon={Ticket} title="No bookings yet" description="Your preview bookings will appear here." />
          ) : bookings.map((b) => (
            <motion.div key={b.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-3xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  {b.image && <ImageWithFallback src={b.image} label={b.itemTitle} tone="purple" alt="" className="hidden h-16 w-16 shrink-0 rounded-2xl object-cover sm:block" />}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">{b.category}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${b.status === 'draft' ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : b.status === 'confirmed' ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/15 text-rose-500'}`}>{b.status === 'draft' ? 'Unpaid draft' : b.status}</span>
                    </div>
                    <h3 className="mt-2 text-base font-extrabold text-slate-900 dark:text-white">{b.itemTitle}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{b.reference} · {formatDate(b.date)} · {b.time} · {b.routeOrVenue}</p>
                    {b.seats.length > 0 && <p className="mt-1 text-xs font-semibold text-slate-600 dark:text-slate-300">Seats: {b.seats.join(', ')}</p>}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-extrabold text-violet-600 dark:text-cyan-300">{currency(b.total)}</p>
                  <p className="text-[10px] text-slate-400">{b.status === 'draft' ? 'Unpaid · indicative' : 'Preview amount'}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200/70 pt-4 dark:border-white/10">
                <Link to={`/confirmation/${b.reference}`} state={{ booking: b }}><Button variant="outline" size="sm" icon={<Ticket className="h-3.5 w-3.5" />}>{b.status === 'draft' ? 'View draft' : 'View preview'}</Button></Link>
                {b.status !== 'draft' && <Button variant="ghost" size="sm" icon={<Download className="h-3.5 w-3.5" />} onClick={() => downloadTicketPreview(b)}>Download preview</Button>}
                {b.status === 'confirmed' && <Button variant="danger" size="sm" disabled={cancelling === b.id} onClick={() => cancel(b)}>{cancelling === b.id ? 'Cancelling…' : 'Cancel booking'}</Button>}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {activeTab === 'favourites' && (
        <div>
          {workspaceLoading ? <Skeleton className="h-40 w-full rounded-3xl" /> : favourites.length === 0 ? (
            <EmptyState icon={Heart} title="No favourites saved" description="Tap the heart on any movie, event or listing to keep it handy." />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {favourites.map((f: Favourite) => (
                <div key={`${f.category}-${f.itemId}`} className="glass flex items-center gap-3 rounded-2xl p-3">
                  <ImageWithFallback src={f.image} label={f.title} tone="purple" alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-violet-500">{f.category}</span>
                    <Link to={routeForItem(f.category, f.itemId, f.meta)} className="block truncate text-sm font-bold text-slate-900 hover:text-violet-600 dark:text-white dark:hover:text-violet-300">{f.title}</Link>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">{f.subtitle}</p>
                  </div>
                  <button onClick={() => toggleFavourite(f).then(() => refreshWorkspace())} aria-label={`Remove ${f.title} from favourites`} className="rounded-xl p-2 text-rose-500 transition hover:bg-rose-500/10"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'recent' && (
        <div>
          {recentlyViewed.length === 0 ? (
            <EmptyState icon={History} title="No recently viewed listings" description="Open a movie, event or route to start your history." />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {recentlyViewed.map((r: RecentViewItem) => (
                <Link key={`${r.category}-${r.itemId}`} to={routeForItem(r.category, r.itemId)} className="glass flex items-center gap-3 rounded-2xl p-3 transition hover:border-violet-400/40">
                  <ImageWithFallback src={r.image} label={r.title} tone="cyan" alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-500">{r.category}</span>
                    <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{r.title}</p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">{r.subtitle || 'Open listing'}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'notifications' && (
        <div>
          <div className="mb-4 flex justify-end">
            <Button variant="outline" size="sm" disabled={unreadCount === 0} onClick={async () => { await markAllNotificationsRead(); success('All notifications marked as read.'); }}>Mark all read</Button>
          </div>
          {notifications.length === 0 ? (
            <EmptyState icon={Bell} title="You are all caught up" description="Booking updates and platform notices will appear here." />
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div key={n.id} className={`glass flex items-start gap-3 rounded-2xl p-4 ${n.read ? 'opacity-75' : 'border-violet-400/30'}`}>
                  <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${n.read ? 'bg-slate-400' : 'bg-violet-400'}`} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{n.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{n.body}</p>
                    <p className="mt-2 text-[10px] text-slate-400">{formatDate(n.createdAt)}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Link to={n.to} className="text-xs font-bold text-violet-600 dark:text-violet-300">Open</Link>
                    {!n.read && <button onClick={() => markNotificationRead(n.id)} className="text-xs font-semibold text-slate-500 hover:text-violet-500">Mark read</button>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'support' && (
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <form onSubmit={submitTicket} className="glass rounded-3xl p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><Plus className="h-5 w-5 text-violet-400" /> Open a support ticket</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Preview mode — tickets are stored locally and no live support agent is assigned.</p>
            <div className="mt-5 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300" htmlFor="ticket-subject">Subject</label>
                <input id="ticket-subject" required minLength={3} maxLength={140} value={ticketForm.subject} onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })} className="input" placeholder="e.g. Question about my preview booking" />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300" htmlFor="ticket-category">Category</label>
                  <select id="ticket-category" value={ticketForm.category} onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value as SupportTicket['category'] })} className="input">
                    <option value="booking">Booking</option><option value="payment">Payment</option>
                    <option value="refund">Refund</option><option value="technical">Technical</option><option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300" htmlFor="ticket-ref">Booking reference (optional)</label>
                  <input id="ticket-ref" maxLength={40} value={ticketForm.bookingReference} onChange={(e) => setTicketForm({ ...ticketForm, bookingReference: e.target.value })} className="input" placeholder="TN-XXX-…" />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300" htmlFor="ticket-message">Message</label>
                <textarea id="ticket-message" required minLength={10} maxLength={3000} rows={4} value={ticketForm.message} onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })} className="input resize-y" placeholder="Tell us what happened…" />
              </div>
              <Button type="submit" disabled={submittingTicket} icon={<Send className="h-4 w-4" />}>{submittingTicket ? 'Submitting…' : 'Submit ticket'}</Button>
            </div>
          </form>
          <div className="glass rounded-3xl p-5 sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><MessageSquare className="h-5 w-5 text-cyan-400" /> Your tickets</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Need immediate guidance? Visit the <Link to="/help" className="font-semibold text-violet-500 underline">Help Centre</Link>.</p>
            <div className="mt-5 space-y-3">
              {supportTickets.length === 0 ? <EmptyState icon={MessageSquare} title="No tickets yet" description="Your submitted support requests will be listed here." /> : supportTickets.map((t) => (
                <div key={t.id} className="rounded-2xl border border-slate-200/70 bg-white/50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-slate-900 dark:text-white">{t.subject}</p>
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-600 dark:text-amber-300">{t.status}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t.category} · {formatDate(t.createdAt)}{t.bookingReference ? ` · ${t.bookingReference}` : ''}</p>
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{t.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'refunds' && (
        <div className="space-y-4">
          <div className="glass flex items-start gap-3 rounded-2xl border border-amber-400/30 p-4">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
            <div className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              <p className="font-bold text-slate-900 dark:text-white">Simulated cancellation &amp; refund status</p>
              <p className="mt-1">No real money is collected or refunded in preview mode. The Cancellation and Refund Policy is marked <strong>DRAFT</strong> pending legal review. <Link to="/cancellation-refund" className="font-semibold text-violet-500 underline">Read the draft policy</Link>.</p>
            </div>
          </div>
          {cancelledBookings.length === 0 ? (
            <EmptyState icon={CheckCircle2} title="No cancellations" description="Cancelled preview bookings and their simulated refund status appear here." />
          ) : cancelledBookings.map((b) => (
            <div key={b.id} className="glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{b.itemTitle}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{b.reference} · {formatDate(b.date)}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="rounded-full bg-amber-500/15 px-3 py-1 text-[11px] font-bold text-amber-600 dark:text-amber-300"><Clock className="mr-1 inline h-3 w-3" /> Simulated refund · no charge made</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">{currency(b.total)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SparkleIcon() {
  return <span className="text-base leading-none">✨</span>;
}
