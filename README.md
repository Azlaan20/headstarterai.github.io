# Azlaan Ranjha · Engineering Portfolio

**Live site:** [azlaan20.github.io/headstarterai.github.io](https://azlaan20.github.io/headstarterai.github.io/)

Personal portfolio of Azlaan Ranjha, M.Sc. Electrical Engineering student at the University of Stuttgart, working on signal processing, state estimation and automotive sensing. The site presents projects, professional experience, research and interactive engineering demonstrations in a fast, accessible, multi-page format.

[![Deploy site](https://github.com/Azlaan20/headstarterai.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/Azlaan20/headstarterai.github.io/actions/workflows/deploy.yml)

---

## Highlights

- **Live Kalman filter hero.** A Three.js scene tracks a vehicle on a 3D circuit from noisy measurements in real time, with a static fallback for browsers without WebGL.
- **20 project case studies.** Each states the problem, system design, method, verified results and limitations, and is labelled by the kind of evidence behind it.
- **Engineering lab.** Four browser simulations: Kalman tracking, an FMCW radar range-Doppler map with CA-CFAR, a biosignal filter bench and PID control of a DC motor.
- **GitHub explorer.** Repository data, languages and commit activity are fetched from the GitHub API at build time and refreshed weekly.
- **Complete professional record.** Experience, education, research, certifications with issuer verification links, achievements, leadership and a printable résumé.

## Quality

| Area | Result |
| --- | --- |
| Lighthouse (mobile / desktop) | Performance 97–100 / 100; accessibility, best practices and SEO 100 |
| Accessibility | 0 axe-core violations (WCAG 2.1 AA) across all 41 pages |
| Links and errors | 0 broken links, 0 console errors |
| Privacy | No analytics, no cookies, no tracking |

## Technology

| Layer | Tools |
| --- | --- |
| Framework | [Astro](https://astro.build) (static, multi-page), TypeScript |
| Graphics | Three.js, Canvas 2D, SVG; d3-geo for the build-time journey map |
| Testing | Vitest (unit), Playwright with axe-core (end-to-end and accessibility), Lighthouse |
| Hosting | GitHub Pages, deployed by GitHub Actions |

## Getting started

Requires Node.js 22.

```bash
npm ci            # install dependencies
npm run dev       # start the dev server at http://localhost:4321/headstarterai.github.io/
npm test          # run unit tests
npm run build     # build the static site into dist/
```

## Project structure

```
src/
  data/        Content: profile, experience, projects, credentials, GitHub snapshot
  pages/       One file per route, including dynamic project, research and lab pages
  components/  Hero, page header, project card, pipeline diagram
  scripts/     Hero simulation and lab demos
  lib/         Shared simulation code (Kalman filter, FFT) and URL helpers
  styles/      Design tokens and global styles
public/        Images, report PDFs, résumé, favicon
scripts/       GitHub sync and asset generation
tests/         Unit and end-to-end tests
docs/          Design, architecture, content inventory, QA report, operations
```

## Updating content

All content lives in typed data files under `src/data/`. Adding an entry there creates the corresponding page, card, filters and counts automatically. See [`docs/operations.md`](docs/operations.md) for details.

## Deployment

Every push to `main` runs the [Deploy site](.github/workflows/deploy.yml) workflow, which refreshes the GitHub data, runs the tests, builds the site and publishes it to GitHub Pages. The workflow also runs weekly.

## Contact

[LinkedIn](https://www.linkedin.com/in/azlaan-ranjha) · [GitHub](https://github.com/Azlaan20) · [Contact form](https://azlaan20.github.io/headstarterai.github.io/contact/)

---

© 2026 Azlaan Ranjha. All rights reserved.
