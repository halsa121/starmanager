/* Báo Sáng: mỗi số đúng 5 bài. Mẫu tin viết tự nhiên (mỗi sự kiện nhiều cách viết),
   thêm tin nền và tin dân mạng cho đa dạng. Nạp sau flavorData.js. */
(function () {
  const G = (window.G = window.G || {});
  const D = G.D;

  D.PAPER_SIZE = 5;

  /* [tiêu đề, nội dung]. {name} {company} {age} {hometown} {forte} + biến riêng từng loại tin */
  D.NEWS_T = {
    publicize: [
      ['{company} công khai thực tập sinh {name}', 'Thực tập sinh {age} tuổi quê {hometown} lần đầu xuất hiện trên trang chính thức của công ty.'],
      ['Gương mặt mới nhà {company}: {name}, {age} tuổi', 'Thực tập sinh đến từ {hometown} được giới thiệu là có thế mạnh về {forte}.'],
      ['{company} hé lộ thực tập sinh mới tên {name}', 'Bài giới thiệu nhận được khá nhiều lời chúc từ cư dân mạng.'],
      ['Thực tập sinh {name} lần đầu lộ diện', 'Gương mặt {age} tuổi đến từ {hometown} nhận được khá nhiều lời chúc.'],
    ],
    debut: [
      ['{company} chính thức cho {name} ra mắt', 'Tân binh {age} tuổi quê {hometown} được đánh giá mạnh nhất ở {forte}.'],
      ['{name} chính thức ra mắt sau thời gian dài luyện tập', 'Sân khấu đầu tay cho thấy rõ thế mạnh về {forte} của tân binh {age} tuổi.'],
      ['Tân binh {name} của {company} chào sân', 'Khán giả ấn tượng với {forte} của gương mặt mới đến từ {hometown}.'],
      ['Thêm một tân binh đáng chú ý: {name}', 'Sau nhiều tháng làm thực tập sinh, {name} ({age} tuổi) chính thức đứng trên sân khấu với tư cách nghệ sĩ.'],
    ],
    groupDebut: [
      ['Nhóm tân binh {name} của {company} chính thức ra mắt', 'Nhóm {gender} {n} thành viên gây chú ý với sân khấu đầu tiên.'],
      ['{name} – nhóm {gender} mới của {company} – chào sân', 'Màn trình diễn đồng đều của {n} thành viên nhận nhiều lời khen.'],
      ['Thị trường có thêm nhóm {gender} {name}', '{company} đặt nhiều kỳ vọng vào nhóm {n} thành viên này.'],
    ],
    transferIn: [
      ['{name} chính thức gia nhập {company}', 'Sau khi rời {prev}, {name} chọn bến đỗ mới.'],
      ['{company} chiêu mộ thành công {name}', 'Nghệ sĩ từng thuộc {prev} hứa hẹn sẽ có nhiều sản phẩm mới trong năm nay.'],
      ['Rời {prev}, {name} về chung nhà với {company}', 'Người hâm mộ hào hứng chờ đợi chặng đường mới của thần tượng.'],
    ],
    rivalDebut: [
      ['{agency} cho ra mắt tân binh {name}', 'Gương mặt mới {age} tuổi được công ty kỳ vọng sẽ tạo sóng.'],
      ['Tân binh {name} của {agency} chào sân', 'Sân khấu đầu tay nhận được phản hồi khá tích cực.'],
      ['{agency} có thêm nghệ sĩ mới: {name}', 'Tân binh {age} tuổi quê {hometown} chính thức hoạt động.'],
    ],
    jobDone: [
      ['{name} hợp tác cùng {partner}', '{deal} vừa hoàn thành, thù lao được cho là khoảng {pay}.'],
      ['{name} xuất hiện trong dự án mới của {partner}', 'Hình ảnh từ buổi làm việc được nhãn hàng chia sẻ, thu hút nhiều lượt quan tâm.'],
      ['{partner} chọn {name} cho {deal_l}', 'Nhãn hàng đánh giá cao sự chuyên nghiệp của nghệ sĩ trong suốt buổi làm việc.'],
      ['Hậu trường {deal_l} của {name} với {partner}', 'Ê-kíp khen {name} thân thiện và chuẩn bị rất kỹ.'],
    ],
    jobDoneBig: [
      ['Chấn động: {name} được {partner} chọn làm gương mặt chính', 'Thù lao được cho là khoảng {pay}, con số hiếm thấy với nghệ sĩ trẻ.'],
      ['{name} bắt tay {partner}: bước tiến lớn trong sự nghiệp', 'Đây là thương hiệu chỉ làm việc với những cái tên có sức ảnh hưởng lớn.'],
      ['{partner} công bố hợp tác với {name}', 'Hình ảnh chiến dịch phủ khắp các trung tâm thương mại chỉ sau một đêm.'],
    ],
    viral: [
      ['Bài đăng về {name} gây bão Phở bò', 'Hơn {likes} lượt thích chỉ sau vài giờ.'],
      ['Cư dân mạng "đổ rầm" vì bài đăng mới về {name}', 'Bài viết nhanh chóng vượt mốc {likes} lượt thích.'],
      ['{name} phủ sóng bảng tin Phở bò', 'Hàng loạt trang fan chia sẻ lại bài đăng với hơn {likes} lượt thích.'],
    ],
  };

  /* ---- Tin nền (đời sống, thị trường giải trí) ---- */
  D.FILLER_NEWS = D.FILLER_NEWS.concat([
    ['Rạp chiếu phim đông kín dịp cuối tuần', 'Các suất chiếu tối thứ Bảy gần như kín chỗ ở nhiều thành phố.', 'Phim ảnh'],
    ['Nhạc phim truyền hình leo top thịnh hành', 'Ca khúc chủ đề được khán giả nghe đi nghe lại sau mỗi tập phát sóng.', 'Âm nhạc'],
    ['Học sinh rủ nhau học nhảy theo video ngắn', 'Nhiều trường tổ chức cuộc thi nhảy giờ ra chơi.', 'Đời sống'],
    ['Quán cà phê chủ đề thần tượng mọc lên khắp nơi', 'Fan thích tới chụp ảnh với tấm bìa cứng in hình người mình yêu thích.', 'Đời sống'],
    ['Giá vé concert tăng nhẹ so với năm ngoái', 'Ban tổ chức cho biết chi phí sân khấu và âm thanh đều tăng.', 'Thị trường'],
    ['Sân khấu ngoài trời trở lại sau mùa mưa', 'Các lễ hội âm nhạc lên lịch dày đặc từ tháng tới.', 'Biểu diễn'],
    ['Thời trang đồ tập lên ngôi trong giới trẻ', 'Áo thun rộng và giày thể thao trở thành lựa chọn đi học, đi chơi.', 'Thời trang'],
    ['Phim ngắn trên mạng thu hút diễn viên trẻ', 'Nhiều gương mặt mới được biết tới nhờ phim ngắn vài phút.', 'Phim ảnh'],
    ['Hội chợ sách cuối tuần hút khách', 'Khu sách tranh và tiểu thuyết lãng mạn đông nhất.', 'Đời sống'],
    ['Ca sĩ trẻ đua nhau làm vlog hậu trường', 'Khán giả thích xem cảnh tập luyện hơn là ảnh lung linh.', 'Mạng xã hội'],
    ['Lớp thanh nhạc buổi tối kín chỗ', 'Nhiều người đi làm muốn học hát để thư giãn sau giờ làm.', 'Đời sống'],
    ['Nhiều thương hiệu chuộng gương mặt tân binh', 'Thù lao vừa phải và hình ảnh tươi mới là lý do chính.', 'Thị trường'],
    ['Bảng xếp hạng âm nhạc thay đổi cách tính điểm', 'Lượt nghe trùng lặp trong thời gian ngắn sẽ không được tính.', 'Âm nhạc'],
    ['Phố đi bộ có thêm sân khấu cho người hát rong', 'Nhiều bạn trẻ mang đàn ra hát mỗi tối cuối tuần.', 'Biểu diễn'],
    ['Phim gia đình được yêu thích dịp cuối năm', 'Khán giả muốn xem những câu chuyện ấm áp cùng người thân.', 'Phim ảnh'],
    ['Trào lưu sưu tầm thẻ ảnh thần tượng quay lại', 'Một tấm thẻ hiếm có thể được trao đổi với giá khá cao.', 'Đời sống'],
    ['Đài truyền hình mở thêm khung giờ cho chương trình thực tế', 'Các show về âm nhạc và nấu ăn chiếm ưu thế.', 'Truyền hình'],
    ['Nhạc sĩ trẻ kể chuyện viết ca khúc trong một đêm', 'Bài hát sau đó trở thành bản hit được hát khắp các quán karaoke.', 'Âm nhạc'],
    ['Tuần lễ thời trang thu hút nhiều gương mặt trẻ', 'Hàng ghế đầu năm nay có không ít nghệ sĩ mới nổi.', 'Thời trang'],
    ['Trung tâm thương mại tổ chức đêm nhạc miễn phí', 'Khán giả đứng kín các tầng để xem biểu diễn.', 'Biểu diễn'],
    ['Diễn viên trẻ chia sẻ bí quyết học thoại nhanh', 'Đọc to nhiều lần và ghi âm lại giọng mình là cách được nhiều người dùng.', 'Phim ảnh'],
    ['Kênh âm nhạc trực tuyến cán mốc người dùng mới', 'Phần lớn là học sinh, sinh viên nghe nhạc khi học bài.', 'Âm nhạc'],
    ['Trời nắng nóng, các phim trường đổi giờ quay', 'Nhiều đoàn phim chuyển sang quay sáng sớm và chiều muộn.', 'Phim ảnh'],
    ['Nghề vũ công phụ họa được quan tâm hơn', 'Nhiều người trẻ coi đây là bước đệm để tiến vào nghề biểu diễn.', 'Biểu diễn'],
    ['Cửa hàng băng đĩa cũ bất ngờ đông khách', 'Người trẻ tìm mua đĩa than và băng cát-xét để sưu tầm.', 'Âm nhạc'],
    ['Liveshow nhỏ trong quán cà phê lên ngôi', 'Không gian ấm cúng giúp khán giả gần nghệ sĩ hơn.', 'Biểu diễn'],
    ['Các lò đào tạo mở thêm lớp cho thiếu niên', 'Phụ huynh quan tâm tới thời gian học văn hóa của con.', 'Thị trường'],
    ['Ứng dụng karaoke chấm điểm gây sốt', 'Nhiều người thức khuya để đạt điểm tuyệt đối với bài hát khó.', 'Đời sống'],
    ['Đạo diễn MV trẻ được săn đón', 'Phong cách quay bằng máy cũ, màu ảnh hoài niệm được nhiều ca sĩ chọn.', 'Âm nhạc'],
    ['Ẩm thực đường phố vào phim, du khách tò mò', 'Nhiều quán ăn trong phim trở thành điểm hẹn mới.', 'Đời sống'],
    ['Chương trình tìm kiếm tài năng nhí trở lại', 'Vòng sơ tuyển thu hút hàng nghìn thí sinh nhỏ tuổi.', 'Truyền hình'],
    ['Nhiều nghệ sĩ trẻ học thêm ngoại ngữ', 'Mục tiêu là giao lưu với người hâm mộ quốc tế.', 'Thị trường'],
    ['Giới trẻ chuộng đi xem phim một mình', 'Lý do được nhiều người chia sẻ là "được tập trung vào phim".', 'Phim ảnh'],
    ['Thời tiết mát mẻ, công viên rộn ràng tiếng đàn hát', 'Các nhóm nhạc sinh viên tập trung biểu diễn mỗi chiều Chủ nhật.', 'Đời sống'],
    ['Phòng thu giá rẻ mọc lên cho ca sĩ độc lập', 'Thu một bài hát giờ không còn quá tốn kém như trước.', 'Âm nhạc'],
    ['Phim cổ trang tìm diễn viên mới cho mùa sau', 'Đoàn phim ưu tiên người có thể cưỡi ngựa và múa kiếm.', 'Phim ảnh'],
    ['Tranh luận về việc thần tượng hát nhép', 'Nhiều khán giả cho rằng hát live mới là thước đo thật sự.', 'Âm nhạc'],
    ['Lễ hội ánh sáng thu hút đông người dịp cuối tuần', 'Ban tổ chức mời một số nghệ sĩ trẻ tới giao lưu.', 'Đời sống'],
    ['Dịch vụ thuê váy chụp ảnh kỷ yếu kín lịch', 'Học sinh cuối cấp đặt trước cả tháng.', 'Thời trang'],
    ['Các nền tảng video ngắn siết bản quyền nhạc', 'Người dùng phải chọn nhạc trong thư viện có sẵn.', 'Mạng xã hội'],
    ['Ca khúc về mẹ được chia sẻ mạnh mẽ', 'Nhiều người để lại bình luận kể chuyện gia đình mình.', 'Âm nhạc'],
    ['Khán giả mong phim truyền hình bớt tình tiết kéo dài', 'Phim 30–40 tập được cho là vừa vặn nhất.', 'Truyền hình'],
    ['Quán ăn đêm gần đài truyền hình luôn đông nghệ sĩ', 'Chủ quán kể nhiều ca sĩ ghé ăn sau khi ghi hình xong.', 'Đời sống'],
    ['Ngày hội tuyển sinh ngành biểu diễn đông kỷ lục', 'Ngành diễn viên và thanh nhạc có tỷ lệ chọi cao nhất.', 'Thị trường'],
    ['Mùa mưa, nhiều sự kiện ngoài trời phải dời lịch', 'Ban tổ chức khuyên khán giả theo dõi thông báo trước khi đi.', 'Biểu diễn'],
    ['Nhạc acoustic được yêu thích vào buổi tối', 'Danh sách phát "nhạc chill trước khi ngủ" tăng lượt nghe mạnh.', 'Âm nhạc'],
    ['Studio chụp ảnh concept thần tượng đắt khách', 'Nhiều bạn trẻ muốn thử một lần "làm idol" trước ống kính.', 'Đời sống'],
    ['Lượng khán giả xem phim trên điện thoại tăng', 'Các nhà sản xuất làm thêm phiên bản khung dọc cho phim ngắn.', 'Phim ảnh'],
    ['Đội cổ vũ fandom ngày càng chuyên nghiệp', 'Có fandom còn in cả sổ tay hướng dẫn hô khẩu hiệu.', 'Mạng xã hội'],
    ['Nhiều concert cấm mang gậy selfie', 'Ban tổ chức muốn khán giả phía sau cũng xem rõ sân khấu.', 'Biểu diễn'],
  ]);

  /* ---- Dân mạng bàn tán về nghệ sĩ của mình ---- */
  D.BUZZ_NEWS = D.BUZZ_NEWS.concat([
    ['Cư dân mạng truyền tay ảnh {name} thời đi học', 'Nhiều người nhận xét gương mặt gần như không thay đổi.'],
    ['Fan phát hiện {name} có thói quen dễ thương khi hát', 'Đoạn video ghép lại các khoảnh khắc được chia sẻ hàng nghìn lần.'],
    ['{name} được khen vì cách cư xử với nhân viên hậu trường', 'Một nhân viên kể nghệ sĩ luôn chào hỏi và cảm ơn mọi người.'],
    ['Màn trả lời phỏng vấn hài hước của {name} được chia sẻ mạnh', 'Nhiều người gọi đây là "thánh ứng biến" mới.'],
    ['Phong cách đi làm giản dị của {name} gây chú ý', 'Áo thun, quần jean và đôi giày cũ là "đồng phục" quen thuộc.'],
    ['Fan đếm được {name} nói "cảm ơn" 12 lần trong một buổi giao lưu', 'Đoạn clip được chia sẻ với lời khen lễ phép.'],
    ['{name} được bắt gặp ăn quán vỉa hè', 'Người qua đường kể nghệ sĩ còn vui vẻ chụp ảnh cùng chủ quán.'],
    ['Cư dân mạng tranh luận: {name} hợp tóc đen hay tóc nhuộm?', 'Cuộc bình chọn thu hút hàng nghìn lượt tham gia.'],
    ['Biểu cảm của {name} khi nhận quà fan thành ảnh chế', 'Nhiều trang giải trí dùng ảnh này để làm biểu tượng cảm xúc.'],
    ['Video {name} tập nhảy lúc nửa đêm bất ngờ lan truyền', 'Người hâm mộ vừa thương vừa nhắc thần tượng nghỉ ngơi.'],
    ['{name} lọt top gương mặt được tìm kiếm nhiều trong tuần', 'Từ khóa liên quan tăng mạnh sau sự kiện gần đây.'],
    ['Fan {company} góp tiền in ảnh {name} ở nhà chờ xe buýt', 'Nhiều người qua đường dừng lại chụp ảnh.'],
    ['Dân mạng khen giọng nói tự nhiên của {name} khi livestream', 'Không cần chỉnh âm, giọng nói vẫn dễ nghe.'],
    ['Bức ảnh hậu trường của {name} được gọi là "ảnh thẻ đẹp nhất năm"', 'Ảnh chụp vội nhưng ánh sáng và biểu cảm đều tròn trịa.'],
    ['{name} được phát hiện có chung sở thích với một ngôi sao lớn', 'Fan hai bên rủ nhau "ghép đôi" chơi cùng.'],
    ['Câu nói cũ của {name} bất ngờ được nhắc lại', 'Nhiều người cho rằng nghệ sĩ đã đi đúng lời hứa của mình.'],
    ['Fan làm video tổng hợp những lần {name} vấp ngã trên sân khấu', 'Điều được khen là lần nào nghệ sĩ cũng đứng dậy và cười.'],
    ['{name} được fan nước ngoài dịch phụ đề video', 'Lượng người theo dõi từ nước ngoài tăng đều mỗi tuần.'],
    ['Đôi giày cũ của {name} khiến fan xúc động', 'Đôi giày đã đi cùng nghệ sĩ từ những ngày còn là thực tập sinh.'],
    ['Cư dân mạng khen {company} chăm chút hình ảnh cho {name}', 'Trang phục và kiểu tóc được đánh giá hợp với lứa tuổi.'],
  ]);
})();
