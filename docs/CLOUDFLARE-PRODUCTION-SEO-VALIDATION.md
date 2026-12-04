# Cloudflare production SEO validation

Validation date: 4 December 2026, Asia/Riyadh. Branch: `feat/cloudflare-production-domain`. Base: `2cbf2cb7038eb1da7b86b6a313a8ff6b975b9ef9`. Finalization is authorized to create a local commit only; its SHA is reported separately. These results describe local artifacts and local emulation; they do not certify a changed live deployment.

## Local workers.dev protection follow-up

Branch `fix/workers-dev-seo-protection`, based on approved remote source `4d06b80cfae98b22a100850b68ee472ae2b699f7`. Finalization is authorized to create the local commit `fix(seo): prevent workers.dev duplicate indexing`; its SHA is reported separately and available from the enclosing commit. No merge into main, push, upload, deployment, promotion, dashboard/DNS change, workflow change or tag modification is authorized. The historical migration results below remain a snapshot of that earlier release; its statement that production had no `_headers` file is superseded by the exact-host rule in this follow-up.

Changed files: `khatwa/scripts/build.mjs`, `khatwa/tests/deploy-build.test.mjs`, `khatwa/tests/production-release.test.mjs`, new integration audit `khatwa/scripts/check-worker-hosts.mjs`, and the three existing migration/SEO documents. No application component, metadata generator, route/content catalog, Vite base, Wrangler configuration, dependency, asset or GitHub workflow changes.

Expected production headers: `noindex, nofollow` only on `khatwa-designs-main.melmekawy2020.workers.dev`; no X-Robots-Tag generated for `khatwadesigns.com`. Public-page HTML robots stays `index,follow`, intentional exclusions stay `noindex,follow`, and production robots/sitemap retain the official domain. Preview retains its existing global exclusion. Version/alias protection remains the Cloudflare platform's separate responsibility; the exact-host rule intentionally does not broaden its match.

Validation used supported Node 24.15.0 and local Wrangler 4.169.0:

| Follow-up check | Result |
| --- | --- |
| Full production suite including all 15 SEO tests | 61 passed; zero failed/skipped |
| Preview regressions | 45 passed; zero failed; one production-artifact-only test skipped |
| GitHub regressions | 60 passed; zero failed; one production-artifact-only test skipped |
| Actual generated production `_headers` | Exact two-line absolute-host rule asserted by production regressions |
| Actual generated preview `_headers` | Existing global preview noindex policy asserted unchanged |
| Local Wrangler production hostname audit | 228 checks passed; exact workers.dev host has noindex/nofollow; apex and six nonmatching hosts have no rule-generated robots header |
| Local Wrangler preview hostname audit | 228 checks passed; global preview exclusion remains on every tested host |
| Routing/assets covered per hostname audit | All 63 entries on both primary hosts; 33 resources with MIME checks; three language homes, robots/sitemap, legacy entries and four missing paths returning 404; additional matching negatives |
| Production SEO | 25 unique public canonicals, 11 reciprocal bilingual pairs, expected schema/social/robots/sitemap and intentional utility exclusions all pass existing SEO tests |
| Content/file checks | 21 routes, 419 translation keys per locale; 27 public assets, 47 application files; passed |
| Artifact identity | All 102 pre-existing production artifact files are byte-identical to the approved local baseline; only `_headers` is added, making 103 files |
| Whitespace | `git diff --check` passed |

The new integration audit sends Host headers while connecting strictly to `127.0.0.1:4173`; it exercises the actual Wrangler static asset engine. There is no DNS change, hostfile edit or external request. Assertions cover response bytes and status as well as robots headers. The six nonmatching hosts include version/alias names, www, another subdomain, a suffix lookalike and another Worker hostname. Their lack of a local exact-rule match does not imply the Cloudflare platform will omit its separate version/preview noindex header.

Reproduce from repository root with the matching target built and local Wrangler running:

