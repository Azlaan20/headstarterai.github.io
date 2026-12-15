# Custom domain: recommendation (not purchased)

Current address: `https://azlaan20.github.io/headstarterai.github.io/`. It works, but the repository name "headstarterai" is a leftover from a 2024 fellowship and is the first thing a recruiter sees in the link.

| Option | Cost | Effort | Result | Risk |
| --- | --- | --- | --- | --- |
| A. Rename the repository to `Azlaan20.github.io` | Free | Rename in settings, change `BASE_PATH` to empty, rebuild | `https://azlaan20.github.io/` | The old path stops working (GitHub redirects repository URLs, not Pages URLs). Links on LinkedIn, the CV PDF and applications already sent would 404 unless a small redirect repository named `headstarterai.github.io` is kept |
| B. Own domain, for example `azlaanranjha.de` or `azlaanranjha.com` | About €5–15 a year at common registrars (.de is usually cheaper) | Buy, add a `CNAME` file, set DNS (four A records or one CNAME), enable "Enforce HTTPS" | `https://azlaanranjha.de/` | Must be renewed; a lapsed domain can be bought by someone else. A .de domain owned by a person in Germany links the name to a registrant record (DENIC does not publish private owners' details) |
| C. Keep the current address | Free | None | No change | None |

Recommendation: **B** if you are happy to pay and renew, because it survives a change of GitHub username and reads well on a CV; otherwise **A** with a redirect repository. Both need your decision. Nothing has been bought, renamed or changed.

Steps for B once you have bought the domain: add `public/CNAME` containing the domain; set `SITE_URL=https://<domain>` and `BASE_PATH=` in `.github/workflows/deploy.yml`; push; in repository Settings > Pages add the custom domain and tick Enforce HTTPS after the certificate is issued; verify the domain in your GitHub account settings (prevents takeover); update LinkedIn, GitHub profile and the CV.
