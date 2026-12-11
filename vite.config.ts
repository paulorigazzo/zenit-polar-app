import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';

const { version } = JSON.parse(
  readFileSync(fileURLToPath(new URL('./package.json', import.meta.url)), 'utf8'),
) as { version: string };

/**
 * A one-page app does not need Workbox: this emits a small service worker
 * with the build's exact files in its precache. The cache name carries a
 * hash of those files, navigations are network-first (so a new deploy is
 * picked up on the next load, never stuck), and hashed assets are
 * cache-first. Everything is relative to the registration scope, so the
 * same build works at the root and under /zenit-polar-app/.
 */
function serviceWorker(): Plugin {
  return {
    name: 'zenit-polar-service-worker',
    apply: 'build',
    generateBundle(_options, bundle) {
      const publicDir = fileURLToPath(new URL('./public', import.meta.url));
      const publicFiles: string[] = [];
      const walk = (dir: string, prefix = '') => {
        for (const entry of readdirSync(dir).sort()) {
          const path = join(dir, entry);
          if (statSync(path).isDirectory()) walk(path, `${prefix}${entry}/`);
          else publicFiles.push(`${prefix}${entry}`);
        }
      };
      walk(publicDir);

      const hash = createHash('sha256');
      hash.update(readFileSync(fileURLToPath(new URL('./index.html', import.meta.url))));
      const bundled = Object.values(bundle)
        .map((item) => item.fileName)
        .sort();
      for (const fileName of bundled) {
        const item = bundle[fileName];
        hash.update(fileName);
        hash.update(item.type === 'chunk' ? item.code : item.source);
      }
      for (const file of publicFiles) {
        hash.update(file);
        hash.update(readFileSync(join(publicDir, file)));
      }
      const cache = `zenit-polar-${hash.digest('hex').slice(0, 12)}`;
      // index.html is not in the bundle at this stage; .woff is only a
      // fallback for browsers too old for service workers anyway.
      const precache = [...new Set(['index.html', ...bundled, ...publicFiles])]
        .filter((file) => !file.endsWith('.woff'))
        .sort();

      const source = `const CACHE = ${JSON.stringify(cache)};
const PRECACHE = ${JSON.stringify(precache)};
const scopeUrl = new URL(self.registration.scope);
const indexUrl = new URL('index.html', scopeUrl).href;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE.map((p) => new URL(p, scopeUrl).href)))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('zenit-polar-') && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== scopeUrl.origin || !url.pathname.startsWith(scopeUrl.pathname)) return;

  if (request.mode === 'navigate') {
    // Network-first: a new deploy shows up on the next load; the cached
    // page is only the offline fallback.
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(indexUrl, copy));
          }
          return response;
        })
        .catch(() => caches.match(indexUrl)),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then(
      (cached) =>
        cached ??
        fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        }),
    ),
  );
});
`;
      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(version),
  },
  plugins: [react(), serviceWorker()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});
