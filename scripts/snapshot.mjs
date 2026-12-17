import { z } from 'zod';

const count = z.int().nonnegative();
const text = z.string().max(2048).nullable();
const date = z.iso.datetime();
const github = z.url({ protocol: /^https$/, hostname: /^github\.com$/ });
const repo = z.strictObject({
  name: z.string().regex(/^[\w.-]{1,100}$/),
  description: text, url: github, homepage: z.url({ protocol: /^https$/ }).nullable(),
  topics: z.array(z.string().max(100)).max(50), language: text,
  languages: z.record(z.string().max(128), count),
  stars: count, forks: count, fork: z.boolean(), archived: z.boolean(),
  created: date, pushed: date, size: count, commitsLastYear: count,
  featured: z.boolean(), note: text,
});

export const snapshotSchema = z.strictObject({
  fetchedAt: date,
  user: z.strictObject({
    login: z.string().regex(/^[a-z0-9-]+$/i), name: text, bio: text,
    publicRepos: count, followers: count, created: date, url: github,
  }),
  repos: z.array(repo).min(1).max(5000),
  commitWeeks: z.record(z.iso.date(), count),
  source: z.literal('GitHub REST API via scripts/fetch-github.mjs'),
}).refine(({ user, repos }) => user.url === 'https://github.com/' + user.login &&
  repos.every(r => r.url === user.url + '/' + r.name));

export function githubApi(url) {
  const target = new URL(url);
  if (target.origin !== 'https://api.github.com' || target.username || target.password)
    throw new Error('Unexpected API origin');
  return target;
}
