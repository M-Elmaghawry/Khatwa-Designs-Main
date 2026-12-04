# Cloudflare production release preparation

Prepared and finalized for an authorized local commit on 4 December 2026, Asia/Riyadh, on `feat/cloudflare-production-domain`, based on freshly fetched `origin/main` commit `2cbf2cb7038eb1da7b86b6a313a8ff6b975b9ef9`. The working tree was clean before branch creation. Read this document at the local commit identified by `git log -1`; its own SHA is reported separately to avoid a self-referencing commit. No push, merge, deployment, DNS change, dashboard change, workflow change or backup-tag update is authorized or performed during finalization.

## Root cause and correction

Local follow-up: branch `fix/workers-dev-seo-protection` adds a production-only exact workers.dev hostname rule to generated `_headers`. It supersedes the earlier no-headers-file assumption without changing public apex SEO, preview policy or GitHub behavior. See the host policy in [DOMAIN-MIGRATION-AND-REDIRECT-PLAN.md](DOMAIN-MIGRATION-AND-REDIRECT-PLAN.md) and the follow-up validation section. Local commit finalization is authorized; remote integration/publication and a new immutable Worker version require separate approval. The existing `611565d7` upload is unchanged.

The official custom domain was serving `cloudflare-preview`. That target intentionally blocks crawling, sets noindex in HTML and HTTP headers, removes language alternates and structured data, emits an empty sitemap, and points SEO to GitHub Pages. Its root paths and assets were already correct.

The existing production target incorrectly used the hyphenated hostname `khatwa-designs.com`. This branch corrects only that target's origin to `https://khatwadesigns.com` and updates the operational guard message. The production script already existed; no additional build script is needed. The verification guard remains mandatory. Default builds remain GitHub builds, and preview behavior remains unchanged.

## Exact tracked files changed

| File | Change |
| --- | --- |
| `khatwa/src/lib/deploy-target.js` | Correct official production origin and ownership/DNS/HTTPS guard message |
| `khatwa/tests/deploy-target.test.mjs` | Assert official production origin while retaining guard, default and preview checks |
| `khatwa/tests/social-preview.test.mjs` | Assert official production social-image origin; preserve GitHub and preview expectations |
| `khatwa/tests/production-release.test.mjs` | Add guarded target and generated-production regression checks covering official URLs, retired hostname exclusion, robots, sitemap, schema and intentional noindex |
| `khatwa/tests/seo.test.mjs` | Exercise the target-adjusted built URL normalizer instead of the GitHub-only source copy |
| `khatwa/scripts/test-deploy.mjs` | Include production build and full tests in the matrix; verification flag is scoped to production child processes; restore GitHub artifact at matrix end |
| `khatwa/scripts/check-worker.mjs` | Validate local Workers headers for either Cloudflare target |
| `khatwa/scripts/deploy-browser-audit.cjs` | Support all three targets and check expected schema, language alternatives and robots |
| `khatwa/scripts/seo-browser-audit.cjs` | Support either indexable target's homepage and reject preview as an SEO-indexability test input |
| `docs/CLOUDFLARE-STATIC-ASSETS.md` | Correct the production hostname and label historical preview instructions |
| `docs/CLOUDFLARE-PRODUCTION-MIGRATION.md` | This release procedure |
| `docs/CLOUDFLARE-PRODUCTION-SEO-VALIDATION.md` | Validation evidence and external release gates |
| `docs/DOMAIN-MIGRATION-AND-REDIRECT-PLAN.md` | Host policies, GitHub coexistence, www redirect proposal and Search Console migration |

Content, JSX components, CSS, images, route catalog, compatibility redirects, lockfiles, package scripts, Vite and Wrangler configuration remain unchanged. Builds regenerate ignored `khatwa/dist` and `khatwa/.ssr`; these are local artifacts. Local tool logs/screenshots live in ignored `.local-backup` / `.playwright-cli` directories.

## Target configuration

| Target | Build command from `khatwa` | Runtime base | SEO base | Public sitemap |
| --- | --- | --- | --- | --- |
| GitHub (default) | `npm run build:github` or `npm run build` | `/Khatwa-Designs-Main/` | `https://m-elmaghawry.github.io/Khatwa-Designs-Main/` | 25 URLs; existing behavior preserved |
| Cloudflare preview | `npm run build:cloudflare-preview` | `/` | GitHub Pages base | 0 URLs; noindex/crawl-disallow policy |
| Cloudflare production | `npm run build:cloudflare-production` | `/` | `https://khatwadesigns.com/` | 25 URLs; public canonical pages indexable |

For production only, `KHATWA_PRODUCTION_VERIFIED` must equal the literal string `true`. This is an operational acknowledgement, not automatic domain verification, and does not authorize deployment. Never put it in a shared `.env` or enable production as the global default. The target wrapper selects `DEPLOY_TARGET` explicitly, so setting that environment variable alone does not convert the preview npm command into production.

## Reproduce local validation

Use a Node version satisfying `^22.22.2 || ^24.15.0 || >=26.0.0`; validation here used Node 24.15.0. On this Windows host use `npm.cmd` / `playwright-cli.cmd` when PowerShell blocks `.ps1` wrappers. No application dependencies or lockfiles were changed to obtain the supported runtime.

