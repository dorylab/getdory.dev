// Run against a local build. Use the same NEXT_PUBLIC_DOCS_ORIGIN as the build.
// node scripts/check-app-docs.mjs http://localhost:3210
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const local = new URL(process.argv[2] ?? 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(local.hostname), 'Use a local Next.js server');
const site = 'https://getdory.dev';
const docs = new URL(process.env.NEXT_PUBLIC_DOCS_ORIGIN || site).origin;
const split = docs !== site;
const origins = new Set([site, docs]);
const read = name => JSON.parse(readFileSync(new URL('../content/' + name + '.json', import.meta.url)));
const actions = read('app-guide-actions');
const index = read('app-docs-source');
const prefix = lang => lang === 'en' ? '' : '/' + lang;
const docUrl = (lang, path = '') => docs + (prefix(lang) + (split ? '' : '/docs') + path || '/');
const docLink = url => split ? url : new URL(url).pathname;

function checkPublicUrl(href) {
  const { origin, pathname } = new URL(href);
  if (!origins.has(origin)) return;
  assert.doesNotMatch(pathname, /^\/en(?:\/|$)/, href);
  if (!split) return;
  assert.doesNotMatch(pathname, /^\/(?:[a-z]{2}\/)?docs(?:\/|\.md$|$)/, href);
  if (origin === docs) {
    assert.doesNotMatch(pathname, /^\/(?:[a-z]{2}\/)?(?:sql-client|for-agents|download|blog|policies)(?:\/|$)/, href);
  }
}

