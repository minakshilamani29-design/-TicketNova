import net from 'node:net';
import tls from 'node:tls';
import { env } from '../config/env.js';
import { serviceUnavailable } from '../lib/errors.js';

export const PASSWORD_RESET_COOLDOWN_SECONDS = 60;

const stripHeaderBreaks = (value) => String(value || '').replace(/[\r\n]+/g, ' ').trim();

/**
 * Authorized outbound email transport for security/recovery messages only.
 * - EMAIL_PROVIDER_URL: POST { to, subject, text, html } with optional Bearer key.
 * - SMTP_*: direct SMTP with STARTTLS / implicit TLS and PLAIN auth (no extra deps).
 * No email is sent and no reset link is generated when neither is configured.
 */
export async function sendSecurityEmail({ to, subject, text, html }) {
  const cfg = env.email;
  const recipient = stripHeaderBreaks(to);
  const safeSubject = stripHeaderBreaks(subject);

  if (cfg.webhookUrl) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    try {
      const response = await fetch(cfg.webhookUrl, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...(cfg.webhookKey ? { Authorization: `Bearer ${cfg.webhookKey}` } : {}),
        },
        body: JSON.stringify({ to: recipient, subject: safeSubject, text, html }),
      });
      if (!response.ok) {
        console.error(`[TicketNova] Email delivery webhook failed (HTTP ${response.status}).`);
        throw serviceUnavailable('Recovery email could not be delivered. Please try again shortly.');
      }
      return { provider: 'email_webhook' };
    } catch (err) {
      if (err?.status) throw err;
      console.error('[TicketNova] Email delivery webhook error:', err.message);
      throw serviceUnavailable('Recovery email could not be delivered. Please try again shortly.');
    } finally {
      clearTimeout(timer);
    }
  }

  if (cfg.smtpHost && cfg.smtpFrom && cfg.smtpUser && cfg.smtpPass) {
    await sendViaSmtp({ recipient, subject: safeSubject, text, html });
    return { provider: 'smtp' };
  }

  throw serviceUnavailable(
    'Password recovery email is not configured. Set EMAIL_PROVIDER_URL (or SMTP_HOST/SMTP_USER/SMTP_PASS/SMTP_FROM) in server/.env with an authorized email service.',
  );
}

function sendViaSmtp({ recipient, subject, text, html }) {
  const cfg = env.email;
  return new Promise((resolve, reject) => {
    let socket;
    let settled = false;
    let buffer = '';
    let step = 'greeting';
    let canStartTls = false;
    let upgraded = false;

    const fail = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      socket?.destroy();
      reject(serviceUnavailable('Recovery email could not be delivered. Please try again shortly.'));
      if (process.env.NODE_ENV !== 'production') console.error('[TicketNova] SMTP delivery error:', err?.message || err);
    };
    const done = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      socket?.end();
      resolve();
    };
    const write = (line) => socket.write(`${line}\r\n`);
    const timeout = setTimeout(() => fail(new Error('SMTP timeout')), 12_000);

    const onLine = async (line) => {
      const code = Number(line.slice(0, 3));
      const isOk = code >= 200 && code < 300;
      if (code === 421 || code === 451 || code === 452 || code === 550 || code === 554) {
        return fail(new Error(`SMTP rejected (${line})`));
      }
      try {
        if (step === 'greeting') {
          if (!isOk) return fail(new Error('SMTP greeting failed'));
          step = 'ehlo';
          write(`EHLO ${cfg.smtpHost}`);
        } else if (step === 'ehlo') {
          if (!isOk) return fail(new Error('SMTP EHLO failed'));
          canStartTls = /STARTTLS/i.test(buffer) || /STARTTLS/i.test(line);
          if (!cfg.smtpSecure && canStartTls && !upgraded) {
            step = 'starttls';
            write('STARTTLS');
          } else if (!cfg.smtpSecure && !upgraded && process.env.SMTP_ALLOW_INSECURE !== 'true') {
            return fail(new Error('SMTP server does not offer STARTTLS'));
          } else {
            step = 'auth';
            write(`AUTH PLAIN ${Buffer.from(`\0${cfg.smtpUser}\0${cfg.smtpPass}`).toString('base64')}`);
          }
        } else if (step === 'starttls') {
          if (!isOk) return fail(new Error('SMTP STARTTLS failed'));
          upgraded = true;
          const secureSocket = tls.connect({ socket, servername: cfg.smtpHost });
          socket = secureSocket;
          socket.setEncoding('utf8');
          socket.on('data', onData);
          socket.on('error', fail);
          step = 'ehlo_tls';
          buffer = '';
          write(`EHLO ${cfg.smtpHost}`);
        } else if (step === 'ehlo_tls') {
          if (!isOk) return fail(new Error('SMTP EHLO (TLS) failed'));
          step = 'auth';
          write(`AUTH PLAIN ${Buffer.from(`\0${cfg.smtpUser}\0${cfg.smtpPass}`).toString('base64')}`);
        } else if (step === 'auth') {
          if (!isOk) return fail(new Error('SMTP authentication failed'));
          step = 'mail';
          write(`MAIL FROM:<${stripHeaderBreaks(cfg.smtpFrom)}>`);
        } else if (step === 'mail') {
          if (!isOk) return fail(new Error('SMTP MAIL FROM failed'));
          step = 'rcpt';
          write(`RCPT TO:<${recipient}>`);
        } else if (step === 'rcpt') {
          if (!isOk) return fail(new Error('SMTP RCPT TO failed'));
          step = 'data';
          write('DATA');
        } else if (step === 'data') {
          if (code !== 354) return fail(new Error('SMTP DATA command rejected'));
          const message = [
            `From: ${stripHeaderBreaks(cfg.smtpFrom)}`,
            `To: ${recipient}`,
            `Subject: ${subject}`,
            'MIME-Version: 1.0',
            html ? 'Content-Type: text/html; charset=utf-8' : 'Content-Type: text/plain; charset=utf-8',
            '',
            html || text,
          ].join('\r\n').replace(/\r?\n\./g, '\r\n..');
          socket.write(`${message}\r\n.\r\n`);
          step = 'quit';
        } else if (step === 'quit') {
          write('QUIT');
          done();
        }
      } catch (err) {
        fail(err);
      }
    };

    const onData = (chunk) => {
      buffer += String(chunk);
      let idx;
      while ((idx = buffer.indexOf('\r\n')) >= 0) {
        const line = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 2);
        void onLine(line);
      }
    };

    socket = cfg.smtpSecure
      ? tls.connect({ host: cfg.smtpHost, port: cfg.smtpPort, servername: cfg.smtpHost })
      : net.connect({ host: cfg.smtpHost, port: cfg.smtpPort });
    socket.setEncoding('utf8');
    socket.on('data', onData);
    socket.on('error', fail);
    socket.on('close', () => { if (!settled) fail(new Error('SMTP closed early')); });
  });
}
