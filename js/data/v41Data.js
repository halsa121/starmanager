/* Bản cập nhật V4.1: thông báo ngày đầu lịch trình, vòng thi show sống còn, nhóm dự án Top 11,
   thêm mẫu tin nhắn & món hàng */
(function () {
  const D = window.G.D;

  /* ---------------- Show sống còn: các vòng thi ----------------
     weeks: số tuần của vòng · cut: số người còn lại sau vòng (loại trừ) · train/stage: đang làm gì */
  D.SURVIVAL_PLAN = {
    trainee: [
      { name: 'Vòng Đánh giá phân lớp', weeks: 1, train: 'Đang chuẩn bị bài tự chọn để phân lớp A–F', stage: 'Đang ghi hình buổi đánh giá phân lớp' },
      { name: 'Vòng Ca khúc chủ đề', weeks: 1, train: 'Đang tập luyện ca khúc chủ đề "{theme}"', stage: 'Đang ghi hình sân khấu ca khúc chủ đề' },
      { name: 'Vòng Công diễn 1: Đấu nhóm', weeks: 2, cut: 50, train: 'Đang tập luyện bài đấu nhóm cùng đội', stage: 'Đang ghi hình sân khấu công diễn 1' },
      { name: 'Vòng Công diễn 2: Đấu vị trí', weeks: 2, cut: 30, train: 'Đang luyện phần thi vị trí (hát, nhảy, rap)', stage: 'Đang ghi hình sân khấu công diễn 2' },
      { name: 'Vòng Công diễn 3: Concept', weeks: 2, cut: 20, train: 'Đang tập luyện bài concept mới cùng nhà sản xuất', stage: 'Đang ghi hình sân khấu concept' },
      { name: 'Bán kết', weeks: 1, cut: 16, train: 'Đang tập luyện bài hát mới cho bán kết', stage: 'Đang ghi hình sân khấu bán kết' },
      { name: 'Chung kết', weeks: 1, cut: 11, train: 'Đang tổng duyệt cho đêm chung kết trực tiếp', stage: 'Đang biểu diễn đêm chung kết trực tiếp' },
    ],
    idol: [
      { name: 'Vòng chào sân', weeks: 1, train: 'Đang dàn dựng sân khấu chào sân', stage: 'Đang ghi hình sân khấu chào sân' },
      { name: 'Vòng hát lại hit của tiền bối', weeks: 1, cut: 9, train: 'Đang phối lại bản hit của tiền bối', stage: 'Đang ghi hình sân khấu hát lại hit' },
      { name: 'Vòng kết hợp', weeks: 1, train: 'Đang tập luyện màn kết hợp với đội khác', stage: 'Đang ghi hình sân khấu kết hợp' },
      { name: 'Vòng sân khấu đặc biệt', weeks: 1, cut: 6, train: 'Đang chuẩn bị sân khấu đặc biệt', stage: 'Đang ghi hình sân khấu đặc biệt' },
      { name: 'Bán kết', weeks: 1, cut: 4, train: 'Đang tập luyện cho bán kết', stage: 'Đang ghi hình bán kết' },
      { name: 'Chung kết', weeks: 1, train: 'Đang tổng duyệt đêm chung kết', stage: 'Đang biểu diễn đêm chung kết trực tiếp' },
    ],
  };
  D.SURVIVAL_WAIT = { cut: 'Đang chờ công bố thứ hạng loại trừ', normal: 'Đang chờ công bố thứ hạng tuần', final: 'Đang chờ công bố đội hình ra mắt Top 11' };
  D.SURVIVAL_THEMES = ['Chạm Tới Ước Mơ', 'Ngày Mai Rực Rỡ', 'Bước Ra Ánh Sáng', 'Tên Em Là Ngôi Sao', 'Chọn Tôi Nhé', 'Một Lần Tỏa Sáng'];
  if (D.SURVIVAL_SHOWS) { D.SURVIVAL_SHOWS.trainee.field = 72; D.SURVIVAL_SHOWS.trainee.desc = 'Thực tập sinh từ nhiều công ty tranh tài qua 7 vòng thi, Top 11 chung cuộc ra mắt nhóm dự án.'; }
  D.SURVIVAL_TOP = 11;
  if (D.SURVIVAL_TEXT) {
    D.SURVIVAL_TEXT.rank = ['Bảng xếp hạng tuần {week} "{show}": {name} đứng hạng {rank}', '"{show}" tuần {week}: {name} {move} hạng {rank}'];
    D.SURVIVAL_TEXT.winTrainee = ['{name} giành hạng {rank} chung cuộc "{show}", chính thức ra mắt trong nhóm dự án Top 11', 'Hạng {rank} gọi tên {name}! Đội hình Top 11 của "{show}" chính thức lộ diện'];
    D.SURVIVAL_TEXT.topTrainee = ['{name} dừng chân ở hạng {rank} "{show}" nhưng đã có lượng fan khổng lồ', 'Dù không vào Top 11, {name} vẫn là "át chủ bài" ra mắt của {company}'];
  }

  /* ---------------- Nhóm dự án Top 11 ---------------- */
  D.PROJECT_GROUP_DAYS = 180;
  D.PROJECT_GROUP_NAMES = ['ELEVEN STARS', 'Mười Một Vì Sao', 'NEXT11', 'Ánh Sao Mới', 'X1ON', 'STARLIGHT 11', 'Đội Hình Tương Lai', 'ONE-ELEVEN'];
  D.PROJECT_GROUP_ALBUMS = ['Mảnh Ghép Đầu Tiên', 'Mười Một Mùa Hè', 'Hành Tinh Mới', 'Hẹn Gặp Lại Nhé', 'Ánh Sáng Cuối Đường', 'Chúng Ta Của Hôm Nay', 'Một Giấc Mơ Chung', 'Bản Tình Ca Tạm Biệt'];
  D.PROJECT_GROUP = {
    weeklyFans: [900, 2200],  // fan tăng đều mỗi tuần cho thành viên công ty bạn
    weeklyRep: 1,
    weeklyLoyalty: 1,
    albumDays: [35, 125],     // ngày phát hành album/EP tính từ ngày ra mắt (album thứ hai có thể không có)
    secondAlbumChance: 0.65,
    share: 0.06,              // phần doanh thu công ty nhận cho mỗi thành viên của mình
  };
  D.PROJECT_GROUP_TEXT = {
    debut: ['Nhóm dự án {group} chính thức ra mắt với đội hình 11 thành viên từ "{show}"', '{group} – nhóm dự án Top 11 của "{show}" tung sân khấu ra mắt, phá kỷ lục lượt xem'],
    album: ['{group} phát hành {kind} "{title}", leo thẳng top đầu bảng xếp hạng', '{kind} "{title}" của {group} bán hơn {copies} bản trong tuần đầu'],
    weekly: ['{group} quét sạch các sân khấu âm nhạc tuần này', 'Fan xếp hàng từ sáng sớm chờ fansign của {group}', 'Lịch trình của {group} kín tới cuối tháng'],
    farewell: ['{group} chính thức tan rã sau 6 tháng hoạt động, fan rơi nước mắt trong concert chia tay', 'Concert chia tay của {group}: "Mười một ngôi sao, một kỷ niệm"'],
  };

  /* ---------------- Thông báo ngày đầu lịch trình ---------------- */
  D.DAY1_TEXT = '{name} hôm nay chính thức bắt đầu lịch trình: {what}!';

  /* ---------------- Thêm mẫu tin nhắn ---------------- */
  const IB = D.INBOX;
  if (IB) {
    IB.chat.lines.push('{ceo} ơi hôm nay ký túc xá mất nước, tụi em đi tắm nhờ phòng tập 😂', 'Em vừa thử nấu phở, mặn quá trời luôn ạ', 'Mai trời lạnh đó {ceo}, nhớ mặc ấm nha', 'Em mới mua được cây xương rồng mini để ở phòng tập, xinh lắm', 'Cả phòng đang xem phim kinh dị, sợ quá mà không ai dám tắt');
    IB.tired.lines.push('Chân em đau quá, nhảy cả ngày rồi {ceo} ạ', 'Em ngủ gật trên xe đi quay luôn, mệt ghê');
    IB.sad.lines.push('Hôm nay em bị chê trước cả lớp, buồn ghê {ceo} ạ', 'Em đọc được bình luận ác ý, không ngủ được');
    IB.happy.lines.push('Thầy dạy thanh nhạc khen em tiến bộ rồi {ceo} ơi!', 'Em vừa thấy mình trên bảng quảng cáo ngoài đường, sốc ghê 😳');
    Object.assign(IB, {
      diet: {
        lines: ['{ceo} ơi, em ăn kiêng tuần thứ hai rồi, đói quá 🥲', 'Em có được ăn một miếng bánh kem không ạ, chỉ một miếng thôi', 'Mọi người bảo em nên giảm cân, em có nên không ạ?'],
        replies: [
          { label: '🥗 Ăn đủ chất là được, đừng nhịn đói', mood: 7, close: 6, stamina: 5, diary: '{ceo} dặn em ăn đủ chất, không cần nhịn đói.' },
          { label: '🍰 Một miếng thì được, cuối tuần thôi nhé', mood: 9, close: 6, diary: 'Được {ceo} cho ăn bánh kem cuối tuần, vui ghê!' },
          { label: '⚖️ Cố giữ cân thêm chút nữa', mood: -4, close: -2, stamina: -3, diary: 'Lại tiếp tục ăn kiêng… đói quá.' },
        ],
      },
      sick: {
        lines: ['{ceo} ơi, em hơi sốt, chắc do dầm mưa hôm qua', 'Em bị đau họng, sợ ảnh hưởng buổi tập hát mai', 'Em đau bụng từ sáng, chắc ăn phải gì đó'],
        replies: [
          { label: '🏥 Đi khám ngay, công ty lo chi phí', mood: 6, close: 9, stamina: 12, money: 800000, diary: '{ceo} đưa em đi khám, đỡ hẳn rồi.' },
          { label: '🍵 Uống nước ấm rồi nghỉ sớm nhé', mood: 4, close: 5, stamina: 6, diary: '{ceo} dặn em nghỉ sớm, uống nước ấm.' },
          { label: '💊 Uống thuốc rồi vẫn tập bình thường nha', mood: -5, close: -4, stamina: -4, diary: 'Ốm vẫn phải đi tập, mệt quá.' },
        ],
      },
      idea: {
        lines: ['{ceo} ơi em có ý tưởng cho bài hát mới, gửi {ceo} nghe demo nha', 'Em muốn thử làm vlog hậu trường, {ceo} thấy được không ạ?', 'Em nghĩ ra một concept chụp ảnh hay lắm!'],
        replies: [
          { label: '💡 Hay đó! Gửi qua phòng sản xuất nhé', mood: 8, close: 7, diary: '{ceo} thích ý tưởng của em, sẽ gửi phòng sản xuất!' },
          { label: '🤔 Để công ty cân nhắc thêm', mood: 1, close: 2 },
          { label: '📌 Tập trung vào lịch hiện tại trước đã', mood: -3, close: -2, diary: 'Ý tưởng bị gác lại rồi.' },
        ],
      },
      pet: {
        lines: ['{ceo} ơi, em nhặt được một bé mèo ở trước cửa ký túc xá… cho em nuôi được không ạ? 🐱', 'Có bé chó con đi lạc quanh phòng tập, đáng thương lắm', 'Em muốn nuôi một bé cá nhỏ trong phòng, được không ạ?'],
        replies: [
          { label: '🐾 Được, nhưng phải tự chăm nha', mood: 12, close: 8, money: 1000000, diary: 'Được {ceo} cho nuôi thú cưng! Đặt tên là Bánh Bao.' },
          { label: '🏠 Mình tìm nhà mới tốt cho bé nhé', mood: 3, close: 4, diary: '{ceo} giúp tìm nhà mới cho bé, yên tâm rồi.' },
          { label: '🚫 Ký túc xá không cho nuôi đâu', mood: -5, close: -3 },
        ],
      },
      thanks: {
        lines: ['Cảm ơn {ceo} vì đã tin em từ ngày đầu nha 🥹', 'Hôm nay em nhận ra mình đã đi được một chặng đường dài, nhờ có công ty cả', 'Em muốn nói cảm ơn {ceo} mà ngại nói trực tiếp hihi'],
        replies: [
          { label: '💗 Mình cũng cảm ơn em nhiều lắm', mood: 6, close: 9, diary: '{ceo} cũng cảm ơn em, ấm lòng ghê.' },
          { label: '🚀 Còn cả chặng dài phía trước đó!', mood: 4, close: 5, diary: '{ceo} bảo còn cả chặng dài phía trước, phải cố lên!' },
        ],
      },
      study: {
        lines: ['{ceo} ơi em sắp thi học kỳ, xin bớt lịch tập mấy hôm được không ạ?', 'Em đang học tiếng mà khó quá, nhiều lúc nản ghê', 'Em muốn đăng ký học thêm một khóa ngoài giờ ạ'],
        replies: [
          { label: '📚 Được, việc học quan trọng lắm', mood: 8, close: 7, stamina: 6, diary: '{ceo} cho em bớt lịch để ôn thi, nhẹ cả người.' },
          { label: '💪 Cố cân bằng cả hai nha', mood: 2, close: 3 },
          { label: '⏳ Để sau đợt lịch này đã', mood: -4, close: -3 },
        ],
      },
      rumor: {
        lines: ['{ceo} ơi, trên mạng đồn em hẹn hò, nhưng không phải đâu ạ 😭', 'Em bị cắt ghép ảnh trên mạng, em phải làm sao ạ?', 'Có người nói xấu em trên diễn đàn, em sợ quá'],
        replies: [
          { label: '🛡️ Công ty sẽ xử lý, em đừng lo', mood: 9, close: 9, diary: '{ceo} hứa công ty sẽ xử lý tin đồn, yên tâm hơn rồi.' },
          { label: '🙈 Đừng đọc bình luận nữa nhé', mood: 3, close: 3 },
          { label: '😤 Em cẩn thận hơn đi', mood: -6, close: -5, diary: 'Bị {ceo} trách vì tin đồn, buồn ghê.' },
        ],
      },
    });
  }

  /* ---------------- Thêm món hàng ---------------- */
  if (D.SHOP_ITEMS) D.SHOP_ITEMS.push(
    { key: 'herbtea', cat: 'Sức khỏe', icon: '🍵', name: 'Trà gừng mật ong', price: 200000, target: 'artist', fx: { stamina: 5, mood: 2 }, cd: 1, stock: 12, desc: 'Thể lực +5, tâm trạng +2 · tốt cho giọng hát' },
    { key: 'sleepmask', cat: 'Sức khỏe', icon: '😴', name: 'Bộ đồ ngủ & bịt mắt lụa', price: 900000, target: 'artist', fx: { stamina: 8, mood: 4 }, cd: 10, stock: 4, desc: 'Thể lực +8, tâm trạng +4' },
    { key: 'gym', cat: 'Sức khỏe', icon: '🏋️', name: 'Thẻ phòng gym một tháng', price: 3000000, target: 'artist', fx: { stamina: 10, stat: { dance: 1 } }, cd: 30, stock: 2, desc: 'Thể lực +10, vũ đạo +1 (mỗi người 1 lần/tháng)' },
    { key: 'sneakers', cat: 'Quà tặng', icon: '👟', name: 'Giày nhảy phiên bản giới hạn', price: 2800000, target: 'artist', fx: { mood: 10, close: 10 }, cd: 30, stock: 2, desc: 'Tâm trạng +10, thân với bạn +10' },
    { key: 'headphone', cat: 'Quà tặng', icon: '🎧', name: 'Tai nghe kiểm âm', price: 2200000, target: 'artist', fx: { mood: 8, close: 9, stat: { vocal: 1 } }, cd: 30, stock: 2, desc: 'Tâm trạng +8, thân +9, thanh nhạc +1 (1 lần/tháng)' },
    { key: 'cake', cat: 'Quà tặng', icon: '🎂', name: 'Bánh kem cả công ty', price: 1800000, target: 'all', fx: { mood: 4, close: 2 }, cd: 7, stock: 2, desc: 'Mọi nghệ sĩ: tâm trạng +4' },
    { key: 'bbq', cat: 'Quà tặng', icon: '🍖', name: 'Tiệc nướng cuối tuần', price: 6000000, target: 'all', fx: { mood: 8, close: 4, stamina: 3 }, cd: 14, stock: 1, desc: 'Mọi nghệ sĩ: tâm trạng +8, thể lực +3' },
    { key: 'camerabook', cat: 'Luyện tập', icon: '📷', name: 'Lớp tạo dáng trước ống kính', price: 3500000, target: 'artist', fx: { stat: { visual: 1, acting: 1 } }, cd: 30, stock: 2, desc: 'Ngoại hình +1, diễn xuất +1 (1 lần/tháng)' },
    { key: 'langapp', cat: 'Luyện tập', icon: '📖', name: 'Gói học ngoại ngữ trên điện thoại', price: 1500000, target: 'artist', fx: { mood: 2, stat: { improv: 1 } }, cd: 30, stock: 3, desc: 'Ứng biến +1, tâm trạng +2 (1 lần/tháng)' },
    { key: 'mirror', cat: 'Công ty', icon: '🪞', name: 'Gương phòng tập toàn thân', price: 35000000, target: 'company', fx: { mood: 2, prestige: 1 }, cd: 0, stock: 1, desc: 'Mọi nghệ sĩ tâm trạng +2, uy tín công ty +1' },
    { key: 'coffee', cat: 'Công ty', icon: '☕', name: 'Máy pha cà phê văn phòng', price: 12000000, target: 'company', fx: { mood: 2 }, cd: 0, stock: 1, desc: 'Mọi nghệ sĩ tâm trạng +2' },
    { key: 'fanevent', cat: 'Fan', icon: '🎈', name: 'Buổi gặp gỡ fan nhỏ', price: 25000000, target: 'fandom', fx: { loyalty: 12 }, cd: 45, stock: 1, desc: 'Fandom gắn bó +12 (mỗi fandom 1 lần/45 ngày)' },
    { key: 'fanletter', cat: 'Fan', icon: '✉️', name: 'Thư tay gửi fan cứng', price: 4000000, target: 'fandom', fx: { loyalty: 4 }, cd: 14, stock: 3, desc: 'Fandom gắn bó +4 (mỗi fandom 1 lần/2 tuần)' },
  );
})();
