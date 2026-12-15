# Azlaan Ranjha: portfolio source

Multi-page portfolio built with [Astro](https://astro.build), TypeScript and Three.js. Every page is static HTML; JavaScript is only loaded for the interactive parts (hero simulation, lab demos, filters, contact form).

- Production (after approval): https://azlaan20.github.io/headstarterai.github.io/
- Preview: https://azlaan20.github.io/portfolio-preview/ (not indexed)

## Quick start

```bash
npm ci
npm run dev          # http://localhost:4321/headstarterai.github.io/
npm run build        # static site in dist/
npm test             # unit tests (Vitest)
```

End-to-end, link and accessibility checks need Python with Playwright:

```bash
npm run build
(cd .. && mkdir -p srv && ln -sfn "$PWD/site/dist" srv/headstarterai.github.io && cd srv && python3 -m http.server 4321) &
python3 tests/e2e.py            # writes tests/results/e2e.json
python3 scripts/make-assets.py  # regenerates og.jpg and the CV PDF from the built pages
```

## Where things live

| What | Where |
| --- | --- |
| Profile, roles, projects, credentials, journey | `src/data/*.ts` |
| GitHub snapshot and overrides | `src/data/github.json`, `src/data/github-overrides.json` |
| Pages (one file per route) | `src/pages/` |
| Hero simulation | `src/components/Hero.astro`, `src/scripts/hero.ts`, `src/lib/sim.ts` |
| Lab demos | `src/pages/lab/[slug].astro`, `src/scripts/lab/*.ts` |
| Design tokens | `src/styles/global.css` |
| Images, PDFs | `public/media/`, `public/documents/` |

Documentation: [`docs/`](docs/) covers design, architecture, content inventory and coverage, QA results, deployment and maintenance.
