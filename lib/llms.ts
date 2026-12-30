import type { LLMsConfig } from 'fumadocs-core/source';

import { docsHref, docsSplit, siteHref } from '@/lib/docs-url';
import { source } from '@/lib/source';

// Fumadocs keeps both Markdown links and MDX Card hrefs in processed text.
export function rewriteLLMLinks(markdown: string) {
  if (!docsSplit) return markdown;

  return markdown.replace(
    /(\]\(|\bhref=["'])([^\s)"'<>]+)/g,
    (_, prefix: string, href: string) => {
      if (/^\/(?:(?:es|ja|zh)\/)?blog(?:[/?#]|$)/.test(href)) {
        return prefix + siteHref(href);
      }
      return prefix + docsHref(href);
    }
  );
}

export const llmsConfig = {
  renderDescription(item, ctx) {
    if ('description' in item && typeof item.description === 'string') {
      return item.description;
    }

    if ('type' in item && item.type === 'page') {
      return source.getNodePage(item, ctx.lang)?.data.description ?? '';
    }

    return '';
  }
} satisfies LLMsConfig;
