import nextEnv from '@next/env';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { transaction, closeDatabase } from '../lib/server/database.mjs';

nextEnv.loadEnvConfig(process.cwd());
try {
  await transaction(async client => {
    await client.query("SELECT pg_advisory_xact_lock(hashtext('pd_schema_migrations'))");
    await client.query('CREATE TABLE IF NOT EXISTS pd_schema_migrations (name text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())');
    const names = (await fs.readdir(new URL('../server/migrations/', import.meta.url))).filter(name => /^\d+[-a-z0-9]*\.sql$/.test(name)).sort();
    for (const name of names) {
      const sql = await fs.readFile(new URL(`../server/migrations/${name}`, import.meta.url), 'utf8');
      const checksum = createHash('sha256').update(sql).digest('hex');
      const { rows } = await client.query('SELECT checksum FROM pd_schema_migrations WHERE name=$1', [name]);
      if (rows.length) {
        if (rows[0].checksum !== checksum) throw new Error(`A migração já aplicada foi alterada: ${name}`);
        continue;
      }
      await client.query(sql);
      await client.query('INSERT INTO pd_schema_migrations(name,checksum) VALUES ($1,$2)', [name, checksum]);
      console.log(`Aplicada: ${name}`);
    }
  });
  console.log('Banco atualizado.');
} catch { console.error('Não foi possível aplicar as migrações. Verifique a conexão e o histórico do banco.'); process.exitCode = 1; }
finally { await closeDatabase(); }
