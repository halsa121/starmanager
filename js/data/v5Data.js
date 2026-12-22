/* V5: áp lực & kỳ nghỉ, xu hướng năm, thể loại nhạc, Digital Album & nền tảng nghe nhạc, đánh giá thực tập sinh theo quý,
   kỷ niệm ngày debut, goods cuối năm, quán cà phê, stylist, nhãn hàng nước ngoài, giải nghệ, hợp tác khác công ty.
   Toàn bộ chữ viết sẵn bằng tiếng Việt. Biến trong câu: {name} {film} {album} {company} {brand} {theme}… */
(function () {
  const G = (window.G = window.G || {});
  const D = G.D;
  const TR = 1e6, TY = 1e9;

  /* ================= 1. ÁP LỰC TINH THẦN & KỲ NGHỈ ================= */
  D.STRESS_START = 12;
  /* Mỗi tối cộng bao nhiêu áp lực theo việc trong ngày; [điểm, trần]: riêng việc đó không đẩy áp lực vượt trần */
  D.STRESS_ACT = {
    tour: [6, 100], perform: [5, 100], survival: [5, 100], award: [2, 80], reality: [2.6, 80], presscon: [2.6, 80], cinetour: [3, 85], mvshoot: [3.4, 80], filming: [2, 72],
    job: [2.6, 78], record: [2.2, 72], rehearse: [2.6, 78], projectgroup: [1.6, 66], audition: [3, 80], premiere: [1.6, 70], wedding: [-6, 100],
    rest: [-8, 100], growth: [0.4, 50], langclass: [1.2, 55],
  };
  D.STRESS_TRAIN = [1.7, 62];
  D.STRESS_RELIEF = 1;          // mỗi đêm ngủ dậy nhẹ đi một chút
  D.STRESS_STREAK = 7;          // làm liền hơn 7 ngày không nghỉ thì áp lực tăng nhanh
  D.STRESS_BURN = 85;
  D.STRESS_BURN_DAYS = 5;
  D.STRESS_LEVELS = [
    { max: 25, name: 'Thư thái', color: '#7ED6A5' }, { max: 50, name: 'Ổn', color: '#B8DE8A' }, { max: 70, name: 'Căng thẳng', color: '#FFC86B' },
    { max: 85, name: 'Rất áp lực', color: '#FF9A6B' }, { max: 101, name: 'Kiệt quệ', color: '#E8505B' },
  ];
  D.COUNSEL_FEE = 12 * TR;
  D.BURNOUT_TEXT = [
    'Chủ tịch ơi, em xin phép báo gấp chuyện của {name}. Mấy hôm nay bạn ấy ngồi một mình trong phòng tập, ai hỏi cũng chỉ lắc đầu. Em sợ bạn ấy kiệt quệ rồi ạ.',
    'Chủ tịch, {name} vừa bật khóc giữa buổi tập. Bạn ấy nói mình không sao, nhưng em thấy là có sao lắm ạ. Mình tính thế nào đây Chủ tịch?',
    'Em theo {name} cả tuần nay rồi Chủ tịch ạ: ngủ ít, ăn ít, cười cũng ít. Nếu cứ ép tiếp thì em e là hỏng người mất.',
  ];

  Object.assign(D.ACTIVITIES, {
    vacation: { name: 'Kỳ nghỉ dưỡng', short: 'Đi nghỉ', stat: null, room: null, drain: 0, color: '#BDEBDD', icon: '🏖️', vacation: true },
    overseas: { name: 'Lịch trình nước ngoài', short: 'Nước ngoài', stat: 'visual', room: null, drain: 6, color: '#C9D8FF', icon: '✈️', work: true },
    collabrec: { name: 'Thu âm hợp tác', short: 'Song ca', stat: 'vocal', room: 'vocal', drain: 4, color: '#FFC9D6', icon: '♫', work: true },
  });
  Object.assign(D.SLOT_LABEL, { overseas: 'Lịch nước ngoài', collabrec: 'Thu âm hợp tác', vacation: 'Kỳ nghỉ' });
  D.STRESS_ACT.overseas = [3, 80]; D.STRESS_ACT.collabrec = [2, 72];

  D.VACATION_GAP = 21;          // hai kỳ nghỉ cách nhau ít nhất 3 tuần
  D.VACATIONS = {
    beach: {
      name: 'Đi biển', icon: '🏖️', days: 4, cost: 9 * TR, stress: 48, mood: 24, desc: 'Nha Trang, Phú Quốc: nắng, cát và hải sản',
      diary: [
        'Ngày đầu ra biển, vừa bỏ giày là chạy ào xuống nước, ướt luôn cả quần dài.', 'Ngồi nghe sóng tới khuya. Lâu lắm rồi đầu mới trống không như vậy.', 'Ăn hết nguyên một mẹt ghẹ. Không ai nhắc cân nặng, hạnh phúc ghê.',
        'Nhặt được một vỏ ốc rất đẹp, để dành về tặng Chủ tịch.', 'Bị cháy nắng đúng phần mũi. Mọi người gọi là tuần lộc suốt cả ngày.', 'Xây lâu đài cát cùng mấy đứa nhỏ, sóng đánh sập ba lần vẫn xây lại.',
      ],
      post: ['Biển hôm nay xanh ghê 🌊 mọi người nhớ uống nước nha', 'Báo cáo: đã ngủ tám tiếng, đã ăn ghẹ, đã cười rất nhiều 🐚', 'Trốn đi biển vài hôm nè. Sạc pin xong sẽ về ngay!'],
    },
    dalat: {
      name: 'Đà Lạt', icon: '🌲', days: 3, cost: 7 * TR, stress: 40, mood: 20, desc: 'Trời lạnh, đồi thông, sữa đậu nành nóng',
      diary: [
        'Sáng Đà Lạt lạnh mười bốn độ, quấn chăn ngồi ngoài ban công nhìn sương.', 'Uống ly sữa đậu nành nóng ở chợ đêm mà thấy ấm tới tận tim.', 'Đi bộ trong rừng thông, tự nhiên nghĩ ra một đoạn giai điệu.',
        'Mua ba cái khăn len, một cái cho mình, hai cái chưa biết cho ai.', 'Ăn bánh tráng nướng tới cái thứ năm thì chủ quán hỏi có phải người nổi tiếng không.',
      ],
      post: ['Đà Lạt chào buổi sáng ☁️ lạnh quá nên phải ôm ly sữa đậu nành', 'Có một chiếc khăn len và rất nhiều bình yên 🌲', 'Đi dạo đồi thông, nhớ mọi người quá nên đăng tấm hình'],
    },
    home: {
      name: 'Về quê thăm gia đình', icon: '🏡', days: 5, cost: 4 * TR, stress: 58, mood: 28, desc: 'Cơm nhà, ngủ nướng, ngồi nghe bố mẹ kể chuyện',
      diary: [
        'Về tới {home}, mẹ đứng đợi sẵn đầu ngõ. Chưa kịp chào đã khóc mất rồi.', 'Bữa cơm có đủ sáu món, món nào mẹ cũng bảo "con ăn thêm đi".', 'Ngủ một mạch tới mười giờ sáng trong căn phòng cũ, mùi chăn vẫn y như hồi nhỏ.',
        'Bố không nói gì nhiều, chỉ lẳng lặng sửa lại quai va li cho mình.', 'Cả xóm qua chơi, ai cũng bắt hát. Hát cho hàng xóm nghe còn run hơn lên sân khấu.', 'Trước khi đi, bà dúi vào tay một túi bánh. Nặng ba ký mà thấy thương quá chừng.',
      ],
      post: ['Cơm mẹ nấu là số một 🍚 xin phép vắng mặt vài hôm', 'Về nhà rồi nè. Con mèo ở nhà không nhận ra mình luôn 😿', 'Vườn nhà mình ở {home} mùa này đẹp lắm, khoe mọi người một chút'],
    },
    spa: {
      name: 'Suối khoáng nghỉ dưỡng', icon: '♨️', days: 2, cost: 14 * TR, stress: 34, mood: 16, desc: 'Ngâm mình, xoa bóp, ngủ sớm. Ngắn mà khỏe',
      diary: ['Ngâm suối khoáng xong người mềm như cọng bún.', 'Được xoa bóp vai cổ, ngủ quên luôn giữa buổi, ngáy to tới mức chị nhân viên phải cười.', 'Tắt điện thoại đúng một ngày. Hóa ra trời không sập.'],
      post: ['Hôm nay lịch trình của mình là: không làm gì cả 🫧', 'Khăn trên đầu, trứng luộc trên tay, bình yên trong lòng ♨️'],
    },
  };
  D.VACATION_KEYS = Object.keys(D.VACATIONS);

  /* ================= 2. XU HƯỚNG THỊ TRƯỜNG THEO NĂM ================= */
  D.TREND_BONUS = [0.2, 0.3];
  D.TRENDS = {
    music: [
      { key: 'ballad', genres: ['ballad'], name: 'Ballad lên ngôi', line: 'khán giả muốn nghe những bản tình ca chậm rãi, giọng thật, lời thật' },
      { key: 'edm', genres: ['edm'], name: 'Nhạc sôi động, EDM bùng nổ', line: 'sàn nhảy và các lễ hội âm nhạc kín lịch từ đầu năm tới cuối năm' },
      { key: 'rnb', genres: ['rnb'], name: 'Làn sóng R&B quay lại', line: 'những bản nhạc mượt mà nghe lúc nửa đêm chiếm trọn danh sách phát' },
      { key: 'hiphop', genres: ['hiphop'], name: 'Hip-hop phủ sóng mọi nơi', line: 'từ quán cà phê tới sân trường, đâu đâu cũng nghe thấy rap' },
      { key: 'indie', genres: ['indie'], name: 'Nhạc mộc được săn đón', line: 'một cây guitar, một giọng hát, vậy là đủ cho năm nay' },
      { key: 'rock', genres: ['rock'], name: 'Rock trỗi dậy', line: 'giới trẻ kéo nhau đi xem ban nhạc, tiếng guitar điện vang khắp các sân khấu' },
      { key: 'synth', genres: ['synth'], name: 'City Pop & Synth-Pop hoài niệm', line: 'âm thanh của những thành phố rực đèn thập niên cũ trở lại đầy mê hoặc' },
      { key: 'pop', genres: ['pop'], name: 'Pop bắt tai lên ngôi', line: 'điệp khúc càng dễ hát theo càng dễ thành hit' },
    ],
    film: [
      { key: 'historical', genres: ['historical'], name: 'Phim cổ trang gây sốt', line: 'áo dài, áo tấc và những chuyện tình trong cung thu hút hàng triệu lượt xem' },
      { key: 'school', genres: ['school', 'romance'], name: 'Phim học đường, thanh xuân thống trị', line: 'khán giả muốn được sống lại thời áo trắng' },
      { key: 'action', genres: ['action'], name: 'Phim hành động cháy vé', line: 'rượt đuổi, võ thuật, cháy nổ, càng kịch tính càng đông khách' },
      { key: 'dark', genres: ['horror', 'mystery'], name: 'Khán giả mê phim kinh dị và trinh thám', line: 'càng đáng sợ, càng khó đoán thì rạp càng đông' },
      { key: 'family', genres: ['family', 'drama'], name: 'Phim gia đình lấy nước mắt', line: 'những câu chuyện đời thường khiến cả nhà cùng ngồi trước màn hình' },
    ],
    concept: [
      { key: 'big', name: 'Khán giả chuộng nhóm nhạc đông thành viên', line: 'đội hình càng đông, vũ đạo càng mãn nhãn', hint: 'Album của nhóm từ 6 người trở lên' },
      { key: 'small', name: 'Nhóm nhỏ, unit và song ca được yêu thích', line: 'ít người nhưng ai cũng nổi bật', hint: 'Album có đội hình 2–5 người' },
      { key: 'solo', name: 'Năm của các nghệ sĩ solo', line: 'một mình một sân khấu, cá tính mới là thứ khán giả tìm kiếm', hint: 'Album solo' },
      { key: 'digital', name: 'Người nghe chuyển hẳn sang nhạc số', line: 'các nền tảng nghe nhạc báo lượng người dùng tăng kỷ lục', hint: 'Digital Album và đĩa đơn nhạc số' },
      { key: 'mv', name: 'MV đầu tư khủng chiếm sóng', line: 'khán giả sẵn sàng xem đi xem lại một MV đẹp', hint: 'Album có từ 2 MV trở lên' },
    ],
  };
  D.TREND_NEWS = [
    ['Dự báo xu hướng giải trí {y}: {music}, {film}', 'Theo khảo sát đầu năm, {musicLine}. Ở mảng phim, {filmLine}. Ngoài ra, {concept}: {conceptLine}. Sản phẩm bắt đúng xu hướng được dự đoán tăng doanh thu {pct}.'],
    ['Khán giả {y} muốn gì? {music} dẫn đầu, {film}', 'Giới chuyên môn nhận định {musicLine}; còn trên màn ảnh thì {filmLine}. Đáng chú ý, {concept}: {conceptLine}. Mức tăng doanh thu có thể đạt {pct}.'],
  ];

  /* ================= 3. THỂ LOẠI NHẠC ================= */
  D.GENRES = {
    pop: { name: 'Pop', w: { vocal: 0.35, dance: 0.4, visual: 0.25 }, color: '#FFD0E0', hint: 'Vũ đạo, hát đều tay', good: 'điệp khúc nghe một lần là nhớ', bad: 'nghe quen tai nhưng chưa có gì riêng' },
    ballad: { name: 'Ballad', w: { vocal: 0.8, acting: 0.2 }, color: '#CFE3FF', hint: 'Giọng hát là chính', good: 'giọng hát kể chuyện rất tình, nghe là muốn khóc', bad: 'cảm xúc chưa chạm, những đoạn cao còn gồng' },
    rnb: { name: 'R&B', w: { vocal: 0.65, visual: 0.15, improv: 0.2 }, color: '#D9CCFF', hint: 'Giọng hát, chút ngẫu hứng', good: 'xử lý nốt mượt, không khí rất ra đêm', bad: 'phần luyến láy còn cứng' },
    hiphop: { name: 'Hip-Hop / Rap', w: { improv: 0.5, vocal: 0.25, dance: 0.25 }, color: '#FFD9A8', hint: 'Ứng biến, nhịp điệu', good: 'flow chắc, câu chữ có duyên', bad: 'nhịp còn đuối, phần rap thiếu lửa' },
    edm: { name: 'EDM / Dance', w: { dance: 0.65, visual: 0.2, vocal: 0.15 }, color: '#B8F0E4', hint: 'Vũ đạo là chính', good: 'đoạn drop bùng nổ, vũ đạo xem mãn nhãn', bad: 'nhạc thì sung mà vũ đạo chưa theo kịp' },
    indie: { name: 'Indie / Acoustic', w: { vocal: 0.5, improv: 0.4, acting: 0.1 }, color: '#DDEFC0', hint: 'Giọng mộc, sáng tác', good: 'mộc mạc mà có duyên, nghe rất thật', bad: 'hơi nhạt, thiếu điểm nhấn để nhớ' },
    rock: { name: 'Rock', w: { vocal: 0.55, improv: 0.25, dance: 0.2 }, color: '#FFB9B3', hint: 'Giọng khỏe, nhiều năng lượng', good: 'giọng khỏe, năng lượng tràn cả ra loa', bad: 'chưa đủ lực, nghe còn hiền' },
    synth: { name: 'Synth-Pop / City Pop', w: { vocal: 0.4, visual: 0.35, dance: 0.25 }, color: '#C6D2FF', hint: 'Giọng hát và hình ảnh', good: 'không khí hoài niệm, hình ảnh và âm thanh ăn khớp', bad: 'phần hình ảnh đẹp nhưng nhạc chưa đọng lại' },
  };
  D.GENRE_KEYS = Object.keys(D.GENRES);
  D.GENRE_REVIEW = {
    good: ['Chọn {genre} là hợp quá: {why}.', 'Ở mảng {genre}, {name} như cá gặp nước: {why}.'],
    bad: ['Tiếc là {genre} chưa hợp với {name}: {why}.', 'Với {genre}, {name} còn phải tập thêm: {why}.'],
    trend: [' Lại đúng gu khán giả năm nay!', ' Ra mắt đúng lúc {trend}, quá khéo.'],
  };

  /* ================= 4. DIGITAL ALBUM & NỀN TẢNG NGHE NHẠC ================= */
  D.ALBUM_TYPES.digital = { name: 'Digital Album', tracks: [3, 6], titles: [1, 2], days: 12, base: 14 * TR, price: 0, mult: 0.95, digital: true };
  D.ALBUM_KEYS.splice(3, 0, 'digital');
  D.ALBUM_ERA = ['mini', 'ep', 'full', 'digital'];      // các loại tính là album (Debut / Comeback)
  D.DEBUT_TYPES = ['ep', 'mini', 'digital'];            // album đầu tay chỉ được chọn ba loại này
  D.PLATFORMS = [
    { key: 'nhacso', name: 'NhạcSố+', color: '#FF7F92', share: 0.44, price: 90, taste: ['pop', 'ballad', 'hiphop'], desc: 'Đông người nghe nhất' },
    { key: 'melody', name: 'MelodyVN', color: '#8FB8FF', share: 0.33, price: 120, taste: ['ballad', 'rnb', 'indie'], desc: 'Thính giả khó tính, trả tiền cao hơn' },
    { key: 'wave', name: 'WaveStream', color: '#7ED6C0', share: 0.23, price: 105, taste: ['edm', 'synth', 'hiphop', 'rock'], desc: 'Nhạc sôi động, nhiều người nghe trẻ' },
  ];
  D.STREAM_MILES = [1e5, 5e5, 1e6, 5e6, 1e7, 5e7, 1e8];
  D.STREAM_MILE_TPL = [
    '📊 "{album}" của {name} vừa chạm mốc {n} lượt nghe trên các nền tảng nhạc số!', '📊 Cột mốc mới: {name} đạt {n} lượt nghe với "{album}". Con số vẫn đang tăng.',
    '📊 {n} lượt nghe và chưa dừng lại! "{album}" của {name} đang làm rất tốt trên bảng nhạc số.',
  ];
  D.CHART_TOP_TPL = ['📊 Bảng xếp hạng tuần của {plat}: "{album}" của {name} đứng hạng {rank}.', '📊 {plat} tuần này gọi tên {name}: "{album}" ở hạng {rank}!'];
  D.CHART_RIVAL_SONGS = [
    'Đêm Nay Không Ngủ', 'Người Lạ Trong Gương', 'Mưa Trên Phố Cũ', 'Chạm', 'Bật Đèn Lên', 'Không Cần Lời Hứa', 'Kẹo Bạc Hà', 'Lướt Sóng', 'Hẹn Nhau Ở Trạm Cuối', 'Tín Hiệu', 'Mặt Trăng Nhỏ', 'Giấy Gói Quà',
    'Ngược Chiều Gió', 'Nói Khẽ Thôi', 'Bay Qua Thành Phố', 'Chuyến Tàu Cuối', 'Áo Mưa Vàng', 'Gõ Cửa Tim Anh', 'Gõ Cửa Tim Em', 'Ngày Nắng Thứ Hai', 'Tầng Mười Bảy', 'Bụi Sao', 'Đừng Quay Lại', 'Vẽ Lại Ước Mơ',
  ];
  D.PHOTO_TEASER_TPL = [
    '📸 Bật mí {work}: gương mặt mới của {name} đã lộ diện! Mọi người thấy sao?', '📸 Ảnh teaser {work} của {name} đây rồi. Còn {days} ngày nữa thôi!', '📸 {name} thay đổi hẳn rồi! Ảnh concept cho {work}, xem kỹ kẻo lỡ chi tiết nha.',
    '📸 Một chút hé lộ về {work}. Đố mọi người đoán được chủ đề lần này của {name}!', '📸 Đêm nay lên hình: concept {work} của {name}. Lưu về làm hình nền thôi nào!',
  ];
  D.TEASER_CMTS = {
    fan: ['Trời ơi tóc mới xinh xỉu', 'Đặt trước liền tay luôn, khỏi suy nghĩ', 'Nhìn ảnh teaser thôi mà tim đập loạn rồi', 'Concept này hợp quá trời, ê-kíp đỉnh', 'Zoom vào nền phía sau có gợi ý kìa mọi người ơi', 'Ai mà chịu nổi ánh mắt này', 'Mùa này chuẩn bị hầu bao thật rồi'],
    fansite: ['Trạm mình đã sửa sáng tối, mọi người qua lấy bản nét nha', 'Xếp hàng chờ chụp đợt quảng bá rồi đây!', 'Trạm mở nhóm đặt đĩa chung nha cả nhà'],
  };

  /* Bảng phối gợi ý cho buổi tạo hình. tier 0: ai cũng dùng được; 1–3: cần stylist riêng từ bậc đó trở lên */
  D.MAKEOVERS = [
    { key: 'school', tier: 0, name: 'Thanh xuân học đường', hc: 'Dark brown', dye: 'Solid color', stage: { 'Nữ': 'School uniform concept', Nam: 'School uniform concept' } },
    { key: 'denim', tier: 0, name: 'Denim cổ điển', hc: 'Honey brown', dye: 'Solid color', stage: { 'Nữ': 'Denim on denim retro set', Nam: 'Denim on denim retro set' } },
    { key: 'candy', tier: 0, name: 'Kẹo ngọt', hc: 'Pastel pink', dye: 'Solid color', stage: { 'Nữ': 'Cute candy pop outfit', Nam: 'Varsity streetwear set' } },
    { key: 'black', tier: 0, name: 'Đen tối giản', hc: 'Jet black', dye: 'Solid color', stage: { 'Nữ': 'Sleek monochrome chic suit', Nam: 'Sleek monochrome chic suit' } },
    { key: 'neon', tier: 1, name: 'Đêm neon', hc: 'Electric blue', hc2: 'Neon purple', dye: 'Ombre', stage: { 'Nữ': 'Cyberpunk neon outfit', Nam: 'Cyberpunk neon outfit' } },
    { key: 'disco', tier: 1, name: 'Sàn nhảy disco', hc: 'Copper orange', hc2: 'Golden blonde', dye: 'Highlights', stage: { 'Nữ': 'Disco sequin retro outfit', Nam: 'Disco sequin retro outfit' } },
    { key: 'marine', tier: 1, name: 'Mùa hè đại dương', hc: 'Ash blonde', hc2: 'Sky blue', dye: 'Dip-dye tips', stage: { 'Nữ': 'Summer marine outfit', Nam: 'Summer marine outfit' } },
    { key: 'royal', tier: 2, name: 'Hoàng gia', hc: 'Champagne blonde', hc2: 'Honey blonde', dye: 'Balayage', stage: { 'Nữ': 'Fairytale princess tulle gown', Nam: 'Royal prince military uniform' } },
    { key: 'space', tier: 2, name: 'Tương lai bạc', hc: 'Metallic silver', hc2: 'Ice blue', dye: 'Peekaboo highlights', stage: { 'Nữ': 'Futuristic metallic silver set', Nam: 'Futuristic metallic silver set' } },
    { key: 'gothic', tier: 2, name: 'Ma cà rồng', hc: 'Wine red', hc2: 'Jet black', dye: 'Underdye', stage: { 'Nữ': 'Gothic lace dark outfit', Nam: 'Vampire velvet aristocratic set' } },
    { key: 'aodai', tier: 3, name: 'Áo dài tân thời', hc: 'Espresso black', hc2: 'Ruby red', dye: 'Ribbon highlights', stage: { 'Nữ': 'Neo-traditional Ao Dai stage set', Nam: 'Neo-traditional Ao Dai stage set' } },
    { key: 'galaxy', tier: 3, name: 'Dải ngân hà', hc: 'Indigo', hc2: 'Lavender', dye: 'Color melt', stage: { 'Nữ': 'Celestial starry velvet outfit', Nam: 'Celestial starry velvet outfit' } },
    { key: 'angel', tier: 3, name: 'Thiên sứ trắng', hc: 'Snow white', hc2: 'Pearl blonde', dye: 'Babylights', stage: { 'Nữ': 'Angelic pure white silk set', Nam: 'Angelic pure white silk set' } },
  ];

  /* ================= 5. ĐÁNH GIÁ THỰC TẬP SINH ================= */
  D.CLASSES = ['A', 'B', 'C', 'D', 'F'];
  /* min: trung bình cộng 5 chỉ số cần đạt để vào lớp */
  D.CLASS_INFO = {
    A: { name: 'Đội hình debut dự bị', color: '#FFD76B', min: 90 }, B: { name: 'Tiềm năng', color: '#A8E0B8', min: 75 }, C: { name: 'Trung bình', color: '#BFD9F5', min: 60 },
    D: { name: 'Cảnh báo', color: '#FFC09A', min: 45 }, F: { name: 'Nguy cơ bị loại', color: '#F59AA2', min: 0 },
  };
  D.EVAL_NEW_DAYS = 30;         // vào chưa đủ một tháng: chỉ xếp lớp tham khảo
  D.EVAL_FB = {
    A: ['{best} đã ở mức lên sân khấu được. Tôi đề nghị đưa vào đội hình dự bị.', 'Phong độ rất ổn, {best} nổi bật hẳn. Em này sẵn sàng rồi thưa Chủ tịch.', 'Đứng giữa sân khấu mà không hề run. {best} là điểm sáng nhất đợt này.'],
    B: ['{best} tiến bộ đều. Kéo thêm {weak} nữa là đủ chuẩn ra mắt.', 'Nền tảng tốt, thái độ tốt. Quý sau tập trung vào {weak}.', 'Rất có triển vọng. Tôi muốn xem em ấy đứng nhóm nhiều hơn.'],
    C: ['Tạm ổn. {weak} còn yếu, quý sau nên xếp thêm buổi tập.', '{best} dùng được, nhưng {weak} kéo cả bài xuống.', 'Chưa có gì sai nhưng cũng chưa có gì nhớ. Cần tập {weak} nhiều hơn.'],
    D: ['Dậm chân tại chỗ. {weak} gần như không nhích lên được.', 'Tôi phải nhắc nhở chính thức: quý này em ấy thiếu tập trung.', 'Vào bài còn quên động tác. Cần kèm riêng {weak} ngay.'],
    F: ['Không đạt yêu cầu ở hầu hết các mục. Mong Chủ tịch cân nhắc.', '{weak} chưa đạt mức cơ bản. Nếu quý sau vẫn vậy thì rất khó giữ.', 'Tôi rất tiếc, nhưng bài kiểm tra lần này chưa đạt.'],
    grow: ['Điểm trung bình còn thấp nhưng kỳ này tiến bộ rõ, {best} lên nhanh nhất. Cứ giữ nhịp này.', 'Xuất phát chậm, bù lại tập rất đều. Kỳ tới ưu tiên {weak} là lên lớp được.', 'Chưa đủ điểm lên lớp, nhưng tôi thấy em ấy khá hơn hẳn kỳ trước.'],
    veteran: ['{mentor} xem xong còn ở lại chỉ thêm nửa tiếng, bảo hồi xưa cũng vấp đúng chỗ này.', '{mentor} dặn đừng chỉ tập cho đúng, hãy tập tới mức quên mất là mình đang tập.', '{mentor} đứng làm mẫu một lần, cả phòng im phăng phắc.'],
    exempt: 'Miễn đánh giá (lịch trình đặc biệt), giữ nguyên lớp cũ.',
    fresh: 'Mới vào chưa đủ một tháng, lớp chỉ để tham khảo.',
  };
  D.EVAL_TEAM = {
    good: ['Bài nhóm ăn ý bất ngờ: {names} nhìn nhau là biết phải làm gì.', 'Phần diễn chung của {names} được khen nhiều nhất buổi.', '{names} đỡ lời, đỡ bước cho nhau rất tự nhiên.'],
    ok: ['Bài nhóm tròn vai, {names} còn hơi giữ kẽ với nhau.', '{names} hoàn thành phần diễn chung, chỉ lệch nhịp một chỗ.'],
    bad: ['Phần diễn chung bị lệch đội hình, {names} đổ lỗi qua lại.', '{names} mỗi người một nhịp, ban giám khảo phải cho dừng giữa chừng.'],
  };
  D.EVAL_OPEN = [
    'Thưa Chủ tịch, đợt đánh giá {period} đã xong. Tôi và các huấn luyện viên chấm từng em một, mời Chủ tịch xem kết quả.',
    'Kết quả đánh giá {period} đây ạ. Chủ tịch xem giúp, có vài em làm tôi bất ngờ lắm.',
    'Báo cáo Chủ tịch: {n} thực tập sinh vừa hoàn thành bài kiểm tra {period}. Tôi đã ghi nhận xét cho từng em.',
  ];
  D.EVAL_DROP = {
    f2: ['Chúng tôi bàn với nhau rồi mới lên gặp Chủ tịch. {name} đã hai kỳ liền ở lớp F. Phòng nhân sự và phòng thực tập sinh cùng đề nghị Chủ tịch quyết định: giữ lại hay cho nghỉ ạ?'],
    zero: ['Thưa Chủ tịch, cả quý vừa rồi các chỉ số của {name} không tăng chút nào. Phòng nhân sự và phòng thực tập sinh đều thấy nên xem lại. Chủ tịch muốn giữ lại hay cho em ấy nghỉ ạ?'],
  };
  D.EVAL_DIARY = {
    A: ['Lớp A! Nhìn bảng tên mà phải dụi mắt hai lần.', 'Được xếp lớp A rồi. Gọi về cho mẹ, mẹ khóc còn to hơn mình.'],
    up: ['Lên lớp {cls} rồi! Mấy tháng tập khuya đáng thật.', 'Kỳ này lên được lớp {cls}. Kỳ sau phải lên nữa.'],
    same: ['Vẫn là lớp {cls}. Không buồn, nhưng cũng chưa vui.', 'Giữ nguyên lớp {cls}. Thầy bảo mình thiếu {weak}, ghi vào sổ rồi.'],
    down: ['Tụt xuống lớp {cls}. Đi bộ về ký túc xá mà không nói câu nào.', 'Lớp {cls}. Mình giận bản thân hơn là buồn.'],
    low: ['Lớp {cls}… Tối nay ở lại phòng tập tới lúc tắt đèn.', 'Ai cũng an ủi, càng an ủi càng muốn khóc. Lớp {cls} rồi, phải làm lại từ đầu thôi.'],
  };

  /* ================= 6. KỶ NIỆM NGÀY DEBUT ================= */
  D.ANNIV = {
    live: { name: 'Livestream kỷ niệm', icon: '📡', cost: 5 * TR, desc: 'Trò chuyện, thổi nến cùng fan. Fandom gắn bó hơn.' },
    song: { name: 'Phát hành fan song', icon: '🎵', cost: 60 * TR, desc: 'Bài hát tặng riêng fan. Tăng mạnh fan cứng và danh tiếng.' },
    expo: { name: 'Triển lãm ảnh cùng fansite', icon: '🖼️', cost: 110 * TR, desc: 'Fandom rất gắn bó, Phở bò rộn ràng, fansite không đóng cửa trong 6 tháng.' },
  };
  D.ANNIV_TEXT = [
    'Chủ tịch ơi, hôm nay tròn {n} năm ngày {name} ra mắt! Fan đếm ngược từ tối qua rồi. Mình tổ chức gì cho mọi người vui đây ạ?',
    'Thưa Chủ tịch, {n} năm trước đúng ngày này {name} lần đầu đứng trên sân khấu. Fan đang chờ xem công ty mình làm gì đó ạ.',
  ];
  D.ANNIV_POST = {
    live: ['📡 {name} thổi nến kỷ niệm {n} năm ngay trên livestream, fan khóc trôi cả khung chat.', '📡 Hai tiếng livestream kỷ niệm {n} năm: {name} đọc thư tay của fan rồi nghẹn giữa chừng.'],
    song: ['🎵 {name} tặng fan bài hát nhân {n} năm ra mắt. Câu cuối nhắc tên fandom, ai cũng vỡ òa.', '🎵 Fan song kỷ niệm {n} năm của {name}: "Cảm ơn vì đã đợi." Nghe mà nổi da gà.'],
    expo: ['🖼️ Triển lãm ảnh {n} năm của {name}: hơn trăm bức do chính fansite chụp, xếp hàng dài hết con phố.', '🖼️ Các trạm fansite của {name} đứng chung một phòng triển lãm. {n} năm nhìn lại đẹp quá trời.'],
  };

  /* ================= 7. GOODS CUỐI NĂM ================= */
  D.GOODS_MONTHS = [11, 12];
  D.GOODS_DAYS = 14;            // mở bán trong 14 ngày
  D.GOODS = {
    season: { name: "Season's Greetings", icon: '📅', price: 650000, unit: 210000, setup: 35 * TR, desc: 'Lịch bàn, sổ tay, sticker, ảnh bốn mùa', k: 1 },
    photocard: { name: 'Bộ photocard', icon: '🃏', price: 180000, unit: 38000, setup: 12 * TR, desc: 'Mỗi gói 5 thẻ, có thẻ hiếm để săn', k: 1.9 },
  };
  D.GOODS_RARE = [
    { key: 0, name: 'Không có thẻ hiếm', cost: 0, k: 1 }, { key: 1, name: 'Thẻ hiếm 1/50 (ánh nhũ)', cost: 0.12, k: 1.18 }, { key: 2, name: 'Thẻ săn 1/300 (chữ ký tay)', cost: 0.25, k: 1.36 },
  ];
  D.GOODS_QTY = [200, 500, 1000, 3000, 8000, 20000, 60000];
  D.GOODS_POST = ['📅 {item} {y} của {name} mở bán! Fandom săn hàng từ sáng sớm.', '🃏 Có người trúng thẻ hiếm của {name} rồi, cả hội vào xin vía!', '📦 Khui {item} của {name} mà đẹp muốn xỉu, ảnh nào cũng đáng treo tường.'];

  /* ================= 8. QUÁN CÀ PHÊ TẦNG TRỆT ================= */
  D.CAFE_MIN_LEVEL = 4;
  D.CAFE = [
    { level: 1, name: 'Quầy cà phê nhỏ', cost: 80 * TR, seats: 90, spend: 42000 },
    { level: 2, name: 'Quán cà phê fan', cost: 220 * TR, seats: 220, spend: 52000 },
    { level: 3, name: 'Quán cà phê và cửa hàng goods', cost: 600 * TR, seats: 480, spend: 68000 },
  ];
  D.CAFE_MARGIN = 0.38;
  D.CAFE_EVENTS = [
    { t: '{name} xuống mua cà phê, gặp fan đang ngồi ngay bàn cạnh cửa', p: '📸 Vừa uống cà phê ở {cafe} thì {name} đi ngang gọi món! Tay run không cầm nổi máy 😭', fans: 220 },
    { t: '{name} đứng pha thử một ly sữa đá, đổ hết nửa bình sữa', p: '📸 {name} đứng quầy pha cà phê ở {cafe} nè trời ơi! Ngọt quá trời mà ai cũng uống hết', fans: 260 },
    { t: '{name} viết lời chúc lên ly giấy cho khách', p: '📸 Ly cà phê có chữ của {name} ở {cafe}. Về nhà đóng khung luôn!', fans: 200 },
    { t: '{name} ngủ gật ở góc quán, fan nhẹ nhàng để lại một cái bánh', p: '📸 Mọi người ở {cafe} giữ im lặng cho {name} chợp mắt. Dễ thương gì đâu 🥺', fans: 240 },
    { t: 'Quán hết sạch bánh vì hôm nay là sinh nhật fandom', p: '📸 {cafe} hôm nay kín bàn từ mở cửa tới đóng cửa, ai cũng mang banner theo!', fans: 140, any: true },
  ];

  /* ================= 9. STYLIST & PHÒNG TẠO HÌNH ================= */
  D.STYLE_ROOM_LEVEL = 6;
  D.ROOMS.style = { name: 'Phòng Tạo Hình', color: '#FFD9EC', desc: 'Gương trang điểm viền đèn, giá treo quần áo, bàn làm tóc' };
  D.ROOMS.cafe = { name: 'Quán cà phê', color: '#F3D9B8', desc: 'Quán tầng trệt, fan ghé uống nước mỗi ngày' };
  D.STYLIST_TIERS = [
    { tier: 1, label: 'Mới vào nghề', salary: 12 * TR, k: 0.1 }, { tier: 2, label: 'Có gu riêng', salary: 22 * TR, k: 0.18 }, { tier: 3, label: 'Bậc thầy', salary: 38 * TR, k: 0.28 },
  ];
  D.STYLIST_FREE = { fee: 18 * TR, k: 0.12 };           // thuê ngoài từng buổi, tính mỗi người
  D.STYLIST_HOUSE_FEE = 2 * TR;                          // stylist của công ty: chỉ tốn tiền thuê đồ
  D.STYLE_OCC = {
    presscon: { name: 'Họp báo phim', icon: '🎙️', best: ['elegant', 'minimal', 'retro'], where: 'họp báo' },
    award: { name: 'Thảm đỏ lễ trao giải', icon: '🏆', best: ['gala', 'elegant', 'tradition'], where: 'thảm đỏ' },
    airport: { name: 'Thời trang sân bay', icon: '✈️', best: ['street', 'minimal', 'cozy'], where: 'sân bay' },
    overseas: { name: 'Sự kiện quốc tế', icon: '🌍', best: ['gala', 'tradition', 'minimal'], where: 'sự kiện quốc tế' },
  };
  D.STYLE_THEMES = {
    elegant: { name: 'Thanh lịch cổ điển', desc: 'Vest, váy dài, màu trầm' }, gala: { name: 'Lộng lẫy dạ tiệc', desc: 'Sequin, đá, đuôi váy' }, minimal: { name: 'Tối giản hiện đại', desc: 'Một màu, phom chuẩn' },
    street: { name: 'Đường phố cá tính', desc: 'Áo khoác to, giày thể thao' }, cozy: { name: 'Ấm áp đời thường', desc: 'Len, khăn, tông kem' }, retro: { name: 'Hoài cổ', desc: 'Chấm bi, ống loe, kính tròn' },
    tradition: { name: 'Áo dài cách tân', desc: 'Lụa, thêu tay, họa tiết Việt' }, bold: { name: 'Phá cách', desc: 'Phom lạ, màu mạnh. Được ăn cả, ngã về không' },
  };
  D.STYLE_POST = {
    great: ['👗 {name} ở {where}: "{theme}" chuẩn từng chi tiết. Bộ đồ đẹp nhất hôm nay!', '👗 Không cần bàn cãi, {name} thắng tuyệt đối ở {where} với "{theme}".', '👗 Lưu ngay: {name} và phong cách "{theme}" tại {where}, mẫu mực thật sự.'],
    ok: ['👗 {name} chọn "{theme}" cho {where}. An toàn, gọn gàng, dễ nhìn.', '👗 {name} ở {where}: ổn áp, chưa bùng nổ.'],
    bad: ['👗 {name} ở {where}: "{theme}" có vẻ đi lạc chỗ rồi.', '👗 Ai phối bộ này cho {name} vậy? "{theme}" ở {where} hơi khó hiểu.'],
  };

  /* ================= 10. NHÃN HÀNG NƯỚC NGOÀI (CHỈ NHẬN QUA LỜI MỜI) ================= */
  D.DISTRICTS.overseas = { name: 'Quốc tế', block: 'Quốc tế', color: '#C9D8FF', desc: 'Nhãn hàng nước ngoài, chỉ làm việc qua lời mời chính thức' };
  const OV = (id, name, short, lang, tier, req, job, extra) => Object.assign({
    id: 'ov_' + id, district: 'overseas', name, short, tier, invitedOnly: true, foreign: true, lang, req, job, extra: true,
  }, extra);
  D.OVERSEAS = [
    OV('lumiere', 'Nhà mốt Lumière Paris', 'Lumière Paris', 'Tiếng Pháp', 5, { rep: 82, fans: 320000, stat: { visual: 80 } }, { title: 'Dự tuần lễ thời trang Paris, ngồi hàng ghế đầu', days: 5, pay: 620 * TR, rep: 8, fans: 26000 }),
    OV('hanbit', 'Mỹ phẩm Hanbit Seoul', 'Hanbit', 'Tiếng Hàn', 4, { rep: 72, fans: 160000, stat: { visual: 72 } }, { title: 'Đại sứ dòng son mới tại Seoul', days: 4, pay: 380 * TR, rep: 7, fans: 18000 }),
    OV('sakura', 'Tạp chí Sakura Mode Tokyo', 'Sakura Mode', 'Tiếng Nhật', 4, { rep: 70, fans: 140000, stat: { visual: 70 } }, { title: 'Chụp ảnh bìa số đặc biệt tại Tokyo', days: 3, pay: 290 * TR, rep: 7, fans: 15000 }),
    OV('northline', 'Áo khoác Northline New York', 'Northline', 'Tiếng Anh', 5, { rep: 80, fans: 300000, stat: { visual: 74, acting: 50 } }, { title: 'Quay quảng cáo mùa đông tại New York', days: 5, pay: 560 * TR, rep: 8, fans: 24000 }),
    OV('jinyue', 'Trang sức Jin Yue Thượng Hải', 'Jin Yue', 'Tiếng Trung', 4, { rep: 74, fans: 180000, stat: { visual: 74 } }, { title: 'Dự lễ ra mắt bộ sưu tập ngọc bích', days: 3, pay: 340 * TR, rep: 7, fans: 17000 }),
    OV('siamsun', 'Nước giải khát Siam Sun', 'Siam Sun', 'Tiếng Thái', 4, { rep: 66, fans: 110000, stat: { improv: 50, visual: 62 } }, { title: 'Quay TVC và gặp fan tại Bangkok', days: 3, pay: 240 * TR, rep: 6, fans: 14000 }),
    OV('merlion', 'Đồng hồ Merlion Singapore', 'Merlion', 'Tiếng Anh', 4, { rep: 70, fans: 150000, stat: { visual: 70 } }, { title: 'Gương mặt đại diện khu vực Đông Nam Á', days: 3, pay: 310 * TR, rep: 7, fans: 15000 }),
    OV('aurelia', 'Tạp chí thời trang Aurelia London', 'Aurelia', 'Tiếng Anh', 5, { rep: 84, fans: 360000, stat: { visual: 78 } }, { title: 'Chụp ảnh bìa quốc tế tại London', days: 4, pay: 480 * TR, rep: 9, fans: 25000 }),
  ];
  D.PARTNERS.push(...D.OVERSEAS);
  D.OVERSEAS_CHANCE = 0.16;     // mỗi tuần, với mỗi nghệ sĩ đủ điều kiện
  D.OVERSEAS_LANG_K = 0.6;      // nói được tiếng của nhãn hàng: điều kiện danh tiếng/fan nhẹ hơn
  D.OVERSEAS_COOL = 75;

  /* ================= 11. GIẢI NGHỆ & NHÂN SỰ KỲ CỰU ================= */
  D.RETIRE_AGE = 32;
  D.RETIRE_TEXT = [
    'Thưa Chủ tịch, {name} xin gặp riêng tôi sáng nay. {why} Em ấy muốn dừng sự nghiệp biểu diễn, nhưng vẫn thương công ty lắm ạ.',
    'Chủ tịch ạ, {name} vừa nộp đơn xin giải nghệ. {why} Em ấy nói nếu được thì vẫn muốn ở lại góp sức cho lớp đàn em.',
  ];
  D.RETIRE_WHY = { age: '"Em đứng trên sân khấu đủ lâu rồi, giờ muốn nhường ánh đèn cho các bạn trẻ."', married: '"Em lập gia đình rồi, muốn có những buổi tối ăn cơm ở nhà."', tired: '"Em mệt rồi, mệt theo kiểu ngủ dậy cũng không hết."', long: '"Bao nhiêu năm theo nghề, em thấy mình đã đi trọn một vòng."', offer: '"Chủ tịch đã nói chuyện với em, và em nghĩ tới lúc rồi."' };
  D.LEGACY_ROLES = {
    trainer: { name: 'Huấn luyện viên', icon: '🎓', desc: 'Dạy đúng thế mạnh của mình, nhanh hơn thầy thuê ngoài. Có mặt trong hội đồng đánh giá thực tập sinh.' },
    manager: { name: 'Quản lý', icon: '🧑‍💼', desc: 'Hiểu nghề nên nghệ sĩ dưới tay đỡ hao sức và đỡ áp lực hơn.' },
    songwriter: { name: 'Nhạc sĩ sáng tác', icon: '🎼', desc: 'Viết nhạc cho cả công ty, không tốn phí sáng tác.' },
    head: { name: 'Trưởng phòng', icon: '🏢', desc: 'Giúp cả công ty: đàm phán dễ hơn, áp lực mọi người giảm nhẹ mỗi ngày. Mỗi công ty một người.' },
  };
  D.LEGACY_SALARY = { trainer: 26 * TR, manager: 22 * TR, songwriter: 30 * TR, head: 40 * TR };

  /* ================= 12. PHÒNG TRUYỀN THỐNG ================= */
  D.PLAQUES = [
    { key: 'gold', name: 'Đĩa Vàng', copies: 20000, color: '#F2C14E' }, { key: 'platinum', name: 'Đĩa Bạch Kim', copies: 80000, color: '#CFE0EA' }, { key: 'diamond', name: 'Đĩa Kim Cương', copies: 250000, color: '#A9E4F2' },
  ];
  D.STREAM_PLAQUES = [{ n: 1e6, name: 'Nút Triệu Lượt Nghe', color: '#B7C3FF' }, { n: 1e7, name: 'Nút Mười Triệu', color: '#FFC2D4' }, { n: 1e8, name: 'Nút Trăm Triệu', color: '#FFE08A' }];

  /* ================= 13. HỢP TÁC VỚI NGHỆ SĨ CÔNG TY KHÁC ================= */
  D.COLLABS = {
    duet: { name: 'Song ca', icon: '🎤', cost: 90 * TR, days: 6, acts: [['collabrec', 6]], fans: 1, rev: 1, rep: 3, desc: 'Một bài hát chung, ra mắt trên các nền tảng nhạc số' },
    jointmv: { name: 'Quay chung MV', icon: '🎬', cost: 180 * TR, days: 7, acts: [['collabrec', 4], ['mvshoot', 3]], fans: 1.5, rev: 1.6, rep: 4, desc: 'Bài hát kèm MV, cả hai cùng lên hình' },
    mega: { name: 'Đại nhạc hội chung', icon: '🏟️', cost: 700 * TR, days: 10, acts: [['rehearse', 8], ['perform', 2]], fans: 2.8, rev: 5.5, rep: 7, minFans: 60000, desc: 'Hai công ty chung một sân khấu lớn, hai đêm liền' },
  };
  D.COLLAB_GAP = 60;
  D.COLLAB_TITLES = ['Hai Đầu Thành Phố', 'Cùng Một Nhịp', 'Nửa Bài Hát', 'Gặp Nhau Giữa Đường', 'Đôi Ta Và Mưa', 'Chung Một Bầu Trời', 'Alo, Bạn Ơi', 'Vệ Tinh', 'Hát Cho Nhau', 'Ngoài Kia Có Bạn'];
  D.COLLAB_NEWS = {
    announce: ['⚡ {name} ({company}) và {other} ({agency}) bắt tay nhau trong dự án {kind}! Fan hai nhà đứng ngồi không yên.', '⚡ Chính thức: {name} × {other}, {kind} đầu tiên giữa {company} và {agency}.'],
    done: ['⚡ {kind} "{title}" của {name} và {other} lên sóng, từ khóa lên xu hướng chỉ sau một giờ!', '⚡ Fan hai nhà cùng hát theo "{title}": {name} và {other} ăn ý không ngờ.'],
    fansite: ['📸 Ảnh hậu trường {name} và {other} cười nghiêng ngả. Trạm hai nhà share chéo nha!', '📸 {name} chỉnh lại cổ áo cho {other} trước giờ ghi hình, dễ thương xỉu!'],
  };

  /* ================= 14. TIN ĐỒN HẸN HÒ (TỪ 7 TIM) ================= */
  D.RUMOR_TPL = [
    '🍿 {a} và {b} lại bị bắt gặp đi ăn khuya cùng nhau. Chỉ là bạn thôi hả ta?', '🍿 Để ý kỹ thì {a} và {b} đeo vòng tay giống hệt nhau đó mọi người ơi.', '🍿 Có người bảo {a} đợi {b} tan ca tới tận hai giờ sáng. Hóng tiếp!',
    '🍿 Ánh mắt {a} nhìn {b} trên sân khấu tối qua… thôi mình không nói gì thêm đâu.',
  ];
})();
