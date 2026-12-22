/* V6 – Khung giờ trong ngày: 4 buổi ban ngày + buổi tối, thời lượng từng loại lịch, trường học của người dưới 18 tuổi */
(function () {
  const G = (window.G = window.G || {});
  const D = G.D;

  D.SLOTS = [
    { name: 'Buổi 1', part: 'Sáng 1', from: 8, to: 10 },
    { name: 'Buổi 2', part: 'Sáng 2', from: 10, to: 12 },
    { name: 'Buổi 3', part: 'Chiều 1', from: 14, to: 16 },
    { name: 'Buổi 4', part: 'Chiều 2', from: 16, to: 18 },
    { name: 'Buổi tối', part: 'Tối', from: 19, to: 22, evening: true },
  ];
  D.EVENING = 4;
  D.DAY_SLOTS = [0, 1, 2, 3];
  D.ALL_SLOTS = [0, 1, 2, 3, 4];
  D.SESSION_HOURS = [10, 12, 16, 18]; // giờ kết thúc từng buổi ban ngày
  D.LUNCH = [12, 14];
  D.LUNCH_STAMINA = 3;
  D.PACKED_DRAIN = 8;                 // kín cả 4 buổi: cuối ngày mệt thêm
  D.FREE_STAMINA = 3;                 // mỗi buổi trống: nghỉ nhẹ
  D.OVERTIME_K = 1.4;                 // tập thêm buổi tối tốn sức hơn

  /* Thời lượng: các khung giờ có thể chọn cho từng loại việc (theo thứ tự ưu tiên khi không trộn) */
  const ONE = [[0], [1], [2], [3]], HALF = [[0, 1], [2, 3]], DAY = [[0, 1, 2, 3]], FULL = [[0, 1, 2, 3, 4]], NIGHT = [[4]];
  D.SLOT_SETS = { one: ONE, half: HALF, day: DAY, full: FULL, night: NIGHT, late: [[2, 3, 4]], dusk: [[3, 4]] };
  D.WORK_TIME = {
    job: 'half', record: 'one', collabrec: 'one', audition: 'one', presscon: 'one', styling: 'one',
    mvshoot: 'half', filming: 'half', reality: 'half', rehearse: 'half', predebut: 'half', cinetour: 'half',
    survival: 'day', sportsday: 'day',
    premiere: 'night', perform: 'night',
    tour: 'full', overseas: 'full', award: 'full', wedding: 'full', vacation: 'full', projectgroup: 'full', famconcert: 'full',
  };
  /* Biểu diễn: mỗi loại sân khấu một khung giờ */
  D.SHOW_TIME = { lounge: 'night', event: 'half', festival: 'dusk', fanmeeting: 'half', fancon: 'late', concert: 'full', musicshow: 'night' };
  /* Sống trọn trong chương trình hoặc đi xa: khóa cả ngày, việc học do nơi đó sắp xếp */
  D.CAMP_ACTS = ['survival', 'vacation', 'projectgroup'];
  /* Sự kiện lớn được phép đi qua giờ nghỉ tối của người dưới 18 tuổi */
  D.CURFEW_ANY = ['award', 'famconcert', 'tour', 'overseas', 'wedding', 'projectgroup', 'vacation', 'survival'];
  D.CURFEW_WEEKEND = ['perform']; // chỉ tối thứ Bảy, Chủ nhật

  /* Công việc đối tác: đoán độ dài theo tên việc */
  D.jobTime = function (title) {
    const t = String(title).toLowerCase();
    if (/buổi tối|đêm/.test(t)) return 'night';
    if (/một ngày|du lịch|kỳ nghỉ|phim ngắn|tvc|truyền hình|toàn cầu|toàn quốc|show áo dài|show thu đông/.test(t)) return 'day';
    if (/phỏng vấn|podcast|chụp|ảnh|lookbook|radio|livestream|đăng bài|chuyên mục|mở hộp|đập hộp|đeo |cắt băng|hàng ghế|talkshow|thực đơn/.test(t)) return 'one';
    return 'half';
  };

  /* Hoạt động mới */
  Object.assign(D.ACTIVITIES, {
    gym: { name: 'Rèn thể lực', short: 'Thể lực', stat: 'stamina', room: 'dance', drain: 3, fee: 30000, color: '#CDEBC0', icon: '⚡', fitness: true },
    school: { name: 'Đi học văn hóa', short: 'Đi học', stat: null, room: null, drain: 1, color: '#CFE3F7', icon: '✎', lock: true },
    selfstudy: { name: 'Tự học & nghỉ ngơi', short: 'Tự học', stat: null, room: null, drain: 0, color: '#E4DDF5', icon: '☾', lock: true },
    live: { name: 'Livestream', short: 'Livestream', stat: 'improv', room: null, drain: 0, color: '#FFB5D0', icon: '●', lock: true },
  });
  if (!D.ACTIVITY_KEYS.includes('gym')) D.ACTIVITY_KEYS.splice(D.ACTIVITY_KEYS.indexOf('rest') < 0 ? D.ACTIVITY_KEYS.length : D.ACTIVITY_KEYS.indexOf('rest'), 0, 'gym');
  /* Môn có thể đặt trong thời khóa biểu */
  D.PLAN_KEYS = ['vocal', 'dance', 'acting', 'improv', 'posing', 'langclass', 'gym', 'rest'];
  D.STRESS_ACT.gym = [0.6, 50];
  D.STRESS_ACT.school = [0.9, 58];
  D.STRESS_ACT.selfstudy = [-0.6, 100];
  D.STRESS_ACT.live = [1.4, 70];
  D.STRESS_FREE = 0.35;          // một buổi trống ban ngày giảm áp lực
  D.STRESS_FREE_NIGHT = 0.12;    // tối được nghỉ ở nhà
  D.STRESS_PACKED = 0.9;         // kín cả 4 buổi
  D.STRESS_PACKED_NIGHT = 2;     // kín 4 buổi và làm cả tối
  D.CURFEW_STRESS = 4;           // người dưới 18 tuổi đi làm khuya
  D.CURFEW_GOSSIP = 0.14;

  /* Khóa ngoại ngữ 2 tháng, mỗi ngày 2 buổi là đủ lên một bậc */
  D.LANG_CLASS_SESSIONS = 110;

  /* Chương trình âm nhạc cuối tuần/buổi tối */
  D.SHOW_TYPES.musicshow = { name: 'Sân khấu chương trình âm nhạc', fans: 600, capacity: 0, ticket: 0, venue: 0, prep: 1, perform: 1, payIn: 7000000 };
  if (!D.SHOW_KEYS.includes('musicshow')) D.SHOW_KEYS.splice(1, 0, 'musicshow');

  D.CURFEW_DIARY = [
    'Hơn mười giờ đêm mới về tới ký túc xá. Bài tập Toán vẫn còn nguyên trên bàn.',
    'Tối nay diễn xong thì ngủ gục luôn trên xe. Mai còn tiết kiểm tra đầu giờ nữa…',
    'Được đứng dưới ánh đèn thì vui thật, mà mắt cứ díp lại. Mong mai thầy không gọi lên bảng.',
    'Chị quản lý đưa về tận cửa phòng, dặn uống sữa rồi ngủ ngay. Mình mệt quá, tẩy trang mà nhắm cả mắt.',
  ];
  D.CURFEW_POST = [
    '🍿 Công ty ép nghệ sĩ tuổi teen chạy lịch khuya? {name} bị bắt gặp rời hậu trường lúc gần nửa đêm, sáng mai vẫn phải đi học.',
    '🍿 Netizen tranh cãi chuyện {name} mới {age} tuổi mà vẫn diễn tới khuya. "Các cháu cần ngủ chứ không cần lightstick" là bình luận được thích nhiều nhất.',
    '🍿 {name} ngủ gật trên xe sau lịch tối, ảnh lan khắp Phở bò. Phụ huynh nhà người ta bắt đầu sốt ruột rồi kìa {company}.',
  ];
  D.ADULT_DIARY = 'Hôm nay tròn 18 tuổi! Từ mai buổi sáng không phải chạy tới trường nữa, được tập cả ngày với mọi người.';
})();
