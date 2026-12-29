import { CreditCard, Lock, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { currency } from '../../lib/format';

interface Stats {
  draftCount: number;
  unpaidDraftValue: number;
}

/** No payment gateway is connected. This page reports the dormant state honestly. */
export function AdminPayments() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api.get<Stats>('admin/stats').then(setStats).catch(() => setStats(null));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-500">Payments</p>
        <h1 className="section-title mt-1">Payment status management</h1>
        <p className="section-subtitle">Gateway integration coming soon.</p>
      </div>

      <div className="glass-strong rounded-3xl p-6 sm:p-8" data-testid="admin-payments-disabled">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-700/20">
            <Lock className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">Payment gateway integration coming soon.</h2>
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Razorpay, PhonePe and all other payment gateways are disconnected. No orders, captures, webhooks
              or refunds are processed, and no payment credentials are collected. Only unpaid booking drafts
              are recorded until an authorized gateway is explicitly enabled.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { label: 'Gateway status', value: 'Not connected', icon: CreditCard },
            { label: 'Unpaid drafts', value: stats ? stats.draftCount.toLocaleString('en-IN') : '—', icon: ShieldCheck },
            { label: 'Indicative draft value', value: stats ? currency(stats.unpaidDraftValue) : '—', icon: CreditCard },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-500"><Icon className="h-5 w-5" /></span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
                <p className="text-lg font-extrabold text-slate-900 dark:text-white">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
