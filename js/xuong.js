// CỔNG XƯỞNG DỰNG: PG đăng nhập → gửi video gốc → xem video xưởng dựng xong → nhắn sửa.
// Tài khoản quản lý (anh Lợi): tổng quan video cả khu vực, xem / nhắn từng video, danh sách PG, đặt lại mật khẩu PG.
// Không dựng gì trên máy PG: chỉ nén clip cho nhẹ rồi gửi từng phần lên trạm (Apps Script trong Google của anh Lợi) → Drive.
import { diaChiTram } from './xuong-cauhinh.js';
import { MAY } from './may.js';
import { ganNoiDung, tuanNay } from './goiy-xuong.js';
// thư viện nén video (691 KB) chỉ tải khi PG gửi video → mở web nhanh hơn (anh Lợi 2/12: web lag)
let _mb = null; const thuVienNen = () => (_mb ||= import('../vendor/mediabunny.mjs'));

const $ = s => document.querySelector(s), TRAM = diaChiTram(), PHIEN_BAN = '0.15.13';
const PHAN = 3 * 1024 * 1024;   // 3 MB mỗi phần, gửi 3 phần song song (đo 30/11: nhanh gấp 3 lần gói 6 MB gửi lần lượt)
const TT = { dang_gui: ['Đang gửi', 'xam'], cho_dung: ['Chờ dựng', 'vang'], dang_dung: ['Đang dựng', 'xanh'], xong: ['Xong', 'luc'], dang_sua: ['Đang sửa', 'tim'], loi: ['Cần quay lại', 'do'] };
const GIAI = {
  dang_gui: 'Clip chưa gửi xong (mạng bị ngắt?). Hãy gửi lại video này.',
  cho_dung: 'Xưởng đã nhận đủ clip, video đang xếp lượt dựng (thường 15–30 phút).',
  dang_dung: 'Xưởng đang dựng video này.',
  xong: 'Video đã xong. Xem, tải về và đăng TikTok. Muốn sửa thì nhắn xưởng bên dưới.',
  dang_sua: 'Xưởng đang sửa theo tin nhắn.',
  loi: 'Clip chưa dùng được — xem tin nhắn của xưởng bên dưới.',
};
// trạm báo HẾT TIỀN API TẶNG (3/12): đơn được giữ ở hàng chờ (không làm tay), trưa ngày 12 máy chủ tự dựng tiếp → PG chỉ thấy "đang xếp hàng"
const GIAI_XEP = 'Xưởng đã nhận đủ clip. Hiện xưởng nhiều đơn, video của bạn đang xếp hàng — đến lượt, xưởng dựng và báo bạn ngay.';
const nhanTT = d => xepHang && d.trangThai === 'cho_dung' ? ['Xếp hàng', 'vang'] : TT[d.trangThai] || [d.trangThai, 'xam'];
let phien = (() => { try { return JSON.parse(localStorage.getItem('xd_phien') || 'null'); } catch { return null; } })();
let ds = [], dangXem = null, banChon = 0, mayChon = '', tepChon = [], dangGui = false, hen = null, xepHang = false;
let kichBan = null, adDs = [], adLoc = 'tat_ca', adTinh = '', xemAd = null, pgDs = [], pgTinh = '', doiMkTuMenu = false;
const laAd = () => phien?.pham === 'admin';
const laSale = () => phien?.pham === 'sale';   // Sale (anh Lợi 2/12): chỉ xem PG team mình, không nhắn / đặt lại MK / vào giao diện PG
// Sale (anh Lợi 10/12): có kho video riêng → bấm "🎬 Video của tôi" vào giao diện như PG bằng chính tài khoản Sale (phien.saleRieng), bấm "Về trang team" là quay lại
const laQL = () => laAd() || laSale();
// link "Mở video này" trong thư báo của trạm: …/#xem=<mã PG>~<tên video> → tài khoản quản lý mở thẳng video đó (đăng nhập xong cũng mở)
let moSau = (() => { const m = location.hash.match(/^#xem=(.+)$/); if (!m) return null; try { const v = decodeURIComponent(m[1]), i = v.indexOf('~'); return i > 0 ? { ma: v.slice(0, i), don: v.slice(i + 1) } : null; } catch { return null; } })();
if (/^#xem=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);

// ---------- gọi trạm ----------
async function goi(hanh, du = {}) {
  if (!TRAM) throw new Error('Xưởng chưa mở — chờ anh Lợi báo nhé');
  const r = await fetch(TRAM, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ hanh, token: phien?.token, ...du }) });
  if (!r.ok) throw new Error('Trạm không trả lời (' + r.status + ')');
  const j = await r.json();
  if (!j.ok && /HET_PHIEN/.test(j.loi || '')) { thoat(true); throw new Error('Phiên đăng nhập đã hết, đăng nhập lại nhé'); }
  if (!j.ok && /CAN_DOI_MK/.test(j.loi || '')) { hien('DoiMk'); throw new Error('Bạn cần đặt mật khẩu riêng trước'); }
  if (!j.ok) throw new Error(j.loi || 'Có lỗi');
  return j;
}
const luuPhien = p => { phien = p; try { p ? localStorage.setItem('xd_phien', JSON.stringify(p)) : localStorage.removeItem('xd_phien'); } catch { } };
const bao = (chu, ms = 3500) => { const el = $('#bao'); el.textContent = chu; el.classList.remove('an'); clearTimeout(bao._t); bao._t = setTimeout(() => el.classList.add('an'), ms); };
const esc = x => String(x ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const gio = iso => { if (!iso) return ''; const d = new Date(iso); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const mb = n => n >= 1048576 ? (n / 1048576).toFixed(n >= 1e8 ? 0 : 1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
const tenGoi = t => String(t || '').replace(/\(.*?\)/g, '').trim().split(/\s+/).slice(-1)[0];
const boDau = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();

// ---------- màn hình ----------
function hienThat(ten) {
  manHien = ten;
  for (const s of document.querySelectorAll('.man')) s.classList.add('an');
  $('#m' + ten).classList.remove('an'); window.scrollTo(0, 0); $('#menuTk').classList.add('an');
  $('#nutTk').classList.toggle('an', !phien);
  if (phien?.ten) $('#nutTk').textContent = (laAd() ? '⚙ ' : '') + tenGoi(phien.ten) + ' ▾';
  clearInterval(hen); hen = null; if (ten !== 'Xem') { clearInterval(henTD); henTD = null; tdDon = null; }
  if (ten === 'Chinh') { taiDs(); hen = setInterval(() => !document.hidden && taiDs(true), 60000); }
  if (ten === 'Admin') { taiAd(); hen = setInterval(() => !document.hidden && taiAd(true), 90000); }
  if (ten === 'AdminPG') taiPG();
  if (ten === 'Xem') hen = setInterval(() => !document.hidden && (laQL() ? moXemAd(xemAd?.pg.ma, dangXem, true) : taiDs(true).then(() => dangXem && veXem(true))), 30000);
}
// ---------- điều hướng: vuốt / nút "quay lại" của điện thoại → về màn trước trong web, không văng khỏi trang ----------
// Màn nhà (Đăng nhập · Trang chính · Quản lý) luôn ở bước 0 của lịch sử; mỗi màn con (xem video, gửi clip, kịch bản, hướng dẫn…) thêm 1 bước.
const NHA = new Set(['DangNhap', 'Chinh', 'Admin']);
let manHien = null, viTri = 0, choVe = null;
const nhaCua = () => !phien ? 'DangNhap' : phien.pham === 'doi' ? 'DoiMk' : laQL() ? 'Admin' : 'Chinh';
function hopLe(t) {   // màn quay lại phải còn dùng được (đã đăng xuất thì không về màn trong; video đang xem phải còn…)
  if (!phien) return t === 'DangNhap' || t === 'HuongDan';
  if (phien.pham === 'doi') return t === 'DoiMk' || t === 'HuongDan';
  if (t === 'DangNhap') return false;
  if (t === 'Admin' || t === 'AdminPG') return laQL();
  if (t === 'Chinh' || t === 'Gui') return !laQL();
  if (t === 'Xem') return !!dangXem;
  return true;
}
function hien(ten) {
  if (manHien === null) { viTri = 0; history.replaceState({ xdv: 1, man: ten, i: 0 }, ''); return hienThat(ten); }
  if (NHA.has(ten)) {
    if (viTri > 0) { choVe = ten; const lui = viTri; viTri = 0; history.go(-lui); return; }   // lùi về bước 0, popstate vẽ màn nhà
    history.replaceState({ xdv: 1, man: ten, i: 0 }, ''); return hienThat(ten);
  }
  if (ten === manHien) { history.replaceState({ xdv: 1, man: ten, i: viTri }, ''); return hienThat(ten); }
  viTri++; history.pushState({ xdv: 1, man: ten, i: viTri }, ''); hienThat(ten);
}
addEventListener('popstate', e => {
  const st = e.state && e.state.xdv ? e.state : null;
  $('#menuTk').classList.add('an');
  if (choVe) { const t = choVe; choVe = null; viTri = 0; history.replaceState({ xdv: 1, man: t, i: 0 }, ''); return hienThat(t); }
  if (dangGui && manHien === 'Gui' && !(st && st.man === 'Gui') && !confirm('Đang gửi clip. Thoát sẽ dừng gửi. Thoát?')) {
    viTri = (st ? st.i : 0) + 1; history.pushState({ xdv: 1, man: 'Gui', i: viTri }, ''); return;   // ở lại màn gửi
  }
  let t = st ? st.man : nhaCua(); viTri = st ? st.i : 0;
  if (!hopLe(t)) { t = nhaCua(); if (viTri === 0 || NHA.has(t)) { viTri = 0; history.replaceState({ xdv: 1, man: t, i: 0 }, ''); } }
  hienThat(t);
});
const veNha = () => hien(laQL() ? 'Admin' : 'Chinh');
document.querySelectorAll('[data-ve]').forEach(b => b.onclick = () => { if (dangGui && !confirm('Đang gửi clip. Thoát sẽ dừng gửi. Thoát?')) return; b.dataset.ve === 'admin' ? hien('Admin') : veNha(); });
document.querySelectorAll('.hien-mk').forEach(b => b.onclick = () => { const i = $('#' + b.dataset.cho), an = i.type === 'password'; i.type = an ? 'text' : 'password'; b.textContent = an ? 'Ẩn' : 'Hiện'; });
// menu tài khoản
$('#nutTk').onclick = () => { $('#mtTen').textContent = phien?.ten || ''; document.querySelectorAll('.chi-ad').forEach(b => b.classList.toggle('an', !laAd())); document.querySelectorAll('.chi-ql').forEach(b => b.classList.toggle('an', !laQL())); document.querySelectorAll('.chi-sale').forEach(b => b.classList.toggle('an', !laSale())); $('[data-mt="doimk"]').classList.toggle('an', phien?.pham === 'doi'); $('#menuTk').classList.remove('an'); };
$('#doiTk').onclick = () => thoat();   // đang ở màn đặt mật khẩu lần đầu mà muốn vào tài khoản khác
$('#menuTk').onclick = e => { if (e.target === $('#menuTk')) $('#menuTk').classList.add('an'); };
document.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => {
  const v = b.dataset.mt; $('#menuTk').classList.add('an');
  if (v === 'thoat') thoat(); else if (v === 'tongquan') hien('Admin'); else if (v === 'pg') hien('AdminPG');
  else if (v === 'doimk') moDoiMk(true);
  else if (v === 'huongdan') moHD();
  else if (v === 'vaopg') vaoGiaoDienPG();
  else if (v === 'cuatoi') vaoVideoRieng();
  else if (v === 'tracking') moTracking();
});
// ---------- anh Lợi 2/12: nút sang trang tracking tiến độ PGs (mở tab mới, xưởng vẫn giữ nguyên) ----------
const TRACKING = 'https://huynhkimloi220197-bot.github.io/kvh-tiktok-b19e21/';
function moTracking() { window.open(TRACKING, '_blank', 'noopener'); }
$('#adTracking').onclick = moTracking;
// ---------- quản lý vào giao diện PG bằng tài khoản Test (anh Lợi 2/12), bấm "Về trang quản lý" là quay lại, không cần đăng nhập lại ----------
async function vaoGiaoDienPG() {
  try { const j = await goi('adVaoThu'); localStorage.setItem('xd_phien_ad', JSON.stringify(phien)); luuPhien({ token: j.token, ten: j.ten, ma: j.ma, tinh: j.tinh, pham: 'du' }); ds = []; veBanPG(); vaoTrong(); }
  catch (x) { bao(x.message, 5000); }
}
function veBanPG() {
  let ad = null; try { ad = localStorage.getItem('xd_phien_ad'); } catch { } $('#banPG').classList.toggle('an', !(phien?.pham === 'du' && ad));
  $('#banChu').textContent = phien?.saleRieng ? '🎬 Video riêng của bạn (Sale)' : '👁 Đang xem giao diện PG (tài khoản Test)'; $('#veQL').textContent = phien?.saleRieng ? '👥 Xem PG team mình' : '← Về trang quản lý';
}
// Sale vào kho video riêng: giữ phiên Sale để quay lại, dùng CHÍNH token Sale (trạm cho Sale gửi / xem / nhắn video của mình)
function vaoVideoRieng() { if (!laSale()) return; localStorage.setItem('xd_phien_ad', JSON.stringify(phien)); luuPhien({ ...phien, pham: 'du', saleRieng: true }); ds = []; veBanPG(); vaoTrong(); }
$('#adCuaToi').onclick = () => vaoVideoRieng();
$('#veQL').onclick = () => { let ad = null; try { ad = JSON.parse(localStorage.getItem('xd_phien_ad') || 'null'); localStorage.removeItem('xd_phien_ad'); } catch { } if (ad) { luuPhien(ad); ds = []; veBanPG(); vaoTrong(true); } };
$('#adVaoPG').onclick = () => vaoGiaoDienPG();

// ---------- hướng dẫn: 3 ảnh (mở được cả khi chưa đăng nhập) ----------
let hdTu = 'DangNhap';
function moHD() {
  const m = [...document.querySelectorAll('.man')].find(s => !s.classList.contains('an'));
  hdTu = m && m.id !== 'mHuongDan' ? m.id.slice(1) : (phien ? (laQL() ? 'Admin' : 'Chinh') : 'DangNhap');
  if (!$('#hdAnh').children.length) $('#hdAnh').innerHTML = [1, 2, 3].map(i => `<img src="huong-dan/${i}.jpg?v=${PHIEN_BAN}" alt="Hướng dẫn ảnh ${i}/3" width="1080" height="1920" loading="${i === 1 ? 'eager' : 'lazy'}">`).join('');
  hien('HuongDan');
}
document.querySelectorAll('[data-hd]').forEach(b => b.onclick = moHD);
$('#veTuHD').onclick = () => (viTri > 0 ? history.back() : hien(hdTu));
function moDoiMk(tuMenu) {
  doiMkTuMenu = tuMenu; $('#veTuDoiMk').classList.toggle('an', !tuMenu); $('#loiDoi').textContent = ''; $('#mk1').value = $('#mk2').value = '';
  $('#tdDoiMk').textContent = tuMenu ? 'Đổi mật khẩu' : 'Đặt mật khẩu riêng'; $('#doiTk').classList.toggle('an', tuMenu);
  if (!tuMenu && !$('#chaoDoi').textContent) $('#chaoDoi').textContent = `Chào ${phien?.ten || ''}! Lần đầu đăng nhập, bạn đặt mật khẩu riêng để không ai vào được tài khoản của bạn.`;
  if (tuMenu) $('#chaoDoi').textContent = laAd() ? 'Mật khẩu quản lý cần ít nhất 8 ký tự.' : 'Đặt mật khẩu mới cho tài khoản của bạn.';
  hien('DoiMk');
}
$('#veTuDoiMk').onclick = () => veNha();

// ---------- đăng nhập / đổi mật khẩu ----------
$('#fDangNhap').onsubmit = async e => {
  e.preventDefault(); const nut = e.submitter || $('#fDangNhap .chinh'); nut.disabled = true; $('#loiDN').textContent = '';
  try {
    const ma = $('#ma').value.trim(), j = await goi('dangNhap', { ma, mk: $('#mk').value });
    $('#mk').value = '';
    luuPhien({ token: j.token, ten: j.ten, ma, tinh: j.tinh, sale: !!j.sale, pham: j.admin ? 'admin' : j.canDoiMk ? 'doi' : j.sale ? 'sale' : 'du' });
    if (j.canDoiMk) { $('#chaoDoi').textContent = `Chào ${j.ten}! Lần đầu đăng nhập, bạn đặt mật khẩu riêng để không ai vào được tài khoản của bạn.`; moDoiMk(false); }
    else vaoTrong();
  } catch (x) { $('#loiDN').textContent = x.message; } finally { nut.disabled = false; }
};
$('#fDoiMk').onsubmit = async e => {
  e.preventDefault(); $('#loiDoi').textContent = '';
  const a = $('#mk1').value, b = $('#mk2').value, toiThieu = laAd() ? 8 : 6;
  if (a.length < toiThieu) return $('#loiDoi').textContent = `Mật khẩu cần ít nhất ${toiThieu} ký tự`;
  if (a !== b) return $('#loiDoi').textContent = 'Hai lần nhập chưa giống nhau';
  try { const j = await goi('doiMk', { mkMoi: a }); $('#mk1').value = $('#mk2').value = ''; if (j.sale) { try { localStorage.removeItem('xd_phien_ad'); } catch { } } luuPhien({ ...phien, token: j.token, ten: j.ten, tinh: j.tinh || phien.tinh, saleRieng: false, pham: j.admin ? 'admin' : j.sale ? 'sale' : 'du' }); bao('Đã lưu mật khẩu mới'); vaoTrong(); }
  catch (x) { $('#loiDoi').textContent = x.message; }
};
async function thoat(hetPhien = false) { if (!hetPhien) { try { await goi('thoat'); } catch { } } luuPhien(null); try { localStorage.removeItem('xd_phien_ad'); localStorage.removeItem('xd_ad'); Object.keys(localStorage).filter(k => k.startsWith('xd_ds_')).forEach(k => localStorage.removeItem(k)); } catch { } ds = []; adDs = []; veBanPG(); hien('DangNhap'); }
function vaoTrong(xemTeam = false) {
  if (laSale() && !xemTeam) return vaoVideoRieng();   // anh Lợi 10/12: Sale đăng nhập là vào thẳng giao diện như PG; trang team mở bằng nút trên dải đầu trang
  veBanPG();
  $('#adVaoPG').classList.toggle('an', !laAd()); $('#adCuaToi').classList.toggle('an', !laSale());
  if (laQL()) { hien('Admin'); if (moSau) { const m = moSau; moSau = null; moXemAd(m.ma, m.don); } return; }
  $('#chaoTen').textContent = `Chào ${phien.ten} 👋`; hien('Chinh');
}

// ---------- danh sách video của PG ----------
const khoaDs = () => 'xd_ds_' + (phien?.ma || '');
async function taiDs(lang = false) {
  if (!ds.length) { try { const c = JSON.parse(localStorage.getItem(khoaDs()) || 'null'); if (c?.length) { ds = c; veDs(); veKeHoach(); } } catch { } }   // hiện ngay bản lưu, trạm trả lời thì cập nhật
  try { const j = await goi('danhSach'); ds = j.ds || []; xepHang = !!j.xepHang; if (j.tinh && phien && phien.tinh !== j.tinh) luuPhien({ ...phien, tinh: j.tinh }); veDs(); veKeHoach(); try { localStorage.setItem(khoaDs(), JSON.stringify(ds)); } catch { } }
  catch (x) { if (/quản lý/.test(x.message)) { luuPhien({ ...phien, pham: 'admin' }); return vaoTrong(); } if (!lang) $('#dsVideo').innerHTML = `<p class="loi">${esc(x.message)}</p>`; }
}
$('#lamMoi').onclick = () => { taiDs(); bao('Đã làm mới'); };
const anhNho = d => { const b = d.ban?.at(-1); return b?.id ? `<img src="https://drive.google.com/thumbnail?id=${b.id}&sz=w240" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'anh-trong',textContent:'🎬'}))">` : `<span class="anh-trong">${d.trangThai === 'xong' ? '🎬' : '⏳'}</span>`; };
function veDs() {
  const el = $('#dsVideo');
  if (!ds.length) { el.innerHTML = '<div class="trong">Chưa có video nào.<br>Bấm <b>＋ Gửi video gốc</b> để bắt đầu.</div>'; return; }
  el.innerHTML = ds.map((d, i) => { const [ten, mau] = nhanTT(d), moi = d.chat?.length && d.chat.at(-1).ai !== 'pg';
    return `<button class="o-video" data-i="${i}" type="button">${anhNho(d)}<span class="ov-chu"><b>${esc(d.tieuDe || 'Video')}</b><small>${gio(d.luc)}${d.may ? ' · ' + esc(d.may) : ''}${d.ban?.length > 1 ? ` · ${d.ban.length} bản` : ''}</small></span><span class="tt ${mau}">${ten}</span>${moi ? '<span class="cham-moi" title="Có tin nhắn mới"></span>' : ''}</button>`; }).join('');
  el.querySelectorAll('.o-video').forEach(b => b.onclick = () => { const d = ds[+b.dataset.i]; dangXem = d.don; banChon = (d.ban?.length || 1) - 1; veXem(); hien('Xem'); });
}

// ---------- NỘI DUNG THÁNG 12: kế hoạch, kịch bản, cách quay, trước khi đăng ----------
const maVideo = d => { const m = (d.tieuDe || '').match(/^\s*#?V(\d{2})\b/i); return m ? '#V' + m[1] : ''; };   // trạm bỏ dấu # khỏi tên (tên thư mục Drive) → nhận cả "V05 …"
const daGui = () => new Set(ds.map(maVideo).filter(Boolean));
const videoTheoMa = () => { const m = new Map(); [...ds].sort((a, b) => ((a.luc || '') < (b.luc || '') ? -1 : 1)).forEach(d => { const k = maVideo(d); if (k) m.set(k, { tt: d.trangThai, don: d.don }); }); return m; };   // mỗi mã: video gửi gần nhất
const moVideo = don => { const d = ds.find(x => x.don === don); if (!d) return; dangXem = d.don; banChon = (d.ban?.length || 1) - 1; veXem(); hien('Xem'); };
const ND = ganNoiDung({ daGui, videoTheoMa, moVideo, guiTheo: y => moGui(y), tinhTen: () => phien?.tinh });
function veKeHoach() {
  const gui = daGui(), tn = tuanNay(), tuan = tn || 'Tuần 1', ds20 = ND.yt(), tuanNay20 = ds20.filter(y => y.tuan === tuan);
  $('#theKeHoach').innerHTML = `<div class="kh-dau"><b>📅 Kế hoạch tháng 12</b><span>Đã gửi <b>${ds20.filter(y => gui.has((y.ma || '').toUpperCase())).length}/20</b></span></div>
    <p class="mo">${tn ? `${tn} cần quay:` : 'Bắt đầu 1/12 — Tuần 1 cần quay:'}</p>
    <div class="kh-ds">${tuanNay20.map(y => `<button type="button" class="kh-y${gui.has((y.ma || '').toUpperCase()) ? ' da' : ''}" data-v="${esc(y.ma)}"><b>${esc(y.ma)}</b> ${esc(y.ten)}${gui.has((y.ma || '').toUpperCase()) ? ' ✓' : ''}</button>`).join('')}</div>
    <div class="hang-nut ba"><button type="button" class="phu" data-nd="y">💡 20 kịch bản</button><button type="button" class="phu" data-nd="quay">🎥 Cách quay</button><button type="button" class="phu" data-nd="dang">✅ Trước khi đăng</button></div>`;
  $('#theKeHoach').querySelectorAll('[data-nd]').forEach(b => b.onclick = () => moNoiDung(b.dataset.nd));
  $('#theKeHoach').querySelectorAll('[data-v]').forEach(b => b.onclick = () => { moNoiDung('y'); setTimeout(() => { const d = [...document.querySelectorAll('#gyNoiDung details')].find(x => x.textContent.includes(b.dataset.v)); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, 50); });
}
function moNoiDung(tab = 'y') { hien('GoiY'); ND.mo(tab); }
$('#chonKb').onclick = () => { if (dangGui) return; moNoiDung('y'); };

// ---------- xem 1 video (PG: từ danh sách của mình · quản lý: tải riêng từng video) ----------
const duLieuXem = () => laQL() ? xemAd?.d : ds.find(x => x.don === dangXem);
// ---------- tiến độ dựng trực tiếp: máy chủ báo từng bước, web hỏi trạm 4 giây/lần (anh Lợi 2/12: PG thấy xưởng chuyên nghiệp) ----------
const BUOC = [['nhan', 'Nhận clip'], ['tai', 'Tải clip'], ['nghe', 'Nghe lời'], ['xem', 'Xem cảnh'], ['kich_ban', 'Lên kịch bản'], ['cat', 'Cắt ghép'], ['soat', 'Soát lại'], ['tra', 'Gửi về']];
let henTD = null, tdDon = null, tdTu = 0;
function theoDoiTD(d) {
  const dang = d && ['dang_dung', 'dang_sua', 'cho_dung'].includes(d.trangThai);
  $('#xTienDo').classList.toggle('an', !dang);
  if (!dang) { clearInterval(henTD); henTD = null; tdDon = null; return; }
  if (tdDon === d.don && henTD) return;
  clearInterval(henTD); tdDon = d.don; tdTu = Date.now(); veTD(null); taiTD(); henTD = setInterval(() => !document.hidden && taiTD(), 4000);
}
async function taiTD() {
  if (manHien !== 'Xem' || !tdDon) { clearInterval(henTD); henTD = null; return; }
  try {
    const j = await goi('tienDo', { don: tdDon, ma: laQL() ? xemAd?.pg.ma : undefined }); let td = j.td;
    if (td && td.b === 'xong' && td.l < tdTu - 60000) td = null;   // dấu "xong" của lần dựng trước → chưa tính
    veTD(td);
    if (td && td.b === 'xong') { clearInterval(henTD); henTD = null; setTimeout(() => laQL() ? moXemAd(xemAd?.pg.ma, dangXem, true) : taiDs(true).then(() => dangXem && veXem(true)), 2500); }
  } catch { }
}
function veTD(td) {
  const i = td ? BUOC.findIndex(b => b[0] === td.b) : -1, xong = td && td.b === 'xong';
  $('#xTienDo').innerHTML = `<div class="td-dau"><i class="cham${xong ? ' xong' : ''}"></i>${xong ? 'Đã dựng xong, đang mở video…' : td ? 'Xưởng đang dựng trực tiếp' : xepHang ? 'Đang xếp hàng' : 'Đang xếp lượt dựng…'}</div>`
    + `<ol class="td-buoc">${BUOC.map((b, k) => `<li class="${xong || (i >= 0 && k < i) ? 'xong' : k === i ? 'dang' : ''}">${b[1]}</li>`).join('')}</ol>`
    + `<div class="td-thanh"><i style="width:${td ? td.p : 2}%"></i></div>`
    + `<p class="td-chu">${td ? esc(td.c) : xepHang ? 'Hiện xưởng nhiều đơn, video của bạn đang chờ đến lượt. Đến lượt, xưởng dựng ngay và báo bạn.' : 'Máy chủ sẽ bắt đầu dựng trong ít phút.'}</p>`;
}
function veXem(lang = false) {
  const d = duLieuXem(); if (!d) return;
  theoDoiTD(d);
  const [ten, mau] = nhanTT(d);
  $('#veTuXem').textContent = laQL() ? '← Tổng quan' : '← Video của tôi';
  $('#xPG').classList.toggle('an', !laQL()); $('#fChat').classList.toggle('an', laSale()); $('#xChuThich').classList.toggle('an', laSale()); if (laQL()) $('#xPG').textContent = `${xemAd.pg.ten} · ${xemAd.pg.ma} · ${xemAd.pg.tinh}`;
  $('#xTieuDe').textContent = d.tieuDe || 'Video'; $('#xTrangThai').textContent = ten; $('#xTrangThai').className = 'tt ' + mau;
  $('#xMoTa').textContent = (xepHang && d.trangThai === 'cho_dung' ? GIAI_XEP : GIAI[d.trangThai]) || ''; $('#xGhiChu').textContent = [d.may && 'Máy: ' + d.may, d.ghiChu].filter(Boolean).join('\n') || '(không có ghi chú)';
  const ban = d.ban || []; banChon = Math.max(0, Math.min(banChon, ban.length - 1));
  $('#xBan').classList.toggle('an', ban.length < 2);
  $('#xBan').innerHTML = ban.map((b, i) => `<button type="button" class="${i === banChon ? 'dang' : ''}" data-b="${i}">Bản ${i + 1}</button>`).join('');
  $('#xBan').querySelectorAll('button').forEach(b => b.onclick = () => { banChon = +b.dataset.b; veXem(); });
  const b = ban[banChon], coVideo = !!(b && (b.id || b.url));
  $('#xPhat').classList.toggle('an', !coVideo); $('#xNut').classList.toggle('an', !coVideo);
  if (coVideo && (!lang || $('#xPhat').dataset.k !== (b.id || b.url))) {
    $('#xPhat').dataset.k = b.id || b.url;
    $('#xPhat').innerHTML = b.id ? `<video src="https://drive.google.com/uc?export=download&id=${b.id}" poster="https://drive.google.com/thumbnail?id=${b.id}&sz=w720" controls playsinline preload="metadata"></video>` : `<video src="${esc(b.url)}" controls playsinline></video>`;
    const vd = $('#xPhat video'); if (b.id && vd) vd.onerror = () => { $('#xPhat').innerHTML = `<iframe src="https://drive.google.com/file/d/${b.id}/preview" allow="autoplay; fullscreen" allowfullscreen></iframe>`; };   // tệp chưa sẵn / lỗi → khung Drive
    $('#xTai').href = b.id ? `https://drive.google.com/uc?export=download&id=${b.id}` : b.url;
  }
  $('#xCap').classList.toggle('an', !d.caption); $('#xCap').textContent = d.caption || '';
  $('#tdChat').textContent = laAd() ? '💬 Nhắn PG và xưởng' : laSale() ? '💬 Tin nhắn giữa PG và xưởng' : '💬 Nhắn xưởng';
  $('#xNhan').placeholder = laAd() ? 'Góp ý cho video này (PG thấy, xưởng sửa theo)…' : 'Muốn sửa gì? vd: chữ mở đầu đổi thành GIÁ SỐC CUỐI TUẦN · bỏ cảnh bị mờ ở giây 8';
  $('#xChuThich').textContent = laAd() ? 'Tin của anh hiện với tên "Anh Lợi"; ' + (xepHang ? 'đang giữ đơn vì hết tiền API tặng, trưa ngày 12 máy chủ sửa tiếp.' : 'máy chủ sửa theo trong khoảng 15–30 phút.')
    : xepHang ? 'Nhắn xưởng muốn sửa gì. Hiện xưởng nhiều đơn nên bản mới sẽ lâu hơn thường lệ.' : 'Nhắn xưởng muốn sửa gì, thường 15–30 phút có bản mới.';
  const chat = d.chat || [], toi = laQL() ? 'admin' : 'pg', TEN = { pg: laQL() ? tenGoi(xemAd.pg.ten) : 'Bạn', xuong: 'Xưởng', admin: laAd() ? 'Anh' : 'Anh Lợi' };
  $('#xChat').innerHTML = chat.length ? chat.map(m => `<div class="tin ${m.ai} ${m.ai === toi ? 'phai' : 'trai'}"><span>${esc(m.nd)}</span><small>${TEN[m.ai] || ''} · ${gio(m.luc)}</small></div>`).join('') : '<p class="nho">Chưa có tin nhắn.</p>';
  if (!lang) $('#xChat').scrollTop = 1e9;
}
$('#xChep').onclick = async () => { const d = duLieuXem(); try { await navigator.clipboard.writeText(d?.caption || ''); bao('Đã chép caption — mở TikTok dán vào ô mô tả'); } catch { bao('Chưa chép được, hãy chạm giữ đoạn caption để chép'); } };
$('#fChat').onsubmit = async e => {
  e.preventDefault(); const nd = $('#xNhan').value.trim(); if (!nd) return; const nut = $('#fChat .chinh'); nut.disabled = true;
  try {
    if (laAd()) { await goi('adNhan', { ma: xemAd.pg.ma, don: dangXem, noiDung: nd }); $('#xNhan').value = ''; await moXemAd(xemAd.pg.ma, dangXem, true); bao('Đã gửi góp ý'); }
    else { await goi('nhan', { don: dangXem, noiDung: nd }); $('#xNhan').value = ''; await taiDs(true); veXem(); bao('Đã gửi tin cho xưởng'); }
  } catch (x) { bao(x.message, 5000); } finally { nut.disabled = false; }
};

// ---------- TỔNG QUAN (anh Lợi) ----------
const LOC = [['tat_ca', 'Tất cả'], ['tin_moi', 'Chờ trả lời'], ['cho_dung', 'Chờ dựng'], ['dang_dung', 'Đang dựng'], ['xong', 'Xong'], ['loi', 'Cần quay lại']];
const choTraLoi = d => d.tinPG && d.tinPG > (d.tinXuong || '') && d.tinPG > (d.tinAdmin || '');
async function taiAd(lang = false) {
  if (!lang && !adDs.length) { let c = null; try { c = JSON.parse(localStorage.getItem('xd_ad') || 'null'); } catch { } if (c?.ds?.length) { adDs = c.ds; $('#adTomTat').textContent = c.tom || ''; veAd(); } else $('#adDs').innerHTML = '<p class="nho">Đang tải…</p>'; }
  try { const j = await goi('adTongQuan'); adDs = j.ds || []; xepHang = !!j.xepHang; $('#adTomTat').textContent = `${j.sale ? 'Team ' + j.sale + ': ' : ''}${j.daKichHoat}/${j.soPG} PG đã đăng nhập · ${adDs.length} video`
    + (j.tien ? ` · API tặng còn ~${Math.max(0, j.tien.han - j.tien.chi).toFixed(0)} US$` : '') + (j.xepHang ? (j.tien ? ' · ⏸ Đang giữ đơn (hết tiền API tặng), trưa ngày 12 tự dựng tiếp' : ' · ⏸ Xưởng đang xếp hàng đơn') : ''); $('#adVaoPG').classList.toggle('an', !laAd()); veAd(); try { localStorage.setItem('xd_ad', JSON.stringify({ ds: adDs, tom: $('#adTomTat').textContent })); } catch { } }
  catch (x) { if (!lang) $('#adDs').innerHTML = `<p class="loi">${esc(x.message)}</p>`; }
}
function veAd() {
  const dem = k => k === 'tat_ca' ? adDs.length : k === 'tin_moi' ? adDs.filter(choTraLoi).length : adDs.filter(d => d.trangThai === k).length;
  $('#adLoc').innerHTML = LOC.map(([k, t]) => `<button type="button" data-k="${k}" class="${k === adLoc ? 'dang' : ''}">${t} <b>${dem(k)}</b></button>`).join('');
  $('#adLoc').querySelectorAll('button').forEach(b => b.onclick = () => { adLoc = b.dataset.k; veAd(); });
  $('#adTinh').innerHTML = ['', 'Huế', 'Quảng Trị', 'Quảng Bình'].map(t => `<button type="button" data-t="${t}" class="${t === adTinh ? 'dang' : ''}">${t || 'Cả khu vực'}</button>`).join('');
  $('#adTinh').querySelectorAll('button').forEach(b => b.onclick = () => { adTinh = b.dataset.t; veAd(); });
  const q = boDau($('#adTim').value.trim());
  const loc = adDs.filter(d => (adLoc === 'tat_ca' || (adLoc === 'tin_moi' ? choTraLoi(d) : d.trangThai === adLoc)) && (!adTinh || d.tinh === adTinh) && (!q || boDau(`${d.ten} ${d.ma} ${d.tieuDe}`).includes(q)));
  $('#adDem').textContent = `Video (${loc.length})`;
  $('#adDs').innerHTML = loc.length ? loc.map((d, i) => { const [ten, mau] = TT[d.trangThai] || [d.trangThai, 'xam'];
    return `<button class="o-video" data-i="${adDs.indexOf(d)}" type="button"><span class="anh-trong nho-anh">${d.soBan ? '🎬' : '⏳'}</span><span class="ov-chu"><em>${esc(d.ten)} · ${esc(d.tinh)}</em><b>${esc(d.tieuDe || 'Video')}</b><small>${gio(d.luc)}${d.may ? ' · ' + esc(d.may) : ''}${d.soBan > 1 ? ` · ${d.soBan} bản` : ''}</small></span><span class="tt ${mau}">${ten}</span>${choTraLoi(d) ? '<span class="cham-moi" title="PG đang chờ trả lời"></span>' : ''}</button>`; }).join('')
    : '<div class="trong">Không có video nào khớp.</div>';
  $('#adDs').querySelectorAll('.o-video').forEach(b => b.onclick = () => { const d = adDs[+b.dataset.i]; moXemAd(d.ma, d.don); });
}
$('#adTim').oninput = () => veAd();
$('#adLamMoi').onclick = () => taiAd();
$('#adPG').onclick = () => hien('AdminPG');
async function moXemAd(ma, don, lang = false) {
  if (!ma || !don) return;
  try {
    const j = await goi('adXem', { ma, don }), moi = !lang || dangXem !== don; xemAd = { pg: j.pg, d: j.d }; dangXem = don;
    if (moi) banChon = (j.d.ban?.length || 1) - 1; veXem(lang && !moi); if (!lang) hien('Xem');
  } catch (x) { bao(x.message, 5000); }
}

// ---------- DANH SÁCH PG (anh Lợi) ----------
async function taiPG() {
  $('#pgDs').innerHTML = '<p class="nho">Đang tải…</p>';
  try { const j = await goi('adDsPG'); pgDs = j.ds || []; vePG(); } catch (x) { $('#pgDs').innerHTML = `<p class="loi">${esc(x.message)}</p>`; }
}
function vePG() {
  const kh = pgDs.filter(p => p.daKichHoat).length;
  $('#pgTomTat').textContent = `${laSale() ? 'Team ' + phien.ten + ': ' : ''}${kh}/${pgDs.length} PG đã đăng nhập và đặt mật khẩu riêng · ${pgDs.reduce((s, p) => s + p.soVideo, 0)} video`;
  $('#pgTinh').innerHTML = ['', 'Huế', 'Quảng Trị', 'Quảng Bình'].map(t => `<button type="button" data-t="${t}" class="${t === pgTinh ? 'dang' : ''}">${t || 'Cả khu vực'}</button>`).join('');
  $('#pgTinh').querySelectorAll('button').forEach(b => b.onclick = () => { pgTinh = b.dataset.t; vePG(); });
  const q = boDau($('#pgTim').value.trim()), loc = pgDs.filter(p => (!pgTinh || p.tinh === pgTinh) && (!q || boDau(`${p.ten} ${p.ma}`).includes(q)));
  $('#pgDs').innerHTML = loc.map(p => `<div class="o-pg"><span class="op-chu"><b>${esc(p.ten)}</b><small>${p.ma} · ${esc(p.tinh)}${p.soVideo ? ` · ${p.soVideo} video · gần nhất ${gio(p.cuoi)}` : ''}</small></span><span class="tt ${p.daKichHoat ? 'luc' : 'xam'}">${p.daKichHoat ? 'Đã đăng nhập' : 'Chưa vào'}</span>${laAd() ? `<button type="button" class="phu nho-nut" data-ma="${p.ma}" title="Đặt lại về mật khẩu chung">Đặt lại MK</button>` : ''}</div>`).join('') || '<div class="trong">Không có PG nào khớp.</div>';
  $('#pgDs').querySelectorAll('[data-ma]').forEach(b => b.onclick = async () => {
    const p = pgDs.find(x => x.ma === b.dataset.ma); if (!confirm(`Đặt lại mật khẩu của ${p.ten} (${p.ma}) về mật khẩu chung?\nPG sẽ phải đăng nhập lại và đặt mật khẩu riêng mới.`)) return;
    try { await goi('adDatLaiMk', { ma: p.ma }); p.daKichHoat = false; vePG(); bao(`Đã đặt lại mật khẩu cho ${p.ten}`); } catch (x) { bao(x.message, 5000); }
  });
}
$('#pgTim').oninput = () => vePG();

// ---------- gửi video gốc (PG) ----------
$('#nutGui').onclick = () => moGui(null);
function moGui(y) {
  if (!dangGui) { tepChon = []; veTep(); $('#ghiChu').value = ''; $('#loiGui').textContent = ''; $('#tienGui').classList.add('an'); }
  kichBan = y; $('#tieuDe').value = y ? `${y.ma} ${y.ten}`.slice(0, 60) : (dangGui ? $('#tieuDe').value : '');
  $('#kbChon').classList.toggle('an', !y); $('#chonKb').classList.toggle('an', !!y);
  if (y) { $('#kbChon').innerHTML = `<b>🎬 Theo kịch bản ${esc(y.ma)}</b><span>${esc(y.ten)}</span><small>Câu mở: “${esc(y.mo)}”</small><button type="button" id="boKb" class="lien-ket">Bỏ kịch bản</button>`; $('#boKb').onclick = () => moGui(null); }
  thuVienNen().catch(() => { _mb = null; });   // tải trước ngầm khi PG mở màn gửi
  veQuay(y); if (!dangGui) document.querySelectorAll('#kiemQuay input').forEach(i => { i.checked = false; });
  veMay(); hien('Gui');
}
// khung "quay theo kịch bản": nói gì, quay cảnh nào — để PG quay đủ trước khi gửi (anh Lợi 2/12: video 1 clip im lặng xem chán)
function veQuay(y) {
  const muc = (i, tieu, nd) => `<div class="kq-muc"><i>${i}</i><div><b>${tieu}</b>${nd}</div></div>`;
  $('#kbQuay').innerHTML = y
    ? `<div class="kq-dau">🎬 Quay đủ các phần này rồi mới gửi</div>`
      + muc('🎤', 'Câu mở: nhìn camera, nói trong 3 giây đầu', `<span>“${esc(y.mo)}”</span>`)
      + muc('💬', 'Nói lần lượt các ý', `<ol>${(y.dan || []).map(d => `<li>${esc(d)}</li>`).join('')}</ol>`)
      + (y.canh ? muc('📹', 'Cảnh cần quay', `<span>${esc(y.canh)}</span>`) : '')
      + muc('🙋', 'Câu mời cuối video', `<span>“${esc(y.moi)}”</span>`)
      + (y.luu ? `<small class="kq-luu">⚠️ ${esc(y.luu)}</small>` : '')
    : `<div class="kq-dau">🎬 Công thức video không chán</div>`
      + muc('🎤', '3 giây đầu: nhìn camera, nói 1 câu gây tò mò', '<span>vd: “Mẹo này 9/10 người dùng chưa biết!”</span>')
      + muc('📹', '3–5 cảnh ngắn, mỗi cảnh 2–4 giây', '<span>máy, tay thao tác, màn hình, bạn đang làm việc</span>')
      + muc('🙋', 'Cuối video: 1 câu hỏi cho khách comment', '<span>vd: “Bạn đã biết mẹo này chưa?”</span>');
}
function veMay() {
  $('#chonMay').innerHTML = ['', ...MAY.map(m => m.ten), 'Máy khác'].map(t => `<button type="button" data-m="${esc(t)}" class="${t === mayChon ? 'dang' : ''}">${t || 'Không nói máy'}</button>`).join('');
  $('#chonMay').querySelectorAll('button').forEach(b => b.onclick = () => { mayChon = b.dataset.m; veMay(); });
}
$('#tep').onchange = e => { const moi = [...e.target.files].filter(f => /^(video|image|audio)\//.test(f.type) || /\.(mp4|mov|m4v|heic|heif|jpe?g|png|mp3|m4a|wav)$/i.test(f.name)); tepChon.push(...moi); tepChon = tepChon.slice(0, 30); e.target.value = ''; veTep(); };
function veTep() {
  $('#dsTep').innerHTML = tepChon.map((f, i) => `<li><span>${i + 1}. ${esc(f.name)}</span><small>${mb(f.size)}</small><button type="button" data-x="${i}" title="Bỏ">✕</button></li>`).join('');
  $('#dsTep').querySelectorAll('[data-x]').forEach(b => b.onclick = () => { tepChon.splice(+b.dataset.x, 1); veTep(); });
  $('#nutGuiDi').disabled = !tepChon.length || dangGui;
  $('#oChon').classList.toggle('co', tepChon.length > 0);
}
const tien = (k, chu) => { $('#tienGui').classList.remove('an'); $('#thanhGui').style.width = (Math.max(0, Math.min(1, k)) * 100).toFixed(1) + '%'; $('#chuGui').textContent = chu; };
// nén clip nặng (4K, bitrate cao) về 1080p (đặt 6 Mbps: bộ nén máy Mac ra ~12, điện thoại ~6–8); clip đã nhẹ thì gửi nguyên
async function nen(file, baoTien) {
  const { Input, Output, Conversion, BlobSource, BufferTarget, Mp4OutputFormat, ALL_FORMATS } = await thuVienNen();
  if (!/^video\//.test(file.type) && !/\.(mp4|mov|m4v)$/i.test(file.name)) return file;
  try {
    const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS }), vt = await input.getPrimaryVideoTrack(); if (!vt) return file;
    const w = await vt.getDisplayWidth(), h = await vt.getDisplayHeight(), dur = await input.computeDuration(), dai = Math.max(w, h), bps = dur > 0 ? file.size * 8 / dur : 0;
    if (dai <= 1920 && bps <= 12e6) return file;
    const k = Math.min(1, 1920 / dai), W = Math.round(w * k / 2) * 2, H = Math.round(h * k / 2) * 2;
    const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
    const conv = await Conversion.init({ input, output, video: { width: W, height: H, fit: 'fill', bitrate: 6_000_000 }, audio: { bitrate: 160_000 } });
    if (conv.isValid === false) return file;
    conv.onProgress = p => baoTien(p); await conv.execute();
    return new File([output.target.buffer], file.name.replace(/\.[^.]+$/, '') + '.mp4', { type: 'video/mp4' });
  } catch (x) { console.warn('nén không được, gửi nguyên', x); return file; }
}
const b64 = blob => new Promise((ok, loi) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => loi(r.error); r.readAsDataURL(blob); });
const ngu = ms => new Promise(r => setTimeout(r, ms));
async function guiPhan(don, ten, blob, phan) {
  for (let lan = 1; ; lan++) {
    try { return await goi('taiPhan', { don, ten, phan, duLieu: await b64(blob) }); }
    catch (x) { if (lan >= 4 || /Phiên|mật khẩu/.test(x.message)) throw x; await ngu([0, 2000, 5000, 10000][lan]); }
  }
}
let khoaMan = null;
$('#nutGuiDi').onclick = async () => {
  if (dangGui || !tepChon.length) return;
  const thieu = [...(tepChon.length < 3 ? [`mới có ${tepChon.length} clip, nên có ít nhất 3 cảnh`] : []),
    ...[...document.querySelectorAll('#kiemQuay input:not(:checked)')].map(i => 'chưa: ' + i.closest('label').innerText.trim())];
  if (thieu.length && !confirm('Video dễ bị chán vì:\n• ' + thieu.join('\n• ') + '\n\nBấm "Huỷ" để quay thêm theo kịch bản, hoặc "OK" để vẫn gửi.')) return;
  dangGui = true; veTep(); $('#loiGui').textContent = '';
  try { khoaMan = await navigator.wakeLock?.request('screen'); } catch { }
  const tieuDe = $('#tieuDe').value.trim() || (mayChon && mayChon !== 'Máy khác' ? `Video ${mayChon}` : 'Video mới');
  try {
    tien(0, 'Tạo đơn…');
    const kb = kichBan ? `\n\n[Kịch bản ${kichBan.ma} · ${kichBan.ten}]\nCâu mở: ${kichBan.mo}\nDàn ý: ${kichBan.dan.join(' · ')}\nCâu mời: ${kichBan.moi}\nLưu ý: ${kichBan.luu}` : '';
    const { don } = await goi('taoDon', { tieuDe, ghiChu: ($('#ghiChu').value.trim() + kb).trim().slice(0, 1500), may: mayChon, soTep: tepChon.length });
    const xong = [], n = tepChon.length;
    for (let i = 0; i < n; i++) {
      const goc = tepChon[i];
      const f = await nen(goc, p => tien((i + 0.5 * p) / n, `Nén clip ${i + 1}/${n} · ${Math.round(p * 100)}%`));
      const ten = `${String(i + 1).padStart(2, '0')}_${f.name}`, tong = Math.max(1, Math.ceil(f.size / PHAN));
      let da = 0; const hang = [...Array(tong).keys()];
      const tho = async () => { for (let p; (p = hang.shift()) !== undefined;) { await guiPhan(don, ten, f.slice(p * PHAN, (p + 1) * PHAN), p + 1); da++; tien((i + 0.5 + 0.5 * da / tong) / n, `Gửi clip ${i + 1}/${n} · ${da}/${tong} phần · ${mb(f.size)}`); } };
      await Promise.all([tho(), tho(), tho()]);   // 3 phần song song
      xong.push({ ten, co: f.size, phan: tong, goc: goc.name });
    }
    tien(1, 'Kiểm tra đủ phần…'); await goi('xongGui', { don, tep: xong });
    tien(1, xepHang ? '✓ Đã gửi xong! Video đã vào hàng chờ, đến lượt xưởng dựng và báo bạn.' : '✓ Đã gửi xong! Thường 15–30 phút là có video, bạn quay lại xem nhé.'); bao('Đã gửi video cho xưởng');
    tepChon = []; veTep(); setTimeout(() => { if (!dangGui) hien('Chinh'); }, 1800);
  } catch (x) { $('#loiGui').textContent = /gửi đủ \d+ video/.test(x.message) ? x.message : 'Gửi chưa được: ' + x.message + ' — kiểm tra mạng rồi bấm Gửi lại.'; }   // hết lượt trong ngày: nói thẳng, không bảo kiểm tra mạng
  finally { dangGui = false; veTep(); try { await khoaMan?.release(); } catch { } }
};
window.addEventListener('beforeunload', e => { if (dangGui) { e.preventDefault(); e.returnValue = ''; } });

// ---------- bản mới ----------
async function kiemBan() { try { const v = (await (await fetch('version.json?t=' + Date.now(), { cache: 'no-store' })).json()).phien_ban; if (v && v !== PHIEN_BAN) $('#banMoi').classList.remove('an'); } catch { } }
$('#taiBanMoi').onclick = () => location.replace(location.pathname + '?b=' + Date.now());
kiemBan(); setInterval(kiemBan, 600000);

// ---------- khởi động ----------
if (!TRAM) { hien('DangNhap'); $('#loiDN').textContent = 'Xưởng chưa mở — chờ anh Lợi báo nhé.'; }
else if (['du', 'admin', 'sale'].includes(phien?.pham)) vaoTrong(); else if (phien?.pham === 'doi') moDoiMk(false); else hien('DangNhap');
