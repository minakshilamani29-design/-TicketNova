import { Search, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { EmptyState } from '../../components/ui/EmptyState';
import { ListSkeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../context/ToastContext';
import { api } from '../../lib/api';
import { currency, formatDate } from '../../lib/format';
import type { User } from '../../types';

interface AdminUser extends User {
  bookingCount?: number;
  spend?: number;
}

export function AdminUsers() {
  const { error } = useToast();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    api.get<AdminUser[]>('admin/users').then(setUsers).catch((e) => error((e as Error).message)).finally(() => setLoading(false));
  }, [error]);

  const filtered = useMemo(() => users.filter((u) => !query.trim() || [u.name, u.email, u.role, u.city].join(' ').toLowerCase().includes(query.toLowerCase())), [users, query]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 dark:text-violet-300">People</p>
        <h1 className="section-title mt-1">User statistics</h1>
        <p className="section-subtitle">Registered accounts, roles and booking activity.</p>
      </div>
      <div className="glass flex items-center gap-3 rounded-3xl p-4">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input aria-label="Search users" className="input !py-2 pl-10 text-xs" placeholder="Name, email, city, role..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{filtered.length} accounts</span>
      </div>

      {loading ? <ListSkeleton count={3} /> : filtered.length === 0 ? (
        <EmptyState icon={Users} title="No users found" onAction={() => setQuery('')} />
      ) : (
        <div className="glass overflow-hidden rounded-3xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead className="border-b border-slate-200/70 bg-slate-100/60 text-[10px] uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                <tr><th className="px-5 py-3.5">User</th><th className="px-4 py-3.5">Role</th><th className="px-4 py-3.5">City</th><th className="px-4 py-3.5">Joined</th><th className="px-4 py-3.5">Bookings</th><th className="px-5 py-3.5">Spend</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.07]">
                {filtered.map((u) => (
                  <tr key={u.id} className="text-slate-700 dark:text-slate-300">
                    <td className="px-5 py-3.5"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 text-xs font-bold text-white">{u.name.charAt(0).toUpperCase()}</span><div><p className="font-bold text-slate-900 dark:text-white">{u.name}</p><p className="text-[11px] text-slate-400">{u.email}</p></div></div></td>
                    <td className="px-4 py-3.5"><span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${u.role === 'admin' ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300' : 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'}`}>{u.role}</span></td>
                    <td className="px-4 py-3.5">{u.city || '—'}</td>
                    <td className="px-4 py-3.5">{formatDate(u.createdAt || new Date().toISOString())}</td>
                    <td className="px-4 py-3.5 font-bold">{u.bookingCount ?? 0}</td>
                    <td className="px-5 py-3.5 font-bold text-violet-600 dark:text-cyan-300">{currency(u.spend ?? 0)}</td>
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
