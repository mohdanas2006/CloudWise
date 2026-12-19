import pg from 'pg';

const { Pool } = pg;

export class DatabaseNotConfiguredError extends Error {
  constructor(message = 'DATABASE_URL environment variable is not configured. Configure a Neon or Supabase Postgres connection string in .env.local or your Vercel project settings.') {
    super(message);
    this.name = 'DatabaseNotConfiguredError';
    this.statusCode = 503;
  }
}

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

const globalForPg = globalThis;

function needsSsl(connectionString) {
  if (!connectionString) return false;
  if (process.env.DATABASE_SSL === 'false') return false;
  if (process.env.DATABASE_SSL === 'true') return true;
  // Local dev Postgres typically has no SSL; Neon & Supabase require SSL
  return !connectionString.includes('localhost') && !connectionString.includes('127.0.0.1');
}

export function getPool() {
  if (!isDatabaseConfigured()) {
    throw new DatabaseNotConfiguredError();
  }

  if (!globalForPg.__cloudwisePgPool) {
    const connectionString = process.env.DATABASE_URL.trim();
    globalForPg.__cloudwisePgPool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
      ssl: needsSsl(connectionString) ? { rejectUnauthorized: false } : false,
    });
  }

  return globalForPg.__cloudwisePgPool;
}

const INIT_SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS saved_scenarios (
    id UUID PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    variant_id VARCHAR(32) NOT NULL DEFAULT 'VAR-24',
    workload JSONB NOT NULL,
    estimate JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );
  CREATE INDEX IF NOT EXISTS idx_saved_scenarios_created_at
    ON saved_scenarios (created_at DESC);
`;

export async function ensureSchema(db = getPool()) {
  if (db === globalForPg.__cloudwisePgPool && globalForPg.__cloudwiseSchemaReady) {
    return;
  }
  await db.query(INIT_SCHEMA_SQL);
  if (db === globalForPg.__cloudwisePgPool) {
    globalForPg.__cloudwiseSchemaReady = true;
  }
}
