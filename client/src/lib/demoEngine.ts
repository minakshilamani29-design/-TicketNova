import rawCatalog from '../../../shared/catalog.json';
import { answerQuery, ASSISTANT_SUGGESTIONS } from '../../../shared/assistantEngine.js';
import type {
  Booking, Catalog, Category, Coupon, Favourite, Notification,
  RecentViewItem, SupportTicket, User,
} from '../types';
import { discountForCoupon, generateReference } from './format';
import { demoCheckoutOptions, demoPaymentConfig } from './paymentCatalog';

const CATALOG = rawCatalog as unknown as Catalog;

const USER_KEY = 'ticketnova_preview_user';
const BOOKINGS_KEY = 'ticketnova_demo_bookings';
const SESSION_KEY = 'ticketnova_demo_session';
const CATALOG_KEY = 'ticketnova_demo_catalog';
const FAVOURITES_KEY = 'ticketnova_demo_favourites';
const RECENT_KEY = 'ticketnova_demo_recent';
const NOTIFICATIONS_KEY = 'ticketnova_demo_notifications';
const TICKETS_KEY = 'ticketnova_demo_support_tickets';

const daysAgo = (days: number) => new Date(Date.now() - days * 86400000).toISOString();
const futureDate = (days: number) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

function seedBookings(): Booking[] {
  const movies = CATALOG.movies;
  const flights = CATALOG.flights;
  const trains = CATALOG.trains;
  const buses = CATALOG.buses;
  const events = CATALOG.events;
  const base = [
    { cat: 'movie' as Category, item: movies[0], title: movies[0].title, sub: 'IMAX 3D · 11:30 AM', img: movies[0].poster, price: 840, seats: ['D4', 'D5'], days: 2, route: 'Nova IMAX, Phoenix Palladium' },
    { cat: 'flight' as Category, item: flights[0], title: `${flights[0].from} → ${flights[0].to}`, sub: `${flights[0].airline} · ${flights[0].code} · Economy`, img: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=900&q=80', price: 9780, seats: ['12A', '12B'], days: 8, route: 'DEL → BOM' },
    { cat: 'event' as Category, item: events[0], title: events[0].title, sub: 'VIP × 2', img: events[0].image, price: 6998, seats: [], days: 16, route: 'Jio World Garden, Mumbai' },
    { cat: 'train' as Category, item: trains[0], title: trains[0].name, sub: '3A · 2 passengers', img: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=900&q=80', price: 4900, seats: ['B4', 'B5'], days: 21, route: 'NDLS → MMCT' },
    { cat: 'bus' as Category, item: buses[0], title: `${buses[0].operator} · ${buses[0].busType}`, sub: 'AC Sleeper × 1', img: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=80', price: 1190, seats: ['L4'], days: 30, route: 'Bengaluru → Hyderabad' },
    { cat: 'movie' as Category, item: movies[2], title: movies[2].title, sub: 'Dolby Atmos · 05:00 PM', img: movies[2].poster, price: 720, seats: ['F3', 'F4'], days: 38, route: 'PVR: Nexus Shantiniketan' },
    { cat: 'flight' as Category, item: flights[5], title: `${flights[5].from} → ${flights[5].to}`, sub: `${flights[5].airline} · Economy`, img: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80', price: 6980, seats: ['9C', '9D'], days: 45, route: 'BOM → GOI' },
    { cat: 'event' as Category, item: events[2], title: events[2].title, sub: 'General × 1', img: events[2].image, price: 1999, seats: [], days: 52, route: 'Nova Tech Hub, Bengaluru' },
    { cat: 'movie' as Category, item: movies[1], title: movies[1].title, sub: '2D · 02:45 PM', img: movies[1].poster, price: 480, seats: ['G2'], days: 64, route: 'Cinépolis: Concord' },
    { cat: 'train' as Category, item: trains[4], title: trains[4].name, sub: 'CC · 1 passenger', img: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=900&q=80', price: 565, seats: ['C12'], days: 73, route: 'PUNE → CSMT' },
    { cat: 'bus' as Category, item: buses[3], title: `${buses[3].operator} · ${buses[3].busType}`, sub: 'AC Seater × 2', img: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=900&q=80', price: 1880, seats: ['S10', 'S11'], days: 85, route: 'Bengaluru → Hyderabad' },
    { cat: 'event' as Category, item: events[4], title: events[4].title, sub: 'General × 3', img: events[4].image, price: 1047, seats: [], days: 96, route: 'Nova University Campus, Hyderabad' },
    { cat: 'flight' as Category, item: flights[7], title: `${flights[7].from} → ${flights[7].to}`, sub: `${flights[7].airline} · Economy`, img: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=900&q=80', price: 18400, seats: ['21A'], days: 112, route: 'BLR → SIN' },
    { cat: 'movie' as Category, item: movies[3], title: movies[3].title, sub: '2D · 06:15 PM', img: movies[3].poster, price: 560, seats: ['E4', 'E5'], days: 128, route: 'Cinépolis: Concord' },
    { cat: 'flight' as Category, item: flights[2], title: `${flights[2].from} → ${flights[2].to}`, sub: `${flights[2].airline} · Business`, img: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=900&q=80', price: 16800, seats: ['2A'], days: 145, route: 'DEL → BOM' },
    { cat: 'event' as Category, item: events[6], title: events[6].title, sub: 'VIP × 2', img: events[6].image, price: 5598, seats: [], days: 162, route: 'Candolim Beach Stage, Goa' },
  ];
  return base.map((b, i) => ({
    id: `bk-seed-${i + 1}`,
    reference: `TN-${b.cat.slice(0, 3).toUpperCase()}-PV${i + 1}`,
    userId: i % 3 === 0 ? 'preview-admin' : 'preview-user',
    userEmail: i % 3 === 0 ? 'preview-admin@ticketnova.local' : 'preview-user@ticketnova.local',
    category: b.cat,
    itemId: b.item.id,
    itemTitle: b.title,
    subtitle: b.sub,
    image: b.img,
    date: daysAgo(b.days).slice(0, 10),
    time: '06:00 PM',
    routeOrVenue: b.route,
    seats: b.seats,
    passengerCount: Math.max(1, b.seats.length || Number(b.sub.match(/×\s*(\d+)/)?.[1] || 1)),
    passengers: [{ name: i % 3 === 0 ? 'Preview Admin' : 'Preview Traveller', email: i % 3 === 0 ? 'preview-admin@ticketnova.local' : 'preview-user@ticketnova.local', phone: '+91 90000 00001' }],
    unitPrice: Math.round(b.price / Math.max(1, b.seats.length || Number(b.sub.match(/×\s*(\d+)/)?.[1] || 1))),
    subtotal: b.price,
    discount: 0,
    total: b.price,
    status: 'draft',
    paymentStatus: 'unpaid',
    paymentMethod: 'upi',
    selectedPaymentOption: 'UPI · Google Pay',
    inventorySource: 'preview',
    confirmationType: 'unpaid_draft',
    createdAt: daysAgo(b.days),
  }));
}

function read<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors in demo mode
  }
}

const getBookings = (): Booking[] => read(BOOKINGS_KEY, seedBookings());
const saveBookings = (bookings: Booking[]) => write(BOOKINGS_KEY, bookings);
const getCatalog = (): Catalog => read(CATALOG_KEY, CATALOG);
const saveCatalog = (catalog: Catalog) => write(CATALOG_KEY, catalog);

const seedFavourites: Favourite[] = [
  {
    id: 'fav-seed-movie', category: 'movie', itemId: CATALOG.movies[0].id, title: CATALOG.movies[0].title,
    subtitle: `${CATALOG.movies[0].genre.join(' · ')} · ${CATALOG.movies[0].rating}★`,
    image: CATALOG.movies[0].poster, createdAt: daysAgo(3),
  },
  {
    id: 'fav-seed-event', category: 'event', itemId: CATALOG.events[0].id, title: CATALOG.events[0].title,
    subtitle: `${CATALOG.events[0].city} · ${CATALOG.events[0].venue}`,
    image: CATALOG.events[0].image, createdAt: daysAgo(7),
  },
];
const seedNotifications: Notification[] = [
  {
    id: 'ntf-1', title: 'Welcome to TicketNova 2.0',
    body: 'Explore movies, travel and events with the new Smart Search Assistant. All inventory is preview-only.',
    type: 'system', to: '/assistant', read: false, createdAt: daysAgo(1),
  },
  {
    id: 'ntf-2', title: 'Preview bookings are simulated',
    body: 'Bookings made from the preview catalog are not genuine provider tickets. Live payments are disabled.',
    type: 'policy', to: '/cancellation-refund', read: false, createdAt: daysAgo(3),
  },
];

type ScopedRecord = { userId: string; [key: string]: unknown };
const getScoped = (key: string, seed: ScopedRecord[], userId: string): ScopedRecord[] =>
  read<ScopedRecord[]>(key, seed).filter((r) => r.userId === userId || !r.userId);
const saveScoped = (key: string, records: ScopedRecord[]) => write(key, records);

// Offline preview has no local accounts and no local OTPs. It only scopes preview
// bookings to the identity established by the real Express API + MongoDB + Twilio login.
function currentUser(): User | null {
  return read<User | null>(USER_KEY, null);
}

function requireUser(): User {
  const user = currentUser();
  if (!user) throw new Error('Please sign in to continue.');
  return user;
}

function requireAdmin(): User {
  const user = requireUser();
  if (user.role !== 'admin') throw new Error('Administrator access is required.');
  return user;
}

function delay<T>(value: T, ms = 220): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

function addDemoNotification(userId: string, input: Omit<Notification, 'id' | 'read' | 'createdAt'>) {
  const rows = read<ScopedRecord[]>(NOTIFICATIONS_KEY, seedNotifications.map((n) => ({ ...n, userId: 'preview-user' })));
  const item: ScopedRecord = {
    ...input,
    id: `ntf-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    read: false,
    createdAt: new Date().toISOString(),
    userId,
  };
  saveScoped(NOTIFICATIONS_KEY, [item, ...rows]);
}

export const demoEngine = {
  async getCatalog(): Promise<Catalog> {
    const catalog = getCatalog();
    const bookings = getBookings().filter((b) => b.status === 'confirmed');
    const movies = catalog.movies.map((m) => ({
      ...m,
      showtimes: m.showtimes.map((s) => {
        const extra = bookings
          .filter((b) => b.category === 'movie' && b.itemId === m.id && b.time === s.time)
          .flatMap((b) => b.seats);
        return { ...s, bookedSeats: Array.from(new Set([...s.bookedSeats, ...extra])) };
      }),
    }));
    return delay({ ...catalog, movies }, 180);
  },

  async getCoupons(): Promise<Coupon[]> {
    return delay(getCatalog().coupons, 80);
  },

  async validateCoupon(code: string, amount: number) {
    const coupon = getCatalog().coupons.find(
      (c) => c.code.toUpperCase() === code.trim().toUpperCase() && c.active,
    );
    if (!coupon) throw new Error('Coupon code is invalid or expired.');
    if (amount < coupon.minAmount) throw new Error(`Minimum booking amount for ${coupon.code} is ₹${coupon.minAmount}.`);
    const discount = discountForCoupon(coupon, amount);
    return delay({ coupon, discount });
  },

  async getBookings() {
    const user = requireUser();
    const all = getBookings();
    return delay(user.role === 'admin' ? all : all.filter((b) => b.userId === user.id));
  },

  async getBookingByReference(reference: string) {
    const user = requireUser();
    const booking = getBookings().find((b) => b.reference.toLowerCase() === reference.toLowerCase());
    if (!booking) throw new Error('Booking not found.');
    if (user.role !== 'admin' && booking.userId !== user.id) throw new Error('You do not have access to this booking.');
    return delay(booking);
  },

  async createBooking(payload: Omit<Booking, 'id' | 'reference' | 'userId' | 'userEmail' | 'status' | 'createdAt'>) {
    const user = requireUser();
    if (Math.abs(Number(payload.subtotal) - Number(payload.discount) - Number(payload.total)) > 1) {
      throw new Error('Booking total does not match subtotal minus discount.');
    }
    // No payment gateway is connected — local preview only saves unpaid drafts.
    const meta = { ...(payload.meta || {}) };
    delete meta.paymentStatus;
    delete meta.gateway;
    delete meta.razorpayOrderId;
    const booking: Booking = {
      ...payload,
      meta: { ...meta, gateway: 'None — payment gateway not connected', paymentStatus: 'unpaid' },
      id: `bk-${Date.now().toString(36)}`,
      reference: generateReference(payload.category),
      userId: user.id,
      userEmail: user.email,
      status: 'draft',
      paymentStatus: 'unpaid',
      paymentMethod: String(payload.paymentMethod || 'upi').slice(0, 40),
      selectedPaymentOption: payload.selectedPaymentOption,
      inventorySource: 'preview',
      confirmationType: 'unpaid_draft',
      createdAt: new Date().toISOString(),
    };
    saveBookings([booking, ...getBookings()]);
    addDemoNotification(user.id, {
      title: 'Unpaid booking draft saved',
      body: `${booking.reference} · ${booking.itemTitle}. Payment gateway integration coming soon — no charge was made and no ticket was confirmed.`,
      type: 'booking',
      to: '/my-bookings?tab=draft',
    });
    return delay(booking, 420);
  },

  async deleteDraft(id: string) {
    const user = requireUser();
    const bookings = getBookings();
    const booking = bookings.find((b) => b.id === id || b.reference === id);
    if (!booking) throw new Error('Booking not found.');
    if (user.role !== 'admin' && booking.userId !== user.id) throw new Error('You do not have access to this booking.');
    if (booking.status !== 'draft') throw new Error('Only unpaid drafts can be deleted.');
    saveBookings(bookings.filter((b) => b.id !== booking.id));
    return delay({ ok: true, reference: booking.reference });
  },

  async cancelBooking(id: string) {
    const user = requireUser();
    const bookings = getBookings();
    const booking = bookings.find((b) => b.id === id || b.reference === id);
    if (!booking) throw new Error('Booking not found.');
    if (user.role !== 'admin' && booking.userId !== user.id) throw new Error('You do not have access to this booking.');
    if (booking.status === 'cancelled') throw new Error('This booking is already cancelled.');
    if (booking.status === 'draft') throw new Error('Unpaid drafts should be removed instead of cancelled.');
    const updated = { ...booking, status: 'cancelled' as const };
    saveBookings(bookings.map((b) => b.id === booking.id ? updated : b));
    addDemoNotification(user.id, {
      title: 'Booking cancelled',
      body: `${booking.reference} was cancelled. No real money was charged.`,
      type: 'booking',
      to: '/my-bookings?tab=cancelled',
    });
    return delay(updated);
  },

  async getFavourites(): Promise<Favourite[]> {
    const user = requireUser();
    const rows = getScoped(FAVOURITES_KEY, seedFavourites.map((f) => ({ ...f, userId: 'usr-demo' })), user.id);
    return delay(rows.map(({ userId: _u, ...f }) => f as unknown as Favourite));
  },

  async addFavourite(payload: Omit<Favourite, 'id' | 'createdAt'>): Promise<Favourite> {
    const user = requireUser();
    const rows = read<ScopedRecord[]>(FAVOURITES_KEY, seedFavourites.map((f) => ({ ...f, userId: 'usr-demo' })));
    const existing = rows.find(
      (r) => r.userId === user.id && r.category === payload.category && r.itemId === payload.itemId,
    );
    if (existing) {
      const { userId: _u, ...rest } = existing;
      return delay(rest as unknown as Favourite);
    }
    const item: ScopedRecord = {
      ...payload,
      id: `fav-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      userId: user.id,
      createdAt: new Date().toISOString(),
    };
    saveScoped(FAVOURITES_KEY, [item, ...rows]);
    const { userId: _u, ...rest } = item;
    return delay(rest as unknown as Favourite);
  },

  async removeFavourite(category: Category, itemId: string) {
    const user = requireUser();
    const rows = read<ScopedRecord[]>(FAVOURITES_KEY, seedFavourites.map((f) => ({ ...f, userId: 'usr-demo' })));
    saveScoped(FAVOURITES_KEY, rows.filter(
      (r) => !(r.userId === user.id && r.category === category && r.itemId === itemId),
    ));
    return delay({ ok: true });
  },

  async getRecentlyViewed(): Promise<RecentViewItem[]> {
    const user = requireUser();
    const catalog = getCatalog();
    const byCategory: Record<Category, { id: string; title?: string; poster?: string; image?: string; from?: string; to?: string; airline?: string; venue?: string; name?: string; operator?: string; tagline?: string }[]> = {
      movie: catalog.movies, flight: catalog.flights, train: catalog.trains,
      bus: catalog.buses, event: catalog.events,
    };
    const rows = getScoped(RECENT_KEY, [
      { userId: 'usr-demo', category: 'flight', itemId: CATALOG.flights[0].id, viewedAt: daysAgo(1) },
      { userId: 'usr-demo', category: 'movie', itemId: CATALOG.movies[0].id, viewedAt: daysAgo(2) },
    ], user.id);
    return delay(rows
      .sort((a, b) => String(b.viewedAt).localeCompare(String(a.viewedAt)))
      .slice(0, 12)
      .map((r) => {
        const item = (byCategory[r.category as Category] || []).find((x) => x.id === r.itemId);
        if (!item) return null;
        return {
          category: r.category as Category,
          itemId: String(r.itemId),
          viewedAt: String(r.viewedAt),
          title: item.title || (item.from && item.to ? `${item.from} → ${item.to}` : item.name || item.operator || ''),
          subtitle: item.airline || item.venue || item.from || item.tagline || '',
          image: item.poster || item.image || '',
        };
      })
      .filter((x): x is RecentViewItem => Boolean(x)));
  },

  async recordRecentlyViewed(payload: { category: Category; itemId: string }) {
    const user = requireUser();
    const rows = read<ScopedRecord[]>(RECENT_KEY, []).filter(
      (r) => !(r.userId === user.id && r.category === payload.category && r.itemId === payload.itemId),
    );
    const viewedAt = new Date().toISOString();
    saveScoped(RECENT_KEY, [{ ...payload, userId: user.id, viewedAt }, ...rows].slice(0, 60));
    return delay({ ok: true, viewedAt }, 60);
  },

  async getNotifications(): Promise<Notification[]> {
    const user = requireUser();
    const rows = getScoped(NOTIFICATIONS_KEY, seedNotifications.map((n) => ({ ...n, userId: 'usr-demo' })), user.id);
    return delay(rows
      .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))
      .map(({ userId: _u, ...n }) => n as unknown as Notification));
  },

  async markNotificationRead(id: string) {
    const user = requireUser();
    const rows = read<ScopedRecord[]>(NOTIFICATIONS_KEY, seedNotifications.map((n) => ({ ...n, userId: 'usr-demo' })));
    const updated = rows.map((r) => (r.userId === user.id && r.id === id ? { ...r, read: true } : r));
    saveScoped(NOTIFICATIONS_KEY, updated);
    const { userId: _u, ...item } = updated.find((r) => r.id === id) || {};
    return delay(item as unknown as Notification);
  },

  async markAllNotificationsRead() {
    const user = requireUser();
    const rows = read<ScopedRecord[]>(NOTIFICATIONS_KEY, seedNotifications.map((n) => ({ ...n, userId: 'usr-demo' })));
    saveScoped(NOTIFICATIONS_KEY, rows.map((r) => (r.userId === user.id ? { ...r, read: true } : r)));
    return delay({ ok: true });
  },

  async createSupportTicket(payload: Omit<SupportTicket, 'id' | 'status' | 'createdAt'>): Promise<SupportTicket> {
    const user = requireUser();
    const ticket: SupportTicket = {
      ...payload,
      id: `tkt-${Date.now().toString(36)}`,
      status: 'open',
      createdAt: new Date().toISOString(),
    };
    saveScoped(TICKETS_KEY, [{ ...ticket, userId: user.id }, ...read<ScopedRecord[]>(TICKETS_KEY, [])]);
    addDemoNotification(user.id, {
      title: 'Support ticket received',
      body: `We received your ticket "${ticket.subject}". In preview mode no real support agent is assigned.`,
      type: 'support',
      to: '/dashboard?tab=support',
    });
    return delay(ticket);
  },

  async getSupportTickets(): Promise<SupportTicket[]> {
    const user = requireUser();
    return delay(getScoped(TICKETS_KEY, [], user.id)
      .map(({ userId: _u, ...t }) => t as unknown as SupportTicket)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  },

  assistantSuggestions() {
    return delay({ suggestions: ASSISTANT_SUGGESTIONS, previewOnly: true }, 60);
  },

  assistantQuery(query: string) {
    return delay(answerQuery(getCatalog(), query), 260);
  },

  platformStatus() {
    const providers = Object.fromEntries(
      (['movie', 'flight', 'train', 'bus', 'event'] as Category[]).map((category) => [category, {
        category, name: `${category[0].toUpperCase()}${category.slice(1)} Provider`,
        configured: false, status: 'not_configured', inventorySource: 'preview',
        docs: 'Configure provider API credentials in server/.env to activate genuine availability.',
      }]),
    );
    return delay({
      version: '2.0',
      mode: 'preview',
      inventory: {
        inventoryMode: 'preview',
        previewNotice: 'Catalog listings, fares and seat availability are simulated previews, not genuine provider availability.',
        liveAvailabilityEnabled: false,
        providers,
      },
      payments: demoPaymentConfig(),
    }, 60);
  },

  paymentConfig() {
    return delay(demoPaymentConfig(), 60);
  },

  paymentCheckoutOptions() {
    return delay(demoCheckoutOptions(), 60);
  },

  async adminStats() {
    requireAdmin();
    const all = getBookings();
    const confirmed = all.filter((b) => b.status === 'confirmed');
    const drafts = all.filter((b) => b.status === 'draft');
    const revenue = confirmed.reduce((sum, b) => sum + b.total, 0);
    const months = Array.from({ length: 8 }, (_, i) => {
      const d = new Date();
      d.setMonth(d.getMonth() - (7 - i));
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      return { month: d.toLocaleDateString('en-IN', { month: 'short' }), key, revenue: 0, bookings: 0 };
    });
    confirmed.forEach((b) => {
      const key = b.createdAt.slice(0, 7);
      const slot = months.find((m) => m.key === key);
      if (slot) {
        slot.revenue += b.total;
        slot.bookings += 1;
      }
    });
    const byCategory = (['movie', 'flight', 'train', 'bus', 'event'] as Category[]).map((category) => {
      const items = confirmed.filter((b) => b.category === category);
      return { category, bookings: items.length, revenue: items.reduce((s, b) => s + b.total, 0) };
    });
    // Honest counts from actual local preview bookings — no synthetic multipliers.
    return delay({
      totalRevenue: revenue,
      totalBookings: confirmed.length,
      draftCount: drafts.length,
      unpaidDraftValue: drafts.reduce((s, b) => s + b.total, 0),
      totalUsers: new Set(all.map((b) => b.userId)).size,
      activeListings: getCatalog().movies.length + getCatalog().flights.length + getCatalog().trains.length + getCatalog().buses.length + getCatalog().events.length,
      cancellationRate: all.length ? Math.round((all.filter((b) => b.status === 'cancelled').length / all.length) * 1000) / 10 : 0,
      monthly: months.map(({ month, revenue: r, bookings: b }) => ({ month, revenue: r, bookings: b })),
      byCategory,
      recentBookings: all.slice(0, 6),
    });
  },

  async adminBookings() {
    requireAdmin();
    return delay(getBookings());
  },

  /** No payment gateway is connected; there are no payment orders or refunds. */
  async adminPayments() {
    requireAdmin();
    return delay([]);
  },

  async adminUpdateBooking(id: string, status: 'draft' | 'cancelled') {
    requireAdmin();
    const bookings = getBookings();
    const booking = bookings.find((b) => b.id === id);
    if (!booking) throw new Error('Booking not found.');
    const updated = { ...booking, status };
    saveBookings(bookings.map((b) => b.id === id ? updated : b));
    return delay(updated);
  },

  /** Offline preview has no user registry; MongoDB-backed admin API returns real accounts. */
  async adminUsers() {
    requireAdmin();
    return delay([]);
  },

  async adminGetCatalog() {
    requireAdmin();
    return delay(getCatalog());
  },

  async adminUpsertItem(category: string, item: Record<string, unknown>) {
    requireAdmin();
    const catalog = getCatalog();
    const key = category as keyof Catalog;
    const list = catalog[key] as unknown as { id: string }[];
    const id = String(item.id || `custom-${Date.now().toString(36)}`);
    const existingIndex = list.findIndex((x) => x.id === id);
    const next = existingIndex >= 0
      ? list.map((x, i) => (i === existingIndex ? { ...x, ...item, id } : x))
      : [{ ...item, id }, ...list];
    (catalog as unknown as Record<string, unknown>)[category] = next;
    saveCatalog(catalog);
    return delay({ id, ...item });
  },

  async adminDeleteItem(category: string, id: string) {
    requireAdmin();
    const catalog = getCatalog();
    const key = category as keyof Catalog;
    const list = catalog[key] as unknown as { id: string }[];
    (catalog as unknown as Record<string, unknown>)[category] = list.filter((x) => x.id !== id);
    saveCatalog(catalog);
    return delay({ ok: true });
  },

  clearSession() {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(USER_KEY);
  },

  demoReset() {
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(BOOKINGS_KEY);
    localStorage.removeItem(CATALOG_KEY);
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(FAVOURITES_KEY);
    localStorage.removeItem(RECENT_KEY);
    localStorage.removeItem(NOTIFICATIONS_KEY);
    localStorage.removeItem(TICKETS_KEY);
  },

  getDefaultCatalog() {
    return CATALOG;
  },
};

export const demoDates = { futureDate };
