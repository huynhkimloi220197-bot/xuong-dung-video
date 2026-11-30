// CỔNG XƯỞNG DỰNG cho PG: đăng nhập → gửi video gốc → xem video xưởng dựng xong → nhắn sửa.
// Không dựng gì trên máy PG: chỉ nén clip cho nhẹ rồi gửi từng phần lên trạm (Apps Script trong Google của anh Lợi) → Drive.
import { diaChiTram } from './xuong-cauhinh.js';
import { MAY } from './may.js';
import { Input, Output, Conversion, BlobSource, BufferTarget, Mp4OutputFormat, ALL_FORMATS } from '../vendor/mediabunny.mjs';

const $ = s => document.querySelector(s), TRAM = diaChiTram();
const PHAN = 3 * 1024 * 1024;   // 3 MB mỗi phần, gửi 3 phần song song (đo 30/11: nhanh gấp 3 lần gói 6 MB gửi lần lượt)
const TT = { dang_gui: ['Đang gửi', 'xam'], cho_dung: ['Chờ dựng', 'vang'], dang_dung: ['Đang dựng', 'xanh'], xong: ['Xong', 'luc'], dang_sua: ['Đang sửa', 'tim'], loi: ['Cần quay lại', 'do'] };
const GIAI = {
  dang_gui: 'Clip chưa gửi xong (mạng bị ngắt?). Hãy gửi lại video này.',
  cho_dung: 'Xưởng đã nhận đủ clip. Video được dựng ở đợt gần nhất (11h · 16h · 21h).',
  dang_dung: 'Xưởng đang dựng video của bạn.',
  xong: 'Video đã xong. Xem, tải về và đăng TikTok. Muốn sửa thì nhắn xưởng bên dưới.',
  dang_sua: 'Xưởng đang sửa theo tin nhắn của bạn.',
  loi: 'Clip chưa dùng được — xem tin nhắn của xưởng bên dưới.',
};
let phien = (() => { try { return JSON.parse(localStorage.getItem('xd_phien') || 'null'); } catch { return null; } })();
let ds = [], dangXem = null, banChon = 0, mayChon = '', tepChon = [], dangGui = false, hen = null;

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

// ---------- màn hình ----------
function hien(ten) {
  for (const s of document.querySelectorAll('.man')) s.classList.add('an');
  $('#m' + ten).classList.remove('an'); window.scrollTo(0, 0);
  $('#nutTk').classList.toggle('an', !(phien && phien.pham === 'du'));
  if (phien?.ten) $('#nutTk').textContent = phien.ten.replace(/\(.*?\)/g, '').trim().split(/\s+/).slice(-1)[0] + ' ▾';
  clearInterval(hen); hen = null;
  if (ten === 'Chinh') { taiDs(); hen = setInterval(() => !document.hidden && taiDs(true), 60000); }
  if (ten === 'Xem') hen = setInterval(() => !document.hidden && taiDs(true).then(() => dangXem && veXem(true)), 30000);
}
document.querySelectorAll('[data-ve]').forEach(b => b.onclick = () => { if (dangGui && !confirm('Đang gửi clip. Thoát sẽ dừng gửi. Thoát?')) return; hien('Chinh'); });
document.querySelectorAll('.hien-mk').forEach(b => b.onclick = () => { const i = $('#' + b.dataset.cho), an = i.type === 'password'; i.type = an ? 'text' : 'password'; b.textContent = an ? 'Ẩn' : 'Hiện'; });
$('#nutTk').onclick = () => { if (confirm(`${phien?.ten || ''}\nĐăng xuất khỏi xưởng?`)) thoat(); };

