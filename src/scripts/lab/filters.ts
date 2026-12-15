// Biosignal filter bench: synthetic ECG + mains hum + baseline wander + noise,
// cleaned with RBJ-cookbook biquads. Educational simulation.
import { fft, rng } from '../../lib/sim';
import { C, surface, clear, plot, bindRange, type Surface } from './common';

const FS = 500;
const LEN = 2048; // ~4.1 s

type Biquad = [number, number, number, number, number]; // b0 b1 b2 a1 a2 (a0 = 1)

function biquad(kind: 'lp' | 'hp' | 'notch', f0: number, Q: number): Biquad {
  const w = (2 * Math.PI * f0) / FS, cw = Math.cos(w), al = Math.sin(w) / (2 * Q);
  let b0, b1, b2;
  const a0 = 1 + al, a1 = -2 * cw, a2 = 1 - al;
  if (kind === 'lp') { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = (1 - cw) / 2; }
  else if (kind === 'hp') { b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = (1 + cw) / 2; }
  else { b0 = 1; b1 = -2 * cw; b2 = 1; }
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}

function run(x: Float64Array, f: Biquad) {
  const y = new Float64Array(x.length);
  let x1 = x[0], x2 = x[0], y1 = x[0], y2 = x[0];
  const [b0, b1, b2, a1, a2] = f;
  // initialise at steady state for a constant input so the start does not ring
  const dc = (b0 + b1 + b2) / (1 + a1 + a2);
  y1 = y2 = isFinite(dc) ? x[0] * dc : 0;
  for (let n = 0; n < x.length; n++) {
    const v = b0 * x[n] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[n]; y2 = y1; y1 = v; y[n] = v;
  }
  return y;
}

function response(fs: Biquad[], f: number) {
  const w = (2 * Math.PI * f) / FS;
  let mag = 1;
  for (const [b0, b1, b2, a1, a2] of fs) {
    const nr = b0 + b1 * Math.cos(-w) + b2 * Math.cos(-2 * w), ni = b1 * Math.sin(-w) + b2 * Math.sin(-2 * w);
    const dr = 1 + a1 * Math.cos(-w) + a2 * Math.cos(-2 * w), di = a1 * Math.sin(-w) + a2 * Math.sin(-2 * w);
    mag *= Math.hypot(nr, ni) / Math.hypot(dr, di);
  }
  return mag;
}

function ecg(t: number) {
  const hr = 72 / 60, ph = (t * hr) % 1;
  const g = (mu: number, sd: number, a: number) => a * Math.exp(-((ph - mu) ** 2) / (2 * sd * sd));
  return g(0.18, 0.025, 0.12) + g(0.355, 0.009, -0.12) + g(0.375, 0.011, 1.0) + g(0.395, 0.01, -0.22) + g(0.62, 0.045, 0.3);
}

