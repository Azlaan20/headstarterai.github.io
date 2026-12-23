// Replay of one held-out radar recording. The clusters and tracks were calculated in Python by
// scripts/build_replay.py of the radar project. This page only draws them.
import { u } from '../../lib/util';
import { C, surface, clear, bindRange, reducedMotion, type Surface } from './common';

interface Frame { t: number; clusters: number[][]; tracks: number[][]; labels: number[][] }

const REACH = 26, HALF = 17; // shown area in metres: ahead, and to each side
const TRAIL = 25;

export function mount(root: HTMLElement) {
  const play = root.querySelector<HTMLButtonElement>('[data-pause]')!;
  const out = (k: string) => root.querySelector<HTMLElement>(`[data-stat="${k}"]`)!;
  let frames: Frame[] = [], k = 0, playing = false, last = 0, at = 0;

  const map = surface(root.querySelector('[data-plot]')!, draw);
  const input = bindRange(root, 'pos', () => (frames.length ? `${frames[k].t.toFixed(1)} s` : ''), (v) => { at = v / 1000; show(); });
  input.addEventListener('input', (e) => { if (e.isTrusted) run(false); });

  function draw(s: Surface) {
    clear(s);
    if (!frames.length) return;
    const { ctx } = s, scale = Math.min(s.w / (2 * HALF), (s.h - 24) / REACH);
    const px = (x: number) => s.w / 2 + x * scale, py = (y: number) => s.h - 14 - y * scale;
    ctx.font = '12px Archivo, sans-serif';
    ctx.strokeStyle = C.axis; ctx.fillStyle = C.muted; ctx.lineWidth = 1;
    for (const r of [5, 10, 15, 20, 25]) {
      ctx.beginPath(); ctx.arc(px(0), py(0), r * scale, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.fillText(`${r} m`, px(0) + 4, py(r) - 4);
    }
    ctx.fillStyle = C.platinum;
    ctx.beginPath(); ctx.moveTo(px(0), py(0.7)); ctx.lineTo(px(-0.6), py(-0.3)); ctx.lineTo(px(0.6), py(-0.3)); ctx.fill();

    const f = frames[k];
    // where each current track came from
    ctx.strokeStyle = C.cobalt; ctx.lineWidth = 2; ctx.globalAlpha = 0.6;
    for (const [id] of f.tracks) {
      ctx.beginPath();
      for (let i = Math.max(0, k - TRAIL); i <= k; i++) {
        const p = frames[i].tracks.find((x) => x[0] === id);
        if (p) ctx.lineTo(px(p[1]), py(p[2]));
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (const [, x, y, moving, found] of f.labels) {
      ctx.strokeStyle = moving ? (found ? C.platinum : '#ff7b6b') : C.muted;
      ctx.setLineDash(moving ? [] : [3, 3]);
      ctx.lineWidth = moving && !found ? 2.5 : 1.6;
      ctx.beginPath(); ctx.arc(px(x), py(y), Math.max(7, 0.9 * scale), 0, 2 * Math.PI); ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.fillStyle = C.amber;
    for (const [x, y] of f.clusters) { ctx.beginPath(); ctx.arc(px(x), py(y), 3.5, 0, 2 * Math.PI); ctx.fill(); }
    ctx.fillStyle = C.cobalt;
    for (const [id, x, y] of f.tracks) {
      ctx.fillRect(px(x) - 5, py(y) - 5, 10, 10);
      ctx.fillStyle = C.white; ctx.fillText(String(id), px(x) + 9, py(y) - 7); ctx.fillStyle = C.cobalt;
    }
  }
  function show() {
    if (!frames.length) return;
    k = Math.min(frames.length - 1, Math.round(at * (frames.length - 1)));
    const f = frames[k], moving = f.labels.filter((x) => x[3]);
    root.querySelector('[data-out="pos"]')!.textContent = `${f.t.toFixed(1)} s`;
    out('found').textContent = `${moving.filter((x) => x[4]).length} of ${moving.length}`;
    out('tracks').textContent = String(f.tracks.length);
    draw(map);
  }
  function tick(now: number) {
    if (!playing) return;
    at += Math.max(0, now - last) / (1000 * frames[frames.length - 1].t); // original speed
    last = now;
    if (at >= 1) { at = 1; run(false); }
    input.value = String(Math.round(at * 1000));
    show();
    requestAnimationFrame(tick);
  }
  function run(on: boolean) {
    playing = on && frames.length > 0;
    play.textContent = playing ? 'Pause' : 'Play';
    if (playing) { if (at >= 1) at = 0; last = performance.now(); requestAnimationFrame(tick); }
  }
  play.addEventListener('click', () => run(!playing));
  fetch(u('data/replay-radar.json'))
    .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })
    .then((d: { frames: Frame[]; mota: number; mota_all: number }) => {
      frames = d.frames;
      out('mota').textContent = d.mota.toFixed(2);
      out('all').textContent = d.mota_all.toFixed(2);
      at = reducedMotion() ? 0.5 : 0;
      input.value = String(1000 * at);
      show(); run(!reducedMotion());
    })
    .catch(() => { out('found').textContent = 'The data could not be loaded'; });
}
