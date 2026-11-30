// THƯ VIỆN HIỆU ỨNG do bộ đạo diễn gọi (vẽ trên canvas, không cần CapCut).
// Hai "khe" để chữ không chồng nhau: khe TRÊN (nhãn máy, bước) ở y=210, khe DƯỚI (số, giá, xong, follow) ở y≈1290 — trên phụ đề (1500).
import { CHUAN } from './config.js';
import * as E from './effects.js';
import { datY } from './bocuc.js';
const { W, H } = CHUAN, Y_TREN = CHUAN.an_toan.y_nhan, Y_DUOI = 1290;
const KHE = { nhan: 'tren', buoc: 'tren', so: 'duoi', gia: 'duoi', xong: 'duoi', cta: 'duoi', bieu: 'bieu' };
const XANH_LA = [60, 220, 120];

// độ hiện: nảy vào 0.3s, mờ ra 0.25s cuối
const vao = (u, dai) => ({ s: E.nay(u / 0.3), a: Math.min(1, Math.max(0, (dai - u) / 0.25)) });

// chọn hiệu ứng đang chạy cho từng khe (cái bắt đầu sau cùng thắng)
export function dangChay(hieu, t) {
  const kq = { tren: null, duoi: null, chia: null, bieu: null };
  for (const h of hieu) {
    if (t < h.t || t >= h.t + h.dai) continue;
    if (h.loai === 'chia_doi') { kq.chia = h; continue; }
    const k = KHE[h.loai]; if (k && (!kq[k] || h.t >= kq[k].t)) kq[k] = h;
  }
  return kq;
}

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

function nhan(ctx, h, u, Y = Y_TREN) { const a = vao(u, h.dai); ctx.save(); ctx.globalAlpha = a.a; E.chip(ctx, h.chu, Y, CHUAN.mau.troi, 46, W / 2, a.s); ctx.restore(); }

function buoc(ctx, h, u, Y = Y_TREN) {
  const a = vao(u, h.dai), dau = h.nhanSo || 'BƯỚC', txt = h.ten ? `${dau} ${h.so} · ${h.ten}` : `${dau} ${h.so}`;
  ctx.save(); ctx.globalAlpha = a.a;
  const px = E.vuaChu(ctx, txt, 'BVX', 46, 860); E.chip(ctx, txt, Y, CHUAN.mau.vang, px, W / 2, a.s);
  ctx.restore();
}

// số phát sáng: chữ to, quầng nhấp nháy, gạch chân chạy
function so(ctx, h, u, Y = Y_DUOI) {
  const a = vao(u, h.dai), px = E.vuaChu(ctx, h.chu, 'Anton', 190, 900), nhip = 1 + 0.03 * Math.sin(u * 12);
  ctx.save(); ctx.globalAlpha = a.a;
  E.chuGradient(ctx, h.chu, 'Anton', px, W / 2, Y, a.s * nhip, CHUAN.mau.trang, CHUAN.mau.vang, [255, 170, 60]);
  ctx.font = E.font('Anton', px); const w = ctx.measureText(h.chu).width * a.s, k = E.ease((u - 0.2) / 0.4);
  ctx.fillStyle = E.rgb(CHUAN.mau.vang); ctx.fillRect(W / 2 - w / 2, Y + px * 0.55, w * k, 10);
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
  if (h.cuaHang) { ctx.save(); ctx.globalAlpha = a.a; E.chip(ctx, 'GHÉ ' + h.cuaHang.toUpperCase(), Y - 150, CHUAN.mau.vang, 40, W / 2, a.s); ctx.restore(); }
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

// bọc: đặt ở tâm dọc Y, thu nhỏ S quanh tâm đó (bố cục né mặt quyết định Y, S)
const boc = f => (ctx, h, u, Y, S = 1) => { ctx.save(); ctx.translate(W / 2, Y); ctx.scale(S, S); ctx.translate(-W / 2, -Y); try { f(ctx, h, u, Y); } finally { ctx.restore(); } };
const VE = { nhan: boc(nhan), buoc: boc(buoc), so: boc(so), gia: boc(gia), xong: boc(xong), cta: boc(cta), bieu: boc(bieu) };
// chỗ muốn đặt + chiều cao từng loại (để né mặt và để tự soát)
export const CAO = { nhan: [Y_TREN, 100], buoc: [Y_TREN, 100], so: [Y_DUOI, 260], gia: [Y_DUOI, 280], xong: [Y_DUOI, 170], cta: [Y_DUOI, 180], bieu: [Y_DUOI, 170], chen: 200 };
function ve1(ctx, h, t, mr) {
  let [y, c] = CAO[h.loai], lech = 0; if (h.loai === 'cta' && h.cuaHang) { c = 330; lech = 75; }   // có dòng "GHÉ cửa hàng" phía trên
  const p = datY(y - lech, c, mr); VE[h.loai](ctx, h, t - h.t, p.y + lech * p.s, p.s);
}
// vẽ mọi hiệu ứng đang chạy ở giây t. anhChia: Map(h → canvas clip kia) cho chia đôi. mr: mặt trong khung (né mặt)
export function veHieu(ctx, kh, t, anhChia, mr = null) {
  if (!kh.hieu?.length) return;
  const d = dangChay(kh.hieu, t), hookDangHien = kh.hook && t < (kh.hook.dai || 3);
  if (d.chia) chiaDoi(ctx, d.chia, t - d.chia.t, anhChia?.get(d.chia));
  const coChia = d.chia && anhChia?.get(d.chia);
  if (d.tren && !hookDangHien && !coChia) ve1(ctx, d.tren, t, mr);
  if (d.duoi && !hookDangHien && !(d.chia && d.duoi.loai === 'so')) ve1(ctx, d.duoi, t, coChia ? null : mr);
  else if (d.bieu && !hookDangHien && !coChia) ve1(ctx, d.bieu, t, mr);   // biểu tượng nhấn: chỉ khi khe dưới trống
}

// tiếng đi kèm từng hiệu ứng
export const TIENG = { bieu: ['pop', -24], nhan: ['pop', -20], buoc: ['tich', -18], so: ['ding', -20], gia: ['ding', -18], xong: ['tada', -20], cta: ['pop', -18], chia_doi: ['vut_zoom', -20] };
