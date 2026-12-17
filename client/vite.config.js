import tailwindcss from '@tailwindcss/postcss';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { seoPlugin } from './seo/seoPlugin.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.API_PROXY_TARGET || 'http://localhost:5000';
  const siteUrl = (env.VITE_SITE_URL || 'http://localhost:5173').replace(/\/+$/, '');
  const apiUrl = /^https?:/.test(env.VITE_API_URL ?? '') ? env.VITE_API_URL : `${target}${env.VITE_API_URL || '/api/v1'}`;
  const proxy = { '/api': { target, changeOrigin: false }, '/uploads': { target, changeOrigin: false } };
  return {
    plugins: [react(), seoPlugin({ siteUrl, apiUrl })],
    // The PostCSS version: on Windows the Vite plugin makes the development server load edited files twice.
    css: { postcss: { plugins: [tailwindcss()] } },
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
