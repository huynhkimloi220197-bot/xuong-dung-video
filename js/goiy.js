// GỢI Ý NỘI DUNG cho PG: ý tưởng video (câu mở, dàn ý, cảnh quay, câu mời), ghép lời nhắc để dán vào ChatGPT/Gemini,
// mẹo quay để web dựng đẹp, kiểm trước khi đăng. Viết cho PG KHU VỰC HUẾ; không ghi thông số/giá cụ thể
// (giá và khuyến mãi luôn hỏi Sale). Sửa danh sách ở mảng Y_TUONG bên dưới.
export const KHU_VUC = { ten: 'Huế', tag: '#OPPOHuế' };
export const CHU_DE = ['Mẹo dùng điện thoại hằng ngày', 'Chụp ảnh đẹp bằng điện thoại', 'Chọn máy theo nhu cầu', 'Chọn máy và hướng dẫn cho bố mẹ'];
export const TUYEN = ['Tất cả', 'Con người', 'Mẹo dùng máy', 'Chụp ảnh', 'Tư vấn chọn máy', 'Cửa hàng & ưu đãi'];

// mo = câu mở 3 giây đầu · dan = dàn ý · canh = cảnh quay · moi = câu mời bình luận · chu = chữ trên video nếu không nói (dòng đầu = chữ mở đầu)
export const Y_TUONG = [
  { tuyen: 'Con người', ten: 'Ra mắt kênh: mình là ai, ở cửa hàng nào', muc: 'Khách biết bạn là người thật, tư vấn ở đâu, kênh sẽ đăng gì.',
    mo: 'Mình là [tên], tư vấn OPPO ở [cửa hàng], Huế. Ngày nào cũng cầm cả chục chiếc máy — kênh này mình chia sẻ mẹo dùng máy thật.',
    dan: ['Tên + tư vấn OPPO tại [cửa hàng], Huế', 'Kênh sẽ đăng: mẹo dùng máy, chụp ảnh, tư vấn chọn máy', 'Hẹn video sau sẽ làm chủ đề gì'],
    canh: '1 cảnh tại quầy, máy ngang tầm mắt, lấy từ ngực trở lên, ánh sáng chiếu vào mặt.', moi: 'Bạn muốn mình làm video về chủ đề gì? Comment nhé!',
    giay: '30–45', luu: 'Video ghim đầu kênh. Chưa giới thiệu máy, không nói giá.', chu: ['XIN CHÀO, MÌNH LÀ PG OPPO Ở HUẾ', 'Ngày nào cũng cầm cả chục chiếc máy', 'Kênh chia sẻ mẹo dùng máy thật', 'Bạn muốn xem chủ đề gì?'] },
  { tuyen: 'Con người', ten: 'Một ca làm ở cửa hàng điện thoại tại Huế', muc: 'Người xem thấy công việc thật ở cửa hàng, nhớ mặt bạn.',
    mo: 'Làm tư vấn điện thoại ở Huế một ngày thì làm những gì? Theo mình một ca nha.',
    dan: ['Đầu ca: mở quầy, lau và sạc máy trưng bày', 'Trong ca: cho khách thử máy (quay lưng khách)', 'Cuối ca: ghi lại câu khách hỏi để làm video'],
    canh: '4–5 cảnh ngắn 2–3 giây: mở quầy, lau máy, tay khách cầm máy, ghi sổ.', moi: 'Bạn muốn xem phần nào kỹ hơn? Comment nhé.',
    giay: '20–35', luu: 'Không quay mặt khách, phiếu, giá niêm yết.', chu: ['MỘT CA LÀM CỦA PG Ở HUẾ', 'Đầu ca: chuẩn bị máy trưng bày', 'Trong ca: cho khách thử máy', 'Cuối ca: ghi lại câu khách hỏi'] },
  { tuyen: 'Mẹo dùng máy', ten: '3 việc nên làm ngay khi mua máy mới', muc: 'Khách mới mua dùng máy an toàn, đỡ mất dữ liệu.',
    mo: 'Vừa mua máy mới thì làm ngay 3 việc này, nhiều người bỏ qua lắm.',
    dan: ['Cập nhật phần mềm mới nhất', 'Cài vân tay / khuôn mặt để mở máy', 'Bật sao lưu ảnh và danh bạ'],
    canh: 'Quay gần màn hình từng bước, mỗi bước 3–5 giây; mở đầu cảnh cầm máy mới.', moi: 'Bạn đã làm đủ 3 việc này chưa? 👇',
    giay: '25–40', luu: 'Làm thật trên máy trước khi quay để đúng tên mục cài đặt.', chu: ['MUA MÁY MỚI LÀM NGAY 3 VIỆC NÀY', 'Cập nhật phần mềm', 'Cài vân tay / khuôn mặt', 'Bật sao lưu ảnh, danh bạ'] },
  { tuyen: 'Mẹo dùng máy', ten: 'Chuyển dữ liệu từ máy cũ sang máy mới', muc: 'Gỡ nỗi lo lớn nhất khi đổi máy.',
    mo: 'Đổi máy mới mà sợ mất ảnh, mất Zalo? Làm vậy là chuyển hết.',
    dan: ['Mở ứng dụng chuyển dữ liệu (Clone Phone) trên 2 máy', 'Quét mã để nối 2 máy', 'Chọn ảnh, danh bạ, ứng dụng rồi bắt đầu'],
    canh: '2 máy đặt cạnh nhau, quay gần màn hình; cảnh cuối máy mới đã có ảnh.', moi: 'Bạn chuyển dữ liệu lần trước có gặp khó gì không?',
    giay: '30–45', luu: 'Không quay ảnh riêng tư, tin nhắn trong máy.', chu: ['ĐỔI MÁY KHÔNG SỢ MẤT DỮ LIỆU', 'Mở Clone Phone trên 2 máy', 'Quét mã để nối 2 máy', 'Chọn dữ liệu rồi bắt đầu'] },
  { tuyen: 'Mẹo dùng máy', ten: 'Pin dùng được lâu hơn: 3 thói quen', muc: 'Mẹo ai cũng cần, dễ có bình luận.',
    mo: 'Máy hết pin nhanh? Có thể do 3 thói quen này.',
    dan: ['Xem ứng dụng nào hao pin nhất trong Cài đặt → Pin', 'Giảm độ sáng / bật chế độ tối khi cần', 'Bật chế độ tiết kiệm pin khi ra ngoài lâu'],
    canh: 'Quay gần màn hình phần Pin; xen cảnh tay cầm máy ngoài trời.', moi: 'Máy bạn thường dùng được mấy tiếng? Comment nhé.',
    giay: '25–40', luu: 'Không hứa số giờ pin cụ thể nếu chưa đo.', chu: ['MÁY HẾT PIN NHANH?', 'Xem ứng dụng nào hao pin nhất', 'Giảm độ sáng màn hình', 'Bật tiết kiệm pin khi đi xa'] },
  { tuyen: 'Chụp ảnh', ten: 'Chụp áo dài ở Đại Nội đẹp hơn', muc: 'Khách thấy được việc máy làm tốt, muốn ra thử — đúng chất Huế.',
    mo: 'Mặc áo dài vô Đại Nội mà ảnh chưa ưng? Thử 3 bước này.',
    dan: ['Mở chế độ Chân dung', 'Chạm vào mắt để lấy nét', 'Đứng cách tường, cổng phía sau một khoảng; chụp lúc nắng dịu'],
    canh: 'Cảnh xa (người mặc áo dài + cổng/tường thành), cảnh gần màn hình máy, cảnh ảnh kết quả.', moi: 'Bạn thích chụp áo dài ở đâu nhất ở Huế?',
    giay: '20–35', luu: 'Ảnh kết quả để nguyên ảnh gốc, không thêm bộ lọc. Chụp người phải xin phép.', chu: ['CHỤP ÁO DÀI Ở ĐẠI NỘI', 'Mở chế độ Chân dung', 'Chạm vào mắt để lấy nét', 'Đứng xa tường, cổng phía sau'] },
  { tuyen: 'Chụp ảnh', ten: 'Chụp bún bò, cơm hến để bán online', muc: 'Hợp với quán ăn và người bán hàng online ở Huế — nhóm khách rất đông.',
    mo: 'Bán bún bò, cơm hến online mà ảnh tối, ảnh mờ? Chụp lại theo cách này.',
    dan: ['Đặt sản phẩm gần cửa sổ, ánh sáng tự nhiên', 'Chụp góc nghiêng khoảng 45 độ', 'Chạm lấy nét vào sản phẩm, giữ máy thật chắc'],
    canh: 'Cảnh đặt sản phẩm, cảnh máy chụp, ảnh trước/sau.', moi: 'Bạn đang bán gì? Comment để mình gợi ý cách chụp.',
    giay: '20–35', luu: 'Dùng sản phẩm của mình, không lấy ảnh người khác.', chu: ['CHỤP BÚN BÒ ĐỂ BÁN ONLINE', 'Đặt gần cửa sổ có ánh sáng', 'Chụp góc nghiêng 45 độ', 'Chạm lấy nét vào sản phẩm'] },
  { tuyen: 'Chụp ảnh', ten: 'Chụp đêm cầu Trường Tiền', muc: 'Cho khách thấy kết quả thật, không phải ảnh quảng cáo.',
    mo: 'Cầu Trường Tiền về đêm chụp bằng điện thoại có rõ không? Thử luôn nè.',
    dan: ['Ra bờ sông Hương, bật chế độ chụp đêm', 'Giữ máy yên vài giây khi chụp', 'Cho xem ảnh gốc ngay trên máy'],
    canh: 'Cảnh cầu lên đèn, cảnh bấm chụp, cảnh ảnh kết quả phóng to.', moi: 'Bạn muốn mình thử chụp chỗ nào ở Huế nữa?',
    giay: '20–30', luu: 'Không so sánh chê máy khác; ảnh gốc, không chỉnh.', chu: ['CHỤP ĐÊM CẦU TRƯỜNG TIỀN', 'Bật chế độ chụp đêm', 'Giữ máy yên vài giây', 'Ảnh gốc, không chỉnh'] },
  { tuyen: 'Tư vấn chọn máy', ten: 'Câu khách hỏi nhiều nhất tuần này', muc: 'Trả lời đúng điều khách đang thắc mắc — dễ được tìm kiếm.',
    mo: 'Tuần này khách hỏi mình câu này nhiều nhất: [câu hỏi].',
    dan: ['Nêu câu hỏi', 'Trả lời ngắn, dễ hiểu', 'Làm thử trên máy nếu được'],
    canh: '1 cảnh nói tại quầy + 1–2 cảnh gần màn hình minh hoạ.', moi: 'Bạn còn thắc mắc gì? Comment, mình làm video trả lời.',
    giay: '20–40', luu: 'Thông số, giá phải kiểm hoặc hỏi Sale trước khi nói.', chu: ['KHÁCH HỎI NHIỀU NHẤT TUẦN NÀY', '[Câu hỏi]', '[Trả lời ngắn]', 'Bạn còn thắc mắc gì?'] },
  { tuyen: 'Tư vấn chọn máy', ten: 'Sinh viên Huế chọn máy theo việc dùng nhiều nhất', muc: 'Huế đông sinh viên — giúp các bạn tự biết mình cần gì trước khi ra cửa hàng.',
    mo: 'Sinh viên chọn máy đừng hỏi máy nào tốt nhất — hỏi bạn dùng máy để làm gì nhiều nhất.',
    dan: ['Hay chụp ảnh: thử camera trước', 'Hay xem phim, lướt mạng: để ý màn hình và pin', 'Hay chơi game: thử chơi một ván ngay tại quầy'],
    canh: '3 cảnh ngắn minh hoạ 3 nhu cầu, cảnh cuối mời ra thử máy.', moi: 'Bạn dùng điện thoại nhiều nhất để làm gì?',
    giay: '25–40', luu: 'Không nêu giá, không so sánh hãng khác.', chu: ['SINH VIÊN CHỌN MÁY THẾ NÀO?', 'Hay chụp ảnh: thử camera trước', 'Xem phim nhiều: để ý màn hình, pin', 'Chơi game: thử một ván tại quầy'] },
  { tuyen: 'Tư vấn chọn máy', ten: 'Chọn máy cho bố mẹ: thử cùng bố mẹ', muc: 'Chạm cảm xúc gia đình, khách hay mua làm quà.',
    mo: 'Mua máy cho bố mẹ thì nhớ thử cùng bố mẹ mấy điều này.',
    dan: ['Chữ to, dễ đọc: bật chế độ đơn giản', 'Gọi video cho con cháu dễ không', 'Cầm có vừa tay, loa có đủ to'],
    canh: 'Cảnh tay người lớn cầm máy (không cần quay mặt), cảnh màn hình chữ to.', moi: 'Bố mẹ bạn đang dùng máy gì? Comment nhé.',
    giay: '25–40', luu: 'Quay người thân phải xin phép; không quay mặt khách.', chu: ['MUA MÁY CHO BỐ MẸ NHỚ THỬ', 'Chữ to, dễ đọc', 'Gọi video cho con cháu dễ', 'Cầm vừa tay, loa đủ to'] },
  { tuyen: 'Tư vấn chọn máy', ten: 'Phân vân 2 máy: chọn theo việc bạn cần', muc: 'Giải quyết đúng lúc khách đang đắn đo.',
    mo: 'Đang phân vân [máy A] hay [máy B]? Mình chọn theo cách này.',
    dan: ['Nêu 2 máy khách hay so', 'Ai hợp máy A, ai hợp máy B (theo nhu cầu)', 'Mời ra thử cả hai'],
    canh: '2 máy đặt cạnh nhau, cảnh cầm từng máy, cảnh màn hình.', moi: 'Bạn đang phân vân 2 máy nào? Comment nhé.',
    giay: '30–45', luu: 'Chỉ nói điểm hợp với ai, không chê máy nào.', chu: ['PHÂN VÂN 2 MÁY?', 'Chọn theo việc bạn dùng nhiều nhất', 'Ra cửa hàng thử cả hai'] },
  { tuyen: 'Cửa hàng & ưu đãi', ten: 'Ưu đãi tháng này tại cửa hàng', muc: 'Khách biết đang có chương trình gì để ghé thử.',
    mo: 'Tháng này mua máy ở [cửa hàng], Huế đang có ưu đãi gì? Xem nhanh nè.',
    dan: ['Máy được áp dụng', 'Quà / ưu đãi (đã hỏi Sale)', 'Thời hạn chương trình'],
    canh: 'Cảnh quầy trưng bày, cảnh máy, cảnh quà tặng.', moi: 'Bạn quan tâm máy nào nhất? Comment nhé.',
    giay: '15–25', luu: 'Hỏi Sale trước khi nói giá/khuyến mãi. Khi đăng bật nhãn thương mại. Không ghi số điện thoại.', chu: ['ƯU ĐÃI THÁNG NÀY', '[Máy áp dụng]', '[Quà tặng / ưu đãi]', 'Ghé cửa hàng thử máy'] },
  { tuyen: 'Cửa hàng & ưu đãi', ten: 'Mở hộp máy mới về cửa hàng', muc: 'Khoảnh khắc mới lạ, giữ chân người xem.',
    mo: 'Máy mới vừa về tới cửa hàng, mở hộp cùng mình nha.',
    dan: ['Hộp máy và các món bên trong', 'Cầm máy lần đầu: cảm giác thật', 'Bật máy, xem màn hình'],
    canh: 'Quay gần trên mặt bàn sạch, tay mở hộp từ từ, mỗi món 2–3 giây.', moi: 'Bạn muốn mình thử tính năng nào trước?',
    giay: '20–35', luu: 'Không nói thông số khi chưa kiểm.', chu: ['MÁY MỚI VỀ CỬA HÀNG', 'Mở hộp cùng mình', 'Cầm máy lần đầu', 'Bạn muốn thử gì trước?'] },
  { tuyen: 'Con người', ten: 'Trả lời bình luận bằng video', muc: 'Người hỏi thấy được quan tâm, người khác cũng học được.',
    mo: 'Có bạn hỏi: “[bình luận]”. Mình trả lời luôn nè.',
    dan: ['Đọc câu hỏi', 'Trả lời ngắn', 'Làm thử trên máy'],
    canh: '1 cảnh nói + 1–2 cảnh màn hình. TikTok tự gắn khung bình luận khi bấm trả lời bằng video.', moi: 'Bạn còn hỏi gì nữa không?',
    giay: '20–40', luu: 'Đăng bằng nút "Trả lời bằng video" trong TikTok.', chu: ['TRẢ LỜI BÌNH LUẬN', '[Câu hỏi]', '[Trả lời]'] },
  { tuyen: 'Mẹo dùng máy', ten: 'Quay video dạo sông Hương đỡ rung', muc: 'Mẹo dễ làm, hợp người hay quay đi chơi.',
    mo: 'Vừa đi dạo sông Hương vừa quay mà video rung? Thử cách này.',
    dan: ['Bật chế độ chống rung trong camera (nếu máy có)', 'Cầm máy bằng 2 tay, khuỷu tay sát người', 'Bước chân nhẹ, đi chậm'],
    canh: 'Cảnh quay trước/sau khi bật chống rung, cảnh cách cầm máy.', moi: 'Bạn hay quay video ở đâu nhất?',
    giay: '20–30', luu: 'Quay thử trước để đúng tên chế độ trên máy.', chu: ['QUAY DẠO SÔNG HƯƠNG ĐỠ RUNG', 'Bật chống rung trong camera', 'Cầm máy bằng 2 tay', 'Đi chậm, bước nhẹ'] },
  { tuyen: 'Mẹo dùng máy', ten: 'Mùa mưa Huế: giữ điện thoại an toàn', muc: 'Đúng lúc, đúng nỗi lo của người Huế mùa mưa.',
    mo: 'Mùa mưa Huế mà điện thoại dính nước thì làm gì? Nhớ 3 điều này.',
    dan: ['Đi mưa để máy trong túi chống nước', 'Máy ướt: lau khô, chưa cắm sạc ngay', 'Lau khô cổng sạc trước khi sạc'],
    canh: 'Cảnh trời mưa, cảnh cho máy vào túi, cảnh lau cổng sạc.', moi: 'Bạn từng bị ướt máy chưa? Kể mình nghe với.',
    giay: '20–30', luu: 'Không hứa máy chống nước khi chưa kiểm thông số chính thức.', chu: ['MÙA MƯA HUẾ GIỮ MÁY THẾ NÀO?', 'Đi mưa: cho máy vào túi chống nước', 'Máy ướt: lau khô, chưa sạc ngay', 'Lau khô cổng sạc trước khi sạc'] },
  { tuyen: 'Chụp ảnh', ten: 'Chụp chùa Thiên Mụ thẳng khung, rộng cảnh', muc: 'Mẹo chụp cảnh đẹp ở Huế, ai đi chơi cũng cần.',
    mo: 'Chụp chùa Thiên Mụ mà ảnh bị nghiêng, thiếu cảnh? Sửa bằng 2 cài đặt.',
    dan: ['Bật đường lưới trong camera để chụp thẳng', 'Chuyển sang ống góc rộng để lấy trọn cảnh', 'Đứng lùi lại, đặt tháp ở 1/3 khung'],
    canh: 'Cảnh xa toàn cảnh, cảnh màn hình bật lưới, cảnh ảnh trước/sau.', moi: 'Bạn muốn mình chụp thử chỗ nào ở Huế nữa?',
    giay: '20–35', luu: 'Ảnh gốc, không thêm bộ lọc.', chu: ['CHỤP THIÊN MỤ THẲNG KHUNG', 'Bật đường lưới trong camera', 'Dùng ống góc rộng', 'Đặt tháp ở 1/3 khung'] },
];

