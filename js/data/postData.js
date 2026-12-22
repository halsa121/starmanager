/* Bài đăng trên tài khoản chính thức của công ty (công ty kể lại về nghệ sĩ),
   bình luận khớp đúng nội dung từng bài, và câu trả lời theo loại bình luận.
   {name}: nghệ sĩ/nhóm · {company} · {age} · {hometown} · {like} · {forte}: thế mạnh · {work}: sản phẩm sắp ra mắt
   {fandom} · {fans}: số người theo dõi · {fan}: tài khoản người bình luận
   Mỗi mẫu bài có k: chủ đề → bình luận lấy từ D.CO_CMT[k]. solo: chỉ dùng cho nghệ sĩ đơn, grp: chỉ cho nhóm.
   need: điều kiện (fandom: đã có fandom · recent: vừa có sản phẩm/sân khấu · fans: đã có kha khá fan) */
(function () {
  const G = (window.G = window.G || {});
  const D = G.D;

  /* Thế mạnh theo chỉ số cao nhất */
  D.FORTE = { vocal: 'giọng hát', dance: 'vũ đạo', improv: 'khả năng ứng biến', acting: 'diễn xuất', visual: 'ngoại hình sáng sân khấu' };

  /* ================= BÀI ĐĂNG CỦA CÔNG TY =================
     Mỗi chủ đề (k) ứng với đúng một tình huống, nên bình luận bên dưới luôn khớp nội dung bài */
  D.CO_POST = {
    publicize: [
      { k: 'pub_intro', t: 'Chào mọi người! {company} xin giới thiệu thực tập sinh mới: {name}, {age} tuổi, đến từ {hometown}. Mong mọi người đón nhận bạn ấy nha 🌱' },
      { k: 'pub_intro', t: 'Gương mặt mới nhà {company} đây rồi! {name} năm nay {age} tuổi, quê {hometown}. Từ hôm nay bạn ấy chính thức có mặt trên Phở bò ✨' },
      { k: 'pub_shy', t: '📢 Chính thức công khai thực tập sinh {name} ({age} tuổi). Lúc đầu hơi rụt rè, nhưng quen rồi thì nói không ngừng luôn đó 😆' },
      { k: 'pub_dream', t: '{name} kể với tụi mình rằng ước mơ lớn nhất là được đứng trên một sân khấu thật lớn. Hành trình đó bắt đầu từ hôm nay, mọi người đồng hành cùng bạn ấy nha 🎤' },
      { k: 'pub_leave', t: 'Rời {hometown} lên thành phố với một chiếc vali và một ước mơ, {name} giờ đã là thực tập sinh của {company}. Mong mọi người dõi theo bạn ấy 🌱' },
      { k: 'pub_forte', t: 'Giới thiệu {name}, thực tập sinh có thế mạnh về {forte}. Các thầy cô ở phòng tập khen bạn ấy tiến bộ nhanh lắm 💪' },
      { k: 'pub_forte', t: 'Thực tập sinh mới {name} đây! Điểm sáng của bạn ấy là {forte}. Sắp tới tụi mình sẽ đăng thêm video để mọi người xem nha 🎬' },
      { k: 'pub_like', t: 'Làm quen với thực tập sinh {name} nha! Bạn ấy {age} tuổi, mê {like} và có thể nói về món này cả ngày 😋' },
      { k: 'pub_early', t: 'Một chút về {name}: quê {hometown}, luôn là người tới phòng tập sớm nhất. Chào mừng bạn ấy tới Phở bò nha 💛' },
    ],
    daily: [
      { k: 'd_snack', t: 'Bắt gặp {name} lén ăn {like} trong giờ nghỉ. Admin quyết định giữ bí mật… sau khi đăng bài này 🤫' },
      { k: 'd_favfood', t: 'Tan tập là {name} đi thẳng tới quán {like} quen. Hỏi có mệt không thì bạn ấy bảo "ăn xong là hết mệt" 😋', solo: true },
      { k: 'd_lunch', t: 'Bữa trưa của {name} hôm nay: cơm hộp và một ly trà đá. Đơn giản vậy mà ăn ngon lành 🍱' },
      { k: 'd_hotpot', t: 'Cả nhóm {name} rủ nhau đi ăn lẩu sau buổi tập, tranh nhau gắp không ai nhường ai 🍲', grp: true },
      { k: 'd_cook', t: '{name} lần đầu vào bếp nấu cho cả phòng tập. Kết quả: trứng hơi cháy nhưng ai cũng khen ngon 🍳' },
      { k: 'd_tea', t: '{name} được ai đó gửi tặng một ly trà sữa, cầm lên mà mắt sáng rỡ. Cảm ơn bạn đã gửi nha 🧋' },
      { k: 'd_coffee', t: 'Cà phê sữa đá là "nhiên liệu" giúp {name} vượt qua buổi tập sáng nay ☕' },
      { k: 'd_night', t: 'Phòng tập 10 giờ tối vẫn sáng đèn. {name} xin ở lại tập thêm đoạn vũ đạo khó nhất 💪' },
      { k: 'd_fall', t: 'Hôm nay {name} té hai lần ở cùng một động tác, tới lần thứ ba thì làm được rồi. Vỗ tay nào 👏' },
      { k: 'd_mirror', t: 'Khoảnh khắc {name} tập trước gương, mồ hôi ướt hết áo mà vẫn cười tươi 😊' },
      { k: 'd_teamdance', t: 'Cả nhóm {name} tập xong đoạn đồng diễn mới thì nằm la liệt ra sàn. Mệt nhưng vui lắm 😂', grp: true },
      { k: 'd_sleep', t: '{name} vừa được nghỉ một buổi chiều và đã ngủ một mạch tới tối. Thỉnh thoảng cũng phải sạc pin chứ nhỉ 🔋' },
      { k: 'd_book', t: 'Ngày nghỉ hiếm hoi, {name} chọn ở nhà đọc sách. Bình yên vậy thôi ☁️', solo: true },
      { k: 'd_clean', t: '{name} dành cả buổi sáng dọn phòng ký túc xá, gấp quần áo thẳng như trong tiệm luôn 🧺' },
      { k: 'd_rain', t: 'Trời đổ mưa đúng giờ tan tập, {name} đứng chờ dưới mái hiên mà vẫn ngân nga hát 🌧️' },
      { k: 'd_sun', t: 'Nắng đẹp quá nên tụi mình kéo {name} ra sân chụp vài tấm ☀️' },
      { k: 'd_cold', t: 'Trời trở lạnh rồi, sáng nay {name} quấn khăn kín mít đi tập 🧣' },
      { k: 'd_sunset', t: 'Tan tập đúng lúc hoàng hôn, {name} đứng trên sân thượng công ty ngắm trời một lúc lâu 🌇' },
      { k: 'd_hair', t: 'Kiểu tóc mới của {name} đây! Stylist bảo hợp lắm, còn mọi người thấy sao? 💇' },
      { k: 'd_outfit', t: '{name} hôm nay diện bộ đồ tập màu mới, đi ngang ai cũng ngoái lại nhìn 👕' },
      { k: 'd_nofilter', t: 'Một tấm ảnh của {name} trước giờ lên lớp, không chỉnh sửa gì luôn ✨' },
      { k: 'd_call', t: '{name} vừa gọi điện về {hometown}. Câu đầu tiên mẹ hỏi vẫn là "ăn cơm chưa con" 🥹', solo: true },
      { k: 'd_homegift', t: 'Gia đình {name} gửi lên một thùng quà quê, cả phòng tập được chia mỗi người một phần 🎁', solo: true },
      { k: 'd_guitar', t: '{name} ôm đàn hát ở góc phòng tập sau giờ học. Admin đứng nghe lén mà không nỡ làm phiền 🎶' },
      { k: 'd_vocal', t: 'Buổi luyện thanh hôm nay của {name} kéo dài tới tận tối, giọng khàn mà vẫn vui 🎙️' },
      { k: 'd_cat', t: 'Chú mèo hay ghé cửa công ty đã chọn {name} làm "chủ". Hai bên thân nhau lắm rồi 🐱' },
      { k: 'd_dog', t: '{name} tranh thủ giờ nghỉ chơi với chú chó của bác bảo vệ 🐶' },
      { k: 'd_nap', t: 'Admin xin phép đăng ảnh {name} ngủ gật trên ghế sau buổi tập. Hình tượng đi đâu mất rồi 😂' },
      { k: 'd_rps', t: '{name} vừa thua oẳn tù tì và phải đi mua nước cho cả phòng tập 😆' },
      { k: 'd_study', t: '{name} tranh thủ học ngoại ngữ giữa hai buổi tập. Cuốn sổ ghi chép kín mít luôn 📒', solo: true },
    ],
    teaser: [
      { k: 'tz_studio', t: 'Phòng thu những ngày này chạy hết công suất. {name} đang chuẩn bị cho {work}, mọi người đoán thử concept nha 🎧', kind: 'album' },
      { k: 'tz_announce', t: '📢 Sắp tới, {name} sẽ trở lại với {work}. Ngày phát hành sẽ được công bố sớm thôi!', kind: 'album' },
      { k: 'tz_studio', t: 'Một chút hậu trường buổi thu âm {work}. Phần còn lại xin phép giữ bí mật 🤫', kind: 'album' },
      { k: 'tz_script', t: '{name} đang miệt mài ở phim trường {work}. Kịch bản dày cộp mà bạn ấy thuộc hết thoại rồi đó 🎬', kind: 'acting' },
      { k: 'tz_nightshoot', t: 'Hậu trường {work}: {name} quay xuyên đêm mà vẫn giữ được năng lượng. Mọi người nhớ đón xem nha 🎥', kind: 'acting' },
      { k: 'tz_rehearsal', t: '{name} đang tổng duyệt cho {work}. Sân khấu lần này được chuẩn bị rất kỹ, hẹn gặp mọi người nha 🎤', kind: 'show' },
      { k: 'tz_ticket', t: 'Đếm ngược tới {work}! {name} nhắn mọi người nhớ canh giờ mở bán vé nha 🎟️', kind: 'show' },
    ],
    thanks: [
      { k: 'th_fans', t: 'Thay mặt {name}, {company} xin cảm ơn {fandom} đã luôn ở bên bạn ấy suốt thời gian qua 💌' },
      { k: 'th_message', t: '{name} nhờ admin gửi lời nhắn: "Cảm ơn mọi người vì đã thương mình nhiều như vậy". Tụi mình cũng cảm ơn mọi người nhiều lắm 🫶' },
      { k: 'th_letter', t: 'Những món quà và lá thư mọi người gửi tới công ty, {name} đã nhận đủ và đọc từng cái một. Cảm ơn mọi người rất nhiều 🎁' },
      { k: 'th_coffee', t: 'Xe cà phê {fandom} gửi tới hôm nay khiến cả ê-kíp vui lắm. {name} và mọi người xin cảm ơn ☕', need: 'fandom' },
      { k: 'th_live', t: 'Cảm ơn khán giả đã tới cổ vũ {name} vừa rồi. Biển lightstick đó {name} nói sẽ nhớ mãi 💡', need: 'recent' },
      { k: 'th_result', t: '{name} và cả ê-kíp gửi lời cảm ơn tới mọi người đã ủng hộ sản phẩm vừa qua. Thành tích này là của chung 🏆', need: 'recent' },
      { k: 'th_milestone', t: '{name} vừa chạm mốc {fans} người theo dõi! Cảm ơn mọi người đã ở đây từ những ngày đầu 🎉', need: 'fans' },
      { k: 'th_hard', t: 'Thời gian qua {name} cũng có lúc mệt mỏi, nhưng lời động viên của mọi người đã giúp bạn ấy đứng dậy. Cảm ơn mọi người thật lòng 🌈' },
    ],
  };

  /* ================= BÌNH LUẬN THEO CHỦ ĐỀ BÀI =================
     Chia theo kiểu bình luận để câu trả lời khớp: greet chào mừng · praise khen · local đồng hương · ask hỏi
     cheer cổ vũ · care lo lắng, dặn dò · joke đùa · hype fan cuồng nhiệt · request xin thêm nội dung */
  D.CO_CMT = {
    pub_intro: {
      greet: ['Chào mừng {name} tới Phở bò nha!', 'Đánh dấu ngày đầu tiên biết {name} 📌', 'Fan đầu tiên điểm danh nè!'],
      praise: ['Mới {age} tuổi mà nhìn chững chạc ghê', 'Công ty chọn người khéo ghê, nhìn sáng lắm'],
      local: ['Người {hometown} nè, ủng hộ đồng hương hết mình!', '{hometown} có thêm niềm tự hào rồi'],
      ask: ['Admin ơi {name} theo hát hay nhảy là chính vậy?', 'Bao giờ {name} được ra mắt vậy admin?'],
      cheer: ['Cố lên nha {name}, mình theo dõi rồi đó', 'Lưu bài này để sau này khoe "tôi biết từ đầu"'],
    },
    pub_shy: {
      greet: ['Chào {name}, đừng ngại nha, ở đây ai cũng hiền', 'Fan đầu tiên điểm danh nè!'],
      joke: ['Rụt rè lúc đầu thôi, mai mốt chắc nói nhiều nhất phòng 😆', 'Admin tiết lộ hết rồi kìa, {name} hết đường giữ hình tượng'],
      praise: ['Rụt rè mà dễ thương vậy ai chịu nổi'],
      ask: ['Bao giờ có livestream để nghe {name} nói chuyện vậy admin?'],
      cheer: ['Cứ là chính mình nha {name}, tụi mình thương hết'],
    },
    pub_dream: {
      praise: ['Ước mơ đẹp quá, đọc mà thấy thương', 'Ánh mắt có lửa ghê, nhìn là biết quyết tâm'],
      cheer: ['Sân khấu lớn đang chờ {name} đó, cố lên!', 'Mình sẽ đi cùng {name} tới ngày đứng trên sân khấu lớn'],
      hype: ['Ngày {name} đứng trên sân khấu lớn mình sẽ có mặt hàng đầu'],
      ask: ['Admin ơi {name} bắt đầu tập từ hồi nào vậy?'],
      greet: ['Chào mừng {name}, hành trình mới bắt đầu rồi!'],
    },
    pub_leave: {
      praise: ['Dám rời quê đi theo đam mê là giỏi lắm rồi', 'Một chiếc vali và một ước mơ, nghe như phim luôn'],
      care: ['Ở xa nhà nhớ giữ sức khỏe nha {name}', 'Công ty chăm {name} kỹ giùm tụi mình nha admin'],
      local: ['Người {hometown} đây, cả quê đang chờ {name} đó', '{hometown} ủng hộ {name} hết mình'],
      cheer: ['Đi xa để trở về rực rỡ nha {name}'],
    },
    pub_forte: {
      praise: ['{forte} mà được khen là phải giỏi thật rồi', 'Thế mạnh rõ ràng vậy là có lợi thế lắm'],
      ask: ['Có video {name} thể hiện {forte} không admin?', 'Bao giờ được xem {name} trình diễn vậy admin?'],
      request: ['Đăng video luyện tập đi admin ơi, muốn xem lắm'],
      cheer: ['Cố lên nha {name}, phát huy thế mạnh nào!'],
      greet: ['Chào mừng {name}! Mới vào đã thấy triển vọng rồi'],
    },
    pub_like: {
      praise: ['Thích {like} giống mình nè, quý liền', 'Nghe giới thiệu thôi đã thấy đáng yêu'],
      joke: ['Mê {like} vậy công ty nhớ chuẩn bị đủ nha 😆'],
      ask: ['Admin ơi {name} hay ăn {like} ở quán nào vậy?'],
      greet: ['Chào {name}, làm quen nha!', 'Hello {name}, fan mới tới nè'],
    },
    pub_early: {
      praise: ['Tới sớm nhất phòng là biết chăm chỉ cỡ nào rồi', 'Kỷ luật vậy chắc chắn sẽ thành công'],
      local: ['Người {hometown} đây, chào đồng hương nha'],
      joke: ['Tới sớm nhất mà có ngủ gật không admin 😆'],
      greet: ['Chào mừng {name} tới Phở bò!'],
      cheer: ['Giữ vững phong độ nha {name}'],
    },
    d_snack: {
      joke: ['Admin đăng bài này là {name} bị huấn luyện viên la đó 😂', 'Bí mật gì mà cả Phở bò biết rồi admin ơi', 'Chừa cho mình một miếng với'],
      praise: ['Ăn vụng mà cũng dễ thương'],
      care: ['Ăn vặt vừa thôi nha {name}, còn ăn cơm nữa'],
      ask: ['{like} mua ở đâu vậy admin?'],
    },
    d_favfood: {
      ask: ['Quán {like} đó ở đâu vậy admin, mình muốn ghé', 'Món đó ngon không, chấm mấy điểm vậy?'],
      praise: ['Nhìn {name} ăn mà mình đói theo', 'Ăn ngon miệng vậy ai mà không thương'],
      care: ['Ăn nhiều vào nha {name}, đừng ăn kiêng quá'],
      joke: ['"Ăn xong là hết mệt", chân lý luôn 😆'],
    },
    d_lunch: {
      care: ['Ăn cơm hộp hoài, admin cho {name} ăn ngon hơn chút đi', 'Ăn đủ bữa là tốt rồi, nhớ ăn thêm rau nha'],
      praise: ['Đơn giản mà nhìn ngon miệng ghê'],
      joke: ['Trà đá là chân ái, mình hiểu mà 😆'],
      ask: ['Cơm hộp đó công ty đặt ở đâu vậy admin?'],
    },
    d_hotpot: {
      joke: ['Tranh gắp vậy ai rửa nồi đây 😂', 'Ăn lẩu mà như thi đấu luôn'],
      praise: ['Cả nhóm thân nhau ghê, nhìn mà vui'],
      ask: ['Lẩu gì vậy admin, nhìn hấp dẫn quá'],
      care: ['Ăn xong nhớ nghỉ một chút rồi hãy tập nha'],
    },
    d_cook: {
      joke: ['Trứng cháy mà ai cũng khen, chắc do sợ {name} buồn 😂', 'Lần sau admin nếm thử trước rồi báo tụi mình nha'],
      praise: ['Biết nấu ăn cho mọi người là đáng yêu lắm rồi'],
      ask: ['{name} nấu món gì vậy admin?'],
      cheer: ['Lần sau chắc chắn ngon hơn, cố lên đầu bếp {name}'],
    },
    d_tea: {
      ask: ['Trà sữa vị gì vậy admin?'],
      care: ['Uống ít đường thôi nha {name}'],
      praise: ['Cầm ly trà sữa thôi mà cũng ra ảnh tạp chí'],
      joke: ['Ai gửi vậy, sao không gửi cho mình luôn 😆', 'Lần sau mình gửi hai ly, một ly cho admin luôn'],
    },
    d_coffee: {
      care: ['Đừng uống cà phê nhiều quá, tối khó ngủ đó', 'Uống cà phê xong nhớ uống thêm nước lọc nha'],
      ask: ['Cà phê quán nào vậy admin?'],
      joke: ['Không có cà phê là không tập nổi, mình hiểu cảm giác này 😆'],
      praise: ['Sáng sớm mà tươi tỉnh vậy là nhờ cà phê đúng không'],
    },
    d_night: {
      care: ['Tập khuya vậy nhớ ngủ đủ nha {name}', 'Admin nhắc {name} về sớm giùm mình với'],
      praise: ['Chăm chỉ như vậy chắc chắn sẽ thành công', '10 giờ tối vẫn tập, nể thật sự'],
      ask: ['Đoạn khó nhất là đoạn nào vậy admin?'],
      cheer: ['Mồ hôi hôm nay là sân khấu ngày mai, cố lên {name}!'],
    },
    d_fall: {
      cheer: ['Té rồi đứng dậy, vậy mới là {name} chứ', 'Lần thứ ba làm được là giỏi lắm rồi!'],
      care: ['Té có đau không, nhớ chườm đá nha {name}', 'Tập vừa sức thôi nha, đừng để chấn thương'],
      praise: ['Kiên trì ghê, nể {name} thật'],
      request: ['Có video lần thứ ba không admin, muốn xem quá'],
    },
    d_mirror: {
      praise: ['Ướt áo mà vẫn cười, đẹp nhất là lúc này', 'Nhìn thôi đã thấy tiến bộ rồi'],
      care: ['Nhớ thay áo kẻo cảm lạnh nha {name}', 'Uống đủ nước nha {name}'],
      request: ['Đăng video luyện tập đi admin ơi'],
      cheer: ['Cố lên {name}, ngày ra mắt không còn xa đâu'],
    },
    d_teamdance: {
      joke: ['Nằm la liệt như cá phơi khô luôn 😂', 'Ai nằm giữa là trưởng nhóm đúng không'],
      praise: ['Đồng diễn mới chắc đẹp lắm, mong quá'],
      request: ['Đăng video đoạn đồng diễn đi admin'],
      care: ['Tập xong nhớ giãn cơ hết nha cả nhóm'],
    },
    d_sleep: {
      care: ['Ngủ nhiều vào nha, vất vả rồi', 'Ngủ đủ giấc là tốt nhất, đừng thức khuya'],
      joke: ['Ước gì mình cũng được công ty cho ngủ cả chiều 😴', 'Admin cho {name} nghỉ thêm một bữa nữa đi'],
      praise: ['Sạc pin xong là quay lại tươi tỉnh liền'],
    },
    d_book: {
      ask: ['{name} đọc sách gì vậy admin?'],
      praise: ['Bình yên vậy thôi mà nhìn thấy thương ghê', 'Thích đọc sách là điểm cộng lớn luôn'],
      request: ['Admin xin {name} danh sách sách hay cho tụi mình với'],
    },
    d_clean: {
      praise: ['Gọn gàng vậy mình phải học theo', 'Gấp đồ thẳng tắp, đúng chuẩn người kỹ tính'],
      joke: ['Qua dọn phòng mình giùm được không {name} 😆'],
      ask: ['Phòng ký túc xá có mấy người ở vậy admin?'],
    },
    d_rain: {
      care: ['Nhớ mang áo mưa nha {name}', 'Mắc mưa thì về tắm nước ấm liền nha'],
      joke: ['Mưa vậy mà vẫn hát, đúng là ca sĩ tương lai 😆'],
      praise: ['Đứng dưới mưa mà như cảnh trong MV'],
      ask: ['Bài gì mà hát hoài vậy admin?'],
    },
    d_sun: {
      praise: ['Ảnh đẹp như cảnh phim luôn', 'Nắng đẹp mà người còn đẹp hơn'],
      ask: ['Chụp ở đâu vậy admin, đẹp quá'],
      care: ['Nắng to nhớ bôi kem chống nắng nha {name}'],
      hype: ['Lưu ảnh làm hình nền liền'],
    },
    d_cold: {
      care: ['Trời lạnh nhớ giữ ấm cổ họng nha', 'Mặc thêm áo nha {name}, đừng để cảm'],
      joke: ['Quấn khăn kín vậy suýt không nhận ra luôn', 'Nhìn như cục bông di động 😆'],
      ask: ['Khăn đó mua ở đâu vậy admin, xinh ghê'],
    },
    d_sunset: {
      praise: ['Hoàng hôn đẹp mà khoảnh khắc này còn đẹp hơn', 'Nhìn bình yên ghê'],
      ask: ['Sân thượng công ty có mở cho fan lên không admin 😆'],
      care: ['Ngắm xong nhớ xuống nghỉ ngơi nha {name}'],
    },
    d_hair: {
      praise: ['Tóc mới hợp quá trời', 'Kiểu tóc này làm {name} trẻ ra mấy tuổi luôn'],
      ask: ['Lần sau thử nhuộm tóc không admin?'],
      joke: ['Stylist xứng đáng được tăng lương'],
      hype: ['Visual này phải được bảo vệ bằng mọi giá'],
    },
    d_outfit: {
      praise: ['Mặc gì cũng đẹp hết', 'Màu này hợp {name} ghê'],
      ask: ['Bộ đồ này mua ở đâu vậy admin?'],
      joke: ['Đi ngang qua mà không ngoái lại nhìn mới lạ'],
    },
    d_nofilter: {
      praise: ['Không chỉnh mà đẹp vậy hả', 'Mặt mộc vẫn sáng ghê'],
      hype: ['Lưu ảnh làm hình nền liền', 'Visual này là thật, không phải bàn'],
      ask: ['Ai chụp vậy admin, chụp khéo ghê'],
    },
    d_call: {
      praise: ['Đọc mà nhớ mẹ quá', 'Câu "ăn cơm chưa" là câu yêu thương nhất'],
      care: ['Nhớ gọi về nhà thường xuyên nha {name}', 'Ở xa nhà ăn uống đầy đủ cho ba mẹ yên tâm nha'],
      local: ['Người {hometown} đây, gửi lời hỏi thăm gia đình {name} nha'],
    },
    d_homegift: {
      ask: ['Quà quê có gì vậy admin?'],
      joke: ['Quà còn không admin, chia mình với 😆'],
      praise: ['Gia đình đáng yêu ghê, gửi cho cả phòng luôn'],
      local: ['Người {hometown} đây, đặc sản quê mình ngon lắm đó'],
    },
    d_guitar: {
      praise: ['Ôm đàn hát vậy ai mà chịu nổi', 'Giọng ấm ghê, nghe là thấy dễ chịu'],
      ask: ['Bài gì vậy admin, cho xin tên với'],
      request: ['Đăng bản đầy đủ đi admin ơi', 'Cho nghe thử một đoạn thôi cũng được mà'],
    },
    d_vocal: {
      care: ['Giữ giọng nha {name}, uống nước ấm vào', 'Khàn giọng thì nghỉ một chút nha'],
      praise: ['Luyện thanh tới tối là chăm thật sự'],
      cheer: ['Mỗi ngày một chút, giọng sẽ khỏe lên nhiều'],
      request: ['Cho nghe thử thành quả đi admin'],
    },
    d_cat: {
      praise: ['Hai bé dễ thương quá trời', 'Nhìn là biết {name} thương động vật lắm'],
      ask: ['Bé mèo tên gì vậy admin?'],
      joke: ['Mèo cũng biết chọn chủ đẹp ghê', 'Ghen tị với bé mèo ghê 😆'],
    },
    d_dog: {
      praise: ['Bé cún vui ghê khi được chơi cùng', 'Nhìn là biết {name} thương động vật lắm'],
      ask: ['Bé cún tên gì vậy admin?'],
      joke: ['Bác bảo vệ có ghen không ta 😆'],
    },
    d_nap: {
      joke: ['Admin đăng vậy là bị {name} xử đó 😂', 'Hình tượng tan nát nhưng vẫn đáng yêu'],
      praise: ['Ngủ gật cũng dễ thương'],
      care: ['Ngủ gật vậy là mệt lắm rồi, cho {name} nghỉ đi admin'],
      request: ['Đăng thêm ảnh dìm đi admin, mình thích lắm'],
    },
    d_rps: {
      joke: ['Thua oẳn tù tì mà vẫn cười, dễ thương ghê', 'Lần sau ra búa nha {name}, tin mình 😆'],
      praise: ['Đời thường vậy mới thấy gần gũi'],
      ask: ['Mua nước gì cho cả phòng vậy admin?'],
    },
    d_study: {
      praise: ['Vừa tập vừa học, giỏi quá', 'Chữ viết đẹp ghê'],
      ask: ['{name} học tiếng gì vậy admin?'],
      cheer: ['Học từ từ thôi, rồi sẽ giỏi nha'],
      care: ['Học nhiều nhớ nghỉ mắt nha {name}'],
    },
    tz_studio: {
      ask: ['Concept lần này là gì vậy admin?', 'Ngày nào phát hành vậy admin?'],
      request: ['Hé thêm một chút đi mà admin', 'Cho nghe trước 5 giây thôi cũng được'],
      hype: ['{fandom} chuẩn bị stream thôi', 'Lần này chắc chắn là đỉnh'],
      care: ['Thu âm nhiều nhớ giữ giọng nha {name}'],
    },
    tz_announce: {
      hype: ['Đặt báo thức canh giờ công bố rồi!', '{fandom} chuẩn bị stream thôi'],
      ask: ['Ngày nào phát hành vậy admin?', 'Có bản đĩa cứng không admin?'],
      cheer: ['Mong {name} có kết quả thật tốt'],
    },
    tz_script: {
      praise: ['Thuộc hết thoại luôn hả, chuyên nghiệp ghê'],
      ask: ['Vai của {name} là vai gì vậy admin?', 'Bao giờ phim lên sóng vậy admin?'],
      hype: ['Phải rủ cả nhà đi xem mới được'],
      cheer: ['Cố lên {name}, mong phim thành công'],
    },
    tz_nightshoot: {
      care: ['Quay đêm nhớ giữ sức nha {name}', 'Phim trường lạnh không, nhớ mặc ấm nha'],
      ask: ['Bao giờ phim lên sóng vậy admin?'],
      hype: ['Mới thấy hậu trường đã muốn xem rồi'],
      cheer: ['Vất vả rồi, phim ra chắc chắn đáng xem'],
    },
    tz_rehearsal: {
      cheer: ['Tổng duyệt vất vả rồi, hẹn gặp ở sân khấu nha'],
      care: ['Tập vừa sức thôi, giữ sức cho ngày diễn nha'],
      hype: ['Lightstick sạc đầy rồi', 'Lần này mình phải ngồi hàng đầu'],
      ask: ['Sân khấu có gì đặc biệt không admin?'],
    },
    tz_ticket: {
      ask: ['Mấy giờ mở bán vé vậy admin?', 'Có bán vé đứng không admin?'],
      hype: ['Đặt báo thức canh vé rồi', 'Lần này mình phải giành được vé hàng đầu'],
      request: ['Admin đăng sơ đồ chỗ ngồi sớm nha'],
    },
    th_fans: {
      praise: ['Tụi mình mới phải cảm ơn {name}', 'Đọc mà ấm lòng ghê'],
      cheer: ['Chặng đường còn dài, mình cùng đi nha'],
      hype: ['Thương {name} nhiều lắm luôn'],
      care: ['Nghỉ ngơi nhiều nha {name}, vất vả rồi'],
    },
    th_message: {
      praise: ['Đọc lời nhắn mà muốn khóc ghê', 'Tụi mình thương {name} nhiều hơn vậy nữa'],
      joke: ['Admin chuyển lời thì nhớ chuyển thêm cái ôm của mình nha'],
      cheer: ['Chặng đường còn dài, mình cùng đi nha'],
    },
    th_letter: {
      ask: ['Thư của mình tới chưa vậy admin?'],
      praise: ['Đọc hết thư luôn hả, thương quá'],
      hype: ['Lần sau mình viết thư dài hơn nữa'],
      joke: ['Thư mình viết chữ xấu lắm, mong {name} đọc được 😆'],
    },
    th_coffee: {
      praise: ['Cả ê-kíp vui là tụi mình vui rồi'],
      hype: ['Lần sau {fandom} gửi tiếp nha mọi người'],
      joke: ['Admin có được uống ké không 😆'],
      ask: ['Cà phê có đủ cho cả ê-kíp không admin?'],
    },
    th_live: {
      hype: ['Biển lightstick hôm đó đẹp thật sự', 'Hôm đó mình hô khàn cả giọng luôn'],
      praise: ['Sân khấu hôm đó xem đi xem lại cả chục lần'],
      ask: ['Bao giờ có sân khấu tiếp vậy admin?'],
    },
    th_result: {
      hype: ['Thành tích này xứng đáng lắm', 'Mình stream tiếp đây'],
      praise: ['Tự hào về {name} ghê'],
      cheer: ['Lần sau sẽ còn rực rỡ hơn nữa'],
    },
    th_milestone: {
      hype: ['Mốc tiếp theo là gấp đôi nha mọi người', 'Mình là một trong số đó nè!'],
      praise: ['Tự hào ghê, từ những ngày đầu tới giờ'],
      joke: ['Admin định ăn mừng bằng gì đây'],
    },
    th_hard: {
      care: ['Có gì cứ chia sẻ nha, tụi mình luôn ở đây', 'Mệt thì cứ nghỉ, không ai trách đâu'],
      cheer: ['Mạnh mẽ lên nha {name}, sau mưa trời lại sáng'],
      praise: ['Đọc mà muốn khóc theo'],
    },
  };

  /* Bình luận chung, không gắn nội dung (theo độ nổi tiếng) */
  D.CO_CMT_POP = {
    low: {
      greet: ['Lướt ngang thả tim nè', 'Mới biết trang này, theo dõi luôn'],
      cheer: ['Mai mốt nổi tiếng nhớ mình nha 😆', 'Ủng hộ người mới 🌱'],
    },
    mid: {
      praise: ['Hôm nay cũng là một ngày thương {name}', 'Lần nào lướt thấy bài về {name} cũng dừng lại'],
      request: ['Admin đăng nhiều bài về {name} nữa đi mà'],
      cheer: ['Ủng hộ {name} từ ngày đầu tới giờ'],
    },
    high: {
      hype: ['Fan của {name} đâu hết rồi, vào đây!!!', 'Mới đăng 5 phút mà nghìn bình luận rồi', 'Tự hào vì đã theo {name} từ hồi chưa ai biết'],
      joke: ['Admin làm việc chăm chỉ ghê, khen một cái'],
    },
  };

  /* ================= TRẢ LỜI BÌNH LUẬN =================
     co: tài khoản công ty trả lời (admin nói về nghệ sĩ) · self: nghệ sĩ tự trả lời trên tài khoản riêng
     Theo kiểu bình luận × giọng điệu: warm ấm áp · playful đùa vui · sincere thật lòng */
  D.REPLY_LINES = {
    co: {
      greet: {
        warm: ['Cảm ơn {fan} đã chào đón {name} nha, bạn ấy vui lắm đó 💛', 'Admin đã chuyển lời chào của {fan} tới {name} rồi nè'],
        playful: ['{fan} là một trong những người đầu tiên đó, admin ghi tên vào sổ rồi nha 📒', 'Chào đón nồng nhiệt vậy {name} ngại đỏ mặt luôn 😆'],
        sincere: ['Những lời chào đầu tiên như của {fan} có ý nghĩa lắm với {name}. Cảm ơn bạn thật nhiều', '{name} nói sẽ cố gắng để không phụ sự đón nhận của mọi người. Cảm ơn {fan} nha'],
      },
      praise: {
        warm: ['Cảm ơn {fan} nha, admin sẽ đọc bình luận này cho {name} nghe 💛', 'Lời khen của {fan} admin chuyển tới {name} liền đây'],
        playful: ['Khen vậy {name} nghe được là cười cả ngày đó 😆', 'Admin cũng nghĩ y chang {fan} luôn, đồng ý hai tay'],
        sincere: ['{name} đọc hết bình luận đó. Những lời như của {fan} là động lực lớn với bạn ấy', 'Cảm ơn {fan} đã nhìn thấy cố gắng của {name}'],
      },
      local: {
        warm: ['Đồng hương có khác, {name} nghe vậy là cười tít mắt 😆', 'Cảm ơn {fan} đã ủng hộ người cùng quê nha'],
        playful: ['Người {hometown} ủng hộ nhau là chuẩn rồi, admin xin một vé đồng hương nha', 'Đồng hương điểm danh đông quá, chắc phải lập hội luôn'],
        sincere: ['{name} hay nhắc quê nhà lắm, đọc bình luận của {fan} chắc bạn ấy nhớ nhà ghê'],
      },
      ask: {
        warm: ['Câu hỏi hay nè {fan}, tụi mình sẽ sớm thông báo trên trang nha', 'Admin ghi nhận rồi, có tin là báo {fan} liền'],
        playful: ['Bí mật nha {fan}, admin mà nói là bị sếp la đó 🤫', 'Hỏi khó quá, admin phải đi hỏi {name} đã 😆'],
        sincere: ['Tụi mình chưa thể tiết lộ ngay, nhưng hứa sẽ báo {fan} sớm nhất có thể'],
      },
      cheer: {
        warm: ['Cảm ơn {fan} đã luôn cổ vũ {name} nha 💪', 'Có {fan} đồng hành là {name} có thêm sức rồi'],
        playful: ['Nhận được năng lượng của {fan} rồi, {name} đang tập gấp đôi đây 😆'],
        sincere: ['Những lời cổ vũ như vậy giúp {name} vượt qua nhiều buổi tập mệt lắm. Cảm ơn {fan} thật lòng'],
      },
      care: {
        warm: ['Yên tâm nha {fan}, tụi mình chăm {name} kỹ lắm', 'Admin nhắc {name} rồi nè, cảm ơn {fan} đã lo cho bạn ấy'],
        playful: ['Admin vừa nhắc xong, {name} gật đầu lia lịa luôn 😆', 'Lệnh của {fan} đã được chuyển tới {name}, chấp hành ngay ạ'],
        sincere: ['Được mọi người quan tâm như vậy {name} cảm động lắm. Tụi mình sẽ để ý sức khỏe của bạn ấy hơn'],
      },
      joke: {
        warm: ['Haha cảm ơn {fan} nha, đọc mà admin cười mãi', 'Bình luận này {name} đọc chắc cười lăn luôn'],
        playful: ['Admin sẵn sàng nhận hậu quả rồi, {fan} nhớ bảo vệ admin nha 😂', 'Bị {fan} phát hiện rồi, admin xin rút lui 🏃'],
        sincere: ['Đọc bình luận vui như vầy cả ê-kíp cũng vui lây, cảm ơn {fan} nha'],
      },
      hype: {
        warm: ['Cảm ơn {fan} đã nhiệt tình vậy nha, {name} biết hết đó 💛', '{fan} cháy quá, admin cũng phải cháy theo thôi 🔥'],
        playful: ['Năng lượng này admin cần mỗi sáng thứ Hai 😆', 'Ai cản nổi {fan} đây trời'],
        sincere: ['Nhờ có những người như {fan} mà {name} mới đi được tới đây. Cảm ơn bạn nhiều'],
      },
      request: {
        warm: ['Admin ghi nhận yêu cầu của {fan} rồi nha, sẽ sớm có thêm nội dung', 'Hứa với {fan} sẽ đăng thêm trong tuần này'],
        playful: ['Yêu cầu được chấp nhận… nếu {name} đồng ý 😆', 'Admin đang năn nỉ {name} đây, {fan} chờ chút nha'],
        sincere: ['Tụi mình đang chuẩn bị thêm nội dung, cảm ơn {fan} đã chờ đợi'],
      },
    },
    self: {
      greet: {
        warm: ['Cảm ơn {fan} đã chào đón mình nha 💛', 'Chào {fan}, rất vui được làm quen'],
        playful: ['{fan} tới sớm quá, mình nhớ mặt rồi đó 😆'],
        sincere: ['Lời chào của {fan} làm mình thấy bớt run nhiều lắm, cảm ơn nha'],
      },
      praise: {
        warm: ['Cảm ơn {fan} nha, đọc mà vui cả ngày luôn 💛', 'Hihi cảm ơn nha, mình sẽ cố gắng hơn nữa'],
        playful: ['Khen nữa đi, mình nghe chưa đã 😆', 'Nói vậy là mình ngại đó nha 🙈'],
        sincere: ['Cảm ơn {fan} đã nhìn thấy cố gắng của mình', 'Mình còn nhiều thiếu sót lắm, cảm ơn vì vẫn ở đây'],
      },
      local: {
        warm: ['Đồng hương nè, thương ghê 💛'],
        playful: ['Người {hometown} đâu điểm danh hết đi 😆'],
        sincere: ['Đọc bình luận của {fan} tự nhiên nhớ quê quá'],
      },
      ask: {
        warm: ['Mình sẽ kể sớm thôi, {fan} chờ chút nha'],
        playful: ['Bí mật nha {fan} 🤫', 'Ủa sao hỏi trúng chuyện mình đang giấu vậy 👀'],
        sincere: ['Mình chưa được phép nói, nhưng hứa {fan} sẽ là một trong những người biết đầu tiên'],
      },
      cheer: {
        warm: ['Cảm ơn {fan}, mình sẽ cố gắng thật nhiều 💪'],
        playful: ['Nhận được năng lượng rồi, đi tập tiếp đây 😆'],
        sincere: ['Có những ngày muốn bỏ cuộc, đọc những lời như của {fan} là đứng dậy được'],
      },
      care: {
        warm: ['Mình ăn uống đầy đủ rồi nè, {fan} cũng giữ sức khỏe nha', 'Mình nghỉ ngơi đủ rồi, đừng lo nha'],
        playful: ['Tuân lệnh {fan} ạ 🫡'],
        sincere: ['Được lo lắng như vậy mình thấy may mắn lắm'],
      },
      joke: {
        warm: ['Haha {fan} vui tính ghê'],
        playful: ['Bị phát hiện rồi hả trời 😂', 'Thôi xong, lộ bí mật rồi 🤫'],
        sincere: ['Đọc bình luận của {fan} mà mình cười cả buổi, cảm ơn nha'],
      },
      hype: {
        warm: ['{fan} nhiệt tình quá, thương ghê 💛'],
        playful: ['Bình tĩnh nào {fan} ơi 😆'],
        sincere: ['Nhờ có những người như {fan} mà mình mới có ngày hôm nay'],
      },
      request: {
        warm: ['Hứa sẽ đăng thêm nha {fan}'],
        playful: ['Được, lần sau mình đăng nhiều hơn, hứa danh dự 🤞'],
        sincere: ['Dạo này mình hơi bận, cảm ơn {fan} vẫn chờ nha'],
      },
    },
  };

  /* Trả lời đúng câu hỏi theo chủ đề bài (giọng công ty) */
  D.REPLY_ASK = {
    pub_intro: ['{name} được đào tạo cả hát lẫn nhảy đó {fan}, thế mạnh thì mọi người sẽ sớm thấy thôi', 'Ngày ra mắt còn tùy quá trình luyện tập, có tin là tụi mình báo {fan} đầu tiên nha'],
    pub_shy: ['Sẽ có livestream sớm thôi {fan}, admin đang "huấn luyện" {name} nói chuyện trước ống kính 😆'],
    pub_dream: ['{name} học hát từ hồi tiểu học đó {fan}, lên công ty thì tập bài bản hơn'],
    pub_forte: ['Video đang được dựng, cuối tuần này tụi mình đăng nha {fan}', 'Sớm thôi {fan}, tụi mình đang chuẩn bị một sân khấu nhỏ cho {name}'],
    pub_like: ['Quán quen gần công ty đó {fan}, {name} ghé gần như mỗi tuần 😆'],
    d_snack: ['Tiệm tạp hóa đầu hẻm công ty thôi {fan}, {name} là khách quen ở đó luôn'],
    d_favfood: ['Quán quen gần công ty đó {fan}, {name} ghé gần như mỗi tuần 😆', '{name} chấm 10 điểm luôn, còn đòi mua thêm phần mang về', 'Tụi mình xin giữ bí mật địa chỉ, không là quán đông quá {name} hết chỗ ngồi 🤭'],
    d_lunch: ['Quán cơm của cô Sáu gần công ty đó {fan}, cả công ty ăn ở đây'],
    d_hotpot: ['Lẩu thái chua cay đó {fan}, cả nhóm mê món này lắm'],
    d_cook: ['Trứng chiên với canh rau đó {fan}, món tủ duy nhất của {name} 😆'],
    d_tea: ['Trà sữa trân châu đường đen nha {fan}, món ruột của {name} đó'],
    d_coffee: ['Quán nhỏ đầu hẻm công ty thôi {fan}, ngon mà rẻ lắm'],
    d_night: ['Là đoạn xoay người ở điệp khúc đó {fan}, {name} tập cả tuần mới quen'],
    d_book: ['Một cuốn tiểu thuyết trinh thám đó {fan}, {name} đọc mà quên cả ăn'],
    d_clean: ['Phòng bốn người đó {fan}, nhưng {name} là người dọn chăm nhất'],
    d_rain: ['Bài hát mới tập hôm đó {fan}, {name} hát suốt cả tuần luôn'],
    d_sun: ['Ngay sân sau công ty đó {fan}, góc này tụi mình hay chụp lắm', 'Admin chụp bằng điện thoại thôi, người mẫu đẹp nên ảnh đẹp 😆'],
    d_cold: ['Khăn len mẹ {name} đan đó {fan}, không mua được đâu 🥹'],
    d_sunset: ['Sân thượng chỉ dành cho nhân viên thôi {fan}, nhưng admin sẽ chụp nhiều ảnh hoàng hôn cho mọi người xem nha'],
    d_hair: ['Nhuộm tóc thì phải chờ stylist sắp lịch, {fan} đoán thử màu gì nè?'],
    d_outfit: ['Đồ tập {name} tự chọn đó {fan}, bạn ấy kỹ tính lắm'],
    d_nofilter: ['Admin chụp đó {fan}, cảm ơn đã khen nha 😆'],
    d_homegift: ['Bánh với mứt quê đó {fan}, cả phòng ăn sạch trong một buổi chiều 😆'],
    d_guitar: ['Một bài ballad cũ {name} rất thích, tụi mình sẽ xin bạn ấy cover đăng lên nha {fan}'],
    d_cat: ['Bé tên Bơ đó {fan}, {name} đặt tên luôn'],
    d_dog: ['Bé tên Mực đó {fan}, cứ thấy {name} là chạy tới liền'],
    d_rps: ['Trà đá cho cả phòng đó {fan}, {name} xách muốn rụng tay 😆'],
    d_study: ['{name} đang học tiếng Anh đó {fan}, bạn ấy nói muốn trò chuyện được với fan nước ngoài'],
    tz_studio: ['Concept thì… admin chỉ hé lộ một chữ thôi: "mới" 😆', 'Ngày phát hành sẽ được công bố trên trang này đầu tiên nha {fan}'],
    tz_announce: ['Ngày phát hành sẽ được công bố trên trang này đầu tiên nha {fan}', 'Có cả bản đĩa cứng nha {fan}, thông tin đặt mua sẽ có sớm'],
    tz_script: ['Vai diễn là bí mật nha {fan}, chỉ biết là {name} phải chuẩn bị rất kỹ cho vai này', 'Lịch chiếu sẽ có sớm thôi {fan}, tụi mình báo ngay khi được phép'],
    tz_nightshoot: ['Lịch chiếu sẽ có sớm thôi {fan}, tụi mình báo ngay khi được phép'],
    tz_rehearsal: ['Có một màn trình diễn mới chưa từng diễn đó {fan}, tới xem là biết'],
    tz_ticket: ['Thông tin vé sẽ được đăng trong vài ngày tới nha {fan}', 'Có cả khu vé đứng nha {fan}, sơ đồ sẽ đăng cùng lúc mở bán'],
    th_letter: ['Thư nào gửi tới công ty tụi mình cũng đưa tận tay {name} nha {fan}'],
    th_coffee: ['Dư luôn {fan} ơi, cả bác bảo vệ cũng được một ly 😆'],
    th_live: ['Lịch diễn sắp tới sẽ được thông báo sớm thôi, {fan} chờ nha'],
  };

  /* Trả lời bình luận tiêu cực (giọng công ty) */
  D.REPLY_ANTI_CO = {
    graceful: [
      'Cảm ơn góp ý của bạn, tụi mình sẽ cùng {name} cố gắng hơn nữa', 'Mỗi ý kiến tụi mình đều ghi nhận. Mong bạn cho {name} thêm thời gian nha',
      'Hy vọng những sản phẩm sắp tới sẽ khiến bạn đổi ý 😊', 'Cảm ơn bạn đã dành thời gian xem bài. Chúc bạn một ngày vui vẻ',
      '{name} vẫn đang học hỏi mỗi ngày, cảm ơn bạn đã góp ý thẳng thắn',
    ],
    sharp: [
      'Trang chính thức không chấp nhận bình luận xúc phạm nghệ sĩ nha bạn', 'Bạn có thể góp ý lịch sự hơn được không?',
      'Những bình luận thiếu tôn trọng sẽ bị ẩn nha', 'Thông tin sai sự thật tụi mình sẽ xử lý nghiêm',
    ],
  };

  /* Trả lời nghệ sĩ công ty khác ghé bình luận */
  D.REPLY_PEER = {
    co: ['Cảm ơn {fan} đã ghé trang nha, {name} nhắn hẹn gặp ở đài đó!', 'Admin chuyển lời tới {name} rồi nè, cảm ơn {fan} nhiều nha', 'Có dịp hai bạn diễn chung nha, tụi mình cũng mong lắm'],
    self: ['Cảm ơn {fan} nha, hẹn gặp ở đài!', 'Rảnh đi ăn với mình nha {fan}', 'Cố lên nha, mình cũng ủng hộ {fan} đó'],
  };

  /* Người bình luận phản ứng khi được trả lời (theo kiểu bình luận) */
  D.FAN_REACT_CO = {
    any: ['Admin rep mình rồi nè 😭', 'Nhờ admin chuyển lời giùm mình nha', 'Trang chính thức trả lời luôn, vui ghê', 'Admin dễ thương quá, theo dõi trang dài dài'],
    ask: ['À ra vậy, cảm ơn admin nhiều nha', 'Vậy là phải chờ thêm rồi, nhưng mình chờ được 😤', 'Hiểu rồi, mình sẽ canh trang mỗi ngày'],
    care: ['Nghe vậy yên tâm rồi, cảm ơn admin', 'Admin nhớ nhắc {name} thường xuyên nha'],
    joke: ['Admin lầy ghê 😂', 'Trang công ty mà vui vậy ta'],
    request: ['Hứa rồi đó nha admin, mình chụp màn hình rồi', 'Chờ admin nha, đừng để lâu quá'],
    hype: ['Admin cũng là fan cứng đúng không 😆', 'Cháy lên nào mọi người!'],
    greet: ['Hehe vui ghê, chúc {name} ra mắt sớm nha'],
    local: ['Đồng hương mình phải ủng hộ nhau chứ'],
  };
})();
