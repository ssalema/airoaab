/**
 * Admin account CLI. The password is typed at a hidden prompt and only its bcrypt hash is stored:
 * it never lives in the code, an env file or a log.
 *
 *   npm run admin:create                     The one admin account. Refuses once it exists.
 *   npm run admin:reset-password             Lost password or locked out: sets a new one, signs out
 *                                            every session and lifts the login block.
 *
 * Non-interactive (CI / containers): set ADMIN_USERNAME and ADMIN_PASSWORD for that one command
 * only, and remove them afterwards.
 */
import readline from 'node:readline';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { clearAccountLoginLimit } from '../middlewares/rateLimiters.js';
import { AdminUser } from '../models/AdminUser.js';
import { RefreshToken } from '../models/RefreshToken.js';
import { password as passwordRule, username as usernameRule } from '../validators/auth.validator.js';

const [command, usernameArg] = process.argv.slice(2);

class CliError extends Error {}

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve, reject) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl.on('SIGINT', () => {
      rl.close();
      reject(new CliError('Cancelled'));
    });
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write('\n');
      resolve(answer);
    });
    // The prompt is already written; from here keystrokes are not echoed.
    if (hidden) rl._writeToOutput = () => {};
  });
}

/** Parses with a Zod rule, turning the first issue into a readable error. */
function check(rule, value) {
  const result = rule.safeParse(value);
  if (!result.success) throw new CliError(result.error.issues[0].message);
  return result.data;
}

function validatePassword(value, username) {
  const password = check(passwordRule, value);
  if (password.toLowerCase().includes(username)) throw new CliError('Password must not contain the username');
  return password;
}

async function readPassword(username) {
  if (process.env.ADMIN_PASSWORD) {
    console.warn('⚠️  Using ADMIN_PASSWORD from the environment. Remove it once this command is done.');
    return validatePassword(process.env.ADMIN_PASSWORD, username);
  }
  if (!process.stdin.isTTY) {
    throw new CliError(
      'No interactive terminal to type the password in. Run this in PowerShell, cmd or a normal terminal, ' +
        'or set ADMIN_PASSWORD for this one command.',
    );
  }
  console.log('Password: at least 8 characters, with a letter and a number.');
  const password = validatePassword(await ask('New password (hidden): ', { hidden: true }), username);
  if ((await ask('Repeat password: ', { hidden: true })) !== password) throw new CliError('Passwords do not match');
  return password;
}

async function readUsername(fallback) {
  const given = usernameArg ?? process.env.ADMIN_USERNAME;
  if (given) return check(usernameRule, given);
  if (!process.stdin.isTTY) return check(usernameRule, fallback);
  return check(usernameRule, (await ask(`Username [${fallback}]: `)).trim() || fallback);
}

async function createAdmin() {
  const existing = await AdminUser.findOne().select('username').lean();
  if (existing) {
    throw new CliError(`The admin already exists ("${existing.username}"). Use "npm run admin:reset-password" to set a new password.`);
  }
  const username = await readUsername('admin');
  const password = await readPassword(username);
  try {
    await AdminUser.create({ username, password });
  } catch (err) {
    // Two runs at once: the unique index lets only one through.
    if (err?.code === 11000) throw new CliError('The admin was created at the same moment by another run.');
    throw err;
  }
  console.log(`✅ Admin "${username}" created. Sign in to the admin panel with it.`);
}

async function resetPassword() {
  const user = await AdminUser.findOne().select('+password');
  if (!user) throw new CliError('No admin exists yet. Run "npm run admin:create" first.');

  console.log(`Resetting the password for "${user.username}".`);
  const password = await readPassword(user.username);
  if (await user.comparePassword(password)) throw new CliError('New password must be different from the current one');

  // Saving sets passwordChangedAt, which also rejects access tokens issued before now.
  user.password = password;
  await user.save();
  const { modifiedCount } = await RefreshToken.updateMany({ user: user._id, revokedAt: null }, { revokedAt: new Date() });
  await clearAccountLoginLimit(user.username);
  console.log(`✅ Password updated. ${modifiedCount} active session(s) signed out; any login block is lifted.`);
}

const COMMANDS = { create: createAdmin, 'reset-password': resetPassword };

async function main() {
  const run = COMMANDS[command];
  if (!run) throw new CliError('Usage: node src/scripts/admin.js <create | reset-password>');
  await connectDatabase();
  try {
    await run();
  } finally {
    await disconnectDatabase();
  }
}

main().catch((err) => {
  console.error(err instanceof CliError ? `❌ ${err.message}` : err);
  process.exitCode = 1;
});
