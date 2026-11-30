// NỘI DUNG cho PG trong cổng xưởng: 20 video tháng 12 (kịch bản, câu mở, dàn ý, cảnh quay, caption), nhờ AI viết, cách quay, trước khi đăng.
// "Quay xong → Gửi cho xưởng" mở form gửi đã điền sẵn mã video + kịch bản → xưởng dựng đúng kịch bản, gắn mã #Vxx vào caption.
import { TUYEN, CHU_DE, loiNhac, TINH, TINH_MAC_DINH, yTuongTheoTinh, KE_HOACH, capYTuong } from './goiy.js';
import { MAY } from './may.js';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nho = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch { return ''; } };
const KHOA_TINH = { 'Huế': 'hue', 'Quảng Trị': 'qtri', 'Quảng Bình': 'qbinh' };
// trạng thái video đã gửi theo từng mã kịch bản (lấy video gửi gần nhất) · ngày của từng tuần tháng 12
const TT_KB = { dang_gui: ['Đang gửi', 'xam'], cho_dung: ['Chờ dựng', 'vang'], dang_dung: ['Đang dựng', 'xanh'], dang_sua: ['Đang sửa', 'tim'], xong: ['Có video', 'luc'], loi: ['Quay lại', 'do'] };
const NGAY_TUAN = { 'Tuần 1': '1–7/12', 'Tuần 2': '8–14/12', 'Tuần 3': '15–21/12', 'Tuần 4': '22–31/12' };
export const MEO_QUAY = [
  'Quay dọc, dùng camera sau, lau ống kính trước khi quay.',
  'Mỗi ý quay 1 clip ngắn 3–10 giây. Bấm quay là nói câu mở luôn — xưởng tự cắt chỗ lặng, chỗ vấp, câu nói lại.',
  'Đứng cách máy khoảng 1 mét, chừa khoảng trống trên đầu để xưởng đặt chữ không đè mặt.',
  'Nói rõ tên máy, tên cửa hàng để phụ đề ra đúng.',
  'Ánh sáng chiếu vào mặt; tránh đứng quay lưng ra cửa kính.',
  'Mỗi thao tác quay đủ 3 cỡ: xa (cả quầy) · vừa (người + máy) · gần (màn hình) — xưởng có cảnh để chèn cho video sinh động.',
  'Quầy ồn thì thu giọng riêng bằng ghi âm, gửi chung với clip.',
  'Không quay mặt khách, số điện thoại, phiếu, giá nội bộ.',
  'Gửi clip gốc, đừng tự cắt ghép hay chèn nhạc trước. Chọn đủ clip của 1 video rồi bấm Gửi một lần.',
];
export const KIEM_DANG = [
  'Xem hết video xưởng trả về; chỗ nào chưa ưng thì nhắn xưởng sửa trước khi đăng.',
  'Phụ đề đúng tên máy, tên cửa hàng; giá và khuyến mãi đã hỏi Sale.',
  'Video khuyến mãi: bật "Tiết lộ nội dung thương mại" → "Thương hiệu của bạn".',
  'Không có số điện thoại, Zalo trong video và caption.',
  'Dán caption xưởng gợi ý (đã có hashtag tỉnh không dấu và mã video #V01…#V20).',
  'Bật "Kiểm tra nội dung" khi đăng; đăng xong trả lời bình luận trong 2 giờ đầu.',
];
// tuần của tháng 12 → lọc "Tuần này"
export function tuanNay(d = new Date()) {
  if (d.getMonth() !== 11) return null; const n = d.getDate();
  return n <= 7 ? 'Tuần 1' : n <= 14 ? 'Tuần 2' : n <= 21 ? 'Tuần 3' : 'Tuần 4';
}
export const tinhPG = tinhTen => { const k = nho('xd_tinh'); return TINH[k] ? k : KHOA_TINH[tinhTen] || TINH_MAC_DINH; };
const ma = y => (y.ma || '').toUpperCase();

