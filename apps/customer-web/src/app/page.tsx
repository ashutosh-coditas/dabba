import { createTranslator } from '@dabba/i18n';
import { ApiStatus } from '@dabba/ui/pwa/client';
import { apiUrl } from '@/shared/config';

export default function HomePage() {
  const t = createTranslator();
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col gap-6 px-4 py-10">
      <header>
        <p className="text-primary-strong text-sm font-semibold">{t('app.name')}</p>
        <h1 className="text-3xl font-bold">{t('app.customer.title')}</h1>
        <p className="text-text-muted mt-2">{t('app.customer.tagline')}</p>
      </header>
      <ApiStatus
        apiUrl={apiUrl}
        labels={{
          title: t('shell.status.title'),
          checking: t('shell.status.checking'),
          connected: t('shell.status.connected'),
          unreachable: t('shell.status.unreachable'),
        }}
      />
      <p className="text-text-muted text-sm">{t('shell.coming_soon')}</p>
    </main>
  );
}
