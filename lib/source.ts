import type { Item, Node } from 'fumadocs-core/page-tree';
import { type InferPageType, loader } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/lucide-icons';
import { docs } from 'collections/server';

import { docsHref, docsOrigin, docsPath, docsSplit } from '@/lib/docs-url';
import { defaultLanguage, i18n, locales } from '@/lib/i18n';

export const source = loader({
  baseUrl: '/docs',
  i18n,
  source: docs.toFumadocsSource(),
  plugins: [lucideIconsPlugin()]
});

// Fumadocs can serve the English file at a localized URL when a translation is missing.
export function getCanonicalDocUrl(page: InferPageType<typeof source>) {
  const original = source.getPage(page.slugs, defaultLanguage);

  return original?.path === page.path ? original.url : page.url;
}

export function getPageImage(page: InferPageType<typeof source>) {
  const segments = [...page.slugs, 'image.png'];
  const locale = page.locale ?? defaultLanguage;
  const localeSegment = locale === defaultLanguage ? '' : `/${locale}`;

  return {
    segments,
    url: (docsSplit ? docsOrigin : '') + `/og${localeSegment}/docs/${segments.join('/')}`
  };
}

// Keep source URLs intact for lookup and Markdown. The sidebar and previous /
// next links need paths relative to the hostname visible in the browser.
export function getDocsPageTree(lang: string = defaultLanguage) {
  const tree = source.getPageTree(lang);
  if (!docsSplit) return tree;

  function item(node: Item): Item {
    const page = source.getNodePage(node, lang);
    return { ...node, url: docsPath(page ? getCanonicalDocUrl(page) : node.url) };
  }

  function transform(node: Node): Node {
    if (node.type === 'page') return item(node);
    if (node.type === 'separator') return node;
    return {
      ...node,
      index: node.index && item(node.index),
      children: node.children.map(transform)
    };
  }

  return { ...tree, children: tree.children.map(transform) };
}

export function getDocAlternates(page: InferPageType<typeof source>) {
  const canonical = docsHref(getCanonicalDocUrl(page));
  if (!docsSplit) return { canonical };

  const languages: Record<string, string> = {};
  for (const lang of locales) {
    const translation = source.getPage(page.slugs, lang);
    if (translation && translation.url === getCanonicalDocUrl(translation)) {
      languages[lang] = docsHref(translation.url);
    }
  }
  if (languages[defaultLanguage]) languages['x-default'] = languages[defaultLanguage];
  return { canonical, languages };
}
