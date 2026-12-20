/* Thương vụ với đối tác (nhiều loại việc), hợp đồng thương vụ, báo chí chỉ trích vắng mặt, cine tour theo buổi */
(function () {
  const G = (window.G = window.G || {});
  const D = G.D;

  /* ---- Các loại thương vụ khác theo khu phố. mult: so với việc chính của đối tác ---- */
  D.DEAL_TEMPLATES = {
    press: [
      { title: 'Trả lời phỏng vấn podcast', days: 1, pay: 0.7, rep: 0.8, fans: 0.9 },
      { title: 'Chụp bộ ảnh đón xuân', days: 1, pay: 1.2, rep: 1, fans: 1.2 },
      { title: 'Viết chuyên mục "Một ngày của thần tượng"', days: 2, pay: 1.4, rep: 1.2, fans: 1.1 },
      { title: 'Khách mời talkshow của tạp chí', days: 1, pay: 1.1, rep: 1.1, fans: 1.3 },
      { title: 'Quay video hậu trường buổi chụp', days: 1, pay: 0.8, rep: 0.8, fans: 1.2 },
    ],
    fashion: [
      { title: 'Livestream thử đồ cùng nhãn hàng', days: 1, pay: 0.8, rep: 0.8, fans: 1.3 },
      { title: 'Quay video phối đồ đi học', days: 1, pay: 0.9, rep: 0.9, fans: 1.1 },
      { title: 'Ngồi hàng ghế đầu tuần lễ thời trang', days: 1, pay: 1.3, rep: 1.3, fans: 1.2 },
      { title: 'Chụp bộ ảnh bộ sưu tập giới hạn', days: 2, pay: 1.4, rep: 1.1, fans: 1.1 },
      { title: 'Sự kiện khai trương cửa hàng mới', days: 1, pay: 1, rep: 1, fans: 1 },
    ],
    brand: [
      { title: 'Livestream bán hàng', days: 1, pay: 0.9, rep: 0.7, fans: 1.2 },
      { title: 'Chụp poster quảng bá', days: 1, pay: 0.8, rep: 0.9, fans: 0.9 },
      { title: 'Sự kiện tri ân khách hàng', days: 1, pay: 1, rep: 1, fans: 1.1 },
      { title: 'Đăng bài quảng cáo trên Phở bò', days: 1, pay: 0.6, rep: 0.6, fans: 0.8 },
      { title: 'Quay TVC dịp Tết', days: 2, pay: 1.5, rep: 1.2, fans: 1.3 },
    ],
    food: [
      { title: 'Livestream ăn thử món mới', days: 1, pay: 0.8, rep: 0.8, fans: 1.3 },
      { title: 'Chụp ảnh thực đơn mới', days: 1, pay: 0.9, rep: 0.9, fans: 0.9 },
      { title: 'Sự kiện ra mắt hương vị mới', days: 1, pay: 1.1, rep: 1.1, fans: 1.2 },
      { title: 'Làm nhân viên một ngày tại cửa hàng', days: 1, pay: 1, rep: 1.1, fans: 1.4 },
      { title: 'Quay quảng cáo mùa lễ hội', days: 2, pay: 1.4, rep: 1.1, fans: 1.2 },
    ],
    tech: [
      { title: 'Quay video mở hộp sản phẩm', days: 1, pay: 0.8, rep: 0.8, fans: 1.1 },
      { title: 'Sự kiện ra mắt sản phẩm mới', days: 1, pay: 1.2, rep: 1.2, fans: 1.2 },
      { title: 'Quay clip hướng dẫn tính năng', days: 1, pay: 0.9, rep: 0.8, fans: 0.9 },
      { title: 'Giao lưu cùng game thủ tại hội chợ', days: 1, pay: 1, rep: 1, fans: 1.3 },
      { title: 'Chụp ảnh quảng bá trên biển quảng cáo', days: 2, pay: 1.3, rep: 1.2, fans: 1.2 },
    ],
    luxury: [
      { title: 'Dự tiệc ra mắt bộ sưu tập', days: 1, pay: 0.9, rep: 1.2, fans: 1 },
      { title: 'Chụp ảnh tạp chí cùng nhãn hàng', days: 1, pay: 1.1, rep: 1.1, fans: 1.1 },
      { title: 'Cắt băng khai trương cửa hàng', days: 1, pay: 1, rep: 1.1, fans: 1 },
      { title: 'Quay phim ngắn thương hiệu', days: 3, pay: 1.6, rep: 1.3, fans: 1.3 },
      { title: 'Đeo trang sức dự lễ trao giải', days: 1, pay: 1.2, rep: 1.3, fans: 1.2 },
    ],
  };

  /* Mỗi đối tác: việc chính + 3 thương vụ khác của khu phố (cố định theo đối tác) */
  D.PARTNERS.forEach((p, i) => {
    const pool = D.DEAL_TEMPLATES[p.district] || [];
    const pick = [0, 1, 2, 3, 4].map((k) => pool[(i * 2 + k) % pool.length]).filter(Boolean).slice(0, 3);
    p.deals = [
      { key: 'main', title: p.job.title, days: p.job.days, pay: p.job.pay, rep: p.job.rep, fans: p.job.fans },
      ...pick.map((t, k) => ({
        key: 'd' + k,
        title: t.title,
        days: t.days,
        pay: Math.round((p.job.pay * t.pay) / 100000) * 100000,
        rep: Math.max(1, Math.round(p.job.rep * t.rep)),
        fans: Math.round(p.job.fans * t.fans),
      })),
    ];
  });

  /* Người đại diện ký hợp đồng phía đối tác */
  D.PARTNER_REPS = ['Nguyễn Minh Khoa', 'Trần Bảo Ngọc', 'Lê Hoàng Phúc', 'Phạm Thu Hà', 'Võ Gia Huy', 'Đặng Khánh Linh', 'Bùi Quốc Anh', 'Hồ Mỹ Duyên', 'Đỗ Thanh Tùng', 'Ngô Phương Thảo', 'Huỳnh Đức Trí', 'Phan Ngọc Ánh'];
  D.DEAL_PENALTY = 0.3; // vắng mặt: bồi thường 30% thù lao theo hợp đồng

  /* ---- Báo chí & mạng xã hội chỉ trích chuyện vắng mặt ---- */
  D.ABSENT_NEWS = {
    job: [
      ['{name} "cho leo cây" {partner}, hợp đồng bị hủy', 'Phía nhãn hàng cho biết cả ê-kíp đã chờ hàng giờ nhưng nghệ sĩ không xuất hiện. Công ty quản lý chưa lên tiếng.'],
      ['{partner} lên tiếng sau khi {name} vắng mặt không lý do', 'Đại diện nhãn hàng bày tỏ thất vọng và xác nhận sẽ yêu cầu bồi thường theo hợp đồng.'],
      ['Thái độ làm việc của {name} bị đặt dấu hỏi', 'Sau vụ bỏ buổi làm việc với {partner}, nhiều người cho rằng nghệ sĩ trẻ thiếu chuyên nghiệp.'],
      ['Ê-kíp quảng cáo "dở khóc dở cười" vì {name} không tới', 'Studio đã dựng xong bối cảnh, người mẫu chính lại vắng mặt khiến buổi chụp phải hủy.'],
    ],
    filming: [
      ['{name} vắng mặt ở phim trường "{film}", đoàn phim phải đổi lịch', 'Nhiều cảnh quay bị dời lại, ê-kíp được cho là rất bức xúc.'],
      ['Đạo diễn "{film}" không giấu được bực bội vì {name}', 'Nguồn tin cho biết diễn viên không có mặt dù lịch quay đã được thông báo từ trước.'],
    ],
    fired: [
      ['{name} bị thay vai trong "{film}" vì liên tục vắng mặt', 'Đoàn phim cho biết đã nhiều lần liên hệ nhưng diễn viên không có mặt ở phim trường.'],
      ['Chính thức: "{film}" tìm diễn viên mới thay {name}', 'Nhà sản xuất cho biết không thể tiếp tục chờ đợi vì tiến độ phim bị ảnh hưởng nghiêm trọng.'],
    ],
    presscon: [
      ['{name} vắng mặt không lý do tại họp báo "{film}"', 'Ê-kíp phải xin lỗi báo chí vì diễn viên không xuất hiện như đã thông báo.'],
      ['Ghế trống của {name} gây chú ý ở họp báo "{film}"', 'Phóng viên liên tục hỏi về sự vắng mặt, nhà sản xuất chỉ trả lời ngắn gọn "có lý do riêng".'],
    ],
    premiere: [
      ['Buổi công chiếu "{film}" thiếu vắng {name}', 'Khán giả tới xem để gặp diễn viên nhưng chỉ thấy tấm poster.'],
    ],
    cinetour: [
      ['Khán giả {city} hụt hẫng vì {name} không tới cine tour "{film}"', 'Nhiều người đã mua vé từ sớm với hy vọng được giao lưu cùng diễn viên.'],
      ['{name} "bỏ bom" buổi giao lưu "{film}" tại {city}', 'Nhà sản xuất phải xin lỗi khán giả ngay tại rạp.'],
    ],
  };
  D.ABSENT_GOSSIP = [
    '🍿 Hóng nè: {name} vừa "bùng" lịch {what}. Chuyên nghiệp ở đâu vậy trời?',
    '🍿 Nghe đồn ê-kíp {what} chờ {name} cả buổi mà không thấy đâu. Công ty quản lý kiểu gì vậy?',
    '🍿 Mới nổi chút mà đã bỏ lịch {what}, {name} ơi là {name}…',
    '🍿 Ai ở hiện trường {what} hôm nay không? Nghe nói {name} không tới, đối tác giận lắm.',
    '🍿 Thêm một lần vắng mặt của {name} ({what}). Fan chắc mệt lắm rồi.',
  ];

  /* ---- Cine tour: nhà sản xuất mời từng buổi giao lưu ---- */
  D.TOUR_CITIES = ['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ', 'Huế', 'Nha Trang', 'Đà Lạt', 'Quy Nhơn', 'Vinh', 'Buôn Ma Thuột', 'Hạ Long', 'Biên Hòa', 'Vũng Tàu'];
  D.TOUR_KINDS = ['Giao lưu sau suất chiếu', 'Ký tặng poster tại rạp', 'Chào khán giả suất chiếu tối', 'Gặp gỡ fan tại sảnh rạp'];
  D.SLOT_LABEL.cinetour = 'Cine tour';
  D.NPC_TEXT.tourInvite = [
    '{Boss} ơi, nhà sản xuất "{film}" gửi lời mời cine tour cho {name}. Có nhiều buổi lắm, {boss} chọn buổi nào đi thì nhớ là phải đi đó nha, buổi nào không chọn thì không sao.',
    'Báo {boss}: đoàn phim "{film}" mời {name} đi cine tour. Mình chọn buổi nào thì phải có mặt buổi đó, không là bị chê vắng mặt ạ.',
  ];
})();