// ---------- đăng nhập / đổi mật khẩu ----------
$('#fDangNhap').onsubmit = async e => {
  e.preventDefault(); const nut = e.submitter || $('#fDangNhap .chinh'); nut.disabled = true; $('#loiDN').textContent = '';
  try {
    const j = await goi('dangNhap', { ma: $('#ma').value.trim(), mk: $('#mk').value });
    $('#mk').value = '';
    luuPhien({ token: j.token, ten: j.ten, ma: $('#ma').value.trim(), pham: j.canDoiMk ? 'doi' : 'du' });
    if (j.canDoiMk) { $('#chaoDoi').textContent = `Chào ${j.ten}! Lần đầu đăng nhập, bạn đặt mật khẩu riêng để không ai vào được tài khoản của bạn.`; hien('DoiMk'); }
    else vaoChinh();
  } catch (x) { $('#loiDN').textContent = x.message; } finally { nut.disabled = false; }
};
$('#fDoiMk').onsubmit = async e => {
  e.preventDefault(); $('#loiDoi').textContent = '';
  const a = $('#mk1').value, b = $('#mk2').value;
  if (a.length < 6) return $('#loiDoi').textContent = 'Mật khẩu cần ít nhất 6 ký tự';
  if (a !== b) return $('#loiDoi').textContent = 'Hai lần nhập chưa giống nhau';
  try { const j = await goi('doiMk', { mkMoi: a }); $('#mk1').value = $('#mk2').value = ''; luuPhien({ ...phien, token: j.token, ten: j.ten, pham: 'du' }); bao('Đã lưu mật khẩu riêng'); vaoChinh(); }
  catch (x) { $('#loiDoi').textContent = x.message; }
};
async function thoat(hetPhien = false) { if (!hetPhien) { try { await goi('thoat'); } catch { } } luuPhien(null); ds = []; hien('DangNhap'); }
function vaoChinh() { $('#chaoTen').textContent = `Chào ${phien.ten} 👋`; hien('Chinh'); }

// ---------- danh sách video ----------
async function taiDs(lang = false) {
  try { const j = await goi('danhSach'); ds = j.ds || []; veDs(); }
  catch (x) { if (!lang) $('#dsVideo').innerHTML = `<p class="loi">${esc(x.message)}</p>`; }
}
$('#lamMoi').onclick = () => { taiDs(); bao('Đã làm mới'); };
const anhNho = d => { const b = d.ban?.at(-1); return b?.id ? `<img src="https://drive.google.com/thumbnail?id=${b.id}&sz=w240" alt="" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'anh-trong',textContent:'🎬'}))">` : `<span class="anh-trong">${d.trangThai === 'xong' ? '🎬' : '⏳'}</span>`; };
function veDs() {
  const el = $('#dsVideo');
  if (!ds.length) { el.innerHTML = '<div class="trong">Chưa có video nào.<br>Bấm <b>＋ Gửi video gốc</b> để bắt đầu.</div>'; return; }
  el.innerHTML = ds.map((d, i) => { const [ten, mau] = TT[d.trangThai] || [d.trangThai, 'xam'], moi = d.chat?.length && d.chat.at(-1).ai === 'xuong';
    return `<button class="o-video" data-i="${i}" type="button">${anhNho(d)}<span class="ov-chu"><b>${esc(d.tieuDe || 'Video')}</b><small>${gio(d.luc)}${d.may ? ' · ' + esc(d.may) : ''}${d.ban?.length > 1 ? ` · ${d.ban.length} bản` : ''}</small></span><span class="tt ${mau}">${ten}</span>${moi ? '<span class="cham-moi" title="Xưởng vừa nhắn"></span>' : ''}</button>`; }).join('');
  el.querySelectorAll('.o-video').forEach(b => b.onclick = () => { dangXem = ds[+b.dataset.i].don; banChon = (ds[+b.dataset.i].ban?.length || 1) - 1; veXem(); hien('Xem'); });
}

