'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';

/** Registers the service worker in production builds only (dev caching is confusing). */
export function RegisterServiceWorker(): null {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    void navigator.serviceWorker.register('/sw.js', { scope: '/' });
  }, []);
  return null;
}

function subscribeToNetwork(onChange: () => void): () => void {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}

export function useIsOnline(): boolean {
  return useSyncExternalStore(
    subscribeToNetwork,
    () => navigator.onLine,
    () => true,
  );
}

export interface OfflineBannerProps {
  message: string;
}

/** Shows a notice at the top of the screen while the device has no connection. */
export function OfflineBanner({ message }: OfflineBannerProps): React.ReactElement | null {
  const online = useIsOnline();
  if (online) return null;
  return (
    <div role="status" className="bg-accent-tint text-text px-4 py-2 text-center text-sm">
      {message}
    </div>
  );
}

export interface ApiStatusProps {
  apiUrl: string;
  labels: { title: string; checking: string; connected: string; unreachable: string };
}

type Status = 'checking' | 'connected' | 'unreachable';

/** Calls the API health endpoint and shows the result (icon plus text, never colour alone). */
export function ApiStatus({ apiUrl, labels }: ApiStatusProps): React.ReactElement {
  const [status, setStatus] = useState<Status>('checking');

  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    fetch(`${apiUrl}/health`, { signal: controller.signal })
      .then((response) => setStatus(response.ok ? 'connected' : 'unreachable'))
      .catch(() => setStatus('unreachable'))
      .finally(() => clearTimeout(timeout));
    return () => {
      controller.abort();
      clearTimeout(timeout);
    };
  }, [apiUrl]);

  const icon = status === 'connected' ? '✓' : status === 'unreachable' ? '!' : '…';
  const tone =
    status === 'connected'
      ? 'bg-success-tint'
      : status === 'unreachable'
        ? 'bg-accent-tint'
        : 'bg-primary-tint';

  return (
    <section
      aria-live="polite"
      className="bg-surface rounded-card border-text/10 border p-4 shadow-sm"
    >
      <h2 className="text-text-muted text-sm font-medium">{labels.title}</h2>
      <p className={`rounded-control mt-2 flex items-center gap-2 px-3 py-2 ${tone}`}>
        <span aria-hidden="true" className="font-bold">
          {icon}
        </span>
        <span>{labels[status]}</span>
      </p>
    </section>
  );
}
