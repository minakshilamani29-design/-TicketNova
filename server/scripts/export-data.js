/**
 * Exports current TicketNova MongoDB data to a JSON file.
 * Usage: npm --prefix server run export-data -- [output-path]
 * Passwords, JWTs and API secrets are never included.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import 'dotenv/config';
import { env } from '../src/config/env.js';
import { connectDatabase } from '../src/config/db.js';
import { createMongoStore } from '../src/store/mongoStore.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const outPath = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.resolve(here, '../../ticketnova-data-export.json');

await connectDatabase(env.mongoUri);
const store = await createMongoStore();
const users = await store.adminUsers();
const perUser = {};
for (const u of users) {
  const ref = { id: u.id, role: u.role };
  perUser[u.id] = {
    favourites: await store.getFavourites(ref),
    recentlyViewed: await store.getRecentlyViewed(ref),
    notifications: await store.getNotifications(ref),
    supportTickets: await store.getSupportTickets(ref),
  };
}

const payload = {
  exportedAt: new Date().toISOString(),
  source: 'TicketNova MongoDB store',
  notice: 'Preview catalog data may be simulated. Passwords, tokens and secrets are intentionally excluded.',
  catalog: await store.getCatalog(),
  coupons: await store.getCoupons(),
  users,
  bookings: await store.adminBookings(),
  userActivity: perUser,
  paymentOrders: await store.getAdminPayments(),
  stats: await store.adminStats(),
};

fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8');
console.log(`[TicketNova] Exported data to ${outPath}`);
await import('mongoose').then((m) => m.default.disconnect());
