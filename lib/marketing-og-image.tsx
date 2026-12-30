import { ImageResponse } from 'next/og';

import type { Language } from '@/lib/i18n';
import {
  getMarketingOgContent,
  getMarketingOgImage,
  type MarketingOgPage
} from '@/lib/marketing-og';
import { DoryOgImage, WorkspaceOgImage } from '@/lib/og-image';
import { getOgFonts, getOgLogoDataUrl, getWorkspaceScreenshot } from '@/lib/og-logo';

export async function renderMarketingOgImage(page: MarketingOgPage, locale: Language) {
  const { width, height } = getMarketingOgImage(page, locale);
  const [content, logoSrc, fonts] = await Promise.all([
    getMarketingOgContent(page, locale),
    getOgLogoDataUrl(),
    getOgFonts(locale)
  ]);

  if (content.badge) {
    const screenshotSrc = await getWorkspaceScreenshot(page);

    return new ImageResponse(
      <WorkspaceOgImage
        locale={locale}
        logoSrc={logoSrc}
        screenshotSrc={screenshotSrc}
        heading={content.heading}
        tagline={content.tagline}
        badge={content.badge}
        footerPath={content.footerPath}
        isDownload={page === 'download'}
      />,
      { width, height, fonts }
    );
  }

  return new ImageResponse(
    <DoryOgImage
      title={content.title}
      description={content.description}
      site={content.site}
      label={content.label}
      logoSrc={logoSrc}
      tone={content.tone}
    />,
    { width, height, fonts }
  );
}
