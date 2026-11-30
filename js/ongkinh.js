// DÒ ỐNG KÍNH CAMERA trên ảnh xám nhỏ (để KHOANH VÒNG đúng ống kính khi lời nói nhắc camera, như dựng tay).
// Ống kính = vùng TỐI, TRÒN, đứng thành CỤM ≥ 2 cái gần nhau, cỡ tương đương (cụm camera mặt lưng).
// Thuần JS (chạy được trong Node để kiểm thử). Trả [[x, y, r], ...] theo toạ độ ảnh vào, hoặc [] nếu không chắc.
export function timOngKinh(xam, w, h) {
  // 1) trung bình vùng (hộp 25×25) bằng ảnh tích phân → điểm tối hơn xung quanh rõ rệt
  const I = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { s += xam[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + s; } }
  const R = 12, toi = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1), y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1);
    const tb = (I[y1 * (w + 1) + x1] - I[y0 * (w + 1) + x1] - I[y1 * (w + 1) + x0] + I[y0 * (w + 1) + x0]) / ((x1 - x0) * (y1 - y0));
    const v = xam[y * w + x]; toi[y * w + x] = v < 95 && v < tb - 28 ? 1 : 0;
  }
  // 2) các mảng tối liền nhau
  const nhan = new Int32Array(w * h).fill(-1), ds = [], hang = new Int32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    if (!toi[i] || nhan[i] >= 0) continue;
    let dau = 0, cuoi = 0; hang[cuoi++] = i; nhan[i] = ds.length;
    let n = 0, sx = 0, sy = 0, xa = w, xb = 0, ya = h, yb = 0;
    while (dau < cuoi) {
      const p = hang[dau++], px = p % w, py = (p / w) | 0; n++; sx += px; sy += py;
      if (px < xa) xa = px; if (px > xb) xb = px; if (py < ya) ya = py; if (py > yb) yb = py;
      for (const q of [p - 1, p + 1, p - w, p + w]) { if (q < 0 || q >= w * h || !toi[q] || nhan[q] >= 0) continue; if ((q === p - 1 && px === 0) || (q === p + 1 && px === w - 1)) continue; nhan[q] = ds.length; hang[cuoi++] = q; }
    }
    ds.push({ n, cx: sx / n, cy: sy / n, bw: xb - xa + 1, bh: yb - ya + 1 });
  }
  // 3) lọc tròn: khung gần vuông, phủ kín hình tròn nội tiếp, cỡ 2,5–22% bề ngang
  const tron = ds.filter(c => {
    const d = Math.max(c.bw, c.bh), r = d / 2, ty = c.bw / c.bh;
    return ty > 0.72 && ty < 1.38 && r >= w * 0.025 && r <= w * 0.22 && c.n / (Math.PI * r * r) > 0.55;
  }).map(c => ({ ...c, r: Math.max(c.bw, c.bh) / 2 })).filter(c => {   // ống kính: trong tối, vành ngoài (mặt cụm camera) sáng hẳn — loại lá cây, bóng tối
    let si = 0, ni = 0, so = 0, no = 0;
    for (let y = Math.max(0, Math.floor(c.cy - 2 * c.r)); y <= Math.min(h - 1, Math.ceil(c.cy + 2 * c.r)); y++) for (let x = Math.max(0, Math.floor(c.cx - 2 * c.r)); x <= Math.min(w - 1, Math.ceil(c.cx + 2 * c.r)); x++) {
      const d = Math.hypot(x - c.cx, y - c.cy) / c.r, v = xam[y * w + x];
      if (d < 0.8) { si += v; ni++; } else if (d > 1.35 && d < 1.9) { so += v; no++; }
    }
    return ni && no && so / no - si / ni > 45;
  });
  // 4) cụm camera: ≥ 2 ống cỡ tương đương, tâm cách nhau ≤ 3,6 bán kính
  let tot = null;
  for (const a of tron) {
    const cum = tron.filter(b => Math.max(a.r, b.r) / Math.min(a.r, b.r) < 1.7 && Math.hypot(a.cx - b.cx, a.cy - b.cy) <= 3.6 * Math.max(a.r, b.r));
    if (cum.length >= 2 && cum.length <= 5) { const dt = cum.reduce((s, c) => s + c.n, 0); if (!tot || dt > tot.dt) tot = { cum, dt }; }
  }
  if (!tot) return [];
  const rs = tot.cum.map(c => c.r).sort((x, y) => x - y), tv = rs[(rs.length - 1) >> 1], deu = tot.cum.filter(c => Math.max(c.r, tv) / Math.min(c.r, tv) <= 1.2);   // ống kính cùng cụm to gần bằng nhau
  return deu.length >= 2 ? deu.map(c => [c.cx, c.cy, c.r]) : [];
}
