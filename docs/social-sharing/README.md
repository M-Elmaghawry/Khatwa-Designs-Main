# Social sharing — user-selected artwork

The user finalized `khatwa-sharing-v1.webp` and explicitly confirmed using this same file after its actual 866×455 dimensions were reported. This supersedes the original 1200×630 requirement for this implementation. It is selected by default in production builds. The feature is prepared on `feat/social-sharing-preview`, based on fetched `origin/main` commit `f42f01a3794f29ed5dcdec4f61e8b040a00d2513`. No push, merge, deployment, GitHub setting or workflow change was performed.

## Image and thumbnail

- Source: [khatwa-sharing-v1.webp](khatwa-sharing-v1.webp).
- Build asset: `images/khatwa-sharing-v1.webp`, copied byte-for-byte. No resizing or re-encoding was performed.
- Actual size: **866×455**, **36,740 bytes**, `image/webp`. Dimensions verified in browser and WebP VP8X header.
- Optional preview: [thumbnail-360.png](thumbnail-360.png), **360×190**, **93,952 bytes**; never selected as the OG/X image.
- Intended HTTPS location: `https://m-elmaghawry.github.io/Khatwa-Designs-Main/images/khatwa-sharing-v1.webp`. Not deployed or publicly verified.

The full-size source and final public asset have the same SHA-256: `77f7789521f7977ed75374583c5071d1b459a49f982ccca57d654e7fbf0e030c`. The approved artwork was not regenerated, redesigned, overwritten or recompressed. At 360px the headline and supporting message remain readable; service labels and logo subtitle are secondary fine print.

## Metadata and preservation

[metadata-current.json](metadata-current.json) records actual Arabic and English homepage values extracted from initial prerendered HTML. OG, secure URL and X use the selected WebP, with `og:image:type=image/webp`, width 866 and height 455. X uses `summary_large_image`. Titles, descriptions, locales and image alt are localized; artwork remains Arabic on both routes.

Organization schema logo remains `images/khatwa-logo.png`. Canonical, hreflang, schema, sitemap, robots and page content retain their existing behavior. The selected asset uses the existing Vite asset-copy pipeline. The earlier draft flag, copy guard and obsolete draft export files have been removed.

Files changed for this selection: `src/lib/social-image.js`, `src/lib/metadata.js`, `tests/seo.test.mjs`, `tests/social-preview.test.mjs`, `images/khatwa-sharing-v1.webp`, and these review documents. `scripts/build.mjs` and `vite.config.js` are restored to their original behavior.

## Inspect locally

From repository root in PowerShell:

```powershell
npm.cmd run build
npm.cmd test
node docs/social-sharing/inspect-build.mjs
npm.cmd run preview
```

Open `http://127.0.0.1:4173/Khatwa-Designs-Main/` and `http://127.0.0.1:4173/Khatwa-Designs-Main/en/`. Use View Page Source to inspect OG/X tags. The local image is `/Khatwa-Designs-Main/images/khatwa-sharing-v1.webp`.

## Validation and hosting

- Final GitHub test suite: **59/59 passed**, including legacy compatibility, React interactions/contact behavior, SEO and image-specific tests.
- Deployment matrix: GitHub production build and original 58 tests passed; Cloudflare preview build and 43 applicable tests passed. The added hosting-URL test then passed for GitHub, Cloudflare preview and simulated Cloudflare production configuration in the final 59-test suite.
- Final `khatwa/dist` is a GitHub production build, including the full selected WebP. HTTP checks return 200 and `image/webp`, with exact source bytes.
- Initial Arabic/default, explicit Arabic and English static entries include complete, unique OG/X fields. Runtime metadata parity and locale changes pass.
- Baseline comparison across 63 HTML entries: canonical, hreflang, robots, JSON-LD and rendered root content unchanged. Sitemap and robots.txt unchanged.
- Current browser regression audit: 23 route/language/viewport/redirect/navigation checks passed at 390px and 1440px, 51 local responses inspected, zero failures, page errors or failed assets.
- Main and other branches/tags are preserved; no deployment workflows changed. Contact tests use mocked transport; no inquiry is sent.

| Build/configuration | Public image URL | Verification |
| --- | --- | --- |
| GitHub Pages | `https://m-elmaghawry.github.io/Khatwa-Designs-Main/images/khatwa-sharing-v1.webp` | Built and served locally under project base |
| Cloudflare preview | Local image `/images/khatwa-sharing-v1.webp`; SEO image intentionally keeps GitHub URL | Built and HTTP-tested; existing noindex/canonical policy preserved |
| Future Cloudflare production | `https://khatwa-designs.com/images/khatwa-sharing-v1.webp` | Pure configuration test only; existing production lock remains active |

The shared Vite asset-copy pipeline includes the image regardless of hosting target. Actual Cloudflare production builds remain blocked by the existing domain-verification lock; this task did not bypass or change it. Public HTTPS availability, live MIME headers and actual social crawler compatibility/caching/cropping remain unverified until an authorized release. Local validation does not prove social previews have updated. The user-approved 866×455 size is accurately declared and is not treated as 1200×630.

After release, inspect both languages using [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/) and [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/), plus actual WhatsApp, Telegram and X compose previews. The [legacy X validator](https://cards-dev.twitter.com/validator) may require login or be unavailable. No messages were sent and no artwork was published.
