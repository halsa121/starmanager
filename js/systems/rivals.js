/* Công ty đối thủ: bắt đầu 1–2 công ty, dần dần thêm tới tối đa 10.
   Mỗi công ty có cấp 1–10 như công ty mình, số nghệ sĩ khác nhau, tài khoản Phở bò riêng.
   Nghệ sĩ đối thủ dùng chung cấu trúc nghệ sĩ, lưu ở s.rivalArtists (rival: true, agencyId). */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;
  const A = () => G.Artists;
  const F = () => G.Fans;

  const Rv = (G.Rivals = {});

  Rv.list = () => G.state.rivals || [];
  Rv.byId = (id) => Rv.list().find((r) => r.id === id) || null;
  Rv.artist = (id) => (G.state.rivalArtists || []).find((a) => a.id === id) || null;
  Rv.roster = (ag) => G.state.rivalArtists.filter((a) => a.agencyId === ag.id);
  /* Thực tập sinh của công ty khác không công khai: người ngoài chỉ thấy nghệ sĩ đã ra mắt */
  Rv.isPublic = (a) => !!a && a.status === 'debuted';
  Rv.publicRoster = (ag) => Rv.roster(ag).filter(Rv.isPublic);
  Rv.cap = (ag) => D.OFFICES[ag.level - 1].capacity;
  Rv.tier = (ag) => G.Facility.tier(ag.level); // quy về thang 1–5 cho các công thức
  Rv.fans = (ag) => Rv.publicRoster(ag).reduce((t, a) => t + a.fans, 0);
  Rv.of = (a) => (a && a.agencyId ? Rv.byId(a.agencyId) : null);

  function newName() {
    const used = new Set(Rv.list().concat(G.state.labels || []).map((r) => r.name).concat(G.state.ceo.companyName));
    const named = D.RIVAL_NAMED.filter((n) => !used.has(n));
    if (named.length) return named[0];
    for (let i = 0; i < 40; i++) {
      const n = `${U.pick(D.RIVAL_PREFIX)} ${U.pick(D.RIVAL_SUFFIX)}`;
      if (!used.has(n)) return n;
    }
    return `Công ty ${Rv.list().length + 1}`;
  }

  /* Tạo một nghệ sĩ cho công ty đối thủ, mạnh dần theo cấp công ty */
  Rv.makeArtist = function (ag, debuted) {
    const s = G.state;
    const a = A().generate(s.day);
    const lv = Rv.tier(ag);
    const age = U.ri(16, 27);
    a.dob.y = U.dateParts(s.day).y - age;
    ['vocal', 'dance', 'improv', 'acting'].forEach((k) => { a.stats[k] = U.clamp(a.stats[k] + U.ri(5, 15) + Math.round(U.ri(5, 14) * lv), 0, 96); });
    a.stats.visual = U.clamp(a.stats.visual + U.ri(10, 20) + Math.round(U.ri(3, 9) * lv), 0, 97);
    A().talentTop(a, true);
    a.rival = true;
    a.agencyId = ag.id;
    a.account = U.chance(0.55);
    a.publicized = true;
    a.diary = [];
    a.closeness = {};
    if (debuted == null) debuted = U.chance(0.72);
    a.status = debuted ? 'debuted' : 'trainee';
    G.Style.sync(a);
    a.reputation = debuted ? Math.round(U.ri(5, 15) * lv) : U.ri(0, 6);
    a.career = G.Career.pick(a); // năng lực vừa đổi nên chọn lại hướng hoạt động
    a.debutDay = debuted ? G.Career.pastDebut(a, s.day) : null;
    const fans = debuted ? Math.round(U.rf(400, 2500) * lv * lv * (0.6 + Math.random())) : U.ri(0, 120);
    a.fanCore = Math.round(fans * U.rf(0.08, 0.18));
    a.fanCasual = fans - a.fanCore;
    F().sync(a);
    if (debuted && U.chance(0.4)) a.stageName = U.pick(['Mint', 'Luna', 'Kai', 'Bin', 'Bông', 'Rin', 'Sun', 'Nana', 'Jay', 'Mây', 'Sky', 'Yuu', 'Leo', 'Hani', 'Tí', 'Moon']) + (U.chance(0.3) ? ' ' + U.pick(['Nguyễn', 'Trần', 'Lê', 'Kim']) : '');
    return a;
  };

  Rv.create = function (level, quiet) {
    const s = G.state;
    const ag = {
      id: U.uid('rv'), kind: 'agency', name: newName(), level: U.clamp(level || 1, 1, D.OFFICE_MAX), founded: s.day,
      color: D.RIVAL_COLORS[s.rivals.length % D.RIVAL_COLORS.length], target: U.rf(0.35, 1),
      reputation: U.ri(10, 30), followers: U.ri(200, 1500), mood: 0,
    };
    s.rivals.push(ag);
    const n = Math.max(1, Math.round(Rv.cap(ag) * ag.target));
    for (let i = 0; i < n; i++) s.rivalArtists.push(Rv.makeArtist(ag));
    if (!quiet) {
      G.Social.news({ title: `Công ty giải trí mới "${ag.name}" chính thức gia nhập thị trường`, body: `Ra mắt với ${n} nghệ sĩ, mục tiêu trở thành "ông lớn" trong vài năm tới.`, heat: 30 + Rv.tier(ag) * 4, tag: 'Thị trường' });
      Rv.agencyPost(ag, `📢 Xin chào! ${ag.name} chính thức ra mắt cùng ${n} nghệ sĩ. Mong mọi người ủng hộ 💛`);
    }
    return ag;
  };

  /* Ván mới / bản lưu cũ: khởi tạo 1–2 công ty đối thủ */
  Rv.init = function (s = G.state) {
    if (s.rivals && s.rivals.length) return;
    s.rivals = [];
    s.rivalArtists = s.rivalArtists || [];
    const prev = G.state;
    G.state = s;
    const n = U.pick([1, 2, 2]);
    D.RIVAL_START.slice(0, n).forEach((name, i) => {
      const ag = Rv.create(i === 0 ? 3 : 1, true);
      ag.name = name;
    });
    G.state = prev || s;
  };

  /* ---------------- Bài đăng ---------------- */
  function pushPost(p) {
    const s = G.state;
    s.posts.unshift(p);
    if (s.posts.length > 120) s.posts.length = 120;
  }
  function engagement(fans) {
    const likes = Math.round((fans * U.rf(0.01, 0.03) + U.ri(0, 30)));
    return { likes, shares: Math.round(likes * U.rf(0.02, 0.07)), comments: Math.round(likes * U.rf(0.02, 0.05)) };
  }
  function comments(e, p, n = 3) {
    return G.Comments.build(e, p, n);
  }
  Rv.agencyPost = function (ag, text) {
    const s = G.state;
    const roster = Rv.publicRoster(ag);
    const star = roster.length ? roster.slice().sort((x, y) => y.fans - x.fans)[0] : null;
    const t = text || U.pick(D.AGENCY_POSTS).replace(/\{agency\}/g, ag.name).replace(/\{artist\}/g, star ? A().name(star) : 'các nghệ sĩ');
    const target = engagement(ag.followers + Rv.fans(ag) * 0.3);
    const p = { id: U.uid('p'), ref: { type: 'agency', id: ag.id }, type: 'news', text: t, day: s.day, minute: U.ri(D.DAY_START, D.DAY_END - 60), target, speed: 1.5, cmts: [], star: star ? star.id : null };
    if (star) p.cmts = comments(star, p, 2);
    pushPost(p);
  };
  Rv.artistPost = function (a) {
    const s = G.state;
    const type = U.chance(0.8) ? 'daily' : 'thanks';
    const text = G.Social.fill(U.pick(G.Social.texts(a, type)), a);
    const target = engagement(a.fans * 1.4);
    const p = { id: U.uid('p'), ref: { type: 'rival', id: a.id }, type, text, day: s.day, minute: U.ri(D.DAY_START, D.DAY_END - 60), target, speed: 1.2, cmts: [] };
    p.cmts = comments(a, p);
    pushPost(p);
  };

  /* Nghệ sĩ công ty khác bình luận dưới bài của nghệ sĩ mình (thân thì nói ngọt, ghét thì lạnh nhạt) */
  Rv.peerComment = function (e) {
    const s = G.state;
    const ms = F().members(e);
    const cands = s.rivalArtists.filter((r) => r.account && Rv.isPublic(r) && ms.some((m) => (m.closeness[r.id] || 0) > 60 || (m.bonds && m.bonds[r.id])));
    if (!cands.length || !U.chance(0.5)) return null;
    const r = U.pick(cands);
    const m = ms.find((x) => x.closeness[r.id] !== undefined) || ms[0];
    const pts = m.closeness[r.id] || 0;
    const bond = m.bonds && m.bonds[r.id];
    const pool = bond === 'dislike' ? D.PEER_COMMENTS.cold : pts >= 200 ? D.PEER_COMMENTS.friendly : D.PEER_COMMENTS.neutral;
    return G.Comments.make(U.pick(pool).replace(/\{name\}/g, A().name(m)), `${A().name(r)} ✔`, { peer: true, rid: r.id });
  };

  /* ---------------- Mỗi ngày ---------------- */
  Rv.daily = function () {
    const s = G.state;
    s.rivalArtists.forEach((a) => {
      if (a.status !== 'debuted') { if (U.chance(0.2)) F().add(a, U.ri(0, 3), 0, 0); return; }
      const ag = Rv.byId(a.agencyId);
      const lv = ag ? Rv.tier(ag) : 1;
      const base = (1 + a.reputation * 0.3 + a.stats.visual * 0.04) * (a.account ? 1.25 : 1) * (0.7 + lv * 0.15) * D.FAN_RATE;
      const casual = Math.round(base * U.rf(0.4, 1.3) + a.fanCasual * 0.0008 * D.FAN_RATE);
      const conv = Math.round(a.fanCasual * 0.0006);
      F().add(a, casual - conv, conv, -Math.ceil(a.anti * 0.01));
      if (U.chance(0.04) && a.reputation < 95) a.reputation++;
      if (a.account && U.chance(0.035)) Rv.artistPost(a);
    });
    s.rivals.forEach((ag) => {
      ag.followers = Math.round(ag.followers * 1.001 + U.ri(0, 6) * ag.level);
      if (U.chance(0.05)) Rv.agencyPost(ag);
    });
  };

  /* Gặp nghệ sĩ công ty khác khi đi làm: quen biết, có thể thân, có thể ghét */
  Rv.meet = function (a, chance = 0.25, act) {
    const s = G.state;
    if (!s.rivalArtists.length || !U.chance(chance)) return null;
    const known = s.rivalArtists.filter((r) => a.closeness[r.id] !== undefined);
    const open = s.rivalArtists.filter(Rv.isPublic);
    if (!known.length && !open.length) return null;
    const r = known.length && (U.chance(0.55) || !open.length) ? U.pick(known) : U.pick(open);
    const first = a.closeness[r.id] === undefined;
    A().addCloseness(a, r.id, U.ri(3, 9));
    if (first) {
      const why = G.Acq ? G.Acq.fromWork(a, act) : '';
      if (why) G.Acq.set(a, r, why);
      A().diary(a, `Làm quen với ${A().name(r)} bên ${Rv.of(r) ? Rv.of(r).name : 'công ty khác'}${why ? ` (${why.charAt(0).toLowerCase() + why.slice(1)})` : ''}.`);
    }
    if (G.Drama) G.Drama.maybeDislike(a, r, 0.03);
    return r;
  };

  /* ---------------- Mỗi tháng ---------------- */
  Rv.monthly = function () {
    const s = G.state;
    const months = Math.floor(s.day / 30);
    // Công ty mới xuất hiện (tối đa 10)
    if (s.rivals.length < D.RIVAL_MAX && U.chance(0.22 + Math.min(0.25, months * 0.01))) Rv.create(U.pick([1, 1, 2, 3]));

    s.rivals.forEach((ag) => {
      const roster = Rv.roster(ag);
      const cap = Rv.cap(ag);
      const fans = Rv.fans(ag);
      const avgRep = roster.length ? roster.reduce((t, a) => t + a.reputation, 0) / roster.length : 0;
      ag.reputation = Math.round(U.clamp(ag.reputation * 0.7 + avgRep * 0.3 + U.ri(-2, 3), 0, 100));
      // Lên / xuống cấp theo thành tích
      const perSlot = fans / Math.max(1, cap);
      const before = ag.level;
      const lv = Rv.tier(ag);
      if (ag.level < D.OFFICE_MAX && roster.length >= cap * 0.7 && perSlot > 3500 * lv * lv && U.chance(0.6)) ag.level++;
      else if (ag.level > 1 && (perSlot < 300 * lv * lv || roster.length <= 1) && U.chance(0.35)) ag.level--;
      if (ag.level !== before) {
        const up = ag.level > before;
        G.Social.news({ title: up ? `${ag.name} chuyển trụ sở lớn hơn, lên cấp ${ag.level}` : `${ag.name} thu hẹp hoạt động, chuyển về văn phòng nhỏ`, body: up ? 'Công ty liên tục có sản phẩm ăn khách.' : 'Doanh thu sụt giảm khiến công ty phải cắt giảm chi phí.', heat: up ? 28 : 24, tag: 'Thị trường' });
      }
      // Điều chỉnh số nghệ sĩ: có công ty đông đủ, có công ty chỉ vài người
      if (U.chance(0.15)) ag.target = U.clamp(ag.target + U.rf(-0.2, 0.2), 0.3, 1);
      const newCap = Rv.cap(ag);
      let cur = Rv.roster(ag);
      // Người thân, người yêu, vợ/chồng của nghệ sĩ công ty mình được giữ lại sau cùng
      const tied = (r) => (s.artists.some((a) => (a.family && a.family[r.id]) || ['dating', 'married'].includes(a.bonds && a.bonds[r.id])) ? 1 : 0);
      while (cur.length > newCap) {
        const out = cur.slice().sort((x, y) => tied(x) - tied(y) || x.fans - y.fans)[0];
        s.rivalArtists = s.rivalArtists.filter((x) => x.id !== out.id);
        cur = Rv.roster(ag);
      }
      const want = Math.max(1, Math.round(newCap * ag.target));
      if (cur.length < want && U.chance(0.6)) {
        const ex = s.exArtists.find((x) => !x.student && U.chance(0.5));
        if (ex) Rv.signEx(ex, ag);
        else s.rivalArtists.push(Rv.makeArtist(ag, U.chance(0.3)));
      }
      // Thực tập sinh đối thủ ra mắt
      Rv.roster(ag).filter((a) => a.status === 'trainee').forEach((a) => {
        if (U.chance(0.18)) {
          a.status = 'debuted';
          a.debutDay = s.day;
          G.Style.sync(a);
          F().gain(a, U.ri(300, 1500) * Rv.tier(ag), 0.1);
          a.reputation = U.clamp(a.reputation + 8, 0, 100);
          G.Social.newsT('rivalDebut', null, { name: A().name(a), agency: ag.name, age: A().age(a), hometown: a.hometown || 'tỉnh nhà', career: a.career }, { heat: 18 + Rv.tier(ag) * 4, tag: 'Tân binh' });
        }
      });
    });
    // Cựu nghệ sĩ không ai ký sau 1 năm thì giải nghệ
    s.exArtists = s.exArtists.filter((x) => s.day - (x.leftDay || 0) < 365);
    Rv.smear();
  };

  /* Ký nghệ sĩ cũ của công ty mình (bị sa thải / rời đi) */
  Rv.signEx = function (a, ag) {
    const s = G.state;
    s.exArtists = s.exArtists.filter((x) => x.id !== a.id);
    a.rival = true;
    a.agencyId = ag.id;
    a.publicized = true;
    a.groupId = null;
    a.contract = null;
    a.hospital = null; a.recovery = null; a.leave = null; a.home = null; a.label = null;
    if (a.wasDebuted) a.status = 'debuted';
    a.rgroup = null;
    G.Style.sync(a);
    a.account = a.account || U.chance(0.6);
    a.diary = (a.diary || []).slice(-10);
    s.rivalArtists.push(a);
    G.Social.news({ title: `Cựu nghệ sĩ ${s.ceo.companyName} – ${A().name(a)} – chính thức về ${ag.name}`, body: 'Bến đỗ mới hứa hẹn nhiều cơ hội hơn cho nghệ sĩ.', heat: 26 + Math.min(30, a.fans / 2000), tag: 'Thị trường', ref: { type: 'rival', id: a.id } });
  };

  /* Đối thủ chơi xấu: tung tin bôi nhọ nghệ sĩ đang lên của mình */
  Rv.smear = function () {
    const s = G.state;
    if (!G.Drama || !s.rivals.length) return;
    const targets = s.artists.filter((a) => a.status === 'debuted' && a.fans > 2500);
    if (!targets.length) return;
    const strong = s.rivals.filter((ag) => ag.level >= Math.max(1, s.officeLevel - 2));
    if (!strong.length || !U.chance(0.12 + Math.min(0.1, targets.length * 0.02))) return;
    const ag = U.pick(strong);
    const a = targets.slice().sort((x, y) => y.fans - x.fans)[U.ri(0, Math.min(2, targets.length - 1))];
    G.Drama.scandal(a, 'smear', { agency: ag.name });
  };

  /* Xếp hạng công ty theo tổng fan (có cả công ty mình) */
  Rv.ranking = function () {
    const s = G.state;
    const mine = s.artists.reduce((t, a) => t + a.fans, 0) + s.groups.reduce((t, g) => t + g.fans, 0);
    const rows = s.rivals.map((ag) => ({ id: ag.id, name: ag.name, fans: Rv.fans(ag), level: ag.level, count: Rv.publicRoster(ag).length, cap: Rv.cap(ag), color: ag.color }));
    rows.push({ id: 'me', name: s.ceo.companyName, fans: mine, level: s.officeLevel, count: s.artists.filter((a) => a.status === 'debuted').length, cap: G.office().capacity, mine: true, color: '#FFE48A' });
    return rows.sort((x, y) => y.fans - x.fans);
  };
})();
