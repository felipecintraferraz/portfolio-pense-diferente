-- Aggregated counters only. No visitor IDs, addresses, form fields or raw IPs.
CREATE TABLE IF NOT EXISTS pd_metrics_totals (
  day date NOT NULL,
  page text NOT NULL,
  event text NOT NULL,
  target text NOT NULL DEFAULT '',
  total bigint NOT NULL DEFAULT 1 CHECK (total >= 0),
  PRIMARY KEY (day, page, event, target)
);

-- Short-lived HMACs are isolated from the page counters.
CREATE TABLE IF NOT EXISTS pd_metrics_throttles (
  key text PRIMARY KEY,
  at bigint NOT NULL,
  total integer NOT NULL DEFAULT 1 CHECK (total > 0)
);
CREATE INDEX IF NOT EXISTS pd_metrics_throttles_at ON pd_metrics_throttles (at);
