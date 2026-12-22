/* V4.1: nhóm dự án T11 (Top 11), thông báo ngày đầu lịch trình, theo dõi vòng thi show sống còn */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;
  const F = () => G.Fans;
  const A = () => G.Artists;
  const fill = (t, o = {}) => String(t).replace(/\{(\w+)\}/g, (m, k) => (o[k] !== undefined ? o[k] : m));

  /* Hoạt động "nhóm dự án": vắng mặt khỏi công ty, không vào phòng tập */
  D.ACTIVITIES.projectgroup = { name: 'Hoạt động nhóm dự án T11', short: 'Nhóm dự án', stat: 'dance', room: null, drain: 0, color: '#FFD9A8', icon: '★', work: true };
  if (D.AWARD_FILLERS) D.AWARD_FILLERS.groups = ['Nhóm Ngân Hà', 'Ban nhạc Gió Mùa', 'MOONLIGHT', 'Đội Hình Bình Minh', 'Nhóm Sóng Xanh', 'STARDUST', 'Ban nhạc Mùa Thu', 'Nhóm Lá Tre'];
  // Hạng mục "Nhóm nhạc xuất sắc" ở giải Làn Sóng Trẻ
  const youth = (D.AWARDS || []).find((x) => x.key === 'youth');
  if (youth && !youth.cats.some((c) => c.by === 'groupBest')) youth.cats.splice(1, 0, { key: 'group', name: 'Nhóm nhạc xuất sắc', by: 'groupBest' });

  const PG = (G.ProjectGroup = {});
  /* Tên nhóm theo thứ tự mùa: T11, T11 - 2, T11 - 3… */
  PG.nameFor = (i) => (i === 0 ? D.PROJECT_GROUP_NAME : `${D.PROJECT_GROUP_NAME} - ${i + 1}`);
  PG.list = () => {
    const s = G.state;
    s.projectGroups = s.projectGroups || [];
    // Giữ tên đúng thứ tự mùa (kể cả bản lưu cũ có tên khác)
    s.projectGroups.forEach((g, i) => {
      const want = PG.nameFor(i);
      if (g.name === want) return;
      const old = g.name;
      g.name = want;
      s.artists.forEach((a) => {
        if (a.projectGroup && a.projectGroup.id === g.id) a.projectGroup.name = want;
        (a.pgHistory || []).forEach((h) => { if (h.id === g.id) h.name = want; });
      });
      (s.awardHistory || []).forEach((h) => { if (h.name === old) h.name = want; });
    });
    return s.projectGroups;
  };
  PG.byId = (id) => PG.list().find((g) => g.id === id) || null;
  PG.active = () => PG.list().filter((g) => g.status === 'active');
  /* Nghệ sĩ đang vắng mặt vì hoạt động nhóm dự án */
  PG.away = (a) => !!(a && a.projectGroup && a.projectGroup.id && G.state.day >= (a.projectGroup.start || 0) && G.state.day < a.projectGroup.until);
  PG.of = (a) => (a && a.projectGroup && a.projectGroup.id ? PG.byId(a.projectGroup.id) : null);
  PG.left = (a) => Math.max(0, a.projectGroup.until - G.state.day);
  PG.tag = (a) => {
    const d = PG.left(a);
    return `Đang hoạt động nhóm dự án ${(PG.of(a) || a.projectGroup).name || D.PROJECT_GROUP_NAME} – còn ${d >= 30 ? `${Math.ceil(d / 30)} tháng` : `${d} ngày`}`;
  };

  function otherName(gender) {
    const female = gender === 'Nữ';
    return `${U.pick(D.VN_LAST)} ${U.pick(female ? D.VN_MID_F : D.VN_MID_M)} ${U.pick(female ? D.VN_FIRST_F : D.VN_FIRST_M)}`;
  }

  /* Gỡ lịch tập (không phải lịch công việc) trùng khoảng thời gian vắng mặt */
  function clearTraining(id, start, end) {
    const s = G.state;
    const out = [];
    s.schedules.forEach((e) => {
      if (e.artistId !== id || e.workId || e.end < start || e.start > end) { out.push(e); return; }
      if (e.start < start) out.push({ ...e, id: U.uid('s'), end: start - 1 });
      if (e.end > end) out.push({ ...e, id: U.uid('s'), start: end + 1 });
    });
    s.schedules = out;
  }

  /* Thành lập nhóm dự án từ kết quả chung kết show sống còn thực tập sinh */
  PG.form = function (w) {
    const s = G.state;
    const top = (w.top11 || []).map((t) => ({ a: A().byId(t.id), rank: t.rank })).filter((x) => x.a);
    if (!top.length) return null;
    const name = PG.nameFor(PG.list().length);
    const debutDay = s.day + 1;
    const until = debutDay + D.PROJECT_GROUP_DAYS;
    const gender = top[0].a.gender;
    // Đội hình 11 người: người của công ty bạn giữ đúng thứ hạng, còn lại là thực tập sinh công ty khác
    const ranks = new Map(top.map((x) => [x.rank, x.a]));
    const lineup = [];
    for (let r = 1; r <= (D.SURVIVAL_TOP || 11); r++) {
      const a = ranks.get(r);
      lineup.push(a ? { rank: r, id: a.id, name: A().name(a), mine: true } : { rank: r, name: otherName(gender), mine: false });
    }
    top.filter((x) => !lineup.some((l) => l.id === x.a.id)).forEach((x) => { const free = lineup.find((l) => !l.mine); if (free) Object.assign(free, { id: x.a.id, name: A().name(x.a), mine: true }); });
    const mineFans = top.reduce((t, x) => t + x.a.fans, 0);
    const pg = {
      id: U.uid('pg'), pg: true, name, show: w.show, members: top.map((x) => x.a.id), lineup,
      fanCasual: 0, fanCore: 0, anti: 0, fans: 0, reputation: 42, fandom: null,
      createdDay: s.day, debutDay, until, status: 'active', lastWorkDay: s.day, albumIds: [],
      yearStats: { y: U.dateParts(s.day).y, show: 0, tour: 0, viral: 0 },
      plan: [],
    };
    F().add(pg, Math.round((70000 + mineFans * 0.6) * U.rf(0.85, 1.2)), Math.round((16000 + mineFans * 0.2) * U.rf(0.85, 1.2)), 0);
    // Kế hoạch phát hành 1–2 album/EP
    const used = G.Songs.used(), titles = [G.Songs.project(used), G.Songs.project(used)];
    const [d1, d2] = D.PROJECT_GROUP.albumDays;
    pg.plan.push({ day: debutDay + U.ri(d1 - 10, d1 + 10), type: 'mini', title: titles[0], done: false });
    if (U.chance(D.PROJECT_GROUP.secondAlbumChance)) pg.plan.push({ day: debutDay + U.ri(d2 - 15, d2 + 15), type: 'ep', title: titles[1], done: false });
    PG.list().push(pg);
    top.forEach(({ a, rank }) => {
      a.projectGroup = { id: pg.id, show: w.show, name, start: debutDay, until, rank };
      a.publicized = true;
      clearTraining(a.id, debutDay, until - 1);
      // Việc riêng đặt trong thời gian hoạt động nhóm: xin hủy, không bị phạt (phim đang quay vẫn giữ)
      const off = G.Works.forArtist(a.id).filter((x) => x.id !== w.id && x.kind !== 'acting' && x.ref.id === a.id && x.end >= debutDay && x.start < until);
      off.forEach((x) => { x.status = 'cancelled'; G.Schedule.removeWork(x.id, debutDay); });
      // Việc chung của nhóm nhạc: những thành viên còn lại vẫn làm tiếp
      G.Works.forArtist(a.id).filter((x) => x.id !== w.id && x.kind !== 'acting' && x.ref.id !== a.id && x.end >= debutDay && x.start < until && x.artistIds.length > 1).forEach((x) => {
        x.artistIds = x.artistIds.filter((id) => id !== a.id);
        s.schedules = s.schedules.filter((e) => e.artistId !== a.id || e.workId !== x.id || e.start < debutDay);
      });
      if (off.length) A().diary(a, `Vào nhóm dự án nên công ty đã xin hủy giúp mình: ${off.map((x) => x.title).join(', ')}.`);
      G.Vacation.drop(a, debutDay);
      G.Schedule.addWork(a.id, 'projectgroup', debutDay, until - 1, 'pg_' + pg.id);
      (s.weddings || []).filter((x) => !x.done && (x.a === a.id || x.b === a.id)).forEach((x) => G.Schedule.projectDayOff(a.id, x.day));
      a.mood = U.clamp(a.mood + 15, 0, 100);
      A().diary(a, `Chính thức ra mắt cùng nhóm dự án ${name} với hạng ${rank}! Sáu tháng tới sẽ sống cùng 10 người bạn mới.`);
      G.Memo && G.Memo.add(a, 'release', { title: name });
    });
    G.Social.news({ title: fill(U.pick(D.PROJECT_GROUP_TEXT.debut), { group: name, show: w.show }), body: `Đội hình: ${lineup.map((l) => l.name).join(', ')}. Nhóm hoạt động 6 tháng tới ${U.fmtDate(until)}.`, heat: 85, tag: 'Âm nhạc', ref: { type: 'group', id: pg.id }, force: true });
    if (G.Media) G.Media.post('kenhsao', `⚡ Đội hình ra mắt Top 11 "${w.show}" chính thức lộ diện! Nhóm dự án mang tên ${name}, ra mắt ngày ${U.fmtDM(debutDay)}.`, pg, { force: true, pool: 'praise' });
    s.eventQueue.push({ type: 'pgDebut', id: pg.id, critical: true });
    return pg;
  };

  /* Phát hành album/EP của nhóm dự án: dùng chung bảng xếp hạng & doanh số tuần */
  function release(pg, p) {
    const s = G.state;
    const t = D.ALBUM_TYPES[p.type];
    const q = U.ri(62, 88);
    const qq = q / 70;
    const c1 = Math.round((pg.fanCore * 0.95 + pg.fanCasual * 0.035) * qq * t.mult * U.rf(0.9, 1.2));
    const s1 = Math.round((pg.fanCasual * 2 + pg.fanCore * 6 + 300) * qq * qq * t.mult * 7 * U.rf(0.9, 1.2));
    const plan = [];
    for (let k = 0; k < D.ALBUM_SALE_WEEKS; k++) plan.push({ copies: k === 0 ? c1 : Math.round(c1 * 0.5 ** k * U.rf(0.85, 1.15)), streams: k === 0 ? s1 : Math.round(s1 * 0.68 ** k * U.rf(0.85, 1.15)) });
    const rank = G.Works.albumRank(s1, q);
    const share = U.clamp(D.PROJECT_GROUP.share * pg.members.length, 0.04, 0.5);
    const title = `${t.name} "${p.title}"`;
    const w = G.Works.create({
      kind: 'album', type: p.type, title, name: p.title, ref: { type: 'group', id: pg.id }, artistIds: pg.members.slice(), start: s.day - 21, end: s.day, recEnd: s.day - 7,
      titles: 1, mvs: 1, quality: q, cost: 0, status: 'done', pg: pg.id, songs: G.Songs.tracks(p.type, null, p.title, 1),
      sales: { start: s.day, share, price: t.price, plan, weeks: [], copies: 0, streams: 0, revenue: 0, peak: rank },
      result: { copies: 0, streams: 0, revenue: 0, rank },
    });
    p.done = true; p.workId = w.id;
    pg.albumIds.push(w.id);
    pg.lastWorkDay = s.day;
    F().gain(pg, (c1 * 0.15 + s1 / 120) * 0.4, 0.15);
    pg.reputation = U.clamp(pg.reputation + (q >= 78 ? 3 : 1), 0, 100);
    G.Social.news({ title: fill(U.pick(D.PROJECT_GROUP_TEXT.album), { group: pg.name, kind: t.name, title: p.title, copies: c1.toLocaleString('vi-VN') }), body: `Ra mắt hạng ${rank} bảng xếp hạng. Công ty bạn được chia ${Math.round(share * 100)}% doanh thu vì có ${pg.members.length} thành viên trong nhóm.`, heat: 70, tag: 'Âm nhạc', ref: { type: 'group', id: pg.id }, force: true });
    if (G.Media) {
      G.Media.post('bxh', `📊 ${t.name} "${p.title}" của ${pg.name} ra mắt ở hạng ${rank}, dự kiến bán ${c1.toLocaleString('vi-VN')} bản tuần đầu.`, pg, { force: true, pool: 'praise' });
      G.Media.review('album', pg, p.title, q);
    }
    F().members(pg).forEach((m) => { m.mood = U.clamp(m.mood + 10, 0, 100); A().diary(m, `${pg.name} phát hành ${t.name} "${p.title}". Ra mắt hạng ${rank}!`); });
    if (G.UI && !G.Time.skipping) G.UI.toast(`💿 ${pg.name} phát hành ${title}`);
    return w;
  }

  /* Mỗi tuần: fan, danh tiếng, độ gắn bó tăng đều + phần chia lịch trình */
  function weekly(pg) {
    const s = G.state;
    const P = D.PROJECT_GROUP;
    const ys = G.Awards.stat(pg);
    ys.show += 2;
    if (U.chance(0.3)) ys.viral++;
    pg.lastWorkDay = s.day;
    F().gain(pg, U.ri(4000, 9000) * (1 + pg.reputation / 100), 0.18);
    pg.reputation = U.clamp(pg.reputation + (U.chance(0.5) ? 1 : 0), 0, 100);
    let income = 0;
    F().members(pg).forEach((a) => {
      F().gain(a, U.ri(...P.weeklyFans), 0.22);
      a.reputation = U.clamp(a.reputation + P.weeklyRep, 0, 100);
      if (a.fandom) a.fandom.loyalty = U.clamp(a.fandom.loyalty + P.weeklyLoyalty, 0, 100);
      a.mood = U.clamp(a.mood + 2, 0, 100);
      a.stats.stamina = U.clamp(a.stats.stamina + (a.stats.stamina < 60 ? 6 : 0), 0, 100);
      a.lastWorkDay = s.day;
      const st = U.pick(['vocal', 'dance', 'improv']);
      if (a.stats[st] < 100 && U.chance(0.5)) a.stats[st]++;
      income += U.ri(10, 24) * 1e6;
      if (U.chance(0.4)) A().diary(a, U.pick([`Tuần này ${pg.name} chạy bốn sân khấu âm nhạc liền, mệt nhưng vui.`, `Fansign của ${pg.name} đông kín, có fan đi từ tỉnh xa tới.`, `Tối nay cả nhóm ${pg.name} ăn lẩu ở ký túc xá, nhớ công ty ghê.`, `Được khen ở sân khấu cuối tuần, phải cố gắng hơn nữa.`]));
    });
    if (income) G.addIncome(income, `Chia lợi nhuận lịch trình – ${pg.name}`);
    if (U.chance(0.6)) G.Social.news({ title: fill(U.pick(D.PROJECT_GROUP_TEXT.weekly), { group: pg.name }), body: `Nhóm dự án còn ${Math.ceil((pg.until - s.day) / 30)} tháng hoạt động.`, heat: 40, tag: 'Âm nhạc', ref: { type: 'group', id: pg.id } });
  }

  /* Báo chí & fansite mỗi ngày */
  function daily(pg) {
    const s = G.state;
    if (U.chance(0.3)) {
      const m = U.pick(pg.lineup);
      G.Social.news({ title: U.pick([`${pg.name} gây sốt với sân khấu mới ở chương trình âm nhạc`, `Ảnh sân bay của ${pg.name} được chia sẻ chóng mặt`, `${m.name} (${pg.name}) được khen visual "đỉnh nóc"`, `Lịch trình dày đặc của ${pg.name} khiến fan lo lắng sức khỏe các thành viên`, `${pg.name} xác nhận tham gia lễ hội âm nhạc cuối tuần`]), body: `Báo chí theo sát từng hoạt động của nhóm dự án ${pg.name}.`, heat: 32, tag: 'Âm nhạc', ref: { type: 'group', id: pg.id } });
    }
    if (G.Media && U.chance(0.25)) {
      const a = U.pick(F().members(pg));
      if (a) {
        const txt = U.pick([`📸 ${A().name(a)} ở sân khấu ${pg.name} hôm nay, ánh đèn chiếu vào đẹp như tranh`, `📸 Preview: ${A().name(a)} vẫy tay chào fan ở buổi fansign của ${pg.name}`, `📸 ${A().name(a)} đi làm sớm cùng ${pg.name}, áo khoác mới xinh quá`]);
        if (!G.Media.fansitePhoto(a, txt)) G.Media.post('fandom247', txt, a, { pool: 'praise' });
      }
    }
  }

  /* Tan rã: thành viên trở về công ty, giữ nguyên fan, danh tiếng, nhật ký, giải thưởng */
  PG.disband = function (pg) {
    const s = G.state;
    pg.status = 'disbanded';
    pg.endDay = s.day;
    const back = [];
    F().members(pg).forEach((a) => {
      a.pgHistory = (a.pgHistory || []).concat({ id: pg.id, name: pg.name, show: pg.show, start: pg.debutDay, end: s.day, albums: pg.albumIds.map((id) => (G.Works.byId(id) || {}).name).filter(Boolean) });
      a.projectGroup = null;
      s.schedules = s.schedules.filter((e) => !(e.artistId === a.id && e.workId === 'pg_' + pg.id));
      a.debutHype = Math.max(a.debutHype || 1, 1.8);
      a.promiseUntil = Math.max(a.promiseUntil || 0, s.day + 60); // vừa về nhà, chưa vội nản
      a.mood = U.clamp(a.mood - 5, 0, 100);
      A().addCloseness(a, 'ceo', 6);
      A().diary(a, `Concert chia tay ${pg.name}. Khóc cả đêm, nhưng cuối cùng cũng được về nhà với sếp và mọi người.`);
      back.push(a.id);
    });
    G.Social.news({ title: fill(U.pick(D.PROJECT_GROUP_TEXT.farewell), { group: pg.name }), body: 'Các thành viên trở về công ty chủ quản và bắt đầu hành trình riêng.', heat: 80, tag: 'Âm nhạc', ref: { type: 'group', id: pg.id }, force: true });
    if (G.Media) G.Media.post('fandom247', `💞 Cảm ơn ${pg.name} vì 6 tháng rực rỡ. Hẹn gặp lại 11 ngôi sao trên những con đường riêng nhé!`, pg, { force: true, pool: 'praise' });
    s.eventQueue.push({ type: 'pgFarewell', id: pg.id, back, critical: true });
  };

  PG.evening = function () {
    const s = G.state;
    PG.active().forEach((pg) => {
      if (s.day < pg.debutDay) return;
      if (s.day >= pg.until) { PG.disband(pg); return; }
      pg.plan.filter((p) => !p.done && s.day >= p.day).forEach((p) => release(pg, p));
      if ((s.day - pg.debutDay) % 7 === 6) weekly(pg);
      daily(pg);
    });
  };

  /* Nhóm dự án hoạt động như một nhóm nhạc với fan, giải thưởng, bảng xếp hạng */
  const groupOf = G.Company.group;
  G.Company.group = (id) => groupOf(id) || PG.byId(id);
  const avail = A().available;
  A().available = (a) => avail(a) && !PG.away(a);
  const add = G.Schedule.add;
  G.Schedule.add = function (artistId, activity, start, end) {
    const a = A().byId(artistId);
    if (a && a.projectGroup && a.projectGroup.id && start < a.projectGroup.until && end >= (a.projectGroup.start || 0)) return { ok: false, msg: `${A().name(a)} đang hoạt động nhóm dự án ${a.projectGroup.name || D.PROJECT_GROUP_NAME} tới ${U.fmtDate(a.projectGroup.until)}.` };
    return add.call(G.Schedule, artistId, activity, start, end);
  };
  /* Ứng viên giải thưởng: nhóm dự án hoạt động trong năm */
  PG.awardEnts = (from, to) => PG.list().filter((g) => g.debutDay < to && (g.endDay || g.until) >= from);

  /* ================= THÔNG BÁO NGÀY ĐẦU LỊCH TRÌNH ================= */
  const NO_DAY1 = new Set(['award', 'projectgroup', 'survival']); // các lịch có hình động riêng: không bật banner
  const V41 = (G.V41 = {});
  function seen(key) {
    const s = G.state;
    s.day1Seen = s.day1Seen || [];
    if (s.day1Seen.includes(key)) return true;
    s.day1Seen.push(key);
    if (s.day1Seen.length > 400) s.day1Seen = s.day1Seen.slice(-300);
    return false;
  }
  V41.day1 = function () {
    const s = G.state;
    const out = [];
    const groups = new Map();
    s.schedules.forEach((e) => {
      if (e.start !== s.day || !e.workId) return;
      const act = D.ACTIVITIES[e.activity];
      if (!act || !act.work || NO_DAY1.has(e.activity)) return; // không báo cho lịch tập luyện
      const a = A().byId(e.artistId);
      if (!a || !A().available(a)) return;
      const key = `${e.workId}|${e.activity}`;
      if (!groups.has(key)) groups.set(key, { e, act, people: [] });
      groups.get(key).people.push(a);
    });
    groups.forEach(({ e, act, people }, key) => {
      if (seen(key)) return;
      const w = G.Works.byId(e.workId);
      const ent = w && w.ref && w.ref.type === 'group' ? F().entity(w.ref) : null;
      const name = ent && people.length > 1 ? F().name(ent) : people.map((p) => A().name(p)).join(', ');
      let what = act.name;
      if (w && w.kind === 'survival') what = `show sống còn "${w.show}"`;
      else if (w) {
        const t = w.film ? `"${w.film}"` : w.kind === 'job' ? ((G.Works.partner(w.partnerId) || {}).name || w.title) : w.title;
        what = String(t).toLowerCase().startsWith(act.short.toLowerCase()) ? t : `${act.short} – ${t}`;
      }
      out.push({ text: fill(D.DAY1_TEXT, { name, what }), a: people[0], people: people.map((p) => p.appearance), color: act.color });
    });
    (s.lives || []).forEach((l) => {
      if (l.day !== s.day || l.done || seen('live|' + l.id)) return;
      const a = A().byId(l.artistId);
      if (a) out.push({ text: fill(D.DAY1_TEXT, { name: A().name(a), what: `Livestream ${l.hours} giờ tối nay` }), a, people: [a.appearance], color: '#FFB5D0' });
    });
    // Xe đưa đón chở nghệ sĩ tới lịch trình (thay cho banner)
    if (G.UI && G.UI.vanTrip && !G.Time.skipping) G.UI.vanTrip(out);
    return out;
  };

  /* Nối vào vòng lặp ngày */
  const v4m = G.V4.morning, v4e = G.V4.evening;
  G.V4.morning = function () { v4m(); V41.day1(); };
  G.V4.evening = function () { v4e(); PG.evening(); };
})();