// daGui(): Set mã #Vxx đã gửi (từ tên video của PG) · guiTheo(y): mở form gửi điền sẵn · tinhTen: tỉnh của PG
export function ganNoiDung({ daGui, guiTheo, tinhTen, videoTheoMa = () => new Map(), moVideo = () => { } }) {
  let tab = 'y', loc = tuanNay() || 'Tất cả', yAI = 0;
  const tinh = () => tinhPG(tinhTen()), yt = () => yTuongTheoTinh(tinh());
  const tagGoc = () => `#oppo ${TINH[tinh()].tag}`;
  const caps = y => capYTuong(y, tagGoc(), { '[cửa hàng]': nho('xd_gy_shop'), '[tên]': nho('xd_gy_ten') });
  const nd = $('#gyNoiDung');
  document.querySelectorAll('[data-gy]').forEach(b => b.onclick = () => ve(b.dataset.gy));
  function veTinh() {
    $('#gyTinh').innerHTML = Object.entries(TINH).map(([k, t]) => `<button type="button" data-tinh="${k}" class="${k === tinh() ? 'dang' : ''}">${k === tinh() ? '📍 ' : ''}${esc(t.ten)}</button>`).join('');
    document.querySelectorAll('[data-tinh]').forEach(b => b.onclick = () => { nho('xd_tinh', b.dataset.tinh); veTinh(); ve(tab); });
  }
  function ve(t = tab) {
    tab = t; veTinh(); document.querySelectorAll('[data-gy]').forEach(b => b.classList.toggle('dang', b.dataset.gy === t));
    if (t === 'y') veYTuong(); else if (t === 'ai') veAI(); else if (t === 'quay') veDs('Quay sao cho xưởng dựng đẹp', MEO_QUAY); else veDs('Kiểm 1 lượt trước khi bấm Đăng', KIEM_DANG);
  }
  function veYTuong() {
    const gui = daGui(), vd = videoTheoMa(), tn = tuanNay(), tat = yt().map((y, i) => ({ y, i }));
    const soDa = l => l.filter(({ y }) => gui.has(ma(y))).length, tong = soDa(tat);
    const theTuan = t => tat.filter(({ y }) => y.tuan === t);
    const the = ({ y, i }) => {
      const v = vd.get(ma(y)), [tt, mau] = v ? (TT_KB[v.tt] || ['Đã gửi', 'vang']) : ['Chưa quay', 'xam'];
      return `<details class="gy-y${v ? ' da-gui' : ''}"><summary><span class="gy-so">${esc((y.ma || '').replace('#', '') || y.so || i + 1)}</span><span class="gy-ten"><b>${esc(y.ten)}</b><small><span class="tt ${mau}">${tt}</span>${y.loai ? esc(y.loai) + ' · ' : ''}${esc(y.giay)} giây</small></span></summary>
        <div class="gy-nd">${v ? `<button type="button" class="phu rong gy-xem" data-xem="${esc(v.don)}">${v.tt === 'xong' ? '▶ Xem video xưởng đã dựng' : '👀 Xem video bạn đã gửi'}</button>` : ''}<div class="nho">${esc(y.muc)}</div>${y.ma ? `<div class="ma-dang">🏷 Đăng kèm <b>${esc(TINH[tinh()].tag)} ${esc(y.ma)}</b></div>` : ''}
        <div class="mo">🎬 Câu mở: “${esc(y.mo)}”</div>
        <b>Dàn ý (nói theo ý mình, không cần thuộc lòng)</b><ol>${y.dan.map(d => `<li>${esc(d)}</li>`).join('')}</ol>
        <b>Cảnh quay</b><div>${esc(y.canh)}</div>
        <b>Câu mời cuối video</b><div>${esc(y.moi)}</div>
        <div class="luu">⚠ ${esc(y.luu)}</div>
        <b>Caption gợi ý</b>${caps(y).map((c, k) => `<div class="gy-cap"><span>${esc(c)}</span><button type="button" class="phu" data-cap="${i}:${k}">📋 Chép</button></div>`).join('')}
        <button type="button" class="chinh" data-gui="${i}">🎬 Quay xong → Gửi cho xưởng</button><button type="button" class="phu rong" data-ai="${i}">✍️ Nhờ AI viết kịch bản chi tiết</button></div></details>`;
    };
    nd.innerHTML = `<div class="gy-tien"><div class="gt-dau"><b>Đã gửi xưởng</b><span><b>${tong}</b>/20 video</span></div><div class="gt-thanh"><i style="width:${tong * 5}%"></i></div>
      <small>📅 ${esc(KE_HOACH.nhip)}<br>🏷 Mỗi video đăng kèm <b>${esc(TINH[tinh()].tag)}</b> + mã video (#V01…#V20) ${esc(KE_HOACH.ma)}</small></div>
      <div class="gy-tuan">${TUYEN.map(t => { const l = t === 'Tất cả' ? tat : theTuan(t); return `<button type="button" data-loc="${esc(t)}" class="${t === loc ? 'dang' : ''}${t === tn ? ' nay' : ''}"><b>${esc(t)}</b><small>${soDa(l)}/${l.length}${t === tn ? ' · nay' : ''}</small></button>`; }).join('')}</div>
      <div class="gy-ds">${loc === 'Tất cả' ? TUYEN.slice(1).map(t => `<h4 class="gy-nhom">${esc(t)}${t === tn ? ' · tuần này' : ''} <small>${NGAY_TUAN[t]} · đã gửi ${soDa(theTuan(t))}/${theTuan(t).length}</small></h4>` + theTuan(t).map(the).join('')).join('') : tat.filter(({ y }) => y.tuan === loc).map(the).join('')}</div>`;
    nd.querySelectorAll('[data-loc]').forEach(b => b.onclick = () => { loc = b.dataset.loc; veYTuong(); });
    nd.querySelectorAll('[data-gui]').forEach(b => b.onclick = () => guiTheo(yt()[+b.dataset.gui]));
    nd.querySelectorAll('[data-xem]').forEach(b => b.onclick = () => moVideo(b.dataset.xem));
    nd.querySelectorAll('[data-ai]').forEach(b => b.onclick = () => { yAI = +b.dataset.ai; ve('ai'); });
    nd.querySelectorAll('[data-cap]').forEach(b => b.onclick = async () => { const [i, k] = b.dataset.cap.split(':').map(Number); try { await navigator.clipboard.writeText(caps(yt()[i])[k]); b.textContent = '✓ Đã chép'; } catch { b.textContent = 'Chưa chép được'; } setTimeout(() => b.textContent = '📋 Chép', 1800); });
  }
  function veAI() {
    nd.innerHTML = `<p class="mo">Điền vài ô → <b>Chép lời nhắc</b> → dán vào ChatGPT hoặc Gemini để nhận kịch bản chi tiết. Không điền thông tin khách hàng. Thông số tự kiểm trên máy, giá và khuyến mãi hỏi Sale.</p>
      <div class="gy-form">
        <label>Tên bạn<input id="gyTen" value="${esc(nho('xd_gy_ten'))}" placeholder="vd: Lan"></label>
        <label>Cửa hàng (${esc(TINH[tinh()].ten)})<input id="gyShop" value="${esc(nho('xd_gy_shop'))}" placeholder="vd: OPPO Hùng Vương"></label>
        <label>Chủ đề kênh<select id="gyChuDe">${CHU_DE.map(c => `<option ${c === nho('xd_gy_chude') ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
        <label>Video muốn làm<select id="gyY">${yt().map((y, i) => `<option value="${i}" ${i === yAI ? 'selected' : ''}>${esc(y.ma || i + 1)} ${esc(y.ten)}</option>`).join('')}</select></label>
        <label>Máy dùng để demo<select id="gyMay">${[...MAY.map(m => m.ten), 'Máy khác'].map(m => `<option ${m === nho('xd_gy_may') ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></label>
      </div>
      <textarea id="gyNhac" rows="7" readonly></textarea>
      <button type="button" class="chinh" id="gyChep">📋 Chép lời nhắc</button>
      <div class="hang-nut"><button type="button" class="phu" id="gyMoGPT">Mở ChatGPT ↗</button><button type="button" class="phu" id="gyMoGem">Mở Gemini ↗</button></div>
      <p id="gyDaChep" class="nho"></p>
      <p class="nho">Nhận kịch bản xong: đọc to 1 lượt, câu khó nói thì sửa theo cách nói của mình; chỗ ghi [CẦN KIỂM] thì kiểm trên máy hoặc hỏi Sale; quay theo danh sách cảnh rồi gửi cho xưởng.</p>`;
    const cap = () => {
      const may = $('#gyMay').value; nho('xd_gy_ten', $('#gyTen').value.trim()); nho('xd_gy_shop', $('#gyShop').value.trim()); nho('xd_gy_chude', $('#gyChuDe').value); nho('xd_gy_may', may);
      $('#gyNhac').value = loiNhac({ ten: $('#gyTen').value.trim() || '[tên bạn]', shop: $('#gyShop').value.trim() || '[cửa hàng]', tinh: tinh(), chuDe: $('#gyChuDe').value, y: yt()[+$('#gyY').value], may: may === 'Máy khác' ? '[máy demo]' : 'OPPO ' + may });
    };
    nd.querySelectorAll('input,select').forEach(e => { e.oninput = cap; e.onchange = cap; }); cap();
    const moAI = (url, bao) => { navigator.clipboard?.writeText($('#gyNhac').value).catch(() => { }); window.open(url, '_blank', 'noopener'); $('#gyDaChep').textContent = bao; };
    $('#gyMoGPT').onclick = () => moAI('https://chatgpt.com/?q=' + encodeURIComponent($('#gyNhac').value), '✓ Đã mở ChatGPT với lời nhắc điền sẵn (cũng đã chép; ô chat trống thì dán vào).');
    $('#gyMoGem').onclick = () => moAI('https://gemini.google.com/app', '✓ Đã chép lời nhắc — vào Gemini, nhấn giữ ô chat → Dán.');
    $('#gyChep').onclick = async () => { try { await navigator.clipboard.writeText($('#gyNhac').value); $('#gyDaChep').textContent = '✓ Đã chép — dán vào ChatGPT hoặc Gemini.'; } catch { $('#gyNhac').select(); document.execCommand('copy'); $('#gyDaChep').textContent = '✓ Đã chép.'; } };
  }
  function veDs(tieuDe, ds) { nd.innerHTML = `<h3>${esc(tieuDe)}</h3><ul class="gy-ul">${ds.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`; }
  return { mo: (t = 'y') => ve(t), yt, tinh };
}
