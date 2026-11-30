// TỰ ĐỘNG EDIT: phân tích clip → lập kế hoạch dựng → dựng & xuất. Không áp khuôn nội dung:
// giữ đúng thứ tự file, chỉ làm phần kỹ thuật (cắt lặng, bỏ đoạn tối, phụ đề, màu, tiếng, chuyển cảnh).
import { Input, BlobSource, ALL_FORMATS, CanvasSink, AudioBufferSink, Output, Mp4OutputFormat, BufferTarget, CanvasSource, AudioBufferSource, canEncodeAudio } from '../vendor/mediabunny.mjs';
import { CHUAN } from './config.js';
import * as E from './effects.js';
import { docAm, timGiu, ghep, canGiong, tronAm, sfx, db, SR, dbKhung, xuLyGiong, chuanLufs } from './audio.js';
import { timMay, cacHook, loaiVideo, tachCau } from './daodien.js';
import { suaTheoMay } from './tiengviet.js';
import { nghe, gomCum } from './nghe.js';
import { daoDien } from './daodien.js';
import { veHieu, TIENG, CAO, vongOng, nhomDangChay, dai as daiChu } from './hieuung.js';
import { layBoDo, matKhung, locLe, layTachNguoi, tachNguoiSan, matNaNguoi } from './mat.js';
import { bienHinh, matRa, datY, cheSoDienThoai, soat } from './bocuc.js';
import { timOngKinh } from './ongkinh.js';


// ---------- mở & phân tích 1 file ----------
const _cache = new Map();
export async function phanTich(file, bao = () => {}, { phuDe = true } = {}) {
  const k = file.name + file.size + file.lastModified; if (_cache.has(k)) return _cache.get(k);
  const laAm = file.type.startsWith('audio') || /\.(mp3|wav|m4a|aac|ogg)$/i.test(file.name);
  const r = { file, ten: file.name, laAm };
  if (file.type.startsWith('image') || /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)) { await docAnh(r, file); _cache.set(k, r); return r; }
  let am = null; try { am = await docAmLuong(file); } catch (e) { try { am = await docAm(file); } catch { } }
  if (!laAm) {
    const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
    const track = await input.getPrimaryVideoTrack(); if (!track) throw new Error(`"${file.name}" không đọc được hình`);
    r.track = track; r.dur = await input.computeDuration(); r.w = await track.getDisplayWidth(); r.h = await track.getDisplayHeight();
    r.sink = new CanvasSink(track, { width: CHUAN.W, height: CHUAN.H, fit: 'cover', poolSize: 3 });
    // 1 LƯỢT GIẢI MÃ cho cả: độ sáng (bỏ đoạn tối đầu/cuối), độ rung/lia, mặt (né chữ, zoom bám mặt), ảnh nhỏ danh sách
    bao('Đọc hình, dò mặt…');
    const fd = await layBoDo(), sink = new CanvasSink(track, { width: 270, height: 480, fit: 'cover' }), ts = [];
    for (let t = 0; t < r.dur; t += 0.25) ts.push(t);
    const c36 = document.createElement('canvas'); c36.width = 36; c36.height = 64; const x36 = c36.getContext('2d', { willReadFrequently: true });
    const c90 = document.createElement('canvas'); c90.width = 90; c90.height = 160; const x90 = c90.getContext('2d', { willReadFrequently: true }); const net = [], chay = [];
    const c18 = document.createElement('canvas'); c18.width = 180; c18.height = 320; const x18 = c18.getContext('2d', { willReadFrequently: true }), ongKinh = [];   // dò cụm camera (khoanh ống kính)
    const sang = [], dong = [], mat = [], mauSac = []; let tong = 0, n = 0, doLech = 0, truoc = null, i = 0; const tAnh = Math.min(1, r.dur * 0.3);
    for await (const w of sink.canvasesAtTimestamps(ts)) {
      const t = ts[i++], laMau = (i - 1) % 2 === 0;                      // dò mặt 2 lần/giây
      if (!w) { sang.push(0); dong.push(99); net.push(0); chay.push(0); if (laMau) mat.push({ t, b: null }); continue; }
      { x90.drawImage(w.canvas, 0, 0, 90, 160); const g = x90.getImageData(0, 0, 90, 160).data, n9 = 90 * 160, xam = new Float32Array(n9); let hot = 0;
        for (let k = 0; k < n9; k++) { xam[k] = 0.299 * g[k * 4] + 0.587 * g[k * 4 + 1] + 0.114 * g[k * 4 + 2]; if (xam[k] > 245) hot++; }
        let s1 = 0, s2 = 0, m9 = 0; for (let yy = 1; yy < 159; yy++) for (let xx = 1; xx < 89; xx++) { const k = yy * 90 + xx, l = 4 * xam[k] - xam[k - 1] - xam[k + 1] - xam[k - 90] - xam[k + 90]; s1 += l; s2 += l * l; m9++; }
        net.push(s2 / m9 - (s1 / m9) ** 2); chay.push(hot / n9); }   // độ nét (Laplace) · tỉ lệ điểm cháy sáng
      x36.drawImage(w.canvas, 0, 0, 36, 64);
      const d = x36.getImageData(0, 0, 36, 64).data, y = new Float32Array(d.length / 4); let s = 0, dd = 0;
      for (let k = 0; k < y.length; k++) { y[k] = 0.299 * d[k * 4] + 0.587 * d[k * 4 + 1] + 0.114 * d[k * 4 + 2]; s += y[k]; if (truoc) dd += Math.abs(y[k] - truoc[k]); }
      const m = s / y.length; sang.push(m); dong.push(truoc ? dd / y.length : 0); truoc = y; tong += m; n++;
      { let v2 = 0; for (let k = 0; k < y.length; k++) v2 += (y[k] - m) ** 2; doLech += Math.sqrt(v2 / y.length); }   // độ tương phản (lệch chuẩn độ sáng)
      { let a1 = 0, a2 = 0, b1 = 0, b2 = 0; const q = y.length; for (let k = 0; k < q; k++) { const rg = d[k * 4] - d[k * 4 + 1], yb = 0.5 * (d[k * 4] + d[k * 4 + 1]) - d[k * 4 + 2]; a1 += rg; a2 += rg * rg; b1 += yb; b2 += yb * yb; }
        const mr = a1 / q, my = b1 / q; mauSac.push(Math.sqrt(Math.max(0, a2 / q - mr * mr) + Math.max(0, b2 / q - my * my)) + 0.3 * Math.hypot(mr, my)); }   // độ nhiều màu
      if (laMau) mat.push({ t, b: fd ? matKhung(fd, w.canvas) : null });
      if (laMau) { x18.drawImage(w.canvas, 0, 0, 180, 320); const g = x18.getImageData(0, 0, 180, 320).data, xa = new Uint8Array(180 * 320); for (let k = 0; k < xa.length; k++) xa[k] = (0.299 * g[k * 4] + 0.587 * g[k * 4 + 1] + 0.114 * g[k * 4 + 2]) | 0;
        const ok = timOngKinh(xa, 180, 320); if (ok.length) ongKinh.push({ t, ds: ok.map(([x, y, rr]) => [x * 6, y * 6, rr * 6]) }); }
      if (!r.anh && t >= tAnh) { const a = document.createElement('canvas'); a.width = 90; a.height = 160; a.getContext('2d').drawImage(w.canvas, 0, 0, 90, 160); r.anh = a.toDataURL('image/jpeg', 0.72); }
    }
    r.dong = dong;   // độ rung/lia giữa 2 mẫu cách 0.25s — cao = máy đang lia, hình nhoè
    let a = 0; while (a < sang.length - 1 && sang[a] < 28) a++; let b = sang.length - 1; while (b > a && sang[b] < 28) b--;
    r.sangTu = a * 0.25; r.sangDen = Math.min(r.dur, (b + 1) * 0.25); r.sang = sang;
    r.mat = fd ? locLe(mat) : null; r.net = net; r.chay = chay; r.mauSac = mauSac; r.ongKinh = ongKinh;
    const tb = tong / Math.max(1, n), lech = doLech / Math.max(1, n), cs = mauSac.length ? mauSac.reduce((p, q) => p + q, 0) / mauSac.length : 40;
    const coMat = r.mat?.length ? r.mat.filter(x => x.b).length / r.mat.length : 0;
    r.mau = { sang: Math.min(1.25, Math.max(0.95, 118 / Math.max(40, tb))),
      tuong: Math.min(1.15, Math.max(1.03, 1 + (50 - lech) / 100)),                          // hình nhạt (lệch chuẩn thấp) → tăng tương phản nhiều hơn
      bao: coMat > 0.3 ? 1.03 : cs < 25 ? 1.15 : cs > 60 ? 1.04 : 1.1 };                     // có mặt người: gần như giữ màu da
  } else r.dur = am ? am.length / SR : 0;
  // có lời nói không? (tỉ lệ khung có tiếng)
  if (am && am.length > SR * 0.5) {
    const e = dbKhung(am), s = Array.from(e).sort((x, y) => x - y), ng = s[Math.floor(0.1 * (s.length - 1))] + CHUAN.am.lang_db;
    const ti = e.filter(v => v > ng).length / e.length, max = s.at(-1);
    r.coLoi = (laAm || ti > 0.25) && max > -45; r.am = am;
    let vo = 0; for (let k = 0; k < am.length; k += 4) if (Math.abs(am[k]) > 0.985) vo++;
    r.amThanh = { nen: s[Math.floor(0.1 * (s.length - 1))], giong: s[Math.floor(0.9 * (s.length - 1))], vo: vo / (am.length / 4) };   // dB khung 20ms
    if (r.coLoi) { try { bao('Lọc ù, nén giọng cho đều…'); r.amXL = await xuLyGiong(am); } catch (e) { console.warn('xử lý giọng', e); } }   // bản giọng đã xử lý: chỉ dùng khi trộn
  } else r.coLoi = false;
  if (r.coLoi && phuDe) { try { r.chu = await nghe(am, bao, k); } catch (e) { console.warn('nghe lỗi', e); r.chu = []; r.loiNghe = e.message; } }
  _cache.set(k, r); return r;
}

