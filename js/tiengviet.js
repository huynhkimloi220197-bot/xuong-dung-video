// TIẾNG VIỆT CHO PHỤ ĐỀ — bộ nghe PhoWhisper viết tên máy theo cách đọc ("ông pô phai ít chín", "calo web mười bảy")
// và viết số bằng chữ. Ở đây: sửa tên máy/thuật ngữ, đổi số thành con số khi là số lượng/đơn vị, thêm dấu câu, viết hoa.
// Thuần JS (chạy được trong Node để kiểm thử: node js/tiengviet.js).

const SO = { 'không': 0, 'một': 1, 'mốt': 1, 'hai': 2, 'ba': 3, 'bốn': 4, 'tư': 4, 'năm': 5, 'lăm': 5, 'nhăm': 5, 'sáu': 6, 'bảy': 7, 'bẩy': 7, 'tám': 8, 'chín': 9 };
const DAU = new Set(['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'bẩy', 'tám', 'chín']);   // chữ số đứng đầu được
const BAC = { 'nghìn': 1e3, 'ngàn': 1e3, 'triệu': 1e6, 'tỷ': 1e9, 'tỉ': 1e9 };
const L = s => (s || '').toLowerCase().normalize('NFC').replace(/[.,!?;:"“”'()]/g, '');

// --- đọc số: trả { v, n } (giá trị, số chữ đã dùng) hoặc null ---
function docNhom(t, i) {             // < 1000: "chín trăm chín mươi chín", "hai mươi mốt", "mười lăm", "ba trăm linh năm"
  let v = 0, j = i, co = false;
  if (DAU.has(t[j]) && t[j + 1] === 'trăm') {
    v += SO[t[j]] * 100; j += 2; co = true;
    if ((t[j] === 'linh' || t[j] === 'lẻ') && t[j + 1] in SO) return { v: v + SO[t[j + 1]], n: j + 2 - i };
  }
  if (t[j] === 'mười') {
    v += 10; j++; co = true;
    if (t[j] in SO && !['không', 'mốt', 'năm'].includes(t[j]) && !(t[j] === 'tư' && false)) { v += SO[t[j]]; j++; }  // "mười năm" = 10 năm, không phải 15
  } else if (DAU.has(t[j]) && t[j] !== 'không' && t[j + 1] === 'mươi') {
    v += SO[t[j]] * 10; j += 2; co = true;
    if (t[j] in SO && !['không', 'năm'].includes(t[j])) { v += SO[t[j]]; j++; }                                    // "hai mươi năm" = 20 năm
  } else if (!co && DAU.has(t[j])) { v += SO[t[j]]; j++; co = true; }
  return co ? { v, n: j - i } : null;
}
export function docSo(t, i) {
  let tong = 0, j = i, co = false, bac = 0;
  for (;;) {
    const g = docNhom(t, j); if (!g) break;
    j += g.n; co = true; const b = BAC[t[j]];
    if (!b) { tong += g.v; break; }
    tong += g.v * b; j++; bac = Math.max(bac, b);
    if (t[j] === 'rưỡi') { tong += b / 2; j++; break; }
    // "năm triệu chín" = 5,9 triệu (chữ số lẻ phía sau bậc)
    if (DAU.has(t[j]) && t[j] !== 'không' && !(t[j + 1] in SO) && !BAC[t[j + 1]] && !['trăm', 'mươi', 'phẩy'].includes(t[j + 1])) { tong += SO[t[j]] * b / 10; j++; break; }
  }
  if (!co) return null;
  let thap = null;                                                   // "sáu phẩy tám" = 6,8
  if (t[j] === 'phẩy') { const g = docNhom(t, j + 1); if (g) { thap = String(g.v); j += 1 + g.n; } }
  return { v: tong, n: j - i, bac, thap };
}
const chamNghin = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function vietSo({ v, bac, thap }) {
  if (thap != null) return `${v},${thap}`;
  if (bac >= 1e6 && v / bac * 100 === Math.round(v / bac * 100)) {          // 5.990.000 → "5,99 triệu"
    const ten = bac === 1e9 ? 'tỷ' : 'triệu';
    return `${String(+(v / bac).toFixed(2)).replace('.', ',')} ${ten}`;
  }
  return v < 10000 ? String(v) : chamNghin(v);
}

const CHINH_TA = [[/(^|\s)la ?(?:bê|mi|mì|mê|be|my) ?(?:la|na|nơ|nờ) ?(?:phờ|phơ|flo|flow|phlo) ?(?:lâu|lô|lồ|low)?(?=\s|[.,!?]|$)/gi, '$1Laminar Flow'], [/tần (?:catwalk|số qué|sổ quét|số quyết|số quét)/gi, 'tần số quét'],
  [/(?:một trăm|100) bốn(?: mươi)?(?: bốn| 4)? (?:mét|hét|héc|hẹc|hertz)/gi, '144Hz'], [/gi[ặậạ]t l[ắaặ]c/gi, 'giật lag'], [/(mở|tải|cài|nhiều|các|chuyển) áp(?=\s|[.,!?]|$)/gi, '$1 app'], [/camera tê lê/gi, 'camera tele'],
  [/cấm tay/gi, 'cấn tay'], [/mượt bà(?=\s|[.,!?]|$)/gi, 'mượt mà'], [/(^|\s)sao (\d+|một|hai|ba) (tháng|năm|tuần|ngày)/gi, '$1sau $2 $3'], [/(^|\s)việc màn hình/gi, '$1viền màn hình'], [/(thân máy|siêu|rất|cực) mộng/gi, '$1 mỏng'], [/hình nên/g, 'hình nền'], [/màn hình nên/g, 'màn hình nền'], [/tròn trượt/g, 'trơn trượt'], [/(^|\s)(phô|phò|pho|pha|fo) ?(lâu|lô|lồ|lố|low)(?=\s|[.,!?]|$)/gi, '$1follow'], [/(^|\s)(com men|côm men|kom men)(?=\s|[.,!?]|$)/gi, '$1comment']];
export const chinhTa = s => CHINH_TA.reduce((x, [a, b]) => x.replace(a, b), s.replace(/\uFFFD+/g, ' '));   // bỏ ký tự lỗi bộ nghe đôi khi sinh ra

// --- tên máy, thuật ngữ (theo cách bộ nghe hay viết) ---
const OA = new Set(['ô', 'ố', 'ốp', 'ông', 'óp', 'ốc', 'ớp', 'up', 'úp', 'ấp', 'op', 'o', 'ộp', 'ồ', 'ốt', 'áp']);
const OB = new Set(['pô', 'pồ', 'pơ', 'po', 'bô', 'bo', 'pple', 'ple', 'pố', 'phô']);
const OB2 = new Set(['bố', 'bồ', 'bổ', 'pổ']);   // "ông bố" chỉ là OPPO khi ngay sau là tên máy
const O1 = new Set(['oppo', 'opo', 'upple', 'uppo', 'oppô', 'ốppô', 'ôpô', 'opô', 'ôppô']);
const FA = new Set(['phai', 'phải', 'phái', 'phài', 'pháy', 'phay', 'fai', 'fine', 'find', 'phây', 'fight', 'fire', 'file']);
const XA = new Set(['ít', 'ích', 'ếch', 'ịch', 'x', 'ex', 'ịt', 'ét', 'ích']);
const CA = new Set(['calo', 'caloil', 'cà', 'ca', 'cô', 'color', 'cole', 'colo', 'kalo', 'co', 'côlơ', 'calơ', 'cala', 'ka', 'khô', 'cồ', 'cò', 'cover', 'cala']);
const CL = new Set(['lơ', 'lo', 'lờ', 'lô', 'rơ', 'lớ']);
const OS = new Set(['web', 'oeph', 'oép', 'ôép', 'os', 'ôét', 'oét', 'ét', 'quét', 'wet', 'ướt', 'oes', 'ôs', 'ốt', 'ui', 'uét', 'oss', 'wét', 'oát', 'west', 'wes', 'quest']);
const RA = new Set(['reno', 'rino', 'rênô', 'rinô', 'renô', 'renault', 'renovo', 'renô', 'reno+', 'rêno', 'renau']);
const RA2 = new Set(['rê', 'ri', 're', 'rì', 'rế']); const RB = new Set(['nô', 'no', 'nồ', 'nâu', 'nố']);
const PRO = new Set(['pro', 'prô', 'rô']);
const C1 = new Set(['caloet', 'calovoet', 'scholes', 'coloet', 'calos', 'colos', 'côlôt', 'coloros', 'colorros', 'calorot', 'kaloet', 'côlơôét']);   // cả cụm ColorOS dính 1 chữ
const DON = {    // đơn vị đọc → ký hiệu (ghép liền sau số)
  'phần trăm': '%', 'mi li am pe giờ': 'mAh', 'mi li am pe': 'mAh', 'mi li ăm pe': 'mAh', 'mi-li-am-pe': 'mAh', 'mili ampe': 'mAh', 'mah': 'mAh',
  'oát': 'W', 'oắt': 'W', 'w': 'W', 'héc': 'Hz', 'hẹc': 'Hz', 'hec': 'Hz', 'hét': 'Hz', 'hertz': 'Hz', 'hz': 'Hz',
  'mi li mét': 'mm', 'mi li bét': 'mm', 'mi-li-mét': 'mm', 'milimét': 'mm', 'mm': 'mm',
  'mê ga pixel': 'MP', 'mega pixel': 'MP', 'megapixel': 'MP', 'mê ga pích xeo': 'MP', 'mp': 'MP', 'chấm': null,
  'gi ga bai': 'GB', 'ghi ga bai': 'GB', 'gi ga': 'GB', 'ghi ga': 'GB', 'gb': 'GB', 'tê ra bai': 'TB', 'tb': 'TB', 'ka': 'K', 'k': 'K',
};
const DON_KEYS = Object.keys(DON).filter(k => DON[k]).sort((a, b) => b.split(' ').length - a.split(' ').length);
// sau số: các chữ này là đơn vị/thời gian → đổi số < 10 sang con số
const SAU = new Set(['ngày', 'đêm', 'giờ', 'tiếng', 'phút', 'giây', 'tuần', 'tháng', 'năm', 'km', 'cây', 'mét', 'triệu', 'nghìn', 'ngàn', 'tỷ', 'đồng', 'inch', 'in', 'độ', 'camera', 'ống', 'lần', 'bản', 'phiên', 'gb', 'tb', 'mp', 'w', 'mah', 'hz', 'k', 'chục']);
const TRUOC = new Set(['tháng', 'bước', 'số', 'mục', 'phần', 'top', 'lớp', 'tầng', 'phòng', 'ngày']);

function khopDon(t, i) { for (const k of DON_KEYS) { const p = k.split(' '); if (p.every((w, j) => t[i + j] === w)) return { ky: DON[k], n: p.length }; } return null; }

// trả mảng token mới: { chu, am } (am = số âm tiết gốc, để chia thời gian)
export function sua(text) {
  const goc = chinhTa(text.normalize('NFC')).trim().split(/\s+/).filter(Boolean), t = goc.map(L), out = [];
  const so = i => { if (/^\d+$/.test(t[i])) return { v: +t[i], n: 1, bac: 0, thap: null }; return docSo(t, i); };
  const soMay = i => {   // số ngay sau tên máy: "mới sáu" là "mười sáu" bị nghe nhầm; "mb" là "mười bảy"
    if (/^mb\p{L}{0,3}$/u.test(t[i] || '')) return { v: 17, n: 1, bac: 0, thap: null };   // "mb", "mbật"… = "mười bảy" nghe dính
    if (t[i] === 'chính' || t[i] === 'chính.') return { v: 9, n: 1, bac: 0, thap: null };   // "chín" hay bị nghe thành "chính" ngay sau tên máy
    if (t[i] === 'mới' && t[i + 1] in SO && t[i + 1] !== 'không') { const tt = t.slice(); tt[i] = 'mười'; const r = /^\d+$/.test(tt[i]) ? null : docSo(tt, i); if (r) return r; }
    return so(i); };
  const duoi = (i, s) => { if (PRO.has(t[i])) return [s + ' Pro', 1]; if (t[i] === 'ultra' || ((t[i] === 'ấu' || t[i] === 'âu' || t[i] === 'an') && t[i + 1] === 'tra')) return [s + ' Ultra', t[i] === 'ultra' ? 1 : 2]; if (t[i] === 'plus' || t[i] === 'pờ-lớt') return [s + ' Plus', 1]; return [s, 0]; };
  for (let i = 0; i < t.length;) {
    const dau = goc[i].match(/[.,!?;:]+$/)?.[0] || '';
    const ra = (chu, n) => { const cuoi = goc[i + n - 1].match(/[.,!?;:]+$/)?.[0] || ''; out.push({ chu: chu + cuoi, am: n }); i += n; };
    // OPPO
    if (O1.has(t[i])) { ra('OPPO', 1); continue; }
    if (t[i] === 'apple' && (FA.has(t[i + 1]) || RA.has(t[i + 1]) || CA.has(t[i + 1]) || C1.has(t[i + 1]))) { ra('OPPO', 1); continue; }   // "OPPO" hay bị nghe thành "apple" khi đứng trước tên máy
    if (/^\d+[.,]\d+$/.test(goc[i])) { const dv = khopDon(t, i + 1); if (dv) { ra(goc[i] + dv.ky, 1 + dv.n); continue; } }   // "8,35 mi li mét" → 8,35mm
    if (OA.has(t[i]) && OB.has(t[i + 1])) { ra('OPPO', 2); continue; }
    if (OA.has(t[i]) && OB2.has(t[i + 1]) && (FA.has(t[i + 2]) || RA.has(t[i + 2]) || CA.has(t[i + 2]) || C1.has(t[i + 2]) || t[i + 2] === 'a')) { ra('OPPO', 2); continue; }
    // Find X9 / Find X10 Pro / Find X9 Ultra
    if ((t[i] === 'phai' || t[i] === 'fai') && !XA.has(t[i + 1])) { const sm = soMay(i + 1); if (sm && sm.v >= 2 && sm.v < 30 && !sm.bac) { const [ten, k] = duoi(i + 1 + sm.n, `Find X${sm.v}`); ra(ten, 1 + sm.n + k); continue; } }
    if (FA.has(t[i]) && (XA.has(t[i + 1]) || /^x\d+$/.test(t[i + 1]))) {
      let j = i + 1, n = null;
      if (/^x\d+$/.test(t[j])) { n = t[j].slice(1); j++; } else { j++; const s = soMay(j); if (s && s.v < 100) { n = String(s.v); j += s.n; } }
      if (n != null) { const [ten, k] = duoi(j, `Find X${n}`); ra(ten, j + k - i); continue; }
    }
    // ColorOS 17
    { let j = i; if (CA.has(t[j])) { j++; if (CL.has(t[j])) j++;
        let okOS = false; if (OS.has(t[j])) { j++; okOS = true; } else if (t[j] === 'ô' && ['ét', 's', 'ết', 'ếch', 'ích'].includes(t[j + 1])) { j += 2; okOS = true; } else if (t[j] === 'os' || t[j] === 'coloros') { j++; okOS = true; }
        if (okOS) { const s = soMay(j); if (s && s.v < 100 && !s.bac) { ra(`ColorOS ${s.v}`, j + s.n - i); continue; } ra('ColorOS', j - i); continue; } } }
    if (C1.has(t[i])) { const s = soMay(i + 1); if (s && s.v < 100 && !s.bac) { ra(`ColorOS ${s.v}`, 1 + s.n); continue; } ra('ColorOS', 1); continue; }
    // Reno16 / Reno16 Pro ("radio mới sáu", "ramos mười sáu": chỉ nhận khi có số đi sau)
    if (['radio', 'ramos', 'rado', 'rino'].includes(t[i])) { const s = soMay(i + 1); if (s && s.v >= 5 && s.v < 40 && !s.bac) { const [ten, k] = duoi(i + 1 + s.n, `Reno${s.v}`); ra(ten, 1 + s.n + k); continue; } }
    { let j = i; if (RA.has(t[j])) j++; else if (RA2.has(t[j]) && RB.has(t[j + 1])) j += 2;
      if (j > i) { const s = soMay(j); if (s && s.v < 100 && !s.bac) { const [ten, k] = duoi(j + s.n, `Reno${s.v}`); ra(ten, j + s.n + k - i); continue; } if (j - i === 2 || t[i] === 'reno') { ra('Reno', j - i); continue; } } }
    // OPPO A7 Pro (chỉ khi ngay sau OPPO hoặc có Pro phía sau, tránh nhầm chữ "a")
    if (t[i] === 'a' && DAU.has(t[i + 1]) && t[i + 1] !== 'không' && (out.at(-1)?.chu === 'OPPO' || PRO.has(t[i + 2]))) { const [ten, k] = duoi(i + 2, `A${SO[t[i + 1]]}`); ra(ten, 2 + k); continue; }
    // thuật ngữ nhiều âm tiết
    const ghep = t.slice(i, i + 4).join(' ');
    let m;
    if ((m = ghep.match(/^(?:ha|hát|hắt|hạt|has) ?(?:xen|sen|sồ|số|xồ|xơn|sơn|xel|sel|sel) ?(?:bờ lát|blát|blad|lát|bát|blát|flash|phờ lát|bờ lách)/))) { ra('Hasselblad', m[0].split(' ').length); continue; }
    if ((m = ghep.match(/^(?:súp|super|su|xúp|xu) ?(?:pơ|bơ|per)? ?(?:vúc|vooc|vuốc|vóc|vuc|vút)/))) { ra('SuperVOOC', m[0].split(' ').length); continue; }
    if ((m = ghep.match(/^(?:ây|ê|ấy) ai(?![\p{L}])/u))) { ra('AI', 2); continue; }
    if ((m = ghep.match(/^(?:ca|cam) mê ra/))) { ra('camera', 3); continue; }
    if ((m = ghep.match(/^(?:tíc|tik|tích|tic) (?:tóc|tok|tốc)/))) { ra('TikTok', 2); continue; }
    if ((m = ghep.match(/^(?:en|ên) (?:cô|co)(?![\p{L}])/u))) { ra('Enco', 2); continue; }
    if (t[i] === 'năm' && (t[i + 1] === 'gờ' || t[i + 1] === 'g')) { ra('5G', 2); continue; }
    // số + đơn vị
    const s = so(i);
    if (s) {
      const j = i + s.n, dv = khopDon(t, j), sau = t[j], truoc = L(out.at(-1)?.chu || '');
      const doi = dv || (s.v >= 10 && sau !== 'mấy') || s.thap != null || s.bac || (SAU.has(sau) && !(s.v === 1 && ['lần', 'bản', 'chục'].includes(sau))) || (TRUOC.has(truoc) && truoc !== '');
      const thu = truoc === 'thứ';                                       // "thứ hai" giữ chữ
      if (doi && !thu && /^\d+$/.test(t[i]) === false || (doi && !thu && dv)) {
        let chu = vietSo(s), n = s.n;
        if (dv) { chu += dv.ky; n += dv.n; }
        ra(chu, n); continue;
      }
    }
    ra(goc[i].replace(/[.,!?;:]+$/, ''), 1);
  }
  return out;
}

// câu hỏi tiếng Việt (bộ nghe hay bỏ dấu "?")
const HOI_CUOI = /(?:^|\s)(không|chưa|à|hả|nhỉ|chứ|hông|hở|sao|nào|đâu)$/i;   // đúng nguyên chữ: "là", "mà", "nha" không phải câu hỏi
const HOI_GIUA = /(bao nhiêu|có gì|gì mới|gì hay|gì không|tại sao|vì sao|làm sao|như thế nào|thế nào|ở đâu|khi nào|cái nào|máy nào|nào hơn|hay là|phải không|đúng không|được không|có nên|nên mua)/i;
export const laCauHoi = c => HOI_CUOI.test(c.replace(/[.,!?]+$/, '').trim()) || HOI_GIUA.test(c);

// 1 câu (đã sửa) → dấu cuối + viết hoa chữ đầu
export function hoanThien(tokens, cuoiCau = true) {
  if (!tokens.length) return tokens;
  const t = tokens.map(x => ({ ...x }));
  const f = t[0]; f.chu = f.chu.charAt(0).toUpperCase() + f.chu.slice(1);
  for (let i = 1; i < t.length; i++) if (/[.?!]$/.test(t[i - 1].chu)) t[i].chu = t[i].chu.charAt(0).toUpperCase() + t[i].chu.slice(1);
  if (cuoiCau) { const z = t.at(-1); if (!/[?!]$/.test(z.chu)) { z.chu = z.chu.replace(/[.,;:]+$/, '') + (laCauHoi(t.map(x => x.chu).join(' ')) ? '?' : '.'); } }   // bộ nghe hay tự chấm "." cả câu hỏi → xét lại
  return t;
}

// PG đã chạm chọn máy → biết video nói về máy nào: "file chính" / "phai chín" / "fine 9" đứng cạnh nhau = đúng tên máy đó
const SO_DOC = { hai: 2, ba: 3, bốn: 4, năm: 5, sáu: 6, bảy: 7, tám: 8, chín: 9, chính: 9, mười: 10 };
export function suaTheoMay(ws, may) {
  const m = /^find x(\d+)/i.exec(may || ''); if (!m || !ws?.length) return ws;
  const so = +m[1], out = [];
  for (let i = 0; i < ws.length; i++) {
    const a = L(ws[i].chu), j = i + 1 + (/^(ích|ít|ếch|x)$/.test(L(ws[i + 1]?.chu)) ? 1 : 0), b = L(ws[j]?.chu);
    if (FA.has(a) && b && (SO_DOC[b] === so || b === String(so) || b === 'x' + so)) {
      const duoi = ws[j].chu.match(/[.,!?;:]+$/)?.[0] || '', dau = /^\p{Lu}/u.test(ws[i].chu) && i === 0;
      out.push({ ...ws[i], chu: (dau ? 'Find' : 'Find') + ' X' + so + duoi, ue: ws[j].ue, nhan: true }); i = j; continue;
    }
    if (FA.has(a) && L(out.at(-1)?.chu) === 'oppo' && !(b && (/^\d/.test(b) || b in SO_DOC || /^x\d/.test(b)))) { out.push({ ...ws[i], chu: 'Find X' + so + (ws[i].chu.match(/[.,!?;:]+$/)?.[0] || ''), nhan: true }); continue; }   // "OPPO file này" → OPPO Find X10 này
    out.push(ws[i]);
  }
  return out;
}

// ---- kiểm thử nhanh: node js/tiengviet.js ----
if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('tiengviet.js')) {
  const THU = [
    ['ông pô phai ít chín và calo web mười bảy có tính năng gì mới.', 'OPPO Find X9 và ColorOS 17 có tính năng gì mới?'],
    ['upple phai ích chín và cole os 17 có tính năng gì mới.', 'OPPO Find X9 và ColorOS 17 có tính năng gì mới?'],
    ['trong chuyến đi lần này thì mình đã chọn là em oppo phải ít mười là một người bạn đồng hành', 'Trong chuyến đi lần này thì mình đã chọn là em OPPO Find X10 là một người bạn đồng hành.'],
    ['đoàn của chúng tôi sẽ gần tám mươi người sẽ đi trong vòng hai ngày một đêm và tổng quãng đường là khoảng tầm ba mươi cây số', 'Đoàn của chúng tôi sẽ gần 80 người sẽ đi trong vòng 2 ngày 1 đêm và tổng quãng đường là khoảng tầm 30 cây số.'],
    ['khép lại đúng dịp hai mươi tháng mười một', 'Khép lại đúng dịp 20 tháng 11.'],
    ['giá chỉ năm triệu chín trăm chín mươi nghìn đồng', 'Giá chỉ 5,99 triệu đồng.'],
    ['pin bảy nghìn mi li am pe sạc tám mươi oát', 'Pin 7000mAh sạc 80W.'],
    ['màn hình một trăm hai mươi héc sáu phẩy tám inch', 'Màn hình 120Hz 6,8 inch.'],
    ['đây là con rê nô mười sáu pro của mình đang ở color ô ét mười sáu', 'Đây là con Reno16 Pro của mình đang ở ColorOS 16.'],
    ['mình với một số anh em có thể đi nhanh', 'Mình với một số anh em có thể đi nhanh.'],
    ['một người bạn đồng hành của mình', 'Một người bạn đồng hành của mình.'],
    ['camera năm mươi mê ga pixel ống kính ha sen bờ lát', 'Camera 50MP ống kính Hasselblad.'],
    ['giảm năm mươi phần trăm cho oppo a bảy pro', 'Giảm 50% cho OPPO A7 Pro.'],
    ['mười mấy cây số', 'Mười mấy cây số.'],
    ['thứ hai tuần sau', 'Thứ hai tuần sau.'],
    ['năm hai nghìn không trăm hai mươi lăm', 'Năm 2025.'],
    ['đây là sản phẩm renault mười sáu của mình hiện tại thì đang sử dụng phiên bản scholes mười sáu', 'Đây là sản phẩm Reno16 của mình hiện tại thì đang sử dụng phiên bản ColorOS 16.'],
    ['ông bố phải ít chín và calo web mười bảy có tính năng gì mới', 'OPPO Find X9 và ColorOS 17 có tính năng gì mới?'],
    ['ông bố của mình mua cho', 'Ông bố của mình mua cho.'],
    ['đây là sản phẩm radio mới sáu của mình đang sử dụng phiên bản caloet mới sáu hình nên cũng là núi này', 'Đây là sản phẩm Reno16 của mình đang sử dụng phiên bản ColorOS 16 hình nền cũng là núi này.'],
    ['tin mới sáu giờ sáng', 'Tin mới 6 giờ sáng.'],
    ['uppo pháy ích chính và\uFFFD\uFFFD web 17 có tính năng gì mới', 'OPPO Find X9 và web 17 có tính năng gì mới?'],
    ['đây là sản phẩm reno mười sáu đang dùng phiên bản cover west mười sáu', 'Đây là sản phẩm Reno16 đang dùng phiên bản ColorOS 16.'],
    ['mở file chính của dự án', 'Mở file chính của dự án.'],
    ['bạn thấy tính năng này ở trên oppo phai chín và calo web mb thế nào hãy phô lâu kênh của mình', 'Bạn thấy tính năng này ở trên OPPO Find X9 và ColorOS 17 thế nào hãy follow kênh của mình?'],
    ['sau 1 tháng sử dụng apple find x10 này', 'Sau 1 tháng sử dụng OPPO Find X10 này.'],
    ['thân máy mộng chỉ 8,35 mi li bét nên cầm không bị cấm tay', 'Thân máy mỏng chỉ 8,35mm nên cầm không bị cấn tay.'],
    ['hệ thống 2 camera hát số flash 200 mê ga pixel gồm camera chính và camera tê lê', 'Hệ thống 2 camera Hasselblad 200MP gồm camera chính và camera tele.'],
    ['sự mượt mà của caloil oeph 17 cùng với màn hình tần catwalk lên đến một trăm bốn mét', 'Sự mượt mà của ColorOS 17 cùng với màn hình tần số quét lên đến 144Hz.'],
    ['thuật toán mượt mà la bê la phờ lâu nên mở áp nhanh mà không giặt lắc', 'Thuật toán mượt mà Laminar Flow nên mở app nhanh mà không giật lag.'],
    ['thứ hai đó chính là', 'Thứ hai đó chính là.'],
    ['thuật toán mượt bà la mi na phờ lâu', 'Thuật toán mượt mà Laminar Flow.'], ['sao 1 tháng sử dụng em cảm thấy thế nào', 'Sau 1 tháng sử dụng em cảm thấy thế nào?'],
  ];
  let ok = 0;
  for (const [vao, mong] of THU) {
    const ra = hoanThien(sua(vao)).map(x => x.chu).join(' ');
    const dung = ra === mong; ok += dung;
    console.log(dung ? 'OK ' : 'SAI', ra, dung ? '' : `\n    mong: ${mong}`);
  }
  console.log(`${ok}/${THU.length}`);
  const tm = (c, may) => suaTheoMay(c.split(' ').map((w, i) => ({ chu: w, us: i, ue: i + 0.9 })), may).map(w => w.chu).join(' ');
  const T2 = [[tm('ở trên file chính và ColorOS 17', 'Find X9'), 'ở trên Find X9 và ColorOS 17'], [tm('mở file chính của dự án', ''), 'mở file chính của dự án'],
    [tm('máy phai ích mười rất mượt.', 'Find X10'), 'máy Find X10 rất mượt.'], [tm('file chính của máy', 'Reno16'), 'file chính của máy'], [tm('đang sử dụng OPPO file này sau 1 tháng', 'Find X10'), 'đang sử dụng OPPO Find X10 này sau 1 tháng']];
  let ok2 = 0; for (const [ra, mong] of T2) { const d = ra === mong; ok2 += d; if (!d) console.log('SAI theo máy:', ra, '| mong:', mong); }
  console.log(`theo máy ${ok2}/${T2.length}`);
}
