/* Cơ sở vật chất: 10 cấp trụ sở (điều kiện thăng cấp, sức chứa riêng cho nghệ sĩ và thực tập sinh),
   ký túc xá, sức chứa từng phòng và 10 cấp trang thiết bị của phòng tập. */
(function () {
  const D = window.G.D;
  const TR = 1e6, TY = 1e9;

  /* capacity: số nghệ sĩ đã ký hợp đồng · trainees: số thực tập sinh · sets: mỗi loại phòng tập có mấy phòng
     need: điều kiện để chuyển lên cấp này (debuted, fans, rooms = tổng cấp 4 loại phòng tập, days, jobs, rep, albums, awards) */
  D.OFFICES = [
    { level: 1, name: 'Tầng hầm ẩm thấp', rent: 8 * TR, capacity: 2, trainees: 4, sets: 1, buyName: 'Mua lại tầng hầm', price: 0.9 * TY, desc: 'Tường loang nước, đèn chập chờn, nhưng là nơi giấc mơ bắt đầu.' },
    { level: 2, name: 'Tầng hầm mới sửa', rent: 12 * TR, capacity: 3, trainees: 6, sets: 1, buyName: 'Mua tầng hầm đã sửa', price: 1.4 * TY, desc: 'Tường chống thấm, sơn mới, đèn sáng. Vẫn dưới lòng đất nhưng đã ra dáng công ty.', need: { debuted: 1, fans: 3000, rooms: 6, days: 60 } },
    { level: 3, name: 'Nhà phố mặt tiền', rent: 22 * TR, capacity: 5, trainees: 8, sets: 1, buyName: 'Mua nhà phố mặt tiền', price: 3.2 * TY, desc: 'Rời tầng hầm, lên hẳn mặt đường. Có cửa sổ, nắng sớm và biển tên ai cũng thấy.', need: { debuted: 2, fans: 20000, rooms: 10, jobs: 20 } },
    { level: 4, name: 'Nhà phố thông hai căn', rent: 34 * TR, capacity: 6, trainees: 10, sets: 2, buyName: 'Mua hai căn nhà phố', price: 4.8 * TY, desc: 'Đập tường thông hai căn, mỗi bộ môn có hai phòng tập.', need: { debuted: 3, fans: 100000, rooms: 14, jobs: 60, rep: 35 } },
    { level: 5, name: 'Tòa văn phòng nhỏ', rent: 48 * TR, capacity: 8, trainees: 13, sets: 2, buyName: 'Mua tòa văn phòng nhỏ', price: 7 * TY, desc: 'Có thang máy, sảnh đón khách và chỗ cho đội quản lý.', need: { debuted: 4, fans: 220000, rooms: 18, albums: 2, rep: 45 } },
    { level: 6, name: 'Tòa văn phòng kính', rent: 65 * TR, capacity: 9, trainees: 16, sets: 2, buyName: 'Mua tòa văn phòng kính', price: 9.5 * TY, desc: 'Mặt kính sáng bóng, fan hay đứng chụp ảnh check-in.', need: { debuted: 5, fans: 450000, rooms: 22, jobs: 150, rep: 55 } },
    { level: 7, name: 'Trụ sở riêng giữa phố', rent: 88 * TR, capacity: 11, trainees: 20, sets: 3, buyName: 'Mua trụ sở giữa phố', price: 13 * TY, desc: 'Mỗi bộ môn có ba phòng tập, chuẩn quốc tế.', need: { debuted: 7, fans: 800000, rooms: 26, albums: 5, rep: 65 } },
    { level: 8, name: 'Trụ sở có sân khấu mini', rent: 112 * TR, capacity: 12, trainees: 23, sets: 3, buyName: 'Mua trụ sở có sân khấu', price: 18 * TY, desc: 'Tầng trệt có sân khấu nhỏ để đánh giá cuối tháng.', need: { debuted: 8, fans: 1300000, rooms: 30, jobs: 350, awards: 1, rep: 72 } },
    { level: 9, name: 'Khu phức hợp giải trí', rent: 140 * TR, capacity: 13, trainees: 26, sets: 3, buyName: 'Mua khu phức hợp', price: 25 * TY, desc: 'Quán cà phê, cửa hàng lưu niệm và phòng tập chung một khu.', need: { debuted: 10, fans: 2000000, rooms: 34, albums: 12, awards: 3, rep: 80 } },
    { level: 10, name: 'Tháp giải trí Ngôi Sao', rent: 180 * TR, capacity: 15, trainees: 30, sets: 3, buyName: 'Mua tòa tháp', price: 35 * TY, desc: 'Biểu tượng của làng giải trí, sáng đèn suốt đêm.', need: { debuted: 12, fans: 3000000, rooms: 38, jobs: 700, awards: 6, rep: 88 } },
  ];
  D.OFFICE_MAX = D.OFFICES.length;
  D.BASEMENT_MAX = 2;      // cấp 1–2 còn ở tầng hầm, từ cấp 3 mới lên mặt đất
  D.OFFICE_FROM_OLD = { 1: 1, 2: 3, 3: 5, 4: 7, 5: 10 }; // bản lưu cũ chỉ có 5 cấp
  D.START_PICKS = 2;       // số thực tập sinh chọn lúc lập công ty
  D.MOVE_FEE_MONTHS = 3;   // chuyển tới nơi thuê mới: đặt cọc 3 tháng tiền thuê
  D.MANAGER_MIN_LEVEL = 5;

  D.DORMS = [
    { level: 1, name: 'Phòng trọ tập thể', rooms: 2, beds: 4, bonus: 0, upkeep: 3 * TR, cost: 0, desc: 'Hai phòng chật, nằm sát nhau.' },
    { level: 2, name: 'Ký túc xá tiêu chuẩn', rooms: 5, beds: 4, bonus: 4, upkeep: 8 * TR, cost: 150 * TR, desc: 'Giường tầng mới, có máy lạnh.' },
    { level: 3, name: 'Căn hộ dịch vụ', rooms: 12, beds: 3, bonus: 8, upkeep: 18 * TR, cost: 450 * TR, desc: 'Phòng ba người, có người dọn dẹp mỗi ngày.' },
    { level: 4, name: 'Khu nhà nghệ sĩ', rooms: 18, beds: 3, bonus: 12, upkeep: 35 * TR, cost: 1200 * TR, desc: 'Có phòng gym và bếp dinh dưỡng.' },
    { level: 5, name: 'Làng nghệ sĩ', rooms: 28, beds: 3, bonus: 15, upkeep: 60 * TR, cost: 2500 * TR, desc: 'Cả khu riêng có vườn, đủ chỗ cho mọi người.' },
  ];

  /* Sức chứa: mỗi phòng tập 5 người, phòng nghỉ rộng nhất 15 người */
  D.ROOM_CAP = 5;
  D.LOUNGE_CAP = 15;
  D.REST_HOME = 5;         // phòng nghỉ kín chỗ: nghỉ ở ký túc xá, hồi ít hơn mỗi buổi

  /* Cấp trang thiết bị phòng tập */
  D.PRACTICE_ROOMS = ['vocal', 'dance', 'acting', 'improv'];
  D.ROOM_MAX = 10;
  D.ROOM_BONUS = 0.025;    // mỗi cấp chỉ thêm 2,5% cơ hội lên điểm, cấp 10 là +22,5%
  D.ROOM_AHEAD = 1;        // phòng tập chỉ được hơn cấp công ty tối đa 1 cấp
  D.ROOM_COST = [0, 0, 12, 25, 45, 75, 120, 180, 260, 370, 500].map((x) => x * TR); // giá nâng LÊN cấp đó
  /* gear[i] = món có thêm ở cấp i + 1 */
  D.ROOM_GEAR = {
    vocal: ['Micro cũ dán băng keo', 'Đàn phím điện tử', 'Mút tiêu âm và sàn gỗ', 'Loa kiểm âm', 'Micro thu âm có màng lọc', 'Tường sơn mới, giá nhạc', 'Thảm và dây đèn ấm', 'Màn hình phân tích giọng', 'Đàn guitar và ghế tập', 'Bàn trộn âm và đĩa vàng'],
    dance: ['Cát-xét cũ', 'Hai tấm gương ghép', 'Sàn gỗ', 'Gương lớn kín tường', 'Thanh vịn', 'Tường sơn mới, ghế dài và nước', 'Dây đèn trang trí', 'Cặp loa lớn', 'Màn hình xem lại động tác', 'Đèn sân khấu đổi màu'],
    acting: ['Bục gỗ và tấm vải cũ', 'Ghế đạo diễn', 'Phông nền và sàn gỗ', 'Sân khấu gỗ', 'Rèm nhung', 'Tường sơn mới, bảng phân cảnh', 'Đèn vòng tạo dáng', 'Đèn chiếu sân khấu', 'Máy quay trên chân', 'Giá phục trang và gương hóa trang'],
    improv: ['Bìa các-tông và thùng gỗ', 'Bảng trắng', 'Thảm tròn và sàn gỗ', 'Ghế lười', 'Thùng đạo cụ', 'Tường sơn mới, giấy nhớ', 'Dây đèn ấm', 'Màn hình xem lại', 'Đồng hồ bấm giờ và chuông', 'Bục diễn mini có đèn neon'],
  };
})();
