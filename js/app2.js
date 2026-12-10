// Xưởng Dựng Video — thả video thô, máy tự edit; nhìn thấy DỰ ÁN trên bảng dựng; sửa tay ngay (bấm/kéo) hoặc gõ góp ý; lịch sử bản.
import { phanTich, lapKeHoach, xuat, anhBia, xemKhung, layAnhChia, boDoan, suaCum, tuSoat } from './tudong.js';
import { hieuGopY, MAU_CAU } from './gopy.js';
import { docAm, db, timNhip, taoNhac } from './audio.js';
import { datMoHinh, gomCum, nghe } from './nghe.js';
import { BangDung, TEN_LOAI } from './timeline.js';
import { MAY } from './may.js';
import { TEN_LOAI_VIDEO } from './daodien.js';
import { ganGoiY, tinhDangChon, yTuongNay } from './goiy-ui.js';
import { TINH, capCau } from './goiy.js';
import { soiClip, soiVideo, TIEU_CHI_CLIP } from './soi.js';
const PHIEN_BAN = '0.15.13';
const $ = s => document.querySelector(s);
$('#ban').textContent = 'Phiên bản ' + PHIEN_BAN;

let nhip = null, files = [], kq = new Map(), gop = {}, ban = [], dangXem = -1, nhac = null, huy = { co: false }, banDang = false;
let duAn = null, chuaDung = false, hoanTac = [], lamLai = [], anhChia = null;
window.__xd = { get ban() { return ban; }, get duAn() { return duAn; } };   // để soát lỗi
const tienDo = (m, k) => { $('#tienChu').textContent = m; if (k != null) $('#thanh').style.width = (k * 100).toFixed(1) + '%'; };
const tuNhien = (a, b) => a.name.localeCompare(b.name, 'vi', { numeric: true });
const xem = $('#xem'), nhap = $('#nhap'), nctx = nhap.getContext('2d');

$('#nutCaiDat').onclick = () => $('#caiDat').classList.toggle('an');
for (const id of ['cdPhuDe', 'cdCao']) { const el = $('#' + id); try { const v = localStorage.getItem('xd_' + id); if (v != null) el.checked = v === '1'; } catch { } el.onchange = () => { try { localStorage.setItem('xd_' + id, el.checked ? '1' : '0'); } catch { } }; }
datMoHinh(false); try { localStorage.removeItem('xd_cdChinhXac'); } catch { }   // 30/11: bỏ bộ nghe small (chạy thật chậm, sai tên máy nhiều hơn) — mọi máy dùng PhoWhisper base
async function kiemBan() { try { const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); const v = (await r.json()).phien_ban; if (v && v !== PHIEN_BAN) $('#banMoi').classList.remove('an'); } catch { } }
$('#taiLai').onclick = () => location.reload(); kiemBan(); setInterval(kiemBan, 600000);
// hashtag luôn thêm (mỗi PG/kênh tự đặt 1 lần)
// hashtag mặc định theo tỉnh, KHÔNG DẤU (#OPPOHue / #OPPOQuangTri / #OPPOQuangBinh); PG sửa tay thì giữ bản của PG
const tagMacDinh = k => `#oppo ${TINH[k].tag}`, TAG_CU = ['#oppo', '#oppo #OPPOHuế', '#oppo #OPPOQuảngTrị', '#oppo #OPPOQuảngBình'];   // bản cũ có dấu → coi như mặc định, tự đổi sang không dấu
const laTagMacDinh = v => !v || Object.keys(TINH).some(k => v.trim() === tagMacDinh(k)) || TAG_CU.includes(v.trim());
const cdTag = $('#cdTag'); try { const v = localStorage.getItem('xd_tag'); cdTag.value = v && !laTagMacDinh(v) ? v : tagMacDinh(tinhDangChon()); } catch { cdTag.value = tagMacDinh(tinhDangChon()); }
cdTag.onchange = () => { try { localStorage.setItem('xd_tag', cdTag.value.trim()); } catch { } if (ban[dangXem]) veCaption(ban[dangXem].kh); };   // đổi hashtag → caption đổi theo
const DIEN_THOAI = matchMedia('(max-width: 760px)').matches;
// tên cửa hàng (cuối video khuyến mãi) + ý gõ cho video không nói
const cdCuaHang = $('#cdCuaHang'); try { cdCuaHang.value = localStorage.getItem('xd_cuahang') || ''; } catch { }
cdCuaHang.onchange = () => { try { localStorage.setItem('xd_cuahang', cdCuaHang.value.trim()); } catch { } gop.cuaHang = cdCuaHang.value.trim(); gop.kenh = (typeof kenhNay === 'function' ? kenhNay() : gop.kenh); if (ban.length && !banDang) dung('Đổi tên cửa hàng', true); };
const cdKenh = $('#cdKenh'); try { cdKenh.value = localStorage.getItem('xd_kenh') || ''; } catch { }
const kenhNay = () => cdKenh.value.trim() || cdCuaHang.value.trim();
cdKenh.onchange = () => { try { localStorage.setItem('xd_kenh', cdKenh.value.trim()); } catch { } gop.kenh = kenhNay(); if (ban.length && !banDang) dung('Đổi tên kênh', true); };
$('#yChinh').onchange = () => { gop.y = $('#yChinh').value.split('\n').map(x => x.trim()).filter(Boolean); if (ban.length && !banDang) dung('Ý chính cho video không nói', true); };
if (matchMedia('(pointer: coarse)').matches) $('.tha-chu').innerHTML = '<span class="bieu-tuong">📱</span><b>Chạm để chọn video</b><br><span class="nho">chọn nhiều clip, ảnh một lần</span>';
// thanh 4 bước ở đầu trang
function datBuoc(n) { document.querySelectorAll('#buocNav span').forEach(x => { const b = +x.dataset.b; x.classList.toggle('dang', b === n); x.classList.toggle('xong', b < n); }); }
datBuoc(1);
const dangLam = co => document.body.classList.toggle('dang-lam', co);

// ---------- máy trong video: PG chạm 1 lần → nhãn máy, chữ mở đầu, hashtag ----------
let mayChon = null; try { mayChon = localStorage.getItem('xd_may') || null; } catch { }
function veMay() {
  const el = $('#chonMay'); el.innerHTML = '';
  for (const ten of ['', ...MAY.map(m => m.ten)]) {
    const b = document.createElement('button'); b.textContent = ten || 'Tự nhận'; if ((mayChon || '') === ten) b.className = 'dang';
    b.onclick = () => {
      mayChon = ten || null; try { mayChon ? localStorage.setItem('xd_may', mayChon) : localStorage.removeItem('xd_may'); } catch { }
      veMay(); gop.may = mayChon; if (ban.length && !banDang) dung(`Máy: ${ten || 'tự nhận'}`, true);
    };
    el.append(b);
  }
}

