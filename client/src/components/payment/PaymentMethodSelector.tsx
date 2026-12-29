import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Sparkles } from 'lucide-react';
import { PaymentGroupIcon, PaymentMethodIcon } from './PaymentMethodIcons';
import {
  PAYMENT_METHOD_GROUPS,
  type PaymentMethodGroupId,
  type PaymentMethodSelection,
} from './paymentMethods';

interface Props {
  value: PaymentMethodSelection;
  onChange: (selection: PaymentMethodSelection) => void;
  disabled?: boolean;
}

/** Reusable, animated payment method picker — collects no payment credentials. */
export function PaymentMethodSelector({ value, onChange, disabled = false }: Props) {
  const reduceMotion = useReducedMotion();
  const activeGroup = PAYMENT_METHOD_GROUPS.find((g) => g.id === value.groupId) || PAYMENT_METHOD_GROUPS[0];

  const selectGroup = (groupId: PaymentMethodGroupId) => {
    const group = PAYMENT_METHOD_GROUPS.find((g) => g.id === groupId);
    if (!group) return;
    onChange({
      groupId: group.id,
      groupLabel: group.label,
      optionId: group.options[0].id,
      label: group.options[0].label,
      icon: group.options[0].icon,
    });
  };

  const selectOption = (optionId: string) => {
    const option = activeGroup.options.find((o) => o.id === optionId);
    if (!option) return;
    onChange({
      groupId: activeGroup.id,
      groupLabel: activeGroup.label,
      optionId: option.id,
      label: option.label,
      icon: option.icon,
    });
  };

  return (
    <div className="space-y-4" data-testid="payment-method-selector">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Choose a payment method</h3>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Select a provider to preview in demo checkout — no credentials are requested.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-violet-400/30 bg-violet-500/10 px-2.5 py-1 text-[10px] font-bold text-violet-600 dark:text-violet-300">
          <Sparkles className="h-3 w-3" /> Saved as preference
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment method category">
        {PAYMENT_METHOD_GROUPS.map((group) => {
          const selected = group.id === value.groupId;
          return (
            <motion.button
              key={group.id}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              whileHover={disabled || reduceMotion ? undefined : { y: -2 }}
              whileTap={disabled || reduceMotion ? undefined : { scale: 0.99 }}
              transition={{ type: 'spring', stiffness: 360, damping: 26 }}
              onClick={() => selectGroup(group.id)}
              className={`group relative flex items-start gap-3 rounded-2xl border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                selected
                  ? 'border-violet-500/70 bg-violet-500/10 shadow-lg shadow-violet-500/10 ring-1 ring-violet-400/40'
                  : 'border-slate-200/80 bg-white/60 hover:border-violet-400/50 dark:border-white/10 dark:bg-white/[0.03]'
              }`}
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                selected
                  ? 'bg-gradient-to-br from-violet-600 to-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-500 dark:bg-white/[0.06] dark:text-slate-300'
              }`}>
                <PaymentGroupIcon groupId={group.id} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white">{group.label}</span>
                  {selected && <Check className="h-4 w-4 text-violet-500" aria-hidden="true" />}
                </span>
                <span className="mt-0.5 block text-[11px] leading-snug text-slate-500 dark:text-slate-400">{group.description}</span>
                <span className="mt-2 flex flex-wrap gap-1">
                  {group.options.slice(0, 4).map((o) => (
                    <span key={o.id} className="rounded-md bg-slate-100/90 px-1.5 py-0.5 text-[9px] font-bold text-slate-500 dark:bg-white/[0.06] dark:text-slate-400">
                      {o.label}
                    </span>
                  ))}
                </span>
              </span>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeGroup.id}
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.02]"
          role="radiogroup"
          aria-label={`${activeGroup.label} providers`}
        >
          <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {activeGroup.label} · select provider
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {activeGroup.options.map((option) => {
              const selected = option.id === value.optionId && activeGroup.id === value.groupId;
              return (
                <motion.button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={disabled}
                  whileHover={disabled || reduceMotion ? undefined : { scale: 1.02 }}
                  whileTap={disabled || reduceMotion ? undefined : { scale: 0.98 }}
                  onClick={() => selectOption(option.id)}
                  className={`relative flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                    selected
                      ? 'border-violet-500 bg-white shadow-sm ring-1 ring-violet-400/50 dark:bg-violet-500/10'
                      : 'border-slate-200/80 bg-white/80 hover:border-violet-400/50 dark:border-white/10 dark:bg-white/[0.04]'
                  }`}
                >
                  <PaymentMethodIcon icon={option.icon} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-extrabold text-slate-900 dark:text-white">{option.label}</span>
                    <span className="block truncate text-[10px] text-slate-500 dark:text-slate-400">{option.subtitle}</span>
                  </span>
                  {selected && <Check className="h-3.5 w-3.5 shrink-0 text-violet-500" aria-hidden="true" />}
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
