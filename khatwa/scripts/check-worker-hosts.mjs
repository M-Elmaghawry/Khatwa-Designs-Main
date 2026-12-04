// Integration audit against local Wrangler, not a reimplementation of _headers matching.
// Build the selected Cloudflare target, start `wrangler dev --local --port 4173`,
// then run this script with the same DEPLOY_TARGET and production verification flag.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { JSDOM } from 'jsdom';
import { DEPLOY } from '../src/lib/deploy-target.js';
import pages from '../src/content/pages.json' with { type: 'json' };

assert.ok(['cloudflare-production', 'cloudflare-preview'].includes(DEPLOY.target));
const official = 'khatwadesigns.com';
const worker = 'khatwa-designs-main.melmekawy2020.workers.dev';
const expected = host => DEPLOY.preview || host === worker ? 'noindex, nofollow' : undefined;
const read = file => fs.readFileSync(new URL('../dist/' + file, import.meta.url));
let checked = 0;

function request(host, pathname) {
  return new Promise((resolve, reject) => {
    // Connect only to localhost. Host selects the URL seen by the real asset engine.
    const req = http.get({ hostname: '127.0.0.1', port: 4173, path: pathname, headers: { Host: host } }, response => {
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => resolve({ status: response.statusCode, headers: response.headers, body: Buffer.concat(chunks) }));
      response.on('error', reject);
    });
    req.setTimeout(15000, () => req.destroy(new Error('Local Wrangler timed out')));
    req.on('error', reject);
  });
}

async function verify(host, pathname, status, file, follow = false) {
  let response = await request(host, pathname);
  if (follow && [301, 302, 307, 308].includes(response.status)) {
    const destination = new URL(response.headers.location, 'http://' + host + pathname);
    assert.equal(destination.hostname, host, 'Asset normalization must remain on the same host');
    response = await request(host, destination.pathname + destination.search);
  }
  assert.equal(response.status, status, host + pathname);
  assert.equal(response.headers['x-robots-tag'], expected(host), host + pathname + ' robots header');
  if (file) assert.deepEqual(response.body, read(file), host + pathname + ' content');
  checked++;
  return response;
}

const resources = new Set(['/images/khatwa-sharing-v1.webp', '/legacy/redirect.js']);
for (const file of Object.keys(pages)) for (const prefix of ['', 'ar/', 'en/']) {
  const relative = prefix + file;
  for (const host of [official, worker]) await verify(host, '/' + relative, 200, relative);
  const d = new JSDOM(read(relative).toString()).window.document;
  for (const e of d.querySelectorAll('script[src], link[rel="stylesheet"], link[rel="modulepreload"], img[src]')) {
    const url = new URL(e.getAttribute('src') || e.getAttribute('href'), 'https://' + official + '/' + relative);
    if (url.hostname === official) resources.add(url.pathname);
  }
}
for (const host of [official, worker]) {
  for (const prefix of ['', 'ar/', 'en/']) await verify(host, '/' + prefix + '?service=brand', 200, prefix + 'index.html');
  for (const file of ['robots.txt', 'sitemap.xml']) await verify(host, '/' + file, 200, file);
  for (const pathname of resources) {
    const response = await verify(host, pathname, 200, decodeURIComponent(pathname.slice(1)), true);
    const type = pathname.endsWith('.js') ? /javascript/ : pathname.endsWith('.css') ? /^text\/css/ : /^image\//;
    assert.match(response.headers['content-type'], type, pathname);
  }
  for (const pathname of ['/missing.html', '/assets/missing.css', '/missing.js', '/images/missing.png']) {
    await verify(host, pathname, 404, '404.html');
  }
}
// These must not inherit the exact deployment-host rule. Local Wrangler does not
// simulate Cloudflare's separate version/preview endpoint noindex or Access layer.
for (const host of [
  '611565d7-' + worker, 'main-' + worker, 'www.' + official,
  'other.' + worker, worker + '.example.test', 'other.melmekawy2020.workers.dev'
]) {
  for (const pathname of ['/', '/en/about.html', '/missing.html']) {
    await verify(host, pathname, pathname === '/missing.html' ? 404 : 200);
  }
}
const config = JSON.parse(fs.readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8'));
assert.equal(config.main, undefined, 'Re-audit script-generated responses if a Worker entry point is introduced');
assert.equal(config.assets.run_worker_first, undefined);
console.log(`${DEPLOY.target}: ${checked} hostname/response checks passed; 63 entries on both primary hosts, ${resources.size} assets, homes, sitemap/robots, legacy routes, 404s and six nonmatching hosts. No remote requests.`);
