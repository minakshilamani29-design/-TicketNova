import { Check } from 'lucide-react';

export type BookingStep = 'discover' | 'select' | 'details' | 'payment' | 'ticket';

const steps: { id: BookingStep; label: string }[] = [
  { id: 'discover', label: 'Discover' },
  { id: 'select', label: 'Select' },
  { id: 'details', label: 'Passenger details' },
  { id: 'payment', label: 'Payment' },
  { id: 'ticket', label: 'Ticket' },
];

export function BookingProgress({ current }: { current: BookingStep }) {
  const activeIndex = steps.findIndex((s) => s.id === current);

  return (
    <nav aria-label="Booking progress" className="no-print">
      <ol className="flex items-center gap-1 overflow-x-auto pb-1 sm:gap-2">
        {steps.map((step, idx) => {
          const done = idx < activeIndex;
          const active = idx === activeIndex;
          return (
            <li key={step.id} className="flex min-w-0 flex-1 items-center gap-1 sm:gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
                    done
                      ? 'bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-400/40'
                      : active
                        ? 'bg-gradient-to-br from-violet-500 to-cyan-400 text-white shadow-glow'
                        : 'bg-slate-200/70 text-slate-500 dark:bg-white/8 dark:text-slate-400'
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </span>
                <span
                  className={`truncate text-[11px] font-semibold sm:text-xs ${
                    active ? 'text-slate-900 dark:text-white' : done ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-500'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {idx < steps.length - 1 && (
                <span className={`hidden h-px flex-1 sm:block ${done ? 'bg-emerald-400/40' : 'bg-slate-200 dark:bg-white/10'}`} />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
