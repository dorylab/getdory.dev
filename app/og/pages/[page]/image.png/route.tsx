import { notFound } from 'next/navigation';

import { defaultLanguage } from '@/lib/i18n';
import { marketingOgPages } from '@/lib/marketing-og';
import { renderMarketingOgImage } from '@/lib/marketing-og-image';

export const revalidate = false;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ page: string }> }
) {
  const { page } = await params;

  const target = marketingOgPages.find((value) => value === page);
  if (!target) {
    notFound();
  }

  return renderMarketingOgImage(target, defaultLanguage);
}

export function generateStaticParams() {
  return marketingOgPages.map((page) => ({ page }));
}
