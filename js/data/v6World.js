/* V6: số liệu và câu chữ cho thu mua công ty, tuyển sinh toàn cầu, đại gia đình công ty, con của nghệ sĩ */
(function () {
  const D = window.G.D, TR = 1e6, TY = 1e9;

  /* ======================= THU MUA CÔNG TY ======================= */
  D.MA_LEVEL = 8;                              // cấp công ty tối thiểu để thu mua
  D.MA_TARGET = 4;                             // chỉ mua được công ty cấp 1–4
  D.MA_SLOTS = { 8: 1, 9: 2, 10: 3 };          // số công ty con tối đa theo cấp
  D.MA_PRICE = { 1: 2.4 * TY, 2: 4.2 * TY, 3: 7.5 * TY, 4: 13 * TY };
  D.MA_TROUBLE = 4;                            // từ mức này thì chịu bán
  D.MA_GAP = 90;                               // hai vụ mua cách nhau ít nhất bấy nhiêu ngày
  D.MA_SONG = 5 * TR;                          // mỗi bài trong kho nhạc đem về mỗi tháng
  D.MA_STATE = [
    [8, 'Bên bờ phá sản', '#E8505B'], [6, 'Nợ lương nhiều tháng', '#F2784B'], [4, 'Thua lỗ kéo dài', '#F2A93B'], [0, 'Hoạt động ổn định', '#7ED6A5'],
  ];
  D.MA_NEWS = {
    trouble: [['{agency} bị đồn nợ lương nhân viên', 'Ba sản phẩm liên tiếp không lọt bảng xếp hạng, công ty đang tìm người góp vốn.'], ['{agency} đóng cửa hai phòng tập để cắt chi phí', 'Nguồn tin nói ban giám đốc đã gõ cửa vài công ty lớn.']],
    done: [['{company} mua lại {agency}, lập công ty con', 'Toàn bộ nghệ sĩ và kho nhạc được giữ nguyên. Đây là thương vụ lớn nhất làng giải trí từ đầu năm.'], ['Chính thức: {agency} về chung nhà với {company}', 'Nghệ sĩ của {agency} vẫn giữ tên công ty cũ, nay có thêm nguồn lực từ {company}.']],
    move: ['{name} chuyển từ {from} sang {to}', 'Đây là bước chuyển trong nội bộ, mọi hoạt động của nghệ sĩ không bị gián đoạn.'],
  };
  D.MA_DIARY = ['Công ty mình về chung nhà với {company}. Lo một chút, mà cũng mong một chút.', 'Bảng tên trên cửa được gắn thêm một dòng nhỏ. Từ nay có Chủ tịch mới.', 'Chủ tịch mới xuống tận phòng tập chào từng người. Không giống mình tưởng.'];
  D.PROMO_COST = 40 * TR;
  D.PROMO_GAP = 30;

  /* ======================= TUYỂN SINH TOÀN CẦU ======================= */
  D.GLOBAL_LEVEL = 4;
  D.GLOBAL_DAYS = 10;           // đoàn tuyển sinh đi bấy nhiêu ngày
  D.GLOBAL_KEEP = 21;           // danh sách trúng tuyển giữ bấy nhiêu ngày
  D.GLOBAL_GAP = 75;            // nghỉ giữa hai chuyến
  D.GLOBAL_FEE = 35 * TR;       // thủ tục đưa một bạn về Việt Nam
  D.GLOBAL_LANDS = [
    { key: 'kr', nation: 'Hàn Quốc', city: 'Seoul', cost: 120 * TR, top: ['dance', 'vocal'], color: '#CFE3F7', talk: 'Bốn trăm người xếp hàng từ năm giờ sáng. Bên này các bạn nhảy đều như một.' },
    { key: 'jp', nation: 'Nhật Bản', city: 'Tokyo', cost: 130 * TR, top: ['improv', 'visual'], color: '#FFE0EA', talk: 'Các bạn rất lễ phép, mà lên sân khấu là đổi hẳn sang người khác.' },
    { key: 'th', nation: 'Thái Lan', city: 'Bangkok', cost: 80 * TR, top: ['visual', 'dance'], color: '#FFF0B8', talk: 'Ai cũng cười tươi, tập giữa trưa ba mươi tám độ mà không than câu nào.' },
    { key: 'cn', nation: 'Trung Quốc', city: 'Thượng Hải', cost: 110 * TR, top: ['acting', 'dance'], color: '#FFD9D0', talk: 'Có bạn học múa cổ điển từ năm bốn tuổi. Xoay một vòng cả ban giám khảo im phăng phắc.' },
    { key: 'us', nation: 'Mỹ', city: 'Los Angeles', cost: 180 * TR, top: ['vocal', 'improv'], color: '#DDF3E4', talk: 'Giọng nào giọng nấy đầy phòng, có bạn hát xong cảm ơn bằng một câu tiếng Việt học vội.' },
  ];

  /* ======================= ĐẠI GIA ĐÌNH CÔNG TY ======================= */
  Object.assign(D.ACTIVITIES, {
    sportsday: { name: 'Ngày hội thể thao công ty', short: 'Hội thao', stat: null, room: null, drain: 2, color: '#BFEBC8', icon: '⚑', fun: true },
    famconcert: { name: 'Concert đại gia đình', short: 'Concert chung', stat: 'vocal', room: null, drain: 5, color: '#FFC3E1', icon: '♫', work: true },
    promo: { name: 'Quảng bá chung', short: 'Quảng bá', stat: 'improv', room: null, drain: 4, color: '#D8CCFF', icon: '★', work: true },
  });
  Object.assign(D.WORK_TIME, { sportsday: 'day', famconcert: 'full', promo: 'half' });
  ['sportsday', 'famconcert'].forEach((k) => { if (!D.CURFEW_ANY.includes(k)) D.CURFEW_ANY.push(k); });
  Object.assign(D.STRESS_ACT, { sportsday: [-4, 100], famconcert: [2.4, 78], promo: [2, 74] });
  D.FAM_MIN = 5;
  D.FAM = {
    concert: { key: 'concert', act: 'famconcert', name: 'Concert đại gia đình', icon: '🎤', cost: 220 * TR, ticket: 650000, wait: 14, time: '08:00–22:00' },
    sports: { key: 'sports', act: 'sportsday', name: 'Ngày hội thể thao', icon: '🏅', cost: 15 * TR, wait: 6, time: '08:00–18:00' },
  };
  D.FAM_POST = {
    concert: ['🎤 Lần đầu đứng chung một sân khấu với tất cả mọi người trong công ty. Cảm ơn vì đã thắp sáng cả khán đài!', '📸 Khoảnh khắc cả công ty {company} nắm tay cúi chào. Ảnh này xứng đáng treo tường.', '💞 Fan của {a} và fan của {b} đổi lightstick cho nhau ở hàng ghế B. Hòa bình thế giới là đây.', '📸 {a} bế {b} chạy vòng quanh sân khấu lúc hạ màn. Ai có bản nét hơn không?'],
    sports: ['🏅 {a} chạy tiếp sức tuột cả giày mà vẫn về nhất, {b} đứng cuối đường ôm bụng cười.', '📸 Đội kéo co của {company} ngã dây chuyền. Đếm đủ người, không ai bị thương, chỉ có tóc là hỏng.', '😂 {a} ném bóng rổ mười quả trượt mười quả, vẫn giơ tay chào khán đài như vừa vô địch.'],
  };
  D.FAM_DIARY = {
    concert: ['Cả công ty hát chung bài cuối. Nhìn sang ai cũng khóc, tự nhiên mình cũng khóc.', 'Lần đầu được đứng cùng sân khấu với các anh chị. Tay run mà lòng ấm.', 'Mười hai tiếng ở sân vận động. Giọng khản đặc. Muốn làm lại lần nữa.'],
    sports: ['Đội mình thua kéo co nhưng thắng phần ăn dưa hấu.', 'Chạy tiếp sức với {other}. Hai đứa rớt gậy hai lần, cười không thở nổi.', 'Nắng, mồ hôi, nước chanh. Lâu lắm rồi mới có một ngày không nghĩ gì.'],
  };

  /* ======================= CON CỦA NGHỆ SĨ ======================= */
  D.F2_WAIT = 270;              // cưới bao lâu thì có thể có tin vui
  D.F2_CHANCE = 0.035;          // mỗi tháng
  D.F2_MAX = 2;
  D.F2_GAP = 540;
  D.F2_DUE = 45;                // báo tin rồi bấy nhiêu ngày thì bé chào đời
  D.F2_ACTOR_AGE = 8;
  D.F2_TRAINEE_AGE = 11;
  D.F2_NEWS = {
    due: [['{a} và {b} sắp chào đón con đầu lòng', 'Hai nghệ sĩ thông báo tin vui tới công ty trước tiên rồi mới gửi tới người hâm mộ.'], ['Tin vui đầu tháng: gia đình {a} – {b} sắp có thêm thành viên', '{company} chúc mừng và cho biết mọi lịch trình đã được sắp xếp lại.']],
    more: [['{a} và {b} sắp có thêm một bé nữa', 'Nhà sắp chật rồi, cặp đôi đùa với phóng viên.']],
    born: [['{a} và {b} đón {sex} chào đời', '"Bé khỏe, mẹ khỏe, bố thì chưa ngủ được phút nào", gia đình chia sẻ.'], ['Chào mừng {kid}! Con của {a} và {b} đã chào đời', 'Tủ quần áo của bé nghe nói đã đầy trước khi bé ra đời, nhờ công người hâm mộ.']],
    debut: [['Con của {a} và {b} chính thức bước vào nghề', '{kid}, {age} tuổi, ký với {company}. "Con tự xin đi, không ai ép cả", gia đình nói.'], ['{kid}, "bé cưng quốc dân" ngày nào, giờ đã là người của {company}', 'Khán giả từng xem ảnh thôi nôi của bé nay lại xem bé tập đi trên sân khấu.']],
  };
  D.F2_ASK = [
    'Chủ tịch ơi, {kid} nhà em năm nay {age} tuổi rồi. Tối nào cũng đứng trước gương cầm lược hát. Con xin em cho đi tập, em nói phải hỏi Chủ tịch đã.',
    'Hôm qua {kid} ghé phòng tập, đứng xem ba tiếng không chớp mắt. Về nhà con nói "con muốn làm giống mẹ, giống bố". Chủ tịch nghĩ sao ạ?',
    '{kid} vừa được thầy cô chọn đóng vở kịch của trường, diễn hay tới mức cả hội trường đứng dậy. Em không ép, nhưng con thích lắm Chủ tịch ạ.',
  ];
  D.BABY_SAY = ['Chủ tịch ơi, em có chuyện này muốn nói với Chủ tịch đầu tiên… Em sắp được làm {role} rồi ạ!', 'Sếp ngồi xuống đã nha. Ngồi chưa ạ? Nhà em sắp có em bé!'];
})();
