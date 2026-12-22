/* V5: tin nhắn mới trong app Tin nhắn. Người gọi luôn gọi người chơi là "Chủ tịch" hoặc "sếp".
   Biến thêm: {cm} số cm vừa cao thêm · {kg} · {cls} lớp vừa xếp · {trip} nơi vừa đi nghỉ · {award} giải · {film} phim · {star} nghệ sĩ được nhắc tới
   Trả lời: { label, mood, close, stress, stamina, money, loyalty, goodwill, diary, back } */
(function () {
  const D = window.G.D, IB = D.INBOX;
  const R = (label, mood, close, stress, back, more) => Object.assign({ label, mood, close, stress, back }, more);

  Object.assign(IB, {
    /* ---------------- Thực tập sinh ---------------- */
    v5grow: {
      lines: [
        'Chủ tịch ơi em mới đo lại, tháng này em tăng thêm được {cm}cm rồi ạ!', 'Chủ tịch ơi! Vạch bút chì trên tường nhích lên rồi, {cm}cm lận đó ạ 📏', 'Em cao thêm {cm}cm rồi nè Chủ tịch. Mấy hộp sữa công ty mua không uổng đâu ạ!',
        'Quần tập của em ngắn đi rồi Chủ tịch ơi! Đo lại thì cao thêm {cm}cm thật ạ', 'Bác sĩ dinh dưỡng khen em tháng này đạt: cao thêm {cm}cm, ăn ngủ đều. Em khoe Chủ tịch đầu tiên luôn á',
      ],
      replies: [
        R('🎉 Giỏi quá, tháng sau cố thêm chút nữa nhé', 8, 7, -4, ['Dạ! Em đi ngủ sớm liền đây ạ', 'Em sẽ uống hết sữa, hứa luôn!'], { diary: 'Khoe chiều cao với Chủ tịch, được khen làm cười suốt buổi.' }),
        R('👕 Để mình mua đồ tập mới cho vừa', 12, 9, -5, ['Thật hả Chủ tịch? Em xin màu xanh nha!', 'Em cảm ơn Chủ tịch nhiều lắm ạ!'], { money: 800000, diary: 'Có bộ đồ tập mới vì cao lên. Oách ghê.' }),
        R('📋 Tốt, nhớ tập đủ buổi thể thao', 1, 0, 0, ['Dạ em nhớ rồi ạ', 'Vâng ạ']),
      ],
    },
    v5weight: {
      lines: [
        'Chủ tịch ơi em lên được {kg}kg rồi, toàn cơ thôi đó ạ! Chị dinh dưỡng xác nhận nha', 'Báo cáo Chủ tịch: em hết bị chóng mặt rồi ạ, cân nặng cũng lên {kg}kg, khỏe re luôn', 'Mẹ em xem hình khen em có da có thịt hơn. Lên {kg}kg đó Chủ tịch!',
      ],
      replies: [
        R('💪 Khỏe là trên hết, ăn uống cứ đều vậy nhé', 8, 6, -4, ['Dạ, em sẽ không nhịn ăn nữa đâu ạ', 'Nghe Chủ tịch nói vậy em nhẹ cả người'], { diary: 'Chủ tịch bảo khỏe là trên hết. Tối nay ăn thêm chén cơm.' }),
        R('⚖️ Coi chừng tăng quá đà đó nha', -5, -4, 5, ['Dạ… em sẽ để ý ạ', 'Vâng, em hiểu rồi ạ']),
      ],
    },
    v5practice: {
      lines: [
        'Chủ tịch ơi, hôm nay em xoay được ba vòng mà không ngã rồi ạ!', 'Em tập đoạn cao đó cả tuần, tối nay hát tới luôn á Chủ tịch. Em thu âm lại rồi nè', 'Thầy vũ đạo gật đầu với em một cái. Một cái thôi mà em vui cả ngày luôn ạ',
        'Em học thuộc hết ba bài kiểm tra rồi. Chủ tịch có rảnh thì xuống xem em tập nha!', 'Hôm nay tập ứng biến em bí quá nên giả làm cái máy giặt, ai dè cả lớp cười ngất',
      ],
      replies: [
        R('👏 Gửi video cho mình xem với', 9, 8, -4, ['Em gửi liền! Chủ tịch đừng cười đoạn cuối nha', 'Dạ để em quay lại bản đẹp nhất ạ'], { diary: 'Gửi video tập cho Chủ tịch. Hồi hộp hơn cả lúc thi.' }),
        R('🔥 Mai tập khó hơn một bậc nhé', 3, 3, 3, ['Dạ em sẵn sàng!', 'Ơ… dạ, em cố ạ'], { stamina: -4 }),
        R('😴 Tốt lắm, giờ thì đi ngủ đi em', 4, 5, -6, ['Dạ, chúc Chủ tịch ngủ ngon ạ', 'Em ngủ liền đây!']),
      ],
    },
    ev_a: {
      lines: ['Chủ tịch ơi kỳ đánh giá này em lên được lớp A rồi ạ!!!', 'Lớp A! Chủ tịch ơi em lớp A! Em đọc lại bảng tên năm lần rồi ạ', 'Em được vào lớp A rồi Chủ tịch ơi. Em có được đứng gần sân khấu hơn một chút chưa ạ?'],
      replies: [
        R('🏅 Mình tự hào về em lắm', 12, 12, -8, ['Em sẽ không để Chủ tịch thất vọng đâu ạ!', 'Em chụp màn hình câu này lại rồi ạ 🥹'], { diary: 'Chủ tịch nói tự hào về mình. Mình, chứ không phải ai khác.' }),
        R('🍰 Tối nay mình bao cả phòng ăn mừng', 15, 13, -10, ['Cả phòng hét ầm lên rồi Chủ tịch ơi!', 'Em xin bánh dâu ạ!!!'], { money: 1500000, diary: 'Ăn mừng lớp A bằng bánh dâu. Ai cũng được một miếng.' }),
        R('🎯 Giữ được lớp A còn khó hơn lên', 0, 2, 5, ['Dạ, em hiểu ạ. Em sẽ giữ', 'Vâng ạ, em không dám lơ là đâu']),
      ],
    },
    ev_up: {
      lines: ['Chủ tịch ơi em lên lớp {cls} rồi ạ! Kỳ sau em nhắm cao hơn nữa', 'Kỳ này em được xếp lớp {cls}, cao hơn kỳ trước đó Chủ tịch. Em vui quá nên nhắn liền', 'Thầy bảo em tiến bộ thật. Lớp {cls} nè Chủ tịch!'],
      replies: [
        R('🌱 Tiến bộ vậy là quá tốt rồi', 9, 9, -6, ['Em cảm ơn Chủ tịch ạ!', 'Kỳ sau em sẽ nhắn tin vui nữa cho mà xem'], { diary: 'Chủ tịch khen mình tiến bộ. Đáng công những tối tập khuya.' }),
        R('📈 Đặt mục tiêu lớp A cho kỳ sau đi', 4, 5, 2, ['Dạ, em ghi lên tường rồi ạ!', 'Lớp A… dạ, em thử ạ!']),
      ],
    },
    ev_down: {
      lines: ['Chủ tịch ơi… kỳ này em xuống lớp {cls} rồi. Em xin lỗi ạ', 'Em không biết phải nhắn gì. Em được lớp {cls}, em có làm Chủ tịch thất vọng không ạ?', 'Lớp {cls} rồi Chủ tịch ạ. Em tập nhiều lắm mà không hiểu sao lúc chấm lại run'],
      replies: [
        R('🤍 Một kỳ không nói lên hết con người em', 12, 13, -13, ['Dạ… em đọc đi đọc lại câu này nãy giờ ạ', 'Em khóc xíu thôi rồi đi tập tiếp nha Chủ tịch'], { diary: 'Chủ tịch bảo một kỳ không nói lên hết con người mình. Chép vào trang đầu sổ.' }),
        R('🤝 Mai mình nhờ thầy kèm riêng cho em', 8, 9, -7, ['Thật ạ? Em sẽ tới sớm nửa tiếng!', 'Em cảm ơn Chủ tịch, em sẽ sửa từng lỗi một ạ'], { money: 1200000, train: true, diary: 'Được kèm riêng một buổi. Sửa được đúng chỗ hay sai.' }),
        R('📢 Kỳ sau mà vậy nữa là không ổn đâu', -9, -10, 12, ['Dạ… em biết rồi ạ', 'Vâng. Em xin lỗi Chủ tịch'], { diary: 'Chủ tịch nói đúng. Nhưng mà vẫn đau.' }),
      ],
    },
    ev_f: {
      lines: ['Chủ tịch ơi, em lớp F. Em có bị cho nghỉ không ạ?', 'Em nghĩ cả tối rồi mới dám nhắn. Lớp F… em còn cơ hội không Chủ tịch?', 'Em không dám gọi về nhà báo điểm. Em nhắn Chủ tịch trước vì em sợ quá ạ'],
      replies: [
        R('🫂 Em vẫn ở đây, mình cùng làm lại từ đầu', 15, 16, -16, ['Em cảm ơn Chủ tịch. Em sẽ không phí cơ hội này đâu ạ', 'Dạ… em nín khóc rồi ạ. Mai em tập từ bài một'], { diary: 'Chủ tịch bảo mình vẫn ở đây. Vậy là mai còn được đi tập.' }),
        R('🌙 Cho em tập thêm buổi tối, thử sức nhé', 4, 6, 3, ['Dạ em nhận! Em sẽ ở lại tới lúc bảo vệ nhắc', 'Em làm được mà, Chủ tịch xem em nha'], { train: true, stamina: -8, diary: 'Tập thêm buổi tối. Mệt nhưng ít ra còn đường đi.' }),
        R('📝 Hãy nghĩ kỹ xem em có hợp nghề không', -14, -14, 14, ['Dạ… em sẽ nghĩ ạ', 'Em hiểu rồi ạ'], { diary: 'Câu hỏi của Chủ tịch làm mình thức tới sáng.' }),
      ],
    },

    /* ---------------- Nghệ sĩ ---------------- */
    v5anti: {
      lines: [
        'Chủ tịch ơi, em lỡ đọc bình luận trên Phở bò rồi. Họ nói tới cả ba mẹ em nữa…', 'Có người lập hẳn một trang chỉ để chê em. Em biết không nên đọc mà tay cứ bấm vào ạ', 'Sếp ơi, "hát như máy khoan" là sao ạ? Em cười được một lúc rồi tự nhiên hết cười nổi',
        'Hôm nay em cười suốt buổi quay, về phòng mới dám đọc mấy câu người ta chửi em. Nhiều quá Chủ tịch ạ', 'Chủ tịch, em có tệ như người ta nói không ạ?',
      ],
      replies: [
        R('🤍 Họ không biết em, còn mình thì biết', 13, 14, -14, ['Em lưu câu này lại rồi ạ. Em cảm ơn Chủ tịch', 'Dạ… nghe Chủ tịch nói vậy em ngủ được rồi ạ'], { diary: 'Chủ tịch nói: họ không biết em, còn mình thì biết. Đủ rồi.' }),
        R('🛡 Để công ty lo phần pháp lý, em nghỉ mạng vài hôm', 8, 9, -10, ['Dạ, em giao điện thoại cho quản lý giữ luôn ạ', 'Có công ty đứng sau em yên tâm hẳn'], { money: 5000000, antiCut: 0.05, diary: 'Công ty làm việc với luật sư giúp mình. Lần đầu thấy có người đứng chắn phía trước.' }),
        R('💼 Người của công chúng phải quen thôi em', -8, -9, 9, ['Dạ… em sẽ cố quen ạ', 'Vâng, em hiểu ạ']),
      ],
    },
    v5tough: {
      lines: [
        'Buổi quay hôm nay kéo mười bốn tiếng Chủ tịch ạ. Em không than đâu, chỉ muốn kể cho ai đó nghe', 'Cảnh khóc hôm nay em khóc thật luôn, quay xong mà không dừng lại được', 'Đạo diễn bắt làm lại hai mươi ba lần. Lần cuối em không còn biết mình đang diễn hay đang giận nữa',
        'Tay em run suốt buổi diễn, chắc không ai thấy đâu ạ. Mà em thấy', 'Xong việc rồi Chủ tịch ơi. Em ngồi trong xe mười phút rồi chưa đứng dậy nổi',
      ],
      replies: [
        R('👂 Mình nghe đây, em kể hết đi', 10, 12, -12, ['Dạ… vậy em kể từ lúc sáu giờ sáng nha', 'Kể xong nhẹ hẳn. Em cảm ơn Chủ tịch đã nghe ạ'], { diary: 'Nói chuyện với Chủ tịch gần một tiếng. Người đỡ nặng như đeo đá.' }),
        R('🛏️ Mai mình cho em nghỉ một ngày', 9, 9, -9, ['Thiệt hả Chủ tịch? Em ngủ tới trưa luôn đó', 'Em cảm ơn ạ, em cần đúng cái này'], { stamina: 12, diary: 'Được nghỉ một ngày. Ngủ mười một tiếng, dậy không biết là sáng hay chiều.' }),
        R('⏳ Ráng thêm chút nữa là xong rồi', -4, -3, 6, ['Dạ em ráng ạ', 'Vâng ạ…']),
      ],
    },
    v5award: {
      lines: ['Chủ tịch ơi, em để cái cúp cạnh gối ngủ luôn rồi ạ. Cảm ơn Chủ tịch đã tin em', 'Tối qua em nói cảm ơn Chủ tịch trên sân khấu mà run quá nói lắp. Giờ em nói lại cho rõ: em cảm ơn Chủ tịch ạ!', 'Ba em gọi, cả đời ba mới khóc trước mặt em lần này. Nhờ Chủ tịch cả đó ạ'],
      replies: [
        R('🏆 Giải đó là của em, em xứng đáng', 11, 12, -10, ['Em sẽ cố để xứng đáng thêm nhiều lần nữa ạ', 'Dạ! Chủ tịch nhớ giữ chỗ trống trên kệ cho em nha'], { diary: 'Chủ tịch bảo giải là của mình, không phải của may mắn.' }),
        R('🎁 Mình gửi quà về cho ba mẹ em nhé', 14, 15, -9, ['Ba mẹ em mà nhận được chắc khoe cả xóm luôn ạ!', 'Chủ tịch chu đáo quá, em không biết nói gì luôn'], { money: 3000000, diary: 'Công ty gửi quà về nhà. Mẹ chụp hình gửi liền mười hai tấm.' }),
        R('🎯 Năm sau phải được nhiều hơn nha', 3, 4, 6, ['Dạ, Chủ tịch chờ em ạ!', 'Áp lực ghê… mà em thích!']),
      ],
    },
    vacthanks: {
      lines: ['Em về tới nơi rồi Chủ tịch ơi! Chuyến {trip} vui lắm ạ, em mang quà về nữa', 'Cảm ơn Chủ tịch cho em đi {trip}. Em ngủ bù đủ cho cả tháng rồi ạ', 'Chủ tịch ơi em sạc đầy pin rồi! Có việc gì giao em đi ạ, thật đó'],
      replies: [
        R('🌤 Nhìn em tươi hẳn ra, mừng quá', 6, 8, -4, ['Hihi, ai cũng nói vậy ạ', 'Em sẽ giữ năng lượng này lâu nhất có thể ạ'], { diary: 'Đi nghỉ về, ai gặp cũng khen da sáng ra.' }),
        R('🎁 Quà của mình đâu?', 7, 7, -3, ['Em để trên bàn Chủ tịch rồi, mở nhẹ tay nha!', 'Có liền ạ, em chọn mất nửa buổi luôn đó']),
        R('📅 Tốt, mai vào việc luôn nhé', 0, 1, 3, ['Dạ! Em vào liền', 'Ơ… dạ vâng ạ']),
      ],
    },
    v5stress: {
      lines: ['Dạo này em hay giật mình lúc nửa đêm Chủ tịch ạ. Trong đầu toàn lịch trình', 'Em không bệnh gì hết, mà sáng dậy cứ thấy nặng nặng trong ngực', 'Chủ tịch ơi, nếu em xin nghỉ vài hôm thì có phiền công ty lắm không ạ?', 'Em quên mất lần cuối mình cười thật là khi nào rồi ạ'],
      replies: [
        R('🏖️ Để mình xếp cho em một kỳ nghỉ', 10, 11, -8, ['Thật ạ? Em… em cảm ơn Chủ tịch', 'Chỉ nghe thôi là em thở được rồi ạ'], { diary: 'Chủ tịch hứa cho đi nghỉ. Mong là thật.' }),
        R('☕ Xuống đây uống trà với mình một lát', 7, 10, -10, ['Dạ em xuống liền ạ', 'Trà gừng nha Chủ tịch!'], { diary: 'Uống trà với Chủ tịch, nói chuyện trên trời dưới đất. Tự nhiên thấy nhẹ.' }),
        R('💪 Ai cũng áp lực cả, cố lên em', -5, -6, 7, ['Dạ… em cố ạ', 'Vâng ạ']),
      ],
    },

    /* ---------------- Quản lý và nhân viên ---------------- */
    mg_snack: {
      staff: true,
      lines: ['Chủ tịch duyệt giúp em khoản mua trà sữa với đồ ăn nhẹ mời cả đoàn phim "{film}" nhé ạ? {star} diễn cực mấy hôm nay rồi', 'Chủ tịch ơi, đoàn phim "{film}" quay đêm suốt. Em xin duyệt một xe cà phê với bánh mì gửi tới trường quay, để tên {star} ạ', 'Thưa Chủ tịch, mai là sinh nhật đạo diễn "{film}". Mình gửi bánh với nước mời cả đoàn, {star} cũng đẹp mặt ạ'],
      replies: [
        R('✅ Duyệt, chọn loại ngon vào nhé', 5, 4, -3, ['Dạ em đặt liền! Cả đoàn mê {star} luôn cho coi', 'Vâng, em gửi hình xe đồ ăn cho Chủ tịch xem sau ạ'], { money: 4000000, goodwill: 0.05, about: true }),
        R('🧋 Mỗi người một ly trà sữa là đủ', 2, 2, -1, ['Dạ, vậy em đặt trà sữa thôi ạ', 'Vâng ạ, có lòng là quý rồi'], { money: 1500000, goodwill: 0.02, about: true }),
        R('✋ Tháng này mình tiết kiệm đã', 0, 0, 0, ['Dạ em hiểu, để dịp khác ạ', 'Vâng, để em mua ít kẹo mời vậy ạ']),
      ],
    },
    mg_sched: {
      staff: true,
      lines: ['Chủ tịch ơi, buổi làm việc mai của {star} bị dời trễ hai tiếng ạ. Em sắp lại xe rồi, báo Chủ tịch biết', 'Thưa Chủ tịch, mai trời mưa lớn nên em cho {star} đi sớm bốn mươi phút tránh kẹt xe ạ', 'Em vừa đổi giờ trang điểm của {star} sang bảy giờ sáng để đỡ dồn việc. Chủ tịch xem được không ạ?'],
      replies: [
        R('👍 Em sắp vậy là ổn', 1, 1, -1, ['Dạ, có gì em báo Chủ tịch ngay ạ', 'Vâng ạ!'], { about: true }),
        R('🥪 Chuẩn bị thêm đồ ăn sáng trên xe nhé', 4, 3, -3, ['Dạ, em mua xôi với sữa nóng luôn ạ', 'Chủ tịch chu đáo ghê, em lo liền'], { money: 300000, about: true, stamina: 4 }),
      ],
    },
    mg_rest: {
      staff: true,
      lines: ['Chủ tịch ơi, {star} dạo này ít nói hẳn. Em nghĩ mình nên cho nghỉ một chút trước khi có chuyện ạ', 'Thưa Chủ tịch, em thấy {star} đứng khóc ở cầu thang bộ. Hỏi thì bảo bụi bay vào mắt ạ', 'Em ghi lại giờ ngủ của {star}: ba ngày nay chưa đêm nào quá năm tiếng. Chủ tịch xem giúp em với ạ'],
      replies: [
        R('🛋 Cho bạn ấy nghỉ chiều nay, nói là lệnh của mình', 6, 6, -10, ['Dạ rõ! Em lôi {star} về ngủ ngay ạ', 'Vâng, em tắt chuông điện thoại của {star} luôn rồi ạ'], { about: true, stamina: 10 }),
        R('💐 Gửi {star} bó hoa và một tấm thiệp giúp mình', 7, 9, -7, ['{star} đọc thiệp xong cười suốt ạ!', 'Dạ, hoa tới nơi rồi, {star} cắm ngay đầu giường luôn'], { about: true, money: 500000 }),
        R('👀 Theo dõi thêm rồi báo mình', 0, -1, 2, ['Dạ em theo sát ạ', 'Vâng, mong là không sao ạ'], { about: true }),
      ],
    },
    mg_brand: {
      staff: true,
      lines: ['Chủ tịch ơi, bên nhãn hàng khen {star} đúng giờ và lễ phép lắm ạ. Mình gửi giỏ quà cảm ơn không ạ?', 'Có phóng viên muốn viết bài đẹp về {star}, em mời họ ly cà phê được không Chủ tịch?'],
      replies: [
        R('🎁 Gửi đi, giữ quan hệ là quan trọng', 2, 1, 0, ['Dạ em chọn giỏ trái cây xịn luôn ạ', 'Vâng, em lo chu đáo ạ'], { money: 2000000, about: true, rep: 1 }),
        R('🙏 Nhắn lời cảm ơn là được rồi', 0, 0, 0, ['Dạ em nhắn ngay ạ', 'Vâng ạ']),
      ],
    },
    mg_goods: {
      staff: true,
      lines: ["Chủ tịch ơi, vào tháng 11 rồi! Fan hỏi Season's Greetings với photocard từng ngày. Mình mở bán ở thẻ Goods trong app Phở bò nha Chủ tịch", 'Thưa Chủ tịch, mùa goods cuối năm bắt đầu rồi ạ. Lịch để bàn với photocard bán trong tháng 11 và 12 thôi, em chờ Chủ tịch chốt số lượng'],
      replies: [
        R('🛍 Mình vào xem ngay', 0, 0, 0, ['Dạ, em báo xưởng in giữ máy trước ạ!', 'Tuyệt, fan chắc mừng lắm ạ']),
        R('⏰ Để cuối tháng tính', 0, 0, 0, ['Dạ, Chủ tịch nhớ chốt trước tháng 1 nha ạ', 'Vâng ạ']),
      ],
    },
  });

  /* Bổ sung vài dòng nhật ký về áp lực */
  D.DIARY_STRESS = {
    high: ['Đồng hồ báo thức reo mà tim đập như bị ai đuổi.', 'Hôm nay ngồi trong nhà vệ sinh mười phút chỉ để được yên.', 'Cười nhiều quá, mỏi cả mặt. Về phòng không muốn nói chuyện với ai.', 'Lịch tuần sau dán trên tủ lạnh, nhìn thôi đã thấy khó thở.'],
    calm: ['Hôm nay thở được một hơi thật dài. Lâu rồi mới vậy.', 'Tối ngồi nghe mưa, không nghĩ gì hết. Hóa ra nghỉ ngơi cũng phải tập.'],
  };
})();
