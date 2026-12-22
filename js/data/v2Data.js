/* Dữ liệu phiên bản 2: văn phòng 5 cấp, đối tác bên ngoài, nhân sự, ký túc xá,
   âm nhạc, biểu diễn, diễn xuất, fandom, báo chí. */
(function () {
  const D = window.G.D;

  /* ---- Bất động sản: 5 cấp, thuê hoặc mua đứt ---- */
  D.OFFICES = [
    { level: 1, name: 'Tầng hầm chật chội', rent: 8000000, capacity: 2, buyName: 'Mua lại tầng hầm', price: 900000000, desc: 'Ẩm thấp nhưng ấm cúng, đủ chỗ cho 2 thực tập sinh.' },
    { level: 2, name: 'Văn phòng tầng trệt', rent: 22000000, capacity: 5, buyName: 'Nhà phố 4 tầng', price: 3200000000, desc: 'Mặt tiền sáng sủa, phòng tập rộng gấp đôi.' },
    { level: 3, name: 'Tòa văn phòng nhỏ', rent: 45000000, capacity: 8, buyName: 'Tòa nhà 6 tầng', price: 6500000000, desc: 'Có phòng thu riêng và sảnh đón khách.' },
    { level: 4, name: 'Trụ sở 9 tầng', rent: 85000000, capacity: 11, buyName: 'Trụ sở 9 tầng sở hữu riêng', price: 12000000000, desc: 'Phòng tập chuẩn quốc tế, studio quay MV.' },
    { level: 5, name: 'Tháp giải trí', rent: 140000000, capacity: 15, buyName: 'Tháp giải trí sở hữu riêng', price: 22000000000, desc: 'Biểu tượng của làng giải trí, sức chứa tối đa.' },
  ];
  D.MOVE_FEE_MONTHS = 1; // chuyển tới nơi thuê mới: đặt cọc 1 tháng tiền thuê
  D.MANAGER_MIN_LEVEL = 3;

  /* ---- Ký túc xá ---- */
  D.DORMS = [
    { level: 1, name: 'Phòng trọ tập thể', rooms: 2, beds: 4, bonus: 0, upkeep: 3000000, cost: 0, desc: 'Hai phòng chật, nằm sát nhau.' },
    { level: 2, name: 'Ký túc xá tiêu chuẩn', rooms: 4, beds: 3, bonus: 5, upkeep: 8000000, cost: 150000000, desc: 'Giường tầng mới, có máy lạnh.' },
    { level: 3, name: 'Căn hộ dịch vụ', rooms: 8, beds: 2, bonus: 10, upkeep: 18000000, cost: 450000000, desc: 'Phòng đôi, có người dọn dẹp mỗi ngày.' },
    { level: 4, name: 'Biệt thự nghệ sĩ', rooms: 16, beds: 1, bonus: 15, upkeep: 35000000, cost: 1200000000, desc: 'Phòng riêng, phòng gym và bếp dinh dưỡng.' },
  ];
  D.NO_DORM_PENALTY = 5; // ở ngoài: hồi thể lực ít hơn

  /* ---- Nhân sự ---- */
  D.TRAINER_TIERS = [
    { key: 1, label: 'Tập sự', salary: 8000000, boost: 0.15 },
    { key: 2, label: 'Có kinh nghiệm', salary: 15000000, boost: 0.3 },
    { key: 3, label: 'Chuyên gia', salary: 28000000, boost: 0.5 },
  ];
  D.TRAINER_STATS = ['vocal', 'dance', 'acting', 'improv', 'visual'];
  D.TRAINER_SLOTS = 4; // mỗi huấn luyện viên kèm tối đa 4 người mỗi buổi
  D.MANAGER_SALARY = [14000000, 24000000];
  D.MANAGER_SOLO_MAX = 2;

  /* ---- Fan & fandom ---- */
  D.FANDOM_MIN_FANS = 5000;
  D.FANDOM_COST = 15000000;
  D.FANDOM_COLORS = [
    { key: 'pink', name: 'Hồng phấn', hex: '#FF9DB0' },
    { key: 'mint', name: 'Xanh bạc hà', hex: '#7ED6A5' },
    { key: 'sky', name: 'Xanh trời', hex: '#8FD3FF' },
    { key: 'lav', name: 'Tím lavender', hex: '#B79CF0' },
    { key: 'gold', name: 'Vàng nắng', hex: '#FFC93D' },
    { key: 'coral', name: 'Cam san hô', hex: '#FF8A65' },
    { key: 'pearl', name: 'Trắng ngọc trai', hex: '#F1ECE8' },
    { key: 'navy', name: 'Xanh đêm', hex: '#3E4A78' },
  ];
  D.LIGHTSTICKS = [
    { key: 'star', name: 'Ngôi sao' },
    { key: 'heart', name: 'Trái tim' },
    { key: 'moon', name: 'Trăng khuyết' },
    { key: 'orb', name: 'Quả cầu' },
    { key: 'flower', name: 'Bông hoa' },
  ];

  /* ---- Ra ngoài: 3 khu, 12 đối tác ---- */
  D.DISTRICTS = {
    press: { name: 'Phố Báo Chí', desc: 'Tòa soạn báo và tạp chí lớn nhỏ.', color: '#D4ECFF', stat: 'improv' },
    fashion: { name: 'Đại lộ Thời Trang', desc: 'Showroom, studio chụp ảnh và nhà mốt.', color: '#FFD0E0', stat: 'visual' },
    brand: { name: 'Khu Thương Mại', desc: 'Trụ sở các nhãn hàng tiêu dùng.', color: '#FFF1B8', stat: 'acting' },
  };
  D.DISTRICT_KEYS = ['press', 'fashion', 'brand'];

  /* req: rep (danh tiếng), fans, stat: { key: min }. invitedOnly: chỉ nhận lời mời.
     job: { title, days, pay, rep, fans } – pay là thù lao trước ăn chia */
  D.PARTNERS = [
    { id: 'tuoitresang', district: 'press', name: 'Báo Tuổi Trẻ Sáng', tier: 1, req: { rep: 5, fans: 100, stat: { improv: 20 } },
      job: { title: 'Phỏng vấn chân dung', days: 1, pay: 3000000, rep: 2, fans: 120 } },
    { id: 'nhipsong', district: 'press', name: 'Tạp chí Nhịp Sống', tier: 2, req: { rep: 20, fans: 1000, stat: { visual: 35, improv: 30 } },
      job: { title: 'Chụp ảnh nội trang', days: 1, pay: 8000000, rep: 3, fans: 400 } },
    { id: 'guongmatmoi', district: 'press', name: 'Tạp chí Gương Mặt Mới', tier: 3, req: { rep: 40, fans: 5000, stat: { visual: 50 } },
      job: { title: 'Bìa chuyên mục Gương mặt mới', days: 2, pay: 20000000, rep: 5, fans: 1500 } },
    { id: 'anhsao', district: 'press', name: 'Tạp chí Ánh Sao', tier: 4, invitedOnly: true, req: { rep: 70, fans: 30000, stat: { visual: 70 } },
      job: { title: 'Ảnh bìa chính số đặc biệt', days: 2, pay: 80000000, rep: 10, fans: 8000 } },

    { id: 'maytrang', district: 'fashion', name: 'Local Brand Mây Trắng', tier: 1, req: { rep: 10, fans: 300, stat: { visual: 30 } },
      job: { title: 'Chụp lookbook mùa mới', days: 1, pay: 5000000, rep: 2, fans: 200 } },
    { id: 'luaviet', district: 'fashion', name: 'Thời trang Lụa Việt', tier: 2, req: { rep: 30, fans: 3000, stat: { visual: 45, dance: 30 } },
      job: { title: 'Người mẫu show áo dài', days: 2, pay: 15000000, rep: 4, fans: 900 } },
    { id: 'lumiere', district: 'fashion', name: 'Hãng Túi Xách Lumière', tier: 3, req: { rep: 55, fans: 15000, stat: { visual: 60 } },
      job: { title: 'Đại sứ bộ sưu tập mùa thu', days: 3, pay: 50000000, rep: 7, fans: 4000 } },
    { id: 'hauteetoile', district: 'fashion', name: 'Nhà mốt Haute Étoile', tier: 4, invitedOnly: true, req: { rep: 80, fans: 50000, stat: { visual: 78 } },
      job: { title: 'Gương mặt toàn cầu Haute Étoile', days: 5, pay: 180000000, rep: 12, fans: 15000 } },

    { id: 'meou', district: 'brand', name: 'Trà Sữa Mèo Ú', tier: 1, req: { rep: 8, fans: 200, stat: { improv: 25 } },
      job: { title: 'Quay clip quảng cáo mạng', days: 1, pay: 4000000, rep: 2, fans: 250 } },
    { id: 'haovi', district: 'brand', name: 'Mì Gói Hảo Vị', tier: 2, req: { rep: 25, fans: 2000, stat: { acting: 35 } },
      job: { title: 'Đóng quảng cáo truyền hình', days: 2, pay: 14000000, rep: 3, fans: 800 } },
    { id: 'thaomoc', district: 'brand', name: 'Mỹ phẩm Thảo Mộc Xanh', tier: 3, req: { rep: 50, fans: 10000, stat: { visual: 55 } },
      job: { title: 'Đại sứ thương hiệu 6 tháng', days: 3, pay: 45000000, rep: 6, fans: 3500 } },
    { id: 'novatech', district: 'brand', name: 'Điện thoại NovaTech', tier: 4, invitedOnly: true, req: { rep: 75, fans: 40000, stat: { improv: 60, acting: 55 } },
      job: { title: 'Đại sứ ra mắt điện thoại mới', days: 4, pay: 150000000, rep: 10, fans: 12000 } },
  ];
  D.NEGOTIATE = [
    { key: 'low', label: 'Chấp nhận giá thấp', mult: 0.8, chance: 0.97 },
    { key: 'std', label: 'Giá thị trường', mult: 1, chance: 0.8 },
    { key: 'high', label: 'Đòi giá cao', mult: 1.35, chance: 0.45 },
  ];
  D.PARTNER_COOLDOWN = 7; // bị từ chối thì 7 ngày sau mới đàm phán lại
  D.INVITE_CHANCE = 0.06;  // mỗi sáng, cơ hội có lời mời cho mỗi nghệ sĩ đủ điều kiện

  /* ---- Âm nhạc ---- */
  D.ALBUM_TYPES = {
    mini: { name: 'Mini Album', tracks: [4, 6], titles: [1, 2], days: 21, base: 40000000, price: 220000, mult: 1 },
    ep: { name: 'EP', tracks: [3, 5], titles: [1, 2], days: 14, base: 28000000, price: 180000, mult: 0.8 },
    full: { name: 'Full Album', tracks: [10, 12], titles: [1, 3], days: 45, base: 110000000, price: 380000, mult: 1.6 },
    collab: { name: 'Collab', tracks: [1, 1], titles: [1, 1], days: 10, base: 15000000, price: 0, mult: 0.6, partner: true },
    feat: { name: 'Feat', tracks: [1, 1], titles: [1, 1], days: 7, base: 12000000, price: 0, mult: 0.45, guest: true },
    ost: { name: 'OST', tracks: [1, 1], titles: [1, 1], days: 7, base: 10000000, price: 0, mult: 0.5, ost: true },
  };
  D.ALBUM_KEYS = ['mini', 'ep', 'full', 'collab', 'feat', 'ost'];
  D.MV_DAYS = 3;
  D.MV_BASE = 30000000;
  D.CREW_TIERS = [
    { key: 0, label: 'Tân binh', fee: 8000000, skill: 45 },
    { key: 1, label: 'Có tiếng', fee: 25000000, skill: 68 },
    { key: 2, label: 'Hitmaker', fee: 70000000, skill: 88 },
  ];
  D.SELF_COMPOSE_FEE = 2000000;
  D.GUEST_ARTISTS = [
    { name: 'Hoàng Thiên Ca', fee: 60000000, fans: 900000 },
    { name: 'Mây Lam', fee: 35000000, fans: 420000 },
    { name: 'Rapper Đen Đá', fee: 25000000, fans: 260000 },
    { name: 'Lily Trần', fee: 15000000, fans: 120000 },
    { name: 'Nhóm Ngân Hà', fee: 45000000, fans: 600000 },
  ];

  /* ---- Biểu diễn ---- */
  D.SHOW_TYPES = {
    lounge: { name: 'Đêm nhạc acoustic', fans: 300, capacity: 150, ticket: 300000, venue: 8000000, prep: 1, perform: 1, payIn: 0 },
    event: { name: 'Sự kiện khai trương', fans: 1000, capacity: 0, ticket: 0, venue: 0, prep: 0, perform: 1, payIn: 12000000 },
    festival: { name: 'Lễ hội âm nhạc', fans: 5000, capacity: 0, ticket: 0, venue: 0, prep: 2, perform: 1, payIn: 40000000, festival: true },
    fanmeeting: { name: 'Fanmeeting', fans: 2000, capacity: 1000, ticket: 600000, venue: 120000000, prep: 3, perform: 1, payIn: 0 },
    fancon: { name: 'Fancon', fans: 8000, capacity: 3000, ticket: 900000, venue: 450000000, prep: 5, perform: 2, payIn: 0 },
    concert: { name: 'Concert', fans: 20000, capacity: 10000, ticket: 1500000, venue: 2500000000, prep: 7, perform: 2, payIn: 0 },
  };
  D.SHOW_KEYS = ['lounge', 'event', 'festival', 'fanmeeting', 'fancon', 'concert'];
  D.LIGHTSTICK_PRICE = 450000;

  /* ---- Diễn xuất ---- */
  D.ACTING_TYPES = {
    cameo: { name: 'Vai khách mời (Cameo)', minDays: 1, maxDays: 1, pay: [3000000, 12000000], fans: 300 },
    drama: { name: 'Phim truyền hình', episodes: [12, 16, 24], pay: [2000000, 15000000], fans: 2500 }, // thù lao/tập
    film: { name: 'Phim điện ảnh', minDays: 90, maxDays: 1095, pay: [150000000, 1500000000], fans: 6000, cineTour: [7, 14] },
  };
  D.EPISODES_PER_MONTH = 12; // 12 tập = 1 tháng quay
  D.FILM_OVERLAP_OK = 5;     // hai phim trùng lịch quay tối đa 5 ngày thì không sao
  D.MULTI_FILM_REP = 6;      // nhận nhiều phim cùng lúc: mất danh tiếng
  D.ACTING_GENRES = ['tình cảm học đường', 'hài gia đình', 'cổ trang', 'trinh thám', 'hành động', 'kinh dị', 'chữa lành', 'thanh xuân vườn trường'];
  D.ACTING_TITLES = ['Mùa Hạ Năm Ấy', 'Người Thừa Kế Bí Ẩn', 'Ánh Đèn Phố Cũ', 'Hẹn Em Dưới Mưa Sao Băng', 'Bí Mật Tầng 13', 'Gia Đình Là Số Một',
    'Kiếm Khách Phương Nam', 'Lời Nói Dối Ngọt Ngào', 'Chuyến Tàu Cuối Ngày', 'Ngôi Nhà Có Bóng Ma', 'Bếp Nhà Mình', 'Tháng Năm Rực Rỡ',
    'Vùng Đất Gió Hú', 'Cô Nàng Bánh Mì', 'Đội Đặc Nhiệm Sông Hàn', 'Thanh Xuân Không Hối Tiếc'];

  /* ---- Nhóm nhạc ---- */
  D.GROUP_ROLES = ['Main Vocal', 'Lead Vocal', 'Sub Vocal', 'Main Dancer', 'Lead Dancer', 'Sub Dancer', 'Visual', 'Center'];
  D.GROUP_MIN = 2;
  D.GROUP_MAX = 24;
  D.GROUP_DEBUT_COST = 30000000;

  /* ---- Báo chí: tin ngành giải trí làm nền ---- */
  D.FILLER_NEWS = [
    ['Lễ trao giải Âm nhạc Ngôi Sao Vàng công bố đề cử năm nay', 'Danh sách năm nay có nhiều gương mặt mới đầy triển vọng.'],
    ['Thị trường album vật lý tăng trưởng mạnh trong quý', 'Fan ngày càng chuộng sưu tầm album và lightstick.'],
    ['Đài truyền hình đặt hàng loạt phim chiếu khung giờ vàng', 'Các nhà sản xuất đang tìm diễn viên trẻ cho vai chính.'],
    ['Mạng xã hội Phở bò cán mốc 50 triệu người dùng', 'Phở bò trở thành nơi thần tượng tương tác với fan nhiều nhất.'],
    ['Nhóm nhạc Ngân Hà công bố tour diễn châu Á', 'Vé đợt đầu bán hết sau 7 phút.'],
    ['Thời tiết nắng nóng, nhiều lễ hội âm nhạc ngoài trời dời lịch', 'Ban tổ chức khuyến cáo khán giả mang theo nước uống.'],
    ['Các thương hiệu đua nhau tìm đại sứ là thần tượng trẻ', 'Mức thù lao cho gương mặt mới tăng đáng kể so với năm trước.'],
    ['Phố đi bộ tổ chức đêm nhạc acoustic miễn phí cuối tuần', 'Sân khấu nhỏ là nơi nhiều ca sĩ trẻ bắt đầu được chú ý.'],
  ];
  D.NEWS_KEEP = 250;

  /* ---- Mạng xã hội Phở bò ---- */
  D.POST_TYPES = {
    publicize: { name: 'Công khai thực tập sinh', icon: '🌱', reach: 1.6 },
    daily: { name: 'Ảnh đời thường', icon: '📸', reach: 1 },
    teaser: { name: 'Hé lộ sản phẩm sắp ra mắt', icon: '🎬', reach: 1.4 },
    thanks: { name: 'Cảm ơn người hâm mộ', icon: '💌', reach: 1.1 },
  };
  D.POST_KEYS = ['publicize', 'daily', 'teaser', 'thanks'];

  /* ---- Hoạt động công việc (không chọn được trong bảng lên lịch tập) ---- */
  Object.assign(D.ACTIVITIES, {
    job: { name: 'Đi làm ngoài', short: 'Công việc', stat: 'visual', room: null, drain: 5, color: '#FFC8A2', icon: '★', work: true },
    record: { name: 'Thu âm', short: 'Thu âm', stat: 'vocal', room: 'vocal', drain: 4, color: '#FFB3C7', icon: '♫', work: true },
    mvshoot: { name: 'Quay MV', short: 'Quay MV', stat: 'dance', room: null, drain: 7, color: '#F7A8E0', icon: '▶', work: true },
    rehearse: { name: 'Tập dượt sân khấu', short: 'Tập dượt', stat: 'dance', room: 'dance', drain: 6, color: '#FFE08A', icon: '✦', work: true },
    perform: { name: 'Biểu diễn', short: 'Biểu diễn', stat: 'vocal', room: null, drain: 8, color: '#FF9DB0', icon: '♪', work: true },
    audition: { name: 'Đi thử vai', short: 'Thử vai', stat: 'acting', room: null, drain: 3, color: '#C9B6FF', icon: '◎', work: true },
    filming: { name: 'Quay phim', short: 'Quay phim', stat: 'acting', room: null, drain: 4, color: '#B7A4F5', icon: '◆', work: true },
    cinetour: { name: 'Cine tour', short: 'Cine tour', stat: 'improv', room: null, drain: 3, color: '#A9D6FF', icon: '✈', work: true },
  });
})();
