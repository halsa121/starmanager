/* V6: lời thoại, tin tức và số liệu cho tạm ngưng hoạt động, du học, phụ huynh, ra ở riêng, khui cặp đôi đầu năm,
   thu mua công ty, tuyển sinh toàn cầu, sự kiện đại gia đình và thế hệ con của nghệ sĩ */
(function () {
  const D = window.G.D;

  /* ======================= TẠM NGƯNG HOẠT ĐỘNG ======================= */
  D.LEAVE = {
    heal: { name: 'Nghỉ dưỡng sức', icon: '🌿', months: [6, 12] },
    abroad: { name: 'Du học', icon: '✈️', months: [6, 12] },
    school: { name: 'Tạm nghỉ để học', icon: '🎒', months: [3, 4, 6] },
    parental: { name: 'Nghỉ thai sản', icon: '🍼', months: [3, 6] },
  };
  D.LEAVE_GAP = 240;              // hai đợt nghỉ dài của một người cách nhau ít nhất bấy nhiêu ngày
  D.LEAVE_TUITION = 45000000;     // học phí mỗi 6 tháng, công ty chi
  D.STUDY_LANDS = [
    { key: 'kr', land: 'Hàn Quốc', city: 'Seoul', lang: 'Tiếng Hàn', stat: 'dance', school: 'học viện biểu diễn' },
    { key: 'jp', land: 'Nhật Bản', city: 'Tokyo', lang: 'Tiếng Nhật', stat: 'improv', school: 'trường nghệ thuật sân khấu' },
    { key: 'cn', land: 'Trung Quốc', city: 'Thượng Hải', lang: 'Tiếng Trung', stat: 'acting', school: 'học viện hí kịch' },
    { key: 'us', land: 'Mỹ', city: 'Los Angeles', lang: 'Tiếng Anh', stat: 'vocal', school: 'nhạc viện' },
  ];
  D.LEAVE_ASK = {
    heal: [
      'Sếp ơi… em nghĩ mãi mới dám gõ cửa. Dạo này sáng nào em cũng thức dậy mà không muốn bước ra khỏi giường. Em muốn xin nghỉ một thời gian dài để thở, được không ạ?',
      'Chủ tịch, em đứng trên sân khấu mà đầu óc trống rỗng. Em sợ mình sắp hỏng mất rồi. Cho em dừng lại một chút, em hứa sẽ quay về.',
      'Em xin lỗi vì nói chuyện này lúc công ty đang bận. Em mệt lắm, Chủ tịch ạ. Mệt kiểu ngủ bao nhiêu cũng không hết ấy.',
    ],
    scandal: [
      'Chủ tịch ơi, sau chuyện vừa rồi em thấy ai nhìn mình cũng giật mình. Em muốn lùi lại một thời gian, cho mọi người quên bớt, cho em cũng quên bớt.',
      'Em nghĩ em nên biến mất khỏi màn hình một lúc. Không phải em trốn đâu ạ. Em chỉ muốn quay lại với cái đầu nguội hơn.',
    ],
    abroad: [
      'Chủ tịch ơi, em nộp hồ sơ một {school} ở {city} và… em đậu rồi! Em biết là đột ngột, nhưng cho em đi học được không ạ?',
      'Em hát mấy năm rồi mà toàn dựa vào năng khiếu. Em muốn sang {city} học lại từ đầu cho đàng hoàng, Chủ tịch nghĩ sao ạ?',
      'Hôm trước em xem một vở diễn ở {city}, em nổi hết da gà. Em muốn học để làm được như vậy. Chủ tịch cho em đi nha?',
    ],
  };
  D.LEAVE_ANSWER = {
    yes: ['Em cảm ơn Chủ tịch… Em cứ sợ Chủ tịch sẽ giận. Em nhất định sẽ quay lại, giữ chỗ cho em nha!', 'Thật ạ? Em không biết nói gì luôn. Em sẽ về, và sẽ giỏi hơn bây giờ nhiều!'],
    no: ['Dạ… em hiểu. Em ráng thêm vậy. Chủ tịch đừng lo cho em ạ.', 'Vâng ạ, em biết công ty đang cần người. Em xin phép về phòng tập.'],
  };
  D.LEAVE_NEWS = {
    heal: [['{name} thông báo tạm ngưng hoạt động {m} tháng', '{company} cho biết sức khỏe của nghệ sĩ là ưu tiên hàng đầu. Mọi lịch trình sắp tới đều được dời lại.'], ['{name} tạm rời sân khấu để nghỉ ngơi', 'Nghệ sĩ gửi lời xin lỗi tới khán giả và hẹn ngày trở lại sau {m} tháng.']],
    abroad: [['{name} tạm dừng hoạt động, sang {land} du học', 'Nghệ sĩ sẽ theo học tại một {school} ở {city} trong {m} tháng.'], ['Đang lúc được chú ý, {name} chọn quay lại ghế nhà trường', '{name} sẽ dành {m} tháng học ở {city}. {company} giữ nguyên hợp đồng.']],
    school: [['{name} tạm gác lịch trình để tập trung thi cử', '{company} cho biết việc học của các bạn nhỏ luôn được đặt lên trước. Dư luận khen ngợi.'], ['{company} được khen vì cho {name} nghỉ để học văn hóa', 'Phụ huynh nói rất yên tâm khi con ký với một công ty biết nghĩ cho tương lai của các em.']],
    back: [['{name} chính thức trở lại sau {m} tháng', 'Người hâm mộ đón tin vui từ sáng sớm, từ khóa tên nghệ sĩ lên thẳng nhóm được tìm nhiều nhất.'], ['Chờ đợi đã kết thúc: {name} quay lại!', 'Sau {m} tháng vắng bóng, {name} hẹn khán giả ở một sản phẩm mới.']],
  };
  D.LEAVE_DIARY = {
    heal: ['Hôm nay ngủ tới chín giờ. Không ai gọi. Lạ mà thích.', 'Đi bộ ra biển, mua một ly dừa. Không ai nhận ra mình, nhẹ cả người.', 'Trồng được ba chậu húng quế. Chậu thứ ba hơi èo uột nhưng vẫn sống.', 'Nay tự nhiên ngân nga một đoạn nhạc. Lâu lắm rồi mới hát mà không ai bắt.', 'Đọc hết một cuốn sách. Lần gần nhất là hồi lớp mười một.', 'Mẹ nấu canh chua. Ăn ba chén.'],
    abroad: ['Đi lạc trong ga tàu bốn mươi phút. Bù lại biết thêm một tiệm mì ngon.', 'Thầy bảo mình thở sai suốt mấy năm nay. Học lại từ hơi thở đầu tiên.', 'Bạn cùng lớp hỏi mình làm nghề gì. Mình nói là học sinh.', 'Tuyết đầu mùa! Chụp ba mươi tấm hình, tấm nào cũng rung.', 'Diễn thử trước lớp, run như ngày mới vào công ty.', 'Gọi video về ký túc xá, mọi người giành nhau nói, chẳng nghe được gì, mà vui.'],
    school: ['Kiểm tra Toán được tám rưỡi. Dán bài lên tủ lạnh.', 'Ra chơi các bạn nhờ dạy nhảy. Cả lớp nhảy lệch hết, cười đau bụng.', 'Học tới mười giờ rồi ngủ. Mẹ khen mặt mũi hồng hào hẳn.', 'Cô giáo chủ nhiệm nói cả lớp đang đợi xem mình thi xong diễn cái gì.', 'Nhớ phòng tập ghê. Nhưng còn hai chương Hóa.'],
    parental: ['Tập quấn khăn cho gấu bông. Gấu bông trông không ổn lắm.', 'Fan gửi cả thùng tất nhỏ xíu. Ngồi xếp mà cười một mình.', 'Lắp cái nôi mất cả buổi chiều, thừa ra ba con ốc. Lắp lại từ đầu.'],
    parentalMom: ['Bé đạp một cái rõ mạnh lúc mình mở bài hát cũ. Chắc sau này mê nhạc.'],
    parentalBorn: ['Đêm nay bé ngủ được bốn tiếng liền. Cả nhà ăn mừng bằng cách ngủ theo.', 'Hát ru bằng chính bài hát của mình. Bé ngáp. Khán giả khó tính nhất từ trước tới giờ.', 'Bé nắm lấy ngón tay mình rồi ngủ. Mình ngồi im một tiếng, không dám nhúc nhích.', 'Thay tã lần thứ sáu trong ngày. Nhanh hơn cả thay đồ hậu trường.'],
  };
  D.LEAVE_FAN = ['Bao lâu cũng đợi. Cứ nghỉ cho khỏe đã nha 💛', 'Mình đặt lịch nhắc ngày trở lại rồi, không thiếu một ngày!', 'Mở lại album cũ nghe mỗi tối. Nhớ ghê.', 'Fan thật thì ở lại, ai đi cứ để họ đi.'];

  /* ======================= PHỤ HUYNH ĐẾN CÔNG TY ======================= */
  D.PARENT_VISIT = {
    normal: [
      'Chào Chủ tịch, tôi là {role} của {name}. Tôi biết cháu mê sân khấu lắm. Nhưng cuối kỳ này điểm của cháu xuống nhiều, cô chủ nhiệm vừa gọi cho gia đình.',
      'Tôi xin phép gặp Chủ tịch một lát. {name} sắp thi rồi mà đêm nào cũng học tới khuya vì ban ngày còn đi tập. Nhìn con ngủ gục trên bàn, tôi xót quá.',
      'Vợ chồng tôi bàn mãi mới dám tới đây. Cháu {name} thương công ty lắm, không dám nói, nên {role} nói giùm: cháu không theo kịp bài trên lớp nữa rồi.',
    ],
    late: [
      'Chủ tịch ơi, tháng này {name} về nhà sau mười giờ đêm mấy lần rồi. Sáng hôm sau cháu vẫn phải vô lớp lúc bảy giờ. Tôi là {role}, tôi không thể ngồi yên được.',
      'Tôi thấy hình con mình trên mạng lúc mười giờ đêm, mắt thâm quầng. Người ta hỏi "phụ huynh ở đâu". Chủ tịch nói giúp tôi, tôi phải trả lời sao?',
    ],
    stress: [
      'Tối qua {name} khóc trong phòng tắm, mở nước thật to để tôi không nghe. Chủ tịch ạ, tôi là {role}, tôi biết nghề này cực, nhưng cháu mới {age} tuổi.',
      'Dạo này {name} không cười nữa. Hỏi gì cũng "con ổn". Tôi xin Chủ tịch cho cháu được làm học sinh một thời gian.',
    ],
    ask: 'Gia đình mong Chủ tịch cho cháu hoặc nghỉ một thời gian để học, hoặc cho cháu về hẳn. Chủ tịch quyết sao, gia đình cũng cảm ơn công ty đã dìu dắt cháu.',
    grant: ['Vậy là tôi yên tâm rồi. Cảm ơn Chủ tịch. Thi xong, gia đình sẽ đích thân đưa cháu trở lại.', 'Hiếm có công ty nào nghĩ cho các cháu như vậy. Tôi về nói cháu, chắc cháu nhảy cẫng lên mất.'],
    release: ['Cảm ơn Chủ tịch đã hiểu cho gia đình. Cháu sẽ nhớ quãng thời gian ở đây lắm.', 'Tôi biết quyết định này không dễ. Cảm ơn công ty đã trả lại cho cháu những ngày đi học bình thường.'],
  };

  /* ======================= RA Ở RIÊNG ======================= */
  D.HOME_REP = 65;            // danh tiếng để nghĩ tới chuyện ra ở riêng
  D.HOME_DAYS = 200;          // ra mắt đủ lâu, có thu nhập ổn định
  D.HOME_STRESS = 0.7;        // áp lực giảm mỗi ngày khi ở nhà riêng
  D.HOME_RISK = 0.0042;       // xác suất mỗi ngày gặp chuyện rắc rối
  D.GUARD_FEE = 18000000;     // vệ sĩ, mỗi tháng
  D.RELOCATE_FEE = 60000000;  // chuyển sang căn hộ có an ninh tốt
  D.HOME_ASK = [
    'Sếp ơi, em để dành được một khoản rồi. Em muốn thuê một căn hộ nhỏ gần công ty để ra ở riêng, Chủ tịch cho phép em nha?',
    'Chủ tịch ơi, ở ký túc xá vui lắm, nhưng em lớn rồi, em muốn có một góc bếp của riêng mình. Em hứa không trễ buổi tập nào đâu ạ.',
    'Em nhường giường lại cho mấy bạn mới được không ạ? Em tìm được căn hộ cách đây mười phút đi bộ, có cả ban công.',
  ];
  D.HOME_ASK_MINOR = 'Chủ tịch ơi, ba mẹ em vừa thuê được nhà gần công ty và viết giấy đồng ý rồi ạ. Em xin ra ở cùng gia đình, chứ không ở ký túc xá nữa.';
  D.HOME_YES = ['Em cảm ơn Chủ tịch! Tân gia em mời cả công ty ăn lẩu!', 'Yeah! Em sẽ khóa cửa cẩn thận, hứa luôn ạ!'];
  D.HOME_NO = ['Dạ vâng… vậy em ở lại ký túc xá thêm một thời gian ạ.', 'Em hiểu ạ. Thôi để em trang trí lại góc giường vậy.'];
  D.HOME_EVENTS = {
    paparazzi: {
      title: '📸 Phóng viên bao vây nhà riêng', heat: 58,
      text: ['Ba chiếc xe lạ đậu trước chung cư của {name} từ tối qua. Sáng nay Hóng Biến Showbiz đã đăng ảnh {name} mặc đồ ngủ ra đổ rác.', 'Một phóng viên thuê hẳn căn hộ đối diện để chụp ban công nhà {name}. Loạt ảnh riêng tư vừa bị tung lên Phở bò.'],
      love: 'Trong loạt ảnh có cả {other} bước ra từ cửa chung cư lúc gần nửa đêm.',
      post: 'Độc quyền: ống kính của chúng tôi có mặt trước nhà {name} suốt đêm qua. Hình đời thường, không son phấn, xem là mê hay thất vọng?',
    },
    sasaeng: {
      title: '🚨 Có người đột nhập', heat: 66,
      text: ['Nửa đêm, {name} nghe tiếng bấm mật khẩu ngoài cửa. Bấm sai lần thứ tư thì người đó bỏ chạy, để lại một túi quà và mấy chục tấm ảnh chụp lén.', 'Đi làm về, {name} phát hiện đồ trong nhà bị xê dịch và trên bàn có một lá thư ghi "Hôm nay em ăn sáng ít quá". Bạn ấy đang ngồi ở sảnh, tay vẫn còn run.'],
      post: 'Người theo dõi quá khích đã tìm tới tận nhà {name}. Hâm mộ hay xâm phạm? Ranh giới nằm ở đâu?',
    },
    neighbor: {
      title: '🔊 Hàng xóm phàn nàn', heat: 52,
      text: ['Ban quản lý chung cư gửi giấy nhắc: nhà {name} ồn quá mười một giờ đêm. Chưa kịp trả lời thì Hóng Biến Showbiz đã giật tít về "tiệc tùng thâu đêm".', 'Một người hàng xóm quay lại cảnh bạn bè {name} ra vào lúc khuya và đăng lên mạng, kèm dòng "nổi tiếng thì muốn làm gì cũng được à?".'],
      post: 'Hàng xóm tố {name} tụ tập ồn ào lúc nửa đêm. Nghệ sĩ có nên xin lỗi khu phố?',
    },
  };
  D.HOME_DIARY = { calm: ['Nấu mì lúc một giờ sáng mà không sợ quản lý ký túc xá. Đây là tự do.', 'Ngồi ban công nghe mưa. Cả ngày ồn ào trôi hết.', 'Mua được cái đèn vàng cho phòng khách. Nhà ấm hẳn lên.'], sasaeng: 'Ngủ mà vẫn để đèn. Cứ nghe tiếng thang máy là giật mình.', paparazzi: 'Kéo rèm cả ngày. Nhà mình mà cứ như đang trốn.', neighbor: 'Xin lỗi cô hàng xóm rồi. Từ mai nói chuyện trong nhà cũng phải thì thầm.' };

  /* ======================= CẶP ĐÔI ĐẦU NĂM ======================= */
  D.COUPLE_NEWS = [
    ['KHUI CẶP ĐÔI ĐẦU NĂM: {a} và {b}!', 'Loạt ảnh hẹn hò suốt ba tháng được tung ra đúng sáng mùng một: chung một chiếc khăn, chung một quán ăn khuya, chung cả đường về nhà.'],
    ['Pháo hoa đầu năm mang tên {a} – {b}', 'Phóng viên theo chân hai người suốt đêm giao thừa. Khoảnh khắc nắm tay dưới pháo hoa khiến mạng xã hội quá tải.'],
    ['Đúng 0 giờ ngày 01/01, lộ diện cặp đôi bí mật của năm: {a} và {b}', 'Từ đôi giày giống nhau tới lịch bay trùng nhau, mọi mảnh ghép giờ đã khớp.'],
  ];
  D.COUPLE_POST = '💣 Như đã hẹn, sáng mùng một có quà: {a} và {b}. Ảnh đủ, giờ giấc đủ, chỉ thiếu lời xác nhận.';
  D.COUPLE_NONE = ['Năm nay ống kính tụi mình về tay không. Showbiz ngoan quá, chúc cả nhà năm mới bình an 🎆', 'Đầu năm không có cặp nào để khui. Nghệ sĩ giấu giỏi hay ai cũng ế thật?'];
  D.COUPLE_TALK = {
    open: { // muốn công khai
      T: 'Em nghĩ kỹ rồi ạ. Ảnh rõ như vậy, chối chỉ làm mọi chuyện tệ thêm. Em muốn nhận, nói một lần cho xong.',
      F: 'Chủ tịch ơi, em không muốn {other} phải buồn vì bị em phủ nhận trước mặt mọi người. Cho em nói thật nha?',
      E: 'Nói thật là em thấy nhẹ người! Giấu mãi em cũng mệt. Cho em công khai đi Chủ tịch!',
      I: 'Em ngại lắm ạ… nhưng em ngại nói dối hơn. Mình xác nhận ngắn gọn thôi được không Chủ tịch?',
    },
    hide: { // muốn giữ kín
      T: 'Em với {other} chưa chắc chắn tới mức phải công bố. Bây giờ mà nhận thì cả hai đều thiệt, em muốn phủ nhận ạ.',
      F: 'Em sợ fan khóc lắm Chủ tịch… Mấy bạn ấy vừa thức đêm bình chọn cho em. Cho em giữ kín thêm một thời gian được không?',
      E: 'Tụi em mới tìm hiểu thôi à! Lên báo như vầy ai mà yêu nổi. Mình nói chưa có gì đi Chủ tịch.',
      I: 'Em… không muốn ai hỏi về chuyện này hết. Chủ tịch nói giúp em là không phải được không ạ?',
    },
    ask: 'Báo đăng rồi, công ty phải lên tiếng trước trưa nay. Nhưng đây là chuyện của em, mình muốn nghe em nói trước.',
  };
  D.COUPLE_RESULT = {
    confirm: ['{a} và {b} xác nhận hẹn hò: "Mong mọi người nhìn chúng tôi bằng ánh mắt ấm áp"', '{company} trả lời ngắn gọn: "Đúng vậy, hai bạn đang tìm hiểu nhau". Phần lớn fan lâu năm gửi lời chúc.'],
    deny: ['{company} phủ nhận: "{a} và {b} chỉ là đồng nghiệp"', 'Cư dân mạng chia hai phe: người tin, người đợi thêm ảnh.'],
    leak: ['Thêm loạt ảnh mới, lời phủ nhận của {a} sụp đổ', 'Ảnh chụp {a} và {b} đi siêu thị xuất hiện sau khi công ty một mực nói không. Khán giả giận vì bị nói dối nhiều hơn là vì chuyện yêu.'],
  };
})();
