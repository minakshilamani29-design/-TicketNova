import { Router } from 'express';
import { wrap, send } from '../lib/wrap.js';
import { paymentLimiter } from '../middleware/security.js';
import { getDemoCheckoutConfig, getPaymentConfig, paymentGatewayUnavailable } from '../payments/gateway.js';

/**
 * Payment routes are intentionally inactive. Users can explore the labelled demo
 * checkout interface, select a preferred payment method and save an unpaid booking
 * draft, but no gateway is connected and no payment order, verification, webhook
 * or refund is processed.
 */
export function paymentsRoutes() {
  const router = Router();

  router.get('/payments/config', wrap(async (_req, res) => {
    send(res, getPaymentConfig());
  }));

  // Static, read-only capability/method catalog for the clearly labelled demo checkout.
  router.get('/payments/checkout/options', wrap(async (_req, res) => {
    send(res, getDemoCheckoutConfig());
  }));

  const disabled = wrap(async () => {
    throw paymentGatewayUnavailable();
  });

  router.post('/payments/razorpay/order', paymentLimiter(), disabled);
  router.post('/payments/razorpay/verify', paymentLimiter(), disabled);
  router.post('/payments/razorpay/refund', paymentLimiter(), disabled);
  router.post('/payments/webhook', paymentLimiter(), disabled);
  router.post('/payments/razorpay/webhook', paymentLimiter(), disabled);
  router.post('/payments/order', paymentLimiter(), disabled);
  router.post('/payments/verify', paymentLimiter(), disabled);

  return router;
}
