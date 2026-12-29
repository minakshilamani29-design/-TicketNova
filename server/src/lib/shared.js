import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// On Vercel the server project root is `server/`, so `scripts/sync-shared.js` copies
// shared assets into `server/shared/`. Locally we read the monorepo `shared/` folder.
const localShared = path.resolve(__dirname, '../../shared');
const repoShared = path.resolve(__dirname, '../../../shared');
const sharedDir = fs.existsSync(path.join(localShared, 'catalog.json')) ? localShared : repoShared;

export const baseCatalog = JSON.parse(fs.readFileSync(path.join(sharedDir, 'catalog.json'), 'utf8'));
export const assistantEngine = await import(
  pathToFileURL(path.join(sharedDir, 'assistantEngine.js')).href
);
