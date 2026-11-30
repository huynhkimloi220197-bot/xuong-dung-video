// THƯ VIỆN HIỆU ỨNG do bộ đạo diễn gọi (vẽ trên canvas, không cần CapCut).
// Hai "khe" để chữ không chồng nhau: khe TRÊN (nhãn máy, bước) ở y=210, khe DƯỚI (số, giá, xong, follow) ở y≈1290 — trên phụ đề (1500).
import { CHUAN } from './config.js';
import * as E from './effects.js';
import { datY } from './bocuc.js';
const { W, H } = CHUAN, Y_TREN = CHUAN.an_toan.y_nhan, Y_DUOI = 1290;
const XANH_LA = [60, 220, 120];

// độ hiện: nảy vào 0.3s, mờ ra 0.25s cuối
const vao = (u, dai) => ({ s: E.nay(u / 0.3), a: Math.min(1, Math.max(0, (dai - u) / 0.25)) });

let _tam = null;
const tam = () => { if (!_tam) { _tam = document.createElement('canvas'); _tam.width = W; _tam.height = H; } return _tam; };

// CHIA ĐÔI: trên = clip kia (anhKhac), dưới = clip hiện tại; lấy dải giữa của mỗi khung
export function chiaDoi(ctx, h, u, anhKhac) {
  if (!anhKhac) return;
  const c = tam(), cc = c.getContext('2d'); cc.drawImage(ctx.canvas, 0, 0);
  const k = E.ease(u / 0.35), nua = H / 2, sy = H * 0.25;
  ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(anhKhac, 0, sy, W, nua, -W * (1 - k), 0, W, nua);        // trượt từ trái vào
  ctx.drawImage(c, 0, sy, W, nua, W * (1 - k), nua, W, nua);              // trượt từ phải vào
  ctx.fillStyle = '#fff'; ctx.fillRect(0, nua - 4, W * k, 8); ctx.restore();
  const a = vao(u, h.dai);
  E.chip(ctx, h.trai, 120, CHUAN.mau.xam || [170, 170, 170], 40, W / 2, a.s);
  E.chip(ctx, h.phai, nua + 120, CHUAN.mau.troi, 40, W / 2, a.s);
}

function nhan(ctx, h, u, Y = Y_TREN) { const a = vao(u, h.dai); ctx.save(); ctx.globalAlpha = a.a; E.chip(ctx, h.chu, Y, E.MAU.nhan, E.vuaChu(ctx, h.chu, 'BVX', 46, 860), W / 2, a.s); ctx.restore(); }

function buoc(ctx, h, u, Y = Y_TREN) {
  const a = vao(u, h.dai), dau = h.nhanSo || 'BƯỚC', txt = h.ten ? `${dau} ${h.so} · ${h.ten}` : `${dau} ${h.so}`;
  ctx.save(); ctx.globalAlpha = a.a;
  const px = E.vuaChu(ctx, txt, 'BVX', 46, 860); E.chip(ctx, txt, Y, E.MAU.nhan, px, W / 2, a.s);
  ctx.restore();
}

// số phát sáng: chữ to, quầng nhấp nháy, gạch chân chạy
function so(ctx, h, u, Y = Y_DUOI) {
  const a = vao(u, h.dai), px = E.vuaChu(ctx, h.chu, 'Anton', 190, 900), nhip = 1 + 0.03 * Math.sin(u * 12);
  ctx.save(); ctx.globalAlpha = a.a;
  E.chuGradient(ctx, h.chu, 'Anton', px, W / 2, Y, a.s * nhip, CHUAN.mau.trang, E.MAU.nhan, E.MAU.sang);
  ctx.font = E.font('Anton', px); const w = ctx.measureText(h.chu).width * a.s, k = E.ease((u - 0.2) / 0.4);
  ctx.fillStyle = E.rgb(E.MAU.nhan); ctx.fillRect(W / 2 - w / 2, Y + px * 0.55, w * k, 10);
  ctx.restore();
}

