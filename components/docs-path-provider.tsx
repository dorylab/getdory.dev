'use client';

import { type Framework, FrameworkProvider } from 'fumadocs-core/framework';
import Image from 'next/image';
import Link from 'next/link';
import { useParams, usePathname, useRouter } from 'next/navigation';
import type { ReactNode } from 'react';

import { docsPath, docsSplit } from '@/lib/docs-url';

const DocsLink: Framework['Link'] = ({ href, ...props }) =>
  href ? <Link href={href} {...props} /> : <a {...props} />;

const DocsImage: Framework['Image'] = ({ src, alt = '', width, height, ...props }) =>
  src ? (
    <Image
      {...props}
      src={src}
      alt={alt}
      width={width == null ? undefined : Number(width)}
      height={height == null ? undefined : Number(height)}
    />
  ) : null;

// Prerendering sees the internal /docs prefix, the browser sees the public URL.
// Give Fumadocs the same path in both so that breadcrumbs and the sidebar agree.
function useDocsPathname() {
  return docsPath(usePathname());
}

export function DocsPathProvider({ children }: { children: ReactNode }) {
  if (!docsSplit) return children;
  return (
    <FrameworkProvider
      usePathname={useDocsPathname}
      useParams={useParams}
      useRouter={useRouter}
      Link={DocsLink}
      Image={DocsImage}
    >
      {children}
    </FrameworkProvider>
  );
}