```powershell
# First terminal, from khatwa, after a production build:
# npx wrangler@4.169.0 dev --local --port 4173
# Second terminal, from repository root:
$env:DEPLOY_TARGET = 'cloudflare-production'
$env:KHATWA_PRODUCTION_VERIFIED = 'true'
try {
  node khatwa/scripts/check-worker-hosts.mjs
  if ($LASTEXITCODE -ne 0) { throw 'Hostname audit failed' }
} finally {
  Remove-Item Env:DEPLOY_TARGET,Env:KHATWA_PRODUCTION_VERIFIED -ErrorAction SilentlyContinue
}
```

Run the same script against a fresh preview build/emulator with `DEPLOY_TARGET=cloudflare-preview` (no production verification flag needed). Do not build concurrently into `dist`. The full matrix still restores GitHub at its end; this follow-up explicitly rebuilds production last for review.

Readiness: GO for the authorized local commit; no production activation is authorized. Version `611565d7-e1f4-48a8-b529-6381d8091b2d` is immutable and unchanged. A separately approved integration/push and fresh production upload are required. Validate the new version and aliases, authenticated active/rollback state, and actual apex/deployment-host responses before/after an approved promotion. Access is optional for privacy or endpoints lacking proven exclusion, rather than a prerequisite for this exact-host static-assets rule to work.

Owner-reported configuration at follow-up finalization: production branch `main`, root `khatwa`, Build command `npm run build:cloudflare-production`, Deploy command `npx wrangler versions upload`, Build variables `KHATWA_PRODUCTION_VERIFIED=true` and `NODE_VERSION=24.15.0`. These values were not independently verified through authenticated Cloudflare access. Unlike the historical preview-command sequence below, a future main push under these reported settings should upload a production-target version without promoting active traffic. Build variables must be set in Builds, not only runtime bindings.

GitHub Pages automatic publication on main push is explicitly approved. Its workflow and build behavior are unchanged. Before a separately authorized main integration/push, fetch and recheck remote main, confirm the saved upload-only command and that no queued/running or independent release process can bypass it, and retain the active rollback version. A failed build or successful upload must not be treated as activation. Local main and remote main remain at the approved base during this local-commit task.

Local commit preflight fetched origin/main and confirmed the same approved base and seven-file scope. The full production suite passed again (61 passed, zero failed/skipped); all 102 baseline artifact checksums, the exact generated header file, 25 official sitemap URLs and 11 bilingual pairs were rechecked. Source implementing the hostname policy has not changed since the 228-check production and preview Wrangler audits. Credential-pattern and whitespace checks passed; no generated artifacts, dependencies, secrets or unrelated files are staged for this commit.

Rollback implication: reverting to the older `611565d7` production candidate removes this deployment-host rule while retaining its older production metadata. An older preview artifact restores blanket noindex on the apex. Record a newly validated protected version for future rollback and recheck both hosts; no rollback or remote operation is executed by this work.

## Build and regression results

Runtime: Node 24.15.0, satisfying the repository's engines. Installed dependencies/lockfiles were retained. Local Workers emulator: Wrangler 4.169.0. Browser: Chrome via the playwright-cli skill, viewports 390 and 1440 pixels wide, Arabic and English, reduced motion. No actual form submissions or emails.

