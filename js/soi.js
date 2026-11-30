// SOI CẢNH & GỢI Ý (miễn phí, chạy trên máy): soi từng clip (mờ, tối, cháy sáng, rung, mặt, âm thanh, tốc độ nói)
// và soi cả video (độ dài, câu mở, tên máy, câu hỏi cuối, phụ đề đọc kịp). Mỗi lỗi kèm 1 câu khuyên dễ làm theo.
import { timMay } from './daodien.js';
const B = 0.25;   // r.sang / r.dong / r.net / r.chay lấy mẫu mỗi 0,25 giây
const pv = (a, p) => { const s = a.filter(x => x > 0).sort((x, y) => x - y); return s.length ? s[Math.floor(p * (s.length - 1))] : 0; };
const g1 = x => x.toFixed(1).replace('.', ',');

// các đoạn liền nhau (≥ toiThieu giây) thoả điều kiện → [[a, b], ...] giây
function doan(ds, dk, toiThieu = 1) {
  const out = []; let a = -1;
  ds.forEach((v, i) => { if (dk(v, i)) { if (a < 0) a = i; } else if (a >= 0) { if ((i - a) * B >= toiThieu) out.push([a * B, i * B]); a = -1; } });
  if (a >= 0 && (ds.length - a) * B >= toiThieu) out.push([a * B, ds.length * B]);
  return out;
}
const khoang = ds => ds.slice(0, 2).map(([a, b]) => `${g1(a)}–${g1(b)}s`).join(', ') + (ds.length > 2 ? '…' : '');

// 1 clip → [{ muc: 'loi'|'nhac', chu, goiY }]
export function soiClip(r) {
  const kq = [];
  if (!r.laAm && r.sang?.length) {
    const net = r.net || [], p80 = pv(net, 0.8);
    const tbS = r.sang.reduce((s, v) => s + v, 0) / r.sang.length;
    if (net.length && p80 > 0 && p80 < 450 && tbS >= 55) kq.push({ muc: 'loi', nhom: 'hinh', chu: 'Cả clip bị mờ', goiY: 'Lau ống kính, chạm vào màn hình để lấy nét rồi quay lại.' });
    else if (net.length && p80 > 0 && p80 < 800 && tbS >= 55) kq.push({ muc: 'nhac', nhom: 'hinh', chu: 'Clip hơi mờ', goiY: 'Lau ống kính, chạm lấy nét vào mặt hoặc vào máy trước khi quay.' });
    else if (net.length) { const m = doan(net, v => v > 0 && v < 0.25 * p80, 0.75); if (m.length) kq.push({ muc: 'nhac', nhom: 'hinh', chu: `Mờ, nhoè ở ${khoang(m)}`, goiY: 'Web đã tránh đoạn này khi chọn cảnh. Lần sau giữ máy chắc tay, quay chậm.' }); }
    const tb = r.sang.reduce((s, v) => s + v, 0) / r.sang.length;
    if (tb < 55) kq.push({ muc: 'loi', nhom: 'hinh', chu: 'Thiếu sáng', goiY: 'Đứng quay mặt về phía đèn hoặc cửa sổ; web đã tự tăng sáng nhẹ.' });
    else { const t = doan(r.sang, v => v > 0 && v < 40); if (t.length) kq.push({ muc: 'nhac', nhom: 'hinh', chu: `Tối ở ${khoang(t)}`, goiY: 'Tránh đoạn tối khi chọn cảnh; lần sau bật thêm đèn.' }); }
    const c = doan(r.chay || [], v => v > 0.3); if (c.length) kq.push({ muc: 'nhac', nhom: 'hinh', chu: `Cháy sáng ở ${khoang(c)}`, goiY: 'Đừng quay ngược ra cửa kính hay đèn; đổi hướng đứng.' });
    const rg = doan(r.dong, (v, i) => i > 0 && v > 19 && v < 99); if (rg.length) kq.push({ muc: 'nhac', nhom: 'hinh', chu: `Rung / lia nhanh ở ${khoang(rg)}`, goiY: 'Cầm máy 2 tay hoặc tựa vào kệ; lia chậm lại.' });
    if (r.coLoi && r.mat?.length) {
      const co = r.mat.filter(m => m.b), ti = co.length / r.mat.length;
      if (ti < 0.3) kq.push({ muc: 'nhac', nhom: 'mat', chu: 'Ít thấy mặt khi nói', goiY: 'Video có nói nên quay mặt vào máy để khách nhớ mặt bạn.' });
      else { const cao = pv(co.map(m => m.b[3] / 1920), 0.5);
        if (cao < 0.12) kq.push({ muc: 'nhac', nhom: 'mat', chu: 'Đứng xa máy, mặt nhỏ', goiY: 'Đứng gần hơn, lấy từ ngực trở lên.' });
        else if (cao > 0.62) kq.push({ muc: 'nhac', nhom: 'mat', chu: 'Sát máy quá', goiY: 'Lùi ra khoảng 1 mét để chữ có chỗ đặt, không đè mặt.' }); }
    }
  }
  const a = r.amThanh;
  if (r.coLoi && a) {
    if (a.vo > 0.001) kq.push({ muc: 'loi', nhom: 'tieng', chu: 'Giọng bị rè, vỡ tiếng', goiY: 'Nói nhỏ lại hoặc để máy/micro xa miệng hơn một chút.' });
    if (a.giong < -30) kq.push({ muc: 'nhac', nhom: 'tieng', chu: 'Giọng nhỏ', goiY: 'Đứng gần máy hơn hoặc thu giọng riêng bằng ghi âm; web đã tự cân giọng.' });
    if (a.nen > -45 && a.giong - a.nen < 28) kq.push({ muc: 'nhac', nhom: 'tieng', chu: 'Ồn nền lớn so với giọng', goiY: 'Quay lúc quầy vắng, hoặc thu giọng riêng ở chỗ yên tĩnh.' });
  }
  if (r.chu?.length > 6) {
    const dai = r.chu.reduce((s, w) => s + Math.max(0, w.ue - w.us), 0), am = r.chu.reduce((s, w) => s + w.chu.split(' ').length, 0);
    if (dai > 2 && am / dai > 7) kq.push({ muc: 'nhac', nhom: 'tieng', chu: 'Nói hơi nhanh', goiY: 'Nói chậm lại một chút để người xem nghe kịp và phụ đề đọc kịp.' });
  }
  if (r.loiNghe) kq.push({ muc: 'loi', nhom: 'nghe', chu: 'Chưa nghe được lời nói (mạng yếu?)', goiY: 'Có wifi thì bấm "Đổi kiểu" để nghe lại.' });
  return kq;
}

