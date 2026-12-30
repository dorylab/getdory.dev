import { AppGuideActions } from '@/components/app-guide-actions';
import { docsHref, docsOrigin, docsSplit } from '@/lib/docs-url';
import type { ComponentProps } from 'react';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { ImageZoom } from 'fumadocs-ui/components/image-zoom';

// Keep local document navigation in the same tab, including MDX cards.
function articleHref(href?: string) {
  if (!href || !docsSplit) return href;
  const url = docsHref(href);
  return url.startsWith(docsOrigin + '/') ? url.slice(docsOrigin.length) : url;
}

export function DocsAnchor({ href, ...props }: ComponentProps<'a'>) {
  return <defaultMdxComponents.a {...props} href={articleHref(href)} />;
}

export function getDocsMDXComponents(components?: MDXComponents): MDXComponents {
  return getMDXComponents({
    a: DocsAnchor,
    Card: ({ href, ...props }: ComponentProps<typeof defaultMdxComponents.Card>) => (
      <defaultMdxComponents.Card {...props} href={articleHref(href)} />
    ),
    ...components
  });
}

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    AppGuideActions,
    a: ({ href, ...props }: ComponentProps<'a'>) => (
      <defaultMdxComponents.a {...props} href={href && docsHref(href)} />
    ),
    img: (props) => <ImageZoom {...(props as any)} />,
    ...components
  };
}

export const useMDXComponents = getMDXComponents;
