import { describe, it, expect } from 'vitest';
import { CVKalman, fft, rng } from '../src/lib/sim';

describe('fft', () => {
  it('puts a pure tone in the right bin', () => {
    const n = 64, k = 5;
    const re = new Float64Array(n), im = new Float64Array(n);
    for (let i = 0; i < n; i++) { re[i] = Math.cos((2 * Math.PI * k * i) / n); im[i] = Math.sin((2 * Math.PI * k * i) / n); }
    fft(re, im);
    const mag = Array.from(re, (r, i) => Math.hypot(r, im[i]));
    expect(mag.indexOf(Math.max(...mag))).toBe(k);
    expect(mag[k]).toBeCloseTo(n, 6);
  });
  it('matches Parseval', () => {
    const R = rng(2), n = 128;
    const re = Float64Array.from({ length: n }, () => R.normal()), im = new Float64Array(n);
    const e1 = re.reduce((a, v) => a + v * v, 0);
    fft(re, im);
    const e2 = re.reduce((a, v, i) => a + v * v + im[i] * im[i], 0) / n;
    expect(e2).toBeCloseTo(e1, 6);
  });
});

describe('CVKalman', () => {
  it('beats raw measurements on a constant-velocity target', () => {
    const R = rng(4), dt = 0.1, sigma = 1;
    const kf = new CVKalman(1, 0.01, sigma * sigma, [0]);
    let em = 0, ee = 0;
    for (let i = 0; i < 2000; i++) {
      const x = 2 * i * dt;
      kf.predict(dt);
      const z = x + sigma * R.normal();
      kf.update([z]);
      if (i > 200) { em += (z - x) ** 2; ee += (kf.pos(0) - x) ** 2; }
    }
    expect(Math.sqrt(ee / 1799)).toBeLessThan(0.5 * Math.sqrt(em / 1799));
  });
  it('reports a consistent variance (NEES near 1)', () => {
    const R = rng(9), dt = 0.1;
    const kf = new CVKalman(1, 0.5, 0.25, [0]);
    let x = 0, v = 0, nees = 0, n = 0;
    for (let i = 0; i < 20000; i++) {
      const a = Math.sqrt(0.5) * R.normal(); // piecewise-constant acceleration, variance q, as the filter assumes
      x += v * dt + 0.5 * a * dt * dt; v += a * dt;
      kf.predict(dt); kf.update([x + 0.5 * R.normal()]);
      if (i > 100) { nees += (kf.pos(0) - x) ** 2 / kf.sigma(0) ** 2; n++; }
    }
    expect(nees / n).toBeGreaterThan(0.8);
    expect(nees / n).toBeLessThan(1.25);
  });
});
