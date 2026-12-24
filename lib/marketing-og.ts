import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { canonicalPath, defaultLanguage, type Language } from '@/lib/i18n';

export const marketingOgPages = ['home', 'blog', 'download', 'for-agents'] as const;
export type MarketingOgPage = (typeof marketingOgPages)[number];

const siteName = 'Dory';
const workspaceSize = { width: 3600, height: 1890 };
const standardSize = { width: 1200, height: 630 };
const images = {
  home: { size: workspaceSize, version: 'sql-workspace-v5' },
  download: { size: workspaceSize, version: 'desktop-download-v2' },
  blog: { size: standardSize, version: '' },
  'for-agents': { size: standardSize, version: '20260807-agent-workspace' }
} satisfies Record<MarketingOgPage, { size: typeof standardSize; version: string }>;

const homeTitles: Partial<Record<Language, string>> = {
  en: 'Dory - SQL workspace for humans and agents',
  zh: 'Dory - 面向人类和 Agent 的 SQL 工作台',
  ja: 'Dory - 人間とエージェントのための SQL ワークスペース',
  es: 'Dory - Workspace SQL para humanos y agentes'
};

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

  if (page === 'for-agents') {
    const t = await getTranslations({ locale: lang, namespace: 'landing' });

    return {
      title: t('agentHome.agents.hero.title'),
      description: t('agentHome.agents.hero.description'),
      site: siteName,
      label: 'For Agents',
      tone: 'default' as const
    };
  }

  const t = await getTranslations({ locale: lang, namespace: 'landing' });
  const locale = lang as Language;

  return {
    title: homeTitles[locale] ?? homeTitles[defaultLanguage] ?? siteName,
    description: t('handoffHome.lead'),
    tagline: t('handoffHome.shareTagline'),
    heading: siteName,
    badge: [t('moreFeatures.features.open-source.title'), 'Apache 2.0'] as const,
    footerPath: ''
  };
}

export async function generateMarketingMetadata({
  page,
  lang = defaultLanguage
}: {
  page: MarketingOgPage;
  lang?: Language | string;
}): Promise<Metadata> {
  const content = await getMarketingOgContent(page, lang);
  const image = { ...getMarketingOgImage(page, lang), alt: content.tagline };
  const socialTitle = page === 'download' ? content.heading : content.title;
  const socialDescription = content.tagline ?? content.description;
  const title =
    content.title.includes(siteName) || page === 'home'
      ? { absolute: content.title }
      : content.title;

  return {
    title,
    description: content.description,
    alternates: {
      canonical: canonicalPath(lang, page === 'home' ? '' : `/${page}`)
    },
    openGraph: {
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
