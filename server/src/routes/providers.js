import { Router } from 'express';
import { wrap, send } from '../lib/wrap.js';
import { getProvider, providerStatus } from '../providers/index.js';
import { httpError } from '../lib/errors.js';

export function providerRoutes() {
  const router = Router();

  router.get('/providers/status', wrap(async (_req, res) => {
    send(res, providerStatus());
  }));

  // Genuine provider search. Returns 503 when an adapter is not configured —
  // never silently substitutes preview inventory.
  router.get('/providers/:category/search', wrap(async (req, res) => {
    const provider = getProvider(req.params.category);
    if (!provider) throw httpError('Unknown provider category.', 400, 'UNKNOWN_CATEGORY');
    const query = Object.fromEntries(
      Object.entries(req.query)
        .filter(([key, value]) => /^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(key)
          && typeof value === 'string' && value.length <= 120),
    );
    const result = await provider.search(query);
    send(res, result);
  }));

  return router;
}
