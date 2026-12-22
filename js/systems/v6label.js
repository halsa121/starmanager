/* V6 – Thu mua công ty đối thủ và công ty con.
   s.labels = [{ id, name, color, level, since, price, reputation, followers, songs, paid: 'năm-tháng', log: [{ m, n }], promoDay }]
   Người thuộc công ty con: a.label = id công ty con (nằm trong s.artists như mọi người, có chỗ ở và phòng tập riêng). */
(function () {
  const G = window.G, U = G.U, D = G.D;
  const A = () => G.Artists, F = () => G.Fans, Rv = () => G.Rivals, Co = () => G.Company;
  const fill = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m);
  const Lb = (G.Label = {});
  Lb.list = () => (G.state.labels = G.state.labels || []);
  Lb.byId = (id) => (G.state.labels || []).find((x) => x.id === id) || null;
  Lb.of = (a) => (a && a.label ? Lb.byId(a.label) : null);
  Lb.name = (a) => { const l = Lb.of(a); return l ? l.name : ''; };
  Lb.roster = (lb) => G.state.artists.filter((a) => a.label === lb.id);
  Lb.cap = (lb) => ({ artist: D.OFFICES[lb.level - 1].capacity + 2, trainee: D.OFFICES[lb.level - 1].trainees });
  Lb.count = (lb, kind) => Lb.roster(lb).filter((a) => G.Facility.isArtist(a) === (kind === 'artist')).length;
  Lb.tag = (a) => (a && a.label && Lb.of(a) ? `[Sub-label: ${Lb.name(a)}]` : '');

  /* ======================= CÔNG TY ĐANG GẶP KHÓ ======================= */
  Lb.state = (ag) => D.MA_STATE.find((x) => (ag.trouble || 0) >= x[0]);
  Lb.max = () => D.MA_SLOTS[G.state.officeLevel] || 0;
  Lb.targets = () => Rv().list().filter((ag) => ag.level <= D.MA_TARGET && (ag.trouble || 0) >= D.MA_TROUBLE);
  Lb.price = function (ag) {
    const ms = Rv().roster(ag);
    const stars = ms.reduce((t, a) => t + a.fans * 9000 + (a.reputation || 0) * 4e6, 0);
    return Math.round(D.MA_PRICE[Math.min(4, ag.level)] * (1.15 - (ag.trouble || 0) * 0.045) / 1e7) * 1e7 + Math.round(Math.min(6e9, stars) / 1e7) * 1e7;
  };
  /* Những điều kiện còn thiếu để mua */
  Lb.miss = function (ag) {
    const s = G.state, out = [], t = U.dateParts(s.day);
    if (s.officeLevel < D.MA_LEVEL) out.push(`Công ty đạt cấp ${D.MA_LEVEL}`);
    else if (Lb.list().length >= Lb.max()) out.push(`Cấp ${s.officeLevel} chỉ quản được ${Lb.max()} công ty con`);
    if (ag.level > D.MA_TARGET) out.push(`Chỉ mua được công ty cấp 1–${D.MA_TARGET}`);
    else if ((ag.trouble || 0) < D.MA_TROUBLE) out.push('Bên kia chưa muốn bán');
    if ((s.prestige ?? 50) < 40) out.push(`Uy tín công ty ${Math.round(s.prestige ?? 50)}/40`);
    if (s.maCool > s.day) out.push(`Vừa mua một công ty, chờ thêm ${s.maCool - s.day} ngày`);
    if (t.m === 12 || (t.m === 11 && t.d >= 24)) out.push('Mùa giải cuối năm, hai bên hẹn ký sang tháng 1');
    if (s.works.some((w) => w.status === 'active' && w.otherId && (Rv().artist(w.otherId) || {}).agencyId === ag.id)) out.push('Đang có dự án hợp tác chung, chờ xong đã');
    if (!G.canAfford(Lb.price(ag))) out.push(`Cần ${U.money(Lb.price(ag))}`);
    return out;
  };
  /* Mỗi tháng: công ty nhỏ có lúc khó khăn, có lúc gượng dậy */
  Lb.drift = function () {
    const s = G.state;
    s.rivals.forEach((ag) => {
      if (ag.level > D.MA_TARGET) { ag.trouble = Math.max(0, (ag.trouble || 0) - 2); return; }
      const ms = Rv().publicRoster(ag), per = Rv().fans(ag) / Math.max(1, Rv().cap(ag)), was = ag.trouble || 0;
      let d = U.rf(-1.1, 1.1) + (per < 900 * ag.level * ag.level ? 0.8 : -0.4) + (ms.length <= 1 ? 0.7 : 0) + (ag.reputation < 25 ? 0.4 : -0.2);
      if (s.officeLevel >= D.MA_LEVEL) d += 0.45; // thị trường dồn về các công ty lớn
      ag.trouble = U.clamp(Math.round((was + d) * 10) / 10, 0, 10);
      if (was < D.MA_TROUBLE && ag.trouble >= D.MA_TROUBLE) {
        const [t, b] = U.pick(D.MA_NEWS.trouble).map((x) => fill(x, { agency: ag.name }));
        G.Social.news({ title: t, body: b, heat: 34, tag: 'Thị trường' });
        if (s.officeLevel >= D.MA_LEVEL && Lb.list().length < Lb.max()) G.note('🏢 Có công ty muốn bán', [`${ag.name} (cấp ${ag.level}) đang tìm người mua lại.`, 'Xem trong app Công ty, thẻ Đối thủ, mục Công ty con.']);
      }
    });
  };

  /* ======================= THU MUA ======================= */
  /* Đổi mọi tham chiếu "nghệ sĩ công ty khác" sang "nghệ sĩ của mình" */
  function relink(ids) {
    const s = G.state, fix = (r) => { if (r && r.type === 'rival' && ids.has(r.id)) r.type = 'artist'; };
    s.posts.forEach((p) => { fix(p.ref); fix(p.about); });
    s.news.forEach((n) => fix(n.ref));
    (s.fansites || []).forEach((f) => fix(f.owner));
    s.scandals.forEach((x) => fix(x.ref));
    s.chartSongs = (s.chartSongs || []).filter((x) => !ids.has(x.id));
  }
  function adopt(r, lb, ag) {
    const s = G.state;
    delete r.rival; delete r.veteran;
    r.agencyId = null; r.rgroup = null; r.prevAgency = ag.name; r.label = lb.id;
    r.status = r.status === 'debuted' ? 'debuted' : 'trainee';
    r.publicized = r.status === 'debuted';
    r.today = { gains: {}, sessions: 0, log: [] };
    r.closeness.ceo = Math.max(r.closeness.ceo || 0, U.ri(20, 90));
    r.mood = U.clamp(r.mood ?? 60, 45, 75); r.stats.stamina = Math.max(r.stats.stamina || 0, 70);
    r.stress = D.STRESS_START + U.ri(5, 18);
    Object.assign(r, { lastTalkDay: -1, lastGiftDay: -1, lastWorkDay: s.day - 3, hospital: null, recovery: null, leave: null, home: null, titles: r.titles || [], weightCooldown: s.day + 60 });
    if (r.joinDay == null || r.joinDay > s.day) r.joinDay = s.day - U.ri(60, 400);
    r.quitCheck = s.day; r.promiseUntil = s.day + 120;
    G.migrateArtist(r);
    if (r.status === 'debuted') {
      s.contractNo++;
      const left = U.ri(260, 800);
      r.contract = { no: s.contractNo, startDay: s.day, endDay: s.day + left, years: Math.max(1, Math.round(left / 365)), companyShare: 0.6, signature: null };
      if (!r.fandom && r.fans >= D.FANDOM_MIN_FANS) { r.fandom = { name: `Nhà ${A().name(r).split(' ').pop()}`.slice(0, 18), color: U.pick(D.FANDOM_COLORS).key, stick: U.pick(D.LIGHTSTICKS).key, loyalty: U.ri(38, 55), createdDay: s.day, merch: 0, projects: 0 }; }
    }
    r.plan = r.plan || G.Schedule.makePlan(r, s);
    r.diary = (r.diary || []).slice(-10);
    A().diary(r, fill(U.pick(D.MA_DIARY), { company: s.ceo.companyName }));
  }
  Lb.acquire = function (ag) {
    const s = G.state, miss = Lb.miss(ag);
    if (miss.length) return { ok: false, msg: miss[0] + '.' };
    const price = Lb.price(ag), ms = Rv().roster(ag), ids = new Set(ms.map((a) => a.id));
    G.spend(price, `Thu mua ${ag.name}`);
    const singers = ms.filter((a) => a.status === 'debuted' && a.career !== 'actor').length;
    const lb = {
      id: 'lb_' + ag.id, from: ag.id, kind: 'agency', name: ag.name, color: ag.color, level: Math.min(D.MA_TARGET, ag.level), founded: ag.founded, since: s.day, price,
      reputation: ag.reputation, followers: ag.followers, songs: 8 + ag.level * 7 + singers * U.ri(3, 6), paid: null, log: [], promoDay: -99,
    };
    const groups = G.Career.agencyGroups(ag);
    s.rivals = s.rivals.filter((x) => x.id !== ag.id); // hết là đối thủ: không còn tự đăng bài, tự tuyển người
    s.rivalArtists = s.rivalArtists.filter((x) => !ids.has(x.id));
    Lb.list().push(lb);
    ms.forEach((r) => adopt(r, lb, ag));
    // Đồng nghiệp cũ vẫn quen nhau; với người của công ty mẹ thì mới gặp
    ms.forEach((r) => {
      s.artists.forEach((o) => { if (r.closeness[o.id] === undefined) { r.closeness[o.id] = U.ri(5, 25); o.closeness[r.id] = r.closeness[o.id]; } });
      s.artists.push(r);
    });
    ms.forEach((x, i) => ms.slice(i + 1).forEach((y) => { if (x.closeness[y.id] === undefined || x.closeness[y.id] < 60) { x.closeness[y.id] = Math.max(x.closeness[y.id] || 0, U.ri(80, 320)); y.closeness[x.id] = x.closeness[y.id]; } }));
    // Nhóm nhạc giữ nguyên đội hình
    groups.forEach((g) => {
      const mem = g.members.map((id) => A().byId(id)).filter(Boolean);
      if (mem.length < 2 || new Set(mem.map((m) => m.gender)).size > 1) return;
      const ng = { id: U.uid('g'), name: g.name, gender: g.gender, members: mem.map((m) => m.id), roles: {}, units: [], status: 'debuted', fanCasual: 0, fanCore: 0, anti: 0, fans: 0, reputation: Math.round(mem.reduce((t, m) => t + m.reputation, 0) / mem.length), fandom: null, createdDay: g.debutDay ?? s.day, lastWorkDay: s.day - 3, debutDay: g.debutDay ?? s.day };
      mem.forEach((m) => { m.groupId = ng.id; if (m.career === 'actor') m.career = 'all'; });
      F().add(ng, Math.round(mem.reduce((t, m) => t + m.fanCasual, 0) * 0.5), Math.round(mem.reduce((t, m) => t + m.fanCore, 0) * 0.5), 0);
      Co().autoRoles(ng);
      s.groups.push(ng);
    });
    s.rivalGroups = (s.rivalGroups || []).filter((g) => g.agencyId !== ag.id);
    relink(ids);
    // Thực tập sinh: xếp lớp ban đầu theo chỉ số hiện tại, kỳ sau vào vòng đánh giá chung
    ms.filter((a) => a.status === 'trainee').forEach((a) => G.Eval.baseline(a));
    if (!s.rivals.length) Rv().create(1); // làng giải trí luôn còn đối thủ
    s.maCool = s.day + D.MA_GAP;
    s.prestige = U.clamp((s.prestige ?? 50) + 4, 0, 100);
    const [t, b] = U.pick(D.MA_NEWS.done).map((x) => fill(x, { agency: ag.name, company: s.ceo.companyName }));
    G.Social.news({ title: t, body: b, heat: 82, tag: 'Thị trường', force: true });
    G.Media.post('anhsao', `📰 ${t}. ${b}`, null, { force: true });
    G.save();
    return { ok: true, label: lb, n: ms.length, msg: `${lb.name} đã thành công ty con với ${ms.length} người và ${lb.songs} bài hát.` };
  };

  /* ======================= CÔNG TY CON ======================= */
  Lb.estimate = function (lb) {
    const ms = Lb.roster(lb).filter((a) => a.status === 'debuted');
    return Math.round((lb.songs * D.MA_SONG + ms.reduce((t, a) => t + a.fans * 90 + (a.reputation || 0) * 4e5, 0)) * (0.75 + lb.reputation / 250) / 1e5) * 1e5;
  };
  /* Mỗi tháng nhận lợi nhuận đúng một lần, tải lại trang không nhận thêm */
  Lb.monthly = function () {
    const s = G.state, t = U.dateParts(s.day), key = `${t.y}-${t.m}`;
    Lb.list().forEach((lb) => {
      if (lb.paid === key) return;
      lb.paid = key;
      const n = Math.round(Lb.estimate(lb) * U.rf(0.8, 1.25) / 1e5) * 1e5;
      G.addIncome(n, `Lợi nhuận và bản quyền – ${lb.name}`);
      lb.log = (lb.log || []).concat({ m: t.m, y: t.y, n }).slice(-12);
      const ms = Lb.roster(lb), avg = ms.length ? ms.reduce((q, a) => q + (a.reputation || 0), 0) / ms.length : 0;
      lb.reputation = Math.round(U.clamp(lb.reputation * 0.85 + avg * 0.15 + U.ri(0, 2), 0, 100));
      if (ms.some((a) => a.status === 'debuted' && a.career !== 'actor') && U.chance(0.35)) lb.songs++;
      if (U.chance(0.5)) G.Rivals.agencyPost(lb, U.pick([`📢 ${lb.name} cùng ${s.ceo.companyName} chúc mọi người một tháng mới nhiều năng lượng!`, `🎵 Kho nhạc của ${lb.name} vừa có thêm bản phối mới, mời cả nhà cùng nghe lại.`, `🏢 Một ngày ở ${lb.name}: phòng tập sáng đèn từ tám giờ.`]));
    });
  };
  /* Người của công ty con mệt thì nhân viên bên đó tự cho nghỉ một ngày */
  Lb.morning = function () {
    const s = G.state;
    s.artists.forEach((a) => { if (a.label && A().available(a) && a.stats.stamina <= 32 && !(G.Schedule.on(a.id, s.day) || {}).workId) G.Schedule.add(a.id, 'rest', s.day, s.day); });
  };
  /* Chuyển người giữa công ty mẹ và công ty con. to: id công ty con hoặc null (công ty mẹ). Cả nhóm đi cùng nhau */
  Lb.move = function (a, to) {
    const s = G.state, g = Co().groupOf(a), who = g ? F().members(g) : [a], dest = to ? Lb.byId(to) : null;
    if ((a.label || null) === (to || null)) return { ok: false, msg: 'Đang ở đó rồi.' };
    if (to && !dest) return { ok: false, msg: 'Không tìm thấy công ty con.' };
    const away = who.find((x) => G.ProjectGroup.away(x) || G.Works.forArtist(x.id).some((w) => w.kind === 'survival'));
    if (away) return { ok: false, msg: `${A().name(away)} đang vắng mặt, chờ về rồi chuyển.` };
    const move = who.filter((x) => (x.label || null) !== (to || null));
    for (const kind of ['artist', 'trainee']) {
      const n = move.filter((x) => G.Facility.isArtist(x) === (kind === 'artist')).length;
      const have = dest ? Lb.count(dest, kind) : Co().headcount(kind), cap = dest ? Lb.cap(dest)[kind] : Co().capacity(kind);
      if (n && have + n > cap) return { ok: false, msg: `${dest ? dest.name : s.ceo.companyName} chỉ đủ chỗ cho ${cap} ${kind === 'artist' ? 'nghệ sĩ' : 'thực tập sinh'}.` };
    }
    const from = Lb.name(a) || s.ceo.companyName, dn = dest ? dest.name : s.ceo.companyName;
    move.forEach((x) => {
      x.label = to || null;
      if (to) { Co().unassign(x); s.staff.forEach((st) => { if (st.assign && st.assign.artists) st.assign.artists = st.assign.artists.filter((id) => id !== x.id); }); x.home = null; }
      else if (!x.home) Co().autoDorm(x);
      A().diary(x, to ? `Chuyển sang ${dn}. Phòng tập nhỏ hơn, mà ai cũng nhớ tên mình ngay ngày đầu.` : `Về trụ sở chính của ${dn}. Thang máy to bằng phòng ngủ cũ của mình.`);
    });
    if (move.some((x) => x.status === 'debuted')) { const [t, b] = D.MA_NEWS.move.map((x) => fill(x, { name: g ? g.name : A().name(a), from, to: dn })); G.Social.news({ title: t, body: b, heat: 24, tag: 'Chuyển nhà', ref: g ? F().ref(g) : F().ref(a) }); }
    G.autosave();
    return { ok: true, msg: `${g ? `Nhóm ${g.name}` : A().name(a)} đã chuyển sang ${dn}.` };
  };
  /* Quảng bá chung: một người của công ty mẹ và một người của công ty con */
  Lb.promo = function (lb, a, b) {
    const s = G.state;
    if (!a || !b) return { ok: false, msg: 'Chọn mỗi bên một người.' };
    if (lb.promoDay + D.PROMO_GAP > s.day) return { ok: false, msg: `Vừa quảng bá chung, ${lb.promoDay + D.PROMO_GAP - s.day} ngày nữa làm tiếp được.` };
    const no = [a, b].find((x) => !A().available(x) || G.ProjectGroup.away(x));
    if (no) return { ok: false, msg: `${A().name(no)} đang vắng mặt.` };
    if (!G.canAfford(D.PROMO_COST)) return { ok: false, msg: `Cần ${U.money(D.PROMO_COST)}.` };
    const plan = G.Schedule.findPlan([a.id, b.id], [{ act: 'promo', days: 2 }], s.day + 1);
    if (!plan) return { ok: false, msg: 'Lịch hai bên quá kín.' };
    G.spend(D.PROMO_COST, `Quảng bá chung – ${A().name(a)} và ${A().name(b)}`);
    lb.promoDay = s.day;
    const ev = G.Family6.push({ type: 'promo', title: `Quảng bá chung ${A().name(a)} x ${A().name(b)}`, ids: [a.id, b.id], day: plan.start, end: plan.start + 1, slots: plan.slots[0], label: lb.id });
    ev.ids.forEach((id) => G.Schedule.addWork(id, 'promo', ev.day, ev.end, ev.id, ev.slots));
    G.autosave();
    return { ok: true, msg: `Đã chốt ${U.fmtDM(ev.day)}–${U.fmtDM(ev.end)}, ${G.Schedule.timeText(ev.slots)}.` };
  };
  Lb.promoDone = function (ev) {
    const [a, b] = ev.ids.map((id) => A().byId(id));
    // Có người nghỉ dài hạn, nằm viện hay đã rời công ty: buổi quảng bá không diễn ra, bên tổ chức hoàn tiền
    if (!a || !b || !A().available(a) || !A().available(b)) {
      G.addIncome(D.PROMO_COST, `Hoàn tiền – ${ev.title}`);
      return ['😶 Có người không tới được nên buổi quảng bá phải hủy.', `💰 Được hoàn lại ${U.money(D.PROMO_COST)}.`];
    }
    const lines = [];
    [[a, b], [b, a]].forEach(([x, y]) => { const g = F().gain(x, 500 + y.fans * 0.035 + x.stats.improv * 12, 0.15); lines.push(`💗 ${A().name(x)} thêm ${g.toLocaleString('vi-VN')} fan`); x.mood = U.clamp(x.mood + 6, 0, 100); A().diary(x, `Hai ngày đi quảng bá với ${A().name(y)}. Hợp nhau hơn mình nghĩ.`); });
    A().addCloseness(a, b.id, 14);
    F().markActive(a); F().markActive(b);
    G.Media.post('kenhsao', `⚡ ${A().name(a)} và ${A().name(b)} (${Lb.name(b) || Lb.name(a)}) khiến hậu trường cười nghiêng ngả trong buổi quảng bá chung.`, a, { force: true, k: 1.3 });
    if (!G.Media.fansitePhoto(a, `📸 ${A().name(a)} x ${A().name(b)}: hai công ty, một khung hình.`)) G.Media.fansitePhoto(b, `📸 ${A().name(b)} x ${A().name(a)}: hai công ty, một khung hình.`);
    return lines;
  };

  /* ======================= NỐI VÀO HỆ THỐNG CŨ ======================= */
  const Fc = G.Facility;
  Fc.artists = () => G.state.artists.filter((a) => Fc.isArtist(a) && !a.label);
  Fc.trainees = () => G.state.artists.filter((a) => !Fc.isArtist(a) && !a.label);
  Fc.METRICS.debuted.get = (s) => s.artists.filter((a) => a.status === 'debuted' && !a.label).length;
  G.V5.mornings.push(Lb.morning);
  G.V5.monthlies.push(() => { Lb.monthly(); Lb.drift(); });
})();
