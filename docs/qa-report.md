# QA report

## December 2026 improvement pass (branch `portfolio-improvements`)

Run on 15 December 2026 against the production build served locally. Earlier sections below are the baseline from the first release of this site.

| Check | Baseline (main before the December release) | After |
| --- | --- | --- |
| `npm test` (Vitest) | 4 of 4 | 35 of 35 (numerics, CSV, content consistency incl. SIPGA, availability, sideslip value, FYP figures and authorship wording) |
| `astro check` | 4 type errors | 0 errors, 0 warnings |
| `npm audit` | 4 moderate | 0 |
| Pages, broken links, console errors, overflow at 390 px, axe violations | 41 / 0 / 0 / 0 / 0 | 41 / 0 / 0 / 0 / 0 (mobile pass with the CSP active) |
| Old URL `/research/astar-cardiac-mri/` | n/a | Redirects to `/research/astar-brain-age-mri/` |
| `?focus=biomedical` | n/a | "2 of 20 projects" |
| Holter case study | n/a | No FYP figures published (held back pending rights); 10-stage signal chain and 4 labelled results render |
| CSV export (Kalman, radar, filters, PID) | n/a | 84 / 8192 / 2048 / 4000 rows, parameters and seed in header lines |
| PID with kp=10, ki=300, saturation off | Plot filled with NaN | "Unstable" warning, no crash |
| Contact form when the EmailJS module fails to load once | Stuck: the failed import stayed cached | Second attempt loads and sends (API call intercepted in the test; no real email) |
| CV PDF | 2 pages | 2 pages, regenerated, metadata title only |

Lighthouse after the changes (median of 3 runs for home and Holter on mobile, 1 run elsewhere):

| Page | Form | Runs | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|---|
| contact | mobile | 1 | 100 | 100 | 100 | 100 | 1.65 s | 0.000 | 0 ms |
| experience | desktop | 1 | 100 | 100 | 100 | 100 | 0.40 s | 0.000 | 0 ms |
| experience | mobile | 1 | 100 | 100 | 100 | 100 | 1.65 s | 0.000 | 0 ms |
| github | mobile | 1 | 99 | 100 | 100 | 100 | 1.80 s | 0.000 | 0 ms |
| holter | desktop | 1 | 100 | 100 | 100 | 100 | 0.48 s | 0.000 | 0 ms |
| holter | mobile | 3 | 99 | 100 | 100 | 100 | 2.10 s | 0.000 | 0 ms |
| home | desktop | 1 | 100 | 100 | 100 | 100 | 0.55 s | 0.000 | 0 ms |
| home | mobile | 3 | 98 | 100 | 100 | 100 | 2.25 s | 0.000 | 0 ms |
| lab-radar | desktop | 1 | 100 | 100 | 100 | 100 | 0.48 s | 0.000 | 0 ms |
| lab-radar | mobile | 1 | 99 | 100 | 100 | 100 | 1.80 s | 0.000 | 78 ms |
| projects | desktop | 1 | 100 | 100 | 100 | 100 | 0.73 s | 0.000 | 0 ms |
| projects | mobile | 1 | 99 | 100 | 100 | 100 | 2.03 s | 0.000 | 0 ms |
| research-astar | mobile | 1 | 100 | 100 | 100 | 100 | 1.65 s | 0.000 | 0 ms |
| resume | mobile | 1 | 100 | 100 | 100 | 100 | 1.65 s | 0.000 | 0 ms |

Scores match the baseline below within run-to-run noise; the CSP and the extra home-page sections did not cost performance.

Screenshots before (`/tmp/screens` at the start of the pass) and after are in the deliverables package, at 1440, 820 and 390 px.

Live contact-form test (authorised, one message, 15 December 2026, production commit `ff4ac88`): empty submit blocked in the browser with no request to EmailJS; the filled form returned HTTP 200 from EmailJS and showed "Message sent"; the message arrived in the configured inbox within seconds with the subject, name, message text and test marker intact, and its `Reply-To` header was the visitor's address, so replying goes to the sender. Failure and retry were tested with the EmailJS API intercepted (no extra real email). Production Lighthouse could not be run from this environment.


Run on 15 December 2026 against the production build served locally (Playwright Chromium, Lighthouse 12, axe-core 4). Raw results: `tests/results/e2e.json`.

## Functional tests

