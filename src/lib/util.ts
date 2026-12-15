const BASE = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : import.meta.env.BASE_URL + '/';

/** Base-aware internal link. Absolute URLs pass through unchanged. */
export function u(path = ''): string {
  if (/^(https?:|mailto:|#)/.test(path)) return path;
  return BASE + path.replace(/^\//, '');
}

/** Encode a path that may contain spaces or & (report file names). */
export function file(path: string): string {
  return u(path.split('/').map(encodeURIComponent).join('/'));
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SHORT = MONTHS.map((m) => m.slice(0, 3));

export function ym(value: string | null, short = false): string {
  if (!value) return 'Present';
  const [y, m] = value.split('-').map(Number);
  if (!m) return String(y);
  return `${(short ? SHORT : MONTHS)[m - 1]} ${y}`;
}

export function range(start: string, end: string | null, short = true): string {
  return `${ym(start, short)} – ${ym(end, short)}`;
}

/** Whole months between two YYYY-MM values (inclusive), end null = now. */
export function months(start: string, end: string | null, now = new Date()): number {
  const [sy, sm] = start.split('-').map(Number);
  const [ey, em] = end ? end.split('-').map(Number) : [now.getFullYear(), now.getMonth() + 1];
  return (ey - sy) * 12 + (em - sm) + 1;
}

export function duration(start: string, end: string | null): string {
  const n = months(start, end);
  const y = Math.floor(n / 12);
  const m = n % 12;
  const parts = [];
  if (y) parts.push(`${y} yr`);
  if (m) parts.push(`${m} mo`);
  return parts.join(' ');
}

export function slugify(s: string): string {
  return s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-');
}
