// BỐ CỤC NÉ MẶT + TỰ SOÁT: chữ không đè mặt, không lấn thanh trên / vùng caption của TikTok, không lộ số điện thoại.
// Dùng chung cho lúc vẽ (tudong.js, hieuung.js) và lúc soát → cái soát được chính là cái sẽ vẽ.
import { CHUAN } from './config.js';
import { matLuc } from './mat.js';
const { W, H } = CHUAN;
export const VUNG = { tren: 230, duoi: 1470 };   // chữ đặt trong y 230..1470 (dưới thanh trên TikTok, trên phụ đề)
const LE = 30;                                   // chừa quanh mặt
const ease = x => { x = Math.max(0, Math.min(1, x)); return 1 - (1 - x) ** 3; };

// phép zoom của cảnh s ở giây u: phóng quanh MẶT (bám mặt), không có mặt thì quanh giữa khung
export function bienHinh(kh, s, u) {
  let z = s.zoom || 1; const t = s.t0 + u;
  if (kh.moDau !== false && t < 0.5) z *= 1 + 0.1 * (1 - ease(t / 0.5));   // giây đầu: zoom lùi nhẹ, giật mắt người lướt
  if (s.kb) z *= 1 + (s.kb === 'manh' ? 0.22 : 0.06) * Math.min(1, u / Math.max(0.5, s.dai));   // cảnh máy: đẩy vào chậm; ảnh: phóng vào xem chi tiết
  for (const zv of kh.zoomVao || []) if (t >= zv.t && t < zv.t + (zv.dai || 1.5)) z *= 1 + (zv.k ?? 0.18) * ease((t - zv.t) / 0.25);
  const m = s.nen === 'mo' ? null : matLuc(s.r.mat, s.a + u * s.toc);
  const cx = m ? Math.min(W * 0.75, Math.max(W * 0.25, m[0] + m[2] / 2)) : W / 2;
  const cy = m ? Math.min(H * 0.7, Math.max(H * 0.3, m[1] + m[3] / 2)) : H * 0.45;
  return { z, cx, cy, m };
}
// mặt trong khung RA (sau zoom) — [x, y, w, h] hoặc null
export function matRa(kh, s, u) {
  if (!s) return null; const { z, cx, cy, m } = bienHinh(kh, s, u); if (!m) return null;
  return [cx + (m[0] - cx) * z, cy + (m[1] - cy) * z, m[2] * z, m[3] * z];
}

// đặt khối cao `cao` (px) có tâm muốn ở yMuon; m = mặt → { y, s, ne, deMat }
// ưu tiên giữ chỗ cũ → dời lên trên đầu / xuống dưới cằm (gần chỗ cũ nhất) → thu nhỏ vào khoảng trống lớn nhất (≥ 60%)
export function datY(yMuon, cao, m, { min = VUNG.tren, max = VUNG.duoi } = {}) {
  if (!m) return { y: yMuon, s: 1, ne: false, deMat: false };
  const mt = m[1] - LE, mb = m[1] + m[3] + LE, de = (y, c) => y - c / 2 < mb && y + c / 2 > mt;
  if (!de(yMuon, cao)) return { y: yMuon, s: 1, ne: false, deMat: false };
  const ung = [];
  if (mt - cao >= min) ung.push(mt - cao / 2);
  if (mb + cao <= max) ung.push(mb + cao / 2);
  if (ung.length) return { y: ung.sort((a, b) => Math.abs(a - yMuon) - Math.abs(b - yMuon))[0], s: 1, ne: true, deMat: false };
  const tren = mt - min, duoi = max - mb, cho = Math.max(tren, duoi), s = Math.max(0.6, Math.min(1, cho / cao));
  if (s * cao > cho) return { y: yMuon, s: 1, ne: false, deMat: true };          // mặt quá to, không còn chỗ: giữ nguyên, báo soát
  return { y: tren >= duoi ? min + cho / 2 : mb + cho / 2, s, ne: true, deMat: false };
}

// ---- TỰ SOÁT cả video (mỗi 0,25s) ----
const SO_CHU = '(?:không|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|\\d)';
const SDT = new RegExp(`(?:${SO_CHU}[\\s.,-]*){9,}`, 'i');                        // ≥ 9 chữ số liền = số điện thoại
const LIEN_HE = /(zalo|hotline|số điện thoại|sđt|inbox|nhắn tin riêng|link ở bio|link bio)/i;
export function soat(kh, cao = {}) {
  const ket = { deMat: 0, ne: 0, sdt: false, lienHe: [] }, buoc = 0.25;
  for (let t = 0; t < kh.tong; t += buoc) {
    const s = kh.doan.find(x => t >= x.t0 && t < x.t0 + x.dai); if (!s) continue;
    const m = matRa(kh, s, t - s.t0); if (!m) continue;
    const kt = [];
    if (kh.hook && t < (kh.hook.dai || 3)) kt.push([234, 276, { min: 96 }]);
    for (const c of kh.chen || []) if (t >= c.t && t < c.t + (c.dai || 2.5)) kt.push([560, cao.chen || 200]);
    for (const h of kh.hieu || []) if (t >= h.t && t < h.t + h.dai && cao[h.loai]) kt.push([cao[h.loai][0], cao[h.loai][1]]);
    for (const [y, c, o] of kt) { const p = datY(y, c, m, o); if (p.deMat) ket.deMat += buoc; else if (p.ne) ket.ne += buoc; }
  }
  const loi = (kh.loi || kh.chu || []).map(w => w.chu).join(' ');
  ket.sdt = SDT.test(loi);
  ket.lienHe = [...new Set((loi.match(new RegExp(LIEN_HE.source, 'gi')) || []).map(x => x.toLowerCase()))];
  return ket;
}
// che số điện thoại trong phụ đề (TikTok hạn chế video kéo người xem liên hệ ngoài nền tảng)
export function cheSoDienThoai(chu) {
  const out = chu.map(w => ({ ...w })); let i = 0;
  const laSo = w => new RegExp(`^${SO_CHU}[.,]?$`, 'i').test(w.chu) || /^\d{2,}[.,]?$/.test(w.chu);
  while (i < out.length) {
    let j = i, dem = 0; while (j < out.length && laSo(out[j])) { dem += /^\d{2,}/.test(out[j].chu) ? out[j].chu.replace(/\D/g, '').length : 1; j++; }
    if (dem >= 9) { for (let k = i; k < j; k++) out[k].chu = k === i ? '•••' : ''; }
    i = Math.max(j, i + 1);
  }
  return out.filter(w => w.chu !== '');
}
