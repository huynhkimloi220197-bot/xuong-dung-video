// GỢI Ý NỘI DUNG cho PG khu vực Huế · Quảng Trị · Quảng Bình: ý tưởng video (câu mở, dàn ý, cảnh quay, câu mời, caption),
// lời nhắc để dán vào ChatGPT/Gemini, mẹo quay để web dựng đẹp, kiểm trước khi đăng.
// Ý tưởng viết dạng MẪU có ô địa danh {TINH}, {DEM}… → mỗi tỉnh tự điền địa danh của mình (bảng TINH bên dưới).
// Không ghi thông số/giá cụ thể (giá và khuyến mãi luôn hỏi Sale).
export const KHU_VUC = { ten: 'Huế · Quảng Trị · Quảng Bình' };
export const TINH = {
  hue: { ten: 'Huế', tag: '#OPPOHue', T: '#hue', CHAN_DUNG: 'Đại Nội', T_CHAN_DUNG: '#dainoihue', MON: 'bún bò, cơm hến', T_MON: '#amthuchue',
    DEM: 'cầu Trường Tiền', T_DEM: '#cautruongtien', CANH: 'chùa Thiên Mụ', T_CANH: '#chuathienmu', SONG: 'sông Hương', T_SONG: '#songhuong', SV: 'sinh viên Huế', T_SV: '#sinhvienhue' },
  qtri: { ten: 'Quảng Trị', tag: '#OPPOQuangTri', T: '#quangtri', CHAN_DUNG: 'Thành cổ Quảng Trị', T_CHAN_DUNG: '#thanhcoquangtri', MON: 'bánh ướt, cháo bột', T_MON: '#amthucquangtri',
    DEM: 'bờ sông Thạch Hãn', T_DEM: '#songthachhan', CANH: 'cầu Hiền Lương', T_CANH: '#cauhienluong', SONG: 'sông Thạch Hãn', T_SONG: '#songthachhan', SV: 'học sinh, sinh viên Quảng Trị', T_SV: '#quangtri' },
  qbinh: { ten: 'Quảng Bình', tag: '#OPPOQuangBinh', T: '#quangbinh', CHAN_DUNG: 'biển Nhật Lệ', T_CHAN_DUNG: '#biennhatle', MON: 'cháo canh, bánh bột lọc', T_MON: '#amthucquangbinh',
    DEM: 'cầu Nhật Lệ', T_DEM: '#caunhatle', CANH: 'Quảng Bình Quan', T_CANH: '#quangbinhquan', SONG: 'bờ biển Nhật Lệ', T_SONG: '#biennhatle', SV: 'học sinh, sinh viên Quảng Bình', T_SV: '#quangbinh' },
};
export const TINH_MAC_DINH = 'hue';
export const CHU_DE = ['Mẹo dùng điện thoại hằng ngày', 'Chụp ảnh đẹp bằng điện thoại', 'Chọn máy theo nhu cầu', 'Chọn máy và hướng dẫn cho bố mẹ'];
export const TUYEN = ['Tất cả', 'Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4'];
// KẾ HOẠCH THÁNG 12/2026: 20 video định hình kênh — cùng 20 đầu video, thứ tự, tuần, thời lượng và mã đăng (#V01…#V20)
// với kế hoạch của Region Marketing Tiền Giang (anh Duy Thái); lời viết lại cho khu vực Huế · Quảng Trị · Quảng Bình.
export const KE_HOACH = { ten: '20 video tháng 12', nhip: 'Tuần 1–2: 3 video/tuần · Tuần 3–4: 1 video/ngày', ma: 'để đếm view từng video' };

