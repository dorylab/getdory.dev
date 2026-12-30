import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { canonicalPath, defaultLanguage, locales, type Language } from '@/lib/i18n';

export const marketingOgPages = ['home', 'blog', 'download', 'sql-client', 'for-agents'] as const;
export type MarketingOgPage = (typeof marketingOgPages)[number];

const siteName = 'Dory';
const workspaceSize = { width: 3600, height: 1890 };
const standardSize = { width: 1200, height: 630 };
const workspaceImage = { size: workspaceSize, version: 'hacker-news-v1' };
const images = {
  home: workspaceImage,
  download: workspaceImage,
  blog: { size: standardSize, version: '' },
  'sql-client': workspaceImage,
  'for-agents': workspaceImage
} satisfies Record<MarketingOgPage, { size: typeof standardSize; version: string }>;

export function getMarketingOgImage(page: MarketingOgPage, lang: string) {
  const localeSegment = lang === defaultLanguage ? '' : `/${lang}`;
  const { size, version } = images[page];
  const suffix = version ? `?v=${version}` : '';

  return {
    url: `/og${localeSegment}/pages/${page}/image.png${suffix}`,
    ...size
  };
}

export async function getMarketingOgContent(
  page: MarketingOgPage,
  lang: string = defaultLanguage
) {
  if (page === 'blog') {
    const t = await getTranslations({ locale: lang, namespace: 'blog' });

    return {
      title: t('title'),
      description: t('description'),
      site: `${siteName} Blog`,
      label: 'Release Notes',
      tone: 'release' as const
    };
  }

  if (page === 'download') {
    const t = await getTranslations({ locale: lang });

    return {
      title: t('downloadCenter.title'),
      description: t('downloadCenter.description', { product: siteName }),
      tagline: t('downloadCenter.shareTagline'),
      heading: t('landing.handoffHome.download'),
      badge: ['macOS', 'Windows'] as const,
      footerPath: canonicalPath(lang, '/download')
    };
  }

  const t = await getTranslations({ locale: lang, namespace: 'landing' });

  if (page === 'sql-client' || page === 'for-agents') {
    const sql = page === 'sql-client';
    const section = sql ? 'humans' : 'agents';
    return {
      title: t(`agentHome.${section}.metaTitle`),
      description: t(`agentHome.${section}.metaDescription`),
      tagline: t(sql ? 'handoffHome.sqlTagline' : 'handoffHome.agentTagline'),
      heading: siteName,
      badge: sql ? (['SQL', 'DuckDB'] as const) : (['MCP', 'Agent Runs'] as const),
      footerPath: canonicalPath(lang, `/${page}`)
    };
  }

  return {
    title: `${siteName} | ${t('handoffHome.title').replace('\n', '')}`,
    description: t('handoffHome.lead').replace('\n', ''),
    tagline: t('handoffHome.shareTagline'),
    heading: siteName,
    badge: [t('moreFeatures.features.open-source.title'), 'Apache 2.0'] as const,
    footerPath: canonicalPath(lang, '')
  };
}

export async function generateMarketingMetadata({
  page,
  lang = defaultLanguage
}: {
  page: MarketingOgPage;
  lang?: Language | string;
}): Promise<Metadata> {
  const pathname = page === 'home' ? '' : `/${page}`;
  const canonical = canonicalPath(lang, pathname);
  const content = await getMarketingOgContent(page, lang);
  const image = { ...getMarketingOgImage(page, lang), alt: content.tagline };
  const socialTitle = page === 'download' ? content.heading : content.title;
  const socialDescription = content.description;
  const title =
    content.title.includes(siteName) || page === 'home'
      ? { absolute: content.title }
      : content.title;

  return {
    title,
    description: content.description,
    alternates: {
      canonical,
      languages: {
        ...Object.fromEntries(locales.map((locale) => [locale, canonicalPath(locale, pathname)])),
        'x-default': canonicalPath(defaultLanguage, pathname)
      }
    },
    openGraph: {
      url: canonical,
      siteName,
      title: socialTitle,
      description: socialDescription,
      images: [image]
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description: socialDescription,
      images: [image]
    }
  };
}
