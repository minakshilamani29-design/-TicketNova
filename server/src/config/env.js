import 'dotenv/config';

const isProduction = process.env.NODE_ENV === 'production';

// This build uses real persistent storage and real SMS only — no in-memory demo store.
if (!process.env.MONGO_URI) {
  throw new Error('MONGO_URI is required. Configure a MongoDB connection in server/.env.');
}

// A stable signing key is mandatory so sessions survive API restarts.
const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be set to at least 32 random characters in server/.env.');
}

// Payment gateways are NOT connected at this stage. No Razorpay, PhonePe or other
// gateway credentials are used, and no payment may be created or verified.
const livePaymentsEnabled = false;
const razorpayTestModeEnabled = false;
const razorpayConfigured = false;

// Never allow a live key anywhere in this build.
if ((process.env.RAZORPAY_KEY_ID || '').startsWith('rzp_live_')) {
  throw new Error('Live payment keys are disabled in this build. No payment gateway is active.');
}

// Local development origins are always allowed so localhost / 127.0.0.1 / Vite's
// network URL can reach the API without CORS silently triggering offline mode.
const localDevOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
];
const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
if (!isProduction) {
  configuredOrigins.push(...localDevOrigins);
}
const clientUrls = [...new Set(configuredOrigins.length ? configuredOrigins : ['http://localhost:5173'])];

const port = Number(process.env.PORT || 4000);
if (!Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error(`Invalid PORT: ${process.env.PORT}. Use a number between 1 and 65535.`);
}

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction,
  port,
  mongoUri: process.env.MONGO_URI,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS || 10),
  clientUrls,
  clientOrigin: clientUrls.find((u) => !u.includes('127.0.0.1') && !u.includes('localhost')) || clientUrls[0],
  rateLimit: {
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
    max: Number(process.env.RATE_LIMIT_MAX || 600),
    authMax: Number(process.env.RATE_LIMIT_AUTH_MAX || 60),
    paymentMax: Number(process.env.RATE_LIMIT_PAYMENT_MAX || 30),
  },
  payments: {
    gatewayEnabled: false,
    livePaymentsEnabled,
    notice: 'Payment gateway integration coming soon.',
  },
  // Dormant adapter config — never activated until explicitly authorized.
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || '',
    testModeEnabled: razorpayTestModeEnabled,
    configured: razorpayConfigured,
    livePaymentsEnabled,
    isTestKeyId: (process.env.RAZORPAY_KEY_ID || '').startsWith('rzp_test_'),
  },
  sms: {
    twilioSid: process.env.TWILIO_ACCOUNT_SID || '',
    twilioToken: process.env.TWILIO_AUTH_TOKEN || '',
    twilioFrom: process.env.TWILIO_FROM_NUMBER || '',
    twilioVerifyServiceSid: process.env.TWILIO_VERIFY_SERVICE_SID || '',
    webhookUrl: process.env.SMS_PROVIDER_URL || '',
    webhookKey: process.env.SMS_PROVIDER_API_KEY || '',
    twilioVerifyConfigured: Boolean(
      process.env.TWILIO_ACCOUNT_SID
      && process.env.TWILIO_AUTH_TOKEN
      && process.env.TWILIO_VERIFY_SERVICE_SID,
    ),
    configured: Boolean(
      (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && (
        process.env.TWILIO_VERIFY_SERVICE_SID || process.env.TWILIO_FROM_NUMBER
      ))
      || process.env.SMS_PROVIDER_URL,
    ),
  },
  email: {
    webhookUrl: process.env.EMAIL_PROVIDER_URL || '',
    webhookKey: process.env.EMAIL_PROVIDER_API_KEY || '',
    smtpHost: process.env.SMTP_HOST || '',
    smtpPort: Number(process.env.SMTP_PORT || 587),
    smtpSecure: process.env.SMTP_SECURE === 'true',
    smtpUser: process.env.SMTP_USER || '',
    smtpPass: process.env.SMTP_PASS || '',
    smtpFrom: process.env.SMTP_FROM || '',
    configured: Boolean(
      process.env.EMAIL_PROVIDER_URL
      || (process.env.SMTP_HOST && process.env.SMTP_FROM && process.env.SMTP_USER && process.env.SMTP_PASS),
    ),
  },
  providers: {
    flight: {
      apiKey: process.env.FLIGHT_PROVIDER_API_KEY || '',
      endpoint: process.env.FLIGHT_PROVIDER_ENDPOINT || '',
    },
    train: {
      apiKey: process.env.TRAIN_PROVIDER_API_KEY || '',
      endpoint: process.env.TRAIN_PROVIDER_ENDPOINT || '',
    },
    bus: {
      apiKey: process.env.BUS_PROVIDER_API_KEY || '',
      endpoint: process.env.BUS_PROVIDER_ENDPOINT || '',
    },
    movie: {
      apiKey: process.env.MOVIE_PROVIDER_API_KEY || '',
      endpoint: process.env.MOVIE_PROVIDER_ENDPOINT || '',
    },
    event: {
      apiKey: process.env.EVENT_PROVIDER_API_KEY || '',
      endpoint: process.env.EVENT_PROVIDER_ENDPOINT || '',
    },
  },
});