// so = số video · tuan · loai = nhóm nội dung · giay = thời lượng · ma = mã khi đăng
// mo = câu mở 3 giây đầu · dan = dàn ý · canh = cảnh quay · moi = câu mời bình luận · chu = chữ trên video nếu không nói (dòng đầu = chữ mở đầu)
// cap = 1 câu caption nói video giúp gì · tag = mã video + hashtag chủ đề
const MAU = [
  { so: 1, tuan: 'Tuần 1', loai: 'Con người', giay: '45–60', ma: '#V01', ten: 'Chào bạn, mình là PG OPPO ở {TINH}', muc: 'Ra mắt kênh: người xem biết bạn là ai, đứng quầy ở cửa hàng nào, kênh sẽ chia sẻ gì.',
    mo: 'Chào bạn, người mình chưa quen! Cảm ơn bạn đã dừng lại xem video đầu tiên của mình.',
    dan: ['Giới thiệu: [tên], tư vấn bán hàng OPPO tại [cửa hàng], {TINH}', 'Nói thật cảm xúc: video đầu tiên nên hơi run', 'Hỏi lại người xem: bạn tên gì, ở đâu', 'Cảm ơn và hẹn video sau'],
    canh: '1 cảnh quay dọc, máy ngang tầm mắt, lấy từ ngực trở lên, mặt hướng ra chỗ sáng.', moi: 'Bạn tên gì, ở đâu? Comment cho mình làm quen nha!',
    luu: 'Video ghim đầu kênh. Chưa giới thiệu máy, không nói giá.', chu: ['CHÀO BẠN, MÌNH LÀ PG OPPO Ở {TINH_HOA}', 'Video đầu tiên của mình', 'Bạn tên gì, ở đâu?', 'Comment làm quen nha!'],
    cap: 'Video đầu tiên của mình: PG OPPO ở [cửa hàng], {TINH}.', tag: ['#V01', '#xinchao', '{T}'] },
  { so: 2, tuan: 'Tuần 1', loai: 'Con người', giay: '30–45', ma: '#V02', ten: 'Một ngày đi làm của mình ở {TINH}', muc: 'Người xem thấy công việc thật ở cửa hàng, nhớ mặt bạn.',
    mo: 'Một ngày làm tư vấn điện thoại ở {TINH} của mình bắt đầu thế này.',
    dan: ['Sáng: tới cửa hàng, mở quầy, lau máy trưng bày', 'Trong ca: cho khách trải nghiệm máy (chỉ quay tay khách)', 'Cuối ca: ghi lại câu khách hỏi để làm video'],
    canh: '4–5 cảnh ngắn 2–3 giây: tới cửa hàng, mở quầy, lau máy, tay khách cầm máy, ghi sổ.', moi: 'Bạn muốn xem phần nào kỹ hơn? Comment nhé.',
    luu: 'Không quay mặt khách, phiếu, giá niêm yết.', chu: ['MỘT NGÀY ĐI LÀM CỦA PG Ở {TINH_HOA}', 'Sáng: mở quầy, lau máy', 'Trong ca: cho khách thử máy', 'Cuối ca: ghi lại câu khách hỏi'],
    cap: 'Một ngày làm tư vấn điện thoại ở {TINH} của mình.', tag: ['#V02', '#motngaydilam', '{T}'] },
  { so: 3, tuan: 'Tuần 1', loai: 'Trải nghiệm', giay: '25–40', ma: '#V03', ten: 'Hậu trường: chuẩn bị máy trước giờ mở cửa', muc: 'Cho thấy sự chỉn chu: máy trưng bày sạch, đủ pin, sẵn ảnh mẫu.',
    mo: 'Trước khi bạn cầm thử chiếc máy ở quầy, mình đã làm những việc này.',
    dan: ['Lau màn hình, mặt lưng, ống kính', 'Sạc đầy, cập nhật phần mềm', 'Mở sẵn ảnh, video mẫu để khách xem'],
    canh: 'Quay gần tay lau máy, cắm sạc, màn hình cập nhật; cảnh cuối quầy gọn gàng.', moi: 'Ra cửa hàng bạn hay thử tính năng gì đầu tiên?',
    luu: 'Không quay giấy tờ, giá nội bộ.', chu: ['HẬU TRƯỜNG TRƯỚC GIỜ MỞ CỬA', 'Lau sạch từng máy', 'Sạc đầy, cập nhật phần mềm', 'Sẵn ảnh mẫu cho khách xem'],
    cap: 'Hậu trường chuẩn bị máy trưng bày trước giờ mở cửa ở [cửa hàng], {TINH}.', tag: ['#V03', '#hautruong', '{T}'] },
  { so: 4, tuan: 'Tuần 2', loai: 'Kiến thức', giay: '30–45', ma: '#V04', ten: 'Câu khách hỏi nhiều nhất tuần này', muc: 'Trả lời đúng điều khách đang thắc mắc, dễ được tìm kiếm.',
    mo: 'Tuần này khách hỏi mình câu này nhiều nhất: [câu hỏi].',
    dan: ['Nêu câu hỏi', 'Trả lời ngắn, dễ hiểu', 'Làm thử trên máy nếu được'],
    canh: '1 cảnh nói tại quầy + 1–2 cảnh gần màn hình minh hoạ.', moi: 'Bạn còn thắc mắc gì? Comment, mình làm video trả lời.',
    luu: 'Thông số, giá phải kiểm hoặc hỏi Sale trước khi nói.', chu: ['KHÁCH HỎI NHIỀU NHẤT TUẦN NÀY', '[Câu hỏi]', '[Trả lời ngắn]', 'Bạn còn thắc mắc gì?'],
    cap: 'Câu khách hỏi nhiều nhất tuần này ở cửa hàng, mình trả lời ngắn gọn.', tag: ['#V04', '#tuvandienthoai', '{T}'] },
  { so: 5, tuan: 'Tuần 2', loai: 'Con người', giay: '40–60', ma: '#V05', ten: 'Vì sao mình chọn làm tư vấn điện thoại', muc: 'Kể chuyện thật để người xem tin và nhớ bạn.',
    mo: 'Nhiều người hỏi sao mình chọn đứng quầy điện thoại. Lý do là thế này.',
    dan: ['Chuyện bắt đầu: vì sao vào nghề', 'Điều mình thích nhất: giúp khách chọn đúng máy', 'Điều mình đang học thêm mỗi ngày'],
    canh: '1 cảnh nói tại quầy + 2–3 cảnh minh hoạ (xếp máy, hướng dẫn khách, chỉ quay tay).', moi: 'Còn bạn, công việc của bạn là gì? Kể mình nghe với.',
    luu: 'Kể thật, không cần diễn. Không nhắc giá, khuyến mãi.', chu: ['VÌ SAO MÌNH LÀM TƯ VẤN ĐIỆN THOẠI?', 'Thích giúp khách chọn đúng máy', 'Mỗi ngày học thêm một điều', 'Còn bạn làm nghề gì?'],
    cap: 'Vì sao mình chọn làm tư vấn điện thoại ở {TINH}.', tag: ['#V05', '#cauchuyen', '{T}'] },
  { so: 6, tuan: 'Tuần 2', loai: 'Kiến thức', giay: '20–35', ma: '#V06', ten: '1 mẹo dùng máy ai cũng nên biết', muc: 'Mẹo ngắn, làm theo được ngay, dễ được lưu và chia sẻ.',
    mo: 'Mẹo này mình chỉ khách nào cũng "ồ" lên: [tên mẹo].',
    dan: ['Nêu mẹo trong 1 câu', 'Làm từng bước trên máy (2–3 bước)', 'Cho thấy kết quả'],
    canh: 'Quay gần màn hình từng bước, mỗi bước 3–5 giây; cảnh mở đầu cầm máy.', moi: 'Bạn đã biết mẹo này chưa? Lưu lại kẻo quên nha.',
    luu: 'Làm thật trên máy trước khi quay để đúng tên mục cài đặt.', chu: ['MẸO ÍT AI BIẾT', '[Tên mẹo]', '[Bước làm]', 'Lưu lại kẻo quên!'],
    cap: '1 mẹo dùng điện thoại ai cũng nên biết, làm theo được ngay.', tag: ['#V06', '#meodienthoai'] },
  { so: 7, tuan: 'Tuần 3', loai: 'Trải nghiệm', giay: '30–45', ma: '#V07', ten: 'Chụp {MON} để bán online: thử camera thật', muc: 'Hợp quán ăn và người bán hàng online trong tỉnh, nhóm khách rất đông.',
    mo: 'Bán {MON} online mà ảnh tối, ảnh mờ? Chụp lại theo cách này.',
    dan: ['Đặt món gần cửa sổ, ánh sáng tự nhiên', 'Chụp góc nghiêng khoảng 45 độ', 'Chạm lấy nét vào món, giữ máy thật chắc'],
    canh: 'Cảnh bày món, cảnh máy chụp, ảnh trước và sau.', moi: 'Bạn đang bán gì? Comment để mình gợi ý cách chụp.',
    luu: 'Dùng món, sản phẩm thật; ảnh để nguyên gốc, không lấy ảnh người khác.', chu: ['CHỤP MÓN ĐỂ BÁN ONLINE', 'Đặt gần cửa sổ có ánh sáng', 'Chụp góc nghiêng 45 độ', 'Chạm lấy nét vào món'],
    cap: 'Mẹo chụp {MON} bằng điện thoại để bán online đẹp hơn.', tag: ['#V07', '#chupanhdienthoai', '#banhangonline', '{T_MON}'] },
  { so: 8, tuan: 'Tuần 3', loai: 'Trải nghiệm', giay: '30–45', ma: '#V08', ten: 'Chụp người thân trong nhà: nên thử gì', muc: 'Khách thấy máy chụp người thân đẹp, tự nhiên; chạm cảm xúc gia đình.',
    mo: 'Chụp ông bà, bố mẹ hay em bé trong nhà thì thử 3 cái này trước.',
    dan: ['Chế độ Chân dung: xoá phông tự nhiên', 'Trong nhà thiếu sáng: đứng gần cửa sổ', 'Em bé chạy nhảy: bật chụp liên tục'],
    canh: 'Cảnh chụp người thân (đã xin phép), cảnh màn hình chọn chế độ, ảnh kết quả gốc.', moi: 'Bạn hay chụp ai trong nhà nhất?',
    luu: 'Xin phép người được quay; ảnh để nguyên gốc, không bộ lọc.', chu: ['CHỤP NGƯỜI THÂN ĐẸP HƠN', 'Chân dung: xoá phông tự nhiên', 'Trong nhà: đứng gần cửa sổ', 'Em bé: chụp liên tục'],
    cap: 'Chụp ảnh người thân trong nhà bằng điện thoại: 3 điều nên thử.', tag: ['#V08', '#chupanhdienthoai', '#giadinh'] },
  { so: 9, tuan: 'Tuần 3', loai: 'Kiến thức', giay: '25–40', ma: '#V09', ten: '3 câu tự hỏi trước khi đổi máy', muc: 'Người xem tự biết mình cần gì trước khi ra cửa hàng.',
    mo: 'Trước khi đổi máy, tự hỏi 3 câu này sẽ đỡ chọn sai.',
    dan: ['Mình dùng máy nhiều nhất để làm gì?', 'Máy cũ đang khó chịu nhất ở điểm nào?', 'Mình muốn dùng máy mới trong bao lâu?'],
    canh: '1 cảnh nói tại quầy, xen 3 cảnh minh hoạ ngắn (chụp ảnh, pin, cầm máy cũ).', moi: 'Bạn trả lời câu 1 thế nào? Comment nhé.',
    luu: 'Không nêu giá, không chê hãng khác.', chu: ['3 CÂU TRƯỚC KHI ĐỔI MÁY', 'Dùng máy nhiều nhất để làm gì?', 'Máy cũ khó chịu nhất ở đâu?', 'Muốn dùng máy mới bao lâu?'],
    cap: 'Trước khi đổi điện thoại, tự hỏi 3 câu này để chọn đúng máy.', tag: ['#V09', '#chondienthoai'] },
  { so: 10, tuan: 'Tuần 3', loai: 'Trải nghiệm', giay: '30–45', ma: '#V10', ten: 'Máy đang truyền thông tháng này: thử trong 1 tình huống', muc: 'Cho thấy máy đang truyền thông làm tốt 1 việc cụ thể, ở khung cảnh quen thuộc.',
    mo: 'Cầm [máy] ra {DEM} buổi tối, mình thử đúng 1 việc: [tính năng].',
    dan: ['Tình huống: ở đâu, cần làm gì', 'Dùng tính năng chính của máy (đã kiểm)', 'Cho xem kết quả thật trên máy'],
    canh: 'Cảnh địa điểm, cảnh thao tác trên máy, cảnh kết quả phóng to.', moi: 'Bạn muốn mình thử máy ở đâu nữa?',
    luu: 'Tính năng, thông số phải kiểm hoặc hỏi Sale. Không chê máy khác.', chu: ['[MÁY] Ở {TINH_HOA}', '[Tình huống]', '[Tính năng]', 'Kết quả thật, không chỉnh'],
    cap: 'Thử [máy] trong 1 tình huống thật ở {DEM}, {TINH}.', tag: ['#V10', '{T_DEM}'] },
  { so: 11, tuan: 'Tuần 3', loai: 'Kiến thức', giay: '30–45', ma: '#V11', ten: 'Chọn máy cho bố mẹ: thử cùng bố mẹ', muc: 'Chạm cảm xúc gia đình, khách hay mua làm quà.',
    mo: 'Mua máy cho bố mẹ thì nhớ thử cùng bố mẹ mấy điều này.',
    dan: ['Chữ to, dễ đọc: bật chế độ đơn giản', 'Gọi video cho con cháu có dễ không', 'Cầm có vừa tay, loa có đủ to'],
    canh: 'Cảnh tay người lớn cầm máy (không cần quay mặt), cảnh màn hình chữ to.', moi: 'Bố mẹ bạn đang dùng máy gì? Comment nhé.',
    luu: 'Quay người thân phải xin phép; không quay mặt khách.', chu: ['MUA MÁY CHO BỐ MẸ NHỚ THỬ', 'Chữ to, dễ đọc', 'Gọi video cho con cháu dễ', 'Cầm vừa tay, loa đủ to'],
    cap: 'Mua điện thoại cho bố mẹ nhớ thử 3 điều này cùng bố mẹ.', tag: ['#V11', '#chondienthoai', '#quatangbome'] },
  { so: 12, tuan: 'Tuần 3', loai: 'Tương tác', giay: '20–40', ma: '#V12', ten: 'Trả lời bình luận bằng video', muc: 'Người hỏi thấy được quan tâm, người khác cũng học được.',
    mo: 'Có bạn hỏi: “[bình luận]”. Mình trả lời luôn nè.',
    dan: ['Đọc câu hỏi', 'Trả lời ngắn', 'Làm thử trên máy'],
    canh: '1 cảnh nói + 1–2 cảnh màn hình. Bấm "Trả lời bằng video" thì TikTok tự gắn khung bình luận.', moi: 'Bạn còn hỏi gì nữa không?',
    luu: 'Đăng bằng nút "Trả lời bằng video" trong TikTok.', chu: ['TRẢ LỜI BÌNH LUẬN', '[Câu hỏi]', '[Trả lời]'],
    cap: 'Trả lời câu hỏi của bạn trong phần bình luận.', tag: ['#V12', '#hoidap'] },
  { so: 13, tuan: 'Tuần 3', loai: 'Kiến thức', giay: '30–50', ma: '#V13', ten: 'Mua máy mới: chuyển dữ liệu từ máy cũ', muc: 'Gỡ nỗi lo lớn nhất khi đổi máy.',
    mo: 'Đổi máy mới mà sợ mất ảnh, mất danh bạ? Làm vậy là chuyển hết.',
    dan: ['Mở ứng dụng chuyển dữ liệu (Clone Phone) trên 2 máy', 'Quét mã để nối 2 máy', 'Chọn ảnh, danh bạ, ứng dụng rồi bắt đầu'],
    canh: '2 máy đặt cạnh nhau, quay gần màn hình; cảnh cuối máy mới đã có ảnh.', moi: 'Lần đổi máy trước bạn có gặp khó gì không?',
    luu: 'Không quay ảnh riêng tư, tin nhắn trong máy.', chu: ['ĐỔI MÁY KHÔNG SỢ MẤT DỮ LIỆU', 'Mở Clone Phone trên 2 máy', 'Quét mã để nối 2 máy', 'Chọn dữ liệu rồi bắt đầu'],
    cap: 'Cách chuyển dữ liệu từ máy cũ sang máy OPPO mới bằng Clone Phone.', tag: ['#V13', '#meodienthoai', '#clonephone'] },
  { so: 14, tuan: 'Tuần 4', loai: 'Kiến thức', giay: '30–45', ma: '#V14', ten: 'Phân vân 2 máy: chọn theo việc bạn cần', muc: 'Gỡ đúng lúc khách đang đắn đo.',
    mo: 'Đang phân vân [máy A] hay [máy B]? Mình chọn theo cách này.',
    dan: ['Nêu 2 máy khách hay so', 'Ai hợp máy A, ai hợp máy B (theo nhu cầu)', 'Mời ra thử cả hai'],
    canh: '2 máy đặt cạnh nhau, cảnh cầm từng máy, cảnh màn hình.', moi: 'Bạn đang phân vân 2 máy nào? Comment nhé.',
    luu: 'Chỉ nói máy hợp với ai, không chê máy nào.', chu: ['PHÂN VÂN 2 MÁY?', 'Chọn theo việc bạn dùng nhiều nhất', 'Ra cửa hàng thử cả hai'],
    cap: 'Phân vân giữa 2 máy? Chọn theo việc bạn cần nhất.', tag: ['#V14', '#chondienthoai'] },
  { so: 15, tuan: 'Tuần 4', loai: 'Trải nghiệm', giay: '30–45', ma: '#V15', ten: 'Ra cửa hàng nên thử gì trước khi mua', muc: 'Khách biết cách tự kiểm máy, thấy cửa hàng sẵn sàng cho thử thoải mái.',
    mo: 'Ra cửa hàng mua máy thì đừng chỉ cầm lên ngắm, thử 3 thứ này.',
    dan: ['Chụp 1 tấm ảnh như mình hay chụp', 'Lướt mạng, xem video vài phút: màn hình có dễ chịu không', 'Cầm thử 1 tay: vừa tay không, nặng không'],
    canh: 'Cảnh tay khách thử chụp (không quay mặt), cảnh lướt màn hình, cảnh cầm 1 tay.', moi: 'Lần trước mua máy bạn đã thử những gì?',
    luu: 'Không quay mặt khách khi chưa xin phép.', chu: ['RA CỬA HÀNG NHỚ THỬ 3 THỨ', 'Chụp 1 tấm như bạn hay chụp', 'Lướt mạng, xem video', 'Cầm thử 1 tay'],
    cap: 'Ra cửa hàng mua điện thoại nhớ thử 3 thứ này trước khi chọn.', tag: ['#V15', '#chondienthoai', '{T}'] },
  { so: 16, tuan: 'Tuần 4', loai: 'Tương tác', giay: '25–35', ma: '#V16', ten: 'Hỏi nhanh đáp gọn: 3 câu khách hay hỏi', muc: 'Nhịp nhanh, nhiều thông tin, dễ xem lại.',
    mo: '3 câu khách hỏi mình nhiều nhất, trả lời mỗi câu 5 giây.',
    dan: ['Câu 1 + trả lời ngắn', 'Câu 2 + trả lời ngắn', 'Câu 3 + trả lời ngắn'],
    canh: '1 cảnh nói, mỗi câu đổi góc máy; chữ câu hỏi to trên màn hình.', moi: 'Bạn còn câu nào muốn hỏi? Comment để mình làm phần 2.',
    luu: 'Thông số, giá phải kiểm hoặc hỏi Sale.', chu: ['HỎI NHANH ĐÁP GỌN', '[Câu 1] → [trả lời]', '[Câu 2] → [trả lời]', '[Câu 3] → [trả lời]'],
    cap: 'Hỏi nhanh đáp gọn: 3 câu khách hay hỏi khi mua điện thoại.', tag: ['#V16', '#hoidap', '#tuvandienthoai'] },
  { so: 17, tuan: 'Tuần 4', loai: 'Con người', giay: '40–60', ma: '#V17', ten: 'Lần tư vấn mình nhớ nhất', muc: 'Câu chuyện thật tạo cảm xúc và niềm tin.',
    mo: 'Có một vị khách mà tới giờ mình vẫn nhớ. Chuyện là thế này.',
    dan: ['Khách cần gì (không nêu tên, không lộ mặt)', 'Mình đã giúp thế nào', 'Điều mình rút ra'],
    canh: '1 cảnh nói tại quầy, kể chậm; xen 1–2 cảnh quầy, máy.', moi: 'Bạn có kỷ niệm nào khi đi mua điện thoại không?',
    luu: 'Không nêu tên, không lộ mặt hay thông tin của khách.', chu: ['LẦN TƯ VẤN MÌNH NHỚ NHẤT', '[Khách cần gì]', '[Mình đã giúp thế nào]', '[Điều mình rút ra]'],
    cap: 'Lần tư vấn mình nhớ nhất khi làm PG OPPO ở {TINH}.', tag: ['#V17', '#cauchuyen', '{T}'] },
  { so: 18, tuan: 'Tuần 4', loai: 'Tương tác', giay: '20–35', ma: '#V18', ten: 'Mời ghé cửa hàng thử máy', muc: 'Mời người xem ghé cửa hàng; không nói giá, không mời liên hệ ngoài TikTok.',
    mo: 'Ở {TINH} mà muốn cầm thử máy trước khi mua? Ghé mình nè.',
    dan: ['Cửa hàng ở đâu (tên đường, mốc dễ nhớ)', 'Có những máy nào để thử', 'Giờ mình đứng quầy'],
    canh: 'Cảnh mặt tiền cửa hàng, cảnh đi vào quầy, cảnh bạn đứng quầy chào.', moi: 'Bạn ở gần đâu? Comment để mình chỉ đường.',
    luu: 'Không ghi số điện thoại, Zalo. Nói ưu đãi thì hỏi Sale trước và bật nhãn thương mại.', chu: ['GHÉ CỬA HÀNG THỬ MÁY NHA', '[Cửa hàng], {TINH}', 'Có sẵn máy để thử', 'Mình đứng quầy [giờ]'],
    cap: 'Ghé [cửa hàng], {TINH} cầm thử máy trước khi mua nha.', tag: ['#V18', '{T}'] },
  { so: 19, tuan: 'Tuần 4', loai: 'Con người', giay: '30–45', ma: '#V19', ten: 'Nhìn lại 18 video: mình học được gì', muc: 'Tổng kết, cảm ơn người xem, cho thấy bạn tiến bộ.',
    mo: '18 video rồi! Đây là 3 điều mình học được từ các bạn.',
    dan: ['Video được xem nhiều nhất và vì sao', 'Bình luận làm mình nhớ nhất', 'Mình sẽ làm gì tốt hơn'],
    canh: '1 cảnh nói + quay màn hình lướt nhanh trang kênh của mình.', moi: 'Bạn thích video nào của mình nhất?',
    luu: 'Nói cảm nhận thật, không cần số liệu chính xác.', chu: ['NHÌN LẠI 18 VIDEO', 'Video nhiều view nhất', 'Bình luận mình nhớ nhất', 'Mình sẽ làm tốt hơn'],
    cap: 'Nhìn lại 18 video đầu tiên trên kênh: mình học được gì.', tag: ['#V19', '#hanhtrinh'] },
  { so: 20, tuan: 'Tuần 4', loai: 'Tương tác', giay: '30–45', ma: '#V20', ten: 'Video theo yêu cầu người xem', muc: 'Làm đúng điều người xem xin, kéo thêm bình luận.',
    mo: 'Bạn [tên tài khoản] nhờ mình làm video này, làm liền nè.',
    dan: ['Đọc yêu cầu của người xem', 'Làm hoặc trả lời trên máy', 'Hỏi tiếp: video sau muốn xem gì'],
    canh: '1 cảnh nói + cảnh màn hình; trả lời bình luận thì dùng nút "Trả lời bằng video".', moi: 'Video sau bạn muốn xem gì? Comment nhé!',
    luu: 'Chọn yêu cầu đúng chủ đề kênh; thông số phải kiểm.', chu: ['LÀM THEO YÊU CẦU CỦA BẠN', '[Yêu cầu]', '[Cách làm]', 'Video sau bạn muốn xem gì?'],
    cap: 'Làm video theo yêu cầu của bạn trong phần bình luận.', tag: ['#V20', '#theoyeucau'] },
].map(y => ({ ...y, tuyen: y.tuan }));   // lọc theo tuần

