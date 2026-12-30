// Run against a local build: node scripts/check-marketing.mjs http://127.0.0.1:3210
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const origin = new URL(process.argv[2] ?? 'http://localhost:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname), 'Use a local server');
const locales = ['en', 'es', 'ja', 'zh'];
const agentSetup = '/docs/agents/mcp-setup';
const paths = ['', '/sql-client', '/for-agents', '/download', '/docs/getting-started/first-query-in-3-minutes', agentSetup];
const databases = [
  'postgresql', 'clickhouse', 'mysql', 'sqlite', 'duckdb', 'mariadb',
  'sqlserver', 'oracle', 'neon', 'supabase', 'cloudflare-d1', 'snowflake'
];
const localized = (lang, path) => (lang === 'en' ? '' : '/' + lang) + path || '/';
const canonical = (lang, path) => 'https://getdory.dev' + localized(lang, path);
const desktop = { width: 1440, height: 900 };
const mobile = { width: 390, height: 844 };

async function visit(page, lang, path) {
  const route = localized(lang, path);
  const response = await page.goto(route);
  assert.equal(response.status(), 200, route);
  assert.ok(!response.request().redirectedFrom(), 'Unexpected redirect at ' + route);
  assert.equal(page.url(), new URL(route, origin).href);
  return response;
}

async function checkMetadata(page, response, lang, path) {
  const route = localized(lang, path);
  assert.ok((await page.title()).trim(), route + ' missing title');
  assert.ok(await page.locator('meta[name="description"]').getAttribute('content'), route + ' missing description');
  assert.ok(await page.locator('h1').first().isVisible(), route + ' missing heading');
  const image = new URL(await page.locator('meta[property="og:image"]').getAttribute('content'));
  assert.equal(image.origin, 'https://getdory.dev');
  assert.ok(image.pathname.startsWith('/og/'), route + ' unexpected image');
  const card = await page.request.get(image.pathname + image.search, { maxRedirects: 0 });
  assert.equal(card.status(), 200, route + ' missing share card');
  assert.match(card.headers()['content-type'], /^image\/png/);
  const urls = await page.locator('link[rel="canonical"]').evaluateAll(links => links.map(link => link.href));
  assert.deepEqual(urls, [canonical(lang, path)], route + ' canonical');
  const alternates = await page.locator('link[rel="alternate"][hreflang]').evaluateAll(links =>
    links.map(link => [link.hreflang, link.href])
  );
  const expected = locales.map(locale => [locale, canonical(locale, path)]);
  expected.push(['x-default', canonical('en', path)]);
  assert.deepEqual(alternates.sort(), expected.sort(), route + ' hreflang');
  const directives = await page.locator('meta[name="robots" i], meta[name="googlebot" i]')
    .evaluateAll(tags => tags.map(tag => tag.content));
  directives.push(response.headers()['x-robots-tag']);
  assert.doesNotMatch(directives.join(', '), /\b(noindex|none)\b/i, route + ' blocks indexing');
}

let releaseLinks;
async function checkDownloads(page, lang) {
  const releases = 'https://github.com/dorylab/dory/releases/';
  assert.ok((await page.locator('body').innerText()).includes('brew install dorylab/dory/dory'));
  const hrefs = await page.locator('#packages a').evaluateAll(nodes => nodes.map(a => a.href));
  assert.equal(hrefs.length, 5, lang + ' expected four platforms and GitHub');
  releaseLinks ??= [...hrefs];
  assert.deepEqual(hrefs, releaseLinks, lang + ' download packages differ from English');
  const github = hrefs.pop();
  assert.ok(github.startsWith(releases + 'tag/') || github === releases + 'latest');
  const names = [/arm64|aarch64/i, /x64|intel/i, /setup/i, /portable/i];
  hrefs.forEach((href, i) => {
    if (href === github) return;
    assert.ok(href.startsWith(releases + 'download/'), href);
    assert.match(href.split('/').pop(), names[i]);
    assert.match(href, i < 2 ? /\.dmg$/i : /\.exe$/i);
  });
  const fallbackCount = hrefs.filter(href => href === github).length;
  if (fallbackCount) console.warn(lang, 'GitHub fallback for', fallbackCount, 'of 4 downloads');
}

async function checkNavigation(page, lang) {
  const links = await page.locator('a[href]:visible').evaluateAll(anchors =>
    anchors.map(a => ({ href: a.href, action: a.dataset.siteAction }))
  );
  const localUrl = path => new URL(localized(lang, path), origin).href;
  for (const path of ['/sql-client', '/for-agents', '/download', '/docs', '/blog']) {
    assert.ok(links.some(link => link.href === localUrl(path)), lang + ' missing ' + path);
  }
  for (const slug of databases) {
    const href = localUrl('/docs/database-support/' + slug);
    assert.ok(links.some(link => link.href === href), 'Missing database link ' + href);
  }
  for (const [action, href] of [['try_online', 'https://app.getdory.dev/'], ['agent_setup', localUrl(agentSetup)]]) {
    assert.ok(links.some(link => link.action === action && link.href === href), lang + ' missing ' + action);
  }
}

async function checkDemo(page) {
  const tabs = page.locator('.handoff-demo').getByRole('tablist').getByRole('tab');
  assert.equal(await tabs.count(), 3, page.url());
  await tabs.first().focus();
  for (const [key, index] of [['', 0], ['ArrowRight', 1], ['ArrowRight', 2], ['ArrowLeft', 1], ['End', 2], ['Home', 0]]) {
    if (key) await page.keyboard.press(key);
    await tabs.nth(index).and(page.locator(':focus[aria-selected="true"]')).waitFor();
    const panel = page.getByRole('tabpanel');
    assert.equal(await panel.getAttribute('aria-labelledby'), await tabs.nth(index).getAttribute('id'));
    assert.ok((await panel.innerText()).length > 10);
    const states = await tabs.evaluateAll(nodes => nodes.map(node => node.getAttribute('aria-selected')));
    assert.deepEqual(states, [0, 1, 2].map(i => String(i === index)), page.url() + ' ' + key);
  }
}

async function checkLayout(page, theme, viewport) {
  await page.setViewportSize(viewport);
  await page.locator('html.' + theme).waitFor();
  const width = await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(requestAnimationFrame);
    return document.documentElement.scrollWidth;
  });
  assert.ok(width <= viewport.width, `${page.url()} (${theme}) overflows: ${width}px > ${viewport.width}px`);
}

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
try {
  for (const theme of [null, 'light', 'dark']) {
    const page = await browser.newPage({
      baseURL: origin.href, viewport: desktop, javaScriptEnabled: Boolean(theme),
      acceptDownloads: false, serviceWorkers: 'block'
    });
    await page.route('**/*', route =>
      new URL(route.request().url()).origin === origin.origin ? route.continue() : route.abort()
    );
    if (theme) await page.addInitScript(value => localStorage.setItem('theme', value), theme);
    const errors = [];
    page.on('pageerror', error => errors.push(page.url() + ' ' + error.message));
    for (const lang of locales) {
      for (const path of paths) {
        const response = await visit(page, lang, path);
        if (!theme) {
          await checkMetadata(page, response, lang, path);
          if (!path) await checkNavigation(page, lang);
          if (path === '/download') {
            await checkDownloads(page, lang);
          } else if (path === '/sql-client') {
            assert.ok(await page.locator('a[data-site-action="try_online"][href="https://app.getdory.dev/"]').count());
            assert.match(await page.locator('#first-query code').innerText(), /COUNT\(DISTINCT r\.item_id\)/);
            assert.ok(await page.locator(`#first-query a[href="${localized(lang, '/docs/getting-started/first-query-in-3-minutes')}"]`).count());
          } else if (path === '/for-agents') {
            for (const fragment of ['', '#desktop-mcp', '#hosted-dory-bridge']) {
              const href = localized(lang, agentSetup) + fragment;
              assert.ok(await page.locator(`a[data-site-action="agent_setup"][href="${href}"]`).count(), href);
            }
          } else if (path === agentSetup) {
            for (const id of ['desktop-mcp', 'hosted-dory-bridge']) {
              assert.equal(await page.locator('#' + id).count(), 1, lang + ' missing ' + id);
            }
          }
          continue;
        }
        for (const viewport of [desktop, mobile]) {
          await checkLayout(page, theme, viewport);
          if (!path) await checkDemo(page);
        }
      }
      console.log(lang, theme ?? 'no JS', 'verified', paths.length, 'pages');
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
