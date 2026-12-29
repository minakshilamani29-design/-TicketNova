import { createApp } from '../src/app.js';
import { createMongoStore } from '../src/store/mongoStore.js';
import { connectDatabase } from '../src/config/db.js';
import { env } from '../src/config/env.js';

let appPromise;

function getApp() {
  if (!appPromise) {
    appPromise = (async () => {
      await connectDatabase(env.mongoUri);
      const store = await createMongoStore();
      return createApp(store);
    })().catch((err) => {
      // Allow a later warm invocation to retry after a transient DB outage.
      appPromise = undefined;
      throw err;
    });
  }
  return appPromise;
}

/** Vercel serverless entrypoint for the TicketNova API. */
export default async function handler(req, res) {
  try {
    const app = await getApp();
    return app(req, res);
  } catch (err) {
    console.error('[TicketNova Vercel API]', err);
    return res.status(500).json({ message: 'API initialization failed.', code: 'INIT_ERROR' });
  }
}
