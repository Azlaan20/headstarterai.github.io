# Deployment verification

Checked 15 December 2026 in a real browser (the build environment cannot reach github.io directly), after the December release and again after the history clean-up.

## GitHub Pages (production)

| Check | Result |
| --- | --- |
| Deployed commit | `ff4ac88` on `main` (December release, after the history clean-up), served by the `Deploy site` GitHub Actions workflow; the run succeeded |
| Home and nested routes (`/projects/fmcw-radar-pipeline/`, `/lab/kalman-tracker/` and others) | HTTP 200 |
| Unknown path | Custom 404 page |
| Canonical URL | `https://azlaan20.github.io/headstarterai.github.io/…` on every page checked |
| Robots | No `noindex`; `robots.txt` points to the sitemap |
| Sitemap | 41 URLs |
| Old site's `documents/*` and photo files | 404 (removed from the served site and from the branch history) |
| Cache | `max-age=600` (GitHub Pages default) |
| Weekly refresh | Scheduled; it had not run yet on the check date |
| Pages and workflow-permission settings | Not readable from this environment (API refused); check in repository Settings > Pages that the source is "GitHub Actions" |

Lighthouse could not run against production from here; local results on the same build are in `qa-report.md`.

## Preview

`https://azlaan20.github.io/portfolio-preview/` has `noindex` and a disallow-all `robots.txt`, so it does not compete with production in search results. It can be archived once you no longer need it.

## Old Netlify portfolio (2023)

`azlaan-ranjha-portfolio.netlify.app` was still serving the 2023 React portfolio. It is built from `Azlaan20/azlaanranjha.github.io` (private), which also holds your Werkstudent tracker; the tracker is not part of the Netlify build.

Retired on 15 December 2026 by PR #47 in that repository: a one-line `public/_redirects` file sends every address permanently (301) to this site. Verified on the deploy preview and on the live Netlify address after Netlify published `main@aa854e8`. The Netlify project itself was not deleted. To undo, revert the merge commit in that repository.

Deploy previews for pull requests were switched off in the Netlify project settings on 15 December 2026, so the open Dependabot pull requests no longer publish copies of the old site. Twelve older deploys (eleven pull-request previews and the September production deploy) remain reachable at their own deploy-specific addresses. They show the 2023 portfolio without contact details; deleting them is permanent and waits for the owner's decision. Netlify removes non-current deploys after 30 days except the latest deploy of each branch.

## Search engines

On 15 December 2026, Google returned no indexed pages for `site:azlaan20.github.io` and only the home page of the old Netlify address, which now redirects. No document from the old site is indexed. Registering the site in Google Search Console and submitting `sitemap-index.xml` would get the portfolio indexed faster; that needs the owner's Google account.
