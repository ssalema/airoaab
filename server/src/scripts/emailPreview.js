/**
 * Writes sample emails to server/.email-preview without sending them. Run: npm run email:preview
 * Options: --open shows them in the browser, --no-db uses the default business details.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { samples } from '../emails/samples.js';
import { BusinessSetting } from '../models/BusinessSetting.js';
import { compose } from '../services/email.service.js';

const OUT_DIR = fileURLToPath(new URL('../../.email-preview/', import.meta.url));
const args = process.argv.slice(2);

/** Reads the saved business details without creating any. */
async function loadBusiness() {
  const standard = new BusinessSetting();
  if (args.includes('--no-db')) return standard;
  try {
    await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 5000, autoIndex: false, autoCreate: false });
    return (await BusinessSetting.findOne({ key: standard.key })) ?? standard;
  } catch {
    console.warn('The database cannot be reached: showing the standard business details.');
    return standard;
  } finally {
    await mongoose.disconnect();
  }
}

const escapeHtml = (value) => value.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const indexPage = (emails) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Email preview</title>
<style>
  * { box-sizing: border-box }
  body { margin: 0; height: 100vh; display: grid; grid-template: auto minmax(0, 1fr) / 320px minmax(0, 1fr); font: 14px/1.5 Arial, sans-serif; color: #2c3e50 }
  nav { grid-row: 1 / 3; overflow: auto; border-right: 1px solid #e5e7eb; padding: 16px 12px }
  h1 { font-size: 18px; margin: 0 8px 12px }
  nav a { display: block; padding: 8px; border-radius: 6px; color: inherit; text-decoration: none }
  nav a:hover { background: #f3f6f8 }
  nav a.on { background: #e3f0f8 }
  nav small { display: block; color: #6b7280; overflow-wrap: anywhere }
  header { padding: 10px 16px; border-bottom: 1px solid #e5e7eb }
  button { font: inherit; padding: 6px 14px; border: 1px solid #cbd5e1; border-radius: 6px; background: #fff; color: inherit; cursor: pointer }
  button.on { background: #1A7BBD; border-color: #1A7BBD; color: #fff }
  main { background: #dfe5ea; text-align: center }
  iframe { width: 100%; height: 100%; border: 0; background: #fff; display: block; margin: 0 auto }
  iframe.phone { width: 375px; max-width: 100% }
  @media (max-width: 760px) { body { grid-template: 35vh auto minmax(0, 1fr) / minmax(0, 1fr) } nav { grid-row: 1; border-bottom: 1px solid #e5e7eb } }
</style></head>
<body>
<nav><h1>Email preview</h1>
${emails.map((e) => `<a href="#${e.key}">${escapeHtml(e.label)}<small>${escapeHtml(e.subject)}</small></a>`).join('\n')}
</nav>
<header><button data-view="computer">Computer</button> <button data-view="phone">Phone</button> <button data-view="text">Plain text</button></header>
<main><iframe title="Email"></iframe></main>
<script>
  const links = [...document.querySelectorAll('nav a')];
  const buttons = [...document.querySelectorAll('button')];
  const frame = document.querySelector('iframe');
  let view = 'computer';
  function show() {
    const current = links.find((a) => a.hash === location.hash) || links[0];
    links.forEach((a) => a.classList.toggle('on', a === current));
    buttons.forEach((b) => b.classList.toggle('on', b.dataset.view === view));
    frame.className = view;
    // replace: the Back button moves between emails, not inside the frame.
    frame.contentWindow.location.replace(current.hash.slice(1) + (view === 'text' ? '.txt' : '.html'));
  }
  buttons.forEach((b) => b.addEventListener('click', () => { view = b.dataset.view; show(); }));
  addEventListener('hashchange', show);
  show();
</script>
</body></html>`;

function openInBrowser(file) {
  const [command, ...rest] = { win32: ['explorer.exe'], darwin: ['open'] }[process.platform] ?? ['xdg-open'];
  spawn(command, [...rest, file], { detached: true, stdio: 'ignore' })
    .on('error', () => console.log('Open the file above in your browser.'))
    .unref();
}

const business = await loadBusiness();
const emails = samples.map(({ key, label, template, record, context }) => ({ key, label, ...compose(business, template, record, context) }));

// Remove old previews first.
await fs.rm(OUT_DIR, { recursive: true, force: true });
await fs.mkdir(OUT_DIR);
await Promise.all([
  ...emails.flatMap((e) => [
    fs.writeFile(path.join(OUT_DIR, `${e.key}.html`), e.html),
    // \uFEFF marks the file as UTF-8.
    fs.writeFile(path.join(OUT_DIR, `${e.key}.txt`), `\uFEFF${e.text}`),
  ]),
  fs.writeFile(path.join(OUT_DIR, 'index.html'), indexPage(emails)),
]);

const index = path.join(OUT_DIR, 'index.html');
console.log(`${emails.length} emails written. Open: ${index}`);
if (args.includes('--open')) openInBrowser(index);