// ý tưởng đã điền địa danh của 1 tỉnh
const HOA = s => s.toUpperCase();
export function yTuongTheoTinh(k = TINH_MAC_DINH) {
  const t = TINH[k] || TINH[TINH_MAC_DINH];
  const bang = { ...t, TINH: t.ten, TINH_HOA: HOA(t.ten), CHAN_DUNG_HOA: HOA(t.CHAN_DUNG), DEM_HOA: t.DEM.charAt(0).toUpperCase() + t.DEM.slice(1), CANH_HOA: HOA(t.CANH), SV_HOA_DAU: t.SV.charAt(0).toUpperCase() + t.SV.slice(1) };
  const dien = v => typeof v === 'string' ? v.replace(/\{([A-Z_]+)\}/g, (m, x) => bang[x] ?? m) : Array.isArray(v) ? v.map(dien) : v;
  return MAU.map(y => Object.fromEntries(Object.entries(y).map(([kk, v]) => [kk, dien(v)])));
}
export const Y_TUONG = yTuongTheoTinh();   // giữ cho chỗ cũ dùng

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
  'Caption: 1 câu nói video giúp gì + 1 câu hỏi cho người xem + hashtag tỉnh không dấu (#OPPOHue / #OPPOQuangTri / #OPPOQuangBinh) + mã video #V01…#V20 (web tự thêm khi bạn chọn video trong 💡 Gợi ý).',
  'Đăng xong trả lời bình luận trong 2 giờ đầu.',
];

