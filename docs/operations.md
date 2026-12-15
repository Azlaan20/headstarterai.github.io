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
| Preview | https://azlaan20.github.io/portfolio-preview/ | Built output pushed to `Azlaan20/portfolio-preview` (main) | No (`noindex`, robots disallow) |
| Production (current, unchanged) | https://azlaan20.github.io/headstarterai.github.io/ | Old static site on `main` of `headstarterai.github.io` | Yes |
| Source of the redesign | branch `redesign` of `headstarterai.github.io` | Astro project | n/a |

### Refreshing the preview

```bash
SITE_URL=https://azlaan20.github.io BASE_PATH=/portfolio-preview PUBLIC_PREVIEW=true npx astro build --outDir /tmp/preview
# copy /tmp/preview into a clone of portfolio-preview, add an empty .nojekyll, commit, push
```

### Publishing to production (only after approval)

1. Merge `redesign` into `main` of `headstarterai.github.io` (the old site stays in Git history).
2. In the repository settings, set **Pages > Source** to **GitHub Actions**.
3. The `Deploy site` workflow builds and publishes. It then runs weekly to refresh the GitHub snapshot.
4. Optionally archive or delete `portfolio-preview`.

Rollback: revert the merge commit on `main`, or set Pages back to "Deploy from a branch: main" on a commit of the old site.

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
