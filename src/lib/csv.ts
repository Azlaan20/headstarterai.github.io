// CSV export for the lab demos. Parameter lines start with '#' so the file
// documents how to reproduce it; columns carry SI units in their names.
export function toCSV(params: Record<string, string | number | boolean>, columns: Record<string, ArrayLike<number>>): string {
  const names = Object.keys(columns);
  const n = Math.min(...names.map((k) => columns[k].length));
  const head = Object.entries(params).map(([k, v]) => `# ${k}: ${String(v).replace(/[\r\n]/g, ' ')}`);
  const rows = [names.join(',')];
  for (let i = 0; i < n; i++) rows.push(names.map((k) => fmt(columns[k][i])).join(','));
  return [...head, ...rows].join('\n') + '\n';
}

function fmt(v: number) {
  return Number.isFinite(v) ? (Math.abs(v) >= 1e4 || (Math.abs(v) < 1e-3 && v !== 0) ? v.toExponential(6) : +v.toFixed(6) + '') : 'NaN';
}

export function download(name: string, text: string) {
  const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
