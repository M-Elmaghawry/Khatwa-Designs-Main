# Domain migration and redirect plan

Prepared 4 December 2026 (Asia/Riyadh). Planning only: no host policy, redirect, DNS, dashboard setting, GitHub workflow or deployed site was changed by this work.

Local follow-up on `fix/workers-dev-seo-protection`, based on approved source `4d06b80cfae98b22a100850b68ee472ae2b699f7`: the production builder now generates the exact deployment-host header rule described below. Finalization is authorized to create a local commit only; it has not been uploaded, deployed or promoted. Earlier statements describing the rule as a proposal refer to the preceding migration release; the local implementation and test results are recorded in the SEO validation document.

## Authority and sequencing

The purchased official authority is `https://khatwadesigns.com/`. Cloudflare production must use this origin in canonicals, reciprocal language alternatives, sitemap, structured data and sharing metadata. Arabic stays at `/`; English stays at `/en/`; existing `.html` routes remain.

| Target / host | Policy in this local change | Release or migration action requiring separate approval |
| --- | --- | --- |
| Cloudflare production / official apex | Indexable public pages; official self-canonicals; 25 sitemap URLs | Change production build command and verification variable only after review |
| Cloudflare preview | Existing global noindex header and HTML robots; crawl disallow; empty sitemap; GitHub canonical policy preserved | Keep preview deployments on the preview target; isolate from the official domain |
| Production Worker deployment URL on workers.dev | `workers_dev: true` retained; no host-specific rule added | Retain diagnostic access with a host-specific noindex header or Access policy before exposing the production artifact there |
| GitHub Pages | Existing functional build, self-canonicals, sitemap and workflow preserved | Separately approve canonical migration to the official origin, then evaluate redirects |
| www.khatwadesigns.com | No new rule | Approve and configure a permanent apex redirect after DNS/TLS checks |

Publishing production while GitHub continues to self-canonicalize creates competing canonical signals. This local change intentionally preserves GitHub behavior; it does not claim a completed multi-host migration. Approve and coordinate the GitHub canonical step with the production release. Canonical tags are signals, not a guarantee of Google's selected canonical.

## Production workers.dev access

The previous read-only audit found the deployment URL `https://khatwa-designs-main.melmekawy2020.workers.dev/` publicly serves the same preview HTML and noindex header as the official domain. Replacing that artifact with production will remove the blanket header on both hosts. Official canonicals help consolidation, but do not exclude the workers.dev copy from indexing.

Before changing access, inventory build checks, monitoring, QA links, release verification and version/preview URLs. Existing validation scripts use localhost and do not require the public workers.dev deployment URL; dashboard or external dependencies remain unverified. Leave `workers_dev` enabled until that inventory is reviewed.

The locally implemented static-assets policy generates this production-only `_headers` rule:

```text
https://khatwa-designs-main.melmekawy2020.workers.dev/*
  X-Robots-Tag: noindex, nofollow
```

There were no other generated production headers to preserve at the approved base. The preview build's existing `/*` rule remains unchanged, and GitHub still emits no `_headers`. Production robots remains crawlable so crawlers can observe noindex on workers.dev; robots disallow alone is not an indexing exclusion. Official-domain canonicals, public HTML robots and utility-page exclusions are unchanged.

Treat version/preview URLs separately: enumerate their actual hostnames and protect them through Cloudflare Access or explicit matching rules, or use a distinct preview Worker whose artifact retains the preview policy. An exact deployment-host header does not protect every version hostname. Do not rely on a redirect rule in the custom domain's zone to control a Cloudflare-owned workers.dev hostname. If future Worker code serves responses, static `_headers` rules do not automatically apply to those responses.

After dependencies are removed, disabling the production workers.dev deployment URL is another option. It is not required merely to prepare this release, and must not be applied without approval and verification of preview/version access.

The current repository explicitly sets `workers_dev: true`. A dashboard-only disable is not durable: a subsequent Wrangler deploy can re-enable the route. A separately approved durable disable must also align Wrangler with `workers_dev: false`; no such edit is included here. Cloudflare documents that disabling this route does not disable version/preview URLs, which still need their own access policy. See [workers.dev configuration](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/).

The exact-host rule keeps public diagnostic access while excluding the ordinary deployment hostname from indexing. Production regressions now require that exact generated file, and `khatwa/scripts/check-worker-hosts.mjs` verifies real local Wrangler responses rather than a handwritten rule matcher. It connects only to localhost with explicit Host headers. Cloudflare documents that absolute header rules ignore protocol and port, so local HTTP exercises the hostname/path match without changing DNS.

Version and alias hosts do not match the exact deployment-host rule. The read-only audit of version `611565d7-e1f4-48a8-b529-6381d8091b2d` observed Cloudflare's separate `X-Robots-Tag: noindex`; preserve and recheck that platform behavior on the newly uploaded version and its aliases. Local Wrangler does not emulate that version-endpoint layer. Cloudflare Access is not additionally required solely for duplicate-indexing prevention if noindex remains present, but is appropriate for private QA, custom-domain previews without equivalent exclusion, or endpoints whose noindex protection cannot be established. This local fix does not configure Access, version settings or aliases.

