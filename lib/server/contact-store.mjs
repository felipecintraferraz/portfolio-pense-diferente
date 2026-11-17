import { randomBytes } from 'node:crypto';
import { query, transaction } from './database.mjs';
import { hmac } from './http.mjs';

const lock = 73504401;
export const SESSION_SECONDS = 86400;
export function createContactStore(database = { query, transaction }) {
  return {
    async session(cookie, secret, now, create = false) {
      if (/^[a-f0-9]{64}$/.test(cookie || '')) {
        const result = await database.query('SELECT csrf, issued FROM pd_contact_sessions WHERE session_hash=$1 AND expires_at>$2', [hmac(cookie, secret), now]);
        if (result.rows[0]) return { ...result.rows[0], cookie };
      }
      if (!create) return null;
      const session = { cookie: randomBytes(32).toString('hex'), csrf: randomBytes(32).toString('hex'), issued: now };
      await database.transaction(async db => {
        await db.query('DELETE FROM pd_contact_sessions WHERE expires_at <= $1', [now]);
        await db.query('INSERT INTO pd_contact_sessions(session_hash,csrf,issued,expires_at) VALUES($1,$2,$3,$4)', [hmac(session.cookie, secret), session.csrf, now, now + SESSION_SECONDS]);
      });
      return session;
    },
    async claim({ requestId, payloadHash, ipHash, now, issued, tokenHash }) {
      return database.transaction(async db => {
        // One short transaction across all instances enforces both global and IP
        // limits and prevents simultaneous requests from delivering twice.
        await db.query('SELECT pg_advisory_xact_lock($1)', [lock]);
        await db.query('DELETE FROM pd_contact_attempts WHERE at<$1', [now - 3600]);
        await db.query('DELETE FROM pd_contact_submissions WHERE at<$1', [now - 86400]);
        await db.query('DELETE FROM pd_contact_security_tokens WHERE at<$1', [now - 86400]);
        const exact = (await db.query('SELECT payload_hash FROM pd_contact_submissions WHERE id=$1', [requestId])).rows[0];
        if (exact && exact.payload_hash !== payloadHash) return { status: 409, message: 'O conteúdo desta solicitação foi alterado. Recarregue a página antes de tentar novamente.' };
        // A failed old ID cannot mask a successful (or still pending) delivery
        // of the same payload under another ID.
        const previous = (await db.query("SELECT status FROM pd_contact_submissions WHERE id=$1 OR (payload_hash=$2 AND ip_hash=$3) ORDER BY CASE status WHEN 'sent' THEN 0 WHEN 'pending' THEN 1 WHEN 'uncertain' THEN 2 ELSE 3 END,at DESC LIMIT 1", [requestId, payloadHash, ipHash])).rows[0];
        if (previous?.status === 'sent') return { status: 200, message: 'Sua solicitação já foi aceita pelo serviço de e-mail. Não é necessário reenviar.' };
        if (previous && ['pending', 'uncertain'].includes(previous.status)) return { status: 409, message: 'O envio anterior está em processamento ou aguarda confirmação. Para evitar duplicidade, fale pelo e-mail se precisar de ajuda.' };
        const counts = (await db.query('SELECT COUNT(*) AS total,COUNT(*) FILTER (WHERE ip_hash=$1) AS per_ip FROM pd_contact_attempts', [ipHash])).rows[0];
        if (Number(counts.per_ip) >= 5 || Number(counts.total) >= 60) return { status: 429, headers: { 'Retry-After': '3600' }, message: 'Limite temporário de envios atingido. Aguarde ou escreva para nosso e-mail.' };
        await db.query('INSERT INTO pd_contact_attempts(ip_hash,at) VALUES($1,$2)', [ipHash, now]);
        if (now - Number(issued) < 2) return { status: 429, message: 'Aguarde alguns segundos antes de enviar.' };
        if (tokenHash !== null) {
          if (!tokenHash) return { status: 422, message: 'Conclua novamente a verificação de segurança antes de enviar. Seus dados foram mantidos.' };
          const token = await db.query('INSERT INTO pd_contact_security_tokens(token_hash,request_id,at) VALUES($1,$2,$3) ON CONFLICT DO NOTHING', [tokenHash, requestId, now]);
          if (token.rowCount !== 1) return { status: 422, message: 'Essa verificação já foi utilizada. Conclua uma nova verificação para enviar. Seus dados foram mantidos.' };
        }
        await db.query("INSERT INTO pd_contact_submissions(id,payload_hash,ip_hash,status,at) VALUES($1,$2,$3,'pending',$4) ON CONFLICT(id) DO UPDATE SET payload_hash=EXCLUDED.payload_hash,ip_hash=EXCLUDED.ip_hash,status='pending',at=EXCLUDED.at", [requestId, payloadHash, ipHash, now]);
        return null;
      });
    },
    async status(requestId, status) {
      await database.query('UPDATE pd_contact_submissions SET status=$1 WHERE id=$2', [status, requestId]);
    },
  };
}
