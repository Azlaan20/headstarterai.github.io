// Shared canvas helpers for the lab demos.
export const C = {
  amber: '#f0a23b',
  cobalt: '#6d8bff',
  platinum: '#d9dde1',
  muted: '#949ea8',
  grid: '#2a2f36',
  axis: '#363c45',
  bg: '#1f2328',
  white: '#fbfcfd',
};

export interface Surface { ctx: CanvasRenderingContext2D; w: number; h: number }

/** Keeps a canvas sharp at any size; calls draw() after each resize. */
export function surface(canvas: HTMLCanvasElement, draw: (s: Surface) => void): Surface {
  const ctx = canvas.getContext('2d')!;
  const s: Surface = { ctx, w: 0, h: 0 };
  const fit = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    s.w = Math.max(1, r.width);
    s.h = Math.max(1, r.height);
    canvas.width = Math.round(s.w * dpr);
    canvas.height = Math.round(s.h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(s);
  };
  new ResizeObserver(fit).observe(canvas);
  fit();
  return s;
}

export function clear(s: Surface, color = C.bg) {
  s.ctx.fillStyle = color;
  s.ctx.fillRect(0, 0, s.w, s.h);
}

/** Simple line plot of several series in a rectangle with light axes. */
export function plot(
  s: Surface,
  box: { x: number; y: number; w: number; h: number },
  series: { data: ArrayLike<number>; color: string; width?: number; alpha?: number }[],
  opts: { xmin?: number; xmax?: number; ymin: number; ymax: number; xs?: ArrayLike<number>; label?: string; xlabel?: string; ylabel?: string; grid?: number[] },
) {
  const { ctx } = s;
  const { x, y, w, h } = box;
  ctx.save();
  ctx.strokeStyle = C.axis;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  if (opts.grid) {
    ctx.strokeStyle = C.grid;
    for (const g of opts.grid) {
      const gy = y + h - ((g - opts.ymin) / (opts.ymax - opts.ymin)) * h;
      ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke();
    }
  }
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  for (const sr of series) {
    const n = sr.data.length;
    if (!n) continue;
    ctx.strokeStyle = sr.color;
    ctx.globalAlpha = sr.alpha ?? 1;
    ctx.lineWidth = sr.width ?? 1.5;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const xv = opts.xs ? opts.xs[i] : i;
      const x0 = opts.xmin ?? 0, x1 = opts.xmax ?? n - 1;
      const px = x + ((xv - x0) / (x1 - x0)) * w;
      const py = y + h - ((sr.data[i] - opts.ymin) / (opts.ymax - opts.ymin)) * h;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = C.muted;
  ctx.font = '12px Archivo, system-ui, sans-serif';
  if (opts.label) ctx.fillText(opts.label, x + 8, y + 16);
  if (opts.xlabel) { ctx.textAlign = 'right'; ctx.fillText(opts.xlabel, x + w - 6, y + h - 6); ctx.textAlign = 'left'; }
}

export function bindRange(root: HTMLElement, name: string, fmt: (v: number) => string, onChange: (v: number) => void) {
  const input = root.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
  const out = root.querySelector<HTMLElement>(`[data-out="${name}"]`);
  const update = () => {
    const v = Number(input.value);
    if (out) out.textContent = fmt(v);
    onChange(v);
  };
  input.addEventListener('input', update);
  update();
  return input;
}

export function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Reset button: restores every control to its initial (HTML) value. */
export function wireReset(root: HTMLElement, after?: () => void) {
  root.querySelector('[data-reset]')?.addEventListener('click', () => {
    root.querySelectorAll<HTMLInputElement>('input').forEach((el) => {
      if (el.type === 'checkbox') { el.checked = el.defaultChecked; el.dispatchEvent(new Event('change')); }
      else { el.value = el.defaultValue; el.dispatchEvent(new Event('input')); }
    });
    after?.();
  });
}

/** Seed field: integer >= 1; invalid input falls back to 1 and is shown. */
export function wireSeed(root: HTMLElement, onSeed: (seed: number) => void) {
  const el = root.querySelector<HTMLInputElement>('[name="seed"]');
  if (!el) return;
  const read = () => {
    let v = Math.floor(Number(el.value));
    if (!Number.isFinite(v) || v < 1) { v = 1; el.value = '1'; }
    onSeed(v);
  };
  el.addEventListener('change', read);
  read();
}
