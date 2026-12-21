/* Dữ liệu app Tin nhắn & Cửa hàng */
(function () {
  const D = window.G.D;

  /* Tin nhắn nghệ sĩ gửi giám đốc. {ceo}: tên giám đốc, {work}: việc sắp tới, {home}: quê, {room}: bạn cùng phòng.
     Mỗi lựa chọn trả lời: mood, close (thân với giám đốc), stamina, money (chi), diary */
  D.INBOX = {
    tired: {
      lines: ['{ceo} ơi, mấy hôm nay em mệt quá, tập xong là nằm bẹp luôn 😮‍💨', 'Em xin lỗi nếu hôm nay tập không tốt, người em cứ uể oải sao ấy', 'Lịch dày quá {ceo} ạ, em sợ mình không theo kịp mọi người'],
      replies: [
        { label: '🛌 Tối nay ngủ sớm, mai đi tập muộn một chút', mood: 6, close: 6, stamina: 10, diary: '{ceo} cho em ngủ bù một chút, thương ghê.' },
        { label: '💪 Cố thêm chút nữa nhé, sắp tới rồi', mood: 1, close: 2, diary: '{ceo} động viên em cố thêm chút nữa.' },
        { label: '😐 Ai trong nghề cũng mệt mà', mood: -6, close: -6, diary: 'Nhắn cho {ceo} mà chỉ nhận được một câu lạnh tanh.' },
      ],
    },
    sad: {
      lines: ['{ceo} có rảnh không ạ, em muốn nói chuyện một chút…', 'Dạo này em hay nghĩ linh tinh, sợ mình không đủ giỏi', 'Hôm nay em lỡ khóc ở phòng tập, ngại quá'],
      replies: [
        { label: '🤗 Em làm tốt lắm rồi, có gì cứ kể mình nghe', mood: 10, close: 9, diary: 'Được {ceo} an ủi, nhẹ lòng hơn nhiều.' },
        { label: '🍜 Mai đi ăn cùng cả nhóm nhé, công ty mời', mood: 12, close: 7, money: 1500000, diary: '{ceo} mời cả nhóm đi ăn để em vui lên.' },
        { label: '📌 Tập trung vào công việc đi em', mood: -4, close: -4, diary: '{ceo} bảo em tập trung vào công việc. Ừ thì… cố vậy.' },
      ],
    },
    happy: {
      lines: ['Hôm nay em vui lắm {ceo} ơi! Cảm ơn công ty nhiều 🥹', 'Em vừa đọc bình luận của fan, toàn lời dễ thương thôi', 'Báo cáo {ceo}: hôm nay em tập được động tác khó rồi nha!'],
      replies: [
        { label: '🎉 Giỏi quá! Giữ phong độ nhé', mood: 4, close: 6, diary: '{ceo} khen em giỏi, vui cả tối.' },
        { label: '👍', mood: 1, close: 2 },
      ],
    },
    work: {
      lines: ['Mai em đi {work} rồi, hồi hộp quá {ceo} ơi', 'Em đang chuẩn bị cho {work}, mong là không làm công ty thất vọng', '{ceo} ơi, {work} sắp tới em nên chuẩn bị gì thêm ạ?'],
      replies: [
        { label: '📋 Ngủ đủ giấc, đến sớm 15 phút là được', mood: 3, close: 4, stamina: 4, diary: 'Nghe lời {ceo}: ngủ đủ, đến sớm.' },
        { label: '🌟 Cứ là chính mình, em sẽ làm tốt', mood: 6, close: 5, diary: '{ceo} tin em sẽ làm tốt!' },
        { label: '⚠️ Đừng để xảy ra sai sót đấy', mood: -3, close: -2, diary: 'Hơi áp lực vì lời nhắc của {ceo}.' },
      ],
    },
    homesick: {
      lines: ['Em nhớ nhà quá {ceo} ơi, nhớ món mẹ nấu ở {home}', 'Hôm nay gọi video cho gia đình xong em buồn mãi', 'Ở đây vui nhưng nhiều lúc em thấy lạc lõng lắm'],
      replies: [
        { label: '🏠 Cuối tuần cho em về thăm nhà một hôm', mood: 14, close: 8, stamina: 6, money: 2000000, diary: '{ceo} cho em về thăm nhà, sướng quá!' },
        { label: '📞 Gọi cho gia đình thường xuyên nhé, công ty là nhà thứ hai', mood: 5, close: 5, diary: '{ceo} bảo công ty là nhà thứ hai của em.' },
      ],
    },
    roommate: {
      lines: ['{ceo} ơi, em với {room} lại cãi nhau rồi…', 'Ở chung phòng với {room} em thấy hơi ngột ngạt ạ', 'Em không biết nói sao với {room} nữa, tụi em lệch giờ sinh hoạt quá'],
      replies: [
        { label: '🤝 Để mình nói chuyện với cả hai', mood: 4, close: 6, diary: '{ceo} hứa sẽ nói chuyện với cả hai đứa.' },
        { label: '🙏 Nhường nhịn nhau một chút nhé', mood: 1, close: 2 },
        { label: '🔁 Sẽ xem lại việc xếp phòng', mood: 5, close: 4, diary: '{ceo} bảo sẽ xem lại chuyện xếp phòng.' },
      ],
    },
    debut: {
      lines: ['{ceo} ơi, bao giờ em mới được ra mắt ạ? 🥺', 'Em tập lâu rồi, em có làm gì chưa tốt không ạ?', 'Bạn cùng lứa với em ở công ty khác ra mắt rồi…'],
      replies: [
        { label: '🌱 Sắp rồi, công ty đang chuẩn bị kỹ cho em', mood: 8, close: 6, diary: '{ceo} nói em sắp được ra mắt rồi!' },
        { label: '📈 Cố lên thêm phần nhảy và hát nhé', mood: 2, close: 3, diary: '{ceo} dặn em luyện thêm.' },
        { label: '⏳ Chưa đến lúc đâu', mood: -6, close: -3, diary: 'Hỏi chuyện ra mắt mà vẫn chưa có câu trả lời.' },
      ],
    },
    fans: {
      lines: ['Fan gửi quà lên công ty nhiều quá {ceo} ơi, em cảm động ghê', 'Hôm nay có bạn fan viết thư tay dài ba trang cho em đó', 'Em muốn làm gì đó cảm ơn fan, {ceo} thấy sao ạ?'],
      replies: [
        { label: '💌 Viết thư cảm ơn đăng lên Phở bò nhé', mood: 4, close: 4, loyalty: 2, diary: 'Viết thư cảm ơn fan, mong mọi người đọc được.' },
        { label: '🎁 Công ty sẽ gửi quà đáp lễ cho fan', mood: 5, close: 5, loyalty: 4, money: 5000000, diary: 'Công ty gửi quà đáp lễ cho fan, em vui lắm!' },
      ],
    },
    chat: {
      lines: ['{ceo} ăn cơm chưa ạ? Đừng làm việc khuya quá nha', 'Hôm nay trời đẹp ghê, em vừa ra ban công hóng gió', 'Em vừa nghe một bài hát hay lắm, gửi {ceo} nghe thử nha 🎧', 'Ở ký túc xá đang nấu lẩu, {ceo} ghé ăn không ạ?'],
      replies: [
        { label: '😊 Cảm ơn em, em cũng nghỉ ngơi nhé', mood: 3, close: 5 },
        { label: '👀 Đã xem', mood: -1, close: -1 },
      ],
    },
  };
  /* Câu trả lời khi giám đốc chủ động hỏi thăm (mỗi ngày một lần với mỗi người) */
  D.INBOX_CHECKIN = {
    good: ['Em ổn lắm ạ! Cảm ơn {ceo} đã hỏi thăm 😊', 'Hôm nay vui lắm {ceo} ơi, tập nhiều mà không thấy mệt', 'Em khỏe, đang ăn cơm với mọi người ạ'],
    mid: ['Cũng bình thường ạ, hơi mệt chút thôi', 'Em ổn, chỉ hơi lo cho lịch tuần sau', 'Dạ em vẫn đang cố gắng ạ'],
    bad: ['Dạ… em hơi mệt, nhưng em sẽ cố ạ', 'Em không ổn lắm, nhưng cảm ơn {ceo} đã nhắn', 'Hôm nay em buồn chút, mai chắc đỡ hơn ạ'],
  };
  D.INBOX_CHANCE = 0.08;   // mỗi tối, xác suất mỗi nghệ sĩ nhắn tin
  D.INBOX_DAILY_MAX = 3;
  D.INBOX_KEEP = 90;

  /* Cửa hàng: mua xong dùng ngay. target: 'artist' (chọn 1 người), 'all' (mọi nghệ sĩ), 'company', 'fandom'
     fx: { stamina, mood, close, stat: { key: n }, loyalty, gear, prestige } · cd: số ngày chờ dùng lại cho cùng một người · stock: số lượng mỗi tuần */
  D.SHOP_ITEMS = [
    { key: 'energy', cat: 'Sức khỏe', icon: '🥤', name: 'Nước tăng lực Sức Bật', price: 300000, target: 'artist', fx: { stamina: 12 }, cd: 1, stock: 10, desc: 'Thể lực +12' },
    { key: 'vitamin', cat: 'Sức khỏe', icon: '💊', name: 'Hộp vitamin tổng hợp', price: 1200000, target: 'artist', fx: { stamina: 6, mood: 3 }, cd: 7, stock: 6, desc: 'Thể lực +6, tâm trạng +3' },
    { key: 'massage', cat: 'Sức khỏe', icon: '💆', name: 'Phiếu xoa bóp trị liệu', price: 2500000, target: 'artist', fx: { stamina: 20, mood: 6 }, cd: 14, stock: 3, desc: 'Thể lực +20, tâm trạng +6' },
    { key: 'flowers', cat: 'Quà tặng', icon: '💐', name: 'Bó hoa & thiệp viết tay', price: 500000, target: 'artist', fx: { mood: 6, close: 8 }, cd: 3, stock: 8, desc: 'Tâm trạng +6, thân với bạn +8' },
    { key: 'plush', cat: 'Quà tặng', icon: '🧸', name: 'Gấu bông khổng lồ', price: 1500000, target: 'artist', fx: { mood: 12, close: 14 }, cd: 14, stock: 3, desc: 'Tâm trạng +12, thân với bạn +14' },
    { key: 'milktea', cat: 'Quà tặng', icon: '🧋', name: 'Trà sữa cho cả ký túc xá', price: 2000000, target: 'all', fx: { mood: 5, close: 2 }, cd: 7, stock: 2, desc: 'Mọi nghệ sĩ: tâm trạng +5' },
    { key: 'vocalbook', cat: 'Luyện tập', icon: '📘', name: 'Giáo trình luyện thanh', price: 3000000, target: 'artist', fx: { stat: { vocal: 2 } }, cd: 30, stock: 2, desc: 'Thanh nhạc +2 (mỗi người 1 lần/tháng)' },
    { key: 'dancevid', cat: 'Luyện tập', icon: '💃', name: 'Bộ video vũ đạo bản quyền', price: 3000000, target: 'artist', fx: { stat: { dance: 2 } }, cd: 30, stock: 2, desc: 'Vũ đạo +2 (mỗi người 1 lần/tháng)' },
    { key: 'actclass', cat: 'Luyện tập', icon: '🎭', name: 'Khóa diễn xuất trực tuyến', price: 4000000, target: 'artist', fx: { stat: { acting: 2 } }, cd: 30, stock: 2, desc: 'Diễn xuất +2 (mỗi người 1 lần/tháng)' },
    { key: 'improvbook', cat: 'Luyện tập', icon: '🎤', name: 'Sổ tay dẫn chương trình', price: 2500000, target: 'artist', fx: { stat: { improv: 2 } }, cd: 30, stock: 2, desc: 'Ứng biến +2 (mỗi người 1 lần/tháng)' },
    { key: 'skincare', cat: 'Luyện tập', icon: '🧴', name: 'Bộ dưỡng da chuyên nghiệp', price: 3500000, target: 'artist', fx: { stat: { visual: 2 } }, cd: 30, stock: 2, desc: 'Ngoại hình +2 (mỗi người 1 lần/tháng)' },
    { key: 'mic', cat: 'Công ty', icon: '🎙️', name: 'Micro phòng thu cao cấp', price: 60000000, target: 'company', fx: { gear: 3 }, cd: 0, stock: 1, desc: 'Album kế tiếp chất lượng +3' },
    { key: 'purifier', cat: 'Công ty', icon: '🌬️', name: 'Máy lọc không khí ký túc xá', price: 25000000, target: 'company', fx: { mood: 3, prestige: 1 }, cd: 0, stock: 1, desc: 'Mọi nghệ sĩ tâm trạng +3, uy tín công ty +1' },
    { key: 'fangift', cat: 'Fan', icon: '🎁', name: 'Gói quà cảm ơn fan', price: 15000000, target: 'fandom', fx: { loyalty: 8 }, cd: 30, stock: 2, desc: 'Fandom gắn bó +8 (mỗi fandom 1 lần/tháng)' },
  ];
})();
