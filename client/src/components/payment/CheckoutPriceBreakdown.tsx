import { motion, useReducedMotion } from 'framer-motion';
import { ReceiptText, ShieldCheck } from 'lucide-react';
import { currency } from '../../lib/format';
import type { CheckoutQuote } from './checkoutQuote';

interface Props {
  quote: CheckoutQuote;
  passengerCount?: number;
  compact?: boolean;
}

/** Transparent ticket price, convenience fee and total amount breakdown. */
export function CheckoutPriceBreakdown({ quote, passengerCount = 1, compact = false }: Props) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`rounded-2xl border border-slate-200/80 bg-white/70 dark:border-white/10 dark:bg-white/[0.03] ${compact ? 'p-3.5' : 'p-5'}`}
      data-testid="checkout-price-breakdown"
    >
      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        <ReceiptText className="h-4 w-4 text-violet-500" /> Price breakdown
      </div>
      <dl className={`${compact ? 'mt-3' : 'mt-4'} space-y-2.5 text-sm`}>
        <div className="flex items-center justify-between gap-3">
          <dt className="text-slate-600 dark:text-slate-300">
            Ticket price <span className="text-xs text-slate-400">({passengerCount} item{passengerCount > 1 ? 's' : ''})</span>
          </dt>
          <dd className="font-bold text-slate-900 dark:text-white">{currency(quote.ticketPrice)}</dd>
        </div>
        {quote.discount > 0 && (
          <div className="flex items-center justify-between gap-3 text-emerald-600 dark:text-emerald-400">
            <dt>Coupon discount</dt>
            <dd className="font-bold">− {currency(quote.discount)}</dd>
          </div>
        )}
        <div className="flex items-center justify-between gap-3">
          <dt className="text-slate-600 dark:text-slate-300">Convenience fee</dt>
          <dd className="font-bold text-emerald-600 dark:text-emerald-400">
            {currency(quote.convenienceFee)} <span className="text-[10px] font-semibold">(preview)</span>
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-slate-200/80 pt-3 dark:border-white/10">
          <dt className="text-base font-extrabold text-slate-900 dark:text-white">Total amount</dt>
          <dd className="text-xl font-black text-violet-600 dark:text-cyan-300" data-testid="checkout-total-amount">
            {currency(quote.totalAmount)}
          </dd>
        </div>
      </dl>
      <p className="mt-3 flex items-center gap-1.5 text-[10px] font-medium text-slate-400">
        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
        Indicative preview total · no charge is made.
      </p>
    </motion.div>
  );
}
