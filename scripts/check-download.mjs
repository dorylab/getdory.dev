// Node 24: node scripts/check-download.mjs
import assert from 'node:assert/strict';
import { getLatestReleaseDownloads } from '../lib/github-release.ts';
import { detectPlatform, getDownloadUrl } from '../lib/download-platform.ts';

const mac = {
  platform: 'MacIntel',
  userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15',
  maxTouchPoints: 0
};
const hints = architecture => ({
  platform: 'macOS',
  getHighEntropyValues: async () => ({ architecture })
});

assert.equal(await detectPlatform(mac), 'other');
assert.equal(await detectPlatform({ ...mac, maxTouchPoints: 5, userAgentData: hints('arm') }), 'other');
assert.equal(await detectPlatform({ ...mac, platform: 'iPhone', userAgent: 'iPhone like Mac OS X AppleWebKit' }), 'other');
assert.equal(await detectPlatform({ ...mac, userAgentData: hints('arm') }), 'mac-apple-silicon');
assert.equal(await detectPlatform({ ...mac, userAgentData: hints('x86') }), 'mac-intel');
assert.equal(await detectPlatform({
  ...mac,
  userAgentData: { getHighEntropyValues: async () => { throw new Error('Blocked'); } }
}), 'other');
assert.equal(await detectPlatform({ platform: 'Win32', userAgent: 'Windows NT 10.0' }), 'windows');
assert.equal(await detectPlatform({ platform: 'Linux x86_64', userAgent: 'Linux AppleWebKit' }), 'other');

const assets = { macAppleSiliconUrl: 'arm.dmg', macIntelUrl: 'intel.dmg', windowsInstallerUrl: 'setup.exe' };
assert.equal(getDownloadUrl('mac-apple-silicon', assets), 'arm.dmg');
assert.equal(getDownloadUrl('mac-intel', assets, 'mac'), 'intel.dmg');
assert.equal(getDownloadUrl('windows', assets, 'windows'), 'setup.exe');
assert.equal(getDownloadUrl('windows', assets, 'mac'), undefined);
assert.equal(getDownloadUrl('mac-intel', { macAppleSiliconUrl: 'arm.dmg' }), undefined);
assert.equal(getDownloadUrl('mac-apple-silicon', { macIntelUrl: 'intel.dmg' }), undefined);
assert.equal(getDownloadUrl('windows', { windowsUrl: 'portable.exe' }), undefined);
assert.equal(getDownloadUrl('other', assets, 'mac'), undefined);
assert.equal(getDownloadUrl(undefined, assets), undefined);
// Reproduce a complete release and a rate-limited response without hitting GitHub.
const releaseBase = 'https://github.com/dorylab/dory/releases';
const release = {
  tag_name: 'v1.2.3',
  html_url: releaseBase + '/tag/v1.2.3',
  assets: ['Dory-Setup-1.2.3.exe.blockmap', 'Dory-1.2.3-x64.dmg', 'Dory-1.2.3-arm64.dmg',
    'Dory-Portable-1.2.3.exe', 'Dory-Setup-1.2.3.exe'].map(name => ({
    name, browser_download_url: releaseBase + '/download/v1.2.3/' + name
  }))
};
const originalFetch = globalThis.fetch;
try {
  globalThis.fetch = async () => Response.json(release);
  const downloads = await getLatestReleaseDownloads();
  assert.equal(downloads.version, release.tag_name);
  assert.equal(downloads.releaseUrl, release.html_url);
  assert.match(downloads.macAppleSiliconUrl, /arm64\.dmg$/);
  assert.match(downloads.macIntelUrl, /x64\.dmg$/);
  assert.match(downloads.windowsInstallerUrl, /Setup-1\.2\.3\.exe$/);
  assert.match(downloads.windowsPortableUrl, /Portable-1\.2\.3\.exe$/);

  globalThis.fetch = async () => new Response('', { status: 403 });
  assert.deepEqual(await getLatestReleaseDownloads(), { releaseUrl: releaseBase + '/latest' });
} finally {
  globalThis.fetch = originalFetch;
}
console.log('Verified platform detection, release assets and safe download fallbacks');
