import { Router } from 'express';
import { wrap, send } from '../lib/wrap.js';
import { validate, schemas } from '../middleware/validate.js';
import { assistantEngine } from '../lib/shared.js';

const { answerQuery, ASSISTANT_SUGGESTIONS } = assistantEngine;

export function assistantRoutes(store) {
  const router = Router();

  router.get('/assistant/suggestions', (_req, res) => {
    send(res, { suggestions: ASSISTANT_SUGGESTIONS, previewOnly: true });
  });

  router.post('/assistant/query', validate(schemas.assistant), wrap(async (req, res) => {
    const catalog = await store.getCatalog();
    send(res, answerQuery(catalog, req.body.query));
  }));

  return router;
}
