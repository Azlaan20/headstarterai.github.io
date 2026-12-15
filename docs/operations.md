# Development, deployment and maintenance

## Local development

Requirements: Node 22 and npm. Python 3 with Playwright only for the end-to-end checks and asset generation.

```bash
npm ci
npm run dev        # live reload at http://localhost:4321/headstarterai.github.io/
npm test           # unit tests
npm run build      # dist/
```

## Where it is deployed

| Environment | URL | Source | Indexed |
| --- | --- | --- | --- |
| Production | https://azlaan20.github.io/headstarterai.github.io/ | `main` of `headstarterai.github.io`, built by the `Deploy site` workflow (GitHub Actions) | Yes |
| Preview | https://azlaan20.github.io/portfolio-preview/ | Built output pushed to `Azlaan20/portfolio-preview` | No (`noindex`, robots disallow) |
| Old Netlify site (2023) | separate Netlify project | Not connected to this repository | Should be retired, see `deployment-verification.md` |

Pushes to `main` deploy automatically; the workflow also runs weekly to refresh the GitHub snapshot. Work happens on branches and reaches `main` through pull requests.

### Refreshing the preview (for reviewing a branch before merging)

```bash
SITE_URL=https://azlaan20.github.io BASE_PATH=/portfolio-preview PUBLIC_PREVIEW=true npx astro build --outDir /tmp/preview
# copy /tmp/preview into a clone of portfolio-preview, add an empty .nojekyll, commit, push
```

### Rollback

1. Find the last good commit on `main` (Actions > Deploy site shows which commit each run deployed).
2. `git revert <bad commit>` (or the merge commit, with `-m 1`) and push to `main`; the workflow redeploys within about two minutes.
3. If the workflow itself is broken: Actions > Deploy site > pick the last successful run > **Re-run all jobs** redeploys that commit's build.
4. Never force-push `main` to roll back.

## Updating content

| Task | Edit |
| --- | --- |
| New role | Add an object to `roles` in `src/data/experience.ts` (newest first). Use the right `kind`. |
| New project | Add to `projects` in `src/data/projects.ts`; put images in `public/media/projects/<slug>/`. A page, a card, filter options and counts are generated automatically. |
| New certificate | Add to `credentials` in `src/data/content.ts`, with the issuer's verification URL if there is one. |
| New honour, education item, journey step | `src/data/content.ts` |
| Hide or pin a repository | `src/data/github-overrides.json` |
| Availability sentence, languages | `src/data/profile.ts` |
| Résumé PDF and social image | After a build, serve `dist` and run `npm run assets` (Python Playwright), then rebuild |

Before publishing any new document or image: check it for ID numbers, reference numbers, addresses, other people's faces and file metadata (`pikepdf` removes PDF metadata; images go through `convert -strip`).

## Checks before each release

```bash
npm test && npm run build
python3 tests/e2e.py      # links, console errors, overflow, axe, interactions
```
