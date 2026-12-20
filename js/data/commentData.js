/* Bình luận theo nội dung bài đăng + trả lời bình luận
   Game đọc từ khóa trong bài (ăn uống, tập luyện, thời tiết, thú cưng…) để chọn bình luận hợp chủ đề.
   {name}: người/nhóm đăng · {fandom}: tên fandom · {fan}: tên tài khoản người bình luận · {company} */
(function () {
  const G = (window.G = window.G || {});
  const D = G.D;

  /* Chủ đề: thứ tự = độ ưu tiên (chủ đề cụ thể đứng trước). kw: từ/cụm từ (viết thường) */
  D.CMT_TOPICS = [
    {
      key: 'birthday', kw: ['sinh nhật', 'tuổi mới', 'bánh kem', 'thổi nến', 'happy birthday'],
      cmts: [
        'Chúc mừng sinh nhật {name}!!! Tuổi mới thật nhiều niềm vui nha 🎂', 'Sinh nhật vui vẻ, nhớ ước điều gì thật to nha', 'Tuổi mới bớt ốm, bớt mệt, nhiều sân khấu hơn nhé 🎉',
        'Bánh kem nhìn ngon quá, chia mình một miếng với', 'Hôm nay {fandom} ăn mừng cả ngày luôn', 'Năm nào cũng được chúc mừng sinh nhật {name}, hạnh phúc ghê',
        'Thổi nến xong nhớ ăn bánh liền nha, đừng giữ dáng hôm nay', 'Tuổi mới thật rực rỡ nhé, thương lắm 💐', 'Mình đặt bánh cùng ngày để ăn mừng theo nè',
        'Chúc {name} tuổi mới vẫn đáng yêu như vầy', 'Sinh nhật mà vẫn lên lịch tập hả trời, nghỉ một bữa đi', 'Quà của {fandom} gửi tới chưa vậy?',
      ],
    },
    {
      key: 'film', kw: ['phim', 'vai diễn', 'đoàn phim', 'cảnh quay', 'kịch bản', 'phim trường', 'họp báo', 'tập phim', 'đóng máy', 'quay phim', 'diễn xuất', 'nhân vật'],
      cmts: [
        'Phim chiếu ngày nào vậy, mình canh xem liền', 'Mê cái vai này rồi đó nha', 'Đoàn phim có ai bắt nạt {name} không đó 😤',
        'Nhìn hậu trường là biết phim đầu tư rồi', 'Diễn tốt vậy mà không ai mời đóng chính thì phí quá', 'Đọc kịch bản mà mặt nghiêm túc ghê',
        'Mong phim lên sóng sớm, chờ lâu quá', 'Lần này vai gì vậy, nói nhỏ mình nghe thôi', 'Phim trường lạnh không, nhớ mặc ấm nha',
        'Hóng phân đoạn khóc, chắc chắn sẽ khóc theo', 'Nhìn tạo hình nhân vật thôi đã thấy hợp rồi', 'Mình đã rủ cả nhà ra rạp ủng hộ',
      ],
    },
    {
      key: 'release', kw: ['mv', 'album', 'single', 'ca khúc', 'bài hát mới', 'comeback', 'ra mắt', 'phát hành', 'teaser', 'bài mới', 'sản phẩm mới'],
      cmts: [
        'Đặt báo thức canh giờ phát hành rồi nha', 'Nghe một lần là nghiện liền, chắc chắn', 'Lần này concept gì vậy, hé thêm chút đi',
        'Chuẩn bị tinh thần stream cả đêm', 'Album mua liền hai bản, một bản để ngắm', 'Đoán là nhạc sôi động đúng không?',
        'Giai điệu nghe đoạn đầu thôi đã dính', 'Cả nhóm chat của mình chờ bài này lâu lắm rồi', 'Mong lên top thịnh hành ngay ngày đầu',
        'Lần này đánh thẳng vào tim luôn hả', 'Ra nhanh lên đi mà, tò mò quá trời', 'MV mà quay đẹp như ảnh này là thắng rồi',
      ],
    },
    {
      key: 'stage', kw: ['sân khấu', 'concert', 'biểu diễn', 'fan meeting', 'fanmeeting', 'lễ hội', 'khán giả', 'lightstick', 'hậu trường', 'diễn tập', 'tổng duyệt', 'show'],
      cmts: [
        'Hôm qua mình có mặt ở đó nè, đỉnh lắm luôn', 'Sân khấu này xem đi xem lại cả chục lần', 'Hát live ổn định ghê, nể thật',
        'Lightstick của mình sáng nhất hàng ba đó', 'Hậu trường mà nhìn vẫn sáng sân khấu', 'Đứng xa mà vẫn thấy {name} cười với khán giả',
        'Lần sau diễn gần chỗ mình đi mà', 'Diễn xong nhớ ăn gì nóng nóng nha', 'Fancam mình quay rung quá, ai có bản rõ không',
        'Cả khán phòng hát theo nổi da gà luôn', 'Năng lượng trên sân khấu không đùa được đâu', 'Nhảy cực mà vẫn hát đều, đúng là luyện dữ lắm',
      ],
    },
    {
      key: 'practice', kw: ['tập', 'phòng tập', 'luyện', 'vũ đạo', 'nhảy', 'động tác', 'soi gương', 'gương phòng tập', 'đổ mồ hôi', 'tập luyện', 'bài tập'],
      cmts: [
        'Tập vừa sức thôi nha, đau lưng bây giờ', 'Phòng tập này quen ghê, lần nào cũng thấy {name} ở đây', 'Mồ hôi hôm nay là sân khấu đẹp ngày mai',
        'Uống nước đầy đủ nha, đừng quên đó', 'Đăng video tập đi, muốn xem vũ đạo mới', 'Chăm chỉ quá trời, mình phải học theo',
        'Té ba lần mà vẫn cười, đúng là {name}', 'Tập khuya vậy mai có dậy nổi không', 'Nhìn cái gương phòng tập mà thương ghê',
        'Từng bước nhỏ rồi sẽ thành sân khấu lớn', 'Có ai thấy tiến bộ rõ không, mình thấy rõ luôn', 'Giãn cơ kỹ trước khi tập nha {name}',
      ],
    },
    {
      key: 'sing', kw: ['hát', 'thu âm', 'giọng', 'nốt cao', 'phòng thu', 'luyện thanh', 'cover', 'giai điệu', 'nghe nhạc', 'ca hát'],
      cmts: [
        'Giọng này nghe mỗi sáng là hết buồn ngủ', 'Cover thêm bài nữa đi mà', 'Nốt cao đó mình nghe mà nổi da gà',
        'Nhớ giữ giọng, uống nước ấm nha', 'Phòng thu nhìn chuyên nghiệp ghê', 'Hát nhẹ nhàng vậy ai chịu nổi',
        'Muốn nghe bản đầy đủ quá trời', 'Đang nghe nhạc gì vậy, chia sẻ playlist đi', 'Giọng ấm ghê, nghe lúc mưa là hợp',
        'Ai đó đưa bài này lên thịnh hành giùm', 'Thu âm xong nhớ nghỉ ngơi nha', 'Hát live mà như thu sẵn, đỉnh thật',
      ],
    },
    {
      key: 'food', kw: ['ăn', 'phở', 'bánh mì', 'bánh', 'cơm', 'bún', 'lẩu', 'mì', 'đói', 'thèm', 'nấu', 'bữa sáng', 'bữa trưa', 'bữa tối', 'bữa ăn', 'món', 'kem', 'gà rán', 'snack', 'ăn vặt', 'nướng', 'bánh tráng', 'xôi', 'chè', 'ăn trưa', 'ăn tối', 'bữa sáng'],
      cmts: [
        'Ăn nhiều vào, dạo này ốm quá', 'Quán này ở đâu vậy, chỉ mình với', 'Nhìn ngon quá, tự nhiên đói bụng ghê',
        'Ăn uống đầy đủ là fan yên tâm rồi', 'Đăng ảnh đồ ăn lúc nửa đêm là có tội đó nha 😭', 'Món này mình cũng mê, hợp gu ghê',
        'Ăn chậm thôi kẻo nghẹn nha', 'Tự nấu hả, giỏi vậy trời', 'Lần sau mời {fandom} một bữa đi', 'Ăn xong nhớ khoe tiếp nha',
        'Thấy {name} ăn ngon là mình vui rồi', 'Bữa này chắc phải chạy bộ cả tuần 😂', 'Cho xin công thức với, muốn nấu thử',
      ],
    },
    {
      key: 'drink', kw: ['trà sữa', 'cà phê', 'cafe', 'sinh tố', 'nước ép', 'trà đá', 'cà phê sữa', 'bạc xỉu', 'ly', 'trà chanh'],
      cmts: [
        'Trà sữa mấy phần đường vậy?', 'Uống cà phê ít thôi, tối mất ngủ đó', 'Ly này nhìn mát ghê, trời nóng mà thấy thèm',
        'Ai gửi trà sữa vậy, khai mau 😆', 'Mình cũng đang uống y chang luôn nè', 'Bạc xỉu là chân ái, hợp gu ghê',
        'Uống nước lọc nhiều vào nha, đừng toàn trà sữa', 'Quán nào vậy, mai mình ghé thử', 'Một ly cho buổi tập thêm năng lượng',
        'Nhìn ly trà mà nhớ hồi đi học ghê', 'Cà phê sữa đá chuẩn vị Việt luôn',
      ],
    },
    {
      key: 'pet', kw: ['mèo', 'chó', 'cún', 'boss', 'thú cưng', 'hamster', 'con mèo', 'con chó', 'bé mèo', 'bé cún'],
      cmts: [
        'Bé tên gì vậy, dễ thương quá', 'Ủa ai cute hơn ai vậy trời', 'Cho mình xin ảnh bé thêm đi mà',
        'Boss nhìn mặt khó chịu dữ chưa 😂', 'Mình nuôi một bé giống y chang', 'Nhìn bé là biết được cưng lắm',
        'Lập tài khoản riêng cho bé đi, mình theo dõi liền', 'Bé có biết chủ nổi tiếng không ta', 'Ôm bé một cái giùm mình',
        'Hai đứa nhìn giống nhau ghê', 'Bé ngủ ngoan quá trời', 'Mèo nhà ai mà sang chảnh vậy',
      ],
    },
    {
      key: 'weather', kw: ['mưa', 'nắng', 'trời đẹp', 'trời mưa', 'trời nắng', 'bầu trời', 'trời lạnh', 'trời nóng', 'lạnh', 'nóng', 'gió', 'mùa', 'bão', 'sương', 'oi bức', 'se lạnh'],
      cmts: [
        'Trời mưa nhớ mang dù nha', 'Chỗ mình cũng đang mưa nè, trùng hợp ghê', 'Nắng vậy nhớ bôi kem chống nắng nha',
        'Lạnh rồi, nhớ mặc áo ấm vào', 'Nhìn ảnh thôi đã thấy mát', 'Mưa này mà nghe nhạc của {name} là hết sảy',
        'Trời đẹp như {name} vậy đó', 'Nóng quá, đi đâu cũng nhớ uống nước', 'Mùa này đẹp nhất năm luôn',
        'Gió thổi tóc bay bay nhìn như MV', 'Đi đường cẩn thận nha, trơn lắm', 'Trời âm u mà nhìn ảnh lại thấy sáng',
      ],
    },
    {
      key: 'travel', kw: ['đi chơi', 'biển', 'du lịch', 'sân bay', 'chuyến đi', 'đi dạo', 'công viên', 'phố', 'cắm trại', 'núi', 'đà lạt', 'hội an', 'hà nội', 'sài gòn', 'nghỉ dưỡng', 'dã ngoại'],
      cmts: [
        'Đi đâu mà đẹp vậy, cho mình xin địa điểm', 'Đi chơi vui vẻ nha, nhớ chụp nhiều ảnh', 'Ở sân bay mà nhìn như chụp tạp chí',
        'Biển xanh, người đẹp, hết nước chấm', 'Nghỉ ngơi xứng đáng sau bao ngày tập', 'Mình cũng ở gần đây nè, tiếc ghê',
        'Đi đường cẩn thận nha', 'Chỗ này mình từng đi, đẹp lắm luôn', 'Lần sau rủ {fandom} đi cùng đi',
        'Chụp thêm phong cảnh đi, mê quá', 'Nhìn thư thái ghê, mừng cho {name}', 'Về nhớ kể chuyện chuyến đi nha',
      ],
    },
    {
      key: 'family', kw: ['mẹ', 'bố', 'ba mẹ', 'bố mẹ', 'quê', 'gia đình', 'về nhà', 'nhớ nhà', 'ông bà', 'bà ngoại', 'ông nội', 'em gái', 'em trai', 'anh trai', 'chị gái'],
      cmts: [
        'Gửi lời hỏi thăm cô chú nha', 'Nhà mình cũng ở quê đó nè', 'Về nhà ăn cơm mẹ nấu là nhất rồi',
        'Gia đình chắc tự hào về {name} lắm', 'Nhớ nhà thì gọi điện cho mẹ đi nha', 'Giống mẹ ghê, đẹp từ trong trứng',
        'Ông bà nhìn hiền quá', 'Có anh chị em đẹp như vậy thì cả nhà ra mắt luôn đi', 'Đọc mà thấy ấm lòng ghê',
        'Thương {name} xa nhà vất vả', 'Mấy bữa cơm nhà là động lực lớn nhất', 'Cả nhà {name} đều dễ thương',
      ],
    },
    {
      key: 'friends', kw: ['đồng nghiệp', 'cả nhóm', 'thành viên', 'member', 'bạn cùng phòng', 'đồng đội', 'ký túc xá', 'anh em', 'chị em', 'tụi mình', 'bạn thân', 'chụp lén'],
      cmts: [
        'Tình bạn này mình ship nha', 'Ai chụp vậy, giỏi ghê', 'Cả nhóm thân nhau là fan vui rồi',
        'Ký túc xá có vui không, kể nghe với', 'Chụp lén vậy mai bị trả thù đó nha 😂', 'Hai người nhìn hợp ghê',
        'Mong mọi người luôn thân thiết như vầy', 'Ai là người dậy muộn nhất vậy?', 'Đăng thêm ảnh chung đi mà',
        'Đồng nghiệp gì mà dễ thương hết vậy', 'Nhìn là biết phòng này ồn nhất ký túc xá', 'Ủa ai đang ngủ gật kìa 🤭',
      ],
    },
    {
      key: 'look', kw: ['tóc', 'áo', 'outfit', 'trang phục', 'trang điểm', 'makeup', 'kính', 'váy', 'giày', 'selfie', 'kiểu tóc', 'nhuộm', 'mũ', 'đồ mới', 'phong cách'],
      cmts: [
        'Kiểu tóc mới hợp ghê, giữ luôn đi', 'Áo này mua ở đâu vậy, xin link', 'Selfie kiểu gì cũng đẹp hết',
        'Phong cách lần này mới lạ ghê', 'Màu tóc này lên ảnh đẹp xỉu', 'Outfit này mặc đi diễn chắc cháy lắm',
        'Mặt mộc mà đẹp vậy hả trời', 'Ai làm stylist vậy, tăng lương gấp', 'Mặc gì cũng hợp, không công bằng gì hết',
        'Đôi giày này mình cũng có nè, trùng hợp ghê', 'Đeo kính nhìn trí thức ghê', 'Bức này lưu làm hình nền liền',
      ],
    },
    {
      key: 'study', kw: ['học', 'sách', 'tiếng anh', 'tiếng hàn', 'tiếng nhật', 'tiếng trung', 'từ vựng', 'bài kiểm tra', 'đọc sách', 'kỳ thi', 'đi thi', 'lớp học', 'ngoại ngữ'],
      cmts: [
        'Học giỏi vậy ai mà không mê', 'Đọc sách gì vậy, giới thiệu mình với', 'Cố lên, học ngoại ngữ khó lắm',
        'Mai mốt nói chuyện với fan nước ngoài được rồi', 'Vừa tập vừa học, siêng quá trời', 'Mình cũng đang ôn thi nè, cùng cố gắng nha',
        'Nhìn nét chữ là biết người cẩn thận', 'Dạy mình vài câu với', 'Học xong nhớ nghỉ mắt nha',
        'Đúng là idol học bá', 'Học thêm một thứ tiếng là thêm một nhóm fan', 'Thấy {name} học là mình có động lực ghê',
      ],
    },
    {
      key: 'workout', kw: ['gym', 'chạy bộ', 'ăn kiêng', 'giảm cân', 'yoga', 'tập thể dục', 'thể lực', 'cơ bụng', 'đạp xe', 'bơi'],
      cmts: [
        'Tập gym chăm vậy, nể thật', 'Đừng ăn kiêng quá nha, sức khỏe là trên hết', 'Chạy bộ sáng sớm hả, mình cũng muốn dậy sớm như vậy',
        'Thể lực vậy diễn ba tiếng cũng không mệt', 'Nhìn khỏe khoắn ghê', 'Ăn đủ chất rồi hãy tập nha',
        'Dáng đẹp sẵn rồi, giảm gì nữa', 'Yoga nhìn thư giãn ghê', 'Cho mình xin lịch tập với',
        'Tập vừa phải thôi, đừng ép bản thân', 'Mình đi tập theo {name} nè', 'Khỏe mạnh là đẹp nhất rồi',
      ],
    },
    {
      key: 'gift', kw: ['quà', 'gửi tới', 'tặng', 'thư tay', 'bó hoa', 'hộp quà', 'nhận được', 'xe cà phê', 'xe đồ ăn'],
      cmts: [
        'Quà của mình đó, nhận được rồi hả 🥹', 'Fan {name} chu đáo ghê', 'Thư tay đọc chắc cảm động lắm',
        'Lần sau {fandom} gửi xe cà phê nữa nha', 'Nhận quà mà cười tươi vậy là đáng rồi', 'Ai gửi hoa đẹp vậy trời',
        'Quà nhỏ thôi mà được trân trọng vậy, thương ghê', 'Năm sau mình gửi tiếp', 'Mở quà live đi mà',
        'Nhìn món quà mà thấy được tình cảm', 'Fan tặng gì cũng khoe, dễ thương quá',
      ],
    },
    {
      key: 'rest', kw: ['ngủ', 'khuya', 'đêm', 'mệt', 'buồn ngủ', 'thức khuya', 'nghỉ ngơi', 'ngủ gật', 'mất ngủ', 'chúc ngủ ngon', 'ngủ sớm', 'nghỉ'],
      cmts: [
        'Ngủ ngon nha, mai gặp', 'Khuya rồi sao chưa ngủ vậy', 'Mệt thì nghỉ, đừng ráng quá nha',
        'Ngủ đủ giấc mới đẹp được', 'Thức khuya vậy công ty có biết không đó 😤', 'Chúc {name} ngủ ngon, mơ đẹp nhé',
        'Nghỉ ngơi đi, {fandom} chờ được mà', 'Đêm rồi mà vẫn chăm chỉ ghê', 'Mất ngủ thì uống sữa ấm thử nha',
        'Ngủ gật cũng dễ thương vậy hả', 'Nhìn mệt mà thương ghê', 'Mai nhớ dậy ăn sáng nha',
      ],
    },
    {
      key: 'sad', kw: ['buồn', 'khóc', 'áp lực', 'lo lắng', 'tủi', 'chán', 'căng thẳng', 'xin lỗi', 'thất vọng', 'mệt mỏi', 'cô đơn'],
      cmts: [
        'Có chuyện gì vậy, {fandom} luôn ở đây mà', 'Đừng buồn nha, ai cũng có ngày không vui', 'Ôm một cái thật chặt nè 🫂',
        'Áp lực thì chia sẻ với mọi người đi', 'Không cần hoàn hảo đâu, cứ là chính mình là được', 'Khóc xong rồi mai lại cười nha',
        'Đọc mà thương quá, giữ sức khỏe nha', 'Tụi mình không đi đâu hết', 'Nghỉ một chút cũng không sao đâu',
        'Ai làm {name} buồn vậy, nói đi', 'Mọi chuyện rồi sẽ ổn thôi', 'Dù thế nào mình vẫn ủng hộ',
      ],
    },
    {
      key: 'funny', kw: ['té', 'quê độ', 'ngố', 'hài', 'lầy', 'troll', 'ngại', 'xấu hổ', 'đỡ không nổi', 'buồn cười', '😂', '🤣'],
      cmts: [
        'Cười muốn xỉu luôn 😂', 'Ủa sao lầy vậy trời', 'Idol gì mà hài dữ vậy',
        'Quê xíu thôi mà, dễ thương mà', 'Đoạn này phải đăng lại cho cả nhóm xem', 'Mình cười ra nước mắt',
        'Hình tượng tan tành rồi nha 🤣', 'Té mà vẫn tạo dáng được, chuyên nghiệp', 'Đúng là không ai lầy bằng {name}',
        'Ủa rồi có sao không, đau không', 'Lưu video này lại làm kỷ niệm', 'Hài kiểu này {fandom} chịu sao nổi',
      ],
    },
  ];

  /* Cụm từ bỏ qua khi dò chủ đề (dễ nhầm: "thực tập sinh" không phải đang tập, "trời ơi" không phải thời tiết) */
  D.CMT_STOP = ['thực tập sinh', 'trời ơi', 'chính thức', 'gương mặt', 'ông trời', 'trời đất'];

  /* ---- Trả lời bình luận ---- */
  D.REPLY_TONES = {
    warm: {
      name: '💛 Cảm ơn ấm áp', hint: 'Fan vui, thêm chút fan cứng',
      lines: [
        'Cảm ơn {fan} nha, đọc mà vui cả ngày luôn 💛', 'Có {fan} ở đây là mình yên tâm rồi', 'Cảm ơn vì đã ghé thăm nha, thương lắm',
        'Mình đọc hết bình luận đó, cảm ơn {fan} nhiều', 'Nhận được lời này là hết mệt luôn á', 'Cảm ơn nha, mình sẽ cố gắng hơn nữa',
        'Đọc xong cười tủm tỉm luôn, cảm ơn {fan} 🫶', 'Cảm ơn bạn đã luôn ủng hộ mình', 'Hihi cảm ơn nha, giữ sức khỏe nữa nhé',
      ],
    },
    playful: {
      name: '😆 Đùa vui', hint: 'Ứng biến tốt thì cực duyên',
      lines: [
        'Bị phát hiện rồi hả trời 😂', 'Nói nhỏ thôi, công ty nghe được là mình bị la đó', '{fan} ơi bình luận này mình chụp màn hình rồi nha',
        'Ủa sao biết hay vậy, theo dõi mình hả 👀', 'Lần sau rủ {fan} đi cùng luôn', 'Nói vậy là mình ngại đó nha 🙈',
        'Được, lần sau mình đăng nhiều hơn, hứa danh dự', 'Khen nữa đi, mình nghe chưa đã', 'Thôi xong, lộ bí mật rồi 🤫',
      ],
    },
    sincere: {
      name: '🤍 Tâm sự thật lòng', hint: 'Fandom gắn bó hơn',
      lines: [
        'Thật ra dạo này mình hơi mệt, nhưng đọc bình luận của {fan} thấy có thêm sức', 'Mình còn nhiều thiếu sót lắm, cảm ơn vì vẫn ở đây',
        'Mỗi lời nhắn mình đều đọc, thật đó', 'Có những ngày muốn bỏ cuộc, rồi lại nhớ tới mọi người', 'Mình hứa sẽ đền đáp bằng những sân khấu thật tốt',
        'Cảm ơn vì đã nhìn thấy cố gắng của mình', 'Đọc tới đây tự nhiên muốn khóc ghê', 'Mình không giỏi nói lời hay, chỉ biết cảm ơn thôi',
      ],
    },
    graceful: {
      name: '🌿 Đáp lại khéo léo', anti: true, hint: 'Ứng biến cao dễ thành công, được khen tinh tế',
      lines: [
        'Cảm ơn góp ý của bạn, mình sẽ cố gắng tốt hơn', 'Mình biết mình chưa hoàn hảo, mong bạn cho mình thêm thời gian nha',
        'Lần sau mình sẽ làm tốt hơn để bạn đổi ý nha 😊', 'Ý kiến nào mình cũng trân trọng, cảm ơn bạn đã xem', 'Hy vọng sân khấu tới sẽ làm bạn vui hơn',
        'Mình ghi nhận nha, chúc bạn một ngày vui vẻ', 'Không sao, mình sẽ chứng minh bằng sản phẩm',
      ],
    },
    sharp: {
      name: '🔥 Đáp trả thẳng thắn', anti: true, hint: 'Fan cứng hả hê nhưng dễ thành lùm xùm',
      lines: [
        'Không thích thì bạn cứ lướt qua nha', 'Bạn có xem hết chưa mà nói vậy?', 'Mình nghĩ bạn nên tìm hiểu kỹ trước khi bình luận',
        'Ý kiến của bạn, mình không đồng ý đâu', 'Mỗi người một gu thôi, bạn đừng nói nặng vậy', 'Cảm ơn, nhưng mình không cần lời khuyên này',
      ],
    },
  };
  D.REPLY_TONE_KEYS = ['warm', 'playful', 'sincere'];
  D.REPLY_ANTI_KEYS = ['graceful', 'sharp'];

  /* Lời đáp theo chủ đề bài (dùng cho cảm ơn ấm áp) */
  D.REPLY_TOPIC = {
    food: ['Ăn no rồi nè {fan}, yên tâm nha 🍜', 'Quán ruột của mình đó, lần sau chỉ {fan} nha', 'Ăn xong mới thấy đời đẹp ghê'],
    drink: ['Ít đường thôi nha {fan}, còn giữ dáng 😆', 'Ly này ngon lắm, {fan} thử đi'],
    practice: ['Tập xong rồi nè, có giãn cơ đàng hoàng 💪', 'Cảm ơn {fan}, mình sẽ tập vừa sức', 'Hứa sẽ đăng video tập sớm nha'],
    rest: ['Đi ngủ liền đây, {fan} cũng ngủ sớm nha 🌙', 'Mình nghỉ ngơi đầy đủ rồi, đừng lo nha'],
    weather: ['Có mang dù rồi nè, {fan} cũng nhớ giữ ấm nha', 'Trời đẹp nên tâm trạng cũng đẹp luôn'],
    pet: ['Bé gửi lời chào {fan} nè 🐾', 'Bé nhà mình làm biếng lắm đó'],
    look: ['Stylist nghe được chắc vui lắm, cảm ơn {fan} nha', 'Lần sau thử kiểu khác cho {fan} chấm điểm nha'],
    family: ['Mình sẽ chuyển lời tới ba mẹ nha {fan}', 'Cơm nhà vẫn ngon nhất mà'],
    sad: ['Đọc bình luận của {fan} mình thấy ổn hơn nhiều rồi', 'Mình ổn rồi, cảm ơn vì đã lo cho mình'],
    stage: ['Cảm ơn {fan} đã tới xem, lần sau gặp lại nha', 'Thấy lightstick của {fan} rồi đó 💡'],
    film: ['Bí mật nha {fan}, xem phim là biết liền', 'Phim lên sóng nhớ xem ủng hộ nha'],
    release: ['Còn vài ngày nữa thôi, {fan} chờ chút nha', 'Lần này mình tự tin lắm đó'],
    birthday: ['Cảm ơn {fan}, tuổi mới mình sẽ cố gắng hơn nữa 🎂', 'Bánh ngon lắm, ước gì chia được cho {fan}'],
    funny: ['Đừng cười nữa mà, ngại quá 🙈', 'Hình tượng của mình đi xa thật rồi 😂'],
  };

  /* Người bình luận phản ứng khi được nghệ sĩ trả lời */
  D.FAN_REACT = [
    'Trời ơi được {name} trả lời rồi!!! Chụp màn hình gấp 😭', 'Mình không mơ đúng không, {name} rep mình nè', 'Hôm nay là ngày đẹp nhất năm',
    'Khoe cả nhóm chat liền đây', 'Á á á được rep rồi, run tay luôn', 'Cảm ơn {name}, mình sẽ ủng hộ mãi',
    'Được trả lời một lần là nhớ cả đời', 'Chết mất, dễ thương quá trời', 'Lưu lại làm kỷ niệm, mai in ra dán tường',
    'Thôi xong, mê thêm lần nữa', 'Đọc đi đọc lại năm lần rồi nè', 'Mình sẽ đi xem diễn để cảm ơn trực tiếp',
  ];
  D.FAN_REACT_ANTI_GOOD = [
    'Trả lời vậy ai mà ghét nổi', 'Cách nói chuyện tinh tế ghê, thêm thiện cảm', 'Bị đáp nhẹ nhàng vậy chắc người ta cũng ngại',
    'Đây mới là thái độ chuyên nghiệp', 'Ơ mình cũng thấy hơi quá thật, xin lỗi nha', 'Thôi được rồi, mình xem thử sân khấu mới vậy',
    'Ăn nói khéo ghê, mình chuyển fan luôn',
  ];
  D.FAN_REACT_ANTI_FAIL = [
    'Nói vậy ai tin', 'Trả lời cho có thôi', 'Văn mẫu quá trời', 'Thôi khỏi, lo tập đi', 'Đọc xong vẫn thấy chưa thuyết phục',
  ];
  D.FAN_REACT_SHARP_GOOD = [
    'Đáp gọn ghê, fan cứng hả hê', 'Đúng rồi, không cần nhịn đâu', 'Có chính kiến vậy mới đáng nể', 'Nói ra được điều {fandom} muốn nói',
  ];
  D.FAN_REACT_SHARP_BAD = [
    'Ủa idol mà ăn nói vậy hả?', 'Chụp màn hình lại rồi nha', 'Thái độ này thì hết thương', 'Công ty không dạy cách cư xử hả',
    'Mới nổi chút mà đã vậy rồi', 'Hóng Biến ơi vào đây có biến',
  ];

  /* Fan trả lời nhau dưới bình luận */
  D.THREAD_AGREE = [
    'Chuẩn luôn bạn ơi', '+1 nè', 'Bạn nói đúng ý mình', 'Đồng ý hai tay hai chân', 'Ủa mình cũng định nói y chang',
    'Thấy bình luận này liền bấm thích', 'Không thể đồng ý hơn', 'Đúng vậy đó, mình cũng thấy',
  ];
  D.THREAD_DEFEND = [
    'Không thích thì lướt qua nha bạn', 'Bạn xem sân khấu chưa mà nói vậy', 'Tài khoản ảo đúng không', 'Mỗi người một gu, đừng nói khó nghe',
    'Vào nhà người ta chê là không lịch sự đâu', '{fandom} không chấp nha mọi người, kệ đi', 'Bình luận vậy để được chú ý hả',
  ];
  D.THREAD_ANTI_PILE = ['Đồng ý, cũng bình thường thôi', 'Mình cũng thấy hơi quá', 'Nói thật thôi mà fan nhảy vào ghê'];
})();
