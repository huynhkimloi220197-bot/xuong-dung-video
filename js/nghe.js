// Nghe giọng ra phụ đề — PhoWhisper (VinAI, luyện riêng cho tiếng Việt) chạy ngay trong trình duyệt, không gửi tiếng đi đâu.
// Chấm trên 10 đoạn giọng thật (30/11): Whisper base cũ sai 30%, PhoWhisper base sai 13% và nhanh hơn, PhoWhisper small sai 10% nhưng chậm gấp 3.
// → mặc định bản base (hợp điện thoại, ~80MB tải 1 lần); "Phụ đề chính xác hơn" dùng bản small (~250MB, nên dùng trên máy tính).
// PhoWhisper không cho mốc thời gian → tự tìm chỗ có tiếng, cắt cửa sổ tại chỗ ngừng, rồi rải chữ theo phần có tiếng.
import { SR } from './audio.js';
import { sua, hoanThien } from './tiengviet.js';

let _w = null, _id = 0; const _cho = new Map(); let _bao = () => {};
function worker() {
  if (_w) return _w;
  _w = new Worker(new URL('./nghe-worker.js' + new URL(import.meta.url).search, import.meta.url), { type: 'module' })   // mang cùng ?v= với trang;
  _w.onmessage = ({ data }) => {
    if (data.loai === 'tien') return _bao(data.chu);
    const c = _cho.get(data.id); if (!c) return; _cho.delete(data.id);
    data.loai === 'xong' ? c.ok(data.chunks) : c.loi(new Error(data.chu));
  };
  return _w;
}
export let MO_HINH = 'huuquyet/PhoWhisper-base';
export const datMoHinh = chinhXac => { MO_HINH = chinhXac ? 'huuquyet/PhoWhisper-small' : 'huuquyet/PhoWhisper-base'; };
function goiNghe(cua) { const id = ++_id; return new Promise((ok, loi) => { _cho.set(id, { ok, loi }); worker().postMessage({ id, cua, model: MO_HINH }, cua.map(c => c.x.buffer)); }); }

// 48k → 16k (trung bình 3 mẫu = lọc thông thấp đơn giản)
function ha16(x) { const n = Math.floor(x.length / 3), y = new Float32Array(n); for (let i = 0; i < n; i++) y[i] = (x[3 * i] + x[3 * i + 1] + x[3 * i + 2]) / 3; return y; }

const KH = 320, GIAY = 0.02;   // khung 20ms ở 16k
function nangLuong(x) { const n = Math.floor(x.length / KH), e = new Float32Array(n); for (let k = 0; k < n; k++) { let s = 0; for (let i = k * KH; i < (k + 1) * KH; i++) s += x[i] * x[i]; e[k] = 10 * Math.log10(s / KH + 1e-12); } return e; }
// đổi các đoạn giá trị v ngắn hơn d khung (nằm giữa 2 đoạn khác) thành giá trị kia
function lap(co, d, v) { const n = co.length; for (let k = 0; k < n;) { if (co[k] !== v) { k++; continue; } const a = k; while (k < n && co[k] === v) k++; if (a > 0 && k < n && k - a < d) co.fill(1 - v, a, k); } }

// chỗ có tiếng + các cửa sổ ≤ toiDa giây, chỉ cắt tại chỗ ngừng (PhoWhisper nghe mỗi lần 30 giây, cửa sổ càng ít càng nhanh)
export function chiaCua(x16, toiDa = 27) {
  const e = nangLuong(x16), n = e.length, co = new Uint8Array(n); if (!n) return { co, cua: [] };
  const s = Array.from(e).sort((a, b) => a - b), nguong = Math.max(s[Math.floor(0.1 * (n - 1))] + 12, -62);
  for (let k = 0; k < n; k++) co[k] = e[k] > nguong ? 1 : 0;
  lap(co, 10, 0);   // hở < 0,2s giữa các tiếng = vẫn đang nói
  lap(co, 5, 1);    // tiếng lách cách < 0,1s = lặng
  const vung = []; for (let k = 0; k < n;) { while (k < n && !co[k]) k++; if (k >= n) break; const a = k; while (k < n && co[k]) k++; vung.push([a, k]); }
  const max = Math.round(toiDa / GIAY), cua = []; let cur = null;
  for (const [a, b] of vung) {
    if (cur && b - cur[0] <= max) { cur[1] = b; continue; }
    if (cur) cua.push(cur);
    for (let x = a; x < b; x += max) cua.push([x, Math.min(b, x + max)]);   // nói liền quá dài (hiếm): chia đều
    cur = cua.pop();
  }
  if (cur) cua.push(cur);
  return { co, cua: cua.filter(([a, b]) => b - a >= 15).map(([a, b]) => [Math.max(0, a - 20), Math.min(n, b + 20)]) };   // bỏ cửa sổ < 0,3s, đệm 0,4s (bộ nghe cần chút lặng 2 đầu)
}

