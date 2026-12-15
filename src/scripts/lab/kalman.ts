// 2D constant-velocity Kalman filter following the pointer (or a Lissajous
// path when idle). Educational simulation.
import { CVKalman, rng } from '../../lib/sim';
import { C, surface, clear, bindRange, reducedMotion, wireReset, wireSeed, type Surface } from './common';
import { toCSV, download } from '../../lib/csv';

export function mount(root: HTMLElement) {
  const canvas = root.querySelector('canvas')!;
  let R = rng(3);
  let seedNow = 3;
  const log: number[][] = []; // t, true x, true y, meas x, meas y, est x, est y, sigma x, sigma y
  let sigma = 18, q = 20000, rScale = 1;
  let kf = new CVKalman(2, q, sigma * sigma, [0, 0]);
  const meas: { x: number; y: number; t: number }[] = [];
  const trail: { x: number; y: number }[] = [];
  const truthTrail: { x: number; y: number }[] = [];
  let target = { x: 0, y: 0 };
  let pointer: { x: number; y: number; t: number } | null = null;
  let t = 0, acc = 0, sm = 0, se = 0, n = 0;
  const dt = 0.05;
  const outM = root.querySelector('[data-stat="meas"]')!;
  const outE = root.querySelector('[data-stat="est"]')!;
  const outG = root.querySelector('[data-stat="gain"]')!;

  const s = surface(canvas, (sf) => draw(sf));

  bindRange(root, 'sigma', (v) => `${v} px`, (v) => { sigma = v; reset(); });
  bindRange(root, 'q', (v) => Math.round(10 ** v).toLocaleString('en'), (v) => { q = 10 ** v; kf.q = q; reset(); });
  bindRange(root, 'rscale', (v) => `${v.toFixed(2)}×`, (v) => { rScale = v; reset(); });

  function reset() {
    kf.r = sigma * sigma * rScale;
    kf.q = q;
    sm = se = 0; n = 0;
  }

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    pointer = { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() };
  });
  canvas.addEventListener('pointerleave', () => (pointer = null));

  function auto(time: number) {
    return { x: s.w / 2 + Math.sin(time * 0.7) * s.w * 0.36, y: s.h / 2 + Math.sin(time * 1.1 + 0.8) * s.h * 0.32 };
  }

  function step(delta: number) {
    t += delta;
    const live = pointer && performance.now() - pointer.t < 2500;
    const goal = live ? pointer! : auto(t);
    target.x += (goal.x - target.x) * Math.min(1, delta * 8);
    target.y += (goal.y - target.y) * Math.min(1, delta * 8);
    acc += delta;
    while (acc >= dt) {
      acc -= dt;
      kf.predict(dt);
      const z = [target.x + sigma * R.normal(), target.y + sigma * R.normal()];
      kf.update(z);
      log.push([t, target.x, target.y, z[0], z[1], kf.pos(0), kf.pos(1), kf.sigma(0), kf.sigma(1)]);
      if (log.length > 1200) log.shift();
      meas.push({ x: z[0], y: z[1], t });
      if (meas.length > 60) meas.shift();
      trail.push({ x: kf.pos(0), y: kf.pos(1) });
      truthTrail.push({ ...target });
      if (trail.length > 160) { trail.shift(); truthTrail.shift(); }
      sm += (z[0] - target.x) ** 2 + (z[1] - target.y) ** 2;
      se += (kf.pos(0) - target.x) ** 2 + (kf.pos(1) - target.y) ** 2;
      n++;
      if (n > 600) { sm /= 2; se /= 2; n = Math.round(n / 2); }
    }
  }

  function draw(sf: Surface) {
    const { ctx } = sf;
    clear(sf);
    ctx.strokeStyle = C.grid;
    ctx.lineWidth = 1;
    for (let x = 0; x < sf.w; x += 40) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, sf.h); ctx.stroke(); }
    for (let y = 0; y < sf.h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(sf.w, y + 0.5); ctx.stroke(); }
    // truth
    ctx.strokeStyle = 'rgba(217,221,225,0.35)';
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    truthTrail.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.stroke();
    ctx.setLineDash([]);
    // measurements
    for (const m of meas) {
      const a = Math.max(0, 1 - (t - m.t) / 3);
      ctx.fillStyle = `rgba(240,162,59,${a})`;
      ctx.beginPath(); ctx.arc(m.x, m.y, 3.2, 0, Math.PI * 2); ctx.fill();
    }
    // estimate trail
    ctx.strokeStyle = C.cobalt;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    trail.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.stroke();
    // 2-sigma ellipse
    const ex = kf.pos(0), ey = kf.pos(1);
    ctx.fillStyle = 'rgba(109,139,255,0.18)';
    ctx.strokeStyle = 'rgba(109,139,255,0.7)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(ex, ey, 2 * kf.sigma(0), 2 * kf.sigma(1), 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.cobalt;
    ctx.beginPath(); ctx.arc(ex, ey, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.white;
    ctx.beginPath(); ctx.arc(target.x, target.y, 3, 0, Math.PI * 2); ctx.fill();
  }

  function stats() {
    if (n < 5) return;
    outM.textContent = `${Math.sqrt(sm / n).toFixed(1)} px`;
    outE.textContent = `${Math.sqrt(se / n).toFixed(1)} px`;
    const a = kf.P[0];
    outG.textContent = (a / (a + kf.r)).toFixed(2);
  }

  wireSeed(root, (v) => { seedNow = v; R = rng(v); log.length = 0; reset(); });
  wireReset(root);
  root.querySelector('[data-export]')?.addEventListener('click', () => {
    const col = (j: number) => log.map((r) => r[j]);
    download(`kalman-tracker-seed${seedNow}.csv`, toCSV(
      { demo: 'Constant-velocity Kalman filter tracking (educational simulation, screen coordinates)', units: 'pixels and seconds (canvas space)', model: 'x_k+1 = F x_k + w, piecewise-constant acceleration variance q per axis; z = H x + v', measurement_interval_s: dt, true_measurement_sigma_px: sigma, filter_R_px2: kf.r, filter_q_px2_per_s4: q, seed: seedNow, note: 'target follows the pointer or a Lissajous path, so the truth is not reproducible from the seed alone' },
      { time_s: col(0), true_x_px: col(1), true_y_px: col(2), meas_x_px: col(3), meas_y_px: col(4), est_x_px: col(5), est_y_px: col(6), sigma_x_px: col(7), sigma_y_px: col(8) },
    ));
  });
  target = auto(0);
  kf = new CVKalman(2, q, sigma * sigma, [target.x, target.y]);
  for (let i = 0; i < 60; i++) step(dt);
  let last = performance.now();
  let paused = reducedMotion();
  const pauseBtn = root.querySelector<HTMLButtonElement>('[data-pause]');
  pauseBtn?.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.textContent = paused ? 'Play' : 'Pause';
    pauseBtn.setAttribute('aria-pressed', String(paused));
    if (!paused) { last = performance.now(); requestAnimationFrame(loop); }
  });
  if (pauseBtn && paused) { pauseBtn.textContent = 'Play'; pauseBtn.setAttribute('aria-pressed', 'true'); }
  function loop(now: number) {
    const d = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(d);
    draw(s);
    stats();
    if (!paused) requestAnimationFrame(loop);
  }
  draw(s); stats();
  if (!paused) requestAnimationFrame(loop);
}
