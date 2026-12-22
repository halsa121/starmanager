/* Trạng thái game + lưu/tải LocalStorage */
(function () {
  const G = (window.G = window.G || {});
  const D = G.D;
  const SAVE_KEY = 'uomMamNgoiSao.save.v1';

  G.state = null;

  G.newState = function (ceo, artists) {
    const s = {
      version: 1,
      createdAt: Date.now(),
      ceo: { companyName: ceo.companyName.trim() },
      money: D.START_MONEY,
      day: 0,
      minute: D.DAY_START,
      speed: 1,
      officeLevel: 1, officeScale: 10, // thang 10 cấp
      staff: [], // V1 chưa tuyển nhân viên; giữ chỗ cho lương nhân viên
      artists: [],
      schedules: [],
      bank: { loan: 0, savings: 0, account: String(Math.floor(1e9 + Math.random() * 9e9)), history: [] },
      ledger: { income: [], expense: [] },
      dayEnded: false,
      lastSummary: null,
      currentRoom: 'ceo',
      eventQueue: [],
      contractNo: 0,
      warnedToday: {},
    };
    G.migrate(s);
    artists.forEach((a) => G.Artists.recruit(a, s));
    return s;
  };

  /* Nâng cấp bản lưu lên phiên bản 2 (giữ nguyên dữ liệu cũ, chỉ bổ sung trường mới) */
  G.migrate = function (s) {
    s.staff = s.staff || [];
    s.ownedLevels = s.ownedLevels || [];
    if (!s.officeScale) {
      // Bản lưu cũ có 5 cấp trụ sở: quy sang thang 10 cấp (cấp 5 cũ = cấp 10), phòng tập giữ đồ đạc tương xứng
      const map = (l) => D.OFFICE_FROM_OLD[l] || 1;
      s.officeScale = D.OFFICE_MAX;
      s.officeLevel = map(s.officeLevel);
      s.ownedLevels = s.ownedLevels.map(map);
      (s.rivals || []).forEach((ag) => { ag.level = map(ag.level); });
      s.roomLevels = Object.fromEntries(D.PRACTICE_ROOMS.map((k) => [k, s.officeLevel]));
    }
    s.peakLevel = Math.max(s.peakLevel || 1, s.officeLevel);
    s.roomLevels = s.roomLevels || {};
    D.PRACTICE_ROOMS.forEach((k) => { s.roomLevels[k] = s.roomLevels[k] || 1; });
    s.roomNo = s.roomNo || 0;
    s.dorm = s.dorm || { level: 1, assign: {} };
    s.dorm.assign = s.dorm.assign || {};
    s.groups = s.groups || [];
    s.works = s.works || [];
    s.posts = s.posts || [];
    s.news = s.news || [];
    s.partnerCooldown = s.partnerCooldown || {};
    s.recruit = s.recruit || { day: -999 };
    s.castings = s.castings || [];
    s.castingDay = s.castingDay ?? -999;
    s.npcs = s.npcs || {};
    s.lastPressDay = s.lastPressDay ?? -1;
    s.seen = s.seen || {};
    // V3
    s.rivals = s.rivals || [];
    s.rivalArtists = s.rivalArtists || [];
    s.exArtists = s.exArtists || [];
    s.scandals = s.scandals || [];
    s.roomChats = s.roomChats || [];
    // V4
    s.fansites = s.fansites || [];
    s.lives = s.lives || [];
    s.weddings = s.weddings || [];
    s.prestige = s.prestige ?? 50;
    (s.artists || []).forEach((a) => G.migrateArtist(a));
    if (G.Sprites && G.Sprites.fixAppearance) {
      [s.artists, s.rivalArtists, s.exArtists, s.staff, s.candidates, s.outsiders].forEach((list) => (Array.isArray(list) ? list : []).forEach((p) => p && G.Sprites.fixAppearance(p.appearance, p.gender)));
    }
    if (!s.v || s.v < 2) {
      // Bản lưu V1: tự xếp phòng ký túc xá cho mọi người
      s.v = 2;
      (s.artists || []).forEach((a) => { if (a.lastWorkDay < 0) a.lastWorkDay = s.day || 0; });
      if (G.Company) (s.artists || []).forEach((a) => G.Company.autoDorm(a, s));
    }
    if (s.v < 3) {
      // Bản lưu V2: phim đang làm chuyển sang quy trình quay → hậu kỳ → lên sóng
      s.v = 3;
      (s.works || []).forEach((w) => { if (w.kind === 'acting' && w.status === 'active' && !w.phase) w.phase = 'filming'; });
    }
    if (s.heartScale !== D.HEART_MAX) {
      // Thang 6 tim cũ → 10 tim: giữ đúng mức quan hệ (4–5 tim cũ thành 5–6 tim, 6 tim cũ thành 10 tim)
      const up = (p) => (p < 200 ? p : p < 300 ? 200 + (p - 200) * 2 : p < 500 ? p + 100 : Math.min(D.HEART_CAP, D.HEART_SOUL + p - 500));
      [s.artists, s.rivalArtists, s.exArtists, s.candidates, s.recruit.trainees, s.recruit.artists].forEach((list) => (Array.isArray(list) ? list : []).forEach((a) => {
        if (a && a.closeness) Object.keys(a.closeness).forEach((k) => { a.closeness[k] = Math.round(up(a.closeness[k] || 0)); });
      }));
      s.heartScale = D.HEART_MAX;
    }
    // V5
    s.vacations = s.vacations || [];
    s.goods = s.goods || [];
    s.alumni = s.alumni || [];
    s.outsiders = s.outsiders || [];
    if (G.Music5) G.Music5.migrate(s);
    if (G.Eval) G.Eval.regrade(s);
    // V6: lịch theo buổi, thời khóa biểu mặc định
    if (G.Schedule) G.Schedule.migrate(s);
    if (G.Rivals && !s.rivals.length) G.Rivals.init(s);
    if (G.Style) [s.artists, s.rivalArtists, s.exArtists, s.candidates, s.recruit.trainees, s.recruit.artists].forEach((list) => (Array.isArray(list) ? list : []).forEach((p) => { G.Style.sync(p); if (p && p.stats) { G.Career.migrate(p, s.day); G.Artists.talentTop(p, true); } }));
    G.Career.setup(s);
    return s;
  };
  G.migrateArtist = function (a) {
    if (a.fanCasual === undefined) {
      const f = Math.max(0, Math.round(a.fans || 0));
      a.fanCore = a.status === 'debuted' ? Math.round(f * 0.15) : 0;
      a.fanCasual = f - a.fanCore;
    }
    a.anti = a.anti || 0;
    a.fans = a.fanCasual + a.fanCore;
    if (a.publicized === undefined) a.publicized = a.status === 'debuted';
    a.groupId = a.groupId || null;
    G.Career.migrate(a, G.state ? G.state.day : 0);
    a.lastWorkDay = a.lastWorkDay ?? -999;
    a.fandom = a.fandom || null;
    a.bonds = a.bonds || {};
    a.projects = a.projects || [];
    a.account = !!a.account;
    if (G.Artists) G.Artists.talentTop(a, true); // có tài năng thì kỹ năng đó phải cao nhất
    if (a.stress == null) a.stress = D.STRESS_START;
    // Sửa câu nhật ký cũ bị sót {b} thay cho tên
    (a.diary || []).forEach((d) => { if (d.text && d.text.includes('{b}')) d.text = d.text.replace(/túi áo (.+?), \{b\}/, 'túi áo $1, $1'); });
    return a;
  };

  G.office = () => D.OFFICES.find((o) => o.level === G.state.officeLevel) || D.OFFICES[0];

  G.save = function () {
    if (!G.state) return false;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(G.state));
      return true;
    } catch (e) {
      console.warn('Không lưu được tiến trình', e);
      return false;
    }
  };

  /* Ba lễ trao giải đã đổi tên: sửa luôn cúp, tin tức, nhật ký trong bản lưu cũ */
  const AWARD_RENAMED = [['Giai Điệu Vàng', 'Giai Điệu Hồng'], ['Cánh Diều Bạc', 'Cây Tre Vàng'], ['Rồng Xanh', 'Rắn Xanh']];
  const renameAwards = (raw) => AWARD_RENAMED.reduce((t, [a, b]) => t.split(`Giải ${a}`).join(`Giải ${b}`).split(`Giải Điện Ảnh ${a}`).join(`Giải Điện Ảnh ${b}`)
    .split(`"award":"${a}"`).join(`"award":"${b}"`).split(`"what":"${a}"`).join(`"what":"${b}"`).split(`trang phục – ${a}`).join(`trang phục – ${b}`), raw)
    .replace('Danh sách đề cử Giai Điệu Vàng, Làn Sóng Trẻ, Ngôi Sao Âm Nhạc, Cánh Diều Bạc, Màn Ảnh Đỏ và Rồng Xanh', 'Danh sách đề cử Giai Điệu Hồng, Làn Sóng Trẻ, Ngôi Sao Âm Nhạc, Cây Tre Vàng, Màn Ảnh Đỏ và Rắn Xanh');

  G.load = function () {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const s = JSON.parse(renameAwards(raw));
      if (!s || s.version !== 1 || !s.ceo) return null;
      // Bổ sung trường còn thiếu cho bản lưu cũ
      s.eventQueue = s.eventQueue || [];
      if (s.openEvent) { s.eventQueue.unshift(s.openEvent); delete s.openEvent; }
      s.warnedToday = s.warnedToday || {};
      s.ledger = s.ledger || { income: [], expense: [] };
      s.bank.history = s.bank.history || [];
      G.migrate(s);
      // Kính râm đã bỏ khỏi tạo hình
      (s.artists || []).forEach((a) => { if (a.appearance && a.appearance.accessory === 'glasses') a.appearance.accessory = 'none'; });
      return s;
    } catch (e) {
      console.warn('Bản lưu bị lỗi', e);
      return null;
    }
  };

  G.hasSave = () => { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } };
  G.clearSave = () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* không có bộ nhớ */ } };

  G.autosave = G.U.debounce(() => G.save(), 400);
  window.addEventListener('beforeunload', () => G.save());
  document.addEventListener('visibilitychange', () => { if (document.hidden) G.save(); });

  /* ---- Tiền ---- */
  G.addIncome = function (amount, label) {
    amount = Math.round(amount);
    if (amount <= 0) return;
    G.state.money += amount;
    G.state.ledger.income.push({ label, amount });
  };
  /* merge = true: cộng dồn vào dòng chi cùng tên trong ngày (vd. phí đào tạo từng buổi) */
  G.spend = function (amount, label, merge) {
    amount = Math.round(amount);
    G.state.money -= amount;
    const list = G.state.ledger.expense;
    const row = merge && list.find((x) => x.label === label && x.merged);
    if (row) { row.amount += amount; row.count = (row.count || 1) + 1; }
    else list.push(merge ? { label, amount, merged: true, count: 1 } : { label, amount });
  };
  G.canAfford = (amount) => G.state.money >= amount;
})();
