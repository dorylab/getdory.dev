import { readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Language } from '@/lib/i18n';

let cachedLogoDataUrl: string | undefined;

export async function getOgLogoDataUrl() {
  if (!cachedLogoDataUrl) {
    const logo = await readFile(path.join(process.cwd(), 'public/logo.png'));
    cachedLogoDataUrl = `data:image/png;base64,${logo.toString('base64')}`;
  }

  return cachedLogoDataUrl;
}

export async function getHomeOgHeroDataUrl(locale: Language) {
  const hero = await readFile(path.join(process.cwd(), 'public/images/refunds', locale, 'share.jpg'));
  return `data:image/jpeg;base64,${hero.toString('base64')}`;
}