| Check | Result |
| --- | --- |
| Full GitHub suite, including all 15 SEO tests | 60 passed, 0 failed; 1 production-artifact-only test intentionally skipped |
| Preview suite | 45 passed, 0 failed; 1 production-artifact-only test intentionally skipped; the 15 indexability-only SEO tests are replaced by preview exclusion assertions |
| Full production suite, including all 15 SEO tests | 61 passed, 0 failed, 0 skipped |
| Builds | GitHub, preview and verified production succeeded; matrix restores GitHub; a final explicit production build leaves production in `khatwa/dist` |
| Content integrity | 21 published routes, 419 translation keys per locale; passed |
| File and asset audit | 27 public assets, 47 application files; no missing imports, assets or orphan modules |
| GitHub desktop/mobile browser audit | 23 scenarios, 51 distinct local response URLs; no failures, JavaScript errors or failed local assets |
| Preview desktop/mobile browser audit through Wrangler | 23 scenarios, 52 distinct local response URLs; no failures, JavaScript errors or failed local assets |
| Production desktop/mobile browser audit through Wrangler | 23 scenarios, 52 distinct local response URLs; no failures, JavaScript errors or failed local assets |
| Wrangler preview HTTP audit | 102 checks plus robots status/header checks passed; global noindex header confirmed |
| Wrangler production HTTP audit | 102 checks plus robots status/header checks passed; X-Robots-Tag absent on all 63 HTML responses and robots |
| Production exhaustive canonical/compatibility browser audit | 44 cases passed; zero failures or JavaScript errors; external requests blocked |
| Diff whitespace check | Passed |

The Workers HTTP audit checks 63 exact HTML entries, three directory home rewrites, 32 resources with expected MIME types, and four missing paths returning 404. Static-serving tests also request all canonical URLs and the social image. Asset copying tests compare original image bytes; existing content and homepage hash regressions pass. Components, styles, content catalogs and assets have no source diff.

Initial sandbox attempts to fetch Git, launch local Wrangler and use the browser were blocked by environment permissions; the authorized retry succeeded. An early HTTP probe before Wrangler had started received connection refused; both final emulator audits subsequently passed. These environment/setup failures were not treated as passing application checks.

## Local commit pre-flight

Finalization fetched `origin/main` again: it remains `2cbf2cb7038eb1da7b86b6a313a8ff6b975b9ef9`, equal to local main and the development branch's pre-commit base. No application or test source changed after the preceding validation; only release documentation was expanded during finalization. The full production suite was nevertheless rerun under Node 24.15.0: 61 passed, zero failed/skipped. Content/file audits passed again, and every file in the 102-file production artifact matched the retained SHA-256 manifest. The earlier GitHub/preview matrix and browser/Workers results above remain applicable; they were not rerun merely for documentation edits.

The reviewed scope is exactly the 13 files listed in the migration document. No build output, dependencies, lockfiles, environment files, secrets, route/content assets, production workflows, Vite configuration or Wrangler configuration are included. The existing backup tag `pre-react-v2` remains at `07e7f5b062eb4bd6ef73f50fb205bb4b1aad3f97`. Local commit message: `fix(deploy): enable verified Khatwa production domain`. The actual SHA is available in the enclosing commit and final release report; nothing is pushed.

## Production artifact acceptance

| Requirement | Verified local outcome |
| --- | --- |
| Official origin | `https://khatwadesigns.com`, root base `/` |
| Production opt-in | Guard rejects absent, false or malformed verification values before changing `dist` |
| Blanket noindex | No generated `_headers`; local Wrangler confirms absent X-Robots-Tag |
| Intended public pages | `index,follow`; 25 unique canonical sitemap URLs |
| Intentional exclusions | Legacy redirects, 404, thank-you/results and Arabic English-only-legal wrappers retain `noindex,follow` |
| Robots | `User-agent: *`, `Allow: /`, official sitemap URL; no crawl disallow |
| Sitemap | Well-formed XML, exactly 25 unique official-origin canonicals, matching the eligible route set |
| Hreflang | 11 reciprocal Arabic/English pairs; x-default selects Arabic; no false Arabic alternatives on three English-only legal pages |
| Structured data | Generated HTML contains parsable Organization/WebSite graphs; BreadcrumbList and Service where appropriate; identity URLs use official origin; excluded entries omit schema |
| Open Graph | Official `og:url`, localized titles/descriptions/locales, correct official social image URLs |
| Twitter | `summary_large_image`, localized metadata, official image URL |
| Social image | `https://khatwadesigns.com/images/khatwa-sharing-v1.webp`; 866 x 455 WebP, copied byte-for-byte |
| Runtime metadata | Shared metadata and browser checks confirm official canonicals survive hydration and locale navigation |
| Retired hostname | No `khatwa-designs.com` in any of the 63 production HTML files; focused origin assertions prevent restoring it |
| Routes and redirects | All 63 HTML entries remain; `/`, `/ar/`, `/en/` work; legacy language/query/hash compatibility checks pass |
| Missing paths | Four missing HTML/JS/CSS/image requests return 404 through local Wrangler |