// ---------- thêm file ----------
const tha = $('#tha');
['dragenter', 'dragover'].forEach(e => tha.addEventListener(e, ev => { ev.preventDefault(); tha.classList.add('keo'); }));
['dragleave', 'drop'].forEach(e => tha.addEventListener(e, ev => { ev.preventDefault(); tha.classList.remove('keo'); }));
tha.addEventListener('drop', ev => them([...ev.dataTransfer.files]));
$('#chonFile').onchange = e => { them([...e.target.files]); e.target.value = ''; };
$('#nhac').onchange = async e => { const f = e.target.files[0]; if (!f) return; setTimeout(() => veNhac(), 0); $('#tenNhac').textContent = 'Đang đọc ' + f.name + '…'; nhac = await docAm(f); nhip = timNhip(nhac); $('#tenNhac').textContent = '🎵 ' + f.name + (nhip ? ` · ${nhip.bpm} BPM — cắt cảnh theo nhịp` : ''); };

function them(ds) {
  ds = ds.filter(f => /^(video|audio|image)\//.test(f.type) || /\.(mp4|mov|m4v|mp3|wav|m4a|aac|jpe?g|png|webp)$/i.test(f.name)).sort(tuNhien);
  files.push(...ds); veDs(); if (files.length) datBuoc(2); phanTichHet();
}
function veDs() {
  const ol = $('#dsFile'); ol.innerHTML = '';
  files.forEach((f, i) => {
    const r = kq.get(f), li = document.createElement('li');
    const lc = r ? soiClip(r) : [];
    const vai = !r ? ['đang đọc…', ''] : r.anhTinh ? ['ảnh', ''] : r.laAm ? (r.coLoi ? ['giọng', 'giong'] : ['âm thanh', '']) : r.coLoi ? ['có nói', 'loi'] : ['cảnh', ''];
    if (r && !lc.length) { vai[0] = '✓ ' + vai[0]; vai[1] += ' ok'; }
    const anh = r?.anh ? `<img class="anh-nho" src="${r.anh}" alt="">` : `<span class="anh-nho bieu">${/^audio\//.test(f.type) || /\.(mp3|wav|m4a|aac)$/i.test(f.name) ? '🎙' : '🎞'}</span>`;
    li.innerHTML = `${anh}<span class="ten">${i + 1}. ${f.name}${r?.dur ? ` · ${r.dur.toFixed(0)}s` : ''}</span><span class="vai ${vai[1]}">${vai[0]}</span>`;
    if (lc.length) { const d = document.createElement('div'); d.className = 'soi-clip'; d.innerHTML = lc.map(x => `<span class="${x.muc}" title="${esc(x.goiY)}">${x.muc === 'loi' ? '✗' : '⚠'} ${esc(x.chu)}</span>`).join(''); setTimeout(() => li.append(d)); }
    for (const [nhan, fn] of [['↑', () => { if (i) { [files[i - 1], files[i]] = [files[i], files[i - 1]]; veDs(); } }], ['↓', () => { if (i < files.length - 1) { [files[i + 1], files[i]] = [files[i], files[i + 1]]; veDs(); } }], ['✕', () => { files.splice(i, 1); veDs(); }]]) {
      const b = document.createElement('button'); b.textContent = nhan; b.onclick = fn; li.append(b);
    }
    ol.append(li);
  });
  $('#dung').disabled = !files.length || files.some(f => !kq.has(f)); $('#dung').classList.toggle('an', !files.length || !ban.length);   // lần đầu máy tự dựng, chỉ hiện nút khi cần dựng lại
}
let _dangDoc = false;
async function phanTichHet() {
  if (_dangDoc) return; _dangDoc = true; dangLam(true);
  try {
    for (let f; (f = files.find(x => !kq.has(x)));) {
      tienDo(`Đọc ${f.name}…`);
      try { kq.set(f, await phanTich(f, m => tienDo(`${f.name}: ${m}`), { phuDe: $('#cdPhuDe').checked })); }
      catch (e) { tienDo(`Không đọc được ${f.name}: ${e.message}`); files = files.filter(x => x !== f); }
      veDs();
    }
    tienDo(`Đã đọc ${files.length} file`);
    if (files.length && !ban.length) dung('Bản đầu tiên (máy tự edit)', true); else dangLam(false);
  } finally { _dangDoc = false; }
}

// ---------- DỰ ÁN ----------
const sao = kh => ({ ...kh, doan: kh.doan.map(s => ({ ...s })), am: kh.am.map(a => ({ ...a })), chu: kh.chu.map(w => ({ ...w })),
  hieu: structuredClone(kh.hieu || []), chen: structuredClone(kh.chen || []), zoomVao: structuredClone(kh.zoomVao || []), che: structuredClone(kh.che || []), hook: kh.hook ? { ...kh.hook } : null });
const saoDu = kh => { const k = sao(kh); k.cum = gomCum(k.chu); return k; };
// ghi lại thao tác tay vào gop.tay để "dựng lại từ kế hoạch" (vd nhanh hơn) vẫn giữ
function ghiTay() {
  const t = gop.tay || {};
  gop.tay = { bo: t.bo || [], cum: t.cum || [], chuyen: t.chuyen || {}, hieu: structuredClone(duAn.hieu), zoom: structuredClone(duAn.zoomVao), chen: structuredClone(duAn.chen), che: structuredClone(duAn.che), hook: duAn.hook ? { ...duAn.hook } : null };
}
function suaTay(fn, moTa) {
  if (!duAn) return;
  hoanTac.push({ duAn: saoDu(duAn), gop: structuredClone(gop) }); if (hoanTac.length > 50) hoanTac.shift(); lamLai = [];
  fn(); duAn.cum = gomCum(duAn.chu); ghiTay(); anhChia = null;
  danhDau(true, moTa); bang.ve(duAn); veThuocTinh(bang.chon); xemNhap();
}
function danhDau(co, moTa = '') {
  chuaDung = co; $('#nutDungLai').classList.toggle('nhay', co); $('#nutDungLai').disabled = !co || banDang;
  $('#trangThai').textContent = co ? `Đã sửa: ${moTa} — bấm "Dựng lại" để ra video mới (khung trên là xem trước)` : '';
  $('#hoanTac').disabled = !hoanTac.length; $('#lamLai').disabled = !lamLai.length;
}
function khoiPhuc(s, moTa) { duAn = s.duAn; gop = s.gop; anhChia = null; bang.chon = null; danhDau(true, moTa); bang.ve(duAn); veThuocTinh(null); xemNhap(); }
$('#hoanTac').onclick = () => { if (!hoanTac.length) return; lamLai.push({ duAn: saoDu(duAn), gop: structuredClone(gop) }); khoiPhuc(hoanTac.pop(), 'hoàn tác'); };
$('#lamLai').onclick = () => { if (!lamLai.length) return; hoanTac.push({ duAn: saoDu(duAn), gop: structuredClone(gop) }); khoiPhuc(lamLai.pop(), 'làm lại'); };

// lapLai = true: lập lại kế hoạch từ clip (vẫn giữ thao tác tay trong gop.tay); false: chỉ xuất dự án hiện tại
async function dung(ghiChu, lapLai = false) {
  if (banDang) return; banDang = true; dangLam(true); datBuoc(3); for (const id of ['#dung', '#sua', '#nutDungLai']) $(id).disabled = true;
  try {
    const ds = files.map(f => kq.get(f)).filter(Boolean); if (!ds.length) return;
    await document.fonts.load("40px 'Anton'"); await document.fonts.load("800 40px 'BVX'");
    const nh = await nhacSan(ds);   // nhạc của PG hoặc nhạc tự tạo (biết sẵn nhịp → cắt cảnh đúng phách)
    if (lapLai || !duAn) duAn = lapKeHoach(ds, { gop, nhip: nh ? nh.nhip : null });
    duAn.mau = gop.mau || 1; duAn.coChu = gop.coChu ?? 1;
    const t0 = performance.now();
    const blob = await xuat(duAn, { nhac: nhacDung(nh), cao: $('#cdCao').checked, bao: tienDo, huy });
    ban.push({ so: ban.length + 1, ghiChu, gop: structuredClone(gop), kh: saoDu(duAn), blob, url: URL.createObjectURL(blob), luc: new Date() });
    xemBan(ban.length - 1, false); veSoat(duAn);
    tienDo(`✓ Xong · video ${Math.round(duAn.tong)} giây`, 1); console.info(`dựng mất ${((performance.now() - t0) / 1000).toFixed(1)} giây`);
    $('#phanHoi').innerHTML = duAn.khongLoi && !duAn.hook ? '<span class="ok">Video không có lời nói: mở "Tuỳ chọn thêm", gõ vài ý để có chữ trên video.</span>' : '';
    document.body.classList.add('da-dung'); document.body.classList.remove('mo-thiet-lap'); $('#dung').textContent = '🔄 Dựng lại'; $('#dung').classList.remove('an'); veTomTat();
    for (const id of ['#khuGopY', '#khuLichSu', '#taiVe', '#khuBang']) $(id).classList.remove('an');
    if (DIEN_THOAI && ban.length === 1) document.querySelector('.khung-xem').scrollIntoView({ behavior: 'smooth', block: 'start' });
    banDang = false; danhDau(false); bang.ve(duAn); veThuocTinh(bang.chon); datBuoc(4);
  } catch (e) { tienDo('Lỗi: ' + e.message); console.error(e); $('#dung').classList.remove('an'); }
  finally { banDang = false; dangLam(false); $('#dung').disabled = false; $('#sua').disabled = false; $('#nutDungLai').disabled = !chuaDung; }
}
$('#dung').onclick = () => { if (ban.length && gop.tay && !confirm('Dựng lại từ đầu sẽ bỏ hết phần sửa tay trên bảng dựng. Tiếp tục?')) return; delete gop.tay; hoanTac = []; dung(ban.length ? 'Dựng lại từ đầu' : 'Bản đầu tiên (máy tự edit)', true); };
$('#nutDungLai').onclick = () => dung(($('#trangThai').textContent.match(/^Đã sửa: (.*?) — /) || [, 'Sửa tay'])[1]);
// dòng tóm tắt sau khi dựng (điện thoại): "4 clip · Find X9 · Nhạc nhẹ nhàng   ✏️ Đổi"
const TEN_NHAC = { nhe: 'Nhạc nhẹ nhàng', soi: 'Nhạc sôi động', khong: 'Không nhạc' };
function veTomTat() {
  const mo = document.body.classList.contains('mo-thiet-lap');
  $('#tomTat').innerHTML = `<span class="tt-chu">🎬 <b>${files.length} clip</b> · ${esc(mayChon || 'Tự nhận máy')} · ${nhac ? 'Nhạc của bạn' : TEN_NHAC[kieuNhac] || ''}</span><span class="tt-doi">${mo ? '▴ Thu gọn' : '✏️ Đổi'}</span>`;
  $('#tomTat').classList.remove('an');
}
$('#tomTat').onclick = () => { document.body.classList.toggle('mo-thiet-lap'); veTomTat(); };
$('#nutThem').onclick = () => { const an = $('#taiThem').classList.toggle('an'); $('#nutThem').textContent = an ? '⋯ Thêm' : '▴ Ẩn bớt'; };
function nhacDung(nh) { if (!nh || gop.nhac === 0) return null; const k = db((gop.nhacDb ?? -20) + 20); return k === 1 ? nh.x : nh.x.map(v => v * k); }
// NHẠC NỀN: nhạc PG chọn > nhạc tự tạo (nhẹ nhàng / sôi động, không bản quyền) > không nhạc
let kieuNhac = (() => { try { return localStorage.getItem('xd_nhac') || 'nhe'; } catch { return 'nhe'; } })(), _nhacTao = {};
async function nhacSan(ds) {
  if (gop.nhac === 0) return null;
  if (nhac) return { x: nhac, nhip };
  if (kieuNhac === 'khong') return null;
  const giay = Math.ceil(ds.reduce((s, r) => s + (r.dur || 0), 0) + 4), k = `${kieuNhac}|${giay}`;
  if (!_nhacTao[k]) { tienDo('Tạo nhạc nền…'); _nhacTao[k] = await taoNhac(giay, kieuNhac); }
  return { x: _nhacTao[k].x, nhip: _nhacTao[k].nhip };
}
function veNhac() { document.querySelectorAll('[data-nhac]').forEach(b => b.classList.toggle('dang', !nhac && b.dataset.nhac === kieuNhac)); }
document.querySelectorAll('[data-nhac]').forEach(b => b.onclick = () => { kieuNhac = b.dataset.nhac; try { localStorage.setItem('xd_nhac', kieuNhac); } catch { } nhac = null; nhip = null; $('#tenNhac').textContent = ''; veNhac(); if (ban.length && !banDang) dung(b.textContent.trim(), true); });
veNhac();

function xemBan(i, napDuAn = true) {
  dangXem = i; const b = ban[i]; xem.src = b.url; $('#trong').classList.add('an'); if (napDuAn) veSoat(b.kh);
  if (napDuAn) { gop = structuredClone(b.gop); duAn = saoDu(b.kh); anhChia = null; hoanTac = []; lamLai = []; bang.chon = null; danhDau(false); bang.ve(duAn); veThuocTinh(null); }
  const ol = $('#lichSu'); ol.innerHTML = ''; $('#soBan').textContent = `(${ban.length})`; $('#khuLichSu').classList.toggle('mot-ban', ban.length < 2);
  ban.slice().reverse().forEach(x => {
    const li = document.createElement('li'); if (x === b) li.className = 'dang';
    li.textContent = `Bản ${x.so} · ${x.luc.toLocaleTimeString('vi')} · ${x.ghiChu} · ${x.kh.tong.toFixed(1)}s`;
    if (x !== b) { const bt = document.createElement('button'); bt.textContent = 'Quay lại bản này'; bt.onclick = () => xemBan(ban.indexOf(x)); li.append(bt); }
    ol.append(li);
  });
  veCaption(b.kh);
}

// ---------- XEM TRƯỚC & BẢNG DỰNG ----------
let _ve = 0;
async function xemNhap(t = xem.currentTime || 0) {
  const hien = chuaDung && xem.paused && duAn; nhap.classList.toggle('an', !hien); if (!hien) return;
  const id = ++_ve; anhChia ||= await layAnhChia(duAn); if (id !== _ve) return;
  await xemKhung(nctx, duAn, Math.min(t, duAn.tong - 0.04), anhChia);
}
const bang = new BangDung($('#bang'), {
  tua: t => { xem.pause(); if (xem.duration) xem.currentTime = Math.min(t, xem.duration - 0.03); $('#gio').textContent = t.toFixed(1) + 's'; bang.dauPhat(t); xemNhap(t); },
  chon: m => veThuocTinh(m),
  vung: v => { $('#catVung').disabled = !v; $('#catVung').textContent = v ? `✂ Cắt bỏ ${v[0].toFixed(1)}–${v[1].toFixed(1)}s` : '✂ Cắt bỏ đoạn'; },
  doi: (m, moi) => suaTay(() => {
    if (m.kieu === 'hook') { if (moi.dai) duAn.hook.dai = moi.dai; }
    else if (m.kieu === 'hieu') { const h = timHieu(m.h); if (h) { Object.assign(h, moi); m.h = h; } duAn.hieu.sort((a, b) => a.t - b.t); }
    else if (m.kieu === 'chen') { const c = timChen(m.c); if (c) { Object.assign(c, moi); m.c = c; } }
    else if (m.kieu === 'zoom') { const z = duAn.zoomVao.find(x => x.t === m.z.t); if (z && moi.t != null) { z.t = moi.t; m.z = z; } }
  }, moi.t != null ? `dời ${tenMuc(m)}` : `đổi độ dài ${tenMuc(m)}`),
});
const timHieu = h => duAn.hieu.find(x => x === h) || duAn.hieu.find(x => x.loai === h.loai && Math.abs(x.t - h.t) < 1e-6 && (x.chu || x.ten || '') === (h.chu || h.ten || ''));
const timChen = c => duAn.chen.find(x => x === c) || duAn.chen.find(x => x.t === c.t && x.chu === c.chu);
const tenMuc = m => m.kieu === 'hieu' ? TEN_LOAI[m.h.loai].toLowerCase() : m.kieu === 'hook' ? 'thẻ mở đầu' : m.kieu === 'chen' ? 'chữ chèn' : m.kieu;
$('#phongBang').oninput = e => bang.datPps(+e.target.value);
(function dongBo() { if (!xem.paused && duAn) { bang.dauPhat(xem.currentTime); $('#gio').textContent = xem.currentTime.toFixed(1) + 's'; } requestAnimationFrame(dongBo); })();
xem.addEventListener('play', () => { nhap.classList.add('an'); if (chuaDung) $('#trangThai').textContent = 'Đang phát bản cũ — bấm "Dựng lại" để xem bản đã sửa'; });
xem.addEventListener('pause', () => xemNhap());
xem.addEventListener('seeked', () => { if (!duAn) return; bang.dauPhat(xem.currentTime); $('#gio').textContent = xem.currentTime.toFixed(1) + 's'; xemNhap(); });

// ---------- BẢNG THUỘC TÍNH (sửa khối đang chọn) ----------
const CHUYEN = [['', 'Không'], ['quet_sang', 'Quét sáng'], ['zoom', 'Zoom'], ['truot', 'Trượt'], ['chop_mat', 'Chớp mắt'], ['loe', 'Loé trắng']];
const O = (nhan, ten, gt, kieu = 'text') => `<label>${nhan}<input data-k="${ten}" type="${kieu}" ${kieu === 'number' ? 'step="0.1" min="0"' : ''} value="${String(gt ?? '').replace(/"/g, '&quot;')}"></label>`;
function veThuocTinh(m) {
  const el = $('#thuocTinh'); if (!m || !duAn) { el.innerHTML = '<h3>Sửa nhanh</h3><div class="nho">• Bấm 1 khối trên bảng dựng để sửa chữ, thời gian hoặc xoá.<br>• Kéo khối để dời, kéo mép phải để đổi độ dài.<br>• Kéo trên thước giây để chọn đoạn cần cắt.<br>• Phím: Space phát/dừng · Delete xoá · Ctrl/⌘+Z hoàn tác.</div>'; return; }
  let html = '', luu = null, xoa = null;
  if (m.kieu === 'canh') {
    const s = duAn.doan[m.i]; if (!s) return veThuocTinh(null);
    html = `<h3>Cảnh ${m.i + 1}</h3><div class="nho">${s.r.ten} · lấy ${s.a.toFixed(1)}–${s.b.toFixed(1)}s của clip · đặt ở ${s.t0.toFixed(1)}s, dài ${s.dai.toFixed(1)}s${Math.abs(s.toc - 1) > 0.01 ? ` · tốc độ ×${s.toc.toFixed(2)}` : ''}</div>
      <label>Chuyển cảnh vào<select data-k="chuyen">${CHUYEN.map(([v, t]) => `<option value="${v}" ${(s.chuyen || '') === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>`;
    luu = v => suaTay(() => { duAn.doan[m.i].chuyen = v.chuyen || null; gop.tay ||= {}; gop.tay.chuyen = { ...(gop.tay.chuyen || {}), [m.i]: v.chuyen || '' }; }, 'đổi chuyển cảnh');
    xoa = () => catDoan(s.t0, s.t0 + s.dai, `bỏ cảnh ${m.i + 1}`);
  } else if (m.kieu === 'cum') {
    html = `<h3>Phụ đề ${m.t0.toFixed(1)}–${m.t1.toFixed(1)}s</h3><label>Chữ<textarea data-k="chu" rows="2">${(duAn.cum[m.i] || []).map(w => w.chu).join(' ')}</textarea></label>`;
    const ghi = chu => suaTay(() => { suaCum(duAn, { t0: m.t0, t1: m.t1, chu }); gop.tay ||= {}; gop.tay.cum = [...(gop.tay.cum || []), { t0: m.t0, t1: m.t1, chu }]; }, chu ? 'sửa phụ đề' : 'xoá 1 câu phụ đề');
    luu = v => ghi(v.chu); xoa = () => { bang.chon = null; ghi(''); };
  } else if (m.kieu === 'hook') {
    const h = duAn.hook; if (!h) return veThuocTinh(null);
    html = `<h3>Thẻ mở đầu (cũng là ảnh bìa)</h3>${O('Dòng nhỏ', 'nho', h.nho)}${O('Dòng lớn', 'lon', h.lon)}${O('Dài (giây)', 'dai', (h.dai || 3).toFixed(1), 'number')}`;
    luu = v => suaTay(() => Object.assign(duAn.hook, { nho: v.nho.toUpperCase(), lon: v.lon.toUpperCase(), dai: +v.dai || 3, tuDong: false }), 'sửa thẻ mở đầu');
    xoa = () => suaTay(() => { duAn.hook = null; bang.chon = null; }, 'bỏ thẻ mở đầu');
  } else if (m.kieu === 'hieu') {
    const h = timHieu(m.h); if (!h) return veThuocTinh(null);
    const f = { nhan: O('Chữ', 'chu', h.chu), so: O('Số', 'chu', h.chu), gia: O('Giá', 'chu', h.chu), buoc: O('Bước số', 'so', h.so, 'number') + O('Tên bước', 'ten', h.ten), chia_doi: O('Nhãn nửa trên', 'trai', h.trai) + O('Nhãn nửa dưới', 'phai', h.phai) }[h.loai] || '';
    html = `<h3>${TEN_LOAI[h.loai]}</h3>${f}${O('Bắt đầu (giây)', 't', h.t.toFixed(1), 'number')}${O('Dài (giây)', 'dai', h.dai.toFixed(1), 'number')}`;
    luu = v => suaTay(() => { for (const [k, x] of Object.entries(v)) h[k] = ['t', 'dai', 'so'].includes(k) ? +x : x.toUpperCase(); duAn.hieu.sort((a, b) => a.t - b.t); m.h = h; }, `sửa ${TEN_LOAI[h.loai].toLowerCase()}`);
    xoa = () => suaTay(() => { duAn.hieu = duAn.hieu.filter(x => x !== h); bang.chon = null; }, `xoá ${TEN_LOAI[h.loai].toLowerCase()}`);
  } else if (m.kieu === 'chen') {
    const c = timChen(m.c); if (!c) return veThuocTinh(null);
    html = `<h3>Chữ chèn</h3>${O('Chữ', 'chu', c.chu)}${O('Bắt đầu (giây)', 't', c.t.toFixed(1), 'number')}${O('Dài (giây)', 'dai', (c.dai || 2.5).toFixed(1), 'number')}`;
    luu = v => suaTay(() => { Object.assign(c, { chu: v.chu.toUpperCase(), t: +v.t, dai: +v.dai }); m.c = c; }, 'sửa chữ chèn');
    xoa = () => suaTay(() => { duAn.chen = duAn.chen.filter(x => x !== c); bang.chon = null; }, 'xoá chữ chèn');
  } else if (m.kieu === 'zoom') {
    const z = duAn.zoomVao.find(x => x.t === m.z.t); if (!z) return veThuocTinh(null);
    html = `<h3>Zoom nhấn</h3>${O('Ở giây', 't', z.t.toFixed(1), 'number')}`;
    luu = v => suaTay(() => { z.t = +v.t; m.z = z; }, 'dời zoom'); xoa = () => suaTay(() => { duAn.zoomVao = duAn.zoomVao.filter(x => x !== z); bang.chon = null; }, 'xoá zoom');
  } else if (m.kieu === 'che') {
    html = `<h3>Vùng che mờ</h3><div class="nho">Che suốt video.</div>`; xoa = () => suaTay(() => { duAn.che = duAn.che.filter(x => !(x.x === m.r.x && x.y === m.r.y)); bang.chon = null; }, 'bỏ vùng che');
  }
  el.innerHTML = html + `<div class="hang">${luu ? '<button class="chinh" data-a="luu">Lưu</button>' : ''}${xoa ? '<button class="phu-btn nut-xoa" data-a="xoa">🗑 Xoá</button>' : ''}</div>`;
  const doc = () => Object.fromEntries([...el.querySelectorAll('[data-k]')].map(i => [i.dataset.k, i.value]));
  el.querySelector('[data-a=luu]')?.addEventListener('click', () => luu(doc()));
  el.querySelector('[data-a=xoa]')?.addEventListener('click', xoa);
  el.querySelectorAll('input,textarea').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && luu) { e.preventDefault(); luu(doc()); } }));
  if (m.kieu === 'canh') el.querySelector('select').onchange = () => luu(doc());
}
function catDoan(a, b, moTa) {
  suaTay(() => {
    boDoan(duAn, a, b); const d = b - a; gop.tay ||= {};
    gop.tay.bo = [...(gop.tay.bo || []), [a, b]];
    gop.tay.cum = (gop.tay.cum || []).filter(c => c.t1 <= a || c.t0 >= b).map(c => c.t0 >= b ? { ...c, t0: c.t0 - d, t1: c.t1 - d } : c);
    bang.chon = null; bang.datVung(null); $('#catVung').disabled = true; $('#catVung').textContent = '✂ Cắt bỏ đoạn';
  }, moTa);
}
$('#catVung').onclick = () => { const v = bang.vung; if (v) catDoan(v[0], v[1], `cắt bỏ ${v[0].toFixed(1)}–${v[1].toFixed(1)}s`); };

// ---------- THANH CÔNG CỤ: thêm ở chỗ vạch đỏ ----------
const tNay = () => Math.max(0, Math.min(xem.currentTime || 0, (duAn?.tong || 1) - 0.5));
const THEM = {
  hook: () => { duAn.hook = { nho: '', lon: 'TIÊU ĐỀ VIDEO', dai: 3 }; return { kieu: 'hook' }; },
  chen: () => { const c = { chu: 'CHỮ MỚI', t: tNay(), dai: 2.5 }; duAn.chen.push(c); return { kieu: 'chen', c }; },
  nhan: () => them1({ loai: 'nhan', chu: 'NHÃN MỚI', dai: 2.5 }), so: () => them1({ loai: 'so', chu: '100%', dai: 1.8 }), gia: () => them1({ loai: 'gia', chu: '5 TRIỆU', dai: 2.2 }),
  buoc: () => them1({ loai: 'buoc', so: duAn.hieu.filter(h => h.loai === 'buoc' && h.t < tNay()).length + 1, ten: 'TÊN BƯỚC', dai: 2.5 }),
  chia_doi: () => them1({ loai: 'chia_doi', trai: 'TRƯỚC', phai: 'SAU', dai: 4 }), cta: () => them1({ loai: 'cta', dai: 3 }), xong: () => them1({ loai: 'xong', dai: 1.4 }),
  zoom: () => { const z = { t: tNay() }; duAn.zoomVao.push(z); return { kieu: 'zoom', z }; },
};
function them1(h) { h.t = tNay(); duAn.hieu.push(h); duAn.hieu.sort((a, b) => a.t - b.t); return { kieu: 'hieu', h }; }
document.querySelectorAll('[data-them]').forEach(b => b.onclick = () => {
  if (!duAn) return; let m = null; xem.pause();
  suaTay(() => { m = THEM[b.dataset.them](); bang.chon = m; }, `thêm ${b.textContent.replace('+ ', '').toLowerCase()}`);
  bang.chonKhoi(bang.timLai(m) || m); $('#thuocTinh input[type=text]')?.select();
});
document.addEventListener('keydown', e => {
  if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName) || !duAn) return;
  if (e.key === ' ') { e.preventDefault(); xem.paused ? xem.play() : xem.pause(); }
  else if ((e.key === 'Delete' || e.key === 'Backspace') && bang.chon) { e.preventDefault(); $('#thuocTinh [data-a=xoa]')?.click(); }
  else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); (e.shiftKey ? $('#lamLai') : $('#hoanTac')).click(); }
});

// ---------- GÓP Ý GÕ CHỮ ----------
const MAU_HAY = ['nhanh hơn', 'chậm hơn', 'chữ to hơn', 'sáng hơn', 'bỏ nhạc'];
function veMau(het) {
  const el = $('#mauCau'); el.innerHTML = '';
  for (const c of het ? [...MAU_HAY, ...MAU_CAU.filter(x => !MAU_HAY.includes(x))] : MAU_HAY) { const s = document.createElement('span'); s.textContent = c; s.onclick = () => { const t = $('#gopY'); t.value = (t.value ? t.value + ' · ' : '') + c; t.focus(); }; el.append(s); }
  const k = document.createElement('span'); k.className = 'them-vd'; k.textContent = het ? '▴ Ẩn bớt' : '＋ Ví dụ khác'; k.onclick = () => veMau(!het); el.append(k);
}
veMau(false);
$('#sua').onclick = async () => {
  const cau = $('#gopY').value.trim(); if (!cau) return;
  const truoc = structuredClone(gop), r = hieuGopY(cau, gop);
  $('#phanHoi').innerHTML = (r.hieu.length ? `<span class="ok">✓ ${r.hieu.join(' · ')}</span>` : '') + (r.khongHieu.length ? `<br><span class="loi">Chưa hiểu: "${r.khongHieu.join('", "')}" — thử viết giống các câu mẫu, hoặc sửa thẳng trên bảng dựng</span>` : '');
  if (!r.hieu.length) return; $('#gopY').value = '';
  const g = r.gop, moTa = r.hieu.join(' · ');
  const lapLai = !duAn || ['nhanh', 'kieu', 'phuDe', 'chuDe', 'kieuHook', 'phuDeCanh'].some(k => g[k] !== truoc[k]) || (truoc.tatDaoDien && g.tatDaoDien === false);
  // các ý làm thẳng trên dự án (không phải lập lại kế hoạch)
  const tach = k => { const v = g[k]; delete g[k]; return v; };
  const chen = tach('chen'), them = tach('themHieu'), boH = tach('boHieu'), boL = tach('boLuc'), zv = tach('zoomVao'), che = tach('che'), bo = tach('bo'), coHook = 'hook' in g, hook = tach('hook');
  const suaMoi = (g.sua || []).slice((truoc.sua || []).length);
  if (g.tatDaoDien === false && truoc.tatDaoDien) { delete g.tatDaoDien; if (g.tay) delete g.tay.hieu; }
  gop = g;
  if (duAn) suaTay(() => {
    if (chen) duAn.chen.push(...chen); if (them) duAn.hieu.push(...them); if (zv) duAn.zoomVao.push(...zv); if (che) duAn.che.push(...che); if (coHook) duAn.hook = hook;
    if (boH) { duAn.hieu = duAn.hieu.filter(h => !boH.includes(h.loai)); if (boH.includes('zoom')) duAn.zoomVao = []; }
    for (const n of boL || []) duAn.hieu = duAn.hieu.filter(h => !(n >= h.t - 0.3 && n < h.t + h.dai + 0.3));
    if (g.tatDaoDien) duAn.hieu = [];
    for (const [a, b] of suaMoi) for (const w of duAn.chu) if (w.chu.toLowerCase().replace(/[,.?!]/g, '') === a.toLowerCase()) w.chu = w.chu.replace(new RegExp(a, 'i'), b);
    for (const [a, b] of (bo || []).sort((x, y) => y[0] - x[0])) { boDoan(duAn, a, b); gop.tay ||= {}; gop.tay.bo = [...(gop.tay.bo || []), [a, b]]; }
    duAn.hieu.sort((a, b) => a.t - b.t);
  }, moTa);
  return dung(moTa, lapLai);
};

// che vùng: kéo chuột trên khung video
const cv = $('#veChe'), c2 = cv.getContext('2d'); let keo = null;
$('#nutChe').onclick = () => { const bat = cv.classList.toggle('bat'); xem.pause(); $('#trangThai').textContent = bat ? 'Kéo chuột lên khung video để khoanh vùng cần làm mờ (cả video).' : ''; };
const td = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1080, (e.clientY - r.top) / r.height * 1920]; };
cv.onpointerdown = e => { keo = td(e); };
cv.onpointermove = e => { if (!keo) return; const p = td(e); c2.clearRect(0, 0, 1080, 1920); c2.strokeStyle = '#ffc83d'; c2.lineWidth = 8; c2.strokeRect(keo[0], keo[1], p[0] - keo[0], p[1] - keo[1]); };
cv.onpointerup = e => {
  if (!keo) return; const p = td(e), x = Math.min(keo[0], p[0]), y = Math.min(keo[1], p[1]), w = Math.abs(p[0] - keo[0]), h = Math.abs(p[1] - keo[1]); keo = null;
  c2.clearRect(0, 0, 1080, 1920); cv.classList.remove('bat'); if (w < 20 || h < 20) return;
  suaTay(() => duAn.che.push({ x, y, w, h, t0: 0, t1: 1e9 }), 'che một vùng');
};

// ---------- lưu / chia sẻ / kiểu khác (điện thoại) ----------
$('#nutChiaSe').onclick = async () => {
  const b = ban[dangXem]; if (!b) return;
  const f = new File([b.blob], tenGoc() + '_DUNG.mp4', { type: 'video/mp4' });
  try { await navigator.clipboard?.writeText($('#capVan').value || ''); } catch { }
  if (navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f] }); tienDo('Đã mở chia sẻ — caption đã chép sẵn, vào TikTok dán vào ô mô tả.'); }
    catch (e) { if (e.name !== 'AbortError') tienDo('Chưa chia sẻ được: ' + e.message); }
  } else { tai(b.blob, f.name); tienDo('Máy này chưa chia sẻ thẳng được nên đã lưu video. Mở TikTok, chọn video vừa lưu; caption đã chép sẵn.'); }
};
$('#nutKieuKhac').onclick = async () => {
  if (banDang) return;
  for (const r of kq.values()) if (r.loiNghe && r.am) { try { r.chu = await nghe(r.am, m => tienDo(m)); delete r.loiNghe; } catch (e) { r.loiNghe = e.message; } }   // lần trước mạng yếu → nghe lại
  gop.kieu = (gop.kieu || 0) + 1; gop.bien = (gop.bien || 0) + 1; delete gop.chuDe; delete gop.kieuHook; delete gop.tay; hoanTac = []; dung('Dựng kiểu khác', true);   // kiểu khác = đổi cả bộ màu chữ + kiểu mở đầu
};
$('#moBang').onclick = () => { document.body.classList.toggle('mo-bang'); if (document.body.classList.contains('mo-bang') && duAn) bang.ve(duAn); };
// nói góp ý thay vì gõ (nhận giọng của Chrome — chỉ gửi câu nói, không gửi video)
const NhanGiong = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!NhanGiong) $('#noi').classList.add('an');
else $('#noi').onclick = () => {
  const r = new NhanGiong(), nut = $('#noi'); r.lang = 'vi-VN'; r.interimResults = true;
  nut.textContent = '🔴 Đang nghe…'; nut.disabled = true;
  r.onresult = e => { $('#gopY').value = [...e.results].map(x => x[0].transcript).join(' '); };
  r.onerror = e => { $('#phanHoi').innerHTML = `<span class="loi">Micro chưa nghe được (${e.error}). Cho phép micro hoặc gõ góp ý.</span>`; };
  r.onend = () => { nut.textContent = '🎤 Nói'; nut.disabled = false; if ($('#gopY').value.trim()) $('#sua').click(); };
  try { r.start(); } catch (e) { r.onend(); }
};

// ---------- SỬA CHỮ (điện thoại): sửa từng dòng phụ đề + chữ mở đầu → dựng lại; bộ đạo diễn đọc chữ đã sửa nên thẻ số, nhãn cũng đúng theo ----------
const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
function veSuaChu() {
  if (!duAn) return; const h = duAn.hook;
  $('#scHook').innerHTML = `<label>Chữ mở đầu · dòng nhỏ<input data-h="nho" value="${esc(h?.nho || '')}" placeholder="vd: FIND X10 · SAU 1 THÁNG"></label><label>Chữ mở đầu · dòng lớn<input data-h="lon" value="${esc(h?.lon || '')}" placeholder="để trống = không có chữ mở đầu"></label>`;
  $('#scDs').innerHTML = (duAn.cum || []).map((c, i) => `<div class="sc-dong"><button class="sc-gio" data-t="${c[0].us.toFixed(2)}" title="Nghe lại câu này">${mmss(c[0].us)}</button><input data-i="${i}" value="${esc(c.map(w => w.chu).join(' '))}"></div>`).join('') || '<div class="nho">Video này chưa có phụ đề.</div>';
  $('#scDs').querySelectorAll('.sc-gio').forEach(b => b.onclick = () => { xem.currentTime = +b.dataset.t; xem.play().catch(() => { }); });
  $('#scBao').textContent = '';
}
$('#nutSuaChu').onclick = () => { const el = $('#khuSuaChu'); if (el.classList.toggle('an')) return; veSuaChu(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
$('#dongSuaChu').onclick = () => $('#khuSuaChu').classList.add('an');
$('#scLuu').onclick = () => {
  if (!duAn || banDang) return; const moi = [];
  $('#scDs').querySelectorAll('input[data-i]').forEach(inp => { const c = duAn.cum[+inp.dataset.i]; if (!c) return; const cu = c.map(w => w.chu).join(' '), v = inp.value.trim().replace(/\s+/g, ' '); if (v !== cu) moi.push({ cu, moi: v, t: c[0].us }); });
  const nho = $('#scHook [data-h=nho]').value.trim().toUpperCase(), lon = $('#scHook [data-h=lon]').value.trim().toUpperCase(), h = duAn.hook, doiHook = lon !== (h?.lon || '') || nho !== (h?.nho || '');
  if (!moi.length && !doiHook) { $('#scBao').textContent = 'Chưa có chữ nào thay đổi.'; return; }
  if (moi.length) gop.suaDong = [...(gop.suaDong || []), ...moi];
  if (doiHook) gop.hook = lon ? { lon, nho, dai: h?.dai || 3 } : null;
  $('#khuSuaChu').classList.add('an'); hoanTac = [];
  dung(`Sửa chữ: ${moi.length ? moi.length + ' dòng phụ đề' : ''}${moi.length && doiHook ? ' + ' : ''}${doiHook ? 'chữ mở đầu' : ''}`, true);
};

// ---------- tải về ----------
const tai = (blob, ten) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ten; a.click(); };
const tenGoc = () => (files[0]?.name || 'video').replace(/\.[^.]+$/, '');
$('#taiMp4').onclick = () => { tai(ban[dangXem].blob, tenGoc() + '_DUNG.mp4'); if (DIEN_THOAI) tienDo('Đã lưu video vào máy (thư mục Tải xuống).'); };
$('#taiNhe').onclick = async () => { tienDo('Đang xuất bản nhẹ…'); const ds = files.map(f => kq.get(f)).filter(Boolean); tai(await xuat(ban[dangXem].kh, { nhe: true, nhac: nhacDung(await nhacSan(ds)), bao: tienDo, huy }), tenGoc() + '_DANG.mp4'); };
$('#taiKhongNhac').onclick = async () => { tienDo('Đang xuất bản không nhạc…'); tai(await xuat(ban[dangXem].kh, { khongNhac: true, bao: tienDo, huy }), tenGoc() + '_KHONG_NHAC.mp4'); };
$('#taiBia').onclick = async () => { const b = ban[dangXem]; const hk = b.kh.hook; tai(await anhBia(b.kh, b.gop.biaT ?? 0.5, hk ? { nho: hk.nho, lon: hk.lon } : null), tenGoc() + '_ANH_BIA.jpg'); };

// ---------- tự soát (hiện dưới video) ----------
function veSoat(kh) {
  const r = tuSoat(kh), ds = files.map(f => kq.get(f)).filter(Boolean), sv = soiVideo(kh, ds, { coYTuong: !!gop.yTuong });
  const dat = [...sv.dat], loi = [...sv.loi];
  if (r.deMat > 0.3) loi.push({ muc: 'loi', chu: `Có ${g1(r.deMat)} giây chữ phải đè mặt`, goiY: 'Mặt quá to so với khung — lần sau đứng xa máy hơn một chút.' });
  else dat.push(`Chữ không đè mặt${r.ne > 0.2 ? ` (đã tự dời ${g1(r.ne)} giây)` : ''}`);
  if (r.sdt) loi.push({ muc: 'loi', chu: 'Lời nói có số điện thoại', goiY: 'Đã che trên phụ đề và caption. TikTok hạn chế video mời liên hệ ngoài nền tảng.' });
  if (r.lienHe.length) loi.push({ muc: 'loi', chu: `Có lời mời liên hệ ngoài (${r.lienHe.join(', ')})`, goiY: 'Nên nói "ghé cửa hàng" thay vì mời nhắn ngoài TikTok.' });
  if (!r.sdt && !r.lienHe.length) dat.push('Không lộ số điện thoại, không mời liên hệ ngoài');
  const clip = ds.map((x, k) => ({ x, k, l: soiClip(x) })).filter(c => c.l.length);
  const nhomLoi = new Set(clip.flatMap(c => c.l.map(z => z.nhom)));
  for (const [n, tot, xau] of TIEU_CHI_CLIP) nhomLoi.has(n) ? loi.unshift({ muc: 'nhac', chu: xau, goiY: 'Xem chi tiết ở phần Từng clip bên dưới.' }) : dat.push(tot);
  const tong = dat.length + loi.length, diem = Math.round(10 * dat.length / Math.max(1, tong));
  const nhac = ['Khi đăng TikTok: bật "Kiểm tra nội dung".'];
  if (kh.loai === 'khuyenmai') nhac.push('Video khuyến mãi: bật "Nội dung thương mại" → "Thương hiệu của bạn".' + (kh.cuaHang ? '' : ' Đặt tên cửa hàng trong ⚙ để cuối video hiện "GHÉ …".'));
  const el = $('#soat');
  el.innerHTML = `<div class="soi-dau"><b>🔍 Soi video<span class="soi-loai">${TEN_LOAI_VIDEO[kh.loai] || 'Giới thiệu máy'}</span></b><span class="soi-diem ${diem >= 8 ? 'tot' : diem >= 5 ? 'vua' : 'kem'}">${dat.length}/${tong} đạt</span></div>
    ${loi.filter(x => !/Xem chi tiết ở phần Từng clip/.test(x.goiY)).map(x => `<div class="soi-dong ${x.muc}"><span>${x.muc === 'loi' ? '✗' : '⚠'} ${esc(x.chu)}</span><small>${esc(x.goiY)}</small></div>`).join('')}
    ${clip.map(c => `<div class="soi-dong nhac"><span>⚠ Clip ${c.k + 1}: ${c.l.map(z => esc(z.chu)).join(', ')}</span><small>${c.l.map(z => esc(z.goiY)).join(' ')}</small></div>`).join('')}
    <details class="soi-dat-ds"><summary>✓ ${dat.length} mục đạt</summary><div class="soi-dat">${dat.map(x => `<span>✓ ${esc(x)}</span>`).join('')}</div></details>
    <div class="nho nhac-dang">📌 ${nhac.join('<br>📌 ')}</div>`;
  el.classList.remove('an');
}
const g1 = x => x.toFixed(1).replace('.', ',');

// ---------- caption gợi ý ----------
const TAG = [[/find ?x(\d+)/i, m => '#oppofindx' + m[1]], [/reno ?(\d+)/i, m => '#reno' + m[1]], [/coloros ?(\d+)/i, m => '#coloros' + m[1]], [/a(\d) ?pro/i, m => '#oppoa' + m[1] + 'pro']];
let capDs = [], capI = 0;
function veCaption(kh) {
  const all = (kh.loi || kh.chu).map(w => w.chu).join(' '), yt = gop.yTuong, y = yt && yTuongNay()[yt.i];
  const tags = (cdTag.value || '').split(/[\s,]+/).filter(t => t.startsWith('#'));
  for (const t of y?.tag || []) if (!tags.includes(t)) tags.push(t);
  for (const [re, f] of TAG) { const m = all.match(re); if (m && !tags.includes(f(m))) tags.push(f(m)); }
  for (const t of MAY.find(x => x.ten === kh.may)?.tag || []) if (!tags.some(x => x.toLowerCase() === t.toLowerCase())) tags.push(t);
  const HOI = { gioithieu: 'Bạn thấy máy này thế nào? Bình luận cho mình biết nha 👇', khuyenmai: 'Bạn quan tâm ưu đãi nào nhất? Bình luận bên dưới nha 👇', meo: 'Bạn đã biết mẹo này chưa? 👇' };
  const hoi = y?.moi || HOI[kh.loai] || HOI.gioithieu, ds = [];
  const cauNoi = (all.match(/^.*?[.?!](\s|$)/) || [all.split(' ').slice(0, 14).join(' ')])[0].trim();
  if (cauNoi) ds.push(/\?$/.test(cauNoi) && !y ? cauNoi : `${cauNoi} ${hoi}`);                       // 1) câu nói đầu của video
  if (y) ds.push(...capCau(y, { '[cửa hàng]': cdCuaHang.value.trim(), '[tên]': (() => { try { return localStorage.getItem('xd_gy_ten') || ''; } catch { return ''; } })() }));   // 2) mẫu của ý tưởng (câu, chưa hashtag)
  if (!ds.length && (gop.y || []).length) ds.push(`${gop.y[0].charAt(0).toUpperCase()}${gop.y[0].slice(1).toLowerCase()} ${hoi}`);   // 3) ý gõ tay
  if (kh.may) ds.push(`${kh.may} có gì hay? Mình trải nghiệm thật tại cửa hàng ở ${TINH[tinhDangChon()].ten}. ${hoi}`);   // 4) theo máy đã chọn
  capDs = [...new Set(ds.filter(Boolean))].map(c => `${c} ${tags.join(' ')}`.replace(/\s+/g, ' ').trim()); capI = 0;
  const el = $('#caption'); el.classList.toggle('an', !capDs.length); hienCap();
}
function hienCap() { $('#capVan').value = capDs[capI] || ''; $('#capSo').textContent = capDs.length > 1 ? `mẫu ${capI + 1}/${capDs.length}` : ''; $('#capBao').textContent = ''; }
$('#capKhac').onclick = () => { if (capDs.length) { capI = (capI + 1) % capDs.length; hienCap(); } };
$('#capChep').onclick = async () => { try { await navigator.clipboard.writeText($('#capVan').value); $('#capBao').textContent = '✓ Đã chép — mở TikTok dán vào ô mô tả'; } catch { $('#capVan').select(); document.execCommand('copy'); $('#capBao').textContent = '✓ Đã chép'; } };
veThuocTinh(null);
veMay(); gop.may = mayChon; gop.cuaHang = cdCuaHang.value.trim(); gop.kenh = kenhNay();

// ---------- GỢI Ý NỘI DUNG (PG khu vực Huế) ----------
const esc = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
ganGoiY({
  layCuaHang: () => cdCuaHang.value.trim(),
  layTag: () => cdTag.value,
  doiTinh: k => { if (laTagMacDinh(cdTag.value)) { cdTag.value = tagMacDinh(k); try { localStorage.removeItem('xd_tag'); } catch { } } if (ban[dangXem]) veCaption(ban[dangXem].kh); },
  dungYTuong: (y, i) => {
    $('#yChinh').value = y.chu.join('\n'); gop.y = [...y.chu]; gop.yTuong = { i, ten: y.ten };
    const el = $('#yDangDung'); el.classList.remove('an');
    el.innerHTML = `<b>💡 ${esc(y.ten)}</b><button class="nut-icon y-tat" title="Bỏ ý tưởng này">✕</button><br>🎬 “${esc(y.mo)}”<details><summary>Dàn ý</summary>${y.dan.map((d, k) => `${k + 1}. ${esc(d)}`).join('<br>')}</details>`;
    el.querySelector('.y-tat').onclick = () => { delete gop.yTuong; gop.y = []; $('#yChinh').value = ''; el.classList.add('an'); };
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (ban.length && !banDang && duAn?.khongLoi) dung('Ý tưởng: ' + y.ten, true);
  },
});
