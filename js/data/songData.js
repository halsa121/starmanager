/* Kho tên bài hát, tên album và tên bài song ca (tự đặt, không lấy tên bài hát có thật).
   Cách chọn: xem js/systems/songs.js */
(function () {
  const D = (window.G = window.G || {}).D;

  D.SONGS = {
    pop: [
      'Kẹo Bạc Hà', 'Lướt Sóng', 'Tim Đập Nhanh', 'Bắt Tín Hiệu', 'Đồng Hồ Chạy Sai', 'Ba Giây Đầu Tiên', 'Bong Bóng Xà Phòng', 'Thứ Bảy Màu Cam', 'Nhìn Qua Đây Một Cái', 'Vé Khứ Hồi',
      'Công Tắc Hạnh Phúc', 'Dưa Hấu Mùa Hè', 'Bấm Chuông Rồi Chạy', 'Giày Mới Của Em', 'Cười Lên Coi Nào', 'Bản Đồ Kho Báu', 'Trúng Tim Rồi', 'Một Hai Ba Yêu', 'Trạm Dừng Kế Tiếp', 'Vitamin Vui Vẻ',
      'Mèo Vàng Ngủ Trưa', 'Đổi Chỗ Cho Mình', 'Nắng Ghé Ban Công', 'Hẹn Lúc Bốn Giờ', 'Áo Mưa Vàng', 'Thư Tình Gấp Máy Bay', 'Soda Chanh', 'Vui Quá Giới Hạn',
    ],
    ballad: [
      'Mưa Trên Phố Cũ', 'Lời Chưa Kịp Gửi', 'Chiếc Ghế Bên Cửa Sổ', 'Căn Phòng Còn Sáng Đèn', 'Ngày Cậu Chuyển Đi', 'Chờ Một Tiếng Gõ Cửa', 'Mùa Đông Không Có Anh', 'Tin Nhắn Lưu Nháp', 'Người Lạ Trong Gương', 'Học Cách Nói Tạm Biệt',
      'Nửa Vòng Tay', 'Nơi Mình Từng Đứng', 'Quên Tắt Bài Hát Cũ', 'Thương Như Ngày Đầu', 'Bức Ảnh Bị Cắt Đôi', 'Nếu Hôm Ấy Trời Không Mưa', 'Đi Hết Con Đê', 'Hai Tách Trà Nguội', 'Lặng Thầm Sau Cánh Gà', 'Giữ Giùm Em Mùa Thu',
      'Về Muộn', 'Khăn Len Màu Khói', 'Đợi Hoa Sữa Rụng', 'Mẹ Vẫn Để Phần Cơm', 'Ngủ Ngon Nhé Nỗi Buồn', 'Chuyến Tàu Cuối', 'Tháng Chạp Gọi Tên', 'Sau Lưng Là Biển',
    ],
    rnb: [
      'Hai Giờ Sáng', 'Tầng Mười Bảy', 'Khói Trên Ly Cà Phê', 'Chậm Lại Một Nhịp', 'Nước Hoa Còn Vương', 'Đèn Vàng Ngã Tư', 'Nói Khẽ Vào Tai', 'Nhung', 'Trôi Theo Bassline', 'Màu Của Đêm',
      'Số Máy Không Tên', 'Gần Thêm Chút Nữa', 'Vị Mận Chín', 'Ánh Trăng Rơi Vào Ly', 'Chưa Muốn Về', 'Thang Máy Đi Lên', 'Mắt Nâu', 'Lụa', 'Trần Nhà Xoay Vòng', 'Đêm Trên Sân Thượng',
      'Ghế Sau', 'Hương Bưởi', 'Lạc Nhịp Vì Em', 'Bóng Đổ Trên Tường',
    ],
    hiphop: [
      'Đi Từ Con Số Không', 'Bụi Đường', 'Xóm Mình Đông Vui', 'Đếm Bước Lên Đỉnh', 'Micro Rè', 'Giày Rách Vẫn Chạy', 'Mười Tám Tầng Lầu', 'Nói Thẳng', 'Đừng Hỏi Bao Giờ', 'Túi Rỗng Đầu Đầy',
      'Cà Phê Đen Không Đường', 'Trùm Cuối', 'Bản Nháp Số Chín', 'Chợ Đêm', 'Vẽ Tên Lên Tường', 'Hẻm 47', 'Má Ơi Con Lên Hình', 'Khẩu Phần Ước Mơ', 'Vòng Xoay Dân Chơi', 'Lật Kèo',
      'Xe Buýt Số Tám', 'Thức Xuyên Deadline', 'Nhịp Tim Trống Kick', 'Cứ Để Tôi Kể',
    ],
    edm: [
      'Bật Đèn Lên', 'Sóng Âm', 'Nhảy Tới Khi Trời Sáng', 'Quá Tải', 'Mưa Laser', 'Một Triệu Vôn', 'Rung Sàn', 'Tia Chớp Hồng', 'Hạ Cánh Trên Mặt Trăng', 'Cầu Dao Tổng',
      'Trọng Lực Bằng Không', 'Đếm Ngược', 'Tốc Độ Ánh Sáng', 'Pháo Bông Trong Ngực', 'Nổ Tung Bầu Trời', 'Đêm Không Có Điểm Dừng', 'Neon Chạy Dài', 'Bùng Lên', 'Vượt Tường Âm Thanh', 'Tín Hiệu Từ Sao Hỏa',
      'Nhịp Số Tám', 'Xoay Đi Xoay Lại', 'Đốt Cháy Sân Khấu', 'Sét Đánh Hai Lần',
    ],
    indie: [
      'Ban Công Có Chậu Húng', 'Con Mèo Nhà Bên', 'Xe Đạp Tuột Xích', 'Chuyện Kể Bên Hiên', 'Mặt Trăng Nhỏ', 'Áo Sơ Mi Phơi Nắng', 'Tiệm Tạp Hóa Của Bà', 'Đi Lạc Cũng Vui', 'Mưa Trong Hẻm', 'Lá Thư Dưới Ngăn Bàn',
      'Hôm Nay Không Làm Gì', 'Cá Vàng Biết Nghe', 'Ngọn Đồi Có Gió', 'Trà Đá Vỉa Hè', 'Bài Hát Viết Vội', 'Giấy Gói Quà', 'Sáng Chủ Nhật', 'Nhà Có Cửa Màu Xanh', 'Cây Bàng Trước Ngõ', 'Vá Lại Chiều Nay',
      'Ngồi Nghe Quạt Quay', 'Đom Đóm Trong Lọ', 'Dắt Nhau Qua Cánh Đồng', 'Người Bán Kem Dạo',
    ],
    rock: [
      'Ngược Chiều Gió', 'Phá Vỡ Im Lặng', 'Dây Đàn Đứt', 'Hét Vào Cơn Bão', 'Đường Ray Cũ', 'Không Cúi Đầu', 'Lửa Trong Lồng Ngực', 'Những Kẻ Thức Sau Cùng', 'Tường Bê Tông', 'Bay Qua Vực',
      'Trái Tim Thép', 'Mặt Trời Lặn Phía Đông', 'Xé Tấm Bản Đồ', 'Tuổi Trẻ Có Tiếng Ồn', 'Đứng Dậy Lần Thứ Mười', 'Cơn Địa Chấn', 'Chạy Khỏi Thị Trấn', 'Mùa Hè Bốc Khói', 'Lời Thề Trên Xa Lộ', 'Ampli Mở Hết Cỡ',
      'Đàn Quạ Bay Về', 'Sáu Dây Sấm Sét', 'Đêm Trắng Ở Ga Xép', 'Không Ai Tắt Được Bọn Mình',
    ],
    synth: [
      'Máy Bán Nước Tự Động', 'Cao Tốc Ven Biển', 'Băng Cát Xét Mặt B', 'Hoàng Hôn Màu Tím', 'Ký Ức Bốn Mươi Hai Inch', 'Trạm Xăng Lúc Nửa Đêm', 'Mùa Hè Năm Chín Tám', 'Điện Thoại Bàn', 'Bụi Sao', 'Đèn Neon Biết Buồn',
      'Bảng Hiệu Nhấp Nháy', 'Tàu Điện Trên Cao', 'Thành Phố Thu Nhỏ', 'Kính Râm Và Biển', 'Tầng Thượng Khách Sạn Cũ', 'Phim Nhựa', 'Ngã Tư Pha Lê', 'Radio Không Ngủ', 'Đường Chân Trời Điện Tử', 'Mưa Pixel',
      'Hộp Đêm Trong Mơ', 'Sóng FM Tình Yêu', 'Người Lái Xe Đêm', 'Hồ Bơi Trên Mái Nhà',
    ],
  };
  /* Bài nào cũng hợp: ghép phần đầu với phần sau */
  D.SONG_PAIRS = {
    pre: ['Gửi', 'Chuyện Của', 'Khúc Hát Cho', 'Nhắn Tới', 'Bản Nhạc Của'],
    obj: [
      'Tháng Mười Hai', 'Cơn Mưa Đầu Mùa', 'Mặt Trời Nhỏ', 'Con Phố Cũ', 'Người Đến Sau', 'Ngày Hôm Qua', 'Chuyến Xe Đêm', 'Mùa Hoa Cải', 'Vì Sao Lạc', 'Cậu Bạn Bàn Bên', 'Thành Phố Biển', 'Ánh Đèn Cuối Phố',
      'Chú Mèo Trên Mái', 'Mùa Gió Chướng', 'Cô Gái Áo Vàng', 'Quán Quen Đầu Ngõ', 'Chiếc Ô Bỏ Quên', 'Dòng Sông Quê', 'Tuổi Hai Mươi', 'Kẻ Mộng Mơ',
    ],
  };
  D.OST_SONGS = [
    'Nếu Là Định Mệnh', 'Lần Đầu Ta Gặp', 'Trước Khi Phim Hết', 'Cảnh Quay Cuối', 'Người Trong Kịch Bản', 'Giữ Lấy Tay Em', 'Phía Bên Kia Khung Hình', 'Lời Thoại Bỏ Trống', 'Đoạn Kết Khác', 'Ở Lại Trong Giấc Mơ',
    'Kiếp Này Còn Nợ', 'Trăng Soi Mái Đình', 'Bí Mật Của Mùa Xuân', 'Tên Cậu Trong Nhật Ký', 'Gọi Tôi Bằng Tên Cũ', 'Khoảnh Khắc Mưa Ngừng', 'Vết Mực Trên Tay', 'Hẹn Ở Kiếp Sau',
  ];
  D.DUET_SONGS = [
    'Hai Đầu Thành Phố', 'Cùng Một Nhịp', 'Nửa Bài Hát', 'Gặp Nhau Giữa Đường', 'Đôi Ta Và Mưa', 'Chung Một Bầu Trời', 'Alo, Bạn Ơi', 'Vệ Tinh', 'Hát Cho Nhau', 'Ngoài Kia Có Bạn',
    'Hai Múi Giờ', 'Chia Nhau Tai Nghe', 'Cậu Hát Trước Đi', 'Bè Trầm Bè Bổng', 'Hai Vì Sao Cạnh Nhau', 'Một Ô Hai Người', 'Trái Dấu', 'Hẹn Nhau Ở Trạm Cuối', 'Song Song Rồi Cắt', 'Bên Này Bên Kia Sông',
    'Đối Đáp', 'Hai Ly Một Bàn', 'Mượn Vai Một Chút', 'Kẻ Tung Người Hứng', 'Nối Máy', 'Mảnh Ghép Còn Lại', 'Đổi Vai', 'Ngày Và Đêm',
  ];

  /* Tên album / EP / mini album */
  D.ALBUM_TITLES = [
    'Mùa Hè Rực Rỡ', 'Gửi Em Ngàn Sao', 'Bước Ra Ánh Sáng', 'Thành Phố Không Ngủ', 'Ký Ức Xanh', 'Nắng Tháng Ba', 'Hơi Thở Mùa Đông', 'Một Vòng Trái Đất', 'Phác Thảo', 'Tầng Khí Quyển', 'Những Căn Phòng', 'Hồi Âm',
    'Nhật Ký Mùa Mưa', 'Số Không Tròn', 'Bốn Mùa Trong Tủ Áo', 'Vườn Trên Mái', 'Từ Điển Của Tôi', 'Lớn Lên Trong Đêm', 'Khúc Dạo Đầu', 'Chương Một', 'Trang Giấy Trắng', 'Bình Minh Số Hai', 'Ga Đến', 'Ga Đi',
    'Hành Lý Xách Tay', 'Công Viên Nước', 'Tiệm Ảnh Thời Gian', 'Màu Nước', 'Đảo Của Những Giấc Mơ', 'Hộp Nhạc', 'Mặt Trời Trong Túi Áo', 'Đường Về Có Gió', 'Phòng Chờ', 'Bản Thể', 'Vùng Phủ Sóng', 'Cực Quang',
    'Kính Vạn Hoa', 'Bến Đỗ', 'Thư Viện Tiếng Ồn', 'Mười Hai Ngọn Nến', 'Thủy Triều', 'Khu Vườn Lúc Nửa Đêm', 'Chuyến Bay Sớm', 'Nốt Lặng', 'Đa Sắc', 'Hai Mươi Bốn Khung Hình', 'Tuổi Trẻ Có Hạn Dùng', 'Bên Trong Quả Cầu Tuyết',
    'Lò Xo', 'Trạng Thái Rắn', 'Tập Bay', 'Con Đường Tơ Lụa Mới', 'Sao Hôm Sao Mai', 'Vỏ Ốc', 'Dưới Tán Cây Đêm', 'Không Trọng Lượng', 'Bản Tin Trái Tim', 'Lễ Hội Mùa Thu', 'Ngày Mai Có Nắng', 'Viên Kẹo Cuối Cùng',
  ];
  /* Album của nhóm dự án T11 */
  D.PROJECT_GROUP_ALBUMS = [
    'Mảnh Ghép Đầu Tiên', 'Mười Một Mùa Hè', 'Hành Tinh Mới', 'Hẹn Gặp Lại Nhé', 'Ánh Sáng Cuối Đường', 'Chúng Ta Của Hôm Nay', 'Một Giấc Mơ Chung', 'Bản Tình Ca Tạm Biệt',
    'Sáu Tháng Rực Rỡ', 'Mười Một Vì Sao', 'Trước Khi Pháo Hoa Tắt', 'Đội Hình Trong Mơ', 'Chung Một Sân Khấu', 'Đồng Hồ Cát', 'Vạch Xuất Phát', 'Ngày Mình Gọi Tên Nhau', 'Mười Một Chiếc Micro', 'Thanh Xuân Có Hạn', 'Gọi Tên Mùa Hè', 'Hứa Rồi Nhé',
  ];
})();
