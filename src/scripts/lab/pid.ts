// PID position control of a DC motor modelled as theta/V = K / (s (tau s + 1)).
// K = 1/0.688 rad/s per volt uses the motor constant measured in the NUST
// project; tau = 0.08 s is an illustrative value. Supply limited to ±24 V.
import { C, surface, clear, plot, bindRange, type Surface } from './common';

const K = 1 / 0.688, TAU = 0.08, VMAX = 24, DT = 0.0005, TEND = 2;

function simulate(kp: number, ki: number, kd: number, sat: boolean, ref: number) {
  const n = Math.round(TEND / DT);
  const th = new Float64Array(n), u = new Float64Array(n);
  let x = 0, w = 0, integ = 0, dFilt = 0, ePrev = ref;
  const Nf = 50; // derivative filter bandwidth, rad/s
  for (let i = 0; i < n; i++) {
    const e = ref - x;
    const dRaw = (e - ePrev) / DT;
    dFilt += (dRaw - dFilt) * Math.min(1, Nf * DT);
    ePrev = e;
    let v = kp * e + ki * integ + kd * dFilt;
    const vSat = sat ? Math.max(-VMAX, Math.min(VMAX, v)) : v;
    if (!sat || v === vSat) integ += e * DT; // anti-windup: stop integrating while saturated
    v = vSat;
    // motor: tau * w' + w = K v ; x' = w
    w += ((K * v - w) / TAU) * DT;
    x += w * DT;
    th[i] = x; u[i] = v;
  }
  return { th, u };
}

function metrics(th: Float64Array, ref: number) {
  const n = th.length;
  let t10 = -1, t90 = -1, peak = -Infinity;
  for (let i = 0; i < n; i++) {
    if (t10 < 0 && th[i] >= 0.1 * ref) t10 = i * DT;
    if (t90 < 0 && th[i] >= 0.9 * ref) t90 = i * DT;
    peak = Math.max(peak, th[i]);
  }
  let ts = 0;
  for (let i = n - 1; i >= 0; i--) if (Math.abs(th[i] - ref) > 0.02 * Math.abs(ref)) { ts = (i + 1) * DT; break; }
  const finalErr = Math.abs(ref - th[n - 1]);
  const diverged = !isFinite(peak) || peak > 10 * ref;
  return {
    rise: t10 >= 0 && t90 >= 0 ? `${((t90 - t10) * 1000).toFixed(0)} ms` : 'not reached',
    over: diverged ? 'unstable' : `${Math.max(0, ((peak - ref) / ref) * 100).toFixed(1)} %`,
    settle: diverged ? 'unstable' : ts >= TEND - DT ? `> ${TEND} s` : `${(ts * 1000).toFixed(0)} ms`,
    sse: diverged ? 'unstable' : `${((finalErr * 180) / Math.PI).toFixed(2)}°`,
  };
}

export function mount(root: HTMLElement) {
  const pC = root.querySelector<HTMLCanvasElement>('[data-plot]')!;
  const dC = root.querySelector<HTMLCanvasElement>('[data-dial]')!;
  const out = (k: string) => root.querySelector<HTMLElement>(`[data-stat="${k}"]`)!;
  let kp = 40, ki = 0, kd = 1.5, sat = true, refDeg = 90;
  let res = simulate(kp, ki, kd, sat, (refDeg * Math.PI) / 180);
  let p = 0;
  let animT = 0, raf = 0;

  const sP = surface(pC, drawP), sD = surface(dC, drawD);
  function drawP(s: Surface) {
    clear(s);
    const ref = (refDeg * Math.PI) / 180;
    const deg = Array.from(res.th, (v) => (v * 180) / Math.PI);
    const refLine = new Float64Array(deg.length).fill(refDeg);
    const h1 = s.h * 0.64;
    const ymax = Math.max(refDeg * 1.6, 10);
    plot(s, { x: 0, y: 0, w: s.w, h: h1 - 6 }, [{ data: refLine, color: C.amber, width: 1.2, alpha: 0.8 }, { data: deg, color: C.cobalt, width: 2 }], { ymin: Math.min(0, -0.1 * ymax), ymax, label: 'Shaft angle, degrees (amber: set-point)', grid: [refDeg * 1.02, refDeg * 0.98] });
    plot(s, { x: 0, y: h1 + 6, w: s.w, h: s.h - h1 - 6 }, [{ data: res.u, color: C.platinum, width: 1.2, alpha: 0.8 }], { ymin: -VMAX * 1.15, ymax: VMAX * 1.15, label: 'Motor voltage, V (limit ±24 V)', xlabel: `${TEND} s`, grid: [-VMAX, 0, VMAX] });
    void ref;
  }
  function drawD(s: Surface) {
    const { ctx } = s;
    clear(s);
    const cx = s.w / 2, cy = s.h / 2, r = Math.min(s.w, s.h) * 0.38;
    const i = Math.min(res.th.length - 1, Math.floor(animT / DT));
    const ang = res.th[i];
    ctx.strokeStyle = C.axis; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.stroke(); }
    const ra = (refDeg * Math.PI) / 180 - Math.PI / 2;
    ctx.strokeStyle = C.amber; ctx.setLineDash([5, 5]); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ra) * r, cy + Math.sin(ra) * r); ctx.stroke(); ctx.setLineDash([]);
    const a = ang - Math.PI / 2;
    ctx.strokeStyle = C.cobalt; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82); ctx.stroke();
    ctx.fillStyle = C.cobalt; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.muted; ctx.font = '12px Archivo, system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`t = ${(i * DT).toFixed(2)} s`, cx, s.h - 8);
  }
  function update() {
    res = simulate(kp, ki, kd, sat, (refDeg * Math.PI) / 180);
    const m = metrics(res.th, (refDeg * Math.PI) / 180);
    out('rise').textContent = m.rise; out('over').textContent = m.over; out('settle').textContent = m.settle; out('sse').textContent = m.sse;
    drawP(sP);
    replay();
  }
  function replay() {
    cancelAnimationFrame(raf);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { animT = TEND; drawD(sD); return; }
    const t0 = performance.now();
    const tick = (now: number) => { animT = Math.min(TEND, (now - t0) / 1000); drawD(sD); if (animT < TEND) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  }
  bindRange(root, 'kp', (v) => v.toFixed(0), (v) => { kp = v; sched(); });
  bindRange(root, 'ki', (v) => v.toFixed(0), (v) => { ki = v; sched(); });
  bindRange(root, 'kd', (v) => v.toFixed(2), (v) => { kd = v; sched(); });
  bindRange(root, 'ref', (v) => `${v}°`, (v) => { refDeg = v; sched(); });
  const satEl = root.querySelector<HTMLInputElement>('[name="sat"]')!;
  satEl.addEventListener('change', () => { sat = satEl.checked; sched(); });
  root.querySelector('[data-replay]')?.addEventListener('click', replay);
  root.querySelectorAll<HTMLButtonElement>('[data-preset]').forEach((b) => b.addEventListener('click', () => {
    const [p, i, d] = b.dataset.preset!.split(',').map(Number);
    for (const [name, val] of [['kp', p], ['ki', i], ['kd', d]] as const) {
      const el = root.querySelector<HTMLInputElement>(`[name="${name}"]`)!; el.value = String(val); el.dispatchEvent(new Event('input'));
    }
  }));
  function sched() { if (!p) p = requestAnimationFrame(() => { p = 0; update(); }); }
  update();
}
