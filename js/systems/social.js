/* Mạng xã hội Phở bò + Báo tháng (mỗi tháng một số, tin nóng xếp đầu) */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;

  const So = (G.Social = {});

  /* ---------- Tin tức ---------- */
  So.news = function ({ title, body = '', heat = 20, tag = 'Giải trí', ref = null, day, force, rookie }) {
    const s = G.state;
    if (!s) return;
    // Thực tập sinh (kể cả đã công khai) hiếm khi lên báo: chỉ tin tân binh hoặc thỉnh thoảng có tin nhỏ
    if (!force && ref && ref.type === 'artist') {
      const a = G.Artists.byId(ref.id);
      if (a && a.status !== 'debuted') {
        if (!rookie && !U.chance(0.15)) return;
        heat = Math.min(heat, rookie ? 24 : 16);
      }
    }
    s.news.unshift({ id: U.uid('n'), day: day ?? s.day, title, body, heat: Math.round(U.clamp(heat, 0, 100)), tag, ref });
    if (s.news.length > D.NEWS_KEEP) s.news.length = D.NEWS_KEEP;
  };

  /* Tin theo mẫu (D.NEWS_T): chọn ngẫu nhiên một cách viết, điền {name} {company} {age} {hometown} {forte} và biến riêng */
  So.newsT = function (key, e, vars = {}, opts = {}) {
    const own = vars.career === 'actor' || e && e.career === 'actor' ? D.ACTOR_NEWS[key] : null;
    const pool = own || (D.NEWS_T && D.NEWS_T[key]);
    if (!pool) return;
    const [t, b] = U.pick(pool);
    const fill = (x) => {
      let out = x;
      Object.entries(vars).forEach(([k, v]) => { out = out.split('{' + k + '}').join(String(v)); });
      if (e) out = out.replace(/\{hometown\}/g, e.hometown || 'quê nhà').replace(/\{name\}/g, e.kind ? e.name : G.Fans.name(e)).replace(/\{age\}/g, e.dob ? G.Artists.age(e) : '').replace(/\{forte\}/g, () => So.forte(e));
      return out.replace(/\{company\}/g, G.state.ceo.companyName);
    };
    So.news(Object.assign({ title: fill(t), body: fill(b) }, opts));
  };

  /* ---------- Báo tháng ---------- */
  /* Mỗi tháng một số, phát hành ngày 1 (từ tháng thứ hai của game) */
  So.isIssueDay = (day) => day > 0 && U.dateParts(day).d === 1;
  /* Số báo gần nhất tính tới ngày `day` (null nếu chưa có số nào) */
  So.latestIssue = function (day = G.state.day) {
    const p = U.dateParts(day);
    const d = U.dayFromIso(`${p.y}-${String(p.m).padStart(2, '0')}-01`);
    return d > 0 ? d : null;
  };
  /* Các số báo đã phát hành, mới nhất trước */
  So.issues = function (n = 12) {
    const out = [];
    let d = So.latestIssue();
    while (d != null && d > 0 && out.length < n) { out.push(d); d = So.latestIssue(d - 1); }
    return out;
  };
  /* Tháng được tổng hợp trong số báo ngày `issue` (tháng liền trước) */
  So.issueRange = function (issue) {
    const from = So.latestIssue(issue - 1) ?? 0;
    const p = U.dateParts(issue - 1);
    return { from, to: issue, m: p.m, y: p.y };
  };
  /* Nội dung một số báo: đúng 5 bài, tin nóng nhất của tháng lên đầu, thiếu thì thêm tin dân mạng và tin nền */
  So.paper = function (issue = So.latestIssue()) {
    const s = G.state;
    const N = D.PAPER_SIZE || 5;
    if (issue == null) return [];
    const r = So.issueRange(issue);
    const items = s.news.filter((n) => n.day >= r.from && n.day <= r.to).sort((x, y) => y.heat - x.heat).slice(0, N);
    const rnd = U.seeded(issue * 7919 + 17);
    // Dân mạng bàn tán về một nghệ sĩ/nhóm của mình (chủ yếu nghệ sĩ đã ra mắt)
    const famous = [...s.artists.filter((a) => a.status === 'debuted' || (a.publicized && rnd() < 0.12)), ...(s.groups || []).filter((g) => g.status === 'debuted')];
    if (items.length < N && famous.length && D.BUZZ_NEWS && rnd() < 0.8) {
      const e = famous[Math.floor(rnd() * famous.length)];
      const buzz = G.Career.only(e, D.BUZZ_NEWS), [t, b] = buzz[Math.floor(rnd() * buzz.length)];
      const fill = (x) => x.replace(/\{name\}/g, G.Fans.name(e)).replace(/\{company\}/g, s.ceo.companyName);
      items.push({ id: `b${issue}`, day: issue, title: fill(t), body: fill(b), heat: Math.round(14 + rnd() * 10 + Math.min(20, e.fans / 5000)), tag: 'Dân mạng', ref: G.Fans.ref(e), filler: true });
    }
    const fillers = D.FILLER_NEWS.slice().sort(() => rnd() - 0.5).slice(0, Math.max(0, N - items.length));
    fillers.forEach(([t, b, tag], i) => items.push({ id: `f${issue}_${i}`, day: issue, title: t, body: b, heat: Math.round(8 + rnd() * 14), tag: tag || 'Toàn cảnh', filler: true }));
    return items.sort((a, b) => b.heat - a.heat).slice(0, N);
  };

  /* ---------- Bài đăng ---------- */
  /* Điền chỗ trống trong câu mẫu */
  So.fill = function (t, e, ctx) {
    const s = G.state;
    const ms = G.Fans.members(e);
    const m = ms.length ? U.pick(ms) : e;
    // Ngữ cảnh của bài (sự kiện, sản phẩm, món yêu thích…) điền trước để bài và bình luận nói cùng một chuyện
    if (ctx) Object.entries(ctx).forEach(([k, v]) => { if (v != null) t = t.split('{' + k + '}').join(String(v)); });
    return t
      .replace(/\{name\}/g, G.Fans.name(e))
      .replace(/\{fandom\}/g, e.fandom ? e.fandom.name : 'mọi người')
      .replace(/\{company\}/g, s ? s.ceo.companyName : 'công ty')
      .replace(/\{like\}/g, (m.likes && m.likes.length) ? U.pick(m.likes) : 'trà sữa')
      .replace(/\{hometown\}/g, m.hometown || 'quê nhà')
      .replace(/\{age\}/g, m.dob ? G.Artists.age(m) : '18')
      .replace(/\{forte\}/g, () => So.forte(m))
      .replace(/\{fans\}/g, () => G.Fans.fmt(e.fans || 0))
      .replace(/\{work\}/g, () => So.workLabel(G.Works.upcomingFor(e)[0]))
      .replace(/^(\s*)(\p{Ll})/u, (x, sp, c) => sp + c.toUpperCase()); // viết hoa đầu câu (vd. "mọi người…")
  };
  /* Thế mạnh: chỉ số kỹ năng cao nhất */
  So.forte = function (m) {
    if (!m || !m.stats) return 'năng khiếu biểu diễn';
    const actor = m.career === 'actor';
    const k = (actor ? ['acting', 'improv', 'visual'] : D.SKILL_KEYS.slice()).sort((x, y) => m.stats[y] - m.stats[x])[0];
    if (actor && k === 'visual') return 'gương mặt hợp ống kính';
    return D.FORTE[k] || 'năng khiếu biểu diễn';
  };
  /* Tên sản phẩm sắp ra mắt dùng trong bài nhá hàng */
  So.workLabel = function (w) {
    if (!w) return 'sản phẩm mới';
    if (w.kind === 'acting') return `${D.ACTING_TYPES[w.actType].name.toLowerCase()} "${w.film}"`;
    if (w.kind === 'show') return w.title.split(' – ')[0].toLowerCase();
    return w.title;
  };
  /* Mẫu bài của tài khoản công ty hợp với nghệ sĩ/nhóm này */
  /* Sản phẩm đang trong thời gian quảng bá: nhạc tuần đầu phát hành, phim đang chiếu */
  So.promoTarget = function (e) {
    const s = G.state;
    return s.works.find((w) => {
      if (!w.ref || w.ref.id !== e.id) return false;
      if (w.kind === 'album' && w.sales) return s.day < w.sales.start + D.PROMO_DAYS.album;
      if (w.kind === 'acting' && w.releasedDay != null) return s.day < w.releasedDay + (D.PROMO_DAYS[w.actType] || 14);
      return false;
    }) || null;
  };
  const promoKind = (w) => (!w ? null : w.kind === 'album' ? 'album' : w.actType === 'film' ? 'film' : 'drama');
  const RECENT = ['release', 'week1', 'film', 'show'];
  /* Mẫu bài của tài khoản công ty hợp với nghệ sĩ/nhóm này, kèm ngữ cảnh để điền */
  So.coTemplates = function (e, type) {
    const Mm = G.Memo;
    const grp = G.Fans.isGroup(e);
    const up = type === 'teaser' ? G.Works.upcomingFor(e)[0] : null;
    const pw = type === 'promo' ? So.promoTarget(e) : null;
    const job = Mm.last(e, 14, 'job');
    const rec = Mm.last(e, 21, RECENT);
    const bad = Mm.unapologized(e);
    return G.Career.only(e, D.CO_POST[type] || D.CO_POST.daily).filter((x) => {
      if (x.solo && grp) return false;
      if (x.grp && !grp) return false;
      if (x.kind && (!up || up.kind !== x.kind)) return false;
      if (x.promo && (!pw || promoKind(pw) !== x.promo)) return false;
      if (x.paid && !(pw && pw.sales && pw.sales.price)) return false;
      if (x.need === 'fandom' && !e.fandom) return false;
      if (x.need === 'recent' && !rec) return false;
      if (x.need === 'fans' && (e.fans || 0) < 1000) return false;
      if (x.need === 'job' && !job) return false;
      if (x.need === 'absent' && !(bad && (bad.t === 'absent' || bad.t === 'fired'))) return false;
      if (x.need === 'scandal' && !(bad && (bad.t === 'scandal' || bad.t === 'flop'))) return false;
      return true;
    }).map((x) => {
      const ctx = {};
      if (x.need === 'job' && job) Object.assign(ctx, { partner: job.partner, deal_l: (job.deal || '').charAt(0).toLowerCase() + (job.deal || '').slice(1) });
      if (x.need === 'recent' && rec) ctx.recent = rec.title;
      if ((x.need === 'absent' || x.need === 'scandal') && bad) { ctx.what = bad.what || 'lịch trình'; ctx.memoDay = bad.day; }
      if (pw) ctx.work = pw.kind === 'acting' ? `"${pw.film}"` : pw.title;
      return { x, ctx };
    });
  };
  /* Gợi ý một bài của công ty: { t: nội dung, k: chủ đề để chọn bình luận, ctx: ngữ cảnh } */
  So.suggestCo = function (e, type, not) {
    let pool = So.coTemplates(e, type);
    if (!pool.length) pool = So.coTemplates(e, 'daily');
    const ms = G.Fans.members(e);
    const m = ms.length ? U.pick(ms) : e;
    const base = { like: (m.likes && m.likes.length) ? U.pick(m.likes) : 'trà sữa', hometown: m.hometown || 'quê nhà', age: m.dob ? G.Artists.age(m) : null };
    const make = ({ x, ctx }) => { const c = Object.assign({}, base, ctx); return { t: So.fill(x.t, e, c).slice(0, 240), k: x.k, ctx: c }; };
    let opts = pool.map(make);
    if (not && opts.length > 1) opts = opts.filter((o) => o.t !== not);
    return U.pick(opts);
  };
  /* Bốc n câu khác nhau trong một kho */
  const pickN = (pool, n) => pool.slice().sort(() => Math.random() - 0.5).slice(0, n);
  So.suggest = (e, type) => So.fill(U.pick(So.texts(e, type)), e);
  /* Mẫu bài hợp nghề: diễn viên không đăng chuyện sân khấu, album */
  So.texts = (e, type) => G.Career.only(e, D.POST_TEXT[type] || D.POST_TEXT.daily).concat(e.career === 'actor' && D.ACTOR_POSTS[type] || []);

  So.canPost = function (e, type) {
    const s = G.state;
    if (So.postedToday(e)) return { ok: false, why: 'Hôm nay đã đăng bài rồi' };
    if (type === 'publicize') {
      if (G.Fans.isGroup(e)) return { ok: false, why: 'Chỉ dành cho thực tập sinh' };
      if (e.status === 'debuted' || e.publicized) return { ok: false, why: 'Đã công khai rồi' };
      return { ok: true };
    }
    if (!G.Fans.isGroup(e) && e.status !== 'debuted' && !e.publicized) return { ok: false, why: 'Cần công khai trước' };
    if (G.Fans.isGroup(e) && e.status !== 'debuted') return { ok: false, why: 'Nhóm chưa ra mắt' };
    if (type === 'teaser' && !G.Works.upcomingFor(e).length) return { ok: false, why: 'Chưa có sản phẩm sắp ra mắt' };
    if (type === 'promo' && !So.promoTarget(e)) return { ok: false, why: 'Chỉ khi nhạc mới ra tuần đầu hoặc phim đang chiếu' };
    if (type === 'apology' && !G.Memo.unapologized(e)) return { ok: false, why: 'Không có sự cố cần xin lỗi' };
    return { ok: true };
  };
  So.postedToday = (e) => G.state.posts.some((p) => p.ref.id === e.id && p.day === G.state.day);

  /* Đăng bài: tương tác mục tiêu tính lúc đăng, hiển thị tăng dần theo giờ */
  So.post = function (e, type, text, opts = {}) {
    const s = G.state;
    const chk = So.canPost(e, type);
    if (!chk.ok) return { ok: false, msg: chk.why };
    const name = G.Fans.name(e);
    if (type === 'publicize') {
      e.publicized = true;
      G.Artists.diary(e, 'Công ty đăng bài công khai mình trên Phở bò. Chính thức có tên tuổi rồi!');
      G.Memo.add(e, 'publicize');
      if (G.Family) G.Family.reveal(e);
      So.newsT('publicize', e, {}, { heat: 12 + e.stats.visual / 6, tag: 'Tân binh', ref: G.Fans.ref(e) });
    }
    const pt = D.POST_TYPES[type];
    const loyal = G.Fans.loyalty(e);
    const fanPower = e.fanCasual * 0.012 + e.fanCore * (0.18 + loyal / 300);
    const visual = G.Fans.members(e).reduce((t, m) => t + m.stats.visual, 0) / Math.max(1, G.Fans.members(e).length);
    // Người lạ rất ít khi bấm thích: lúc chưa nổi có thể 0 tương tác
    const stranger = U.chance(0.35 + visual / 300) ? U.ri(0, Math.round(visual / 25)) : 0;
    const likes = Math.max(0, Math.round((fanPower * U.rf(0.6, 1.25) + (type === 'publicize' ? stranger * 2 : stranger)) * pt.reach));
    const shares = Math.round(likes * U.rf(0.03, 0.09) * (e.fandom ? 1.5 : 1));
    const comments = Math.round(likes * U.rf(0.02, 0.06));
    const speed = e.fandom ? 2 + loyal / 25 : 1; // fandom mạnh thì tương tác lên nhanh
    // Bài do giám đốc đăng: tài khoản chính thức của công ty kể về nghệ sĩ. Bài tự đăng: tài khoản riêng của nghệ sĩ
    const by = opts.auto ? 'self' : 'co';
    let body = (text || '').trim().slice(0, 240), k = null, ctx = null;
    if (by === 'co') {
      if (!body) { const sg = So.suggestCo(e, type); body = sg.t; k = sg.k; ctx = sg.ctx; }
      else if (opts.key && opts.keyText && body === opts.keyText.trim()) { k = opts.key; ctx = opts.ctx || null; }
    } else if (!body) body = So.suggest(e, type);
    const p = {
      id: U.uid('p'), ref: G.Fans.ref(e), by, k, ctx, type, text: body,
      day: s.day, minute: s.minute, target: { likes, shares, comments }, speed, cmts: [],
    };
    // Bài hé lộ và quảng bá album dùng luôn ảnh bìa đã chụp
    const cover = type === 'teaser' ? G.Works.upcomingFor(e)[0] : type === 'promo' ? So.promoTarget(e) : null;
    if (cover && cover.photo) p.photo = cover.photo;
    p.cmts = G.Comments.build(e, p, 4);
    // Nghệ sĩ công ty khác có tài khoản riêng ghé bình luận
    const peer = G.Rivals && comments > 0 ? G.Rivals.peerComment(e) : null;
    if (peer) p.cmts.unshift(peer);
    if (opts.auto) { p.auto = true; if (U.chance(0.4)) G.Comments.autoReply(p); }
    s.posts.unshift(p);
    if (s.posts.length > 120) s.posts.length = 120;
    G.Fans.gain(e, likes * 0.04 + shares * 0.4, 0.05);
    G.Fans.markActive(e);
    G.Fans.members(e).forEach((m) => { m.mood = U.clamp(m.mood + (likes > 0 ? 3 : -1), 0, 100); });
    if (e.fandom) e.fandom.loyalty = U.clamp(e.fandom.loyalty + 0.6, 0, 100);
    const effect = So.consequence(e, type, p);
    if (likes > 50000) { G.Memo.add(e, 'viral'); So.newsT('viral', e, { likes: G.Fans.fmt(likes) }, { heat: 50 + Math.min(40, likes / 10000), tag: 'Mạng xã hội', ref: p.ref }); }
    G.autosave();
    return { ok: true, post: p, effect, msg: type === 'publicize' ? `${name} đã chính thức được công khai!` : 'Đã đăng bài.' };
  };

  /* Hệ quả của bài đăng: quảng bá đẩy doanh số/khán giả, xin lỗi làm dịu dư luận */
  So.consequence = function (e, type, p) {
    const s = G.state;
    const reach = p.target.likes + p.target.shares * 5;
    if (type === 'promo') {
      const w = So.promoTarget(e);
      if (!w) return null;
      w.promoN = (w.promoN || 0) + 1;
      G.Memo.add(e, 'promo', { title: w.film || w.name || w.title });
      if (w.kind === 'album') {
        const boost = D.PROMO_ALBUM_BOOST[w.promoN - 1] || 0;
        const wk = w.sales && w.sales.plan[0];
        if (!boost || !wk || w.sales.weeks.length) return '📣 Fan đã quen với bài quảng bá, lần này không tác động thêm tới doanh số.';
        const extra = Math.min(0.12, reach / 400000);
        wk.copies = Math.round(wk.copies * (1 + boost + extra));
        wk.streams = Math.round(wk.streams * (1 + boost + extra));
        return `📣 Doanh số tuần đầu của ${w.title} dự kiến tăng khoảng ${Math.round((boost + extra) * 100)}%.`;
      }
      const t = D.ACTING_TYPES[w.actType];
      const mult = [0.06, 0.04, 0.02][w.promoN - 1] || 0.01;
      const g = G.Fans.gain(e, t.fans * mult + reach * 0.01, 0.1);
      if (w.promoN === 2 && w.actType === 'film') So.newsT('promoFilm', e, { title: w.film }, { heat: 34, tag: 'Điện ảnh', ref: G.Fans.ref(e) });
      return `📣 Thêm khán giả biết tới "${w.film}": +${g.toLocaleString('vi-VN')} fan.`;
    }
    if (type === 'apology') {
      const bad = G.Memo.unapologized(e);
      if (!bad) return null;
      bad.done = true;
      const late = s.day - bad.day;
      const cut = Math.min(e.anti || 0, Math.round((e.anti || 0) * (late <= 3 ? 0.12 : 0.06) + 5));
      G.Fans.add(e, 0, 0, -cut);
      G.Memo.add(e, 'apology');
      So.newsT('apology', e, {}, { heat: 30, tag: 'Hậu trường', ref: G.Fans.ref(e) });
      return `🙏 Lời xin lỗi được ghi nhận${late <= 3 ? ' (kịp thời nên hiệu quả hơn)' : ''}: bớt ${cut.toLocaleString('vi-VN')} antifan.`;
    }
    return null;
  };

  /* Tương tác hiện tại của bài (tăng dần trong ~6–12 giờ trong game) */
  So.live = function (p) {
    const s = G.state;
    const mins = (s.day - p.day) * 900 + (s.minute - p.minute);
    const k = U.clamp((mins / 60) * p.speed / 8, 0, 1);
    const ease = 1 - (1 - k) ** 2;
    const f = (v) => Math.floor(v * ease);
    return { likes: f(p.target.likes), shares: f(p.target.shares), comments: f(p.target.comments), k };
  };
})();
