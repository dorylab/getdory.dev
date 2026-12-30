// Run against a local production build: node scripts/check-product-pages.mjs http://127.0.0.1:3000
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const local = new URL(process.argv[2] ?? 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(local.hostname), 'Use a local Next.js server');

const locales = ['en', 'es', 'zh', 'ja'];
const prefix = (lang) => lang === 'en' ? '' : '/' + lang;
const products = ['/sql-client', '/for-agents'];
const sources = new Map([
  ['/', products],
  ['/download', products],
  ['/blog/product-positioning', products],
  ['/blog/best-database-clients-2026', ['/sql-client']],
  ['/blog/dory-v0-32-0-million-row-sql', ['/sql-client']],
  ['/sql-client', ['/for-agents']],
  ['/for-agents', ['/sql-client']],
]);

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
});
try {
  // Check exactly what a crawler can reach without hydrating or opening the menu.
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.route('**/*', (route) => {
    const request = route.request();
    return request.resourceType() === 'document' && new URL(request.url()).origin === local.origin
      ? route.continue()
      : route.abort();
  });

  for (const lang of locales) {
    for (const [path, destinations] of sources) {
      const url = prefix(lang) + (path === '/' ? '' : path) || '/';
      const response = await page.goto(local.origin + url);
      assert.equal(response.status(), 200, url);
      assert.equal(new URL(page.url()).pathname, url);
      const links = await page.locator('main a[href]').evaluateAll((anchors) =>
        anchors.filter((a) => !a.closest('nav, footer')).map((a) => a.getAttribute('href'))
      );
      for (const target of destinations) {
        assert.ok(links.includes(prefix(lang) + target), url + ' should link to ' + target);
      }
      if (!products.includes(path)) continue;

      const canonical = await page.locator('link[rel=canonical]').getAttribute('href');
      assert.equal(canonical, 'https://getdory.dev' + url);
      assert.equal(await page.locator('h1').count(), 1, url);
      assert.ok(await page.locator('main header img[srcset][sizes]').count(), url);
      for (const other of locales) {
        const localeLink = page.locator('footer a[hreflang="' + other + '"]');
        assert.equal(await localeLink.getAttribute('href'), prefix(other) + path, url);
      }
    }
  }
  console.log('Product pages, contextual links and language links passed for ' + locales.join(', '));
} finally {
  await browser.close();
}