// Preserve the public URLs in the browser, but send every request to loopback.
// Inspect redirects explicitly so a bad Location cannot reach the live site.
function localRequest(url, headers = {}) {
  return {
    url: local.origin + url.pathname + url.search,
    headers: { ...headers, host: url.host, 'x-forwarded-host': url.host, 'x-forwarded-proto': local.protocol.slice(0, -1) },
    maxRedirects: 0,
    maxRetries: 2
  };
}

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
  args: ['--host-resolver-rules=MAP * ~NOTFOUND']
});
try {
  const page = await browser.newPage({ serviceWorkers: 'block' });
  await page.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (!origins.has(url.origin)) return route.abort();
    const response = await route.fetch(localRequest(url, request.headers()));
    await route.fulfill({ response });
  });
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

  async function get(href, status = 200, headers) {
    const { url, ...options } = localRequest(new URL(href), headers);
    const response = await page.request.get(url, options);
    assert.equal(response.status(), status, href);
    return response;
  }

  async function markdown(href) {
    const response = await get(href, 200, href.endsWith('.md') ? {} : { accept: 'text/markdown' });
    assert.match(response.headers()['content-type'], /^text\/markdown/, href);
    return response.text();
  }

  async function visit(href) {
    const response = await page.goto(href);
    assert.equal(response.status(), 200, href);
    assert.equal(page.url(), href);
    assert.doesNotMatch(response.headers()['x-robots-tag'] ?? '', /\b(noindex|none)\b/i, href);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    assert.equal(new URL(canonical).href, href, href + ' canonical');
    const links = await page.locator('a[href]').evaluateAll(nodes => nodes.map(node => node.href));
    links.forEach(checkPublicUrl);
    return new Set(links);
  }

  for (const [lang, guide] of Object.entries(actions)) {
    const home = site + (prefix(lang) || '/');
    const root = docUrl(lang);
    const route = docUrl(lang, '/apps');
    assert.ok((await visit(home)).has(root), home + ' missing Docs');
    const links = await visit(root);
    assert.ok(links.has(site + prefix(lang) + '/download'), root + ' missing Download');
    assert.ok(links.has(route), root + ' missing Apps');
    const urls = await visit(route);
    await page.getByRole('heading', { name: index.topics[0].titles[lang], exact: true, level: 1 }).first().waitFor();
    const controls = page.locator('[data-app-guide="' + lang + '"]');
    for (const key of ['task', 'install', 'create']) {
      const { label, value } = guide[key];
      await controls.getByRole('button', { name: label }).click();
      await controls.getByRole('button', { name: label }).getByText(guide.done, { exact: true }).waitFor({ state: 'attached', timeout: 5000 });
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), value);
    }
    for (const topic of index.topics.slice(1)) {
      assert.ok(urls.has(route + '/' + topic.id.replace('.', '-')), lang + '/' + topic.id);
    }
    const rootMd = split ? docUrl(lang, '/index.md') : root + '.md';
    assert.equal(await markdown(rootMd), await markdown(root), root);
    const article = await markdown(route + '/agent.md');
    assert.equal(article, await markdown(route + '/agent'), route);
    assert.ok(article.includes(guide.task.value));
    assert.ok(article.includes(guide.install.value));
    for (const [slug, expected] of [['backend', '--backend'], ['backend-contracts', 'defineContract'], ['api-backend', 'backend.invoke']]) {
      const text = await markdown(route + '/' + slug + '.md');
      assert.ok(text.includes(expected), lang + '/' + slug + ' missing ' + expected);
    }
    for (const [query, slug] of [['aggregate', 'api-data'], ['QuickJS', 'backend-runtime']]) {
      const search = await get(docs + '/api/search?query=' + query + '&locale=' + lang);
      const hits = await search.json();
      assert.ok(hits.some(hit => hit.url.split('#')[0] === docLink(route + '/' + slug)), lang + ' search ' + query);
    }
    console.log(lang, 'verified both homepages, navigation, clipboard, Markdown and search');
  }

  const redirects = [
    ['/en', site + '/'],
    ['/en/docs', docUrl('en')],
    ['/en/docs/apps/agent?from=test&tab=1', docUrl('en', '/apps/agent?from=test&tab=1')],
    ['/ja/docs/リリースノート/v0-6-3', docUrl('ja', '/release-notes/v0-6-3')],
    ['/docs/reference/mcp', docUrl('en', '/agents/mcp-setup')],
    ['/es/docs/reference/mcp', docUrl('es', '/agents/mcp-setup')]
  ];
  if (split) redirects.push(
    ['/docs', docUrl('en')],
    ['/zh/docs', docUrl('zh')],
    ['/docs.md', docUrl('en', '/index.md')],
    ['/zh/docs.md', docUrl('zh', '/index.md')],
    ['/ja/docs/apps/agent.md?from=test', docUrl('ja', '/apps/agent.md?from=test')]
  );
  for (const [from, to] of redirects) {
    const legacy = await get(site + from, 308);
    assert.equal(new URL(legacy.headers().location, site).href, to, from);
    await get(to);
  }
  if (split) {
    for (const path of ['/download?from=docs', '/zh/blog', '/policies', '/ja/sql-client', '/es/for-agents']) {
      const marketing = await get(docs + path, 308);
      assert.equal(marketing.headers().location, site + path, path);
    }
  }
  await get(site + '/policies');
  await get(site + '/unknown-locale', 404);
  await get(docUrl('en', '/apps/no-such-guide'), 404);

  for (const path of ['/llms.txt', '/llms-full.txt']) {
    const body = await (await get(docs + path)).text();
    assert.ok(!body.includes('/en/docs/'), path + ' includes English aliases');
    for (const lang of Object.keys(actions)) {
      for (const slug of ['agent', 'backend-contracts', 'api-backend']) {
        const link = docLink(docUrl(lang, '/apps/' + slug));
        assert.ok(body.includes('(' + link + ')'), path + ' missing ' + link);
      }
    }
  }

  for (const origin of origins) {
    const robots = await (await get(origin + '/robots.txt')).text();
    assert.deepEqual(Array.from(robots.matchAll(/^Sitemap:\s*(\S+)/gim), m => m[1]), [origin + '/sitemap.xml']);
    assert.doesNotMatch(robots, /^Disallow:\s*\/\s*$/im);
    const sitemap = await (await get(origin + '/sitemap.xml')).text();
    const urls = new Set(Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), match => match[1]));
    assert.ok(urls.has(origin + '/'), origin + ' missing root');
    for (const [, url] of sitemap.matchAll(/(?:<loc>|href=")([^<"]+)/g)) {
      assert.equal(new URL(url).origin, origin, url);
      checkPublicUrl(url);
    }
    for (const lang of Object.keys(actions)) {
      assert.equal(urls.has(site + prefix(lang) + '/download'), origin === site, origin + ' ' + lang + ' download');
      for (const path of ['', '/apps', '/apps/backend']) {
        assert.equal(urls.has(docUrl(lang, path)), origin === docs, origin + ' ' + docUrl(lang, path));
      }
    }
  }
  assert.deepEqual(errors, []);
  console.log('Verified single-hop redirects, 404s, LLM links, robots and sitemaps for', ...origins);
} finally {
  await browser.close();
}
