import { canonicalPath } from '@/lib/i18n';

export const siteOrigin = 'https://getdory.dev';
// Both hosts use the same build. Turn on public links and redirects together
// only after the docs domain is attached to the project and has valid TLS.
export const docsSplit = Boolean(process.env.NEXT_PUBLIC_DOCS_ORIGIN);
const docsUrl = new URL(process.env.NEXT_PUBLIC_DOCS_ORIGIN || 'https://docs.getdory.dev');
if (
  !['https:', 'http:'].includes(docsUrl.protocol) ||
  docsUrl.href !== docsUrl.origin + '/' ||
  docsUrl.hostname === new URL(siteOrigin).hostname
) {
  throw new Error('NEXT_PUBLIC_DOCS_ORIGIN must be a separate HTTP(S) origin without a path');
}
export const docsOrigin = docsUrl.origin;

export function isDocsHost(host: string | null) {
  return host?.toLowerCase().split(':')[0] === docsUrl.hostname;
}

// Fumadocs keeps its internal /docs base. Only public URLs drop that segment.
export function docsPath(href: string) {
  const match = href.match(/^\/(?:(en|zh|ja|es)\/)?docs(\.md)?(?=[/?#]|$)/);
  if (!match) return href;
  const prefix = match[1] && match[1] !== 'en' ? '/' + match[1] : '';
  const suffix = href.slice(match[0].length);
  const path = prefix + (match[2] ? '/index.md' : '') + suffix;
  return path.startsWith('/') ? path : '/' + path;
}

export function docsHref(href: string) {
  if (!docsSplit) return href;
  const local = href.startsWith(siteOrigin + '/') ? href.slice(siteOrigin.length) : href;
  const path = docsPath(local);
  return path === local ? href : docsOrigin + path;
}

// next-intl automatically prefixes relative links with the active language.
export function docsLinkHref(locale: string, href: string) {
  return docsSplit ? docsHref(canonicalPath(locale, href)) : href;
}

export function siteHref(href: string) {
  return docsSplit && /^\/(?!\/)/.test(href) ? siteOrigin + href : href;
}
