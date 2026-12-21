import { Banner } from 'fumadocs-ui/components/banner';
import { useTranslations } from 'next-intl';

import Github from '@/components/logos/github';
import X from '@/components/logos/x';
import { siteConfig } from '@/lib/site';

export function CommunityBanner() {
  const t = useTranslations('communityBanner');
  const linkClass = 'inline-flex items-center gap-1 underline underline-offset-2 hover:text-fd-primary';

  return (
    <Banner
      id="dory-community"
      changeLayout={false}
      height="auto"
      className="relative z-10 gap-2 border-b border-fd-border bg-fd-background px-10 py-1.5 text-xs text-fd-foreground sm:text-sm"
    >
      <span aria-hidden="true">⭐</span>
      <span className="hidden md:inline">{t('intro')}</span>
      <a className={linkClass} href={siteConfig.links.github} target="_blank" rel="noopener noreferrer">
        <Github className="size-4 shrink-0" aria-hidden="true" />
        {t('star')}
      </a>
      <span aria-hidden="true">·</span>
      <a className={linkClass} href={siteConfig.links.twitter} target="_blank" rel="noopener noreferrer">
        <X className="size-4 shrink-0" />
        {t('follow')}
      </a>
    </Banner>
  );
}
