/**
 * Development only: runs a real MongoDB on this computer when MONGODB_URI is empty.
 * The program is downloaded once (npm cache folder); data is kept in server/.data/db.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const DATA_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../.data');
const MONGO_VERSION = '8.2.6';
const HOST = '127.0.0.1';
const PORT = Number(process.env.LOCAL_MONGO_PORT) || 27018;

const isListening = () =>
  new Promise((resolve) => {
    const socket = net.connect({ host: HOST, port: PORT });
    const done = (up) => {
      socket.destroy();
      resolve(up);
    };
    socket.setTimeout(1000, () => done(false));
    socket.once('connect', () => done(true));
    socket.once('error', () => done(false));
  });

export async function ensureLocalMongo(database = 'airoaab') {
  const uri = `mongodb://${HOST}:${PORT}/${database}`;
  if (await isListening()) return { uri, stop: null };

  let MongoBinary;
  try {
    ({ MongoBinary } = await import('mongodb-memory-server-core'));
  } catch {
    throw new Error('MONGODB_URI is empty. Set it in server/.env, or run "npm install" to get the local development database.');
  }
  console.log('Starting the local development database (the first run downloads MongoDB, which can take a few minutes)…');
  const binary = await MongoBinary.getPath({ version: MONGO_VERSION });
  const dbPath = path.join(DATA_DIR, 'db');
  fs.mkdirSync(dbPath, { recursive: true });

  const child = spawn(binary, ['--dbpath', dbPath, '--port', String(PORT), '--bind_ip', HOST, '--logpath', path.join(DATA_DIR, 'mongod.log'), '--logappend'], {
    stdio: 'ignore',
    windowsHide: true,
  });
  let exited = false;
  child.once('exit', () => {
    exited = true;
  });

  const deadline = Date.now() + 60_000;
  while (!(await isListening())) {
    if (exited || Date.now() > deadline) throw new Error(`The local database did not start. See ${path.join(DATA_DIR, 'mongod.log')}`);
    await new Promise((r) => { setTimeout(r, 250); });
  }
  const stop = () =>
    new Promise((resolve) => {
      if (exited) return resolve();
      child.once('exit', resolve);
      child.kill();
      return undefined;
    });
  return { uri, stop };
}
