import { githubApi, snapshotSchema } from './snapshot.mjs';
// Build-time GitHub sync.
// Fetches every public repository of the account (paginated), its languages and
// the account's recent public commits, then writes src/data/github.json.
// A token is optional: set GITHUB_TOKEN to raise the rate limit. It is only read
// from the environment and never written to the output.
// If the API is unreachable or rate-limited, the previous snapshot is kept so
// that builds never fail because of GitHub.
import { readFile, writeFile, rename } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const USER = process.env.GITHUB_USER || 'Azlaan20';
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, 'src/data/github.json');
const OVERRIDES = path.join(ROOT, 'src/data/github-overrides.json');
const API = 'https://api.github.com';

const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': `${USER}-portfolio-build`,
  'X-GitHub-Api-Version': '2022-11-28',
};
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function get(url) {
  const res = await fetch(githubApi(url), { headers, redirect: 'error' });
  if (res.status === 403 || res.status === 429) {
    const reset = res.headers.get('x-ratelimit-reset');
    throw new Error(`HTTP ${res.status} at ${url}: rate limited or forbidden (resets ${reset ? new Date(reset * 1000).toISOString() : 'unknown'})`);
  }
  if (!res.ok) throw new Error(`${res.status} for ${url}`);
  return { data: await res.json(), link: res.headers.get('link') || '' };
}

async function paginate(url) {
  const out = [];
  let next = url;
  while (next) {
    const { data, link } = await get(next);
    out.push(...data);
    const m = link.match(/<([^>]+)>;\s*rel="next"/);
    next = m ? m[1] : null;
  }
  return out;
}

async function main() {
  let overrides = { hidden: [], featured: [], notes: {}, contributions: [] };
  try { overrides = JSON.parse(await readFile(OVERRIDES, 'utf8')); } catch {}

  const user = (await get(`${API}/users/${USER}`)).data;
  const repos = await paginate(`${API}/users/${USER}/repos?per_page=100&type=owner&sort=pushed`);
  const since = new Date(Date.now() - 365 * 864e5).toISOString();

  const list = [];
  const weeks = {};
  for (const r of repos) {
    if (r.private || overrides.hidden.includes(r.name)) continue;
    const langs = (await get(r.languages_url)).data;
    let commits = [];
    if (!r.fork && r.size > 0) {
      try {
        commits = await paginate(`${API}/repos/${USER}/${r.name}/commits?per_page=100&since=${since}&author=${USER}`);
      } catch { commits = []; }
    }
    for (const c of commits) {
      const d = new Date(c.commit.author.date);
      const monday = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - ((d.getUTCDay() + 6) % 7)));
      const k = monday.toISOString().slice(0, 10);
      weeks[k] = (weeks[k] || 0) + 1;
    }
    list.push({
      name: r.name,
      description: overrides.descriptions?.[r.name] ?? r.description,
      url: r.html_url,
      homepage: r.homepage || null,
      topics: r.topics || [],
      language: r.language,
      languages: langs,
      stars: r.stargazers_count,
      forks: r.forks_count,
      fork: r.fork,
      archived: r.archived,
      created: r.created_at,
      pushed: r.pushed_at,
      size: r.size,
      commitsLastYear: commits.length,
      featured: overrides.featured.includes(r.name),
      note: overrides.notes[r.name] || null,
    });
  }

  const snapshot = {
    fetchedAt: new Date().toISOString(),
    user: {
      login: user.login,
      name: user.name,
      bio: user.bio,
      publicRepos: user.public_repos,
      followers: user.followers,
      created: user.created_at,
      url: user.html_url,
    },
    repos: list,
    commitWeeks: weeks,
  };
  // Never replace a good snapshot with an empty or malformed one.
  if (!Array.isArray(list) || list.length === 0) throw new Error('API returned no public repositories');
  for (const r of list) {
    if (!r.name || !r.url || Number.isNaN(Date.parse(r.pushed))) throw new Error(`Malformed repository record: ${r.name}`);
  }
  snapshot.source = 'GitHub REST API via scripts/fetch-github.mjs';
  const tmp = OUT + '.tmp';
  await writeFile(tmp, JSON.stringify(snapshotSchema.parse(snapshot), null, 2) + '\n');
  await rename(tmp, OUT); // atomic replace
  console.log(`github.json: ${list.length} repositories, ${Object.values(weeks).reduce((a, b) => a + b, 0)} commits in the last year`);
}

main().catch(async (err) => {
  try {
    await readFile(OUT, 'utf8');
    console.warn(`GitHub sync skipped (${err.message}); keeping the previous snapshot.`);
  } catch {
    console.error(`GitHub sync failed and no snapshot exists: ${err.message}`);
    process.exit(1);
  }
});