The sitemap has 11 Arabic public URLs and 14 English public URLs. The difference consists of three English-only legal pages, not missing translations. `/ar/` aliases remain supported but canonicalize to root Arabic URLs; they do not add sitemap entries.

## Target isolation

| Target | Runtime base | Canonical authority | Indexability / sitemap |
| --- | --- | --- | --- |
| GitHub | `/Khatwa-Designs-Main/` | Existing GitHub Pages origin and project base | Existing public pages indexable; 25 URLs |
| Preview | `/` | Existing GitHub canonical policy | All entries noindex; global HTTP header; robots disallow; zero sitemap entries; no hreflang/schema |
| Production | `/` | Official apex | 25 public canonicals; intended utility exclusions; no blanket HTTP restriction |

No global production environment flag, default-target change, GitHub workflow edit, Vite routing change or Wrangler host-access change was made. Production verification is scoped to local child processes. The final `dist` is explicitly production even though the matrix itself restores GitHub for historical compatibility.

## Artifact identity

Final production artifact: 102 files, including 63 HTML entries. Main JavaScript: `assets/index-DIA2hn5L.js`; CSS: `assets/index-eKxucgsm.css`. CSS, motion and content bundle names match the existing target builds.

A per-file SHA-256 manifest is retained locally at `.local-backup/cloudflare-production-artifact.sha256` (ignored, not committed). Manifest SHA-256:

```text
a3a9db4ef0a7e3e30bb5bf271f98e69e2695132a1f45bcad356fb309c0aa5859
```

Rebuilding may change bundle hashes with different toolchains. Review the exact approved commit, supported runtime, locked dependencies and regenerated validation evidence before release; a local checksum is not a deployed version identifier.

## Current live evidence and limits

The prior read-only audit observed preview policy on all 63 official-domain entries: noindex headers, crawl disallow, empty sitemap, GitHub canonicals, missing hreflang/schema. This work does not alter those live responses.

Additional read-only checks on 4 December 2026 confirmed:

- Official social image responds HTTP 200 with `Content-Type: image/webp`; it still carries the live preview noindex header. A production image response without that header remains a post-release check.
- The production workers.dev deployment URL responds HTTP 200 with the preview noindex header. Its access remains enabled. A production artifact would be indexable there unless a host-specific exclusion or Access policy is approved.
- The www hostname did not resolve from the audit environment. No apex redirect, DNS record or TLS coverage for www was verified or changed.

No authenticated Cloudflare dashboard, active-version allocation, Google indexing state, Search Console ownership, cache/transform rules or www zone settings were inspected. The latest GitHub-associated successful Cloudflare check reported version `0a8bf35d-d4cf-4811-8dbc-ff73dbc0343f`; that is not independent proof of the current active version.

## Release gates and recommendation

GO for local code/artifact review. NO-GO for an immediate production release: release actions are not authorized, and multi-host migration decisions remain external gates.

Before release, obtain separate authorization for push/merge, production build command and environment changes, and deployment. The local commit alone is authorized. Verify the active rollback version and dashboard configuration. Approve and validate workers.dev/version-host exclusions and coordinated GitHub SEO migration. Resolve and verify www DNS/TLS before its separately approved redirect. Run the post-release live checklist and Search Console steps in the companion documents.

Rollback can restore recorded traffic/settings, but the previous preview artifact restores noindex as well. See [release and rollback procedure](CLOUDFLARE-PRODUCTION-MIGRATION.md) and [host/migration plan](DOMAIN-MIGRATION-AND-REDIRECT-PLAN.md).