| Check | Result |
| --- | --- |
| Pages in sitemap | 41, all HTTP 200 |
| Unknown URL | HTTP 404, custom page with recovery links |
| Broken internal links, images, scripts, PDFs | 0 |
| Console errors (desktop and mobile, every page) | 0 |
| Horizontal overflow at 390 px | 0 pages |
| Projects filter from URL (`?cat=Biomedical`) | "2 of 20 projects" |
| Projects search "kalman" | "3 of 20 projects" |
| Certificates, verifiable only | "14 of 23 certificates" |
| GitHub explorer, language Python | "4 of 12 repositories" |
| Journey: selecting the Singapore step highlights its pin | Yes |
| PID demo "Tuned PID" preset | 1.6 % overshoot |
| Radar demo default scene | 3 of 3 targets detected |
| First Tab key press | Focuses "Skip to content" |
| Contact form submitted empty | Shows "Fill in “Your name”." |
| Unit tests (FFT, Kalman accuracy, NEES consistency) | 4 of 4 pass (`npm test`) |
| Nested URL refresh | Every route is its own `index.html`, so reloading `/projects/patch-antenna/` works on GitHub Pages |
| Hero without WebGL or JavaScript | Build-time SVG of the same simulation stays visible |

Not tested automatically: a real EmailJS send (it would email the inbox). The form uses the same service, template and field names as the live site.

## Accessibility

axe-core with WCAG 2.0/2.1 A and AA plus best-practice rules on all 41 pages: **0 violations** after fixes. The first run flagged header contrast on the home page (measured against the page background behind the transparent header) and a role misuse in the GitHub timeline; both were fixed. Lighthouse accessibility is 100 on every audited page.

Manual checks: skip link; visible focus rings in both themes; landmarks and one `h1` per page; filters are labelled form fields with a live result count; canvases have text labels and each demo has a written explanation; moving content can be paused; `prefers-reduced-motion` stops hero and demo animation; the menu is a native modal `dialog`.

## Performance

Lighthouse with simulated throttling (mobile: slow 4G profile; desktop preset), one run per page:

| Page and device | Perf | A11y | Best practices | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- |
| about_desktop | 100 | 100 | 100 | 100 | 0.5 s | 0 ms | 0 |
| about_mobile | 99 | 100 | 100 | 100 | 1.8 s | 0 ms | 0 |
| case-antenna_desktop | 100 | 100 | 100 | 100 | 0.5 s | 0 ms | 0 |
| case-antenna_mobile | 97 | 100 | 100 | 100 | 2.5 s | 0 ms | 0 |
| case-radar_desktop | 100 | 100 | 100 | 100 | 0.5 s | 0 ms | 0 |
| case-radar_mobile | 99 | 100 | 100 | 100 | 2.0 s | 0 ms | 0 |
| certifications_desktop | 100 | 100 | 100 | 100 | 0.4 s | 0 ms | 0.008 |
| certifications_mobile | 100 | 100 | 100 | 100 | 1.5 s | 0 ms | 0.004 |
| contact_desktop | 100 | 100 | 100 | 100 | 0.4 s | 0 ms | 0.003 |
| contact_mobile | 100 | 100 | 100 | 100 | 1.7 s | 0 ms | 0 |
| experience_desktop | 100 | 100 | 100 | 100 | 0.4 s | 0 ms | 0 |
| experience_mobile | 100 | 100 | 100 | 100 | 1.7 s | 0 ms | 0 |
| github_desktop | 100 | 100 | 100 | 100 | 0.5 s | 0 ms | 0 |
| github_mobile | 99 | 100 | 100 | 100 | 1.8 s | 0 ms | 0 |
| home_desktop | 100 | 100 | 100 | 100 | 0.5 s | 0 ms | 0 |
| home_mobile | 98 | 100 | 100 | 100 | 2.3 s | 40 ms | 0 |
| journey_desktop | 100 | 100 | 100 | 100 | 0.6 s | 0 ms | 0 |
| journey_mobile | 99 | 100 | 100 | 100 | 2.0 s | 0 ms | 0 |
| lab-kalman_desktop | 100 | 100 | 100 | 100 | 0.4 s | 0 ms | 0 |
| lab-kalman_mobile | 99 | 100 | 100 | 100 | 2.0 s | 10 ms | 0 |
| lab-radar_desktop | 100 | 100 | 100 | 100 | 0.5 s | 0 ms | 0 |
| lab-radar_mobile | 99 | 100 | 100 | 100 | 2.0 s | 40 ms | 0 |
| projects_desktop | 100 | 100 | 100 | 100 | 0.7 s | 0 ms | 0 |
| projects_mobile | 98 | 100 | 100 | 100 | 2.3 s | 0 ms | 0 |
| resume_desktop | 100 | 100 | 100 | 100 | 0.4 s | 0 ms | 0 |
| resume_mobile | 99 | 100 | 100 | 100 | 1.8 s | 70 ms | 0 |
Targets were mobile performance ≥ 90, desktop ≥ 95, other categories ≥ 95, LCP ≤ 2.5 s and CLS ≤ 0.1: all met. These are lab numbers from a local server; field numbers on GitHub Pages depend on its CDN. INP cannot be measured in a lab run; the heaviest handler (the radar demo recomputing 128 × 64 FFTs and CFAR) runs in about 15 ms on the test machine.