export function mount(root: HTMLElement) {
  const tC = root.querySelector<HTMLCanvasElement>('[data-time]')!;
  const fC = root.querySelector<HTMLCanvasElement>('[data-freq]')!;
  const rC = root.querySelector<HTMLCanvasElement>('[data-resp]')!;
  const snrOut = root.querySelector<HTMLElement>('[data-stat="err"]')!;
  const cfg = { hum: 0.3, wander: 0.4, noise: 0.04, notch: true, q: 8, hp: true, lp: true, lpf: 40, zero: false };
  let p = 0;
  const clean = new Float64Array(LEN), raw = new Float64Array(LEN);
  let out = new Float64Array(LEN);
  let specRaw = new Float64Array(LEN / 2), specOut = new Float64Array(LEN / 2);
  let filters: Biquad[] = [];

  function synth() {
    const R = rng(5);
    for (let n = 0; n < LEN; n++) {
      const t = n / FS;
      clean[n] = ecg(t);
      raw[n] = clean[n] + cfg.hum * Math.sin(2 * Math.PI * 50 * t) + cfg.wander * Math.sin(2 * Math.PI * 0.3 * t + 0.4) + cfg.noise * R.normal();
    }
  }
  function spectrum(x: Float64Array) {
    const re = new Float64Array(LEN), im = new Float64Array(LEN);
    for (let n = 0; n < LEN; n++) re[n] = x[n] * (0.5 - 0.5 * Math.cos((2 * Math.PI * n) / (LEN - 1)));
    fft(re, im);
    const s = new Float64Array(LEN / 2);
    for (let k = 0; k < LEN / 2; k++) s[k] = 20 * Math.log10(Math.hypot(re[k], im[k]) / LEN + 1e-9);
    return s;
  }
  function process() {
    filters = [];
    if (cfg.notch) filters.push(biquad('notch', 50, cfg.q));
    if (cfg.hp) filters.push(biquad('hp', 0.5, Math.SQRT1_2));
    if (cfg.lp) filters.push(biquad('lp', cfg.lpf, Math.SQRT1_2));
    let y = raw;
    for (const f of filters) y = run(y, f);
    if (cfg.zero) {
      let r = y.slice().reverse() as Float64Array;
      for (const f of filters) r = run(r, f);
      y = r.reverse() as Float64Array;
    }
    out = y;
    specRaw = spectrum(raw);
    specOut = spectrum(out);
    // error against the clean ECG after removing each signal's mean, last 3 s
    let e = 0, m1 = 0, m2 = 0; const s0 = 500;
    for (let n = s0; n < LEN; n++) { m1 += out[n]; m2 += clean[n]; }
    m1 /= LEN - s0; m2 /= LEN - s0;
    for (let n = s0; n < LEN; n++) e += (out[n] - m1 - (clean[n] - m2)) ** 2;
    snrOut.textContent = `${(Math.sqrt(e / (LEN - s0)) * 1000).toFixed(0)} µV`;
  }

  const sT = surface(tC, drawT), sF = surface(fC, drawF), sR = surface(rC, drawR);
  function drawT(s: Surface) {
    clear(s);
    const h = s.h / 2;
    plot(s, { x: 0, y: 0, w: s.w, h: h - 4 }, [{ data: raw, color: C.amber, width: 1.1 }], { ymin: -1.4, ymax: 1.8, label: 'Recorded (synthetic): ECG + 50 Hz hum + baseline wander + noise' });
    plot(s, { x: 0, y: h + 4, w: s.w, h: h - 4 }, [{ data: clean, color: C.platinum, width: 1, alpha: 0.35 }, { data: out, color: C.cobalt, width: 1.4 }], { ymin: -0.6, ymax: 1.4, label: 'Filtered (blue) over the clean ECG (grey)', xlabel: `${(LEN / FS).toFixed(1)} s at ${FS} Hz` });
  }
  function drawF(s: Surface) {
    clear(s);
    const xs = Array.from({ length: LEN / 2 }, (_, k) => (k * FS) / LEN);
    plot(s, { x: 0, y: 0, w: s.w, h: s.h }, [{ data: specRaw, color: C.amber, width: 1, alpha: 0.8 }, { data: specOut, color: C.cobalt, width: 1.3 }], { xs, xmin: 0, xmax: 125, ymin: -100, ymax: -10, label: 'Spectrum, dB (0–125 Hz)', xlabel: '50 Hz hum is the spike', grid: [-80, -60, -40, -20] });
  }
  function drawR(s: Surface) {
    clear(s);
    const xs: number[] = [], ys: number[] = [];
    for (let i = 0; i <= 400; i++) { const f = 0.1 * Math.pow(1250, i / 400); xs.push(Math.log10(f)); ys.push(20 * Math.log10(response(filters, f) + 1e-9)); }
    plot(s, { x: 0, y: 0, w: s.w, h: s.h }, [{ data: ys, color: C.cobalt, width: 1.8 }], { xs, xmin: -1, xmax: Math.log10(125), ymin: -60, ymax: 6, label: 'Combined filter response, dB (0.1–125 Hz, log scale)', grid: [-40, -20, -3, 0] });
  }
  function update() { synth(); process(); drawT(sT); drawF(sF); drawR(sR); }

  bindRange(root, 'hum', (v) => `${(v * 1000).toFixed(0)} µV`, (v) => { cfg.hum = v; sched(); });
  bindRange(root, 'q', (v) => `${v}`, (v) => { cfg.q = v; sched(); });
  bindRange(root, 'lpf', (v) => `${v} Hz`, (v) => { cfg.lpf = v; sched(); });
  for (const k of ['notch', 'hp', 'lp', 'zero'] as const) {
    const el = root.querySelector<HTMLInputElement>(`[name="${k}"]`)!;
    el.checked = cfg[k];
    el.addEventListener('change', () => { cfg[k] = el.checked; sched(); });
  }
  function sched() { if (!p) p = requestAnimationFrame(() => { p = 0; update(); }); }
  update();
}
