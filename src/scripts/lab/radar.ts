// FMCW chirp-sequence radar: synthesise the de-chirped IF signal for up to three
// point targets, compute the range-Doppler map with two FFTs and run a 2D CA-CFAR.
// Educational simulation with textbook parameters.
import { fft, rng } from '../../lib/sim';
import { C, surface, clear, bindRange, plot, type Surface } from './common';

const N = 128; // samples per chirp (complex)
const M = 64; // chirps per frame
const B = 200e6, Tc = 50e-6, fc = 77e9, c0 = 3e8;
const lambda = c0 / fc;
const dR = c0 / (2 * B); // 0.75 m
const dV = lambda / (2 * M * Tc); // ~0.61 m/s

export function mount(root: HTMLElement) {
  const mapCanvas = root.querySelector<HTMLCanvasElement>('[data-map]')!;
  const ifCanvas = root.querySelector<HTMLCanvasElement>('[data-if]')!;
  const detOut = root.querySelector<HTMLElement>('[data-stat="det"]')!;
  const faOut = root.querySelector<HTMLElement>('[data-stat="fa"]')!;
  let pending = 0;
  const targets = [
    { r: 18, v: 6, a: 1, on: true },
    { r: 42, v: -9, a: 0.5, on: true },
    { r: 63, v: 2, a: 0.25, on: true },
  ];
  let snr = 12, pfaExp = 4;
  const re = new Float64Array(N * M), im = new Float64Array(N * M);
  const mag = new Float64Array(N * M);
  const det = new Uint8Array(N * M);
  const ifReal = new Float64Array(N);
  const win = (n: number, L: number) => 0.5 - 0.5 * Math.cos((2 * Math.PI * n) / (L - 1));
  let seed = 1;

  function compute() {
    const R = rng(seed);
    const noise = Math.pow(10, -snr / 20);
    for (let m = 0; m < M; m++) for (let n = 0; n < N; n++) {
      let sr = 0, si = 0;
      for (const t of targets) {
        if (!t.on) continue;
        const ph = 2 * Math.PI * ((t.r / dR) * (n / N) + (t.v / dV) * (m / M));
        sr += t.a * Math.cos(ph); si += t.a * Math.sin(ph);
      }
      const k = m * N + n;
      re[k] = sr + noise * R.normal() / Math.SQRT2;
      im[k] = si + noise * R.normal() / Math.SQRT2;
      if (m === 0) ifReal[n] = re[k];
      const w = win(n, N) * win(m, M);
      re[k] *= w; im[k] *= w;
    }
    // range FFT on each chirp
    const rr = new Float64Array(N), ri = new Float64Array(N);
    for (let m = 0; m < M; m++) {
      for (let n = 0; n < N; n++) { rr[n] = re[m * N + n]; ri[n] = im[m * N + n]; }
      fft(rr, ri);
      for (let n = 0; n < N; n++) { re[m * N + n] = rr[n]; im[m * N + n] = ri[n]; }
    }
    // Doppler FFT on each range bin, with fftshift
    const dr = new Float64Array(M), di = new Float64Array(M);
    for (let n = 0; n < N; n++) {
      for (let m = 0; m < M; m++) { dr[m] = re[m * N + n]; di[m] = im[m * N + n]; }
      fft(dr, di);
      for (let m = 0; m < M; m++) {
        const ms = (m + M / 2) % M;
        mag[ms * N + n] = dr[m] * dr[m] + di[m] * di[m];
      }
    }
    // 2D CA-CFAR on power, guard 2, training 4 (each side, both axes)
    const G = 2, T = 4;
    const nTrain = (2 * (G + T) + 1) ** 2 - (2 * G + 1) ** 2;
    const pfa = Math.pow(10, -pfaExp);
    const alpha = nTrain * (Math.pow(pfa, -1 / nTrain) - 1);
    let fa = 0;
    const hit = targets.map(() => false);
    det.fill(0);
    for (let m = G + T; m < M - G - T; m++) for (let n = G + T; n < N - G - T; n++) {
      let sum = 0;
      for (let dm = -G - T; dm <= G + T; dm++) for (let dn = -G - T; dn <= G + T; dn++) {
        if (Math.abs(dm) <= G && Math.abs(dn) <= G) continue;
        sum += mag[(m + dm) * N + n + dn];
      }
      const k = m * N + n;
      if (mag[k] > (alpha * sum) / nTrain) {
        det[k] = 1;
        let isTarget = false;
        targets.forEach((t, ti) => {
          if (t.on && Math.abs(n - t.r / dR) <= 2 && Math.abs(m - M / 2 - t.v / dV) <= 2) { isTarget = true; hit[ti] = true; }
        });
        if (!isTarget) fa++;
      }
    }
    detOut.textContent = `${hit.filter(Boolean).length} of ${targets.filter((t) => t.on).length}`;
    faOut.textContent = String(fa);
  }

  function drawMap(s: Surface) {
    const { ctx } = s;
    clear(s);
    const pad = { l: 44, r: 10, t: 10, b: 30 };
    const w = s.w - pad.l - pad.r, h = s.h - pad.t - pad.b;
    const bins = N; // complex IF: all N bins are positive ranges
    const img = ctx.createImageData(bins, M);
    let max = 0;
    for (let i = 0; i < mag.length; i++) if (mag[i] > max) max = mag[i];
    const sortedDb = Array.from(mag, (v) => 10 * Math.log10(v / max + 1e-12)).sort((a, b) => a - b);
    const floor = sortedDb[Math.floor(sortedDb.length / 2)] + 2;
    for (let m = 0; m < M; m++) for (let n = 0; n < bins; n++) {
      const db = 10 * Math.log10(mag[m * N + n] / max + 1e-12);
      const v = Math.max(0, Math.min(1, (db - floor) / -floor));
      const o = ((M - 1 - m) * bins + n) * 4;
      // graphite -> cobalt -> platinum ramp
      img.data[o] = 31 + v * v * 190;
      img.data[o + 1] = 35 + v * 110 + v * v * 70;
      img.data[o + 2] = 40 + v * 200;
      img.data[o + 3] = 255;
    }
    const off = new OffscreenCanvas(bins, M);
    off.getContext('2d')!.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(off, pad.l, pad.t, w, h);
    // detections
    ctx.strokeStyle = C.amber;
    ctx.lineWidth = 1.5;
    const cw = w / bins, ch = h / M;
    for (let m = 0; m < M; m++) for (let n = 0; n < bins; n++) {
      if (det[m * N + n]) ctx.strokeRect(pad.l + n * cw, pad.t + (M - 1 - m) * ch, cw, ch);
    }
    ctx.fillStyle = C.muted;
    ctx.font = '12px Archivo, system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (let r = 0; r <= 90; r += 30) ctx.fillText(`${r} m`, pad.l + (r / dR / bins) * w, s.h - 10);
    ctx.textAlign = 'right';
    for (const v of [-15, 0, 15]) ctx.fillText(`${v}`, pad.l - 6, pad.t + h / 2 - (v / dV / M) * h + 4);
    ctx.save(); ctx.translate(12, pad.t + h / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText('velocity, m/s', 0, 0); ctx.restore();
  }

  function drawIF(s: Surface) {
    clear(s);
    let mx = 0; for (const v of ifReal) mx = Math.max(mx, Math.abs(v));
    plot(s, { x: 0, y: 0, w: s.w, h: s.h }, [{ data: ifReal, color: C.amber, width: 1.4 }], { ymin: -mx * 1.1, ymax: mx * 1.1, label: 'IF signal, first chirp (real part)', xlabel: `${N} samples, ${Tc * 1e6} µs` });
  }

  const sm = surface(mapCanvas, drawMap);
  const si = surface(ifCanvas, drawIF);
  function redraw() { compute(); drawMap(sm); drawIF(si); }

  targets.forEach((t, i) => {
    bindRange(root, `r${i}`, (v) => `${v} m`, (v) => { t.r = v; schedule(); });
    bindRange(root, `v${i}`, (v) => `${v > 0 ? '+' : ''}${v} m/s`, (v) => { t.v = v; schedule(); });
    root.querySelector<HTMLInputElement>(`[name="on${i}"]`)!.addEventListener('change', (e) => { t.on = (e.target as HTMLInputElement).checked; schedule(); });
  });
  bindRange(root, 'snr', (v) => `${v} dB`, (v) => { snr = v; schedule(); });
  bindRange(root, 'pfa', (v) => `10⁻${String(v).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]).join('')}`, (v) => { pfaExp = v; schedule(); });
  root.querySelector('[data-renoise]')?.addEventListener('click', () => { seed++; schedule(); });
  function schedule() { if (!pending) pending = requestAnimationFrame(() => { pending = 0; redraw(); }); }
  root.querySelector('[data-params]')!.textContent = `Range resolution ${dR.toFixed(2)} m, maximum range ${(dR * N).toFixed(0)} m, velocity resolution ${dV.toFixed(2)} m/s, unambiguous ±${(dV * M / 2).toFixed(1)} m/s.`;
  redraw();
}