// rải chữ lên phần có tiếng của cửa sổ: khung có tiếng nặng 1, khung lặng 0,04 → chữ không rơi vào chỗ ngừng
function raiChu(tok, a, b, co) {
  const cong = new Float32Array(b - a + 1); for (let k = a; k < b; k++) cong[k - a + 1] = cong[k - a] + (co[k] ? 1 : 0.04);
  const tong = cong[b - a], S = tok.reduce((s, t) => s + t.am, 0) || 1;
  const tim = q => { let lo = 0, hi = b - a; while (lo < hi) { const m = (lo + hi) >> 1; if (cong[m + 1] < q) lo = m + 1; else hi = m; } return (a + lo) * GIAY; };
  let acc = 0;
  return tok.map(t => { const us = tim(tong * acc / S + 1e-6); acc += t.am; return { ...t, us, ue: Math.max(us + 0.06, tim(tong * acc / S)) }; });
}

const RAC = /(subscribe|đăng ký kênh|ghiền mì gõ|like và share|bấm chuông)/i;   // câu bộ nghe hay tự bịa khi gặp nhạc/tiếng ồn
const NHAN = /^(OPPO|Find X\d+.*|Reno\d+.*|ColorOS.*|A\d+.*|Hasselblad|SuperVOOC|AI|5G|camera|\d+[\d.,]*(%|mAh|W|Hz|MP|GB|TB|K)?|[\d.,]+ (triệu|tỷ))[,.?!]?$/;

// nhớ kết quả nghe trên máy (IndexedDB): mở lại trang không phải nghe lại
const _db = () => new Promise((ok, loi) => { const q = indexedDB.open('xuong_dung', 1); q.onupgradeneeded = () => q.result.createObjectStore('nghe'); q.onsuccess = () => ok(q.result); q.onerror = () => loi(q.error); });
async function nhoLay(k) { try { const d = await _db(); return await new Promise(ok => { const q = d.transaction('nghe').objectStore('nghe').get(k); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); }); } catch { return null; } }
async function nhoGhi(k, v) { try { const d = await _db(); d.transaction('nghe', 'readwrite').objectStore('nghe').put(v, k); } catch { } }

// x: mono 48k. Trả danh sách chữ [{chu, us, ue, nhan}] theo giây trên x
export async function nghe(x, bao = () => {}, khoa = null) {
  if (x.length < SR * 0.4) return [];
  _bao = bao; const kk = khoa && `${khoa}|${MO_HINH}|v2`;
  const x16 = ha16(x), { co, cua } = chiaCua(x16); if (!cua.length) return [];
  let chu = kk ? await nhoLay(kk) : null;
  if (chu) bao('Đã nhớ phụ đề từ lần trước');
  else { chu = await goiNghe(cua.map(([a, b]) => ({ x: x16.slice(a * KH, b * KH) }))); if (kk) nhoGhi(kk, chu); }
  let ws = [];
  cua.forEach(([a, b], i) => {
    const txt = (chu[i] || '').trim(); if (!txt || RAC.test(txt)) return;
    ws.push(...raiChu(sua(txt), a, b, co));
  });
  // tách câu tại chỗ ngừng > 0,45s hoặc dấu câu → thêm dấu, viết hoa từng câu
  const out = []; let cau = [];
  ws.forEach((w, i) => { cau.push(w); const sau = ws[i + 1]; if (!sau || sau.us - w.ue > 0.45 || /[.?!]$/.test(w.chu)) { out.push(...hoanThien(cau)); cau = []; } });
  return out.filter(w => w.chu).map(w => ({ chu: w.chu, us: w.us, ue: w.ue, nhan: NHAN.test(w.chu) }));
}

// gom chữ thành cụm ≤5 chữ hoặc ngắt ở dấu câu
export function gomCum(ws) {
  const cum = []; let cur = [];
  for (const w of ws) { cur.push(w); if (cur.length >= 5 || /[,.?!]$/.test(w.chu)) { cum.push(cur); cur = []; } }
  if (cur.length) cum.push(cur); return cum;
}
