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

// ---- MỐC THEO ÂM TIẾT: tiếng Việt mỗi chữ là 1 âm tiết, mỗi âm tiết có 1 đỉnh năng lượng ở nguyên âm.
// Dò đỉnh trên dải giọng 300–2500 Hz (10ms/khung), xếp âm tiết vào đỉnh theo thứ tự (quy hoạch động, mốc rải đều làm gợi ý)
// → chữ sáng, hiệu ứng, điểm cắt rơi đúng lúc nói hơn so với rải đều.
const H10 = 160;   // 10ms @16k
function biquad(x, b0, b1, b2, a1, a2) { const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y; }
function loc(x, f, cao) { const w = 2 * Math.PI * f / 16000, c = Math.cos(w), al = Math.sin(w) / (2 * 0.707), a0 = 1 + al, b = cao ? [(1 + c) / 2, -(1 + c), (1 + c) / 2] : [(1 - c) / 2, 1 - c, (1 - c) / 2]; return biquad(x, b[0] / a0, b[1] / a0, b[2] / a0, -2 * c / a0, (1 - al) / a0); }
export function duongBao(x16) {   // dB mỗi 10ms (cửa sổ 20ms) của dải nguyên âm, làm mượt 30ms
  const y = loc(loc(x16, 300, true), 2500, false), n = Math.floor(y.length / H10), e = new Float32Array(n), m = new Float32Array(n);
  for (let k = 0; k < n; k++) { const i0 = Math.max(0, k * H10 - H10 / 2), i1 = Math.min(y.length, i0 + 2 * H10); let s = 0; for (let i = i0; i < i1; i++) s += y[i] * y[i]; e[k] = 10 * Math.log10(s / Math.max(1, i1 - i0) + 1e-12); }
  for (let k = 0; k < n; k++) m[k] = (e[Math.max(0, k - 1)] + e[k] + e[Math.min(n - 1, k + 1)]) / 3;
  return m;
}
function dinhAmTiet(e, k0, k1, san, co) {   // đỉnh: cao nhất trong ±50ms, nổi ≥ 2,5 dB so với chỗ trũng 2 bên, đang có tiếng
  const out = [];
  for (let k = Math.max(1, k0); k < Math.min(e.length - 1, k1); k++) {
    if (e[k] < san || !co[k >> 1]) continue; let ok = true;
    for (let d = -5; d <= 5 && ok; d++) { const v = e[k + d]; if (d && v !== undefined && (v > e[k] || (d > 0 && v === e[k]))) ok = false; }
    if (!ok) continue;
    let tr = e[k], ph = e[k]; for (let d = 1; d <= 15; d++) { if (k - d >= 0) tr = Math.min(tr, e[k - d]); if (k + d < e.length) ph = Math.min(ph, e[k + d]); }
    if (e[k] - Math.max(tr, ph) >= _ts.nho) out.push(k * 0.01);
  }
  return out;
}
export const _ts = { w: 1, cs: 0.35, cp: 0.15, cap: 0.6, nho: 2, tron: 0.5, lang: 1 };   // chỉnh trên 466 chữ (so với faster-whisper): trung vị 160→120ms, p90 540→410ms
function xepDinh(p, q) {   // p: mốc gợi ý từng âm tiết, q: đỉnh (giây) → mốc nhân âm tiết (giữ thứ tự)
  const S = p.length, N = q.length; if (!S || !N) return p.slice();
  const W = N + 1, D = new Float32Array((S + 1) * W), T = new Uint8Array((S + 1) * W);
  for (let j = 0; j <= S; j++) for (let i = 0; i <= N; i++) {
    if (!j && !i) continue; let b = Infinity, t = 0;
    if (j && i) { const v = D[(j - 1) * W + i - 1] + _ts.w * Math.min(_ts.cap, Math.abs(p[j - 1] - q[i - 1])); if (v < b) { b = v; t = 1; } }
    if (j) { const v = D[(j - 1) * W + i] + _ts.cs; if (v < b) { b = v; t = 2; } }   // âm tiết không có đỉnh riêng (nói lướt)
    if (i) { const v = D[j * W + i - 1] + _ts.cp; if (v < b) { b = v; t = 3; } }       // đỉnh thừa (tiếng ồn, âm kéo dài)
    D[j * W + i] = b; T[j * W + i] = t;
  }
  const m = new Array(S).fill(null); for (let j = S, i = N; j || i;) { const t = T[j * W + i]; if (t === 1) { m[j - 1] = q[i - 1]; j--; i--; } else if (t === 2) j--; else i--; }
  for (let j = 0; j < S; j++) if (m[j] == null) {
    let a = j - 1; while (a >= 0 && m[a] == null) a--; let b = j + 1; while (b < S && m[b] == null) b++;
    m[j] = a >= 0 && b < S ? m[a] + (m[b] - m[a]) * (j - a) / (b - a) : a >= 0 ? Math.max(m[a] + 0.1 * (j - a), p[j]) : b < S ? Math.min(m[b] - 0.1 * (b - j), p[j]) : p[j];
  }
  return m;
}
export function canAmTiet(ws, e, san, co, a, b) {   // ws: chữ đã rải đều trong cửa sổ [a,b) (khung 20ms) → mốc theo âm tiết
  if (!ws.length) return ws;
  const p = []; for (const w of ws) { const n = Math.max(1, w.am || 1); for (let k = 0; k < n; k++) p.push(w.us + (k + 0.5) * (w.ue - w.us) / n); }
  const q = dinhAmTiet(e, a * 2, b * 2, san, co), S = p.length, N = q.length;
  if (N && _ts.tron) for (let j = 0; j < S; j++) { const r = q[Math.min(N - 1, Math.max(0, Math.round((j + 0.5) * N / S - 0.5)))]; p[j] = (1 - _ts.tron) * p[j] + _ts.tron * r; }   // gợi ý theo thứ tự đỉnh
  const m = xepDinh(p, q), t0 = a * 0.02, t1 = b * 0.02;
  if (_ts.lang) for (let j = 0; j < S; j++) { let k = Math.round(m[j] * 100); if (e[k] >= san) continue; let k2 = k; while (k2 < e.length && e[k2] < san && k2 - k < 60) k2++; if (k2 - k < 60 && k2 * 0.01 < t1) m[j] = k2 * 0.01 + 0.04; }   // âm tiết rơi vào chỗ lặng → dời tới chỗ tiếng kế tiếp
  for (let j = 1; j < S; j++) if (m[j] < m[j - 1] + 0.03) m[j] = m[j - 1] + 0.03;
  const lui = (tn, lim) => { let kn = Math.round(tn * 100), km = kn, v = e[kn] ?? 0; const kl = Math.max(Math.round(lim * 100) + 1, kn - 18); for (let k = kn - 1; k >= kl; k--) { if (e[k] < v) { v = e[k]; km = k; } if (e[k] < san) break; } return km * 0.01; };
  const toi = (tn, lim) => { let kn = Math.round(tn * 100), km = kn, v = e[kn] ?? 0; const kl = Math.min(Math.round(lim * 100) - 1, kn + 22); for (let k = kn + 1; k <= kl; k++) { if (e[k] < v) { v = e[k]; km = k; } if (e[k] < san) break; } return km * 0.01; };
  let j = 0; const out = ws.map(w => { const n = Math.max(1, w.am || 1), dau = m[j], cuoi = m[j + n - 1], sau = m[j + n] ?? t1; const us = Math.max(t0, lui(dau, j ? m[j - 1] : t0)); j += n; return { ...w, us, ue: Math.max(us + 0.06, toi(cuoi, sau)) }; });
  for (let i = 0; i + 1 < out.length; i++) if (out[i].ue > out[i + 1].us - 0.01) out[i].ue = Math.max(out[i].us + 0.04, out[i + 1].us - 0.01);
  return out;
}
export const _kiem = { raiChu: (...x) => raiChu(...x), chiaCua: (...x) => chiaCua(...x) };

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
  let ws = []; const e10 = duongBao(x16), xs = Array.from(e10).sort((p, q) => p - q), san = xs[Math.floor(0.1 * (xs.length - 1))] + 8;
  cua.forEach(([a, b], i) => {
    const txt = (chu[i] || '').trim(); if (!txt || RAC.test(txt)) return;
    const deu = raiChu(sua(txt), a, b, co); let moc = deu; try { moc = canAmTiet(deu, e10, san, co, a, b); } catch (e) { console.warn('mốc âm tiết', e); }
    ws.push(...moc);
  });
  // tách câu tại chỗ ngừng > 0,45s hoặc dấu câu → thêm dấu, viết hoa từng câu
  const out = []; let cau = [];
  const KHONG_CUOI = /^(thứ|là|của|và|những|các|với|để|cho|thì|mà|như|rất|đó)$/i;   // câu không kết thúc bằng các chữ này ("Thứ. Hai" → "Thứ hai")
  ws.forEach((w, i) => { cau.push(w); const sau = ws[i + 1], ho = sau ? sau.us - w.ue : 9; if (!sau || /[.?!]$/.test(w.chu) || (ho > 0.45 && !(KHONG_CUOI.test(w.chu) && ho < 1.5))) { out.push(...hoanThien(cau)); cau = []; } });
  return out.filter(w => w.chu).map(w => ({ chu: w.chu, us: w.us, ue: w.ue, nhan: NHAN.test(w.chu) }));
}

