import { describe, it, expect } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { projects } from '../src/data/projects';
import { roles } from '../src/data/experience';
import { research, reports, credentials, journey, places } from '../src/data/content';
import { pathways } from '../src/data/pathways';
import { profile } from '../src/data/profile';
import { demos, external } from '../src/data/lab';

const ym = /^\d{4}-(0[1-9]|1[0-2])$/;
const all = JSON.stringify({ projects, roles, research, profile });

describe('content consistency', () => {
  it('has unique project slugs and valid years', () => {
    const slugs = projects.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    projects.forEach((p) => expect(p.year).toBeGreaterThanOrEqual(2019));
  });
  it('has valid role dates in order', () => {
    roles.forEach((r) => {
      expect(r.start).toMatch(ym);
      if (r.end) { expect(r.end).toMatch(ym); expect(r.end >= r.start).toBe(true); }
    });
    expect(new Set(roles.map((r) => r.id)).size).toBe(roles.length);
  });
  it('pathways and demos only reference existing projects and roles', () => {
    pathways.forEach((p) => {
      p.projects.forEach((s) => expect(projects.some((x) => x.slug === s), `${p.slug} -> ${s}`).toBe(true));
      p.roles.forEach((id) => expect(roles.some((r) => r.id === id), `${p.slug} -> ${id}`).toBe(true));
    });
    demos.forEach((d) => expect(projects.some((p) => p.slug === d.related)).toBe(true));
    reports.forEach((r) => expect(projects.some((p) => p.slug === r.project)).toBe(true));
    journey.forEach((j) => expect(places.some((p) => p.id === j.place)).toBe(true));
  });
  it('every media item has a caption, alt text and an existing file', () => {
    projects.forEach((p) => {
      (p.media ?? []).forEach((m) => {
        expect(m.caption.length, `${p.slug}/${m.src}`).toBeGreaterThan(10);
        expect(m.alt.length, `${p.slug}/${m.src}`).toBeGreaterThan(10);
        expect(existsSync(`public/media/projects/${p.slug}/${m.src}`), `${p.slug}/${m.src}`).toBe(true);
      });
      if (p.cover) expect(existsSync(`public/media/projects/${p.slug}/${p.cover}`)).toBe(true);
    });
  });
  it('shows a picture for every project and says which ones are only drawings', () => {
    projects.forEach((p) => expect(p.media?.length && p.cover, p.slug).toBeTruthy());
    const drawn = projects.filter((p) => p.media!.some((m) => m.kind === 'diagram'));
    drawn.forEach((p) => p.media!.filter((m) => m.kind === 'diagram').forEach((m) => expect(m.caption, p.slug).toMatch(/[Dd]rawn/)));
  });
  it('links to local documents that exist', () => {
    const local = [...projects.flatMap((p) => (p.links ?? []).map((l) => l.href)), ...reports.map((r) => r.file)].filter((h) => h.startsWith('documents/'));
    local.forEach((h) => expect(existsSync(`public/${h}`), h).toBe(true));
  });
  it('describes the A*STAR research as brain-age estimation from MRI, never cardiac MRI', () => {
    const astar = JSON.stringify([roles.find((r) => r.id === 'astar'), research.find((r) => r.kind === 'Research attachment')]);
    expect(astar).toMatch(/brain[- ]age/i);
    expect(all).not.toMatch(/cardiac (magnetic resonance|MRI)/i);
  });
  it('states availability once, for Werkstudent and HiWi roles, without internships', () => {
    expect(profile.availability).toMatch(/Werkstudent/);
    expect(profile.availability).toMatch(/HiWi/);
    expect(profile.availability).toMatch(/20 hours/);
    expect(profile.availability).not.toMatch(/intern/i);
    const pages = readdirSync('src/pages', { recursive: true }).filter((f) => String(f).endsWith('.astro'));
    pages.forEach((f) => expect(readFileSync(`src/pages/${f}`, 'utf8'), String(f)).not.toMatch(/internship role/i));
  });
  it('labels every result of a simulation-only project as simulation', () => {
    projects.filter((p) => p.validation === 'Simulation only').forEach((p) => {
      expect(p.results?.length).toBeGreaterThan(0);
      p.results!.forEach((r) => expect(r.kind, `${p.slug}: ${r.value}`).toBe('Simulation'));
    });
    projects.filter((p) => p.flagship).forEach((p) => expect(p.validation).toBe('Simulation and public recordings'));
  });
  it('labels every flagship result as simulation or public recording, and shows both', () => {
    projects.filter((p) => p.flagship).forEach((p) => {
      p.results!.forEach((r) => expect(['Simulation', 'Public recordings'], `${p.slug}: ${r.value}`).toContain(r.kind));
      expect(p.results![0].kind, p.slug).toBe('Public recordings');
      expect(p.results!.some((r) => r.kind === 'Simulation'), p.slug).toBe(true);
    });
  });
  it('shows the missed limits of the flagship projects', () => {
    ['fmcw-radar-pipeline', 'vehicle-state-estimation', 'battery-soc-estimation'].forEach((s) =>
      expect(JSON.stringify(projects.find((p) => p.slug === s)!.results), s).toMatch(/missed/));
  });
  it('shows the limits of the embedded projects: nothing ran on real hardware, and one limit was missed', () => {
    const [line, dsp] = ['line-follower-firmware', 'embedded-dsp-engine'].map((s) => projects.find((p) => p.slug === s)!);
    expect(JSON.stringify(line.results)).toMatch(/Missed/);
    expect(line.team).toBeUndefined();
    expect(line.contribution).toMatch(/Laiba Jabbar and Muneeb Arshad/);
    [line, dsp].forEach((p) => {
      expect(p.contribution).toMatch(/AI-assisted programming tools/);
      expect(p.limitations![0]).toMatch(/emulated/);
      expect(p.results!.some((r) => r.kind === 'Measured')).toBe(false);
    });
    external.forEach((d) => expect(projects.some((p) => p.slug === d.related && p.links!.some((l) => l.href === d.href)), d.href).toBe(true));
  });
  it('keeps the preprint separate from the Holter prototype results', () => {
    const holter = projects.find((p) => p.slug === 'holter-monitor')!;
    expect(JSON.stringify(holter.results)).not.toMatch(/88/);
    expect(holter.team).toMatch(/Muhammad Saad Malik/);
  });
  it('uses the wet-section sideslip result from results.json (1.44 deg to 0.11 deg), not the dry value', () => {
    const vse = projects.find((p) => p.slug === 'vehicle-state-estimation')!;
    const wet = vse.results!.find((r) => /wet section/.test(r.label))!;
    expect(wet.value).toBe('1.44° → 0.11°');
    expect(wet.label).toMatch(/dry section: 0\.08°/);
  });
  it('publishes no final-year project figures and claims no individual FYP role or award', () => {
    const holter = projects.find((p) => p.slug === 'holter-monitor')!;
    expect(holter.media!.map((m) => m.kind)).toEqual(['diagram']);
    expect(readdirSync('public/media/projects/holter-monitor')).toEqual(['diagram.webp']);
    expect(JSON.stringify(holter)).not.toMatch(/gold medal|my focus/i);
  });
  it('states AI-assisted development once, on the CV page, and claims no solo authorship', () => {
    expect(readFileSync('src/pages/resume.astro', 'utf8').match(/AI-assisted programming tools/g)).toHaveLength(1);
    projects.filter((p) => p.flagship).forEach((p) => {
      expect(p.contribution).toMatch(/^Own project\./);
      expect(p.contribution).not.toMatch(/I designed and wrote/);
    });
  });
  it('does not claim that Azlaan trained or evaluated the A*STAR models', () => {
    const astar = JSON.stringify([roles.find((r) => r.id === 'astar'), research.find((r) => r.kind === 'Research attachment')]);
    expect(astar).not.toMatch(/\b(trained|training|evaluated)\b/i);
  });
  it('has credentials with dates', () => credentials.forEach((c) => expect(c.date).toMatch(ym)));
});
it('links the pose benchmark and distinguishes model output from accuracy', () => {
  const pose = projects.find(p => p.slug === 'pose-estimation')!;
  expect(pose.links?.some(link => link.href.endsWith('Computer_Vision_Project/blob/main/docs/COURSEWORK_2025.md#reproduce-the-cpu-benchmark'))).toBe(true);
  expect(pose.summary).toContain('without ground-truth accuracy labels');
});
it('identifies the live Clerk configuration and keeps the demo disclaimer', () => {
  const app = projects.find(p => p.slug === 'flashcard-saas')!;
  expect(app.summary).toContain('Clerk production authentication');
  expect(app.summary).toContain('Use sample notes only');
});
it('replays the radar recording that the tracking score belongs to', () => {
  const r = JSON.parse(readFileSync('public/data/replay-radar.json', 'utf8'));
  expect([r.recording, r.mota, r.mota_all, r.frames.length]).toEqual(['2019_04_30_pcms001', 0.636, 0.618, 449]);
  expect(r.source).toMatch(/CC BY 4\.0/);
  // a label counts as found only if a track lies within the gate
  for (const f of r.frames) for (const [, x, y, , found] of f.labels) if (found) {
    expect(Math.min(...f.tracks.map((t: number[]) => Math.hypot(t[1] - x, t[2] - y)))).toBeLessThanOrEqual(r.gate_m + 0.02);
  }
});
it('labels recorded replays and names the source of their data', () => {
  const recorded = demos.filter(d => 'recorded' in d);
  expect(recorded.map(d => d.slug)).toEqual(['battery-replay', 'vehicle-replay', 'radar-replay']);
  for (const d of recorded.filter(d => d.slug !== 'radar-replay')) {
    const { clips } = JSON.parse(readFileSync(`public/data/replay-${d.slug.split('-')[0]}.json`, 'utf8'));
    for (const c of clips) {
      for (const k of ['truth', 'estimate', 'sd', 'simple', 'extra']) expect(c[k].length).toBe(c.t.length);
      const start = d.slug === 'battery-replay' ? 10 : 0; // battery errors count after 10 minutes
      const errors = c.truth.map((v: number, i: number) => v - c.estimate[i]).filter((_: number, i: number) => c.t[i] >= start);
      const rms = Math.sqrt(errors.reduce((a: number, v: number) => a + v ** 2, 0) / errors.length);
      expect(Math.abs(rms - c.rmse)).toBeLessThan(0.05 * c.rmse + 0.02); // the stored curve matches the stated error
    }
  }
  const page = readFileSync('src/pages/lab/[slug].astro', 'utf8');
  expect(page).toContain('CC BY 4.0');
  expect(page).toContain('ODC-By 1.0');
});