// ---------- xem 1 video ----------
function veXem(lang = false) {
  const d = ds.find(x => x.don === dangXem); if (!d) return;
  const [ten, mau] = TT[d.trangThai] || [d.trangThai, 'xam'];
  $('#xTieuDe').textContent = d.tieuDe || 'Video'; $('#xTrangThai').textContent = ten; $('#xTrangThai').className = 'tt ' + mau;
  $('#xMoTa').textContent = GIAI[d.trangThai] || ''; $('#xGhiChu').textContent = d.ghiChu || '(không có ghi chú)';
  const ban = d.ban || []; banChon = Math.min(banChon, ban.length - 1);
  $('#xBan').classList.toggle('an', ban.length < 2);
  $('#xBan').innerHTML = ban.map((b, i) => `<button type="button" class="${i === banChon ? 'dang' : ''}" data-b="${i}">Bản ${i + 1}</button>`).join('');
  $('#xBan').querySelectorAll('button').forEach(b => b.onclick = () => { banChon = +b.dataset.b; veXem(); });
  const b = ban[banChon], coVideo = !!(b && (b.id || b.url));
  $('#xPhat').classList.toggle('an', !coVideo); $('#xNut').classList.toggle('an', !coVideo);
  if (coVideo && (!lang || $('#xPhat').dataset.k !== (b.id || b.url))) {
    $('#xPhat').dataset.k = b.id || b.url;
    $('#xPhat').innerHTML = b.id ? `<iframe src="https://drive.google.com/file/d/${b.id}/preview" allow="autoplay; fullscreen" allowfullscreen></iframe>` : `<video src="${esc(b.url)}" controls playsinline></video>`;
    $('#xTai').href = b.id ? `https://drive.google.com/uc?export=download&id=${b.id}` : b.url;
  }
  $('#xCap').classList.toggle('an', !d.caption); $('#xCap').textContent = d.caption || '';
  const chat = d.chat || [];
  $('#xChat').innerHTML = chat.length ? chat.map(m => `<div class="tin ${m.ai}"><span>${esc(m.nd)}</span><small>${m.ai === 'xuong' ? 'Xưởng · ' : ''}${gio(m.luc)}</small></div>`).join('') : '<p class="nho">Chưa có tin nhắn.</p>';
  if (!lang) $('#xChat').scrollTop = 1e9;
}
$('#xChep').onclick = async () => { const d = ds.find(x => x.don === dangXem); try { await navigator.clipboard.writeText(d?.caption || ''); bao('Đã chép caption — mở TikTok dán vào ô mô tả'); } catch { bao('Chưa chép được, hãy chạm giữ đoạn caption để chép'); } };
$('#fChat').onsubmit = async e => {
  e.preventDefault(); const nd = $('#xNhan').value.trim(); if (!nd) return; const nut = $('#fChat .chinh'); nut.disabled = true;
  try { await goi('nhan', { don: dangXem, noiDung: nd }); $('#xNhan').value = ''; await taiDs(true); veXem(); bao('Đã gửi tin cho xưởng'); }
  catch (x) { bao(x.message, 5000); } finally { nut.disabled = false; }
};

// ---------- gửi video gốc ----------
$('#nutGui').onclick = () => { tepChon = []; veTep(); $('#tieuDe').value = ''; $('#ghiChu').value = ''; $('#loiGui').textContent = ''; $('#tienGui').classList.add('an'); veMay(); hien('Gui'); };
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
// nén clip nặng (4K, bitrate cao) về 1080p (đặt 6 Mbps: bộ nén máy Mac ra ~12, điện thoại ~6–8) ngay trên máy → gửi nhanh, đỡ tốn data; clip đã nhẹ thì gửi nguyên
async function nen(file, baoTien) {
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
  if (dangGui || !tepChon.length) return; dangGui = true; veTep(); $('#loiGui').textContent = '';
  try { khoaMan = await navigator.wakeLock?.request('screen'); } catch { }
  const tieuDe = $('#tieuDe').value.trim() || (mayChon && mayChon !== 'Máy khác' ? `Video ${mayChon}` : 'Video mới');
  try {
    tien(0, 'Tạo đơn…');
    const { don } = await goi('taoDon', { tieuDe, ghiChu: $('#ghiChu').value.trim(), may: mayChon, soTep: tepChon.length });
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
    tien(1, '✓ Đã gửi xong! Xưởng sẽ dựng và trả video trong ngày.'); bao('Đã gửi video cho xưởng');
    tepChon = []; veTep(); setTimeout(() => { if (!dangGui) hien('Chinh'); }, 1800);
  } catch (x) { $('#loiGui').textContent = 'Gửi chưa được: ' + x.message + ' — kiểm tra mạng rồi bấm Gửi lại.'; }
  finally { dangGui = false; veTep(); try { await khoaMan?.release(); } catch { } }
};
window.addEventListener('beforeunload', e => { if (dangGui) { e.preventDefault(); e.returnValue = ''; } });

// ---------- khởi động ----------
if (!TRAM) { hien('DangNhap'); $('#loiDN').textContent = 'Xưởng chưa mở — chờ anh Lợi báo nhé.'; }
else if (phien?.pham === 'du') vaoChinh(); else if (phien?.pham === 'doi') hien('DoiMk'); else hien('DangNhap');
