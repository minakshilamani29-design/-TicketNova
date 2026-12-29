import { Download, Search, Ticket, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ListSkeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../context/ToastContext';
import { api } from '../../lib/api';
import { currency, formatDateTime } from '../../lib/format';
import type { Booking } from '../../types';

export function AdminBookings() {
  const { success, error } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      setBookings(await api.get<Booking[]>('admin/bookings'));
    } catch (e) {
      error((e as Error).message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => bookings.filter((b) => {
    if (status !== 'all' && b.status !== status) return false;
    if (category !== 'all' && b.category !== category) return false;
    const q = query.trim().toLowerCase();
    return !q || [b.reference, b.itemTitle, b.userEmail, b.routeOrVenue].join(' ').toLowerCase().includes(q);
  }), [bookings, status, category, query]);

  const toggleStatus = async (b: Booking) => {
    // No payment gateway is connected, so no booking may be marked confirmed here.
    const next = b.status === 'draft' ? 'cancelled' : 'draft';
    setBusyId(b.id);
    try {
      const updated = await api.patch<Booking>(`admin/bookings/${b.id}`, { status: next });
      setBookings((prev) => prev.map((x) => (x.id === b.id ? updated : x)));
      success(`${b.reference} marked ${next === 'draft' ? 'unpaid draft' : 'cancelled'}.`);
    } catch (e) {
      error((e as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  const exportCsv = () => {
    const rows = [['Reference', 'Category', 'Item', 'User', 'Date', 'Amount', 'Status'],
      ...filtered.map((b) => [b.reference, b.category, b.itemTitle, b.userEmail || '', b.date, String(b.total), b.status])];
    const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ticketnova-bookings.csv';
    a.click();
    URL.revokeObjectURL(url);
    success('Bookings exported as CSV.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 dark:text-violet-300">Operations</p>
          <h1 className="section-title mt-1">Manage bookings</h1>
          <p className="section-subtitle">Search, filter and manage unpaid drafts. Confirmations require a connected payment gateway.</p>
        </div>
        <Button variant="outline" size="sm" icon={<Download className="h-3.5 w-3.5" />} onClick={exportCsv}>Export CSV</Button>
      </div>

      <div className="glass flex flex-wrap gap-3 rounded-3xl p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input aria-label="Search bookings" className="input !py-2 pl-10 text-xs" placeholder="Reference, item, user email..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <select aria-label="Filter status" className="input !w-auto !py-2 text-xs" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses</option>
          <option value="draft">Unpaid draft</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select aria-label="Filter category" className="input !w-auto !py-2 text-xs" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All categories</option>
          {['movie', 'flight', 'train', 'bus', 'event'].map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {loading ? <ListSkeleton count={5} /> : filtered.length === 0 ? (
        <EmptyState icon={Ticket} title="No bookings found" description="Try clearing your search or filters." onAction={() => { setQuery(''); setStatus('all'); setCategory('all'); }} />
      ) : (
        <div className="glass overflow-hidden rounded-3xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead className="border-b border-slate-200/70 bg-slate-100/60 text-[10px] uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Reference</th>
                  <th className="px-4 py-3.5">Item</th>
                  <th className="px-4 py-3.5">User</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Created</th>
                  <th className="px-4 py-3.5">Total</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.07]">
                {filtered.map((b) => (
                  <tr key={b.id} className="text-slate-700 transition hover:bg-violet-500/[0.04] dark:text-slate-300">
                    <td className="px-5 py-3.5 font-mono font-bold text-violet-600 dark:text-violet-300">{b.reference}</td>
                    <td className="px-4 py-3.5"><p className="max-w-[220px] truncate font-semibold">{b.itemTitle}</p><p className="truncate text-[10px] text-slate-400">{b.subtitle}</p></td>
                    <td className="px-4 py-3.5 text-[11px]">{b.userEmail || '—'}</td>
                    <td className="px-4 py-3.5 capitalize">{b.category}</td>
                    <td className="px-4 py-3.5 text-[11px]">{formatDateTime(b.createdAt)}</td>
                    <td className="px-4 py-3.5 font-bold">{currency(b.total)}</td>
                    <td className="px-4 py-3.5"><span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${b.status === 'draft' ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : b.status === 'confirmed' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'}`}>{b.status === 'draft' ? 'Unpaid draft' : b.status}</span></td>
                    <td className="px-5 py-3.5 text-right">
                      <Button size="sm" variant={b.status === 'draft' ? 'ghost' : 'outline'} loading={busyId === b.id} icon={b.status === 'draft' ? <XCircle className="h-3.5 w-3.5" /> : undefined} onClick={() => toggleStatus(b)}>
                        {b.status === 'draft' ? 'Cancel' : 'Restore draft'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
