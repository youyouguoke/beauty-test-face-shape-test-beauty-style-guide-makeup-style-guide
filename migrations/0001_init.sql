-- 001_init from .shipsite/plan/backend-contract.md, plus the site's fixed
-- contact table and the analytics events table.
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  google_sub TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS usage_counters (
  visitor_id TEXT NOT NULL,
  user_id TEXT,
  period TEXT NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  UNIQUE(visitor_id, user_id, period)
);
CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  visitor_id TEXT,
  quiz_result TEXT NOT NULL,
  request_json TEXT,
  sections_json TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  provider_order_id TEXT,
  amount_cents INTEGER,
  status TEXT,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS entitlements (
  user_id TEXT PRIMARY KEY,
  tier TEXT NOT NULL,
  allowance INTEGER NOT NULL,
  period_start TEXT,
  period_end TEXT
);
-- The site's fixed contact table (owner Studio inbox reads it).
CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  meta_json TEXT,
  created_at TEXT NOT NULL
);
-- Aggregate analytics events (first-party, via POST /api/_site/events).
CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT,
  props TEXT,
  sid TEXT,
  site_version_id TEXT,
  occurred_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_usage_counters_period ON usage_counters (period);
CREATE INDEX IF NOT EXISTS idx_contact_created ON shipsite_contact_messages (created_at);
CREATE INDEX IF NOT EXISTS idx_events_time ON shipsite_events (occurred_at);
