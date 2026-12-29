import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { Modal } from '../../components/ui/Modal';
import { ImageWithFallback } from '../../components/ui/ImageWithFallback';
import { Skeleton } from '../../components/ui/Skeleton';
import { useCatalog } from '../../context/CatalogContext';
import { useToast } from '../../context/ToastContext';
import { api } from '../../lib/api';
import { currency } from '../../lib/format';

type Item = Record<string, unknown> & { id: string };

interface FieldDef {
  key: string;
  label: string;
  type?: string;
  placeholder?: string;
}

const config: Record<string, { title: string; endpoint: string; nameKey: string; imageKey: string; priceKey: string; subKey: (i: Item) => string; fields: FieldDef[]; defaults: (values: Record<string, string>) => Item }> = {
  movies: {
    title: 'Movies',
    endpoint: 'admin/catalog/movies',
    nameKey: 'title',
    imageKey: 'poster',
    priceKey: 'priceFrom',
    subKey: (i) => `${(i.genre as string[] | undefined)?.join(', ') || 'Drama'} · ${i.duration || '2h'}`,
    fields: [
      { key: 'title', label: 'Title' }, { key: 'tagline', label: 'Tagline' },
      { key: 'poster', label: 'Poster image URL' }, { key: 'genre', label: 'Genres (comma-separated)' },
      { key: 'language', label: 'Languages (comma-separated)' }, { key: 'duration', label: 'Duration' },
      { key: 'rating', label: 'Rating', type: 'number' }, { key: 'priceFrom', label: 'Starting price (₹)', type: 'number' },
      { key: 'certificate', label: 'Certificate' }, { key: 'description', label: 'Description' },
    ],
    defaults: (v) => ({
      id: `mov-${Date.now().toString(36)}`,
      title: v.title, tagline: v.tagline || 'A TicketNova exclusive', description: v.description || 'Preview movie listing.',
      poster: v.poster || '', backdrop: v.poster || '',
      genre: (v.genre || 'Drama').split(',').map((x) => x.trim()).filter(Boolean),
      language: (v.language || 'English').split(',').map((x) => x.trim()).filter(Boolean),
      rating: Number(v.rating) || 8, duration: v.duration || '2h 10m', releaseDate: new Date().toISOString().slice(0, 10),
      certificate: v.certificate || 'UA', director: 'TicketNova Studio', cast: ['TicketNova Cast'], trending: true,
      priceFrom: Number(v.priceFrom) || 250,
      showtimes: [{ id: `st-${Date.now()}`, theatre: 'Nova IMAX, Phoenix Palladium', city: 'Mumbai', format: 'IMAX 2D', time: '07:00 PM', price: Number(v.priceFrom) || 250, screen: 'Screen 1', bookedSeats: ['A1', 'B2', 'C3'] }],
    }),
  },
  flights: {
    title: 'Flights',
    endpoint: 'admin/catalog/flights',
    nameKey: 'airline',
    imageKey: '',
    priceKey: 'price',
    subKey: (i) => `${i.code || ''} · ${String(i.from || '')} → ${String(i.to || '')}`,
    fields: [
      { key: 'airline', label: 'Airline' }, { key: 'code', label: 'Flight code' },
      { key: 'from', label: 'From city' }, { key: 'fromCode', label: 'From IATA' },
      { key: 'to', label: 'To city' }, { key: 'toCode', label: 'To IATA' },
      { key: 'departTime', label: 'Departure (HH:MM)' }, { key: 'arriveTime', label: 'Arrival (HH:MM)' },
      { key: 'duration', label: 'Duration' }, { key: 'price', label: 'Economy fare (₹)', type: 'number' },
    ],
    defaults: (v) => ({
      id: `fl-${Date.now().toString(36)}`, airline: v.airline, code: v.code || 'TN-100',
      from: v.from || 'New Delhi', fromCode: v.fromCode || 'DEL', to: v.to || 'Mumbai', toCode: v.toCode || 'BOM',
      departTime: v.departTime || '08:00', arriveTime: v.arriveTime || '10:15', duration: v.duration || '2h 15m',
      stops: 0, price: Number(v.price) || 4500, baggage: '15 kg', refundable: true, rating: 4.5,
      cabinClasses: [{ type: 'Economy', price: Number(v.price) || 4500, seatsLeft: 12 }],
    }),
  },
  trains: {
    title: 'Trains',
    endpoint: 'admin/catalog/trains',
    nameKey: 'name',
    imageKey: '',
    priceKey: '',
    subKey: (i) => `#${i.number || ''} · ${String(i.from || '')} → ${String(i.to || '')}`,
    fields: [
      { key: 'name', label: 'Train name' }, { key: 'number', label: 'Train number' },
      { key: 'from', label: 'From station' }, { key: 'fromCode', label: 'From code' },
      { key: 'to', label: 'To station' }, { key: 'toCode', label: 'To code' },
      { key: 'departTime', label: 'Departure' }, { key: 'arriveTime', label: 'Arrival' },
      { key: 'duration', label: 'Duration' }, { key: 'price3A', label: '3A fare (₹)', type: 'number' },
    ],
    defaults: (v) => ({
      id: `tr-${Date.now().toString(36)}`, name: v.name, number: v.number || '12999',
      from: v.from || 'New Delhi', fromCode: v.fromCode || 'NDLS', to: v.to || 'Mumbai Central', toCode: v.toCode || 'MMCT',
      departTime: v.departTime || '16:00', arriveTime: v.arriveTime || '08:00', duration: v.duration || '16h',
      runningDays: 'Daily', rating: 4.5,
      classes: [{ type: '3A', price: Number(v.price3A) || 2200, available: 40, status: 'Available' }],
    }),
  },
  buses: {
    title: 'Buses',
    endpoint: 'admin/catalog/buses',
    nameKey: 'operator',
    imageKey: '',
    priceKey: 'price',
    subKey: (i) => `${String(i.busType || '')} · ${String(i.from || '')} → ${String(i.to || '')}`,
    fields: [
      { key: 'operator', label: 'Operator' }, { key: 'busType', label: 'Bus type' },
      { key: 'from', label: 'From' }, { key: 'to', label: 'To' },
      { key: 'departTime', label: 'Departure' }, { key: 'arriveTime', label: 'Arrival' },
      { key: 'duration', label: 'Duration' }, { key: 'price', label: 'Seat fare (₹)', type: 'number' },
      { key: 'seatsTotal', label: 'Total seats', type: 'number' },
    ],
    defaults: (v) => ({
      id: `bs-${Date.now().toString(36)}`, operator: v.operator, busType: v.busType || 'AC Sleeper',
      from: v.from || 'Bengaluru', to: v.to || 'Hyderabad', departTime: v.departTime || '21:00',
      arriveTime: v.arriveTime || '06:00', duration: v.duration || '9h', price: Number(v.price) || 999,
      rating: 4.5, seatsTotal: Number(v.seatsTotal) || 32, bookedSeats: ['L1', 'U2'],
      amenities: ['Wi-Fi', 'Charging'],
      boardingPoints: [{ name: 'Main Stand', time: v.departTime || '21:00' }],
      droppingPoints: [{ name: 'Central Bus Station', time: v.arriveTime || '06:00' }],
    }),
  },
  events: {
    title: 'Events',
    endpoint: 'admin/catalog/events',
    nameKey: 'title',
    imageKey: 'image',
    priceKey: '',
    subKey: (i) => `${String(i.category || '')} · ${String(i.venue || '')}, ${String(i.city || '')}`,
    fields: [
      { key: 'title', label: 'Event title' }, { key: 'category', label: 'Category' },
      { key: 'date', label: 'Date (YYYY-MM-DD)', type: 'date' }, { key: 'time', label: 'Time' },
      { key: 'venue', label: 'Venue' }, { key: 'city', label: 'City' },
      { key: 'image', label: 'Image URL' }, { key: 'organizer', label: 'Organizer' },
      { key: 'generalPrice', label: 'General ticket (₹)', type: 'number' }, { key: 'description', label: 'Description' },
    ],
    defaults: (v) => ({
      id: `ev-${Date.now().toString(36)}`, title: v.title, category: v.category || 'Concert',
      date: v.date || new Date().toISOString().slice(0, 10), time: v.time || '06:00 PM',
      venue: v.venue || 'Nova Arena', city: v.city || 'Mumbai', image: v.image || '',
      description: v.description || 'Preview event listing.', organizer: v.organizer || 'Nova Live', rating: 4.6,
      tags: ['Live'],
      ticketTiers: [{ id: 'gen', name: 'General', price: Number(v.generalPrice) || 999, available: 200, perks: ['Standard entry'] }],
    }),
  },
};

