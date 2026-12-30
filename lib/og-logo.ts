import { readFile } from 'node:fs/promises';
import path from 'node:path';

let cachedLogoDataUrl: string | undefined;

export async function getOgLogoDataUrl() {
  if (!cachedLogoDataUrl) {
    const logo = await readFile(path.join(process.cwd(), 'public/logo.png'));
    cachedLogoDataUrl = `data:image/png;base64,${logo.toString('base64')}`;
  }

  return cachedLogoDataUrl;
}

// Subsets include the marketing card copy and localized docs titles and descriptions.
export async function getOgFonts(locale: string) {
  const dir = path.join(process.cwd(), 'assets/og-fonts');
  const noto = locale === 'zh' ? 'NotoSansSC' : locale === 'ja' ? 'NotoSansJP' : null;
  const [medium, bold, cjkMedium, cjkBold] = await Promise.all([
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

  return fonts;
}

export async function getWorkspaceScreenshot(page: string) {
  const file = page === 'sql-client' || page === 'download' ? 'hn-sql.png'
    : page === 'for-agents' ? 'hn-updated.png' : 'hn-report.png';
  const screenshot = await readFile(path.join(process.cwd(), 'public/images/hacker-news', file));
  return `data:image/png;base64,${screenshot.toString('base64')}`;
}
