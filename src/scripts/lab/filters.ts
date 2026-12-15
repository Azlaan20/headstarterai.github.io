// Biosignal filter bench: synthetic ECG + mains hum + baseline wander + noise,
// cleaned with RBJ-cookbook biquads. Educational simulation.
import { fft, rng } from '../../lib/sim';
import { biquad as mkBiquad, runBiquad as run, magnitude, ecgModel, type Biquad } from '../../lib/dsp';
import { toCSV, download } from '../../lib/csv';
import { C, surface, clear, plot, bindRange, wireReset, wireSeed, type Surface } from './common';

const FS = 500;
const LEN = 2048; // ~4.1 s
const biquad = (kind: 'lp' | 'hp' | 'notch', f0: number, Q: number) => mkBiquad(kind, f0, Q, FS);
const response = (fs: Biquad[], f: number) => magnitude(fs, f, FS);
const ecg = (t: number) => ecgModel(t, 72);

export function mount(root: HTMLElement) {
  const tC = root.querySelector<HTMLCanvasElement>('[data-time]')!;
  const fC = root.querySelector<HTMLCanvasElement>('[data-freq]')!;
  const rC = root.querySelector<HTMLCanvasElement>('[data-resp]')!;
  const snrOut = root.querySelector<HTMLElement>('[data-stat="err"]')!;
  const cfg = { hum: 0.3, wander: 0.4, noise: 0.04, notch: true, q: 8, hp: true, lp: true, lpf: 40, zero: false };
  let p = 0;
  let seed = 5;
  const clean = new Float64Array(LEN), raw = new Float64Array(LEN);
  let out: Float64Array = new Float64Array(LEN);
  let specRaw = new Float64Array(LEN / 2), specOut = new Float64Array(LEN / 2);
  let filters: Biquad[] = [];

  function synth() {
    const R = rng(seed);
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
    let y: Float64Array = raw;
    for (const f of filters) y = run(y, f);
    if (cfg.zero) {
      let r: Float64Array = Float64Array.from(y).reverse();
      for (const f of filters) r = run(r, f);
      y = Float64Array.from(r).reverse();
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
  wireSeed(root, (v) => { seed = v; sched(); });
  wireReset(root);
  root.querySelector('[data-export]')?.addEventListener('click', () => {
    const t = Float64Array.from({ length: LEN }, (_, n) => n / FS);
    download(`ecg-filter-bench-seed${seed}.csv`, toCSV(
      { demo: 'Biosignal filter bench (educational simulation, synthetic ECG)', sampling_Hz: FS, samples: LEN, heart_rate_bpm: 72, mains_Hz: 50, hum_amplitude_mV: cfg.hum, baseline_wander: '0.3 Hz, 0.4 mV', white_noise_sd_mV: cfg.noise, notch: cfg.notch ? `50 Hz, Q=${cfg.q}` : 'off', highpass: cfg.hp ? '0.5 Hz, Q=0.707' : 'off', lowpass: cfg.lp ? `${cfg.lpf} Hz, Q=0.707` : 'off', zero_phase: cfg.zero, seed },
      { time_s: t, clean_ecg_mV: clean, recorded_mV: raw, filtered_mV: out },
    ));
  });
  update();
}
