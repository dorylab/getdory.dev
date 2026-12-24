import { ImageResponse } from 'next/og';
import { notFound } from 'next/navigation';

import { locales } from '@/lib/i18n';
import {
  getMarketingOgContent,
  homeOgImageSize,
  type MarketingOgPage
} from '@/lib/marketing-og';
import { DoryOgImage, HomeOgImage } from '@/lib/og-image';
import { getHomeOgAssets, getOgLogoDataUrl } from '@/lib/og-logo';

const pages = ['home', 'blog', 'download', 'for-agents'] satisfies MarketingOgPage[];

export const revalidate = false;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lang: string; page: string }> }
) {
  const { lang, page } = await params;

  const locale = locales.find((value) => value === lang);
  if (!locale || !isMarketingOgPage(page)) {
    notFound();
  }

  const content = await getMarketingOgContent(page, lang);
  const logoSrc = await getOgLogoDataUrl();

  if (page === 'home') {
    const { screenshotSrc, fonts } = await getHomeOgAssets(locale);

    return new ImageResponse(
      (
        <HomeOgImage
          logoSrc={logoSrc}
          screenshotSrc={screenshotSrc}
          tagline={content.tagline ?? content.title}
          label={content.label}
        />
      ),
      { ...homeOgImageSize, fonts }
    );
  }

  return new ImageResponse(
    (
      <DoryOgImage
        title={content.title}
        description={content.description}
        site={content.site}
        label={content.label}
        logoSrc={logoSrc}
        tone={content.tone}
      />
    ),
    {
      width: 1200,
      height: 630
    }
  );
}

export function generateStaticParams() {
  return locales.flatMap((lang) => pages.map((page) => ({ lang, page })));
}

function isMarketingOgPage(page: string): page is MarketingOgPage {
  return pages.includes(page as MarketingOgPage);
}
