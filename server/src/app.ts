import fs from 'node:fs';
import path from 'node:path';
import express, { type Express } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import type { AppConfig } from './config/env.js';
import { createDatabase } from './db/database.js';
import { createApiRouter } from './routes/apiRouter.js';
import { errorHandler } from './utils/httpError.js';

export interface AppInstance {
  app: Express;
  db: DatabaseSync;
}

export function createApp(config: AppConfig): AppInstance {
  const db = createDatabase(config);
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.use('/api', createApiRouter(db, config.authSecret));

  const clientDistDir = path.resolve(process.cwd(), 'dist', 'client');
  if (fs.existsSync(clientDistDir)) {
    app.use(express.static(clientDistDir));
    app.get(/^(?!\/api).*/, (_req, res) => {
      res.sendFile('index.html', { root: clientDistDir });
    });
  }

  app.use(errorHandler);

  return { app, db };
}
