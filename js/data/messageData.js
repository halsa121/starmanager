/* Thêm nội dung cho app Tin nhắn: chủ đề mới, câu mới cho chủ đề cũ, và câu đáp lại riêng cho từng cách trả lời.
   Nghệ sĩ xưng "em", gọi người chơi là "sếp"; người chơi xưng "mình".
   Biến: {work} việc sắp tới · {last} việc vừa làm · {film} phim đang quay · {friend} bạn thân · {group} tên nhóm
         {home} quê · {room} bạn cùng phòng · {like} · {dislike}
   Điều kiện xuất hiện của từng chủ đề nằm ở TOPICS trong js/systems/inbox.js */
(function () {
  const D = window.G.D, IB = D.INBOX;
  /* Một lựa chọn trả lời: nhãn, tâm trạng, độ thân, câu nghệ sĩ đáp lại, phần thêm (stamina, money, loyalty, diary) */
  const R = (label, mood, close, back, more) => Object.assign({ label, mood, close, back }, more);

  /* ---------------- Câu mới cho chủ đề cũ ---------------- */
  const more = {
    tired: ['Sếp ơi, em leo ba tầng lầu mà phải nghỉ hai lần 😵', 'Hôm nay em uống ba ly nước tăng lực mà mắt vẫn díp lại', 'Em tập xong ngồi xuống sàn cái là ngủ luôn, mọi người phải gọi dậy', 'Lưng em mỏi quá, sếp có biết chỗ nào xoa bóp ổn không ạ?'],
    sad: ['Em xem lại video cũ, thấy mình chẳng tiến bộ gì hết sếp ạ', 'Hôm nay ai cũng được khen, trừ em', 'Sếp ơi, có bao giờ sếp muốn bỏ hết để đi đâu đó không ạ?', 'Em không sao đâu ạ, chỉ là muốn nhắn cho ai đó thôi'],
    happy: ['Sếp ơi hôm nay em hát trúng nốt cao đó luôn, trúng thật luôn á!', 'Mẹ em vừa khoe em với cả xóm, ngại mà vui ghê', 'Hôm nay ăn trúng quán ngon, tâm trạng lên mười phần mười ạ', 'Em vừa được một bạn nhỏ xin chữ ký, bạn ấy run mà em còn run hơn'],
    work: ['Em ghi sẵn ba câu hỏi về {work}, sếp rảnh thì chỉ em với ạ', 'Tối nay em soạn đồ cho {work}, kiểm tra tới lần thứ tư rồi', 'Sếp ơi, {work} có cần em đọc trước tài liệu gì không ạ?', 'Còn mấy hôm nữa tới {work}, em ngủ mà cũng mơ thấy đi trễ'],
    homesick: ['Ở {home} mùa này đẹp lắm sếp ơi, tự nhiên em muốn về', 'Bà em gọi hỏi "bao giờ về", em không biết trả lời sao nữa', 'Em tìm được quán bán món {home}, ăn miếng đầu mà cay mắt luôn'],
    roommate: ['Sếp ơi, {room} mở nhạc tới một giờ sáng, em nói rồi mà không được', 'Em với {room} ba ngày nay chưa nói với nhau câu nào', 'Đồ của {room} bày qua cả nửa giường em luôn ạ'],
    debut: ['Em chuẩn bị sẵn nghệ danh rồi, chỉ đợi sếp gọi thôi ạ', 'Người ta hỏi em làm nghề gì, em không biết nên nói sao', 'Sếp nói thật giúp em, em còn thiếu gì ạ?'],
    fans: ['Fan làm cả một cuốn sổ ảnh của em từ ngày đầu, em xem mà khóc luôn', 'Có bạn fan nói nhờ em mà bạn ấy đậu đại học đó sếp!', 'Hôm nay fan đứng đợi dưới mưa, em lo quá sếp ạ'],
    diet: ['Em mơ thấy bánh mì thịt nướng sếp ơi, mơ thấy cả mùi luôn', 'Cả phòng gọi gà rán, em ngồi ăn dưa leo 🥲', 'Em đứng trước tủ lạnh mười phút rồi mà chưa dám mở'],
    sick: ['Em bị trẹo cổ chân lúc tập xoay người, hơi sưng rồi sếp ạ', 'Mũi em nghẹt cứng, hát ra giọng con vịt luôn', 'Em chóng mặt từ trưa, chắc tại bỏ bữa sáng'],
    idea: ['Hay mình quay một video nhảy ở chợ đêm đi sếp?', 'Em viết được một đoạn điệp khúc, hát trong nhà tắm nghe hay cực luôn sếp', 'Em nghĩ ra câu chào mới cho mình rồi, sếp nghe thử nha'],
    pet: ['Sếp ơi, con mèo ngoài cổng đẻ ba bé con rồi, mình lót cho nó cái thùng nha?', 'Em nuôi cây được một tháng chưa chết, giờ lên cấp nuôi hamster được chưa ạ?'],
    thanks: ['Hôm nay em kể với mẹ về sếp, mẹ gửi lời cảm ơn sếp đó ạ', 'Nếu ngày đó sếp không chọn em, chắc giờ em đang ngồi ở một văn phòng nào đó', 'Em để dành tiền mua tặng sếp cái ly, mà lỡ làm mẻ một miếng rồi ạ'],
    study: ['Bài tập nhóm mà ba bạn kia để em làm hết, sếp ơi cứu em', 'Em được chín điểm môn văn nè sếp!', 'Mai em có tiết kiểm tra lúc bảy giờ, em xin tập trễ một chút nha sếp'],
    rumor: ['Có tài khoản giả mạo em đi mượn tiền fan, em sợ quá sếp ạ', 'Người ta đào lại hình hồi cấp hai của em, tóc ngố lắm sếp ơi', 'Em chỉ đi ăn với chị họ thôi mà lên mạng thành chuyện khác rồi'],
    chat: ['Sếp ơi, sếp thuộc đội ăn phở có giá hay không giá ạ?', 'Em vừa thấy một đám mây giống cái micro, để em gửi hình', 'Máy bán nước ở tầng trệt nuốt mất hai chục của em rồi sếp ạ', 'Hôm nay phòng tập ai cũng mặc áo đen, nhìn như đi họp băng đảng', 'Sếp đoán xem hôm nay em gặp ai ở thang máy? Đúng rồi, chị lao công. Chị khen em dễ thương!', 'Em đang tập huýt sáo. Cả tầng đang nhờ em đừng tập nữa', 'Sếp ơi, nếu được chọn siêu năng lực thì sếp chọn gì ạ?', 'Cuối tuần sếp hay làm gì ạ? Em tò mò xíu thôi'],
  };
  Object.keys(more).forEach((k) => IB[k] && IB[k].lines.push(...more[k]));
  IB.chat.replies.splice(1, 0, R('😂 Kể thêm cho mình nghe đi', 5, 6, ['Dạ để mai gặp em kể, dài lắm sếp ơi', 'Sếp mà nghe là phải nghe hết đó nha', 'Hihi, em biết ngay là sếp rảnh mà'], { diary: 'Tám chuyện với sếp một hồi, vui ghê.' }));

  /* ---------------- Chủ đề mới ---------------- */
  Object.assign(IB, {
    firstdays: {
      lines: ['Sếp ơi, hôm nay em vẫn chưa nhớ hết tên mọi người, em có nên làm bảng tên không ạ?', 'Em mới vào nên còn lạ, giờ ăn trưa em chưa biết ngồi với ai', 'Em lỡ gọi thầy vũ đạo là "chú", giờ em không dám nhìn thầy nữa', 'Phòng tập rộng hơn em tưởng, còn em thì thấy mình nhỏ hơn em tưởng', 'Hôm nay em đi nhầm vào phòng họp, xin lỗi sếp nha 🙏'],
      replies: [
        R('🤗 Trưa mai qua ăn cùng mình nhé', 9, 9, ['Thật hả sếp? Vậy mai em đợi!', 'Dạ! Em mang thêm hộp trái cây nha'], { diary: 'Được ăn trưa cùng sếp, đỡ thấy lạc lõng hẳn.' }),
        R('🌱 Từ từ rồi quen, ai cũng vậy hết', 5, 4, ['Dạ, nghe vậy em nhẹ người hẳn', 'Em sẽ cố làm quen từng người một ạ']),
        R('📋 Đọc lại sổ tay nhân viên đi em', -3, -2, ['Dạ… sổ tay dày ghê ạ', 'Vâng, để em đọc lại']),
      ],
    },
    birthday: {
      lines: ['Sếp ơi, hôm nay là ngày gì sếp biết không ạ? 👀', 'Hôm nay sinh nhật em đó, em nhắc khéo vậy thôi chứ không có ý gì đâu ạ', 'Thêm một tuổi rồi sếp ơi, em thấy mình già đi được đúng một ngày'],
      replies: [
        R('🎂 Chúc mừng sinh nhật! Bánh kem đang trên đường tới', 15, 14, ['Aaa sếp nhớ thật hả?! Em vui quá!', 'Em chừa cho sếp miếng có dâu nha!'], { money: 800000, diary: 'Sếp gửi bánh kem mừng sinh nhật mình. Có cả dâu nữa!' }),
        R('🎉 Chúc em tuổi mới rực rỡ nhé', 8, 7, ['Dạ em cảm ơn sếp nhiều ạ!', 'Tuổi mới em sẽ hát hay hơn, em hứa'], { diary: 'Sếp nhắn chúc mừng sinh nhật, đọc đi đọc lại hoài.' }),
        R('🤔 Ủa ngày gì vậy em?', -7, -6, ['Dạ… không có gì đâu ạ', 'Ngày thường thôi sếp ạ…'], { diary: 'Sếp không nhớ sinh nhật mình. Thôi cũng không sao.' }),
      ],
    },
    afterwork: {
      lines: ['Em vừa xong {last} rồi sếp ơi, về tới nơi an toàn ạ!', 'Báo cáo sếp: {last} hôm nay suôn sẻ, chỉ vấp có một chỗ xíu xiu', 'Hôm nay đi làm mọi người ở đó dễ thương lắm, còn cho em mang đồ ăn về', 'Em làm hơi run, không biết bên họ có hài lòng không nữa sếp ạ', 'Xong việc rồi mà em vẫn còn hồi hộp, sếp có nghe ai nói gì không ạ?'],
      replies: [
        R('👏 Bên họ khen em lắm, làm tốt lắm!', 9, 8, ['Thật ạ?! Em nhảy cẫng lên luôn rồi nè', 'Vậy tối nay em ngủ ngon rồi!'], { diary: 'Nghe sếp nói bên đối tác khen, mệt mấy cũng hết.' }),
        R('🍲 Ăn gì nóng rồi nghỉ sớm nhé', 5, 6, ['Dạ, em đang húp cháo đây ạ', 'Sếp cũng ăn đi nha, đừng bỏ bữa'], { stamina: 6 }),
        R('📌 Lần sau chỗ vấp đó nhớ sửa', 0, 1, ['Dạ, em ghi vào sổ rồi ạ', 'Vâng, em sẽ tập lại đoạn đó']),
      ],
    },
    filming: {
      lines: ['Em đang ở phim trường "{film}", trời nóng mà phải mặc áo bông sếp ơi', 'Hôm nay quay "{film}" em được khen diễn bằng mắt tốt đó sếp!', 'Em lỡ cười trong cảnh đám tang của "{film}", đạo diễn nhìn em mà em muốn độn thổ', 'Cơm đoàn phim hôm nay có sườn, em thấy đời đáng sống hẳn', 'Em đọc kịch bản "{film}" tới đoạn cuối rồi, khóc hết nửa cuộn giấy'],
      replies: [
        R('🥤 Mình gửi nước mát tới cho cả đoàn nha', 9, 9, ['Cả đoàn đang vỗ tay cho sếp nè!', 'Đạo diễn nói cảm ơn sếp đó ạ'], { money: 2500000, stamina: 4, diary: 'Sếp gửi nước mát tới phim trường, mình nở mày nở mặt với cả đoàn.' }),
        R('🎬 Em làm được mà, giữ sức nhé', 5, 5, ['Dạ! Em vào cảnh tiếp theo đây', 'Vâng ạ, tới lượt em rồi, nói sau nha sếp']),
        R('😤 Tập trung vào, đừng để đoàn chờ', -4, -3, ['Dạ em xin lỗi ạ', 'Vâng, em tập trung liền']),
      ],
    },
    friend: {
      lines: ['Sếp ơi, em với {friend} muốn hát chung một bài, được không ạ?', '{friend} chăm em cả tối hôm qua luôn, em thấy mình may mắn ghê', 'Em với {friend} cá nhau ai dậy trễ sẽ bao trà sữa cả tuần. Em đang thua', 'Sắp tới sinh nhật {friend}, em chưa biết tặng gì, sếp gợi ý giúp em với', '{friend} dạo này trầm lắm sếp ạ, em hơi lo'],
      replies: [
        R('💞 Hai đứa cứ ở bên nhau nhé, cần gì gọi mình', 7, 7, ['Dạ, em nói lại với {friend} liền', 'Có sếp nói vậy tụi em yên tâm rồi'], { diary: 'Sếp quan tâm cả mình lẫn {friend}.' }),
        R('🧋 Mình tài trợ trà sữa cho hai đứa', 9, 7, ['{friend} nói sếp là số một!', 'Tụi em gọi ly lớn nha sếp!'], { money: 200000, diary: 'Uống trà sữa sếp bao, {friend} giành hết trân châu.' }),
        R('📅 Lo lịch của mình trước đã em', -3, -3, ['Dạ… em biết rồi ạ', 'Vâng ạ.']),
      ],
    },
    group: {
      lines: ['Hôm nay {group} tập ăn ý lắm sếp ơi, không ai sai nhịp nào luôn!', 'Tụi em cãi nhau xem ai đứng giữa, cuối cùng oẳn tù tì ạ', '{group} muốn có áo đồng phục riêng, sếp thấy màu gì đẹp ạ?', 'Có đoạn cả nhóm chưa khớp, em lo cho sân khấu sắp tới quá', 'Tối nay {group} nấu ăn chung, bếp hơi khói nhưng vẫn kiểm soát được ạ'],
      replies: [
        R('👕 Làm áo nhóm đi, công ty chi', 10, 8, ['Cả nhóm hét ầm lên rồi sếp ơi!', 'Tụi em sẽ thêu tên sếp phía trong cổ áo'], { money: 3000000, diary: 'Nhóm có áo đồng phục rồi, đứa nào cũng mặc đi ngủ luôn.' }),
        R('🤝 Cứ nói thẳng với nhau, cả nhóm là một đội', 5, 6, ['Dạ, tối nay tụi em ngồi lại nói chuyện', 'Em sẽ mở lời trước ạ'], { diary: 'Nghe lời sếp, cả nhóm ngồi nói chuyện tới khuya, xong ai cũng nhẹ lòng.' }),
        R('🍳 Đừng đốt ký túc xá là được', 3, 3, ['Dạ… cái khăn thì hơi cháy rồi ạ', 'Em tắt bếp rồi, sếp yên tâm!']),
      ],
    },
    family: {
      lines: ['Em vừa gửi tiền về cho ba mẹ lần đầu, sếp ơi em thấy mình lớn thật rồi', 'Ba em trước giờ không ủng hộ, mà hôm nay ba hỏi khi nào em lên tivi', 'Em gái em nói lớn lên muốn làm nghệ sĩ giống em, em chưa biết trả lời sao', 'Mẹ em gửi lên cả thùng đồ quê, sếp ghé lấy phần nha', 'Nhà em đang sửa mái, em hơi lo nên tập không được tập trung ạ'],
      replies: [
        R('🏠 Có gì khó cứ nói, công ty hỗ trợ một phần', 11, 11, ['Sếp ơi… em không biết nói gì luôn. Em cảm ơn ạ', 'Ba mẹ em biết chắc mừng lắm'], { money: 5000000, diary: 'Sếp giúp nhà mình một khoản. Mình sẽ nhớ chuyện này lâu lắm.' }),
        R('💛 Gia đình tự hào về em lắm đó', 7, 7, ['Dạ… em khóc xíu rồi em tập tiếp', 'Em sẽ cố để ba mẹ tự hào hơn nữa ạ'], { diary: 'Sếp nói gia đình tự hào về mình. Mong là vậy.' }),
        R('🙂 Ừ, chuyện nhà thì từ từ tính', -1, 0, ['Dạ vâng ạ', 'Dạ, em biết rồi ạ']),
      ],
    },
    style: {
      lines: ['Sếp ơi em muốn nhuộm tóc bạch kim, sếp thấy sao ạ?', 'Em lỡ tự cắt mái rồi sếp ơi… lỡ thật rồi…', 'Chị tạo mẫu nói em hợp màu xanh lá, em thì sợ giống cây kiểng', 'Em muốn đổi phong cách một chút cho mới, sếp có ngại không ạ?', 'Hôm nay em mặc đồ phối thử, cả phòng nói giống đi phỏng vấn xin việc'],
      replies: [
        R('💇 Cứ thử đi, công ty trả tiền làm tóc', 9, 7, ['Yeahhh! Em đặt lịch liền!', 'Mai sếp nhớ giả vờ không nhận ra em nha'], { money: 1500000, diary: 'Được đổi kiểu tóc mới, soi gương hoài không chán.' }),
        R('📸 Gửi hình mình xem trước đã', 4, 5, ['Dạ để em chụp, sếp đừng cười nha!', 'Em gửi rồi đó, sếp nói thật giúp em']),
        R('✋ Giữ hình ảnh hiện tại nhé em', -4, -2, ['Dạ… em hiểu rồi ạ', 'Vâng, vậy để dịp khác ạ']),
      ],
    },
    jealous: {
      lines: ['Sếp ơi, sao em tập nhiều hơn mà vẫn không bằng người ta ạ?', 'Bạn vào sau em mà được giao việc trước rồi, em không giận đâu, chỉ hơi buồn xíu', 'Em thấy mình xấu tính quá, bạn được khen mà em không vui nổi', 'Sếp có đang thất vọng về em không ạ? Sếp nói thật cũng được'],
      replies: [
        R('🌟 Mỗi người có thời điểm riêng, mình vẫn đang nhìn em', 9, 9, ['Sếp nói vậy là em tập tới sáng được luôn', 'Dạ… em cảm ơn sếp. Em sẽ thôi so sánh ạ'], { diary: 'Sếp nói vẫn đang dõi theo mình. Vậy là đủ để cố tiếp.' }),
        R('📈 So với chính em tháng trước thôi', 5, 5, ['Dạ, so vậy thì em có khá hơn thật', 'Để em mở sổ ra coi lại ạ']),
        R('😐 Thì em phải cố hơn thôi', -6, -6, ['Dạ… em biết rồi ạ', 'Vâng ạ.'], { diary: 'Hỏi thật lòng mà nhận được câu trả lời lạnh quá.' }),
      ],
    },
    coach: {
      lines: ['Thầy hôm nay la em trước cả lớp luôn sếp ơi 😭', 'Cô thanh nhạc khen em rồi cho em tập thêm một tiếng, em không biết nên vui hay buồn', 'Thầy vũ đạo nói em nhảy "có hồn", mà hồn gì thì thầy không nói', 'Em hỏi thầy một câu, thầy bắt em tự trả lời, em nghĩ từ trưa tới giờ'],
      replies: [
        R('💛 Thầy khó vì thầy kỳ vọng ở em', 6, 6, ['Dạ, chắc vậy ạ. Mai em sẽ tới sớm', 'Sếp nói vậy em đỡ sợ thầy hơn một chút']),
        R('🗣️ Để mình nói chuyện với thầy', 5, 7, ['Thôi sếp ơi, nói xong thầy bắt em tập gấp đôi đó!', 'Dạ, em cảm ơn sếp đã bênh em'], { diary: 'Sếp đứng về phía mình lúc mình bị la.' }),
        R('💼 Bị la thì sửa, đơn giản vậy thôi', -3, -2, ['Dạ em hiểu ạ', 'Vâng…']),
      ],
    },
    night: {
      lines: ['Sếp ngủ chưa ạ? Em không ngủ được', 'Khuya rồi mà em cứ nằm nghĩ, không biết năm năm nữa em ở đâu', 'Đang nằm nghe mưa sếp ạ, tự nhiên thấy lòng yên ghê', 'Em đếm cừu tới con thứ tám trăm rồi, có con còn quay lại nhìn em'],
      replies: [
        R('🌙 Kể mình nghe em đang nghĩ gì', 8, 9, ['Em nói linh tinh lắm, sếp đừng cười nha', 'Nhắn được với sếp là em buồn ngủ rồi á'], { diary: 'Nhắn tin với sếp tới khuya, trong lòng nhẹ hẳn.' }),
        R('🥛 Uống ly sữa ấm rồi cất điện thoại đi', 4, 5, ['Dạ, em cất liền đây ạ', 'Sữa hết rồi, em uống nước ấm nha sếp'], { stamina: 5 }),
        R('😴 Mai còn tập sớm, ngủ đi em', 0, 1, ['Dạ vâng, chúc sếp ngủ ngon', 'Dạ, em ngủ đây ạ']),
      ],
    },
    care: {
      lines: ['Hôm nay sếp ho mấy lần đó nha, em nghe hết', 'Em thấy đèn phòng sếp sáng tới khuya, sếp nhớ nghỉ ngơi đó ạ', 'Em để ly trà gừng trên bàn sếp rồi, uống khi còn nóng nha', 'Sếp ơi, hôm nay sếp cười có hai lần à, có chuyện gì hả sếp?', 'Tụi em bàn rồi, ngày mai ai cũng phải ngoan để sếp đỡ mệt'],
      replies: [
        R('🥹 Mình ổn, có em quan tâm là khỏe rồi', 7, 10, ['Vậy sếp phải khỏe hoài luôn nha', 'Mai em pha trà tiếp cho sếp!'], { diary: 'Lần này tới lượt mình hỏi thăm sếp. Sếp có vẻ vui.' }),
        R('🍵 Trà ngon lắm, cảm ơn em nhé', 6, 7, ['Bí quyết là hai muỗng mật ong đó sếp', 'Hihi, vậy mai em pha nữa'], { diary: 'Sếp khen trà mình pha ngon.' }),
        R('💼 Mình đang bận, nói sau nhé', -3, -3, ['Dạ, em xin lỗi đã làm phiền sếp', 'Dạ, sếp làm việc đi ạ']),
      ],
    },
    dream: {
      lines: ['Nếu sau này tụi mình có concert ở sân vận động, sếp muốn ngồi hàng nào ạ?', 'Em vừa viết danh sách mười điều muốn làm trước tuổi ba mươi, có tên sếp trong đó nha', 'Sếp ơi, em muốn một ngày nào đó hát ở {home}, ngay quảng trường luôn', 'Hồi nhỏ em cầm lược hát trước gương, giờ em cầm mic thật. Lạ ghê sếp ha', 'Sếp nghĩ mười năm nữa công ty mình ra sao ạ?'],
      replies: [
        R('🏟️ Mình sẽ ngồi hàng đầu, hứa luôn', 9, 9, ['Em chụp màn hình lại làm bằng chứng rồi nha!', 'Vậy em phải cố để có hàng đầu cho sếp ngồi'], { diary: 'Sếp hứa sẽ ngồi hàng đầu ở concert lớn của mình.' }),
        R('🌱 Đi từng bước, rồi sẽ tới', 5, 5, ['Dạ, bước đầu tiên là mai dậy đúng giờ', 'Em bước đây ạ!']),
        R('💸 Trước mắt lo đủ tiền thuê nhà đã', -1, 1, ['Dạ… thực tế ghê ạ', 'Hì, em biết rồi sếp']),
      ],
    },
    broke: {
      lines: ['Sếp ơi, em lỡ làm vỡ cái gương ở phòng tập… nhỏ thôi ạ… khoảng một mét…', 'Em làm rơi điện thoại vào nồi lẩu. Dạ, sếp đọc không nhầm đâu ạ', 'Em lỡ giặt áo diễn chung với vớ đỏ, giờ nó màu hồng rồi sếp ơi', 'Cái loa phòng tập tự nhiên không kêu nữa, em thề là em chỉ bấm có một nút'],
      replies: [
        R('🩹 Em có sao không? Đồ thì mua lại được', 8, 10, ['Em không sao ạ… Sếp hỏi vậy em muốn khóc', 'Em nguyên vẹn, chỉ có lương tâm là hơi trầy ạ'], { money: 1200000, diary: 'Làm hỏng đồ mà sếp hỏi mình có sao không trước tiên.' }),
        R('😅 Thôi được rồi, lần sau cẩn thận', 3, 3, ['Dạ em hứa ạ!', 'Em xin lỗi sếp, em sẽ lau phòng tập cả tuần'], { money: 1200000 }),
        R('📝 Trừ vào trợ cấp của em nhé', -7, -6, ['Dạ… vâng ạ', 'Dạ, em chịu trách nhiệm ạ'], { diary: 'Bị trừ trợ cấp vì làm hỏng đồ. Cũng đáng, mà buồn.' }),
      ],
    },
    late: {
      lines: ['Em xin lỗi sếp, sáng nay em đi trễ mười phút, em tắt nhầm báo thức', 'Kẹt xe quá sếp ơi, em đang chạy bộ từ ngã tư tới đây', 'Em lên nhầm xe buýt, giờ em đang ở một nơi rất là lạ ạ', 'Sáng nay em tới sớm nhất luôn đó sếp! Tại đồng hồ chạy sai một tiếng'],
      replies: [
        R('🚌 Gọi xe đi, công ty trả tiền', 6, 6, ['Dạ em lên xe rồi, mười phút nữa em tới!', 'Sếp là nhất luôn!'], { money: 150000 }),
        R('⏰ Không sao, nhớ báo trước cho thầy', 4, 4, ['Dạ, em nhắn thầy rồi ạ', 'Em cảm ơn sếp, em đặt năm cái báo thức rồi']),
        R('😤 Trễ là không chuyên nghiệp đâu', -4, -3, ['Dạ em xin lỗi, sẽ không có lần sau ạ', 'Vâng, em sẽ rút kinh nghiệm ạ']),
      ],
    },
    likes: {
      lines: ['Sếp ơi, cuối tuần này em muốn dành cho {like}, sếp có muốn tham gia không ạ?', 'Có ai trong công ty cũng mê {like} không sếp? Em muốn lập hội', 'Nhắc tới {like} là em nói được hai tiếng, sếp có hai tiếng không ạ?', 'Hôm nay em tự thưởng bằng {like}, thấy đời đẹp hẳn'],
      replies: [
        R('🙋 Cho mình một chân với', 8, 9, ['Thật hả sếp?! Em ghi tên sếp vào rồi, không được rút đâu nha', 'Hội có hai thành viên rồi, em làm hội trưởng nha!'], { diary: 'Sếp cũng tham gia hội của mình. Hội đông gấp đôi.' }),
        R('😆 Vui vẻ là được, nhớ giữ sức', 4, 4, ['Dạ sếp!', 'Em sẽ vui có chừng mực ạ']),
        R('😅 Hai tiếng thì mình xin kiếu', 1, 1, ['Vậy một tiếng rưỡi nha sếp?', 'Hihi, em đùa thôi ạ']),
      ],
    },
    dislikes: {
      lines: ['Sếp ơi, em nói nhỏ nha, em sợ {dislike} lắm, sếp đừng kể với ai', 'Hôm nay em phải đối mặt với {dislike}, em vẫn sống sót ạ', 'Show nào có {dislike} thì sếp suy nghĩ kỹ giúp em nha, em van sếp đó', 'Mọi người biết em ngán {dislike} rồi, giờ ngày nào cũng bị chọc'],
      replies: [
        R('🤫 Bí mật này mình giữ', 6, 7, ['Em tin sếp nhất đó!', 'Móc ngoéo rồi nha sếp'], { diary: 'Sếp hứa giữ bí mật cho mình.' }),
        R('🛡️ Để mình dặn mọi người đừng trêu nữa', 5, 6, ['Thôi khỏi sếp, tụi em giỡn cho vui mà', 'Dạ, em cảm ơn sếp']),
        R('😏 Cảm ơn em đã cho mình ý tưởng', 1, 2, ['Sếp ơi em rút lại được không ạ?!', 'Em biết ngay là không nên kể mà!']),
      ],
    },
    bored: {
      lines: ['Sếp ơi, dạo này em rảnh quá, có việc gì giao em với ạ', 'Lịch của em trống trơn, em nhìn nó mà nó cũng nhìn em', 'Fan hỏi khi nào em có dự án mới, em không biết trả lời sao sếp ạ', 'Em lau phòng tập ba lần rồi, sạch tới mức soi gương được'],
      replies: [
        R('📁 Mình đang đàm phán cho em, đợi chút nhé', 8, 6, ['Vậy em chờ tin sếp nha!', 'Em sẵn sàng từ đầu tới chân rồi ạ!'], { diary: 'Sếp nói đang tìm việc cho mình, hồi hộp ghê.' }),
        R('🎯 Tranh thủ luyện thêm kỹ năng nhé', 2, 3, ['Dạ, để em xin thầy học thêm', 'Vâng, em sẽ không để phí thời gian ạ']),
        R('🛋️ Rảnh thì nghỉ cho khỏe', -2, 0, ['Dạ… nghỉ nhiều quá em cũng sợ ạ', 'Dạ vâng ạ']),
      ],
    },
    feedback: {
      lines: ['Em vừa gửi đoạn hát mới, sếp nghe rồi nhận xét thẳng giúp em nha', 'Sếp thấy em hợp hình ảnh dễ thương hay ngầu hơn ạ?', 'Sếp ơi, nếu chỉ được sửa một điểm ở em thì sếp sửa gì ạ?', 'Em tập giới thiệu bản thân bằng tiếng Anh, sếp nghe thử xem có buồn cười không'],
      replies: [
        R('🎧 Mình nghe kỹ rồi, đoạn giữa rất có cảm xúc', 8, 8, ['Đoạn đó em tập kỹ nhất đó sếp!', 'Sếp nghe ra được là em mừng rồi'], { diary: 'Sếp nghe kỹ từng đoạn mình hát, còn nhận xét nữa.' }),
        R('📝 Hơi thở chưa đều, tập thêm là ổn', 4, 5, ['Dạ, đúng chỗ em đang lo luôn', 'Em ghi lại rồi, cảm ơn sếp đã nói thật ạ']),
        R('⏭️ Mình chưa có thời gian nghe', -4, -4, ['Dạ, khi nào sếp rảnh cũng được ạ', 'Dạ… không gấp đâu ạ']),
      ],
    },
    crush: {
      lines: ['Sếp ơi, em hỏi giùm bạn em nha: lỡ thích một người trong ngành thì phải làm sao ạ?', 'Dạo này em hay cười một mình, mọi người hỏi mà em không dám nói lý do', 'Nếu nghệ sĩ có người thương thì… công ty có giận không sếp?'],
      replies: [
        R('💗 Thích một người không có lỗi, kín đáo là được', 9, 10, ['Dạ… bạn em cảm ơn sếp nhiều lắm ạ!', 'Em sẽ chuyển lời cho "bạn em" ạ'], { diary: 'Sếp không giận chuyện tình cảm. Nhẹ cả người.' }),
        R('😏 Bạn em tên gì vậy ta?', 3, 5, ['Dạ… bạn… bạn ấy tên Bạn ạ', 'Thôi em đi tập đây sếp ơi!']),
        R('🚫 Giai đoạn này nên tập trung sự nghiệp', -7, -5, ['Dạ… để em nói lại với bạn em', 'Vâng ạ, em hiểu rồi'], { diary: 'Chuyện tình cảm chắc phải giấu kỹ hơn.' }),
      ],
    },
    famous: {
      lines: ['Sếp ơi, em đi mua bánh mì mà cô bán hàng nhận ra em luôn, cô cho thêm trứng!', 'Hôm nay tên em lên xu hướng, em tưởng có chuyện gì sợ muốn xỉu', 'Em nghe bài của mình phát trong siêu thị, em đứng ở quầy rau mà nhún nhảy', 'Bạn học cũ nhắn cho em cả loạt, có người em còn không nhớ mặt', 'Em bắt đầu thấy ra đường hơi khó rồi sếp ạ, vừa mừng vừa ngại'],
      replies: [
        R('🥳 Xứng đáng mà, tận hưởng đi em', 7, 6, ['Dạ! Em ăn hết ổ bánh mì hai trứng rồi', 'Hihi, em sẽ không quên ngày xưa đâu ạ'], { diary: 'Sếp nói mình xứng đáng. Hôm nay cho phép mình vui.' }),
        R('👥 Ra đường nhớ có người đi cùng', 4, 6, ['Dạ, em sẽ rủ anh chị quản lý đi cùng', 'Vâng, em đội nón kéo sụp luôn ạ']),
        R('🪞 Nổi tiếng rồi càng phải khiêm tốn', 1, 2, ['Dạ em nhớ rồi ạ', 'Vâng, em sẽ giữ chân dưới đất ạ']),
      ],
    },
    rain: {
      lines: ['Trời mưa to quá sếp ơi, sếp về cẩn thận nha', 'Ngoài này mưa mà em quên mang ô, em đang làm bạn với mái hiên', 'Mưa thế này mà có tô mì nóng thì hết ý sếp ha', 'Nóng quá sếp ơi, em muốn dọn vào sống trong tủ lạnh', 'Hôm nay gió mát ghê, em mở cửa sổ phòng tập ra mà ai cũng khen'],
      replies: [
        R('🍜 Để mình gọi mì cho cả nhóm', 7, 6, ['Sếp đọc được suy nghĩ của em luôn!', 'Em đi lấy đũa đây!'], { money: 400000, diary: 'Sếp gọi mì nóng cho cả nhóm, ăn mà ngắm trời.' }),
        R('🧣 Cẩn thận kẻo ốm nhé', 4, 5, ['Dạ, sếp cũng vậy nha', 'Em mặc thêm áo rồi ạ'], { stamina: 2 }),
        R('👍 Ừ', 0, 0, ['Dạ hihi']),
      ],
    },
    yearend: {
      lines: ['Cuối năm rồi sếp ơi, em tổng kết: ngã bốn lần, khóc sáu lần, vui thì đếm không hết', 'Sếp ơi, năm mới sếp ước gì ạ? Em ước công ty mình có thang máy êm hơn', 'Phố trang trí đẹp quá, sếp có định cho tụi em đi ngắm đèn không ạ?', 'Tết này em được về nhà mấy hôm vậy sếp?'],
      replies: [
        R('🎁 Cuối tuần cả công ty đi chơi một buổi', 11, 9, ['Em báo tin cho cả nhà liền! Mọi người đang hú hét!', 'Sếp nói rồi đó nha, em ghi âm lại rồi'], { money: 4000000, stamina: 4, diary: 'Sếp dẫn cả công ty đi chơi cuối năm, chụp cả trăm tấm hình.' }),
        R('✨ Cảm ơn em vì một năm chăm chỉ', 7, 8, ['Em mới là người phải cảm ơn sếp ạ', 'Năm sau em sẽ chăm gấp đôi!'], { diary: 'Sếp cảm ơn mình vì một năm chăm chỉ. Năm nay đáng thật.' }),
        R('📊 Cuối năm nhiều việc, cố nốt nhé', -2, 0, ['Dạ, em cố ạ', 'Vâng sếp']),
      ],
    },
    hospital: {
      lines: ['Em nằm viện chán quá sếp ơi, trần nhà ở đây có 48 ô vuông đó', 'Bác sĩ nói em ổn rồi, sếp đừng lo cho em nha', 'Em xin lỗi vì làm trễ lịch của mọi người…', 'Cô điều dưỡng ở đây là fan của em, em được thêm một hũ sữa chua'],
      replies: [
        R('🧺 Mình mang trái cây vào thăm em nhé', 12, 13, ['Sếp vào thật hả? Em chải tóc liền!', 'Em chờ sếp nha, nhớ mang theo truyện tranh ạ'], { money: 600000, diary: 'Sếp vào viện thăm mình, gọt táo hơi dày vỏ nhưng ngon.' }),
        R('💗 Cứ nghỉ cho khỏe hẳn, lịch để mình lo', 9, 9, ['Dạ… em cảm ơn sếp. Em sẽ mau khỏe', 'Nghe vậy em nằm yên tâm rồi ạ'], { diary: 'Sếp bảo cứ nghỉ, lịch để sếp lo. Thấy được che chở.' }),
        R('📆 Khi nào thì quay lại tập được?', -7, -7, ['Dạ… để em hỏi bác sĩ ạ', 'Em sẽ cố về sớm ạ…'], { diary: 'Đang nằm viện mà bị hỏi khi nào tập lại. Tủi thân ghê.' }),
      ],
    },
  });

  /* ---------------- Hỏi thăm & câu đáp chung ---------------- */
  const C = D.INBOX_CHECKIN;
  C.good.push('Em khỏe re sếp ơi! Còn sếp thì sao ạ?', 'Dạ vui! Hôm nay em ăn hai phần cơm luôn', 'Sếp nhắn đúng lúc em đang nhắc tới sếp nè', 'Em đang trên đà thắng cờ cá ngựa, đời đẹp lắm ạ', 'Tuyệt vời ạ! Mà sếp nhắn vậy lại càng tuyệt hơn', 'Dạ em ổn, vừa tập vừa hát luôn nè sếp');
  C.mid.push('Dạ ổn ạ, sáng giờ em uống được hai chai nước rồi', 'Em hơi buồn ngủ thôi sếp, chứ không sao đâu ạ', 'Cũng tàm tạm sếp ơi, chắc chiều sẽ khá hơn', 'Dạ em đang nghỉ giữa giờ, chân hơi mỏi xíu', 'Em bình thường ạ, sếp nhớ ăn trưa nha', 'Dạ, hôm nay hơi dài nhưng em theo được ạ');
  C.bad.push('Nói thật là em hơi đuối rồi sếp ạ…', 'Em cười nãy giờ, mà sếp hỏi cái là em muốn khóc', 'Dạ em cần ngủ, ngủ nhiều lắm ạ', 'Hôm nay không phải ngày của em rồi sếp ơi', 'Em cũng không biết nữa sếp ạ, cứ thấy nặng nặng trong lòng', 'Có sếp hỏi là em đỡ được một chút rồi ạ');
  D.INBOX_ASK = ['Hôm nay em thế nào?', 'Ăn uống đầy đủ chưa em?', 'Tập có mệt không em?', 'Có chuyện gì cứ nhắn mình nhé', 'Dạo này em ngủ được không?', 'Hôm nay có gì vui kể mình nghe với', 'Mình vừa đi ngang phòng tập, em ổn chứ?', 'Trời đổi gió rồi, em mặc đủ ấm chưa?', 'Tuần này của em sao rồi?', 'Có cần công ty hỗ trợ thêm gì không em?', 'Nghỉ tay uống miếng nước đi em', 'Mọi người trong phòng đối xử với em tốt chứ?'];
  D.INBOX_BACK = {
    good: ['Dạ em cảm ơn sếp nhiều ạ 🥰', 'Vâng ạ! Em sẽ cố gắng', 'Hihi em biết rồi ạ', 'Cảm ơn sếp, em thấy đỡ hơn rồi', 'Dạ, có sếp nói là em yên tâm', 'Sếp dễ thương ghê á', 'Em ghi nhớ rồi ạ!', 'Dạ, vậy em đi tập tiếp đây sếp', 'Nói chuyện với sếp xong thấy có sức liền'],
    flat: ['Dạ.', 'Dạ vâng ạ', 'Dạ, em biết rồi ạ', 'Ok sếp ạ'],
    bad: ['Dạ…', 'Vâng ạ.', 'Em biết rồi ạ.', 'Dạ, em xin lỗi đã làm phiền sếp', 'Dạ… thôi không có gì ạ', 'Vâng, em hiểu ạ…'],
  };
  D.INBOX_KEEP = 260; // tổng số tin giữ lại
})();
