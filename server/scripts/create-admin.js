/**
 * Create a genuine administrator account in MongoDB.
 * Usage: npm --prefix server run create-admin
 * Prompts for name, email, registered mobile number and password (no secrets in shell history).
 */
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import bcrypt from 'bcryptjs';
import 'dotenv/config';
import { connectDatabase } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { normalizePhone } from '../src/auth/phone.js';
import { User } from '../src/models/User.js';

const rl = readline.createInterface({ input, output });
const ask = async (label, secret = false) => {
  if (!secret) return (await rl.question(`${label}: `)).trim();
  // Read password without echoing characters.
  return new Promise((resolve, reject) => {
    output.write(`${label}: `);
    let value = '';
    const onData = (chunk) => {
      for (const ch of String(chunk)) {
        if (ch === '\r' || ch === '\n') {
          input.setRawMode(false);
          input.pause();
          input.removeListener('data', onData);
          output.write('\n');
          resolve(value);
          return;
        }
        if (ch === '\u0003') {
          input.setRawMode(false);
          reject(new Error('Cancelled.'));
          return;
        }
        if (ch === '\u007f' || ch === '\b') value = value.slice(0, -1);
        else value += ch;
      }
    };
    input.setRawMode(true);
    input.resume();
    input.on('data', onData);
  });
};

try {
  const name = await ask('Full name');
  const email = (await ask('Email')).toLowerCase();
  const phone = normalizePhone(await ask('Registered mobile number (e.g. +91 98765 43210)'));
  const password = await ask('Password (min 8 characters)', true);
  if (!name || !email || !phone || password.length < 8) {
    throw new Error('Name, email, valid mobile number and an 8+ character password are required.');
  }
  await connectDatabase(env.mongoUri);
  const existing = await User.findOne({ $or: [{ email }, { phone }] }).lean();
  if (existing) {
    throw new Error('An account with this email or registered mobile number already exists.');
  }
  await User.create({
    name, email, phone,
    password: await bcrypt.hash(password, env.bcryptRounds),
    role: 'admin',
    phoneVerified: true,
  });
  console.log(`Admin created: ${email} (${phone}). Sign in with this email + phone and the OTP sent to that phone.`);
} catch (err) {
  console.error('Could not create admin:', err.message);
  process.exitCode = 1;
} finally {
  rl.close();
  await import('mongoose').then((m) => m.default.disconnect());
}
