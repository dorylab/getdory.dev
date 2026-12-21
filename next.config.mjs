import { createMDX } from 'fumadocs-mdx/next';
import createNextIntlPlugin from 'next-intl/plugin';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: '/en',
        destination: '/',
        permanent: true
      },
      {
        source: '/en/:path+',
        destination: '/:path*',
        permanent: true
      },
      {
        source: `/ja/docs/${encodeURIComponent('リリースノート')}/:version`,
        destination: '/ja/docs/release-notes/:version',
        permanent: true
      },
      {
        source: '/for-humans',
        destination: '/sql-client',
        permanent: true
      },
      {
        source: '/:lang(en|zh|ja|es)/for-humans',
        destination: '/:lang/sql-client',
        permanent: true
      },
      {
        source: '/blog/sqlserver-support-branch-blog',
        destination: '/blog/sqlserver-support',
        permanent: true
      },
      {
        source: '/:lang/blog/sqlserver-support-branch-blog',
        destination: '/:lang/blog/sqlserver-support',
        permanent: true
      },
      {
        source: '/docs/reference/mcp',
        destination: '/docs/agents/mcp-setup',
        permanent: true
      },
      {
        source: '/:lang/docs/reference/mcp',
        destination: '/:lang/docs/agents/mcp-setup',
        permanent: true
      }
    ];
  },
  async rewrites() {
    return [
      {
        source: '/docs.md',
        destination: '/llms.mdx/docs'
      },
      {
        source: '/docs/:path*.md',
        destination: '/llms.mdx/docs/:path*'
      },
      {
        source: '/:lang/docs.md',
        destination: '/llms.mdx/:lang/docs'
      },
      {
        source: '/:lang/docs/:path*.md',
        destination: '/llms.mdx/:lang/docs/:path*'
      }
    ];
  }
};

const withMDX = createMDX();
const withNextIntl = createNextIntlPlugin();

export default withNextIntl(withMDX(nextConfig));
