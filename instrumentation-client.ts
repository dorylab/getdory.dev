import posthog from 'posthog-js';
import { captureSiteAction } from '@/lib/site-analytics';

const posthogToken = process.env.NEXT_PUBLIC_POSTHOG_TOKEN;

if (posthogToken) {
  posthog.init(posthogToken, {
    api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://us.i.posthog.com',
    defaults: '2026-01-30'
  });

  // Record only the named action and its location, before client-side navigation.
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a[data-site-action]');
    const action = link?.dataset.siteAction;
    if (link && (action === 'try_online' || action === 'agent_setup')) {
      captureSiteAction(action, link.dataset.placement ?? 'content');
    }
  }, true);
}
