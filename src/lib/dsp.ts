// Second-order IIR sections (RBJ audio-EQ cookbook) and a synthetic ECG model,
// used by the filter-bench demo and its tests.
export type Biquad = [number, number, number, number, number]; // b0 b1 b2 a1 a2, a0 normalised to 1

export function biquad(kind: 'lp' | 'hp' | 'notch', f0: number, Q: number, fs: number): Biquad {
  if (!(fs > 0) || !Number.isFinite(fs)) throw new RangeError('sampling frequency must be positive');
  if (!(f0 > 0) || f0 >= fs / 2) throw new RangeError(`cutoff must lie between 0 and the Nyquist frequency (${fs / 2} Hz)`);
  if (!(Q > 0) || !Number.isFinite(Q)) throw new RangeError('Q must be positive');
  const w = (2 * Math.PI * f0) / fs, cw = Math.cos(w), al = Math.sin(w) / (2 * Q);
  let b0: number, b1: number, b2: number;
  const a0 = 1 + al, a1 = -2 * cw, a2 = 1 - al;
  if (kind === 'lp') { b0 = (1 - cw) / 2; b1 = 1 - cw; b2 = (1 - cw) / 2; }
  else if (kind === 'hp') { b0 = (1 + cw) / 2; b1 = -(1 + cw); b2 = (1 + cw) / 2; }
  else { b0 = 1; b1 = -2 * cw; b2 = 1; }
  return [b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0];
}

/** Direct-form I filtering, initialised at the steady state of the first sample. */
export function runBiquad(x: Float64Array, f: Biquad): Float64Array {
  const y = new Float64Array(x.length);
  if (!x.length) return y;
  const [b0, b1, b2, a1, a2] = f;
  let x1 = x[0], x2 = x[0];
  const dc = (b0 + b1 + b2) / (1 + a1 + a2);
  let y1 = Number.isFinite(dc) ? x[0] * dc : 0, y2 = y1;
  for (let n = 0; n < x.length; n++) {
    const v = b0 * x[n] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[n]; y2 = y1; y1 = v; y[n] = v;
  }
  return y;
}

/** Magnitude of the cascade's frequency response at f (Hz). */
export function magnitude(filters: Biquad[], f: number, fs: number): number {
  const w = (2 * Math.PI * f) / fs;
  let mag = 1;
  for (const [b0, b1, b2, a1, a2] of filters) {
    const nr = b0 + b1 * Math.cos(w) + b2 * Math.cos(2 * w), ni = -(b1 * Math.sin(w) + b2 * Math.sin(2 * w));
    const dr = 1 + a1 * Math.cos(w) + a2 * Math.cos(2 * w), di = -(a1 * Math.sin(w) + a2 * Math.sin(2 * w));
    mag *= Math.hypot(nr, ni) / Math.hypot(dr, di);
  }
  return mag;
}

/** Sum-of-Gaussians ECG beat in millivolts at heart rate hr (beats per minute). */
export function ecgModel(t: number, hr = 72): number {
  const ph = ((t * hr) / 60) % 1;
  const g = (mu: number, sd: number, a: number) => a * Math.exp(-((ph - mu) ** 2) / (2 * sd * sd));
  return g(0.18, 0.025, 0.12) + g(0.355, 0.009, -0.12) + g(0.375, 0.011, 1.0) + g(0.395, 0.01, -0.22) + g(0.62, 0.045, 0.3);
}
