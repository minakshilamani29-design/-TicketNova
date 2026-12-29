import { motion, useReducedMotion } from 'framer-motion';
import { Clock3, FileText, Lock, ShieldCheck } from 'lucide-react';
import { Button } from '../ui/Button';
import { currency } from '../../lib/format';
import { PaymentMethodIcon } from './PaymentMethodIcons';
import { LIVE_PAYMENTS_NOTICE } from './paymentMethods';
import type { PaymentMethodSelection } from './paymentMethods';

interface Props {
  amount: number;
  selection: PaymentMethodSelection;
  canSaveDraft: boolean;
  disabledReason?: string;
  savingDraft?: boolean;
  onSaveDraft?: () => void;
}

/** Secure checkout panel while no payment gateway is connected. */
export function PaymentGatewayNotice({
  amount, selection, canSaveDraft, disabledReason, savingDraft = false, onSaveDraft,
}: Props) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl border border-violet-400/25 p-5 sm:p-6"
      data-testid="payment-gateway-notice"
    >
      <div className="flex items-start gap-3.5">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-700/20">
          <Lock className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Payment gateway integration coming soon.
            </h3>
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              <Clock3 className="h-3 w-3" /> {LIVE_PAYMENTS_NOTICE}
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Continue to the clearly labelled demo checkout to review your order. No payment gateway is connected yet, no charge will be made and no confirmed ticket will be issued.
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        <div className="flex items-start gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/[0.06] p-3 text-[11px] text-emerald-800 dark:text-emerald-300">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <span>We never collect card numbers, CVV, UPI PINs or banking credentials.</span>
        </div>
        <div className="flex items-start gap-2 rounded-xl border border-cyan-400/20 bg-cyan-500/[0.06] p-3 text-[11px] text-cyan-800 dark:text-cyan-300">
          <Clock3 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>No fake successful payments, no payment QR, no simulated charges and no confirmed tickets.</span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
        <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300">
          <PaymentMethodIcon icon={selection.icon} size="sm" />
          <span><span className="font-bold text-slate-900 dark:text-white">Preferred method:</span> {selection.groupLabel} · {selection.label}</span>
        </div>
        <div className="text-right">
          <span className="block text-[10px] uppercase tracking-wider text-slate-400">Total amount</span>
          <span className="text-lg font-extrabold text-violet-600 dark:text-cyan-300">{currency(amount)}</span>
        </div>
      </div>

      {onSaveDraft && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 pt-4 dark:border-white/10">
          <p className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <FileText className="h-3.5 w-3.5 text-violet-500" />
            Save your selection as an unpaid booking draft and continue when a gateway is live.
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            loading={savingDraft}
            disabled={!canSaveDraft}
            onClick={onSaveDraft}
          >
            Save unpaid draft
          </Button>
        </div>
      )}
      {!canSaveDraft && disabledReason && (
        <p className="mt-2 text-right text-[10px] font-semibold text-amber-600 dark:text-amber-400">{disabledReason}</p>
      )}
    </motion.div>
  );
}
