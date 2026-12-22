/* Dữ liệu phiên bản 3: công ty đối thủ, nhãn hàng & phim mở rộng, scandal & xử lý khủng hoảng,
   thoại phòng tập, thoại NPC theo MBTI/tính cách. Nạp sau v2Data.js và flavorData.js. */
(function () {
  const G = window.G;
  const D = G.D;

  /* =====================================================================
     NGOÀI ĐƯỜNG: thêm 3 khu, 12 nhãn hàng mới
     ===================================================================== */
  Object.assign(D.DISTRICTS, {
    food: { name: 'Phố Ẩm Thực', desc: 'Chuỗi đồ uống, bánh kẹo và kem.', color: '#FFE3C2', stat: 'improv' },
    tech: { name: 'Khu Công Nghệ', desc: 'Phụ kiện công nghệ, máy tính và xe hơi.', color: '#D8F0EA', stat: 'improv' },
    luxury: { name: 'Đại lộ Xa Xỉ', desc: 'Nước hoa, trang sức, đồng hồ và nhà mốt quốc tế.', color: '#F2E4C8', stat: 'visual' },
  });
  D.DISTRICT_KEYS = ['press', 'fashion', 'brand', 'food', 'tech', 'luxury'];
  /* Gộp còn 3 con phố; mỗi phố có một hoặc vài dãy cửa hàng, đi qua lại bằng mũi tên trên phố */
  D.STREETS = [
    { key: 'press', name: 'Phố Báo Chí', color: '#D4ECFF', blocks: ['press'] },
    { key: 'fashion', name: 'Đại lộ Thời Trang', color: '#FFD0E0', blocks: ['fashion', 'luxury'] },
    { key: 'brand', name: 'Khu Thương Mại', color: '#FFF1B8', blocks: ['brand', 'food', 'tech'] },
  ];
  const BLOCK = { press: 'Báo & tạp chí', fashion: 'Thời trang', luxury: 'Hàng cao cấp', brand: 'Tiêu dùng', food: 'Ẩm thực', tech: 'Công nghệ' };
  D.streetOf = (district) => D.STREETS.find((x) => x.blocks.includes(district));
  D.DISTRICT_KEYS.forEach((k) => { D.DISTRICTS[k].name = D.streetOf(k).name; D.DISTRICTS[k].block = BLOCK[k]; });

  /* Tên ngắn hiện trên biển hiệu */
  const SHORT = {
    tuoitresang: 'Tuổi Trẻ Sáng', nhipsong: 'Nhịp Sống', guongmatmoi: 'Gương Mặt Mới', anhsao: 'Ánh Sao',
    maytrang: 'Mây Trắng', luaviet: 'Lụa Việt', lumiere: 'Lumière', hauteetoile: 'Haute Étoile',
    meou: 'Mèo Ú', haovi: 'Hảo Vị', thaomoc: 'Thảo Mộc Xanh', novatech: 'NovaTech',
  };
  D.PARTNERS.forEach((p) => { p.short = SHORT[p.id] || p.name; });

  D.PARTNERS.push(
    { id: 'banhgao', short: 'Giòn Rụm', district: 'food', name: 'Bánh Gạo Giòn Rụm', tier: 1, req: { rep: 5, fans: 150, stat: { improv: 20 } },
      job: { title: 'Quay clip ăn thử vị mới', days: 1, pay: 3500000, rep: 2, fans: 200 } },
    { id: 'caphemuoi', short: 'Cà Phê Muối', district: 'food', name: 'Chuỗi Cà Phê Muối Nhà Mây', tier: 2, req: { rep: 22, fans: 1800, stat: { visual: 40, improv: 30 } },
      job: { title: 'Gương mặt thực đơn mùa hè', days: 2, pay: 12000000, rep: 3, fans: 700 } },
    { id: 'kemtuyet', short: 'Kem Tuyết', district: 'food', name: 'Kem Tuyết Bắc Cực', tier: 3, req: { rep: 45, fans: 8000, stat: { visual: 50, acting: 40 } },
      job: { title: 'Đóng quảng cáo kem mùa hè', days: 2, pay: 38000000, rep: 5, fans: 3000 } },
    { id: 'fizzy', short: 'Fizzy', district: 'food', name: 'Nước Ngọt Sủi Tăm Fizzy', tier: 4, invitedOnly: true, req: { rep: 72, fans: 35000, stat: { visual: 65, dance: 55 } },
      job: { title: 'Đại sứ chiến dịch toàn quốc', days: 4, pay: 140000000, rep: 10, fans: 11000 } },

    { id: 'bongbong', short: 'Bông Bông', district: 'tech', name: 'Tai Nghe Bông Bông', tier: 1, req: { rep: 8, fans: 250, stat: { vocal: 25 } },
      job: { title: 'Quay clip trải nghiệm tai nghe', days: 1, pay: 4000000, rep: 2, fans: 230 } },
    { id: 'xstorm', short: 'X-Storm', district: 'tech', name: 'Gaming Gear X-Storm', tier: 2, req: { rep: 25, fans: 2500, stat: { improv: 35 } },
      job: { title: 'Livestream chơi game cùng fan', days: 1, pay: 13000000, rep: 3, fans: 900 } },
    { id: 'aero', short: 'Aero', district: 'tech', name: 'Laptop Mảnh Mai Aero', tier: 3, req: { rep: 52, fans: 12000, stat: { visual: 55, improv: 45 } },
      job: { title: 'Đại sứ dòng laptop sinh viên', days: 3, pay: 48000000, rep: 6, fans: 3800 } },
    { id: 'vinhphat', short: 'Vĩnh Phát', district: 'tech', name: 'Xe Hơi Vĩnh Phát Motors', tier: 4, invitedOnly: true, req: { rep: 82, fans: 60000, stat: { visual: 72, acting: 60 } },
      job: { title: 'Gương mặt mẫu xe điện mới', days: 5, pay: 220000000, rep: 12, fans: 16000 } },

    { id: 'suongmai', short: 'Sương Mai', district: 'luxury', name: 'Nước Hoa Sương Mai', tier: 2, req: { rep: 30, fans: 4000, stat: { visual: 48 } },
      job: { title: 'Chụp ảnh chiến dịch nước hoa', days: 2, pay: 18000000, rep: 4, fans: 1000 } },
    { id: 'ngoclam', short: 'Ngọc Lam', district: 'luxury', name: 'Trang Sức Ngọc Lam', tier: 3, req: { rep: 58, fans: 18000, stat: { visual: 62 } },
      job: { title: 'Đại sứ bộ sưu tập kim cương', days: 3, pay: 65000000, rep: 8, fans: 5000 } },
    { id: 'chronos', short: 'Chronos', district: 'luxury', name: 'Đồng Hồ Thụy Sĩ Chronos', tier: 4, invitedOnly: true, req: { rep: 78, fans: 45000, stat: { visual: 70, improv: 55 } },
      job: { title: 'Gương mặt đồng hồ khu vực châu Á', days: 4, pay: 170000000, rep: 11, fans: 13000 } },
    { id: 'lumina', short: 'Maison Lumina', district: 'luxury', name: 'Nhà mốt Maison Lumina Paris', tier: 4, invitedOnly: true, req: { rep: 88, fans: 80000, stat: { visual: 82 } },
      job: { title: 'Đại sứ toàn cầu Maison Lumina', days: 6, pay: 300000000, rep: 14, fans: 22000 } },
  );

  /* =====================================================================
     DIỄN XUẤT: 8 thể loại, nhiều kịch bản, phim bộ dài hơn
     ===================================================================== */
  D.FILM_GENRES = {
    school: { name: 'Học đường', post: 0, titles: ['Mùa Hạ Năm Ấy', 'Lớp Trưởng Khó Ưa', 'Thanh Xuân Không Hối Tiếc', 'Bàn Cuối Dãy Ba', 'Tháng Năm Rực Rỡ', 'Đồng Phục Trắng', 'Câu Lạc Bộ Ban Mai', 'Hè Này Mình Tốt Nghiệp', 'Ký Túc Xá Số 7', 'Bạn Cùng Bàn Bí Ẩn'] },
    romance: { name: 'Tình cảm', post: 0, titles: ['Hẹn Em Dưới Mưa Sao Băng', 'Lời Nói Dối Ngọt Ngào', 'Cô Nàng Bánh Mì', 'Yêu Em Từ Cái Nhìn Thứ Hai', 'Ngày Mai Mình Cưới', 'Thương Thầm Cậu Hàng Xóm', 'Trà Đá Và Anh', 'Chuyến Xe Bus Số 25', 'Hợp Đồng Tình Yêu', 'Một Ngàn Lần Gặp Lại'] },
    family: { name: 'Gia đình', post: 0, titles: ['Gia Đình Là Số Một', 'Bếp Nhà Mình', 'Ngôi Nhà Có Ba Thế Hệ', 'Mẹ Chồng Nàng Dâu', 'Tết Này Con Về', 'Bố Ơi Mình Đi Đâu', 'Chị Em Nhà Họ Lê', 'Mái Ấm Bên Sông', 'Phở Gia Truyền', 'Ông Nội Làm Youtuber'] },
    action: { name: 'Hành động', post: 90, titles: ['Đội Đặc Nhiệm Sông Hàn', 'Kiếm Khách Phương Nam', 'Truy Đuổi Lúc Nửa Đêm', 'Biệt Đội Mưa Đen', 'Cú Đấm Cuối Cùng', 'Chiến Dịch Hoàng Hôn', 'Võ Sĩ Phố Cảng', 'Tốc Độ Sinh Tử', 'Kẻ Săn Bóng Đêm', 'Phi Vụ Kim Cương'] },
    mystery: { name: 'Trinh thám', post: 30, titles: ['Bí Mật Tầng 13', 'Người Thừa Kế Bí Ẩn', 'Vụ Án Phòng Kín', 'Dấu Vân Tay Thứ Ba', 'Chuyến Tàu Cuối Ngày', 'Lá Thư Không Người Gửi', 'Hồ Sơ Tuyệt Mật', 'Nhân Chứng Cuối Cùng', 'Thám Tử Áo Mưa', 'Mật Mã Bàn Cờ'] },
    historical: { name: 'Cổ trang', post: 120, titles: ['Kiếm Hoa', 'Vùng Đất Gió Hú', 'Hoàng Thành Mưa Bụi', 'Nữ Tướng Lam Sơn', 'Thăng Long Mộng Ký', 'Trạng Nguyên Áo Vải', 'Cung Đàn Đêm Trăng', 'Phượng Hoàng Lửa', 'Bến Thuyền Xưa', 'Sử Thi Lạc Hồng'] },
    horror: { name: 'Kinh dị', post: 30, titles: ['Ngôi Nhà Có Bóng Ma', 'Tiếng Gọi Từ Giếng Cổ', 'Đêm Rằm Tháng Bảy', 'Búp Bê Trên Gác Mái', 'Chuyến Đò Âm Hồn', 'Làng Không Ngủ', 'Phòng 404', 'Cánh Cửa Thứ Bảy', 'Người Đàn Bà Áo Trắng', 'Nghĩa Trang Lúc 3 Giờ'] },
    drama: { name: 'Tâm lý xã hội', post: 30, titles: ['Ánh Đèn Phố Cũ', 'Người Ở Lại', 'Chung Cư Ổ Chuột', 'Thành Phố Không Ngủ', 'Mảnh Ghép Vỡ', 'Phía Sau Ánh Hào Quang', 'Những Người Tử Tế', 'Lối Thoát', 'Đứa Con Nuôi', 'Bên Kia Cánh Cổng'] },
  };
  D.FILM_GENRE_KEYS = Object.keys(D.FILM_GENRES);
  D.ACTING_TYPES.drama.episodes = [12, 16, 20, 24, 30, 36, 40];
  D.ACTING_TYPES.cameo.name = 'Vai khách mời (Cameo)';

  /* Hậu kỳ trước khi lên sóng / ra rạp (ngày) */
  D.POST_PRODUCTION = {
    cameo: [30, 60],
    dramaShort: [60, 120], // 12–24 tập
    dramaLong: [120, 180], // từ 25 tập
    film: [90, 365],
  };
  D.PRESSCON_LEAD = [3, 7]; // họp báo diễn ra vài ngày trước khi phát sóng

  /* Công việc mới */
  Object.assign(D.ACTIVITIES, {
    presscon: { name: 'Họp báo ra mắt phim', short: 'Họp báo', stat: 'improv', room: null, drain: 4, color: '#FFD6A5', icon: '🎙', work: true },
    premiere: { name: 'Công chiếu / Lên sóng', short: 'Công chiếu', stat: 'improv', room: null, drain: 2, color: '#FFE7A8', icon: '★', work: true },
    predebut: { name: 'Dự án tiền ra mắt', short: 'Tiền ra mắt', stat: 'dance', room: null, drain: 5, color: '#C7F0D8', icon: '🌱', work: true },
    langclass: { name: 'Lớp ngoại ngữ', short: 'Ngoại ngữ', stat: null, room: 'improv', drain: 2, fee: 70000, color: '#E7DDFF', icon: 'Aa', lang: true },
  });

  /* =====================================================================
     NGÔN NGỮ
     ===================================================================== */
  D.LANG_ORDER = ['cơ bản', 'khá', 'giỏi', 'bản ngữ'];
  Object.assign(D.POST_TYPES, {
    news: { name: 'Thông báo', icon: '📢', reach: 1 },
    gossip: { name: 'Tin hóng hớt', icon: '🍿', reach: 1 },
    fansite: { name: 'Ảnh fansite', icon: '📸', reach: 1 },
  });
  D.LANG_CLASS_DAYS = 60;          // một khóa học ~2 tháng
  D.LANG_CLASS_SESSIONS = 170;     // số buổi cần để lên một bậc
  D.LANG_CLASS_CHOICES = ['Tiếng Việt', 'Tiếng Anh', 'Tiếng Hàn', 'Tiếng Nhật', 'Tiếng Trung', 'Tiếng Thái'];
  D.BARRIER_MAX_PTS = 199;         // không chung ngôn ngữ: tối đa 2 tim

  /* =====================================================================
     CÔNG TY ĐỐI THỦ
     ===================================================================== */
  D.RIVAL_START = ['Ánh Dương Entertainment', 'Tia Chớp Studio'];
  D.RIVAL_NAMED = ['Mây Trắng Media', 'Sóng Nhạc Records', 'Gió Mới Agency', 'Đất Đỏ Entertainment'];
  D.RIVAL_PREFIX = ['Hồng Hạc', 'Bạch Kim', 'Sao Băng', 'Thiên Hà', 'Hải Đăng', 'Ngọc Trai', 'Phượng Vỹ', 'Bình Minh', 'Cầu Vồng', 'Lam Ngọc', 'Kim Ô', 'Trúc Xanh', 'Vầng Trăng', 'Hướng Dương'];
  D.RIVAL_SUFFIX = ['Entertainment', 'Media', 'Music', 'Agency', 'Studio', 'Records', 'Star'];
  D.RIVAL_COLORS = ['#FFB38A', '#8FD3FF', '#B79CF0', '#7ED6A5', '#FFC93D', '#FF9DB0', '#A9D6FF', '#F59AB8', '#9C86E0', '#5FB878', '#E5505A', '#3E4A78'];
  D.RIVAL_MAX = 10;
  D.RIVAL_CAP = [2, 5, 8, 11, 15]; // sức chứa nghệ sĩ theo cấp

  /* Bài đăng của tài khoản công ty đối thủ: {agency} {artist} */
  D.AGENCY_POSTS = [
    '📢 {agency} chào đón thành viên mới: {artist}! Mong mọi người ủng hộ 🌱',
    'Cảm ơn mọi người đã luôn yêu thương các nghệ sĩ nhà {agency} 💛',
    'Lịch trình tuần này của {artist} đã được cập nhật, mọi người theo dõi nhé!',
    '🎉 Chúc mừng {artist} vừa hoàn thành dự án mới!',
    'Hậu trường buổi tập hôm nay của {artist}. Ai cũng chăm hết nấc 💪',
    '{agency} xin thông báo: buổi fansign của {artist} đã kín chỗ. Cảm ơn mọi người!',
    'Đếm ngược tới sản phẩm mới của {artist} ⏳',
    'Một ngày bình thường ở {agency}: hát, nhảy và… ăn vặt 🍜',
    '{agency} tuyển thực tập sinh mùa mới! Bạn có dám thử sức? ✨',
    'Chúc mừng sinh nhật {artist}! 🎂 Cảm ơn vì đã luôn cố gắng.',
    'Cảnh báo: các tài khoản giả mạo {artist}. Fan cẩn thận nhé ⚠️',
    '{artist} gửi lời cảm ơn tới fan đã tặng xe cà phê tiếp sức ☕',
    'Mời mọi người đón xem {artist} trên sóng truyền hình tối nay 📺',
    'Hôm nay {agency} kỷ niệm thêm một năm thành lập. Cảm ơn vì đã đồng hành!',
    'Bộ ảnh mới của {artist} đây, nhìn là mê luôn 📸',
  ];

  /* Bình luận của nghệ sĩ công ty khác dưới bài của nghệ sĩ mình */
  D.PEER_COMMENTS = {
    friendly: ['Đẹp quá đi {name} ơi 😍', 'Khi nào rảnh đi ăn với mình nha!', 'Cố lên bạn ơi, mình luôn ủng hộ!', 'Hôm trước gặp ở trường quay vui ghê 😆', 'Ủa sao dễ thương vậy trời', 'Hẹn gặp ở lễ trao giải nha 🏆'],
    neutral: ['Chúc mừng nha 👏', 'Chúc bạn có nhiều sức khỏe', 'Hay quá!', 'Ủng hộ ủng hộ'],
    cold: ['Cũng được ha', '…', 'Chúc may mắn lần sau', 'Ừm'],
  };

  /* =====================================================================
     SCANDAL & KHỦNG HOẢNG TRUYỀN THÔNG
     {name}: nghệ sĩ · {other}: người liên quan · {agency}: công ty đối thủ · {company}: công ty mình
     ===================================================================== */
  D.SCANDALS = {
    dating: {
      name: 'Lộ ảnh hẹn hò', sev: 2, truth: true,
      titles: ['Độc quyền: {name} bị bắt gặp hẹn hò cùng {other}', 'Lộ loạt ảnh {name} tay trong tay với {other} lúc nửa đêm', 'Rộ tin {name} đang yêu {other}, fan sốc nặng'],
      bodies: ['Những bức ảnh được cho là chụp tại một quán cà phê vắng khách.', 'Hai người được cho là đã qua lại vài tháng nay.', 'Fan chia làm hai phe: chúc phúc và thất vọng.'],
    },
    surgery: {
      name: 'Nghi vấn phẫu thuật thẩm mỹ', sev: 1, truth: null,
      titles: ['Ảnh cũ của {name} bị đào lại, dân mạng nghi "dao kéo"', '{name} bị nghi chỉnh sửa gương mặt quá nhiều', 'So sánh trước và sau: {name} khác lạ đến khó nhận ra'],
      bodies: ['Nhiều người cho rằng gương mặt thay đổi rõ rệt so với lúc mới vào nghề.', 'Bức ảnh so sánh được chia sẻ chóng mặt trên Phở bò.', 'Công ty chưa đưa ra phản hồi chính thức.'],
    },
    slip: {
      name: 'Lỡ lời trên mạng xã hội', sev: 1, truth: true,
      titles: ['{name} gây tranh cãi vì phát ngôn trên livestream', 'Bình luận "vô tư" của {name} khiến cư dân mạng nổi giận', '{name} vạ miệng, xóa bài cũng không kịp'],
      bodies: ['Câu nói đùa bị cắt ra khỏi ngữ cảnh và lan rộng.', 'Nhiều fan cho rằng thần tượng cần cẩn trọng hơn khi lên mạng.', 'Ảnh chụp màn hình vẫn được lưu lại khắp nơi.'],
    },
    multifilm: {
      name: 'Chạy show nhận nhiều phim', sev: 1, truth: true,
      titles: ['{name} bị chỉ trích vì "chạy show" quay nhiều phim cùng lúc', 'Đoàn phim than phiền {name} vắng mặt liên tục', 'Khán giả lo {name} "ôm đồm" quá nhiều dự án'],
      bodies: ['Lịch quay dày đặc khiến chất lượng diễn xuất bị nghi ngờ.', 'Nhiều người cho rằng công ty đang vắt kiệt nghệ sĩ.', 'Một số fan kêu gọi công ty giảm lịch trình.'],
    },
    discord: {
      name: 'Bất hòa nội bộ', sev: 2, truth: true,
      titles: ['Rộ tin {name} và {other} "cơm không lành canh không ngọt"', 'Clip {name} lơ {other} trên sân khấu gây bão', 'Bất hòa trong ký túc xá: {name} và {other} không nhìn mặt nhau?'],
      bodies: ['Một nhân viên giấu tên tiết lộ hai người thường xuyên căng thẳng.', 'Fan soi từng khoảnh khắc trên sân khấu để tìm bằng chứng.', 'Không khí trong nhóm được cho là rất ngột ngạt.'],
    },
    smear: {
      name: 'Bị bôi nhọ có chủ đích', sev: 2, truth: false,
      titles: ['Tin đồn thất thiệt về {name} lan khắp mạng xã hội', '{name} bị tố "thái độ lồi lõm" với nhân viên', 'Nghi vấn {agency} đứng sau chiến dịch bôi nhọ {name}'],
      bodies: ['Hàng loạt tài khoản lạ đồng loạt đăng cùng một nội dung.', 'Câu chuyện được kể rất chi tiết nhưng không có bằng chứng.', 'Fan nghi ngờ có bàn tay của đối thủ cạnh tranh.'],
    },
    attitude: {
      name: 'Thái độ với người hâm mộ', sev: 1, truth: null,
      titles: ['{name} bị tố lạnh lùng với fan ở sân bay', 'Clip {name} không ký tặng fan gây tranh cãi', 'Fan buồn vì {name} "làm ngơ" khi được chào'],
      bodies: ['Đoạn clip ngắn chỉ vài giây nhưng khiến nhiều người hụt hẫng.', 'Có người cho rằng nghệ sĩ chỉ đang quá mệt.', 'Công ty quản lý được yêu cầu lên tiếng.'],
    },
  };
  D.SCANDAL_KEYS = Object.keys(D.SCANDALS);

  /* Phương án xử lý: eff = tỉ lệ thành công khi tin đồn [đúng, sai] */
  D.PR_OPTIONS = [
    { key: 'clarify', icon: '📝', name: 'Đăng bài đính chính trên Phở bò', cost: 0, eff: [0.2, 0.75], desc: 'Hiệu quả khi tin đồn sai, phản tác dụng nếu là thật.' },
    { key: 'buypr', icon: '📰', name: 'Mua bài PR', cost: 25000000, perSev: true, eff: [0.55, 0.6], desc: 'Tốn tiền, đẩy tin tốt lên trên. Có thể bị lật tẩy.' },
    { key: 'apologize', icon: '🙇', name: 'Xin lỗi công khai', cost: 0, eff: [0.7, 0.35], desc: 'Hợp khi nghệ sĩ có lỗi thật. Nếu là tin sai thì như nhận vơ.' },
    { key: 'sue', icon: '⚖️', name: 'Kiện người tung tin', cost: 60000000, eff: [0.15, 0.85], desc: 'Rất mạnh với tin bịa đặt, rất tệ nếu tin là thật.' },
    { key: 'silent', icon: '🤐', name: 'Im lặng chờ qua', cost: 0, eff: [0.3, 0.3], desc: 'Không tốn gì nhưng tin đồn kéo dài lâu hơn.' },
  ];
  D.OWNED_CREDIBILITY = 0.15; // sở hữu trụ sở: báo chí tin lời công ty hơn

  D.PR_RESULT = {
    ok: ['{company} lên tiếng, dư luận về {name} dần lắng xuống', 'Phản hồi khéo léo giúp {name} lấy lại thiện cảm', 'Fan thở phào sau thông báo chính thức về {name}'],
    fail: ['Phản hồi của {company} khiến dư luận về {name} càng dậy sóng', 'Cư dân mạng không tin lời giải thích về {name}', 'Khủng hoảng của {name} chưa có dấu hiệu hạ nhiệt'],
  };

  /* Trang hóng hớt trên Phở bò */
  D.HONGBIEN = {
    name: 'Hóng Biến Showbiz',
    scandal: ['🍿 BIẾN CĂNG: {title}. Mọi người nghĩ sao?', '🔥 Hóng ngay! {title}', '👀 Có ai biết thêm gì không? {title}', '😱 Drama mới nóng hổi: {title}'],
    barred: ['👀 Họp báo phim "{film}" vắng mặt {name}. Đoàn phim đang giấu gì?', '🍿 {name} bị "gạch tên" khỏi họp báo "{film}"? Fan lo lắng', '🔥 Không thấy {name} ở họp báo "{film}", dân mạng đặt dấu hỏi lớn'],
    resolved: ['🕊️ Vụ của {name} đã có kết luận, mọi người bình tĩnh nha', '📌 Cập nhật: {company} chính thức lên tiếng về {name}'],
  };
  D.FANSITE = {
    name: 'Fansite Ánh Trăng',
    preview: ['📸 Preview họp báo "{film}": {name} hôm nay đẹp xuất sắc!', '📸 {name} tại họp báo "{film}". Ảnh full sẽ lên sau nha!', '📸 Khoảnh khắc {name} cười tít mắt ở họp báo "{film}" 🥹'],
  };

  D.DEFEND_COMMENTS = [
    '{fandom} luôn tin {name}!', 'Chưa có bằng chứng thì đừng phán xét', 'Đọc kỹ rồi hẵng bình luận mọi người ơi', 'Ai tung tin này vậy, báo cáo liền',
    'Mình theo {name} lâu rồi, không tin chuyện này đâu', 'Đừng để vài tấm ảnh làm mất đi công sức của người ta', '{fandom} ơi, bình tĩnh và cùng chờ công ty lên tiếng',
    'Ai cũng có lúc sai, quan trọng là sửa', 'Thương {name} nhiều hơn hôm qua', 'Mấy tài khoản mới lập ăn nói kỳ ghê',
  ];
  D.ATTACK_COMMENTS = [
    'Thất vọng thật sự', 'Hết thương rồi', 'Tưởng thế nào', 'Unfollow thôi', 'Công ty định im lặng tới bao giờ?',
    'Hình tượng sụp đổ hết rồi', 'Sao lúc trước diễn giỏi vậy', 'Fan cuồng bênh kiểu gì cũng không nổi', 'Cho xin lời giải thích', 'Từ nay không ủng hộ nữa',
  ];

  /* =====================================================================
     THOẠI CHUNG PHÒNG TẬP: [câu của A, câu đáp của B]
     {a} {b}: tên · {like}: món A thích
     ===================================================================== */
  D.ROOM_TALK = {
    vocal: [
      ['Đoạn điệp khúc này cao quá, mình hụt hơi hoài.', 'Thử lấy hơi bụng sâu hơn xem, mình cũng mới sửa được tuần trước.'],
      ['Nghe thử mình ngân đoạn này coi có phô không?', 'Ổn mà, chỉ cần nhỏ lại xíu ở cuối câu.'],
      ['Uống nước ấm chưa? Hôm nay phòng lạnh lắm.', 'Uống rồi, cảm ơn nha. Cổ họng dễ chịu hẳn.'],
      ['Cái micro này hay rè, cậu để ý giùm mình.', 'Để mình chỉnh lại dây, chắc lỏng rồi.'],
      ['Thầy bảo mình hát thiếu cảm xúc…', 'Thử nghĩ tới ai đó cậu thương khi hát xem.'],
      ['Mình bè giọng thấp, cậu giữ giọng chính nha.', 'Ok, đếm nhịp một, hai, ba nè!'],
      ['Hôm nay giọng mình khàn quá trời.', 'Nghỉ chút đi, để mình tập đoạn của mình trước.'],
      ['Luyến láy đoạn này kiểu gì cho mượt vậy?', 'Đi chậm từng nốt trước, nhuần rồi mới tăng tốc.'],
      ['Ước gì mình có giọng nội lực như cậu.', 'Nói gì kỳ vậy, giọng cậu ấm mới là hiếm đó.'],
      ['Hát song ca thử một lần không?', 'Chơi luôn! Lấy bài hôm qua nha.'],
      ['Thu âm lại nghe cứ thấy giọng mình lạ lạ.', 'Ai nghe giọng mình cũng thấy vậy hết, đừng lo.'],
      ['Mình tập hít thở 10 phút rồi mới hát nha.', 'Cho mình tập chung với.'],
    ],
    dance: [
      ['Chân mình mỏi rã rời luôn rồi…', 'Mình cũng vậy, mà còn đúng một lượt nữa thôi!'],
      ['Đoạn xoay người này mình toàn trễ nửa nhịp.', 'Nhìn gương đếm theo mình nè: năm, sáu, bảy, tám!'],
      ['Áo ướt hết rồi, chắc phải thay cái khác.', 'Trong túi mình còn một cái, lấy mặc đi.'],
      ['Hồi nãy mình đạp trúng chân cậu, xin lỗi nha!', 'Không sao, cậu nhẹ như bông à.'],
      ['Mình nghĩ ra một động tác mới, xem thử không?', 'Ngầu đó! Thêm vào đoạn bridge luôn đi.'],
      ['Gương này phản chiếu thấy mình béo ghê.', 'Gương cong đó, đừng tin nó.'],
      ['Bật nhạc to lên chút được không?', 'Ok, quẩy lên nào!'],
      ['Đầu gối mình kêu răng rắc rồi.', 'Khởi động kỹ hơn nha, bị chấn thương là mệt lắm.'],
      ['Đội hình đổi vị trí ở đây đúng không?', 'Đúng rồi, cậu sang trái, mình lên giữa.'],
      ['Mình muốn nằm luôn ra sàn quá…', 'Nằm năm giây thôi rồi dậy tập tiếp nha.'],
      ['Tập xong ăn gì đây?', 'Ăn gì cũng được, miễn là ăn liền!'],
      ['Cậu nhảy đẹp quá, mình nhìn mà mê.', 'Do tập nhiều thôi, cậu tập thêm là được.'],
    ],
    acting: [
      ['Mình đọc thoại đoạn chia tay mà không khóc nổi.', 'Nhớ lại lần cậu xa nhà lần đầu thử xem.'],
      ['Cậu đóng vai người yêu mình nha, đọc thử cảnh này.', 'Trời ơi ngại quá… thôi được, bắt đầu!'],
      ['Biểu cảm này nhìn có giả trân không?', 'Hơi gượng xíu, thả lỏng vai ra là được.'],
      ['Mình quên thoại ở câu thứ ba hoài.', 'Gạch chân từ khóa trong kịch bản, dễ nhớ hơn.'],
      ['Thử đổi vai cho nhau đi, mình làm phản diện.', 'Cậu làm phản diện chắc không ai sợ đâu 😂'],
      ['Ánh mắt phải có chuyện để kể, thầy nói vậy.', 'Vậy nhìn mình đi, kể chuyện gì đó coi.'],
      ['Cảnh cãi nhau này mình sợ lỡ to tiếng thật.', 'Không sao, diễn thôi mà, mình không giận đâu.'],
      ['Ước gì được thử vai phim cổ trang.', 'Cậu mặc áo dài cổ chắc hợp lắm.'],
      ['Mình tập khóc mà toàn bật cười.', 'Haha, cảnh hài thì cậu được đó!'],
      ['Diễn trước gương thấy kỳ kỳ ghê.', 'Quay video lại xem, sửa được nhiều lắm.'],
    ],
    improv: [
      ['Chủ đề hôm nay: "Đi lạc ở chợ đêm". Cậu bắt đầu đi.', 'Ủa bà ơi, chỗ này bán trà sữa ở đâu vậy?'],
      ['Giả sử mình là MC, cậu là khách mời nhé.', 'Dạ chào anh, em hồi hộp quá trời luôn!'],
      ['Mình bí ý tưởng rồi…', 'Cứ nói đại câu đầu tiên trong đầu đi.'],
      ['Phỏng vấn thử: bạn sợ nhất điều gì?', 'Sợ nhất là… bị hỏi câu này trên sóng trực tiếp.'],
      ['Bảng trắng ghi "kể chuyện cười". Cứu với!', 'Có con mèo đi học… thôi để mình nghĩ lại.'],
      ['Diễn cảnh bán hàng online đi, ra đơn liền!', 'Chốt đơn nha cả nhà, còn đúng ba cái cuối!'],
      ['Nếu fan hỏi chuyện yêu đương thì trả lời sao?', 'Cười thật tươi rồi nói "em đang yêu sân khấu".'],
      ['Mình nói nhanh quá, khán giả nghe không kịp.', 'Thở một nhịp rồi nói tiếp, nghe chắc hơn.'],
      ['Thử nói về {like} trong một phút xem.', 'Dễ ợt! Để mình kể cho nghe nè.'],
      ['Cậu ứng biến lanh ghê, học ở đâu vậy?', 'Học từ mấy lần lỡ lời đó, quê lắm.'],
    ],
    lounge: [
      ['Ai ăn hết gói bánh của mình rồi?!', 'Không phải mình… à mà hình như là mình 😅'],
      ['Nằm sofa này ngủ ngon ghê.', 'Suỵt, ngủ thêm mười phút đi, mình canh cho.'],
      ['Tối nay xem phim gì đây?', 'Phim kinh dị đi! Mà cậu đừng hét to nha.'],
      ['Thèm {like} quá trời.', 'Gọi giao hàng đi, mình góp tiền với!'],
      ['Tủ lạnh còn sữa chua không?', 'Còn hai hộp, chia đôi nha.'],
      ['Mệt ghê, nhưng ngồi đây với cậu cũng vui.', 'Ừ, mai tập tiếp nha, giờ cứ nghỉ đã.'],
      ['Cái remote đâu rồi?', 'Ngay dưới mông cậu đó 😂'],
      ['Hôm nay cậu nói chuyện với mẹ chưa?', 'Rồi, mẹ dặn ăn nhiều rau. Cậu nhớ ăn nữa.'],
      ['Lâu lắm rồi mới được ngồi không như vầy.', 'Tận hưởng đi, mai lại bận rộn rồi.'],
      ['Chơi bài không? Ai thua đi mua trà sữa.', 'Chơi! Hôm nay mình đỏ lắm.'],
      ['Cậu có thấy dạo này mình mập lên không?', 'Không đâu, nhìn cậu khỏe hơn thì có.'],
      ['Mình nhớ nhà ghê…', 'Cuối tuần gọi video về cho đỡ nhớ nha. Có mình ở đây mà.'],
    ],
  };
  D.TALK_TIRED = [
    ['Mình hết pin rồi…', 'Mình cũng vậy. Ráng thêm chút nữa thôi.'],
    ['Cho mình mượn vai dựa chút.', 'Dựa đi, mình cũng sắp gục rồi.'],
    ['Mắt mình díp lại luôn rồi.', 'Uống ngụm nước lạnh cho tỉnh nè.'],
    ['Nếu ngất ở đây thì nhớ gọi xe cứu thương nha…', 'Đừng nói gở! Nghỉ một chút đi.'],
  ];
  D.TALK_CLOSE = [
    ['Có cậu ở đây, tập mệt mấy cũng thấy vui.', 'Mình cũng vậy. Mai mốt mình cùng ra mắt nha.'],
    ['Mình mua thêm một phần {like} cho cậu nè.', 'Trời ơi, thương cậu nhất!'],
    ['Nếu có ngày mình nổi tiếng, cậu vẫn chơi với mình chứ?', 'Hỏi gì kỳ vậy, chắc chắn rồi!'],
    ['Cậu là người mình tin nhất ở công ty đó.', 'Mình cũng vậy. Có gì cứ kể mình nghe.'],
    ['Hôm nay cậu tập tiến bộ lắm luôn.', 'Nhờ cậu chỉ đó, cảm ơn nha.'],
  ];
  D.TALK_DATING = [
    ['…Tối nay đi dạo chút không?', 'Suỵt, nhỏ thôi! Ừ… 9 giờ nha.'],
    ['Cậu ăn sáng chưa? Mình để phần trên bàn.', 'Ăn rồi… cảm ơn. Đừng để ai thấy nha.'],
    ['Nhìn gì mà cười hoài vậy?', 'Đâu có, đâu có gì đâu…'],
    ['Nhớ đeo khẩu trang khi ra ngoài đó.', 'Biết rồi, cậu cũng vậy.'],
  ];
  D.TALK_DISLIKE = [
    ['Cậu đứng lệch đội hình rồi đó.', 'Lo phần của cậu trước đi.'],
    ['Nhạc to quá, vặn nhỏ lại được không?', 'Phòng này đâu phải của riêng cậu.'],
    ['Lại ăn đồ của mình nữa hả?', 'Có ghi tên đâu mà biết của ai.'],
    ['…', '…'],
    ['Cậu tập kiểu đó thầy chê là đúng.', 'Ít ra mình không đi mách lẻo.'],
  ];
  D.TALK_SHY = [
    ['…Chào cậu.', 'À… chào. Hôm nay trời đẹp ha.'],
    ['Mình ngồi đây được không?', 'Ừ, được chứ.'],
    ['Cậu… tập xong chưa?', 'Sắp rồi. Cậu cứ dùng phòng trước nha.'],
  ];
  /* Không chung ngôn ngữ: giao tiếp bằng cử chỉ, câu ngắn bập bẹ */
  D.TALK_BARRIER = [
    ['Ừm… hello? Ăn… cơm chưa?', '(cười, gật đầu lia lịa) Yes! Ngon!'],
    ['(chỉ vào chai nước) Nước… cho cậu.', '(chắp tay cảm ơn) Cảm… ơn!'],
    ['Dance… đây… (làm động tác)', '(vỗ tay) Đẹp! Good, good!'],
    ['(giơ ngón cái) Giỏi!', '(cười ngượng, giơ ngón cái lại) Giỏi… cậu!'],
    ['Cái này… tiếng Việt… gọi là gì?', '(mở điện thoại dịch) À… "trà sữa"!'],
    ['(chỉ đồng hồ) Ăn trưa?', '(gật đầu) Ok! Đi!'],
    ['Mệt… quá…', '(đưa khăn) Đây, đây!'],
    ['Hát… cùng không?', '(cười tươi) Hát! La la la~'],
  ];

  /* =====================================================================
     THOẠI THEO MBTI (nhóm tính khí) & TÍNH CÁCH – sếp
     ===================================================================== */
  D.MBTI_GROUP = (m) => (m[1] === 'N' ? (m[2] === 'T' ? 'NT' : 'NF') : m[3] === 'J' ? 'SJ' : 'SP');
  D.MBTI_TALK = {
    NT: ['Sếp ơi, em có ý tưởng cải thiện lịch tập cho hiệu quả hơn nè.', 'Em vừa phân tích video sân khấu của tiền bối, học được nhiều lắm sếp.', 'Em nghĩ mình nên đầu tư vào kỹ năng dài hạn, sếp thấy sao?', 'Em đặt mục tiêu tháng này tăng 5 điểm thanh nhạc. Em sẽ làm được.', 'Thị trường đang chuộng concept nào vậy sếp? Em muốn chuẩn bị trước.'],
    NF: ['Sếp ơi, em mong một ngày bài hát của mình chữa lành được cho ai đó.', 'Hôm nay em đọc thư fan mà khóc luôn, sếp ạ.', 'Em thấy may mắn khi được làm điều mình thích bên cạnh sếp.', 'Em viết vài câu nhật ký về ước mơ, sếp muốn nghe không?', 'Mọi người trong công ty như gia đình thứ hai của em vậy.'],
    SJ: ['Em đã chuẩn bị đồ tập cho ngày mai rồi sếp.', 'Em ghi lịch tập vào sổ đầy đủ rồi ạ, không sót buổi nào.', 'Sếp giao việc gì em cũng sẽ làm đến nơi đến chốn.', 'Em dậy đúng 6 giờ mỗi sáng, thói quen từ nhỏ rồi sếp.', 'Em thấy kỷ luật là thứ quan trọng nhất của người làm nghề.'],
    SP: ['Sếp ơi, cuối tuần cho tụi em đi chơi một bữa được không?', 'Em vừa nghĩ ra một điệu nhảy mới, quẩy thử liền nha sếp!', 'Tập hoài chán quá, mình thử cái gì mới đi sếp!', 'Em thích lên sân khấu hơn ngồi học lý thuyết sếp ạ.', 'Hôm qua em đi ăn một quán ngon lắm, lần sau dẫn sếp đi.'],
  };
  D.PERSONA_TALK = {
    'Hài hước': ['Sếp biết vì sao con cá không biết hát không? Vì nó toàn... lặn tiếng! Haha.', 'Em mà không làm ca sĩ chắc đi diễn hài quá sếp.'],
    'Nhút nhát': ['Dạ… em… em vẫn ổn ạ.', 'Em hơi ngại nói trước đám đông, nhưng em đang tập sếp ạ.'],
    'Nóng tính': ['Em xin lỗi vụ hôm qua, em hơi nóng sếp ạ.', 'Ai làm sai đội hình là em khó chịu lắm sếp ơi.'],
    'Tham vọng': ['Em muốn đứng đầu bảng xếp hạng trước 25 tuổi, sếp ạ.', 'Lịch tập dày thêm cũng được, em chịu được hết!'],
    'Mơ mộng': ['Đêm qua em mơ mình hát trên mặt trăng đó sếp.', 'Nhìn mây trôi em lại nghĩ ra giai điệu mới.'],
    'Cầu toàn': ['Động tác đó em chưa vừa ý, em muốn tập lại thêm.', 'Một nốt sai thôi là em ngủ không yên sếp ạ.'],
    'Hơi lười': ['Hôm nay mình tập nhẹ thôi được không sếp…', 'Năm phút nữa em dậy tập liền, thiệt đó!'],
    'Tình cảm': ['Sếp nhớ giữ sức khỏe nha, em thấy sếp làm việc khuya hoài.', 'Em mua cho sếp hộp bánh nè, nhỏ thôi nhưng tấm lòng to.'],
  };

  /* =====================================================================
     NPC: Nhân sự & Trưởng phòng Quản lý thực tập sinh (sếp = "sếp + tên")
     ===================================================================== */
  D.NPC_TEXT = {
    contractNotice: [
      'Báo cáo sếp: hợp đồng của <b>{name}</b> sẽ hết hạn vào <b>{date}</b>, còn khoảng 3 tháng nữa. Sếp muốn gia hạn hay để bạn ấy tự do ạ?',
      'Sếp ơi, còn 3 tháng nữa là hợp đồng của <b>{name}</b> hết hiệu lực ({date}). Mình cần quyết sớm để bạn ấy yên tâm làm việc.',
    ],
    traineeEval: [
      'Sếp, em vừa xem bảng đánh giá: <b>{name}</b> đã tập {months} tháng nhưng chỉ số gần như không tăng. Sếp muốn giữ lại hay cho bạn ấy thôi việc ạ?',
      'Báo cáo sếp: 3 tháng qua <b>{name}</b> không có tiến bộ nào đáng kể. Phòng Nhân sự cần sếp quyết định.',
    ],
    dating: [
      'Sếp ơi, em phải báo gấp: thực tập sinh <b>{name}</b> bị phát hiện đang hẹn hò với <b>{other}</b>. Sếp muốn xử lý thế nào ạ?',
      'Em xin lỗi làm phiền sếp, nhưng em vừa bắt gặp <b>{name}</b> và <b>{other}</b> đi chơi riêng sau giờ tập. Hai bạn đang yêu nhau ạ.',
    ],
    quit: [
      'Sếp ơi, <b>{name}</b> đã thực tập {months} tháng mà chưa được ra mắt, bạn ấy xin gặp sếp để nói chuyện nghỉ việc ạ.',
      'Em báo sếp: <b>{name}</b> đang rất nản vì chờ ra mắt quá lâu. Bạn ấy muốn rời công ty.',
    ],
    terminate: [
      'Báo cáo khẩn sếp: <b>{name}</b> vừa gửi đơn yêu cầu chấm dứt hợp đồng trước hạn. Lý do: {reasons}.',
      'Sếp ơi, <b>{name}</b> không còn muốn làm việc với công ty nữa ({reasons}). Mình cần quyết định ngay ạ.',
    ],
    predebut: [
      'Chào sếp! Em lo chuyện thực tập sinh: lịch tập, tiến độ và các dự án tiền ra mắt. Bạn nào đã công khai thì có thể tham gia dự án để có thêm fan trước khi ra mắt.',
    ],
  };
  D.ARTIST_PLEA = {
    quit: ['Sếp ơi, em chờ lâu quá rồi… em không biết mình còn cơ hội không nữa.', 'Em xin lỗi sếp, nhưng em nghĩ mình nên tìm con đường khác.', 'Bạn bè em ra mắt hết rồi, còn em vẫn ở đây… em mệt lắm sếp.'],
    terminate: ['Sếp, em thật sự kiệt sức rồi. Em muốn dừng lại.', 'Em đã cố gắng rất nhiều nhưng em không thấy mình được quan tâm, sếp ạ.', 'Em nghĩ đã đến lúc em phải đi, mong sếp hiểu cho em.'],
    stay: ['Được rồi sếp… em sẽ tin sếp thêm một lần nữa.', 'Cảm ơn sếp đã giữ em lại. Em sẽ cố gắng hơn.', 'Nghe sếp nói vậy em thấy nhẹ lòng hơn rồi.'],
    leave: ['Em cảm ơn sếp vì tất cả. Hẹn gặp lại ở đâu đó nha.', 'Em xin lỗi… em đã quyết rồi sếp.', 'Dù sao em cũng biết ơn những ngày ở đây lắm.'],
  };
  D.DISSATISFY = {
    overwork: 'làm việc quá sức',
    nomanager: 'không có quản lý riêng',
    dating: 'bị cấm hẹn hò',
    mood: 'tinh thần sa sút',
    idle: 'không được giao việc',
    pay: 'ăn chia không thỏa đáng',
  };

  /* =====================================================================
     DỰ ÁN TIỀN RA MẮT (Trưởng phòng Quản lý thực tập sinh)
     ===================================================================== */
  D.PREDEBUT = [
    { key: 'busking', name: 'Hát đường phố cuối tuần', days: 1, cost: 1500000, fans: [60, 240], stat: 'vocal', desc: 'Đàn hát ở phố đi bộ, người qua đường quay clip.' },
    { key: 'cover', name: 'Video cover vũ đạo', days: 1, cost: 3000000, fans: [80, 300], stat: 'dance', desc: 'Quay một bản cover nhảy đăng lên Phở bò.' },
    { key: 'profile', name: 'Bộ ảnh hồ sơ chính thức', days: 1, cost: 5000000, fans: [50, 220], stat: 'visual', desc: 'Chụp bộ ảnh giới thiệu với ê-kíp chuyên nghiệp.' },
    { key: 'vlog', name: 'Series vlog "Một ngày thực tập sinh"', days: 3, cost: 8000000, fans: [200, 700], stat: 'improv', desc: 'Ba tập vlog ghi lại đời sống thực tập.' },
    { key: 'reality', name: 'Show thực tế "Trước giờ ra mắt"', days: 7, cost: 25000000, fans: [600, 2200], stat: 'improv', desc: 'Một tuần ghi hình thử thách, phát sóng trên mạng.' },
  ];
  D.TRAINEE_PATIENCE_DAYS = 240;  // sau ~8 tháng chưa ra mắt bắt đầu nản
  D.TRAINEE_EVAL_DAYS = 90;       // đánh giá tiến độ mỗi 3 tháng
  D.CONTRACT_NOTICE_DAYS = 90;    // báo trước khi hết hạn hợp đồng
  D.FIRE_SEVERANCE_MONTHS = 6;    // cho nghệ sĩ có hợp đồng thôi việc: bồi thường 6 tháng trợ cấp
})();
