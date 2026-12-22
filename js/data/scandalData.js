/* Các vụ ồn ào của nghệ sĩ. Mỗi vụ nảy sinh từ chuyện thật trong game (vừa ra album, vừa đóng phim, tính cách, chỗ ở…): xem Dr.CAUSES ở js/systems/drama.js
   sev: mức độ 1–3 · truth: true / false, hoặc xác suất tin đồn là thật
   {name} nghệ sĩ/nhóm · {other} người liên quan · {work} tác phẩm, nhãn hàng · {agency} công ty đối thủ · cmts: bình luận riêng của vụ này */
(function () {
  const D = (window.G = window.G || {}).D;

  /* ---- Thêm câu chữ cho các vụ đã có ---- */
  const more = {
    dating: {
      titles: ['{name} và {other} đeo vòng tay đôi, tình cảm hay tình cờ?', 'Đi xem phim cùng {other}, {name} bịt kín vẫn bị nhận ra', '{name} và {other} cùng một góc ban công trong hai tấm ảnh khác nhau', 'Người qua đường kể chuyện gặp {name} và {other} ở tiệm mì khuya'],
      bodies: ['Hai người đi cách nhau vài bước nhưng cùng lên một chiếc xe.', 'Fan đối chiếu lịch trình và thấy hai người trống lịch cùng ngày.', 'Chủ quán nói cả hai là khách quen, rất lịch sự.', 'Chiếc áo khoác trong ảnh được cho là của người kia.'],
    },
    surgery: {
      titles: ['Sống mũi của {name} thành đề tài bàn tán cả ngày', 'Ảnh thẻ thời đi học của {name} lan truyền, khán giả tranh cãi', '{name} vắng bóng vài tuần, trở lại với gương mặt "lạ lạ"'],
      bodies: ['Có người nói chỉ là do cách trang điểm và ánh sáng.', 'Một số bác sĩ mạng nhiệt tình "chẩn đoán" qua ảnh.', 'Fan cho rằng dậy thì và giảm cân cũng đủ làm khác đi.'],
    },
    slip: {
      titles: ['Đùa quá trớn khi đọc bình luận, {name} khiến phòng live im bặt', '{name} buột miệng chê fan "rảnh quá", mạng xã hội dậy sóng', 'Một dòng trạng thái lúc nửa đêm của {name} gây hiểu lầm lớn', 'Trả lời phỏng vấn thiếu suy nghĩ, {name} bị chỉ trích'],
      bodies: ['Bài đăng tồn tại đúng bốn phút nhưng ai cũng đã đọc.', 'Người bênh nói là lỡ lời, người chê nói là lộ tính thật.', 'Đoạn clip cắt ghép đã đạt hàng trăm nghìn lượt xem.', 'Nhiều người mong nghệ sĩ lên tiếng thay vì im lặng.'],
    },
    multifilm: {
      titles: ['Mặt mộc phờ phạc của {name} trên phim trường gây xót xa lẫn bực bội', '{name} học thoại hai phim cùng lúc, lẫn tên nhân vật'],
      bodies: ['Một cảnh phải quay lại mười bảy lần vì diễn viên quá mệt.', 'Người trong đoàn nói tiến độ bị kéo chậm cả tuần.'],
    },
    discord: {
      titles: ['{name} và {other} đứng hai đầu hàng trong mọi bức ảnh', 'Fan phát hiện {name} và {other} không còn theo dõi nhau', '{other} vỗ tay hờ khi tới lượt {name}, clip ba giây gây bão'],
      bodies: ['Hai người chưa từng nhắc tới nhau trong ba buổi phỏng vấn gần nhất.', 'Có tin cả hai cãi nhau chỉ vì ai được dùng nhà tắm trước.', 'Fan mong hai bên ngồi lại nói chuyện rõ ràng.'],
    },
    smear: {
      titles: ['Bài bóc phốt {name} dài tám trang xuất hiện lúc nửa đêm', 'Xuất hiện tài khoản tự nhận là "người trong nghề" nói xấu {name}', 'Từ khóa tiêu cực về {name} bất ngờ tăng vọt chỉ trong một giờ', 'Ảnh chụp tin nhắn giả mạo {name} được chia sẻ khắp nơi'],
      bodies: ['Ngày giờ trong bài viết không khớp với lịch trình đã công bố.', 'Phông chữ trong ảnh chụp màn hình có dấu hiệu chỉnh sửa.', 'Thời điểm tung tin trùng với lúc {agency} chuẩn bị ra sản phẩm mới.', 'Các tài khoản chia sẻ đều vừa lập trong tuần này.'],
    },
    attitude: {
      titles: ['{name} mặt lạnh suốt buổi ký tặng, fan ra về buồn thiu', 'Fan tặng quà, {name} đưa luôn cho quản lý không nhìn lấy một cái', '{name} thở dài khi được xin chụp ảnh chung'],
      bodies: ['Góc quay khác cho thấy nghệ sĩ vừa kết thúc lịch trình dài.', 'Người đăng clip đã xóa bài nhưng bản sao vẫn lan truyền.', 'Có fan kể mình từng được đối xử rất dễ thương.'],
    },
  };
  Object.keys(more).forEach((k) => { D.SCANDALS[k].titles.push(...more[k].titles); D.SCANDALS[k].bodies.push(...more[k].bodies); });

  /* ---- Các vụ mới ---- */
  Object.assign(D.SCANDALS, {
    /* Âm nhạc và sân khấu */
    lipsync: {
      name: 'Nghi vấn hát nhép', sev: 1, truth: 0.4,
      titles: ['Micro rơi mà giọng vẫn vang, {name} bị nghi hát nhép', '{name} hát live hay bật đĩa? Khán giả tranh cãi', 'Đoạn âm thanh tách riêng của {name} bị đem ra mổ xẻ'],
      bodies: ['Khẩu hình và tiếng hát lệch nhau gần nửa nhịp.', 'Người trong nghề nói hát đè lên nhạc nền là chuyện bình thường.', 'Khán giả yêu cầu một bản hát mộc để kiểm chứng.'],
      cmts: ['Hát mộc một đoạn là xong chuyện mà', 'Mua vé để nghe đĩa hả trời'],
    },
    plagiar: {
      name: 'Nghi vấn đạo nhạc', sev: 2, truth: 0.25,
      titles: ['"{work}" của {name} bị tố giống một bản nhạc cũ', 'Ghép hai bài chạy song song, dân mạng nghi {name} đạo nhạc', 'Nhạc sĩ trẻ lên tiếng về điệp khúc "{work}" của {name}'],
      bodies: ['Bốn ô nhịp đầu nghe rất giống nhau, theo nhiều người yêu nhạc.', 'Một nhà phối khí cho rằng vòng hợp âm này ai cũng từng dùng.', 'Ê-kíp sản xuất được yêu cầu công bố bản thu nháp.'],
      cmts: ['Nghe hai lần vẫn thấy giống', 'Vòng hợp âm phổ thông mà, bắt bẻ gì đâu'],
    },
    fakestream: {
      name: 'Nghi cày lượt nghe ảo', sev: 1, truth: 0.2,
      titles: ['Lượt nghe "{work}" tăng dựng đứng lúc ba giờ sáng, {name} bị nghi ngờ', '{name} leo hạng quá nhanh, fan nhà khác đòi kiểm tra số liệu', 'Bảng xếp hạng nhạc số lại nóng vì {name}'],
      bodies: ['Biểu đồ có một đoạn thẳng đứng khiến nhiều người thắc mắc.', 'Fan giải thích đó là giờ hẹn nghe chung.', 'Nền tảng nhạc số nói sẽ rà soát lại dữ liệu.'],
      cmts: ['Ba giờ sáng ai nghe nhạc mà đông vậy', 'Fan tụi mình thức cày thiệt đó mọi người'],
    },
    lyrics: {
      name: 'Lời bài hát gây tranh cãi', sev: 1, truth: true,
      titles: ['Một câu trong "{work}" của {name} bị chê vô duyên', 'Phụ huynh phàn nàn về lời bài "{work}" của {name}', 'Lời hát khó hiểu, {name} bị hỏi "viết cho ai nghe?"'],
      bodies: ['Câu hát bị cho là coi thường người lao động phổ thông.', 'Người viết lời nói đó chỉ là cách chơi chữ.', 'Vài chương trình phát thanh tạm ngưng phát bài này.'],
      cmts: ['Đọc lời xong muốn tắt nhạc', 'Chơi chữ mà, có gì đâu làm căng'],
    },
    forget: {
      name: 'Quên lời trên sân khấu', sev: 1, truth: true,
      titles: ['{name} quên lời ngay câu mở đầu, đứng cười trừ', 'Khoảnh khắc {name} hát lộn lời hai thành lời một', '{name} đưa micro cho khán giả vì… không nhớ câu tiếp theo'],
      bodies: ['Khán giả hát đỡ cả đoạn nhưng nhiều người vẫn không hài lòng.', 'Ê-kíp thừa nhận buổi tổng duyệt bị cắt ngắn.', 'Clip bị chế thành đủ loại phiên bản hài.'],
      cmts: ['Nhận tiền biểu diễn thì thuộc lời giùm', 'Dễ thương mà, ai chẳng có lúc quên'],
    },
    price: {
      name: 'Bị chê hét giá', sev: 1, truth: true,
      titles: ['Fan than trời vì giá sản phẩm mới của {name}', '"Yêu {name} mà ví không yêu mình": tranh cãi chuyện giá bán', 'Một album ba phiên bản, {name} bị cho là vắt túi fan'],
      bodies: ['Nhiều bạn học sinh nói phải nhịn ăn sáng cả tháng mới mua nổi.', 'Có người cho rằng chất lượng in ấn không xứng với giá tiền.', 'Fan kêu gọi công ty có thêm lựa chọn giá mềm hơn.'],
      cmts: ['Công ty tính bán thận fan hay gì', 'Không mua thì thôi, có ai ép đâu'],
    },
    costume: {
      name: 'Trang phục gây tranh cãi', sev: 1, truth: true,
      titles: ['Áo dài cách điệu của {name} trên sân khấu gây chia rẽ', '{name} mặc họa tiết truyền thống sai cách, khán giả góp ý', 'Bộ đồ diễn của {name} bị chê "nhìn như rèm cửa"'],
      bodies: ['Một nhà nghiên cứu trang phục chỉ ra ba chi tiết chưa đúng.', 'Stylist nói muốn làm mới chất liệu cũ, không có ý thiếu tôn trọng.', 'Nhiều người khen lạ mắt, cũng không ít người lắc đầu.'],
      cmts: ['Cách điệu thì được, sai thì không', 'Stylist đâu ra chịu trận kìa'],
    },
    copycat: {
      name: 'Bị tố bắt chước', sev: 1, truth: 0.3,
      titles: ['{name} bị cho là "bản sao" của {other}', 'Từ tóc tới động tác tay, {name} giống {other} đến lạ', 'Fan của {other} tố {name} mượn ý tưởng sân khấu'],
      bodies: ['Hai bộ ảnh concept được đặt cạnh nhau với hơn chục điểm giống.', 'Có người cho rằng cả hai cùng chạy theo một xu hướng.', 'Phía {other} chưa đưa ra ý kiến.'],
      cmts: ['Có {other} rồi, cần gì thêm bản thứ hai', 'Trend năm nay ai chẳng mặc vậy'],
    },
    award: {
      name: 'Nghi mua giải', sev: 2, truth: false,
      titles: ['{name} thắng giải, khán giả đòi xem bảng điểm', 'Giải thưởng của {name} bị nghi "có sắp xếp"', '"Ai bầu cho {name}?": bình luận nhiều nhất đêm trao giải'],
      bodies: ['Ban tổ chức khẳng định kết quả được chấm công khai.', 'Fan các nhà khác không phục và lập bài phân tích dài.', 'Một giám khảo nói mình đã chấm theo đúng chuyên môn.'],
      cmts: ['Giải này năm nay mất giá quá', 'Có thực lực thì được giải, cay cú làm gì'],
    },
    /* Phim ảnh và công việc */
    badact: {
      name: 'Diễn xuất bị chê', sev: 1, truth: true,
      titles: ['Khóc mà như ngáp, {name} bị chê diễn đơ trong "{work}"', '{name} là điểm trừ lớn nhất của "{work}"?', 'Một biểu cảm dùng cho cả phim: {name} thành ảnh chế'],
      bodies: ['Khán giả nói nhân vật rất hay nhưng người diễn chưa tới.', 'Đài từ bị cho là đều đều như đọc thông báo.', 'Đạo diễn lên tiếng bênh và xin khán giả thêm thời gian.'],
      cmts: ['Cho đi học thêm rồi hẵng nhận vai', 'Tập sau diễn khá hơn mà mọi người'],
    },
    role: {
      name: 'Nghi giành vai', sev: 1, truth: 0.15,
      titles: ['{name} bị nghi giành vai của người khác trong "{work}"', 'Vai diễn trong "{work}" đổi người phút chót, {name} hưởng lợi?', 'Một diễn viên trẻ bóng gió chuyện mất vai, cư dân mạng gọi tên {name}'],
      bodies: ['Đoàn phim nói việc chọn vai dựa trên buổi thử vai.', 'Người đăng bài đã khóa bình luận chỉ sau một giờ.', 'Có tin vai này vốn đã được hứa cho người khác.'],
      cmts: ['Lại chuyện sau cánh gà', 'Thử vai đậu thì đóng thôi'],
    },
    badad: {
      name: 'Quảng cáo hàng kém chất lượng', sev: 2, truth: true,
      titles: ['Khách hàng đòi {name} chịu trách nhiệm vì tin quảng cáo của {work}', '{name} khen {work} hết lời, người mua kêu trời', 'Quảng cáo của {name} cho {work} bị tố nói quá'],
      bodies: ['Nhiều người đăng ảnh sản phẩm lỗi kèm biên lai.', 'Có ý kiến cho rằng nghệ sĩ phải tự dùng thử trước khi nhận lời.', 'Nhãn hàng hứa đổi trả nhưng chưa nói rõ thời hạn.'],
      cmts: ['Nhận quảng cáo thì phải có trách nhiệm chứ', 'Tin {name} nên mới mua đó'],
    },
    late: {
      name: 'Đi làm trễ giờ', sev: 1, truth: true,
      titles: ['Cả ê-kíp chờ {name} hơn hai tiếng', '{name} tới muộn, chương trình phải lùi giờ ghi hình', 'Nhân viên than chuyện {name} "giờ dây thun"'],
      bodies: ['Hộp cơm của cả đoàn đã nguội từ lâu.', 'Quản lý giải thích do kẹt xe và lịch trước kéo dài.', 'Đây được cho là lần thứ ba trong tháng.'],
      cmts: ['Tôn trọng thời gian của người khác đi', 'Lịch kín vậy trễ là do công ty xếp'],
    },
    staff: {
      name: 'Lớn tiếng với nhân viên', sev: 2, truth: 0.55,
      titles: ['Clip {name} gắt gỏng với trợ lý lan truyền', '{name} bị quay lén lúc nổi nóng ở hậu trường', 'Nhân viên cũ kể chuyện làm việc với {name}'],
      bodies: ['Âm thanh rất nhỏ nhưng nét mặt thì ai cũng thấy.', 'Có người nói cả hai chỉ đang tranh luận về đạo cụ.', 'Người trợ lý trong clip chưa lên tiếng.'],
      cmts: ['Nhân viên cũng là con người', 'Clip không tiếng thì khoan kết luận'],
    },
    spoil: {
      name: 'Làm lộ bí mật dự án', sev: 1, truth: true,
      titles: ['{name} lỡ hát trước điệp khúc "{work}" khi chưa phát hành', 'Màn hình điện thoại của {name} làm lộ ảnh bìa "{work}"', '{name} kể hết nội dung "{work}" rồi mới nhớ ra là bí mật'],
      bodies: ['Đoạn hát chín giây đã được fan chép lại đủ kiểu.', 'Ê-kíp truyền thông phải đổi kế hoạch trong đêm.', 'Fan vừa mừng vừa thương người làm truyền thông.'],
      cmts: ['Tội team truyền thông quá', 'Cảm ơn nha, giờ khỏi hồi hộp luôn'],
    },
    /* Mạng xã hội */
    oldpost: {
      name: 'Bài đăng cũ bị đào lại', sev: 1, truth: true,
      titles: ['Dòng trạng thái năm lớp chín của {name} bị đào lại', 'Bình luận cũ của {name} chê một nghệ sĩ đàn anh gây sốt', '{name} từng viết gì trên mạng? Dân tình lục lại từng bài'],
      bodies: ['Bài viết đã có từ nhiều năm trước, khi chưa ai biết tới tên nghệ sĩ.', 'Người thì nói còn nhỏ dại, người thì nói đã viết là phải chịu.', 'Tài khoản cũ được khóa chỉ sau mười lăm phút.'],
      cmts: ['Ai cũng có thời trẻ trâu mà', 'Xóa muộn rồi, mình lưu hết'],
    },
    like: {
      name: 'Thả tim nhầm bài', sev: 1, truth: true,
      titles: ['{name} thả tim bài viết chê {other}, lỡ tay hay cố ý?', 'Một lượt thích của {name} làm fan {other} nổi giận', '{name} bỏ tim lúc ba giờ sáng nhưng ảnh chụp đã lan khắp nơi'],
      bodies: ['Lượt thích biến mất sau hai phút.', 'Fan hai nhà tranh cãi hơn nghìn bình luận.', 'Có người đùa rằng ngón tay cái mới là thủ phạm.'],
      cmts: ['Lỡ tay kiểu gì trúng ngay bài đó', 'Ngón tay to thì khổ vậy đó'],
    },
    altacc: {
      name: 'Lộ tài khoản phụ', sev: 2, truth: 0.6,
      titles: ['Tài khoản bí ẩn chuyên than thở bị nghi là của {name}', '{name} quên đổi tài khoản, tự khen mình dưới bài đăng', 'Lộ tài khoản phụ được cho là của {name}, nhiều câu gây sốc'],
      bodies: ['Ảnh chụp cửa sổ trong tài khoản đó trùng với phòng ký túc xá.', 'Các bài viết phàn nàn về lịch tập và đồng nghiệp.', 'Tài khoản đã đổi tên ba lần trong một tối.'],
      cmts: ['Tự khen mình thì cũng dễ thương mà', 'Đọc xong thấy khác hẳn trên sóng'],
    },
    swear: {
      name: 'Nói tục khi livestream', sev: 1, truth: true,
      titles: ['Thua game, {name} buột miệng nói tục trên sóng', '{name} quên tắt micro, khán giả nghe hết', 'Phát ngôn lúc chơi game của {name} khiến phụ huynh lo ngại'],
      bodies: ['Khán giả nhỏ tuổi chiếm phần lớn phòng live hôm đó.', 'Nghệ sĩ lập tức che miệng nhưng đã muộn.', 'Đoạn clip được lồng tiếng bíp và lan khắp nơi.'],
      cmts: ['Thua game ai chẳng cáu', 'Có em nhỏ xem đó, giữ miệng chút đi'],
    },
    editphoto: {
      name: 'Chỉnh ảnh quá tay', sev: 1, truth: true,
      titles: ['Cột đèn sau lưng {name} cong veo, dân mạng cười ngất', 'Ảnh {name} tự đăng khác xa ảnh báo chụp cùng ngày', '{name} chỉnh ảnh quên luôn bàn tay sáu ngón'],
      bodies: ['Hai bức ảnh chụp cách nhau mười phút được đặt cạnh nhau.', 'Nhiều bạn trẻ nói thấy áp lực vì chuẩn đẹp không có thật.', 'Fan bảo ngoài đời còn đẹp hơn ảnh, chỉnh làm gì.'],
      cmts: ['Cột đèn có tội tình gì đâu', 'Để mộc đẹp hơn thật sự'],
    },
    fanwar: {
      name: 'Fan hai nhà cãi nhau', sev: 1, truth: true,
      titles: ['Fan {name} và fan {other} khẩu chiến suốt đêm', 'Fandom {name} bị tố đi quấy phá trang của {other}', 'Một bảng xếp hạng, hai fandom: {name} và {other} bị kéo vào cuộc'],
      bodies: ['Từ khóa tên hai nghệ sĩ cùng lên xu hướng theo cách không ai muốn.', 'Một số fan lâu năm kêu gọi mọi người dừng lại.', 'Khán giả đứng ngoài mệt mỏi, trách cả hai công ty.'],
      cmts: ['Fan làm idol mang tiếng lây', 'Nghe nhạc thôi, cãi nhau chi vậy'],
    },
    /* Đời tư, chuyện đời thường */
    fakebrand: {
      name: 'Nghi dùng hàng nhái', sev: 1, truth: 0.45,
      titles: ['Chiếc túi của {name} bị soi ra đường may lạ', '{name} đeo đồng hồ hiệu, chuyên gia mạng nói là hàng nhái', 'Tranh cãi chiếc áo "phiên bản không có thật" của {name}'],
      bodies: ['Mẫu này chưa từng được sản xuất màu xanh, theo một người sưu tầm.', 'Có tin đây là đồ đi mượn cho buổi chụp hình.', 'Nhiều người nói mặc đẹp là được, hiệu gì không quan trọng.'],
      cmts: ['Đồ chợ mà mặc sang vậy cũng giỏi', 'Người nổi tiếng mà tiếp tay hàng nhái là không được'],
    },
    classmate: {
      name: 'Bạn học cũ lên tiếng', sev: 2, truth: 0.25,
      titles: ['Người tự nhận là bạn cùng lớp tố {name} từng bắt nạt bạn bè', 'Chuyện thời đi học của {name} bị đem ra kể lại', 'Hai phiên bản khác nhau về {name} thời cấp hai'],
      bodies: ['Bài viết kèm một tấm ảnh lớp đã che mặt.', 'Vài bạn học khác lên tiếng bênh, nói chuyện không phải như vậy.', 'Người đăng bài hẹn sẽ kể tiếp nhưng chưa thấy.'],
      cmts: ['Có giáo viên nào xác nhận không', 'Chuyện bắt nạt không đùa được đâu'],
    },
    neighbor: {
      name: 'Hàng xóm than phiền', sev: 1, truth: true,
      titles: ['Hàng xóm ký túc xá phàn nàn {name} hát lúc nửa đêm', '{name} tập nhảy khuya, nhà dưới gọi bảo vệ', 'Tấm giấy nhắc "xin giữ trật tự" dán trước cửa phòng {name}'],
      bodies: ['Tiếng dậm chân kéo dài tới gần một giờ sáng.', 'Bác bảo vệ kể đã nhắc nhở nhẹ nhàng vài lần.', 'Cư dân nói quý nghệ sĩ nhưng cũng cần được ngủ.'],
      cmts: ['Hát hay thì mở cửa cho nghe chung luôn', 'Mai người ta còn đi làm nữa'],
    },
    traffic: {
      name: 'Vi phạm giao thông', sev: 1, truth: true,
      titles: ['{name} vượt đèn đỏ, camera hành trình ghi lại rõ mồn một', '{name} chạy xe quên đội mũ bảo hiểm', 'Xe chở {name} đậu ngay trước cổng bệnh viện, người dân bức xúc'],
      bodies: ['Biên bản xử phạt đã được lập theo quy định.', 'Clip dài mười hai giây được chia sẻ chóng mặt.', 'Nhiều người nhắc rằng người nổi tiếng càng phải làm gương.'],
      cmts: ['Phạt nguội chưa anh em', 'Nóng ruột tới đâu cũng phải dừng đèn đỏ'],
    },
    litter: {
      name: 'Xả rác nơi công cộng', sev: 1, truth: true,
      titles: ['{name} bỏ quên ly nước trên ghế đá, bị chụp lại', 'Sau buổi dã ngoại của {name} là một bãi rác nhỏ', 'Cô lao công lên tiếng về chỗ ngồi của {name}'],
      bodies: ['Ảnh chụp cho thấy thùng rác chỉ cách đó vài bước chân.', 'Có người nói rác là của nhóm khác ngồi trước.', 'Fan rủ nhau đi nhặt rác để "chuộc lỗi" giúp thần tượng.'],
      cmts: ['Ly nước có mấy gam mà không cầm nổi', 'Fan đi nhặt rác dễ thương ghê'],
    },
    queue: {
      name: 'Bị tố đòi đặc quyền', sev: 1, truth: 0.5,
      titles: ['{name} chen hàng ở quán bánh mì, người chờ phản ứng', '{name} vào cửa ưu tiên, khách phía sau bất bình', '"Biết tôi là ai không?": câu nói được cho là của {name}'],
      bodies: ['Chủ quán nói nghệ sĩ đã đặt món trước qua điện thoại.', 'Hàng người chờ hôm đó kéo dài ra tận vỉa hè.', 'Chưa có đoạn ghi âm nào chứng minh câu nói trên.'],
      cmts: ['Nổi tiếng thì cũng xếp hàng như ai', 'Đặt trước thì lấy trước là đúng rồi'],
    },
    food: {
      name: 'Chê món ăn', sev: 1, truth: true,
      titles: ['{name} nhăn mặt khi ăn đặc sản, người dân địa phương buồn lòng', '{name} nói món này "ăn cho biết", dân mạng nổi giận', 'Bỏ dở tô bún, {name} bị chê thiếu tế nhị'],
      bodies: ['Biểu cảm chỉ thoáng qua nhưng bị cắt thành ảnh chế.', 'Cô bán hàng cười xòa, nói ai cũng có khẩu vị riêng.', 'Trang du lịch địa phương mời nghệ sĩ quay lại ăn thử lần nữa.'],
      cmts: ['Đụng gì thì đụng, đừng đụng đồ ăn quê mình', 'Không hợp khẩu vị thì nói sao giờ'],
    },
    charity: {
      name: 'Nghi khai khống từ thiện', sev: 2, truth: 0.1,
      titles: ['{name} bị yêu cầu công khai số tiền quyên góp', 'Con số từ thiện của {name} bị cho là không khớp', 'Chuyến từ thiện của {name} bị nói là "đi để chụp ảnh"'],
      bodies: ['Có người cộng lại từng khoản và thấy lệch vài triệu đồng.', 'Hội chữ thập đỏ địa phương xác nhận đã nhận đủ quà.', 'Nhiều người mong chờ một bảng kê rõ ràng.'],
      cmts: ['Sao kê đi là yên chuyện', 'Làm việc tốt cũng bị soi, buồn thật'],
    },
    pet: {
      name: 'Tin đồn bỏ rơi thú cưng', sev: 1, truth: false,
      titles: ['Chú chó trong ảnh cũ của {name} đâu rồi? Dân mạng lo lắng', '{name} bị đồn bỏ rơi thú cưng sau khi nổi tiếng', 'Fan hỏi thăm bé mèo của {name}, câu trả lời gây hiểu lầm'],
      bodies: ['Bài viết không có bằng chứng nào ngoài một tấm ảnh từ ba năm trước.', 'Người quen nói thú cưng đang được ba mẹ chăm ở quê.', 'Hội yêu động vật mong nghệ sĩ cập nhật vài tấm ảnh mới.'],
      cmts: ['Đăng ảnh bé lên cho mọi người yên tâm đi', 'Ở quê với ông bà mập ú rồi chứ gì'],
    },
    nepo: {
      name: 'Nghi có người chống lưng', sev: 1, truth: false,
      titles: ['Nổi quá nhanh, {name} bị đồn có "ô dù"', 'Gia thế thật của {name}? Dân mạng thi nhau suy đoán', '{name} bị nói là "con ông cháu cha" trong giới giải trí'],
      bodies: ['Một tấm ảnh chụp chung với doanh nhân lạ bị suy diễn đủ kiểu.', 'Hàng xóm ở quê kể gia đình nghệ sĩ rất bình thường.', 'Fan lôi lại ảnh tập luyện thời thực tập sinh để đáp trả.'],
      cmts: ['Tập từ hồi thực tập sinh, ai theo dõi đều biết', 'Không có người đỡ sao lên nhanh vậy'],
    },
    grades: {
      name: 'Bàn tán chuyện học hành', sev: 1, truth: 0.5,
      titles: ['Bảng điểm được cho là của {name} bị phát tán', '{name} trả lời sai câu hỏi lớp năm trên sóng', '{name} nghỉ học quá nhiều? Bạn cùng trường lên tiếng'],
      bodies: ['Nhiều người cho rằng phát tán bảng điểm của người khác mới là sai.', 'Thầy cô nói nghệ sĩ vẫn nộp bài đầy đủ.', 'Phụ huynh lại tranh luận chuyện đi học hay đi hát.'],
      cmts: ['Điểm số là chuyện riêng của người ta', 'Nổi tiếng thì cũng ráng học nha'],
    },
    leave: {
      name: 'Tin đồn rời công ty', sev: 1, truth: false,
      titles: ['{name} sắp rời {company}? Fan đứng ngồi không yên', 'Bị bắt gặp ở quán cà phê gần {agency}, {name} vướng tin đổi công ty', '{name} đổi ảnh đại diện màu đen, tin đồn nổ ra'],
      bodies: ['Hợp đồng được cho là không còn dài.', 'Nguồn tin giấu tên nói hai bên đang bàn lại điều khoản.', 'Fan mong một lời xác nhận sớm từ công ty.'],
      cmts: ['Đi đâu mình theo đó', 'Công ty giữ người kiểu gì vậy'],
    },
    crowd: {
      name: 'Gây náo loạn nơi công cộng', sev: 1, truth: true,
      titles: ['Sân bay tê liệt vì fan đón {name}', '{name} ghé trung tâm thương mại không báo trước, bảo vệ vất vả', 'Hành khách trễ chuyến vì đám đông vây quanh {name}'],
      bodies: ['Một vài cửa kính bị nứt, may mắn không ai bị thương.', 'Ban quản lý mong công ty báo trước ở những lần sau.', 'Vệ sĩ bị quay cảnh to tiếng với người qua đường.'],
      cmts: ['Fan ơi giữ trật tự giùm', 'Mình trễ chuyến bay vì vụ này đây'],
    },
    /* Chuyện của nhóm */
    favor: {
      name: 'Nghi thiên vị trong nhóm', sev: 1, truth: 0.5,
      titles: ['Fan đếm giây hát: {other} của {name} chỉ có vài câu', '{company} bị tố thiên vị, {other} luôn đứng góc khuất của {name}', 'Áp phích mới của {name}, {other} bị cắt mất nửa mặt'],
      bodies: ['Bảng thống kê số giây lên hình được chia sẻ rộng rãi.', 'Fan từng thành viên bắt đầu trách móc lẫn nhau.', 'Có người nói phần hát được chia theo màu giọng.'],
      cmts: ['Trả thời lượng cho {other} đi', 'Nhóm mà, mỗi người một vai trò chứ'],
    },
    disband: {
      name: 'Tin đồn tan rã', sev: 2, truth: false,
      titles: ['{name} sắp tan rã? Lịch trình trống khiến fan lo sợ', 'Các thành viên {name} đổi ảnh bìa cùng lúc, fan hoang mang', '{name} không chụp ảnh chung suốt nhiều tuần'],
      bodies: ['Trang web của nhóm bảo trì đúng ngày kỷ niệm khiến tin đồn càng lan.', 'Nguồn tin giấu tên nói vài thành viên muốn đi riêng.', 'Fan xếp hàng gửi lời nhắn "đừng rời xa nhau".'],
      cmts: ['Đừng mà, mới thích có mấy tháng', 'Công ty nói một câu cho fan ngủ yên đi'],
    },
  });
  D.SCANDAL_KEYS = Object.keys(D.SCANDALS);

  /* Tần suất: mỗi tối, một nghệ sĩ đã ra mắt có từng này khả năng dính một vụ hợp hoàn cảnh */
  D.SCANDAL_DAILY = 0.0028;
  D.SCANDAL_GAP = 5;      // vừa có vụ mới trong từng này ngày thì báo chí chưa kịp đào thêm
  D.SCANDAL_REPEAT = 240; // cùng một người, cùng một loại chuyện: cách nhau ít nhất từng này ngày

  /* Thêm bình luận chung cho hai phe */
  D.DEFEND_COMMENTS.push('Nghe một phía rồi kết luận, vội quá', '{name} hiền khô à, ai gặp ngoài đời đều biết', 'Chờ công ty nói rồi tính tiếp nha', 'Mình chọn tin {name}', 'Bớt soi lại, để người ta làm nghề', 'Tuần sau lại xin lỗi {name} cho coi');
  D.ATTACK_COMMENTS.push('Lại nữa hả trời', 'Người nổi tiếng thì phải giữ hình ảnh chứ', 'Đọc mà ngán ngẩm', 'Hóng tiếp phần hai', 'Lần này khó chối rồi', 'Công ty dạy dỗ kiểu gì vậy', 'Từng thích, giờ hết');
})();
