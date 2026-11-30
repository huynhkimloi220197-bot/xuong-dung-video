// BỘ ĐẠO DIỄN (không cần AI): đọc lời nói đã nghe ra chữ + danh sách cảnh → quyết định hiệu ứng theo nội dung.
// Đúc kết từ cách anh Lợi & em dựng: hook giây 0, nhãn máy, chia đôi khi so sánh, nhãn từng bước, số phát sáng, thẻ giá, nút follow cuối.
// Thuần JS (chạy được cả trong Node để kiểm thử).

// ---- từ điển máy / hệ điều hành / đơn vị ----
const MAY = [
  [/\bfind\s*x\s*(\d+)\s*(pro|ultra|max)?/i, m => `FIND X${m[1]}${m[2] ? ' ' + m[2].toUpperCase() : ''}`],
  [/\breno\s*(\d+)\s*(f|pro|plus|\+)?\s*(5g)?/i, m => `RENO${m[1]}${m[2] ? ' ' + m[2].toUpperCase() : ''}${m[3] ? ' 5G' : ''}`],
  [/\ba\s*(\d)\s*(pro|x)?\b/i, m => `OPPO A${m[1]}${m[2] ? ' ' + m[2].toUpperCase() : ''}`],
  [/\bcoloros\s*(\d+)/i, m => `COLOROS ${m[1]}`],
  [/\b(enco|pad|watch)\s*([\w]+)?/i, m => `OPPO ${m[1].toUpperCase()}${m[2] ? ' ' + m[2].toUpperCase() : ''}`],
  [/\b(iphone|galaxy|xiaomi|vivo|redmi|samsung)\s*([\w]+)?/i, m => `${m[1].toUpperCase()}${m[2] ? ' ' + m[2].toUpperCase() : ''}`],
];
const DON_VI = /^(\d+[.,]?\d*)\s*(mah|w|hz|mp|gb|tb|mm|%|giờ|phút|giây|năm|tháng|ngày|triệu|nghìn|ngàn|k|lần|inch|độ|°)$/i;
const KY_THUAT = /^(mah|w|hz|mp|gb|tb|mm|inch|%|k)$/i;   // đơn vị thông số máy → thẻ số chạy lên (thời gian, số lần thì không, đỡ rối)
const BO = /^(chỉ|lên|đến|tới|khoảng|là|có|với|đó|này|gồm|cùng|và|nên|thì|mà|rất|được|của)$/i, DEM = /^(cảm|giác|rất|là|thì|cũng|được|có|sẽ|đã|nhé|nha|khi|cho|chúng|ta|mình|bạn|nó|xong|lại|luôn|nữa|á|ạ)$/i;
// nhãn thông số = cụm chữ ngay trước số ("thân máy mỏng chỉ 8,35mm" → THÂN MÁY MỎNG)
const DAU_CUM = /^(thân|viền|camera|pin|tần|hệ|ống|chip|bộ|dung|độ|sạc|cảm)$/i;   // chữ mở đầu cụm danh từ: lấy tới đây thì dừng
function nhanSo(ws, j) { const tr = []; for (let i = j - 1; i >= 0; i--) { const x = sach(ws[i].chu); if (/^\d/.test(x)) break; if (BO.test(x)) { if (tr.length) break; continue; } if ([x, ...tr].join(' ').length > 26) break; tr.unshift(x); if (DAU_CUM.test(x)) break; } return tr.join(' ').toUpperCase(); }
const DV_CHUAN = { hz: 'Hz', mah: 'mAh', mp: 'MP', gb: 'GB', tb: 'TB', mm: 'mm', w: 'W', inch: ' inch', k: 'K', '%': '%' };
// lợi ích = cụm sau "nên / giúp / để" (FABE: thông số kèm lợi ích) — "…nên cầm nắm rất là gọn" → CẦM NẮM GỌN
function loiIch(chu, w) {
  const i0 = chu.indexOf(w); if (i0 < 0) return '';
  let j = chu.slice(i0 + 1, i0 + 16).findIndex(x => /^(nên|giúp|để)[,.]?$/i.test(sach(x.chu)));
  if (j < 0) {   // không có "nên/giúp/để": lấy cụm ngay sau số nếu là lợi ích ("6000mAh dùng cả ngày")
    if (/[.?!]$/.test(w.chu)) return ''; const ra = [];
    for (let i = i0 + 1; i < chu.length && ra.length < 4; i++) { const x = sach(chu[i].chu); if (!ra.length && !/^(dùng|chụp|xem|chơi|cầm|sạc|lướt|giữ|chạy|mở|quay|nghe|đọc|zoom|rất|siêu|cực|đầy|mượt)$/i.test(x)) return ''; if (!DEM.test(x)) ra.push(x); if (/[.?!,]$/.test(chu[i].chu)) break; }
    return ra.join(' ').toUpperCase();
  }
  j += i0 + 2;
  const vanj = chu.slice(j, j + 12).findIndex(x => /^vẫn$/i.test(sach(x.chu))); if (vanj >= 0) { j += vanj + 1; const kq = []; for (let i = j; i < chu.length && kq.length < 3; i++) { const x = sach(chu[i].chu); if (/^(và|mà|nhưng|đứng|vẫn|khi)$/i.test(x) && kq.length) break; if (!DEM.test(x)) kq.push(x); if (/[.?!,]$/.test(chu[i].chu)) break; } return kq.join(' ').toUpperCase(); }
  const ra = []; for (let i = j; i < chu.length && i < j + 14 && ra.length < 6; i++) { const x = sach(chu[i].chu); if (/^(và|mà|nhưng|hoặc|cộng)$/i.test(x) && ra.length && !(x === 'mà' && /^mượt$/i.test(ra.at(-1)))) break; if (!DEM.test(x)) ra.push(x); if (/[.?!]$/.test(chu[i].chu) && ra.length >= 2) break; }
  return ra.slice(-4).join(' ').toUpperCase();
}
const SO = /^\d+[.,]?\d*$/;

