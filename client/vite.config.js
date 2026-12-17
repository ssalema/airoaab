import tailwindcss from '@tailwindcss/postcss';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { unusedCss } from './build/unusedCss.js';
import { seoPlugin } from './seo/seoPlugin.js';

/** Allows only this site's own scripts to run. */
const contentSecurityPolicy = (apiUrl, captcha) => ({
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html) {
      const apiOrigin = /^https?:/.test(apiUrl ?? '') ? ` ${new URL(apiUrl).origin}` : '';
      const turnstile = captcha ? ' https://challenges.cloudflare.com' : '';
      const policy = [
        "default-src 'self'",
        `script-src 'self'${turnstile}`,
        // Sliders and animations add styles while running.
        "style-src 'self' 'unsafe-inline'",
        `img-src 'self' data: blob: https:${apiOrigin}`,
        "font-src 'self' data:",
        `connect-src 'self'${apiOrigin}`,
        // Map on the Contact page.
        `frame-src https://www.google.com${turnstile}`,
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ].join('; ');
      return html.replace('<meta charset="UTF-8" />', (m) => `${m}\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`);
    },
  },
});

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.API_PROXY_TARGET || 'http://localhost:5000';
  const siteUrl = (env.VITE_SITE_URL || 'http://localhost:5173').replace(/\/+$/, '');
  const apiUrl = /^https?:/.test(env.VITE_API_URL ?? '') ? env.VITE_API_URL : `${target}${env.VITE_API_URL || '/api/v1'}`;
  const proxy = { '/api': { target, changeOrigin: false }, '/uploads': { target, changeOrigin: false } };
  if (command === 'build' && !env.VITE_TURNSTILE_SITE_KEY) {
    console.warn('VITE_TURNSTILE_SITE_KEY is not set: a production server will refuse the customer lookup, registration and contact forms.');
  }
  const css = unusedCss({ build: command === 'build' });
  return {
    plugins: [react(), css.vite, seoPlugin({ siteUrl, apiUrl, browserApi: env.VITE_API_URL }), contentSecurityPolicy(env.VITE_API_URL, env.VITE_TURNSTILE_SITE_KEY)],
    // PostCSS version: the Vite plugin loads edited files twice on Windows.
    css: { postcss: { plugins: [...css.postcss, tailwindcss()] } },
    optimizeDeps: { entries: ['index.html', 'src/**/*.{js,jsx}'] },
    server: { port: 5173, strictPort: true, proxy },
    preview: { port: 5173, strictPort: true, proxy },
    build: {
      target: 'es2022',
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (/node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/.test(id)) return 'react';
            if (/node_modules[\\/](@tanstack|axios)/.test(id)) return 'data';
            if (/node_modules[\\/](react-hook-form|@hookform|zod)/.test(id)) return 'forms';
            return undefined;
          },
        },
      },
    },
  };
});
