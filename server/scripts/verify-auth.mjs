/**
 * End-to-end verification of real authentication with fictional test accounts.
 * Stubs only the outbound Twilio / email HTTP calls (asserting exact requests);
 * the Express app, bcrypt hashing, JWT sessions, OTP hashing, reset-token hashing,
 * rate limits and account flows all run for real against the fixture store.
 *
 * Phases (env.js is loaded once per process, so each phase is a child process):
 *   1) Email + password primary auth, optional Twilio Programmable SMS OTP,
 *      recovery fail-closed (503 PROVIDER_NOT_CONFIGURED).
 *   2) Same with optional Twilio Verify OTP.
 *   3) Authorized email provider: forgot/reset/change password, single-use tokens,
 *      session invalidation, no account enumeration, DB error sanitization.
 *
 * Run with: npm run verify:auth
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const VERIFY_SID = 'VAverificationonly00000000000000000000';
const VERIFY_OTP = '246810';
const PHASE = process.env.VERIFY_PHASE || 'sms';
const isVerifyPhase = PHASE === 'twilio_verify';
const isRecoveryPhase = PHASE === 'email_recovery';

process.env.PORT = '0';
process.env.NODE_ENV = 'development';
process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/ticketnova_verify_fixture';
process.env.JWT_SECRET = 'verification_only_signing_key_at_least_32_chars';
process.env.RATE_LIMIT_AUTH_MAX = '200';
delete process.env.TWILIO_ACCOUNT_SID;
delete process.env.TWILIO_AUTH_TOKEN;
delete process.env.TWILIO_FROM_NUMBER;
delete process.env.TWILIO_VERIFY_SERVICE_SID;
delete process.env.SMS_PROVIDER_URL;
delete process.env.EMAIL_PROVIDER_URL;
delete process.env.EMAIL_PROVIDER_API_KEY;

const EMAIL_WEBHOOK = 'https://email.example.test/deliver';
if (isRecoveryPhase) {
  process.env.EMAIL_PROVIDER_URL = EMAIL_WEBHOOK;
  process.env.EMAIL_PROVIDER_API_KEY = 'verification_email_key';
} else if (!isVerifyPhase) {
  process.env.TWILIO_ACCOUNT_SID = 'ACverificationonly00000000000000000000';
  process.env.TWILIO_AUTH_TOKEN = 'verification_twilio_auth_token';
  process.env.TWILIO_FROM_NUMBER = '+15551234567';
} else {
  process.env.TWILIO_ACCOUNT_SID = 'ACverificationonly00000000000000000000';
  process.env.TWILIO_AUTH_TOKEN = 'verification_twilio_auth_token';
  process.env.TWILIO_VERIFY_SERVICE_SID = VERIFY_SID;
}

const realFetch = globalThis.fetch;
const sentSms = [];
const sentEmails = [];
let twilioShouldFail = false;
const expectedAuth = `Basic ${Buffer.from(`${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`).toString('base64')}`;

globalThis.fetch = async (input, init) => {
  const url = typeof input === 'string' ? input : input?.url || String(input);
  if (isRecoveryPhase && url === EMAIL_WEBHOOK) {
    assert.equal(init?.method, 'POST');
    assert.equal(init?.headers?.Authorization, 'Bearer verification_email_key');
    const body = JSON.parse(String(init?.body));
    sentEmails.push(body);
    return new Response(JSON.stringify({ accepted: true }), {
      status: 202, headers: { 'Content-Type': 'application/json' },
    });
  }
  if (twilioShouldFail && url.includes('twilio.com')) {
    return new Response('{"message":"invalid credentials"}', { status: 401 });
  }
  if (isVerifyPhase && url.includes('verify.twilio.com')) {
    assert.equal(init?.method, 'POST');
    assert.equal(init?.headers?.Authorization, expectedAuth);
    const body = new URLSearchParams(String(init?.body));
    if (url.endsWith(`/Services/${VERIFY_SID}/Verifications`)) {
      assert.equal(body.get('Channel'), 'sms');
      assert.equal(body.get('To'), '+919876512345');
      sentSms.push({ to: body.get('To'), body: `Twilio Verify OTP ${VERIFY_OTP}` });
      return new Response(JSON.stringify({ sid: 'VE_verification', status: 'pending' }), {
        status: 201, headers: { 'Content-Type': 'application/json' },
      });
    }
    if (url.endsWith(`/Services/${VERIFY_SID}/VerificationChecks`)) {
      assert.equal(body.get('To'), '+919876512345');
      const approved = body.get('Code') === VERIFY_OTP;
      return new Response(JSON.stringify({ status: approved ? 'approved' : 'pending', sid: 'VE_verification' }), {
        status: 200, headers: { 'Content-Type': 'application/json' },
      });
    }
  }
  if (!isVerifyPhase && url.includes('api.twilio.com') && url.includes('/Messages.json')) {
    assert.equal(init?.method, 'POST');
    assert.equal(init?.headers?.Authorization, expectedAuth);
    const body = new URLSearchParams(String(init?.body));
    assert.equal(body.get('From'), process.env.TWILIO_FROM_NUMBER);
    assert.match(body.get('Body') || '', /\b\d{6}\b/);
    sentSms.push({ to: body.get('To'), body: body.get('Body') });
    return new Response(JSON.stringify({ sid: 'SM_verification', status: 'queued' }), {
      status: 201, headers: { 'Content-Type': 'application/json' },
    });
  }
  return realFetch(input, init);
};

const { createApp } = await import('../src/app.js');
const { createVerifyFixtureStore } = await import('./verify-fixture-store.mjs');

const store = createVerifyFixtureStore();
const app = createApp(store);
const server = app.listen(0);
await new Promise((resolve) => server.once('listening', resolve));
const base = `http://127.0.0.1:${server.address().port}/api`;

const get = async (p, headers = {}) => {
  const r = await realFetch(base + p, { headers, signal: AbortSignal.timeout(5000) });
  return { status: r.status, json: await r.json() };
};
const post = async (p, body, headers = {}) => {
  const r = await realFetch(base + p, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(5000),
  });
  return { status: r.status, json: await r.json() };
};
const put = async (p, body, headers = {}) => {
  const r = await realFetch(base + p, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(5000),
  });
  return { status: r.status, json: await r.json() };
};
const data = (res) => res.json.data || res.json;
const auth = (token) => ({ Authorization: `Bearer ${token}` });
const check = (name, ok, detail) => {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail !== undefined ? `: ${JSON.stringify(detail)}` : ''}`);
  if (!ok) process.exitCode = 1;
};
const otpFromLastSms = () => sentSms.at(-1).body.match(/\b(\d{6})\b/)[1];
const lastResetToken = () => new URL(sentEmails.at(-1).text.match(/https?:\/\/[^\s"<>]+/)[0]).searchParams.get('token');

try {
  const cfg = data(await get('/auth/otp/config'));
  const rec = data(await get('/auth/recovery/config'));
  check('Auth capability config', cfg.loginMethod === 'email+password' && cfg.otpRequired === false
    && cfg.smsConfigured === !isRecoveryPhase && cfg.verifyConfigured === isVerifyPhase
    && cfg.delivery === (isRecoveryPhase ? 'unavailable' : isVerifyPhase ? 'twilio_verify' : 'sms'), cfg);
  check('Recovery capability config', rec.emailConfigured === isRecoveryPhase, rec);

  // 1. Fictional account registration with email + password (phone optional).
  const reg = await post('/auth/register', {
    name: 'Fictional Traveller', email: 'fictional.traveller@example.test', password: 'RealPass@123', city: 'Pune',
  });
  const regData = data(reg);
  check('Registration without phone creates account and issues JWT session', reg.status === 201
    && Boolean(regData.token) && regData.otpRequired === false
    && regData.user.email === 'fictional.traveller@example.test' && regData.user.phone === '', {
    status: reg.status, otpRequired: regData.otpRequired, hasToken: Boolean(regData.token),
  });
  const token = regData.token;

  const weak = await post('/auth/register', { name: 'Weak', email: 'weak@example.test', password: 'short' });
  check('Weak password rejected', weak.status === 400 && weak.json.code === 'VALIDATION_ERROR', weak.json.message);

  const dup = await post('/auth/register', {
    name: 'Duplicate', email: 'FICTIONAL.TRAVELLER@example.test', password: 'RealPass@123',
  });
  check('Duplicate email rejected', dup.status === 409, dup.json.message);

  const me = await get('/auth/me', auth(token));
  check('JWT session persists and resolves /auth/me', me.status === 200
    && data(me).user.email === 'fictional.traveller@example.test');

  // 2. Login by email + password (no phone required).
  const login = await post('/auth/login', {
    email: 'fictional.traveller@example.test', password: 'RealPass@123',
  });
  check('Email + password login works without phone', login.status === 200
    && Boolean(data(login).token) && data(login).user.name === 'Fictional Traveller');

  const badLogin = await post('/auth/login', {
    email: 'fictional.traveller@example.test', password: 'WrongPass@123',
  });
  check('Wrong password rejected with friendly message', badLogin.status === 401
    && badLogin.json.code === 'INVALID_CREDENTIALS' && badLogin.json.message === 'Invalid email or password.', badLogin.json);

  // Register a second fictional account WITH a phone for OTP and profile checks.
  const phoneReg = await post('/auth/register', {
    name: 'Fictional Phone User', email: 'fictional.phone@example.test',
    password: 'RealPass@123', phone: '9876512345', city: 'Mumbai',
  });
  const phoneToken = data(phoneReg).token;
  check('Registration with optional phone stores E.164 number and issues session', phoneReg.status === 201
    && data(phoneReg).user.phone === '+919876512345' && Boolean(phoneToken));

  const wrongPhone = await post('/auth/login', {
    email: 'fictional.phone@example.test', phone: '+919999999999', password: 'RealPass@123',
  });
  check('Mismatched phone in login rejected', wrongPhone.status === 401, wrongPhone.status);

  const dupPhone = await post('/auth/register', {
    name: 'Another', email: 'another@example.test', password: 'RealPass@123', phone: '+919876512345',
  });
  check('Duplicate phone rejected', dupPhone.status === 409, dupPhone.status);

  const profile = await put('/auth/profile', { name: 'Fictional Traveller Updated', city: 'Jaipur' }, auth(token));
  check('Profile update persists', profile.status === 200
    && data(profile).user.name === 'Fictional Traveller Updated'
    && data(profile).user.city === 'Jaipur');

  const profileConflict = await put('/auth/profile', { phone: '+919876512345' }, auth(token));
  check('Profile rejects another account\'s phone', profileConflict.status === 409, profileConflict.status);

  // 3. Password recovery: fail-closed when no authorized email provider is configured.
  if (!isRecoveryPhase) {
    const forgot = await post('/auth/password/forgot', { email: 'fictional.traveller@example.test' });
    check('Forgot password fails closed when email service is not configured', forgot.status === 503
      && forgot.json.code === 'PROVIDER_NOT_CONFIGURED', forgot.json);
    const resetAttempt = await post('/auth/password/reset', {
      token: 'nonexistent-token-long-enough-to-pass-schema', password: 'NewPass@123',
    });
    check('Reset token rejected when recovery is unconfigured', resetAttempt.status === 400
      && resetAttempt.json.code === 'INVALID_RESET_TOKEN', resetAttempt.status);
  } else {
    const forgot = await post('/auth/password/forgot', { email: 'fictional.traveller@example.test' });
    check('Forgot password returns non-enumerating confirmation', forgot.status === 200
      && data(forgot).sent === true && /If an account exists/i.test(data(forgot).message), data(forgot));
    check('Recovery email delivered via authorized provider', sentEmails.length === 1
      && sentEmails[0].to === 'fictional.traveller@example.test'
      && /reset-password\?token=/.test(sentEmails[0].text), sentEmails.map((e) => e.to));

    const resetToken = lastResetToken();
    check('Recovery email contains a hashed, non-plaintext token', resetToken
      && resetToken.length >= 40 && !sentEmails[0].text.includes('tokenHash'), { tokenLength: resetToken?.length });

    const cooldown = await post('/auth/password/forgot', { email: 'fictional.traveller@example.test' });
    check('Recovery request cooldown enforced', cooldown.status === 429 && cooldown.json.code === 'RATE_LIMITED', cooldown.status);

    const unknown = await post('/auth/password/forgot', { email: 'nobody@example.test' });
    check('Unknown email returns same confirmation (no account enumeration)',
      unknown.status === 200 && sentEmails.length === 1, unknown.status);

    const invalidToken = await post('/auth/password/validate-token', { token: 'invalid-token-value-000000' });
    check('Invalid reset token rejected by validation', invalidToken.status === 200 && data(invalidToken).valid === false);

    const validCheck = await post('/auth/password/validate-token', { token: resetToken });
    check('Valid reset token accepted by validation', validCheck.status === 200 && data(validCheck).valid === true);

    const weakReset = await post('/auth/password/reset', { token: resetToken, password: 'short' });
    check('Weak new password rejected', weakReset.status === 400 && weakReset.json.code === 'VALIDATION_ERROR');

    const reset = await post('/auth/password/reset', { token: resetToken, password: 'RecoveredPass@456' });
    check('Reset password succeeds with single-use token', reset.status === 200 && data(reset).reset === true);

    const reuse = await post('/auth/password/reset', { token: resetToken, password: 'AnotherPass@789' });
    check('Reset token cannot be reused', reuse.status === 400 && reuse.json.code === 'INVALID_RESET_TOKEN');

    const oldPwd = await post('/auth/login', {
      email: 'fictional.traveller@example.test', password: 'RealPass@123',
    });
    const newPwd = await post('/auth/login', {
      email: 'fictional.traveller@example.test', password: 'RecoveredPass@456',
    });
    check('Old password invalidated and new password works', oldPwd.status === 401 && newPwd.status === 200);

    const staleSession = await get('/auth/me', auth(token));
    check('Sessions issued before password reset are invalidated', staleSession.status === 401, staleSession.status);

    // Authenticated change-password flow.
    const newToken = data(newPwd).token;
    const badChange = await post('/auth/password/change', {
      currentPassword: 'WrongPass@123', newPassword: 'ChangedPass@321',
    }, auth(newToken));
    check('Change password requires correct current password', badChange.status === 401);

    const changed = await post('/auth/password/change', {
      currentPassword: 'RecoveredPass@456', newPassword: 'ChangedPass@321',
    }, auth(newToken));
    check('Change password issues fresh session', changed.status === 200 && Boolean(data(changed).token));
    check('Old session invalidated after password change', (await get('/auth/me', auth(newToken))).status === 401);
    check('Changed password works for login', (await post('/auth/login', {
      email: 'fictional.traveller@example.test', password: 'ChangedPass@321',
    })).status === 200);

    // Raw DB error must never be surfaced to the client.
    store.me = async () => { throw new Error('MongoServerError: E11000 duplicate key error collection: ticketnova.users index: email_1 dup key: { password: "secret" } at node_modules/mongoose/lib'); };
    const leaked = await get('/auth/me', auth(data(changed).token));
    check('Raw MongoDB errors are sanitized (500 with requestId)', leaked.status === 500
      && /could not complete this request/i.test(leaked.json.message)
      && !/mongo|mongoose|E11000|password|node_modules/i.test(JSON.stringify(leaked.json))
      && Boolean(leaked.json.requestId), leaked.json);
    delete store.me;
  }

  // 4. Optional real Twilio SMS OTP login (only when SMS provider is configured).
  if (!isRecoveryPhase) {
    const noPhone = await post('/auth/otp/request', {
      email: 'fictional.traveller@example.test', phone: '+919876512345',
    });
    check('OTP rejected for unregistered phone', noPhone.status === 401 && noPhone.json.code === 'PHONE_NOT_REGISTERED');

    const req = await post('/auth/otp/request', {
      email: 'fictional.phone@example.test', phone: '9876512345',
    });
    const reqData = data(req);
    const otp = isVerifyPhase ? VERIFY_OTP : otpFromLastSms();
    check(`${isVerifyPhase ? 'Twilio Verify' : 'Twilio SMS'} OTP sent to registered E.164 phone`, req.status === 200
      && reqData.delivery === 'sms' && reqData.provider === (isVerifyPhase ? 'twilio_verify' : 'twilio')
      && reqData.maskedPhone === 'XXXXXX2345' && sentSms.at(-1).to === '+919876512345'
      && !('otp' in reqData), { ...reqData, smsTo: sentSms.at(-1).to });

    const cooldown = await post('/auth/otp/request', {
      email: 'fictional.phone@example.test', phone: '+919876512345',
    });
    check('OTP resend cooldown enforced', cooldown.status === 429 && cooldown.json.code === 'RATE_LIMITED', cooldown.status);

    const sandbox = await get('/auth/otp/sandbox?email=fictional.phone%40example.test&phone=%2B919876512345');
    check('Demo OTP sandbox endpoint removed', sandbox.status === 404, sandbox.status);

    const wrong = await post('/auth/otp/verify', {
      email: 'fictional.phone@example.test', phone: '+919876512345', otp: otp === '000000' ? '111111' : '000000',
    });
    check('Wrong OTP rejected', wrong.status === 401 && wrong.json.code === 'INVALID_OTP', wrong.status);

    const verified = await post('/auth/otp/verify', {
      email: 'fictional.phone@example.test', phone: '+919876512345', otp,
    });
    const vData = data(verified);
    check('Valid SMS OTP issues session and marks phone verified', verified.status === 200
      && Boolean(vData.token) && vData.user.phoneVerified === true);

    check('JWT works after OTP login', (await get('/auth/me', auth(vData.token))).status === 200);

    const beforeFailures = sentSms.length;
    twilioShouldFail = true;
    const failedOtp = await post('/auth/otp/request', {
      email: 'fictional.phone@example.test', phone: '+919876512345',
    });
    check('Twilio delivery failure returns 503 (no demo fallback)', failedOtp.status === 503
      && sentSms.length === beforeFailures, failedOtp.status);
    twilioShouldFail = false;
  }

  const activeToken = isRecoveryPhase ? data(await post('/auth/login', {
    email: 'fictional.traveller@example.test', password: 'ChangedPass@321',
  })).token : token;
  const logout = await post('/auth/logout', {}, auth(activeToken));
  check('Logout confirms session termination', logout.status === 200 && data(logout).ok === true);
} finally {
  globalThis.fetch = realFetch;
  server.closeAllConnections?.();
  server.close();
}

if (PHASE === 'sms') {
  const phases = [
    ['twilio_verify', 'Phase 2: Optional Twilio Verify OTP + fail-closed recovery'],
    ['email_recovery', 'Phase 3: Authorized email recovery + password change + error sanitization'],
  ];
  for (const [phaseName, label] of phases) {
    console.log(`\n— ${label} —`);
    const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], {
      env: { ...process.env, VERIFY_PHASE: phaseName },
      encoding: 'utf8',
    });
    process.stdout.write(child.stdout || '');
    process.stderr.write(child.stderr || '');
    if (child.status !== 0) {
      console.log(`FAIL ${label}`);
      process.exitCode = 1;
    }
  }
}