// thẻ giá: nền vàng, chữ đen, nhãn "GIÁ" nhỏ nghiêng
function gia(ctx, h, u, Y = Y_DUOI) {
  const a = vao(u, h.dai); if (a.s <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a.a; ctx.translate(W / 2, Y); ctx.rotate(-3 * Math.PI / 180); ctx.scale(a.s, a.s);
  const px = E.vuaChu(ctx, h.chu, 'Anton', 150, 780); ctx.font = E.font('Anton', px);
  const w = ctx.measureText(h.chu).width + 120, hh = px + 70;
  ctx.shadowColor = 'rgba(255,200,61,0.7)'; ctx.shadowBlur = 40; ctx.fillStyle = E.rgb(CHUAN.mau.vang);
  ctx.beginPath(); ctx.roundRect(-w / 2, -hh / 2, w, hh, 30); ctx.fill(); ctx.shadowBlur = 0;
  ctx.fillStyle = '#141414'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(h.chu, 0, 6);
  // nhãn đỏ "GIÁ CHỈ" ngồi trên mép trái thẻ
  ctx.font = E.font('BVX', 44); const lw = ctx.measureText('GIÁ CHỈ').width + 44, lh = 66;
  ctx.translate(-w / 2 + lw / 2 + 10, -hh / 2 - 8); ctx.rotate(-3 * Math.PI / 180);
  ctx.fillStyle = E.rgb(CHUAN.mau.hong_follow); ctx.beginPath(); ctx.roundRect(-lw / 2, -lh / 2, lw, lh, lh / 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillText('GIÁ CHỈ', 0, 3);
  ctx.restore();
}

function xong(ctx, h, u, Y = Y_DUOI) {
  const a = vao(u, h.dai); if (a.s <= 0.01) return;
  ctx.save(); ctx.globalAlpha = a.a;
  const r = 70 * a.s, cx = W / 2 - 170, k = E.ease((u - 0.15) / 0.35);
  ctx.fillStyle = E.rgb(XANH_LA); ctx.beginPath(); ctx.arc(cx, Y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 14 * a.s; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
  const p = [[cx - r * 0.45, Y], [cx - r * 0.1, Y + r * 0.35], [cx + r * 0.5, Y - r * 0.35]];
  ctx.moveTo(...p[0]); if (k < 0.5) ctx.lineTo(p[0][0] + (p[1][0] - p[0][0]) * k * 2, p[0][1] + (p[1][1] - p[0][1]) * k * 2);
  else { ctx.lineTo(...p[1]); ctx.lineTo(p[1][0] + (p[2][0] - p[1][0]) * (k - 0.5) * 2, p[1][1] + (p[2][1] - p[1][1]) * (k - 0.5) * 2); }
  ctx.stroke(); ctx.restore();
  ctx.save(); ctx.globalAlpha = a.a; E.chu(ctx, 'XONG!', 'Anton', 150, W / 2 + 80, Y, CHUAN.mau.trang, 6, a.s); ctx.restore();
}

// nút FOLLOW đỏ + BÌNH LUẬN kính, có vòng sóng quanh nút follow
function cta(ctx, h, u, Y = Y_DUOI) {
  const a = vao(u, h.dai); if (a.s <= 0.01) return;
  const px = 50; ctx.font = E.font('BVX', px);
  const t1 = '+ FOLLOW', t2 = 'BÌNH LUẬN', w1 = ctx.measureText(t1).width + 80, w2 = ctx.measureText(t2).width + 80, hh = 104, gap = 30;
  const x1 = W / 2 - (w1 + w2 + gap) / 2, x2 = x1 + w1 + gap, y0 = Y - hh / 2;
  ctx.save(); ctx.globalAlpha = a.a; ctx.translate(W / 2, Y); ctx.scale(a.s, a.s); ctx.translate(-W / 2, -Y);
  const p = (u * 1.2) % 1; ctx.strokeStyle = E.rgb(CHUAN.mau.hong_follow || [254, 44, 85], 0.8 * (1 - p)); ctx.lineWidth = 6;
  ctx.beginPath(); ctx.roundRect(x1 - 30 * p, y0 - 30 * p, w1 + 60 * p, hh + 60 * p, hh / 2 + 30 * p); ctx.stroke();
  ctx.fillStyle = E.rgb(CHUAN.mau.hong_follow || [254, 44, 85]); ctx.beginPath(); ctx.roundRect(x1, y0, w1, hh, hh / 2); ctx.fill();
  E.chu(ctx, t1, 'BVX', px, x1 + w1 / 2, Y, CHUAN.mau.trang);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = a.a; E.theKinh(ctx, [x2, y0, x2 + w2 * a.s, y0 + hh], hh / 2, 0.45); E.chu(ctx, t2, 'BVX', px, x2 + w2 / 2, Y, CHUAN.mau.trang, 0, a.s); ctx.restore();
  if (h.cuaHang) { ctx.save(); ctx.globalAlpha = a.a; E.chip(ctx, 'GHÉ ' + h.cuaHang.toUpperCase(), Y - 150, E.MAU.nhan, 40, W / 2, a.s); ctx.restore(); }
}

// BIỂU TƯỢNG NHẤN: vòng kính + hình vẽ (camera, pin, màn hình, bóng đèn, lấp lánh, quà, khiên) — nảy vào, mờ ra
const MAU_BIEU = { camera: [110, 190, 255], pin: [95, 211, 138], man: [110, 190, 255], den: [255, 200, 61], sao: [255, 200, 61], qua: [254, 44, 85], khien: [110, 190, 255] };
function bieu(ctx, h, u, Y = Y_DUOI) {
  const a = vao(u, h.dai); if (a.s <= 0.01) return; const m = MAU_BIEU[h.ten] || CHUAN.mau.vang, k = E.ease((u - 0.15) / 0.5);
  ctx.save(); ctx.globalAlpha = a.a; ctx.translate(W / 2, Y); ctx.scale(a.s, a.s);
  ctx.shadowColor = E.rgb(m, 0.8); ctx.shadowBlur = 36; ctx.fillStyle = 'rgba(14,16,22,0.72)'; ctx.beginPath(); ctx.arc(0, 0, 78, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  ctx.lineWidth = 5; ctx.strokeStyle = E.rgb(m); ctx.beginPath(); ctx.arc(0, 0, 78, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const v = h.ten;
  if (v === 'camera') { ctx.beginPath(); ctx.roundRect(-40, -24, 80, 54, 12); ctx.fill(); ctx.beginPath(); ctx.roundRect(-14, -35, 28, 14, 4); ctx.fill(); ctx.fillStyle = '#141820'; ctx.beginPath(); ctx.arc(0, 3, 18, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = E.rgb(m); ctx.beginPath(); ctx.arc(0, 3, 9, 0, Math.PI * 2); ctx.fill(); }
  else if (v === 'pin') { ctx.beginPath(); ctx.roundRect(-38, -20, 68, 40, 8); ctx.stroke(); ctx.fillRect(32, -8, 8, 16); ctx.fillStyle = E.rgb(m); ctx.fillRect(-31, -13, 54 * (0.25 + 0.75 * k), 26); }
  else if (v === 'man') { ctx.beginPath(); ctx.roundRect(-25, -42, 50, 84, 10); ctx.stroke(); const gr = ctx.createLinearGradient(0, -34, 0, 34); gr.addColorStop(0, E.rgb(m)); gr.addColorStop(1, E.rgb(CHUAN.mau.hong_follow)); ctx.fillStyle = gr; ctx.globalAlpha *= 0.4 + 0.6 * k; ctx.fillRect(-18, -34, 36, 66); }
  else if (v === 'den') { ctx.fillStyle = E.rgb(m); ctx.beginPath(); ctx.arc(0, -10, 25, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(-11, 16, 22, 7); ctx.fillRect(-9, 26, 18, 6); ctx.strokeStyle = E.rgb(m); ctx.lineWidth = 5; for (let i = 0; i < 5; i++) { const g = -Math.PI * (0.15 + 0.175 * i); ctx.beginPath(); ctx.moveTo(Math.cos(g) * 34, -10 + Math.sin(g) * 34); ctx.lineTo(Math.cos(g) * (34 + 10 * k), -10 + Math.sin(g) * (34 + 10 * k)); ctx.stroke(); } }
  else if (v === 'sao') { const sao = (x, y, r, kk) => { ctx.beginPath(); for (let i = 0; i < 8; i++) { const g = i * Math.PI / 4, rr = i % 2 ? r * 0.28 : r * kk; ctx.lineTo(x + Math.cos(g) * rr, y + Math.sin(g) * rr); } ctx.closePath(); ctx.fill(); }; ctx.fillStyle = E.rgb(m); sao(-6, 4, 40, 1 + 0.1 * Math.sin(u * 14)); ctx.fillStyle = '#fff'; sao(30, -28, 16, 1 + 0.2 * Math.sin(u * 18 + 1)); }
  else if (v === 'qua') { ctx.fillStyle = E.rgb(m); ctx.fillRect(-30, -6, 60, 40); ctx.fillRect(-35, -20, 70, 15); ctx.fillStyle = '#fff'; ctx.fillRect(-5, -20, 10, 54); ctx.beginPath(); ctx.ellipse(-12, -27, 12, 8, -0.5, 0, Math.PI * 2); ctx.ellipse(12, -27, 12, 8, 0.5, 0, Math.PI * 2); ctx.fill(); }
  else if (v === 'khien') { ctx.fillStyle = E.rgb(m); ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(32, -28); ctx.quadraticCurveTo(32, 20, 0, 40); ctx.quadraticCurveTo(-32, 20, -32, -28); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-13, 0); ctx.lineTo(-3, 11); ctx.lineTo(15, -11); ctx.stroke(); }
  ctx.restore();
}

// ===== HIỆU ỨNG KIỂU DỰNG TAY (chuyển từ bộ dựng code: K18 PRO, video camera X10, sổ tay CapCut) =====
const lap = (a, b, k) => a + (b - a) * k;
// THẺ THÔNG SỐ: nhãn (cái gì) · SỐ to vàng phát sáng chạy lên · lợi ích (FABE) — hiện suốt cảnh của nó
function demSo(chu, k) {   // "200MP" chạy 0→200, "8,35MM" chạy 0,00→8,35
  const m = chu.match(/^([\d.,]+)(.*)$/); if (!m) return chu;
  const thap = (m[1].split(',')[1] || '').length, v = parseFloat(m[1].replace(/\./g, '').replace(',', '.')); if (!isFinite(v)) return chu;
  return (v * k).toFixed(thap).replace('.', ',') + m[2];
}
function theSo(ctx, h, u, Y) {
  const a = vao(u, h.dai); if (a.s <= 0.01) return; const k = E.ease(u / 0.75), so = demSo(h.so, k);
  ctx.save(); ctx.globalAlpha = a.a;
  const px = E.vuaChu(ctx, h.so, 'Anton', 185, 880), y = Y - 10, nhip = 1 + 0.025 * Math.sin(u * 11);
  ctx.font = E.font('Anton', px); ctx.textBaseline = 'middle'; const m = ctx.measureText(h.so), len = m.actualBoundingBoxAscent || px * 0.45, xuong = m.actualBoundingBoxDescent || px * 0.4;
  if (h.nhan) { const pl = E.vuaChu(ctx, h.nhan, 'BVX', 50, 900); E.chu(ctx, h.nhan, 'BVX', pl, W / 2, y - len * 1.15 - 26 - pl / 2, CHUAN.mau.trang, 4, a.s); }   // nhãn luôn cách đỉnh số, kể cả lúc số nảy to (0.10: số đè nhãn)
  E.chuGradient(ctx, so, 'Anton', px, W / 2, y, a.s * nhip, CHUAN.mau.trang, E.MAU.nhan, E.MAU.sang);
  const w = m.width * a.s, yg = y + xuong + 14; ctx.fillStyle = E.rgb(E.MAU.nhan); ctx.fillRect(W / 2 - w / 2, yg, w * E.ease((u - 0.25) / 0.5), 9);
  if (h.loi) { const t = '→ ' + h.loi, pl = E.vuaChu(ctx, t, 'BVX', 42, 820), k2 = E.nay((u - 0.55) / 0.3); if (k2 > 0.01) E.chip(ctx, t, yg + 70, E.MAU.nhan, pl, W / 2, k2); }
  ctx.restore();
}
// THẺ KẾT Ô TÌM KIẾM tên kênh + nút follow (#17 sổ tay CapCut)
function timKenh(ctx, h, u, Y) {
  const a = vao(u, h.dai); if (a.s <= 0.01) return;
  const ten = h.ten || '', n = Math.max(0, Math.min(ten.length, Math.floor((u - 0.25) / 0.05))), go = ten.slice(0, n) + (u % 0.6 < 0.3 && n < ten.length + 1 ? '|' : '');
  ctx.save(); ctx.globalAlpha = a.a; ctx.translate(W / 2, Y - 40); ctx.scale(a.s, a.s);
  const bw = 820, bh = 112; ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 30; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(-bw / 2, -bh / 2, bw, bh, bh / 2); ctx.fill(); ctx.shadowBlur = 0;
  ctx.strokeStyle = '#8a8f99'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(-bw / 2 + 62, -6, 20, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-bw / 2 + 76, 9); ctx.lineTo(-bw / 2 + 92, 25); ctx.stroke();
  ctx.font = E.font('BVX', 46); ctx.fillStyle = '#16181d'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(go, -bw / 2 + 112, 2);
  ctx.fillStyle = E.rgb(CHUAN.mau.hong_follow); ctx.beginPath(); ctx.roundRect(bw / 2 - 190, -bh / 2 + 14, 172, bh - 28, (bh - 28) / 2); ctx.fill();
  ctx.font = E.font('BVX', 34); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText('Tìm kiếm', bw / 2 - 104, 2);
  ctx.restore();
  const k = E.nay((u - 0.5) / 0.3); if (k > 0.01) { ctx.save(); ctx.globalAlpha = a.a; E.chip(ctx, '+ FOLLOW', Y + 110, CHUAN.mau.hong_follow, 46, W / 2, k); ctx.restore(); }
}
// ĐỒNG HỒ BẤM GIỜ chạy tới số phút đã nói (sạc nhanh…) — học từ video top TikTok
function dongHo(ctx, h, u, Y) {
  const a = vao(u, h.dai); if (a.s <= 0.01) return; const k = E.ease((u - 0.2) / 1.4), r = 105, cy = Y - 20;
  ctx.save(); ctx.globalAlpha = a.a; ctx.translate(W / 2 - 170, cy); ctx.scale(a.s, a.s);
  ctx.fillStyle = 'rgba(14,16,22,.78)'; ctx.beginPath(); ctx.arc(0, 0, r + 18, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = E.rgb(E.MAU.nhan); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 0); const g = -Math.PI / 2 + Math.PI * 2 * ((k * 6) % 1); ctx.lineTo(Math.cos(g) * r * 0.72, Math.sin(g) * r * 0.72); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  const m = Math.floor(h.phut * k), sg = Math.floor((h.phut * k - m) * 60), chu = `${String(m).padStart(2, '0')}:${String(sg).padStart(2, '0')}`;
  ctx.save(); ctx.globalAlpha = a.a; E.chuGradient(ctx, chu, 'Anton', 150, W / 2 + 150, cy - (h.nhan ? 20 : 0), a.s, CHUAN.mau.trang, E.MAU.nhan, E.MAU.sang);
  if (h.nhan) E.chu(ctx, `${h.nhan} ${String(h.phut).replace('.', ',')} PHÚT`, 'BVX', 40, W / 2 + 150, cy + 85, CHUAN.mau.trang, 4, a.s); ctx.restore();
}
// SỐ KHỔNG LỒ QUÉT NGANG giữa các mục (#14 chuyển phần bằng chữ khổng lồ)
export function soLon(ctx, h, u) {
  const k = u / h.dai; if (k < 0 || k > 1) return;
  const x = lap(-W * 0.55, W * 1.55, E.ease(k * 1.15)), px = 980;
  ctx.save(); ctx.font = E.font('Anton', px); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 3; i >= 0; i--) { ctx.globalAlpha = (i ? 0.12 : 0.42) * Math.sin(Math.PI * k); ctx.fillStyle = i ? E.rgb(E.MAU.nhan) : '#fff'; ctx.fillText(String(h.so), x - i * 70, H * 0.46); }
  ctx.restore();
}
// ĐƯỜNG TỐC ĐỘ (manga) quanh khung — cho "nhanh, mượt, 144Hz, không giật lag"
export function tocDo(ctx, h, u, f) {
  const a = Math.min(1, u / 0.12, (h.dai - u) / 0.25); if (a <= 0) return;
  let sd = (f * 9301 + 49297) % 233280; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  ctx.save(); ctx.globalAlpha = 0.8 * a; ctx.strokeStyle = '#fff'; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(255,255,255,.6)'; ctx.shadowBlur = 8;
  for (let i = 0; i < 44; i++) {
    const g = rnd() * Math.PI * 2, r0 = Math.hypot(W, H) * 0.55, r1 = r0 * lap(0.55, 0.8, rnd());
    ctx.lineWidth = lap(3, 11, rnd()); ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(g) * r0, H * 0.48 + Math.sin(g) * r0); ctx.lineTo(W / 2 + Math.cos(g) * r1, H * 0.48 + Math.sin(g) * r1); ctx.stroke();
  }
  ctx.restore();
}
// HẠT: lấp lánh (khi khoanh / hiện số), tim bay (kêu gọi), pháo giấy (mở đầu)
export function hat(ctx, h, u) {
  const k = u / h.dai; if (k < 0 || k > 1) return;
  let sd = Math.floor(h.t * 1000) % 233280 + 7; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280;
  const cx = h.x ?? W / 2, cy = h.y ?? H * 0.3, n = h.n || 14;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const g = rnd() * Math.PI * 2, d = lap(60, h.r || 300, rnd()), tre = rnd() * 0.35, kk = Math.max(0, Math.min(1, (k - tre) / (1 - tre)));
    if (kk <= 0) continue; const s = Math.sin(Math.PI * kk), x = cx + Math.cos(g) * d * (0.6 + 0.4 * kk), y = cy + Math.sin(g) * d * (0.6 + 0.4 * kk) - (h.kieu === 'tim' ? 260 * kk : 0);
    ctx.globalAlpha = s;
    if (h.kieu === 'tim') { ctx.fillStyle = E.rgb(CHUAN.mau.hong_follow); const r = 16 + 10 * rnd(); ctx.beginPath(); ctx.moveTo(x, y + r * 0.9); ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.6, y - r * 1.3, x, y - r * 0.45); ctx.bezierCurveTo(x + r * 0.6, y - r * 1.3, x + r * 1.6, y - r * 0.2, x, y + r * 0.9); ctx.fill(); }
    else if (h.kieu === 'phao') { ctx.fillStyle = ['#ffc83d', '#fe2c55', '#25f4ee', '#ffffff'][i % 4]; ctx.save(); ctx.translate(x, y + 200 * kk * kk); ctx.rotate(g + kk * 6); ctx.fillRect(-9, -4, 18, 8); ctx.restore(); }
    else { const r = (14 + 16 * rnd()) * s; ctx.fillStyle = i % 3 ? '#fff' : E.rgb(E.MAU.nhan); ctx.beginPath(); for (let j = 0; j < 8; j++) { const gg = j * Math.PI / 4, rr = j % 2 ? r * 0.25 : r; ctx.lineTo(x + Math.cos(gg) * rr, y + Math.sin(gg) * rr); } ctx.closePath(); ctx.fill(); }
  }
  ctx.restore();
}
// KHOANH ỐNG KÍNH: vòng sáng vẽ dần quanh từng ống + sóng lan (vẽ trong lớp hình, theo đúng phép zoom của cảnh)
export function vongOng(ctx, ds, u) {
  ctx.save();
  ds.forEach(([x, y, r], i) => {
    const k = E.ease((u - i * 0.18) / 0.45); if (k <= 0) return; const rr = r * 1.32;
    ctx.shadowColor = E.rgb(E.MAU.nhan, 0.9); ctx.shadowBlur = 22; ctx.strokeStyle = E.rgb(E.MAU.nhan); ctx.lineWidth = Math.max(5, r * 0.12);
    ctx.beginPath(); ctx.arc(x, y, rr, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
    const p = ((u - i * 0.18) * 1.3) % 1; if (u > 0.5) { ctx.shadowBlur = 0; ctx.strokeStyle = E.rgb(E.MAU.nhan, 0.7 * (1 - p)); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, rr * (1 + 0.6 * p), 0, Math.PI * 2); ctx.stroke(); }
    if (ds.length > 1 && k > 0.6) {   // số thứ tự ống (1, 2…) ở góc trên trái vòng
      const bx = x - rr * 0.72, by = y - rr * 0.72, br = Math.max(16, r * 0.26) * E.nay((k - 0.6) / 0.4); ctx.shadowBlur = 0;
      ctx.fillStyle = E.rgb(CHUAN.mau.vang); ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#141414'; ctx.font = E.font('BVX', br * 1.2); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), bx, by + br * 0.06); }
  });
  ctx.restore();
}

// bọc: đặt ở tâm dọc Y, thu nhỏ S quanh tâm đó
const boc = f => (ctx, h, u, Y, S = 1) => { ctx.save(); ctx.translate(W / 2, Y); ctx.scale(S, S); ctx.translate(-W / 2, -Y); try { f(ctx, h, u, Y); } finally { ctx.restore(); } };
const VE = { nhan: boc(nhan), buoc: boc(buoc), so: boc(so), gia: boc(gia), xong: boc(xong), cta: boc(cta), bieu: boc(bieu), the_so: boc(theSo), tim_kenh: boc(timKenh), dong_ho: boc(dongHo) };
// chiều cao từng nhóm chữ (để đặt vào dải trống, để tự soát)
export const CAO = { nhan: [Y_TREN, 100], buoc: [Y_TREN, 100], so: [Y_TREN, 260], gia: [Y_TREN, 280], xong: [Y_TREN, 170], cta: [Y_TREN, 180], bieu: [Y_TREN, 170], the_so: [Y_TREN, 385], tim_kenh: [Y_TREN, 300], dong_ho: [Y_TREN, 300], chen: 200 };
const CHU = new Set(['nhan', 'buoc', 'so', 'gia', 'xong', 'cta', 'bieu', 'the_so', 'tim_kenh', 'dong_ho']);
// BỐ CỤC MỘT VÙNG: chữ chỉ nằm ở dải trống trên đầu (y ≥ 285 tới đỉnh tóc − 30); không có mặt thì dải 285…780
export function dai(mr, the = false) {
  if (the) return [230, 540];
  if (!mr) return [285, 780];
  return [285, Math.min(780, mr[1] - 0.5 * mr[3] - 30)];
}
// mỗi lúc ĐÚNG 1 nhóm chữ: nhóm bắt đầu sau cùng thắng (biểu tượng chỉ khi không có gì khác)
export function nhomDangChay(hieu, t) {
  let tot = null;
  for (const h of hieu) { if (!CHU.has(h.loai) || t < h.t || t >= h.t + h.dai) continue; if (!tot || (tot.loai === 'bieu' && h.loai !== 'bieu') || (h.t >= tot.t && !(h.loai === 'bieu' && tot.loai !== 'bieu'))) tot = h; }
  return tot;
}
export function dangChay(hieu, t) { const kq = { tren: nhomDangChay(hieu, t), duoi: null, chia: null, bieu: null }; for (const h of hieu) if (h.loai === 'chia_doi' && t >= h.t && t < h.t + h.dai) kq.chia = h; return kq; }
function ve1(ctx, h, t, mr, the) {
  const [y0, y1] = dai(mr, the), c = CAO[h.loai][1], cao = y1 - y0; if (cao < 110) return false;   // không còn chỗ trống: bỏ chữ (không đè mặt)
  const s = Math.min(1, cao / c), y = y0 + (c * s) / 2 + (h.loai === 'the_so' ? 0 : 10);
  VE[h.loai](ctx, h, t - h.t, y, s); return true;
}
// vẽ nhóm chữ đang chạy + trang trí (số khổng lồ, tốc độ, hạt). anhChia: Map(h → canvas clip kia). mr: mặt trong khung. the: đang ở bố cục thẻ
export function veHieu(ctx, kh, t, anhChia, mr = null, the = false, f = 0) {
  if (!kh.hieu?.length) return;
  const hookDangHien = kh.hook && t < (kh.hook.dai || 3), chia = kh.hieu.find(h => h.loai === 'chia_doi' && t >= h.t && t < h.t + h.dai);
  if (chia) chiaDoi(ctx, chia, t - chia.t, anhChia?.get(chia));
  const coChia = chia && anhChia?.get(chia);
  for (const h of kh.hieu) {
    if (t < h.t || t >= h.t + h.dai) continue;
    if (h.loai === 'toc_do') tocDo(ctx, h, t - h.t, f);
    else if (h.loai === 'so_lon') soLon(ctx, h, t - h.t);
  }
  const g = nhomDangChay(kh.hieu, t), coChen = (kh.chen || []).some(c => t >= c.t && t < c.t + (c.dai || 2.5));   // chữ chèn đang hiện = nhóm chữ của lúc đó
  if (g && !hookDangHien && !coChia && !coChen) ve1(ctx, g, t, mr, the);
  for (const h of kh.hieu) if (h.loai === 'hat' && t >= h.t && t < h.t + h.dai) hat(ctx, h, t - h.t);
}

// tiếng đi kèm từng hiệu ứng
export const TIENG = { bieu: ['pop', -24], nhan: ['pop', -20], buoc: ['tich', -18], so: ['ding', -20], the_so: ['ding', -18], gia: ['ding', -18], xong: ['tada', -20], cta: ['pop', -18], chia_doi: ['vut_zoom', -20], vong: ['chuong', -21], so_lon: ['vut_zoom', -17], toc_do: ['vut_zoom', -21], tim_kenh: ['pop', -19], dong_ho: ['tich', -18], cu: ['vut_zoom', -22] };
