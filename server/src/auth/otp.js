import crypto from 'crypto';
import { env } from '../config/env.js';
import { httpError, tooManyRequests, validationError } from '../lib/errors.js';
import { normalizePhone, maskPhone } from './phone.js';
import {
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_SECONDS,
  OTP_TTL_SECONDS,
  checkTwilioVerify,
  sendPhoneOtpSms,
} from './sms.js';

// Per-process OTP session metadata. Codes are either held by Twilio Verify or
// HMAC-hashed at rest; no OTP is ever stored in plaintext or returned by any API.
const otpRecords = new Map();

const keyFor = (email, phone) => `${email}|${phone}`;
const digest = (otp, email, phone) =>
  crypto.createHmac('sha256', env.jwtSecret).update(`${email}|${phone}|${otp}`).digest('hex');

const cleanEmail = (value) => String(value ?? '').trim().toLowerCase();

function getActiveRecord(key) {
  const rec = otpRecords.get(key);
  if (!rec) return null;
  if (Date.now() >= rec.expiresAt) {
    otpRecords.delete(key);
    return null;
  }
  return rec;
}

export async function requestPhoneOtp(store, { email, phone }) {
  const clean = cleanEmail(email);
  const normalized = normalizePhone(phone);
  if (!normalized) {
    throw validationError('Enter a valid registered mobile number with country code (e.g. +91 98765 12345).');
  }

  // Only an account registered with this exact email + phone may receive an OTP.
  const user = await store.findUserByEmailAndPhone(clean, normalized);
  if (!user) {
    throw httpError('No registered account matches this email and mobile number. Register first or check your details.', 401, 'PHONE_NOT_REGISTERED');
  }

  const key = keyFor(clean, normalized);
  const existing = getActiveRecord(key);
  if (existing && Date.now() - existing.issuedAt < OTP_RESEND_COOLDOWN_SECONDS * 1000) {
    throw tooManyRequests(`Please wait ${OTP_RESEND_COOLDOWN_SECONDS} seconds before requesting another OTP.`);
  }

  const usesVerify = env.sms.twilioVerifyConfigured;
  const otp = usesVerify ? '' : String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
  // Send the real SMS first; only record the OTP session once delivery succeeds.
  const delivery = await sendPhoneOtpSms({ phone: user.phone || normalized, otp });
  otpRecords.set(key, {
    userId: user.id,
    email: clean,
    phone: normalized,
    hash: usesVerify ? null : digest(otp, clean, normalized),
    issuedAt: Date.now(),
    expiresAt: Date.now() + OTP_TTL_SECONDS * 1000,
    attempts: 0,
    delivery: delivery.delivery,
    provider: delivery.provider,
    verificationSid: delivery.verificationSid || '',
  });

  const maskedPhone = maskPhone(user.phone || normalized);
  return {
    sent: true,
    channel: 'sms',
    delivery: delivery.delivery,
    provider: delivery.provider,
    maskedPhone,
    expiresInSeconds: OTP_TTL_SECONDS,
    resendAfterSeconds: OTP_RESEND_COOLDOWN_SECONDS,
    notice: `A 6-digit OTP was sent by SMS to your registered mobile number ${maskedPhone}.`,
  };
}

export async function verifyPhoneOtp(store, { email, phone, otp }) {
  const clean = cleanEmail(email);
  const normalized = normalizePhone(phone);
  const code = String(otp ?? '').replace(/\s/g, '');
  if (!normalized || !/^\d{6}$/.test(code)) {
    throw validationError('Enter the 6-digit OTP sent to your registered mobile number.');
  }

  const key = keyFor(clean, normalized);
  const rec = getActiveRecord(key);
  if (!rec) {
    throw httpError('OTP expired or not found. Request a new OTP.', 400, 'OTP_EXPIRED');
  }
  rec.attempts += 1;
  if (rec.attempts > OTP_MAX_ATTEMPTS) {
    otpRecords.delete(key);
    throw tooManyRequests('Too many incorrect OTP attempts. Request a new OTP.');
  }

  let valid = false;
  if (rec.provider === 'twilio_verify') {
    const check = await checkTwilioVerify(normalized, code);
    valid = check.approved;
  } else {
    const expected = Buffer.from(digest(code, clean, normalized), 'hex');
    const actual = Buffer.from(rec.hash || '', 'hex');
    valid = expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  }
  if (!valid) {
    throw httpError('Incorrect OTP. Please check the code sent to your registered mobile number.', 401, 'INVALID_OTP');
  }

  // Ensure the account's registered phone has not changed since the OTP was issued.
  const registered = await store.findUserByEmailAndPhone(clean, normalized);
  if (!registered || registered.id !== rec.userId) {
    otpRecords.delete(key);
    throw httpError('The registered mobile number has changed. Request a new OTP.', 409, 'PHONE_CHANGED');
  }

  otpRecords.delete(key);
  return store.markPhoneVerified(rec.userId);
}

export function getAuthConfig() {
  const verifyConfigured = env.sms.twilioVerifyConfigured;
  const delivery = verifyConfigured ? 'twilio_verify' : env.sms.configured ? 'sms' : 'unavailable';
  return {
    loginMethod: 'email+password',
    otpRequired: false,
    otpLength: 6,
    otpTtlSeconds: OTP_TTL_SECONDS,
    smsConfigured: env.sms.configured,
    verifyConfigured,
    delivery,
    notice: env.sms.configured
      ? 'OTP is delivered by SMS to your registered mobile number.'
      : 'SMS provider is not configured on the server. Set Twilio credentials in server/.env.',
  };
}
