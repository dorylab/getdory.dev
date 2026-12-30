import { isMarkdownPreferred } from 'fumadocs-core/negotiation';
import { type NextRequest, NextResponse } from 'next/server';

import { docsOrigin, docsPath, docsSplit, isDocsHost, siteOrigin } from '@/lib/docs-url';

function normalizeDocPath(path: string) {
  return path
    .replace('/ja/リリースノート/', '/ja/release-notes/')
    .replace(`/ja/${encodeURIComponent('リリースノート')}/`, '/ja/release-notes/')
    .replace(/\/reference\/mcp(?=\.md$|$)/, '/agents/mcp-setup')
    .replace(/\/release-notes\/(v[\d.]+)(?=\.md$|$)/, (_, version: string) =>
      '/release-notes/' + version.replaceAll('.', '-'));
}

export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const onDocs = isDocsHost(request.headers.get('host'));
  const path = pathname.replace(/^\/en(?=\/|$)/, '') || '/';
  const legacy = docsPath(path);

  function redirect(path: string, origin?: string) {
    const target = new URL(origin ?? request.url);
    target.pathname = path;
    target.search = search;
    return NextResponse.redirect(target, 308);
  }

  if (!onDocs && path === legacy) {
    return path === pathname ? NextResponse.next() : redirect(path);
  }

  const publicPath = normalizeDocPath(legacy);
  if (onDocs) {
    if (/^\/(?:zh\/|es\/|ja\/)?(?:download|blog|policies|for-agents|sql-client)(?:\/|$)/.test(publicPath)) {
      return redirect(publicPath, siteOrigin);
    }
    if (pathname !== publicPath) return redirect(publicPath);
  } else if (docsSplit) {
    return redirect(publicPath, docsOrigin);
  }

  const prefix = publicPath.match(/^\/(?:zh|es|ja)(?=\/|$)/)?.[0] ?? '';
  const slug = publicPath.slice(prefix.length);
  const markdown = slug.endsWith('.md');
  const article = markdown ? slug.replace(/(?:\/index)?\.md$/, '') : slug;
  const internal = prefix + '/docs' + (article === '/' ? '' : article);
  if (!onDocs) {
    const canonical = internal + (markdown ? '.md' : '');
    if (pathname !== canonical) return redirect(canonical);
  }

  const url = new URL(request.url);
  url.pathname = (markdown || isMarkdownPreferred(request) ? '/llms.mdx' : '') + internal;
  const response = url.pathname === pathname ? NextResponse.next() : NextResponse.rewrite(url);
  if (onDocs && !docsSplit) response.headers.set('X-Robots-Tag', 'noindex');
  return response;
}

export const config = {
  matcher: ['/((?!api/|_next/|_vercel/|og/|llms\\.mdx/|.*\\.(?:xml|txt|png|ico|svg|webmanifest|json|html|jpg|jpeg|webp|gif|avif|woff2?)$).*)']
};
