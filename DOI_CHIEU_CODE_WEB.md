# Đối chiếu bộ dựng code ↔ web Xưởng Dựng Video (bản 0.10, 30/11/2026)

Nguồn đối chiếu: các bộ dựng `SepCua_Giong_May_v1/hieu_ung/dung_*.py` (K18 PRO, camera X10, 3 lý do X10, Thời tiết ColorOS 17, Edit AI…), sổ tay `HOC_CAPCUT.md` và các quy chuẩn anh Lợi đã dặn.
Web tự làm theo lời nói và theo hình, PG không phải bấm tay.

## Quy chuẩn bố cục
| Quy chuẩn | Web |
|---|---|
| Bố cục một vùng: chữ chỉ ở dải trống trên đầu (y ≥ 285 tới đỉnh tóc − 30) | ✅ |
| Mỗi lúc đúng 1 nhóm chữ | ✅ |
| Phụ đề dưới cằm (y≈1392), 1 dòng ≤ 640px | ✅ |
| Cảnh máy không chạy phụ đề, phụ đề chỉ ở cảnh người nói (chuẩn K18) | ✅ (góp ý "phụ đề cả cảnh máy" để bật lại) |
| Chữ không đè mặt, không đè máy | ✅ dò mặt + bố cục thẻ |
| Bố cục thẻ: cảnh máy vào khung bo góc nửa dưới, chữ dải trên | ✅ tự bật khi có thẻ thông số |
| Thông số kèm lợi ích (FABE) | ✅ "8,35mm · THÂN MÁY MỎNG → CẦM NẮM GỌN" |
| Hiệu ứng đúng chữ đang nói | ✅ mốc theo âm tiết |
| Mỗi 1,5–2,5 giây có một thứ mới | ✅ zoom cắt, cảnh chèn, thẻ, chuyển cảnh |
| Đổi kiểu giữa các video | ✅ "Dựng kiểu khác" đổi kiểu mở đầu + chuyển cảnh |

## Hiệu ứng
| Kỹ thuật (code / sổ tay) | Web |
|---|---|
| Chữ mở đầu chặn lướt + tiếng BÙM + pháo giấy | ✅ |
| Chữ Anton to nằm SAU LƯNG người (tách người) + viền phát sáng quanh người (#23, #24, P3) | ✅ |
| Zoom xuyên chữ mở màn (P5) | ✅ kiểu khác |
| Phụ đề hiện từng chữ nảy, chữ đang nói vàng, từ khoá khối vàng (#4, #5, #9) | ✅ |
| Nhãn tròn đầu mỗi ý (LÝ DO 1·2·3 / BƯỚC) | ✅ |
| Số khổng lồ quét ngang giữa các phần (#14) | ✅ |
| Số lớn phát sáng, chạy số, gạch chân + lắc (#2, #15) | ✅ |
| Khoanh vòng đúng ống kính khi nói camera | ✅ tự dò cụm camera trên hình |
| Lấp lánh khi hiện số / khoanh (#12), tim bay ở câu kêu gọi (#11) | ✅ |
| Đường tốc độ + tách màu RGB + zoom giật khi nói nhanh/mượt (#15) | ✅ |
| Chuyển cảnh mặt nạ tròn, sọc dọc (#19), mờ xuyên tâm (P6), quét sáng, trượt, chớp | ✅ |
| Đổi cỡ khung 100 / 115 / 130% trên một cú quay | ✅ |
| Cảnh máy đẩy vào chậm (Ken Burns), ảnh phóng vào xem chi tiết | ✅ |
| Ảnh chụp thật làm bằng chứng (ảnh ngang đặt giữa nền mờ) | ✅ web nhận ảnh JPG/PNG |
| Đồng hồ bấm giờ khi nói thời gian sạc | ✅ |
| Đen trắng + tối góc khi kể chuyện cũ | ✅ |
| Chia đôi màn hình khi so sánh | ✅ |
| Thẻ kết ô tìm kiếm tên kênh + follow (#17) | ✅ (đặt tên kênh trong ⚙) |
| Bộ tiếng: bùm, pop, vút, ding, chuông, tích (tự tạo, không bản quyền) (#18) | ✅ |

## Âm thanh và cắt
| Kỹ thuật | Web |
|---|---|
| Cắt lặng, cắt ừm/à, bỏ câu nói hỏng rồi nói lại | ✅ |
| Lọc ù, nén giọng, −14 LUFS | ✅ |
| Nhạc suốt video, nhỏ dưới giọng, to lên chỗ không nói | ✅ nhạc tự tạo; PG thêm được nhạc riêng |

## Chưa đưa vào web (lý do)
| Kỹ thuật | Lý do |
|---|---|
| 3D tay cầm máy bật khỏi khung (P4) | Cần tách riêng tay + máy, bộ tách người miễn phí không tách được máy |
| Sticker sản phẩm tách nền, búng tay hiện máy (#10, #16) | Cần tách nền vật thể |
| Thẻ nhịp cắt lát, slowmo nhoè, máy quay REC, dump ảnh theo nhịp (#20–#22, #25) | Kiểu vlog/trend, chưa hợp video PG; làm sau nếu cần |
| Ảnh in viền trắng rơi chồng | Chưa làm |
| EditPilot, LUT CapCut, nhạc thư viện anh | Tính năng CapCut / nhạc có bản quyền, không đưa lên web công khai được |
