// Replay of recorded runs that were calculated in advance in Python (scripts/replay_*.py).
// Nothing is estimated here; the page only draws stored numbers.
import { u } from '../../lib/util';
import { C, surface, clear, plot, bindRange, reducedMotion, type Surface } from './common';

interface Clip {
  name: string; rmse: number; t: number[]; truth: number[]; estimate: number[]; sd: number[]; simple: number[]; extra: number[];
  count?: number; gnss?: number;
}

export function mount(root: HTMLElement) {
  const battery = root.dataset.demo === 'battery-replay';
  const unit = battery ? '%' : '°', digits = battery ? 1 : 2;
  const select = root.querySelector<HTMLSelectElement>('[name="clip"]')!;
  const play = root.querySelector<HTMLButtonElement>('[data-pause]')!;
  const out = (k: string) => root.querySelector<HTMLElement>(`[data-stat="${k}"]`)!;
  let clips: Clip[] = [], c: Clip | undefined, k = 0, playing = false, last = 0, at = 0;

  const main = surface(root.querySelector('[data-plot]')!, draw);
  const strip = surface(root.querySelector('[data-extra]')!, drawExtra);
  const input = bindRange(root, 'pos', () => (c ? `${c.t[k]} ${battery ? 'min' : 's'}` : ''), (v) => { at = v / 1000; show(); });
  input.addEventListener('input', (e) => { if (e.isTrusted) run(false); });

  function limits(values: number[]) {
    const lo = Math.min(...values), hi = Math.max(...values), pad = 0.08 * (hi - lo) + 0.1;
    return { ymin: lo - pad, ymax: hi + pad };
  }
  function draw(s: Surface) {
    clear(s);
    if (!c) return;
    const upper = c.estimate.map((v, i) => v + 1.96 * c!.sd[i]), lower = c.estimate.map((v, i) => v - 1.96 * c!.sd[i]);
    const y = battery ? { ymin: -5, ymax: 108 } : limits([...c.truth, ...c.estimate, ...upper, ...lower]);
    const box = { x: 0, y: 0, w: s.w, h: s.h }, n = c.t.length;
    const px = (i: number) => (i / (n - 1)) * s.w, py = (v: number) => s.h - ((v - y.ymin) / (y.ymax - y.ymin)) * s.h;
    s.ctx.fillStyle = 'rgba(109,139,255,0.22)';
    s.ctx.beginPath();
    for (let i = 0; i <= k; i++) s.ctx.lineTo(px(i), py(upper[i]));
    for (let i = k; i >= 0; i--) s.ctx.lineTo(px(i), py(lower[i]));
    s.ctx.fill();
    const past = (d: number[]) => d.slice(0, k + 1);
    plot(s, box, [
      { data: past(c.simple), color: C.muted, width: 1.4 },
      { data: past(c.truth), color: C.amber, width: 2 },
      { data: past(c.estimate), color: C.cobalt, width: 2 },
    ], { ...y, xmax: n - 1, grid: battery ? [0, 25, 50, 75, 100] : [0], label: battery ? 'State of charge, %' : 'Sideslip angle, degrees', xlabel: `${c.t[n - 1]} ${battery ? 'min' : 's'}` });
  }
  function drawExtra(s: Surface) {
    clear(s);
    if (!c) return;
    plot(s, { x: 0, y: 0, w: s.w, h: s.h }, [{ data: c.extra.slice(0, k + 1), color: C.platinum, width: 1.2 }],
      { ...limits(c.extra), xmax: c.t.length - 1, grid: [0], label: battery ? 'Measured current, A (positive: discharge)' : 'Lateral acceleration, m/s²' });
  }
  function show() {
    if (!c) return;
    k = Math.min(c.t.length - 1, Math.round(at * (c.t.length - 1)));
    root.querySelector('[data-out="pos"]')!.textContent = `${c.t[k]} ${battery ? 'min' : 's'}`;
    out('truth').textContent = `${c.truth[k].toFixed(digits)} ${unit}`;
    out('estimate').textContent = `${c.estimate[k].toFixed(digits)} ± ${(1.96 * c.sd[k]).toFixed(digits)} ${unit}`;
    out('rmse').textContent = battery ? `${c.rmse} points` : `${c.rmse.toFixed(2)}°`;
    out('simple').textContent = battery ? `${c.count} points` : `${c.gnss!.toFixed(2)}°`;
    draw(main); drawExtra(strip);
  }
  function frame(now: number) {
    if (!playing) return;
    at += Math.max(0, now - last) / 20000; // a clip takes 20 s
    last = now;
    if (at >= 1) { at = 1; run(false); }
    input.value = String(Math.round(at * 1000));
    show();
    requestAnimationFrame(frame);
  }
  function run(on: boolean) {
    playing = on;
    play.textContent = on ? 'Pause' : 'Play';
    if (on) { if (at >= 1) at = 0; last = performance.now(); requestAnimationFrame(frame); }
  }

  play.addEventListener('click', () => run(!playing));
  select.addEventListener('change', () => { c = clips[select.selectedIndex]; at = 0; run(!reducedMotion()); if (!playing) { at = 1; input.value = '1000'; } show(); });
  fetch(u(`data/replay-${battery ? 'battery' : 'vehicle'}.json`))
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then((d: { clips: Clip[] }) => {
      clips = d.clips;
      select.replaceChildren(...clips.map((x) => new Option(x.name)));
      select.dispatchEvent(new Event('change'));
    })
    .catch(() => { out('truth').textContent = 'The data could not be loaded'; });
}
