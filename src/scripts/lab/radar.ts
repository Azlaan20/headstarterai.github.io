// FMCW chirp-sequence radar: synthesise the de-chirped IF signal for up to three
// point targets, compute the range-Doppler map with two FFTs and run a 2D CA-CFAR.
// Educational simulation with textbook parameters.
import { radarFrame, RADAR, type Target } from '../../lib/radar';
import { toCSV, download } from '../../lib/csv';
import { C, surface, clear, bindRange, plot, wireReset, wireSeed, type Surface } from './common';

const { N, M, Tc, dR, dV, B, fc } = RADAR;

export function mount(root: HTMLElement) {
  const mapCanvas = root.querySelector<HTMLCanvasElement>('[data-map]')!;
  const ifCanvas = root.querySelector<HTMLCanvasElement>('[data-if]')!;
  const detOut = root.querySelector<HTMLElement>('[data-stat="det"]')!;
  const faOut = root.querySelector<HTMLElement>('[data-stat="fa"]')!;
  let pending = 0;
  const targets: Target[] = [
    { r: 18, v: 6, a: 1, on: true },
    { r: 42, v: -9, a: 0.5, on: true },
    { r: 63, v: 2, a: 0.25, on: true },
  ];
  let snr = -6, pfaExp = 4, seed = 1;
  let frame = radarFrame(targets, snr, pfaExp, seed);
  let mag = frame.mag, det = frame.det, ifReal = frame.ifReal;

  function compute() {
    frame = radarFrame(targets, snr, pfaExp, seed);
    mag = frame.mag; det = frame.det; ifReal = frame.ifReal;
    detOut.textContent = `${frame.hit.filter((h, i) => h && targets[i].on).length} of ${targets.filter((t) => t.on).length}`;
    faOut.textContent = String(frame.falseAlarms);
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
  root.querySelector('[data-renoise]')?.addEventListener('click', () => {
    const el = root.querySelector<HTMLInputElement>('[name="seed"]')!; el.value = String(seed + 1); el.dispatchEvent(new Event('change'));
  });
  wireSeed(root, (v) => { seed = v; schedule(); });
  wireReset(root);
  root.querySelector('[data-export]')?.addEventListener('click', () => {
    const rows: Record<string, number[]> = { range_bin: [], range_m: [], doppler_bin: [], velocity_m_per_s: [], power_db_rel_max: [], cfar_detection: [] };
    let max = 0; for (const v of mag) max = Math.max(max, v);
    for (let m = 0; m < M; m++) for (let n = 0; n < N; n++) {
      const k = m * N + n;
      rows.range_bin.push(n); rows.range_m.push(n * dR); rows.doppler_bin.push(m - M / 2); rows.velocity_m_per_s.push((m - M / 2) * dV);
      rows.power_db_rel_max.push(10 * Math.log10(mag[k] / max + 1e-15)); rows.cfar_detection.push(det[k]);
    }
    const params: Record<string, string | number> = { demo: 'FMCW range-Doppler map (educational simulation, synthetic data)', carrier_Hz: fc, bandwidth_Hz: B, chirp_s: Tc, samples_per_chirp: N, chirps: M, snr_per_sample_dB: snr, cfar_pfa: `1e-${pfaExp}`, cfar_guard_cells: RADAR.G, cfar_training_cells: RADAR.T, seed };
    targets.forEach((t, i) => (params[`target${i + 1}`] = t.on ? `range ${t.r} m, velocity ${t.v} m/s, amplitude ${t.a}` : 'off'));
    download(`fmcw-range-doppler-seed${seed}.csv`, toCSV(params, rows));
  });
  function schedule() { if (!pending) pending = requestAnimationFrame(() => { pending = 0; redraw(); }); }
  root.querySelector('[data-params]')!.textContent = `Range resolution ${dR.toFixed(2)} m, maximum range ${(dR * N).toFixed(0)} m, velocity resolution ${dV.toFixed(2)} m/s, unambiguous ±${(dV * M / 2).toFixed(1)} m/s.`;
  redraw();
}