From the repository root:

```powershell
npm.cmd --prefix khatwa run test:deploy
npm.cmd run content:check
npm.cmd run audit:files
git diff --check
```

The matrix builds/tests GitHub, preview and production sequentially, then restores GitHub `dist`. Do not run builds concurrently against the shared output.

Build the final production artifact with process-scoped verification:

```powershell
$env:KHATWA_PRODUCTION_VERIFIED = 'true'
try {
  npm.cmd --prefix khatwa run build:cloudflare-production
  if ($LASTEXITCODE -ne 0) { throw 'Production build failed' }
} finally {
  Remove-Item Env:KHATWA_PRODUCTION_VERIFIED -ErrorAction SilentlyContinue
}
```

For local HTTP emulation only, run Wrangler 4.169.0 with `dev --local --port 4173 --config khatwa/wrangler.jsonc`. Do not run `deploy`. With the matching `DEPLOY_TARGET=cloudflare-production` and process-scoped verification flag, `node khatwa/scripts/check-worker.mjs` checks all entries, directory rewrites, assets, missing paths and headers. The simple Node preview server does not emulate `_headers`; its results alone cannot establish Workers header behavior.

Open the matching local homepage in Playwright and run `khatwa/scripts/deploy-browser-audit.cjs`. For either indexable target also run `khatwa/scripts/seo-browser-audit.cjs`. Browser checks block actual EmailJS transmission; no form is sent.

## Expected production dashboard settings after separate approval

| Setting | Required value / action |
| --- | --- |
| Worker | Keep `khatwa-designs-main` |
| Production branch | Keep `main` |
| Root directory | Keep `khatwa` |
| Build command | Change to `npm run build:cloudflare-production` |
| Build environment | Set `KHATWA_PRODUCTION_VERIFIED=true` for production builds only |
| Build Node version | Supported version, e.g. 24.15.0 |
| Deploy command | Current / eventual automatic deployment: `npx wrangler deploy`; proposed first-release hold: `npx wrangler versions upload` after separate approval |
| Assets | Keep `./dist` in `wrangler.jsonc` |
| HTML and missing paths | Keep `html_handling: none`, `not_found_handling: 404-page`, and the three generated directory rewrites |
| Official custom domain | Keep `khatwadesigns.com`; verify existing ownership, TLS and Worker mapping |
| workers.dev and preview URLs | Keep current access during preparation; approve a host-specific exclusion or Access policy before production exposure |
| GitHub Actions | Keep existing workflow unchanged |

The dashboard settings were supplied by the user; this branch does not claim authenticated dashboard inspection. A live custom-domain response confirms reachability, not ownership verification or the exact active Worker version.

Set `KHATWA_PRODUCTION_VERIFIED=true` under **Settings > Build > Build variables and secrets**, not under runtime Variables and Secrets or Wrangler `vars`. The Node builder reads `process.env` before prerendering; setting a runtime binding cannot change generated static HTML or unlock the CI build. Set build variable `NODE_VERSION=24.15.0` for the validated runtime, or revalidate a different supported runtime. Keep secrets out of repository files and screenshots.

Preview caveat: Workers Builds uses its build command for non-production builds too; the separate Preview command runs after building. If this Worker shares the production build command/flag with preview branches, those branches will also produce production SEO. Inventory the actual preview model before changing anything. Approve either a separate preview Worker with `npm run build:cloudflare-preview`, or a separately tested branch-aware build selector before re-enabling automatic non-production preview builds. Do not change the application's default target or assume that `npx wrangler preview` makes production HTML noindex.

## Safe release order (not executed)

The safest proposed order is a deployment hold, then **A (build environment), C (reviewed source integration), B (production build command), D (candidate build, verification and explicit promotion)**. No step below is executed by local finalization.

