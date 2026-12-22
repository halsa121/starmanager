/* Chuỗi hệ quả + quảng bá sản phẩm trên Phở bò.
   Sự kiện vừa xảy ra (G.Memo) → bài đăng kể tiếp, bình luận nhắc lại, câu trả lời phù hợp.
   Nạp sau postData.js. */
(function () {
  const G = (window.G = window.G || {});
  const D = G.D;

  /* ---- Loại bài mới ---- */
  Object.assign(D.POST_TYPES, {
    promo: { name: 'Quảng bá sản phẩm', icon: '📣', reach: 1.5 },
    apology: { name: 'Xin lỗi người hâm mộ', icon: '🙏', reach: 1.2 },
  });
  D.POST_KEYS = ['publicize', 'daily', 'teaser', 'promo', 'thanks', 'apology'];
  /* Thời gian được quảng bá: nhạc trong tuần đầu phát hành, phim trong thời gian chiếu */
  D.PROMO_DAYS = { album: 7, film: 28, drama: 35, web: 21 };
  D.PROMO_ALBUM_BOOST = [0.18, 0.1, 0.05]; // bài quảng bá thứ 1, 2, 3 trong tuần đầu: tăng doanh số tuần đầu

  /* ---- Bài của công ty ---- */
  D.CO_POST.promo = [
    { k: 'pr_album', t: '💿 {work} của {name} đã lên kệ! Tuần đầu rất quan trọng, mọi người nhớ ủng hộ bản đĩa nha 🙏', promo: 'album', paid: true },
    { k: 'pr_album', t: 'Còn vài ngày nữa là chốt doanh số tuần đầu của {work}. Cùng {name} cố thêm chút nữa nha 💪', promo: 'album', paid: true },
    { k: 'pr_stream', t: '🎧 Bài chủ đề trong {work} đang chờ mọi người trên các nền tảng nghe nhạc. Nghe một lần là nhớ liền đó!', promo: 'album' },
    { k: 'pr_stream', t: 'Thử thách tuần này: mỗi ngày nghe {work} một lần rồi gửi cảm nhận cho {name} nha 🎶', promo: 'album' },
    { k: 'pr_film', t: '🎬 {work} có {name} đang chiếu ngoài rạp! Cuối tuần này rủ bạn bè đi xem nha 🍿', promo: 'film' },
    { k: 'pr_film', t: 'Ai xem {work} rồi thì để lại cảm nhận cho {name} nha. Chưa xem thì nhanh chân kẻo hết suất 🎟️', promo: 'film' },
    { k: 'pr_drama', t: '📺 {work} lên sóng tập mới tối nay, nhớ đón xem {name} nha!', promo: 'drama' },
    { k: 'pr_drama', t: 'Tập vừa rồi của {work} có cảnh của {name} khiến nhiều người rơi nước mắt. Mọi người xem chưa? 🥲', promo: 'drama' },
  ];
  D.CO_POST.apology = [
    { k: 'ap_absent', t: '{company} xin lỗi mọi người và đối tác vì {name} đã vắng mặt ở {what}. Tụi mình đã rút kinh nghiệm và sẽ sắp xếp lịch trình chu đáo hơn 🙏', need: 'absent' },
    { k: 'ap_absent', t: 'Về việc {name} không có mặt ở {what}: lỗi thuộc về khâu sắp xếp lịch của công ty. Tụi mình thành thật xin lỗi 🙏', need: 'absent' },
    { k: 'ap_scandal', t: '{company} xin lỗi vì những ồn ào gần đây liên quan tới {name}. Tụi mình sẽ chấn chỉnh và mong mọi người cho bạn ấy thêm cơ hội 🙏', need: 'scandal' },
  ];
  // Kể tiếp việc vừa làm với nhãn hàng
  D.CO_POST.daily.push(
    { k: 'd_job', t: 'Hậu trường buổi {deal_l} cùng {partner} hôm trước. {name} làm việc tới tối mà vẫn tươi tắn 📸', need: 'job' },
    { k: 'd_job', t: 'Cảm ơn {partner} đã tin tưởng chọn {name}. Gửi mọi người một tấm ảnh hậu trường nhỏ xinh 📸', need: 'job' },
  );
  // Cảm ơn sau sản phẩm: nhắc đúng tên sản phẩm vừa ra mắt
  D.CO_POST.thanks.forEach((x) => { if (x.k === 'th_result') x.t = '{name} và cả ê-kíp gửi lời cảm ơn tới mọi người đã ủng hộ {recent}. Thành tích này là của chung 🏆'; });

  Object.assign(D.CO_CMT, {
    pr_album: {
      hype: ['Mua hai bản rồi nè, một bản để ngắm', 'Đặt mua xong rồi, đang chờ giao'],
      ask: ['Mua đĩa ở đâu vậy admin?', 'Có bản ký tặng không admin?'],
      cheer: ['Tuần đầu cố lên nha {name}', 'Cùng nhau đưa {work} lên top nào'],
      praise: ['Bìa đĩa đẹp quá trời'],
    },
    pr_stream: {
      hype: ['Nghe lần thứ 20 rồi nè', 'Bật lặp lại cả ngày luôn'],
      praise: ['Điệp khúc cuốn quá', 'Giọng {name} trong bài này hay nhất từ trước tới giờ'],
      ask: ['Nghe ở ứng dụng nào thì được tính lượt vậy admin?'],
      request: ['Đăng thêm bản trình diễn trực tiếp đi admin'],
    },
    pr_film: {
      hype: ['Rủ cả lớp đi xem rồi', 'Xem hai lần vẫn muốn xem nữa'],
      praise: ['{name} diễn cảnh cuối hay lắm', 'Phim đáng tiền thật sự'],
      ask: ['Rạp nào còn suất chiếu vậy admin?', 'Có buổi giao lưu với đoàn phim không admin?'],
      cheer: ['Mong phim đạt doanh thu thật cao'],
    },
    pr_drama: {
      praise: ['Tập vừa rồi khóc hết nửa hộp khăn giấy', '{name} diễn cảnh đó chạm lòng ghê'],
      ask: ['Mấy giờ phim chiếu vậy admin?', 'Phim có bao nhiêu tập vậy admin?'],
      hype: ['Tối nay canh tivi đúng giờ'],
      joke: ['Xem xong ghét luôn nhân vật phản diện 😤'],
    },
    ap_absent: {
      cheer: ['Biết sai sửa là được, mình vẫn ủng hộ', 'Lần này bỏ qua nha, cố lên {name}'],
      sorry: ['Lần sau đừng để vậy nữa nha', 'Mong công ty xin lỗi đối tác đàng hoàng luôn'],
      praise: ['Xin lỗi rõ ràng vậy là đáng trân trọng'],
      ask: ['Công ty sẽ làm gì để chuyện này không lặp lại vậy?'],
    },
    ap_scandal: {
      cheer: ['Mình vẫn tin {name}, cố lên', 'Ai cũng có lúc sai, quan trọng là sửa'],
      sorry: ['Mong đây là lần cuối', 'Cần thời gian để mọi người tin lại đó'],
      ask: ['Công ty sẽ xử lý chuyện này thế nào vậy?'],
    },
    d_job: {
      praise: ['Thấy {name} trên trang của {partner} rồi, đẹp lắm', 'Hợp với {partner} ghê luôn'],
      ask: ['Bao giờ sản phẩm với {partner} ra mắt vậy admin?'],
      hype: ['Mua đồ của {partner} vì {name} luôn'],
      joke: ['{partner} chọn đúng người rồi đó 😆'],
    },
  });

  Object.assign(D.REPLY_ASK, {
    pr_album: ['Đĩa có bán ở các nhà sách và cửa hàng trực tuyến chính thức nha {fan}', 'Có một số bản ký tặng ngẫu nhiên trong lô đầu đó {fan}, chúc bạn may mắn 🍀'],
    pr_stream: ['Nghe trên mọi nền tảng chính thức đều được tính nha {fan}'],
    pr_film: ['Hầu hết các cụm rạp đều còn suất nha {fan}, cuối tuần nhớ đặt vé sớm', 'Nếu có giao lưu, tụi mình sẽ đăng lịch ngay trên trang nha {fan}'],
    pr_drama: ['Phim chiếu lúc 20 giờ mỗi tối nha {fan}', 'Phim còn nhiều tập lắm {fan}, cao trào còn ở phía sau'],
    ap_absent: ['Từ giờ lịch nào cũng được xếp và kiểm tra lại hai lần nha {fan}'],
    ap_scandal: ['Công ty đang làm việc với các bên liên quan, có thông tin tụi mình sẽ báo ngay nha {fan}'],
    d_job: ['Sản phẩm với {partner} sẽ ra mắt trong thời gian tới, {fan} chờ nha'],
  });

  /* ---- Bình luận nhắc lại sự kiện gần đây (theo loại sự kiện) ---- */
  D.ECHO_CMT = {
    debut: { congrats: ['Chúc mừng {name} ra mắt nha, sân khấu đầu tay đỉnh lắm', 'Từ thực tập sinh tới nghệ sĩ, tự hào ghê'] },
    job: { praise: ['Thấy {name} trong ảnh của {partner} rồi nè, đẹp lắm', 'Mua sản phẩm của {partner} vì {name} luôn'] },
    release: { congrats: ['{title} nghe cuốn quá, chúc mừng {name}', 'Ngày nào cũng nghe {title} nè'] },
    week1: { congrats: ['Doanh số tuần đầu của {title} đỉnh quá, chúc mừng nha', 'Tuần đầu đã vậy rồi, tuần sau chắc còn cao nữa'] },
    film: { congrats: ['Xem "{title}" rồi, {name} diễn tốt lắm', 'Ra rạp xem "{title}" hai lần rồi nè'] },
    show: { congrats: ['{title} hôm trước cháy lắm, chúc mừng {name}'] },
    tour: { praise: ['Hôm trước gặp {name} ở {city}, ngoài đời dễ thương lắm'] },
    viral: { hype: ['Bài hôm trước lên xu hướng luôn, ghê thật'] },
    absent: { sorry: ['Vụ vắng mặt ở {what} hôm trước giải thích chưa vậy?', 'Fan cũng buồn vì chuyện bỏ lịch hôm trước đó', 'Lần sau sắp xếp lịch cẩn thận hơn nha, đừng để đối tác chờ'] },
    fired: { sorry: ['Bị thay vai trong "{title}" buồn thật, mong lần sau rút kinh nghiệm'] },
    scandal: { sorry: ['Chuyện ồn ào gần đây công ty có lên tiếng không vậy?', 'Mong {name} sớm vượt qua chuyện vừa rồi'] },
    flop: { sorry: ['{title} vắng khán giả quá, lần sau chuẩn bị kỹ hơn nha'] },
    apology: { cheer: ['Biết sai sửa là được rồi, mình vẫn ủng hộ', 'Có lời xin lỗi rồi, cố lên nha {name}'] },
  };

  /* ---- Trả lời bình luận chúc mừng / bình luận trách móc ---- */
  Object.assign(D.REPLY_LINES.co, {
    congrats: {
      warm: ['Cảm ơn {fan} nha, thành tích này là nhờ mọi người ủng hộ 💛', 'Admin chuyển lời chúc mừng tới {name} rồi nè'],
      playful: ['{name} đọc xong cười tít mắt luôn, cảm ơn {fan} 😆', 'Ăn mừng xong rồi, giờ quay lại phòng tập thôi 😆'],
      sincere: ['Không có những người như {fan} thì {name} không làm được vậy đâu. Cảm ơn thật lòng'],
    },
    sorry: {
      warm: ['Tụi mình xin lỗi vì chuyện hôm đó, công ty sẽ sắp xếp mọi thứ kỹ hơn', 'Cảm ơn {fan} đã góp ý, tụi mình ghi nhận và sẽ rút kinh nghiệm'],
      playful: ['Lần này admin đặt ba cái báo thức cho {name} rồi 😅'],
      sincere: ['{name} rất áy náy về chuyện vừa rồi và hứa sẽ không để lặp lại. Mong {fan} cho bạn ấy thêm cơ hội'],
    },
  });
  Object.assign(D.REPLY_LINES.self, {
    congrats: {
      warm: ['Cảm ơn {fan} nha, nhờ mọi người cả đó 💛'],
      playful: ['Ăn mừng một chút rồi đi tập tiếp nè 😆'],
      sincere: ['Mình vẫn chưa tin được, cảm ơn {fan} đã ở bên mình'],
    },
    sorry: {
      warm: ['Mình xin lỗi, lần sau mình sẽ cẩn thận hơn'],
      playful: ['Mình đặt thêm báo thức rồi, hứa đó 😅'],
      sincere: ['Mình thật sự xin lỗi vì đã làm mọi người thất vọng, mình sẽ sửa'],
    },
  });
  Object.assign(D.FAN_REACT_CO, {
    congrats: ['Chúc mừng lần nữa nha!', 'Admin vui chưa, tụi mình vui lắm'],
    sorry: ['Vậy là được rồi, mình vẫn ủng hộ', 'Hy vọng lần sau không như vậy nữa', 'Có lời xin lỗi là thấy dễ chịu hơn rồi'],
  });

  /* ---- Tin báo cho các hệ quả ---- */
  Object.assign(D.NEWS_T, {
    promoFilm: [
      ['"{title}" tăng suất chiếu nhờ hiệu ứng từ {name}', 'Các bài quảng bá giúp phim bán vé tốt hơn hẳn trong tuần.'],
      ['Khán giả rủ nhau ra rạp xem {name} trong "{title}"', 'Nhiều cụm rạp mở thêm suất chiếu tối.'],
    ],
    apology: [
      ['{company} lên tiếng xin lỗi về sự cố của {name}', 'Nhiều người hâm mộ cho rằng lời xin lỗi kịp thời là cách ứng xử đúng.'],
      ['{company} nhận lỗi thay {name}', 'Công ty cho biết sẽ sắp xếp lịch trình chặt chẽ hơn.'],
    ],
    brandWary: [
      ['Nhãn hàng dè dặt với {name} sau sự cố vắng mặt', 'Nhiều đối tác được cho là đang cân nhắc lại kế hoạch hợp tác.'],
    ],
  });
})();
