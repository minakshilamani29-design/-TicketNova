import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { ApiError } from './lib/errors.js';
import { attachUser } from './middleware/auth.js';
import {
  apiLimiter,
  authLimiter,
  requestId,
  securityHeaders,
} from './middleware/security.js';
import { authRoutes } from './routes/auth.js';
import { catalogRoutes } from './routes/catalog.js';
import { bookingsRoutes } from './routes/bookings.js';
import { adminRoutes } from './routes/admin.js';
import { dashboardRoutes } from './routes/dashboard.js';
import { assistantRoutes } from './routes/assistant.js';
import { providerRoutes } from './routes/providers.js';
import { paymentsRoutes } from './routes/payments.js';
import { providerStatus } from './providers/index.js';
import { getPaymentConfig } from './payments/gateway.js';

const DATABASE_UNAVAILABLE_MESSAGE = 'Database connection is unavailable. Please check the database service and try again.';

/** Fail closed on a dead database connection instead of reporting a healthy backend. */
async function databaseHealth() {
  try {
    if (mongoose.connection.readyState !== 1) return { connected: false, status: 'disconnected' };
    await mongoose.connection.db.admin().command({ ping: 1 }, { maxTimeMS: 1500 });
    return { connected: true, status: 'connected' };
  } catch {
    return { connected: false, status: 'unreachable' };
  }
}

function isDatabaseUnavailableError(err) {
  if (!err) return false;
  const text = `${err.name || ''} ${err.message || ''} ${err.code || ''}`;
  return /buffering timed out|ServerSelectionError|MongoNetworkError|MongooseServerSelectionError|MongoServerClosedError|Connection \w+ closed|topology is closed|client must be connected|ECONNREFUSED|ENOTFOUND/i.test(text);
}

export function createApp(store) {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(requestId);
  app.use(securityHeaders());
  app.use(cors({
    origin(origin, callback) {
      // Non-browser clients (curl, health checks, server-to-server) send no Origin.
      if (!origin || env.clientUrls.includes(origin)) return callback(null, true);
      console.warn(`[TicketNova] Blocked CORS origin: ${origin}`);
      return callback(new ApiError('Origin not allowed by CORS. Add it to CLIENT_URL on the server.', 403, 'CORS_ORIGIN_DENIED'));
    },
    credentials: true,
    exposedHeaders: ['X-Request-Id'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));
  app.use(express.json({
    limit: '1mb',
    verify: (req, _res, buf) => { req.rawBody = buf.toString('utf8'); },
  }));
  app.use(attachUser(store));
  app.use('/api', apiLimiter());

  app.get('/api/health', async (_req, res) => {
    const payments = getPaymentConfig();
    const db = await databaseHealth();
    const healthy = store.mode !== 'mongo' || db.connected;
    res.status(healthy ? 200 : 503).json({
      status: healthy ? 'ok' : 'degraded',
      mode: store.mode,
      version: '2.0',
      apiBaseUrl: '/api',
      inventoryMode: 'preview',
      backendConnected: healthy,
      databaseConnected: db.connected,
      databaseStatus: db.status,
      ...(healthy ? {} : { message: DATABASE_UNAVAILABLE_MESSAGE, code: 'DATABASE_UNAVAILABLE' }),
      livePaymentsEnabled: payments.livePaymentsEnabled,
      gatewayConnected: payments.gatewayConnected,
      paymentNotice: payments.notice,
      razorpayTestAvailable: payments.razorpayTestAvailable,
      timestamp: new Date().toISOString(),
    });
  });

  // Public platform capability & transparency endpoints.
  app.get('/api/platform/status', (_req, res) => {
    res.json({
      data: {
        version: '2.0',
        mode: store.mode,
        inventory: providerStatus(),
        payments: getPaymentConfig(),
      },
    });
  });

  app.use('/api/auth', authLimiter(), authRoutes(store));
  app.use('/api', catalogRoutes(store));
  app.use('/api', bookingsRoutes(store));
  app.use('/api', assistantRoutes(store));
  app.use('/api/dashboard', dashboardRoutes(store));
  app.use('/api', providerRoutes());
  app.use('/api', paymentsRoutes());
  app.use('/api', adminRoutes(store));

  app.use('/api', (_req, res) => {
    res.status(404).json({ message: 'Endpoint not found.', code: 'NOT_FOUND' });
  });

  app.use((err, req, res, _next) => {
    const isApiError = err instanceof ApiError;
    // Never expose raw database/driver/stack details to clients.
    const dbPattern = /(mongodb|mongoose|mongoServerError|E11000|CastError|ValidationError|node_modules|ECONNREFUSED|ENOTFOUND|__v\s*:)/i;
    let status = isApiError
      ? err.status
      : err.status || (err.name === 'ValidationError' ? 400 : err.type === 'entity.parse.failed' ? 400 : 500);
    let message = err.message || 'Internal server error.';
    let code = isApiError ? err.code : undefined;

    if (isDatabaseUnavailableError(err)) {
      status = 503;
      message = DATABASE_UNAVAILABLE_MESSAGE;
      code = 'DATABASE_UNAVAILABLE';
    } else if (err.code === 11000) {
      status = 409;
      message = 'These account details are already registered. Try a different email or mobile number.';
      code = 'CONFLICT';
    } else if (err.name === 'ValidationError' && !isApiError) {
      status = 400;
      message = 'The submitted details could not be saved. Please check your input.';
      code = 'VALIDATION_ERROR';
    } else if (err.name === 'CastError' || (typeof message === 'string' && /Cast to ObjectId failed/i.test(message))) {
      status = 400;
      message = 'Invalid identifier.';
      code = 'VALIDATION_ERROR';
    } else if (err.type === 'entity.parse.failed') {
      status = 400;
      message = 'Invalid request body.';
      code = 'VALIDATION_ERROR';
    } else if (!isApiError && (status >= 500 || dbPattern.test(message))) {
      status = 500;
      message = 'The server could not complete this request. Please retry or check the API logs using the requestId.';
      code = 'INTERNAL_ERROR';
    } else if (dbPattern.test(message)) {
      message = 'Your request could not be completed. Please check your details and try again.';
    }

    if (status >= 500) console.error(`[TicketNova API ${req.id || '-'}]`, err);
    res.status(status).json({
      message,
      ...(code ? { code } : {}),
      ...(isApiError && err.details && status < 500 ? { details: err.details } : {}),
      ...(req.id ? { requestId: req.id } : {}),
    });
  });

  return app;
}