// GOM CHỮ THÀNH DÒNG PHỤ ĐỀ (≤ 6 chữ, ≤ 26 ký tự) như dựng tay: ngắt ở dấu câu / chỗ ngừng nói, KHÔNG ngắt giữa từ ghép
// ("thiết / kế", "sử / dụng"), không để số rời đơn vị, không kết dòng bằng "chỉ, của, và…"; dòng dài chia cân nhau.
const GHEP = new Set(('thiết kế|sử dụng|màn hình|thời gian|cảm giác|cầm nắm|điện thoại|tần số|hệ thống|ứng dụng|chuyển động|mượt mà|giật lag|hiệu năng|chơi game|chụp ảnh|' +
  'hình ảnh|chất lượng|sạc nhanh|dung lượng|bộ nhớ|máy ảnh|ống kính|chi tiết|rõ nét|cửa hàng|khuyến mãi|ưu đãi|trải nghiệm|tính năng|cài đặt|thông báo|bình luận|theo dõi|' +
  'chia sẻ|đăng ký|siêu mỏng|tốc độ|xử lý|phần mềm|hôm nay|cảm nhận|anh em|các bạn|mọi người|tuyệt vời|đẹp mắt|đã mắt|nhẹ nhàng|thoải mái|dễ dàng|nhanh chóng|rõ ràng|' +
  'bền bỉ|mạnh mẽ|sang trọng|cao cấp|tầm trung|quay phim|chân dung|góc rộng|đầu tiên|thứ hai|thứ ba|cuối cùng|tiếp theo|sau đó|bên cạnh|ngoài ra|đặc biệt|lý do|lí do|' +
  'chính hãng|bảo hành|trả góp|giá rẻ|giá tốt|thân máy|viền màn|camera tele|camera chính|pin trâu|sạc đầy|kết nối|âm thanh|loa ngoài|vân tay|khuôn mặt|mở khoá|mở khóa|' +
  'bảo mật|chống nước|chống bụi|độ bền|độ sáng|tầm xa|ban đêm|buổi tối|chuyên nghiệp|thật sự|thực sự|hoàn toàn|nhiều người|hình nền|thời tiết|giao diện|hệ điều hành|điều hành|' +
  'chúng ta|chúng tôi|có thể|số quét|qua lại|gần như|như thế|thế nào|để lại|ở dưới|bên dưới|sau khi|trước khi|mỗi ngày|cả ngày|dành cho|so với|' +
  'hiện tại|phiên bản|hiệu ứng|sản phẩm|cập nhật|tự động|thông minh|nhiệt độ|mặt trời|ban ngày|buổi sáng|buổi chiều|cuộc gọi|tin nhắn|năng lượng|tiết kiệm|đơn giản|' +
  'đáng tiền|xứng đáng|giá tiền|tầm giá|phân khúc|khách hàng|học sinh|sinh viên|văn phòng|công việc|giải trí|màu sắc|kích thước|trọng lượng|cảm biến|vi xử lý|kết quả|' +
  'khác biệt|nổi bật|đánh giá|tham khảo|lựa chọn|bất ngờ|ấn tượng|hài lòng|yên tâm|an toàn|hướng dẫn|thủ thuật|thứ nhất|ví dụ|thật ra|tuy nhiên|bởi vì|cho nên|vì vậy|' +
  'do đó|lập tức|liên tục|thường xuyên|tất cả|toàn bộ|hầu hết|một số|rất nhiều|cực kỳ|vô cùng|siêu nhanh|siêu nét|người dùng|bàn phím|thông số|cấu hình|màn hình|' +
  'chống rung|trò chơi|chơi game|xem phim|lướt web|mạng xã hội|kết nối|wifi|bluetooth|ánh sáng|thiếu sáng|góc chụp|ống kính|máy chủ|ứng dụng').split('|'));