export const MEO_QUAY = [
  'Quay dọc, dùng camera sau, lau ống kính trước khi quay.',
  'Mỗi ý quay 1 clip ngắn 3–10 giây. Bấm quay là nói câu mở luôn — web tự cắt chỗ lặng.',
  'Đứng cách máy khoảng 1 mét, chừa khoảng trống trên đầu để chữ của web có chỗ đặt, không đè mặt.',
  'Nói rõ tên máy, tên cửa hàng để phụ đề ra đúng.',
  'Ánh sáng chiếu vào mặt; tránh đứng quay lưng ra cửa kính.',
  'Mỗi thao tác quay đủ 3 cỡ: xa (cả quầy) · vừa (người + máy) · gần (màn hình).',
  'Quầy ồn thì thu giọng riêng bằng ghi âm, thả chung với video vào web.',
  'Không quay mặt khách, số điện thoại, phiếu, giá nội bộ.',
];
export const KIEM_DANG = [
  'Giây đầu có chữ mở đầu (web tự làm) — 3 giây đầu quyết định người xem ở lại.',
  'Phụ đề đúng tên máy, tên cửa hàng.',
  'Giá và khuyến mãi đã hỏi Sale.',
  'Video khuyến mãi: bật "Tiết lộ nội dung thương mại" → "Thương hiệu của bạn".',
  'Không có số điện thoại, Zalo trong video và caption.',
  'Caption: 1 câu nói video giúp gì + 1 câu hỏi cho người xem + hashtag khu vực #OPPOHuế (web tự thêm).',
  'Đăng xong trả lời bình luận trong 2 giờ đầu.',
];

