import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Copy,
  Download,
  MapPin,
  Printer,
  ShieldAlert,
  Ticket,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeTicket } from '../ui/QRCodeTicket';
import { useToast } from '../../context/ToastContext';
import { currency, formatDate } from '../../lib/format';
import { downloadTicketPreview } from '../../lib/ticketPreview';
import type { Booking } from '../../types';

interface Props {
  booking: Booking;
}

/** Reusable printable ticket preview — never represents a provider-confirmed ticket. */
export function DemoDigitalTicket({ booking }: Props) {
  const { success } = useToast();
  const [copied, setCopied] = useState(false);

  const copyReference = () => {
    navigator.clipboard?.writeText(booking.reference).catch(() => {});
    setCopied(true);
    success('Booking ID copied!');
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 220, damping: 22 }}
      className="space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 no-print">
        <h2 className="flex items-center gap-2 text-xl font-extrabold text-slate-900 dark:text-white">
          <Ticket className="h-6 w-6 text-violet-500" /> Preview booking summary
        </h2>
        <span className="rounded-full border border-amber-400/40 bg-amber-500/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
          Preview only · not a confirmed ticket
        </span>
      </div>

      <div
        className="print-ticket overflow-hidden rounded-3xl border border-violet-500/30 bg-midnight-950 text-white shadow-glow"
        style={{
          backgroundImage:
            'radial-gradient(circle at 85% 0%, rgba(139,92,246,0.35), transparent 45%), linear-gradient(160deg, #0B102B 0%, #050818 100%)',
        }}
      >
        <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-violet-700/40 via-purple-700/25 to-cyan-600/20 px-6 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
              <Ticket className="h-5 w-5 -rotate-12 text-cyan-200" />
            </span>
            <div>
              <p className="text-base font-extrabold tracking-tight">Ticket<span className="text-cyan-300">Nova</span></p>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-200">Preview Booking Pass</p>
            </div>
          </div>
          <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider">
            {booking.category}
          </span>
        </div>

        <div className="px-6 py-6 sm:px-8">
          <h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{booking.itemTitle}</h3>
          <p className="mt-1 text-sm text-violet-200">{booking.subtitle}</p>

          <div className="mt-6 grid gap-5 sm:grid-cols-[1fr_auto] sm:items-start">
            <div className="space-y-5">
              <div className="rounded-2xl border border-dashed border-violet-400/50 bg-violet-500/10 px-4 py-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-300">Booking ID / Reference</p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xl font-black tracking-wider text-cyan-300">{booking.reference}</span>
                  <button
                    type="button"
                    onClick={copyReference}
                    className="no-print rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
                    aria-label="Copy booking reference"
                  >
                    {copied ? <span className="text-[10px] font-bold text-emerald-400">Copied</span> : <Copy className="h-4 w-4" />}
                  </button>
                </div>
                <p className="mt-0.5 font-mono text-[10px] text-slate-400">Record ID: {booking.id}</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-2.5">
                  <CalendarDays className="mt-0.5 h-4 w-4 text-violet-300" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Date</p>
                    <p className="text-sm font-bold">{formatDate(booking.date)}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 text-cyan-300" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Time</p>
                    <p className="text-sm font-bold">{booking.time}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 sm:col-span-2">
                  <MapPin className="mt-0.5 h-4 w-4 text-violet-300" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Journey / Event venue</p>
                    <p className="text-sm font-bold">{booking.routeOrVenue}</p>
                  </div>
                </div>
              </div>

              {booking.seats.length > 0 && (
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Seat(s)</p>
                  <p className="mt-0.5 text-sm font-extrabold text-cyan-200">{booking.seats.join(', ')}</p>
                </div>
              )}

              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Passenger / attendee(s)</p>
                <ul className="mt-1 space-y-0.5 text-sm font-semibold text-slate-100">
                  {booking.passengers.map((p, i) => <li key={i}>{p.name}</li>)}
                </ul>
              </div>

              <div className="rounded-2xl border border-amber-400/25 bg-amber-500/[0.08] px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Indicative total</p>
                    <p className="text-2xl font-black text-cyan-300">{currency(booking.total)}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-[11px] font-extrabold text-amber-200 ring-1 ring-amber-400/30">
                    {booking.paymentStatus === 'paid' ? 'Paid (preview)' : 'Unpaid draft'}
                  </span>
                </div>
                <dl className="mt-3 space-y-1 border-t border-white/10 pt-2.5 text-[10px]">
                  <div className="flex flex-wrap justify-between gap-2"><dt className="text-slate-400">Payment status</dt><dd className="font-bold text-amber-300">{booking.paymentStatus === 'paid' ? 'Paid' : 'Unpaid — gateway not connected'}</dd></div>
                  <div className="flex flex-wrap justify-between gap-2"><dt className="text-slate-400">Preferred method</dt><dd className="text-slate-300">{booking.selectedPaymentOption || booking.paymentMethod || 'Not selected'}</dd></div>
                  <div className="flex flex-wrap justify-between gap-2"><dt className="text-slate-400">Booking status</dt><dd className="text-slate-300">{booking.status}</dd></div>
                </dl>
              </div>
            </div>

            <div className="flex flex-col items-center justify-center gap-2.5 border-t border-white/10 pt-5 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
              <QRCodeTicket
                value={`TICKETNOVA-PREVIEW|NON-PAYABLE|${booking.reference}|${booking.category}|${booking.total}`}
                size={132}
              />
              <p className="text-center text-[10px] font-medium text-slate-300">Preview QR · non-payable<br />Not valid for entry</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 border-t border-white/10 bg-white/[0.04] px-6 py-3 text-[10px] text-slate-400 sm:px-8">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-400" />
          <span>PREVIEW ONLY — Catalogue, fares, availability and QR are simulated. No payment gateway is connected and no genuine provider ticket was issued.</span>
        </div>
      </div>

      <div className="no-print flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-violet-700/30 transition hover:brightness-110"
        >
          <Printer className="h-4 w-4" /> Print preview
        </button>
        <button
          type="button"
          onClick={() => downloadTicketPreview(booking)}
          className="inline-flex items-center gap-2 rounded-2xl border border-violet-400/40 bg-violet-500/10 px-5 py-3 text-sm font-bold text-violet-200 transition hover:bg-violet-500/20"
        >
          <Download className="h-4 w-4" /> Download preview
        </button>
        <Link
          to="/my-bookings"
          className="inline-flex items-center gap-2 rounded-2xl border border-white/15 px-5 py-3 text-sm font-bold text-slate-300 transition hover:bg-white/10"
        >
          My bookings <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </motion.div>
  );
}
