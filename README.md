# Azlaan Ranjha | Engineering Portfolio

[**Explore the portfolio**](https://azlaan20.github.io/headstarterai.github.io/) · [Projects](https://azlaan20.github.io/headstarterai.github.io/projects/) · [Engineering lab](https://azlaan20.github.io/headstarterai.github.io/lab/) · [Résumé](https://azlaan20.github.io/headstarterai.github.io/resume/) · [Contact](https://azlaan20.github.io/headstarterai.github.io/contact/)

[![Deploy site](https://github.com/Azlaan20/headstarterai.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/Azlaan20/headstarterai.github.io/actions/workflows/deploy.yml)

Source of my website. I study electrical engineering (M.Sc.) in Stuttgart and work on signal processing and state estimation.

## Three of the projects

| Project | Technical focus | Source |
| --- | --- | --- |
| FMCW MIMO radar pipeline | Range–Doppler processing, CFAR, TDM compensation, clustering and EKF tracking | [Repository](https://github.com/Azlaan20/fmcw-radar-pipeline) |
| Vehicle state and road-friction estimation | Nonlinear vehicle modelling, EKF/UKF, sensor fusion and uncertainty evaluation | [Repository](https://github.com/Azlaan20/vehicle-state-estimation) |
| Li-ion battery SOC estimation | HPPC identification, equivalent-circuit modelling and adaptive EKF | [Repository](https://github.com/Azlaan20/battery-soc-estimation) |

All three are tested in simulation and on public recordings made by others. None has run in a real radar, car or battery system. Each repository says how it was tested and what it missed.

The site has 26 projects in total, including team projects in hardware from my bachelor's degree. Each page says who did what.

## About this website

Static pages built with Astro. The moving curve on the home page is a real Kalman filter running in Three.js. The lab has four small simulations (PID, Kalman tracking, filters, radar) and replays of public recordings.

The simulations use made-up data and are meant for learning.

## Development

Requirements: Node.js 22 and npm.

```bash
npm ci
npm run dev
npm test
npm run build
npm run preview
```

The default development URL is `http://localhost:4321/headstarterai.github.io/`. The production build is written to `dist/`.

Additional commands:

| Command | Purpose |
| --- | --- |
| `npm run sync:github` | Validate the live public GitHub snapshot without writing it to disk. Set REFRESH_GITHUB=1 during build to render fresh data in memory. An optional GITHUB_TOKEN raises the rate limit. Offline builds use the checked-in fallback. |
| `npm run test:e2e` | Run Python-based browser checks; see the operations guide for prerequisites |
| `npm run assets` | Regenerate site assets using the Python asset script |

## Repository structure

```text
src/
  components/    Reusable Astro components
  data/          Typed profile, project and experience content
  layouts/       Shared page layout
  lib/           Numerical utilities and simulation primitives
  pages/         Static and generated routes
  scripts/       Interactive hero and laboratory implementations
  styles/        Global styles and design tokens
public/          Public images, reports and résumé
scripts/         Data refresh and asset generation
tests/           Numerical and browser tests
docs/            Architecture, design, content and operations
.github/         CI and deployment workflows
```

## Verification and deployment

The [December 15, 2026 QA report](docs/qa-report.md) records local production-build checks across 41 pages, including link integrity, browser errors, automated accessibility and Lighthouse audits. Reported mobile performance scores were 97–100 and desktop scores were 100 on audited pages. These are historical laboratory measurements, not guaranteed live-site or field performance. Actual contact-form delivery was not included in that test run. Automated accessibility checks do not establish full WCAG conformance.

The [deployment workflow](.github/workflows/deploy.yml) is configured to run on pushes to `main`, weekly and on demand. It refreshes repository data, runs unit tests, builds the site and publishes to GitHub Pages when Pages is configured to use GitHub Actions. Consult the [workflow history](https://github.com/Azlaan20/headstarterai.github.io/actions/workflows/deploy.yml) for deployment status.

## Documentation

- [Architecture](docs/architecture.md)
- [Design system](docs/design.md)
- [Content inventory](docs/content-inventory.md)
- [Coverage](docs/coverage.md)
- [Operations and maintenance](docs/operations.md)
- [QA report](docs/qa-report.md)

## Contact

[LinkedIn](https://www.linkedin.com/in/azlaan-ranjha) · [GitHub](https://github.com/Azlaan20) · [Portfolio contact page](https://azlaan20.github.io/headstarterai.github.io/contact/)

© 2026 Azlaan Ranjha. All rights reserved. Third-party dependencies and assets remain subject to their respective licences.