// lời nhắc để PG dán vào ChatGPT / Gemini (tự viết; không chứa thông tin khách)
export function loiNhac({ ten = '[tên bạn]', shop = '[cửa hàng]', chuDe = CHU_DE[0], y = Y_TUONG[0], may = '[máy demo]' }) {
  return `Bạn là người viết kịch bản TikTok cho nhân viên tư vấn điện thoại OPPO.
Người nói: ${ten}, tư vấn bán hàng OPPO tại ${shop}, ${KHU_VUC.ten}. Người xem chủ yếu ở ${KHU_VUC.ten} và các tỉnh lân cận.
Chủ đề kênh: ${chuDe}.
Video cần viết: "${y.ten}" — mục tiêu: ${y.muc}
Máy dùng để quay và demo: ${may}.

Viết kịch bản ${y.giay} giây, giọng nói tự nhiên như kể cho bạn thân, câu ngắn, theo 5 phần:
1. Câu mở 3 giây đầu: nêu đúng vấn đề người xem gặp hoặc cho thấy máy ngay (gợi ý: "${y.mo}").
2. Bối cảnh: ai hay gặp chuyện này, khi nào.
3. Cách làm: 2–3 bước dễ làm.
4. Demo: làm thật trên máy.
5. Câu mời: 1 câu hỏi để người xem bình luận (không mời nhắn tin ngoài TikTok, không ghi số điện thoại).

Yêu cầu:
- Mỗi video chỉ nói 1 ý.
- Không bịa thông số, giá, khuyến mãi; chỗ nào cần thông số thì ghi [CẦN KIỂM].
- Kèm danh sách cảnh quay: cảnh gì, quay xa/vừa/gần, mấy giây.
- Kèm 1 dòng chữ tiêu đề cho 3 giây đầu (dưới 8 chữ) và 1 caption ngắn có câu hỏi, cuối caption có hashtag ${KHU_VUC.tag}.`;
}
