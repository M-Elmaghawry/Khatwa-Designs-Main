import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';
import { DEPLOY, resolveDeployTarget } from '../src/lib/deploy-target.js';
import pages from '../src/content/pages.json' with { type: 'json' };

const officialOrigin = 'https://khatwadesigns.com';
const read = file => fs.readFileSync(new URL('../dist/' + file, import.meta.url), 'utf8');

test('release: production origin is the purchased apex; verification remains opt-in', () => {
  const target = resolveDeployTarget({ DEPLOY_TARGET: 'cloudflare-production', KHATWA_PRODUCTION_VERIFIED: 'true' });
  assert.equal(target.origin, officialOrigin);
  assert.equal(target.seoOrigin, officialOrigin);
  assert.equal(target.base, '/');
  assert.equal(target.seoBase, '/');
  assert.equal(target.preview, false);
  assert.throws(() => resolveDeployTarget({ DEPLOY_TARGET: 'cloudflare-production' }), /Verify ownership, DNS and HTTPS for khatwadesigns\.com/);
  assert.equal(resolveDeployTarget().target, 'github');
});

test('release: production artifact never publishes the retired domain or GitHub SEO', { skip: DEPLOY.target !== 'cloudflare-production' }, () => {
  assert.equal(read('_headers'), 'https://khatwa-designs-main.melmekawy2020.workers.dev/*\n  X-Robots-Tag: noindex, nofollow\n', 'Only the exact production workers.dev hostname is excluded');
  assert.equal(read('robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${officialOrigin}/sitemap.xml\n`);
  const xml = new JSDOM(read('sitemap.xml'), { contentType: 'application/xml' }).window.document;
  const locations = [...xml.getElementsByTagName('loc')].map(e => e.textContent);
  assert.equal(locations.length, 25);
  assert.equal(new Set(locations).size, 25);
  for (const url of locations) assert.equal(new URL(url).origin, officialOrigin);
  let entries = 0;
  for (const [file, page] of Object.entries(pages)) for (const prefix of ['', 'ar/', 'en/']) {
    const html = read(prefix + file);
    assert.ok(!html.includes('khatwa-designs.com'), prefix + file);
    const d = new JSDOM(html).window.document;
    const excluded = page.redirect || page.robots.includes('noindex') || (page.languageGap && prefix !== 'en/');
    assert.equal(d.querySelector('meta[name="robots"]').content, excluded ? 'noindex,follow' : 'index,follow', prefix + file);
    entries++;
    if (page.redirect) continue;
    assert.ok(!d.head.innerHTML.includes('github.io'), prefix + file);
    for (const e of d.querySelectorAll('link[rel="canonical"], link[hreflang]')) assert.equal(new URL(e.href).origin, officialOrigin);
    assert.equal(d.querySelector('meta[property="og:url"]').content, d.querySelector('link[rel="canonical"]').href);
    for (const selector of ['meta[property="og:image"]', 'meta[property="og:image:secure_url"]', 'meta[name="twitter:image"]']) {
      assert.equal(d.querySelector(selector).content, officialOrigin + '/images/khatwa-sharing-v1.webp');
    }
    const schema = d.querySelector('script[type="application/ld+json"]');
    assert.equal(Boolean(schema), !excluded);
    if (schema) {
      const graph = JSON.parse(schema.textContent)['@graph'];
      assert.equal(graph.find(item => item['@type'] === 'Organization').url, officialOrigin + '/');
    }
    if (page.languageGap) {
      assert.equal(d.querySelectorAll('link[hreflang]').length, 0);
      assert.equal(d.querySelector('link[rel="canonical"]').href, officialOrigin + '/en/' + file);
    }
  }
  assert.equal(entries, 63);
});
