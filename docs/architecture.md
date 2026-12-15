# Architecture

## Stack and why

| Choice | Reason |
| --- | --- |
| Astro 7, static output | Real multi-page site with one HTML file per URL, which GitHub Pages serves directly (nested URLs survive a refresh). Ships zero JavaScript by default. |
| TypeScript data modules (`src/data`) | Content is typed and kept apart from layout; pages compute counts from data, so numbers on the site cannot drift from the lists. |
| Three.js (lazy island) | Only for the hero. Loaded after the page is interactive; a build-time SVG of the same simulation is the fallback without WebGL or JavaScript. |
| Vanilla TypeScript + Canvas 2D | Lab demos and plots. No chart library needed; each demo is one module loaded only on its page. |
| d3-geo + Natural Earth (world-atlas) at build time | Journey map rendered to inline SVG during the build: no map tiles, no third-party requests. |
| EmailJS (existing account) | Contact form without a backend. Loaded only when the visitor focuses the form. |
| GitHub Actions + Pages | Free hosting, scheduled data refresh, no paid services. |

## Routes

| Route | Content |
| --- | --- |
| `/` | Hero simulation, verified counts, discipline index, flagship projects, more projects, experience, research, lab, GitHub, call to action |
| `/about/` | Story, working style, languages, portrait |
| `/journey/` | Build-time map plus interactive timeline |
| `/experience/` | Time-axis chart and every role, labelled by type |
| `/education/` | Degrees, modules, tests |
| `/projects/` | 20 projects with search, area, technology, type, year filters and sorting (state kept in the URL), plus the guided-training archive |
| `/projects/[slug]/` | 20 case studies: metadata, problem, system diagram, method, results, caveats, figures, related projects |
| `/github/` | Repository explorer from the build-time snapshot: stats, weekly commits, languages, timeline, searchable list |
| `/research/`, `/research/[slug]/` | Preprint and research attachment; table of eight published reports |
| `/lab/`, `/lab/[slug]/` | Four interactive simulations |
| `/expertise/` | Skills grouped by area, each linked to where it was used |
| `/certifications/` | 23 credentials, searchable, filterable, verification links |
| `/achievements/` | Honours and the publication |
| `/leadership/` | Teams, elected and organising roles, volunteering |
| `/resume/` | Printable résumé and generated PDF |
| `/contact/` | Form with validation, honeypot and rate limiting |
| `/404` | Recovery links |

41 HTML pages in total, plus `sitemap-index.xml`, `robots.txt`, favicon and Open Graph image.

## Data flow

```
src/data/*.ts ─┐
github.json ───┼─> Astro pages ─> dist/*.html ─> GitHub Pages
public/media ──┘        │
                        └─ islands: hero.ts (three), lab/*.ts, filter scripts
scripts/fetch-github.mjs ─(weekly, GITHUB_TOKEN)─> src/data/github.json
scripts/make-assets.py ─(after build)─> public/media/site/og.jpg, public/documents/Azlaan_Ranjha_CV.pdf
```

## Base path

`SITE_URL` and `BASE_PATH` select the deployment target. Production builds with `/headstarterai.github.io`; the preview builds with `/portfolio-preview` and `PUBLIC_PREVIEW=true`, which adds `noindex` and a disallow-all `robots.txt`. Every internal link goes through `u()` in `src/lib/util.ts`, so the same source works for both.

## Bundle budget (production build)

| Asset | Size (gzip) | When loaded |
| --- | --- | --- |
| HTML per page | 5–25 KB | Always |
| CSS | ~7 KB | Always |
| Font (Archivo variable, subset) | 73 KB | Always, preloaded |
| Three.js + hero | ~132 KB | Home only, after interaction or idle |
| Lab demo module | 2–4 KB each | Its lab page only |
| EmailJS | ~10 KB | Contact page, on first focus |
