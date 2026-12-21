import { RootProvider } from 'fumadocs-ui/provider/next';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { setRequestLocale } from 'next-intl/server';
import type { ReactNode } from 'react';

import { CommunityBanner } from '@/components/community-banner';
import { ThemeProvider } from '@/components/contexts/theme-provider';
import { getMessages, locales } from '@/lib/i18n';
import { i18nUI } from '@/lib/layout.shared';

export default async function LocaleLayout({
  children,
  params
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!hasLocale(locales, lang)) notFound();

  setRequestLocale(lang);

  const messages = await getMessages(lang);

  return (
    <RootProvider i18n={i18nUI.provider(lang)}>
      <NextIntlClientProvider locale={lang} messages={messages}>
        <ThemeProvider>
          <CommunityBanner />
          {children}
        </ThemeProvider>
      </NextIntlClientProvider>
    </RootProvider>
  );
}
