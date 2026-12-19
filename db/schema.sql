-- CloudWise PostgreSQL Schema (Neon / Supabase Free Tier Compatible)
-- Run manually if desired; lib/db.js also executes CREATE TABLE IF NOT EXISTS automatically.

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
