/** `npm run dev`: starts the local database when MONGODB_URI is empty, then the API with auto-restart. */
import { spawn } from 'node:child_process';
import { env } from '../config/env.js';
import { ensureLocalMongo } from '../config/localMongo.js';

const local = env.MONGODB_URI ? null : await ensureLocalMongo();

const child = spawn(process.execPath, ['node_modules/nodemon/bin/nodemon.js', 'src/server.js'], { stdio: 'inherit' });

let stopping = false;
async function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  child.kill();
  await local?.stop?.();
  process.exit(code);
}
child.once('exit', (code) => stop(code ?? 0));
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
