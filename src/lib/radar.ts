// FMCW chirp-sequence radar model for the lab demo: de-chirped complex IF
// signal of point targets, 2D FFT with Hann windows and 2D CA-CFAR.
import { fft, rng } from './sim';

export const RADAR = (() => {
  const N = 128, M = 64, B = 200e6, Tc = 50e-6, fc = 77e9, c0 = 299_792_458;
  const lambda = c0 / fc;
  return { N, M, B, Tc, fc, lambda, dR: c0 / (2 * B), dV: lambda / (2 * M * Tc), G: 2, T: 4 };
})();

export interface Target { r: number; v: number; a: number; on: boolean }

export interface RadarFrame { mag: Float64Array; det: Uint8Array; ifReal: Float64Array; hit: boolean[]; falseAlarms: number; threshold: number }

export function radarFrame(targets: Target[], snrDb: number, pfaExp: number, seed: number, p = RADAR): RadarFrame {
  if (!Number.isFinite(snrDb) || !(pfaExp > 0) || !Number.isFinite(pfaExp)) throw new RangeError('invalid SNR or false-alarm exponent');
  const { N, M, dR, dV, G, T } = p;
  const R = rng(seed);
  const noise = Math.pow(10, -snrDb / 20);
  const re = new Float64Array(N * M), im = new Float64Array(N * M), ifReal = new Float64Array(N);
  const win = (n: number, L: number) => 0.5 - 0.5 * Math.cos((2 * Math.PI * n) / (L - 1));
  for (let m = 0; m < M; m++) for (let n = 0; n < N; n++) {
    let sr = 0, si = 0;
    for (const t of targets) {
      if (!t.on) continue;
      const ph = 2 * Math.PI * ((t.r / dR) * (n / N) + (t.v / dV) * (m / M));
      sr += t.a * Math.cos(ph); si += t.a * Math.sin(ph);
    }
    const k = m * N + n;
    re[k] = sr + (noise * R.normal()) / Math.SQRT2;
    im[k] = si + (noise * R.normal()) / Math.SQRT2;
    if (m === 0) ifReal[n] = re[k];
    const w = win(n, N) * win(m, M);
    re[k] *= w; im[k] *= w;
  }
  const rr = new Float64Array(N), ri = new Float64Array(N);
  for (let m = 0; m < M; m++) {
    for (let n = 0; n < N; n++) { rr[n] = re[m * N + n]; ri[n] = im[m * N + n]; }
    fft(rr, ri);
    for (let n = 0; n < N; n++) { re[m * N + n] = rr[n]; im[m * N + n] = ri[n]; }
  }
  const mag = new Float64Array(N * M);
  const dr = new Float64Array(M), di = new Float64Array(M);
  for (let n = 0; n < N; n++) {
    for (let m = 0; m < M; m++) { dr[m] = re[m * N + n]; di[m] = im[m * N + n]; }
    fft(dr, di);
    for (let m = 0; m < M; m++) mag[((m + M / 2) % M) * N + n] = dr[m] * dr[m] + di[m] * di[m];
  }
  // 2D cell-averaging CFAR; alpha from the square-law detector formula for Pfa.
  const nTrain = (2 * (G + T) + 1) ** 2 - (2 * G + 1) ** 2;
  const pfa = Math.pow(10, -pfaExp);
  const alpha = nTrain * (Math.pow(pfa, -1 / nTrain) - 1);
  const det = new Uint8Array(N * M);
  const hit = targets.map(() => false);
  let falseAlarms = 0;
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
      if (!isTarget) falseAlarms++;
    }
  }
  return { mag, det, ifReal, hit, falseAlarms, threshold: alpha };
}
