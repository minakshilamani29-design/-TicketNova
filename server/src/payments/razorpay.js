import crypto from 'crypto';
import { env } from '../config/env.js';
import { ApiError, httpError, serviceUnavailable, validationError } from '../lib/errors.js';

const RAZORPAY_API_URL = 'https://api.razorpay.com/v1';
const RAZORPAY_ORDERS_URL = `${RAZORPAY_API_URL}/orders`;

const razorpayFetch = async (path, options = {}) => {
  if (!razorpayTestAvailable()) {
    throw serviceUnavailable('Razorpay Test Mode is not configured.');
  }
  const auth = Buffer.from(`${env.razorpay.keyId}:${env.razorpay.keySecret}`).toString('base64');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`${RAZORPAY_API_URL}${path}`, {
      ...options,
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });
    const json = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw serviceUnavailable(json?.error?.description || `Razorpay request failed (HTTP ${response.status}).`);
    }
    return json;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err.name === 'AbortError') throw serviceUnavailable('Razorpay Test Mode request timed out.');
    throw serviceUnavailable('Unable to reach Razorpay Test Mode. Please retry.');
  } finally {
    clearTimeout(timer);
  }
};

/**
 * DORMANT REFERENCE ADAPTER — NOT ACTIVE.
 * No payment gateway is connected in this build. This file is kept solely as a
 * reusable adapter sketch for a future explicitly authorized integration; it is
 * not imported by app.js or any active route. Do not enable until requested.
 *
 * Official Razorpay Test Mode integration.
 *
 * Live payments are hard-disabled in this build (env.razorpay.livePaymentsEnabled === false).
 * Test orders and signature verification only become available when the operator configures
 * RAZORPAY_KEY_ID (rzp_test_*), RAZORPAY_KEY_SECRET, and RAZORPAY_TEST_MODE=true.
 *
 * IMPORTANT: A verified test payment does NOT convert preview inventory into a genuine
 * provider-confirmed ticket. All bookings created from the preview catalog are marked
 * `inventorySource: 'preview'` and `confirmationType: 'preview'`.
 */
export const razorpayTestAvailable = () =>
  env.razorpay.configured && env.razorpay.testModeEnabled && env.razorpay.isTestKeyId;

export function getPaymentConfig() {
  return {
    mode: env.razorpay.livePaymentsEnabled ? 'live' : 'test',
    livePaymentsEnabled: env.razorpay.livePaymentsEnabled,
    razorpayTestAvailable: razorpayTestAvailable(),
    razorpayKeyId: razorpayTestAvailable() ? env.razorpay.keyId : null,
    checkoutScriptUrl: 'https://checkout.razorpay.com/v1/checkout.js',
    currency: 'INR',
    inventoryMode: 'preview',
    previewOnly: true,
    notice:
      'Live payments are disabled until merchant approval. Preview inventory never produces genuine provider-confirmed tickets.',
  };
}

export async function createRazorpayTestOrder({ amount, receipt, notes = {} }) {
  if (!razorpayTestAvailable()) {
    throw serviceUnavailable(
      'Razorpay Test Mode is not configured. Set RAZORPAY_KEY_ID (rzp_test_*), RAZORPAY_KEY_SECRET and RAZORPAY_TEST_MODE=true to enable test orders.',
      { mode: 'test', livePaymentsEnabled: false },
    );
  }
  const amountPaise = Math.round(Number(amount) * 100);
  if (!Number.isFinite(amountPaise) || amountPaise < 100 || amountPaise > 4_000_000_000) {
    throw validationError('Amount must be between ₹1 and ₹4,00,00,000.');
  }
  const json = await razorpayFetch('/orders', {
    method: 'POST',
    body: JSON.stringify({
      amount: amountPaise,
      currency: 'INR',
      receipt: String(receipt || `tn_${Date.now()}`).slice(0, 40),
      notes: { ...notes, ticketnova_mode: 'test', inventory_source: 'preview' },
    }),
  });
  return {
    id: json.id,
    amount: json.amount,
    amountInRupees: json.amount / 100,
    currency: json.currency,
    keyId: env.razorpay.keyId,
    mode: 'test',
    verified: false,
    inventorySource: 'preview',
    livePaymentsEnabled: false,
  };
}

