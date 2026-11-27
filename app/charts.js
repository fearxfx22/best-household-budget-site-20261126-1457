// Hand-rolled SVG charts: a spending donut and an income-vs-spending bar chart.
// No libraries, no images — the markup is built as strings and inserted by views.js.

function polar(cx, cy, r, angleDeg) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

function arcPath(cx, cy, r, startAngle, endAngle) {
  const [sx, sy] = polar(cx, cy, r, startAngle);
  const [ex, ey] = polar(cx, cy, r, endAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return `M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${ex.toFixed(1)} ${ey.toFixed(1)}`;
}

// slices: [{ label, value, color }]. Returns an SVG donut with a centre total.
export function donutChart(slices, centreLabel, centreValue) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = 110;
  const cy = 110;
  const r = 78;
  let angle = 0;
  let paths = '';
  for (const slice of slices) {
    if (slice.value <= 0) continue;
    const sweep = (slice.value / total) * 360;
    const start = angle;
    const end = angle + sweep;
    if (sweep >= 359.99) {
      paths += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${slice.color}" stroke-width="34" />`;
    } else {
      paths += `<path d="${arcPath(cx, cy, r, start, end - 0.6)}" fill="none" stroke="${slice.color}" stroke-width="34" stroke-linecap="butt" />`;
    }
    angle = end;
  }
  const legend = slices
    .filter((s) => s.value > 0)
    .map(
      (s) =>
        `<li><span class="swatch" style="background:${s.color}"></span>${s.label}<strong>${((s.value / total) * 100).toFixed(0)}%</strong></li>`,
    )
    .join('');
  return `<div class="donut-wrap">
    <svg viewBox="0 0 220 220" role="img" aria-label="Spending by category donut chart" class="donut">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e8e4db" stroke-width="34" />
      ${paths}
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-centre-value">${centreValue}</text>
      <text x="${cx}" y="${cy + 20}" text-anchor="middle" class="donut-centre-label">${centreLabel}</text>
    </svg>
    <ul class="legend">${legend}</ul>
  </div>`;
}

// rows: [{ month, income, spent }]. Grouped vertical bars with value labels.
export function barsChart(rows) {
  const W = 640;
  const H = 260;
  const padL = 46;
  const padB = 30;
  const padT = 26;
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spent)), 1);
  const grid = Math.ceil(max / 1000) * 1000;
  const y = (v) => padT + (H - padT - padB) * (1 - v / grid);
  const slot = (W - padL - 12) / rows.length;
  const barW = Math.min(30, slot * 0.32);
  let bars = '';
  let labels = '';
  rows.forEach((row, i) => {
    const x = padL + i * slot + slot / 2;
    bars += `<rect x="${(x - barW - 3).toFixed(1)}" y="${y(row.income).toFixed(1)}" width="${barW}" height="${(H - padB - y(row.income)).toFixed(1)}" rx="3" fill="#2f6f6a"><title>${row.month} income $${row.income}</title></rect>`;
    bars += `<rect x="${(x + 3).toFixed(1)}" y="${y(row.spent).toFixed(1)}" width="${barW}" height="${(H - padB - y(row.spent)).toFixed(1)}" rx="3" fill="#d9930d"><title>${row.month} spent $${row.spent}</title></rect>`;
    labels += `<text x="${x.toFixed(1)}" y="${H - 8}" text-anchor="middle" class="chart-axis">${row.month}</text>`;
  });
  const gridLines = [0, 0.5, 1]
    .map((f) => {
      const v = grid * f;
      return `<line x1="${padL}" y1="${y(v)}" x2="${W - 12}" y2="${y(v)}" class="chart-grid" />
        <text x="${padL - 8}" y="${y(v) + 4}" text-anchor="end" class="chart-axis">$${v.toLocaleString('en-US')}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Income versus spending bar chart" class="bars">
    ${gridLines}${bars}${labels}
  </svg>
  <p class="chart-key"><span class="key-dot" style="background:#2f6f6a"></span> Income <span class="key-dot" style="background:#d9930d"></span> Spending</p>`;
}
