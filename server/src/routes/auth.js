import { Router } from 'express';
import { wrap, send } from '../lib/wrap.js';
import { requireAuth } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validate.js';
import {
  getAuthConfig,
  requestPhoneOtp,
  verifyPhoneOtp,
} from '../auth/otp.js';
import {
  getRecoveryConfig,
  requestPasswordReset,
  resetPassword,
  validateResetToken,
} from '../auth/passwordReset.js';

export function authRoutes(store) {
  const router = Router();

  // Primary sign-in: registered email + password (registered phone optional).
  router.post('/login', validate(schemas.login), wrap(async (req, res) => {
    send(res, await store.login(req.body));
  }));

  router.post('/register', validate(schemas.register), wrap(async (req, res) => {
    send(res, await store.register(req.body), 201);
  }));

  // Sign-out: clients discard their JWT; endpoint confirms session termination.
  router.post('/logout', requireAuth, wrap(async (_req, res) => {
    send(res, { ok: true, message: 'Signed out.' });
  }));

  router.get('/otp/config', wrap(async (_req, res) => {
    send(res, getAuthConfig());
  }));

  router.get('/recovery/config', wrap(async (_req, res) => {
    send(res, getRecoveryConfig());
  }));

  // Step 1 of optional mobile OTP login: send an OTP to the registered mobile number.
  router.post('/otp/request', validate(schemas.otpRequest), wrap(async (req, res) => {
    send(res, await requestPhoneOtp(store, req.body));
  }));

  // Step 2: verify OTP and issue a session token.
  router.post('/otp/verify', validate(schemas.otpVerify), wrap(async (req, res) => {
    send(res, await verifyPhoneOtp(store, req.body));
  }));

  // Secure password recovery — only when an authorized email service is configured.
  router.post('/password/forgot', validate(schemas.forgotPassword), wrap(async (req, res) => {
    send(res, await requestPasswordReset(store, req.body.email));
  }));

  router.post('/password/validate-token', validate(schemas.resetToken), wrap(async (req, res) => {
    send(res, await validateResetToken(store, req.body.token));
  }));

  router.post('/password/reset', validate(schemas.resetPassword), wrap(async (req, res) => {
    send(res, await resetPassword(store, req.body.token, req.body.password));
  }));

  router.post('/password/change', requireAuth, validate(schemas.changePassword), wrap(async (req, res) => {
    send(res, await store.changePassword(req.user.id, req.body.currentPassword, req.body.newPassword));
  }));

  router.get('/me', requireAuth, wrap(async (req, res) => {
    send(res, await store.me(req.user.id));
  }));

  router.put('/profile', requireAuth, validate(schemas.profile), wrap(async (req, res) => {
    send(res, await store.updateProfile(req.user.id, req.body));
  }));

  return router;
}
