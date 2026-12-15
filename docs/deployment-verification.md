# Deployment verification

Checked 15 December 2026 in a real browser (the build environment cannot reach github.io directly).

## GitHub Pages (production)

| Check | Result |
| --- | --- |
| Deployed commit | `a01214d` on `main`, served by the `Deploy site` GitHub Actions workflow; every run on `main` succeeded |
| Home and nested routes (`/projects/fmcw-radar-pipeline/`, `/lab/kalman-tracker/` and others) | HTTP 200 |
| Unknown path | Custom 404 page |
| Canonical URL | `https://azlaan20.github.io/headstarterai.github.io/…` on every page checked |
| Robots | No `noindex`; `robots.txt` points to the sitemap |
| Sitemap | 41 URLs |
| Old site's `documents/*` files | 404 (removed from the served site) |
| Cache | `max-age=600` (GitHub Pages default) |
| Weekly refresh | Scheduled; it had not run yet on the check date |
| Pages and workflow-permission settings | Not readable from this environment (API refused); check in repository Settings > Pages that the source is "GitHub Actions" |

Lighthouse could not run against production from here; local results on the same build are in `qa-report.md`.

## Preview

`https://azlaan20.github.io/portfolio-preview/` has `noindex` and a disallow-all `robots.txt`, so it does not compete with production in search results. It can be archived once you no longer need it.

## Old Netlify portfolio (2023)

`azlaan-ranjha-portfolio.netlify.app` was still serving the 2023 React portfolio. It is built from `Azlaan20/azlaanranjha.github.io` (private), which also holds your Werkstudent tracker; the tracker is not part of the Netlify build.

Retired on 15 December 2026 by PR #47 in that repository: a one-line `public/_redirects` file sends every address permanently (301) to this site. Verified on the deploy preview and on the live Netlify address after Netlify published `main@aa854e8`. The Netlify project itself was not deleted. To undo, revert the merge commit in that repository.

Still in your hands: Netlify keeps building deploy previews for the 16 open Dependabot pull requests in that repository; closing them, or deleting the Netlify project, stops that.
