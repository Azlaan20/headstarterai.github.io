// PID position control of a DC motor, theta/V = K / (s (tau s + 1)).
// K = 1/0.688 rad/(V s) uses the motor constant calculated from the data sheet
// in the NUST control project; tau is illustrative. Forward-Euler integration at DT, which is
// small (0.5 ms) compared with tau (80 ms) and the derivative filter (20 ms).
export const MOTOR = { K: 1 / 0.688, TAU: 0.08, VMAX: 24, DT: 0.0005, TEND: 2, NF: 50 };

export interface PidResult { t: Float64Array; th: Float64Array; u: Float64Array; diverged: boolean }

export function simulatePid(kp: number, ki: number, kd: number, sat: boolean, ref: number, m = MOTOR): PidResult {
  for (const v of [kp, ki, kd, ref]) if (!Number.isFinite(v)) throw new RangeError('gains and set-point must be finite');
  if (kp < 0 || ki < 0 || kd < 0) throw new RangeError('gains must be non-negative');
  const n = Math.round(m.TEND / m.DT);
  const t = new Float64Array(n), th = new Float64Array(n), u = new Float64Array(n);
  let x = 0, w = 0, integ = 0, dFilt = 0, ePrev = ref, diverged = false;
  for (let i = 0; i < n; i++) {
    const e = ref - x;
    dFilt += ((e - ePrev) / m.DT - dFilt) * Math.min(1, m.NF * m.DT); // first-order filtered derivative
    ePrev = e;
    let v = kp * e + ki * integ + kd * dFilt;
    const vSat = sat ? Math.max(-m.VMAX, Math.min(m.VMAX, v)) : v;
    if (!sat || v === vSat) integ += e * m.DT; // conditional integration: no windup while saturated
    v = vSat;
    w += ((m.K * v - w) / m.TAU) * m.DT;
    x += w * m.DT;
    if (!Number.isFinite(x) || Math.abs(x) > 1e6) { diverged = true; x = Number.NaN; }
    t[i] = i * m.DT; th[i] = x; u[i] = v;
    if (diverged) { th.fill(Number.NaN, i); u.fill(Number.NaN, i); break; }
  }
  return { t, th, u, diverged };
}

export interface PidMetrics { riseS: number | null; overshootPct: number | null; settleS: number | null; finalErr: number | null; unstable: boolean }

export function pidMetrics(r: PidResult, ref: number, dt = MOTOR.DT): PidMetrics {
  const th = r.th, n = th.length;
  let peak = -Infinity;
  for (let i = 0; i < n; i++) if (th[i] > peak) peak = th[i];
  const unstable = r.diverged || !Number.isFinite(peak) || Math.abs(peak) > 10 * Math.abs(ref);
  if (unstable) return { riseS: null, overshootPct: null, settleS: null, finalErr: null, unstable: true };
  let t10 = -1, t90 = -1;
  for (let i = 0; i < n; i++) {
    if (t10 < 0 && th[i] >= 0.1 * ref) t10 = i * dt;
    if (t90 < 0 && th[i] >= 0.9 * ref) { t90 = i * dt; break; }
  }
  let settle: number | null = 0;
  for (let i = n - 1; i >= 0; i--) if (Math.abs(th[i] - ref) > 0.02 * Math.abs(ref)) { settle = (i + 1) * dt; break; }
  if (settle >= (n - 1) * dt) settle = null;
  return {
    riseS: t10 >= 0 && t90 >= 0 ? t90 - t10 : null,
    overshootPct: Math.max(0, ((peak - ref) / ref) * 100),
    settleS: settle,
    finalErr: Math.abs(ref - th[n - 1]),
    unstable: false,
  };
}
