import crypto from 'crypto';
import { env } from '../config/env.js';
import { httpError, serviceUnavailable, tooManyRequests, validationError } from '../lib/errors.js';
import { PASSWORD_RESET_COOLDOWN_SECONDS, sendSecurityEmail } from '../email/mailer.js';

export const PASSWORD_RESET_TTL_SECONDS = 30 * 60;

const cooldowns = new Map();
const cleanEmail = (value) => String(value ?? '').trim().toLowerCase();
const hashToken = (token) => crypto.createHmac('sha256', env.jwtSecret).update(`pwd-reset|${token}`).digest('hex');

export function getRecoveryConfig() {
  return {
    emailConfigured: env.email.configured,
    notice: env.email.configured
      ? 'Password recovery links are sent by email to the registered address.'
      : 'Authorized email service is not configured on the server. Password recovery links cannot be sent until EMAIL_PROVIDER_URL or SMTP_* is set.',
  };
}

/** Request a single-use 30-minute password reset link. Never reveals whether an account exists. */
export async function requestPasswordReset(store, email) {
  if (!env.email.configured) {
    throw serviceUnavailable('Password recovery email is not configured. Set EMAIL_PROVIDER_URL (or SMTP_HOST/SMTP_USER/SMTP_PASS/SMTP_FROM) in server/.env with an authorized email service.');
  }
  const clean = cleanEmail(email);
  if (!clean) throw validationError('Enter your registered email address.');

  const now = Date.now();
  const last = cooldowns.get(clean) || 0;
  if (now - last < PASSWORD_RESET_COOLDOWN_SECONDS * 1000) {
    throw tooManyRequests(`Please wait ${PASSWORD_RESET_COOLDOWN_SECONDS} seconds before requesting another recovery email.`);
  }
  cooldowns.set(clean, now);
  if (cooldowns.size > 500) {
    for (const [key, at] of cooldowns) if (now - at > PASSWORD_RESET_COOLDOWN_SECONDS * 1000) cooldowns.delete(key);
  }

  const user = await store.findUserByEmail(clean);
  if (user) {
    const token = crypto.randomBytes(32).toString('base64url');
    const expiresAt = new Date(now + PASSWORD_RESET_TTL_SECONDS * 1000);
    await store.createPasswordReset(user.id, hashToken(token), expiresAt);
    const resetUrl = `${env.clientOrigin.replace(/\/+$/, '')}/reset-password?token=${encodeURIComponent(token)}`;
    const subject = 'TicketNova password reset link';
    const text = [
      `Hello ${user.name},`,
      '',
      'We received a request to reset your TicketNova password.',
      `Use this link within 30 minutes: ${resetUrl}`,
      '',
      'If you did not request this, you can safely ignore this email.',
    ].join('\n');
    const html = `<p>Hello ${escapeHtml(user.name)},</p>
      <p>We received a request to reset your TicketNova password.</p>
      <p><a href="${escapeHtml(resetUrl)}">Reset your password</a> — this link expires in 30 minutes and can be used once.</p>
      <p>If you did not request this, you can safely ignore this email.</p>`;
    try {
      await sendSecurityEmail({ to: clean, subject, text, html });
    } catch (err) {
      // Remove the unused token so a failed delivery never leaves a live link.
      await store.invalidatePasswordReset(hashToken(token));
      throw err;
    }
  }

  return {
    sent: true,
    message: 'If an account exists for that email, a password reset link has been sent. Check your inbox and spam folder.',
  };
}

export async function validateResetToken(store, token) {
  const value = String(token || '').trim();
  if (value.length < 20) return { valid: false };
  const active = await store.findActivePasswordReset(hashToken(value));
  return { valid: Boolean(active), expiresInSeconds: active ? Math.max(0, Math.floor((new Date(active.expiresAt).getTime() - Date.now()) / 1000)) : 0 };
}

export async function resetPassword(store, token, password) {
  const value = String(token || '').trim();
  if (value.length < 20) throw httpError('This password reset link is invalid or has expired. Request a new one.', 400, 'INVALID_RESET_TOKEN');
  const changed = await store.consumePasswordReset(hashToken(value), String(password));
  if (!changed) throw httpError('This password reset link is invalid, already used, or has expired. Request a new one.', 400, 'INVALID_RESET_TOKEN');

  try {
    await sendSecurityEmail({
      to: changed.email,
      subject: 'Your TicketNova password was changed',
      text: `Hello ${changed.name}, your TicketNova password was just changed. If this was not you, contact support immediately.`,
      html: `<p>Hello ${escapeHtml(changed.name)},</p><p>Your TicketNova password was just changed. If this was not you, contact support immediately.</p>`,
    });
  } catch {
    // Confirmation email is best-effort; the password change has already succeeded.
  }

  return {
    reset: true,
    message: 'Your password has been updated. Sign in with your new password.',
  };
}

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
