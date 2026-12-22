/* Cơ sở vật chất: sức chứa phòng, ai đang ở phòng nào, cấp trang thiết bị phòng tập,
   điều kiện thăng cấp trụ sở, thống kê việc đã làm và tự xếp lịch tập. */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;
  const A = () => G.Artists;

  const Fc = (G.Facility = {});

  /* ---------------- Nghệ sĩ / thực tập sinh ---------------- */
  /* Đã có hợp đồng (kể cả đang chờ gia hạn) thì tính là nghệ sĩ */
  Fc.isArtist = (a) => a.status === 'debuted' || !!a.contract;
  Fc.artists = () => G.state.artists.filter(Fc.isArtist);
  Fc.trainees = () => G.state.artists.filter((a) => !Fc.isArtist(a));
  /* Cấp công ty 1–10 quy về thang 1–5 để dùng trong các công thức cân bằng */
  Fc.tier = (lvl = G.state.officeLevel) => 1 + (lvl - 1) * 4 / (D.OFFICE_MAX - 1);

  /* ---------------- Phòng & sức chứa ---------------- */
  Fc.isPractice = (key) => D.PRACTICE_ROOMS.includes(key);
  Fc.sets = () => G.office().sets;                                  // mỗi loại phòng tập có mấy phòng
  Fc.count = (key) => (Fc.isPractice(key) ? Fc.sets() : 1);
  Fc.cap = (key) => (Fc.isPractice(key) ? D.ROOM_CAP * Fc.sets() : key === 'lounge' ? D.LOUNGE_CAP : Infinity);
  Fc.roomName = (key, no) => D.ROOMS[key].name + (Fc.count(key) > 1 ? ` ${(no || 0) + 1}` : '');

  /* Số chỗ còn trống ít nhất của loại phòng trong khoảng ngày (không tính exceptId) */
  Fc.freeOn = function (key, day, exceptId, slot) {
    if (slot === undefined) return Math.min(...D.DAY_SLOTS.map((i) => Fc.freeOn(key, day, exceptId, i)));
    const s = G.state, Sc = G.Schedule;
    const inRoom = new Set(), busy = new Set(), sub = new Set(s.artists.filter((a) => a.label).map((a) => a.id)); // người của công ty con tập ở trụ sở bên đó
    s.schedules.forEach((e) => {
      if (e.start > day || e.end < day || e.artistId === exceptId || sub.has(e.artistId)) return;
      const here = e.workId || (D.ACTIVITIES[e.activity] && D.ACTIVITIES[e.activity].room === key);
      if (!here || !Sc.slotsOn(e, day).includes(slot)) return;
      if (e.workId) busy.add(e.artistId); else inRoom.add(e.artistId);
    });
    let n = 0;
    inRoom.forEach((id) => { if (!busy.has(id)) n++; });
    return Math.max(0, Fc.cap(key) - n);
  };
  Fc.freeRange = function (key, start, end, slots = D.DAY_SLOTS) {
    let m = Infinity;
    for (let d = start; d <= end && m > 0; d++) slots.forEach((i) => { m = Math.min(m, Fc.freeOn(key, d, null, i)); });
    return m;
  };

  /* Ai đang ở đâu: { id: { room, no } }. Phòng tập kín thì người xếp lịch sau ngồi chờ ở phòng nghỉ,
     phòng nghỉ kín thì ở ký túc xá ('dorm'). Tính một lần cho mỗi lượt vẽ. */
  let cache = null, cacheKey = '';
  Fc.places = function (atWork) {
    const s = G.state;
    const last = s.schedules[s.schedules.length - 1];
    const slot = G.Schedule.nowSlot();
    const key = `${atWork ? 1 : 0}|${slot}|${G.Schedule.force}|${s.createdAt}|${s.day}|${s.minute}|${s.officeLevel}|${s.artists.length}|${s.schedules.length}|${last ? last.id : ''}`;
    if (cache && cacheKey === key) return cache;
    const working = slot !== null;
    const out = {}, count = {}, idle = [];
    const order = {};
    s.schedules.forEach((e, i) => { if (e.start <= s.day && e.end >= s.day && order[e.artistId] === undefined) order[e.artistId] = i; });
    // Có xếp lịch riêng thì được giữ chỗ trước, theo thời khóa biểu mặc định thì sau
    const list = s.artists.slice().sort((x, y) => (order[x.id] ?? 1e9) - (order[y.id] ?? 1e9));
    list.forEach((a) => {
      if (a.hospital) return;
      if (a.leave) { out[a.id] = { room: 'away', no: 0 }; return; } // tạm ngưng hoạt động, du học, nghỉ học, thai sản
      const item = working && !a.recovery ? G.Schedule.now(a) : null, act = item ? item.activity : null;
      const room = act ? D.ACTIVITIES[act].room : null;
      if (act === 'school') { out[a.id] = { room: 'school', no: 0 }; return; }
      if (act === 'selfstudy' || act === 'live') { idle.push([3, a, false]); return; }
      if (act && !room) { out[a.id] = { room: G.Schedule.outsideOf(a), no: 0 }; return; }
      if (a.label) { out[a.id] = { room: 'label', no: 0, act }; return; } // tập và nghỉ ở trụ sở công ty con
      if (room && Fc.isPractice(room)) {
        const n = (count[room] = (count[room] || 0) + 1) - 1;
        if (n < Fc.cap(room)) { out[a.id] = { room, no: Math.floor(n / D.ROOM_CAP), act }; return; }
        idle.push([1, a, true]);
        return;
      }
      if (room && room !== 'lounge') { out[a.id] = { room, no: 0 }; return; }
      idle.push([act === 'rest' || a.recovery ? 0 : 2, a, false]);
    });
    idle.sort((x, y) => x[0] - y[0]);
    idle.forEach(([, a, full], i) => { out[a.id] = { room: i < D.LOUNGE_CAP ? 'lounge' : 'dorm', no: 0, full }; });
    cache = out; cacheKey = key;
    Promise.resolve().then(() => { cache = null; });
    return out;
  };
  Fc.placeOf = (a) => Fc.places()[a.id] || null;
  Fc.inRoom = (key, no) => { const p = Fc.places(); return G.state.artists.filter((a) => p[a.id] && p[a.id].room === key && (no == null || p[a.id].no === no)); };
  /* Buổi này nghệ sĩ có chỗ trong phòng tập không */
  Fc.hasSpot = (a) => { const p = Fc.places(true)[a.id]; return !(p && p.full); };
  Fc.restsAtHome = (a) => { const p = Fc.places(true)[a.id]; return !!p && p.room === 'dorm'; };

  /* Huấn luyện viên đứng ở phòng nào: chia lần lượt cho các phòng cùng bộ môn */
  const ROOM_OF_STAT = { vocal: 'vocal', dance: 'dance', acting: 'acting', improv: 'improv', visual: 'acting' };
  Fc.trainersIn = function (key, no) {
    if (!Fc.isPractice(key)) return [];
    const n = Fc.sets();
    return G.Company.trainers().filter((t) => ROOM_OF_STAT[t.stat] === key).filter((t, i) => no == null || i % n === no);
  };

  /* ---------------- Trang thiết bị phòng tập ---------------- */
  Fc.level = (key) => (G.state && G.state.roomLevels && G.state.roomLevels[key]) || 1;
  Fc.totalLevel = () => D.PRACTICE_ROOMS.reduce((t, k) => t + Fc.level(k), 0);
  Fc.bonus = (key) => (Fc.isPractice(key) ? (Fc.level(key) - 1) * D.ROOM_BONUS : 0);
  Fc.maxLevel = () => Math.min(D.ROOM_MAX, G.state.officeLevel + D.ROOM_AHEAD);
  Fc.canUpgrade = function (key) {
    const lv = Fc.level(key);
    if (lv >= D.ROOM_MAX) return { ok: false, max: true, msg: 'Phòng đã đạt cấp cao nhất.' };
    const cost = D.ROOM_COST[lv + 1];
    if (lv >= Fc.maxLevel()) return { ok: false, locked: true, cost, msg: `Công ty cần đạt cấp ${lv + 1 - D.ROOM_AHEAD} mới lắp thêm được thiết bị này.` };
    if (!G.canAfford(cost)) return { ok: false, cost, msg: `Cần ${U.money(cost)} để nâng cấp.` };
    return { ok: true, cost };
  };
  Fc.upgrade = function (key) {
    const s = G.state;
    const c = Fc.canUpgrade(key);
    if (!c.ok) return c;
    const lv = Fc.level(key) + 1;
    const gear = D.ROOM_GEAR[key][lv - 1];
    G.spend(c.cost, `Nâng cấp ${D.ROOMS[key].name.toLowerCase()} lên cấp ${lv}`);
    s.roomLevels[key] = lv;
    const fans = Fc.inRoom(key);
    fans.forEach((a) => { a.mood = U.clamp(a.mood + 3, 0, 100); });
    if (fans.length) A().diary(U.pick(fans), `${D.ROOMS[key].name} vừa có đồ mới: ${gear.charAt(0).toLowerCase() + gear.slice(1)}. Tập thích hơn hẳn!`);
    G.autosave();
    return { ok: true, level: lv, gear, msg: `${D.ROOMS[key].name} lên cấp ${lv}: có thêm ${gear.charAt(0).toLowerCase() + gear.slice(1)}.` };
  };

  /* ---------------- Điều kiện thăng cấp trụ sở ---------------- */
  /* Đếm việc đã hoàn thành (danh sách việc cũ bị dọn dần nên phải cộng dồn riêng) */
  Fc.tally = function (s = G.state) {
    s.tally = s.tally || { jobs: 0, albums: 0 };
    s.works.forEach((w) => {
      if (w.status !== 'done' || w.counted) return;
      w.counted = true;
      s.tally.jobs++;
      if (w.kind === 'album') s.tally.albums++;
    });
    return s.tally;
  };
  const n0 = (x) => Math.round(x).toLocaleString('vi-VN');
  Fc.METRICS = {
    debuted: { icon: '🎤', label: 'Nghệ sĩ đã ra mắt', get: (s) => s.artists.filter((a) => a.status === 'debuted').length },
    fans: { icon: '💛', label: 'Tổng fan', get: (s) => s.artists.reduce((t, a) => t + a.fans, 0) + s.groups.reduce((t, g) => t + g.fans, 0) },
    rooms: { icon: '🔧', label: 'Tổng cấp 4 phòng tập', get: () => Fc.totalLevel() },
    days: { icon: '📅', label: 'Số ngày hoạt động', get: (s) => s.day },
    jobs: { icon: '💼', label: 'Công việc đã hoàn thành', get: () => Fc.tally().jobs },
    albums: { icon: '💿', label: 'Album đã phát hành', get: () => Fc.tally().albums },
    rep: { icon: '⭐', label: 'Danh tiếng cao nhất', get: (s) => Math.max(0, ...s.artists.map((a) => a.reputation), ...s.groups.map((g) => g.reputation || 0)) },
    awards: { icon: '🏆', label: 'Giải thưởng', get: (s) => (s.awardHistory || []).length },
  };
  Fc.needs = function (level) {
    const o = D.OFFICES.find((x) => x.level === level);
    return Object.entries((o && o.need) || {}).map(([k, v]) => {
      const m = Fc.METRICS[k];
      const have = m.get(G.state);
      return { key: k, icon: m.icon, label: m.label, need: v, have, ok: have >= v, text: `${m.label}: ${n0(have)}/${n0(v)}` };
    });
  };
  /* Đã từng tới cấp này hoặc đã mua thì quay lại không cần xét điều kiện */
  Fc.reached = (level) => level <= (G.state.peakLevel || 1) || G.state.ownedLevels.includes(level);
  Fc.canMove = function (level) {
    const s = G.state;
    const o = D.OFFICES.find((x) => x.level === level);
    if (!o) return { ok: false, msg: 'Không có bất động sản này.' };
    const na = Fc.artists().length, nt = Fc.trainees().length;
    if (na > o.capacity) return { ok: false, small: true, msg: `Nơi này chỉ đủ ${o.capacity} nghệ sĩ, công ty đang có ${na}.` };
    // Đang đông hơn mức mới vẫn được chuyển lên nơi rộng hơn, chỉ chặn khi chuyển về nơi nhỏ
    if (nt > o.trainees && level < s.officeLevel) return { ok: false, small: true, msg: `Nơi này chỉ đủ ${o.trainees} thực tập sinh, công ty đang có ${nt}.` };
    if (!Fc.reached(level)) {
      if (level > (s.peakLevel || 1) + 1) return { ok: false, far: true, msg: `Phải lên cấp ${level - 1} trước đã.` };
      const miss = Fc.needs(level).filter((x) => !x.ok);
      if (miss.length) return { ok: false, miss, msg: `Chưa đủ điều kiện lên cấp ${level}: ${miss.map((x) => x.text).join(' · ')}.` };
    }
    return { ok: true };
  };

  /* ---------------- Tự xếp lịch tập ---------------- */
  const TRAIN_BY_STAT = { vocal: 'vocal', dance: 'dance', acting: 'acting', improv: 'improv', visual: 'posing' };
  /* Xếp môn yếu nhất còn chỗ; hết chỗ thì thử môn yếu kế tiếp */
  Fc.trainWeakest = function (a, start, end) {
    const order = D.TRAINER_STATS.slice().sort((x, y) => a.stats[x] - a.stats[y]);
    for (const st of order) {
      const act = TRAIN_BY_STAT[st];
      if (Fc.freeRange(D.ACTIVITIES[act].room, start, end) <= 0) continue;
      if (G.Schedule.add(a.id, act, start, end, D.DAY_SLOTS).ok) return act;
    }
    return null;
  };
  Fc.unplanned = function (from) {
    return G.state.artists.filter((a) => A().available(a) && !G.Schedule.hasPlan(a) && !G.state.schedules.some((e) => e.artistId === a.id && e.end >= from && e.start <= from + 6));
  };
  /* Cho những người còn trống lịch: đặt thời khóa biểu mặc định, ai đang mệt thì được nghỉ hai ngày đầu */
  Fc.autoPlan = function (from) {
    const list = Fc.unplanned(from);
    let rested = 0;
    list.forEach((a) => {
      a.plan = Object.assign(G.Schedule.makePlan(a), { lang: a.plan && a.plan.lang });
      if (a.stats.stamina <= 30 && G.Schedule.add(a.id, 'rest', from, from + 1).ok) rested++;
    });
    G.autosave();
    return { total: list.length, trained: list.length - rested, rested };
  };
})();
