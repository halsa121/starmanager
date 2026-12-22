/* Scandal chia theo mảng: tình cảm, đồng nghiệp, sự nghiệp, thái độ, âm nhạc, mạng xã hội, đời tư, chuyện nhóm.
   Mỗi lần có tin, game chọn mảng trước rồi mới chọn vụ, nên không mảng nào lấn át. Điều kiện từng vụ: Dr.causes ở js/systems/drama.js
   {name} nghệ sĩ/nhóm · {other}, {third} người liên quan · {work} tác phẩm, nhãn hàng, chương trình · {company} công ty mình */
(function () {
  const D = (window.G = window.G || {}).D;
  const S = D.SCANDALS;

  /* w: độ dễ gặp của từng mảng */
  D.SCANDAL_CATS = {
    love: { name: 'Tình cảm', w: 1.4 },
    mate: { name: 'Đồng nghiệp', w: 1.4 },
    career: { name: 'Sự nghiệp', w: 1.3 },
    manner: { name: 'Thái độ', w: 1.4 },
    music: { name: 'Âm nhạc', w: 1.1 },
    net: { name: 'Mạng xã hội', w: 1 },
    life: { name: 'Đời tư', w: 1 },
    group: { name: 'Chuyện nhóm', w: 1 },
  };
  const old = {
    love: ['dating'],
    mate: ['copycat', 'staff', 'like'],
    career: ['multifilm', 'award', 'badact', 'role', 'badad', 'spoil', 'leave', 'nepo'],
    manner: ['attitude', 'late', 'queue', 'food', 'litter'],
    music: ['lipsync', 'plagiar', 'fakestream', 'lyrics', 'forget', 'price', 'costume'],
    net: ['slip', 'smear', 'oldpost', 'altacc', 'swear', 'editphoto', 'fanwar'],
    life: ['surgery', 'fakebrand', 'classmate', 'neighbor', 'traffic', 'charity', 'pet', 'grades', 'crowd'],
    group: ['discord', 'favor', 'disband'],
  };
  Object.keys(old).forEach((c) => old[c].forEach((k) => { S[k].cat = c; }));
  const add = (cat, key, name, sev, truth, titles, bodies, cmts) => { S[key] = { cat, name, sev, truth, titles, bodies, cmts }; };

  /* ================= TÌNH CẢM (chỉ người từ 18 tuổi) ================= */
  add('love', 'exlover', 'Người yêu cũ lên tiếng', 2, 0.4,
    ['Người tự nhận là tình cũ của {name} đăng bài lúc nửa đêm', 'Chuyện tình cũ của {name} bị kể lại thành ba phần', '"Lúc chưa nổi tiếng thì khác": bài viết được cho là nhắm vào {name}'],
    ['Bài viết không nêu tên nhưng gợi ý thì ai cũng đoán ra.', 'Người đăng kể mình bị chia tay bằng một tin nhắn.', 'Vài tấm ảnh chụp chung đã cũ được đăng kèm.'],
    ['Chia tay rồi thì để người ta yên', 'Nghe một phía thôi, chờ phần hai']);
  add('love', 'breakup', 'Tin đồn chia tay', 1, false,
    ['{name} và {other} "đường ai nấy đi"?', '{name} không còn đeo nhẫn đôi với {other}', 'Lần đầu sau nhiều tháng, {name} đi sự kiện không có {other}'],
    ['Hai người không tương tác trên mạng suốt mấy tuần.', 'Bạn bè chung từ chối trả lời khi được hỏi.', 'Dòng trạng thái buồn lúc khuya khiến fan suy đoán.'],
    ['Đừng mà, đang đẹp đôi', 'Chắc bận lịch thôi mọi người ơi']);
  add('love', 'hidelove', 'Giấu chuyện tình cảm', 2, true,
    ['{name} từng nói còn độc thân, giờ lộ chuyện với {other}', 'Fan thất vọng vì {name} giấu chuyện yêu {other}', 'Ba lần phủ nhận, {name} vẫn bị bắt gặp cùng {other}'],
    ['Đoạn phỏng vấn cũ bị tìm lại chỉ trong vài phút.', 'Nhiều fan nói không buồn vì có người yêu, chỉ buồn vì bị nói dối.', 'Quản lý xin mọi người tôn trọng đời tư.'],
    ['Yêu thì cứ nói, có ai cấm đâu', 'Bị giấu mới là thứ làm mình buồn']);
  add('love', 'secretwed', 'Tin đồn cưới bí mật', 1, false,
    ['{name} và {other} đã đăng ký kết hôn?', 'Tiệm áo cưới kể có khách rất giống {name} và {other}', '{name} và {other} đi xem nhẫn, tin cưới lan khắp nơi'],
    ['Tấm thiệp trong ảnh chụp mờ đến mức không đọc được tên.', 'Người thân hai bên đều nói chưa nghe gì.', 'Có tin một khu nghỉ dưỡng ven biển đã được đặt trước.'],
    ['Cưới thì nhớ mời fan nha', 'Ủa mới quen mà cưới gì nhanh vậy']);
  add('love', 'spouse', 'Tin đồn hôn nhân rạn nứt', 2, false,
    ['Hôn nhân của {name} và {other} gặp sóng gió?', '{name} dọn ra ở riêng, chuyện với {other} bị bàn tán', '{name} kỷ niệm ngày cưới mà không nhắc tới {other}'],
    ['Hàng xóm nói vẫn thấy hai người đi chợ chung.', 'Tin đồn bắt đầu từ một tấm ảnh chụp đồ đạc trước cửa.', 'Hai người chưa từng lên tiếng về chuyện này.'],
    ['Nhà người ta, để người ta tự lo', 'Mong hai bạn vẫn ổn']);
  add('love', 'costarlove', 'Nghi phim giả tình thật', 1, 0.3,
    ['{name} và bạn diễn {other} "phim giả tình thật"?', 'Ánh mắt {name} nhìn {other} ở hậu trường "{work}" gây sốt', 'Hết cảnh quay "{work}", {name} vẫn nắm tay {other}'],
    ['Đoạn hậu trường dài sáu giây được tua đi tua lại.', 'Đoàn phim cười và nói đó là không khí làm việc.', 'Khán giả chia phe giữa "đẹp đôi" và "chiêu trò".'],
    ['Diễn vậy mà không yêu mới lạ', 'Tới đoạn quảng cáo phim rồi chứ gì']);
  add('love', 'fakecouple', 'Nghi ghép đôi để quảng bá', 1, 0.45,
    ['{name} và {other} bị nghi hẹn hò giả để hâm nóng tên tuổi', 'Mỗi lần ra sản phẩm là {name} lại có tin với {other}', '"Tình yêu theo mùa quảng bá" của {name} và {other}'],
    ['Có người lập bảng so ngày ra tin với ngày phát hành.', 'Ảnh chụp lén nhưng góc nào cũng đẹp một cách đáng ngờ.', 'Hai công ty cùng im lặng đúng một ngày rồi mới phủ nhận.'],
    ['Chụp lén gì mà đủ sáng vậy trời', 'Mệt với mấy chiêu này rồi']);
  add('love', 'flirt', 'Lộ tin nhắn tán tỉnh', 1, 0.45,
    ['Lộ loạt tin nhắn ngọt ngào được cho là {name} gửi {other}', '"Ngủ chưa?": tin nhắn lúc hai giờ sáng của {name} gây bàn tán', 'Tin nhắn {name} gửi {other} bị chụp lại và đăng lên mạng'],
    ['Nội dung khá đáng yêu nhưng người tung ra thì không.', 'Có người chỉ ra ảnh đại diện trong tin nhắn đã cũ.', 'Nhiều người cho rằng phát tán tin nhắn riêng mới là sai.'],
    ['Nhắn dễ thương ghê, học hỏi liền', 'Đăng tin nhắn riêng của người ta là kỳ rồi']);
  add('love', 'thirdwheel', 'Nghi chen vào chuyện người khác', 2, 0.1,
    ['{name} bị gọi tên trong chuyện chia tay của {other}', '{other} vừa chia tay, dân mạng nghi vì {name}', 'Một dòng ẩn ý của bạn thân {other} khiến {name} bị réo tên'],
    ['Chưa có bằng chứng nào ngoài một lượt thích.', 'Bạn bè hai bên đều nói chuyện không liên quan.', 'Dòng ẩn ý đã được sửa lại ba lần trong tối.'],
    ['Có bằng chứng không hay lại đoán', 'Lần nào chia tay cũng lôi người khác vô']);
  add('love', 'triangle', 'Tin đồn tình tay ba', 2, 0.12,
    ['{name}, {other} và {third}: chuyện tình ba người rối như phim', '{name} đứng giữa {other} và {third}, mạng xã hội chia phe', 'Một buổi tối, ba cái tên: {name}, {other} và {third}'],
    ['Ba người cùng có mặt ở một bữa tiệc sinh nhật.', 'Fan ba nhà mỗi nhà kể một phiên bản khác nhau.', 'Người trong cuộc nói họ chỉ là bạn cũ.'],
    ['Cho xin cái sơ đồ với, đọc lú quá', 'Bạn bè đi ăn cũng thành phim']);
  add('love', 'ideal', 'Phát ngôn về mẫu người yêu', 1, true,
    ['{name} kể tiêu chuẩn chọn người yêu, dân mạng nổi giận', '"Phải cao trên một mét tám": câu nói của {name} gây bão', '{name} liệt kê mười điều cần có ở người yêu, bị chê kén chọn'],
    ['Câu trả lời vốn là một trò chơi nhanh trên sóng.', 'Nhiều người thấy bị tổn thương vì các tiêu chuẩn ngoại hình.', 'Có fan đùa rằng mình trượt ngay từ điều đầu tiên.'],
    ['Mình rớt từ vòng gửi xe', 'Gu riêng của người ta, sao phải giận']);

  /* ================= ĐỒNG NGHIỆP ================= */
  add('mate', 'coldpeer', 'Lơ nhau tại sự kiện', 1, 0.55,
    ['{name} đi ngang {other} như người dưng trên thảm đỏ', '{other} chìa tay, {name} không bắt: khoảnh khắc gượng gạo', '{name} và {other} ngồi cạnh nhau hai tiếng không nói câu nào'],
    ['Góc máy khác cho thấy có thể một người không nhìn thấy.', 'Hai bên từng rất thân thời mới vào nghề.', 'Phóng viên hỏi, cả hai chỉ cười rồi đi tiếp.'],
    ['Sượng dùm luôn', 'Chắc không thấy thôi, đông vậy mà']);
  add('mate', 'costar', 'Lục đục với bạn diễn', 2, 0.45,
    ['{name} và bạn diễn {other} căng thẳng trên phim trường "{work}"', 'Đoàn phim "{work}" phải quay riêng cảnh của {name} và {other}', '{name} vắng mặt khi {other} mời cả đoàn "{work}" ăn tối'],
    ['Nguồn tin nói hai người bất đồng về cách diễn một cảnh khóc.', 'Đạo diễn phủ nhận, nói cả hai đều chuyên nghiệp.', 'Lịch quay bị xếp lại hai lần trong một tuần.'],
    ['Lên phim yêu nhau mà ngoài đời vậy hả', 'Tranh luận nghề là chuyện tốt mà']);
  add('mate', 'billing', 'Tranh thứ tự tên trên áp phích', 1, 0.4,
    ['Áp phích "{work}" đổi thứ tự tên, {name} và {other} bị réo gọi', '{name} đòi đứng tên trước {other} trong "{work}"?', 'Tên ai to hơn? Fan {name} và {other} cãi nhau vì áp phích "{work}"'],
    ['Bản áp phích thứ ba vừa ra trong vòng một tuần.', 'Nhà thiết kế than chưa bao giờ đo cỡ chữ kỹ như vậy.', 'Nhà sản xuất nói thứ tự xếp theo lúc nhân vật xuất hiện.'],
    ['Xếp theo bảng chữ cái là xong', 'Tội người thiết kế quá']);
  add('mate', 'stealidea', 'Bị tố lấy ý tưởng của đồng nghiệp', 2, 0.3,
    ['{other} ẩn ý chuyện bị {name} lấy mất ý tưởng', 'Ý tưởng sân khấu của {name} vốn là của {other}?', '{name} bị nói dùng bản nháp của {other} mà không xin phép'],
    ['Một trang sổ tay có ghi ngày được đăng lên làm chứng.', 'Người quen kể hai bên từng ngồi bàn ý tưởng cùng nhau.', 'Có ý kiến cho rằng nên ghi tên cả hai cho công bằng.'],
    ['Ghi thêm một dòng cảm ơn khó vậy sao', 'Bàn chung thì của chung chứ']);
  add('mate', 'backtalk', 'Lộ đoạn ghi âm nói xấu', 2, 0.5,
    ['Lộ đoạn ghi âm {name} chê {other} "nhờ may mắn"', 'Micro cài áo quên tắt, {name} lỡ lời về {other}', '{name} nói gì về {other} sau cánh gà?'],
    ['Đoạn ghi âm dài mười một giây, tiếng ồn khá lớn.', 'Bên phòng thu xin lỗi vì để lọt tệp ra ngoài.', 'Người nghe tranh luận câu đó là đùa hay thật.'],
    ['Nói sau lưng là thấy không ổn rồi', 'Nghe tới lui vẫn không rõ câu gì']);
  add('mate', 'senior', 'Quên chào tiền bối', 1, 0.6,
    ['{name} không chào tiền bối {other}, bị chê thiếu phép tắc', '{name} đứng trước mặt {other} vẫn cắm cúi điện thoại', 'Đàn chị trong nghề nhắc khéo {name} chuyện chào hỏi'],
    ['Phía tiền bối nói không để bụng.', 'Hậu trường hôm đó tối và rất đông người.', 'Nhiều người làm nghề kể lại quy tắc hậu trường ngày trước.'],
    ['Chào một tiếng có mất gì đâu', 'Tiền bối còn không giận, mọi người giận gì']);
  add('mate', 'junior', 'Nghi chèn ép đàn em', 2, 0.25,
    ['{name} bị nói là chèn ép đàn em {other}', '{other} bị giao mang đồ cho {name}? Ảnh hậu trường gây tranh cãi', 'Fan {other} đòi {name} giải thích chuyện ở phòng tập'],
    ['Trong ảnh, người đàn em ôm tới bốn chiếc túi.', 'Có người kể đó là trò oẳn tù tì cả phòng đều chơi.', 'Fan mong công ty xem lại cách đối xử với người mới.'],
    ['Ma cũ ăn hiếp ma mới hả', 'Chơi oẳn tù tì thua thì phải xách thôi']);
  add('mate', 'debt', 'Mượn tiền đồng nghiệp', 1, 0.3,
    ['{name} mượn tiền {other} rồi quên trả?', '{other} đùa chuyện bị "bùng" chầu lẩu, fan nghĩ ngay tới {name}', 'Lộ chuyện {name} còn nợ {other} một khoản tiền'],
    ['Số tiền được cho là đủ mua một chiếc xe đạp.', 'Người kia nói chỉ đùa, không ngờ bị làm lớn chuyện.', 'Dân mạng rủ nhau góp tiền trả giúp cho vui.'],
    ['Trả tiền đi rồi hát tiếp', 'Bạn bè giỡn nhau mà cũng lên báo']);
  add('mate', 'seat', 'Tranh ghế hàng đầu', 1, 0.45,
    ['{name} và {other} tranh nhau một ghế ở hàng đầu', 'Bảng tên bị đổi chỗ, {name} ngồi vào ghế của {other}', '{other} phải xuống hàng hai vì {name}?'],
    ['Ban tổ chức nhận lỗi vì in sót một bảng tên.', 'Khoảnh khắc hai người cùng nhìn chiếc ghế được chế ảnh khắp nơi.', 'Một người đã chủ động nhường nhưng máy quay không ghi lại.'],
    ['Ghế thôi mà, có phải ngai vàng đâu', 'Ban tổ chức làm ăn kiểu gì vậy']);
  add('mate', 'snubparty', 'Vắng mặt ngày vui của đồng nghiệp', 1, true,
    ['Cả nhóm bạn có mặt ở sinh nhật {other}, chỉ thiếu {name}', '{name} không tới buổi diễn riêng của {other} dù được mời', '{other} cảm ơn từng người, không nhắc {name}'],
    ['Nghệ sĩ có gửi hoa nhưng thiệp ghi sai tên.', 'Tối hôm đó lịch trình của nghệ sĩ để trống.', 'Fan hai bên lục lại những tấm ảnh chung ngày trước.'],
    ['Bận thì báo một câu', 'Có khi nào người ta mệt không']);
  add('mate', 'manager', 'Mâu thuẫn với quản lý', 1, 0.45,
    ['{name} và quản lý to tiếng ở bãi giữ xe', 'Quản lý của {name} đăng dòng "mệt rồi" lúc khuya', '{name} tự đi taxi về, quản lý đứng nhìn theo'],
    ['Bảo vệ kể hai người tranh luận về giờ nghỉ.', 'Sáng hôm sau cả hai vẫn đi làm chung.', 'Fan lo ê-kíp thân thiết nhiều năm sắp tan.'],
    ['Làm chung lâu ngày cũng phải cãi nhau chứ', 'Đổi quản lý đi cho nhẹ đầu']);
  add('mate', 'dancer', 'Vũ công phụ họa lên tiếng', 1, 0.45,
    ['Vũ công từng diễn cùng {name} than bị đối xử lạnh nhạt', '{name} sửa động tác phút chót, nhóm nhảy phản ứng', 'Nhóm nhảy của {name} bị cắt tên khỏi phần cảm ơn'],
    ['Buổi tập kéo dài thêm bốn tiếng mà không có cơm tối.', 'Biên đạo nói thay đổi là quyết định chung.', 'Khán giả đòi ghi tên đầy đủ những người đứng sau.'],
    ['Không có vũ công thì ai đỡ sân khấu', 'Ghi tên người ta vô đi']);
  add('mate', 'compare', 'Bị đặt lên bàn cân', 1, 0.3,
    ['{name} nói mình "hơn {other} một chút", fan hai bên dậy sóng', 'Ai hát hay hơn? {name} lỡ chọn chính mình thay vì {other}', '{name} bị nói là xem {other} như đối thủ phải hạ'],
    ['Câu trả lời nằm trong một trò chơi chọn nhanh.', 'Người dẫn chương trình bị trách vì đặt câu hỏi khó xử.', 'Bên kia đáp lại bằng một biểu tượng mặt cười.'],
    ['Tự tin là tốt, mà nói khéo hơn chút', 'Người dẫn hỏi câu này là cố ý rồi']);

  /* ================= SỰ NGHIỆP ================= */
  add('career', 'flop', 'Bị nói hết thời', 1, 0.5,
    ['{name} đang ở đâu? Khán giả bắt đầu quên', '"Hết thời" là từ được nhắc nhiều nhất khi nói về {name}', 'Vắng bóng quá lâu, {name} bị thay tên trong nhiều chương trình'],
    ['Lần cuối nghệ sĩ xuất hiện đã cách đây khá lâu.', 'Người trong ngành nói lớp trẻ lên rất nhanh.', 'Fan nhắc nhau kiên nhẫn chờ ngày trở lại.'],
    ['Công ty cất người kỹ quá vậy', 'Chờ ngày trở lại, chưa hết đâu']);
  add('career', 'fee', 'Cát-xê trên trời', 1, 0.4,
    ['{name} hét cát-xê khiến ban tổ chức bỏ cuộc', 'Lộ mức cát-xê được cho là của {name}', 'Một bài hát, một căn nhà? Cát-xê của {name} gây tranh cãi'],
    ['Con số trên bảng giá bị che nhưng vẫn đếm được số không.', 'Người trong nghề nói mức đó đã gồm cả ê-kíp.', 'Nhiều sân khấu nhỏ nói không thể mời nổi.'],
    ['Hát ba phút bằng mình làm ba năm', 'Có người trả thì người ta nhận thôi']);
  add('career', 'cancelshow', 'Bỏ lịch phút chót', 2, true,
    ['{name} vắng mặt phút chót, khán giả đứng chờ trong mưa', 'Ban tổ chức bức xúc vì {name} không tới', '{name} hủy lịch, người mua vé đòi lời giải thích'],
    ['Thông báo chỉ được đăng trước giờ diễn mười lăm phút.', 'Có khán giả đi xe đêm hơn ba trăm cây số để tới xem.', 'Đơn vị tổ chức nói sẽ cân nhắc khi mời lại.'],
    ['Mình đứng chờ ba tiếng đó, buồn lắm', 'Chắc có chuyện gì chứ không ai muốn vậy']);
  add('career', 'overwork', 'Công ty bị tố vắt kiệt sức', 1, true,
    ['{name} ngủ gục trên xe, fan đòi {company} giảm lịch', 'Lịch trình không ngày nghỉ của {name} khiến ai cũng xót', '{name} đi không vững sau buổi diễn, {company} bị chỉ trích'],
    ['Bảng lịch do fan tổng hợp dày kín từ sáng tới khuya.', 'Nghệ sĩ nói mình ổn nhưng quầng mắt thì không.', 'Từ khóa đòi nghỉ ngơi lên xu hướng trong một giờ.'],
    ['Cho người ta ngủ đi công ty ơi', 'Kiếm tiền cũng phải có sức chứ']);
  add('career', 'split', 'Tranh cãi chuyện ăn chia', 2, 0.4,
    ['{name} chỉ nhận phần nhỏ? Tỷ lệ ăn chia với {company} bị bàn tán', 'Lộ chuyện {name} chưa hài lòng với hợp đồng', '"Làm nhiều mà ví vẫn mỏng": câu nói bâng quơ của {name}'],
    ['Một luật sư phân tích hợp đồng mẫu trên mạng, thu hút triệu lượt xem.', 'Công ty nói mọi khoản đều có bảng kê.', 'Fan lập danh sách những việc nghệ sĩ đã làm trong năm.'],
    ['Trả đúng công cho người ta đi', 'Công ty cũng đầu tư mà, nghe hai bên đã']);
  add('career', 'ghostwriter', 'Nghi có người viết nhạc hộ', 2, 0.2,
    ['{name} có thật sự viết "{work}"?', 'Một nhạc sĩ giấu tên nói mình viết hộ {name}', 'Khán giả thách {name} sáng tác trực tiếp sau tranh cãi "{work}"'],
    ['Người tố cáo không đưa được tệp dự án gốc.', 'Bạn cùng phòng thu kể từng thấy nghệ sĩ viết tới sáng.', 'Phần ghi tên tác giả bị phóng to và mổ xẻ từng chữ.'],
    ['Mở phiên sáng tác trực tiếp là êm chuyện', 'Viết hay quá nên người ta không tin']);
  add('career', 'newstyle', 'Đổi phong cách bị quay lưng', 1, true,
    ['{name} thay đổi quá nhiều, fan cũ nói "không còn nhận ra"', '"{work}" khiến fan của {name} chia đôi', '{name} chạy theo xu hướng, đánh mất chất riêng?'],
    ['Nhiều người mong được nghe lại chất nhạc ngày đầu.', 'Giới chuyên môn khen dám thử nhưng chê chưa tới.', 'Lượng bình luận khen và chê gần như bằng nhau.'],
    ['Trả lại {name} của ngày xưa đi', 'Nghệ sĩ phải đổi mới chứ']);
  add('career', 'leavemusic', 'Bị nói bỏ hát theo phim', 1, 0.5,
    ['{name} mải đóng phim, fan âm nhạc thấy bị bỏ quên', '"Ca sĩ hay diễn viên?": {name} bị yêu cầu chọn một', '{name} nhận "{work}", album mới lại lùi ngày?'],
    ['Lần cuối nghệ sĩ hát trực tiếp đã khá lâu.', 'Fan phim ảnh thì vui, fan âm nhạc thì buồn.', 'Có người nói làm tốt cả hai mới là bản lĩnh.'],
    ['Nhớ giọng hát lắm rồi', 'Đóng phim cũng hay mà, để người ta thử']);
  add('career', 'scripted', 'Show thực tế bị nghi dàn dựng', 1, 0.5,
    ['Phân cảnh của {name} trong "{work}" có kịch bản?', '{name} khóc đúng lúc quảng cáo, "{work}" bị nghi dàn dựng', 'Lộ tờ giấy nhắc lời thoại của {name} ở "{work}"'],
    ['Đồng hồ trên tường chạy lùi giữa hai cảnh liên tiếp.', 'Ê-kíp nói chỉ có dàn ý, không có lời thoại.', 'Khán giả tua lại từng khung hình để tìm lỗi.'],
    ['Biết là diễn mà vẫn coi', 'Mất hết cảm xúc luôn']);
  add('career', 'rigged', 'Nghi kết quả show sống còn', 2, false,
    ['Thứ hạng của {name} ở "{work}" bị nghi có sắp đặt', 'Khán giả đòi công bố phiếu bầu "{work}", {name} bị réo tên', '"Ai bầu cho {name}?": cộng đồng "{work}" dậy sóng'],
    ['Số phiếu hai vòng cuối chênh nhau quá tròn trịa.', 'Nhà sản xuất nói sẽ mời bên kiểm đếm độc lập.', 'Fan nộp hàng nghìn ảnh chụp tin nhắn bình chọn.'],
    ['Mình thức khuya bầu thật mà giờ nói gian lận', 'Công bố hết phiếu ra đi']);
  add('career', 'emptyseat', 'Nghi tặng vé lấp chỗ trống', 1, 0.45,
    ['Khán đài thưa thớt, {name} bị nghi phát vé miễn phí', 'Ảnh ghế trống ở buổi diễn của {name} lan truyền', 'Vé {name} được rao bán lỗ trước giờ diễn'],
    ['Ảnh được chụp trước giờ mở màn gần một tiếng.', 'Người bán vé chợ đen than lần này lỗ nặng.', 'Fan đăng ảnh khán đài kín chỗ để đáp trả.'],
    ['Chụp lúc chưa mở cửa thì trống là phải', 'Mình được cho vé thật nè']);
  add('career', 'wrongcity', 'Gọi nhầm tên nơi biểu diễn', 1, true,
    ['{name} chào nhầm tên thành phố ngay trên sân khấu', '"Xin chào…" và cái tên sai của {name} khiến khán giả đứng hình', '{name} khen món ăn của tỉnh bên cạnh, dân địa phương dỗi'],
    ['Khán giả đồng thanh hét tên đúng để nhắc.', 'Quản lý sân khấu đã dán giấy nhắc nhưng bị gió thổi bay.', 'Trang tin địa phương chạy tít đùa suốt hai ngày.'],
    ['Quê mình có tên đàng hoàng nha', 'Đi nhiều nơi quá lú luôn, thương']);
  add('career', 'brandclash', 'Dùng hàng của đối thủ nhãn', 2, true,
    ['Đại diện cho {work} nhưng {name} lại xài hàng đối thủ', '{name} cầm nhầm sản phẩm, {work} khó xử', 'Một tấm ảnh hậu trường khiến {name} và {work} căng thẳng'],
    ['Ảnh chỉ tồn tại ba phút nhưng đã kịp lan.', 'Bên nhãn hàng nói đang xem lại điều khoản.', 'Dân mạng khen đối thủ được quảng cáo miễn phí.'],
    ['Nhận tiền bên này xài bên kia', 'Ở nhà xài gì kệ người ta chứ']);

  /* ================= THÁI ĐỘ ================= */
  add('manner', 'nothanks', 'Quên cảm ơn khi nhận giải', 1, true,
    ['{name} lên nhận giải, cảm ơn đủ người trừ fan', 'Bài phát biểu của {name} thiếu một cái tên quan trọng', '{name} nhận giải trong mười giây rồi đi thẳng xuống'],
    ['Fan ngồi hàng đầu lặng người khi nghe hết bài phát biểu.', 'Nghệ sĩ nói lúc đó quá run nên đầu óc trống rỗng.', 'Một số người đếm từng giây bài phát biểu.'],
    ['Thức đêm bầu chọn mà không được một câu', 'Run quá thì quên thôi, bỏ qua đi']);
  add('manner', 'interview', 'Trả lời cộc lốc', 1, true,
    ['{name} trả lời phỏng vấn bằng đúng ba chữ', 'Phóng viên kể chuyện khó xử khi hỏi {name}', '"Câu này hỏi rồi": {name} bị chê thiếu tôn trọng báo chí'],
    ['Buổi phỏng vấn mười phút kết thúc sau bốn phút.', 'Có người cho rằng câu hỏi quá riêng tư.', 'Đoạn ghi hình được đăng nguyên vẹn không cắt.'],
    ['Hỏi vô duyên thì trả lời vậy đúng rồi', 'Nói thêm một câu cũng không mất gì']);
  add('manner', 'sleepy', 'Ngủ gật ở sự kiện', 1, true,
    ['{name} ngủ gật khi đồng nghiệp đang phát biểu', 'Máy quay bắt trọn khoảnh khắc {name} gật gù', '{name} ngáp ba lần trong một buổi họp báo'],
    ['Lịch trình hôm trước được cho là kết thúc lúc bốn giờ sáng.', 'Người ngồi cạnh khẽ huých tay nhắc.', 'Ảnh ngủ gật thành hình nền điện thoại của nhiều fan.'],
    ['Buồn ngủ quá thì xin về sớm', 'Nhìn thương chứ trách gì']);
  add('manner', 'onphone', 'Lướt điện thoại khi người khác nói', 1, true,
    ['{name} cúi mặt vào điện thoại suốt phần trao giải', 'Đàn anh đang hát, {name} mải nhắn tin', '{name} chơi game ngay hàng ghế đầu'],
    ['Màn hình sáng rõ trên sóng truyền hình.', 'Nghệ sĩ được cho là đang xem lại lời bài hát.', 'Khán giả đếm được mười hai phút không ngẩng đầu.'],
    ['Tôn trọng người trên sân khấu chút đi', 'Mình đi họp cũng vậy nên thôi không nói']);
  add('manner', 'eyeroll', 'Bị nói đảo mắt', 1, 0.45,
    ['{name} đảo mắt khi nghe câu hỏi? Clip hai giây gây bão', 'Biểu cảm của {name} lúc {other} nhận lời khen bị soi', 'Nụ cười tắt nhanh của {name} thành ảnh chế'],
    ['Quay chậm lại thì giống như đang nhìn bảng nhắc lời.', 'Chuyên gia ngôn ngữ cơ thể trên mạng phân tích hẳn một bài dài.', 'Fan nói mắt nghệ sĩ hôm đó bị khô vì đeo kính áp tròng.'],
    ['Hai giây mà phân tích hai trang', 'Nhìn là biết không vui rồi']);
  add('manner', 'giftbin', 'Nghi bỏ quà của fan', 2, 0.25,
    ['Quà fan tặng {name} được tìm thấy cạnh thùng rác', 'Thư tay gửi {name} rơi ở bãi giữ xe, fan khóc', 'Fan hỏi quà đi đâu, phía {name} trả lời lúng túng'],
    ['Nhân viên dọn dẹp nói mấy chiếc hộp chỉ là hộp rỗng.', 'Người viết thư kể đã mất cả tuần để trang trí.', 'Công ty nói quà được gom về kho rồi mới chuyển.'],
    ['Thư tay mà cũng để rơi được', 'Hộp rỗng thôi, đọc kỹ đi mọi người']);
  add('manner', 'fanfavor', 'Thiên vị một vài fan', 1, 0.5,
    ['{name} nhớ tên đúng một fan, những người còn lại chạnh lòng', '{name} chỉ trả lời bình luận của một tài khoản', 'Buổi ký tặng của {name}: người ba phút, người ba giây'],
    ['Fan xếp hàng từ sáng nói mình chỉ kịp chào.', 'Người được nhớ tên đã theo nghệ sĩ từ ngày đầu.', 'Ban tổ chức nhận lỗi vì canh giờ không đều.'],
    ['Mình đứng sáu tiếng được ba giây', 'Người ta theo từ hồi chưa ai biết mà']);
  add('manner', 'ego', 'Bị nói mắc bệnh ngôi sao', 2, 0.45,
    ['{name} đòi phòng chờ riêng, ê-kíp ngán ngẩm', 'Danh sách yêu cầu dài hai trang của {name} bị lộ', '"Nổi rồi thì khác": người cũ nói về {name}'],
    ['Một yêu cầu là nước suối phải đúng mười tám độ.', 'Quản lý nói danh sách đó là của nhiều người gộp lại.', 'Nhân viên hậu trường khác lại kể nghệ sĩ rất dễ chịu.'],
    ['Mười tám độ là đo bằng gì vậy', 'Nghe một nhân viên nói rồi kết luận hả']);
  add('manner', 'smoke', 'Hút thuốc nơi cấm', 2, true,
    ['{name} hút thuốc ngay dưới biển cấm', 'Hình ảnh {name} cầm thuốc lá khiến phụ huynh lo ngại', '{name} bị nhắc nhở vì hút thuốc ở hành lang'],
    ['Khu vực đó có biển cấm rất rõ.', 'Nhiều fan nhỏ tuổi xem nghệ sĩ là hình mẫu.', 'Ban quản lý cho biết đã lập biên bản nhắc nhở.'],
    ['Giữ giọng hát đi trời ơi', 'Lớn rồi, nhưng đúng chỗ giùm']);
  add('manner', 'complain', 'Than khổ gây phản cảm', 1, true,
    ['{name} than nghèo, dân mạng lôi ảnh túi hiệu ra hỏi', '"Đi làm khổ lắm": câu nói của {name} khiến nhiều người chạnh lòng', '{name} kể khổ vì phải bay hạng thường'],
    ['Nhiều người so sánh với đồng lương của mình.', 'Có người cho rằng nghề nào cũng có nỗi khổ riêng.', 'Bài đăng được sửa lại nhẹ nhàng hơn sau một giờ.'],
    ['Đổi cho mình khổ thử một tháng', 'Áp lực của người ta mình đâu thấy']);
  add('manner', 'kidfrown', 'Cau có với em nhỏ', 1, 0.4,
    ['{name} nhăn mặt khi em bé xin chụp hình', 'Em nhỏ òa khóc sau khi gặp {name}', 'Phụ huynh kể chuyện buồn khi gặp {name} ở trung tâm thương mại'],
    ['Em bé sau đó nói khóc vì đói bụng.', 'Người mẹ mong nghệ sĩ cười một cái với con mình.', 'Clip đầy đủ cho thấy nghệ sĩ đã quay lại vẫy tay.'],
    ['Con nít mà cũng lạnh lùng vậy', 'Coi clip đủ đi rồi hẵng chê']);
  add('manner', 'noseat', 'Không nhường ghế', 1, 0.4,
    ['{name} ngồi yên khi có cụ bà đứng cạnh', 'Ảnh {name} trên xe buýt gây tranh cãi chuyện nhường ghế', '{name} bị nhắc nhở nhường chỗ, không khí ngượng ngùng'],
    ['Người chụp ảnh nói cụ bà xuống xe ngay trạm sau.', 'Có hành khách kể nghệ sĩ đã mời nhưng cụ từ chối.', 'Bức ảnh chỉ ghi lại đúng một khoảnh khắc.'],
    ['Nhường ghế là phép tối thiểu', 'Một tấm ảnh đâu nói hết chuyện']);

  /* ================= MẠNG XÃ HỘI ================= */
  add('net', 'wipe', 'Xóa sạch trang cá nhân', 1, false,
    ['{name} xóa sạch ảnh trên trang cá nhân, fan hoảng hốt', 'Trang của {name} trống trơn sau một đêm', '{name} chỉ để lại một dấu chấm trên trang cá nhân'],
    ['Fan đoán đủ điều, từ giải nghệ tới ra sản phẩm mới.', 'Một người bạn nói nghệ sĩ chỉ đang dọn lại trang.', 'Lượt theo dõi tăng vọt vì ai cũng vào xem chuyện gì.'],
    ['Đừng làm tụi mình sợ', 'Chắc sắp ra bài mới, chiêu cũ rồi']);
  add('net', 'ghostpost', 'Bài đăng do người khác viết hộ', 1, 0.6,
    ['{name} đăng cả dòng nhắc việc của quản lý lên trang cá nhân', '"Nhớ thêm biểu tượng trái tim": bài đăng hớ hênh của {name}', 'Lời tâm sự của {name} giống hệt bài của một nghệ sĩ khác'],
    ['Bài viết còn nguyên dòng chữ "bản nháp số hai".', 'Fan buồn vì tưởng đó là lời thật lòng.', 'Quản lý trang nhận lỗi vì sao chép vội.'],
    ['Ngồi khóc theo mà hóa ra admin viết', 'Bản nháp số hai, cười ngất']);
  add('net', 'complainfan', 'Trách fan trên mạng', 1, true,
    ['{name} nhắc fan đừng theo tới nhà, lời lẽ bị cho là gắt', '{name} viết "xin hãy để tôi yên", fan chia phe', 'Dòng trạng thái trách fan của {name} gây tranh luận'],
    ['Nhiều người đồng tình vì đời tư cần được tôn trọng.', 'Một số fan thấy mình bị trách oan.', 'Nghệ sĩ sau đó nói chỉ nhắc một nhóm nhỏ.'],
    ['Theo tới nhà là sai rành rành', 'Nói nhẹ hơn chút thì ai cũng hiểu']);

  /* ================= ĐỜI TƯ ================= */
  add('life', 'relative', 'Người nhà mượn danh', 2, 0.5,
    ['Người thân của {name} bị tố mượn danh để vay tiền', 'Họ hàng {name} khoe quen biết, hứa suất vào nghề', '{name} khó xử vì chuyện của người nhà'],
    ['Người cho vay nói tin tưởng vì thấy ảnh chụp chung.', 'Nghệ sĩ được cho là không hề hay biết.', 'Luật sư nhắc ai vay người đó phải trả.'],
    ['Chuyện của người lớn, réo {name} làm gì', 'Người nhà thì cũng nên lên tiếng chứ']);
  add('life', 'luxury', 'Bị nói khoe của', 1, true,
    ['{name} mở tủ đồ hiệu, nhiều người thấy phản cảm', 'Bữa tối của {name} bằng cả tháng lương người khác', '{name} khoe quà tặng mình, bình luận chia hai nửa'],
    ['Hóa đơn lộ ra ở góc ảnh dài gần nửa mét.', 'Có người nói tiền tự làm thì tiêu sao cũng được.', 'Nhiều bạn trẻ thấy áp lực khi xem những bài như vậy.'],
    ['Tiền người ta làm ra mà', 'Bớt khoe chút cho đời nhẹ nhàng']);
  add('life', 'fortune', 'Tin đồn mê xem bói', 1, 0.5,
    ['{name} chọn ngày phát hành theo thầy bói?', '{name} đổi cách viết nghệ danh vì được phán "thiếu nét"', 'Bàn cúng to bất thường ở phòng thu của {name}'],
    ['Ngày giờ ra sản phẩm được cho là hơi lạ.', 'Người trong ê-kíp nói chỉ là thói quen lấy hên.', 'Dân mạng nhờ xem giùm quẻ thi cuối kỳ.'],
    ['Linh không để mình đi xem ké', 'Lấy hên thôi mà, nhà nào chẳng vậy']);
  add('life', 'latenight', 'Vui chơi tới khuya', 1, 0.6,
    ['{name} hát karaoke tới sáng, hôm sau khản giọng', 'Bắt gặp {name} ở quán khuya ngay trước ngày làm việc', '{name} về lúc ba giờ sáng, fan lo cho sức khỏe'],
    ['Quản lý nói đó là tiệc mừng của cả ê-kíp.', 'Bạn bè đi cùng đăng ảnh rồi vội xóa.', 'Có người nhắc ai cũng cần được xả hơi.'],
    ['Trẻ mà, cho đi chơi chút', 'Mai diễn mà đêm nay hát karaoke hả']);
  add('life', 'realage', 'Nghi khai gian tuổi', 1, 0.1,
    ['{name} bị nghi khai gian tuổi vì một tấm ảnh lớp', 'Tuổi thật của {name}? Dân mạng làm toán cả đêm', 'Bạn đồng môn nói {name} học trên mình hai khóa'],
    ['Tấm ảnh lớp hóa ra là của người trùng tên.', 'Công ty nói giấy tờ đều rõ ràng.', 'Fan đùa rằng tuổi nào cũng thương.'],
    ['Nhìn mặt vậy mà nói lớn tuổi', 'Trùng tên thôi mấy ông thám tử ơi']);
  add('life', 'height', 'Nghi khai khống chiều cao', 1, 0.45,
    ['{name} đứng cạnh cánh cửa, dân mạng đo lại chiều cao', 'Đế giày của {name} dày bất thường', 'Chiều cao trong hồ sơ của {name} bị nói là "làm tròn lên"'],
    ['Có người lấy cả chiều cao viên gạch để tính.', 'Miếng lót giày rơi ra giữa buổi tập.', 'Fan nói cao thấp gì hát hay là được.'],
    ['Làm tròn lên hai phân ai chẳng làm', 'Rảnh tới mức đo gạch luôn']);
  add('life', 'homestay', 'Làm hỏng đồ nơi ở trọ', 1, 0.45,
    ['Chủ nhà nghỉ than phòng {name} ở bừa bộn', 'Chiếc bình vỡ và lời giải thích muộn của {name}', '{name} trả phòng, để lại tấm rèm rách'],
    ['Chủ nhà nói đã được đền nhưng vẫn buồn.', 'Ảnh căn phòng được cho là chụp sau hai đoàn khách.', 'Ê-kíp gửi hoa và thư xin lỗi ngay hôm sau.'],
    ['Ở nhà người ta thì giữ gìn chút', 'Đền rồi thì thôi, đăng lên làm chi']);

  /* ================= CHUYỆN NHÓM ================= */
  add('group', 'center', 'Tranh vị trí trung tâm', 1, 0.4,
    ['Ai là trung tâm của {name}? {other} bị réo tên', '{other} bước lên trước một bước, đội hình {name} gây tranh cãi', 'Đổi vị trí giữa bài, {name} vướng tin tranh giành'],
    ['Biên đạo nói vị trí thay đổi theo từng đoạn.', 'Fan từng người đếm số giây đứng giữa.', 'Khoảnh khắc va vai nhau được chiếu chậm.'],
    ['Ai đứng giữa cũng đẹp hết', 'Đếm từng giây luôn, nể thật']);
  add('group', 'leaderrow', 'Bất đồng chuyện trưởng nhóm', 1, 0.35,
    ['{name} chưa thống nhất ai làm trưởng nhóm?', '{other} nói "chuyện đó nhóm sẽ tự quyết", fan {name} lo lắng', 'Hai người cùng phát biểu một lúc, {name} bị nghi lục đục'],
    ['Cả nhóm phì cười trên sóng nhưng fan thì không.', 'Có tin buổi họp nhóm kéo dài tới khuya.', 'Quản lý nói vai trò chỉ là cách chia việc.'],
    ['Oẳn tù tì đi cho nhanh', 'Nhóm nào chẳng có lúc cãi nhau']);
  add('group', 'groupchat', 'Lộ nhóm chat thiếu người', 2, 0.35,
    ['Lộ nhóm chat của {name} không có {other}', '{other} không biết lịch ăn tối của {name}, fan xót', 'Một câu lỡ miệng làm lộ chuyện {name} có nhóm chat riêng'],
    ['Có người đoán nhóm chat đó lập để bàn quà sinh nhật.', 'Biểu cảm ngơ ngác trên sóng được cắt lại lan truyền.', 'Fan kéo vào trang của người bị bỏ sót để an ủi.'],
    ['Thêm người ta vô liền đi', 'Lỡ là bàn sinh nhật bất ngờ thì sao']);
  add('group', 'solofirst', 'Lo việc riêng hơn việc nhóm', 1, 0.5,
    ['{other} vắng mặt, {name} lại diễn thiếu người', '{other} bận việc riêng, fan {name} sốt ruột', '{name} hay từng người? Hoạt động riêng của {other} gây tranh cãi'],
    ['Đội hình trống một chỗ suốt bài hát.', 'Công ty nói lịch được sắp từ trước.', 'Fan muốn thấy cả nhóm đứng chung nhiều hơn.'],
    ['Thiếu một người là thấy trống liền', 'Ai cũng cần có sự nghiệp riêng mà']);
  add('group', 'matching', 'Đồng phục nhóm lệch tông', 1, true,
    ['Cả nhóm {name} mặc đẹp, riêng {other} như đi nhầm chương trình', 'Trang phục của {other} khiến {name} bị chê thiếu đồng bộ', 'Fan góp ý chuyện đồ diễn của {name}: "{other} bị bỏ quên à?"'],
    ['Stylist kể bộ đồ gốc bị rách ngay trước giờ diễn.', 'Màu áo lệch hẳn một tông so với cả đội hình.', 'Chính nghệ sĩ lại nói thấy bộ đó mặc thoải mái nhất.'],
    ['Stylist ghét ai thấy rõ', 'Nhờ vậy mà mình nhớ mặt luôn']);

  D.SCANDAL_KEYS = Object.keys(S);

  /* Tâm trạng ghi vào nhật ký theo từng mảng */
  D.SCANDAL_DIARY = {
    love: ['Chuyện riêng của mình mà cả nước bàn. "{title}"… đọc xong muốn trốn luôn.', 'Lên báo vì "{title}". Tự nhiên thấy yêu hay không yêu cũng mệt.'],
    mate: ['Báo viết "{title}". Mai gặp nhau ở hậu trường không biết nhìn mặt sao đây.', 'Dính tin "{title}". Làm chung nghề mà bị đẩy thành kẻ thù, buồn ghê.'],
    career: ['"{title}". Cố bao nhiêu mà một dòng tít là xóa hết hả?', 'Đọc tin "{title}" xong tập thêm hai tiếng. Phải làm cho người ta thấy.'],
    manner: ['"{title}". Hôm đó mình mệt thật, nhưng ai nghe giải thích đâu.', 'Báo đưa "{title}". Từ mai ra đường phải nhớ cười nhiều hơn.'],
    music: ['"{title}". Đêm nay lại ngồi nghe đi nghe lại bản thu của mình.', 'Bị nói "{title}". Âm nhạc là thứ mình quý nhất nên càng xót.'],
    net: ['Dính tin "{title}". Không dám mở điện thoại luôn…', '"{title}". Chắc phải khóa mạng vài hôm cho nhẹ đầu.'],
    life: ['"{title}". Đi mua ổ bánh mì cũng thấy như có người nhìn.', 'Mẹ gọi hỏi chuyện "{title}". Nghe giọng mẹ lo mà muốn khóc.'],
    group: ['Cả nhóm im re từ lúc đọc "{title}". Tối nay phải ngồi nói chuyện mới được.', '"{title}". Người ngoài biết gì về tụi mình đâu chứ.'],
  };
  /* Tần suất: mỗi tối, một nghệ sĩ đã ra mắt có từng này khả năng dính một vụ hợp hoàn cảnh */
  D.SCANDAL_DAILY = 0.0029;
})();
