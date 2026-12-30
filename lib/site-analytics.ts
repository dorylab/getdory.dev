import posthog from 'posthog-js';
import { defaultLanguage, locales } from '@/lib/i18n';

export function captureSiteAction(action: 'try_online' | 'agent_setup' | 'demo_complete', placement: string) {
  if (!process.env.NEXT_PUBLIC_POSTHOG_TOKEN) return;
  const page = window.location.pathname;
  const prefix = page.split('/')[1];
  const locale = locales.find((language) => language === prefix) ?? defaultLanguage;
  posthog.capture(action, { page, locale, placement }, { transport: 'sendBeacon' });
}