// lời nhắc để PG dán vào ChatGPT / Gemini (tự viết; không chứa thông tin khách)
export function loiNhac({ ten = '[tên bạn]', shop = '[cửa hàng]', tinh = TINH_MAC_DINH, chuDe = CHU_DE[0], y = Y_TUONG[0], may = '[máy demo]' }) {
  const t = TINH[tinh] || TINH[TINH_MAC_DINH];
  return `Bạn là người viết kịch bản TikTok cho nhân viên tư vấn điện thoại OPPO.
Người nói: ${ten}, tư vấn bán hàng OPPO tại ${shop}, ${t.ten}. Người xem chủ yếu ở ${t.ten} và khu vực ${KHU_VUC.ten}.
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
- Kèm 1 dòng chữ tiêu đề cho 3 giây đầu (dưới 8 chữ) và 1 caption ngắn có câu hỏi, cuối caption có hashtag ${t.tag}.`;
}

// CAPTION: câu (không hashtag) — 2 mẫu: câu nói video giúp gì / câu mở; + câu mời. dien: { '[cửa hàng]': '…', '[tên]': '…' }
export function capCau(y, dien = {}) {
  const lap = x => Object.entries(dien).reduce((s, [k, v]) => v ? s.split(k).join(v) : s, x);
  return [...new Set([`${y.cap} ${y.moi}`, `${y.mo} ${y.moi}`].map(lap))];
}
// caption đủ: câu + hashtag gốc (#oppo #OPPO<tỉnh>) + hashtag chủ đề của ý tưởng
export function capYTuong(y, tagGoc = '', dien = {}) {
  const tags = [...new Set([...tagGoc.split(/\s+/).filter(t => t.startsWith('#')), ...(y.tag || [])])].join(' ');
  return capCau(y, dien).map(c => `${c} ${tags}`.trim());
}
