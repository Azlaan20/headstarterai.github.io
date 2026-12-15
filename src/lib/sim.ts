// Shared, dependency-free simulation code used by the hero scene, its static
// fallback (rendered at build time) and the lab demos.

/** Small deterministic PRNG (mulberry32) so build-time renders are stable. */
export function rng(seed = 1) {
  let a = seed >>> 0;
  const uniform = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  let spare: number | null = null;
  const normal = () => {
    if (spare !== null) { const s = spare; spare = null; return s; }
    let u = 0, v = 0;
    while (u === 0) u = uniform();
    v = uniform();
    const r = Math.sqrt(-2 * Math.log(u));
    spare = r * Math.sin(2 * Math.PI * v);
    return r * Math.cos(2 * Math.PI * v);
  };
  return { uniform, normal };
}

/** Closed 3D track: a figure that reads like a circuit with elevation change. */
export function track(s: number): [number, number, number] {
  const t = s * Math.PI * 2;
  const x = 6.2 * Math.sin(t) + 1.4 * Math.sin(3 * t);
  const z = 3.6 * Math.cos(t) - 1.1 * Math.cos(2 * t);
  const y = 0.9 * Math.sin(2 * t + 0.6) + 0.35 * Math.sin(5 * t);
  return [x, y, z];
}

/**
 * Per-axis constant-velocity Kalman filter. State [p, v] for each of the
 * `dims` axes, process noise from a piecewise-constant acceleration model with variance q.
 */
export class CVKalman {
  dims: number;
  x: Float64Array; // [p0, v0, p1, v1, ...]
  P: Float64Array; // per axis 2x2: [p00, p01, p11]
  q: number;
  r: number;
  constructor(dims: number, q: number, r: number, init?: number[]) {
    this.dims = dims;
    this.q = q;
    this.r = r;
    this.x = new Float64Array(dims * 2);
    this.P = new Float64Array(dims * 3);
    for (let i = 0; i < dims; i++) {
      this.x[2 * i] = init ? init[i] : 0;
      this.P[3 * i] = 4;
      this.P[3 * i + 2] = 4;
    }
  }
  predict(dt: number) {
    const { q } = this;
    const dt2 = dt * dt, dt3 = dt2 * dt, dt4 = dt3 * dt;
    for (let i = 0; i < this.dims; i++) {
      const p = this.x[2 * i], v = this.x[2 * i + 1];
      this.x[2 * i] = p + v * dt;
      let a = this.P[3 * i], b = this.P[3 * i + 1], c = this.P[3 * i + 2];
      const na = a + 2 * dt * b + dt2 * c + (q * dt4) / 4;
      const nb = b + dt * c + (q * dt3) / 2;
      const nc = c + q * dt2;
      this.P[3 * i] = na; this.P[3 * i + 1] = nb; this.P[3 * i + 2] = nc;
    }
  }
  update(z: ArrayLike<number>) {
    for (let i = 0; i < this.dims; i++) {
      const a = this.P[3 * i], b = this.P[3 * i + 1], c = this.P[3 * i + 2];
      const S = a + this.r;
      const k0 = a / S, k1 = b / S;
      const y = z[i] - this.x[2 * i];
      this.x[2 * i] += k0 * y;
      this.x[2 * i + 1] += k1 * y;
      this.P[3 * i] = (1 - k0) * a;
      this.P[3 * i + 1] = (1 - k0) * b;
      this.P[3 * i + 2] = c - k1 * b;
    }
  }
  pos(i: number) { return this.x[2 * i]; }
  sigma(i: number) { return Math.sqrt(Math.max(this.P[3 * i], 0)); }
}

/** In-place iterative radix-2 FFT on separate real/imag arrays. */
export function fft(re: Float64Array, im: Float64Array) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    const wr = Math.cos(ang), wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const ar = re[i + k], ai = im[i + k];
        const br = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci;
        const bi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
        re[i + k] = ar + br; im[i + k] = ai + bi;
        re[i + k + len / 2] = ar - br; im[i + k + len / 2] = ai - bi;
        const t = cr * wr - ci * wi;
        ci = cr * wi + ci * wr;
        cr = t;
      }
    }
  }
}
