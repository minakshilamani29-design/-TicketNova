import crypto from 'crypto';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import { tooManyRequests } from '../lib/errors.js';

export function securityHeaders() {
  return helmet({
    contentSecurityPolicy: false, // Static assets are served by Vercel/CDN; APIs return JSON.
    crossOriginEmbedderPolicy: false,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    hsts: env.isProduction ? { maxAge: 31536000, includeSubDomains: true } : false,
  });
}

const limiter = (label, max, windowMs) => rateLimit({
  windowMs,
  max,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  // `app.set('trust proxy', 1)` handles platform proxy hops (Vercel/Render).
  message: { message: `${label} Too many requests. Please try again shortly.`, code: 'RATE_LIMITED' },
  handler: (_req, _res, next) => next(tooManyRequests()),
});

export const apiLimiter = () => limiter('API', env.rateLimit.max, env.rateLimit.windowMs);
export const authLimiter = () => limiter('Authentication', env.rateLimit.authMax, env.rateLimit.windowMs);
export const paymentLimiter = () => limiter('Payment', env.rateLimit.paymentMax, env.rateLimit.windowMs);

export function requestId(req, res, next) {
  const id = crypto.randomUUID();
  req.id = id;
  res.setHeader('X-Request-Id', id);
  next();
}
