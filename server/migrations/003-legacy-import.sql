-- Per-source totals make repeated exports additive only by their new delta.
-- No message fields, raw addresses or source filenames are retained.
CREATE TABLE IF NOT EXISTS pd_legacy_import_ledger (
  source text NOT NULL,
  kind text NOT NULL CHECK (kind = 'metric'),
  key text NOT NULL,
  imported_total bigint NOT NULL CHECK (imported_total > 0),
  expires_at bigint NOT NULL,
  PRIMARY KEY (source, kind, key)
);
CREATE INDEX IF NOT EXISTS pd_legacy_import_expiry ON pd_legacy_import_ledger (expires_at);
