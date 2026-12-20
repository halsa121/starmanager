/* Lịch trình công việc phải tự xếp vào Lịch + thêm tên phim */
(function () {
  const G = (window.G = window.G || {});
  const D = G.D;

  /* ---- Thêm tên phim cho từng thể loại ---- */
  const MORE_TITLES = {
    school: [
      'Lá Thư Trong Ngăn Bàn', 'Sân Trường Mùa Phượng', 'Cậu Bạn Khóa Trên', 'Giờ Ra Chơi Cuối Cùng', 'Đội Bóng Rổ Lớp 11A',
      'Nhật Ký Lớp Chuyên Văn', 'Câu Lạc Bộ Nhảy Đêm Thứ Sáu', 'Hội Học Sinh Bất Đắc Dĩ', 'Kỳ Thi Năm Mười Bảy Tuổi', 'Chiếc Xe Đạp Màu Xanh',
      'Thầy Chủ Nhiệm Siêu Quậy', 'Lớp Học Lúc Năm Giờ Chiều', 'Áo Dài Trắng Bay Bay', 'Chúng Ta Của Năm Cuối Cấp', 'Căng Tin Số 3',
      'Bí Mật Phòng Thí Nghiệm', 'Mối Tình Đầu Bàn Bên', 'Ban Nhạc Trường Mình', 'Kỷ Yếu Không Hẹn Trước', 'Tuổi Mười Tám Gõ Cửa',
      'Chuyện Học Trò Phố Núi', 'Trò Chơi Thủ Khoa', 'Ngày Hội Trường Mở', 'Lớp Trưởng Và Cô Nàng Đi Trễ', 'Hành Lang Tầng Hai',
    ],
    romance: [
      'Người Yêu Cũ Ở Tầng Trên', 'Hẹn Hò Theo Hợp Đồng', 'Nắng Ấm Đà Lạt', 'Yêu Nhầm Chị Đại', 'Cà Phê Đợi Một Người',
      'Gió Biển Mang Anh Về', 'Mùa Thu Lá Rơi Bên Hồ', 'Chàng Đầu Bếp Lạnh Lùng', 'Cô Dâu Bỏ Trốn', 'Bức Thư Tình Gửi Nhầm',
      'Tình Yêu Ở Trạm Xăng', 'Đơn Phương Mười Năm', 'Tiệm Hoa Góc Phố', 'Anh Là Định Mệnh Của Em', 'Ba Ngày Yêu Ở Hội An',
      'Sếp Tổng Và Cô Thực Tập', 'Chiếc Ô Màu Vàng', 'Hôn Lễ Của Người Ta', 'Một Mùa Đông Ấm', 'Em Là Nhà',
      'Hai Người Xa Lạ Trên Chuyến Bay Đêm', 'Hẹn Nhau Năm Ba Mươi', 'Tình Đầu Trở Lại', 'Mật Ngọt Phố Biển', 'Kẹo Bông Gòn',
    ],
    family: [
      'Ba Tôi Là Xe Ôm', 'Con Gái Của Mẹ', 'Nhà Có Năm Nàng Dâu', 'Tiệm Bánh Của Ngoại', 'Chuyện Nhà Bên Hẻm',
      'Mâm Cơm Chiều Thứ Bảy', 'Anh Hai Ơi', 'Về Quê Ăn Tết', 'Ông Bà Anh', 'Chuyến Đi Cuối Cùng Của Ba',
      'Mẹ Đơn Thân Và Cậu Út', 'Ngôi Nhà Trong Ngõ Nhỏ', 'Hai Chị Em Bán Bún', 'Đám Cưới Ở Quê', 'Bữa Cơm Đoàn Viên',
      'Ba Thế Hệ Một Mái Nhà', 'Con Về Rồi Mẹ Ơi', 'Gia Đình Siêu Quậy', 'Vườn Cau Của Nội', 'Tiệm Sửa Xe Của Bố',
      'Món Quà Sinh Nhật Muộn', 'Người Cha Thứ Hai', 'Chị Cả', 'Căn Bếp Không Tắt Lửa', 'Chuyện Hàng Xóm Láng Giềng',
    ],
    action: [
      'Mật Vụ Sài Gòn', 'Đường Đua Tử Thần', 'Biệt Kích Đêm Trăng', 'Lưới Thép', 'Truy Lùng Kẻ Phản Bội',
      'Cảnh Sát Cơ Động 113', 'Hắc Long', 'Võ Đường Cuối Cùng', 'Chiến Binh Sông Đà', 'Nhiệm Vụ Bất Khả Thi Ở Biển Đông Lạnh',
      'Thợ Săn Tiền Thưởng', 'Bóng Ma Bến Cảng', 'Cuộc Chiến Trên Cao Ốc', 'Vệ Sĩ Bất Đắc Dĩ', 'Phá Án Thần Tốc',
      'Đặc Vụ Hoa Sen', 'Băng Đảng Chợ Lớn', 'Trận Đấu Không Khoan Nhượng', 'Lửa Thép', 'Mười Hai Giờ Truy Đuổi',
      'Cảnh Giới Võ Thuật', 'Người Hùng Không Áo Choàng', 'Siêu Trộm Phố Cổ', 'Cú Nhảy Định Mệnh', 'Tuyến Đầu',
    ],
    mystery: [
      'Án Mạng Ở Biệt Thự Đồi Thông', 'Người Thứ Bảy Trên Du Thuyền', 'Chiếc Đồng Hồ Ngừng Chạy', 'Lời Khai Thứ Hai', 'Thám Tử Hẻm Số 9',
      'Mảnh Giấy Trong Túi Áo', 'Căn Phòng Khóa Trái', 'Bóng Người Sau Rèm', 'Vụ Mất Tích Lúc Bình Minh', 'Ký Ức Bị Xóa',
      'Mật Thư Tháng Chạp', 'Kẻ Giả Mạo', 'Hồ Sơ Số 0', 'Chuyến Xe Đêm Không Về', 'Đoàn Tàu Bắc Nam',
      'Sự Thật Dưới Đáy Hồ', 'Thám Tử Nghiệp Dư', 'Nhà Trọ Số 13', 'Bức Tranh Biết Nói', 'Tiếng Chuông Lúc Nửa Đêm',
      'Ván Cờ Sinh Tử', 'Vết Son Trên Ly', 'Người Đàn Ông Không Tên', 'Ba Giờ Sáng', 'Mê Cung Ký Ức',
    ],
    historical: [
      'Trường Ca Bạch Đằng', 'Thần Nữ Núi Tản', 'Kinh Thành Lửa Đỏ', 'Ngọc Bội Hoàng Gia', 'Nữ Y Cung Đình',
      'Mộng Hoa Lư', 'Hiệp Khách Áo Lam', 'Thiên Hạ Đệ Nhất Kiếm', 'Phố Hiến Phồn Hoa', 'Cô Đào Hát Ả Đầu',
      'Thuyền Rồng Trên Sông Hương', 'Tể Tướng Trẻ', 'Truyền Thuyết Hồ Gươm', 'Ngựa Ô Biên Ải', 'Nàng Công Chúa Trốn Cung',
      'Họa Sư Triều Nguyễn', 'Gươm Thiêng', 'Tiếng Trống Mê Linh', 'Cung Nữ Áo Tím', 'Ấn Kiếm Trấn Biên',
      'Quan Lớn Về Làng', 'Đại Hội Võ Lâm', 'Hoàng Hậu Hai Triều', 'Bến Nước Xưa', 'Trăng Rằm Kinh Bắc',
    ],
    horror: [
      'Chung Cư Ma Ám', 'Lời Nguyền Ngôi Đền Hoang', 'Đêm Mưa Ở Nhà Thờ Tổ', 'Gương Mặt Trong Gương', 'Con Búp Bê Biết Khóc',
      'Bệnh Viện Bỏ Hoang', 'Tiếng Hát Ru Lúc Nửa Đêm', 'Ngôi Trường Lúc 12 Giờ', 'Hồn Ma Váy Đỏ', 'Căn Hầm Bí Mật',
      'Người Đưa Đò Không Mặt', 'Rừng Tràm Đêm Trăng', 'Cô Dâu Ma', 'Chiếc Ghế Đung Đưa', 'Đêm Thứ Bốn Mươi Chín',
      'Cuộc Gọi Lúc 2 Giờ', 'Khách Sạn Cuối Đường', 'Tấm Ảnh Thờ', 'Mộ Gió', 'Thang Máy Tầng Mười Ba',
      'Bóng Đè', 'Ngôi Làng Trên Mặt Hồ', 'Cái Giếng Sau Nhà', 'Ma Lai', 'Ngày Giỗ',
    ],
    drama: [
      'Ánh Sáng Cuối Hẻm', 'Người Lao Công Và Cây Đàn', 'Những Đứa Trẻ Bến Phà', 'Cuộc Đời Thứ Hai', 'Gánh Hàng Rong',
      'Phố Không Mùa', 'Chuyến Xe Cuối Năm', 'Áo Cơm', 'Đứa Trẻ Trên Mái Nhà', 'Sau Cơn Mưa',
      'Bệnh Viện Đa Khoa Tỉnh', 'Người Mẹ Bán Vé Số', 'Thành Phố Của Những Giấc Mơ', 'Cánh Đồng Bất Tận Mùa Gặt', 'Lương Tháng Mười Ba',
      'Những Người Ở Trọ', 'Trạm Cứu Hộ Đêm', 'Người Thầy Vùng Cao', 'Vết Nứt', 'Ngày Không Có Mẹ',
      'Ước Mơ Bên Bờ Kênh', 'Công Nhân Ca Đêm', 'Bản Án Thứ Hai', 'Hẻm Cụt', 'Gió Đổi Chiều',
    ],
  };
  Object.entries(MORE_TITLES).forEach(([k, list]) => {
    const g = D.FILM_GENRES[k];
    if (g) g.titles = [...new Set([...g.titles, ...list])];
  });

  /* ---- Ngày khởi quay: có phim quay gần như ngay, có phim chờ cả tháng ---- */
  D.SHOOT_START = { near: [3, 10], far: [20, 75], farChance: 0.45 };
  /* Ngày làm việc của đối tác (sau khi chốt) */
  D.JOB_START = { near: [2, 6], far: [10, 35], farChance: 0.4 };
  /* Báo trước bao nhiêu ngày khi lịch chưa xếp */
  D.SCHED_REMIND_DAYS = 3;
  /* Vắng quay bao nhiêu ngày thì bị loại khỏi đoàn phim */
  D.FILM_ABSENT_LIMIT = 3;

  D.SLOT_LABEL = {
    filming: 'Quay phim', job: 'Công việc đối tác', presscon: 'Họp báo ra mắt', premiere: 'Công chiếu / Lên sóng', cinetour: 'Cine tour',
  };

  D.NPC_TEXT.schedRemind = [
    '{Boss} ơi, có lịch trình sắp tới mà em chưa thấy trong Lịch. Không xếp vào là tới ngày nghệ sĩ không có mặt đâu ạ.',
    'Em nhắc {boss} chút: mấy lịch dưới đây đã nhận rồi nhưng chưa có trong Lịch. Đối tác rất ghét chuyện vắng mặt.',
    'Báo {boss}: sắp tới ngày làm việc rồi mà lịch còn trống. {Boss} xếp giúp em để các bạn đi đúng giờ nha.',
  ];
  D.NPC_TEXT.absent = [
    '{Boss} ơi có chuyện rồi! Lịch không được xếp nên hôm nay nghệ sĩ không có mặt.',
    'Em vừa nhận điện thoại từ đối tác, họ rất bực vì nghệ sĩ của mình vắng mặt.',
    'Báo cáo {boss}: hôm nay mình lỡ hẹn với đối tác vì lịch chưa được xếp.',
  ];
})();
