import type { MetadataRoute } from 'next';
import { headers } from 'next/headers';

import { getBlogLocales, getBlogSlugs } from '@/lib/blog';
import { docsHref, docsSplit, isDocsHost, siteOrigin } from '@/lib/docs-url';
import { canonicalPath, defaultLanguage, locales } from '@/lib/i18n';
import { policySlugs } from '@/lib/policies';
import { getCanonicalDocUrl, source } from '@/lib/source';

export const dynamic = 'force-dynamic';

type SitemapEntry = MetadataRoute.Sitemap[number];
type SitemapLanguage = (typeof locales)[number] | 'x-default';
type SourcePage = {
  language: string;
  url: string;
  slugs: string[];
};

function absoluteUrl(pathname: string) {
  return new URL(pathname, siteOrigin).toString();
}

function getDocPriority(slugs: string[]) {
  if (slugs.length === 0) return 0.95;
  if (slugs.at(0) === 'release-notes') {
    return slugs.length === 1 ? 0.5 : 0.35;
  }
  if (slugs.length === 1) return 0.8;

  return 0.65;
}

function getDocChangeFrequency(slugs: string[]): SitemapEntry['changeFrequency'] {
  return slugs.at(0) === 'release-notes' && slugs.length > 1
    ? 'monthly'
    : 'weekly';
}

function buildAlternates(
  entries: Array<{ language: SitemapLanguage; url: string }>
) {
  return {
    languages: Object.fromEntries(
      entries.map((entry) => [entry.language, absoluteUrl(entry.url)])
    )
  };
}

function getDocsEntries(): MetadataRoute.Sitemap {
  const pagesBySlug = new Map<
    string,
    SourcePage[]
  >();

  for (const { language, pages } of source.getLanguages()) {
    for (const page of pages) {
      if (getCanonicalDocUrl(page) !== page.url) continue;

      const sourcePage = {
        language,
        url: docsHref(page.url),
        slugs: page.slugs
      };

      const key = page.slugs.join('/');
      const entries = pagesBySlug.get(key) ?? [];

      entries.push(sourcePage);
      pagesBySlug.set(key, entries);
    }
  }

  return Array.from(pagesBySlug.values())
    .flatMap((pages) =>
      pages.map<SitemapEntry>((page) => {
        const alternates = pages.map((alternate) => ({
          language: alternate.language as SitemapLanguage,
          url: alternate.url
        }));
        const englishAlternate = alternates.find(
          (alternate) => alternate.language === defaultLanguage
        );

        if (englishAlternate) {
          alternates.push({
            language: 'x-default',
            url: englishAlternate.url
          });
        }

        return {
          url: absoluteUrl(page.url),
          changeFrequency: getDocChangeFrequency(page.slugs),
          priority: getDocPriority(page.slugs),
          alternates: buildAlternates(alternates)
        };
      })
    );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (isDocsHost((await headers()).get('host'))) {
    return docsSplit ? getDocsEntries() : [];
  }

  const marketingPaths = [
    { pathname: '', priority: 1 },
    { pathname: '/sql-client', priority: 0.85 },
    { pathname: '/for-agents', priority: 0.85 },
    { pathname: '/download', priority: 0.7 },
    { pathname: '/blog', priority: 0.7 },
    { pathname: '/policies', priority: 0.35 },
  ] as const;

  const marketingEntries = marketingPaths.flatMap(({ pathname, priority }) => {
    const alternates = locales.map((locale) => ({
      language: locale as SitemapLanguage,
      url: canonicalPath(locale, pathname)
    }));
    const englishAlternate = alternates.find(
      (alternate) => alternate.language === defaultLanguage
    );

    if (englishAlternate) {
      alternates.push({
        language: 'x-default',
        url: englishAlternate.url
      });
    }

    return locales.map<SitemapEntry>((locale) => ({
      url: absoluteUrl(canonicalPath(locale, pathname)),
      changeFrequency: 'weekly',
      priority,
      alternates: buildAlternates(alternates)
    }));
  });

  const blogPostEntries = getBlogSlugs().flatMap((slug) => {
    const availableLocales = getBlogLocales(slug);
    if (!availableLocales.includes(defaultLanguage)) return [];

    const pathname = `/blog/${slug}`;
    const alternates = availableLocales.map((locale) => ({
      language: locale as SitemapLanguage,
      url: canonicalPath(locale, pathname)
    }));
    const englishAlternate = alternates.find(
      (alternate) => alternate.language === defaultLanguage
    );

    if (englishAlternate) {
      alternates.push({
        language: 'x-default',
        url: englishAlternate.url
      });
    }

    return availableLocales.map<SitemapEntry>((locale) => ({
      url: absoluteUrl(canonicalPath(locale, pathname)),
      changeFrequency: 'monthly',
      priority: 0.6,
      alternates: buildAlternates(alternates)
    }));
  });

  const policyEntries = policySlugs.map<SitemapEntry>((slug) => {
    const pathname = `/policies/${slug}`;

    return {
      url: absoluteUrl(pathname),
      changeFrequency: 'weekly',
      priority: 0.3,
      alternates: buildAlternates([
        { language: defaultLanguage, url: pathname },
        { language: 'x-default', url: pathname }
      ])
    };
  });

  const uniqueEntries = new Map<string, SitemapEntry>();

  for (const entry of [
    ...marketingEntries,
    ...policyEntries,
    ...blogPostEntries,
    ...(docsSplit ? [] : getDocsEntries())
  ]) {
    uniqueEntries.set(entry.url, entry);
  }

  return Array.from(uniqueEntries.values());
}
