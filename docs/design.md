# Design

## References reviewed

| Reference | What was taken | What was avoided |
| --- | --- | --- |
| Bruno Simon (folio 2019 and the 2025 rebuild, Awwwards Site of the Month) | A real-time 3D scene as the signature moment; making the scene respond to the visitor | A game that has to be learned before content is reachable; slow first load |
| Lusion, Active Theory | Restraint around one cinematic element; dark staging for WebGL | Long loaders, scroll hijacking |
| Awwwards portfolio and developer-award galleries (2026) | Large expressive type, generous negative space, a strong single colour idea | Decorative effects with no content behind them |
| Apple product pages | Facts presented as large numbers with plain captions | Marketing superlatives |
| Linear | Dense, quiet information design; precise spacing | Purple gradients and glass cards that now read as generic |
| Studio Freight, Codrops demos | Typographic hierarchy built from one family with width changes | Custom cursors and smooth-scroll libraries |
| Framer / Webflow showcase templates | Filterable project grids | Identical card kits for every section |
| Magic Portfolio, Singularity, Voidfolio, Portfolea templates | Section inventory common to engineering portfolios | Template look, progress-bar skills, logo clouds |

## Three concepts

1. **Lab notebook.** Off-white paper, grid lines, handwritten annotations. Strong fit for an engineer, but risked looking like a pastiche and gave no room for a meaningful 3D moment.
2. **Instrument panel.** Fully dark, oscilloscope green, HUD typography. Memorable, but tiring to read across 40 pages and close to the "neon on black" cliché.
3. **Signal to estimate (selected).** The visual language follows what Azlaan actually does: amber marks raw measurements, cobalt marks estimates and models. Dark "instrument bands" carry the interactive work (hero, flagship projects, lab), light "paper" pages carry reading. The hero is a live Kalman filter, so the signature 3D scene is also a demonstration of the core skill.

Concept 3 was chosen because the colour semantics carry meaning throughout: pipeline diagrams start amber and end cobalt, the hero shows measurements becoming an estimate, discipline bars and evidence dots reuse the same pair.

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| Graphite | `#16191D` / `#1F2328` / `#2A2F36` | Instrument bands, panels |
| Platinum | `#D9DDE1`, muted `#949EA8` | Text on dark |
| Paper | `#EEF1F3`, `#E3E8EC`, white `#FBFCFD` | Reading pages, cards |
| Ink | `#15181B`, secondary `#4A535C` | Text on light |
| Amber | `#F0A23B` (dark), `#8F5200` (light text) | Measurements, raw input, primary action on dark |
| Cobalt | `#6D8BFF` (dark), `#2C4BD1` (light) | Estimates, results, links and figures |

All text pairs meet WCAG AA (axe and Lighthouse report no contrast failures).

**Type.** Archivo variable (SIL OFL), self-hosted and subset to 73 KB. One family; personality comes from the width axis: headings run at 108–125 % width and heavy weight, body text at normal width. Fluid scale from 0.83 rem to 6.6 rem (`--step--1` … `--step-5`), tabular numerals everywhere so figures align.

**Layout.** 1240 px max width, left-aligned, asymmetric two-column sections (narrow explanation, wide evidence). Radius 4 px for small elements, 10 px for panels. No shadows; separation by 1 px lines.

**Evidence markers.** Each project card states its evidence: solid cobalt dot for code with reproducible figures, amber for a report with photos, hollow ring for description only. Experience entries are labelled Research, Industry, Student team, Software, Training programme or Other work.

## Motion

- One orchestrated moment: the hero simulation. It starts after the page is interactive (first interaction or about 3.5 s after load), pauses when off-screen or in a background tab, and has a Pause button.
- Cross-document View Transitions give a short fade between pages in supporting browsers.
- Lab demos animate only while running and respect `prefers-reduced-motion` (they open paused or show the final state).
- No scroll hijacking, no loaders, no entrance animations on every section.

## Things deliberately left out

Percentages and progress bars for skills, logo clouds, rotating planets, testimonials (there are no LinkedIn recommendations to quote), stock imagery, and generated photos.