const nw = s => String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function phatCat(a, b) {   // điểm phạt khi ngắt dòng giữa a | b (âm = nên ngắt)
  const x = nw(a.chu), y = nw(b.chu); let p = 0;
  if (GHEP.has(x + ' ' + y)) p += 80;
  if (/^\d+$/.test(x) || /^(mở|chụp|quay|xem|chơi|lướt|dùng|cầm|sạc|bấm|chọn|vào|bật|tắt|oppo|find|reno|coloros|galaxy|iphone|chỉ|lên|đến|tới|khoảng|của|và|các|những|với|để|cho|thì|mà|như|rất|là|được|có|bị|đã|sẽ|đang|cũng|một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười|siêu|cực|hơi|khá|nên|trong|ngoài|trên|dưới|về|từ|ở|tại|bằng|qua|theo|gồm|lại|chưa|không|vẫn|đều|cả|mỗi|từng)$/.test(x)) p += 25;
  if (/^(và|nhưng|nên|thì|mà|để|vì|khi|nếu|hoặc|còn|rồi|giúp|cùng|cộng)$/.test(y)) p -= 12;
  return p - Math.min(15, Math.max(0, b.us - a.ue) * 40);   // chỗ ngừng nói: ngắt tự nhiên
}
function chiaDongPhuDe(ws) {
  const n = ws.length, best = Array(n + 1).fill(Infinity), tu = Array(n + 1).fill(0); best[0] = 0;
  for (let j = 1; j <= n; j++) for (let i = j - 1; i >= 0; i--) {
    const L = ws.slice(i, j).reduce((s, w) => s + w.chu.length, 0) + (j - i - 1); if (j - i > 1 && (j - i > 6 || L > 26)) break;
    const c = best[i] + 10 + (L < 9 && n > 1 ? 14 : 0) + 0.02 * Math.max(0, 26 - L) ** 2 + (j < n ? phatCat(ws[j - 1], ws[j]) : 0);
    if (c < best[j]) { best[j] = c; tu[j] = i; }
  }
  const out = []; for (let j = n; j > 0; j = tu[j]) out.unshift(ws.slice(tu[j], j)); return out;
}
export function gomCum(ws) {
  const cum = []; let doan = [];
  ws.forEach((w, i) => { doan.push(w); const sau = ws[i + 1]; if (!sau || /[,.?!]$/.test(w.chu) || sau.us - w.ue > 0.5) { cum.push(...chiaDongPhuDe(doan)); doan = []; } });
  return cum;
}
