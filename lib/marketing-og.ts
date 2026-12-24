import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { canonicalPath, defaultLanguage, type Language } from '@/lib/i18n';

export type MarketingOgPage = 'home' | 'blog' | 'download' | 'for-agents';

const siteName = 'Dory';
const homeOgImageVersion = 'sql-workspace-v4';
const forAgentsOgImageVersion = '20260807-agent-workspace';
export const homeOgImageSize = { width: 3600, height: 1890 };
const homeTitles: Partial<Record<Language, string>> = {
  en: 'Dory - SQL workspace for humans and agents',
  zh: 'Dory - 面向人类和 Agent 的 SQL 工作台',
  ja: 'Dory - 人間とエージェントのための SQL ワークスペース',
  es: 'Dory - Workspace SQL para humanos y agentes'
};

export function getMarketingOgImage(page: MarketingOgPage, lang: string) {
  const localeSegment = lang === defaultLanguage ? '' : `/${lang}`;
  const version =
    page === 'home'
      ? `?v=${homeOgImageVersion}`
      : page === 'for-agents'
        ? `?v=${forAgentsOgImageVersion}`
        : '';

  const size = page === 'home' ? homeOgImageSize : { width: 1200, height: 630 };

  return {
    url: `/og${localeSegment}/pages/${page}/image.png${version}`,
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
    const t = await getTranslations({ locale: lang, namespace: 'downloadCenter' });

    return {
      title: t('title'),
      description: t('description', { product: 'Dory' }),
      site: siteName,
      label: 'Download',
      tone: 'default' as const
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
    site: siteName,
    label: t('moreFeatures.features.open-source.title'),
    tone: 'default' as const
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
      title: content.title,
      description: socialDescription,
      images: [image]
    },
    twitter: {
      card: 'summary_large_image',
      title: content.title,
      description: socialDescription,
      images: [image]
    }
  };
}
