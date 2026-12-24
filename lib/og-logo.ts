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

// Refresh both Noto subsets when the homepage or download card copy changes.
export async function getWorkspaceOgAssets(locale: Language) {
  const dir = path.join(process.cwd(), 'assets/og-fonts');
  const noto = locale === 'zh' ? 'NotoSansSC' : locale === 'ja' ? 'NotoSansJP' : null;
  const [screenshot, medium, bold, cjkMedium, cjkBold] = await Promise.all([
    readFile(path.join(process.cwd(), 'public/images/refunds', locale, 'share.jpg')),
    readFile(path.join(dir, 'Geist-Medium.ttf')),
    readFile(path.join(dir, 'Geist-Bold.ttf')),
    noto && readFile(path.join(dir, `${noto}-Medium.ttf`)),
    noto && readFile(path.join(dir, `${noto}-Bold.ttf`))
  ]);

  const fonts = [
    { name: 'Geist', data: medium, weight: 500 as const },
    { name: 'Geist', data: bold, weight: 700 as const }
  ];
  if (cjkMedium && cjkBold) {
    fonts.push(
      { name: 'Noto Sans', data: cjkMedium, weight: 500 },
      { name: 'Noto Sans', data: cjkBold, weight: 700 }
    );
  }

  return {
    screenshotSrc: `data:image/jpeg;base64,${screenshot.toString('base64')}`,
    fonts
  };
}