// ẢNH (ảnh chụp bằng máy làm bằng chứng, ảnh sản phẩm) → cảnh tĩnh 3,5 giây, phân tích như clip không lời
async function docAnh(r, file) {
  let bm; try { bm = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch { throw new Error(`"${file.name}" không mở được ảnh (ảnh HEIC hãy đổi sang JPG)`); }
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), doc = bm.height >= bm.width * 1.2;
  if (doc) { const s = Math.max(W / bm.width, H / bm.height); x.drawImage(bm, (W - bm.width * s) / 2, (H - bm.height * s) / 2, bm.width * s, bm.height * s); }
  else { const s = Math.max(W / bm.width, H / bm.height) * 1.1; x.filter = 'blur(30px) brightness(0.6)'; x.drawImage(bm, (W - bm.width * s) / 2, (H - bm.height * s) / 2, bm.width * s, bm.height * s); x.filter = 'none';
    const s2 = Math.min(1000 / bm.width, 1500 / bm.height); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 40; x.drawImage(bm, (W - bm.width * s2) / 2, (H - bm.height * s2) / 2, bm.width * s2, bm.height * s2); }
  const inA = document.createElement('canvas'), si = Math.min(820 / bm.width, 940 / bm.height); inA.width = Math.round(bm.width * si); inA.height = Math.round(bm.height * si); inA.getContext('2d').drawImage(bm, 0, 0, inA.width, inA.height); r.anhIn = inA;   // bản in (xếp chồng)
  const n = 14, fd = await layBoDo(), nho = document.createElement('canvas'); nho.width = 270; nho.height = 480; nho.getContext('2d').drawImage(c, 0, 0, 270, 480);
  const g18 = document.createElement('canvas'); g18.width = 180; g18.height = 320; const gx = g18.getContext('2d', { willReadFrequently: true }); gx.drawImage(c, 0, 0, 180, 320);
  const d = gx.getImageData(0, 0, 180, 320).data, xa = new Uint8Array(180 * 320); let tong = 0; for (let k = 0; k < xa.length; k++) { xa[k] = (0.299 * d[k * 4] + 0.587 * d[k * 4 + 1] + 0.114 * d[k * 4 + 2]) | 0; tong += xa[k]; }
  const ong = timOngKinh(xa, 180, 320).map(([a, b, rr]) => [a * 6, b * 6, rr * 6]), b = fd ? matKhung(fd, nho) : null, sang = tong / xa.length;
  Object.assign(r, { anhTinh: true, dur: 3.5, coLoi: false, am: null, sangTu: 0, sangDen: 3.5, sang: Array(n).fill(sang), dong: Array(n).fill(0), net: Array(n).fill(2000), chay: Array(n).fill(0), mauSac: Array(n).fill(40),
    mat: Array.from({ length: 7 }, (_, i) => ({ t: i * 0.5, b })), ongKinh: ong.length ? Array.from({ length: 7 }, (_, i) => ({ t: i * 0.5, ds: ong })) : [], mau: { sang: 1, tuong: 1.04, bao: b ? 1 : 1.06 },
    sink: { getCanvas: async () => ({ canvas: c }), canvasesAtTimestamps: ts => ({ async *[Symbol.asyncIterator]() { for (const _ of ts) yield { canvas: c }; } }) },
    anh: (() => { const a = document.createElement('canvas'); a.width = 90; a.height = 160; a.getContext('2d').drawImage(c, 0, 0, 90, 160); return a.toDataURL('image/jpeg', 0.72); })() });
}
// đọc riêng rãnh tiếng theo từng đoạn (không nạp cả file video 4K vào bộ nhớ) → mono 48k
async function docAmLuong(file) {
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS }), at = await input.getPrimaryAudioTrack();
  if (!at) return null;
  const parts = []; let sr = SR, n = 0;
  for await (const { buffer } of new AudioBufferSink(at).buffers()) {
    sr = buffer.sampleRate; const k = buffer.numberOfChannels, m = new Float32Array(buffer.length);
    for (let c = 0; c < k; c++) { const d = buffer.getChannelData(c); for (let i = 0; i < m.length; i++) m[i] += d[i] / k; }
    parts.push(m); n += m.length;
  }
  let x = new Float32Array(n), o = 0; for (const p of parts) { x.set(p, o); o += p.length; }
  if (sr !== SR) { const r = sr / SR, y = new Float32Array(Math.floor(n / r)); for (let i = 0; i < y.length; i++) { const t = i * r, a = Math.floor(t), f = t - a; y[i] = x[a] * (1 - f) + (x[a + 1] ?? x[a]) * f; } x = y; }
  return x;
}

// chọn đoạn dài d đẹp nhất trong clip: ít rung/lia nhất, đủ sáng
function doanDep(r, d) {
  const dg = r.dong, sg = r.sang; if (!dg?.length) return r.sangTu;
  let tot = r.sangTu, min = Infinity;
  for (let a = r.sangTu; a + d <= r.sangDen + 1e-6; a += 0.25) {
    const i0 = Math.round(a / 0.25), i1 = Math.max(i0 + 1, Math.round((a + d) / 0.25)); let c = 0;
    const nn = r.net || [], nMax = nn.length ? Math.max(...nn) || 1 : 1;
    for (let i = i0 + 1; i < i1 && i < dg.length; i++) c += dg[i] + (sg[i] < 40 ? 20 : 0) + (nn.length ? 12 * (1 - Math.min(1, nn[i] / (0.6 * nMax))) : 0) + ((r.chay?.[i] || 0) > 0.25 ? 10 : 0);   // rung · tối · mờ · cháy sáng
    c = c / (i1 - i0) + 0.02 * a;                      // hơi ưu tiên phần đầu khi ngang nhau
    if (c < min) { min = c; tot = a; }
  }
  return tot;
}
// ---------- câu quay lại (PG nói hỏng rồi nói lại) ----------
const chuan = w => w.chu.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function cauCua(ws) { const out = []; let cur = []; ws.forEach((w, i) => { cur.push(w); const sau = ws[i + 1]; if (!sau || /[.?!]$/.test(w.chu) || sau.us - w.ue > 0.6) { out.push(cur); cur = []; } }); return out.filter(c => c.length >= 4); }
const capCua = c => { const t = c.map(chuan), st = new Set(); for (let i = 0; i + 1 < t.length; i++) st.add(t[i] + ' ' + t[i + 1]); return st; };
const giong = (x, y) => { let chung = 0; for (const k of x) if (y.has(k)) chung++; return chung >= 3 && chung / Math.max(1, Math.min(x.size, y.size)) >= 0.6; };   // ≥3 cặp âm tiết liền nhau trùng, ≥60%
export function vungLap(ds) {   // Map(r → [[a, b], ...] giây trên clip r cần bỏ): câu nói hỏng rồi nói lại → bỏ lần trước, giữ lần sau
  const cau = []; let j = 0;
  ds.forEach(r => { if (!(r.coLoi && r.chu?.length)) return; for (const c of cauCua(r.chu)) cau.push({ r, j, c, cap: capCua(c) }); j++; });
  const bo = new Map();
  cau.forEach((x, k) => {
    const lai = cau.slice(k + 1, k + 4).some(y => (y.j === x.j ? y.c[0].us - x.c.at(-1).ue < 20 : y.j === x.j + 1) && giong(x.cap, y.cap));
    if (lai) { const v = bo.get(x.r) || []; v.push([x.c[0].us - 0.12, x.c.at(-1).ue + 0.12]); bo.set(x.r, v); }
  });
  return bo;
}
const DEM = /^(ừ|ừm|ừ ừ|ờ|ờm|ơ|ớ|à|à há|um|uhm|hm|hmm|ưm|ư|ậm|ừa)[,.?!…]*$/i;
export function vungDem(ws) {   // [[a, b]] giây: tiếng đệm đứng riêng (trước và sau đều có chỗ ngừng ≥ 0,12s)
  const out = [];
  (ws || []).forEach((w, i) => { if (!DEM.test(w.chu.trim())) return; const tr = ws[i - 1], sau = ws[i + 1];
    if ((!tr || w.us - tr.ue >= 0.12) && (!sau || sau.us - w.ue >= 0.12)) out.push([w.us - 0.03, w.ue + 0.03]); });
  return out;
}
const truVung = (giu, bo) => bo?.length ? giu.flatMap(([a, b]) => { let ds = [[a, b]]; for (const [x, y] of bo) ds = ds.flatMap(([p, q]) => y <= p || x >= q ? [[p, q]] : [[p, Math.max(p, x)], [Math.min(q, y), q]].filter(([u, v]) => v - u > 0.15)); return ds; }) : giu;

