import { Router } from 'express';
import { wrap, send } from '../lib/wrap.js';
import { requireAuth } from '../middleware/auth.js';
import { validate, schemas } from '../middleware/validate.js';
import { z } from 'zod';

const recentSchema = z.object({
  category: z.enum(['movie', 'flight', 'train', 'bus', 'event']),
  itemId: z.string().trim().min(1).max(120),
});

export function dashboardRoutes(store) {
  const router = Router();
  router.use(requireAuth);

  router.get('/favourites', wrap(async (req, res) => {
    send(res, await store.getFavourites(req.user));
  }));

  router.post('/favourites', validate(schemas.favourite), wrap(async (req, res) => {
    send(res, await store.addFavourite(req.body, req.user), 201);
  }));

  router.delete('/favourites/:category/:itemId', wrap(async (req, res) => {
    send(res, await store.removeFavourite(req.params.category, req.params.itemId, req.user));
  }));

  router.get('/recently-viewed', wrap(async (req, res) => {
    send(res, await store.getRecentlyViewed(req.user));
  }));

  router.post('/recently-viewed', validate(recentSchema), wrap(async (req, res) => {
    send(res, await store.recordRecentlyViewed(req.body, req.user), 201);
  }));

  router.get('/notifications', wrap(async (req, res) => {
    send(res, await store.getNotifications(req.user));
  }));

  router.patch('/notifications/:id/read', wrap(async (req, res) => {
    send(res, await store.markNotificationRead(req.params.id, req.user));
  }));

  router.patch('/notifications/read-all', wrap(async (req, res) => {
    send(res, await store.markAllNotificationsRead(req.user));
  }));

  router.get('/support/tickets', wrap(async (req, res) => {
    send(res, await store.getSupportTickets(req.user));
  }));

  router.post('/support/tickets', validate(schemas.support), wrap(async (req, res) => {
    send(res, await store.createSupportTicket(req.body, req.user), 201);
  }));

  return router;
}
