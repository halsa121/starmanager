/* Công ty: nhóm nhạc & unit, nhân sự (huấn luyện viên, quản lý), ký túc xá, bất động sản, nguồn tuyển dụng */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;
  const A = () => G.Artists;
  const F = () => G.Fans;

  const Co = (G.Company = {});
  D.TRAINEE_HIRE_FEE = 2000000;
  D.RECRUIT_REFRESH_FEE = 1500000;

  /* ================= NHÓM NHẠC ================= */
  Co.group = (id) => G.state.groups.find((g) => g.id === id) || null;
  Co.groupOf = (a) => (a && a.groupId ? Co.group(a.groupId) : null);
  Co.unitsOf = (a) => { const g = Co.groupOf(a); return g ? g.units.filter((u) => u.members.includes(a.id)) : []; };

  Co.createGroup = function ({ name, members }) {
    const s = G.state;
    name = String(name || '').trim().slice(0, 20);
    if (name.length < 2) return { ok: false, msg: 'Tên nhóm cần ít nhất 2 ký tự.' };
    if (s.groups.some((g) => g.name.toLowerCase() === name.toLowerCase())) return { ok: false, msg: 'Đã có nhóm trùng tên.' };
    const ms = members.map((id) => A().byId(id)).filter(Boolean);
    if (ms.length < D.GROUP_MIN || ms.length > D.GROUP_MAX) return { ok: false, msg: `Nhóm cần từ ${D.GROUP_MIN} đến ${D.GROUP_MAX} thành viên.` };
    if (new Set(ms.map((m) => m.gender)).size > 1) return { ok: false, msg: 'Nhóm nhạc nam hoặc nữ: các thành viên phải cùng giới tính.' };
    if (ms.some((m) => m.groupId)) return { ok: false, msg: 'Có thành viên đã ở nhóm khác.' };
    const g = {
      id: U.uid('g'), name, gender: ms[0].gender, members: ms.map((m) => m.id), roles: {}, units: [], status: 'trainee',
      fanCasual: 0, fanCore: 0, anti: 0, fans: 0, reputation: Math.round(ms.reduce((t, m) => t + m.reputation, 0) / ms.length / 2),
      fandom: null, createdDay: s.day, lastWorkDay: -999, debutDay: null,
    };
    ms.forEach((m) => { m.groupId = g.id; if (m.career === 'actor') m.career = 'all'; A().diary(m, `Được chọn vào đội hình nhóm ${name}!`); });
    // Ai đang được quản lý riêng thì chuyển sang chế độ quản lý theo nhóm
    s.staff.forEach((st) => { if (st.role === 'manager' && st.assign) st.assign.artists = st.assign.artists.filter((id) => !g.members.includes(id)); });
    Co.autoRoles(g);
    s.groups.push(g);
    G.autosave();
    return { ok: true, group: g, msg: `Đã thành lập nhóm ${name} (${ms.length} thành viên).` };
  };

  Co.autoRoles = function (g) {
    const ms = g.members.map((id) => A().byId(id)).filter(Boolean);
    const n = ms.length;
    g.roles = {};
    ms.forEach((m) => { g.roles[m.id] = []; });
    const leads = Math.max(1, Math.round(n * 0.25));
    const line = (key, main, lead, sub) => {
      const sorted = ms.slice().sort((x, y) => y.stats[key] - x.stats[key]);
      sorted.forEach((m, i) => g.roles[m.id].push(i === 0 ? main : i <= leads ? lead : sub));
    };
    line('vocal', 'Main Vocal', 'Lead Vocal', 'Sub Vocal');
    line('dance', 'Main Dancer', 'Lead Dancer', 'Sub Dancer');
    const vis = ms.slice().sort((x, y) => y.stats.visual - x.stats.visual).slice(0, n >= 9 ? 2 : 1);
    vis.forEach((m) => g.roles[m.id].push('Visual'));
    const center = ms.slice().sort((x, y) => (y.stats.visual + y.stats.dance + y.stats.vocal) - (x.stats.visual + x.stats.dance + x.stats.vocal))[0];
    if (center) g.roles[center.id].push('Center');
  };
  Co.setRoles = function (g, id, roles) {
    g.roles[id] = D.GROUP_ROLES.filter((r) => roles.includes(r));
    G.autosave();
  };

  /* Unit: nhóm từ 5 người trở lên; unit tối đa một nửa số thành viên, ít nhất 2 người */
  Co.unitMax = (g) => Math.floor(g.members.length / 2);
  Co.canUnit = (g) => g.members.length >= 5;
  Co.addUnit = function (g, name, members) {
    name = String(name || '').trim().slice(0, 20);
    if (!Co.canUnit(g)) return { ok: false, msg: 'Nhóm 2, 3 hoặc 4 thành viên không thể lập unit.' };
    if (name.length < 2) return { ok: false, msg: 'Tên unit cần ít nhất 2 ký tự.' };
    const ms = members.filter((id) => g.members.includes(id));
    if (ms.length < 2 || ms.length > Co.unitMax(g)) return { ok: false, msg: `Unit cần từ 2 đến ${Co.unitMax(g)} thành viên (không quá một nửa nhóm).` };
    g.units.push({ id: U.uid('u'), name, members: ms });
    G.autosave();
    return { ok: true, msg: `Đã lập unit ${name}.` };
  };
  Co.removeUnit = (g, uid) => { g.units = g.units.filter((u) => u.id !== uid); G.autosave(); };

  Co.debutGroup = function (g) {
    const s = G.state;
    const ms = g.members.map((id) => A().byId(id)).filter(Boolean);
    if (g.status === 'debuted') return { ok: false, msg: 'Nhóm đã ra mắt.' };
    const notYet = ms.filter((m) => m.status !== 'debuted');
    if (notYet.length) return { ok: false, msg: `Mọi thành viên cần ký hợp đồng ra mắt trước: ${notYet.map((m) => A().name(m)).join(', ')}.` };
    if (!G.canAfford(D.GROUP_DEBUT_COST)) return { ok: false, msg: `Cần ${U.money(D.GROUP_DEBUT_COST)} cho sân khấu ra mắt.` };
    G.spend(D.GROUP_DEBUT_COST, `Ra mắt nhóm ${g.name}`);
    g.status = 'debuted';
    g.debutDay = s.day;
    const start = Math.round(ms.reduce((t, m) => t + m.fans, 0) * 0.3 + 400 * ms.length);
    F().gain(g, start, 0.15);
    g.reputation = U.clamp(g.reputation + 10, 0, 100);
    F().markActive(g);
    ms.forEach((m) => { m.mood = U.clamp(m.mood + 15, 0, 100); A().diary(m, `Nhóm ${g.name} chính thức ra mắt!`); });
    G.Memo.add(g, 'debut');
    G.Social.newsT('groupDebut', null, { name: g.name, gender: g.gender === 'Nữ' ? 'nữ' : 'nam', n: ms.length }, { heat: 35 + ms.length * 2, tag: 'Tân binh', ref: { type: 'group', id: g.id } });
    G.autosave();
    return { ok: true, msg: `${g.name} đã ra mắt với ${start.toLocaleString('vi-VN')} fan!` };
  };

  Co.disband = function (g) {
    const s = G.state;
    const ms = g.members.map((id) => A().byId(id)).filter(Boolean);
    ms.forEach((m) => {
      m.groupId = null;
      F().gain(m, g.fans / Math.max(1, ms.length) * 0.4, 0.1);
      m.mood = U.clamp(m.mood - 15, 0, 100);
      A().diary(m, `Nhóm ${g.name} tan rã. Buồn quá...`);
    });
    s.works.forEach((w) => { if (w.status === 'active' && w.ref.type === 'group' && w.ref.id === g.id) { w.status = 'cancelled'; G.Schedule.removeWork(w.id, s.day); } });
    s.staff.forEach((st) => { if (st.assign && st.assign.groupId === g.id) st.assign.groupId = null; });
    s.groups = s.groups.filter((x) => x.id !== g.id);
    if (g.status === 'debuted') G.Social.news({ title: `Sốc: nhóm ${g.name} tuyên bố tan rã`, body: 'Người hâm mộ tiếc nuối, nhiều fan để lại lời nhắn chia tay.', heat: 70, tag: 'Tin nóng' });
    G.autosave();
  };

  /* Rời công ty: dọn dẹp mọi liên kết */
  Co.leave = function (a) {
    const g = Co.groupOf(a);
    if (g) { g.members = g.members.filter((id) => id !== a.id); delete g.roles[a.id]; g.units.forEach((u) => { u.members = u.members.filter((id) => id !== a.id); }); g.units = g.units.filter((u) => u.members.length >= 2); }
    delete G.state.dorm.assign[a.id];
  };

  /* ================= NHÂN SỰ ================= */
  const STAFF_FIRST_M = ['Tuấn', 'Phong', 'Hưng', 'Dũng', 'Thắng', 'Lộc', 'Tài', 'Nghĩa'];
  const STAFF_FIRST_F = ['Lan', 'Hương', 'Phượng', 'Thủy', 'Liên', 'Nga', 'Hằng', 'Oanh'];
  function person(roleTitle) {
    const female = U.chance(0.5);
    const gender = female ? 'Nữ' : 'Nam';
    const ap = G.Sprites.randomAppearance(gender);
    ap.outfit = female ? U.pick(['blouse', 'cardigan', 'sweater']) : U.pick(['shirt', 'vest', 'polo', 'jacket']);
    return { id: U.uid('st'), gender, name: `${U.pick(D.VN_LAST)} ${U.pick(female ? STAFF_FIRST_F : STAFF_FIRST_M)}`, appearance: ap, title: roleTitle };
  }
  Co.makePerson = person;
  function makeTrainer() {
    const tier = U.pick([1, 1, 2, 2, 3]);
    const t = D.TRAINER_TIERS[tier - 1];
    const stat = U.pick(D.TRAINER_STATS);
    return Object.assign(person('Huấn luyện viên'), { role: 'trainer', stat, tier, boost: t.boost, salary: Math.round(t.salary * U.rf(0.9, 1.15) / 100000) * 100000 });
  }
  function makeManager() {
    const skill = U.rf(0.4, 1);
    return Object.assign(person('Quản lý'), { role: 'manager', skill, salary: Math.round((D.MANAGER_SALARY[0] + (D.MANAGER_SALARY[1] - D.MANAGER_SALARY[0]) * skill) / 100000) * 100000, assign: { artists: [], groupId: null } });
  }
  const AGENCIES = ['Sao Mai Ent.', 'Mây Xanh Music', 'Hoa Sen Media', 'Kim Cương Star', 'Lam Ngọc Ent.', 'Nhật Nguyệt Studio'];
  function makeFreeAgent() {
    const s = G.state;
    const a = A().generate(s.day);
    const age = U.ri(18, 27);
    a.dob.y = U.dateParts(s.day).y - age;
    ['vocal', 'dance', 'improv', 'acting'].forEach((k) => { a.stats[k] = U.clamp(a.stats[k] + U.ri(14, 34), 0, 95); });
    a.stats.visual = U.clamp(a.stats.visual + U.ri(8, 22), 0, 96);
    A().talentTop(a, true);
    a.reputation = U.ri(10, 55);
    const fans = Math.round(U.rf(800, 6000) * (1 + a.reputation / 15));
    a.fanCore = Math.round(fans * U.rf(0.1, 0.2)); a.fanCasual = fans - a.fanCore; a.fans = fans;
    a.publicized = true;
    a.career = G.Career.pick(a);
    a.debutDay = G.Career.pastDebut(a, s.day);
    a.prevAgency = U.pick(AGENCIES);
    a.freeReason = U.pick(['vừa hết hạn hợp đồng với', 'chấm dứt hợp đồng sớm với', 'đang hoạt động tự do sau khi rời']);
    a.signFee = Math.round((25000000 + fans * 2500 + a.reputation * 1200000) / 1e6) * 1e6;
    return G.Style.sync(a); // đã là nghệ sĩ nên không mặc đồ tập
  }

  Co.refreshPool = function (force) {
    const s = G.state;
    if (!force && s.day - s.recruit.day < 7 && s.recruit.trainees) return;
    s.recruit = {
      day: s.day,
      trainees: A().generateMany(6, s.day),
      trainers: Array.from({ length: 3 }, makeTrainer),
      managers: Array.from({ length: 2 }, makeManager),
      artists: Array.from({ length: 3 }, makeFreeAgent),
    };
    if (G.Styling && G.Styling.roomOpen()) s.recruit.stylists = Array.from({ length: 2 }, G.Styling.make);
  };
  Co.payRefresh = function () {
    if (!G.canAfford(D.RECRUIT_REFRESH_FEE)) return { ok: false, msg: 'Không đủ tiền đăng tin tuyển mới.' };
    G.spend(D.RECRUIT_REFRESH_FEE, 'Đăng tin tuyển thực tập sinh');
    const s = G.state;
    s.recruit.trainees = A().generateMany(6, s.day);
    return { ok: true, msg: 'Đã có lượt hồ sơ mới.' };
  };

  /* Nghệ sĩ và thực tập sinh có giới hạn riêng */
  Co.capacity = (kind) => (kind === 'artist' ? G.office().capacity : G.office().trainees);
  Co.headcount = (kind) => (kind === 'artist' ? G.Facility.artists() : G.Facility.trainees()).length;
  Co.hasRoom = (kind = 'trainee') => Co.headcount(kind) < Co.capacity(kind);

  Co.hireTrainee = function (a) {
    const s = G.state;
    if (!Co.hasRoom('trainee')) return { ok: false, msg: `Trụ sở chỉ nhận tối đa ${Co.capacity('trainee')} thực tập sinh. Hãy lên cấp công ty ở app Nhà đất.` };
    if (!G.canAfford(D.TRAINEE_HIRE_FEE)) return { ok: false, msg: 'Không đủ tiền làm thủ tục.' };
    G.spend(D.TRAINEE_HIRE_FEE, `Thủ tục tuyển ${a.realName}`);
    s.recruit.trainees = s.recruit.trainees.filter((x) => x.id !== a.id);
    A().recruit(a);
    G.autosave();
    return { ok: true, msg: `${a.realName} đã trở thành thực tập sinh!` };
  };
  /* Ký nghệ sĩ tự do: bỏ qua thời gian thực tập (đã có kinh nghiệm) */
  Co.signFreeAgent = function (a, opts) {
    const s = G.state;
    if (!Co.hasRoom('artist')) return { ok: false, msg: `Trụ sở chỉ đủ chỗ cho ${Co.capacity('artist')} nghệ sĩ. Hãy lên cấp công ty ở app Nhà đất.` };
    if (!G.canAfford(a.signFee)) return { ok: false, msg: `Cần ${U.money(a.signFee)} phí ký hợp đồng.` };
    G.spend(a.signFee, `Phí ký hợp đồng – ${a.realName}`);
    s.recruit.artists = s.recruit.artists.filter((x) => x.id !== a.id);
    const fans = { c: a.fanCasual, k: a.fanCore };
    A().recruit(a);
    a.fanCasual = fans.c; a.fanCore = fans.k; F().sync(a);
    A().debut(a, Object.assign({ force: true, noBoost: true }, opts));
    G.Social.newsT('transferIn', a, { prev: a.prevAgency || 'công ty cũ' }, { heat: 25 + a.reputation / 2, tag: 'Chuyển nhà', ref: { type: 'artist', id: a.id } });
    G.autosave();
    return { ok: true, msg: `Chào mừng ${A().name(a)} về công ty!` };
  };

  Co.hireStaff = function (st) {
    const s = G.state;
    if (st.role === 'manager' && s.officeLevel < D.MANAGER_MIN_LEVEL) return { ok: false, msg: `Quản lý chỉ tuyển được khi công ty đạt cấp ${D.MANAGER_MIN_LEVEL}.` };
    if (st.role === 'stylist' && !G.Styling.roomOpen()) return { ok: false, msg: `Phòng Tạo Hình mở khi công ty đạt cấp ${D.STYLE_ROOM_LEVEL}.` };
    s.recruit.trainers = (s.recruit.trainers || []).filter((x) => x.id !== st.id);
    s.recruit.managers = (s.recruit.managers || []).filter((x) => x.id !== st.id);
    if (st.role === 'stylist') s.recruit.stylists = (s.recruit.stylists || []).filter((x) => x.id !== st.id);
    st.hiredDay = s.day;
    s.staff.push(st);
    G.autosave();
    return { ok: true, msg: `${st.name} đã nhận việc. Lương ${U.moneyShort(st.salary)}/tháng.` };
  };
  Co.fire = function (st) {
    const s = G.state;
    s.staff = s.staff.filter((x) => x.id !== st.id);
    G.spend(Math.round(st.salary * 0.5), `Trợ cấp nghỉ việc – ${st.name}`);
    G.autosave();
  };
  Co.trainers = () => G.state.staff.filter((x) => x.role === 'trainer');
  Co.managers = () => G.state.staff.filter((x) => x.role === 'manager');

  /* Huấn luyện viên: mỗi buổi kèm tối đa D.TRAINER_SLOTS người theo đúng chuyên môn */
  let use = {};
  Co.resetTrainerUse = () => { use = {}; };
  Co.trainerBoost = function (stat) {
    const list = Co.trainers().filter((t) => t.stat === stat).sort((x, y) => y.boost - x.boost);
    for (const t of list) {
      if ((use[t.id] || 0) < D.TRAINER_SLOTS) { use[t.id] = (use[t.id] || 0) + 1; return t; }
    }
    return null;
  };

  /* Quản lý: tối đa 2 nghệ sĩ solo/diễn viên HOẶC 1 nhóm nhạc */
  Co.managerOf = function (a) {
    return Co.managers().find((m) => m.assign.artists.includes(a.id) || (a.groupId && m.assign.groupId === a.groupId)) || null;
  };
  Co.managedIds = (m) => (m.assign.groupId ? (Co.group(m.assign.groupId) || { members: [] }).members : m.assign.artists);
  Co.assign = function (m, target) {
    const s = G.state;
    if (target.groupId) {
      if (Co.managers().some((x) => x !== m && x.assign.groupId === target.groupId)) return { ok: false, msg: 'Nhóm này đã có quản lý.' };
      m.assign = { artists: [], groupId: target.groupId };
    } else {
      const ids = target.artists || [];
      if (ids.length > D.MANAGER_SOLO_MAX) return { ok: false, msg: `Mỗi quản lý phụ trách tối đa ${D.MANAGER_SOLO_MAX} nghệ sĩ solo/diễn viên.` };
      for (const id of ids) {
        const a = A().byId(id);
        if (a.groupId) return { ok: false, msg: `${A().name(a)} thuộc nhóm nhạc, hãy giao cả nhóm.` };
        if (Co.managers().some((x) => x !== m && x.assign.artists.includes(id))) return { ok: false, msg: `${A().name(a)} đã có quản lý khác.` };
      }
      m.assign = { artists: ids.slice(), groupId: null };
    }
    G.autosave();
    return { ok: true, msg: 'Đã phân công.' };
  };

  Co.managerMorning = function () {
    const s = G.state;
    const logs = [];
    Co.managers().forEach((m) => {
      Co.managedIds(m).forEach((id) => {
        const a = A().byId(id);
        if (!a || !A().available(a)) return;
        const e = G.Schedule.on(a.id, s.day);
        if (e && e.workId) return;
        if (a.stats.stamina <= 30 + Math.round(m.skill * 10) && (!e || e.activity !== 'rest')) {
          G.Schedule.add(a.id, 'rest', s.day, s.day);
          logs.push(`${m.name} cho ${A().name(a)} nghỉ hôm nay để giữ sức.`);
        } else if (!e && !G.Schedule.hasPlan(a)) { // đã có thời khóa biểu thì cứ theo đó mà tập
          const act = G.Facility.trainWeakest(a, s.day, s.day + 6);
          if (act) logs.push(`${m.name} xếp ${D.ACTIVITIES[act].name.toLowerCase()} 7 ngày cho ${A().name(a)}.`);
        }
      });
    });
    if (logs.length && G.UI) G.UI.toast(`🧑‍💼 ${logs[0]}${logs.length > 1 ? ` (+${logs.length - 1} việc khác)` : ''}`);
    return logs;
  };

  /* ================= KÝ TÚC XÁ ================= */
  Co.dorm = () => D.DORMS.find((d) => d.level === G.state.dorm.level) || D.DORMS[0];
  Co.rooms = function (s = G.state) {
    const d = D.DORMS.find((x) => x.level === s.dorm.level) || D.DORMS[0];
    const rooms = Array.from({ length: d.rooms }, (_, i) => ({ idx: i, beds: d.beds, members: [], gender: null }));
    Object.entries(s.dorm.assign).forEach(([id, idx]) => {
      const a = s.artists.find((x) => x.id === id);
      if (!a || !rooms[idx]) return;
      rooms[idx].members.push(id);
      rooms[idx].gender = a.gender;
    });
    return rooms;
  };
  Co.canRoom = function (a, idx, s = G.state) {
    const r = Co.rooms(s)[idx];
    if (!r) return { ok: false, why: 'Không có phòng' };
    if (r.members.includes(a.id)) return { ok: true };
    if (r.members.length >= r.beds) return { ok: false, why: 'Hết giường' };
    if (r.gender && r.gender !== a.gender) return { ok: false, why: `Phòng ${r.gender.toLowerCase()}` };
    return { ok: true };
  };
  Co.assignRoom = function (a, idx) {
    const chk = Co.canRoom(a, idx);
    if (!chk.ok) return chk;
    G.state.dorm.assign[a.id] = idx;
    G.autosave();
    return { ok: true };
  };
  Co.unassign = (a) => { delete G.state.dorm.assign[a.id]; G.autosave(); };
  Co.autoDorm = function (a, s = G.state) {
    if (s.dorm.assign[a.id] !== undefined || a.home || a.label) return true;
    const rooms = Co.rooms(s);
    const pick = rooms.find((r) => r.gender === a.gender && r.members.length < r.beds) || rooms.find((r) => !r.members.length);
    if (!pick) return false;
    s.dorm.assign[a.id] = pick.idx;
    return true;
  };
  /* Có chỗ ở: giường ký túc xá, nhà riêng hoặc ký túc xá của công ty con */
  Co.housed = (a) => !!a.home || !!a.label || Co.roomOf(a) !== undefined;
  Co.roomOf = (a) => G.state.dorm.assign[a.id];
  Co.roommates = (a) => { const idx = Co.roomOf(a); return idx === undefined ? [] : Object.entries(G.state.dorm.assign).filter(([id, i]) => i === idx && id !== a.id).map(([id]) => A().byId(id)).filter(Boolean); };
  Co.upgradeDorm = function () {
    const s = G.state;
    const next = D.DORMS.find((d) => d.level === s.dorm.level + 1);
    if (!next) return { ok: false, msg: 'Ký túc xá đã ở mức tốt nhất.' };
    if (!G.canAfford(next.cost)) return { ok: false, msg: `Cần ${U.money(next.cost)}.` };
    G.spend(next.cost, `Nâng cấp ký túc xá: ${next.name}`);
    s.dorm = { level: next.level, assign: {} };
    s.artists.forEach((a) => Co.autoDorm(a));
    s.artists.forEach((a) => A().diary(a, `Chuyển tới ${next.name.toLowerCase()}. Phòng mới xịn quá!`));
    G.autosave();
    return { ok: true, msg: `Đã chuyển sang ${next.name}. Mọi người được xếp phòng lại.` };
  };
  /* Hồi thể lực buổi sáng */
  Co.recovery = function (a) {
    const base = 25 + (a.talents.includes('iron') ? 5 : 0);
    if (a.home || a.label) return base + 4;
    return Co.roomOf(a) === undefined ? base - D.NO_DORM_PENALTY : base + Co.dorm().bonus;
  };
  /* Bạn cùng phòng thân nhau dần, rất chậm */
  Co.dormNight = function () {
    const rooms = Co.rooms();
    rooms.forEach((r) => {
      for (let i = 0; i < r.members.length; i++) for (let j = i + 1; j < r.members.length; j++) {
        const a = A().byId(r.members[i]);
        if (a && !a.hospital) A().addCloseness(a, r.members[j], (a.closeness[r.members[j]] || 0) >= 400 ? D.DORM_BOND.nightClose : D.DORM_BOND.night);
      }
    });
  };

  /* ================= BẤT ĐỘNG SẢN ================= */
  Co.owns = (lvl) => G.state.ownedLevels.includes(lvl);
  Co.rent = () => (Co.owns(G.state.officeLevel) ? 0 : G.office().rent);
  Co.move = function (level, mode) {
    const s = G.state;
    const o = D.OFFICES.find((x) => x.level === level);
    const chk = G.Facility.canMove(level);
    if (!chk.ok) return chk;
    if (mode === 'buy') {
      if (Co.owns(level)) return { ok: false, msg: 'Đã sở hữu nơi này.' };
      if (!G.canAfford(o.price)) return { ok: false, msg: `Cần ${U.money(o.price)} để mua đứt.` };
      G.spend(o.price, `Mua đứt ${o.buyName.toLowerCase()}`);
      s.ownedLevels.push(level);
    } else if (mode === 'rent') {
      if (level === s.officeLevel) return { ok: false, msg: 'Công ty đang ở đây rồi.' };
      if (!Co.owns(level)) {
        const dep = o.rent * D.MOVE_FEE_MONTHS;
        if (!G.canAfford(dep)) return { ok: false, msg: `Cần ${U.money(dep)} tiền đặt cọc.` };
        G.spend(dep, `Đặt cọc thuê ${o.name.toLowerCase()}`);
      }
    }
    const up = level > s.officeLevel;
    s.officeLevel = level;
    s.peakLevel = Math.max(s.peakLevel || 1, level);
    s.roomNo = 0;
    if (up) G.Social.news({ title: `${s.ceo.companyName} chuyển trụ sở tới ${o.name.toLowerCase()}`, body: mode === 'buy' ? 'Công ty mua đứt tòa nhà, khẳng định tiềm lực tài chính.' : 'Công ty đang mở rộng quy mô nhanh chóng.', heat: 20 + level * 6, tag: 'Doanh nghiệp' });
    G.autosave();
    return { ok: true, msg: mode === 'buy' ? `Đã mua đứt ${o.buyName.toLowerCase()}. Không còn phải trả tiền thuê!` : `Đã chuyển tới ${o.name.toLowerCase()}.` };
  };
})();
