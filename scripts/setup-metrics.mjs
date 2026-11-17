// Read a password from stdin; print only its scrypt hash, never the password.
import { hashDashboardPassword } from '../lib/server/metrics-password.mjs';

try {
  if (process.stdin.isTTY) throw new Error('Forneça a senha pela entrada padrão, sem colocá-la nos argumentos do comando.');
  const chunks = [];
  let size = 0;
  for await (const chunk of process.stdin) {
    size += chunk.length;
    if (size > 514) throw new Error('A senha excede o tamanho permitido.');
    chunks.push(chunk);
  }
  const password = Buffer.concat(chunks).toString('utf8').replace(/\r?\n$/, '');
  console.log(await hashDashboardPassword(password));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