// cả video sau khi dựng → { dat: [chữ], loi: [{ muc, chu, goiY }] }
export function soiVideo(kh, ds, { coYTuong = false } = {}) {
  const dat = [], loi = [], them = (ok, chuDat, l) => ok ? dat.push(chuDat) : loi.push(l);
  them(kh.tong >= 8 && kh.tong <= 60, `Độ dài ${Math.round(kh.tong)} giây vừa đẹp`, kh.tong > 60
    ? { muc: 'nhac', chu: `Video dài ${Math.round(kh.tong)} giây`, goiY: 'TikTok hợp 20–45 giây: bấm "Nhanh hơn" hoặc bớt 1 ý.' }
    : { muc: 'nhac', chu: `Video ngắn (${Math.round(kh.tong)} giây)`, goiY: 'Thêm 1–2 cảnh hoặc 1 ý nữa cho đủ 10 giây trở lên.' });
  them(!!kh.hook, 'Có chữ mở đầu ở giây 0', { muc: 'loi', chu: 'Chưa có chữ mở đầu', goiY: 'Gõ góp ý: hook là "…" hoặc chọn 1 ý tưởng trong 💡 Gợi ý.' });
  const loi1 = kh.loi || [];
  if (loi1.length) {
    const het = loi1.findIndex(w => /[.?!]$/.test(w.chu)), t1 = het >= 0 ? loi1[het].ue - loi1[0].us : 0;
    them(t1 <= 4.5, 'Câu mở ngắn gọn', { muc: 'nhac', chu: `Câu mở dài ${g1(t1)} giây`, goiY: 'Nói ý chính trong 3 giây đầu, chi tiết để sau.' });
    const cau = loi1.map(w => w.chu).join(' ');
    if (kh.loai !== 'meo') them(timMay(cau).length > 0 || !!kh.may, 'Có nhắc tên máy', { muc: 'nhac', chu: 'Chưa nhắc tên máy', goiY: 'Nói tên máy trong video hoặc chạm chọn máy để web gắn nhãn.' });
    const cuoi3 = cau.split(/[.!]/).slice(-3).join(' ');   // câu hỏi có thể không có dấu "?" (bộ nghe bỏ dấu): "cảm thấy như thế nào thì để lại bình luận nhé"
    them(/\?/.test(cuoi3) || /(thế nào|ra sao|như nào|nghĩ sao|thấy sao|có nên|nên chọn|máy nào|bao nhiêu)/i.test(cuoi3) || coYTuong, 'Cuối video có câu hỏi kéo bình luận', { muc: 'nhac', chu: 'Cuối video chưa có câu hỏi', goiY: 'Kết bằng 1 câu hỏi, vd "Bạn thấy máy này thế nào?" — caption web đã thêm sẵn.' });
    const cm = kh.cum || [], nhanh = cm.filter((c, i) => { const n = cm[i + 1], a = c[0].us - 0.08, e = n ? Math.min(n[0].us - 0.08, c.at(-1).ue + 0.6) : c.at(-1).ue + 0.5; return c.map(w => w.chu).join(' ').length / Math.max(0.3, e - a) > 22; }).length;   // ký tự / giây theo thời gian dòng chữ HIỆN trên màn
    them(nhanh <= Math.max(1, 0.2 * (kh.cum || []).length), 'Phụ đề đọc kịp', { muc: 'nhac', chu: 'Phụ đề chạy nhanh', goiY: 'Nói chậm lại, hoặc gõ góp ý "chậm hơn".' });
  } else them((kh.chen || []).length + (kh.hieu || []).length >= 2, 'Video không nói có đủ chữ', { muc: 'nhac', chu: 'Video không nói mà ít chữ', goiY: 'Gõ vài ý chính (mỗi dòng 1 ý) hoặc chọn 1 ý tưởng trong 💡 Gợi ý.' });
  const coMat = ds.filter(r => !r.laAm && r.mat?.some(m => m.b)).length;
  if (ds.some(r => r.coLoi && !r.laAm)) them(coMat > 0, 'Có cảnh thấy mặt người nói', { muc: 'nhac', chu: 'Không có cảnh nào thấy mặt', goiY: 'Thêm 1 cảnh quay mặt nói câu mở — video có người thật giữ chân người xem hơn.' });
  return { dat, loi };
}

// gộp lỗi từng clip thành 3 tiêu chí cho điểm tổng: hình · tiếng · mặt
export const TIEU_CHI_CLIP = [
  ['hinh', 'Hình các clip rõ, đủ sáng, không rung', 'Có clip bị mờ, tối, cháy sáng hoặc rung'],
  ['tieng', 'Tiếng rõ, không ồn, không vỡ', 'Có clip tiếng chưa tốt'],
  ['mat', 'Thấy mặt rõ khi nói', 'Có clip chưa thấy rõ mặt khi nói'],
];
