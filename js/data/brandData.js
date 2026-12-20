/* Thêm nhãn hàng/đối tác cho mỗi khu phố. extra: không có mặt tiền riêng trên phố,
   vào qua bảng "Nhãn hàng khác". Nạp sau v3Data.js và trước dealData.js (để có thương vụ). */
(function () {
  const G = (window.G = window.G || {});
  const D = G.D;
  const P = (id, district, name, short, tier, req, job, invitedOnly) => ({ id, district, name, short, tier, req, job, extra: true, invitedOnly: !!invitedOnly });

  D.PARTNERS.push(
    /* Phố Báo Chí */
    P('hoctro', 'press', 'Báo Hoa Học Trò Mới', 'Học Trò Mới', 1, { rep: 6, fans: 120, stat: { improv: 22 } }, { title: 'Trả lời phỏng vấn chuyên mục tuổi teen', days: 1, pay: 3200000, rep: 2, fans: 140 }),
    P('radiovui', 'press', 'Đài Phát Thanh Sóng Vui', 'Sóng Vui', 1, { rep: 8, fans: 200, stat: { vocal: 25 } }, { title: 'Khách mời chương trình radio buổi tối', days: 1, pay: 3500000, rep: 2, fans: 160 }),
    P('docla', 'press', 'Tạp chí Độc Lạ Showbiz', 'Độc Lạ', 2, { rep: 22, fans: 1500, stat: { improv: 32 } }, { title: 'Chụp ảnh concept cho số đặc biệt', days: 1, pay: 9000000, rep: 3, fans: 500 }),
    P('podnhanh', 'press', 'Kênh Podcast Chuyện Nhà Sao', 'Chuyện Nhà Sao', 2, { rep: 26, fans: 2200, stat: { improv: 38 } }, { title: 'Ghi hình podcast kể chuyện nghề', days: 1, pay: 11000000, rep: 3, fans: 650 }),
    P('vangson', 'press', 'Tạp chí Vàng Son', 'Vàng Son', 3, { rep: 45, fans: 7000, stat: { visual: 52 } }, { title: 'Bộ ảnh thời trang 8 trang', days: 2, pay: 26000000, rep: 5, fans: 1800 }),

    /* Đại lộ Thời Trang */
    P('bonggon', 'fashion', 'Local Brand Bông Gòn', 'Bông Gòn', 1, { rep: 9, fans: 250, stat: { visual: 28 } }, { title: 'Chụp ảnh áo thun bộ sưu tập hè', days: 1, pay: 4500000, rep: 2, fans: 190 }),
    P('denimviet', 'fashion', 'Denim Việt Xanh', 'Denim Việt', 1, { rep: 12, fans: 400, stat: { visual: 32 } }, { title: 'Quay clip phối đồ jean', days: 1, pay: 5200000, rep: 2, fans: 220 }),
    P('giaytho', 'fashion', 'Giày Thể Thao Thỏ Trắng', 'Thỏ Trắng', 2, { rep: 28, fans: 2600, stat: { dance: 35, visual: 40 } }, { title: 'Gương mặt dòng giày nhảy', days: 2, pay: 14000000, rep: 4, fans: 850 }),
    P('khanlua', 'fashion', 'Khăn Lụa Hà Thành', 'Hà Thành', 2, { rep: 32, fans: 3200, stat: { visual: 44 } }, { title: 'Chụp ảnh bộ sưu tập khăn lụa', days: 1, pay: 13000000, rep: 4, fans: 700 }),
    P('vesta', 'fashion', 'Nhà mốt Vesta Couture', 'Vesta', 3, { rep: 58, fans: 16000, stat: { visual: 62, dance: 40 } }, { title: 'Người mẫu chính show thu đông', days: 2, pay: 55000000, rep: 7, fans: 4200 }),

    /* Khu Thương Mại */
    P('thomxanh', 'brand', 'Nước Giặt Thơm Xanh', 'Thơm Xanh', 1, { rep: 7, fans: 180, stat: { acting: 22 } }, { title: 'Quay clip quảng cáo vui nhộn', days: 1, pay: 3800000, rep: 2, fans: 200 }),
    P('banhmi', 'brand', 'Chuỗi Bánh Mì Ông Tám', 'Ông Tám', 1, { rep: 10, fans: 300, stat: { improv: 26 } }, { title: 'Livestream bán bánh mì sáng', days: 1, pay: 4200000, rep: 2, fans: 260 }),
    P('sieuthi', 'brand', 'Siêu Thị Nhà Mình', 'Nhà Mình', 2, { rep: 24, fans: 2000, stat: { acting: 33 } }, { title: 'Đóng quảng cáo khuyến mãi cuối năm', days: 2, pay: 13500000, rep: 3, fans: 780 }),
    P('daugoi', 'brand', 'Dầu Gội Mượt Mà', 'Mượt Mà', 3, { rep: 48, fans: 9500, stat: { visual: 54 } }, { title: 'Đại sứ dòng dầu gội mới', days: 2, pay: 42000000, rep: 6, fans: 3300 }),
    P('vixanh', 'brand', 'Ví Điện Tử Ví Xanh', 'Ví Xanh', 4, { rep: 74, fans: 42000, stat: { improv: 58, acting: 52 } }, { title: 'Gương mặt chiến dịch thanh toán toàn quốc', days: 4, pay: 145000000, rep: 10, fans: 12000 }, true),

    /* Phố Ẩm Thực */
    P('banhflan', 'food', 'Bánh Flan Bà Ba', 'Bà Ba', 1, { rep: 5, fans: 120, stat: { improv: 20 } }, { title: 'Quay clip làm bánh cùng chủ quán', days: 1, pay: 3000000, rep: 2, fans: 170 }),
    P('trachanh', 'food', 'Trà Chanh Phố Cổ', 'Trà Chanh', 1, { rep: 9, fans: 260, stat: { visual: 28 } }, { title: 'Chụp ảnh menu mùa hè', days: 1, pay: 4000000, rep: 2, fans: 210 }),
    P('comtam', 'food', 'Chuỗi Cơm Tấm Sườn Mật Ong', 'Sườn Mật Ong', 2, { rep: 22, fans: 1700, stat: { improv: 30 } }, { title: 'Quay quảng cáo bữa trưa văn phòng', days: 1, pay: 10500000, rep: 3, fans: 650 }),
    P('socola', 'food', 'Sô-cô-la Ngọt Ngào', 'Ngọt Ngào', 3, { rep: 46, fans: 8500, stat: { visual: 50, acting: 38 } }, { title: 'Đóng phim ngắn quảng cáo Valentine', days: 2, pay: 36000000, rep: 5, fans: 2900 }),
    P('suathanh', 'food', 'Sữa Tươi Đồng Xanh', 'Đồng Xanh', 4, { rep: 70, fans: 33000, stat: { visual: 60, improv: 50 } }, { title: 'Đại sứ chiến dịch sữa học đường', days: 3, pay: 130000000, rep: 10, fans: 10500 }, true),

    /* Khu Công Nghệ */
    P('saclap', 'tech', 'Sạc Dự Phòng Sạc Lẹ', 'Sạc Lẹ', 1, { rep: 8, fans: 220, stat: { improv: 24 } }, { title: 'Quay clip đập hộp sạc dự phòng', days: 1, pay: 3600000, rep: 2, fans: 200 }),
    P('apphoc', 'tech', 'Ứng Dụng Học Tiếng Chăm Chỉ', 'Chăm Chỉ', 2, { rep: 20, fans: 1500, stat: { improv: 30 } }, { title: 'Quay video học ngoại ngữ cùng app', days: 1, pay: 9500000, rep: 3, fans: 600 }),
    P('loaxinh', 'tech', 'Loa Mini Xinh Xắn', 'Xinh Xắn', 2, { rep: 27, fans: 2400, stat: { vocal: 38 } }, { title: 'Hát live quảng bá loa mới', days: 1, pay: 12500000, rep: 3, fans: 800 }),
    P('mayanh', 'tech', 'Máy Ảnh Khoảnh Khắc', 'Khoảnh Khắc', 3, { rep: 50, fans: 11000, stat: { visual: 55 } }, { title: 'Chụp bộ ảnh du lịch quảng bá máy ảnh', days: 3, pay: 46000000, rep: 6, fans: 3600 }),
    P('xemay', 'tech', 'Xe Máy Điện Gió Mát', 'Gió Mát', 4, { rep: 76, fans: 48000, stat: { visual: 66, acting: 55 } }, { title: 'Gương mặt mẫu xe máy điện', days: 4, pay: 160000000, rep: 11, fans: 13500 }, true),

    /* Đại lộ Xa Xỉ */
    P('tuixach', 'luxury', 'Túi Da Thủ Công Mộc', 'Mộc', 2, { rep: 34, fans: 4500, stat: { visual: 50 } }, { title: 'Chụp ảnh bộ sưu tập túi da', days: 1, pay: 19000000, rep: 4, fans: 1100 }),
    P('kinhmat', 'luxury', 'Kính Mắt Aurora', 'Aurora', 2, { rep: 36, fans: 5000, stat: { visual: 52 } }, { title: 'Gương mặt dòng kính râm mùa hè', days: 1, pay: 21000000, rep: 4, fans: 1200 }),
    P('ngocphu', 'luxury', 'Ngọc Trai Phú Quốc Hải Đăng', 'Hải Đăng', 3, { rep: 55, fans: 15000, stat: { visual: 60 } }, { title: 'Chụp ảnh trang sức ngọc trai', days: 2, pay: 58000000, rep: 7, fans: 4400 }),
    P('khachsan', 'luxury', 'Khách Sạn Sao Mai Resort', 'Sao Mai', 3, { rep: 60, fans: 19000, stat: { visual: 58, improv: 45 } }, { title: 'Quay phim quảng bá kỳ nghỉ', days: 3, pay: 68000000, rep: 8, fans: 5200 }),
    P('orient', 'luxury', 'Nước Hoa Orient Noir', 'Orient Noir', 4, { rep: 84, fans: 65000, stat: { visual: 76 } }, { title: 'Đại sứ hương nước hoa mới', days: 4, pay: 210000000, rep: 12, fans: 17000 }, true),
  );
})();