const sach = s => s.replace(/[?!:;"“”']/g, '').replace(/[,.](?=\s|$)/g, '');   // giữ dấu thập phân/nghìn trong số (5,99 triệu · 2.287)
export function timMay(cau) {   // theo thứ tự xuất hiện trong câu, không trùng
  const out = [];
  for (const [re, f] of MAY) for (const m of cau.matchAll(new RegExp(re.source, 'gi'))) out.push([m.index, f(m)]);
  return out.sort((a, b) => a[0] - b[0]).map(x => x[1]).filter((t, i, a) => a.indexOf(t) === i);
}

// tách câu theo dấu câu hoặc khoảng nghỉ > 0.6s
export function tachCau(chu) {
  const cau = []; let cur = [];
  const MOC = /^(đầu tiên|tiếp theo|và tiếp theo|sau đó|cuối cùng|bấm vào|rồi chọn|bạn thấy|các bạn thấy|hãy follow|nhớ follow)/i;
  chu.forEach((w, i) => {
    // câu dài không dấu chấm: tách trước các từ mốc (bước, kêu gọi)
    if (cur.length >= 3 && MOC.test(chu.slice(i, i + 3).map(x => x.chu).join(' '))) { cau.push(cur); cur = []; }
    cur.push(w); const nghi = chu[i + 1] ? chu[i + 1].us - w.ue : 9;
    if (/[.?!]$/.test(w.chu) || nghi > 0.6) { cau.push(cur); cur = []; }
  });
  if (cur.length) cau.push(cur);
  return cau.map(ws => ({ ws, chu: ws.map(w => w.chu).join(' '), t0: ws[0].us, t1: ws.at(-1).ue }));
}

// ---- loại video PG: khuyến mãi / mẹo dùng máy / giới thiệu máy (tự nhận từ lời nói hoặc ý gõ) ----
const KM = /(khuyến mãi|ưu đãi|giảm giá|giảm \d|giảm ngay|(^|\s)tặng(\s|$)|trả góp|voucher|chỉ còn|giá sốc|mua ngay|hôm nay mua|ghé cửa hàng|tại cửa hàng)/i;
const MEO = /(mẹo|thủ thuật|hướng dẫn|cách (để |bật |tắt |làm |chụp |quay )|vào cài đặt|bấm vào|chọn mục)/i;
export function loaiVideo(txt, soBuoc = 0) { if (KM.test(txt)) return 'khuyenmai'; if (/(\d+|hai|ba|bốn|năm)\s+(lý do|lí do|điều|điểm|ưu điểm)/i.test(txt)) return 'gioithieu'; if (soBuoc >= 2 || MEO.test(txt)) return 'meo'; return 'gioithieu'; }
export const TEN_LOAI_VIDEO = { khuyenmai: 'Khuyến mãi cửa hàng', meo: 'Mẹo dùng máy', gioithieu: 'Giới thiệu máy' };

// ---- 7 công thức hook (học từ sheet 159 hook) — lập danh sách theo câu nói đầu; "Dựng kiểu khác" đổi sang kiểu kế tiếp ----
export function cacHook(cau0, may) {
  const c = cau0?.chu || '', nho = may.slice(0, 2).join(' × '), ds = [];
  const them = (h, d = 1) => { if (h && !ds.some(x => x.lon === h.lon)) ds.push({ ...h, d }); };
  if (/(có gì mới|tính năng (gì )?mới|có gì hay|điểm gì mới)/i.test(c) && may.length) them(may.length >= 2 ? { nho: `${may[0]} × ${may[1]}`, lon: 'CÓ GÌ MỚI?' } : { nho: '', lon: `${may[0]} CÓ GÌ MỚI?` }, 5.5);
  const hoi = c.match(/([^,.!?]*)\?/); if (hoi) { const ws = sach(hoi[1]).trim().replace(/^(và |thế |vậy )?((các )?bạn (có )?(biết|nghĩ|thấy)( là)?|có (ai|bao giờ)( bạn)?( biết)?|bạn đã bao giờ)\s+/i, '').split(/\s+/).filter(w => !(nho && /^(oppo|find|x\d+\w*|reno\d*\w*|pro|ultra|plus)$/i.test(w))); them({ nho, lon: (ws.length <= 6 ? ws : ws.slice(-5)).join(' ').toUpperCase() + '?' }, 5); }   // 1. câu hỏi (bỏ "bạn có biết")   // 1. câu hỏi → đuôi câu hỏi
  { const l = c.match(/(\d+|hai|ba|bốn|năm)\s+(lý do|lí do|điều|điểm|mẹo|cách|tính năng)\s*([^,.!?]{0,40})/i), sau = c.match(/sau\s+(\d+|một|hai|ba)\s+(năm|tháng|tuần|ngày)/i);
    if (l) { const n = /^\d+$/.test(l[1]) ? l[1] : { hai: 2, ba: 3, bốn: 4, năm: 5 }[l[1].toLowerCase()], ly = /thích|mê|ưng|yêu/i.test(l[3]), st = sau ? `SAU ${sau[1].toUpperCase()} ${sau[2].toUpperCase()}` : '';
      them(ly ? { nho: [may[0], st].filter(Boolean).join(' · '), lon: `${n} ${l[2].toUpperCase()} MÌNH THÍCH` } : { nho: st || nho, lon: `${n} ${l[2].toUpperCase()}${may[0] ? ' ' + may[0] : ''}` }, 5.6); } }   // 0. "3 lý do mình thích…" — tên máy lên nhãn nhỏ (như bản code: "OPPO FIND X10 · SAU 1 THÁNG" / "3 LÝ DO MÌNH THÍCH"), chữ lớn gọn
  let m = c.match(/sau\s+(\d+|một|hai|ba)\s+(năm|tháng|tuần|ngày)/i); if (m) them({ nho, lon: `SAU ${m[1].toUpperCase()} ${m[2].toUpperCase()}…` }, 4);   // 2. thời gian dùng thật
  m = c.match(/(đừng|sai lầm|cẩn thận|coi chừng)\s+([^,.!?]{0,24})/i); if (m) them({ nho, lon: `${m[1]} ${m[2]}`.trim().toUpperCase() + '!' }, 5);   // 3. cảnh báo
  m = c.match(/(\d+[.,]?\d*)\s*(mah|w|hz|mp|gb|triệu|giờ|%)/i); if (m) them({ nho, lon: `${m[1]}${m[2].toUpperCase()}` }, 4);   // 4. con số gây sốc
  if (/(so sánh|vs|hay là|hơn)/i.test(c) && may.length >= 2) them({ nho: '', lon: `${may[0]} VS ${may[1]}` }, 3);   // 5. đối đầu
  if (/(mẹo|bí kíp|cách để|thủ thuật|hướng dẫn|cách (bật|tắt|làm|chụp|quay))/i.test(c)) them({ nho, lon: 'MẸO HAY ÍT AI BIẾT' }, 3);   // 6. mẹo
  if (KM.test(c)) them({ nho: may[0] || '', lon: 'ƯU ĐÃI HÔM NAY' }, 3);   // 6b. khuyến mãi (không phóng đại)
  if (may.length) { them({ nho: '', lon: `${may[0]} CÓ GÌ HAY?` }); them({ nho: may[0], lon: 'CÓ ĐÁNG MUA KHÔNG?' }); }   // 7. theo máy
  return ds;
}
export const hook = (cau0, may) => cacHook(cau0, may)[0] || null;

const BUOC = /^(và )?(để [^,]{0,30} )?(đầu tiên|tiếp theo|sau đó|cuối cùng|bước (\d+|một|hai|ba)|bấm vào|rồi chọn)/i;
const DONG_TU = /\b(vào|chọn|bấm|nhấn|mở|kéo|bật|tắt|gạt)\s+(phần\s+|mục\s+|vào\s+)?/i;

// kh: kế hoạch từ lapKeHoach (doan, chu, tong). Trả danh sách hiệu ứng [{loai, t, dai, ...}]
export function daoDien(kh) {
  const hieu = [], cau = tachCau(kh.chu || []); if (!cau.length) return hieu;
  const mayAll = timMay(cau.map(c => c.chu).join(' '));
  // 1) thẻ hook ở giây 0 (= ảnh bìa)
  const mayChon = kh.may ? [kh.may.toUpperCase()] : [];
  // câu lấy hook: câu đầu không phải lời kêu gọi (follow/bình luận…) trong 3 câu đầu
  const CTA = /(follow|theo dõi|bình luận|comment|chia sẻ|đăng ký|cùng với mình nhé|ủng hộ)/i;
  const mayCua = c => timMay(c.chu).length ? timMay(c.chu) : mayAll.length ? mayAll : mayChon;
  // chọn câu mở MẠNH nhất trong 8 câu đầu như dựng tay: câu hỏi/cảnh báo > con số/thời gian dùng > mẹo/khuyến mãi/so sánh > theo tên máy; ngang điểm lấy câu sớm hơn
  let cauH = cau.slice(0, 3).find(c => !CTA.test(c.chu)) || cau[0], diemH = -1;
  cau.slice(0, 8).forEach((c, i) => { if (CTA.test(c.chu)) return; const d = Math.max(0, ...cacHook(c, mayCua(c)).map(x => x.d)) - (i >= 3 ? 0.6 : 0); if (d > diemH) { diemH = d; cauH = c; } });
  const ds = cacHook(cauH, mayCua(cauH)).sort((x, y) => y.d - x.d), h = ds.length ? ds[(kh.bien || 0) % ds.length] : null;
  if (h) hieu.push({ loai: 'hook', t: 0, dai: Math.max(2.5, Math.min(4, cau[0].t1 + 0.3)), nho: h.nho, lon: h.lon });
  let soBuoc = 0, nhanTruoc = '', mayTruoc = ''; const dsNhan = [];
  const tatCa = cau.map(c => c.chu).join(' '), lietKe = /(\d+|hai|ba|bốn|năm)\s+(lý do|lí do|điều|điểm|ưu điểm)/i.test(tatCa);   // video liệt kê lý do: "đầu tiên/thứ hai" là mục, không phải bước làm
  const MUC = /^(và )?(đầu tiên|thứ nhất|thứ hai|thứ ba|thứ tư|thứ năm|cuối cùng)\b/i, TEN_MUC = /^(thiết kế|camera|màn hình|pin|sạc nhanh|sạc|hiệu năng|chơi game|độ mượt|sự mượt mà|âm thanh|độ bền|giá|AI)/i;
  cau.forEach((c, i) => {
    if (i === 0 && h) return;
    const may = timMay(c.chu);
    // 2) bước hướng dẫn
    const lc = c.chu.trim();
    if (lietKe) {
      if (MUC.test(lc)) { soBuoc++; const sau = lc.replace(/[.,!?]+/g, ' ').split(/\s(?:đó )?(?:chính )?là\s/i)[1] || '', k = sau.match(TEN_MUC);
        const ten = (k ? k[0] : sau.split(/\s+/).slice(0, 2).join(' ')).toUpperCase();
        hieu.push({ loai: 'so_lon', t: Math.max(0, c.t0 - 0.1), dai: 0.75, so: soBuoc });
        hieu.push({ loai: 'buoc', t: c.t0 + 0.45, dai: Math.min(3.2, Math.max(2.2, c.t1 - c.t0)), so: soBuoc, ten, nhanSo: 'LÝ DO' }); }
    } else if (BUOC.test(lc) || (soBuoc > 0 && DONG_TU.test(lc))) {
      soBuoc++; const m = lc.match(DONG_TU); let ten = '';
      if (m) { const ws = sach(lc.slice(lc.search(DONG_TU) + m[0].length)).split(/\s+/), k = ws.findIndex((w, j) => j && /^(và|rồi|là|để|thì|nha|nhé|của|xong)$/i.test(w)); ten = ws.slice(0, Math.min(4, k > 0 ? k : 4)).join(' ').toUpperCase(); }
      hieu.push({ loai: 'buoc', t: c.t0, dai: Math.min(4, c.t1 - c.t0 + 0.2), so: soBuoc, ten });
      if (/là xong|xong rồi/i.test(lc)) hieu.push({ loai: 'xong', t: c.t1 - 0.3, dai: 1.4 });
      return;
    }
    if (/là xong|xong rồi|vậy là xong/i.test(lc) && soBuoc) hieu.push({ loai: 'xong', t: c.t1 - 0.3, dai: 1.4 });
    if (/^(và )?(trước đây|ngày xưa|hồi trước|lúc trước|máy cũ|đời cũ|hồi đó)/i.test(lc)) hieu.push({ loai: 'cu', t: c.t0, dai: Math.min(4, Math.max(1.5, c.t1 - c.t0 + 0.2)) });   // nhắc chuyện cũ → hình đen trắng, tối góc
    // 3) so sánh 2 bên → chia đôi
    const chiaTruoc = hieu.findLast(h => h.loai === 'chia_doi');
    if (/(một bên|bên này|so với|còn bên|bản cũ|bản mới)/i.test(lc) && (kh.doan || []).length > 1 && !(chiaTruoc && c.t0 - (chiaTruoc.t + chiaTruoc.dai) < 8)) hieu.push({ loai: 'chia_doi', t: c.t0, dai: Math.min(6, Math.max(3, c.t1 - c.t0)), ...(may.length > 1 ? { trai: may[0], phai: may[1] } : may.length ? { trai: mayTruoc && mayTruoc !== may[0] ? mayTruoc : 'TRƯỚC', phai: may[0] } : { trai: dsNhan.at(-2) || 'TRƯỚC', phai: dsNhan.at(-1) || 'SAU' }) });
    // 4) nhãn máy khi nhắc tới máy mới
    else if (may.length) { const nhan = may.slice(0, 2).join(' · '); if (nhan !== nhanTruoc) { hieu.push({ loai: 'nhan', t: c.t0, dai: Math.min(3.5, Math.max(2.5, c.t1 - c.t0)), chu: nhan }); nhanTruoc = nhan; dsNhan.push(nhan); } }
    // 5) con số + đơn vị → số phát sáng; "giá" → thẻ giá
    c.ws.forEach((w, j) => {
      const s = sach(w.chu), s2 = c.ws[j + 1] ? sach(c.ws[j + 1].chu) : '';
      const ghep = SO.test(s) && DON_VI.test(`${s} ${s2}`) ? `${s} ${s2}` : DON_VI.test(s) ? s : null;
      if (!ghep) return;
      const gia = /giá/i.test(c.ws.slice(Math.max(0, j - 3), j).map(x => x.chu).join(' ')) || /triệu|nghìn|ngàn/i.test(ghep), dv = (ghep.match(DON_VI) || [])[2] || '';
      const chu = ghep.replace(/\s+/g, /^[\d.,]+\s*(mah|w|hz|mp|gb|tb|mm|%|k|°)$/i.test(ghep) ? '' : ' ').toUpperCase().replace(/MM$/, 'mm');
      if (gia) hieu.push({ loai: 'gia', t: w.us, dai: 1.8, chu });
      else if (/^phút$/i.test(dv) && /(sạc|pin|đầy)/i.test(c.chu)) hieu.push({ loai: 'dong_ho', t: w.us, dai: 2.8, phut: parseFloat(ghep.replace(',', '.')), nhan: /sạc/i.test(c.chu) ? 'SẠC' : '' });   // đồng hồ chạy khi nói thời gian sạc
      else if (KY_THUAT.test(dv)) hieu.push({ loai: 'the_so', t: w.us, dai: 3, so: (ghep.match(DON_VI)[1] + (DV_CHUAN[dv.toLowerCase()] ?? dv)), nhan: nhanSo(c.ws, j), loi: loiIch(kh.chu, w) });
    });
    // 6) "đây là / nhìn nè / thấy không" → zoom nhấn
    if (/^(đây là|nhìn nè|nhìn này|thấy không|các bạn thấy)/i.test(lc)) hieu.push({ loai: 'zoom', t: c.t0, dai: 1.4 });
  });
  // máy PG đã chọn mà lời nói chưa nêu (hoặc bộ nghe nghe sai) → nhãn máy ở câu đầu sau hook
  if (kh.may && !hieu.some(x => x.loai === 'nhan' && x.chu.includes(kh.may.toUpperCase()))) {
    const c1 = cau[h ? 1 : 0], M = kh.may.toUpperCase();
    const trung = c1 && hieu.find(x => x.loai === 'nhan' && x.t < c1.t1 && x.t + x.dai > c1.t0);   // đã có nhãn cùng lúc → gộp tên máy vào, không đè 2 nhãn
    if (trung) trung.chu = [M, ...trung.chu.split(' · ').filter(x => x !== M)].slice(0, 2).join(' · ');
    else if (c1) hieu.push({ loai: 'nhan', t: c1.t0, dai: Math.min(3.5, Math.max(2.5, c1.t1 - c1.t0)), chu: M });
  }
  // 8) BIỂU TƯỢNG NHẤN theo từ khoá + zoom nhẹ ở từ mạnh (như hiệu ứng nhấn khi dựng tay)
  const BIEU = [[/^(camera|chụp|selfie|ống)/, 'camera'], [/^(pin|sạc|\d+mah|\d+w)$/, 'pin'], [/^(màn|\d+hz)$/, 'man'], [/^(mẹo|thủ|bí)$/, 'den'], [/^(đẹp|xịn|sang|mượt|đỉnh|nét|mới)[,.?!]*$/, 'sao'], [/^(quà|tặng|ưu)$/, 'qua'], [/^(bảo|chống|bền|an)$/, 'khien']];
  let tBieu = -9, tNhan = -9; const hetHook = (hieu.find(h => h.loai === 'hook')?.dai || 0) + 0.2;
  for (const w of kh.chu || []) {
    const x = sach(w.chu).toLowerCase();
    if (w.us - tBieu > 3.2 && w.us > Math.max(3, hetHook)) for (const [re, ten] of BIEU) if (re.test(x)) { hieu.push({ loai: 'bieu', t: w.us, dai: 1.4, ten }); tBieu = w.us; break; }
    if (/^(nhất|cực|siêu|đỉnh)$/.test(x) && w.us - tNhan > 4 && w.us > 3) { hieu.push({ loai: 'zoom', t: Math.max(0, w.us - 0.05), dai: 0.8, k: 0.07 }); tNhan = w.us; }
  }
  // 9) KHOANH ỐNG KÍNH khi nhắc camera · ĐƯỜNG TỐC ĐỘ + tách màu khi nhắc nhanh/mượt (như dựng tay)
  let tVong = -9, tToc = -9;
  for (const w of kh.chu || []) {
    const x = sach(w.chu).toLowerCase();
    if (/^(camera|ống|hasselblad|\d+mp|tele|lens)$/.test(x) && w.us - tVong > 3.5) { hieu.push({ loai: 'vong', t: w.us, dai: 2.8 }); tVong = w.us; }
    if (/^(nhanh|mượt|\d+hz|lag|tốc|giật)$/.test(x) && w.us - tToc > 5 && w.us > 3) { hieu.push({ loai: 'toc_do', t: w.us, dai: 0.9 }); hieu.push({ loai: 'zoom', t: Math.max(0, w.us - 0.05), dai: 0.7, k: 0.08 }); tToc = w.us; }
  }
  // thẻ số hiện suốt cảnh của nó (≥ 2,7 giây) tới khi có thẻ số / mục kế tiếp; kèm lấp lánh
  const the = hieu.filter(h => h.loai === 'the_so').sort((a, b) => a.t - b.t), moc = hieu.filter(h => h.loai === 'the_so' || h.loai === 'so_lon').map(h => h.t).sort((a, b) => a - b);
  for (const h of the) { const sau = moc.find(x => x > h.t + 0.2); h.dai = Math.max(2.7, Math.min(4.5, (sau ?? h.t + 4.5) - h.t - 0.1)); hieu.push({ loai: 'hat', t: h.t + 0.25, dai: 1.1, kieu: 'sao', y: 470, r: 330 }); }
  if (hieu.some(x => x.loai === 'hook')) hieu.push({ loai: 'hat', t: 0.15, dai: 1.3, kieu: 'phao', y: 240, r: 460, n: 26 });
  { const CHU = ['nhan', 'buoc', 'the_so', 'so', 'gia', 'xong', 'cta'], ds = hieu.filter(h => CHU.includes(h.loai)).sort((a, b) => a.t - b.t);
    for (let i = 0; i + 1 < ds.length; i++) if (ds[i + 1].t - ds[i].t < 1.0 && ds[i].loai === 'nhan') hieu.splice(hieu.indexOf(ds[i]), 1); }   // nhãn máy bị thẻ khác thay ngay → bỏ, khỏi chớp
  // 10) CHỐT LẠI các lý do ("Và đó chính là 3 lý do…") → nhãn "THIẾT KẾ · CAMERA · …" như bản code X10
  if (lietKe) {
    const muc = hieu.filter(h => h.loai === 'buoc' && h.nhanSo && h.ten), cuoiM = muc.at(-1);
    const c = cuoiM && cau.find(c => c.t0 > cuoiM.t + 1 && /(đó (chính )?là|vậy là|tóm lại|đấy là)\s*(\d+|hai|ba|bốn|năm)\s*(lý do|lí do|điều|điểm)/i.test(c.chu));
    if (muc.length >= 2 && c) { for (let i = hieu.length - 1; i >= 0; i--) if (hieu[i].loai === 'nhan' && Math.abs(hieu[i].t - c.t0) < 1.5) hieu.splice(i, 1);   // nhãn tên máy cùng lúc thì nhường
      hieu.push({ loai: 'nhan', t: c.t0, dai: Math.min(3.5, Math.max(2.5, c.t1 - c.t0 + 0.5)), chu: muc.map(h => h.ten).join(' · ') }); }
  }
  // 7) câu kêu gọi cuối → nút FOLLOW · BÌNH LUẬN
  const cuoi = cau.findLast(c => /(follow|theo dõi|bình luận|comment|chia sẻ|đăng ký)/i.test(c.chu));
  if (cuoi && cuoi.t0 > 0.6 * (kh.tong || cuoi.t1)) { hieu.push({ loai: 'cta', t: cuoi.t0, dai: Math.min(4, Math.max(2.5, (kh.tong || cuoi.t1) - cuoi.t0)) }); hieu.push({ loai: 'hat', t: cuoi.t0 + 0.3, dai: 1.6, kieu: 'tim', x: 760, y: 560, r: 160, n: 10 }); }
  return hieu;
}
