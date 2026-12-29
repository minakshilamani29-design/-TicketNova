import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  ClipboardList,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { ImageWithFallback } from '../ui/ImageWithFallback';
import { Button } from '../ui/Button';
import { formatDate } from '../../lib/format';
import { CheckoutPriceBreakdown } from './CheckoutPriceBreakdown';
import { PaymentMethodIcon } from './PaymentMethodIcons';
import { DEMO_CHECKOUT_LABEL, LIVE_PAYMENTS_NOTICE } from './paymentMethods';
import type { CheckoutQuote } from './checkoutQuote';
import type { PaymentMethodSelection } from './paymentMethods';
import type { BookingDraft, Passenger } from '../../types';

interface Props {
  draft: BookingDraft;
  passengers: Passenger[];
  selection: PaymentMethodSelection;
  quote: CheckoutQuote;
  couponCode?: string;
  onBack: () => void;
  onContinue: () => void;
}

/** Dedicated order review screen before the clearly labelled demo checkout. */
export function OrderReview({
  draft, passengers, selection, quote, couponCode, onBack, onContinue,
}: Props) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.section
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="glass rounded-3xl p-6 sm:p-8"
      data-testid="order-review"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
            <ClipboardList className="h-5 w-5 text-violet-500" /> Order review
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Review your booking and selected method before entering the demo checkout.
          </p>
        </div>
        <span className="rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          {LIVE_PAYMENTS_NOTICE}
        </span>
      </div>

      <div className="mt-6 flex flex-col gap-4 border-b border-slate-200/80 pb-6 dark:border-white/10 sm:flex-row">
        <ImageWithFallback src={draft.image} label={draft.itemTitle} alt={draft.itemTitle} className="h-24 w-24 shrink-0 rounded-2xl object-cover" />
        <div className="min-w-0 flex-1 space-y-2">
          <p className="text-lg font-extrabold text-slate-900 dark:text-white">{draft.itemTitle}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{draft.subtitle}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-3.5 w-3.5 text-violet-500" /> {formatDate(draft.date)} · {draft.time}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-cyan-500" /> {draft.routeOrVenue}</span>
          </div>
          {draft.seats.length > 0 && (
            <p className="text-xs"><span className="text-slate-400">Seats: </span><strong className="text-slate-900 dark:text-white">{draft.seats.join(', ')}</strong></p>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.02]">
          <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Users className="h-4 w-4 text-violet-500" /> Passenger / attendee details
          </h3>
          <ul className="mt-3 space-y-2.5 text-sm">
            {passengers.map((p, i) => (
              <li key={i} className="rounded-xl bg-white/80 px-3 py-2 dark:bg-white/[0.04]">
                <p className="font-bold text-slate-900 dark:text-white">{p.name} <span className="text-[10px] font-medium text-slate-400">#{i + 1}</span></p>
                {(p.email || p.phone) && (
                  <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{[p.email, p.phone].filter(Boolean).join(' · ')}</p>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-violet-400/25 bg-violet-500/[0.06] p-4">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-violet-700 dark:text-violet-300">
            Selected payment method
          </h3>
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-white/80 px-3 py-3 dark:bg-white/[0.04]">
            <PaymentMethodIcon icon={selection.icon} size="md" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-slate-900 dark:text-white">{selection.label}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{selection.groupLabel} · demo selection only</p>
            </div>
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[9px] font-extrabold uppercase text-amber-700 dark:text-amber-300">No charge</span>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
            No card numbers, CVV, UPI PINs or banking credentials are collected.
          </p>
        </div>
      </div>

      <div className="mt-6">
        <CheckoutPriceBreakdown quote={quote} passengerCount={draft.passengerCount} />
        {couponCode && <p className="mt-2 text-right text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">Coupon applied: {couponCode}</p>}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-5 dark:border-white/10">
        <Button type="button" variant="ghost" icon={<ArrowLeft className="h-4 w-4" />} onClick={onBack}>
          Back to method
        </Button>
        <Button type="button" icon={<ArrowRight className="h-4 w-4" />} onClick={onContinue}>
          Continue to {DEMO_CHECKOUT_LABEL}
        </Button>
      </div>
    </motion.section>
  );
}