export function AdminCatalog() {
  const { category = 'movies' } = useParams();
  const cfg = config[category] ?? config.movies;
  const { catalog, refresh } = useCatalog();
  const { success, error } = useToast();
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Item | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Item | null>(null);

  const items = ((catalog?.[category as keyof typeof catalog] as unknown as Item[]) ?? []);

  const filtered = useMemo(() => items.filter((i) => !query.trim() || JSON.stringify(i).toLowerCase().includes(query.toLowerCase())), [items, query]);

  useEffect(() => { setQuery(''); }, [category]);

  const openAdd = () => {
    setEditing(null);
    setForm({});
    setModalOpen(true);
  };
  const openEdit = (item: Item) => {
    setEditing(item);
    setForm(Object.fromEntries(
      Object.entries(item)
        .filter(([, v]) => typeof v === 'string' || typeof v === 'number')
        .map(([k, v]) => [k, String(v)]),
    ));
    setModalOpen(true);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = editing ? { ...editing, ...cfg.defaults(form), id: editing.id } : cfg.defaults(form);
      if (editing) await api.put(`${cfg.endpoint}/${editing.id}`, payload);
      else await api.post(cfg.endpoint, payload);
      await refresh();
      success(`${cfg.title} ${editing ? 'updated' : 'added'} (simulated catalog).`);
      setModalOpen(false);
    } catch (err) {
      error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`${cfg.endpoint}/${deleteTarget.id}`);
      await refresh();
      success('Catalog item removed.');
      setDeleteTarget(null);
    } catch (err) {
      error((err as Error).message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-violet-600 dark:text-violet-300">Catalogue management</p>
          <h1 className="section-title mt-1">Manage {cfg.title}</h1>
          <p className="section-subtitle">Add, edit or remove simulated listings. Changes appear instantly across the booking pages.</p>
        </div>
        <Button icon={<Plus className="h-4 w-4" />} onClick={openAdd}>Add {cfg.title.slice(0, -1)}</Button>
      </div>

      <div className="glass flex items-center gap-3 rounded-3xl p-4">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input aria-label={`Search ${cfg.title}`} className="input !py-2 pl-10 text-xs" placeholder={`Search ${cfg.title.toLowerCase()}...`} value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{filtered.length} items</span>
      </div>

      {!catalog ? <Skeleton className="h-64 w-full rounded-3xl" /> : filtered.length === 0 ? (
        <EmptyState title={`No ${cfg.title.toLowerCase()} found`} description="Try another search or add a new listing." onAction={() => setQuery('')} />
      ) : (
        <div className="glass overflow-hidden rounded-3xl">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead className="border-b border-slate-200/70 bg-slate-100/60 text-[10px] uppercase tracking-wider text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                <tr><th className="px-5 py-3.5">Item</th><th className="px-4 py-3.5">Details</th><th className="px-4 py-3.5">Price</th><th className="px-5 py-3.5 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.07]">
                {filtered.map((item) => {
                  const img = cfg.imageKey ? String(item[cfg.imageKey] || '') : '';
                  return (
                    <tr key={item.id} className="text-slate-700 dark:text-slate-300">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          {img ? <ImageWithFallback src={img} label={String(item[cfg.nameKey] || '')} alt="" className="h-11 w-11 rounded-xl object-cover" /> : <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/10 text-sm font-extrabold text-violet-500">{String(item[cfg.nameKey] || '?').charAt(0)}</span>}
                          <div className="min-w-0"><p className="max-w-[240px] truncate font-bold text-slate-900 dark:text-white">{String(item[cfg.nameKey] || 'Untitled')}</p><p className="font-mono text-[10px] text-slate-400">{item.id}</p></div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[11px] text-slate-500 dark:text-slate-400">{cfg.subKey(item)}</td>
                      <td className="px-4 py-3 font-bold">{cfg.priceKey && item[cfg.priceKey] ? currency(Number(item[cfg.priceKey])) : 'Varies'}</td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <Button size="sm" variant="ghost" icon={<Pencil className="h-3.5 w-3.5" />} onClick={() => openEdit(item)}>Edit</Button>
                          <Button size="sm" variant="ghost" className="!text-rose-600 dark:!text-rose-400" icon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => setDeleteTarget(item)}>Delete</Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={`${editing ? 'Edit' : 'Add'} ${cfg.title.slice(0, -1)}`} maxWidth="max-w-2xl">
        <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
          {cfg.fields.map((f) => (
            <div key={f.key} className={f.key === 'description' ? 'sm:col-span-2' : ''}>
              <label className="label" htmlFor={`cfg-${f.key}`}>{f.label}</label>
              <input
                id={`cfg-${f.key}`}
                type={f.type || 'text'}
                required={['title', 'airline', 'name', 'operator'].includes(f.key)}
                className="input"
                placeholder={f.placeholder}
                value={form[f.key] ?? ''}
                onChange={(e) => setForm((prev) => ({ ...prev, [f.key]: e.target.value }))}
              />
            </div>
          ))}
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={saving}>{editing ? 'Save changes' : 'Create item'}</Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete catalog item?" maxWidth="max-w-md">
        <p className="text-sm text-slate-600 dark:text-slate-300">Remove <strong>{deleteTarget && String(deleteTarget[cfg.nameKey])}</strong> from the simulated {cfg.title.toLowerCase()} catalogue?</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="outline" onClick={() => setDeleteTarget(null)}>Keep</Button>
          <Button variant="danger" onClick={remove}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
}
