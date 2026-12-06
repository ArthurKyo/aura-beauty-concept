import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

function loadDotEnv(): void {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, 'utf-8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadDotEnv();

export interface AppConfig {
  port: number;
  databasePath: string;
  authSecret: string;
  ownerName: string;
  ownerEmail: string;
  ownerPassword: string;
  nodeEnv: string;
}

const fallbackEphemeralSecret = crypto.randomBytes(32).toString('hex');

export function getConfig(): AppConfig {
  const portRaw = Number(process.env.PORT ?? 3001);
  const port = Number.isFinite(portRaw) && portRaw > 0 ? portRaw : 3001;
  const dbEnv = process.env.DATABASE_PATH ?? path.join('data', 'aura-beauty.db');
  const databasePath =
    dbEnv === ':memory:' ? ':memory:' : path.resolve(process.cwd(), dbEnv);

  return {
    port,
    databasePath,
    authSecret: process.env.AUTH_SECRET || fallbackEphemeralSecret,
    ownerName: process.env.OWNER_NAME || 'Samya Wanderley',
    ownerEmail: (process.env.OWNER_EMAIL || 'samya@aurabeautyconcept.com.br').toLowerCase(),
    ownerPassword: process.env.OWNER_PASSWORD || 'Aura@2026',
    nodeEnv: process.env.NODE_ENV || 'development',
  };
}
