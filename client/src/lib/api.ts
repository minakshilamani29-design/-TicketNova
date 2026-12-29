import { demoEngine } from './demoEngine';
import type { User } from '../types';

const TOKEN_KEY = 'ticketnova_token';
const PREVIEW_USER_KEY = 'ticketnova_preview_user';
export const API_BASE_URL = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:4000/api';
const BASE_URL = API_BASE_URL.replace(/\/+$/, '');

export interface BackendHealth {
  status: string;
  mode: string;
  version: string;
  apiBaseUrl: string;
  inventoryMode: string;
  backendConnected: boolean;
  databaseConnected?: boolean;
  databaseStatus?: string;
  message?: string;
  code?: string;
  livePaymentsEnabled: boolean;
  gatewayConnected: boolean;
  paymentNotice: string;
  razorpayTestAvailable: boolean;
  timestamp: string;
}

/** Carries the HTTP status/code so callers can distinguish auth failures from outages. */
export class ApiRequestError extends Error {
  readonly status: number;
  readonly code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
  }
}

let demoFallback = false;
let recoveryTimer: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<(demo: boolean) => void>();

export const isDemoMode = () => demoFallback;
export const onDemoModeChange = (cb: (demo: boolean) => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
const stopRecovery = () => {
  if (recoveryTimer !== null) {
    clearInterval(recoveryTimer);
    recoveryTimer = null;
  }
};

const setDemoMode = (value: boolean) => {
  if (demoFallback === value) return;
  demoFallback = value;
  listeners.forEach((cb) => cb(value));
  // If we dropped into demo mode because the API was unavailable, keep probing
  // /api/health so the app automatically reconnects once the backend starts.
  if (value && typeof window !== 'undefined' && recoveryTimer === null) {
    recoveryTimer = setInterval(() => {
      void checkBackendHealth().then((health) => {
        if (health?.backendConnected) {
          stopRecovery();
          setDemoMode(false);
        }
      });
    }, 5000);
  } else if (!value) {
    stopRecovery();
  }
};

/** Lightweight readiness probe against the Express API. Never falls back to demo data. */
export async function checkBackendHealth(timeoutMs = 2500): Promise<BackendHealth | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${BASE_URL}/health`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    const json = (await res.json()) as BackendHealth;
    if (!res.ok || !json?.backendConnected || json.databaseConnected === false) return null;
    return json;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Manually reconnect to the Express backend and leave demo fallback if it responds. */
export async function reconnectToBackend(): Promise<boolean> {
  const health = await checkBackendHealth();
  if (health?.backendConnected) {
    setDemoMode(false);
    return true;
  }
  if (!demoFallback) setDemoMode(true);
  return false;
}

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};
export const setToken = (token: string | null) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
};

/** Stores the authenticated identity for offline preview scoping — never grants access by itself. */
export const setPreviewUser = (user: User | null) => {
  try {
    if (user) localStorage.setItem(PREVIEW_USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(PREVIEW_USER_KEY);
  } catch {
    // ignore
  }
};

const OFFLINE_AUTH_ERROR = 'Backend is offline. Sign-up, email/password sign-in and accounts require the Express API with MongoDB configured.';

/** Defense in depth: never render raw database/driver/stack details in the UI. */
export function safeErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : typeof err === 'string' ? err : '';
  const fallback = 'The server could not complete this request. Please retry or check the API logs.';
  if (!raw) return fallback;
  const dbLeak = /(mongodb|mongoose|mongoServerError|E11000|Cast to ObjectId|node_modules|ECONNREFUSED|ENOTFOUND|\.js:\d+:\d+|\s+at\s+\S+\s+\()/i;
  if (dbLeak.test(raw) || raw.length > 300) return fallback;
  return raw;
}

async function demoRoute<T>(method: string, path: string, body?: Record<string, unknown>): Promise<T> {
  const parts = path.replace(/^\/+/, '').split('/');

  // Authentication is never simulated offline: no local accounts and no local OTPs.
  if (parts[0] === 'auth') throw new Error(OFFLINE_AUTH_ERROR);
  if (parts[0] === 'catalog' && method === 'GET') return demoEngine.getCatalog() as T;
  if (parts[0] === 'coupons') {
    if (parts[1] === 'validate' && method === 'POST') return demoEngine.validateCoupon(String(body?.code), Number(body?.amount)) as T;
    if (method === 'GET') return demoEngine.getCoupons() as T;
  }
  if (parts[0] === 'bookings') {
    if (parts.length === 1 && method === 'GET') return demoEngine.getBookings() as T;
    if (parts.length === 1 && method === 'POST') return demoEngine.createBooking(body as never) as T;
    if (parts[1] === 'ref' && parts[2] && method === 'GET') return demoEngine.getBookingByReference(parts[2]) as T;
    if (parts[2] === 'cancel' && method === 'POST') return demoEngine.cancelBooking(parts[1]) as T;
    if (parts[2] === 'draft' && method === 'DELETE') return demoEngine.deleteDraft(parts[1]) as T;
  }
  if (parts[0] === 'platform' && parts[1] === 'status' && method === 'GET') return demoEngine.platformStatus() as T;
  if (parts[0] === 'payments' && parts[1] === 'config' && method === 'GET') return demoEngine.paymentConfig() as T;
  if (parts[0] === 'payments' && parts[1] === 'checkout' && parts[2] === 'options' && method === 'GET') return demoEngine.paymentCheckoutOptions() as T;
  if (parts[0] === 'assistant') {
    if (parts[1] === 'suggestions' && method === 'GET') return demoEngine.assistantSuggestions() as T;
    if (parts[1] === 'query' && method === 'POST') return demoEngine.assistantQuery(String(body?.query || '')) as T;
  }
  if (parts[0] === 'dashboard') {
    if (parts[1] === 'favourites') {
      if (parts.length === 2 && method === 'GET') return demoEngine.getFavourites() as T;
      if (parts.length === 2 && method === 'POST') return demoEngine.addFavourite(body as never) as T;
      if (parts.length === 4 && method === 'DELETE') return demoEngine.removeFavourite(parts[2] as never, parts[3]) as T;
    }
    if (parts[1] === 'recently-viewed') {
      if (parts.length === 2 && method === 'GET') return demoEngine.getRecentlyViewed() as T;
      if (parts.length === 2 && method === 'POST') return demoEngine.recordRecentlyViewed(body as never) as T;
    }
    if (parts[1] === 'notifications') {
      if (parts.length === 2 && method === 'GET') return demoEngine.getNotifications() as T;
      if (parts.length === 3 && parts[2] === 'read-all' && method === 'PATCH') return demoEngine.markAllNotificationsRead() as T;
      if (parts.length === 4 && parts[3] === 'read' && method === 'PATCH') return demoEngine.markNotificationRead(parts[2]) as T;
    }
    if (parts[1] === 'support' && parts[2] === 'tickets') {
      if (parts.length === 3 && method === 'GET') return demoEngine.getSupportTickets() as T;
      if (parts.length === 3 && method === 'POST') return demoEngine.createSupportTicket(body as never) as T;
    }
  }
  if (parts[0] === 'admin') {
    if (parts[1] === 'stats' && method === 'GET') return demoEngine.adminStats() as T;
    if (parts[1] === 'bookings') {
      if (parts.length === 2 && method === 'GET') return demoEngine.adminBookings() as T;
      if (parts.length === 3 && method === 'PATCH') return demoEngine.adminUpdateBooking(parts[2], body?.status as 'draft' | 'cancelled') as T;
    }
    if (parts[1] === 'users' && method === 'GET') return demoEngine.adminUsers() as T;
    if (parts[1] === 'payments' && method === 'GET') return demoEngine.adminPayments() as T;
    if (parts[1] === 'catalog') {
      if (parts.length === 2 && method === 'GET') return demoEngine.adminGetCatalog() as T;
      const category = parts[2];
      const itemId = parts[3];
      if (parts.length === 3 && method === 'POST') return demoEngine.adminUpsertItem(category, body ?? {}) as T;
      if (parts.length === 4 && method === 'PUT') return demoEngine.adminUpsertItem(category, { ...body, id: itemId }) as T;
      if (parts.length === 4 && method === 'DELETE') return demoEngine.adminDeleteItem(category, itemId) as T;
    }
  }
  throw new Error(`Demo mode does not recognise ${method} ${path}`);
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  if (demoFallback) return demoRoute<T>(method, path, body as Record<string, unknown> | undefined);
  const token = getToken();
  try {
    const res = await fetch(`${BASE_URL}/${path.replace(/^\/+/, '')}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    let json: unknown = null;
    try {
      json = await res.json();
    } catch {
      json = null;
    }
    if (!res.ok) {
      const body = json as { message?: string; code?: string } | null;
      const message = safeErrorMessage(body?.message || `Request failed (${res.status})`);
      if (res.status === 401 && !path.startsWith('auth/')) setToken(null);
      throw new ApiRequestError(message, res.status, body?.code);
    }
    if (json && typeof json === 'object' && 'data' in json) {
      return (json as { data: T }).data;
    }
    return json as T;
  } catch (err) {
    // Offline preview fallback for catalog/checkout only — never for authentication.
    if (err instanceof TypeError) {
      if (path.startsWith('auth/')) throw new Error(OFFLINE_AUTH_ERROR);
      setDemoMode(true);
      return demoRoute<T>(method, path, body as Record<string, unknown> | undefined);
    }
    throw err;
  }
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  put: <T>(path: string, body?: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  delete: <T>(path: string) => request<T>('DELETE', path),
};
