import { describe, it, expect } from 'vitest';
import { CVKalman, fft, rng } from '../src/lib/sim';
import { biquad, magnitude, runBiquad, ecgModel } from '../src/lib/dsp';
import { simulatePid, pidMetrics } from '../src/lib/pid';
import { radarFrame, RADAR } from '../src/lib/radar';
import { toCSV } from '../src/lib/csv';

// Tolerances: 1e-9 for exact identities in double precision, looser where a
// statistical or discretisation error is expected (explained per test).

describe('rng', () => {
  it('is reproducible for a seed and different across seeds', () => {
    const a = rng(42), b = rng(42), c = rng(43);
    const sa = Array.from({ length: 5 }, () => a.uniform());
    expect(Array.from({ length: 5 }, () => b.uniform())).toEqual(sa);
    expect(Array.from({ length: 5 }, () => c.uniform())).not.toEqual(sa);
  });
  it('produces roughly standard normal samples', () => {
    const r = rng(7); const n = 20000; let m = 0, v = 0;
    const xs = Array.from({ length: n }, () => r.normal());
    xs.forEach((x) => (m += x)); m /= n; xs.forEach((x) => (v += (x - m) ** 2)); v /= n;
    expect(Math.abs(m)).toBeLessThan(0.03); // 4 standard errors
    expect(Math.abs(v - 1)).toBeLessThan(0.05);
  });
});

describe('fft', () => {
  it('matches a direct DFT', () => {
    const r = rng(3), n = 16;
    const xr = Float64Array.from({ length: n }, () => r.normal()), xi = Float64Array.from({ length: n }, () => r.normal());
    const re = xr.slice(), im = xi.slice();
    fft(re, im);
    for (let k = 0; k < n; k++) {
      let sr = 0, si = 0;
      for (let t = 0; t < n; t++) { const a = (-2 * Math.PI * k * t) / n; sr += xr[t] * Math.cos(a) - xi[t] * Math.sin(a); si += xr[t] * Math.sin(a) + xi[t] * Math.cos(a); }
      expect(re[k]).toBeCloseTo(sr, 9); expect(im[k]).toBeCloseTo(si, 9);
    }
  });
  it('rejects invalid input', () => {
    expect(() => fft(new Float64Array(12), new Float64Array(12))).toThrow(/power of two/);
    expect(() => fft(new Float64Array(8), new Float64Array(4))).toThrow(/same length/);
    expect(() => fft(Float64Array.from([1, NaN]), new Float64Array(2))).toThrow(/finite/);
  });
});

describe('CVKalman', () => {
  it('rejects invalid parameters', () => {
    expect(() => new CVKalman(1, -1, 1)).toThrow();
    expect(() => new CVKalman(1, 1, 0)).toThrow();
    expect(() => new CVKalman(0, 1, 1)).toThrow();
    const k = new CVKalman(1, 1, 1);
    expect(() => k.predict(0)).toThrow();
    expect(() => k.predict(Number.NaN)).toThrow();
    expect(() => k.update([Number.POSITIVE_INFINITY])).toThrow();
    expect(() => k.update([1, 2])).toThrow();
  });
  it('keeps the covariance symmetric positive semidefinite over long runs', () => {
    const r = rng(11), k = new CVKalman(2, 1e-6, 1e-6);
    for (let i = 0; i < 5000; i++) { k.predict(0.01); k.update([r.normal(), r.normal()]); expect(k.covarianceIsPSD()).toBe(true); }
  });
  it('converges to the steady-state gain', () => {
    const k = new CVKalman(1, 1, 1);
    for (let i = 0; i < 500; i++) { k.predict(0.1); k.update([0]); }
    const p1 = k.P[0];
    k.predict(0.1); k.update([0]);
    expect(Math.abs(k.P[0] - p1)).toBeLessThan(1e-12);
  });
});

