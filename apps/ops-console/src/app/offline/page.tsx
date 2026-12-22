import { createTranslator } from '@dabba/i18n';

export default function OfflinePage() {
  const t = createTranslator();
  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center gap-4 px-4 py-10">
      <h1 className="text-2xl font-bold">{t('shell.offline.title')}</h1>
      <p className="text-text-muted">{t('shell.offline.body')}</p>
      <a
        href="/"
        className="bg-primary-strong rounded-control inline-flex min-h-12 items-center justify-center self-start px-6 font-semibold text-white"
      >
        {t('shell.offline.retry')}
      </a>
    </main>
  );
}
