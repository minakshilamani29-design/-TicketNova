import { Router } from 'express';
import { wrap, send } from '../lib/wrap.js';
import { requireAuth } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validate.js';

export function bookingsRoutes(store) {
  const router = Router();

  router.get('/bookings', requireAuth, wrap(async (req, res) => {
    send(res, await store.getBookings(req.user));
  }));

  router.get('/bookings/ref/:reference', requireAuth, wrap(async (req, res) => {
    send(res, await store.getBookingByReference(req.params.reference, req.user));
  }));

  router.post('/bookings', requireAuth, validate(schemas.booking), wrap(async (req, res) => {
    send(res, await store.createBooking(req.body, req.user), 201);
  }));

  router.delete('/bookings/:id/draft', requireAuth, wrap(async (req, res) => {
    send(res, await store.deleteDraft(req.params.id, req.user));
  }));

  router.post('/bookings/:id/cancel', requireAuth, wrap(async (req, res) => {
    send(res, await store.cancelBooking(req.params.id, req.user));
  }));

  return router;
}
