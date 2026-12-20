import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
const path = new URL('./server/.env', import.meta.url);
if (existsSync(path)) {
  console.log('server/.env already exists; leaving it unchanged.');
} else {
  const sample = readFileSync(new URL('./server/.env.example', import.meta.url), 'utf8');
  writeFileSync(path, sample.replace('replace-with-generated-secret', randomBytes(48).toString('hex')), {mode:0o600});
  console.log('Created server/.env with a random JWT secret.');
}
