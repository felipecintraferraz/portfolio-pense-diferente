import pg from 'pg';
import { attachDatabasePool } from '@vercel/functions';

let pool;
export function getPool() {
  if (pool) return pool;
  const connectionString = process.env.PD_DATABASE_URL || process.env.DATABASE_URL;
  if (!connectionString) throw new Error('database_not_configured');
  const url = new URL(connectionString);
  if (!['postgres:', 'postgresql:'].includes(url.protocol)) throw new Error('database_invalid_protocol');
  if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
    // A remote database always uses verified TLS, independently of permissive
    // sslmode options in a copied provider connection string.
    url.searchParams.delete('uselibpqcompat');
    url.searchParams.delete('ssl');
    url.searchParams.set('sslmode', 'verify-full');
  }
  // Use the provider's pooled URL and verified TLS parameters. Never disable
  // certificate verification here; local PostgreSQL may use sslmode=disable.
  pool = new pg.Pool({ connectionString: url.href, max: 3, idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 5000, statement_timeout: 10000,
    query_timeout: 12000, allowExitOnIdle: true });
  pool.on('error', () => console.error('pd_database connection_unavailable'));
  if (process.env.VERCEL === '1') attachDatabasePool(pool);
  return pool;
}
export const query = (text, values) => getPool().query(text, values);
export async function transaction(callback) {
  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally { client.release(); }
}
export async function closeDatabase() {
  if (pool) { const previous = pool; pool = undefined; await previous.end(); }
}
