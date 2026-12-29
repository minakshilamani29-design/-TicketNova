import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Ban,
  Clock3,
  FileText,
  FlaskConical,
  LockKeyhole,
  QrCode,
  ShieldAlert,
  WalletCards,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { currency } from '../../lib/format';
import { CheckoutPriceBreakdown } from './CheckoutPriceBreakdown';
import { PaymentMethodIcon } from './PaymentMethodIcons';
import { DEMO_CHECKOUT_LABEL, LIVE_PAYMENTS_NOTICE, PAYMENT_GATEWAY_NOTICE } from './paymentMethods';
import type { DemoCheckoutPreview } from './checkoutQuote';
import type { PaymentMethodSelection } from './paymentMethods';

interface Props {
  preview: DemoCheckoutPreview;
  selection: PaymentMethodSelection;
  passengerCount: number;
  canSaveDraft: boolean;
  disabledReason?: string;
  savingDraft?: boolean;
  onBack: () => void;
  onSaveDraft: () => void;
}

/** Clearly labelled demo checkout: interface testing only, zero money movement. */
export function DemoCheckout({
  preview, selection, passengerCount, canSaveDraft, disabledReason,
  savingDraft = false, onBack, onSaveDraft,
}: Props) {
  const reduceMotion = useReducedMotion();
  const protections = [
    { icon: LockKeyhole, text: 'No card number, CVV, UPI PIN or banking credential fields' },
    { icon: QrCode, text: 'No payment QR code is generated or scanned' },
    { icon: Ban, text: 'No money is collected and no payment is marked successful' },
    { icon: FileText, text: 'Saving creates an unpaid draft — never a confirmed ticket' },
  ];

  return (
    <motion.section
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="glass-strong rounded-3xl border border-amber-400/30 p-6 sm:p-8"
      data-testid="demo-checkout"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/80 pb-5 dark:border-white/10">
        <div className="flex items-start gap-3.5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-500/20">
            <FlaskConical className="h-6 w-6" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{DEMO_CHECKOUT_LABEL}</h2>
              <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Demo · no money moved
              </span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              This screen lets you test the checkout interface and payment method selection safely.
              <strong className="font-bold"> {LIVE_PAYMENTS_NOTICE}.</strong> {PAYMENT_GATEWAY_NOTICE}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-violet-700 dark:text-violet-300">
          <Clock3 className="h-3.5 w-3.5" /> {LIVE_PAYMENTS_NOTICE}
        </span>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <WalletCards className="h-4 w-4 text-violet-500" /> Demo order summary
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-xl bg-slate-50/80 p-3 dark:bg-white/[0.04]">
              <PaymentMethodIcon icon={selection.icon} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-extrabold text-slate-900 dark:text-white">{selection.label}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">{selection.groupLabel} · preview selection</p>
              </div>
            </div>
            <dl className="mt-3 space-y-1.5 text-[11px]">
              <div className="flex justify-between gap-3"><dt className="text-slate-400">Order status</dt><dd className="font-bold text-amber-600 dark:text-amber-400">Demo preview · unpaid</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-slate-400">Amount collected</dt><dd className="font-bold text-emerald-600 dark:text-emerald-400">{currency(preview.amountCollected)} (none)</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-slate-400">Payment QR</dt><dd className="font-bold text-slate-700 dark:text-slate-200">Not generated</dd></div>
            </dl>
          </div>

          <div className="rounded-2xl border border-amber-400/25 bg-amber-500/[0.07] p-4">
            <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              <ShieldAlert className="h-4 w-4" /> What this demo does NOT do
            </h3>
            <ul className="mt-3 space-y-2">
              {protections.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-2 text-[11px] leading-snug text-slate-700 dark:text-slate-300">
                  <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="space-y-4">
          <CheckoutPriceBreakdown quote={preview.quote} passengerCount={passengerCount} />
          <div className="rounded-2xl border border-violet-400/25 bg-violet-500/[0.07] p-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            <p className="font-extrabold text-violet-700 dark:text-violet-300">Ready when a gateway is connected</p>
            <p className="mt-1">
              Our payment architecture is modular: the method catalog, quote calculation and gateway adapter contract are already separated so an authorized provider can be added later without rebuilding checkout.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 pt-5 dark:border-white/10">
        <Button type="button" variant="ghost" icon={<ArrowLeft className="h-4 w-4" />} onClick={onBack}>
          Back to order review
        </Button>
        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          <Button
            type="button"
            icon={<FileText className="h-4 w-4" />}
            loading={savingDraft}
            disabled={!canSaveDraft}
            onClick={onSaveDraft}
          >
            Save unpaid draft
          </Button>
          {!canSaveDraft && disabledReason && (
            <p className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">{disabledReason}</p>
          )}
        </div>
      </div>
    </motion.section>
  );
}
