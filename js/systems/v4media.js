/* V4 – Phở bò: 10 tài khoản báo chí tự đưa tin, fansite & tài khoản fan lớn cho mọi nghệ sĩ,
   fan chỉ trích công ty khi nghệ sĩ bị bỏ bê / đối xử chưa tốt; lễ trao giải cuối năm (10 lễ xoay vòng, mỗi năm 3 lễ). */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;
  const A = () => G.Artists;
  const F = () => G.Fans;

  const Md = (G.Media = {});
  const posts = () => G.state.posts;
  const KEEP = 120;
  const fill = (t, o = {}) => String(t).replace(/\{(\w+)\}/g, (m, k) => (o[k] !== undefined ? o[k] : m));
  /* Tham chiếu "about" cho bài đăng: nghệ sĩ công ty khác phải dùng type 'rival' để vẽ đúng ảnh */
  Md.refOf = (e) => (!e ? null : e.rival ? { type: 'rival', id: e.id } : F().ref(e));
  Md.nameOf = (e) => (e ? (e.kind ? e.name : F().name(e)) : '');
  const isPublic = (e) => !!e && (e.rival ? G.Rivals.isPublic(e) : e.status === 'debuted' || e.publicized);

  /* ---------- Tài khoản báo chí & fansite là "trang" (page) ---------- */
  Md.page = function (id) {
    const m = D.MEDIA.find((x) => x.id === id);
    if (m) return { id, kind: 'page', media: true, name: m.name, color: m.color, icon: m.icon, tag: m.tag };
    const fs = (G.state.fansites || []).find((x) => x.id === id);
    if (fs) return { id, kind: 'page', fansite: true, big: fs.big, name: fs.name, color: fs.big ? '#F59AB8' : '#B79CF0', icon: fs.big ? '💗' : '📸', status: fs.status };
    return null;
  };
  Md.today = function () {
    const s = G.state;
    if (!s.mediaToday || s.mediaToday.day !== s.day) s.mediaToday = { day: s.day, n: 0, fs: 0 };
    return s.mediaToday;
  };
  const PAGE_KEEP = 45;
  function push(p) {
    const s = G.state;
    s.posts.unshift(p);
    // Báo & fansite không được lấn hết bài của nghệ sĩ: giữ tối đa 45 bài trang tin
    let pages = 0;
    for (let i = 0; i < s.posts.length; i++) if (s.posts[i].ref.type === 'page' && ++pages > PAGE_KEEP) { s.posts.splice(i, 1); i--; }
    if (s.posts.length > KEEP) s.posts.length = KEEP;
    return p;
  }
  const handle = () => G.Comments.randomHandle ? G.Comments.randomHandle() : `nguoi_dung_${U.ri(100, 999)}`;
  function cmts(pool, e, n) {
    const name = Md.nameOf(e) || 'mọi người';
    return U.pickN(pool, n).map((c) => G.Comments.make(fill(c, { name, fandom: e && e.fandom ? e.fandom.name : 'fan' }), handle()));
  }
  function reach(e, k = 1) {
    const base = e ? (e.fans || 0) * 0.02 + (e.anti || 0) * 0.05 : 0;
    const likes = Math.round((base + U.ri(300, 2500)) * k * U.rf(0.7, 1.3));
    return { likes, shares: Math.round(likes * U.rf(0.05, 0.15)), comments: Math.round(likes * U.rf(0.02, 0.06)) };
  }

  /* Đăng bài từ tài khoản báo chí. opts: { type, pool, force, k } */
  Md.post = function (id, text, about, opts = {}) {
    const s = G.state;
    if (!s) return null;
    const t = Md.today();
    if (!opts.force && t.n >= D.MEDIA_DAILY_MAX) return null;
    t.n++;
    // Hóng Biến về nghệ sĩ: dùng luồng bình luận chia phe sẵn có và châm thêm anti-fan
    if (id === 'hongbien' && about && !about.kind && G.Drama) {
      G.Drama.gossipPost(text, about);
      if (!about.rival) F().add(about, 0, 0, Math.round(10 + (about.fans || 0) * 0.002));
      return posts()[0];
    }
    const pool = D.MEDIA_CMT[opts.pool || (id === 'gocnhin' ? 'review' : id === 'demkhuya' ? 'blind' : id === 'fandom247' ? 'fandom' : id === 'quocte' ? 'global' : about ? 'praise' : 'news')] || D.MEDIA_CMT.news;
    return push({
      id: U.uid('p'), ref: { type: 'page', id }, type: opts.type || 'news', text, day: s.day, minute: s.minute,
      target: reach(about, opts.k || 1), speed: 3, cmts: cmts(pool.concat(D.MEDIA_CMT.news.slice(0, 2)), about, U.ri(2, 4)), about: Md.refOf(about), media: true,
    });
  };

  /* Bọc hàm đưa tin: tin đủ nóng sẽ được một tài khoản báo chí phù hợp đăng lại */
  Md.install = function () {
    if (Md.installed) return;
    Md.installed = true;
    const orig = G.Social.news;
    G.Social.news = function (o) {
      const s = G.state;
      const before = s ? s.news.length && s.news[0] : null;
      orig.call(G.Social, o);
      if (!s || !s.news.length || s.news[0] === before) return;
      const n = s.news[0];
      if (G.Time && G.Time.monthSkip && n.heat < 60) return; // tua tháng: chỉ giữ tin lớn
      if (n.heat < 26 && !o.force) return;
      const route = D.MEDIA_ROUTE[n.tag] || ['kenhsao'];
      let id = U.pick(route);
      if (id === 'hongbien' && n.tag === 'Scandal') id = 'kenhsao'; // Hóng Biến đã tự đăng bài scandal
      const e = n.ref ? F().entity(n.ref) : null;
      Md.post(id, fill(U.pick(D.MEDIA_TPL[id] || D.MEDIA_TPL.kenhsao), { title: n.title }), e && !e.kind ? e : null, { type: 'news' });
    };
    // Đếm số lần viral trong năm cho giải "Hiện tượng Phở bò"
    const madd = G.Memo.add;
    G.Memo.add = function (e, t, data) {
      const m = madd.call(G.Memo, e, t, data);
      if (e && (t === 'viral' || t === 'show' || t === 'tour')) {
        Aw.bump(e, t);
        if (data && data.concert) Aw.bump(e, 'concert'); // không tính cine tour của phim
        if (data && data.intl) Aw.bump(e, 'intl');
      }
      return m;
    };
    // Ghi lại số lần nhập viện để fan theo dõi
    const hosp = A().hospitalize;
    A().hospitalize = function (a) { a.hospLog = (a.hospLog || []).filter((d) => G.state.day - d < 120).concat(G.state.day); return hosp.call(A(), a); };
  };

  /* ---------- Bài riêng của từng tài khoản ---------- */
  Md.onWedding = function (a, b) {
    Md.post('anhsao', `📰 Chúc mừng ${A().name(a)} và ${G.Outsiders.alias(b, a)} chính thức về chung một nhà!`, a, { force: true, pool: 'praise' });
    Md.post('thamdo', `👗 Váy cưới và vest chú rể trong đám cưới ${A().name(a)} – ${G.Outsiders.alias(b, a)} được khen hết lời`, a, { force: true, pool: 'praise' });
  };
  function blindItem() {
    const s = G.state;
    const all = [...s.artists, ...(s.rivalArtists || [])].filter(isPublic);
    const dating = all.filter((x) => G.Drama.partnerOf(x));
    const e = dating.length && U.chance(0.7) ? U.pick(dating) : all.length ? U.pick(all) : null;
    if (!e) return;
    const nm = A().name(e);
    const ag = e.rival ? G.Rivals.of(e) : null;
    const text = fill(U.pick(D.BLIND_ITEMS), {
      gender: e.gender === 'Nam' ? 'nam' : 'nữ', role: e.career === 'actor' ? 'diễn viên' : 'idol', initial: nm.charAt(0).toUpperCase(),
      surname: String(e.realName).split(' ')[0], agencyInitial: (ag ? ag.name : s.ceo.companyName).charAt(0) + '***',
    });
    Md.post('demkhuya', text, null, { pool: 'blind' });
  }
  function visualPost() {
    const s = G.state;
    const busy = s.artists.filter((a) => isPublic(a) && G.Schedule.isWork(G.Schedule.on(a.id, s.day)));
    const pool = busy.length ? busy : [...s.artists, ...(s.rivalArtists || [])].filter(isPublic);
    if (!pool.length) return;
    const e = pool.slice().sort((x, y) => y.stats.visual - x.stats.visual)[0];
    Md.post('thamdo', fill(U.pick(D.MEDIA_EXTRA.visual), { name: A().name(e) }), e, { pool: 'praise' });
  }
  function traineePost() {
    const s = G.state;
    const tr = s.artists.filter((a) => a.status === 'trainee' && a.publicized);
    if (tr.length && U.chance(0.6)) {
      const a = U.pick(tr);
      Md.post('hautruong', fill(U.pick(D.MEDIA_EXTRA.trainee), { name: A().name(a), company: s.ceo.companyName }), a, { pool: 'praise' });
      return;
    }
    const pairs = G.Roommate.pairs().filter(([a, b]) => isPublic(a) && isPublic(b));
    if (!pairs.length) return;
    const [a, b] = U.pick(pairs);
    Md.post('hautruong', fill(U.pick(D.MEDIA_EXTRA.dorm), { a: A().name(a), b: A().name(b), company: s.ceo.companyName }), a, { pool: 'praise' });
  }
  function globalPost() {
    const s = G.state;
    const cand = s.artists.filter((a) => a.status === 'debuted' && G.Drama.langs(a)['Tiếng Anh'] >= 1 || a.status === 'debuted' && Object.keys(G.Drama.langs(a)).length >= 3);
    if (!cand.length) return;
    const a = U.pick(cand);
    const langs = Object.entries(G.Drama.langs(a)).filter(([k, v]) => k !== 'Tiếng Việt' && v >= 1).map(([k]) => k);
    if (!langs.length) return;
    Md.post('quocte', fill(U.pick(D.MEDIA_EXTRA.global), { name: A().name(a), lang: U.pick(langs).toLowerCase() }), a, { pool: 'global' });
  }
  function fandomRank() {
    const s = G.state;
    const ents = [...s.groups, ...s.artists].filter((e) => e.fandom).map((e) => ({ n: e.fandom.name, p: F().power(e) }));
    (s.rivalArtists || []).filter(isPublic).sort((x, y) => y.fans - x.fans).slice(0, 4).forEach((r) => ents.push({ n: `fan ${A().name(r)}`, p: Math.round(Math.log10(r.fanCore + 10) * 16) }));
    if (ents.length < 3) return;
    ents.sort((x, y) => y.p - x.p);
    Md.post('fandom247', fill(U.pick(D.MEDIA_EXTRA.fanRank), { a: ents[0].n, b: ents[1].n, c: ents[2].n }), null, { force: true, pool: 'fandom' });
  }
  /* Bài phê bình khi album / phim ra mắt (gọi từ hệ quả phát hành) */
  Md.review = function (kind, e, title, q, more = '') {
    const R = D.MEDIA_EXTRA.review;
    const verdict = U.pick(q >= 70 ? R.good : q >= 45 ? R.mid : R.bad);
    Md.post('gocnhin', fill(U.pick(R[kind]), { title, name: Md.nameOf(e), verdict }) + more, e, { pool: 'review', force: !!more });
  };

  /* ===================================================================
     FANSITE & TÀI KHOẢN FAN LỚN
     s.fansites = [{ id, owner: ref, name, big, status: 'active'|'rest'|'closed', since, last }]
     =================================================================== */
  Md.fansitesOf = (e) => (G.state.fansites || []).filter((f) => f.owner.id === e.id);
  /* Điều kiện để fan lập thêm fansite: trả về các điều kiện còn thiếu */
  Md.fansiteMiss = function (e) {
    const s = G.state;
    const R = D.FANSITE_REQ;
    const miss = [];
    if (e.status !== 'debuted') miss.push('Chưa ra mắt');
    const next = D.FANSITE_LEVELS[Md.fansitesOf(e).length];
    if (next == null) return ['Đã đủ 5 trạm'];
    if (e.fans < next) miss.push(`Fan ${F().fmt(e.fans)}/${F().fmt(next)}`);
    if (!e.rival) {
      if ((e.fanCore || 0) < R.core * (1 + Md.fansitesOf(e).length)) miss.push(`Fan cứng ${F().fmt(e.fanCore || 0)}/${F().fmt(R.core * (1 + Md.fansitesOf(e).length))}`);
      if (!e.fandom) miss.push('Chưa có fandom');
      else if (e.fandom.loyalty < R.loyalty) miss.push(`Fandom gắn bó ${Math.round(e.fandom.loyalty)}/${R.loyalty}`);
      if (e.reputation < R.rep) miss.push(`Danh tiếng ${e.reputation}/${R.rep}`);
      if (!(e.lastWorkDay >= s.day - R.activeDays)) miss.push(`Có hoạt động trong ${R.activeDays} ngày gần đây`);
      if (G.Drama && G.Drama.active(e).length) miss.push('Đang dính scandal');
    }
    return miss;
  };
  function ensureFansites(e) {
    const s = G.state;
    s.fansites = s.fansites || [];
    if (!isPublic(e) || e.fans < D.FANSITE_MIN_FANS) return;
    if (Md.fansiteMiss(e).length || !U.chance(D.FANSITE_REQ.chance)) return;
    const have = Md.fansitesOf(e);
    const name = A().name(e);
    const used = new Set(have.map((f) => f.name));
    const big = have.length === 1; // trạm thứ hai là tài khoản fan lớn
    const tpl = (big ? D.BIGFAN_NAMES : D.FANSITE_NAMES).map((t) => fill(t, { name })).filter((n) => !used.has(n));
    const f = { id: U.uid('fs'), owner: Md.refOf(e), name: U.pick(tpl) || `${name} Fansite ${have.length + 1}`, big, status: 'active', since: s.day, last: -99 };
    s.fansites.push(f);
    fsPost(f, e, big ? `💗 Chào mọi người! Tài khoản ${f.name} chính thức hoạt động, cập nhật mọi tin tức về ${name}.` : `📸 Trạm ${f.name} mở cửa! Từ nay sẽ theo chân ${name} ở mọi lịch trình công khai.`, 'fansite');
  }
  /* Ảnh fansite cho một nghệ sĩ (nếu có trạm đang hoạt động) */
  Md.fansitePhoto = function (e, text) {
    const f = Md.fansitesOf(e).find((x) => x.status === 'active');
    return f ? fsPost(f, e, text, 'fansite') : null;
  };
  function fsPost(f, e, text, pool = 'fansite', k = 1) {
    const s = G.state;
    f.last = s.day;
    const likes = Math.round(((e.fanCore || 0) * 0.5 + (e.fanCasual || 0) * 0.02 + 30) * k * U.rf(0.8, 1.3));
    return push({
      id: U.uid('p'), ref: { type: 'page', id: f.id }, type: 'fansite', text, day: s.day, minute: s.minute,
      target: { likes, shares: Math.round(likes * 0.15), comments: Math.round(likes * 0.05) }, speed: 2,
      cmts: cmts(D.MEDIA_CMT[pool] || D.MEDIA_CMT.fansite, e, U.ri(2, 3)), about: Md.refOf(e),
    });
  }
  /* Tên lịch trình công khai hôm nay của nghệ sĩ (chỉ việc bên ngoài) */
  function publicSched(a) {
    const s = G.state;
    const ev = G.Schedule.on(a.id, s.day);
    if (!ev || !ev.workId) return null;
    const w = G.Works.byId(ev.workId);
    const act = D.ACTIVITIES[ev.activity];
    if (!act || ['record', 'rehearse', 'collabrec', 'vacation'].includes(ev.activity)) return null;
    return w ? (w.film ? `${act.short} "${w.film}"` : w.kind === 'job' ? (G.Works.partner(w.partnerId) || {}).name || act.short : w.title) : act.short;
  }
  function fansiteDaily() {
    const s = G.state;
    const t = Md.today();
    const day = U.fmtDM(s.day).replace('/', '');
    const ents = [...s.artists, ...s.groups, ...(s.rivalArtists || [])];
    ents.forEach((e) => ensureFansites(e));
    (s.fansites || []).forEach((f) => {
      if (f.status !== 'active' || t.fs >= 5) return;
      const e = F().entity(f.owner);
      if (!e) return;
      // HD của lịch hôm qua
      if (f.pendingHd && f.pendingHd.day < s.day) {
        const h = f.pendingHd; f.pendingHd = null;
        const legend = (e.stats && (e.stats.visual >= 80 || (e.talents || []).includes('camera') || (e.styled && e.styled.k))) && U.chance(0.15 + (e.styled && s.day - e.styled.day <= 2 ? e.styled.k : 0));
        t.fs++;
        if (legend) {
          fsPost(f, e, fill(U.pick(D.FANSITE_TPL.legend), { name: A().name(e), sched: h.sched, date: h.date }), 'legend', 4);
          if (!e.rival) {
            const g = F().gain(e, 800 + e.stats.visual * 30, 0.2);
            e.reputation = U.clamp(e.reputation + 1, 0, 100);
            G.Social.news({ title: `Ảnh fansite của ${A().name(e)} tại ${h.sched} được gọi là "huyền thoại"`, body: `Bức ảnh thu hút hơn ${F().fmt(g * 20)} lượt chia sẻ.`, heat: 46, tag: 'Thời trang', ref: F().ref(e) });
            G.Memo.add(e, 'viral');
          }
        } else fsPost(f, e, fill(U.pick(D.FANSITE_TPL.hd), { name: A().name(e), sched: h.sched, date: h.date }));
        return;
      }
      // Preview lịch trình công khai hôm nay
      const sched = e.rival ? (U.chance(0.06) ? U.pick(['sự kiện ra mắt sản phẩm', 'sân bay', 'buổi ký tặng', 'chương trình âm nhạc', 'họp báo']) : null) : e.members ? null : publicSched(e);
      if (sched && s.day - f.last >= 1 && U.chance(f.big ? 0.35 : 0.6)) {
        t.fs++;
        fsPost(f, e, fill(U.pick(D.FANSITE_TPL.preview), { name: A().name(e), sched, date: day }));
        f.pendingHd = { day: s.day, sched, date: day };
      }
    });
  }
  /* Scandal nặng / đám cưới gây tranh cãi: một số trạm tạm nghỉ hoặc đóng cửa; hết chuyện thì mở lại */
  function fansiteMood() {
    const s = G.state;
    (s.fansites || []).forEach((f) => {
      const e = F().entity(f.owner);
      if (!e || e.kind) return;
      const name = A().name(e);
      const heavy = G.Drama.active(e).some((x) => x.sev >= 2);
      const backlash = e.marriageBacklash != null && s.day - e.marriageBacklash <= 7;
      const shield = e.fansiteShield > s.day; // vừa cùng công ty làm triển lãm kỷ niệm: không trạm nào đóng cửa
      if (f.status === 'active' && (heavy || backlash) && !shield && U.chance(0.06)) {
        const close = (backlash || G.Drama.active(e).some((x) => x.sev >= 3)) && U.chance(0.35);
        f.status = close ? 'closed' : 'rest';
        f.statusDay = s.day;
        fsPost(f, e, fill(U.pick(close ? D.FANSITE_TPL.close : D.FANSITE_TPL.rest), { name }), 'news');
        if (!e.rival) {
          if (e.fandom) e.fandom.loyalty = U.clamp(e.fandom.loyalty - (close ? 4 : 2), 5, 100);
          G.Social.news({ title: `Fansite "${f.name}" thông báo ${close ? 'đóng trạm' : 'tạm nghỉ'}`, body: `Động thái này cho thấy một bộ phận fan của ${name} đang dao động.`, heat: close ? 52 : 38, tag: 'Fandom', ref: F().ref(e) });
        }
      } else if (f.status === 'rest' && !heavy && !backlash && s.day - (f.statusDay || 0) >= 14 && U.chance(0.15)) {
        f.status = 'active';
        fsPost(f, e, fill(U.pick(D.FANSITE_TPL.reopen), { name }));
      }
    });
  }
  /* Dự án ủng hộ của fan (mỗi tháng) */
  function supportProjects() {
    const s = G.state;
    (s.fansites || []).filter((f) => f.status === 'active').forEach((f) => {
      const e = F().entity(f.owner);
      if (!e || !e.fandom || e.fandom.loyalty < 55 || !U.chance(0.25)) return;
      const project = fill(U.pick(D.FANSITE_PROJECTS), { name: Md.nameOf(e) });
      fsPost(f, e, fill(U.pick(D.FANSITE_TPL.support), { name: Md.nameOf(e), project }), 'fandom', 1.5);
      e.fandom.loyalty = U.clamp(e.fandom.loyalty + 1, 0, 100);
      if (U.chance(0.4)) Md.post('fandom247', `💞 Fan của ${Md.nameOf(e)} vừa hoàn thành dự án ${project}. Đẹp quá!`, e, { pool: 'fandom' });
    });
  }

  /* ===================================================================
     FAN CHỈ TRÍCH CÔNG TY
     a.critic = { type, since, last } · s.prestige: uy tín công ty (0–100)
     =================================================================== */
  Md.prestige = () => Math.round(G.state.prestige ?? 50);
  function criticReason(a) {
    const s = G.state;
    if (!isPublic(a) || a.leave) return null; // nghỉ dài hạn có lý do: fan không trách công ty
    const upcoming = G.Works.forArtist(a.id).length;
    if (a.status === 'debuted' && !upcoming && s.day - (a.lastWorkDay ?? s.day) >= D.NEGLECT_DAYS) return { type: 'neglect', days: s.day - a.lastWorkDay };
    if ((a.hospLog || []).filter((d) => s.day - d <= 90).length >= 2) return { type: 'overwork', n: a.hospLog.filter((d) => s.day - d <= 90).length };
    if (!G.Company.housed(a) && s.day - a.joinDay >= 14) return { type: 'dorm' };
    const sc = G.Drama.active(a).find((x) => !x.response && s.day - x.day >= 10);
    if (sc) return { type: 'scandal' };
    return null;
  }
  const tagOf = (a) => A().name(a).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9]/g, '');
  function criticism() {
    const s = G.state;
    s.prestige = s.prestige ?? 50;
    s.artists.forEach((a) => {
      const fs = Md.fansitesOf(a).filter((f) => f.status === 'active');
      const r = fs.length ? criticReason(a) : null;
      if (!r) {
        if (a.critic) {
          const f = fs.find((x) => x.big) || fs[0];
          if (f) fsPost(f, a, fill(U.pick(D.CRITICISM.resolved), { name: A().name(a), company: s.ceo.companyName }), 'praise');
          a.critic = null;
          s.prestige = U.clamp(s.prestige + 1, 0, 100);
        }
        return;
      }
      if (!a.critic || a.critic.type !== r.type) {
        a.critic = { type: r.type, since: s.day, last: -99 };
        s.eventQueue.push({ type: 'criticism', artistId: a.id, kind: r.type });
      }
      if (s.day - a.critic.last < 5) return;
      a.critic.last = s.day;
      const f = fs.find((x) => x.big) || U.pick(fs);
      const text = fill(U.pick(D.CRITICISM[r.type]), { name: A().name(a), company: s.ceo.companyName, days: r.days || '', n: r.n || 2, tag: tagOf(a) });
      const p = fsPost(f, a, text, 'critic', 2);
      p.cmts.push(G.Comments.make(fill(U.pick(D.MEDIA_CMT.criticDefend), { name: A().name(a) }), handle(), { def: true }));
      // Hệ quả: uy tín công ty giảm, fandom bớt gắn bó, báo lá cải hóng chuyện
      s.prestige = U.clamp(s.prestige - (r.type === 'overwork' ? 3 : 2), 0, 100);
      if (a.fandom) a.fandom.loyalty = U.clamp(a.fandom.loyalty - 2, 5, 100);
      a.critic.n = (a.critic.n || 0) + 1;
      if (a.critic.n >= 2 && U.chance(0.5)) Md.post('hongbien', `🍿 Fan ${A().name(a)} đồng loạt lên tiếng chỉ trích ${s.ceo.companyName}. Công ty sẽ phản hồi thế nào?`, a, { force: true });
      if (a.critic.n === 3) G.Social.news({ title: `Fan ${A().name(a)} biểu tình online, yêu cầu ${s.ceo.companyName} thay đổi`, body: 'Hashtag ủng hộ nghệ sĩ leo top xu hướng suốt nhiều giờ.', heat: 58, tag: 'Fandom', ref: F().ref(a) });
    });
    // Uy tín tự hồi chậm khi không có chỉ trích
    if (!s.artists.some((a) => a.critic) && s.prestige < 50 && U.chance(0.3)) s.prestige += 1;
  }

  Md.daily = function () {
    const s = G.state;
    if (!s) return;
    fansiteDaily();
    fansiteMood();
    criticism();
    if (U.chance(0.18)) blindItem();
    if (U.chance(0.12)) visualPost();
    if (U.chance(0.1)) traineePost();
    if (U.chance(0.06)) globalPost();
    if (U.dateParts(s.day).d === 1) { fandomRank(); supportProjects(); }
  };

  /* ===================================================================
     LỄ TRAO GIẢI CUỐI NĂM
     s.awards = { year, noms: { [key]: [{ cat, name, list: [nominee] }] }, attend: { [key]: [ids] }, results: { [key]: [...] }, done: { [key]: bool } }
     nominee = { kind: 'artist'|'group'|'rival'|'filler', id, name, work, score, mine }
     =================================================================== */
  const Aw = (G.Awards = {});
  Aw.def = (key) => D.AWARDS.find((x) => x.key === key);
  Aw.dayOf = (y, key) => U.dateToDay(y, 12, Aw.def(key).day);
  Aw.nomDay = (y) => U.dateToDay(y, D.AWARD_NOM_DAY.m, D.AWARD_NOM_DAY.d);
  Aw.state = () => G.state.awards || null;
  Aw.active = function () { const aw = Aw.state(); return aw && aw.year === U.dateParts(G.state.day).y ? aw : null; };
  /* Kỳ xét giải nối liền nhau: từ ngày công bố đề cử kỳ trước tới ngày công bố kỳ này */
  const winStart = (y, n) => Aw.nomDay(y - n);
  /* Mùa giải mà hôm nay thuộc về: sau ngày công bố đề cử thì tính cho năm sau */
  const seasonYear = () => { const y = U.dateParts(G.state.day).y; return G.state.day >= Aw.nomDay(y) ? y + 1 : y; };

  /* ---------- Chu kỳ ---------- */
  Aw.isYear = (d, y) => y >= d.from && (y - d.from) % d.every === 0;
  Aw.ofYear = (y) => D.AWARDS.filter((d) => Aw.isYear(d, y)).sort((a, b) => a.day - b.day);
  /* Năm tổ chức gần nhất tính từ ngày hiện tại (đã trao xong thì tính kỳ sau) */
  Aw.nextYear = function (d) {
    let y = U.dateParts(G.state.day).y;
    if (G.state.day > U.dateToDay(y, 12, d.day)) y++;
    while (!Aw.isYear(d, y)) y++;
    return y;
  };
  /* Các lễ của mùa giải đang mở (bản lưu cũ có thể khác lịch mới) */
  Aw.season = () => { const aw = Aw.state(); return aw ? D.AWARDS.filter((d) => aw.noms[d.key]).sort((a, b) => a.day - b.day) : []; };

  /* ---------- Số liệu theo mùa giải của từng nghệ sĩ/nhóm: { y, viral, show, tour, concert, intl, tv, tvGood, live } ---------- */
  Aw.stat = function (e) {
    const y = seasonYear();
    if (!e.yearStats || e.yearStats.y !== y) {
      if (e.yearStats) e.statLog = (e.statLog || []).concat(e.yearStats).filter((x) => x.y > y - 5);
      e.yearStats = { y, viral: 0, show: 0, tour: 0 };
    }
    return e.yearStats;
  };
  Aw.bump = (e, k, n = 1) => { const st = Aw.stat(e); st[k] = (st[k] || 0) + n; };
  const sumStat = (e, k, y, n) => (e.statLog || []).concat(e.yearStats || []).reduce((t, x) => t + (x.y > y - n && x.y <= y ? x[k] || 0 : 0), 0);

  /* ---------- Kho lưu gọn: album, phim, show sống còn đã bị dọn khỏi s.works ---------- */
  Aw.archive = function (list) {
    const s = G.state;
    const out = list.map((w) => {
      const base = { id: w.id, kind: w.kind, ref: w.ref, end: w.end };
      if (w.kind === 'album' && w.sales) return { ...base, name: w.name || w.title, quality: w.quality, self: w.self, tk: w.tk, miles: w.miles, sales: { start: w.sales.start, copies: w.sales.copies, streams: w.sales.streams } };
      if (w.kind === 'acting' && w.result) return { ...base, film: w.film || w.title, actType: w.actType, tier: w.tier, tk: w.tk, releasedDay: w.releasedDay, result: { quality: w.result.quality, box: w.result.box } };
      if (w.kind === 'survival' && w.status === 'done') return { ...base, show: w.show, entrants: w.entrants.map((x) => ({ id: x.id, group: x.group, best: x.best })) };
      return null;
    }).filter(Boolean);
    s.awardLog = (s.awardLog || []).concat(out).filter((w) => Math.max(w.end, w.releasedDay || 0) > s.day - 5 * 366).slice(-500);
  };

  /* ---------- Bối cảnh xét giải: kỳ n năm kết thúc ở mùa giải năm y ---------- */
  Aw.ctx = function (y, n) {
    const s = G.state;
    const from = winStart(y, n), to = Aw.nomDay(y);
    const inYear = (d) => d != null && d >= from && d < to;
    const all = (s.awardLog || []).concat(s.works);
    const albums = all.filter((w) => w.kind === 'album' && w.sales && inYear(w.sales.start));
    const acts = all.filter((w) => w.kind === 'acting' && w.result && inYear(w.releasedDay));
    const survs = all.filter((w) => w.kind === 'survival' && (w.status === 'done' || !w.status) && inYear(w.end));
    const ents = [...s.groups.filter((g) => g.status === 'debuted'), ...s.artists.filter((a) => a.status === 'debuted'), ...(G.ProjectGroup ? G.ProjectGroup.awardEnts(from, to) : [])];
    const sum = (e, k) => sumStat(e, k, y, n);
    const antiRate = (e) => (e.anti || 0) / (e.fans + (e.anti || 0) + 1);
    const films = (e) => (e.projects || []).filter((x) => /^Phim/.test(x.type)).length;
    const cache = {};
    const yx = (e) => {
      if (cache[e.id]) return cache[e.id];
      const ms = F().members(e);
      const mine = (w) => w.ref.id === e.id || (e.groupId && w.ref.id === e.groupId);
      const al = albums.filter(mine), ac = acts.filter((w) => w.ref.id === e.id);
      const mx = (arr, f) => arr.reduce((m, w) => Math.max(m, f(w) || 0), 0);
      const best = survs.flatMap((w) => w.entrants).filter((x) => x.id === e.id || (e.groupId && x.id === e.groupId)).reduce((m, x) => Math.min(m, x.best || 999), 999);
      const dd = F().isGroup(e) ? e.debutDay : e.debutDay ?? (e.contract && e.contract.no ? e.contract.startDay : null);
      return (cache[e.id] = {
        albums: al.length, goodAlbums: al.filter((w) => w.quality >= 75).length, acts: ac.length,
        albumQ: mx(al, (w) => w.quality), selfQ: mx(al.filter((w) => w.self), (w) => w.quality),
        sales: al.reduce((t, w) => t + (w.sales.copies || 0) + (w.sales.streams || 0) / 80, 0), streams: al.reduce((t, w) => t + (w.sales.streams || 0), 0),
        viral: sum(e, 'viral'), stages: sum(e, 'show') + sum(e, 'tour') * 3, tours: sum(e, 'concert'), intl: sum(e, 'intl'),
        tv: sum(e, 'tv'), tvGood: sum(e, 'tvGood'), live: sum(e, 'live'), survBest: best,
        actQ: mx(ac, (w) => w.result.quality), dramaQ: mx(ac.filter((w) => w.actType === 'drama'), (w) => w.result.quality), filmQ: mx(ac.filter((w) => w.actType === 'film'), (w) => w.result.quality),
        box: mx(ac, (w) => w.result.box), debutIn: inYear(dd), active: dd == null ? 0 : s.day - dd, films: films(e), antiRate: antiRate(e),
        cups: mx(ms, (m) => (m.trophies || []).length), foreign: ms.some((m) => Object.values(G.Drama.langs(m)).includes(2)),
        scandal: [e, ...ms].some((m) => G.Drama.active(m).length > 0),
      });
    };
    return { y, n, from, to, inYear, albums, acts, survs, ents, sum, antiRate, films, yx };
  };
  /* Điều kiện vào vòng xét của một lễ: [{ text, ok }] */
  Aw.gate = (d, e, c) => d.gate.map((g) => ({ text: g.text, ok: !!g.ok(e, c.yx(e)) }));
  Aw.passGate = (d, e, c) => d.gate.every((g) => g.ok(e, c.yx(e)));

  const SONG_BY = new Set(['albumQ', 'vocal', 'writer', 'sales', 'streams', 'stage', 'allround', 'dance', 'concert', 'versatile', 'newSinger', 'intlAlbum', 'intlTour', 'eraVoice']);
  const FILM_BY = new Set(['dramaQ', 'tvActor', 'rising', 'box', 'actorFans', 'newFace', 'filmQ', 'leadActing', 'subActing', 'filmGrand', 'tvSupport', 'screenVisual', 'dedication', 'versatile', 'newActor', 'intlFilm', 'eraActor']);
  /* Tập ứng viên trong kỳ cho từng tiêu chí */
  function pools(c) {
    const { n: span, from, albums, acts, survs, ents, sum, antiRate, films, inYear, yx } = c;
    const s = G.state;
    const mine = (e, work, score) => ({ kind: F().isGroup(e) ? 'group' : 'artist', id: e.id, name: F().name(e), work: work || '', score, mine: true });
    const rivalPool = (s.rivalArtists || []).filter((r) => G.Rivals.isPublic(r) && !r.veteran || r.veteran && U.chance(0.5));
    const R = (r, work, score) => ({ kind: 'rival', id: r.id, name: A().name(r), work, score, mine: false, agency: (G.Rivals.of(r) || {}).name || '' });
    const avg = (e, k) => { const ms = F().members(e); return ms.reduce((t, m) => t + m.stats[k], 0) / Math.max(1, ms.length); };
    const lg = (n) => Math.log10(Math.max(0, n) + 10);
    const bar = (by, a, b) => D.AWARD_BAR[by] * U.rf(a, b); // điểm của nghệ sĩ công ty đối thủ ở các tiêu chí mới
    const P = {};
    const music = (fnMine, fnRival) => {
      const out = [];
      fnMine(out);
      rivalPool.forEach((r) => { const v = fnRival(r); if (v) out.push(v); });
      return out;
    };
    const yr = U.dateParts(s.day).y;
    const rAlbum = (r) => G.Songs.ofRival(r, yr, true);
    const rSong = (r) => G.Songs.ofRival(r, yr);
    const rFilm = () => U.pick(D.ACTING_TITLES);
    const rk = (r) => r.reputation + Math.log10(r.fans + 10) * 8;
    P.albumQ = music((o) => albums.forEach((w) => { const e = F().entity(w.ref); if (e) o.push(mine(e, w.name || w.title, w.quality + 10)); }), (r) => U.chance(0.5) ? R(r, rAlbum(r), r.stats.vocal * 0.6 + r.stats.dance * 0.2 + rk(r) * 0.25 + U.ri(-8, 8)) : null);
    P.vocal = music((o) => albums.forEach((w) => { const e = F().entity(w.ref); if (e) o.push(mine(e, w.name || w.title, avg(e, 'vocal') + w.quality * 0.2)); }), (r) => U.chance(0.5) ? R(r, rSong(r), r.stats.vocal + U.ri(-6, 6)) : null);
    P.writer = music((o) => albums.filter((w) => w.self).forEach((w) => { const e = F().entity(w.ref); if (e) o.push(mine(e, w.name || w.title, (avg(e, 'vocal') + avg(e, 'improv')) / 2 + w.quality * 0.3)); }), (r) => U.chance(0.3) ? R(r, rSong(r), (r.stats.vocal + r.stats.improv) / 2 + U.ri(-5, 12)) : null);
    P.sales = music((o) => albums.forEach((w) => { const e = F().entity(w.ref); if (e) o.push(mine(e, w.name || w.title, Math.log10((w.sales.copies || 0) + w.sales.streams / 80 + 10) * 20)); }), (r) => R(r, rAlbum(r), Math.log10(r.fanCore * 1.2 + r.fanCasual * 0.05 + 10) * 20 + U.ri(-5, 5)));
    P.streams = music((o) => albums.forEach((w) => { const e = F().entity(w.ref); if (e) o.push(mine(e, w.name || w.title, Math.log10(w.sales.streams + 10) * 14 + w.quality * 0.2)); }), (r) => R(r, rSong(r), Math.log10(r.fans * 25 + 10) * 14 + r.stats.vocal * 0.2 + U.ri(-5, 5)));
    P.fans = music((o) => ents.forEach((e) => { if (e.lastWorkDay >= from || G.Works.upcomingFor(e).length) o.push(mine(e, '', Math.log10(e.fans + 10) * 20)); }), (r) => R(r, '', Math.log10(r.fans + 10) * 20 + U.ri(-3, 3)));
    P.viral = music((o) => ents.forEach((e) => { const ys = sum(e, 'viral'); if (ys || e.fans > 5000) o.push(mine(e, ys ? `${ys} lần lên xu hướng` : '', ys / span * 12 + Math.log10(e.fans + 10) * 8)); }), (r) => r.account ? R(r, '', Math.log10(r.fans + 10) * 9 + U.ri(0, 25)) : null);
    P.fandom = music((o) => ents.forEach((e) => { if (e.fandom) o.push(mine(e, e.fandom.name, F().power(e) * 1.1)); }), (r) => r.fans > 20000 ? R(r, `fan ${A().name(r)}`, Math.log10(r.fanCore + 10) * 16 + U.ri(-5, 5)) : null);
    P.rookie = music((o) => ents.forEach((e) => { const d = F().isGroup(e) ? e.debutDay : e.debutDay ?? (e.contract && e.contract.no ? e.contract.startDay : null); if (inYear(d)) o.push(mine(e, '', Math.log10(e.fans + 10) * 12 + e.reputation * 0.6 + avg(e, 'vocal') * 0.2)); }), (r) => inYear(r.debutDay) && U.chance(0.7) ? R(r, '', Math.log10(r.fans + 10) * 12 + r.reputation * 0.6 + U.ri(-4, 8)) : null);
    P.stage = music((o) => ents.forEach((e) => { const n = yx(e).stages; if (n) o.push(mine(e, `${n} sân khấu`, avg(e, 'dance') * 0.6 + avg(e, 'vocal') * 0.3 + n / span * 4)); }), (r) => U.chance(0.45) ? R(r, '', r.stats.dance * 0.6 + r.stats.vocal * 0.3 + U.ri(0, 20)) : null);
    P.allround = music((o) => ents.forEach((e) => {
      const best = albums.filter((w) => w.ref.id === e.id).sort((a, b) => b.quality - a.quality)[0];
      if (!best && e.fans < 30000) return;
      o.push(mine(e, best ? best.name || best.title : '', Math.log10(e.fans + 10) * 9 + e.reputation * 0.5 + (best ? best.quality * 0.35 + Math.log10(best.sales.copies + best.sales.streams / 80 + 10) * 5 : 0) + (F().power(e) || 0) * 0.15));
    }), (r) => r.reputation >= 40 ? R(r, rAlbum(r), Math.log10(r.fans + 10) * 9 + r.reputation * 0.5 + r.stats.vocal * 0.3 + U.ri(-5, 8)) : null);
    P.groupBest = music((o) => ents.filter((e) => F().isGroup(e)).forEach((e) => {
      const best = albums.filter((w) => w.ref.id === e.id).sort((a, b) => b.quality - a.quality)[0];
      if (best) o.push(mine(e, best.name || best.title, Math.log10(e.fans + 10) * 12 + e.reputation * 0.4 + best.quality * 0.3));
    }), () => null);
    P.dance = music((o) => albums.forEach((w) => { const e = F().entity(w.ref); if (e) o.push(mine(e, w.name || w.title, avg(e, 'dance') + w.quality * 0.2)); }), (r) => U.chance(0.5) ? R(r, rSong(r), r.stats.dance + U.ri(4, 18)) : null);
    P.concert = music((o) => ents.forEach((e) => { const n = yx(e).tours; if (n) o.push(mine(e, `${n} đêm diễn`, 45 + Math.min(n / span * 1.4, 12) * 2 + Math.log10(e.fans + 10) * 6)); }), (r) => r.reputation >= 45 && U.chance(0.4) ? R(r, '', 45 + U.ri(4, 24) + Math.log10(r.fans + 10) * 6) : null);
    P.clean = music((o) => ents.forEach((e) => o.push(mine(e, '', e.reputation * 0.6 + (e.fandom ? e.fandom.loyalty : 40) * 0.3 + Math.log10(e.fans + 10) * 4 - antiRate(e) * 200))), (r) => r.reputation >= 40 && U.chance(0.5) ? R(r, '', r.reputation * 0.6 + U.ri(12, 28) + Math.log10(r.fans + 10) * 4) : null);
    P.versatile = music((o) => ents.filter((e) => !F().isGroup(e)).forEach((e) => {
      const al = albums.filter((w) => w.ref.id === e.id || (e.groupId && w.ref.id === e.groupId)).sort((a, b) => b.quality - a.quality)[0];
      const ac = acts.filter((w) => w.ref.id === e.id).sort((a, b) => b.result.quality - a.result.quality)[0];
      if (al && ac) o.push(mine(e, `${al.name || al.title} & ${ac.film || ac.title}`, al.quality * 0.4 + ac.result.quality * 0.4 + e.reputation * 0.25));
    }), (r) => r.reputation >= 35 && U.chance(0.35) ? R(r, '', (r.stats.vocal + r.stats.acting) * 0.4 + r.reputation * 0.25 + U.ri(-6, 6)) : null);
    // Điện ảnh
    const film = (fnMine, fnRival) => { const out = []; fnMine(out); rivalPool.forEach((r) => { const v = fnRival(r); if (v) out.push(v); }); return out; };
    const actOf = (w) => A().byId(w.ref.id);
    const minor = (a, d) => U.ageOn(a.dob, d) < 18;
    P.dramaQ = film((o) => acts.filter((w) => w.actType === 'drama').forEach((w) => { const a = actOf(w); if (a) o.push(mine(a, w.film || w.title, w.result.quality + (w.tier === 'lead' ? 12 : 0) + a.stats.acting * 0.2)); }), (r) => U.chance(0.35) ? R(r, rFilm(), r.stats.acting * 0.7 + rk(r) * 0.3 + U.ri(-6, 6)) : null);
    P.tvActor = film((o) => acts.filter((w) => w.actType === 'drama').forEach((w) => { const a = actOf(w); if (a) o.push(mine(a, w.film || w.title, a.stats.acting + w.result.quality * 0.3)); }), (r) => U.chance(0.35) ? R(r, rFilm(), r.stats.acting + U.ri(-5, 8)) : null);
    P.rising = film((o) => acts.forEach((w) => { const a = actOf(w); if (a && A().age(a) <= 25 && (a.projects || []).filter((x) => /Phim|Cameo/.test(x.type)).length <= 3) o.push(mine(a, w.film || w.title, a.stats.acting * 0.8 + a.stats.visual * 0.2 + w.result.quality * 0.3)); }), (r) => A().age(r) <= 25 && U.chance(0.3) ? R(r, rFilm(), r.stats.acting * 0.8 + r.stats.visual * 0.2 + U.ri(0, 12)) : null);
    P.child = film((o) => acts.forEach((w) => { const a = actOf(w); if (a && minor(a, w.releasedDay)) o.push(mine(a, w.film || w.title, a.stats.acting + w.result.quality * 0.4)); }), () => null);
    P.box = film((o) => acts.filter((w) => w.actType === 'film').forEach((w) => { const a = actOf(w); if (a) o.push(mine(a, w.film || w.title, Math.log10((w.result.box || 10) + 1) * 45)); }), (r) => U.chance(0.35) ? R(r, rFilm(), Math.log10(U.ri(8, 120) + 1) * 45) : null);
    P.actorFans = film((o) => { const seen = new Set(); acts.forEach((w) => { const a = actOf(w); if (a && !seen.has(a.id)) { seen.add(a.id); o.push(mine(a, w.film || w.title, Math.log10(a.fans + 10) * 20)); } }); }, (r) => U.chance(0.4) ? R(r, rFilm(), Math.log10(r.fans + 10) * 20 + U.ri(-3, 3)) : null);
    P.newFace = film((o) => acts.filter((w) => w.actType === 'film').forEach((w) => { const a = actOf(w); if (a && (a.projects || []).filter((x) => x.type === 'Phim điện ảnh').length <= 1) o.push(mine(a, w.film || w.title, a.stats.acting * 0.7 + a.stats.visual * 0.3 + w.result.quality * 0.3)); }), (r) => U.chance(0.25) ? R(r, rFilm(), r.stats.acting * 0.7 + r.stats.visual * 0.3 + U.ri(0, 10)) : null);
    P.filmQ = film((o) => acts.filter((w) => w.actType === 'film').forEach((w) => { const a = actOf(w); if (a) o.push(mine(a, w.film || w.title, w.result.quality * 1.1 + a.stats.acting * 0.3)); }), (r) => U.chance(0.3) ? R(r, rFilm(), r.stats.acting * 0.6 + rk(r) * 0.4 + U.ri(-6, 6)) : null);
    P.leadActing = film((o) => acts.filter((w) => w.tier === 'lead' && w.actType !== 'cameo').forEach((w) => { const a = actOf(w); if (a) o.push(mine(a, w.film || w.title, a.stats.acting * 1.05 + w.result.quality * 0.25)); }), (r) => U.chance(0.35) ? R(r, rFilm(), r.stats.acting * 1.05 + U.ri(-4, 8)) : null);
    P.subActing = film((o) => acts.filter((w) => w.tier !== 'lead' && w.actType !== 'cameo').forEach((w) => { const a = actOf(w); if (a) o.push(mine(a, w.film || w.title, a.stats.acting + w.result.quality * 0.25)); }), (r) => U.chance(0.35) ? R(r, rFilm(), r.stats.acting + U.ri(-4, 8)) : null);
    P.filmGrand = film((o) => { const seen = new Set(); acts.filter((w) => w.actType !== 'cameo').forEach((w) => { const a = actOf(w); if (a && !seen.has(a.id)) { seen.add(a.id); o.push(mine(a, w.film || w.title, a.stats.acting * 0.6 + a.reputation * 0.4 + w.result.quality * 0.4 + Math.log10(a.fans + 10) * 4)); } }); }, (r) => r.reputation >= 40 && U.chance(0.4) ? R(r, rFilm(), r.stats.acting * 0.6 + r.reputation * 0.4 + U.ri(10, 30)) : null);
    P.tvSupport = film((o) => acts.filter((w) => w.actType === 'drama' && w.tier !== 'lead').forEach((w) => { const a = actOf(w); if (a) o.push(mine(a, w.film || w.title, a.stats.acting + w.result.quality * 0.25)); }), (r) => U.chance(0.35) ? R(r, rFilm(), r.stats.acting + U.ri(4, 18)) : null);
    P.screenVisual = film((o) => acts.forEach((w) => { const a = actOf(w); if (a) o.push(mine(a, w.film || w.title, a.stats.visual * 0.75 + a.stats.acting * 0.25 + w.result.quality * 0.2)); }), (r) => U.chance(0.4) ? R(r, rFilm(), r.stats.visual * 0.75 + r.stats.acting * 0.25 + U.ri(4, 16)) : null);
    P.dedication = film((o) => { const seen = new Set(); acts.forEach((w) => { const a = actOf(w); if (a && !seen.has(a.id)) { seen.add(a.id); o.push(mine(a, `${films(a)} dự án phim`, a.stats.acting * 0.6 + a.reputation * 0.3 + Math.min(films(a), 14) * 1.5)); } }); }, (r) => r.reputation >= 45 && U.chance(0.35) ? R(r, '', r.stats.acting * 0.6 + r.reputation * 0.3 + U.ri(4, 20)) : null);
    // Búp Sen
    const rook = (fn) => ents.filter((e) => yx(e).debutIn).forEach(fn);
    P.newSinger = music((o) => rook((e) => { const x = yx(e); if (x.albums || x.stages) o.push(mine(e, '', avg(e, 'vocal') * 0.7 + lg(e.fans) * 7 + x.albumQ * 0.15)); }), (r) => inYear(r.debutDay) && U.chance(0.7) ? R(r, '', bar('newSinger', 0.75, 0.98)) : null);
    P.newActor = music((o) => rook((e) => { const x = yx(e); if (!F().isGroup(e) && x.acts) o.push(mine(e, '', e.stats.acting * 0.7 + x.actQ * 0.3 + lg(e.fans) * 4)); }), (r) => inYear(r.debutDay) && U.chance(0.7) ? R(r, rFilm(), bar('newActor', 0.75, 0.98)) : null);
    P.newGroup = music((o) => rook((e) => { if (F().isGroup(e)) o.push(mine(e, '', lg(e.fans) * 14 + e.reputation * 0.3 + avg(e, 'dance') * 0.2)); }), () => null);
    P.newLove = music((o) => rook((e) => o.push(mine(e, e.fandom ? e.fandom.name : '', lg(e.fans) * 14 + (e.fandom ? e.fandom.loyalty : 20) * 0.4))), (r) => inYear(r.debutDay) && U.chance(0.7) ? R(r, '', bar('newLove', 0.75, 0.98)) : null);
    // Ong Vàng
    P.tvStar = music((o) => ents.forEach((e) => { const n = sum(e, 'tv'); if (n) o.push(mine(e, `${n} tập lên sóng`, Math.min(n / span, 30) * 1.2 + avg(e, 'improv') * 0.5 + e.reputation * 0.3)); }), (r) => r.reputation >= 30 && U.chance(0.4) ? R(r, '', bar('tvStar', 0.78, 1)) : null);
    P.wit = music((o) => ents.forEach((e) => { const n = sum(e, 'tvGood'); if (n) o.push(mine(e, `${n} tập được khen`, avg(e, 'improv') + Math.min(n / span, 20))); }), (r) => U.chance(0.4) ? R(r, '', bar('wit', 0.78, 1)) : null);
    P.liveBest = music((o) => ents.forEach((e) => { const n = sum(e, 'live'); if (n) o.push(mine(e, `${n} buổi livestream`, Math.min(n / span, 30) + (e.fandom ? e.fandom.loyalty : 20) * 0.4 + lg(e.fanCore) * 7)); }), (r) => U.chance(0.35) ? R(r, '', bar('liveBest', 0.78, 1)) : null);
    P.survivor = [];
    survs.forEach((w) => w.entrants.filter((x) => x.best < 99).forEach((x) => { const e = x.group ? G.Company.group(x.id) : A().byId(x.id); if (e && ents.includes(e)) P.survivor.push(mine(e, `Hạng ${x.best} "${w.show}"`, 100 - Math.min(x.best || 99, 50) * 2 + e.reputation * 0.1)); }));
    // Quả Cầu Pha Lê
    P.intlAlbum = music((o) => albums.forEach((w) => { const e = F().entity(w.ref); if (e) o.push(mine(e, w.name || w.title, w.quality * 0.6 + lg(w.sales.streams) * 7)); }), (r) => r.reputation >= 60 && U.chance(0.4) ? R(r, rAlbum(r), bar('intlAlbum', 0.8, 1)) : null);
    P.intlTour = music((o) => ents.forEach((e) => { const n = sum(e, 'intl'); if (n) o.push(mine(e, `${n} đêm diễn nước ngoài`, Math.min(n, 20) * 1.5 + lg(e.fans) * 9 + (e.fandom ? e.fandom.loyalty : 20) * 0.2)); }), (r) => r.reputation >= 60 && U.chance(0.35) ? R(r, '', bar('intlTour', 0.8, 1)) : null);
    P.asia = music((o) => ents.forEach((e) => o.push(mine(e, '', avg(e, 'visual') * 0.4 + e.reputation * 0.4 + lg(e.fans) * 7))), (r) => r.reputation >= 60 && U.chance(0.4) ? R(r, '', bar('asia', 0.8, 1)) : null);
    P.intlFilm = film((o) => acts.filter((w) => w.actType === 'film').forEach((w) => { const a = actOf(w); if (a) o.push(mine(a, w.film || w.title, w.result.quality * 0.8 + a.stats.acting * 0.4)); }), (r) => r.reputation >= 60 && U.chance(0.3) ? R(r, rFilm(), bar('intlFilm', 0.8, 1)) : null);
    P.globeGrand = music((o) => ents.forEach((e) => { const x = yx(e); o.push(mine(e, '', e.reputation * 0.5 + lg(e.fans) * 9 + Math.max(x.albumQ, x.filmQ * 1.1) * 0.3 + x.intl * 0.5)); }), (r) => r.reputation >= 75 ? R(r, '', bar('globeGrand', 0.82, 1)) : null);
    // Phượng Hoàng Lửa
    P.eraVoice = music((o) => ents.forEach((e) => { const x = yx(e); if (x.albums) o.push(mine(e, `${x.albums} album`, avg(e, 'vocal') * 0.7 + x.albumQ * 0.3 + Math.min(x.goodAlbums, 8) * 2)); }), (r) => r.reputation >= 70 && U.chance(0.5) ? R(r, '', bar('eraVoice', 0.82, 1)) : null);
    P.eraActor = film((o) => ents.filter((e) => !F().isGroup(e)).forEach((e) => { const x = yx(e); if (x.acts) o.push(mine(e, `${x.films} dự án phim`, e.stats.acting * 0.7 + x.actQ * 0.3 + Math.min(x.films, 16))); }), (r) => r.reputation >= 70 && U.chance(0.5) ? R(r, '', bar('eraActor', 0.82, 1)) : null);
    P.eraGroup = music((o) => ents.filter((e) => F().isGroup(e)).forEach((e) => { const x = yx(e); o.push(mine(e, `${x.albums} album`, lg(e.fans) * 12 + e.reputation * 0.3 + Math.min(x.albums, 8) * 2)); }), () => null);
    P.eraFandom = music((o) => ents.forEach((e) => { if (e.fandom) o.push(mine(e, e.fandom.name, lg(e.fanCore) * 12 + e.fandom.loyalty * 0.5)); }), (r) => r.reputation >= 70 && U.chance(0.5) ? R(r, `fan ${A().name(r)}`, bar('eraFandom', 0.82, 1)) : null);
    P.eraGrand = music((o) => ents.forEach((e) => { const x = yx(e); o.push(mine(e, `${x.cups} cúp`, e.reputation * 0.5 + lg(e.fans) * 9 + Math.min(x.cups, 20) * 1.5)); }), (r) => r.reputation >= 80 ? R(r, '', bar('eraGrand', 0.82, 1)) : null);
    // Đúng nghề: diễn viên không tranh giải âm nhạc, ca sĩ không tranh giải phim
    Object.keys(P).forEach((by) => {
      const no = FILM_BY.has(by) ? 'singer' : SONG_BY.has(by) ? 'actor' : null;
      if (no) P[by] = P[by].filter((n) => n.mine || (G.Rivals.artist(n.id) || {}).career !== no);
    });
    // Điều kiện hạng mục: nghệ sĩ công ty mình phải đạt ngưỡng của từng hạng mục
    Object.keys(P).forEach((by) => {
      const rq = D.AWARD_REQ && D.AWARD_REQ[by];
      if (!rq || !Array.isArray(P[by])) return;
      P[by] = P[by].filter((n) => { if (!n.mine) return true; const e = Aw.entityOf(n); return e && rq.ok(e, yx(e)); });
    });
    return P;
  }
  Aw.reqText = (by) => (D.AWARD_REQ && D.AWARD_REQ[by] ? D.AWARD_REQ[by].text : '');
  const NO_WORK = new Set(['fans', 'viral', 'fandom', 'rookie', 'stage', 'actorFans', 'concert', 'clean', 'versatile', 'dedication', 'newSinger', 'newGroup', 'newLove', 'tvStar', 'wit', 'liveBest', 'intlTour', 'asia', 'globeGrand', 'eraVoice', 'eraActor', 'eraGroup', 'eraFandom', 'eraGrand']);
  /* Ngôi sao trong ngành (không thuộc công ty nào trong game): đối thủ mạnh ngang ứng viên hàng đầu */
  function filler(aw, cat) {
    const K = D.AWARD_RULES;
    const film = aw.kind === 'film' || cat.film;
    // Giải cho nhóm: có thể là nhóm của công ty đối thủ (giải tân binh thì phải ra mắt trong năm)
    const yr = U.dateParts(G.state.day).y;
    const teams = /group/i.test(cat.by) ? G.Career.groups().filter((g) => cat.by !== 'newGroup' || U.dateParts(g.debutDay).y === yr) : [];
    const name = teams.length && U.chance(0.6) ? U.pick(teams).name : U.pick(D.AWARD_FILLERS[film ? 'film' : /group/i.test(cat.by) && D.AWARD_FILLERS.groups ? 'groups' : 'music']);
    const work = cat.by === 'survivor' ? `Hạng ${U.ri(1, 6)} "${U.pick(['Sàn Đấu Ngôi Sao', 'Trại Huấn Luyện 99', 'Đêm Cuối Cùng'])}"` : film ? U.pick(D.ACTING_TITLES) : ['streams', 'vocal', 'writer', 'dance'].includes(cat.by) ? G.Songs.song(null) : G.Songs.album();
    return { kind: 'filler', id: 'f_' + name, name, work: NO_WORK.has(cat.by) ? '' : work, score: D.AWARD_BAR[cat.by] * (U.rf(...K.spread) + K.prestige[aw.prestige] + (cat.grand ? K.grand : 0)), mine: false };
  }
  Aw.nominate = function (y) {
    const s = G.state;
    const noms = {};
    let mineCount = 0;
    const list = Aw.ofYear(y);
    const ctx = {};
    list.forEach((aw) => {
      const c = ctx[aw.span] = ctx[aw.span] || Aw.ctx(y, aw.span);
      const P = pools(c);
      if (G.Trend) G.Trend.boostPools(P, c); // đúng xu hướng năm, đạt mốc lượt nghe thì dễ được đề cử hơn
      const pass = {};
      noms[aw.key] = aw.cats.map((cat) => {
        // Mỗi người chỉ một đề cử trong một hạng mục (lấy tác phẩm tốt nhất)
        const best = {};
        (P[cat.by] || []).filter((n) => {
          if (!n.mine) return true;
          if (pass[n.id] === undefined) { const e = Aw.entityOf(n); pass[n.id] = !!e && Aw.passGate(aw, e, c); }
          return pass[n.id];
        }).forEach((n) => { n.score *= U.rf(0.9, 1.1); if (!best[n.id] || best[n.id].score < n.score) best[n.id] = n; });
        // Các ngôi sao gạo cội trong ngành cũng tranh suất đề cử: phải vượt họ mới vào top 5
        for (let i = 0; i < D.AWARD_RULES.rivals; i++) { const f = filler(aw, cat); if (!best[f.id]) best[f.id] = f; }
        let own = 0;
        let list = Object.values(best).sort((a, b) => b.score - a.score).filter((n) => !n.mine || ++own <= D.AWARD_RULES.maxMine).slice(0, 5);
        const used = new Set(list.map((n) => n.name));
        while (list.length < 5) { const f = filler(aw, cat); if (!used.has(f.name)) { used.add(f.name); list.push(f); } }
        list = U.shuffle(list);
        mineCount += list.filter((n) => n.mine).length;
        return { cat: cat.key, name: cat.name, grand: !!cat.grand, list };
      });
    });
    s.awards = { year: y, noms, attend: {}, results: {}, done: {}, mineCount };
    const top = Object.values(noms).flat().flatMap((c) => c.list).filter((n) => n.mine).sort((a, b) => b.score - a.score)[0];
    const [t, b] = U.pick(D.AWARD_NEWS.noms);
    const names = list.map((d) => d.short);
    const data = { n: names.length, list: names.length > 1 ? `${names.slice(0, -1).join(', ')} và ${names[names.length - 1]}` : names[0] };
    const topName = top ? top.name : U.pick(D.AWARD_FILLERS.music);
    G.Social.news({ title: fill(t, { ...data, top: topName }), body: fill(b, data), heat: 99, tag: 'Giải thưởng', ref: top && top.kind !== 'filler' ? { type: top.kind, id: top.id } : null, force: true });
    Md.post('gocnhin', `🔮 Đề cử cuối năm đã có! ${mineCount ? `${s.ceo.companyName} góp mặt với ${mineCount} đề cử.` : 'Mùa giải năm nay cạnh tranh cực gắt.'} Theo dõi dự đoán của Góc Nhìn trước mỗi lễ nha.`, null, { force: true, pool: 'review' });
    if (top) Md.post('kenhsao', `⚡ ${topName} nhận nhiều đề cử nhất của ${s.ceo.companyName} trong mùa giải năm nay!`, Aw.entityOf(top), { force: true, pool: 'praise' });
    // Nghệ sĩ được đề cử: vui, nhật ký
    Aw.mineNominees().forEach(({ e, cats }) => F().members(e).forEach((m) => { m.mood = U.clamp(m.mood + 6, 0, 100); A().diary(m, `Được đề cử ${cats.length} hạng mục giải thưởng cuối năm! Chỉ đề cử thôi cũng vui lắm rồi.`); }));
    s.eventQueue.push({ type: 'awardNoms', critical: true });
  };
  Aw.entityOf = (n) => (n.kind === 'artist' ? A().byId(n.id) : n.kind === 'group' ? G.Company.group(n.id) : n.kind === 'rival' ? G.Rivals.artist(n.id) : null);
  /* Các đề cử của công ty mình: [{ e, cats: [{ award, cat }] }] */
  Aw.mineNominees = function (key) {
    const aw = Aw.state();
    if (!aw) return [];
    const map = new Map();
    D.AWARDS.filter((d) => !key || d.key === key).forEach((d) => (aw.noms[d.key] || []).forEach((c) => c.list.filter((n) => n.mine).forEach((n) => {
      const e = Aw.entityOf(n);
      if (!e) return;
      if (!map.has(e.id)) map.set(e.id, { e, cats: [] });
      map.get(e.id).cats.push({ award: d.key, cat: c.name });
    })));
    return [...map.values()];
  };
  /* Chọn người dự lễ: trả phí làm tóc/trang phục, xếp lịch ngày lễ */
  Aw.setAttend = function (key, ids) {
    const s = G.state;
    const aw = Aw.state();
    const d = Aw.def(key);
    if (!aw || aw.done[key]) return { ok: false, msg: 'Lễ trao giải đã diễn ra.' };
    const day = Aw.dayOf(aw.year, key);
    const prev = new Set(aw.attend[key] || []);
    const add = ids.filter((id) => !prev.has(id));
    // Vừa được đề cử cá nhân vừa đi cùng nhóm thì chỉ tính một người
    const people = (list) => [...new Set(list.flatMap((id) => { const e = A().byId(id) || G.Company.group(id); return e ? F().members(e) : []; }))];
    const paid = new Set(people([...prev]));
    const cost = people(add).filter((m) => !paid.has(m)).length * d.fee;
    if (cost && !G.canAfford(cost)) return { ok: false, msg: `Cần ${U.money(cost)} cho làm tóc, trang điểm và trang phục.` };
    if (cost) G.spend(cost, `Làm tóc & trang phục – ${d.short}`);
    // Bỏ lịch của người không đi nữa
    G.Schedule.removeWork('award_' + key, day);
    // Lễ trao giải được ưu tiên: việc nào trong ngày phải nhường thì báo rõ
    const yields = [...new Set(people(ids).flatMap((m) => G.Schedule.clashes(m.id, D.ALL_SLOTS, day, day, 'award_' + key).map((c) => c.title)))].slice(0, 3);
    people(ids).forEach((m) => G.Schedule.addWork(m.id, 'award', day, day, 'award_' + key));
    aw.attend[key] = ids.slice();
    aw.decided = aw.decided || {};
    aw.decided[key] = true;
    G.autosave();
    return { ok: true, msg: ids.length ? `Đã chốt ${people(ids).length} người dự ${d.short} (${U.fmtDate(day)})${cost ? `, phí làm đẹp ${U.money(cost)}` : ''}.${yields.length ? ` Hôm đó tạm nhường giờ: ${yields.join(', ')}.` : ''}` : `Không ai dự ${d.short}.` };
  };
  /* Kết quả từng hạng mục: người có mặt được cộng điểm (nhất là giải bình chọn) */
  Aw.run = function (key) {
    const s = G.state;
    const aw = Aw.state();
    const d = Aw.def(key);
    if (!aw || aw.done[key]) return null;
    aw.done[key] = true;
    // Người đang nằm viện thì không tới dự được
    const ent = (id) => A().byId(id) || G.Company.group(id);
    const attend = new Set((aw.attend[key] || []).filter((id) => { const e = ent(id); return e && F().members(e).some((m) => !m.hospital && !m.leave); }));
    const res = [], won = {}, K = D.AWARD_RULES;
    (aw.noms[key] || []).forEach((c) => {
      const scored = c.list.map((n) => {
        let k = U.rf(0.88, 1.12);
        if (n.mine) k *= K[attend.has(n.id) ? 'present' : 'absent'][d.popular ? 'vote' : 'jury'] * K.again ** (won[n.id] || 0);
        return { n, v: n.score * k };
      }).sort((a, b) => b.v - a.v);
      const win = scored[0].n;
      won[win.id] = (won[win.id] || 0) + 1;
      res.push({ cat: c.name, grand: c.grand, winner: win, list: c.list });
      if (win.mine) Aw.reward(d, c, win);
    });
    aw.results[key] = res;
    // Người dự lễ: thảm đỏ
    const guests = [...new Set([...attend].flatMap((id) => F().members(ent(id))))].filter((m) => !m.hospital && !m.leave);
    guests.forEach((m) => {
      m.stats.stamina = U.clamp(m.stats.stamina - 10, 0, 100);
      m.reputation = U.clamp(m.reputation + 1, 0, 100);
      F().gain(m, 150 + m.stats.visual * 8, 0.1);
      A().checkStamina(m);
    });
    const star = guests.slice().sort((x, y) => y.stats.visual - x.stats.visual)[0];
    const styled = star && G.Styling ? G.Styling.reveal('award', `${key}_${aw.year}`, guests.map((m) => m.id), `thảm đỏ ${d.name}`) : null;
    if (star) {
      const [t, b] = U.pick(D.AWARD_NEWS.carpet);
      G.Social.news({ title: fill(t, { name: A().name(star), award: d.name }), body: fill(b, { name: A().name(star) }), heat: 50, tag: 'Giải thưởng', ref: F().ref(star) });
      if (!styled) Md.post('thamdo', `👗 Thảm đỏ ${d.name}: ${A().name(star)} lộng lẫy trong bộ cánh mới, được gọi tên "nữ hoàng / nam thần thảm đỏ" đêm nay`, star, { force: true, pool: 'praise' });
    }
    const wins = res.filter((r) => r.winner.mine);
    const grand = res.find((r) => r.grand);
    Md.post('anhsao', `📰 Kết quả ${d.name}: ${grand ? `${grand.cat} thuộc về ${grand.winner.name}. ` : ''}${wins.length ? `${s.ceo.companyName} mang về ${wins.length} giải.` : 'Nhiều gương mặt mới được xướng tên.'}`, grand && grand.winner.kind !== 'filler' ? Aw.entityOf(grand.winner) : null, { force: true, pool: 'praise' });
    G.autosave();
    return res;
  };
  Aw.reward = function (d, c, n) {
    const s = G.state;
    const e = Aw.entityOf(n);
    if (!e) return;
    const big = c.grand ? 2.2 : 1;
    const rep = Math.round((3 + d.prestige * 2) * big);
    const g = F().gain(e, (1500 + d.prestige * 1500 + e.fans * 0.03) * big, 0.2);
    e.reputation = U.clamp(e.reputation + rep, 0, 100);
    if (e.fandom) e.fandom.loyalty = U.clamp(e.fandom.loyalty + 3 + d.prestige, 0, 100);
    F().members(e).forEach((m) => {
      m.mood = U.clamp(m.mood + 15, 0, 100);
      m.trophies = (m.trophies || []).concat({ y: s.awards.year, day: s.day, award: d.short, cat: c.name });
      A().diary(m, `Nhận giải "${c.name}" tại ${d.name}! Cảm ơn sếp và mọi người.`);
      A().addCloseness(m, 'ceo', 12);
      if (G.Stress) G.Stress.add(m, -12);
      if (G.Inbox.send && U.chance(c.grand ? 0.9 : 0.5)) G.Inbox.send(m, 'v5award', { award: d.name });
    });
    s.awardHistory = (s.awardHistory || []).concat({ y: s.awards.year, award: d.short, cat: c.name, name: n.name });
    G.Memo.add(e, 'award', { title: c.name, what: d.short });
    const [t, b] = U.pick(c.grand ? D.AWARD_NEWS.grand : D.AWARD_NEWS.win);
    G.Social.news({ title: fill(t, { name: n.name, cat: c.name, award: d.name }), body: fill(b, { name: n.name, company: s.ceo.companyName }), heat: c.grand ? 96 : 60 + d.prestige * 8, tag: 'Giải thưởng', ref: F().ref(e), force: true });
    n.reward = { rep, fans: g };
  };
  /* Mỗi sáng: công bố đề cử / tới ngày lễ thì mở sự kiện lễ trao giải */
  Aw.morning = function () {
    const s = G.state;
    const t = U.dateParts(s.day);
    if (t.m === D.AWARD_NOM_DAY.m && t.d === D.AWARD_NOM_DAY.d && (!s.awards || s.awards.year !== t.y)) Aw.nominate(t.y);
    const aw = Aw.state();
    if (!aw || aw.year !== t.y || t.m !== 12) return;
    Aw.season().forEach((d) => {
      // lễ chưa diễn ra (kể cả lễ bị lỡ vì tải lại trang) thì mở lại
      if (d.day <= t.d && !aw.done[d.key] && !s.eventQueue.some((x) => x.type === 'awardShow' && x.key === d.key)) s.eventQueue.push({ type: 'awardShow', key: d.key, critical: true });
      // Góc Nhìn dự đoán trước một ngày
      if (d.day - 1 === t.d) {
        const c = U.pick(aw.noms[d.key]);
        const fav = c.list.slice().sort((x, y) => y.score - x.score)[0];
        Md.post('gocnhin', fill(U.pick(D.MEDIA_EXTRA.predict), { award: d.name, cat: c.name, name: fav.name }), fav.kind !== 'filler' ? Aw.entityOf(fav) : null, { force: true, pool: 'review' });
      }
    });
  };
})();
