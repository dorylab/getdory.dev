import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';

import { docsOrigin, docsSplit, isDocsHost, siteOrigin } from '@/lib/docs-url';

export const dynamic = 'force-dynamic';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const onDocs = isDocsHost((await headers()).get('host'));
  const siteUrl = onDocs ? docsOrigin : siteOrigin;
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/'
      }
    ],
    sitemap: onDocs && !docsSplit ? undefined : `${siteUrl}/sitemap.xml`
  };
}
