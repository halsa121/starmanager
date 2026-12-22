/* Dữ liệu tĩnh của game: tên, quê quán, tài năng, hoạt động, phòng, thoại... */
(function () {
  const G = (window.G = window.G || {});
  const D = (G.D = {});

  D.GAME_TITLE = 'Ươm Mầm Ngôi Sao';
  D.START_MONEY = 100000000;
  D.DAY_START = 7 * 60;   // 07:00
  D.DAY_END = 22 * 60;    // 22:00
  D.WORK_START = 8;       // giờ bắt đầu lịch tập
  D.WORK_END = 18;        // giờ kết thúc lịch tập
  D.SESSION_HOURS = [9, 11, 14, 16]; // mỗi mốc là 1 buổi tập hoàn thành
  D.MS_PER_MINUTE = 600;  // tốc độ x1: 0,6 giây thật = 1 phút trong game
  D.SPEEDS = [0, 1, 2, 4, 8];
  D.ALLOWANCE = 1500000;  // trợ cấp sinh hoạt / người / tháng
  D.HOSPITAL_FEE = 10000000;
  D.START_SKILL = [5, 25];    // chỉ số ban đầu của thực tập sinh: hát, nhảy, ứng biến, diễn xuất
  D.START_VISUAL = [15, 42];  // ngoại hình ban đầu
  D.HOSPITAL_DAYS = 30;
  D.DEBUT_COST = 20000000;
  D.MIN_TRAINING_DAYS = 30; // phải thực tập ít nhất 1 tháng mới được ra mắt
  D.GIFT_COST = 500000;
  D.LOAN_RATE = 0.012;
  D.SAVING_RATE = 0.005;
  D.LOAN_LIMIT = 300000000;
  D.MIN_TRAINEE_AGE = 13;


  D.STATS = {
    stamina: { name: 'Thể lực', short: 'Thể lực', color: '#7ED6A5' },
    vocal: { name: 'Thanh nhạc', short: 'Hát', color: '#FF9DB0' },
    dance: { name: 'Vũ đạo', short: 'Nhảy', color: '#FFC86B' },
    improv: { name: 'Ứng biến', short: 'Ứng biến', color: '#8FD3FF' },
    acting: { name: 'Diễn xuất', short: 'Diễn', color: '#C3A6FF' },
    visual: { name: 'Ngoại hình', short: 'Ngoại hình', color: '#FFB38A' },
  };
  D.STAT_KEYS = ['stamina', 'vocal', 'dance', 'improv', 'acting', 'visual'];
  D.SKILL_KEYS = ['vocal', 'dance', 'improv', 'acting', 'visual'];
  /* Danh hiệu khi chỉ số đạt 100. Thể lực đầy lại mỗi đêm nên phải giữ mức 100 nhiều sáng liên tiếp. */
  D.MAX_TITLES = {
    vocal: 'Giọng hát thiên thần',
    dance: 'Vũ vương',
    improv: 'Bậc thầy ứng biến',
    acting: 'Nghìn khuôn mặt',
    visual: 'Nhan sắc trời ban',
    stamina: 'Năng lượng vô tận',
    all: 'Ngôi sao toàn năng', // đủ cả 5 chỉ số kỹ năng
  };
  D.FULL_STAMINA_DAYS = 100;
  D.titleHow = (k) => (k === 'all' ? `Cả ${D.SKILL_KEYS.length} chỉ số ${D.SKILL_KEYS.map((x) => D.STATS[x].name.toLowerCase()).join(', ')} đều đạt 100` : k === 'stamina' ? `Giữ thể lực 100 suốt ${D.FULL_STAMINA_DAYS} buổi sáng liên tiếp` : `${D.STATS[k].name} đạt 100`);

  D.TALENT_CHANCE = 0.15;  // tài năng bẩm sinh là của hiếm: khoảng 1 trong 7 người, mỗi người tối đa một
  D.TALENTS = {
    pitch: { name: 'Cảm âm thiên phú', desc: 'Tập thanh nhạc có thể tăng tới +2.', stats: ['vocal'] },
    stage: { name: 'Bản năng sân khấu', desc: 'Tập vũ đạo có thể tăng tới +2.', stats: ['dance'] },
    method: { name: 'Nhập vai xuất thần', desc: 'Tập diễn xuất có thể tăng tới +2.', stats: ['acting'] },
    silver: { name: 'Khéo ăn khéo nói', desc: 'Tập ứng biến có thể tăng tới +2.', stats: ['improv'] },
    musical: { name: 'Tư duy âm nhạc', desc: 'Tập thanh nhạc và vũ đạo có thể tăng tới +2.', stats: ['vocal', 'dance'] },
    iron: { name: 'Sức bền dẻo dai', desc: 'Ít hao thể lực khi tập, hồi sức nhanh hơn.', stats: ['stamina'] },
    camera: { name: 'Hút ống kính', desc: 'Tập tạo dáng có thể tăng tới +2, hút fan nhanh hơn.', stats: ['visual'] },
  };

  /* Hoạt động có thể xếp lịch. fee = phí đào tạo mỗi buổi (điện nước, phòng, dụng cụ),
     luôn bị trừ kể cả khi chưa có huấn luyện viên. Nghỉ ngơi miễn phí. */
  D.ACTIVITIES = {
    vocal: { name: 'Tập thanh nhạc', short: 'Thanh nhạc', stat: 'vocal', room: 'vocal', drain: 5, fee: 60000, color: '#FFC2CF', icon: '♪' },
    dance: { name: 'Tập vũ đạo', short: 'Vũ đạo', stat: 'dance', room: 'dance', drain: 7, fee: 60000, color: '#FFE08A', icon: '✦' },
    acting: { name: 'Tập diễn xuất', short: 'Diễn xuất', stat: 'acting', room: 'acting', drain: 5, fee: 50000, color: '#D9C8FF', icon: '◆' },
    improv: { name: 'Tập ứng biến', short: 'Ứng biến', stat: 'improv', room: 'improv', drain: 4, fee: 40000, color: '#BFE6FF', icon: '?' },
    posing: { name: 'Tập tạo dáng', short: 'Tạo dáng', stat: 'visual', room: 'acting', drain: 4, fee: 40000, color: '#FFD0B5', icon: '✿' },
    rest: { name: 'Nghỉ ngơi', short: 'Nghỉ ngơi', stat: null, room: 'lounge', restore: 7, color: '#C9F0D6', icon: 'z' },
  };
  D.ACTIVITY_KEYS = ['vocal', 'dance', 'acting', 'improv', 'posing', 'rest'];

  /* Các phòng trong công ty */
  D.ROOMS = {
    ceo: { name: 'Phòng CEO', color: '#FFF1B8', desc: 'Bàn làm việc của bạn, nơi bàn chuyện lớn.' },
    vocal: { name: 'Phòng Thanh nhạc', color: '#FFD6CC', desc: 'Mút tiêu âm, đàn phím và micro.' },
    dance: { name: 'Phòng Vũ đạo', color: '#FFE9A8', desc: 'Gương lớn, sàn gỗ, loa thùng.' },
    acting: { name: 'Phòng Diễn xuất', color: '#E3D9FF', desc: 'Sân khấu mini và góc chụp ảnh.' },
    improv: { name: 'Phòng Ứng biến', color: '#D4ECFF', desc: 'Bảng trắng, ghế lười, thùng đạo cụ.' },
    lounge: { name: 'Phòng nghỉ', color: '#CDEFD9', desc: 'Sofa, TV và tủ lạnh đầy đồ ăn vặt.' },
  };
  D.ROOM_KEYS = ['ceo', 'vocal', 'dance', 'acting', 'improv', 'lounge'];

  /* Chăm sóc nhan sắc */
  D.TREATMENTS = {
    skincare: { name: 'Chăm sóc da & tạo kiểu', cost: 3000000, visual: [1, 2], minAge: 0, downtime: 0, mood: 5, desc: 'Đi spa, cắt tóc, chọn đồ mới.' },
    braces: { name: 'Niềng răng', cost: 35000000, visual: [4, 4], minAge: 0, downtime: 0, wearDays: 120, mood: -5, desc: 'Đeo niềng 120 ngày, tháo xong răng đều đẹp.' },
    veneers: { name: 'Bọc răng sứ', cost: 45000000, visual: [3, 5], minAge: 18, downtime: 7, mood: 0, desc: 'Cần 7 ngày hồi phục.' },
    botox: { name: 'Tiêm filler / Botox', cost: 15000000, visual: [2, 3], minAge: 18, downtime: 3, mood: 0, desc: 'Cần 3 ngày hồi phục.' },
    surgery: { name: 'Phẫu thuật thẩm mỹ', cost: 120000000, visual: [7, 10], minAge: 18, downtime: 30, mood: -10, desc: 'Cần 30 ngày hồi phục, rủi ro tâm lý.' },
  };
  D.TREATMENT_KEYS = ['skincare', 'braces', 'veneers', 'botox', 'surgery'];

  /* ---- Tên & lý lịch ---- */
  D.VN_LAST = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Lý', 'Trịnh', 'Mai', 'Đinh', 'Lâm', 'Trương', 'Cao', 'Lương', 'Tạ', 'Hà', 'Tô', 'Châu', 'Quách', 'Kiều', 'Đoàn', 'La', 'Thái', 'Từ', 'Vương'];
  D.VN_MID_M = ['Văn', 'Minh', 'Đức', 'Quang', 'Gia', 'Hoàng', 'Thành', 'Hữu', 'Anh', 'Tuấn', 'Nhật', 'Bảo'];
  D.VN_MID_F = ['Thị', 'Ngọc', 'Thu', 'Bảo', 'Khánh', 'Minh', 'Hoài', 'Phương', 'Mai', 'Thảo', 'Gia', 'Diệu'];
  D.VN_FIRST_M = ['Khang', 'Huy', 'Nam', 'Bảo', 'Phúc', 'Long', 'Khoa', 'Duy', 'Tùng', 'Kiên', 'Quân', 'Hiếu', 'Đạt', 'Sơn', 'Vũ', 'Thịnh', 'Lâm', 'An'];
  D.VN_FIRST_F = ['Linh', 'Trang', 'Vy', 'Ngân', 'Hà', 'My', 'Anh', 'Chi', 'Thư', 'Nhi', 'Hân', 'Quỳnh', 'Uyên', 'Trâm', 'Yến', 'Diệp', 'Ngọc', 'An'];
  D.VN_HOMETOWNS = [
    'TP. Hồ Chí Minh', 'Hà Nội', 'Đà Lạt, Lâm Đồng', 'TP. Huế', 'Đà Nẵng', 'Cần Thơ', 'Hạ Long, Quảng Ninh',
    'Nha Trang, Khánh Hòa', 'Vũng Tàu, TP. Hồ Chí Minh', 'Vinh, Nghệ An', 'Hải Phòng', 'Buôn Ma Thuột, Đắk Lắk',
    'Quy Nhơn, Gia Lai', 'Biên Hòa, Đồng Nai', 'Mỹ Tho, Đồng Tháp', 'Rạch Giá, An Giang', 'Phan Thiết, Lâm Đồng',
    'Thái Nguyên', 'Hội An, Đà Nẵng', 'Sa Pa, Lào Cai', 'Bắc Ninh', 'Nam Định, Ninh Bình',
  ];

  D.FOREIGN = [
    {
      nationality: 'Hàn Quốc', native: 'Tiếng Hàn',
      towns: ['Seoul', 'Busan', 'Daegu', 'Incheon', 'Gwangju'],
      male: ['Kim Min-jun', 'Park Ji-hoon', 'Lee Do-yoon', 'Choi Seung-woo', 'Kang Tae-hyun'],
      female: ['Kim Ha-eun', 'Park Seo-yeon', 'Lee Ji-woo', 'Choi Yu-na', 'Jung Soo-ah'],
    },
    {
      nationality: 'Nhật Bản', native: 'Tiếng Nhật',
      towns: ['Tokyo', 'Osaka', 'Kyoto', 'Fukuoka', 'Sapporo'],
      male: ['Sato Haruto', 'Tanaka Ren', 'Suzuki Sota', 'Takahashi Yuto'],
      female: ['Sato Yui', 'Tanaka Hina', 'Suzuki Aoi', 'Yamamoto Mei'],
    },
    {
      nationality: 'Thái Lan', native: 'Tiếng Thái',
      towns: ['Bangkok', 'Chiang Mai', 'Phuket', 'Khon Kaen'],
      male: ['Nattawut Srisuk', 'Thanawat Chaiyo', 'Kittipong Boonma'],
      female: ['Pimchanok Wong', 'Siriporn Kaew', 'Natcha Suksai'],
    },
  ];

  D.PERSONALITIES = ['Hoạt bát', 'Trầm tính', 'Lạc quan', 'Cầu toàn', 'Hài hước', 'Nhút nhát', 'Tự tin', 'Chăm chỉ',
    'Hơi lười', 'Nóng tính', 'Tình cảm', 'Thẳng thắn', 'Mơ mộng', 'Tham vọng', 'Điềm đạm', 'Tinh nghịch'];
  D.LIKES = ['trà sữa', 'mèo', 'cún cưng', 'chơi game', 'đọc truyện tranh', 'đi biển', 'bún bò', 'cà phê sữa đá',
    'hát karaoke', 'chụp ảnh', 'nấu ăn', 'đi mua sắm', 'phim kinh dị', 'ngủ nướng', 'đồ ngọt', 'bóng rổ', 'trà đào', 'xem anime'];
  D.DISLIKES = ['dậy sớm', 'rau mùi', 'trời nóng', 'côn trùng', 'đồ cay', 'chờ đợi', 'chỗ ồn ào', 'thi cử',
    'mưa dầm', 'sầu riêng', 'đám đông', 'chạy bộ', 'mướp đắng', 'bị chê'];
  D.MBTI = ['INTJ', 'INTP', 'ENTJ', 'ENTP', 'INFJ', 'INFP', 'ENFJ', 'ENFP', 'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ', 'ISTP', 'ISFP', 'ESTP', 'ESFP'];
  D.EXTRA_LANGS = ['Tiếng Anh', 'Tiếng Hàn', 'Tiếng Nhật', 'Tiếng Trung', 'Tiếng Thái', 'Tiếng Pháp'];
  D.LANG_LEVELS = ['cơ bản', 'khá', 'giỏi'];

  /* ---- Thoại (luôn gọi CEO bằng tên) ---- */
  D.LINES = {
    greet: [
      'Sếp ơi, hôm nay mình làm gì đây ạ?',
      'Chào sếp! Em tới rồi nè.',
      'Sếp ăn sáng chưa? Em mua dư một ổ bánh mì nè.',
      'Hôm nay em thấy sung lắm, sếp cứ giao việc đi!',
      'Ủa sếp, sao nhìn mặt căng thẳng vậy? Có em đây mà.',
    ],
    happy: [
      'Hôm nay vui ghê! Cảm ơn sếp nha.',
      'Em thấy mình tiến bộ rõ luôn á, sếp thấy không?',
      'Có sếp lo hết nên em chỉ việc tập thôi, sướng ghê.',
      'Tập xong được ăn {like} thì hết sẩy luôn!',
      'Em hứa sẽ thành ngôi sao để sếp tự hào!',
    ],
    normal: [
      'Dạ, em vẫn ổn ạ. Sếp cần gì cứ nói em nha.',
      'Nhắc tới {like} là em hết mệt liền á, sếp.',
      'Em đang cố từng chút một nè sếp.',
      'Sếp có biết em ghét nhất là {dislike} không? Thiệt đó!',
    ],
    tired: [
      'Sếp ơi... em đuối quá rồi...',
      'Cho em nghỉ xíu được không sếp? Chân em run luôn rồi.',
      'Em mệt muốn xỉu, chắc phải ngủ một giấc thật dài...',
      'Thể lực em sắp cạn rồi sếp ơi, cứu em với.',
    ],
    sad: [
      'Dạo này em hơi buồn... Sếp có rảnh nói chuyện với em không?',
      'Em sợ mình không đủ giỏi, sếp ạ...',
      'Hôm nay em không có tâm trạng lắm...',
      'Em nhớ nhà quá sếp ơi.',
    ],
    hospital: [
      'Em xin lỗi đã làm sếp lo... Em sẽ mau khỏe lại.',
      'Đồ ăn bệnh viện chán lắm sếp ơi, nhớ {like} ghê.',
    ],
    recovering: [
      'Em đang trong thời gian hồi phục, sếp đợi em chút nha.',
      'Còn hơi đau nhưng em ổn mà sếp.',
    ],
    talk: [
      'Hihi, nói chuyện với sếp vui ghê, em thấy nhẹ lòng hẳn.',
      'Thật ra em định nói lâu rồi... cảm ơn sếp đã tin em.',
      'Sếp biết không, hồi nhỏ em từng mơ được đứng trên sân khấu lớn đó.',
      'Lần sau sếp rủ em đi ăn {like} nha!',
      'Em kể sếp nghe chuyện này, nhưng phải giữ bí mật đó nha...',
    ],
    talkDone: [
      'Hôm nay mình nói chuyện nhiều rồi mà sếp, mai nói tiếp nha!',
      'Em phải đi tập đây, tối nay nói chuyện tiếp nha sếp.',
    ],
    gift: [
      'Trời ơi, quà cho em hả? Em cảm động quá sếp ơi!',
      'Ơ, đúng thứ em thích luôn! Sao sếp biết hay vậy?',
      'Em sẽ giữ món này thật kỹ, cảm ơn sếp nhiều lắm!',
    ],
    debut: [
      'Em... em được ra mắt thật hả sếp? Em sẽ không làm sếp thất vọng đâu!',
      'Đây là ngày em chờ đợi cả đời! Cảm ơn sếp nhiều lắm!',
    ],
    candidate: [
      'Dạ, em chào sếp ạ! Em mong được về công ty mình lắm.',
      'Em tuy chưa giỏi nhưng chăm lắm, sếp chọn em nha!',
      'Em có đam mê và lì đòn lắm ạ, sếp cứ thử em đi!',
      'Ước mơ của em là được đứng trên sân khấu lớn, sếp ạ.',
    ],
  };

  /* Chỉ nói, chỉ viết khi công ty còn ở tầng hầm */
  D.BASEMENT_LINES = [
    'Tầng hầm hơi bí nhưng ấm cúng ha sếp.',
    'Mai mốt mình lên mặt đường, em được đứng cạnh cửa sổ nha sếp.',
    'Dưới này tập khuya thoải mái, không sợ hàng xóm la sếp ạ.',
  ];
  D.BASEMENT_DIARY = [
    'Tập thêm một chút sau giờ, đèn tầng hầm chập chờn hơi sợ.',
    'Trưa leo cầu thang lên phố phơi nắng mười phút rồi lại xuống tập tiếp.',
    'Tầng hầm bắt sóng yếu, muốn gọi về nhà phải đứng ngay chân cầu thang.',
  ];

  /* Chuyện thường ngày ghi vào nhật ký */
  D.DIARY_FLAVOR = [
    'Trốn tập 5 phút để ăn vặt, may mà không ai thấy.',
    'Xem lại video tập luyện, tự thấy mình có tiến bộ.',
    'Gọi điện về nhà, mẹ dặn nhớ ăn uống đầy đủ.',
    'Tập thêm một chút sau giờ, cả tòa nhà yên ắng hơi sợ.',
    'Ngồi nghe nhạc một mình, nghĩ về ước mơ ngày xưa.',
    'Lén tập nhảy trước gương trong nhà vệ sinh.',
    'Viết vài câu hát linh tinh vào sổ tay.',
  ];

  D.PAIR_EVENTS = [
    '{a} và {b} rủ nhau đi ăn bún sau giờ tập.',
    '{a} chỉ {b} một động tác khó, hai đứa cười muốn xỉu.',
    '{a} và {b} thức khuya tâm sự chuyện gia đình.',
    '{a} chia cho {b} nửa ly trà sữa.',
    '{a} và {b} cãi nhau nhỏ vì bài hát yêu thích, rồi làm lành ngay.',
  ];

  /* Thang 10 tim, mỗi tim 100 điểm. Nhãn 7–9 tim còn tùy người đó là ai (xem Artists.heartLabel) */
  D.HEART_MAX = 10;
  D.HEART_CAP = 999;
  D.HEART_LABELS = { 1: 'Quen biết', 2: 'Quen biết', 3: 'Hơi thân', 4: 'Hơi thân', 5: 'Thân thiết', 6: 'Thân thiết', 7: 'Rất thân', 8: 'Rất thân', 9: 'Tri âm', 10: 'Tri kỷ' };
  D.HEART_COLLAB = 400;   // 5 tim: mời hợp tác với nghệ sĩ công ty khác
  D.HEART_CRUSH = 600;    // 7 tim: dễ bị đồn hẹn hò
  D.HEART_DATING = 800;   // 9 tim: hẹn hò
  D.HEART_SOUL = 900;     // 10 tim: tri kỷ, giữ đủ 30 ngày thì xin cưới
})();
