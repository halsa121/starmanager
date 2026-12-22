/* Các vụ nghiêm trọng (ngoại tình, con riêng, vi phạm pháp luật) và người yêu ngoài ngành.
   legal: cơ quan chức năng vào cuộc, có kết luận sau một thời gian (js/systems/v6life.js)
   legal.fine [tối thiểu, tối đa] · legal.ban [số ngày tạm ngừng hoạt động]. Chỉ áp dụng cho người từ 18 tuổi */
(function () {
  const D = (window.G = window.G || {}).D;
  const S = D.SCANDALS, TR = 1e6;
  const add = (cat, key, name, sev, truth, titles, bodies, cmts, legal) => { S[key] = { cat, name, sev, truth, titles, bodies, cmts, legal: legal || null }; };

  D.SCANDAL_CATS.law = { name: 'Pháp luật', w: 0.75 };
  D.SCANDAL_DIARY.law = ['"{title}". Tay mình run tới mức không cầm nổi điện thoại.', 'Ngồi trả lời câu hỏi cả buổi vì chuyện "{title}". Chưa bao giờ thấy ngày dài như vậy.'];

  /* ================= TÌNH CẢM ================= */
  add('love', 'affair', 'Nghi ngoại tình', 3, 0.35,
    ['Đã kết hôn, {name} vẫn bị bắt gặp thân mật với {third}', '{name} bị tố phản bội {other}', 'Người thứ ba trong hôn nhân của {name} là {third}?', '{name} nói đi công tác, ảnh chụp lại cho thấy điều khác'],
    ['Loạt ảnh được cho là chụp trong ba tuần liên tiếp.', 'Người bạn đời chưa lên tiếng, chỉ lặng lẽ xóa ảnh cưới.', 'Có người khẳng định đó chỉ là buổi gặp bàn công việc.', 'Các nhãn hàng gia đình bắt đầu cân nhắc lại hợp đồng.'],
    ['Thương người ở nhà quá', 'Khoan kết luận, ảnh mờ căm mà']);
  add('love', 'cheat', 'Nghi bắt cá hai tay', 2, 0.35,
    ['{name} đang yêu {other} mà vẫn hẹn hò với {third}?', 'Hai chiếc vòng đôi, hai người khác nhau: {name} bị tố lừa dối', '{name} nhắn cùng một câu cho {other} và {third}'],
    ['Hai ảnh chụp màn hình giống nhau tới từng dấu chấm.', 'Bạn bè chung nói mọi người đang hiểu lầm.', 'Một người đã bỏ theo dõi ngay trong đêm.'],
    ['Sao chép tin nhắn luôn thì chịu', 'Chuyện hai người, để hai người nói']);
  add('love', 'marriedlover', 'Nghi qua lại với người có gia đình', 3, 0.25,
    ['{name} bị tố xen vào gia đình người khác', 'Một người vợ đăng tâm thư dài, nhắc tới {name}', '{name} và doanh nhân đã có gia đình: mối quan hệ gây tranh cãi'],
    ['Tâm thư kể lại mười năm hôn nhân và một lần phát hiện.', 'Phía nghệ sĩ nói chỉ gặp nhau hai lần vì công việc.', 'Cư dân mạng kêu gọi đừng làm phiền các con của họ.'],
    ['Đọc tâm thư mà nghẹn', 'Nếu bị lừa thì {name} cũng là nạn nhân thôi']);
  add('love', 'secretchild', 'Tin đồn có con riêng', 3, 0.3,
    ['{name} có con riêng? Tấm ảnh ở cổng trường mẫu giáo gây chấn động', 'Tiết lộ sốc: {name} đã có con từ nhiều năm nay', '{name} lúng túng khi bị hỏi về một đứa trẻ', 'Hồ sơ nhập học làm lộ bí mật của {name}?'],
    ['Khuôn mặt đứa trẻ đã được che để bảo vệ danh tính.', 'Người quen nói đó là cháu ruột của nghệ sĩ.', 'Nhiều fan nói có con không sai, giấu mới buồn.', 'Công ty đề nghị không phát tán hình ảnh trẻ em.'],
    ['Đừng đăng ảnh bé, bé không có lỗi gì', 'Có con thì cứ nói, fan thương thêm chứ sao']);
  add('love', 'support', 'Bị tố bỏ mặc con', 3, 0.35,
    ['Người cũ tố {name} không chu cấp cho con', '{name} quên sinh nhật con ba năm liền?', 'Tranh cãi quyền nuôi con của {name} lên mặt báo'],
    ['Bảng chuyển khoản được đưa ra có nhiều tháng trống.', 'Luật sư của nghệ sĩ nói số tiền đã gửi qua người thân.', 'Hai bên hẹn gặp nhau ở phòng hòa giải.'],
    ['Con cái thì không được quên', 'Chuyện gia đình, đừng xử nhau trên mạng']);

  /* ================= PHÁP LUẬT ================= */
  add('law', 'drunk', 'Say rượu lái xe', 3, true,
    ['{name} bị dừng xe kiểm tra, nồng độ cồn vượt mức cho phép', 'Rời tiệc lúc nửa đêm, {name} vẫn tự cầm lái', '{name} thổi nồng độ cồn hai lần, kết quả đều vượt mức', 'Xe của {name} leo lên dải phân cách sau một bữa tiệc'],
    ['May mắn không có ai bị thương.', 'Bằng lái và chiếc xe đã bị tạm giữ.', 'Gia đình các nạn nhân tai nạn giao thông lên tiếng bày tỏ thất vọng.', 'Bạn bè đi cùng kể đã khuyên gọi xe nhưng không được.'],
    ['Uống rồi thì đừng lái, có mỗi vậy thôi', 'Không bênh nổi chuyện này'], { fine: [30 * TR, 60 * TR], ban: [60, 120] });
  add('law', 'harass', 'Bị tố quấy rối tình dục', 3, 0.45,
    ['Một cộng sự tố {name} quấy rối tình dục nơi làm việc', '{name} bị tố gửi tin nhắn khiếm nhã cho đồng nghiệp', 'Người thứ hai lên tiếng về hành vi của {name}', 'Đơn tố cáo {name} đã được gửi tới cơ quan chức năng'],
    ['Người tố cáo cho biết đã im lặng gần một năm vì sợ mất việc.', 'Danh tính người tố cáo được giữ kín theo yêu cầu.', 'Đoàn làm việc tạm dừng để phối hợp xác minh.', 'Nhiều đồng nghiệp kêu gọi chờ kết luận và đừng công kích người lên tiếng.'],
    ['Lên tiếng đã khó, xin đừng trách ngược họ', 'Chờ kết luận, ai sai người đó chịu'], { fine: [60 * TR, 150 * TR], ban: [150, 270] });
  add('law', 'tax', 'Nghi trốn thuế', 3, 0.4,
    ['{name} bị rà soát thuế vì khoản thu không kê khai', 'Con số chênh lệch trong hồ sơ thuế của {name}', '{name} có tên trong danh sách cần làm rõ của cơ quan thuế'],
    ['Khoản tiền được cho là từ các buổi diễn sự kiện riêng.', 'Kế toán của ê-kíp nói do kê khai chậm, không phải giấu.', 'Nhiều người nhắc chuyện nộp thuế là nghĩa vụ của mọi người.'],
    ['Mình lương ba đồng còn đóng đủ', 'Chậm khác với trốn nha mọi người'], { fine: [80 * TR, 250 * TR], ban: [30, 60] });
  add('law', 'gamble', 'Dính đường dây cờ bạc', 3, 0.4,
    ['{name} được mời làm việc trong vụ cờ bạc trên mạng', 'Tài khoản tên {name} xuất hiện trong đường dây cá cược', '{name} bị tố thua bạc rồi đi vay khắp nơi'],
    ['Cơ quan chức năng đang xác minh chủ tài khoản thật.', 'Bạn bè nói nghệ sĩ bị người khác mượn thông tin.', 'Số tiền giao dịch được cho là không hề nhỏ.'],
    ['Dính vô cờ bạc là mất hết', 'Bị mượn tên thật thì oan quá'], { fine: [40 * TR, 100 * TR], ban: [90, 180] });
  add('law', 'assault', 'Xô xát gây thương tích', 3, 0.45,
    ['{name} liên quan vụ xô xát ở quán ăn khuya', '{name} bị tố đánh người sau một câu nói đùa', 'Camera quán ghi lại cảnh {name} lao vào ẩu đả'],
    ['Một người phải tới bệnh viện kiểm tra.', 'Nhân chứng nói nghệ sĩ chỉ đứng ra can ngăn.', 'Hai bên đã được mời về làm việc ngay trong đêm.'],
    ['Có gì cũng không được động tay', 'Coi hết clip thì thấy đang can mà'], { fine: [30 * TR, 80 * TR], ban: [60, 150] });
  add('law', 'hitrun', 'Gây tai nạn rồi bỏ đi', 3, 0.35,
    ['Xe của {name} bị tố va quẹt người đi đường rồi rời đi', '{name} có biết mình gây tai nạn? Cả mạng xã hội truy tìm sự thật', 'Nhân chứng đọc biển số xe được cho là của {name}'],
    ['Người bị nạn chỉ xây xát nhẹ và đã về nhà.', 'Tài xế của ê-kíp nói hôm đó xe đang ở gara.', 'Cơ quan chức năng trích xuất camera dọc tuyến đường.'],
    ['Dừng lại hỏi một câu cũng không được hả', 'Biển số nhìn nhầm được mà, chờ camera đi'], { fine: [50 * TR, 120 * TR], ban: [90, 180] });
  add('law', 'fraud', 'Nghi tiếp tay lừa đảo', 3, 0.3,
    ['Nhiều người mất tiền vì tin dự án {name} giới thiệu', '{name} quảng cáo sàn đầu tư, sàn biến mất sau một đêm', 'Người bị hại đòi {name} cùng chịu trách nhiệm'],
    ['Đơn tố giác có chữ ký của hơn một trăm người.', 'Phía nghệ sĩ nói mình cũng mất tiền trong dự án.', 'Hợp đồng quảng cáo được giao nộp để xác minh.'],
    ['Tiền dành dụm cả đời của ba mẹ mình đó', 'Người nổi tiếng nhận lời phải tìm hiểu kỹ chứ'], { fine: [100 * TR, 260 * TR], ban: [60, 150] });
  add('law', 'substance', 'Nghi dùng chất cấm', 3, 0.3,
    ['{name} có mặt ở điểm vừa bị kiểm tra chất cấm', '{name} được yêu cầu xét nghiệm sau một bữa tiệc', 'Hành vi lạ của {name} trên sóng khiến khán giả đặt nghi vấn'],
    ['Kết quả xét nghiệm sẽ được công bố khi có kết luận.', 'Quản lý nói nghệ sĩ uống thuốc cảm nên mệt.', 'Nhiều người có mặt đêm đó cũng được mời làm việc.'],
    ['Mong là không phải, thật lòng', 'Chờ kết quả, đừng đồn bậy'], { fine: [40 * TR, 90 * TR], ban: [180, 300] });
  add('law', 'defame', 'Bị kiện vì xúc phạm người khác', 2, 0.5,
    ['{name} bị kiện vì bài viết xúc phạm một nhà báo', 'Lời nói trên livestream khiến {name} phải ra tòa?', 'Đơn kiện {name} vì bôi nhọ danh dự đã được nhận'],
    ['Bài viết đã xóa nhưng có người lập vi bằng từ trước.', 'Phía khởi kiện chỉ yêu cầu một lời xin lỗi công khai.', 'Luật sư nói tự do ngôn luận cũng có giới hạn.'],
    ['Lên mạng nói gì cũng phải chịu trách nhiệm', 'Xin lỗi một câu là xong mà'], { fine: [15 * TR, 40 * TR], ban: [14, 30] });
  add('law', 'copyright', 'Bị kiện vì dùng tác phẩm chưa xin phép', 2, 0.55,
    ['{name} bị kiện vì hát bài chưa mua bản quyền', 'Tác giả ảnh kiện {name} vì dùng ảnh làm bìa', 'Đơn vị giữ bản quyền gửi đơn kiện {name}'],
    ['Ê-kíp nói đã gửi thư xin phép nhưng chưa được trả lời.', 'Tác giả mong được tôn trọng hơn là nhận tiền.', 'Hai bên đang ngồi lại đối chiếu giấy tờ.'],
    ['Mua bản quyền là phép lịch sự tối thiểu', 'Lỗi của ê-kíp mà nghệ sĩ đứng mũi chịu sào'], { fine: [25 * TR, 70 * TR], ban: [0, 0] });
  D.SCANDAL_KEYS = Object.keys(S);

  /* Kết luận của cơ quan chức năng */
  D.CASE_DAYS = [14, 35];
  D.CASE_NEWS = {
    guilty: [
      ['Có kết luận chính thức: {name} vi phạm trong vụ "{case}"', '{name} phải nộp phạt và chịu trách nhiệm theo quy định.'],
      ['Vụ "{case}" khép lại, {name} bị xử phạt', 'Khán giả chờ xem {company} xử lý nghệ sĩ của mình ra sao.'],
    ],
    clear: [
      ['Kết luận chính thức: {name} không vi phạm', 'Vụ "{case}" được xác định là hiểu lầm. Nhiều người gửi lời xin lỗi tới nghệ sĩ.'],
      ['{name} được minh oan sau vụ "{case}"', 'Fan ôm nhau khóc khi đọc thông báo, nhiều nhãn hàng ngỏ ý quay lại.'],
    ],
  };
  D.CASE_CHOICES = {
    stop: { name: 'Tạm ngừng hoạt động', icon: '🙏', desc: 'Dừng mọi lịch trình, công khai nhận lỗi. Mất việc nhưng dư luận dịu dần.' },
    keep: { name: 'Vẫn cho hoạt động', icon: '⚠️', desc: 'Giữ lịch trình, đổi lại fan bỏ đi nhiều, uy tín công ty giảm, đối tác lớn quay lưng.' },
    end: { name: 'Chấm dứt hợp đồng', icon: '📜', desc: 'Chia tay nghệ sĩ. Công ty giữ được uy tín.' },
  };

  /* ================= NGƯỜI YÊU NGOÀI NGÀNH ================= */
  D.OUTSIDE_MEET = 0.0014;  // mỗi tối, một nghệ sĩ đã ra mắt còn độc thân có từng này khả năng quen một người ngoài ngành
  D.OUTSIDE_JOBS = ['bác sĩ', 'giáo viên tiểu học', 'kỹ sư xây dựng', 'kiến trúc sư', 'đầu bếp', 'chủ tiệm bánh', 'phi công', 'nhân viên ngân hàng', 'lập trình viên', 'bác sĩ thú y', 'chủ tiệm hoa', 'nhiếp ảnh gia tự do', 'huấn luyện viên bơi', 'dược sĩ', 'chủ quán cà phê', 'biên dịch viên', 'thợ mộc', 'điều dưỡng', 'nhà thiết kế đồ họa', 'kế toán', 'chủ nông trại', 'luật sư'];
  D.OUTSIDE_WHY = ['Bạn học cũ gặp lại', 'Được bạn thân giới thiệu', 'Quen ở lớp học buổi tối', 'Gặp trên một chuyến bay', 'Hàng xóm cũ ở quê', 'Quen khi ghé quán quen', 'Gặp ở buổi thiện nguyện', 'Người nhà mai mối'];
  D.OUTSIDE_DIARY = {
    meet: ['Hôm nay quen {other}, làm {job}. Người ta không biết mình là ai, tự nhiên thấy nhẹ nhõm.', '{other} là {job}. Nói chuyện hai tiếng mà không ai nhắc tới chuyện showbiz.'],
    part: ['Mình và {other} thôi liên lạc. Lịch trình thế này thì ai chờ nổi.', '{other} nói cần một cuộc sống bình thường hơn. Mình hiểu, chỉ là buồn.'],
  };
  /* 10 tim rất khó giữ: mỗi tối, đôi đang yêu có từng này khả năng giận nhau và tụt khỏi mức 10 tim */
  D.SOUL_SLIP = 0.15;
  D.SOUL_DIARY = ['Giận nhau với {other} vì trễ hẹn. Mình biết mình sai mà không chịu nói.', '{other} nhắn ba tin mình mới trả lời một. Lại cãi nhau rồi.', 'Hai đứa im lặng suốt bữa tối. Bận quá nên cứ xa dần.', 'Quên mất ngày kỷ niệm với {other}. Chết thật rồi.', '{other} nói mình lúc nào cũng nghĩ tới công việc.'];
  D.MARRIAGE_NEWS.outside = [
    ['{a} kết hôn cùng {b}', 'Danh tính người bạn đời được giữ kín. {company} mong mọi người tôn trọng cuộc sống riêng của hai vợ chồng.'],
    ['Đám cưới ấm cúng của {a} và {b}', 'Chỉ có gia đình và bạn bè thân thiết tham dự, không cho phép chụp ảnh.'],
  ];
})();
