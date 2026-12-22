import { createHash } from 'node:crypto';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

/** Allows only this site's scripts and calls to the API. */
const contentSecurityPolicy = (apiUrl) => ({
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html) {
      const hashes = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(
        ([, body]) => `'sha256-${createHash('sha256').update(body).digest('base64')}'`,
      );
      const apiOrigin = /^https?:/.test(apiUrl ?? '') ? new URL(apiUrl).origin : '';
      const policy = [
        "default-src 'self'",
        `script-src 'self' ${hashes.join(' ')}`,
        // MUI adds <style> tags while running.
        "style-src 'self' 'unsafe-inline'",
        `img-src 'self' data: blob: https: ${apiOrigin}`,
        "font-src 'self' data:",
        // https: because config.js can change the API address.
        `connect-src 'self' https: ${apiOrigin}`,
        // Map preview in Settings; blob: for invoice PDFs, downloaded first by FilePreviewDialog.
        'frame-src https://www.google.com blob:',
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join('; ');
      return html.replace(
        '<meta charset="UTF-8" />',
        (m) => `${m}\n    <meta http-equiv="Content-Security-Policy" content="${policy.replace(/\s+/g, ' ').replace(/ ;/g, ';').trim()}" />`,
      );
    },
  },
});

/** Dev server only. In production, the admin headers are set in the Render dashboard. */
const headers = {
  'X-Robots-Tag': 'noindex, nofollow, noarchive, nosnippet, noimageindex, notranslate',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
};

const CHUNKS = [
  ['editor', /node_modules[\\/](@tiptap|prosemirror-|linkifyjs)/],
  ['mui', /node_modules[\\/](dayjs|@babel[\\/]runtime|react-transition-group|dom-helpers|@emotion)[\\/]|@mui[\\/](system|styled-engine|utils|private-theming)[\\/]|@mui[\\/]material[\\/](styles|utils|internal|zero-styled|DefaultPropsProvider)[\\/]/],
  ['icons', /node_modules[\\/]lucide-react[\\/]/],
  ['forms', /node_modules[\\/](react-hook-form|zod|@hookform)[\\/]/],
  ['react', /node_modules[\\/](react|react-dom|scheduler|react-router)[\\/]/],
];

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.API_PROXY_TARGET || 'http://localhost:5000';
  const proxy = { '/api': { target, changeOrigin: false }, '/uploads': { target, changeOrigin: false } };

  return {
    plugins: [react(), contentSecurityPolicy(env.VITE_API_URL)],
    // Data cached by an older build is discarded.
    define: { __APP_BUILD__: JSON.stringify(String(Date.now())) },
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port: 5174, strictPort: true, headers, proxy },
    preview: { port: 5174, strictPort: true, headers, proxy },
    build: {
      target: 'es2022',
      sourcemap: false,
      chunkSizeWarningLimit: 900,
      rollupOptions: { output: { manualChunks: (id) => CHUNKS.find(([, pattern]) => pattern.test(id))?.[0] } },
    },
  };
});
