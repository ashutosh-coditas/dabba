import { ImageResponse } from 'next/og';
import { colors } from '../tokens';

/**
 * Service worker source, served by each app at /sw.js.
 * Strategy: navigations try the network and fall back to the offline page; static assets are
 * cache-first; cross-origin requests (the API) are never touched, so data is never stale.
 */
export function serviceWorkerSource(options: { cacheName: string; offlineUrl: string }): string {
  const { cacheName, offlineUrl } = options;
  return `const CACHE = ${JSON.stringify(cacheName)};
const OFFLINE_URL = ${JSON.stringify(offlineUrl)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.add(OFFLINE_URL)).then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_URL)));
    return;
  }

  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
            return response;
          }),
      ),
    );
  }
});
`;
}

/** Response for GET /sw.js. */
export function serviceWorkerResponse(appId: string): Response {
  return new Response(
    serviceWorkerSource({ cacheName: `dabba-${appId}-v1`, offlineUrl: '/offline' }),
    {
      headers: {
        'Content-Type': 'application/javascript; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Service-Worker-Allowed': '/',
      },
    },
  );
}

export const ICON_SIZES = [192, 512] as const;

/** A simple generated app icon (a bowl-coloured tile with the app initial). */
export function iconResponse(size: number, initial: string): Response {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: colors.primary,
        color: colors.onPrimary,
        fontSize: size * 0.6,
        fontWeight: 700,
      }}
    >
      {initial}
    </div>,
    { width: size, height: size },
  );
}

export interface ManifestOptions {
  name: string;
  shortName: string;
  description: string;
  startUrl?: string;
}

/** Web app manifest fields shared by all four apps. */
export function createManifest(options: ManifestOptions) {
  return {
    name: options.name,
    short_name: options.shortName,
    description: options.description,
    start_url: options.startUrl ?? '/',
    scope: '/',
    display: 'standalone' as const,
    background_color: colors.background,
    theme_color: colors.primary,
    icons: ICON_SIZES.map((size) => ({
      src: `/icons/${size}`,
      sizes: `${size}x${size}`,
      type: 'image/png',
      purpose: 'any' as const,
    })),
  };
}
