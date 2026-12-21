import { isMarkdownPreferred, rewritePath } from 'fumadocs-core/negotiation';
import { type NextRequest, NextResponse } from 'next/server';

const { rewrite: rewriteDefaultDocsToMarkdown } = rewritePath(
  '/docs{/*path}',
  '/llms.mdx/docs{/*path}'
);
const { rewrite: rewriteLocalizedDocsToMarkdown } = rewritePath(
  '/:lang/docs{/*path}',
  '/llms.mdx/:lang/docs{/*path}'
);

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (isMarkdownPreferred(request)) {
    const markdownPath =
      rewriteDefaultDocsToMarkdown(pathname) ||
      rewriteLocalizedDocsToMarkdown(pathname);

    if (markdownPath) {
      return NextResponse.rewrite(new URL(markdownPath, request.nextUrl));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|logo.png|.*\\..*).*)']
};
