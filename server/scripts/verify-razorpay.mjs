/**
 * End-to-end verification that payment gateways are fully disconnected.
 * Confirms: backend health reports gateway disabled, /payments/config is disabled,
 * all Razorpay endpoints return 503 (no order/signature/webhook side effects),
 * and bookings are persisted only as unpaid drafts (never confirmed).
 *
 * No external calls, no secrets, no real payments.
 * Run with: node server/scripts/verify-razorpay.mjs
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

process.env.PORT = '0';
process.env.NODE_ENV = 'development';
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/ticketnova_verify_fixture';
process.env.JWT_SECRET = 'verification_only_signing_key_at_least_32_chars';
delete process.env.RAZORPAY_TEST_MODE;
delete process.env.RAZORPAY_KEY_ID;
delete process.env.RAZORPAY_KEY_SECRET;
delete process.env.RAZORPAY_WEBHOOK_SECRET;

const { createApp } = await import('../src/app.js');
const { createVerifyFixtureStore } = await import('./verify-fixture-store.mjs');

const app = createApp(createVerifyFixtureStore());
const server = app.listen(0);
await new Promise((resolve) => server.once('listening', resolve));
const base = `http://127.0.0.1:${server.address().port}/api`;

const get = async (p, headers = {}) => {
  const r = await fetch(base + p, { headers, signal: AbortSignal.timeout(5000) });
  return { status: r.status, json: await r.json() };
};
const post = async (p, body, headers = {}) => {
  const r = await fetch(base + p, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(5000),
  });
  return { status: r.status, json: await r.json() };
};
const del = async (p, headers = {}) => {
  const r = await fetch(base + p, { method: 'DELETE', headers, signal: AbortSignal.timeout(5000) });
  return { status: r.status, json: await r.json() };
};
const check = (name, ok, detail) => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail !== undefined ? `: ${JSON.stringify(detail)}` : ''}`);
  if (!ok) process.exitCode = 1;
};

try {
  const health = await get('/health');
  check('GET /api/health', health.status === 200 && health.json.backendConnected === true, { status: health.status, backendConnected: health.json.backendConnected });
  check('health reports gateway disconnected', health.json.livePaymentsEnabled === false && health.json.gatewayConnected === false, { livePaymentsEnabled: health.json.livePaymentsEnabled, gatewayConnected: health.json.gatewayConnected });
  check('health reports payment notice', health.json.paymentNotice === 'Payment gateway integration coming soon.', health.json.paymentNotice);

  const cfg = await get('/payments/config');
  const cfgData = cfg.json.data || cfg.json;
  check('GET /api/payments/config disabled', cfg.status === 200 && cfgData.mode === 'disabled' && cfgData.gatewayEnabled === false && cfgData.gatewayConnected === false, cfgData);
  check('config exposes no checkout key or script', cfgData.razorpayKeyId === null && cfgData.checkoutScriptUrl === null && cfgData.razorpayTestAvailable === false);
  check('config includes the coming-soon notice', cfgData.notice === 'Payment gateway integration coming soon.' && typeof cfgData.detail === 'string' && cfgData.detail.length > 10);

  const cors = await get('/payments/config', { Origin: 'http://localhost:5173' });
  check('CORS allows http://localhost:5173', cors.status === 200);
  const badOrigin = await get('/payments/config', { Origin: 'https://evil.example' });
  check('CORS blocks untrusted origin', badOrigin.status === 403 && badOrigin.json.code === 'CORS_ORIGIN_DENIED', badOrigin.status);

  // Register + login a real account for authenticated calls.
  const reg = await post('/auth/register', { name: 'Draft User', email: 'drafts@example.com', password: 'RealPass@123', phone: '+919876500009' });
  const login = await post('/auth/login', { email: 'drafts@example.com', phone: '+919876500009', password: 'RealPass@123' });
  check('real account registration + login', reg.status === 201 && login.status === 200 && Boolean(login.json.data?.token), { reg: reg.status, login: login.status });
  const auth = { Authorization: `Bearer ${login.json.data.token}` };

  // Every payment-processing endpoint must be hard-disabled.
  const order = await post('/payments/razorpay/order', { amount: 1200, receipt: 'tn_verify_receipt' }, auth);
  check('POST /api/payments/razorpay/order returns 503', order.status === 503 && order.json.code === 'PAYMENT_GATEWAY_NOT_CONNECTED', { status: order.status, code: order.json.code, message: order.json.message });

  const verify = await post('/payments/razorpay/verify', { orderId: 'order_fake', paymentId: 'pay_fake', signature: '0'.repeat(64) }, auth);
  check('POST /api/payments/razorpay/verify returns 503', verify.status === 503 && verify.json.code === 'PAYMENT_GATEWAY_NOT_CONNECTED', verify.status);

  const refund = await post('/payments/razorpay/refund', { orderId: 'order_fake' }, auth);
  check('POST /api/payments/razorpay/refund returns 503', refund.status === 503 && refund.json.code === 'PAYMENT_GATEWAY_NOT_CONNECTED', refund.status);

  const payload = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: { id: 'pay_fake', order_id: 'order_fake', status: 'captured', amount: 120000 } } } });
  const whSig = crypto.createHmac('sha256', 'any_secret').update(payload).digest('hex');
  const wh = await post('/payments/razorpay/webhook', payload, { 'x-razorpay-signature': whSig });
  check('POST /api/payments/razorpay/webhook returns 503', wh.status === 503 && wh.json.code === 'PAYMENT_GATEWAY_NOT_CONNECTED', wh.status);

  // Booking creation must produce an unpaid draft only.
  const bookingPayload = {
    category: 'movie', itemId: 'mov-interstellar', itemTitle: 'Interstellar', subtitle: 'IMAX',
    image: '', date: '2026-12-30', time: '07:00 PM', routeOrVenue: 'Nova IMAX',
    seats: ['D4'], passengerCount: 1, passengers: [{ name: 'Draft User' }],
    unitPrice: 600, subtotal: 600, discount: 0, total: 600,
    paymentMethod: 'upi', selectedPaymentOption: 'UPI · Google Pay',
    meta: { paymentStatus: 'paid', gateway: 'Spoofed', razorpayOrderId: 'order_fake' },
  };
  const created = await post('/bookings', bookingPayload, auth);
  const booking = created.json.data || created.json;
  check('POST /api/bookings creates a draft', created.status === 201 && booking.status === 'draft' && booking.paymentStatus === 'unpaid', { status: created.status, bookingStatus: booking.status, paymentStatus: booking.paymentStatus });
  check('draft is never confirmed and has no payment gateway', booking.confirmationType === 'unpaid_draft' && booking.status !== 'confirmed' && booking.meta?.gateway === 'None — payment gateway not connected');
  check('spoofed payment meta is stripped', !booking.meta?.razorpayOrderId && booking.meta?.paymentStatus === 'unpaid', booking.meta);

  const list = await get('/bookings', auth);
  const listData = list.json.data || list.json;
  check('GET /api/bookings returns the unpaid draft', list.status === 200 && Array.isArray(listData) && listData.some((b) => b.reference === booking.reference && b.status === 'draft'));

  const byRef = await get(`/bookings/ref/${booking.reference}`, auth);
  const refData = byRef.json.data || byRef.json;
  check('GET /api/bookings/ref/:reference returns draft', byRef.status === 200 && refData.reference === booking.reference && refData.paymentStatus === 'unpaid');

  const removed = await del(`/bookings/${booking.id}/draft`, auth);
  check('DELETE /api/bookings/:id/draft removes unpaid draft', removed.status === 200 && (removed.json.data?.ok === true || removed.json.ok === true), removed.status);

  const after = await get('/bookings', auth);
  const afterData = after.json.data || after.json;
  check('draft is gone after delete', Array.isArray(afterData) && !afterData.some((b) => b.reference === booking.reference));

  const platform = await get('/platform/status');
  const p = platform.json.data || platform.json;
  check('GET /api/platform/status reports disabled payments', platform.status === 200 && p.payments?.livePaymentsEnabled === false && p.payments?.gatewayConnected === false, p.payments);
} finally {
  server.closeAllConnections?.();
  server.close();
}
