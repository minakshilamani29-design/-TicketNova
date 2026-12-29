import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const target = path.resolve(__dirname, '../shared');
const FILES = ['catalog.json', 'assistantEngine.js'];

// Support both the monorepo layout (TicketNova/shared) and standalone server
// deployments where Root Directory is set to `server/` on Vercel.
const candidates = [
  path.resolve(__dirname, '../../shared'),    // TicketNova/shared (monorepo)
  path.resolve(__dirname, '../shared'),       // server/shared (standalone deployment)
];

const source = candidates.find((dir) => FILES.every((f) => fs.existsSync(path.join(dir, f))));

if (source && source !== target) {
  fs.mkdirSync(target, { recursive: true });
  for (const file of FILES) {
    fs.copyFileSync(path.join(source, file), path.join(target, file));
  }
  console.log('[TicketNova] Synced shared catalog & assistant engine into server/shared.');
} else if (FILES.every((f) => fs.existsSync(path.join(target, f)))) {
  console.log('[TicketNova] server/shared is already present — standalone deployment ready.');
} else {
  throw new Error(
    `Shared catalog files not found. Looked in: ${candidates.join(', ')} and ${target}`,
  );
}
