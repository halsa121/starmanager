/* V6: tin nhắn mới trong app Tin nhắn (giữ nguyên app, chỉ thêm chủ đề). Trả lời: { label, mood, close, stress, stamina, money, loyalty, diary, back } */
(function () {
  const D = window.G.D, IB = D.INBOX;
  const R = (label, mood, close, stress, back, more) => Object.assign({ label, mood, close, stress, back }, more);
  Object.assign(IB, {
    adult18: {
      lines: [
        'Chủ tịch ơi em chính thức đủ 18 tuổi rồi, từ nay em tập toàn thời gian được rồi ạ!',
        'Báo cáo Chủ tịch: hôm nay em 18 tuổi! Em cất cặp sách vô tủ rồi, mai tám giờ sáng em có mặt ở phòng tập ạ 🎂',
        'Em lớn rồi Chủ tịch ơi! Tối nay em được ở lại phòng tập muộn hơn các bạn nhỏ chưa ạ?',
      ],
      replies: [
        R('🎂 Chúc mừng em, người lớn rồi nhé', 12, 12, -6, ['Em cảm ơn Chủ tịch! Em ăn hai miếng bánh luôn ạ', 'Hihi nghe Chủ tịch nói câu đó em thấy mình cao thêm hai phân'], { diary: 'Chủ tịch là người đầu tiên chúc mừng mình 18 tuổi.' }),
        R('📚 Vẫn phải học thêm điều mới mỗi ngày đó', 4, 7, -2, ['Dạ, em đăng ký lớp ngoại ngữ buổi sáng rồi ạ', 'Vâng ạ, em không bỏ sách đâu!']),
        R('⚖️ Tập vừa sức thôi, đừng ham quá', 6, 9, -5, ['Dạ em nhớ ạ. Em chừa một buổi để thở', 'Chủ tịch dặn thì em nghe ạ']),
      ],
    },
    curfew: {
      lines: [
        'Chủ tịch ơi em về tới phòng rồi ạ. Hơn mười giờ, mắt em díp hết lại mà còn bài Văn chưa làm…',
        'Hôm nay diễn vui lắm ạ. Mà… mai em có tiết kiểm tra đầu giờ, em sợ ngủ quên quá Chủ tịch',
        'Em ngồi trên xe về mà ngủ lúc nào không hay. Chị quản lý phải bế cặp giùm em luôn ạ',
        'Mẹ em nhắn hỏi sao giờ này chưa ngủ. Em không biết trả lời sao cho mẹ đỡ lo…',
      ],
      replies: [
        R('📞 Mình sẽ gọi xin phép thầy cô giúp em', 8, 13, -8, ['Thật ạ? Em nhẹ cả người. Em cảm ơn Chủ tịch nhiều', 'Em ngủ đây ạ. Mai em học bù chăm lắm luôn'], { diary: 'Chủ tịch gọi xin phép thầy giúp mình. Tối nay ngủ ngon.' }),
        R('🥛 Uống sữa rồi ngủ ngay đi em', 5, 8, -5, ['Dạ em uống hết rồi ạ. Chủ tịch cũng ngủ sớm nha', 'Em tắt đèn liền đây ạ'], { stamina: 4 }),
        R('💪 Cố lên, nổi tiếng thì phải chịu', -8, -8, 6, ['Dạ… em cố ạ', 'Vâng ạ. Em làm bài tiếp đây']),
      ],
    },
    studyhi: {
      lines: [
        'Chủ tịch ơi, hôm nay em được 9 điểm Toán đó ạ! Lâu lắm rồi em mới được 9',
        'Ở trường ai cũng hỏi em bao giờ đi tập lại. Em bảo thi xong đã, Chủ tịch hứa giữ chỗ cho em rồi mà',
        'Em vẫn khởi động giọng mỗi sáng đó Chủ tịch. Hàng xóm quen rồi, không ai gõ cửa nữa ạ',
      ],
      replies: [
        R('🎒 Cứ học cho tốt, chỗ của em còn nguyên', 10, 10, -5, ['Dạ! Em thi xong là em chạy tới công ty liền', 'Em đọc cho mẹ nghe rồi, mẹ cười hoài ạ'], { diary: 'Chủ tịch nói chỗ của mình vẫn còn nguyên. Học bài thấy vô đầu hơn hẳn.' }),
        R('📖 Gửi em ít sách tham khảo nhé', 7, 9, -3, ['Em nhận được thùng sách rồi ạ, nặng ghê luôn!', 'Em cảm ơn Chủ tịch, em làm từ trang một liền'], { money: 600000 }),
      ],
    },
    healhi: {
      lines: [
        'Chủ tịch ơi, sáng nay em chạy bộ được ba cây số. Không phải để giữ dáng, chỉ vì trời đẹp thôi ạ',
        'Em ngủ được rồi Chủ tịch! Ngủ thiệt là sâu, tới khi con mèo đạp lên mặt mới dậy',
        'Mấy hôm nay em không mở mạng. Yên tĩnh lắm ạ. Công ty mình vẫn ổn chứ Chủ tịch?',
      ],
      replies: [
        R('🌿 Công ty ổn cả, em cứ nghỉ đi', 9, 11, -8, ['Dạ. Nghe vậy em yên tâm nằm tiếp ạ', 'Em cảm ơn Chủ tịch. Em sẽ khỏe lại thật mà'], { diary: 'Chủ tịch bảo cứ nghỉ đi. Hai chữ đó nhẹ như mây.' }),
        R('🍲 Mai mình ghé, em muốn ăn gì?', 11, 14, -6, ['Thật ạ? Vậy cho em xin tô bún riêu, nhiều rau nha Chủ tịch!', 'Trời ơi em dọn nhà liền đây ạ'], { money: 500000, diary: 'Chủ tịch ghé chơi, mang theo bún riêu. Không ai nói chuyện công việc.' }),
        R('📅 Khi nào thì em về được?', -6, -7, 5, ['Dạ… em cũng chưa biết nữa ạ', 'Em sẽ cố nhanh ạ…']),
      ],
    },
    abroadhi: {
      lines: [
        'Chủ tịch ơi, bên này trời lạnh lắm ạ. Mà em tự gọi được món bằng tiếng của họ rồi đó',
        'Em vừa diễn thử ở lớp, thầy khen em có bản lĩnh sân khấu. Em bảo là nhờ công ty mình rèn đó ạ',
        'Đêm nào em cũng mở lại mấy tấm hình ở công ty. Mọi người khỏe không ạ?',
      ],
      replies: [
        R('🧣 Giữ ấm nhé, cả công ty nhớ em', 10, 10, -6, ['Em quấn hai cái khăn rồi ạ. Em cũng nhớ mọi người lắm', 'Đọc xong em khóc một chút thôi, một chút thôi ạ'], { diary: 'Đọc tin của Chủ tịch giữa trời lạnh, tự nhiên ấm hẳn.' }),
        R('🎓 Học được gì hay thì về dạy các em', 6, 7, -3, ['Dạ em ghi kín hai quyển sổ rồi ạ!', 'Em hứa về là mở lớp liền']),
      ],
    },
    homealone: {
      lines: [
        'Chủ tịch ơi em dọn vào nhà mới rồi ạ! Lần đầu tiên em có cái bếp của riêng mình',
        'Tối nay em tự nấu cơm. Hơi khét một chút, mà là cơm nhà em nấu ạ 🍚',
        'Ở một mình yên tĩnh lắm Chủ tịch. Em ngủ được tám tiếng liền, lâu rồi mới vậy',
      ],
      replies: [
        R('🪴 Mình gửi em chậu cây mừng nhà mới', 9, 10, -4, ['Em đặt ngay cửa sổ rồi ạ, đẹp ghê luôn', 'Em sẽ tưới mỗi ngày, hứa luôn!'], { money: 400000, diary: 'Chủ tịch tặng chậu cây mừng nhà mới. Đặt tên nó là Lộc.' }),
        R('🔒 Nhớ khóa cửa cẩn thận nhé', 4, 8, -2, ['Dạ em lắp thêm hai cái chốt rồi ạ', 'Vâng ạ, ai gọi cửa em cũng nhìn qua mắt thần trước']),
      ],
    },
    revealed: {
      lines: [
        'Chủ tịch ơi, em đọc báo rồi ạ. Tay em run quá, em không biết nên nói gì bây giờ…',
        'Em xin lỗi vì giấu Chủ tịch. Em định qua Tết mới kể ạ',
      ],
      replies: [
        R('🫂 Không sao, có mình ở đây', 12, 14, -10, ['Em cảm ơn Chủ tịch… Em khóc nãy giờ, giờ đỡ rồi ạ', 'Nghe Chủ tịch nói vậy em mới dám mở cửa ra ngoài'], { diary: 'Tưởng bị mắng, vậy mà Chủ tịch hỏi mình ăn gì chưa.' }),
        R('📵 Tạm tắt điện thoại, để công ty lo', 6, 9, -7, ['Dạ em tắt đây ạ', 'Vâng ạ, em tin Chủ tịch']),
      ],
    },
    babyhi: {
      lines: [
        'Chủ tịch ơi, bé nhà em biết cười rồi ạ! Em mở nhạc của em cho bé nghe, bé đạp chân đúng nhịp luôn',
        'Đêm qua em thức tới ba giờ. Hồi chạy tour còn không mệt bằng thay tã đâu Chủ tịch ạ 😂',
      ],
      replies: [
        R('🍼 Gửi hai mẹ con, bố con ít đồ nhé', 10, 11, -6, ['Trời ơi cái áo nhỏ xíu dễ thương quá Chủ tịch ơi', 'Cả nhà em cảm ơn Chủ tịch nhiều lắm ạ'], { money: 1200000, diary: 'Chủ tịch gửi cho bé một chiếc áo len bé xíu. Nhìn mà muốn khóc.' }),
        R('🌙 Tranh thủ ngủ lúc bé ngủ nha', 6, 8, -4, ['Dạ em ngủ liền đây ạ, bé vừa ngủ xong', 'Vâng ạ, em nghe lời']),
      ],
    },
  });
})();
