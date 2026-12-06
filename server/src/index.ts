import { getConfig } from './config/env.js';
import { createApp } from './app.js';

const config = getConfig();
const { app, db } = createApp(config);

const server = app.listen(config.port, '127.0.0.1', () => {
  console.log(`[Aura Beauty Concept] API pronta em http://127.0.0.1:${config.port}`);
});

function gracefulShutdown(signal: string): void {
  console.log(`[Aura Beauty Concept] Encerrando servidor (${signal})...`);
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
