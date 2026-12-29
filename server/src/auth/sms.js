import { env } from '../config/env.js';
import { serviceUnavailable } from '../lib/errors.js';

export const OTP_TTL_SECONDS = 300;
export const OTP_RESEND_COOLDOWN_SECONDS = 30;
export const OTP_MAX_ATTEMPTS = 5;

export const postWithTimeout = async (url, options, label) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    const body = await response.text();
    if (!response.ok) {
      console.error(`[TicketNova] ${label} SMS delivery failed (HTTP ${response.status}).`);
      throw serviceUnavailable(`SMS delivery failed (${label}). Please try again shortly.`);
    }
    return body;
  } catch (err) {
    if (err?.status) throw err;
    console.error(`[TicketNova] ${label} SMS delivery error:`, err.message);
    throw serviceUnavailable(`SMS delivery failed (${label}). Please try again shortly.`);
  } finally {
    clearTimeout(timer);
  }
};

const twilioAuthHeader = () => `Basic ${Buffer.from(`${env.sms.twilioSid}:${env.sms.twilioToken}`).toString('base64')}`;

/**
 * Twilio Verify owns generation, delivery, expiry and attempt limiting of the OTP.
 * Enabled when TWILIO_VERIFY_SERVICE_SID (VA…) + Twilio Account SID/Auth Token are set.
 */
export async function requestTwilioVerify(phone) {
  const sid = env.sms.twilioVerifyServiceSid;
  const url = `https://verify.twilio.com/v2/Services/${encodeURIComponent(sid)}/Verifications`;
  const body = await postWithTimeout(url, {
    method: 'POST',
    headers: {
      Authorization: twilioAuthHeader(),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ To: phone, Channel: 'sms' }).toString(),
  }, 'Twilio Verify');
  let json = {};
  try { json = JSON.parse(body); } catch { json = {}; }
  if (json.status && json.status !== 'pending') {
    console.error(`[TicketNova] Twilio Verify returned status ${json.status}.`);
    throw serviceUnavailable('SMS verification could not be started. Please try again shortly.');
  }
  return { delivery: 'sms', provider: 'twilio_verify', verificationSid: json.sid || '' };
}

/** Check an OTP with Twilio Verify. Never logs the submitted code. */
export async function checkTwilioVerify(phone, code) {
  const sid = env.sms.twilioVerifyServiceSid;
  const url = `https://verify.twilio.com/v2/Services/${encodeURIComponent(sid)}/VerificationChecks`;
  const body = await postWithTimeout(url, {
    method: 'POST',
    headers: {
      Authorization: twilioAuthHeader(),
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({ To: phone, Code: code }).toString(),
  }, 'Twilio Verify');
  let json = {};
  try { json = JSON.parse(body); } catch { json = {}; }
  return { approved: json.status === 'approved', status: json.status || '', provider: 'twilio_verify' };
}

/**
 * Deliver the OTP to the registered mobile number using a real SMS provider.
 * - Twilio Verify when TWILIO_VERIFY_SERVICE_SID (VA…) is configured (recommended).
 * - Twilio Messages REST API when TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN / TWILIO_FROM_NUMBER are set.
 *   TWILIO_FROM_NUMBER may be an E.164 sender number or a Messaging Service SID (MG...).
 * - Otherwise POST { to, message } to SMS_PROVIDER_URL (optional Bearer key).
 * Never logs OTPs or exposes them through an API endpoint.
 */
export async function sendPhoneOtpSms({ phone, otp }) {
  if (env.sms.twilioVerifyConfigured) {
    return requestTwilioVerify(phone);
  }

  const message = `Your TicketNova verification code is ${otp}. It expires in 5 minutes. Do not share this code.`;

  if (env.sms.twilioSid && env.sms.twilioToken && env.sms.twilioFrom) {
    const isMessagingService = env.sms.twilioFrom.startsWith('MG');
    const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(env.sms.twilioSid)}/Messages.json`;
    const auth = Buffer.from(`${env.sms.twilioSid}:${env.sms.twilioToken}`).toString('base64');
    const fields = {
      To: phone,
      ...(isMessagingService
        ? { MessagingServiceSid: env.sms.twilioFrom }
        : { From: env.sms.twilioFrom }),
      Body: message,
    };
    await postWithTimeout(url, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(fields).toString(),
    }, 'Twilio');
    return { delivery: 'sms', provider: 'twilio' };
  }

  if (env.sms.webhookUrl) {
    await postWithTimeout(env.sms.webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(env.sms.webhookKey ? { Authorization: `Bearer ${env.sms.webhookKey}` } : {}),
      },
      body: JSON.stringify({ to: phone, message }),
    }, 'SMS webhook');
    return { delivery: 'sms', provider: 'webhook' };
  }

  throw serviceUnavailable(
    'SMS provider is not configured. Set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_VERIFY_SERVICE_SID (VA…) — or TWILIO_FROM_NUMBER / SMS_PROVIDER_URL — in server/.env to send real OTPs.',
  );
}
