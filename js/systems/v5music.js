/* V5 – Âm nhạc: xu hướng thị trường theo năm, thể loại nhạc, Debut/Comeback, Digital Album & nền tảng nghe nhạc số,
   ảnh teaser, buổi tạo hình trước album, hợp tác với nghệ sĩ công ty khác, goods cuối năm.
   s.trend = { y, music, film, concept, bonus } · e.albumN: số album đã phát hành
   w.genre, w.era ('debut'|'comeback'), w.tk (mức thưởng xu hướng), w.pre (đặt trước), w.miles (các mốc lượt nghe) */
(function () {
  const G = window.G, U = G.U, D = G.D;
  const A = () => G.Artists;
  const F = () => G.Fans;
  const W = G.Works;
  const fill = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => (o[k] !== undefined ? o[k] : m));
  const pct = (k) => `${Math.round(k * 100)}%`;

  /* ======================= XU HƯỚNG NĂM ======================= */
  const Tr = (G.Trend = {});
  Tr.roll = function (y) {
    const prev = G.state.trend || {};
    const one = (kind) => U.pick(D.TRENDS[kind].filter((x) => x.key !== prev[kind])).key;
    return { y, music: one('music'), film: one('film'), concept: one('concept'), bonus: Math.round(U.rf(D.TREND_BONUS[0], D.TREND_BONUS[1]) * 100) / 100 };
  };
  /* Xu hướng của năm hiện tại (bản lưu cũ chưa có thì chọn luôn) */
  Tr.now = function () {
    const s = G.state, y = U.dateParts(s.day).y;
    if (!s.trend || s.trend.y !== y) { s.trendLog = (s.trendLog || []).concat(s.trend || []).slice(-10); s.trend = Tr.roll(y); }
    return s.trend;
  };
  Tr.def = (kind, t = Tr.now()) => D.TRENDS[kind].find((x) => x.key === t[kind]) || D.TRENDS[kind][0];
  Tr.announce = function () {
    const s = G.state, t = Tr.now();
    if (t.told) return;
    t.told = true;
    const m = Tr.def('music'), f = Tr.def('film'), c = Tr.def('concept');
    const o = { y: t.y, music: m.name, film: f.name.charAt(0).toLowerCase() + f.name.slice(1), concept: c.name.charAt(0).toLowerCase() + c.name.slice(1), musicLine: m.line, filmLine: f.line, conceptLine: c.line, pct: pct(t.bonus) };
    const [tt, bb] = U.pick(D.TREND_NEWS);
    G.Social.news({ title: fill(tt, o), body: fill(bb, o), heat: 100, tag: 'Xu hướng năm', force: true });
    if (G.Media) G.Media.post('anhsao', `📰 Xu hướng ${t.y}: ${m.name}. ${f.name}. ${c.name}.`, null, { force: true });
    if (G.UI && !G.Time.skipping && s.day > 0) G.UI.toast(`📰 Xu hướng ${t.y}: ${m.name}; ${f.name}.`, 'ok');
  };
  /* Album hợp với xu hướng nào? Trả về { k, why } */
  Tr.album = function (o) {
    const t = Tr.now(), m = Tr.def('music'), c = Tr.def('concept'), why = [];
    if (o.genre && m.genres.includes(o.genre)) why.push(m.name);
    const n = o.size, grp = o.group;
    if ({ big: grp && n >= 6, small: grp && n >= 2 && n <= 5, solo: !grp, digital: D.ALBUM_TYPES[o.type].price === 0, mv: o.mvs >= 2 }[c.key]) why.push(c.name);
    return { k: why.length ? Math.min(0.3, t.bonus + (why.length - 1) * 0.05) : 0, why };
  };
  Tr.film = (genreKey) => { const f = Tr.def('film'); return genreKey && f.genres.includes(genreKey) ? { k: Tr.now().bonus, why: [f.name] } : { k: 0, why: [] }; };
  /* Xét giải: tác phẩm đúng xu hướng và đạt mốc lượt nghe được cộng điểm */
  Tr.boostPools = function (P, c) {
    const s = G.state;
    const by = {};
    (c.albums || []).concat(c.acts || []).forEach((w) => {
      const k = (w.tk ? 0.07 : 0) + Math.min(0.06, (w.miles || []).length * 0.012);
      if (k && w.ref) by[`${w.ref.id}|${w.film || w.name || w.title}`] = k;
    });
    if (!Object.keys(by).length || P.boosted) return;
    Object.keys(P).forEach((key) => (P[key] || []).forEach((n) => { const k = n.mine && by[`${n.id}|${n.work}`]; if (k) n.score *= 1 + k; }));
    Object.defineProperty(P, 'boosted', { value: s.day, enumerable: false });
  };

  /* ======================= DEBUT / COMEBACK ======================= */
  const Mu = (G.Music5 = {});
  Mu.migrate = function (s) {
    [...(s.groups || []), ...(s.artists || [])].forEach((e) => {
      if (e.albumN != null) return;
      const n = (s.works || []).concat(s.awardLog || []).filter((w) => w.kind === 'album' && w.ref && w.ref.id === e.id && w.sales && (!w.type || D.ALBUM_ERA.includes(w.type))).length;
      const old = (e.projects || []).filter((p) => /Album|EP/.test(p.type || '')).length;
      e.albumN = Math.max(n, old, e.prevAgency && e.status === 'debuted' && e.career !== 'actor' ? 1 : 0);
    });
  };
  Mu.isAlbum = (type) => D.ALBUM_ERA.includes(type);
  Mu.pendingAlbum = (e) => W.active().some((w) => w.kind === 'album' && w.ref.id === e.id && Mu.isAlbum(w.type));
  /* Sản phẩm tiếp theo của e là Debut hay Comeback */
  Mu.era = (e) => ((e.albumN || 0) > 0 || Mu.pendingAlbum(e) ? 'comeback' : 'debut');
  Mu.eraName = (x) => (x === 'debut' ? 'Debut' : x === 'comeback' ? 'Comeback' : '');
  Mu.typeOk = (e, type) => !(Mu.era(e) === 'debut' && Mu.isAlbum(type) && !D.DEBUT_TYPES.includes(type));

  /* ======================= THỂ LOẠI NHẠC ======================= */
  Mu.fit = function (ids, genre) {
    const g = D.GENRES[genre] || D.GENRES.pop;
    const ms = ids.map((x) => (typeof x === 'string' ? A().byId(x) : x)).filter(Boolean);
    if (!ms.length) return 0;
    return Math.round(ms.reduce((t, m) => t + Object.entries(g.w).reduce((q, [k, v]) => q + (m.stats[k] || 0) * v, 0), 0) / ms.length);
  };
  /* Thể loại hợp nhất với đội hình */
  Mu.bestGenre = (ids) => D.GENRE_KEYS.slice().sort((x, y) => Mu.fit(ids, y) - Mu.fit(ids, x))[0];
  /* Câu nhận xét thể loại trong bài phê bình */
  Mu.reviewLine = function (w) {
    const g = D.GENRES[w.genre];
    if (!g) return '';
    const good = (w.fit || 0) >= 55, R = D.GENRE_REVIEW;
    const e = F().entity(w.ref);
    let t = ' ' + fill(U.pick(good ? R.good : R.bad), { genre: g.name, name: e ? F().name(e) : '', why: good ? g.good : g.bad });
    if (w.tk && good) t += fill(U.pick(R.trend), { trend: Tr.def('music').name.toLowerCase() });
    return t;
  };

  /* ======================= NỀN TẢNG NGHE NHẠC SỐ ======================= */
  const Dg = (G.Digital = {});
  /* Chia lượt nghe cho từng nền tảng theo thể loại */
  Dg.split = function (genre) {
    const w = D.PLATFORMS.map((p) => p.share * (p.taste.includes(genre) ? 1.35 : 0.85));
    const sum = w.reduce((t, x) => t + x, 0);
    return Object.fromEntries(D.PLATFORMS.map((p, i) => [p.key, w[i] / sum]));
  };
  /* Tiền bản quyền trung bình mỗi lượt nghe của một bài */
  Dg.price = (w) => { const sp = w.plat || Dg.split(w.genre); return D.PLATFORMS.reduce((t, p) => t + sp[p.key] * p.price, 0); };
  /* Lượt nghe tính tới lúc này (tuần đang chạy được cộng dần theo giờ) */
  Dg.live = function (w) {
    const s = G.state, sa = w.sales;
    if (!sa) return { total: 0, today: 0, week: 0 };
    const k = sa.weeks.length, wk = sa.plan[k];
    if (!wk) return { total: sa.streams, today: 0, week: 0 };
    const from = sa.start + 7 * k, hours = U.clamp((s.minute - D.DAY_START) / (D.DAY_END - D.DAY_START), 0, 1);
    const day = wk.streams / 7, run = U.clamp(s.day - from + hours, 0, 7);
    return { total: Math.round(sa.streams + day * run), today: Math.round(day * hours), week: Math.round(day * run) };
  };
  Dg.playing = () => G.state.works.filter((w) => w.kind === 'album' && w.sales && w.sales.weeks.length < w.sales.plan.length);
  /* Bài hát của nghệ sĩ công ty khác đang có mặt trên bảng xếp hạng */
  function rivalSongs() {
    const s = G.state;
    s.chartSongs = (s.chartSongs || []).filter((x) => x.until > s.day && G.Rivals.artist(x.id));
    const pool = s.rivalArtists.filter((r) => G.Rivals.isPublic(r) && r.career !== 'actor' && r.fans > 3000 && !s.chartSongs.some((x) => x.id === r.id));
    const used = G.Songs.used();
    U.shuffle(pool.slice()).slice(0, Math.max(0, 14 - s.chartSongs.length)).forEach((r) => {
      const genre = U.pick(D.GENRE_KEYS), title = G.Songs.song(genre, used);
      const team = G.Career.groupOf(r), g = team && !s.chartSongs.some((x) => x.g === team.id) && U.chance(0.6) ? team.id : null;
      s.chartSongs.push({ id: r.id, g, title, genre, base: Math.round((r.fans * U.rf(2.2, 5.5) + 20000) * (0.6 + r.stats.vocal / 130)), from: s.day, until: s.day + U.ri(28, 84) });
    });
    return s.chartSongs;
  }
  /* Bảng xếp hạng của một nền tảng (tính theo tốc độ nghe của tuần này) */
  Dg.chart = function (key) {
    const s = G.state, rows = [], ph = Math.floor(s.day);
    Dg.playing().forEach((w) => {
      const e = F().entity(w.ref), sp = w.plat || Dg.split(w.genre), wk = w.sales.plan[w.sales.weeks.length];
      if (e) rows.push({ mine: true, work: w, title: G.Songs.lead(w), name: F().name(e), e, n: Math.round(wk.streams * sp[key]) });
    });
    const tr = Tr.def('music');
    rivalSongs().forEach((x) => {
      const r = G.Rivals.artist(x.id), age = (s.day - x.from) / 7;
      const wob = 0.85 + 0.3 * U.seeded(ph * 31 + x.from * 7 + x.title.length)();
      rows.push({ title: x.title, name: (x.g && (G.Career.groups().find((g) => g.id === x.g) || {}).name) || A().name(r), e: r, n: Math.round(x.base * Dg.split(x.genre)[key] * Math.max(0.15, 1 - age * 0.08) * wob * (tr.genres.includes(x.genre) ? 1.2 : 1)) });
    });
    return rows.sort((a, b) => b.n - a.n).map((r, i) => Object.assign(r, { rank: i + 1 }));
  };
  /* Sau khi chốt một tuần: xét mốc lượt nghe và thứ hạng để trang Bảng Xếp Hạng đăng bài */
  Dg.weekly = function (w) {
    const e = F().entity(w.ref), sa = w.sales;
    if (!e || !sa) return;
    w.miles = w.miles || [];
    const hit = D.STREAM_MILES.filter((n) => sa.streams >= n && !w.miles.includes(n));
    if (hit.length) {
      w.miles.push(...hit);
      const n = hit[hit.length - 1];
      G.Media.post('bxh', fill(U.pick(D.STREAM_MILE_TPL), { album: w.name || w.title, name: F().name(e), n: F().fmt(n) }), e, { force: n >= 1e6, k: 1 + Math.log10(n) / 6 });
      G.Memo.add(e, 'week1', { title: w.title, copies: 0 });
      if (e.fandom) e.fandom.loyalty = U.clamp(e.fandom.loyalty + 1, 0, 100);
      if (n >= 1e6) { e.reputation = U.clamp(e.reputation + 1, 0, 100); F().members(e).forEach((m) => A().diary(m, `"${w.name || w.title}" chạm ${F().fmt(n)} lượt nghe. Mở app xem đi xem lại con số đó cả buổi tối.`)); }
    }
    const p = D.PLATFORMS.map((x) => { const r = Dg.chart(x.key).find((y) => y.work === w); return r ? { plat: x.name, rank: r.rank } : null; }).filter(Boolean).sort((x, y) => x.rank - y.rank)[0];
    if (p) { w.chartBest = Math.min(w.chartBest || 999, p.rank); if (p.rank <= 5 && !hit.length) G.Media.post('bxh', fill(U.pick(D.CHART_TOP_TPL), { plat: p.plat, album: w.name || w.title, name: F().name(e), rank: p.rank }), e); }
    if (G.Trophy) G.Trophy.album(w, e);
  };

  /* ======================= ẢNH TEASER & ĐẶT TRƯỚC ======================= */
  D.POST_TYPES.teaser.name = 'Hé lộ dự án';
  D.POST_TYPES.phototeaser = { name: 'Ảnh teaser', icon: '📸', reach: 1.7 };
  D.POST_KEYS.splice(D.POST_KEYS.indexOf('teaser') + 1, 0, 'phototeaser');
  /* Album sắp ra của e đã chụp ảnh concept (đăng được ảnh teaser) */
  Mu.teaserWork = (e) => W.upcomingFor(e).find((w) => w.kind === 'album' && w.photo) || null;
  Mu.projects = () => W.active().filter((w) => w.kind === 'album' && F().entity(w.ref));
  const So = G.Social;
  const canPost = So.canPost;
  So.canPost = function (e, type) {
    if (type !== 'phototeaser') return canPost(e, type);
    if (!Mu.teaserWork(e)) return { ok: false, why: W.upcomingFor(e).some((w) => w.kind === 'album') ? 'Chụp ảnh concept cho album trước đã' : 'Chưa có album sắp ra mắt' };
    return canPost(e, 'teaser');
  };
  const suggestCo = So.suggestCo;
  So.suggestCo = function (e, type, not) {
    const w = type === 'phototeaser' && Mu.teaserWork(e);
    if (!w) return suggestCo(e, type, not);
    const ctx = { work: `${Mu.eraName(w.era) ? Mu.eraName(w.era) + ' ' : ''}"${w.name}"`, days: Math.max(1, w.end - G.state.day), name: F().name(e) };
    const all = D.PHOTO_TEASER_TPL.map((t) => fill(t, ctx)).filter((t) => t !== not);
    return { t: U.pick(all).slice(0, 240), k: 'teaser', ctx: { work: ctx.work } };
  };
  const post = So.post;
  So.post = function (e, type, text, opts = {}) {
    if (type === 'phototeaser' && !(text || '').trim()) { const sg = So.suggestCo(e, type); text = sg.t; opts = Object.assign({ key: sg.k, keyText: sg.t, ctx: sg.ctx }, opts); }
    const w = type === 'phototeaser' ? Mu.teaserWork(e) : type === 'teaser' ? W.upcomingFor(e)[0] : null;
    const r = post(e, type, text, opts);
    if (!r.ok || !w || w.kind !== 'album') return r;
    // Ảnh teaser: tăng đặt trước, kéo fan và fansite vào bình luận
    const photo = type === 'phototeaser';
    w.tz = (w.tz || 0) + (photo ? 1 : 0.6);
    const loyal = F().loyalty(e), n = Math.min(4, w.tz);
    const add = Math.round((e.fanCore * (0.05 + loyal / 900) + e.fanCasual * 0.004) * (photo ? 1 : 0.5) * (1.15 - n * 0.15) * (1 + (w.concept || 0)));
    w.pre = (w.pre || 0) + Math.max(0, add);
    if (photo) {
      r.post.photo = w.photo;
      const C = D.TEASER_CMTS, live = F().fansitesOf || (G.Media && G.Media.fansitesOf);
      U.pickN(C.fan, 2).forEach((t) => r.post.cmts.push(G.Comments.make(t)));
      const f = (live ? live(e) : []).find((x) => x.status === 'active');
      if (f) { r.post.cmts.unshift(G.Comments.make(U.pick(C.fansite), f.name)); if (U.chance(0.6)) G.Media.fansitePhoto(e, `📸 Ảnh teaser của ${F().name(e)} nét căng đây mọi người! Đếm ngược cùng trạm nha.`); }
      r.post.target.comments = Math.max(r.post.target.comments, r.post.cmts.length);
    }
    const what = D.ALBUM_TYPES[w.type].price ? 'đặt trước' : 'lưu trước';
    r.effect = add > 0 ? `📸 Thêm ${add.toLocaleString('vi-VN')} lượt ${what} cho "${w.name}" (tổng ${w.pre.toLocaleString('vi-VN')}).` : `📸 Fan bắt đầu tò mò về "${w.name}".`;
    G.autosave();
    return r;
  };

  /* ======================= TẠO HÌNH CHO ALBUM ======================= */
  Mu.stylistTier = () => { const st = G.Styling && G.Styling.house(); return st ? st.tier : 0; };
  /* Mặc một bảng phối cho nghệ sĩ: đổi màu tóc và bộ đồ concept */
  Mu.applyMakeover = function (a, key) {
    const m = D.MAKEOVERS.find((x) => x.key === key);
    if (!m) return { ok: false, msg: 'Không có bảng phối này.' };
    if (m.tier > Mu.stylistTier()) return { ok: false, msg: `Cần stylist của công ty từ bậc ${m.tier}.` };
    const S = G.Style, minor = S.minor(a);
    let id = m.stage[a.gender] || m.stage['Nữ'];
    if (!S.items('stage', a.gender, minor).some((x) => x.id === id)) id = S.autoStage(a).set.id; // bộ này chưa hợp tuổi thì mặc bộ khác
    const look = Object.assign({ g: a.gender }, a.appearance.look);
    look.hair = look.hair || (a.gender === 'Nữ' ? 'Long layered hair' : 'Two-block cut');
    look.hc = m.hc; look.dye = m.dye; look.hc2 = m.hc2 || null;
    S.save(a, { daily: look, stage: { set: { k: 'stage', id } }, gala: a.looks && a.looks.gala });
    a.concept = key;
    A().diary(a, `Đổi tạo hình "${m.name}" cho lần trở lại này. Nhìn gương mà tưởng ai khác.`);
    G.autosave();
    return { ok: true, msg: `${A().name(a)} đã thay tạo hình "${m.name}".` };
  };

  /* ======================= HỢP TÁC VỚI CÔNG TY KHÁC ======================= */
  const Cl = (G.Collab = {});
  Cl.hearts = (a, r) => A().hearts(a.closeness[r.id] || 0);
  Cl.close = (a, r) => !r.outside && ((a.closeness[r.id] || 0) >= D.HEART_COLLAB || (G.Family && G.Family.blood(a, r)) || G.Drama.bond(a, r) === 'married' || G.Drama.bond(a, r) === 'dating');
  Cl.can = function (a, r, kind) {
    const s = G.state, k = D.COLLABS[kind];
    if (!Cl.close(a, r)) return 'Cần thân từ 5 tim, hoặc là người nhà, vợ chồng';
    if (a.status !== 'debuted') return 'Nghệ sĩ của mình cần ra mắt trước';
    if (!G.Rivals.isPublic(r) || r.status !== 'debuted') return 'Bên kia chưa ra mắt';
    if (G.Drama.bond(a, r) === 'dislike') return 'Hai bên đang không ưa nhau';
    if (!A().available(a)) return a.leave ? `Đang ${G.Leave.text(a)}` : 'Đang nằm viện hoặc hồi phục';
    if (G.ProjectGroup && G.ProjectGroup.away(a)) return 'Đang hoạt động cùng nhóm dự án';
    if (G.Drama.active(a).length) return 'Đang dính scandal, bên kia ngại';
    if ((a.collabCool || 0) > s.day) return `Vừa hợp tác hoặc vừa bị từ chối, ${a.collabCool - s.day} ngày nữa mới gửi tiếp`;
    if (W.forArtist(a.id).some((w) => w.kind === 'xcollab')) return 'Đang có một dự án hợp tác';
    if (k && k.minFans && a.fans + r.fans < k.minFans) return `Hai bên cộng lại cần ${F().fmt(k.minFans)} fan`;
    return null;
  };
  Cl.chance = function (a, r, kind) {
    const ag = G.Rivals.of(r);
    const h = Cl.hearts(a, r);
    const fam = (G.Family && G.Family.blood(a, r)) || G.Drama.bond(a, r) === 'married';
    return U.clamp(0.3 + (h - 4) * 0.08 + (fam ? 0.2 : 0) + ((G.state.prestige ?? 50) - 50) / 300 + (a.reputation - r.reputation) / 300 + ((ag && ag.bond) || 0) / 300 - (kind === 'mega' ? 0.12 : kind === 'jointmv' ? 0.04 : 0), 0.1, 0.95);
  };
  Cl.invite = function (a, r, kind) {
    const s = G.state, k = D.COLLABS[kind];
    const no = Cl.can(a, r, kind);
    if (no) return { ok: false, msg: no };
    if (!G.canAfford(k.cost)) return { ok: false, msg: `Cần ${U.money(k.cost)} cho phần của công ty mình.` };
    const ag = G.Rivals.of(r);
    if (!U.chance(Cl.chance(a, r, kind))) {
      a.collabCool = s.day + 20;
      A().diary(a, `Bên ${ag ? ag.name : 'công ty kia'} chưa đồng ý cho ${A().name(r)} hợp tác. Hẹn dịp khác vậy.`);
      G.autosave();
      return { ok: false, refused: true, msg: `${ag ? ag.name : 'Công ty bên kia'} xin hẹn dịp khác vì ${U.pick(['lịch đã kín', 'đang tập trung cho dự án riêng', 'chưa thống nhất được concept'])}.` };
    }
    const plan = G.Schedule.findPlan([a.id], k.acts.map(([act, n]) => ({ act, days: n })), s.day + 3), start = plan ? plan.start : null;
    if (start === null) return { ok: false, msg: 'Lịch của nghệ sĩ kín quá.' };
    G.spend(k.cost, `${k.name} cùng ${A().name(r)}`);
    const title = G.Songs.duet();
    const w = W.create({ kind: 'xcollab', type: kind, title: `${k.name} "${title}" cùng ${A().name(r)}`, name: title, ref: F().ref(a), artistIds: [a.id], otherId: r.id, agency: ag ? ag.name : '', start, end: start + k.days - 1, cost: k.cost });
    let d = start;
    k.acts.forEach(([act, n], i) => { G.Schedule.addWork(a.id, act, d, d + n - 1, w.id, plan.slots[i]); d += n; });
    a.collabCool = s.day + D.COLLAB_GAP;
    G.Media.post('kenhsao', fill(U.pick(D.COLLAB_NEWS.announce), { name: A().name(a), other: A().name(r), company: s.ceo.companyName, agency: w.agency, kind: k.name.toLowerCase() }), a, { force: true, k: 1.3 });
    G.Social.news({ title: `${A().name(a)} và ${A().name(r)} công bố hợp tác`, body: `Hai công ty ${s.ceo.companyName} và ${w.agency} lần đầu bắt tay trong dự án ${k.name.toLowerCase()}.`, heat: 55, tag: kind === 'mega' ? 'Biểu diễn' : 'Âm nhạc', ref: F().ref(a) });
    A().diary(a, `Sắp được làm chung với ${A().name(r)} rồi! Hai đứa nhắn tin bàn bài tới khuya.`);
    G.autosave();
    return { ok: true, work: w, msg: `${ag ? ag.name : 'Bên kia'} đồng ý! ${k.name} bắt đầu ${U.fmtDate(start)}, ra mắt ${U.fmtDate(w.end)}.` };
  };
  Cl.complete = function (w) {
    const s = G.state, a = A().byId(w.artistIds[0]), r = G.Rivals.artist(w.otherId), k = D.COLLABS[w.type];
    if (!a) return null;
    if (!r) return [`🤝 "${w.name}" hoàn thành, nhưng nghệ sĩ bên kia đã rời ngành.`];
    const power = Math.sqrt((a.fans + 200) * (r.fans + 200));
    const q = U.clamp((a.stats.vocal * 0.4 + a.stats.dance * 0.2 + a.stats.visual * 0.15 + r.stats.vocal * 0.25) / 60 * U.rf(0.85, 1.2) * (G.Stress ? G.Stress.workK([a]) : 1) + Cl.hearts(a, r) * 0.02, 0.4, 1.9);
    const g = F().gain(a, (r.fans * 0.03 + power * 0.012 + 150) * k.fans * q, 0.22);
    F().gain(r, (a.fans * 0.03 + power * 0.012 + 150) * k.fans * q, 0.22);
    const share = W.share([a.id]);
    let rev, streams = 0, sold = 0;
    if (w.type === 'mega') { sold = Math.round(Math.min(24000, (a.fanCore + r.fanCore) * 0.5 + (a.fanCasual + r.fanCasual) * 0.03) * q); rev = sold * 780000 * 0.5 * share; }
    else { streams = Math.round((a.fans + r.fans) * 14 * q * k.rev + 30000); rev = streams * 100 * 0.5 * share + (w.type === 'jointmv' ? 20e6 * q : 0); }
    G.addIncome(rev, `${k.name} "${w.name}"`);
    a.reputation = U.clamp(a.reputation + Math.round(k.rep * Math.min(1.3, q)), 0, 100);
    r.reputation = U.clamp(r.reputation + 2, 0, 100);
    s.prestige = U.clamp((s.prestige ?? 50) + (w.type === 'mega' ? 6 : 3), 0, 100);
    const ag = G.Rivals.of(r);
    if (ag) { ag.bond = U.clamp((ag.bond || 0) + 12, 0, 100); ag.collabs = (ag.collabs || 0) + 1; }
    A().addCloseness(a, r.id, 18);
    a.mood = U.clamp(a.mood + 10, 0, 100);
    const o = { name: A().name(a), other: A().name(r), title: w.name, kind: k.name };
    G.Media.post('kenhsao', fill(U.pick(D.COLLAB_NEWS.done), o), a, { force: true, k: 1.6 });
    const mine = G.Media.fansitePhoto(a, fill(U.pick(D.COLLAB_NEWS.fansite), o));
    if (!mine) G.Media.fansitePhoto(r, fill(U.pick(D.COLLAB_NEWS.fansite), o));
    G.Social.news({ title: `${k.name} "${w.name}" của ${o.name} và ${o.other} gây sốt`, body: `${sold ? `${sold.toLocaleString('vi-VN')} khán giả lấp đầy sân vận động.` : `${F().fmt(streams)} lượt nghe trong những ngày đầu.`} Quan hệ giữa hai công ty cũng khăng khít hơn.`, heat: 60 + (w.type === 'mega' ? 20 : 0), tag: w.type === 'mega' ? 'Biểu diễn' : 'Âm nhạc', ref: w.ref });
    if (w.type === 'mega') G.Memo.add(a, 'show', { title: `đại nhạc hội "${w.name}"`, what: 'đại nhạc hội' }); else G.Memo.add(a, 'release', { title: `"${w.name}"` });
    A().diary(a, `"${w.name}" ra mắt rồi! Làm cùng ${o.other} vui tới mức quên cả mệt.`);
    w.result = { fans: g, revenue: Math.round(rev), streams, sold };
    return [`🤝 ${k.name} "${w.name}" cùng ${o.other}`, sold ? `🎟️ ${sold.toLocaleString('vi-VN')} khán giả` : `🎧 ${F().fmt(streams)} lượt nghe`, `💰 Công ty nhận ${U.money(Math.round(rev))} · Chi phí ${U.money(w.cost)}`, `💗 +${g.toLocaleString('vi-VN')} fan cho ${o.name}, fan bên ${o.other} cũng tăng`, `🏢 Uy tín công ty tăng, ${w.agency} quý mình hơn`];
  };

  /* ======================= GOODS CUỐI NĂM ======================= */
  const Gd = (G.Goods = {});
  Gd.list = () => (G.state.goods = G.state.goods || []);
  Gd.open = (day = G.state.day) => D.GOODS_MONTHS.includes(U.dateParts(day).m);
  Gd.of = (e, type, y = U.dateParts(G.state.day).y) => Gd.list().find((x) => x.ref.id === e.id && x.type === type && x.y === y) || null;
  Gd.demand = function (e, type, rare) {
    const k = D.GOODS[type], loyal = F().loyalty(e), ms = F().members(e);
    const visual = ms.reduce((t, m) => t + m.stats.visual, 0) / Math.max(1, ms.length);
    const base = e.fanCore * (0.12 + loyal / 260) + e.fanCasual * 0.012;
    return Math.round(base * k.k * (0.55 + visual / 130) * D.GOODS_RARE[rare || 0].k);
  };
  Gd.quote = function (type, qty, rare) {
    const k = D.GOODS[type], unit = Math.round(k.unit * (1 + D.GOODS_RARE[rare || 0].cost));
    return { unit, total: k.setup + unit * qty };
  };
  Gd.launch = function (e, type, qty, rare) {
    const s = G.state, k = D.GOODS[type], y = U.dateParts(s.day).y;
    if (!Gd.open()) return { ok: false, msg: 'Chỉ mở bán vào tháng 11 và tháng 12.' };
    if (e.status !== 'debuted') return { ok: false, msg: 'Cần ra mắt trước.' };
    if (Gd.of(e, type)) return { ok: false, msg: `Năm nay đã mở bán ${k.name} rồi.` };
    const q = Gd.quote(type, qty, rare);
    if (!G.canAfford(q.total)) return { ok: false, msg: `Cần ${U.money(q.total)} để sản xuất.` };
    G.spend(q.total, `Sản xuất ${k.name} ${y + 1} – ${F().name(e)}`);
    const g = { id: U.uid('gd'), ref: F().ref(e), type, y, qty, rare: rare || 0, cost: q.total, start: s.day, end: s.day + D.GOODS_DAYS - 1, want: Math.round(Gd.demand(e, type, rare) * U.rf(0.85, 1.18)), sold: 0, rev: 0, share: W.share(F().members(e).map((m) => m.id)) };
    Gd.list().push(g);
    if (s.goods.length > 80) s.goods.splice(0, s.goods.length - 80);
    G.Media.post('fandom247', fill(D.GOODS_POST[0], { item: k.name, y: y + 1, name: F().name(e) }), e, { pool: 'fandom', force: true });
    F().members(e).forEach((m) => A().diary(m, type === 'season' ? 'Chụp ảnh lịch năm mới: bốn mùa trong một ngày, thay đồ mười hai lần.' : `Ký tay từng tấm photocard, tới tấm thứ ${U.ri(80, 300)} thì chữ ký thành chữ khác luôn.`));
    F().markActive(e);
    G.autosave();
    return { ok: true, goods: g, msg: `Mở bán ${k.name} của ${F().name(e)} trong ${D.GOODS_DAYS} ngày.` };
  };
  /* Bán mỗi tối, ngày đầu đông nhất; hết đợt thì tổng kết */
  Gd.nightly = function () {
    const s = G.state;
    Gd.list().filter((g) => !g.done).forEach((g) => {
      const e = F().entity(g.ref), k = D.GOODS[g.type];
      if (!e) { g.done = true; return; }
      const i = s.day - g.start, wt = (n) => 1 / (n + 1.6), all = Array.from({ length: D.GOODS_DAYS }, (_, n) => wt(n)).reduce((t, x) => t + x, 0);
      const n = Math.min(g.qty - g.sold, Math.round(g.want * wt(i) / all));
      if (n > 0) { g.sold += n; const rev = Math.round(n * k.price * g.share); g.rev += rev; G.addIncome(rev, `${k.name} – ${F().name(e)}`); }
      if (g.rare === 2 && i === 2 && g.sold > 100) G.Media.post('fandom247', fill(D.GOODS_POST[1], { name: F().name(e) }), e, { pool: 'fandom', force: true });
      if (s.day < g.end && g.sold < g.qty) return;
      g.done = true; g.out = g.sold >= g.qty;
      if (e.fandom) e.fandom.loyalty = U.clamp(e.fandom.loyalty + (g.out ? 3 : 1.5), 0, 100);
      G.Media.post('fandom247', fill(D.GOODS_POST[2], { item: k.name, name: F().name(e) }), e, { pool: 'fandom' });
      s.eventQueue.push({ type: 'workDone', lines: [`${k.icon} ${k.name} ${g.y + 1} của ${F().name(e)}`, `📦 Bán ${g.sold.toLocaleString('vi-VN')}/${g.qty.toLocaleString('vi-VN')} bộ${g.out ? ' (cháy hàng!)' : ''}`, `💰 Công ty nhận ${U.money(g.rev)} · Chi phí ${U.money(g.cost)} · ${g.rev >= g.cost ? 'Lãi' : 'Lỗ'} ${U.money(Math.abs(g.rev - g.cost))}`], title: '📦 Chốt đợt goods' });
    });
  };
  /* Đầu tháng 11: nhắc mở bán */
  Gd.morning = function () {
    const s = G.state, t = U.dateParts(s.day);
    if (t.m !== 11 || t.d !== 1 || !F().entity) return;
    const n = [...s.groups, ...s.artists].filter((e) => e.status === 'debuted').length;
    if (n && G.Inbox.staffSend) G.Inbox.staffSend('mg_goods', {});
  };

  /* ======================= NỐI VÀO HỆ THỐNG SẴN CÓ ======================= */
  G.V5.mornings.push(() => { const t = U.dateParts(G.state.day); if (t.m === 1 && t.d === 1) Tr.now(); if (Tr.now() && !G.state.trend.told) Tr.announce(); Gd.morning(); });
  G.V5.evenings.push(() => { if (!Tr.now().told) Tr.announce(); Gd.nightly(); });
})();
