// TỰ ĐỘNG EDIT: phân tích clip → lập kế hoạch dựng → dựng & xuất. Không áp khuôn nội dung:
// giữ đúng thứ tự file, chỉ làm phần kỹ thuật (cắt lặng, bỏ đoạn tối, phụ đề, màu, tiếng, chuyển cảnh).
import { Input, BlobSource, ALL_FORMATS, CanvasSink, AudioBufferSink, Output, Mp4OutputFormat, BufferTarget, CanvasSource, AudioBufferSource, canEncodeAudio } from '../vendor/mediabunny.mjs';
import { CHUAN } from './config.js';
import * as E from './effects.js';
import { docAm, timGiu, ghep, canGiong, tronAm, sfx, db, SR, dbKhung, xuLyGiong, chuanLufs } from './audio.js';
import { timMay, cacHook, loaiVideo } from './daodien.js';
import { suaTheoMay } from './tiengviet.js';
import { nghe, gomCum } from './nghe.js';
import { daoDien } from './daodien.js';
import { veHieu, TIENG, CAO } from './hieuung.js';
import { layBoDo, matKhung, locLe } from './mat.js';
import { bienHinh, matRa, datY, cheSoDienThoai, soat } from './bocuc.js';

// ---------- mở & phân tích 1 file ----------
const _cache = new Map();
export async function phanTich(file, bao = () => {}, { phuDe = true } = {}) {
  const k = file.name + file.size + file.lastModified; if (_cache.has(k)) return _cache.get(k);
  const laAm = file.type.startsWith('audio') || /\.(mp3|wav|m4a|aac|ogg)$/i.test(file.name);
  const r = { file, ten: file.name, laAm };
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
      if (!r.anh && t >= tAnh) { const a = document.createElement('canvas'); a.width = 90; a.height = 160; a.getContext('2d').drawImage(w.canvas, 0, 0, 90, 160); r.anh = a.toDataURL('image/jpeg', 0.72); }
    }
    r.dong = dong;   // độ rung/lia giữa 2 mẫu cách 0.25s — cao = máy đang lia, hình nhoè
    let a = 0; while (a < sang.length - 1 && sang[a] < 28) a++; let b = sang.length - 1; while (b > a && sang[b] < 28) b--;
    r.sangTu = a * 0.25; r.sangDen = Math.min(r.dur, (b + 1) * 0.25); r.sang = sang;
    r.mat = fd ? locLe(mat) : null; r.net = net; r.chay = chay; r.mauSac = mauSac;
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
export function lapKeHoach(ds, cd) {
  const g = cd.gop || {}, nhanh = g.nhanh ?? 1, langCon = Math.max(0.08, CHUAN.am.nen_lang_con / nhanh), langToiDa = Math.max(0.15, CHUAN.am.nen_lang_toi_da / nhanh);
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
      const tongDung = phu.reduce((s, v) => s + (v.sangDen - v.sangTu), 0); let u = 0;
      phu.forEach((v, j) => {
        const d = j === phu.length - 1 ? D - u : D * (v.sangDen - v.sangTu) / tongDung, dung = v.sangDen - v.sangTu;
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
      const muons = s.dai >= 8 ? (dau ? [2.0, s.dai * 0.65] : [s.dai * 0.3, s.dai * 0.7]) : [dau ? 2.0 : Math.max(1.2, s.dai * 0.45)];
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
      for (let q = 1; q <= nCat; q++) moc.push(s.t0 < 0.5 && q === 1 ? 2.0 : s.dai * q / (nCat + 1));
      let cur = s;
      for (const m of moc) {
        const muon = s.t0 + m, lo = cur.t0 + 1.2, hi = cur.t0 + cur.dai - 1.2;
        const w = chu.filter(x => x.us >= lo && x.us <= hi).sort((x, y) => Math.abs(x.us - muon) - Math.abs(y.us - muon))[0]; if (!w) continue;
        const u = w.us - 0.04 - cur.t0;
        moi.push({ ...cur, dai: u, b: cur.a + u * cur.toc });
        cur = { ...cur, t0: cur.t0 + u, a: cur.a + u * cur.toc, dai: cur.dai - u, chuyen: null, zoom: cur.zoom === 1 ? 1.12 : 1, zoomCat: true };
      }
      moi.push(cur);
    }
    doan.length = 0; doan.push(...moi);
  }
  let tong = t + 0.05;
  // góp ý: sửa chữ, bỏ đoạn, chữ chèn, hook
  for (const [a, b] of g.sua || []) for (const w of chu) if (w.chu.toLowerCase().replace(/[,.?!]/g, '') === a.toLowerCase()) w.chu = w.chu.replace(new RegExp(a, 'i'), b);
  const kh = { doan, am, chu: cheSoDienThoai(chu.sort((a, b) => a.us - b.us)), cum: [], tong, may: g.may || null, bien: g.bien || 0, cuaHang: g.cuaHang || '', chen: g.chen || [], hook: g.hook || null, coChu: g.coChu ?? 1, nhac: g.nhac ?? 1, che: g.che || [], zoomVao: g.zoomVao || [] };
  // bỏ đoạn (theo giờ video): dời mọi thứ phía sau lên
  for (const [a, b] of (g.bo || []).slice().sort((x, y) => y[0] - x[0])) boDoan(kh, a, b);
  // BỘ ĐẠO DIỄN: đọc lời nói → tự đặt hook, nhãn máy, chia đôi, bước, số, giá, follow (góp ý có thể bỏ/thêm)
  let hieu = g.tatDaoDien ? [] : daoDien(kh);
  hieu = hieu.filter(h => !(g.boHieu || []).includes(h.loai));
  for (const n of g.boLuc || []) hieu = hieu.filter(h => h.loai === 'hook' || !(n >= h.t - 0.3 && n < h.t + h.dai + 0.3));
  hieu.push(...(g.themHieu || []));
  const hk = hieu.find(h => h.loai === 'hook'); if (!('hook' in g) && hk) kh.hook = { nho: hk.nho, lon: hk.lon, dai: hk.dai, tuDong: true };
  kh.zoomVao = [...kh.zoomVao, ...hieu.filter(h => h.loai === 'zoom').map(h => ({ t: h.t, ...(h.k ? { k: h.k, dai: h.dai } : {}) }))];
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
function veNen(ctx, src, s, u, kh) {
  if (!src) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); return; }
  const m = s.r.mau || { sang: 1, tuong: 1, bao: 1 }, gm = kh.mau || 1;
  const { z, cx, cy } = bienHinh(kh, s, u);   // zoom quanh mặt (bám mặt), không có mặt thì quanh giữa khung
  ctx.save(); ctx.filter = `brightness(${m.sang * gm}) contrast(${m.tuong}) saturate(${m.bao})`;
  const t = s.t0 + u, nhan = (kh.hieu || []).find(h => (h.loai === 'gia' || h.loai === 'so') && t >= h.t && t < h.t + 0.25), lac = nhan ? 14 * (1 - (t - nhan.t) / 0.25) : 0;   // lắc nhẹ khi giá/số bật ra
  const dx = lac * Math.sin(t * 90), dy = lac * 0.6 * Math.cos(t * 77);
  ctx.setTransform(z, 0, 0, z, cx * (1 - z) + dx, cy * (1 - z) + dy); ctx.drawImage(src, -lac, -lac, W + 2 * lac, H + 2 * lac); ctx.restore();
}
function cumLuc(cum, t) { for (let i = 0; i < cum.length; i++) { const dau = cum[i][0].us - 0.08, cuoi = i + 1 < cum.length ? Math.min(cum[i + 1][0].us - 0.08, cum[i].at(-1).ue + 0.6) : cum[i].at(-1).ue + 0.5; if (t >= dau && t < cuoi) return cum[i]; } return null; }
export function veKhung(ctx, kh, s, u, src, truocAnh, anhChia) {
  const t = s.t0 + u; veNen(ctx, src, s, u, kh);
  for (const r of kh.che) { if (t < r.t0 || t > r.t1) continue; ctx.save(); ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 18); ctx.clip(); ctx.filter = 'blur(24px)'; ctx.drawImage(ctx.canvas, r.x - 40, r.y - 40, r.w + 80, r.h + 80, r.x - 40, r.y - 40, r.w + 80, r.h + 80); ctx.restore(); }
  const mr = matRa(kh, s, u);   // mặt trong khung → mọi chữ né mặt
  veHieu(ctx, kh, t, anhChia, mr);
  if (kh.hook && t < (kh.hook.dai || 3)) { const p = datY(234, 276, mr, { min: 96 }); E.theHook(ctx, kh.hook.nho || '', kh.hook.lon, 1 + 0.04 * Math.sin(Math.min(t, 1.2) * 9) * Math.max(0, 1 - t / 1.2), [150, p.y - 138 * p.s, 930, p.y + 138 * p.s]); }
  for (const c of kh.chen) if (t >= c.t && t < c.t + (c.dai || 2.5)) {
    const k = E.nay((t - c.t) / 0.3), px0 = E.vuaChu(ctx, c.chu, 'Anton', 120 * kh.coChu, 960), p = datY(560, px0 * 1.4 + 40, mr), px = px0 * p.s, y = p.y;
    E.theKinh(ctx, [90, y - px * 0.7, 990, y + px * 0.7], 36, 0.3); E.chuGradient(ctx, c.chu, 'Anton', px, W / 2, y, k, CHUAN.mau.trang, c.mau || CHUAN.mau.vang, c.mau || [255, 170, 60]);
  }
  ctxPhuDe(ctx, cumLuc(kh.cum, t), t, kh.coChu, mr);
  if (s.chuyen === 'quet_sang') E.quetSang(ctx, u);
  else if (s.chuyen === 'chop_mat' && u < 0.25) E.chopMat(ctx, 1 - u / 0.25);
  else if (s.chuyen === 'loe') E.loe(ctx, u);
  else if (s.chuyen === 'truot' && u < 0.25 && truocAnh) { const k = E.ease(u / 0.25), dy = H * (1 - k); ctx.drawImage(ctx.canvas, 0, 0, W, H, 0, dy, W, H); ctx.drawImage(truocAnh, 0, H - dy, W, dy, 0, 0, W, dy); }
  else if (s.chuyen === 'zoom' && u < 0.3) { const z = 1 + 0.1 * (1 - u / 0.3) ** 2; ctx.save(); ctx.globalAlpha = 0.4 * (1 - u / 0.3); ctx.setTransform(z, 0, 0, z, W / 2 * (1 - z), H / 2 * (1 - z)); ctx.drawImage(ctx.canvas, 0, 0); ctx.restore(); }
}
function ctxPhuDe(ctx, cum, t, co, mr) {
  if (!cum) return; const y = datY(CHUAN.an_toan.y_phu_de, 110 * co, mr, { min: 230, max: 1575 }).y;   // cằm quá thấp → phụ đề dời đi
  ctx.save(); if (co !== 1) { ctx.translate(W / 2, y); ctx.scale(co, co); ctx.translate(-W / 2, -y); } E.phuDe(ctx, cum, t, y); ctx.restore();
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
  if (kh.hook) { try { const v = await sfx('vut_zoom'); tr.push({ x: v, t: 0, gain: pk(v) * db(-21) }); } catch { } }   // tiếng vút cùng chữ mở đầu
  for (const s of kh.doan) if (s.chuyen) { const v = await sfx(s.chuyen === 'chop_mat' ? 'pop' : 'vut_zoom'); tr.push({ x: v, t: s.t0 - 0.1, gain: pk(v) * db(-22) }); }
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
export const tuSoat = kh => soat(kh, CAO);