What made the difference: Three.js loads only after the first interaction or about 3.5 s after load (home mobile performance went from 89 to 98), the font is subset and preloaded, and the journey map is simplified at build time (HTML from 198 KB to 78 KB).

## Security and privacy review

- No secrets in the repository or bundle. The EmailJS public key is meant to be public and can only send through the configured template. The GitHub sync reads `GITHUB_TOKEN` from the Actions environment and never writes it out.
- No analytics, no cookies, no third-party requests except EmailJS on the contact page, loaded when the visitor focuses the form.
- Contact form: required-field and email validation, maximum lengths, a hidden honeypot field, one message per minute per tab. EmailJS also offers server-side limits and reCAPTCHA in its dashboard if spam appears.
- PDFs were re-saved with document metadata removed. No transcripts, ID numbers, award reference numbers, stipend amounts, addresses, phone number or birthday are published.
- GitHub Pages cannot send custom security headers. A meta Content-Security-Policy was not added because Astro inlines small module scripts, so a strict policy would need per-script hashes (listed under limitations).

## Previous site compared with the redesign

| | Previous site | Redesign |
| --- | --- | --- |
| Structure | One page with anchors | 41 pages, 17 route types, sitemap |
| Projects | 3 featured | 20 case studies with evidence labels, filters and search, plus 17 archived exercises |
| Experience | Short list | Full history, time-axis chart, type labels |
| Interactive | Animated trace line, contact form | Live 3D Kalman filter hero, four lab simulations, journey map, explorers |
| GitHub | Link | Build-time explorer with activity, languages and timeline |
| Certificates | Folder of PDFs | Searchable gallery with issuer verification links; no raw letters |
| SEO | Basic meta tags | Per-page titles and descriptions, canonical URLs, Open Graph image, JSON-LD, sitemap, robots |
| Known error | Pose-estimation link pointed to the FM-transmitter report | Fixed |

Desktop, tablet and mobile full-page screenshots of every page are in the delivered `portfolio-screenshots.zip`.

## Decisions taken without asking

- Email address and phone are not shown anywhere, including the CV PDF; contact goes through the form and LinkedIn. Adding the email to the résumé is a one-line change.
- The warehouse job is on the Experience page (accurate record) but not on the résumé.
- CodSoft, CodeClause and Quantium are labelled "Training programme" and their exercises sit in an archive, not among the projects.
- The commit chart shows only public commits, and its caption says so.
- The preview lives in a separate public repository because GitHub Pages serves one site per repository.

## Outstanding limitations and open questions

1. Production runs the earlier Astro release; the December improvements are on branch `portfolio-improvements` until merged.
2. Private Holter repository: publish or keep private? The case study does not link it.
3. Three public forks are hidden on the site but still public on GitHub; deleting them is irreversible and left for approval.
4. The Holter case study now uses 19 figures from the defence slides; no photo of the fabricated PCB or enclosure exists in the documents.
5. The buck converter project has a description only. The original reports of the PIC18 and PicoBlaze projects were found on 28 December 2026, and both pages follow them now.
6. NUST honours, test scores and the NERC result rest on LinkedIn statements; no documents were checked.
7. The GitHub snapshot was taken through the browser because the build sandbox could not reach the user endpoints; the weekly workflow takes over after publication.
8. CSP is a meta tag (GitHub Pages cannot send headers), so `frame-ancestors` is not enforced. Lighthouse numbers are lab measurements, not field data.