There is currently no deployed Worker script entry point or `run_worker_first`: SSR is used only during the build to emit static HTML. No response-wrapper Worker is needed for this change. If a future Worker script returns HTML/API/errors directly, `_headers` does not apply to those script-generated responses; add the same exact-host conditional in that response path and test apex responses independently. Do not add a global noindex header. Redirecting workers.dev visitors is unnecessary for the selected policy and is not implemented.

Worker versions are immutable. The validated `611565d7` version cannot acquire this rule: a new reviewed source commit and new production build/upload are required after separate approval. Validate the new version's platform noindex and, using authenticated version overrides or after an approved activation, the deployment hostname's header and the apex's absence of that header. A version URL alone cannot prove hostname behavior on the active apex. Keep upload-only until explicit promotion approval.

## GitHub Pages coexistence

Keep `.github/workflows/deploy-pages.yml`, all 63 entries, assets and base `/Khatwa-Designs-Main/`. Default `npm run build` continues to build GitHub. Do not bind the custom domain to GitHub Pages or remove the project to implement this migration.

A separately reviewed follow-up should decouple GitHub's runtime asset base from its SEO base: continue serving project-subdirectory routes while assigning canonicals, OG URLs, hreflang and schema identities to corresponding official-root URLs. Update static HTML and React metadata together so hydration does not restore GitHub canonicals. Align sitemap policy with the official authority and submit the official sitemap. Do not combine a blanket GitHub noindex directive with the intended canonical migration as a substitute for consolidation.

GitHub Pages cannot implement Cloudflare `_redirects`, `_headers`, or arbitrary server redirect rules from this repository. Permanent HTTP redirects are preferred if an actually controllable old host becomes available. A JavaScript redirect or meta refresh is not an HTTP 301/308. Do not introduce either silently; the current legacy compatibility scripts remain as they are.

### Future visitor redirects with recoverable backup

After Cloudflare production passes live verification, prefer a separately reviewed GitHub-only redirect build. Preserve the repository, the existing Pages workflow and all current route mappings. Serve small redirect entries that send visitors to the equivalent official URL, with a visible fallback link and a static fallback for disabled JavaScript; validate how any chosen meta refresh is interpreted. Update client and initial-head canonical behavior together. Do not change the Cloudflare production or preview builders to redirect.

Map both `/en/` and explicit `/ar/` aliases to the correct official language. Preserve meaningful query parameters and fragments with URL APIs; apply the existing `?lang=` compatibility rules rather than copying language parameters into canonical URLs. Map five legacy service redirects directly to their existing replacement pages. Never use a catch-all homepage redirect for missing content. No redirect files or scripts are added by this task.

Until that follow-up is approved, GitHub still self-canonicalizes and therefore presents a real duplicate-authority risk once official production is indexable. The interim option is an approved GitHub SEO-only canonical migration while leaving the full site usable. Canonicals remain hints; they are not proof that duplicate indexing has ended. Check Google-selected canonicals rather than declaring migration complete from HTML alone. Do not use robots disallow to hide old pages from canonical/redirect discovery.

Before switching Pages to redirects, retain an immutable source SHA for the last working full GitHub build and a recoverable build artifact outside the redirect publication, with checksum, locked dependencies and supported runtime. Git history preserves the full application; do not delete it, rewrite main history, alter `pre-react-v2`, or rely on an expiring CI artifact as the only backup. The known preparation baseline is `2cbf2cb7038eb1da7b86b6a313a8ff6b975b9ef9`; the finalized migration commit also preserves the full GitHub builder and does not add redirects.

Fallback procedure, requiring separate publication approval:

1. Freeze/drain Cloudflare automatic deployment before changing remote main, so a backup publication cannot inadvertently replace the official Worker.
2. In an isolated checkout, recover the recorded full-site source and locked dependencies. Run `npm ci`, `npm ci --prefix khatwa`, then `npm --prefix khatwa run build:github`; validate all 63 entries under `/Khatwa-Designs-Main/` and both languages.
3. If a future Pages-only redirect commit exists, revert only that Pages redirect policy through a new reviewed commit. Keep the correct Cloudflare production-domain implementation. The existing Pages workflow can publish the restored GitHub build from main or via its approved manual dispatch; no workflow replacement is needed. Do not dispatch a redirect-producing main build and expect it to restore full content.
4. Verify the GitHub deployment and record its artifact and source SHA. Keep official-domain canonical authority during a temporary diagnostic fallback; choose an explicit backup noindex or continued cross-canonical policy for a public full-site backup so restoration does not silently recreate two independent authorities. A prolonged authority change requires its own SEO decision and approval.
5. Re-establish the approved official-host release when healthy, then restore the reviewed GitHub redirect policy. Do not remove the repository or repoint DNS as an automatic fallback.