/** Reconcile a verified payment against Razorpay's authoritative payment record. */
export async function fetchRazorpayPayment(paymentId) {
  if (!/^pay_[A-Za-z0-9]+$/.test(String(paymentId || ''))) {
    throw validationError('Invalid payment ID.');
  }
  const payment = await razorpayFetch(`/payments/${encodeURIComponent(paymentId)}`);
  return {
    id: payment.id,
    orderId: payment.order_id,
    amount: payment.amount,
    currency: payment.currency,
    status: payment.status,
    captured: payment.status === 'captured',
  };
}

/** Initiate a test-mode refund. Live/money refunds are never issued by preview inventory. */
export async function createRazorpayRefund({ paymentId, amount, reason = 'Preview booking cancelled', notes = {} }) {
  if (!/^pay_[A-Za-z0-9]+$/.test(String(paymentId || ''))) {
    throw validationError('Invalid Razorpay test payment ID.');
  }
  const body = {
    reason: String(reason).slice(0, 200),
    notes: { ...notes, ticketnova_mode: 'test', inventory_source: 'preview' },
  };
  if (amount !== undefined && amount !== null) {
    const paise = Math.round(Number(amount) * 100);
    if (!Number.isFinite(paise) || paise <= 0) throw validationError('Refund amount must be positive.');
    body.amount = paise;
  }
  const json = await razorpayFetch(`/payments/${encodeURIComponent(paymentId)}/refund`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
  return {
    id: json.id,
    paymentId: json.payment_id,
    amount: (json.amount || 0) / 100,
    currency: json.currency || 'INR',
    status: json.status,
    mode: 'test',
    inventorySource: 'preview',
    livePaymentsEnabled: false,
  };
}

/** Normalize verified Razorpay webhook payloads into a small event descriptor. */
export function classifyWebhookEvent(payload) {
  const event = payload?.event || '';
  const entity = payload?.payload?.payment?.entity || payload?.payload?.refund?.entity || {};
  return {
    event,
    eventId: payload?.id || '',
    orderId: entity?.order_id || '',
    paymentId: entity?.payment_id || entity?.id || '',
    refundId: payload?.event?.startsWith('refund.') ? entity?.id || '' : '',
    status: entity?.status || '',
    amount: entity?.amount ? entity.amount / 100 : undefined,
  };
}

const timingSafeEqualHex = (a, b) => {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
  } catch {
    return false;
  }
};

export function verifyRazorpayTestSignature({ orderId, paymentId, signature }) {
  if (!razorpayTestAvailable()) {
    throw serviceUnavailable('Razorpay Test Mode is not configured.');
  }
  if (!orderId || !paymentId || !signature) {
    throw validationError('orderId, paymentId and signature are required.');
  }
  const expected = crypto
    .createHmac('sha256', env.razorpay.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  if (!timingSafeEqualHex(expected, signature)) {
    throw httpError('Invalid Razorpay test payment signature.', 401, 'INVALID_PAYMENT_SIGNATURE');
  }
  return {
    orderId,
    paymentId,
    mode: 'test',
    verified: true,
    inventorySource: 'preview',
    confirmationType: 'preview',
    livePaymentsEnabled: false,
    verifiedAt: new Date().toISOString(),
  };
}

export function verifyRazorpayWebhook(rawBody, signature) {
  if (!env.razorpay.webhookSecret || !signature || typeof rawBody !== 'string') return false;
  const expected = crypto
    .createHmac('sha256', env.razorpay.webhookSecret)
    .update(rawBody)
    .digest('hex');
  return timingSafeEqualHex(expected, signature);
}
