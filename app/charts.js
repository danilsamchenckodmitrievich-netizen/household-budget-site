// app/charts.js — small canvas charts drawn by hand, no library.
// drawDonut(canvas, slices) and drawBars(canvas, rows) paint with the
// household palette and label every value in plain text below the canvas.

function fitCanvas(canvas) {
  const ratio = window.devicePixelRatio || 1;
  const w = canvas.clientWidth || 600;
  const h = canvas.clientHeight || 260;
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  const ctx = canvas.getContext('2d');
  ctx.scale(ratio, ratio);
  return { ctx, w, h };
}

export function drawDonut(canvas, slices) {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const total = slices.reduce((s, x) => s + x.value, 0);
  if (total <= 0) {
    ctx.fillStyle = '#5d6b62';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('No spending in this month yet.', 16, h / 2);
    return;
  }
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) / 2 - 14;
  let start = -Math.PI / 2;
  for (const s of slices) {
    const angle = (s.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, start + angle);
    ctx.closePath();
    ctx.fillStyle = s.color;
    ctx.fill();
    start += angle;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--surface').trim() || '#fffdf7';
  ctx.fill();
  ctx.fillStyle = getComputedStyle(document.body).color || '#22302a';
  ctx.font = '700 20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy - 2);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('spent this month', cx, cy + 18);
  ctx.textAlign = 'left';
}

export function drawBars(canvas, rows) {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const max = Math.max(...rows.map((r) => r.value), 1);
  const barH = 26;
  const gap = 14;
  const labelW = 130;
  const valueW = 70;
  rows.forEach((row, i) => {
    const y = 8 + i * (barH + gap);
    if (y > h - 10) return;
    ctx.fillStyle = getComputedStyle(document.body).color || '#22302a';
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(row.label, 4, y + barH / 2 + 4);
    const bw = ((w - labelW - valueW - 8) * row.value) / max;
    ctx.fillStyle = row.color;
    ctx.fillRect(labelW, y, Math.max(bw, 2), barH);
    ctx.fillStyle = getComputedStyle(document.body).color || '#22302a';
    ctx.fillText('$' + Math.round(row.value).toLocaleString('en-US'), labelW + bw + 8, y + barH / 2 + 4);
  });
}

export function drawMonthlyBars(canvas, rows) {
  // rows: [{label, income, expense}] — paired bars per month.
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.clearRect(0, 0, w, h);
  const max = Math.max(...rows.flatMap((r) => [r.income, r.expense]), 1);
  const groupW = (w - 20) / rows.length;
  rows.forEach((row, i) => {
    const x0 = 10 + i * groupW;
    const bw = Math.min(34, (groupW - 30) / 2);
    const base = h - 30;
    const ih = ((base - 10) * row.income) / max;
    const eh = ((base - 10) * row.expense) / max;
    ctx.fillStyle = '#2f6f5e';
    ctx.fillRect(x0 + 8, base - ih, bw, ih);
    ctx.fillStyle = '#c65b4e';
    ctx.fillRect(x0 + 10 + bw, base - eh, bw, eh);
    ctx.fillStyle = getComputedStyle(document.body).color || '#22302a';
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(row.label, x0 + groupW / 2, h - 10);
    ctx.fillText('$' + Math.round(row.income).toLocaleString('en-US'), x0 + 8 + bw / 2, base - ih - 5);
    ctx.fillText('$' + Math.round(row.expense).toLocaleString('en-US'), x0 + 10 + bw + bw / 2, base - eh - 5);
  });
  ctx.textAlign = 'left';
}
