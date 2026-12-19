"use strict";
/* A simple line chart drawn as SVG. */
function lineChart(values, {w = 640, h = 220, unit = ""} = {}) {
  if (values.length < 2) return `<p class="muted">Complete at least 2 tests to see your progress line.</p>`;
  const L = 40, R = 14, T = 14, B = 26, max = Math.max(10, Math.ceil(Math.max(...values) / 10) * 10);
  const X = i => L + i / (values.length - 1) * (w - L - R), Y = v => T + (1 - v / max) * (h - T - B);
  const grid = [0, .25, .5, .75, 1].map(f => `<line x1="${L}" x2="${w - R}" y1="${Y(max * f)}" y2="${Y(max * f)}" class="gl"/><text x="${L - 6}" y="${Y(max * f) + 4}" text-anchor="end">${Math.round(max * f)}</text>`).join("");
  const path = values.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
  const dots = values.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="4" class="pt"><title>${r1(v)}${unit}</title></circle>`).join("");
  return `<svg viewBox="0 0 ${w} ${h}" class="chart" role="img" aria-label="Typing speed over your last ${values.length} tests">${grid}<path d="${path}" class="ln"/>${dots}<text x="${L}" y="${h - 6}">oldest</text><text x="${w - R}" y="${h - 6}" text-anchor="end">latest</text></svg>`;
}
