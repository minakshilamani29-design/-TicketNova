import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Area, AreaChart } from 'recharts';
import { CalendarCheck2, DollarSign, TrendingUp, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../context/ToastContext';
import { api } from '../../lib/api';
import { currency, formatDate } from '../../lib/format';
import type { Booking, Category } from '../../types';

interface Stats {
  totalRevenue: number;
  totalBookings: number;
  draftCount?: number;
  unpaidDraftValue?: number;
  totalUsers: number;
  activeListings: number;
  cancellationRate: number;
  monthly: { month: string; revenue: number; bookings: number }[];
  byCategory: { category: Category; bookings: number; revenue: number }[];
  recentBookings: Booking[];
}

const COLORS = ['#8B5CF6', '#3B82F6', '#22D3EE', '#EC4899', '#F59E0B'];

const statCards = (s: Stats) => [
  { label: 'Captured revenue', value: currency(s.totalRevenue), icon: DollarSign, tone: 'from-violet-600 to-purple-500', note: 'Gateway not connected' },
  { label: 'Confirmed bookings', value: s.totalBookings.toLocaleString('en-IN'), icon: CalendarCheck2, tone: 'from-blue-600 to-cyan-500', note: `${s.cancellationRate}% cancellation rate` },
  { label: 'Unpaid drafts', value: (s.draftCount ?? 0).toLocaleString('en-IN'), icon: CalendarCheck2, tone: 'from-amber-500 to-orange-500', note: `${currency(s.unpaidDraftValue ?? 0)} indicative value` },
  { label: 'Registered users', value: s.totalUsers.toLocaleString('en-IN'), icon: Users, tone: 'from-cyan-600 to-teal-500', note: 'Actual accounts in store' },
];

export function AdminOverview() {
  const { error } = useToast();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api.get<Stats>('admin/stats').then(setStats).catch((e) => error((e as Error).message));
  }, [error]);

  if (!stats) return <div className="space-y-5"><Skeleton className="h-28 w-full rounded-3xl" /><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Skeleton className="h-32 rounded-3xl" /><Skeleton className="h-32 rounded-3xl" /><Skeleton className="h-32 rounded-3xl" /><Skeleton className="h-32 rounded-3xl" /></div><Skeleton className="h-80 w-full rounded-3xl" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 dark:text-violet-300">Analytics</p>
          <h1 className="section-title mt-1">Dashboard overview</h1>
          <p className="section-subtitle">Accounts, unpaid drafts and catalogue insights. Payment gateway integration coming soon.</p>
        </div>
        <Link to="/admin/bookings"><Button variant="outline" size="sm">Manage bookings</Button></Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards(stats).map(({ label, value, icon: Icon, tone, note }) => (
          <div key={label} className="glass rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</span>
              <span className={`flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br ${tone} text-white shadow-lg`}><Icon className="h-4 w-4" /></span>
            </div>
            <p className="mt-4 text-2xl font-extrabold text-slate-900 dark:text-white">{value}</p>
            <p className="mt-1 flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400"><TrendingUp className="h-3 w-3" /> {note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="glass rounded-3xl p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div><h2 className="text-base font-bold text-slate-900 dark:text-white">Revenue trend</h2><p className="text-xs text-slate-500 dark:text-slate-400">Last 8 months · simulated revenue (INR)</p></div>
            <span className="chip">Preview analytics</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.monthly} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`} />
                <Tooltip contentStyle={{ background: '#0E1533', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 14, color: '#fff', fontSize: 12 }} formatter={(v: number) => [currency(v), 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#8B5CF6" strokeWidth={3} fill="url(#revGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass rounded-3xl p-5 sm:p-6">
          <div className="mb-5"><h2 className="text-base font-bold text-slate-900 dark:text-white">Bookings by category</h2><p className="text-xs text-slate-500 dark:text-slate-400">Share of confirmed bookings (none until a gateway is connected)</p></div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stats.byCategory} dataKey="bookings" nameKey="category" cx="50%" cy="50%" innerRadius={52} outerRadius={82} paddingAngle={4} stroke="none">
                  {stats.byCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#0E1533', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 14, color: '#fff', fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-3 text-[11px]">
            {stats.byCategory.map((c, i) => (
              <span key={c.category} className="inline-flex items-center gap-1.5 capitalize text-slate-600 dark:text-slate-300">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} /> {c.category}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="glass rounded-3xl p-5 sm:p-6">
        <div className="mb-5"><h2 className="text-base font-bold text-slate-900 dark:text-white">Revenue per category</h2><p className="text-xs text-slate-500 dark:text-slate-400">Simulated bookings value (INR)</p></div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.byCategory} margin={{ top: 5, right: 10, left: -5, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
              <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} className="capitalize" />
              <YAxis tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `₹${Math.round(v / 1000)}k`} />
              <Tooltip contentStyle={{ background: '#0E1533', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 14, color: '#fff', fontSize: 12 }} formatter={(v: number) => [currency(v), 'Revenue']} />
              <Bar dataKey="revenue" radius={[8, 8, 0, 0]}>
                {stats.byCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass overflow-hidden rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-base font-bold text-slate-900 dark:text-white">Recent bookings</h2><Link to="/admin/bookings" className="text-xs font-semibold text-violet-600 dark:text-violet-300">View all →</Link></div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200/70 text-[10px] uppercase tracking-wider text-slate-400 dark:border-white/10">
              <tr><th className="py-3 pr-4">Reference</th><th className="py-3 pr-4">Item</th><th className="py-3 pr-4">Category</th><th className="py-3 pr-4">Date</th><th className="py-3 pr-4">Amount</th><th className="py-3">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.07]">
              {stats.recentBookings.map((b) => (
                <tr key={b.id} className="text-slate-700 dark:text-slate-300">
                  <td className="py-3 pr-4 font-mono font-bold text-violet-600 dark:text-violet-300">{b.reference}</td>
                  <td className="py-3 pr-4 font-semibold">{b.itemTitle}</td>
                  <td className="py-3 pr-4 capitalize">{b.category}</td>
                  <td className="py-3 pr-4">{formatDate(b.date)}</td>
                  <td className="py-3 pr-4 font-bold">{currency(b.total)}</td>
                  <td className="py-3"><span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${b.status === 'draft' ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : b.status === 'confirmed' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'}`}>{b.status === 'draft' ? 'Unpaid draft' : b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
