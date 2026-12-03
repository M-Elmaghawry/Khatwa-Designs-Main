// Read initial prerendered HTML without executing any application JavaScript.
// Run from repository root: node docs/social-sharing/inspect-build.mjs
import fs from 'node:fs';
import { JSDOM } from '../../khatwa/node_modules/jsdom/lib/api.js';
const entries = {};
for (const [language, file] of [['ar', 'index.html'], ['en', 'en/index.html']]) {
  const d = new JSDOM(fs.readFileSync(new URL('../../khatwa/dist/' + file, import.meta.url), 'utf8')).window.document;
  entries[language] = {
    title: d.title,
    canonical: d.querySelector('link[rel="canonical"]').href,
    hreflang: Object.fromEntries([...d.querySelectorAll('link[hreflang]')].map(e => [e.hreflang, e.href])),
    openGraph: Object.fromEntries([...d.querySelectorAll('meta[property^="og:"]')].map(e => [e.getAttribute('property'), e.content])),
    twitter: Object.fromEntries([...d.querySelectorAll('meta[name^="twitter:"]')].map(e => [e.name, e.content]))
  };
}
const report = {
  scope: 'Local initial prerendered HTML inspection; no social crawler verification',
  artworkSelection: 'User selected khatwa-sharing-v1.webp',
  imagePublicAvailability: 'Not published; HTTPS URL is the intended future location only',
  entries
};
const output = new URL('./metadata-current.json', import.meta.url);
fs.writeFileSync(output, JSON.stringify(report, null, 2) + '\n');
console.log(output.pathname);