// ---------- lập kế hoạch ----------
// cd: { gop: kết quả góp ý (đã gộp), phuDe: bool }
const KIEU = ['quet_sang', 'zoom', 'truot', 'chop_mat', 'loe'];
// KIỂU DỰNG xoay vòng theo "Dựng kiểu khác": bộ màu chữ + kiểu mở đầu (mỗi video một vẻ, không "edit một màu").
// Bản đầu = kiểu anh đã duyệt ở video 3 lý do X10 (thẻ kính xanh). Zoom xuyên chữ nền đen anh không thích → chỉ bật khi PG gõ góp ý.
const KIEU_DUNG = [{ chuDe: 'xanh', hook: 'the' }, { chuDe: 'vang', hook: 'sau_nguoi' }, { chuDe: 'xanh', hook: 'sau_nguoi' }, { chuDe: 'vang', hook: 'the' }];
// PG sửa chữ phụ đề trên điện thoại: thay cả dòng (khớp theo chữ, gần mốc giờ nhất) TRƯỚC khi bộ đạo diễn đọc lời → thẻ số, chữ mở đầu cũng đúng theo
const chuanW = s => String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function apSuaDong(chu, ds) {
  for (const { cu, moi, t } of ds || []) {
    const dich = chuanW(cu); if (!dich) continue; let tot = null;
    for (let i = 0; i < chu.length; i++) {
      let s = '', j = i; while (j < chu.length && s.length < dich.length) s += chuanW(chu[j++].chu);
      if (s === dich && (!tot || Math.abs(chu[i].us - t) < Math.abs(chu[tot[0]].us - t))) tot = [i, j];
    }
    if (!tot) continue;
    const [i, j] = tot, us = chu[i].us, ue = chu[j - 1].ue, tu = String(moi || '').trim().split(/\s+/).filter(Boolean), L = tu.reduce((s, w) => s + w.length + 1, 0) || 1;
    let x = us; const moiW = tu.map(w => { const d = (ue - us) * (w.length + 1) / L, o = { chu: w, us: x, ue: x + d - 0.02, nhan: NHAN_TU.test(w.replace(/[,.?!]/g, '')) }; x += d; return o; });
    chu.splice(i, j - i, ...moiW);
  }
}
export function lapKeHoach(ds, cd) {
  const g = cd.gop || {}, nhanh = g.nhanh ?? 1, langCon = Math.max(0.08, CHUAN.am.nen_lang_con / nhanh), langToiDa = Math.max(0.15, CHUAN.am.nen_lang_toi_da / nhanh);
  const kd = KIEU_DUNG[(g.bien || 0) % KIEU_DUNG.length], kieuHook = g.kieuHook || kd.hook;
  if (g.may) ds = ds.map(r => r.chu?.length ? { ...r, chu: suaTheoMay(r.chu, g.may) } : r);   // PG đã chọn máy: sửa tên máy nghe nhầm ("file chính" → Find X9)
  const doan = [], am = [], chu = []; let t = 0, so = (g.kieu || 0);
  const video = ds.filter(r => !r.laAm), broll = ds.filter(r => !r.laAm && !r.coLoi);
  const daDung = new Set(), lap = g.giuLap ? new Map() : vungLap(ds);   // bỏ câu quay lại (góp ý "giữ câu lặp" thì thôi)
  if (!g.giuDem) for (const r of ds) { const d = vungDem(r.chu); if (d.length) lap.set(r, [...(lap.get(r) || []), ...d]); }   // bỏ tiếng ừm/à đứng riêng
  const themChu = (ws, doi, t0, phamVi) => { for (const w of ws || []) { if (phamVi && (w.us < phamVi[0] || w.us > phamVi[1])) continue; chu.push({ ...w, us: t0 + doi(w.us), ue: t0 + doi(w.ue) }); } };
  for (let i = 0; i < ds.length; i++) {
    const r = ds[i]; if (daDung.has(r)) continue;
    if (!r.laAm && r.coLoi) {                       // clip có lời (quay mặt / vừa quay vừa nói): cắt lặng = cắt nhảy, zoom xen kẽ che mối nối
      const giu = truVung(timGiu(r.am, { tu: r.sangTu, den: r.sangDen, langCon, langToiDa }), lap.get(r)); if (!giu.length) continue;
      const gh = ghep(r.amXL || r.am, giu); am.push({ x: canGiong(gh.x), t, giong: true });
      giu.forEach(([a, b], j) => doan.push({ r, a, b, toc: 1, t0: t + gh.doi(a), dai: b - a, zoom: j % 2 ? 1.08 : 1, chuyen: j === 0 && doan.length ? KIEU[so++ % KIEU.length] : null }));
      themChu((r.chu || []).filter(w => !(lap.get(r) || []).some(([a, b]) => w.us >= a && w.ue <= b)), gh.doi, t); t += gh.x.length / SR; daDung.add(r);
    } else if (r.laAm && r.coLoi) {                 // file giọng thu riêng: phủ các clip không lời ngay sau nó
      const giu = truVung(timGiu(r.am, { langCon, langToiDa }), lap.get(r)); if (!giu.length) continue;
      const gh = ghep(r.amXL || r.am, giu), D = gh.x.length / SR; am.push({ x: canGiong(gh.x), t, giong: true });
      let phu = []; for (let j = i + 1; j < ds.length && !ds[j].coLoi; j++) if (!ds[j].laAm) phu.push(ds[j]);
      if (!phu.length) phu = broll.filter(v => !daDung.has(v)).slice(0, 2);
      if (!phu.length) phu = video.slice(-1);
      const soAnh = phu.filter(v => v.anhTinh).length, soVid = phu.length - soAnh, dAnh = soAnh ? (soVid ? Math.min(3, D * 0.45 / soAnh) : D / soAnh) : 0, conLai = D - dAnh * soAnh;   // ảnh bằng chứng hiện đủ lâu (≤ 3 giây/ảnh)
      const tongDung = phu.reduce((s, v) => s + (v.anhTinh ? 0 : v.sangDen - v.sangTu), 0) || 1; let u = 0;
      phu.forEach((v, j) => {
        const d = j === phu.length - 1 ? D - u : v.anhTinh ? dAnh : conLai * (v.sangDen - v.sangTu) / tongDung, dung = v.anhTinh ? Math.max(v.sangDen - v.sangTu, D) : v.sangDen - v.sangTu;
        const lay = Math.min(dung, d * Math.min(1.25, Math.max(0.6, dung / d))), a = lay < dung - 0.3 ? doanDep(v, lay) : v.sangTu;   // tua tối đa 1,25 lần, dư thì lấy khúc đẹp nhất
        doan.push({ r: v, a, b: a + lay, toc: lay / d, t0: t + u, dai: d, zoom: 1, chuyen: doan.length ? KIEU[so++ % KIEU.length] : null }); u += d; daDung.add(v);
      });
      themChu((r.chu || []).filter(w => !(lap.get(r) || []).some(([a, b]) => w.us >= a && w.ue <= b)), gh.doi, t); t += D; daDung.add(r);
    } else if (!r.laAm) {                            // clip không lời đứng riêng: dựng nhanh, tối đa 3 giây/clip, giữ tiếng nền nhỏ
      const dung = r.sangDen - r.sangTu; let d = Math.min(3 / nhanh, dung);
      const nh = cd.nhip; if (nh && nh.nhip > 0.25) {          // có nhạc: điểm cắt rơi đúng phách
        const b = nh.nhip * (nh.nhip < 0.42 ? 2 : 1), ket = nh.pha + Math.round((t + d - nh.pha) / b) * b;
        d = Math.min(dung, Math.max(b, ket - t)); if (t + d > ket + 0.01 && ket - t >= b) d = ket - t;
      }
      const a = doanDep(r, d);
      doan.push({ r, a, b: a + d, toc: 1, t0: t, dai: d, zoom: 1, chuyen: doan.length ? KIEU[so++ % KIEU.length] : null, nen: true });
      if (r.am) am.push({ x: r.am.subarray(Math.floor(a * SR), Math.floor((a + d) * SR)), t, gain: db(-14) });
      t += d; daDung.add(r);
    }
  }
  // CHEN CẢNH MINH HOẠ (như dựng tay): đoạn quay mặt nói liền > 3,5s → chèn 1,3–1,8s cảnh không lời, giọng vẫn chạy;
  // chèn đúng đầu 1 chữ; đoạn đầu video chèn ở ~2s để cảnh đổi trong 3 giây đầu (giữ người xem)
  // chữ mở đầu nằm SAU LƯNG người: giữ cảnh người nói tới hết chữ mở đầu (không chèn cảnh, không zoom cắt giữa chừng làm chữ nhảy)
  const c0 = tachCau(chu.slice().sort((a, b) => a.us - b.us))[0], doiMo = kieuHook === 'sau_nguoi' && c0 ? Math.max(2.5, Math.min(4, c0.t1 + 0.3)) + 0.15 : 2.0;
  if (broll.length && !g.khongChen) {
    let k = 0, cuoiB = -9; const moi = [];
    const dung = new Map(); for (const s of doan) if (!s.r.coLoi) { const v = dung.get(s.r) || []; v.push([s.a, s.b]); dung.set(s.r, v); }   // khúc cảnh đã chiếu
    const ranh = (v, a, d) => !(dung.get(v) || []).some(([p, q]) => a < q + 0.15 && a + d > p - 0.15);
    const diem = (v, a, d) => { const i0 = Math.round(a / 0.25), i1 = Math.max(i0 + 1, Math.round((a + d) / 0.25)), nn = v.net || [], cs = v.mauSac || [], nM = Math.max(1, ...nn), cM = Math.max(1, ...cs); let x = 0;
      for (let i = i0; i < i1 && i < v.dong.length; i++) x += (nn[i] || 0) / nM + (cs[i] || 0) / cM - Math.min(1, (v.dong[i] || 0) / 25) - ((v.sang[i] || 0) < 40 ? 1 : 0) - ((v.chay?.[i] || 0) > 0.25 ? 0.5 : 0); return x / (i1 - i0); };   // nét + nhiều màu − rung − tối − cháy
    const chon = (v, d) => { let tot = null; for (let a = v.sangTu; a + d <= v.sangDen + 1e-6; a += 0.25) { if (!ranh(v, a, d)) continue; const x = diem(v, a, d); if (!tot || x > tot.x) tot = { v, a, x }; } return tot; };
    const layB = (d, dau) => {   // dau: cảnh chèn đầu video = khúc đẹp nhất trong mọi clip; sau đó xoay vòng các clip
      let b = null;
      if (dau) for (const v of broll) { const c = chon(v, d); if (c && (!b || c.x > b.x)) b = c; }
      else for (let n = 0; n < broll.length && !b; n++) b = chon(broll[(k + n) % broll.length], d);
      if (b) { k = (broll.indexOf(b.v) + 1) % broll.length; const v = dung.get(b.v) || []; v.push([b.a, b.a + d]); dung.set(b.v, v); }
      return b;
    };
    for (const s of doan) {
      if (!(s.r.coLoi && !s.r.laAm) || s.dai < 3.5) { moi.push(s); continue; }
      const dai = Math.min(1.8, Math.max(1.3, s.dai * 0.3)), dau = s.t0 < 0.5;
      const muons = s.dai >= 8 ? (dau ? [doiMo, s.dai * 0.65] : [s.dai * 0.3, s.dai * 0.7]) : [dau ? doiMo : Math.max(1.2, s.dai * 0.45)];
      let cur = s;
      for (const m of muons) {
        const muon = s.t0 + m, lo = Math.max(cur.t0 + 0.8, cuoiB + 3.0), hi = Math.min(cur.t0 + cur.dai - dai - 0.6, t - dai - 2.5);   // không chèn cảnh vào 2,5 giây cuối (giữ mặt người nói lúc kết)
        const w = chu.filter(x => x.us >= lo && x.us <= hi).sort((x, y) => Math.abs(x.us - muon) - Math.abs(y.us - muon))[0];
        const c = w ? w.us : muon; if (c < lo || c > hi) continue;
        const b = layB(dai, dau && m === muons[0]); if (!b) break;
        const u1 = c - cur.t0, u2 = u1 + dai;
        moi.push({ ...cur, dai: u1, b: cur.a + u1 * cur.toc });
        moi.push({ r: b.v, a: b.a, b: b.a + dai, toc: 1, t0: c, dai, zoom: 1.04, chuyen: null, nen: true, chen: true });
        cur = { ...cur, t0: c + dai, a: cur.a + u2 * cur.toc, dai: cur.dai - u2, chuyen: null, zoom: cur.zoom === 1 ? 1.08 : 1 }; cuoiB = c + dai;
      }
      moi.push(cur);
    }
    doan.length = 0; doan.push(...moi);
  }
  // ĐOẠN NÓI DÀI KHÔNG CÓ CẢNH CHÈN → ZOOM CẮT (đổi cỡ khung đúng đầu 1 chữ, như dựng tay khi thiếu cảnh minh hoạ)
  if (!g.khongZoomCat) {
    const moi = [];
    for (const s of doan) {
      if (!(s.r.coLoi && !s.r.laAm) || s.chen || s.dai < 3.5) { moi.push(s); continue; }
      const nCat = s.dai >= 7 ? 2 : 1, moc = [];
      for (let q = 1; q <= nCat; q++) moc.push(s.t0 < 0.5 && q === 1 ? doiMo : s.dai * q / (nCat + 1));
      let cur = s;
      for (const m of moc) {
        const muon = s.t0 + m, lo = cur.t0 + 1.2, hi = cur.t0 + cur.dai - 1.2;
        const w = chu.filter(x => x.us >= lo && x.us <= hi).sort((x, y) => Math.abs(x.us - muon) - Math.abs(y.us - muon))[0]; if (!w) continue;
        const u = w.us - 0.04 - cur.t0;
        moi.push({ ...cur, dai: u, b: cur.a + u * cur.toc });
        cur = { ...cur, t0: cur.t0 + u, a: cur.a + u * cur.toc, dai: cur.dai - u, chuyen: null, zoom: cur.zoom === 1 ? 1.15 : cur.zoom < 1.2 ? 1.3 : 1, zoomCat: true };   // đổi cỡ khung 100 → 115 → 130%
      }
      moi.push(cur);
    }
    doan.length = 0; doan.push(...moi);
  }
  let tong = t + 0.05;
  // góp ý: sửa chữ, bỏ đoạn, chữ chèn, hook
  for (const [a, b] of g.sua || []) for (const w of chu) if (w.chu.toLowerCase().replace(/[,.?!]/g, '') === a.toLowerCase()) w.chu = w.chu.replace(new RegExp(a, 'i'), b);
  chu.sort((a, b) => a.us - b.us); apSuaDong(chu, g.suaDong);   // dòng phụ đề PG đã sửa tay ("Sửa chữ")
  const kh = { doan, am, chu: cheSoDienThoai(chu), cum: [], tong, kenh: g.kenh || '', phuDeCanh: g.phuDeCanh !== false, chuDe: g.chuDe || kd.chuDe, may: g.may || null, bien: g.bien || 0, cuaHang: g.cuaHang || '', chen: g.chen || [], hook: g.hook ? { ...g.hook, kieu: g.hook.kieu || kieuHook } : null, coChu: g.coChu ?? 1, nhac: g.nhac ?? 1, che: g.che || [], zoomVao: g.zoomVao || [] };
  // bỏ đoạn (theo giờ video): dời mọi thứ phía sau lên
  for (const [a, b] of (g.bo || []).slice().sort((x, y) => y[0] - x[0])) boDoan(kh, a, b);
  // BỘ ĐẠO DIỄN: đọc lời nói → tự đặt hook, nhãn máy, chia đôi, bước, số, giá, follow (góp ý có thể bỏ/thêm)
  let hieu = g.tatDaoDien ? [] : daoDien(kh);
  hieu = hieu.filter(h => !(g.boHieu || []).includes(h.loai));
  for (const n of g.boLuc || []) hieu = hieu.filter(h => h.loai === 'hook' || !(n >= h.t - 0.3 && n < h.t + h.dai + 0.3));
  hieu.push(...(g.themHieu || []));
  const hk = hieu.find(h => h.loai === 'hook'); if (!('hook' in g) && hk) { const s0 = kh.doan[0], coMat = s0 && laNoi(s0) && s0.r.mat?.some(m => m.b); kh.hook = { nho: hk.nho, lon: hk.lon, dai: hk.dai, tuDong: true, kieu: kieuHook === 'sau_nguoi' && !coMat ? 'the' : kieuHook }; }
  kh.zoomVao = [...kh.zoomVao, ...hieu.filter(h => h.loai === 'zoom').map(h => ({ t: h.t, ...(h.k ? { k: h.k, dai: h.dai } : {}) }))];
  { const coOng = t => { const s = kh.doan.find(x => t >= x.t0 && t < x.t0 + x.dai); return s && ongLuc(s, t - s.t0); };
    hieu = hieu.filter(h => { if (h.loai !== 'vong') return true; for (let x = h.t; x < h.t + 2.6; x += 0.1) if (coOng(x)) { h.t = x; return true; } return false; }); }   // khoanh đúng lúc ống kính hiện trên hình, không có thì thôi
  { let k = 0; for (const b of hieu.filter(h => h.loai === 'so_lon')) { const s = kh.doan.find(x => Math.abs(x.t0 - b.t) < 0.8 && x.t0 > 0.3); if (s) s.chuyen = ['mat_tron', 'xuyen_tam', 'soc'][k++ % 3]; } }   // chuyển ý lớn: mặt nạ tròn / mờ xuyên tâm / sọc
  for (let i = 0; i < kh.doan.length; i++) { const s = kh.doan[i]; if (!s.r.anhTinh) continue; let j = i; while (j > 0 && kh.doan[j - 1].r.anhTinh && kh.doan[j - 1].r !== s.r) j--; const n2 = kh.doan[i + 1]?.r.anhTinh || i > j; if (n2) { s.inChong = i - j; s.chongTruoc = kh.doan.slice(Math.max(j, i - 3), i).map(x => x.r); s.chuyen = null; } }   // ảnh liền nhau: in viền trắng rơi chồng
  for (const s of kh.doan) if (!laNoi(s)) s.kb = s.r.anhTinh ? 'manh' : true;   // cảnh máy đẩy vào chậm (Ken Burns); ảnh đẩy mạnh để xem chi tiết
  kh.hieu = hieu.filter(h => h.loai !== 'hook' && h.loai !== 'zoom').sort((a, b) => a.t - b.t);
  kh.loi = kh.chu; if (g.phuDe === false) kh.chu = [];
  // clip không lời: lấy tên máy từ tên file làm thẻ mở đầu (vd "find x9 man hinh.mp4")
  kh.khongLoi = !kh.loi.length;
  // VIDEO KHÔNG NÓI + PG gõ vài ý: dòng đầu = chữ mở đầu, các dòng sau rải đều thành thẻ chữ (đúng phách nếu có nhạc)
  const yGo = (g.y || []).map(x => x.trim()).filter(Boolean).slice(0, 8);
  if (kh.khongLoi && yGo.length && !g.tatDaoDien) {
    let bd = 0.3;
    if (!kh.hook && !('hook' in g)) { kh.hook = { nho: g.may ? g.may.toUpperCase() : '', lon: yGo.shift().toUpperCase(), dai: 2.5, tuDong: true }; bd = 2.6; }
    const het = Math.max(bd + 1, kh.tong - (kh.tong >= 8 ? 2.8 : 0.2)), moi = yGo.length ? (het - bd) / yGo.length : 0;
    const nh = cd.nhip, phach = x => nh?.nhip > 0.25 ? Math.max(bd, nh.pha + Math.round((x - nh.pha) / nh.nhip) * nh.nhip) : x;
    yGo.forEach((d, i) => {
      const t = phach(bd + i * moi), dai = Math.max(1.6, Math.min(3.2, moi - 0.15)), so = d.match(/(\d+[.,]?\d*)\s*(triệu|tr|k|nghìn|ngàn|đ|%)/i);
      if (so && /%/.test(so[0]) && /giảm|off|sale/i.test(d)) kh.hieu.push({ loai: 'so', t, dai, chu: '-' + so[1] + '%' });
      else if (so && /(giá|chỉ|còn)/i.test(d)) kh.hieu.push({ loai: 'gia', t, dai, chu: (so[1] + ' ' + so[2]).toUpperCase().replace(/\bTR\b/, 'TRIỆU') });
      else kh.chen.push({ chu: d.toUpperCase(), t, dai });
    });
    kh.hieu.sort((a, b) => a.t - b.t);
  }
  if (kh.khongLoi && !kh.hook && !('hook' in g) && !g.tatDaoDien) { let may = timMay(ds.map(r => r.ten.replace(/[_\-.]+/g, ' ')).join(' ')); if (!may.length && g.may) may = [g.may.toUpperCase()]; const cs = cacHook(null, may); if (cs.length) { const h = cs[(g.bien || 0) % cs.length]; kh.hook = { nho: h.nho || may[1] || '', lon: h.lon, dai: 2.5, tuDong: true }; } }
  // THAO TÁC TAY trên bảng dựng (ghi lại để dựng lại vẫn giữ): cắt đoạn, chữ/hiệu ứng, phụ đề sửa tay, chuyển cảnh
  const tay = g.tay;
  if (tay) {
    for (const [a, b] of tay.bo || []) boDoan(kh, a, b);
    if (tay.hieu) kh.hieu = structuredClone(tay.hieu);
    if (tay.zoom) kh.zoomVao = structuredClone(tay.zoom);
    if (tay.chen) kh.chen = structuredClone(tay.chen);
    if (tay.che) kh.che = structuredClone(tay.che);
    if ('hook' in tay) kh.hook = tay.hook ? { ...tay.hook } : null;
    for (const c of tay.cum || []) suaCum(kh, c);
    for (const [i, k] of Object.entries(tay.chuyen || {})) if (kh.doan[i]) kh.doan[i].chuyen = k || null;
  }
  // loại video + nút cuối (PG: luôn có FOLLOW; video khuyến mãi thêm "GHÉ <cửa hàng>")
  kh.loai = loaiVideo([...kh.loi.map(w => w.chu), ...(g.y || [])].join(' '), kh.hieu.filter(h => h.loai === 'buoc' && !h.nhanSo).length);
  if (!tay?.hieu && !g.tatDaoDien && !(g.boHieu || []).includes('cta')) {
    let c = kh.hieu.find(h => h.loai === 'cta');
    if (!c && kh.tong >= 8) { c = { loai: 'cta', t: kh.tong - 2.6, dai: 2.5 }; kh.hieu.push(c); }
    if (c) c.cuaHang = kh.loai === 'khuyenmai' ? kh.cuaHang : '';
    if (kh.kenh && kh.tong >= 10 && !(g.boHieu || []).includes('tim_kenh')) { const tk = kh.tong - 2.8; if (c && c.t + c.dai > tk) c.dai = Math.max(1.5, tk - c.t); kh.hieu.push({ loai: 'tim_kenh', t: tk, dai: 2.8, ten: kh.kenh }); }   // thẻ kết ô tìm kiếm tên kênh + follow
  }
  kh.cum = gomCum(kh.chu); return kh;
}
// thay chữ của 1 cụm phụ đề [t0,t1) bằng câu mới (chia đều thời gian)
const NHAN_TU = /^(OPPO|Find|X\d+|Reno\d*|ColorOS|\d+[\d.,]*%?|AI|5G)$/i;
export function suaCum(kh, { t0, t1, chu }) {
  const giu = kh.chu.filter(w => w.us < t0 - 0.01 || w.us >= t1 - 0.01), tu = (chu || '').trim().split(/\s+/).filter(Boolean), d = (t1 - t0) / Math.max(1, tu.length);
  kh.chu = [...giu, ...tu.map((w, i) => ({ chu: w, us: t0 + i * d, ue: t0 + (i + 1) * d - 0.02, nhan: NHAN_TU.test(w.replace(/[,.?!]/g, '')) }))].sort((a, b) => a.us - b.us);
}
export function boDoan(kh, a, b) {
  a = Math.max(0, a); b = Math.min(kh.tong, b); if (b <= a) return; const d = b - a;
  const moi = [];
  for (const s of kh.doan) {
    const e = s.t0 + s.dai;
    if (e <= a) moi.push(s);
    else if (s.t0 >= b) moi.push({ ...s, t0: s.t0 - d });
    else { // cắt bớt phần nằm trong [a,b]
      if (s.t0 < a) moi.push({ ...s, dai: a - s.t0, b: s.a + (a - s.t0) * s.toc });
      if (e > b) moi.push({ ...s, t0: a, a: s.a + (b - s.t0) * s.toc, dai: e - b, chuyen: 'quet_sang' });
    }
  }
  kh.doan = moi;
  kh.am = kh.am.map(tr => {
    const s = tr.t, e = s + tr.x.length / SR; if (e <= a) return tr; if (s >= b) return { ...tr, t: s - d };
    const i0 = Math.max(0, Math.floor((a - s) * SR)), i1 = Math.min(tr.x.length, Math.floor((b - s) * SR)), y = new Float32Array(tr.x.length - (i1 - i0));
    y.set(tr.x.subarray(0, i0)); y.set(tr.x.subarray(i1), i0); return { ...tr, x: y, t: Math.min(s, a) };
  });
  kh.chu = kh.chu.filter(w => w.us < a || w.us >= b).map(w => w.us >= b ? { ...w, us: w.us - d, ue: w.ue - d } : w);
  const doi = x => x.t >= b ? { ...x, t: x.t - d } : x.t >= a ? { ...x, t: a } : x;
  kh.chen = kh.chen.filter(c => !(c.t >= a && c.t + (c.dai || 2.5) <= b)).map(doi);
  if (kh.hieu) kh.hieu = kh.hieu.filter(h => !(h.t >= a && h.t + h.dai <= b)).map(h => h.t < a && h.t + h.dai > a ? { ...h, dai: Math.max(0.5, h.dai - Math.min(d, h.t + h.dai - a)) } : doi(h));
  kh.zoomVao = (kh.zoomVao || []).filter(z => z.t < a || z.t >= b).map(doi); kh.tong -= d;
}

