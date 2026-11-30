// Địa chỉ TRẠM (Apps Script trong tài khoản Google của anh Lợi): kiểm đăng nhập, nhận clip, lưu chat, trả video.
// Điền sau khi anh bấm Deploy (dạng https://script.google.com/macros/s/…/exec).
export const TRAM = 'https://script.google.com/macros/s/AKfycbzpM-MAVIWJejYsXwyNB1077RnPqBp4F66XfJuQdX_HxmzP-jvhl5y0Xf-zsQy3nv0i/exec';
// thử trên máy: ?tram=http://127.0.0.1:8771 — CHỈ nhận địa chỉ trên chính máy này (link lạ không thể lừa PG gửi mật khẩu đi nơi khác)
export function diaChiTram() {
  const q = new URLSearchParams(location.search).get('tram');
  if (q && /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(q) && /^(127\.0\.0\.1|localhost)$/.test(location.hostname)) return q.replace(/\/$/, '');
  return TRAM;
}
