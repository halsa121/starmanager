/* V5 – Đánh giá thực tập sinh định kỳ: cuối mỗi quý (hoặc mỗi tháng) xếp lớp A–F.
   a.grade = { cls, prev, day, f: số kỳ lớp F liền, delta, hist: [{ day, cls }] } · a.evalStats: chỉ số ở kỳ trước
   s.evalCadence: 'quarter' | 'month' · s.evalReport: báo cáo gần nhất */
(function () {
  const G = window.G, U = G.U, D = G.D;
  const A = () => G.Artists;
  const fill = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => (o[k] !== undefined ? o[k] : m));
  const Ev = (G.Eval = {});
  Ev.KEYS = ['vocal', 'dance', 'acting', 'improv', 'visual'];
  Ev.cadence = () => G.state.evalCadence || 'quarter';
  Ev.isDay = function (day = G.state.day) {
    if (U.dateParts(day + 1).d !== 1) return false; // chỉ ngày cuối tháng
    return Ev.cadence() === 'month' || U.dateParts(day).m % 3 === 0;
  };
  Ev.nextDay = function () { for (let d = G.state.day; d < G.state.day + 100; d++) if (Ev.isDay(d)) return d; return null; };
  Ev.period = function (day) {
    const t = U.dateParts(day);
    return Ev.cadence() === 'month' ? `tháng ${t.m}/${t.y}` : `quý ${Math.ceil(t.m / 3)}/${t.y}`;
  };
  Ev.trainees = () => G.state.artists.filter((a) => a.status === 'trainee' && !a.contract && !a.debutDay);
  /* Vắng mặt có lý do chính đáng: T11, show sống còn, nằm viện */
  Ev.exempt = function (a) {
    if (a.leave && a.leave.type === 'school') return 'Tạm nghỉ học';
    if (a.leave) return `Đang ${G.Leave.text(a)}`;
    if (a.hospital) return 'Đang nằm viện';
    if (G.ProjectGroup && G.ProjectGroup.away(a)) return 'Đang hoạt động cùng nhóm dự án';
    if (G.Works.forArtist(a.id).some((w) => w.kind === 'survival' && w.start <= G.state.day)) return 'Đang ghi hình show sống còn';
    return null;
  };
  /* Điểm xếp lớp: trung bình cộng của 5 chỉ số (thanh nhạc, vũ đạo, diễn xuất, ứng biến, ngoại hình) */
  Ev.score = function (a) {
    return Math.round((Ev.KEYS.reduce((t, k) => t + a.stats[k], 0) / Ev.KEYS.length) * 10) / 10;
  };
  Ev.rule = () => D.CLASSES.map((c) => `lớp ${c} ${D.CLASS_INFO[c].min ? `từ ${D.CLASS_INFO[c].min}` : `dưới ${D.CLASS_INFO.D.min}`}`).join(', ');
  Ev.fmt = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
  /* Lớp kế tiếp và số điểm trung bình còn thiếu (null: đã đủ điểm lớp A) */
  Ev.next = function (a) {
    const v = Ev.score(a), up = D.CLASSES.slice().reverse().find((c) => D.CLASS_INFO[c].min > v);
    return up ? { cls: up, need: Math.round((D.CLASS_INFO[up].min - v) * 10) / 10 } : null;
  };
  Ev.rank = (cls) => D.CLASSES.indexOf(cls);
  Ev.classOf = (score) => D.CLASSES.find((c) => score >= D.CLASS_INFO[c].min);
  Ev.delta = function (a) {
    const old = a.evalStats || a.evalSnap && a.evalSnap.stats || a.stats0 || null;
    const by = {};
    Ev.KEYS.forEach((k) => { by[k] = Math.round((a.stats[k] - (old ? old[k] ?? a.stats[k] : a.stats[k])) * 10) / 10; });
    return { by, total: Math.round(Ev.KEYS.reduce((t, k) => t + Math.max(0, by[k]), 0)), known: !!old };
  };
  /* Bản lưu cũ còn xếp lớp theo cách tính trước: chấm lại một lần theo điểm trung bình */
  Ev.regrade = function (s) {
    if (s.evalRule === 2) return;
    s.evalRule = 2;
    const fix = {};
    s.artists.forEach((a) => {
      if (a.status !== 'trainee' || !a.grade) return;
      const cls = Ev.classOf(Ev.score(a));
      Object.assign(a.grade, { cls, prev: null, f: 0, hist: (a.grade.hist || []).slice(-1).map((h) => ({ ...h, cls })) });
      if (a.lineup && Ev.rank(cls) > 1) a.lineup = false;
      fix[a.id] = { cls, score: Ev.score(a) };
    });
    if (s.evalReport) s.evalReport.rows.forEach((r) => { if (fix[r.id]) Object.assign(r, fix[r.id], { prev: r.exempt ? fix[r.id].cls : null, warn: false }); });
  };
  /* Người mới từ công ty con: xếp lớp ban đầu theo chỉ số hiện tại, giữ nguyên lịch sử nếu đã có */
  Ev.baseline = function (a) {
    if (!a.grade) { const cls = Ev.classOf(Ev.score(a)); a.grade = { cls, prev: null, day: G.state.day, f: 0, delta: 0, hist: [{ day: G.state.day, cls }] }; }
    if (!a.evalStats) Ev.snap(a);
    return a.grade;
  };
  /* Dưới 18 tuổi, sáng ngày thường đi học: chỉ tập được khoảng hai phần ba số buổi nên mức tiến bộ mong đợi cũng thấp hơn */
  Ev.school = (a) => G.Schedule.isMinor(a);
  Ev.snap = (a) => { a.evalStats = Object.fromEntries(Ev.KEYS.map((k) => [k, a.stats[k]])); a.evalDay = G.state.day; };

  /* Ban giám khảo: trưởng phòng thực tập sinh, huấn luyện viên và nghệ sĩ giải nghệ làm huấn luyện viên */
  Ev.panel = () => [G.NPC.get('trainee').name].concat(G.Company.trainers().map((t) => t.name));

  Ev.run = function () {
    const s = G.state;
    const all = Ev.trainees();
    if (!all.length) return null;
    const mentors = G.Legacy ? G.Legacy.mentors() : [];
    const rows = [], tested = [];
    all.forEach((a) => {
      const why = Ev.exempt(a), prev = a.grade ? a.grade.cls : null;
      if (why) { rows.push({ id: a.id, exempt: why, prev, cls: prev, fb: D.EVAL_FB.exempt }); return; }
      const d = Ev.delta(a), days = s.day - Math.max(a.evalDay ?? -9999, a.joinDay || 0);
      const fresh = s.day - (a.joinDay || 0) < D.EVAL_NEW_DAYS, school = Ev.school(a);
      // Có nghỉ học một phần trong kỳ: không tính là dậm chân tại chỗ
      const rested = a.leaveBack != null && s.day - a.leaveBack < 90;
      const score = Ev.score(a), cls = Ev.classOf(score); // lớp chỉ dựa vào điểm trung bình
      const zero = d.known && !fresh && !rested && days >= (school ? 60 : 25) && d.total <= 0; // dậm chân tại chỗ cả kỳ: trình Chủ tịch xem xét
      const grow = Ev.rank(cls) >= 3 && d.known && !fresh && d.total >= Math.round((Ev.cadence() === 'month' ? 8 : 24) * (school ? 0.55 : 1)); // điểm thấp nhưng tiến bộ rõ
      const ks = Ev.KEYS.slice().sort((x, y) => a.stats[y] - a.stats[x]);
      const weakK = (a.career === 'actor' ? ['acting', 'improv', 'visual'] : ['vocal', 'dance', 'visual']).sort((x, y) => a.stats[x] - a.stats[y])[0];
      const o = { best: D.STATS[ks[0]].name, weak: D.STATS[weakK].name.toLowerCase(), name: A().name(a), cls };
      let fb = fresh ? D.EVAL_FB.fresh : fill(U.pick(D.EVAL_FB[grow ? 'grow' : cls]), o);
      fb = fb.charAt(0).toUpperCase() + fb.slice(1);
      if (school && !fresh && Ev.rank(cls) >= 2 && d.total > 0) fb += ' ' + U.pick(D.EVAL_FB.school);
      const row = { id: a.id, prev, cls, by: d.by, total: d.total, known: d.known, fresh, zero, fb, weak: weakK, grow, score, school, rested };
      // Nghệ sĩ giải nghệ làm huấn luyện viên: nhận xét sâu hơn, tập thêm ngay sau buổi chấm
      // Cha mẹ đã giải nghệ ngồi ghế giám khảo thì không chấm con mình
      const fair = mentors.filter((x) => !(a.family && a.family[String(x.id).slice(3)]));
      if (fair.length) {
        const m = fair.find((x) => x.stat === weakK) || U.pick(fair);
        row.mentor = m.name;
        row.fb += ' ' + fill(U.pick(D.EVAL_FB.veteran), { mentor: m.name });
        const k = m.stat === weakK || U.chance(0.5) ? weakK : m.stat, up = 1 + (m.legacy >= 70 ? 1 : 0);
        a.stats[k] = Math.min(100, a.stats[k] + up);
        row.boost = `${D.STATS[k].name} +${up}`;
      }
      rows.push(row); tested.push([a, row]);
    });
    Ev.texts = 0; // mỗi kỳ chỉ vài bạn nhắn tin, tránh dồn dập
    const team = Ev.team(tested.map(([a]) => a));
    team.forEach((t) => (t.barrier || []).forEach((id) => { const x = tested.find(([a]) => a.id === id); if (x) { x[1].barrier = true; x[1].fb += ' ' + U.pick(D.EVAL_FB.barrier); } }));
    tested.forEach(([a, row]) => Ev.apply(a, row, all.length));
    rows.sort((x, y) => (x.exempt ? 9 : Ev.rank(x.cls)) - (y.exempt ? 9 : Ev.rank(y.cls)) || (y.score || 0) - (x.score || 0));
    s.evalReport = { day: s.day, period: Ev.period(s.day), rows, team, panel: Ev.panel() };
    s.eventQueue.push({ type: 'evalReport', critical: true });
    G.Media.post('hautruong', `🎒 Nội bộ ${s.ceo.companyName} vừa đánh giá thực tập sinh ${s.evalReport.period}. Nghe nói có ${rows.filter((r) => r.cls === 'A').length || 'chưa có'} bạn vào lớp A.`, null, {});
    return s.evalReport;
  };

  /* Bài diễn nhóm thử: chia tổ 2–4 người. Ăn ý thì thân nhau hơn, lệch nhịp thì căng thẳng */
  Ev.team = function (list) {
    if (list.length < 2) return [];
    const out = [], pool = U.shuffle(list.slice());
    while (pool.length >= 2) {
      const n = pool.length === 5 ? 3 : Math.min(pool.length, pool.length < 4 ? pool.length : 4);
      const t = pool.splice(0, n);
      const pairs = [];
      for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) pairs.push([t[i], t[j]]);
      const bond = pairs.reduce((q, [a, b]) => q + (G.Drama.bond(a, b) === 'dislike' ? -120 : a.closeness[b.id] || 0), 0) / pairs.length;
      const skill = t.reduce((q, a) => q + a.stats.dance * 0.5 + a.stats.improv * 0.3 + a.stats.vocal * 0.2, 0) / t.length;
      const v = skill * 0.7 + Math.min(500, bond) / 14 + U.ri(-16, 16);
      const kind = v >= 46 ? 'good' : v >= 28 ? 'ok' : 'bad';
      const names = t.map((a) => A().name(a));
      // Không chung ngôn ngữ với ai trong tổ: tim chỉ tới mức 1–2, huấn luyện viên có nhắc trong nhận xét
      const barrier = t.filter((a) => (G.Drama.langs(a)['Tiếng Việt'] ?? -1) < 1 && t.some((b) => b !== a && !G.Drama.commonLang(a, b))).map((a) => a.id);
      pairs.forEach(([a, b]) => { if (kind !== 'bad') A().addCloseness(a, b.id, kind === 'good' ? 26 : 9); });
      if (kind === 'bad') {
        t.forEach((a) => G.Stress.add(a, 6, 90));
        const [a, b] = U.pick(pairs);
        A().addCloseness(a, b.id, -20);
        if (G.Drama.maybeDislike) G.Drama.maybeDislike(a, b, 0.25);
        A().diary(a, `Bài nhóm hỏng vì lệch nhịp với ${A().name(b)}. Hai đứa không ai nhìn ai.`);
      } else if (kind === 'good') t.forEach((a) => A().diary(a, 'Bài diễn nhóm hôm nay ăn ý lạ thường. Cả tổ ôm nhau nhảy cẫng lên.'));
      out.push({ ids: t.map((a) => a.id), kind, barrier, text: fill(U.pick(D.EVAL_TEAM[kind]), { names: names.length > 1 ? `${names.slice(0, -1).join(', ')} và ${names[names.length - 1]}` : names[0] }) });
    }
    return out;
  };

  Ev.apply = function (a, row) {
    const s = G.state, g = a.grade || { hist: [], f: 0 };
    const was = row.prev, now = row.cls;
    const up = was ? Ev.rank(was) - Ev.rank(now) : 0; // dương: lên lớp
    g.prev = was; g.cls = now; g.day = s.day; g.delta = row.total;
    g.f = now === 'F' && !row.fresh ? (row.rested || (row.school && row.total > 0) ? g.f || 0 : (g.f || 0) + 1) : 0;
    g.hist = (g.hist || []).concat({ day: s.day, cls: now }).slice(-8);
    a.grade = g;
    Ev.snap(a);
    if (now !== 'A' && a.lineup) a.lineup = Ev.rank(now) <= 1; // rớt khỏi A, B thì rời đội hình dự bị
    if (row.fresh) { A().diary(a, `Lần đầu dự buổi đánh giá, xếp tạm lớp ${now}. Run muốn xỉu.`); return; }
    const L = D.EVAL_DIARY, o = { cls: now, weak: D.STATS[row.weak].name.toLowerCase() };
    const say = (k) => A().diary(a, fill(U.pick(L[k]), o));
    const send = (key) => { if (G.Inbox.send && Ev.texts < 5 && U.chance(0.7) && G.Inbox.send(a, key, { cls: now })) Ev.texts++; };
    if (now === 'A' || up > 0) {
      G.Stress.add(a, now === 'A' ? -14 : -9);
      a.mood = U.clamp(a.mood + 12, 0, 100);
      A().addCloseness(a, 'ceo', now === 'A' ? 16 : 11);
      say(now === 'A' && up !== 0 ? 'A' : up > 0 ? 'up' : 'same');
      if (up > 0 || !was) send(now === 'A' ? 'ev_a' : 'ev_up');
    } else if (row.school && Ev.rank(now) >= 3 && up >= 0 && row.total > 0) { // vừa học vừa tập mà vẫn tiến bộ: động viên, không cảnh cáo
      G.Stress.add(a, 1, 60); say('same');
    } else if (up < 0 || (Ev.rank(now) >= 3 && !row.grow)) {
      G.Stress.add(a, now === 'F' ? 16 : now === 'D' ? 12 : 8, 95);
      a.mood = U.clamp(a.mood - (now === 'F' ? 14 : 9), 0, 100);
      say(Ev.rank(now) >= 3 ? 'low' : 'down');
      send(now === 'F' ? 'ev_f' : 'ev_down');
      if (now === 'D') row.warn = true;
    } else { G.Stress.add(a, -2); say('same'); }
    row.drop = g.f >= 2 && !row.grow ? 'f2' : row.zero ? 'zero' : null;
  };
  /* Sau khi Chủ tịch xem báo cáo: phòng nhân sự và phòng thực tập sinh cùng trình các trường hợp nên cho nghỉ */
  Ev.followUp = function () {
    const s = G.state, rep = s.evalReport;
    if (!rep || rep.followed) return;
    rep.followed = true;
    rep.rows.filter((r) => r.drop && !r.decided && A().byId(r.id)).forEach((r) => s.eventQueue.push({ type: 'traineeEval', artistId: r.id, kind: r.drop }));
  };
  /* Xếp ứng viên: đội hình dự bị trước, rồi tới lớp A, B… Người đã ra mắt giữ nguyên thứ tự */
  Ev.sort = function (list) {
    const w = (a) => (a.status !== 'trainee' ? 9 : a.lineup ? -1 : a.grade && a.grade.cls ? Ev.rank(a.grade.cls) : 8);
    return list.slice().sort((x, y) => w(x) - w(y));
  };
  Ev.setCadence = (k) => { G.state.evalCadence = k; G.autosave(); };
  Ev.badge = function (a, big) {
    const g = a.grade && a.grade.cls;
    if (!g || a.status !== 'trainee' || a.contract) return '';
    return `<span class="class-badge${big ? ' class-badge-lg' : ''}" style="background:${D.CLASS_INFO[g].color}" title="Lớp ${g}: ${D.CLASS_INFO[g].name}">${big ? `Lớp ${g}` : g}</span>`;
  };

  G.V5.evenings.push(() => { if (Ev.isDay()) Ev.run(); });
  /* Người mới vào: ghi mốc chỉ số ban đầu để kỳ sau so sánh */
  G.V5.mornings.push(() => Ev.trainees().forEach((a) => { if (!a.evalStats) Ev.snap(a); }));
})();
