/* Mạng xã hội Phở bò + Báo sáng (tin tức nóng xếp đầu) */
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
    const pool = D.NEWS_T && D.NEWS_T[key];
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

  /* Số báo của một ngày: tin hôm qua + sáng nay, nóng nhất lên đầu, thêm tin nền cho đủ */
  So.paper = function (day = G.state.day) {
    const s = G.state;
    const N = D.PAPER_SIZE || 5;
    const items = s.news.filter((n) => n.day === day || n.day === day - 1).sort((x, y) => y.heat - x.heat).slice(0, N);
    const rnd = U.seeded(day * 7919 + 17);
    // Dân mạng bàn tán về một nghệ sĩ/nhóm của mình (ngẫu nhiên theo ngày, khoảng 2/3 số báo)
    // Chủ yếu là nghệ sĩ đã ra mắt; thực tập sinh đã công khai rất hiếm khi được nhắc tới
    const famous = [...s.artists.filter((a) => a.status === 'debuted' || (a.publicized && rnd() < 0.12)), ...(s.groups || []).filter((g) => g.status === 'debuted')];
    if (items.length < N && famous.length && D.BUZZ_NEWS && rnd() < 0.65) {
      const e = famous[Math.floor(rnd() * famous.length)];
      const [t, b] = D.BUZZ_NEWS[Math.floor(rnd() * D.BUZZ_NEWS.length)];
      const fill = (x) => x.replace(/\{name\}/g, G.Fans.name(e)).replace(/\{company\}/g, s.ceo.companyName);
      items.push({ id: `b${day}`, day, title: fill(t), body: fill(b), heat: Math.round(14 + rnd() * 10 + Math.min(20, e.fans / 5000)), tag: 'Dân mạng', ref: G.Fans.ref(e), filler: true });
    }
    // Tin nền cho đủ số trang
    const fillers = D.FILLER_NEWS.slice().sort(() => rnd() - 0.5).slice(0, Math.max(0, N - items.length));
    fillers.forEach(([t, b, tag], i) => items.push({ id: `f${day}_${i}`, day, title: t, body: b, heat: Math.round(8 + rnd() * 14), tag: tag || 'Toàn cảnh', filler: true }));
    return items.sort((a, b) => b.heat - a.heat).slice(0, N);
  };

  /* ---------- Bài đăng ---------- */
  /* Điền chỗ trống trong câu mẫu */
  So.fill = function (t, e) {
    const s = G.state;
    const ms = G.Fans.members(e);
    const m = ms.length ? U.pick(ms) : e;
    return t
      .replace(/\{name\}/g, G.Fans.name(e))
      .replace(/\{fandom\}/g, e.fandom ? e.fandom.name : 'mọi người')
      .replace(/\{company\}/g, s ? s.ceo.companyName : 'công ty')
      .replace(/\{like\}/g, (m.likes && m.likes.length) ? U.pick(m.likes) : 'trà sữa')
      .replace(/\{hometown\}/g, m.hometown || 'quê nhà')
      .replace(/\{age\}/g, m.dob ? G.Artists.age(m) : '18')
      .replace(/\{forte\}/g, () => So.forte(m))
      .replace(/\{fans\}/g, () => G.Fans.fmt(e.fans || 0))
      .replace(/\{work\}/g, () => So.workLabel(G.Works.upcomingFor(e)[0]));
  };
  /* Thế mạnh: chỉ số kỹ năng cao nhất */
  So.forte = function (m) {
    if (!m || !m.stats) return 'năng khiếu biểu diễn';
    const k = D.SKILL_KEYS.slice().sort((x, y) => m.stats[y] - m.stats[x])[0];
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
  So.coTemplates = function (e, type) {
    const s = G.state;
    const grp = G.Fans.isGroup(e);
    const up = type === 'teaser' ? G.Works.upcomingFor(e)[0] : null;
    const recent = s.works.some((w) => w.ref && w.ref.id === e.id && w.status === 'done' && ['album', 'show', 'acting'].includes(w.kind) && (w.end || 0) >= s.day - 21);
    return (D.CO_POST[type] || D.CO_POST.daily).filter((x) => {
      if (x.solo && grp) return false;
      if (x.grp && !grp) return false;
      if (x.kind && (!up || up.kind !== x.kind)) return false;
      if (x.need === 'fandom' && !e.fandom) return false;
      if (x.need === 'recent' && !recent) return false;
      if (x.need === 'fans' && (e.fans || 0) < 1000) return false;
      return true;
    });
  };
  /* Gợi ý một bài của công ty: { t: nội dung, k: chủ đề để chọn bình luận } */
  So.suggestCo = function (e, type, not) {
    let pool = So.coTemplates(e, type);
    if (!pool.length) pool = So.coTemplates(e, 'daily');
    if (not && pool.length > 1) pool = pool.filter((x) => So.fill(x.t, e) !== not);
    const x = U.pick(pool);
    return { t: So.fill(x.t, e).slice(0, 180), k: x.k };
  };
  /* Bốc n câu khác nhau trong một kho */
  const pickN = (pool, n) => pool.slice().sort(() => Math.random() - 0.5).slice(0, n);
  So.suggest = (e, type) => So.fill(U.pick(D.POST_TEXT[type] || D.POST_TEXT.daily), e);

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
    let body = (text || '').trim().slice(0, 180), k = null;
    if (by === 'co') {
      if (!body) { const sg = So.suggestCo(e, type); body = sg.t; k = sg.k; }
      else if (opts.key && opts.keyText && body === opts.keyText.trim()) k = opts.key;
    } else if (!body) body = So.suggest(e, type);
    const p = {
      id: U.uid('p'), ref: G.Fans.ref(e), by, k, type, text: body,
      day: s.day, minute: s.minute, target: { likes, shares, comments }, speed, cmts: [],
    };
    p.cmts = G.Comments.build(e, p, 4);
    // Nghệ sĩ công ty khác có tài khoản riêng ghé bình luận
    const peer = G.Rivals && comments > 0 ? G.Rivals.peerComment(e) : null;
    if (peer) p.cmts.unshift(peer);
    if (opts.auto) { p.auto = true; if (U.chance(0.4)) G.Comments.autoReply(p); }
    s.posts.unshift(p);
    if (s.posts.length > 80) s.posts.length = 80;
    G.Fans.gain(e, likes * 0.04 + shares * 0.4, 0.05);
    G.Fans.markActive(e);
    G.Fans.members(e).forEach((m) => { m.mood = U.clamp(m.mood + (likes > 0 ? 3 : -1), 0, 100); });
    if (e.fandom) e.fandom.loyalty = U.clamp(e.fandom.loyalty + 0.6, 0, 100);
    if (likes > 50000) So.newsT('viral', e, { likes: G.Fans.fmt(likes) }, { heat: 50 + Math.min(40, likes / 10000), tag: 'Mạng xã hội', ref: p.ref });
    G.autosave();
    return { ok: true, post: p, msg: type === 'publicize' ? `${name} đã chính thức được công khai!` : 'Đã đăng bài.' };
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
