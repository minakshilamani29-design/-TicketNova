import { Router } from 'express';
import { wrap, send } from '../lib/wrap.js';
import { validate, schemas } from '../middleware/validate.js';

export function catalogRoutes(store) {
  const router = Router();

  router.get('/catalog', wrap(async (_req, res) => {
    send(res, await store.getCatalog());
  }));

  router.get('/coupons', wrap(async (_req, res) => {
    send(res, await store.getCoupons());
  }));

  router.post('/coupons/validate', validate(schemas.coupon), wrap(async (req, res) => {
    send(res, await store.validateCoupon(req.body.code, req.body.amount));
  }));

  return router;
}
