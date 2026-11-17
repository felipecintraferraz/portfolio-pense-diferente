-- Only random session credentials, keyed hashes and delivery state are persisted.
-- Visitor names, email addresses, phone numbers and messages are never stored here.
CREATE TABLE IF NOT EXISTS pd_contact_sessions (
  session_hash text PRIMARY KEY,
  csrf text NOT NULL,
  issued bigint NOT NULL,
  expires_at bigint NOT NULL
);
CREATE INDEX IF NOT EXISTS pd_contact_sessions_expiry ON pd_contact_sessions (expires_at);
CREATE TABLE IF NOT EXISTS pd_contact_attempts (ip_hash text NOT NULL, at bigint NOT NULL);
CREATE INDEX IF NOT EXISTS pd_contact_attempts_at ON pd_contact_attempts (at);
CREATE INDEX IF NOT EXISTS pd_contact_attempts_ip ON pd_contact_attempts (ip_hash);
CREATE TABLE IF NOT EXISTS pd_contact_submissions (
  id uuid PRIMARY KEY,
  payload_hash text NOT NULL,
  ip_hash text NOT NULL,
  status text NOT NULL CHECK (status IN ('pending', 'sent', 'failed', 'uncertain')),
  at bigint NOT NULL
);
CREATE INDEX IF NOT EXISTS pd_contact_submissions_at ON pd_contact_submissions (at);
CREATE INDEX IF NOT EXISTS pd_contact_submissions_payload ON pd_contact_submissions (payload_hash, ip_hash);
CREATE TABLE IF NOT EXISTS pd_contact_security_tokens (
  token_hash text PRIMARY KEY,
  request_id uuid NOT NULL,
  at bigint NOT NULL
);
CREATE INDEX IF NOT EXISTS pd_contact_security_tokens_at ON pd_contact_security_tokens (at);
