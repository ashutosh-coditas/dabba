import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { createTranslator } from '@dabba/i18n';
import { colors } from '@dabba/ui';
import { OfflineBanner, RegisterServiceWorker } from '@dabba/ui/pwa/client';
import './globals.css';

const t = createTranslator();

export const metadata: Metadata = {
  title: t('app.rider.title'),
  description: t('app.description'),
};

export const viewport: Viewport = {
  themeColor: colors.primary,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="text-large">
      <body>
        <OfflineBanner message={t('shell.network.offline')} />
        {children}
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
