import { beforeEach, describe, expect, it, vi } from 'vitest';
import rawCatalog from '../../../shared/catalog.json';
import { answerQuery, ASSISTANT_SUGGESTIONS } from '../../../shared/assistantEngine.js';
import { demoEngine } from './demoEngine';
import { buildTicketPreviewHtml } from './ticketPreview';
import { setPreviewUser, setToken } from './api';
import type { Booking, Catalog, User } from '../types';

const previewUser: User = {
  id: 'preview-user', name: 'Preview Traveller', email: 'preview-user@ticketnova.local',
  role: 'user', phone: '+919000000001', phoneVerified: true, createdAt: '2026-01-01T00:00:00.000Z',
};
const previewAdmin: User = { ...previewUser, id: 'preview-admin', name: 'Preview Admin', email: 'preview-admin@ticketnova.local', role: 'admin' };

const catalog = rawCatalog as unknown as Catalog;
const sampleBooking: Booking = {
  id: 'bk-test',
  reference: 'TN-MOV-TEST123',
  userId: 'preview-user',
  category: 'movie',
  itemId: catalog.movies[0].id,
  itemTitle: `${catalog.movies[0].title} <Test>`,
  subtitle: 'IMAX 3D · 07:00 PM',
  image: '',
  date: '2026-12-30',
  time: '07:00 PM',
  routeOrVenue: 'Nova IMAX, Phoenix Palladium',
  seats: ['D4', 'D5'],
  passengerCount: 2,
  passengers: [{ name: 'Maya & Co <script>' }],
  unitPrice: 600,
  subtotal: 1200,
  discount: 0,
  total: 1200,
  status: 'draft',
  paymentStatus: 'unpaid',
  paymentMethod: 'upi',
  selectedPaymentOption: 'UPI · Google Pay',
  inventorySource: 'preview',
  confirmationType: 'unpaid_draft',
  createdAt: '2026-12-28T10:00:00.000Z',
};

describe('shared Smart Search Assistant engine', () => {
  it('answers natural-language route queries with preview results and an explicit notice', () => {
    const answer = answerQuery(catalog, 'cheapest flights from Delhi to Mumbai');
    expect(answer.intent).toBeTruthy();
    expect(answer.reply).toBeTruthy();
    expect(answer.results.length).toBeGreaterThan(0);
    expect(answer.results.every((r) => r.category === 'flight')).toBe(true);
    expect(answer.notice).toMatch(/preview inventory/i);
  });

  it('supports movie discovery and returns navigation suggestions', () => {
    const answer = answerQuery(catalog, 'sci-fi movies in Mumbai');
    expect(answer.results.length).toBeGreaterThan(0);
    expect(answer.suggestions.length).toBeGreaterThan(0);
    expect(answer.notice).toMatch(/preview/i);
    expect(ASSISTANT_SUGGESTIONS.length).toBeGreaterThan(0);
  });

  it('always discloses preview inventory for unknown queries', () => {
    const answer = answerQuery(catalog, 'something completely unrelated xyzzy');
    expect(answer.notice).toMatch(/preview/i);
    expect(Array.isArray(answer.results)).toBe(true);
  });
});

describe('downloadable ticket preview', () => {
  it('contains booking details, preview warning and escaped HTML', () => {
    const html = buildTicketPreviewHtml(sampleBooking);
    expect(html).toContain('TN-MOV-TEST123');
    expect(html).toContain('SIMULATED PREVIEW ONLY');
    expect(html).toContain('Not valid for entry');
    expect(html).toContain('&lt;Test&gt;');
    expect(html).not.toContain('<script>');
  });
});

