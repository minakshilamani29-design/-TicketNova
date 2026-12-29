import { FlaskConical, Info } from 'lucide-react';

interface Props {
  variant?: 'compact' | 'full';
  className?: string;
}

/**
 * Explicitly separates simulated preview inventory from genuine provider availability.
 * Shown on booking pages, checkout and ticket previews.
 */
export function PreviewNotice({ variant = 'compact', className = '' }: Props) {
  if (variant === 'compact') {
    return (
      <div className={`inline-flex items-center gap-2 rounded-xl border border-amber-400/25 bg-amber-500/8 px-3 py-1.5 text-[11px] font-medium text-amber-700 dark:text-amber-300 ${className}`}>
        <FlaskConical className="h-3.5 w-3.5 shrink-0" />
        <span>Preview inventory · simulated fares &amp; availability, not live provider data</span>
      </div>
    );
  }
  return (
    <div className={`glass flex items-start gap-3 rounded-2xl border border-amber-400/25 p-4 ${className}`}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-500">
        <Info className="h-5 w-5" />
      </span>
      <div className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        <p className="font-bold text-slate-900 dark:text-white">Preview inventory — not genuine provider availability</p>
        <p className="mt-1">
          Listings, fares, seat maps and coupons in this experience are simulated previews. They do not represent
          live seats, real prices or confirmed reservations with any airline, railway, bus operator, cinema or event organiser.
        </p>
      </div>
    </div>
  );
}
