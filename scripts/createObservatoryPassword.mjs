import { randomBytes, scryptSync } from 'node:crypto';
import { createInterface } from 'node:readline/promises';

const prompt = createInterface({ input: process.stdin, output: process.stdout });
try {
  const password = await prompt.question('New Observatory password (at least 16 characters): ');
  if (password.length < 16) throw new Error('Use at least 16 characters.');
  const confirmation = await prompt.question('Repeat password: ');
  if (password !== confirmation) throw new Error('Passwords did not match.');
  const salt = randomBytes(24).toString('hex');
  console.log(`OBSERVATORY_PASSWORD_HASH=scrypt$${salt}$${scryptSync(password, salt, 64).toString('hex')}`);
  console.log(`OBSERVATORY_SESSION_SECRET=${randomBytes(48).toString('hex')}`);
} finally { prompt.close(); }
