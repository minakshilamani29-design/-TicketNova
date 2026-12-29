import { Router } from 'express';
import { wrap, send } from '../lib/wrap.js';
import { requireAdmin } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validate.js';

export function adminRoutes(store) {
  const router = Router();
  router.use('/admin', requireAdmin);

  router.get('/admin/stats', wrap(async (_req, res) => {
    send(res, await store.adminStats());
  }));

  router.get('/admin/bookings', wrap(async (_req, res) => {
    send(res, await store.adminBookings());
  }));

  router.patch('/admin/bookings/:id', validate(schemas.adminBookingStatus), wrap(async (req, res) => {
    send(res, await store.adminUpdateBooking(req.params.id, req.body?.status));
  }));

  router.get('/admin/users', wrap(async (_req, res) => {
    send(res, await store.adminUsers());
  }));

  // Read-only payment status ledger (Razorpay Test Mode orders, verifications & refunds).
  router.get('/admin/payments', wrap(async (_req, res) => {
    send(res, await store.getAdminPayments());
  }));

  router.get('/admin/catalog', wrap(async (_req, res) => {
    send(res, await store.adminGetCatalog());
  }));

  router.post('/admin/catalog/:plural', validate(schemas.adminCatalogItem), wrap(async (req, res) => {
    send(res, await store.adminUpsertItem(req.params.plural, req.body || {}), 201);
  }));

  router.put('/admin/catalog/:plural/:id', validate(schemas.adminCatalogItem), wrap(async (req, res) => {
    send(res, await store.adminUpsertItem(req.params.plural, { ...req.body, id: req.params.id }));
  }));

  router.delete('/admin/catalog/:plural/:id', wrap(async (req, res) => {
    send(res, await store.adminDeleteItem(req.params.plural, req.params.id));
  }));

  return router;
}
