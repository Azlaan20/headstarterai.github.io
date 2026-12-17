import { expect, it } from 'vitest';
import { githubApi, snapshotSchema } from '../scripts/snapshot.mjs';
import existing from '../src/data/github.json';
import { pidMetrics } from '../src/lib/pid';

const snapshot = { ...existing, source: 'GitHub REST API via scripts/fetch-github.mjs' };

it('accepts a known snapshot and rejects unsafe metadata', () => {
  expect(snapshotSchema.parse(snapshot).repos.length).toBeGreaterThan(0);
  for (const change of [{ homepage: 'javascript:alert(1)' }, { url: 'https://github.com/other/project' }, { stars: -1 }]) {
    expect(snapshotSchema.safeParse({ ...snapshot, repos: [{ ...snapshot.repos[0], ...change }] }).success).toBe(false);
  }
  expect(() => githubApi('https://api.github.com.example.org/')).toThrow();
  expect(githubApi('https://api.github.com/users/Azlaan20').hostname).toBe('api.github.com');
});

it('reports unsettled and settled responses separately', () => {
  const metrics = (values: number[]) => pidMetrics({
    th: Float64Array.from(values), t: new Float64Array(3), u: new Float64Array(3), diverged: false,
  }, 1, 1);
  expect(metrics([0, 0, 1]).settleS).toBeNull();
  expect(metrics([0, 1, 1]).settleS).toBe(1);
});
