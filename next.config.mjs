import { createMDX } from 'fumadocs-mdx/next';
import createNextIntlPlugin from 'next-intl/plugin';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Keep the original origin for same-server rewrites, including 127.0.0.1.
  skipProxyUrlNormalize: true,
  async redirects() {
    return [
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
      }
    ];
  }
};

const withMDX = createMDX();
const withNextIntl = createNextIntlPlugin();

export default withNextIntl(withMDX(nextConfig));
