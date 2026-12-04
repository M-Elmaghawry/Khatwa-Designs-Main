import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { JSDOM } from 'jsdom';
import pages from '../src/content/pages.json' with { type: 'json' };
import { metadataFor, canonicalFor, LOGO_IMAGE, SOCIAL_IMAGE } from '../src/lib/metadata.js';
import { socialImageAlt } from '../src/lib/social-image.js';
import { createStaticServer } from '../scripts/serve.mjs';
import { SITE_BASE } from '../src/lib/paths.js';

test('sharing: image URLs use the GitHub base, preview canonical policy and official Cloudflare production origin', () => {
  for (const [target, expected] of [
    ['github', 'https://m-elmaghawry.github.io/Khatwa-Designs-Main/images/khatwa-sharing-v1.webp'],
    ['cloudflare-preview', 'https://m-elmaghawry.github.io/Khatwa-Designs-Main/images/khatwa-sharing-v1.webp'],
    ['cloudflare-production', 'https://khatwadesigns.com/images/khatwa-sharing-v1.webp']
  ]) {
    // Pure configuration validation. No production build or deployment is unlocked.
    execFileSync(process.execPath, ['--input-type=module', '-e', `
      import assert from 'node:assert/strict';
      import { metadataFor, SOCIAL_IMAGE } from './src/lib/metadata.js';
      assert.equal(SOCIAL_IMAGE.url, ${JSON.stringify(expected)});
      for (const language of ['ar', 'en']) {
        const metadata = metadataFor('index.html', language);
        for (const key of ['og:image', 'og:image:secure_url']) assert.equal(metadata.openGraph[key], SOCIAL_IMAGE.url);
        assert.equal(metadata.twitter['twitter:image'], SOCIAL_IMAGE.url);
        assert.equal(metadata.openGraph['og:image:type'], 'image/webp');
      }
    `], { cwd: new URL('../', import.meta.url), env: { ...process.env, DEPLOY_TARGET: target, KHATWA_PRODUCTION_VERIFIED: 'true' }, stdio: 'pipe' });
  }
});

test('sharing: initial static HTML has complete, unique localized cards on every content route', () => {
  for (const [file, page] of Object.entries(pages)) {
    if (page.redirect) continue;
    for (const prefix of ['', 'ar/', 'en/']) {
      const language = prefix === 'en/' ? 'en' : 'ar';
      const d = new JSDOM(fs.readFileSync(new URL('../dist/' + prefix + file, import.meta.url), 'utf8')).window.document;
      const metadata = metadataFor(file, language);
      const expected = {
        'og:type': 'website', 'og:site_name': 'Khatwa Designs',
        'og:title': metadata.title, 'og:description': metadata.description,
        'og:url': canonicalFor(file, page.languageGap ? 'en' : language),
        'og:image': SOCIAL_IMAGE.url, 'og:image:secure_url': SOCIAL_IMAGE.url,
        'og:image:type': SOCIAL_IMAGE.type, 'og:image:width': String(SOCIAL_IMAGE.width),
        'og:image:height': String(SOCIAL_IMAGE.height), 'og:image:alt': socialImageAlt(language),
        'og:locale': language === 'ar' ? 'ar_EG' : 'en_US',
        'twitter:card': 'summary_large_image', 'twitter:title': metadata.title,
        'twitter:description': metadata.description, 'twitter:image': SOCIAL_IMAGE.url,
        'twitter:image:alt': socialImageAlt(language)
      };
      if (Object.keys(metadata.alternates).length) expected['og:locale:alternate'] = language === 'ar' ? 'en_US' : 'ar_EG';
      for (const [key, value] of Object.entries(expected)) {
        const tags = d.head.querySelectorAll(`meta[${key.startsWith('og:') ? 'property' : 'name'}="${key}"]`);
        assert.equal(tags.length, 1, `${prefix}${file}: ${key}`);
        assert.equal(tags[0].content, value);
        assert.ok(value.length > 0);
      }
      assert.equal(new URL(SOCIAL_IMAGE.url).protocol, 'https:');
      const schema = d.querySelector('script[type="application/ld+json"]');
      if (schema) assert.equal(JSON.parse(schema.textContent)['@graph'][0].logo, LOGO_IMAGE.url);
    }
  }
  assert.notEqual(metadataFor('index.html', 'ar').title, metadataFor('index.html', 'en').title);
  assert.notEqual(metadataFor('index.html', 'ar').description, metadataFor('index.html', 'en').description);
});

test('sharing: user-selected artwork retains its original WebP bytes and accurate dimensions', () => {
  const bytes = fs.readFileSync(new URL('../../docs/social-sharing/khatwa-sharing-v1.webp', import.meta.url));
  assert.equal(bytes.subarray(0, 4).toString(), 'RIFF');
  assert.equal(bytes.subarray(8, 12).toString(), 'WEBP');
  assert.equal(bytes.subarray(12, 16).toString(), 'VP8X');
  assert.equal(bytes.readUIntLE(24, 3) + 1, SOCIAL_IMAGE.width);
  assert.equal(bytes.readUIntLE(27, 3) + 1, SOCIAL_IMAGE.height);
  assert.ok(bytes.length < 1024 * 1024, 'Keep the card below 1 MB');
  assert.deepEqual(fs.readFileSync(new URL('../dist/' + SOCIAL_IMAGE.path, import.meta.url)), bytes);
  assert.equal(fs.existsSync(new URL('../dist/docs/social-sharing', import.meta.url)), false);
});

test('sharing: unauthenticated local GET serves selected image as image/webp with correct bytes', async t => {
  const server = createStaticServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const response = await fetch(`http://127.0.0.1:${server.address().port}${SITE_BASE}${SOCIAL_IMAGE.path}`);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'image/webp');
  const actual = Buffer.from(await response.arrayBuffer());
  const expected = fs.readFileSync(new URL('../dist/' + SOCIAL_IMAGE.path, import.meta.url));
  assert.deepEqual(actual, expected);
});
