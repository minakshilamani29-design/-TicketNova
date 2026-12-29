import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const target = path.resolve(__dirname, '../shared');
const source = path.resolve(__dirname, '../../shared');
const FILES = ['catalog.json', 'assistantEngine.js', 'assistantEngine.d.ts'];

// Support both the monorepo layout (TicketNova/shared) and standalone client
// deployments where Root Directory is set to `client/` on Vercel. In the
// standalone case the committed client/shared mirror is used directly.
if (FILES.every((f) => fs.existsSync(path.join(source, f)))) {
  fs.mkdirSync(target, { recursive: true });
  for (const file of FILES) {
    fs.copyFileSync(path.join(source, file), path.join(target, file));
  }
  console.log('[TicketNova] Synced shared catalog & assistant engine into client/shared.');
} else if (FILES.every((f) => fs.existsSync(path.join(target, f)))) {
  console.log('[TicketNova] client/shared is already present — standalone deployment ready.');
} else {
  throw new Error(
    `Shared catalog files not found. Looked in: ${source} and ${target}`,
  );
}
