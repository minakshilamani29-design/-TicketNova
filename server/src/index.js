import { createApp } from './app.js';
import { createMongoStore } from './store/mongoStore.js';
import { connectDatabase } from './config/db.js';
import { env } from './config/env.js';

async function main() {
  await connectDatabase(env.mongoUri);
  const store = await createMongoStore();
  console.log('🎟️  TicketNova API connected to MongoDB.');
  const app = createApp(store);
  const server = app.listen(env.port, () => console.log(`🚀 API ready at http://localhost:${env.port}/api`));
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ Port ${env.port} is already in use by another TicketNova API process. Stop it first (netstat -ano | Select-String ':${env.port}'; Stop-Process -Id <PID> -Force) or set a different PORT in server/.env.`);
    } else {
      console.error('Failed to start Express API:', err.message);
    }
    process.exit(1);
  });
}

main().catch((err) => {
  console.error('Failed to start TicketNova API:', err.message);
  process.exit(1);
});
