// Giao diện GỢI Ý NỘI DUNG: ý tưởng video (lọc theo tuyến), ghép lời nhắc AI, mẹo quay, kiểm trước khi đăng.
// "Dùng ý tưởng này" → điền chữ cho video không nói + nhắc câu mở/dàn ý ngay ở phần chọn video.
import { TUYEN, CHU_DE, MEO_QUAY, KIEM_DANG, loiNhac, KHU_VUC, capYTuong, TINH, TINH_MAC_DINH, yTuongTheoTinh, KE_HOACH } from './goiy.js';
import { MAY } from './may.js';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nho = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch { return ''; } };
// tỉnh đang chọn (Huế / Quảng Trị / Quảng Bình) — dùng chung cho gợi ý, lời nhắc, caption, hashtag
export const tinhDangChon = () => TINH[nho('xd_tinh')] ? nho('xd_tinh') : TINH_MAC_DINH;
export const yTuongNay = () => yTuongTheoTinh(tinhDangChon());

export function ganGoiY({ dungYTuong, layCuaHang, layTag, doiTinh }) {
  let Y_TUONG = yTuongNay();
  const veTinh = () => { $('#gyTinh').innerHTML = Object.entries(TINH).map(([k, t]) => `<button data-tinh="${k}" class="${k === tinhDangChon() ? 'dang' : ''}">📍 ${esc(t.ten)}</button>`).join(''); document.querySelectorAll('[data-tinh]').forEach(b => b.onclick = () => { nho('xd_tinh', b.dataset.tinh); Y_TUONG = yTuongNay(); doiTinh?.(b.dataset.tinh); veTinh(); veTab(tab); }); };   // đổi hashtag trước rồi mới vẽ lại caption
  const caps = y => capYTuong(y, layTag(), { '[cửa hàng]': layCuaHang() || nho('xd_gy_shop'), '[tên]': nho('xd_gy_ten') });
  const khu = $('#khuGoiY'), nd = $('#gyNoiDung'); let tab = 'y', loc = 'Tất cả', yAI = 0;
  const mo = (t = tab) => { khu.classList.remove('an'); veTab(t); khu.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  $('#nutGoiY').onclick = () => khu.classList.contains('an') ? mo() : khu.classList.add('an');
  $('#moGoiY2').onclick = () => mo('y');
  $('#dongGoiY').onclick = () => khu.classList.add('an');
  document.querySelectorAll('[data-gy]').forEach(b => b.onclick = () => veTab(b.dataset.gy));
  veTinh();

  function veTab(t) {
    tab = t; document.querySelectorAll('[data-gy]').forEach(b => b.classList.toggle('dang', b.dataset.gy === t));
    if (t === 'y') veYTuong(); else if (t === 'ai') veAI(); else if (t === 'quay') veDs('Quay sao cho web dựng đẹp', MEO_QUAY); else veDs('Kiểm 1 lượt trước khi bấm Đăng', KIEM_DANG);
  }
  function veYTuong() {
    const ds = Y_TUONG.map((y, i) => ({ y, i })).filter(({ y }) => loc === 'Tất cả' || y.tuyen === loc);
    const tagT = TINH[tinhDangChon()].tag;
    nd.innerHTML = `<div class="gy-kh"><span>📅 ${esc(KE_HOACH.nhip)}</span><span>🏷 Đăng kèm <b>${esc(tagT)} #V01…#V20</b> ${esc(KE_HOACH.ma)}</span></div>
      <div class="gy-loc">${TUYEN.map(t => `<button data-loc="${esc(t)}" class="${t === loc ? 'dang' : ''}">${esc(t)}</button>`).join('')}</div>
      <div class="gy-ds">${ds.map(({ y, i }) => `<details class="gy-y"><summary><span class="gy-so">${y.so || i + 1}</span><span class="gy-ten"><b>${esc(y.ten)}</b><small>${esc(y.tuan || y.tuyen)}${y.loai ? ' · ' + esc(y.loai) : ''} · ${esc(y.giay)} giây</small></span></summary>
        <div class="gy-nd"><div class="nho">${esc(y.muc)}</div>${y.ma ? `<div class="ma-dang">🏷 Đăng kèm <b>${esc(tagT)} ${esc(y.ma)}</b></div>` : ''}
        <div class="mo">🎬 Câu mở: “${esc(y.mo)}”</div>
        <b>Dàn ý</b><ol>${y.dan.map(d => `<li>${esc(d)}</li>`).join('')}</ol>
        <b>Cảnh quay</b><div>${esc(y.canh)}</div>
        <b>Câu mời</b><div>${esc(y.moi)}</div>
        <div class="luu">⚠ ${esc(y.luu)}</div>
        <b>Caption gợi ý</b>${caps(y).map((c, k) => `<div class="gy-cap"><span>${esc(c)}</span><button class="phu-btn" data-cap="${i}:${k}">📋 Chép</button></div>`).join('')}
        <div class="hang"><button class="chinh" data-dung="${i}">✅ Dùng ý tưởng này</button><button class="phu-btn" data-ai="${i}">✍️ Nhờ AI viết kịch bản</button></div></div></details>`).join('')}</div>`;
    nd.querySelectorAll('[data-loc]').forEach(b => b.onclick = () => { loc = b.dataset.loc; veYTuong(); });
    nd.querySelectorAll('[data-dung]').forEach(b => b.onclick = () => { khu.classList.add('an'); dungYTuong(Y_TUONG[+b.dataset.dung], +b.dataset.dung); });
    nd.querySelectorAll('[data-ai]').forEach(b => b.onclick = () => { yAI = +b.dataset.ai; veTab('ai'); });
    nd.querySelectorAll('[data-cap]').forEach(b => b.onclick = async () => { const [i, k] = b.dataset.cap.split(':').map(Number); try { await navigator.clipboard.writeText(caps(Y_TUONG[i])[k]); b.textContent = '✓ Đã chép'; } catch { b.textContent = 'Chép không được'; } setTimeout(() => b.textContent = '📋 Chép', 1800); });
  }
  function veAI() {
    const shop = nho('xd_gy_shop') || layCuaHang() || '';
    nd.innerHTML = `<div class="nho">Điền vài ô → <b>Chép lời nhắc</b> → dán vào ChatGPT hoặc Gemini để nhận kịch bản. Không điền thông tin khách hàng. AI chỉ giúp chuẩn bị: thông số tự kiểm trên máy, giá và khuyến mãi hỏi Sale.</div>
      <div class="gy-form">
        <label>Tên bạn<input id="gyTen" value="${esc(nho('xd_gy_ten'))}" placeholder="vd: Lan"></label>
        <label>Cửa hàng (${esc(TINH[tinhDangChon()].ten)})<input id="gyShop" value="${esc(shop)}" placeholder="vd: OPPO Hùng Vương"></label>
        <label>Chủ đề kênh<select id="gyChuDe">${CHU_DE.map(c => `<option ${c === nho('xd_gy_chude') ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
        <label>Video muốn làm<select id="gyY">${Y_TUONG.map((y, i) => `<option value="${i}" ${i === yAI ? 'selected' : ''}>${i + 1}. ${esc(y.ten)}</option>`).join('')}</select></label>
        <label>Máy dùng để demo<select id="gyMay">${[...MAY.map(m => m.ten), 'Máy khác'].map(m => `<option ${m === nho('xd_gy_may') ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></label>
      </div>
      <textarea id="gyNhac" readonly></textarea>
      <div class="hang"><button class="chinh" id="gyChep">📋 Chép lời nhắc</button><button class="nut-lk" id="gyMoGPT">Mở ChatGPT (điền sẵn) ↗</button><button class="nut-lk" id="gyMoGem">Mở Gemini ↗</button><span id="gyDaChep" class="ok"></span></div>
      <div class="nho">Nhận kịch bản xong: đọc to 1 lượt, câu khó nói thì sửa theo cách nói của mình; chỗ AI ghi [CẦN KIỂM] thì kiểm trên máy hoặc hỏi Sale; quay theo danh sách cảnh rồi thả video vào đây.</div>`;
    const cap = () => {
      const may = $('#gyMay').value;
      nho('xd_gy_ten', $('#gyTen').value.trim()); nho('xd_gy_shop', $('#gyShop').value.trim()); nho('xd_gy_chude', $('#gyChuDe').value); nho('xd_gy_may', may);
      $('#gyNhac').value = loiNhac({ ten: $('#gyTen').value.trim() || '[tên bạn]', shop: $('#gyShop').value.trim() || '[cửa hàng]', tinh: tinhDangChon(), chuDe: $('#gyChuDe').value, y: Y_TUONG[+$('#gyY').value], may: may === 'Máy khác' ? '[máy demo]' : 'OPPO ' + may });
    };
    nd.querySelectorAll('input,select').forEach(e => { e.oninput = cap; e.onchange = cap; }); cap();
    // mở ChatGPT / Gemini: tự chép lời nhắc trước (ChatGPT nhận lời nhắc qua đường link ?q= nên điền sẵn luôn)
    const moAI = (url, bao) => { navigator.clipboard?.writeText($('#gyNhac').value).catch(() => {}); window.open(url, '_blank', 'noopener'); $('#gyDaChep').textContent = bao; };
    $('#gyMoGPT').onclick = () => moAI('https://chatgpt.com/?q=' + encodeURIComponent($('#gyNhac').value), '✓ Đã mở ChatGPT với lời nhắc điền sẵn (cũng đã chép, nếu ô chat trống thì dán vào)');
    $('#gyMoGem').onclick = () => moAI('https://gemini.google.com/app', '✓ Đã chép lời nhắc — vào Gemini nhấn giữ ô chat → Dán');
    $('#gyChep').onclick = async () => { try { await navigator.clipboard.writeText($('#gyNhac').value); $('#gyDaChep').textContent = '✓ Đã chép — dán vào ChatGPT hoặc Gemini'; } catch { $('#gyNhac').select(); document.execCommand('copy'); $('#gyDaChep').textContent = '✓ Đã chép'; } };
  }
  function veDs(tieuDe, ds) { nd.innerHTML = `<h3>${esc(tieuDe)}</h3><ul class="gy-ul">${ds.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; }
}
