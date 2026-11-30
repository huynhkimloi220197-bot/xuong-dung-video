// DANH SÁCH MÁY cho PG chạm chọn (1 lần) — dùng để: nhãn máy, chữ mở đầu, hashtag, sửa tên máy bộ nghe nghe sai.
// Chỉ ghi tên + hashtag (đã dùng trên kênh). KHÔNG ghi thông số ở đây khi chưa có nguồn kiểm chứng.
export const MAY = [
  { ten: 'Find X10', tag: ['#oppofindx10', '#VNOPPOFINDX10SERIES'], hoi: /find ?x ?10/i },
  { ten: 'Find X9', tag: ['#oppofindx9'], hoi: /find ?x ?9/i },
  { ten: 'Reno16', tag: ['#reno16'], hoi: /reno ?16/i },
  { ten: 'A7 Pro', tag: ['#oppoa7pro'], hoi: /a7 ?pro/i },
];
export const timMayDaChon = ten => MAY.find(m => m.ten === ten) || null;
