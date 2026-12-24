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

// Noto subsets include the glyphs in shareTagline and the open-source label.
// Refresh the matching subset when changing Chinese or Japanese card copy.
export async function getHomeOgAssets(locale: Language) {
  const dir = path.join(process.cwd(), 'assets/og-fonts');
  const [screenshot, medium, bold, cjk] = await Promise.all([
    readFile(path.join(process.cwd(), 'public/images/refunds', locale, 'share.jpg')),
    readFile(path.join(dir, 'Geist-Medium.ttf')),
    readFile(path.join(dir, 'Geist-Bold.ttf')),
    locale === 'zh'
      ? readFile(path.join(dir, 'NotoSansSC-Medium.ttf'))
      : locale === 'ja'
        ? readFile(path.join(dir, 'NotoSansJP-Medium.ttf'))
        : undefined
  ]);

  const fonts = [
    { name: 'Geist', data: medium, weight: 500 as const },
    { name: 'Geist', data: bold, weight: 700 as const },
    ...(cjk ? [{ name: 'Noto Sans', data: cjk, weight: 500 as const }] : [])
  ];

  return {
    screenshotSrc: `data:image/jpeg;base64,${screenshot.toString('base64')}`,
    fonts
  };
}
