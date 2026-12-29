/**
 * Live fictional-account authentication smoke test against the running Express +
 * MongoDB API (default http://localhost:4000/api). Does NOT start a backend, does
 * NOT change MONGO_URI, and uses only unique @example.test fictional accounts.
 *
 * Run with: npm run verify:live-auth
 * Optional: LIVE_API_URL=http://localhost:4000/api npm run verify:live-auth
 */
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

const BASE = (process.env.LIVE_API_URL || 'http://localhost:4000/api').replace(/\/+$/, '');
const SUFFIX = crypto.randomBytes(4).toString('hex');
const EMAIL = `fictional.auth.${SUFFIX}@example.test`;
const PASSWORD = 'FictionalPass@123';
const NEW_PASSWORD = 'UpdatedFictional@456';
const DB_LEAK = /(mongodb|mongoose|mongoServerError|E11000|Cast to ObjectId|node_modules|ECONNREFUSED|ENOTFOUND)/i;

let passed = 0;
let failed = 0;
const check = (name, ok, detail) => {
  if (ok) passed += 1;
  else failed += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail !== undefined ? `: ${JSON.stringify(detail)}` : ''}`);
};

const call = async (method, path, body, token) => {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  const json = await res.json().catch(() => ({}));
  assert.ok(!DB_LEAK.test(JSON.stringify(json)), `Raw DB detail leaked from ${method} ${path}`);
  return { status: res.status, body: json.data || json };
};

console.log(`Live fictional-account verification against ${BASE}`);
console.log(`Fictional email: ${EMAIL} (suffix ${SUFFIX})\n`);

try {
  const health = await call('GET', '/health');
  check('Live API healthy on MongoDB', health.status === 200 && health.body.status === 'ok'
    && health.body.mode === 'mongo' && health.body.backendConnected === true, health.body);

  const otpCfg = await call('GET', '/auth/otp/config');
  check('Email+password primary, OTP optional', otpCfg.status === 200
    && otpCfg.body.loginMethod === 'email+password' && otpCfg.body.otpRequired === false, otpCfg.body);

  const recCfg = await call('GET', '/auth/recovery/config');
  check('Recovery capability advertised', recCfg.status === 200
    && typeof recCfg.body.emailConfigured === 'boolean', recCfg.body);

  const reg = await call('POST', '/auth/register', {
    name: 'Fictional Auth Tester', email: EMAIL, password: PASSWORD, city: 'Mumbai',
  });
  const token = reg.body.token;
  check('Fictional registration persists in MongoDB and issues JWT', reg.status === 201
    && Boolean(token) && reg.body.otpRequired === false
    && reg.body.user.email === EMAIL && reg.body.user.role === 'user', {
    status: reg.status, otpRequired: reg.body.otpRequired, email: reg.body.user?.email,
  });

  const dup = await call('POST', '/auth/register', {
    name: 'Duplicate Tester', email: EMAIL.toUpperCase(), password: PASSWORD,
  });
  check('Duplicate email rejected cleanly', dup.status === 409 && !DB_LEAK.test(dup.body.message), dup.body.message);

  const me = await call('GET', '/auth/me', undefined, token);
  check('JWT session revalidates against MongoDB', me.status === 200 && me.body.user.email === EMAIL);

  const wrong = await call('POST', '/auth/login', { email: EMAIL, password: 'WrongPass@999' });
  check('Invalid password rejected with friendly message', wrong.status === 401
    && wrong.body.message === 'Invalid email or password.', wrong.body.message);

  const login = await call('POST', '/auth/login', { email: EMAIL, password: PASSWORD });
  check('Email + password login works without phone', login.status === 200 && Boolean(login.body.token));

  const profile = await call('PUT', '/auth/profile', { name: 'Fictional Auth Tester Updated', city: 'Pune' }, token);
  check('Profile management persists', profile.status === 200
    && profile.body.user.name === 'Fictional Auth Tester Updated' && profile.body.user.city === 'Pune');

  const forgot = await call('POST', '/auth/password/forgot', { email: EMAIL });
  check('Forgot-password fails closed without an authorized email service', forgot.status === 503
    && forgot.body.code === 'PROVIDER_NOT_CONFIGURED' && !DB_LEAK.test(forgot.body.message), forgot.body.code);

  const fictionalPhone = `+919${String(crypto.randomInt(100000000, 999999999))}`;
  await call('PUT', '/auth/profile', { phone: fictionalPhone }, token);
  const otp = await call('POST', '/auth/otp/request', { email: EMAIL, phone: fictionalPhone });
  check('Mobile OTP fails closed without Twilio credentials', otp.status === 503
    && otp.body.code === 'PROVIDER_NOT_CONFIGURED' && !DB_LEAK.test(otp.body.message), otp.body.code);
  await call('PUT', '/auth/profile', { phone: '' }, token);

  const fav = await call('POST', '/dashboard/favourites', {
    category: 'movie', itemId: 'mov-interstellar', title: 'Preview Movie',
  }, token);
  const favs = await call('GET', '/dashboard/favourites', undefined, token);
  check('Saved favourites persist', fav.status === 201 && favs.status === 200
    && Array.isArray(favs.body) && favs.body.some((f) => f.itemId === 'mov-interstellar'), favs.status);
  if (fav.status === 201 && fav.body.id) {
    await call('DELETE', `/dashboard/favourites/movie/mov-interstellar`, undefined, token);
  }

  const notifs = await call('GET', '/dashboard/notifications', undefined, token);
  check('Notifications endpoint works', notifs.status === 200 && Array.isArray(notifs.body));

  const recent = await call('POST', '/dashboard/recently-viewed', {
    category: 'movie', itemId: 'mov-interstellar',
  }, token);
  check('Recently viewed works', recent.status === 201, recent.status);

  const adminDenied = await call('GET', '/admin/stats', undefined, token);
  check('Admin dashboard rejects non-admin JWT (RBAC)', adminDenied.status === 403, adminDenied.status);

  const draft = await call('POST', '/bookings', {
    category: 'movie', itemId: 'mov-interstellar', itemTitle: 'Preview Movie',
    passengerCount: 1, passengers: [{ name: 'Fictional Passenger' }],
    unitPrice: 250, subtotal: 250, total: 250, paymentMethod: 'upi',
    selectedPaymentOption: 'UPI preview',
  }, token);
  check('Booking saved only as unpaid draft', draft.status === 201
    && draft.body.status === 'draft' && draft.body.paymentStatus === 'unpaid'
    && draft.body.confirmationType === 'unpaid_draft', {
    status: draft.status, bookingStatus: draft.body.status, paymentStatus: draft.body.paymentStatus,
  });

  const history = await call('GET', '/bookings', undefined, token);
  check('Personal booking history works', history.status === 200
    && Array.isArray(history.body) && history.body.some((b) => b.reference === draft.body.reference), history.body?.length);

  if (draft.body.id) {
    const deleted = await call('DELETE', `/bookings/${draft.body.id}/draft`, undefined, token);
    check('Draft cleanup succeeded', deleted.status === 200, deleted.status);
  }

  const payCfg = await call('GET', '/payments/config');
  const payOrder = await call('POST', '/payments/razorpay/order', { amount: 250 });
  check('Payment gateway remains disconnected', payCfg.status === 200
    && payCfg.body.mode === 'disabled' && payOrder.status === 503
    && payOrder.body.code === 'PAYMENT_GATEWAY_NOT_CONNECTED', payOrder.body.code);

  const changed = await call('POST', '/auth/password/change', {
    currentPassword: PASSWORD, newPassword: NEW_PASSWORD,
  }, token);
  check('Change password returns refreshed session', changed.status === 200 && Boolean(changed.body.token));
  check('Pre-change session invalidated', (await call('GET', '/auth/me', undefined, token)).status === 401);
  const relogin = await call('POST', '/auth/login', { email: EMAIL, password: NEW_PASSWORD });
  check('Updated password works for sign-in', relogin.status === 200, {
    status: relogin.status, message: relogin.body.message,
  });

  const logout = await call('POST', '/auth/logout', {}, changed.body.token);
  check('Logout confirms session termination', logout.status === 200 && logout.body.ok === true, {
    status: logout.status, message: logout.body.message,
  });

  console.log(`\nSummary: ${passed} passed, ${failed} failed.`);
  if (failed > 0) process.exitCode = 1;
} catch (err) {
  console.error('Live verification error:', err.message);
  process.exitCode = 1;
}