describe('client demo engine — preview payments and dashboard workspace', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    setToken(null);
  });

  it('disables all payment gateways and reports preview-only platform status', async () => {
    const config = await demoEngine.paymentConfig();
    expect(config.mode).toBe('disabled');
    expect(config.gatewayEnabled).toBe(false);
    expect(config.gatewayConnected).toBe(false);
    expect(config.livePaymentsEnabled).toBe(false);
    expect(config.razorpayTestAvailable).toBe(false);
    expect(config.razorpayKeyId).toBeNull();
    expect(config.checkoutScriptUrl).toBeNull();
    expect(config.notice).toBe('Payment gateway integration coming soon.');

    const status = await demoEngine.platformStatus();
    expect(status.inventory.inventoryMode).toBe('preview');
    expect(status.inventory.liveAvailabilityEnabled).toBe(false);
    expect(status.payments.livePaymentsEnabled).toBe(false);
    expect(status.payments.gatewayConnected).toBe(false);
  });

  it('saves unpaid drafts only and deletes them without fake confirmations', async () => {
    setPreviewUser(previewUser);
    const created = await demoEngine.createBooking({
      category: 'movie',
      itemId: catalog.movies[0].id,
      itemTitle: catalog.movies[0].title,
      subtitle: 'IMAX 3D · 07:00 PM',
      image: '',
      date: '2026-12-30',
      time: '07:00 PM',
      routeOrVenue: 'Nova IMAX, Phoenix Palladium',
      seats: ['D4'],
      passengerCount: 1,
      passengers: [{ name: 'Maya Traveller' }],
      unitPrice: 600,
      subtotal: 600,
      discount: 0,
      total: 600,
      paymentMethod: 'upi',
      selectedPaymentOption: 'UPI · Google Pay',
      meta: { paymentStatus: 'paid', gateway: 'Spoofed gateway' },
    });
    expect(created.status).toBe('draft');
    expect(created.paymentStatus).toBe('unpaid');
    expect(created.confirmationType).toBe('unpaid_draft');
    expect(created.inventorySource).toBe('preview');
    expect(created.meta?.paymentStatus).toBe('unpaid');
    expect(created.meta?.gateway).toBe('None — payment gateway not connected');

    const notifications = await demoEngine.getNotifications();
    expect(notifications.some((n) => n.body.includes(created.reference))).toBe(true);
    expect(notifications[0].to).toContain('/my-bookings?tab=draft');

    await expect(demoEngine.cancelBooking(created.id)).rejects.toThrow(/removed instead/i);
    await demoEngine.deleteDraft(created.id);
    expect((await demoEngine.getBookings()).some((b) => b.id === created.id)).toBe(false);
  });

  it('supports favourites, recently viewed, support tickets and admin payment ledger', async () => {
    setPreviewUser(previewUser);
    const fav = await demoEngine.addFavourite({
      category: 'flight',
      itemId: catalog.flights[0].id,
      title: 'Delhi → Mumbai',
      subtitle: 'IndiGo · 06:20',
      image: '',
      meta: { from: 'New Delhi', to: 'Mumbai' },
    });
    expect((await demoEngine.getFavourites()).some((f) => f.id === fav.id)).toBe(true);
    await demoEngine.removeFavourite('flight', catalog.flights[0].id);
    expect((await demoEngine.getFavourites()).some((f) => f.id === fav.id)).toBe(false);

    await demoEngine.recordRecentlyViewed({ category: 'movie', itemId: catalog.movies[0].id });
    expect((await demoEngine.getRecentlyViewed()).some((r) => r.itemId === catalog.movies[0].id)).toBe(true);

    const ticket = await demoEngine.createSupportTicket({
      subject: 'Preview booking help',
      category: 'booking',
      message: 'How do I download a ticket preview?',
    });
    expect(ticket.status).toBe('open');
    expect((await demoEngine.getSupportTickets()).some((t) => t.id === ticket.id)).toBe(true);

    await expect(demoEngine.adminPayments()).rejects.toThrow(/administrator/i);
    setPreviewUser(previewAdmin);
    expect(await demoEngine.adminPayments()).toEqual([]);
  });
});

describe('backend health check and reconnect', () => {
  const health = {
    status: 'ok', mode: 'mongo-test-fixture', version: '2.0', apiBaseUrl: '/api',
    inventoryMode: 'preview', backendConnected: true,
    livePaymentsEnabled: false, gatewayConnected: false, paymentNotice: 'Payment gateway integration coming soon.', razorpayTestAvailable: false,
    timestamp: new Date().toISOString(),
  };

  it('reports healthy Express backend and exits offline fallback on reconnect', async () => {
    const originalFetch = globalThis.fetch;
    vi.resetModules();
    try {
      const { API_BASE_URL, checkBackendHealth, isDemoMode, reconnectToBackend } = await import('./api');
      globalThis.fetch = vi.fn().mockResolvedValue({
        ok: true, status: 200, json: async () => health,
      }) as unknown as typeof fetch;
      expect(API_BASE_URL).toMatch(/\/api$/);
      expect(await checkBackendHealth()).toMatchObject({ backendConnected: true, livePaymentsEnabled: false });
      expect(await reconnectToBackend()).toBe(true);
      expect(isDemoMode()).toBe(false);
    } finally {
      globalThis.fetch = originalFetch;
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });

  it('returns null when the backend health endpoint is unreachable', async () => {
    const originalFetch = globalThis.fetch;
    vi.resetModules();
    try {
      const { checkBackendHealth } = await import('./api');
      globalThis.fetch = vi.fn().mockRejectedValue(new TypeError('fetch failed')) as unknown as typeof fetch;
      expect(await checkBackendHealth(100)).toBeNull();
    } finally {
      globalThis.fetch = originalFetch;
      vi.unstubAllEnvs();
      vi.resetModules();
    }
  });
});