describe('dsp', () => {
  const fs = 500;
  it('validates cut-offs against Nyquist', () => {
    expect(() => biquad('lp', 250, 0.7, fs)).toThrow(/Nyquist/);
    expect(() => biquad('lp', 0, 0.7, fs)).toThrow();
    expect(() => biquad('notch', 50, 0, fs)).toThrow();
    expect(() => biquad('lp', 40, 0.7, 0)).toThrow();
  });
  it('has the designed magnitude response', () => {
    const lp = biquad('lp', 40, Math.SQRT1_2, fs), hp = biquad('hp', 0.5, Math.SQRT1_2, fs), notch = biquad('notch', 50, 8, fs);
    expect(20 * Math.log10(magnitude([lp], 40, fs))).toBeCloseTo(-3.01, 1); // -3 dB at cut-off
    expect(magnitude([lp], 1, fs)).toBeCloseTo(1, 3);
    expect(magnitude([hp], 0.5, fs)).toBeCloseTo(Math.SQRT1_2, 3);
    expect(magnitude([notch], 50, fs)).toBeLessThan(1e-6);
    expect(magnitude([notch], 10, fs)).toBeGreaterThan(0.99);
  });
  it('removes 50 Hz hum from a signal in the time domain', () => {
    const n = 4000, x = new Float64Array(n), clean = new Float64Array(n);
    for (let i = 0; i < n; i++) { clean[i] = ecgModel(i / fs); x[i] = clean[i] + 0.5 * Math.sin((2 * Math.PI * 50 * i) / fs); }
    const y = runBiquad(x, biquad('notch', 50, 8, fs));
    let e = 0; for (let i = 1000; i < n; i++) e += (y[i] - clean[i]) ** 2;
    expect(Math.sqrt(e / (n - 1000))).toBeLessThan(0.05); // residual far below the 0.35 mV RMS hum
  });
});

describe('pid', () => {
  it('tracks a step with a P controller and no steady-state error', () => {
    const ref = Math.PI / 2, r = simulatePid(40, 0, 1.5, true, ref), m = pidMetrics(r, ref);
    expect(m.unstable).toBe(false);
    expect(m.finalErr!).toBeLessThan(0.01 * ref);
    expect(m.riseS!).toBeGreaterThan(0);
    expect(m.overshootPct!).toBeLessThan(5);
  });
  it('reports instability instead of crashing', () => {
    const ref = 1, r = simulatePid(1e7, 1e7, 0, false, ref);
    expect(pidMetrics(r, ref).unstable).toBe(true);
  });
  it('rejects invalid gains', () => {
    expect(() => simulatePid(-1, 0, 0, true, 1)).toThrow();
    expect(() => simulatePid(Number.NaN, 0, 0, true, 1)).toThrow();
  });
});

describe('radar', () => {
  it('has the textbook resolutions', () => {
    expect(RADAR.dR).toBeCloseTo(299792458 / (2 * 200e6), 9);
    expect(RADAR.dV).toBeCloseTo(RADAR.lambda / (2 * RADAR.M * RADAR.Tc), 12);
  });
  it('places the peak at the target bins and detects it', () => {
    const t = [{ r: 20 * RADAR.dR, v: 5 * RADAR.dV, a: 1, on: true }];
    const f = radarFrame(t, 10, 4, 1);
    let best = 0, bk = 0; f.mag.forEach((v, k) => { if (v > best) { best = v; bk = k; } });
    expect(bk % RADAR.N).toBe(20);
    expect(Math.floor(bk / RADAR.N) - RADAR.M / 2).toBe(5);
    expect(f.hit[0]).toBe(true);
  });
  it('keeps false alarms near the design rate on noise only', () => {
    let fa = 0, cells = 0;
    for (let s = 1; s <= 10; s++) { const f = radarFrame([], 0, 2, s); fa += f.falseAlarms; cells += (RADAR.M - 12) * (RADAR.N - 12); }
    // Windowed noise is correlated between cells, so allow a factor-of-two band around Pfa = 1e-2.
    expect(fa / cells).toBeGreaterThan(0.002);
    expect(fa / cells).toBeLessThan(0.03);
  });
});

describe('csv', () => {
  it('writes parameters as comments and one row per sample', () => {
    const txt = toCSV({ seed: 3, note: 'a\nb' }, { t_s: [0, 0.5], x_m: [1, Number.NaN] });
    expect(txt.split('\n')).toEqual(['# seed: 3', '# note: a b', 't_s,x_m', '0,1', '0.5,NaN', '']);
  });
});
