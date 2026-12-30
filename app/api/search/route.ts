import { createFromSource } from 'fumadocs-core/search/server';

import { docsHref } from '@/lib/docs-url';
import { source } from '@/lib/source';

export const { GET } = createFromSource(source, {
  buildIndex(page) {
    const url = docsHref(page.url);
    return {
      id: url,
      url,
      title: page.data.title,
      description: page.data.description,
      structuredData: page.data.structuredData
    };
  },
  language: 'english',
  localeMap: {
    en: {
      language: 'english'
    },
    zh: {
      language: 'english'
    },
    ja: {
      language: 'english'
    },
    es: {
      language: 'spanish'
    }
  }
});
