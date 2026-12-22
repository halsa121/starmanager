/* Câu nhật ký theo hoàn cảnh. Người viết là nghệ sĩ (xưng "mình").
   Biến: {ceo} tên giám đốc · {company} · {like} · {dislike} · {friend} bạn thân nhất · {mate} bạn cùng phòng · {foe} người không hợp · {love} người yêu · {home} quê · {n} số ngày ở công ty */
(function () {
  const D = window.G.D;

  D.DIARY = {
    /* ---- Sau một ngày tập hoặc làm việc: câu cảm nghĩ ghi thêm bên dưới kết quả ---- */
    act: {
      vocal: [
        'Nốt cao hôm qua còn vỡ, hôm nay lên được rồi. Đứng một mình mà cười hoài.',
        'Cô thanh nhạc bắt nằm ra sàn tập thở bằng bụng, suýt ngủ quên thật.',
        'Uống hết hai bình nước ấm mà cổ vẫn khô.',
        'Thu âm lại giọng mình để nghe thử. Sao trong đầu nghe hay hơn nhiều vậy ta?',
        'Luyện hơi mười lăm phút mà choáng váng như chạy ba vòng sân.',
        'Hát ballad mà nhớ nhà quá, suýt nữa khóc thật.',
        'Thầy nói giọng mình có màu riêng. Câu đó mình sẽ nhớ lâu lắm.',
        'Hôm nay lạc tông đúng một chỗ, đúng cái chỗ mình tự tin nhất.',
      ],
      dance: [
        'Đầu gối bầm thêm một chỗ. Thôi coi như huy chương.',
        'Soi gương thấy tay chân mình cuối cùng cũng đi cùng nhau.',
        'Tập đi tập lại đúng tám nhịp suốt cả buổi chiều.',
        'Áo ướt như vừa đi mưa về, vậy mà vẫn muốn tập thêm lượt nữa.',
        'Trượt chân giữa bài, đứng dậy nhảy tiếp như chưa có gì. Chắc không ai để ý đâu.',
        'Hôm nay bắt được nhịp rồi. Cảm giác như bài hát đang kéo mình đi.',
        'Tối nằm xuống mà chân vẫn còn gõ nhịp.',
        'Quay video lại xem, thấy tay mình còn cứng như que kem.',
      ],
      acting: [
        'Bài hôm nay là khóc trong mười giây. Mình mất mười phút, nhưng khóc được thật.',
        'Đóng vai một ông chủ tiệm phở khó tính, cả lớp cười bò.',
        'Học thuộc hai trang thoại, tối nằm mơ cũng đọc thoại.',
        'Thầy bảo mình diễn bằng miệng nhiều quá, phải diễn bằng mắt.',
        'Tập cãi nhau với bức tường. Tường thắng.',
        'Có một khoảnh khắc mình quên mất đang diễn. Lạ lắm, muốn được như vậy lần nữa.',
        'Diễn cảnh chia tay mà bạn diễn cứ bụm miệng cười, đóng mười lần chưa xong.',
      ],
      improv: [
        'Được cho đề bài "cái ghế biết nói". Mình nói một mạch năm phút luôn.',
        'Đứng hình ba giây khi bị hỏi bất ngờ. Ba giây mà dài như ba năm.',
        'Hôm nay chọc cười được cả thầy, người khó cười nhất công ty.',
        'Ghi lại mấy câu đùa vào sổ, để dành cho ngày được đi show.',
        'Tập trả lời phỏng vấn, câu "bạn nghĩ mình có gì đặc biệt" là khó nhất.',
        'Kể chuyện vui mà không ai cười, cuối cùng mọi người lại cười vì chuyện đó.',
      ],
      posing: [
        'Cười trước ống kính nửa tiếng, giờ hai má mỏi không ăn nổi cơm.',
        'Phát hiện góc trái của mình đẹp hơn góc phải. Kiến thức quan trọng.',
        'Cô bảo thả lỏng vai, mà càng nghe càng gồng.',
        'Chụp hai trăm tấm, chọn được đúng ba. Vậy là tiến bộ rồi.',
        'Tập nhìn ống kính như nhìn người thân. Tự nhiên thấy dễ hơn hẳn.',
        'Đi catwalk trong hành lang, đụng trúng cô lao công. Ngại không để đâu cho hết.',
      ],
      rest: [
        'Ngủ tới trưa, mở mắt ra không biết hôm nay là thứ mấy.',
        'Nằm nghe nhạc cả buổi chiều, không làm gì hết mà thấy hạnh phúc.',
        'Dọn lại góc phòng, tìm ra ba chiếc vớ lạc nhau từ lâu.',
        'Được nghỉ mà chân cứ muốn chạy qua phòng tập. Chắc mình hết thuốc chữa rồi.',
        'Đi dạo một vòng quanh công ty, mua cây kem rồi về.',
        'Gọi về nhà nói chuyện hẳn một tiếng, mẹ kể đủ chuyện xóm giềng.',
        'Hôm nay không nghĩ gì về việc tập hết. Hoặc chỉ nghĩ chút xíu thôi.',
      ],
      job: [
        'Lần đầu thấy mặt mình trên bảng hiệu, đứng nhìn mãi không chịu về.',
        'Nhãn hàng khen mình lễ phép. Mẹ mà nghe được chắc vui lắm.',
        'Cầm sản phẩm cười suốt bốn tiếng, giờ nhắm mắt vẫn thấy nó.',
        'Ekip mời cơm hộp ngon ghê, mình xin thêm phần rau.',
        'Làm việc với người lạ mà không run nhiều như lần trước nữa.',
        'Đọc sai tên nhãn hàng một lần, may là chưa bấm máy.',
        'Đi làm về mệt rã rời, nhưng thấy mình giúp được công ty một chút.',
      ],
      record: [
        'Thu đi thu lại một câu hai mươi lần. Lần đầu tiên lại là bản hay nhất.',
        'Trong phòng thu yên tới mức nghe được cả tiếng tim mình.',
        'Đeo tai nghe lên, tự nhiên thấy mình giống ca sĩ thật.',
        'Anh kỹ thuật giơ ngón cái qua lớp kính, vậy là qua câu khó nhất rồi.',
        'Nghe bản nháp trên đường về, lặp lại chắc cũng ba mươi lượt.',
        'Bụng kêu đúng lúc đang thu đoạn lắng nhất. Cả phòng cười, phải thu lại.',
      ],
      mvshoot: [
        'Đứng dưới máy phun mưa ba tiếng, lên hình chắc được năm giây.',
        'Bối cảnh đẹp quá, mình chụp lén mấy tấm để dành.',
        'Đạo diễn hô "một lần nữa thôi" tới lần thứ mười hai.',
        'Ăn cơm trong bộ đồ diễn mà không dám cúi xuống.',
        'Quay tới gần sáng, cả đoàn ngồi ăn cháo với nhau vui như đi cắm trại.',
        'Xem thử trên màn hình, không tin người trong đó là mình.',
      ],
      rehearse: [
        'Sân khấu trống mà vẫn run. Lúc có khán giả chắc run gấp mười.',
        'Đi sai vị trí hai lần, đánh dấu băng dính đỏ cho chắc.',
        'Thử tai nghe, thử mic, thử đèn. Chỉ có trái tim là chưa thử xong.',
        'Đứng giữa sân khấu, tưởng tượng mấy hàng ghế kia đều có người.',
        'Tập dượt lần cuối trơn tru quá, tự nhiên lại lo.',
      ],
      perform: [
        'Đèn bật lên là quên hết run. Chỉ còn tiếng nhạc với tiếng hò reo.',
        'Có một bạn ở hàng đầu hát theo từng chữ. Mình nhìn bạn ấy suốt bài.',
        'Xuống sân khấu rồi mà tay vẫn còn run, run vì vui.',
        'Giày bung dây giữa bài, vẫn nhảy tới nốt cuối cùng.',
        'Cúi chào thật lâu, vì không biết nói cảm ơn thế nào cho đủ.',
        'Nghe tên mình vang lên từ dưới khán đài. Tối nay chắc không ngủ được.',
      ],
      audition: [
        'Phòng chờ toàn người giỏi, mình đọc lại kịch bản lần thứ hai mươi.',
        'Giám khảo ghi gì đó vào giấy mà không nói gì hết. Hồi hộp muốn xỉu.',
        'Thử vai xong bước ra ngoài mới thấy trời đã tối.',
        'Diễn xong có người gật đầu. Mình bám vào cái gật đầu đó cả ngày.',
      ],
      filming: [
        'Quay một cảnh ăn mì chín lần. Chắc tháng này không ăn mì nữa.',
        'Đợi nắng cả buổi sáng, nắng lên thì tới giờ ăn trưa.',
        'Bạn diễn nhắc thoại cho mình bằng khẩu hình, cứu mình một bàn thua.',
        'Đạo diễn nói "được", đúng một chữ mà mình vui tới tối.',
        'Mặc đồ mùa đông quay giữa trời nóng, mồ hôi chảy thành dòng.',
        'Về tới phòng rồi mà vẫn còn nói giọng của nhân vật.',
        'Cảnh khóc hôm nay quay một lần là xong. Mình cũng bất ngờ.',
      ],
      presscon: ['Máy ảnh chớp liên tục, mắt mình thấy toàn đốm sáng.', 'Trả lời xong một câu dài mà không nhớ mình đã nói gì.', 'Phóng viên hỏi khó quá, mình cười trước rồi tính sau.'],
      cinetour: ['Khán giả đứng chờ ngoài rạp từ sớm, thương ghê.', 'Chụp hình tới mỏi tay, nhưng ai cũng cười nên mình cười theo.', 'Có bà cụ nắm tay nói thích nhân vật của mình. Đi xa mấy cũng đáng.'],
      premiere: ['Ngồi xem mình trên màn hình lớn, chỉ muốn chui xuống gầm ghế.', 'Cả rạp im lặng đúng cảnh mình khóc. Nổi da gà.', 'Hết phim mọi người vỗ tay, mình vỗ theo mà quên mất đó là phim của mình.'],
      predebut: ['Mọi thứ sắp thành thật rồi, vừa mừng vừa sợ.', 'Đọc từng bình luận đầu tiên, chụp màn hình lưu lại hết.', 'Có người lạ nói sẽ chờ mình ra mắt. Vậy là phải cố hơn nữa.'],
      langclass: [
        'Học được cách tự giới thiệu, đứng trước gương nói đi nói lại.',
        'Phát âm sai một chữ thành nghĩa khác hẳn, cả lớp cười mà mình không hiểu vì sao.',
        'Dán giấy ghi từ mới khắp phòng, kể cả trên tủ lạnh.',
        'Nghe hiểu được trọn một câu trong phim không phụ đề. Tự hào ghê!',
        'Bài kiểm tra được bảy điểm. Lần trước là năm.',
      ],
      growth: ['Bơi mười vòng, lên bờ đi không vững.', 'Ném bóng rổ trượt chín quả, quả thứ mười vào. Đời là vậy.', 'Đo chiều cao ba lần một ngày, chẳng thấy khác gì.', 'Uống sữa, giãn cơ, đi ngủ sớm. Sống lành mạnh quá trời.'],
      reality: ['Quên mất có máy quay, lỡ hát nhảm một đoạn dài.', 'Thua trò chơi nên phải rửa hết đống chén.', 'Mọi người trong chương trình tốt hơn mình tưởng nhiều.', 'Không biết đoạn nào sẽ được lên sóng, mong không phải đoạn té ghế.'],
      survival: [
        'Ai trong trại cũng giỏi. Tối nằm nghe tiếng mọi người tập ngoài hành lang.',
        'Nhìn bảng xếp hạng rồi quay đi thật nhanh, sợ mình nghĩ nhiều.',
        'Đối thủ mà chia nhau từng gói bánh. Không muốn ai phải về hết.',
        'Chỉ còn nhớ hai thứ: vũ đạo và giờ ngủ.',
      ],
      tour: ['Thành phố thứ mấy rồi không nhớ, chỉ nhớ biển đèn tối nay.', 'Ngủ gục trên xe, tỉnh dậy đã tới nơi khác.', 'Ăn thử món địa phương, cay chảy nước mắt vẫn khen ngon.', 'Fan ở đây hát to hơn cả loa.'],
      award: ['Thảm đỏ dài hơn mình tưởng, giày thì đau hơn mình nghĩ.', 'Ngồi cách thần tượng hồi nhỏ của mình đúng hai hàng ghế.', 'Chuẩn bị sẵn một tờ giấy cảm ơn, gấp nhỏ để trong túi áo.'],
      projectgroup: ['Mười một người chung một phòng chờ, ồn như cái chợ.', 'Nhớ mọi người ở {company} ghê.', 'Tập đội hình mười một người, đứng sai một bước là kéo theo cả hàng.'],
    },

    /* ---- Theo tính cách ---- */
    persona: {
      'Hoạt bát': ['Rủ cả phòng chơi nối từ, chơi tới lúc bị nhắc nhở mới thôi.', 'Hôm nay nói nhiều quá, tối về khàn cả giọng.', 'Chào hết mọi người từ bảo vệ tới tầng trên cùng.', 'Ngồi yên được đúng mười phút. Kỷ lục mới.', 'Bày trò thi đi lùi trong hành lang, mình về nhì.'],
      'Trầm tính': ['Cả ngày nói chắc chưa tới hai mươi câu, mà thấy dễ chịu.', 'Ngồi góc phòng nhìn mọi người đùa giỡn, vậy cũng vui.', 'Có những chuyện viết ra đây dễ hơn nói thành lời.', 'Thích nhất lúc phòng tập vắng người, chỉ còn tiếng quạt.', 'Có người hỏi mình có buồn không. Không, mặt mình vậy thôi.'],
      'Lạc quan': ['Bài khó thật, nhưng hôm nay đỡ khó hơn hôm qua một chút.', 'Trời mưa ướt hết giày. Coi như giày được tắm.', 'Mỗi ngày tìm một chuyện vui. Hôm nay là ổ bánh mì nhiều pate.', 'Không sao, mai làm lại. Mai hết sao thì mốt.', 'Mình tin là chuyện tốt đang trên đường tới, chắc kẹt xe chút thôi.'],
      'Cầu toàn': ['Người ta khen rồi, nhưng mình biết đoạn giữa vẫn chưa sạch.', 'Xem lại video sáu lần, ghi ra mười một lỗi.', 'Sắp lại giày trong phòng tập theo màu, xong mới tập được.', 'Muốn thu lại câu cuối thêm lần nữa. Chỉ một lần nữa thôi.', 'Tự hứa hôm nay ngủ sớm, rồi lại ngồi sửa bài tới khuya.'],
      'Hài hước': ['Kể chuyện cười cho cây kiểng nghe. Nó không cười, nhưng nó không bỏ đi.', 'Hôm nay cân lên một ký. Chắc là ký của tài năng.', 'Bắt chước giọng thầy vũ đạo, quay lại thì thầy đứng ngay sau lưng.', 'Nếu không làm ca sĩ, chắc mình đi bán bánh tráng trộn kiêm kể chuyện.', 'Nhật ký ơi, mày là khán giả trung thành nhất của tao.'],
      'Nhút nhát': ['Muốn chào chị staff mới mà đi qua đi lại ba lần vẫn chưa dám.', 'Bị gọi tên giữa phòng, mặt nóng như lò vi sóng.', 'Hôm nay mình đã chủ động bắt chuyện trước. Một câu thôi, nhưng là trước!', 'Tập nói to lên một chút. To hơn hôm qua đúng một chút xíu.', 'Viết sẵn câu trả lời ra giấy, tới lúc nói lại quên đem giấy.'],
      'Tự tin': ['Soi gương buổi sáng, gật đầu một cái rồi đi làm.', 'Hôm nay mình làm tốt. Nói vậy không phải khoe, là ghi lại sự thật.', 'Sân khấu lớn cỡ nào thì cũng chỉ là một căn phòng rộng hơn thôi.', 'Người khác thấy khó, mình thấy vừa sức.', 'Tập ký tên một trang giấy, chuẩn bị trước không thừa.'],
      'Chăm chỉ': ['Tới sớm nửa tiếng, phòng tập còn chưa bật đèn.', 'Ai cũng về rồi, mình xin thêm một lượt nữa.', 'Đánh dấu vào lịch, vậy là không bỏ buổi nào trong tháng.', 'Không giỏi sẵn thì tập nhiều hơn người ta một chút.', 'Vừa đánh răng vừa nhẩm lời bài hát.'],
      'Hơi lười': ['Đặt năm cái báo thức, tắt đủ cả năm.', 'Đang tập mà cái ghế sofa cứ gọi tên mình.', 'Tính viết nhật ký dài, mà thôi mai viết tiếp.', 'Hôm nay tập đủ bài, không trốn phút nào. Phải ghi lại vì hiếm.', 'Giá mà nằm cũng tính là tập luyện.'],
      'Nóng tính': ['Suýt nữa thì to tiếng, may mà kịp đi uống nước.', 'Tập hoài không được, đá cái gối một cái rồi tập tiếp.', 'Đếm từ một tới mười trước khi trả lời. Hôm nay đếm tới bảy.', 'Lỡ nói hơi gắt, tối đi mua bánh sang xin lỗi rồi.', 'Bực thì bực vậy chứ ai đụng tới người của công ty mình là không được.'],
      'Tình cảm': ['Xem phim hoạt hình mà khóc ướt cả khăn giấy.', 'Ôm mọi người một cái trước khi đi ngủ, ai cũng kêu sến.', 'Cất hết mấy tờ giấy nhắn mọi người viết cho mình vào hộp.', 'Thấy ai buồn là mình cũng buồn theo, không cản được.', 'Hôm nay nhớ bà ngoại. Gọi điện chỉ để nghe bà nói "ăn cơm chưa".'],
      'Thẳng thắn': ['Được hỏi ý kiến thì mình nói thật. Hơi im lặng một lúc, nhưng ổn.', 'Bảo bài đó chưa hay. Ai cũng nghĩ vậy mà không ai nói.', 'Không thích thì nói không thích, đỡ mất thời gian của nhau.', 'Mình nói thẳng quá nên phải học cách nói nhẹ hơn. Đang học.', 'Xin lỗi thì xin lỗi liền, để qua đêm khó ngủ.'],
      'Mơ mộng': ['Nhìn mây suốt giờ nghỉ, thấy một đám giống cái micro.', 'Nghĩ ra tên cho album đầu tiên rồi, dù chưa có bài nào.', 'Ngồi xe buýt tưởng tượng mình đang trong MV.', 'Tối nay sao nhiều. Ước một điều rồi, không ghi ra đâu.', 'Có người gọi ba lần mình mới nghe, tâm trí đang ở sân vận động nào đó.'],
      'Tham vọng': ['Viết lại mục tiêu năm nay, gạch chữ "thử" đi, chỉ để lại chữ "làm".', 'Xem người đứng đầu bảng xếp hạng, nghĩ xem mình còn thiếu gì.', 'Không muốn chỉ được nhớ tên. Muốn được nhớ cả bài hát.', 'Hôm nay tiến một bước. Còn bao nhiêu bước nữa mình cũng đi.', 'Dán ảnh sân vận động lên đầu giường, sáng nào cũng nhìn.'],
      'Điềm đạm': ['Phòng tập cúp điện, mọi người la lên, mình ngồi đợi điện có lại.', 'Pha ấm trà, đọc vài trang sách, một ngày trôi êm.', 'Chuyện gì rồi cũng qua, uống miếng nước trước đã.', 'Hôm nay làm người giảng hòa cho hai bên, may là ổn.', 'Không vui quá cũng không buồn quá, vừa đủ.'],
      'Tinh nghịch': ['Dán mắt giả lên bình nước của thầy. Thầy dùng cả ngày không hay.', 'Đổi hình nền máy tính phòng tập thành hình con vịt.', 'Trốn sau cửa hù một người, ai ngờ người đó là {ceo}.', 'Giấu mỗi người trong phòng một chiếc dép. Mai sẽ trả, chắc vậy.', 'Bị phạt lau gương vì vẽ mặt cười lên gương.'],
    },

    /* ---- Theo tâm trạng và sức khỏe ---- */
    happy: [
      'Hôm nay là một ngày đẹp trời, kể cả lúc trời mưa.', 'Đi đâu cũng thấy muốn hát.', 'Không có chuyện gì đặc biệt, chỉ là vui thôi.', 'Nếu ngày nào cũng như hôm nay thì tốt biết mấy.',
      'Cười nhiều tới mức mỏi cả hàm.', 'Tự nhiên thấy mọi thứ mình bỏ ra đều đáng.', 'Muốn giữ lại cảm giác hôm nay, nên phải viết xuống liền.', 'Ngủ ngon, ăn ngon, tập cũng ngon. Trọn điểm mười.',
    ],
    calm: [
      'Một ngày bình thường, và bình thường cũng tốt.', 'Không có gì nhiều để kể. Cơm trưa có trứng chiên.', 'Hôm nay trôi nhanh ghê, chưa kịp làm gì đã tối.', 'Đi thang bộ thay thang máy, thở muốn đứt hơi.',
      'Lật lại mấy trang trước, thấy chữ mình càng ngày càng xấu.', 'Thử đổi chỗ ngồi trong phòng nghỉ, nhìn mọi thứ khác hẳn.', 'Mua cuốn sổ mới mà cuốn cũ vẫn chưa viết hết.',
    ],
    sad: [
      'Dạo này không biết mình đang cố vì cái gì nữa.', 'Cười cả ngày rồi, tối nay cho phép mình không cười.', 'Nhớ nhà. Chỉ vậy thôi.', 'Có nhiều chuyện muốn nói mà không biết nói với ai.',
      'Nằm nhìn trần nhà cả tiếng, trần nhà không có câu trả lời.', 'Hôm nay ai nói gì mình cũng thấy tủi thân.', 'Muốn về quê vài bữa, ngồi trước hiên nhà không làm gì hết.', 'Chắc mai sẽ khá hơn. Hôm qua mình cũng viết câu này.',
    ],
    tired: [
      'Mệt quá, viết được đúng một dòng này.', 'Ngồi xuống cột dây giày mà không muốn đứng lên nữa.', 'Leo cầu thang tới tầng hai phải nghỉ một lần.', 'Mí mắt nặng như treo tạ.', 'Người đau ê ẩm, ngay cả tóc cũng thấy mệt.',
      'Ngủ gục trong lúc ăn, tỉnh dậy tay vẫn cầm đũa.', 'Muốn xin {ceo} cho nghỉ một bữa mà không dám mở lời.',
    ],

    /* ---- Theo chặng đường ---- */
    trainee: [
      'Ngày thứ {n} ở {company}. Vẫn chưa tới lượt mình, nhưng mình vẫn ở đây.', 'Tự hỏi ngày ra mắt mình sẽ mặc gì, đứng ở đâu, có khóc không.', 'Bạn cùng lớp hỏi dạo này làm gì, mình chỉ nói "đang học thêm".', 'Xem lại video ngày đầu tập, muốn trốn dưới gầm bàn.',
      'Đi ngang phòng họp nghe nhắc tên mình, hồi hộp cả buổi mà không biết chuyện gì.', 'Tập ký tên trên giấy nháp, chữ ký thứ ba nhìn cũng được.', 'Mẹ hỏi khi nào được thấy mình trên tivi. Mình nói sắp rồi mẹ.', 'Trước khi tắt đèn phòng tập, mình luôn cúi chào một cái. Tập cho quen.',
    ],
    debuted: [
      'Đang mua nước thì nghe bài của mình bật trong tiệm. Đứng nghe hết mới trả tiền.', 'Có người ngoài đường nhìn mình rồi nói nhỏ với bạn. Chắc là khen nhỉ?', 'Đọc thư fan tới khuya, có lá dài bốn trang giấy.', 'Bây giờ ra đường phải đội nón, thấy vừa lạ vừa ngộ.',
      'Hồi còn thực tập chỉ mong được đứng ở đây. Giờ đứng đây rồi lại mong đi xa hơn.', 'Tập xong ngồi ký tặng một chồng ảnh, chữ ký cuối cùng thành con giun.', 'Một bạn thực tập sinh xin mình lời khuyên. Mình mà cũng tới lúc cho lời khuyên rồi sao.', 'Tìm tên mình trên mạng, định xem năm phút, thành một tiếng.',
    ],
    known: [
      'Có người vẽ mình thành nhân vật hoạt hình, đáng yêu hơn bản thật nhiều.', 'Đọc được một bình luận không hay. Rồi đọc thêm mười bình luận bênh mình.', 'Fan nhớ cả món mình thích ăn, còn mình thì quên mất đã kể lúc nào.', 'Hôm nay có thêm người theo dõi. Mỗi con số là một người thật, nghĩ vậy thấy ấm lòng.', 'Đăng tấm hình chụp vội, ai ngờ mọi người thích hơn tấm chụp đẹp.',
    ],
    hidden: ['Chưa ai biết mình là ai, nên đi ăn vỉa hè thoải mái. Tranh thủ vậy.', 'Tự lập một tài khoản không có bài nào, chỉ để dành sẵn cái tên.', 'Xem người khác được fan gọi tên, thử tưởng tượng tên mình trong đó.'],
    early: ['Lại đi lạc trong công ty, lần này lạc vào kho đạo cụ.', 'Nhớ được tên mười người rồi, còn lại thì cười trừ.', 'Đồ ăn ở đây khác ở nhà, nhưng canh chua cũng tạm giống.', 'Chưa quen giường mới, trằn trọc mãi.', 'Thẻ nhân viên có hình mình, chụp xấu kinh khủng.'],
    veteran: ['{n} ngày ở {company} rồi. Nhắm mắt cũng biết công tắc đèn nằm ở đâu.', 'Bức tường phòng tập có vết xước do mình đụng hồi mới vào, giờ vẫn còn.', 'Người mới gọi mình là tiền bối. Nghe già ghê.'],

    /* ---- Các mối quan hệ ---- */
    friend: ['{friend} để phần cho mình nửa cái bánh, có kèm giấy dán "không được cãi".', 'Kể cho {friend} nghe chuyện buồn, {friend} không nói gì, chỉ ngồi cạnh. Vậy là đủ.', 'Mình với {friend} cười vì một chuyện mà không ai khác hiểu.', '{friend} nói mình hợp màu xanh. Mai mặc màu xanh.', 'May mà có {friend}.', 'Tính giận {friend} cả ngày, được mười phút thì quên mất vì sao giận.', 'Hẹn với {friend} sau này đi du lịch, cả hai đều biết là còn lâu mới có lịch trống.'],
    mate: ['{mate} nói mớ lúc nửa đêm, nghe như đang gọi món.', '{mate} mở nhạc lúc sáu giờ sáng. Nhạc hay nên tha.', 'Tới lượt mình đổ rác mà {mate} đổ giùm rồi. Nợ một ly nước mía.', 'Mình với {mate} tranh nhau phòng tắm, giải quyết bằng oẳn tù tì.', '{mate} dán bảng "giữ im lặng" rồi tự hát to nhất phòng.', 'Phòng mất nước, mình với {mate} xách xô đi xin như hồi nhỏ.'],
    foe: ['Chạm mặt {foe} ở thang máy, cả hai cùng nhìn số tầng.', '{foe} làm được động tác đó trước mình. Không vui, nhưng phải công nhận.', 'Mọi người rủ đi ăn, nghe có {foe} nên mình nói bận.'],
    love: ['{love} nhắn "ngủ ngon", đọc xong thì hết buồn ngủ.', 'Đi ngang qua {love}, giả vờ không quen mà tim đập thình thịch.', 'Lịch của mình với {love} lệch nhau hoài, gặp được mười lăm phút cũng vui.', '{love} nhớ ngày mình kể vu vơ một lần. Ai mà không thương cho được.'],
    ceoNear: ['{ceo} hỏi "hôm nay ăn gì chưa". Câu hỏi đơn giản mà ấm ghê.', '{ceo} đứng ngoài cửa phòng tập một lúc rồi đi, tưởng mình không thấy.', 'Mình tin {ceo}. Viết ra vậy để sau này đọc lại.', 'Muốn một ngày nào đó cầm cúp, câu đầu tiên là cảm ơn {ceo}.', '{ceo} khen một câu, mình đem câu đó đi ngủ luôn.'],
    ceoFar: ['Gặp {ceo} ở hành lang, chỉ kịp cúi chào.', 'Không biết {ceo} có nhớ tên mình không.', 'Soạn tin nhắn cho {ceo} rồi lại xóa. Để hôm khác vậy.', 'Nghe nói {ceo} bận lắm. Chắc hôm nào đó sẽ tới lượt mình.'],

    /* ---- Sở thích, món sợ, quê nhà ---- */
    like: ['Cả buổi tập đầu óc cứ nghĩ tới {like}.', 'Nếu được nghỉ một ngày, điều đầu tiên mình nghĩ tới là {like}.', 'Nói về {like} suốt nửa tiếng, không ai ngăn nổi.', 'Có người hỏi mình thích gì, mình trả lời {like} liền không cần nghĩ.', 'Mệt cỡ nào mà nghe tới {like} là tỉnh hẳn.', 'Tìm được một bạn trong công ty cũng mê {like} giống mình!', 'Tự hứa: tập xong tuần này sẽ tự thưởng bằng {like}.', 'Điền phiếu giới thiệu bản thân, mục sở thích ghi mỗi {like}.'],
    dislike: ['Trên đời mình ngán nhất là {dislike}. Vậy mà hôm nay lại gặp.', 'Mọi người biết mình không ưa {dislike} nên cứ lấy ra chọc.', 'Giá mà thế giới này bớt đi {dislike} một chút.', 'Đang cố làm quen dần với {dislike}. Tới giờ vẫn chưa quen nổi.', 'Thầy bảo làm nghệ sĩ thì phải chịu được cả {dislike}. Mình gật đầu cho có.'],
    home: ['Nghe trên xe có người nói giọng {home}, tự nhiên thấy gần gũi.', 'Mở bản đồ xem đường về {home}, không để làm gì, chỉ xem thôi.', 'Kể cho mọi người nghe về {home}, kể xong thì mình đói.', 'Ngày nào đó sẽ về {home} biểu diễn, để ba mẹ ngồi hàng đầu.'],

    /* ---- Theo mùa và ngày đặc biệt (khóa "ngày/tháng") ---- */
    season: {
      1: ['Sáng nay lạnh, tay cầm bút hơi cóng.', 'Đường phố bắt đầu bày hoa Tết, nhìn là nhớ nhà.', 'Mẹ hỏi Tết này có về không. Mình nói để con xem lịch.'],
      2: ['Mùi hoa đầu xuân bay vào tận phòng tập.', 'Mưa xuân lất phất, chưa kịp mở ô đã tạnh.', 'Còn dư mấy hộp mứt, ngày nào cũng tự nhủ là miếng cuối.'],
      3: ['Trời nồm, sàn phòng tập trơn như sân băng.', 'Cây trước công ty ra lá non hết rồi.'],
      4: ['Nắng bắt đầu gắt, ly nước đá thành bạn thân.', 'Hoa loa kèn bán đầy đường, mua một bó cắm ở phòng nghỉ.'],
      5: ['Ve kêu to hơn cả loa phòng tập.', 'Phượng nở đỏ góc phố, nhớ sân trường cũ.', 'Nóng quá, cả phòng tranh nhau chỗ trước quạt.'],
      6: ['Mưa rào đúng lúc tan tập, cả nhóm đứng trú dưới mái hiên.', 'Ăn chè đậu đen đá, thấy mùa hè cũng dễ thương.', 'Mùa thi tới rồi, thấy mấy bạn học sinh ôm sách trên xe buýt.'],
      7: ['Máy lạnh phòng tập hỏng đúng hôm nóng nhất năm.', 'Mưa cả ngày, vớ phơi hoài không khô.', 'Uống nước mía ngoài cổng, ngọt tới tận chiều.'],
      8: ['Sấm to quá, đang hát cũng giật mình.', 'Buổi chiều có cầu vồng, cả phòng tập chạy ra xem.'],
      9: ['Phố bắt đầu bán bánh trung thu, mua thử cái nhân sữa dừa.', 'Trống khai trường vọng qua cửa sổ, nhớ hồi đi học.', 'Trời dịu hơn rồi, đi bộ về thích ghê.'],
      10: ['Gió mùa về, mùi hoa sữa đầy đường. Người khen người chê.', 'Mặc được áo khoác mỏng rồi, mùa mình thích nhất.'],
      11: ['Trời se lạnh, ăn khoai nướng là hợp nhất.', 'Cả công ty nói chuyện đề cử cuối năm, mình ngồi nghe mà mơ.'],
      12: ['Phố treo đèn rồi. Đi chậm lại một chút để ngắm.', 'Cuối năm rồi, nhìn lại thấy mình cũng đi được một đoạn.', 'Quấn khăn hai vòng vẫn lạnh, phải giữ cổ họng cẩn thận.'],
    },
    dates: {
      '1/1': ['Trang đầu tiên của năm mới. Viết nắn nót được đúng dòng này.', 'Năm mới, mục tiêu cũ: hát hay hơn, ngủ sớm hơn.'],
      '14/2': ['Đi đâu cũng thấy hoa hồng. Tự mua cho mình thanh sô-cô-la, cũng ngọt.', 'Hôm nay cả công ty chia nhau hộp sô-cô-la bự.'],
      '8/3': ['Gọi về chúc mẹ, mẹ nói "bày đặt" mà giọng vui thấy rõ.', 'Phòng nghỉ hôm nay đầy hoa, thơm cả hành lang.'],
      '30/4': ['Đường phố đông nghẹt, trong phòng tập thì vắng tanh.'],
      '1/6': ['Tự cho mình làm con nít một ngày, ăn kem hai lần.', 'Phòng nghỉ có người treo bong bóng mừng ngày thiếu nhi.'],
      '2/9': ['Pháo hoa bắn xa xa, cả nhóm trèo lên sân thượng xem.'],
      '20/10': ['Tặng mấy cô trong công ty mỗi người một bông hoa, cô nào cũng cười.'],
      '20/11': ['Gửi tin nhắn cảm ơn cô dạy nhạc hồi cấp hai. Cô vẫn nhớ mình!', 'Cả lớp góp tiền mua hoa tặng thầy cô phòng tập.'],
      '24/12': ['Đêm Giáng sinh, ra ngoài một chút để nghe chuông nhà thờ.', 'Bốc thăm quà bí mật, mình bốc trúng đôi vớ hình con nai.'],
      '25/12': ['Mở nhạc Giáng sinh cả ngày, ai cũng thuộc điệp khúc.'],
      '31/12': ['Đếm ngược cùng mọi người. Năm sau mình muốn đếm ngược trên sân khấu.', 'Hết một năm rồi. Cảm ơn mình đã không bỏ cuộc.'],
    },
    birthday: ['Hôm nay sinh nhật mình. Cả phòng tắt đèn, tưởng cúp điện, hóa ra là bánh kem.', 'Thêm một tuổi. Điều ước năm nay giống năm ngoái, vì chưa thành.', 'Mẹ gọi từ sáng sớm hát chúc mừng sinh nhật, lạc tông hết mà mình khóc.', 'Sinh nhật mà vẫn đi tập. Nhưng có thêm miếng bánh kem, nên tha thứ.'],
    hospital: ['Trần bệnh viện có đúng 48 ô vuông, mình đếm hai lần rồi.', 'Bác sĩ dặn nghỉ ngơi, mà nằm không thì đầu cứ chạy vũ đạo.', 'Cháo bệnh viện nhạt quá. Nhớ cơm ở công ty.', 'Có người gửi giỏ trái cây, mình chia cho cả phòng.', 'Lần sau thấy mệt sẽ nói sớm. Hứa với nhật ký.'],
  };

  D.DIARY_FLAVOR = D.DIARY_FLAVOR.concat([
    'Tìm thấy tờ hai chục ngàn trong túi áo cũ. Hôm nay giàu.', 'Máy bán nước nuốt tiền, mình đứng năn nỉ nó năm phút.', 'Cắt móng tay trước giờ tập, cảm giác như người có tổ chức.',
    'Học được cách gấp áo nhanh từ một video, thử năm lần mới giống.', 'Đi nhầm vào phòng họp giữa lúc đang họp. Cúi chào rồi lùi ra.', 'Nấu mì cho cả phòng, mỗi người chê một kiểu mà vẫn ăn hết.',
    'Trồng cây xương rồng trên bệ cửa sổ, đặt tên là Sao Nhỏ.', 'Con mèo hoang trước cổng công ty hôm nay cho mình vuốt đầu.', 'Đèn hành lang chớp chớp, chạy một mạch về phòng.', 'Chép tay lời bài hát mình thích, mỏi tay nhưng thuộc luôn.',
    'Xe buýt chật cứng, đứng một chân suốt bốn trạm. Coi như tập thăng bằng.', 'Tắt điện thoại một buổi tối, thấy thời gian dài ra hẳn.', 'Thử món mới ở quầy cơm, lần sau quay lại món cũ.', 'Nhìn bản đồ thế giới, đánh dấu những nơi muốn tới hát.',
    'Đôi giày tập rách mũi rồi, dán băng keo dùng tiếp vì tiếc.', 'Học theo một bài yoga, ngủ quên ở tư thế thứ ba.', 'Trả lại ví cho một người đánh rơi, được cảm ơn rối rít.', 'Nghe một bài hát cũ mà nhớ đúng mùa hè năm đó.',
    'Bị sặc nước lúc đang cười. Đang cười chuyện gì thì quên mất.', 'Viết thư cho chính mình một năm sau, dán lại, cất dưới đáy hộc tủ.', 'Mua bó rau cho giống người lớn, rồi không biết nấu gì.', 'Đọc hết một cuốn sách. Lâu lắm rồi mới đọc hết một cuốn.',
    'Cả ngày có một giai điệu kẹt trong đầu, không nhớ nổi là bài gì.', 'Dự báo nói nắng, thế là mình ướt từ đầu tới chân.', 'Tập nói chậm lại. Người ta bảo mình nói như đọc rap.', 'Đếm được bảy cái ly của mình rải rác khắp công ty.',
  ]);

  D.PAIR_EVENTS = D.PAIR_EVENTS.concat([
    '{a} và {b} thi nhau ăn cay, cả hai cùng thua.', '{a} cho {b} mượn áo khoác, tới giờ vẫn chưa đòi lại được.', '{a} và {b} lập nhóm nhạc hai người trong thang máy, tan rã khi thang tới nơi.', '{b} dạy {a} huýt sáo, dạy cả tuần vẫn chỉ ra gió.',
    '{a} và {b} ngồi sân thượng đếm máy bay.', '{a} đổi phần rau lấy phần thịt của {b}, hai bên đều thấy mình lời.', '{a} và {b} chụp ảnh lấy liền, tấm nào cũng có một người nhắm mắt.', '{b} cãi {a} rằng mì phải cho trứng trước. Chưa ai chịu thua.',
    '{a} và {b} nuôi chung chậu cây, đứa này tưởng đứa kia tưới rồi.', '{a} đọc thoại cùng {b}, đọc cảnh buồn mà hai đứa cười lăn.', '{a} và {b} cùng lỡ chuyến xe cuối, đi bộ về nói chuyện suốt đường.', '{a} đắp chăn cho {b} ngủ quên ở phòng nghỉ.',
    '{b} viết nhầm tên {a} trên bánh sinh nhật, ăn vẫn ngon.', '{a} và {b} hứa ai nổi tiếng trước sẽ bao người kia ăn một năm.', '{a} và {b} giành nhau điều khiển tivi, cuối cùng xem dự báo thời tiết.',
  ]);

  D.DIARY_KEEP = 220; // số dòng nhật ký giữ lại cho mỗi người
})();