Proposed mapping for a later approved migration:

| Old path under `https://m-elmaghawry.github.io/Khatwa-Designs-Main` | Official destination |
| --- | --- |
| `/` or `/index.html` | `https://khatwadesigns.com/` |
| `/en/` or `/en/index.html` | `https://khatwadesigns.com/en/` |
| `/about.html` | `https://khatwadesigns.com/about.html` |
| `/en/about.html` | `https://khatwadesigns.com/en/about.html` |
| `/ar/about.html` | `https://khatwadesigns.com/about.html` |
| `/logo-design.html` | `https://khatwadesigns.com/brand-identity.html` |
| `/en/logo-design.html` | `https://khatwadesigns.com/en/brand-identity.html` |

Extend from the existing route/redirect manifest; preserve language, meaningful query parameters and fragments in client compatibility logic. Avoid sending unrelated missing URLs to the homepage; keep genuine 404s. Existing `?lang=` normalization removes only that compatibility parameter, retaining form context and fragments.

## www to apex (proposal only)

Check that `www.khatwadesigns.com` resolves through the intended Cloudflare zone and has valid TLS before enabling a rule. Do not guess or change DNS here.

Read-only observation on 4 December 2026: a request to `https://www.khatwadesigns.com/en/about.html?ref=release-audit` could not resolve the hostname from the audit environment. No www redirect was therefore verified. Confirm authoritative DNS and TLS independently before implementing the proposal.

Finalization recheck: the apex nameservers are `kiki.ns.cloudflare.com` and `tate.ns.cloudflare.com`. Recursive queries for www A/AAAA and direct authoritative queries (A to kiki, CNAME to tate) returned DNS name does not exist. With no publicly resolvable www host, an ordinary HTTPS connection cannot establish www TLS readiness; certificate issuance/coverage is unverified, not confirmed invalid. After separate DNS approval, verify an appropriate proxied www record in the owned zone and a certificate covering www, then test HTTPS without bypassing certificate validation before activating the redirect.

Proposed Single Redirect match: `http.host eq "www.khatwadesigns.com"`. Dynamic target: `concat("https://khatwadesigns.com", http.request.uri.path)`. Status: `301`; preserve query string: enabled. Match only www so the apex cannot loop. Review existing HTTPS rules to avoid unnecessary chains. URL fragments are not sent to the server; confirm browser behavior separately.

Acceptance examples after approval:

| Input | Expected Location |
| --- | --- |
| `https://www.khatwadesigns.com/` | `https://khatwadesigns.com/` |
| `https://www.khatwadesigns.com/en/about.html?ref=partner` | `https://khatwadesigns.com/en/about.html?ref=partner` |
| `http://www.khatwadesigns.com/contact.html?service=brand` | `https://khatwadesigns.com/contact.html?service=brand` |

Verify HTTP status, path encoding, query preservation and loop absence. Test an unknown path: redirect it to the corresponding apex path and then return a genuine 404, rather than redirecting it to `/`.

## Google Search Console

1. Verify ownership of the official domain property and the existing GitHub Pages URL-prefix property. Preserve existing verification files or tags. Domain-property verification may require a separately authorized DNS operation.
2. Record old indexed URLs, traffic, submitted sitemaps and Google-selected canonicals before release.
3. After the official deployment passes live checks, submit `https://khatwadesigns.com/sitemap.xml`; inspect Arabic/English home, service and legal pages with URL Inspection. Check crawl access, rendered metadata, declared and selected canonicals, and request indexing for representative public pages.
4. Coordinate GitHub canonical updates and any approved old-host redirects. Update owned inbound links to the official domain. Monitor both properties for indexing, duplicate selection, crawl failures and traffic changes.
5. The Change of Address tool cannot move the project-level property `/Khatwa-Designs-Main/`: it only supports source properties at domain level. Do not migrate all of `m-elmaghawry.github.io` just to move this repository. Use URL mapping, canonical signals, sitemaps and any supported per-URL redirects instead.
6. Recheck until Google selects official URLs. Monitor for several weeks; indexing and signal transfer are not instantaneous. Keep approved old-host redirects long-term, preferably at least one year, without deleting unrelated GitHub Pages sites.

## Sources

- [Cloudflare static asset headers](https://developers.cloudflare.com/workers/static-assets/headers/)
- [Cloudflare workers.dev routing and access](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/)
- [Cloudflare www-to-apex redirects](https://developers.cloudflare.com/rules/url-forwarding/examples/redirect-www-to-root/)
- [Google canonical consolidation](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- [Google site migration guidance](https://developers.google.com/search/docs/crawling-indexing/site-move-with-url-changes)
- [Search Console Change of Address restrictions](https://support.google.com/webmasters/answer/9370220?hl=en)
