import { AppGuideActions } from '@/components/app-guide-actions';
import defaultMdxComponents from 'fumadocs-ui/mdx';
import type { MDXComponents } from 'mdx/types';
import { ImageZoom } from 'fumadocs-ui/components/image-zoom';

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    AppGuideActions,
    img: (props) => <ImageZoom {...(props as any)} />,
    ...components
  };
}

export const useMDXComponents = getMDXComponents;
