import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Copy,
  FileText,
  Lock,
  MapPin,
  ShieldAlert,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { DemoDigitalTicket } from '../components/payment';
import { Button } from '../components/ui/Button';
import { Skeleton } from '../components/ui/Skeleton';
import { useToast } from '../context/ToastContext';
import { api } from '../lib/api';
import { currency, formatDate } from '../lib/format';
import type { Booking } from '../types';

export function Confirmation() {
  const { reference } = useParams();
  const location = useLocation();
  const { success, error } = useToast();
  const [booking, setBooking] = useState<Booking | null>((location.state as { booking?: Booking } | null)?.booking ?? null);
  const [loading, setLoading] = useState(!booking);

  useEffect(() => {
    if (booking || !reference) return;
    api.get<Booking>(`bookings/ref/${reference}`)
      .then(setBooking)
      .catch((e) => error((e as Error).message))
      .finally(() => setLoading(false));
  }, [reference, booking, error]);

  if (loading) return <div className="mx-auto max-w-3xl px-4 py-16"><Skeleton className="h-[520px] w-full rounded-3xl" /></div>;
  if (!booking) return <div className="mx-auto max-w-xl px-4 py-20 text-center"><h1 className="text-2xl font-bold">Booking not found</h1><Link to="/my-bookings" className="mt-4 inline-block text-violet-500 underline">View my bookings</Link></div>;

  // No payment gateway is connected. Unpaid drafts must never render a confirmed
  // QR ticket, printable entry pass or "paid" label.
  if (booking.status === 'draft' || booking.paymentStatus !== 'paid') {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-500/15 text-amber-500 ring-1 ring-amber-400/25">
            <Lock className="h-8 w-8" />
          </div>
          <h1 className="mt-5 text-center text-3xl font-extrabold text-slate-900 dark:text-white">Unpaid booking draft</h1>
          <p className="mx-auto mt-2 max-w-lg text-center text-sm text-slate-500 dark:text-slate-400">
            Payment gateway integration coming soon. No charge was made and no confirmed ticket has been issued.
          </p>
        </motion.div>

        <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="glass-strong overflow-hidden rounded-3xl" data-testid="unpaid-draft-detail">
          <div className="bg-gradient-to-r from-violet-700 via-blue-700 to-cyan-600 px-6 py-6 text-white sm:px-8">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15"><FileText className="h-5 w-5" /></span>
              <div>
                <p className="text-base font-extrabold tracking-tight">Ticket<span className="text-cyan-200">Nova</span></p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/75">Unpaid Draft · Not a ticket</p>
              </div>
            </div>
            <h2 className="mt-5 text-2xl font-extrabold">{booking.itemTitle}</h2>
            <p className="mt-1 text-sm text-white/85">{booking.subtitle}</p>
          </div>

          <div className="space-y-5 p-6 sm:p-8">
            <div className="rounded-2xl border border-dashed border-violet-400/40 bg-violet-500/5 px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">Draft reference</p>
              <div className="mt-1 flex items-center gap-2">
                <span className="font-mono text-xl font-extrabold tracking-wider text-violet-700 dark:text-cyan-300">{booking.reference}</span>
                <button
                  onClick={() => { navigator.clipboard?.writeText(booking.reference).catch(() => {}); success('Reference copied!'); }}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-violet-500/10 hover:text-violet-500"
                  aria-label="Copy booking reference"
                >
                  <Copy className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-start gap-2.5"><CalendarDays className="mt-0.5 h-4 w-4 text-violet-500" /><div><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Date</p><p className="text-sm font-semibold text-slate-900 dark:text-white">{formatDate(booking.date)}</p></div></div>
              <div className="flex items-start gap-2.5"><Clock className="mt-0.5 h-4 w-4 text-cyan-500" /><div><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Time</p><p className="text-sm font-semibold text-slate-900 dark:text-white">{booking.time}</p></div></div>
              <div className="flex items-start gap-2.5 sm:col-span-2"><MapPin className="mt-0.5 h-4 w-4 text-violet-500" /><div><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Venue / Route</p><p className="text-sm font-semibold text-slate-900 dark:text-white">{booking.routeOrVenue}</p></div></div>
            </div>

            {booking.seats.length > 0 && (
              <div><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Seat(s)</p><p className="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-white">{booking.seats.join(', ')}</p></div>
            )}

            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Passenger / attendee(s)</p>
              <ul className="mt-1 space-y-0.5 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {booking.passengers.map((p, i) => <li key={i}>{p.name}</li>)}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-4 dark:border-white/10">
              <div><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Indicative total payable</p><p className="text-xl font-extrabold text-violet-600 dark:text-cyan-300">{currency(booking.total)}</p></div>
              <div className="text-right">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-600 dark:text-amber-400">Unpaid draft</span>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Preferred: {booking.selectedPaymentOption || booking.paymentMethod}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 border-t border-slate-200/70 bg-amber-500/[0.06] px-6 py-3 text-[11px] text-amber-800 sm:px-8 dark:border-white/10 dark:text-amber-300">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0" /> This is not an entry pass. Payment gateway integration coming soon — no payment was taken, no QR ticket was generated and no provider reservation was made.
          </div>
        </motion.div>

        <div className="no-print mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link to="/my-bookings?tab=draft"><Button icon={<ArrowRight className="h-4 w-4" />}>My unpaid drafts</Button></Link>
          <Link to="/"><Button variant="outline">Explore TicketNova</Button></Link>
        </div>
      </div>
    );
  }

  // Legacy preview-only record from an earlier build — explicitly labelled as a preview.
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <DemoDigitalTicket booking={booking} />
    </div>
  );
}
