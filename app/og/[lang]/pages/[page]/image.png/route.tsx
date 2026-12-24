import { notFound } from 'next/navigation';

import { locales } from '@/lib/i18n';
import { marketingOgPages } from '@/lib/marketing-og';
import { renderMarketingOgImage } from '@/lib/marketing-og-image';

export const revalidate = false;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: string; page: string }> }
) {
  const { lang, page } = await params;

  const locale = locales.find((value) => value === lang);
  const target = marketingOgPages.find((value) => value === page);
  if (!locale || !target) {
    notFound();
  }

  return renderMarketingOgImage(target, locale);
}

export function generateStaticParams() {
  return locales.flatMap((lang) => marketingOgPages.map((page) => ({ lang, page })));
}
