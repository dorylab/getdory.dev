import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { DocsBody, DocsPage } from 'fumadocs-ui/layouts/docs/page';
import { MDXRemote } from 'next-mdx-remote/rsc';

import { Feedback } from '@/components/feedback/client';
import { getDocsMDXComponents, DocsAnchor } from '@/mdx-components';
import { getReleaseNoteBySlug } from '@/lib/blog';
import { docsHref } from '@/lib/docs-url';
import { getDocAlternates, getPageImage, source } from '@/lib/source';

const lang = 'en';

function getReleaseNoteSlug(slug?: string[]) {
  return slug?.[0] === 'release-notes' && slug.length === 2 ? slug[1] : null;
}

export function generateStaticParams() {
  return source
    .generateParams()
    .filter((param) => param.lang === lang)
    .map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug?: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = source.getPage(slug, lang);

  if (!page) {
    const releaseNoteSlug = getReleaseNoteSlug(slug);

    if (releaseNoteSlug) {
      const releaseNote = await getReleaseNoteBySlug(releaseNoteSlug);

      if (releaseNote) {
        const canonical = docsHref('/docs/release-notes/' + releaseNoteSlug);
        return {
          alternates: { canonical },
          title: releaseNote.title,
          description: releaseNote.description,
          openGraph: {
            title: releaseNote.title,
            description: releaseNote.description
          },
          twitter: {
            card: 'summary_large_image',
            title: releaseNote.title,
            description: releaseNote.description
          }
        };
      }
    }

    return {};
  }

  const image = getPageImage(page);
  const alternates = getDocAlternates(page);

  return {
    title: page.data.title,
    description: page.data.description,
    alternates,
    openGraph: {
      url: alternates.canonical,
      title: page.data.title,
      description: page.data.description,
      images: [image.url]
    },
    twitter: {
      card: 'summary_large_image',
      title: page.data.title,
      description: page.data.description,
      images: [image.url]
    }
  };
}

export default async function DocPage({
  params
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const page = source.getPage(slug, lang);

  if (!page) {
    const releaseNoteSlug = getReleaseNoteSlug(slug);

    if (!releaseNoteSlug) {
      notFound();
    }

    const releaseNote = await getReleaseNoteBySlug(releaseNoteSlug);

    if (!releaseNote) {
      notFound();
    }

    return (
      <DocsPage toc={[]} full={false}>
        <DocsBody>
          <h1>{releaseNote.title}</h1>
          <MDXRemote
            source={releaseNote.body}
            options={{ parseFrontmatter: true }}
            components={getDocsMDXComponents()}
          />
          <Feedback locale={lang} />
        </DocsBody>
      </DocsPage>
    );
  }

  const MDX = page.data.body;

  return (
    <DocsPage toc={page.data.toc} full={false}>
      <DocsBody>
        <MDX
          components={getDocsMDXComponents({
            a: createRelativeLink(source, page, DocsAnchor)
          })}
        />
        <Feedback locale={lang} />
      </DocsBody>
    </DocsPage>
  );
}