1. Obtain separate approval for remote source publication, dashboard changes, host protection and release. Record active version, traffic allocation, CI settings and rollback access. The previous successful check reported version `0a8bf35d-d4cf-4811-8dbc-ff73dbc0343f`, build `66c30140-3ab0-49e4-820d-0e5b0b4abecc`; verify the actual active version independently.
2. Freeze pushes, deploy hooks, manual retries and other release writers. Drain or cancel queued/running builds and verify the active version is stable. A build that already started can retain the old deploy command; editing a setting does not make that in-flight build safe.
3. Under separate authorization, temporarily change the production Deploy command to `npx wrangler versions upload`. Confirm the save and that future builds upload a version without promoting it. Keep the old active version serving traffic. If this mode is unavailable for the actual Worker/toolchain, stop; the alternative is an approved disconnect of the Git build integration followed by a controlled manual upload/deployment from a fresh exact-SHA checkout. Do not improvise a no-op deploy command or change the production branch as a pause mechanism.
4. **A:** configure build-time `KHATWA_PRODUCTION_VERIFIED=true` and `NODE_VERSION=24.15.0`. Keep the build command temporarily at `npm run build:cloudflare-preview`. Setting the flag alone is safe for that explicit preview target. If any build is triggered while settings are saved, it must remain upload-only. Do not set runtime variables as a substitute.
5. Protect candidate/version and workers.dev hosts using the approved host plan. Inventory preview/monitoring dependencies before disabling any URL. Preserve preview noindex behavior with a separate preview Worker or a reviewed branch selector; pause non-production triggers only under separate approval while their policy is unresolved.
6. **C:** after remote-source approval, integrate the reviewed local commit into remote `main` through the agreed review process. Do not modify backup tags. Record the resulting exact remote SHA (a merge/squash SHA may differ from the local SHA) and compare its source tree against the reviewed migration. A main push will also trigger the unchanged GitHub Pages workflow. Cloudflare may upload a preview-target candidate at this point; never promote that intermediate candidate.
7. **B:** once remote `main` contains the correct origin, change the Build command to `npm run build:cloudflare-production`. Keep root `khatwa`, production branch `main` and the upload-only hold. Confirm the flag is a Build variable. Do not retry an old build pinned to pre-migration source, which still contains the wrong hyphenated origin.
8. **D, candidate:** start one build for the exact approved remote-main SHA. Confirm the actual source SHA, locked dependency installation, Node version and log line `Deploy target: cloudflare-production; base: /; SEO: https://khatwadesigns.com/; preview noindex: false`. Record its new Worker version ID. Reject preview-target uploads, unverified builds and candidates from any other source SHA. A failed build must not reach the upload command; verify Build/Deploy status and version identity rather than assuming it.
9. Validate the uploaded version at its protected version URL or an approved staging binding without promoting production. Check 63 entries, root/language homes, missing-path 404s, assets, 25 sitemap canonicals, 11 bilingual pairs, schema/social tags and absence of apex noindex. Candidate host exclusion may intentionally add noindex at that host; separately inspect the artifact/apex policy. Do not expose an unprotected version URL simply for testing.
10. After explicit deployment approval, promote only that recorded version to 100% through the dashboard or `wrangler versions deploy`. Avoid a preview/production traffic split because clients and crawlers could receive contradictory robots/canonical behavior during the migration. Verify the active version and official-domain responses immediately. Do not run a second unrelated `wrangler deploy` against whichever local `dist` is present.
11. After production verification, execute the separately approved GitHub visitor/canonical migration and www DNS/TLS/301 plan. Recheck all hosts for duplicate indexability. Submit the official sitemap and monitor Search Console. Purge cache only if needed and authorized.
12. Keep upload-only mode for explicit future promotions, or restore `npx wrangler deploy` only after separate approval for automatic deployments, with queues empty and the production command/flag verified. A later main push with the restored command deploys automatically. Record the final settings and release SHA/version together.

### Why an uncontrolled order is unsafe

| Intermediate state | Risk |
| --- | --- |
| Push main while current preview command and `wrangler deploy` remain | Automatically publishes another noindex preview artifact on the official domain |
| Set production command before build verification variable | Production guard fails the build |
| Set production command/flag against old main | Builds the wrong hyphenated canonical domain |
| Change deploy command while old jobs are still running | Old job may still deploy with its captured configuration |
| Leave shared preview branches using production build command | Produces indexable production metadata on preview URLs |

Settings edits themselves are not assumed to be deployment-free; the authenticated dashboard's save/retry behavior has not been inspected. The hold and exact-version checks contain unexpected triggers. The candidate-upload approach creates no intermediate active production release; any intermediate preview upload remains unpromoted.

Reference semantics: [Workers Builds configuration and variables](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/), [upload without automatic deployment](https://developers.cloudflare.com/workers/ci-cd/builds/#disconnecting-builds), [production and preview branch triggers](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/), [explicit version promotion](https://developers.cloudflare.com/workers/versions-and-deployments/gradual-deployments/), [build Node selection](https://developers.cloudflare.com/workers/ci-cd/builds/build-image/).

## Rollback

Before release, no live rollback is needed because nothing was deployed. Preserve the local commit. A future separately approved revert commit can reverse the migration without rewriting main, removing the repository or modifying backup tags. Rebuilding GitHub affects only ignored local output until explicitly published.

After an approved release, use the recorded active version to roll back traffic if functionality fails. Restore the recorded dashboard build command/flag if required, and coordinate separately changed host policies. Do not alter DNS or GitHub Actions to compensate for an application issue.

Freeze/drain automatic jobs first so a delayed deployment cannot overwrite the rollback. Prefer retaining the upload-only hold during diagnosis; restore automatic deployment settings only after verifying their source and target. If a candidate has not been promoted, abandon that candidate and leave active traffic unchanged.

The previous live artifact is a preview build: rolling back to it restores availability but also restores noindex, crawl disallow and GitHub canonicals. Treat that as a temporary SEO regression, not a successful indexing rollback. Prefer a previously validated official-domain production version when one exists. Recheck headers, metadata, routes and Search Console after any rollback; keep a record of the version and time.

## Decision

Local readiness is assessed in the validation report. Production release remains gated on separate authorization, active-version/dashboard verification, host-specific exclusion decisions and coordinated GitHub SEO migration. The current live preview behavior remains unchanged by this branch.