// ---------- vẽ 1 khung ----------
const { W, H, FPS } = CHUAN;
const laNoi = s => !!(s.r.coLoi && !s.r.laAm && !s.chen);   // cảnh người nói trước máy (không phải cảnh máy, cảnh chèn)
// ống kính đang thấy trên hình của cảnh s ở giây u (mẫu dò gần nhất trong 0,6s)
function ongLuc(s, u) { const ds = s.r.ongKinh; if (!ds?.length) return null; const tc = s.a + u * s.toc; let tot = null; for (const x of ds) if (Math.abs(x.t - tc) < 0.6 && (!tot || Math.abs(x.t - tc) < Math.abs(tot.t - tc))) tot = x; return tot ? tot.ds : null; }
let _tc = null, _tc2 = null;
const tamC = () => (_tc ||= Object.assign(document.createElement('canvas'), { width: W, height: H }));
const tamC2 = () => (_tc2 ||= Object.assign(document.createElement('canvas'), { width: W, height: H }));
const lapS = (a, b, k) => a + (b - a) * k;
const THE = [90, 560, 900, 880];   // khung bo góc của BỐ CỤC THẺ (x, y, rộng, cao) — chừa dải trên cho chữ, dải dưới cho phụ đề
// trả { the }: đang ở BỐ CỤC THẺ (cảnh máy thu vào khung bo góc nửa dưới, chữ thông số ở dải trên, không bao giờ đè máy)
function veNen(ctx, src, s, u, kh) {
  if (!src) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return { the: false }; }
  if (s.inChong != null && s.r.anhIn) { veAnhIn(ctx, src, s, u); return { the: false }; }
  const m = s.r.mau || { sang: 1, tuong: 1, bao: 1 }, gm = kh.mau || 1, cu = (kh.hieu || []).some(h => h.loai === 'cu' && s.t0 + u >= h.t && s.t0 + u < h.t + h.dai);
  const loc = `brightness(${m.sang * gm}) contrast(${m.tuong * (cu ? 1.18 : 1)}) saturate(${cu ? 0 : m.bao})`;   // chuyện cũ: đen trắng
  const { z, cx, cy } = bienHinh(kh, s, u);   // zoom quanh mặt (bám mặt), không có mặt thì quanh giữa khung
  const t = s.t0 + u, nhan = (kh.hieu || []).find(h => ['gia', 'so', 'the_so', 'toc_do'].includes(h.loai) && t >= h.t && t < h.t + 0.25), lac = nhan ? 14 * (1 - (t - nhan.t) / 0.25) : 0;   // lắc khi số/giá bật ra, khi nhấn nhanh/mượt
  const dx = lac * Math.sin(t * 90), dy = lac * 0.6 * Math.cos(t * 77);
  const ong = ongLuc(s, u), the = !laNoi(s) && (kh.hieu || []).find(h => h.loai === 'the_so' && t >= h.t - 0.15 && t < h.t + h.dai);
  const k = the ? E.ease(Math.min((t - the.t + 0.15) / 0.3, (the.t + the.dai - t) / 0.3, 1)) : 0;
  let a = 1, e = 0, f = 0;
  if (k > 0) {   // nền: chính hình đó làm mờ, tối bớt
    ctx.save(); ctx.filter = `${loc} blur(26px) brightness(0.55)`; ctx.drawImage(src, -60, -60, W + 120, H + 120); ctx.restore();
    const fx = ong ? ong.reduce((p, o) => p + o[0], 0) / ong.length : W / 2, fy = ong ? ong.reduce((p, o) => p + o[1], 0) / ong.length : H * 0.45;
    a = 1; e = k * Math.min(90, Math.max(990 - W * z, 540 - fx)); f = k * Math.min(THE[1], Math.max(THE[1] + THE[3] - H * z, THE[1] + THE[3] / 2 - fy));   // khung luôn kín hình, không lộ nền đen
    const rx = lapS(0, THE[0], k), ry = lapS(0, THE[1], k), rw = lapS(W, THE[2], k), rh = lapS(H, THE[3], k);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 40 * k; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.roundRect(rx, ry, rw, rh, 36 * k); ctx.fill(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.roundRect(rx, ry, rw, rh, 36 * k); ctx.clip();
  } else ctx.save();
  const A = a * z, B = a * (cx * (1 - z) + dx) + e, C = a * (cy * (1 - z) + dy) + f;
  ctx.save(); ctx.filter = loc; ctx.setTransform(A, 0, 0, A, B, C); ctx.drawImage(src, -lac, -lac, W + 2 * lac, H + 2 * lac); ctx.restore();
  // KHOANH ỐNG KÍNH (theo đúng phép zoom / bố cục thẻ của cảnh)
  const vg = ong && (kh.hieu || []).find(h => h.loai === 'vong' && t >= h.t && t < h.t + h.dai);
  if (vg) { ctx.save(); ctx.setTransform(A, 0, 0, A, B, C); vongOng(ctx, ong, t - vg.t); ctx.restore(); }
  ctx.restore();
  if (k > 0) { ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.roundRect(...THE, 36); ctx.stroke(); ctx.restore(); }
  if (cu) { ctx.save(); const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.72); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }   // tối góc
  return { the: k > 0.5 };
}
// CHỮ SAU LƯNG NGƯỜI: nền tối bớt, chữ Anton to nằm giữa nền và người (tách người ngay trên máy) — kiểu mở đầu K18 PRO
// bc = boCucSauNguoi(): chữ nằm TRÊN đầu, đầu chỉ che 1/3 dưới của dòng cuối → nhìn rõ chữ sau lưng mà vẫn đọc được (bản 0.10 đầu che mất chữ giữa dòng)
function hookSauNguoi(ctx, hook, t, mr, khongNguoi = false, bc) {
  const mk = khongNguoi ? null : matNaNguoi(ctx.canvas); if (!mk && !khongNguoi) return false;
  const c = tamC(), cc = c.getContext('2d'); cc.globalCompositeOperation = 'copy'; cc.drawImage(ctx.canvas, 0, 0); cc.globalCompositeOperation = 'source-over';
  const vao = 0.6 + 0.4 * E.nay(t / 0.35), ra = Math.min(1, ((hook.dai || 3) - t) / 0.3);   // giây 0 đã thấy chữ (chặn lướt), rồi nảy tới cỡ thật
  ctx.save(); ctx.fillStyle = `rgba(0,0,0,${0.42 * ra})`; ctx.fillRect(0, 0, W, H); ctx.restore();
  const { px, dong, lh, yCuoi } = bc, y0 = yCuoi - (dong.length - 1) * lh;
  ctx.save(); ctx.globalAlpha = ra; dong.forEach((d, i) => E.chuGradient(ctx, d, 'Anton', px, W / 2, y0 + i * lh, vao, CHUAN.mau.trang, E.MAU.nhan, E.MAU.sang)); ctx.restore();
  if (mk) { const p = tamC2(), pc = p.getContext('2d'); pc.globalCompositeOperation = 'copy'; pc.drawImage(c, 0, 0); pc.globalCompositeOperation = 'destination-in'; pc.filter = 'blur(2px)'; pc.drawImage(mk, 0, 0, W, H); pc.filter = 'none'; pc.globalCompositeOperation = 'source-over';
    const sang = Math.max(0, 1 - t / 1.6); ctx.save(); if (sang > 0) { ctx.shadowColor = E.rgb(E.MAU.nhan, 0.9 * sang); ctx.shadowBlur = 34; } ctx.drawImage(p, 0, 0); ctx.restore(); }   // viền phát sáng quanh người lúc mở (#23)
  if (hook.nho) { ctx.save(); ctx.globalAlpha = ra; E.chip(ctx, hook.nho, Math.max(240, y0 - 0.65 * px - 50), E.MAU.nhan, E.vuaChu(ctx, hook.nho, 'BVX', 44, 860), W / 2, E.nay((t - 0.2) / 0.3)); ctx.restore(); }   // nhãn nhỏ nằm trên dấu của dòng đầu
  return true;
}
// chia chữ thành n dòng cân nhau (theo số ký tự)
function chiaDong(ws, n) {
  if (n <= 1 || ws.length < 2) return [ws.join(' ')];
  let tot = null; const thu = cat => { const d = []; let a = 0; for (const c of [...cat, ws.length]) { d.push(ws.slice(a, c).join(' ')); a = c; } const m = Math.max(...d.map(x => x.length)); if (!tot || m < tot.m) tot = { m, d }; };
  if (n === 2) for (let i = 1; i < ws.length; i++) thu([i]);
  else for (let i = 1; i < ws.length - 1; i++) for (let j = i + 1; j < ws.length; j++) thu([i, j]);
  return tot.d;
}
// chọn số dòng + cỡ chữ to nhất mà khối chữ nằm gọn giữa dải trên (y ≥ 250, chừa chỗ nhãn nhỏ) và đỉnh tóc; dòng cuối lấn tóc 1/3. Không đủ chỗ (chữ < 128px) → null: dùng thẻ kính
function boCucSauNguoi(ctx, hook, m) {
  const toc = m[1] - 0.5 * m[3], tren = 250 + (hook.nho ? 84 : 0), ws = hook.lon.split(/\s+/).filter(Boolean); let tot = null;
  for (let n = 1; n <= Math.min(3, ws.length); n++) {
    const dong = chiaDong(ws, n), px = Math.min(300, ...dong.map(d => E.vuaChu(ctx, d, 'Anton', 300, 960)), (toc - tren) / (0.77 + 1.16 * (n - 1)));
    if (!tot || px > tot.px + 4) tot = { px, dong };
  }
  if (!tot || tot.px < 128) return null;
  return { ...tot, lh: tot.px * 1.16, yCuoi: toc - 0.12 * tot.px };
}
// THẺ MỞ ĐẦU KÍNH: bố cục tính 1 lần theo mặt ở cảnh đầu (không nhảy theo từng khung), đặt ở dải trên dưới thanh TikTok
function veHookThe(ctx, hk, t) {
  const s = t < 0.3 ? 0.88 + 0.12 * E.ease(t / 0.3) : 1 + 0.04 * Math.sin(Math.min(t, 1.2) * 9) * Math.max(0, 1 - t / 1.2), ra = Math.min(1, ((hk.dai || 3) - t) / 0.25);
  E.theMoDau(ctx, hk.nho || '', hk._bc, 250, s, ra);
}
// ZOOM XUYÊN CHỮ: màn đen, hình hiện qua lòng chữ tên máy, chữ phóng to dần tới khi lộ hết cảnh (kiểu dựng khác)
function zoomXuyenChu(ctx, hook, t) {
  const c = tamC(), cc = c.getContext('2d'); cc.globalCompositeOperation = 'copy'; cc.drawImage(ctx.canvas, 0, 0);
  const chu = (hook.nho || hook.lon).split(/\s*[×|·]\s*/)[0], k = Math.max(0, (t - 0.25) / 0.7), z = 1 + 26 * k * k * k;
  cc.globalCompositeOperation = 'destination-in'; cc.save(); cc.translate(W / 2, H / 2); cc.scale(z, z); cc.font = E.font('Anton', E.vuaChu(cc, chu, 'Anton', 300, 960)); cc.textAlign = 'center'; cc.textBaseline = 'middle'; cc.fillStyle = '#fff'; cc.fillText(chu, 0, 0); cc.restore(); cc.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.drawImage(c, 0, 0); ctx.restore();
}
// ẢNH IN VIỀN TRẮNG RƠI CHỒNG (học từ bản dựng ảnh X9 anh duyệt): nền mờ, ảnh cũ nằm dưới, ảnh mới rơi xuống đè lên
const GOC_IN = [-6, 5, -3, 7, -5];
function in1(ctx, c, i, k = 1) {
  const g = GOC_IN[i % GOC_IN.length] * Math.PI / 180, vien = 22, w = c.width + vien * 2, h = c.height + vien * 2 + 40, z = lapS(1.35, 1, k);
  ctx.save(); ctx.globalAlpha = Math.min(1, k * 1.4); ctx.translate(W / 2 + (i % 2 ? 26 : -22), H * 0.555 + (i % 3) * 12); ctx.rotate(g * lapS(2, 1, k)); ctx.scale(z, z);   // chồng ảnh ở nửa dưới, chừa dải trên cho chữ
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = '#fff'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.shadowColor = 'transparent';
  ctx.drawImage(c, -c.width / 2, -h / 2 + vien); ctx.restore();
}
function veAnhIn(ctx, src, s, u) {
  ctx.save(); ctx.filter = 'blur(30px) brightness(0.5)'; ctx.drawImage(src, -60, -60, W + 120, H + 120); ctx.restore();
  (s.chongTruoc || []).forEach((r, i) => { if (r.anhIn) in1(ctx, r.anhIn, s.inChong - s.chongTruoc.length + i); });
  in1(ctx, s.r.anhIn, s.inChong, E.ease(u / 0.35));
}
// tách màu đỏ / xanh lệch nhau (cú nhấn)
function tachMau(ctx, d) {
  const c = tamC2(), cc = c.getContext('2d');
  for (const [mau, lech, al] of [['#ff0000', -d, 0.5], ['#00ffff', d, 0.42]]) {
    cc.globalCompositeOperation = 'copy'; cc.drawImage(ctx.canvas, 0, 0); cc.globalCompositeOperation = 'multiply'; cc.fillStyle = mau; cc.fillRect(0, 0, W, H); cc.globalCompositeOperation = 'source-over';
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = al; ctx.drawImage(c, lech, 0); ctx.restore();
  }
}
function cumLuc(cum, t) { for (let i = 0; i < cum.length; i++) { const dau = cum[i][0].us - 0.08, cuoi = i + 1 < cum.length ? Math.min(cum[i + 1][0].us - 0.08, cum[i].at(-1).ue + 0.6) : cum[i].at(-1).ue + 0.5; if (t >= dau && t < cuoi) return cum[i]; } return null; }
export function veKhung(ctx, kh, s, u, src, truocAnh, anhChia) {
  E.datChuDe(kh.chuDe);   // mọi chữ của video cùng 1 bộ màu (xanh kiểu bản code X10 / vàng kiểu K18)
  const t = s.t0 + u, nen = veNen(ctx, src, s, u, kh), f = Math.round(t * FPS);
  for (const r of kh.che) { if (t < r.t0 || t > r.t1) continue; ctx.save(); ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 18); ctx.clip(); ctx.filter = 'blur(24px)'; ctx.drawImage(ctx.canvas, r.x - 40, r.y - 40, r.w + 80, r.h + 80, r.x - 40, r.y - 40, r.w + 80, r.h + 80); ctx.restore(); }
  const mr = matRa(kh, s, u);   // mặt trong khung → mọi chữ né mặt
  veHieu(ctx, kh, t, anhChia, nen.the ? null : mr, nen.the, f);
  if (kh.hook && t < (kh.hook.dai || 3)) {
    const hk = kh.hook, kieu = hk.kieu || 'the', khoa = (hk.nho || '') + '|' + hk.lon;
    if (hk._khoa !== khoa) {   // bố cục chữ mở đầu tính 1 lần theo mặt ở cảnh đầu → chữ không nhảy theo từng khung
      const s0 = kh.doan[0], m0 = s0 && laNoi(s0) ? matRa(kh, s0, Math.min(0.4, s0.dai / 2)) : null;
      hk._sn = kieu === 'sau_nguoi' && m0 ? boCucSauNguoi(ctx, hk, m0) : null;
      hk._bc = E.boCucHook(ctx, hk.nho || '', hk.lon, 780, Math.max(230, daiChu(m0)[1] - 250)); hk._khoa = khoa;
    }
    if (kieu === 'sau_nguoi' && hk._sn && tachNguoiSan() && hookSauNguoi(ctx, hk, t, laNoi(s) ? mr : null, !laNoi(s), hk._sn)) { }
    else if (kieu === 'xuyen' && t < 0.95 && src) zoomXuyenChu(ctx, hk, t);
    else veHookThe(ctx, hk, t);   // thẻ kính (cũng là chỗ dự phòng khi trên đầu không đủ chỗ cho chữ sau lưng)
  }
  for (const c of kh.chen) if (t >= c.t && t < c.t + (c.dai || 2.5)) {
    const k = E.nay((t - c.t) / 0.3), px1 = E.vuaChu(ctx, c.chu, 'Anton', 120 * kh.coChu, 960), [b0, b1] = daiChu(mr), h0 = px1 * 1.4 + 40, sc = Math.min(1, (b1 - b0) / h0), px = px1 * sc, y = b0 + (h0 * sc) / 2 + 10;   // chữ chèn ở dải trống trên (bố cục một vùng)
    E.theKinh(ctx, [90, y - px * 0.7, 990, y + px * 0.7], 36, 0.3); E.chuGradient(ctx, c.chu, 'Anton', px, W / 2, y, k, CHUAN.mau.trang, c.mau || E.MAU.nhan, c.mau || E.MAU.sang);
  }
  // PHỤ ĐỀ SUỐT VIDEO hễ có tiếng nói (như bản code X10 — đoạn giọng đọc trên cảnh máy cũng có chữ, người xem tắt tiếng vẫn hiểu).
  // Cảnh máy dùng kiểu cả dòng (chuẩn K18: không chạy chữ nảy trên cảnh máy); bố cục thẻ → phụ đề xuống dưới khung. Góp ý "bỏ phụ đề cảnh máy" để tắt.
  const tl = laNoi(s); if (tl || kh.phuDeCanh !== false || !kh.doan.some(laNoi)) ctxPhuDe(ctx, cumLuc(kh.cum, t), t, kh.coChu, nen.the ? null : mr, tl ? undefined : 'dong', nen.the ? THE[1] + THE[3] + 68 : undefined);
  const tc = (kh.hieu || []).find(h => h.loai === 'toc_do' && t >= h.t && t < h.t + 0.28); if (tc) tachMau(ctx, 16 * (1 - (t - tc.t) / 0.28));
  if (s.chuyen === 'quet_sang') E.quetSang(ctx, u);
  else if (s.chuyen === 'chop_mat' && u < 0.25) E.chopMat(ctx, 1 - u / 0.25);
  else if (s.chuyen === 'loe') E.loe(ctx, u);
  else if (s.chuyen === 'truot' && u < 0.25 && truocAnh) { const k = E.ease(u / 0.25), dy = H * (1 - k); ctx.drawImage(ctx.canvas, 0, 0, W, H, 0, dy, W, H); ctx.drawImage(truocAnh, 0, H - dy, W, dy, 0, 0, W, dy); }
  else if (s.chuyen === 'mat_tron' && u < 0.5 && truocAnh) {   // mặt nạ tròn: cảnh mới lộ qua vòng tròn lớn dần, viền trắng
    const c = tamC(), cc = c.getContext('2d'); cc.drawImage(ctx.canvas, 0, 0); const R = E.ease(u / 0.5) * Math.hypot(W, H) * 0.55;
    ctx.drawImage(truocAnh, 0, 0); ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H * 0.45, R, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(c, 0, 0); ctx.restore();
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(W / 2, H * 0.45, R, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  else if (s.chuyen === 'xuyen_tam' && u < 0.4) {   // mờ xuyên tâm: kéo nét từ giữa ra
    const k = 1 - u / 0.4, c = tamC(), cc = c.getContext('2d'); cc.drawImage(ctx.canvas, 0, 0);
    ctx.save(); for (let i = 1; i <= 5; i++) { const zz = 1 + 0.07 * i * k; ctx.globalAlpha = 0.2 * k; ctx.setTransform(zz, 0, 0, zz, W / 2 * (1 - zz), H * 0.45 * (1 - zz)); ctx.drawImage(c, 0, 0); } ctx.restore();
  }
  else if (s.chuyen === 'soc' && u < 0.5 && truocAnh) {   // 3 dải dọc trượt xuống lần lượt, mép trắng
    const c = tamC(), cc = c.getContext('2d'); cc.drawImage(ctx.canvas, 0, 0); ctx.drawImage(truocAnh, 0, 0);
    for (let i = 0; i < 3; i++) { const k = E.ease((u - i * 0.07) / 0.34), x0 = i * W / 3, hh = H * k; if (hh <= 0) continue; ctx.drawImage(c, x0, 0, W / 3, hh, x0, 0, W / 3, hh); if (k < 1) { ctx.fillStyle = '#fff'; ctx.fillRect(x0, hh - 5, W / 3, 10); } }
  }
  else if (s.chuyen === 'zoom' && u < 0.3) { const z = 1 + 0.1 * (1 - u / 0.3) ** 2; ctx.save(); ctx.globalAlpha = 0.4 * (1 - u / 0.3); ctx.setTransform(z, 0, 0, z, W / 2 * (1 - z), H / 2 * (1 - z)); ctx.drawImage(ctx.canvas, 0, 0); ctx.restore(); }
}
function ctxPhuDe(ctx, cum, t, co, mr, kieu, yCo) {
  if (!cum) return; const y = yCo ?? datY(CHUAN.an_toan.y_phu_de, 110 * co, mr, { min: 230, max: 1575 }).y;   // cằm quá thấp → phụ đề dời đi
  ctx.save(); if (co !== 1) { ctx.translate(W / 2, y); ctx.scale(co, co); ctx.translate(-W / 2, -y); } E.phuDe(ctx, cum, t, y, kieu); ctx.restore();
}

// xem nhanh 1 khung ở giây t của video
export async function xemKhung(ctx, kh, t, anhChia) {
  const s = kh.doan.find(s => t >= s.t0 && t < s.t0 + s.dai) || kh.doan.at(-1); if (!s) return;
  const u = t - s.t0, w = await s.r.sink.getCanvas(Math.min(s.r.dur - 0.05, s.a + u * s.toc));
  ctx.clearRect(0, 0, W, H); veKhung(ctx, kh, s, u, w?.canvas || null, null, anhChia);
}

// chia đôi: lấy 1 khung của clip KHÁC (clip trước đó, không có thì clip sau) để đặt nửa trên
export async function layAnhChia(kh) {
  const m = new Map();
  for (const h of (kh.hieu || []).filter(h => h.loai === 'chia_doi')) {
    const i = kh.doan.findIndex(s => h.t >= s.t0 && h.t < s.t0 + s.dai); if (i < 0) continue;
    const cur = kh.doan[i].r, khop = (a, b) => a && b && (a.includes(b) || b.includes(a));
    // ưu tiên clip đang chiếu lúc nhãn bên trái (vd "COLOROS 16" → clip Reno16) được giới thiệu
    const nh = kh.hieu.find(x => x.loai === 'nhan' && x.t < h.t && khop(x.chu, h.trai)), sNh = nh && kh.doan.find(s => nh.t + 0.5 >= s.t0 && nh.t + 0.5 < s.t0 + s.dai);
    const kia = (sNh && sNh.r !== cur ? sNh : null) || kh.doan.slice(0, i).reverse().find(s => s.r !== cur) || kh.doan.slice(i + 1).find(s => s.r !== cur);
    if (!kia) continue;
    try {
      const w = await kia.r.sink.getCanvas(Math.min(kia.r.dur - 0.05, (kia.a + kia.b) / 2)); if (!w) continue;
      const c = document.createElement('canvas'); c.width = W; c.height = H; const cc = c.getContext('2d'), mm = kia.r.mau || { sang: 1, tuong: 1, bao: 1 };
      cc.filter = `brightness(${mm.sang * (kh.mau || 1)}) contrast(${mm.tuong}) saturate(${mm.bao})`; cc.drawImage(w.canvas, 0, 0, W, H); m.set(h, c);
    } catch (e) { console.warn('chia đôi', e); }
  }
  return m;
}

// ---------- dựng & xuất ----------
export async function xuat(kh, { nhe = false, khongNhac = false, nhac = null, cao = false, bao = () => {}, huy = { co: false } } = {}) {
  const tong = kh.tong, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d');
  const bitrate = nhe ? Math.max(700_000, Math.floor(9.5 * 8 * 1024 * 1024 / tong - 140_000)) : (cao ? 14_000_000 : CHUAN.bitrate_video);
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
  const vs = new CanvasSource(cv, { codec: 'avc', bitrate, keyFrameInterval: 2 }); output.addVideoTrack(vs, { frameRate: FPS });
  let codec = 'aac'; try { if (!(await canEncodeAudio('aac'))) codec = 'opus'; } catch { }
  const as = new AudioBufferSource({ codec, bitrate: 192_000 }); output.addAudioTrack(as); await output.start();
  const anh = document.createElement('canvas'); anh.width = W; anh.height = H; const actx = anh.getContext('2d');
  const tongF = Math.round(tong * FPS); let f = 0;
  const anhChia = await layAnhChia(kh);
  if (kh.hook?.kieu === 'sau_nguoi') { bao('Tải bộ tách người…'); await layTachNguoi(); }
  for (const [i, s] of kh.doan.entries()) {
    const f1 = Math.min(tongF, Math.round((s.t0 + s.dai) * FPS)), ts = [];
    for (let k = f; k < f1; k++) ts.push(Math.min(s.r.dur - 0.05, s.a + (k / FPS - s.t0) * s.toc));
    const it = s.r.sink.canvasesAtTimestamps(ts)[Symbol.asyncIterator](); let last = null;
    for (; f < f1; f++) {
      if (huy.co) throw new Error('Đã huỷ');
      const r = await it.next(); if (!r.done && r.value) last = r.value.canvas;
      veKhung(ctx, kh, s, f / FPS - s.t0, last, anh, anhChia); await vs.add(f / FPS, 1 / FPS);
      if (f % 15 === 0) bao(`Dựng hình ${Math.round(f / tongF * 100)}%`, f / tongF);
    }
    await it.return?.(); actx.drawImage(cv, 0, 0);
  }
  bao('Ghép tiếng…', 0.98);
  const tr = kh.am.map(a => ({ ...a }));
  const pk = x => 1 / (x.reduce((m, v) => Math.max(m, Math.abs(v)), 0) + 1e-9);
  if (kh.hook) { try { const v = await sfx('boom'); tr.push({ x: v, t: 0.02, gain: pk(v) * db(-17) }); } catch { } }   // tiếng BÙM chặn lướt cùng chữ mở đầu
  for (const s of kh.doan) if (s.chuyen) { const v = await sfx(s.chuyen === 'chop_mat' ? 'pop' : 'vut_zoom'); tr.push({ x: v, t: s.t0 - 0.1, gain: pk(v) * db(-22) }); }
  for (const s of kh.doan) if (s.inChong != null) { try { const v = await sfx('ket_anh'); tr.push({ x: v, t: s.t0, gain: pk(v) * db(-19) }); } catch { } }
  for (const c of kh.chen) { const v = await sfx('pop'); tr.push({ x: v, t: c.t, gain: pk(v) * db(-18) }); }
  for (const h of kh.hieu || []) { const [ten, d] = TIENG[h.loai] || []; if (!ten) continue; try { const v = await sfx(ten); tr.push({ x: v, t: h.t, gain: pk(v) * db(d) }); } catch { } }
  await as.add(await chuanLufs(tronAm(tong, tr, khongNhac ? null : nhac)));   // cả video về −14 LUFS như TikTok
  await output.finalize(); bao('Xong', 1);
  return new Blob([output.target.buffer], { type: 'video/mp4' });
}

export async function anhBia(kh, t = 0.5, chu = null) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d');
  await xemKhung(ctx, { ...kh, cum: [], chen: [], hook: null, hieu: [] }, t);
  if (chu?.lon) { E.theHook(ctx, chu.nho || '', chu.lon, 1, [90, 300, 990, 720], chu.lon2 || null); }
  return await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.92));
}

// TỰ SOÁT bản dựng: chữ đè mặt (giây), số giây đã tự dời chữ né mặt, lộ số điện thoại / lời mời liên hệ ngoài TikTok
// TỰ SOÁT theo BỐ CỤC MỘT VÙNG: chữ mở đầu / chữ chèn né mặt (datY); nhóm chữ hiệu ứng chỉ đặt ở dải trống trên đầu, mỗi lúc 1 nhóm
export const tuSoat = kh => {
  const r = soat({ ...kh, hieu: [] }, CAO); r.boChu = 0;
  for (let t = 0; t < kh.tong; t += 0.25) {
    const s = kh.doan.find(x => t >= x.t0 && t < x.t0 + x.dai); if (!s) continue;
    const g = nhomDangChay(kh.hieu || [], t); if (!g || (kh.hook && t < (kh.hook.dai || 3))) continue;
    const m = matRa(kh, s, t - s.t0), the = !laNoi(s) && (kh.hieu || []).some(h => h.loai === 'the_so' && t >= h.t && t < h.t + h.dai), [y0, y1] = daiChu(m && !the ? m : null, the);
    if (y1 - y0 < 110) r.boChu += 0.25; else if (m && !the) r.ne += 0.25;
  }
  return r;
};
