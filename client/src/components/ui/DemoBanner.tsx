import { Info } from 'lucide-react';
import { Link } from 'react-router-dom';

/** Honest inventory/payment transparency notice — separate from authentication. */
export function DemoBanner() {
  return (
    <div className="no-print border-b border-violet-400/20 bg-gradient-to-r from-violet-950/90 via-midnight-900 to-cyan-950/90 px-4 py-2 text-center text-[11px] font-medium text-slate-300 dark:text-slate-300">
      <span className="inline-flex flex-wrap items-center justify-center gap-1.5">
        <Info className="h-3.5 w-3.5 text-nova-cyan" />
        <span className="font-semibold text-white">Preview inventory</span>
        <span className="text-slate-400">·</span>
        Listings, fares, seat availability, coupons and payments are simulated previews — not genuine provider availability. No real cards or charges.
        <Link to="/help" className="font-semibold text-cyan-300 underline-offset-2 hover:underline">Learn more</Link>
      </span>
    </div>
  );
}
