import { CalendarDays, FileText, Lock, MapPin, Printer, QrCode, Search, Ticket, Trash2, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { DownloadTicketButton } from '../components/ui/DownloadTicketButton';
import { EmptyState } from '../components/ui/EmptyState';
import { ImageWithFallback } from '../components/ui/ImageWithFallback';
import { PreviewNotice } from '../components/ui/PreviewNotice';
import { Modal } from '../components/ui/Modal';
import { QRCodeTicket } from '../components/ui/QRCodeTicket';
import { ListSkeleton } from '../components/ui/Skeleton';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { currency, formatDate, formatDateTime } from '../lib/format';
import type { Booking } from '../types';

type Tab = 'all' | 'draft' | 'confirmed' | 'cancelled';

export function MyBookings() {
  const { success, error } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>(() => {
    const t = searchParams.get('tab');
    return t === 'draft' || t === 'confirmed' || t === 'cancelled' ? t : 'all';
  });
  const [query, setQuery] = useState('');
  const [qrBooking, setQrBooking] = useState<Booking | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Booking | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setBookings(await api.get<Booking[]>('bookings'));
    } catch (e) {
      error((e as Error).message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { void load(); }, []);

  const filtered = bookings.filter((b) => {
    if (tab !== 'all' && b.status !== tab) return false;
    const q = query.trim().toLowerCase();
    return !q || [b.reference, b.itemTitle, b.routeOrVenue, b.category].join(' ').toLowerCase().includes(q);
  });

  const cancel = async () => {
    if (!cancelTarget) return;
    setBusy(true);
    try {
      const updated = await api.post<Booking>(`bookings/${cancelTarget.id}/cancel`);
      setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      success(`Booking ${updated.reference} cancelled.`);
      setCancelTarget(null);
    } catch (e) {
      error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const deleteDraft = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await api.delete(`bookings/${deleteTarget.id}/draft`);
      setBookings((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      success(`Unpaid draft ${deleteTarget.reference} removed.`);
      setDeleteTarget(null);
    } catch (e) {
      error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 dark:text-violet-300">Your journey</p>
          <h1 className="section-title mt-1">My Bookings</h1>
          <p className="section-subtitle">Review unpaid drafts and preview passes. No payment gateway is connected yet.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/dashboard" className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-violet-500 dark:border-white/15 dark:text-slate-200">Dashboard</Link>
          <Link to="/" className="btn-gradient rounded-xl px-5 py-2.5 text-sm font-semibold text-white">Book something new</Link>
        </div>
      </div>

      <div className="glass mb-6 flex flex-wrap items-center gap-2 rounded-2xl border border-violet-400/25 bg-violet-500/[0.06] px-4 py-3 text-xs font-medium text-violet-800 dark:text-violet-200">
        <Lock className="h-4 w-4 shrink-0" />
        <span>Payment gateway integration coming soon. Saved selections are unpaid drafts — not confirmed tickets.</span>
      </div>
      <PreviewNotice className="mb-6" />

      <div className="glass mb-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl p-4">
        <div className="inline-flex flex-wrap rounded-xl border border-slate-200 bg-slate-100/70 p-1 dark:border-white/10 dark:bg-white/[0.04]">
          {(['all', 'draft', 'confirmed', 'cancelled'] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-3.5 py-2 text-xs font-bold capitalize transition ${tab === t ? 'btn-gradient text-white' : 'text-slate-600 dark:text-slate-300'}`}>
              {t === 'draft' ? 'Unpaid drafts' : t} ({bookings.filter((b) => b.status === t).length})
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input aria-label="Search bookings" className="input !py-2 pl-10 text-xs" placeholder="Reference, title, route..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      {loading ? <ListSkeleton count={4} /> : filtered.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title={bookings.length ? 'No bookings match your search' : 'No bookings yet'}
          description={bookings.length ? 'Try another keyword or status filter.' : 'Explore movies, flights, trains, buses or events and save an unpaid booking draft at checkout.'}
          action={<Link to="/"><Button>Start exploring</Button></Link>}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((b) => {
            const isDraft = b.status === 'draft';
            return (
              <div key={b.id} className={`glass overflow-hidden rounded-3xl transition hover:border-violet-400/30 ${b.status === 'cancelled' ? 'opacity-75' : ''}`} data-testid={`booking-${b.status}`}>
                <div className="flex flex-wrap gap-4 p-4 sm:p-5">
                  <ImageWithFallback src={b.image} label={b.itemTitle} alt={b.itemTitle} className="h-28 w-28 shrink-0 rounded-2xl object-cover sm:h-32 sm:w-32" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-violet-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">{b.category}</span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${isDraft ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : b.status === 'confirmed' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'}`}>{isDraft ? 'Unpaid draft' : b.status}</span>
                      </div>
                      <span className="font-mono text-xs font-bold text-slate-500 dark:text-slate-400">{b.reference}</span>
                    </div>
                    <h3 className="mt-2 truncate text-lg font-extrabold text-slate-900 dark:text-white">{b.itemTitle}</h3>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">{b.subtitle}</p>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-violet-500" /> {formatDate(b.date)} · {b.time}</span>
                      <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-cyan-500" /> {b.routeOrVenue}</span>
                      {b.seats.length > 0 && <span className="font-semibold">Seats: {b.seats.join(', ')}</span>}
                    </div>
                    <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-slate-200/70 pt-3 dark:border-white/10">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-slate-400">Saved {formatDateTime(b.createdAt)}</p>
                        <p className="text-lg font-extrabold text-violet-600 dark:text-cyan-300">{currency(b.total)} <span className="text-[10px] font-normal text-slate-400">{isDraft ? '(unpaid)' : '(preview)'}</span></p>
                        {isDraft && <p className="text-[10px] text-slate-500 dark:text-slate-400">Preferred: {b.selectedPaymentOption || b.paymentMethod}</p>}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {isDraft ? (
                          <>
                            <Button size="sm" variant="outline" icon={<FileText className="h-3.5 w-3.5" />} onClick={() => navigate(`/confirmation/${b.reference}`, { state: { booking: b } })}>View draft</Button>
                            <Button size="sm" variant="ghost" className="!text-rose-600 dark:!text-rose-400" icon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => setDeleteTarget(b)}>Remove</Button>
                          </>
                        ) : (
                          <>
                            <Button size="sm" variant="outline" icon={<QrCode className="h-3.5 w-3.5" />} onClick={() => setQrBooking(b)}>QR ticket</Button>
                            <DownloadTicketButton booking={b} label="Download preview" />
                            <Button size="sm" variant="secondary" icon={<Printer className="h-3.5 w-3.5" />} onClick={() => navigate(`/confirmation/${b.reference}`, { state: { booking: b } })}>View / Print</Button>
                            {b.status === 'confirmed' && <Button size="sm" variant="ghost" className="!text-rose-600 dark:!text-rose-400" icon={<XCircle className="h-3.5 w-3.5" />} onClick={() => setCancelTarget(b)}>Cancel</Button>}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={!!qrBooking} onClose={() => setQrBooking(null)} title="Digital QR Ticket" maxWidth="max-w-md">
        {qrBooking && (
          <div className="space-y-4 text-center">
            <p className="text-sm font-bold text-slate-900 dark:text-white">{qrBooking.itemTitle}</p>
            <p className="font-mono text-sm font-bold text-violet-600 dark:text-cyan-300">{qrBooking.reference}</p>
            <div className="flex justify-center"><QRCodeTicket value={`TICKETNOVA-PREVIEW|NON-PAYABLE|${qrBooking.reference}|${qrBooking.category}|${qrBooking.itemTitle}|${qrBooking.total}`} size={180} /></div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Preview QR only — not valid for entry and not a provider-confirmed ticket.</p>
            <Button fullWidth icon={<Printer className="h-4 w-4" />} onClick={() => { const b = qrBooking; setQrBooking(null); navigate(`/confirmation/${b.reference}`, { state: { booking: b } }); }}>Open printable preview</Button>
          </div>
        )}
      </Modal>

      <Modal open={!!cancelTarget} onClose={() => setCancelTarget(null)} title="Cancel this booking?" maxWidth="max-w-md">
        {cancelTarget && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              You are about to cancel <strong>{cancelTarget.itemTitle}</strong> (<span className="font-mono">{cancelTarget.reference}</span>). This frees up your preview seats.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCancelTarget(null)}>Keep booking</Button>
              <Button variant="danger" loading={busy} onClick={cancel}>Yes, cancel</Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Remove unpaid draft?" maxWidth="max-w-md">
        {deleteTarget && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Remove <strong>{deleteTarget.itemTitle}</strong> (<span className="font-mono">{deleteTarget.reference}</span>) from your unpaid drafts? No payment was made and no ticket will be affected.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeleteTarget(null)}>Keep draft</Button>
              <Button variant="danger" loading={busy} onClick={deleteDraft}>Remove draft</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
