// Run with a local site, e.g. node scripts/check-app-docs.mjs http://127.0.0.1:3000
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const origin = new URL(process.argv[2] ?? 'http://localhost:3000');
const read = name => JSON.parse(readFileSync(new URL('../content/' + name + '.json', import.meta.url)));
const actions = read('app-guide-actions');
const index = read('app-docs-source');

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
try {
  const page = await browser.newPage({ baseURL: origin.href });
  await page.addInitScript(() => {
    let copied;
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async value => { copied = value; },
      readText: async () => copied
    } });
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(60_000);
  for (const [lang, guide] of Object.entries(actions)) {
    const route = (lang === 'en' ? '' : '/' + lang) + '/docs/apps';
    const res = await page.goto(route, { waitUntil: 'load' });
    assert.equal(res.status(), 200);
    await page.getByRole('heading', { name: index.topics[0].titles[lang], exact: true, level: 1 }).first().waitFor();
    const controls = page.locator('[data-app-guide="' + lang + '"]');
    for (const key of ['task', 'install', 'create']) {
      const { label, value } = guide[key];
      await controls.getByRole('button', { name: label }).click();
      await controls.getByRole('button', { name: label }).getByText(guide.done, { exact: true }).waitFor({ state: 'attached', timeout: 5000 });
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), value);
    }
    const urls = await page.locator('a[href]').evaluateAll(nodes => nodes.map(node => node.pathname.replace(/^\/en\//, '/')));
    for (const topic of index.topics.slice(1)) {
      assert.ok(urls.includes(route + '/' + topic.id.replace('.', '-')), lang + '/' + topic.id);
    }
    const article = await page.request.get(route + '/agent.md', { maxRetries: 2 });
    assert.equal(article.status(), 200);
    assert.match(article.headers()['content-type'], /markdown/);
    const text = await article.text();
    assert.ok(text.includes(guide.task.value));
    assert.ok(text.includes(guide.install.value));
    for (const [slug, expected] of [['backend', '--backend'], ['backend-contracts', 'defineContract'], ['api-backend', 'backend.invoke']]) {
      const doc = await page.request.get(route + '/' + slug + '.md');
      assert.equal(doc.status(), 200, lang + '/' + slug);
      assert.match(doc.headers()['content-type'], /markdown/);
      assert.ok((await doc.text()).includes(expected), lang + '/' + slug + ' missing ' + expected);
    }
    console.log(lang, 'verified navigation, three clipboard actions and Agent and Backend Markdown');
  }
  for (const path of ['/llms.txt', '/llms-full.txt']) {
    const response = await page.request.get(path, { maxRetries: 2 });
    assert.equal(response.status(), 200);
    const body = await response.text();
    for (const lang of Object.keys(actions)) {
      for (const slug of ['agent', 'backend-contracts', 'api-backend']) {
        assert.ok(body.includes('/' + lang + '/docs/apps/' + slug), path + ' ' + lang + '/' + slug);
      }
    }
  }
  const sitemap = await (await page.request.get('/sitemap.xml')).text();
  for (const lang of Object.keys(actions)) {
    const route = (lang === 'en' ? '' : '/' + lang) + '/docs/apps';
    assert.ok(sitemap.includes(route + '</loc>'), route);
    assert.ok(sitemap.includes(route + '/backend</loc>'), route + '/backend');
    const search = await page.request.get('/api/search?query=aggregate&locale=' + lang);
    assert.ok((await search.text()).includes('/docs/apps/api-data'), lang + ' search');
    const runtime = await page.request.get('/api/search?query=QuickJS&locale=' + lang);
    assert.ok((await runtime.text()).includes('/docs/apps/backend-runtime'), lang + ' backend search');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
