import type { MetadataRoute } from 'next';
import { createTranslator } from '@dabba/i18n';
import { createManifest } from '@dabba/ui/pwa/server';

export default function manifest(): MetadataRoute.Manifest {
  const t = createTranslator();
  return createManifest({
    name: t('app.customer.title'),
    shortName: t('app.name'),
    description: t('app.customer.tagline'),
  });
}
