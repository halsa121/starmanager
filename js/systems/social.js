/* Mạng xã hội Phở bò + Báo sáng (tin tức nóng xếp đầu) */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;

  const So = (G.Social = {});

  /* ---------- Tin tức ---------- */
  So.news = function ({ title, body = '', heat = 20, tag = 'Giải trí', ref = null, day }) {
    const s = G.state;
    if (!s) return;
    s.news.unshift({ id: U.uid('n'), day: day ?? s.day, title, body, heat: Math.round(U.clamp(heat, 0, 100)), tag, ref });
    if (s.news.length > D.NEWS_KEEP) s.news.length = D.NEWS_KEEP;
  };

  /* Số báo của một ngày: tin hôm qua + sáng nay, nóng nhất lên đầu, thêm tin nền cho đủ */
  So.paper = function (day = G.state.day) {
    const s = G.state;
    const items = s.news.filter((n) => n.day === day || n.day === day - 1).slice();
    const rnd = U.seeded(day * 7919 + 17);
    const fillers = D.FILLER_NEWS.slice().sort(() => rnd() - 0.5).slice(0, Math.max(2, 5 - items.length));
    fillers.forEach(([t, b], i) => items.push({ id: `f${day}_${i}`, day, title: t, body: b, heat: Math.round(8 + rnd() * 14), tag: 'Toàn cảnh', filler: true }));
    return items.sort((a, b) => b.heat - a.heat);
  };

  /* ---------- Bài đăng ---------- */
  const COMMENTS = {
    low: ['Ai đây ta? Nhìn dễ thương ghê', 'Mới thấy lần đầu luôn', 'Cố lên nha bạn ơi', 'Công ty mới hả?'],
    mid: ['Đáng yêu quá trời ơi!!', 'Ngày nào cũng chờ bài mới', 'Đẹp như tranh vẽ', 'Mong sản phẩm mới quá', 'Thả tim liền tay'],
    high: ['Cả thế giới phải biết đến bạn ấy!', 'Fan cứng điểm danh!!!', 'Comeback nhanh lên nhaaa', 'Visual này là của quốc gia rồi', 'Lên xu hướng chưa mọi người?'],
    anti: ['Cũng bình thường thôi mà', 'Lại PR à?', 'Hát live được không đã'],
  };
  const TEXT = {
    publicize: (n) => `Xin chào mọi người! Mình là ${n}, thực tập sinh mới của công ty. Mong được mọi người yêu thương 🌱`,
    daily: (n) => U.pick([`Hôm nay tập xong mệt mà vui 💪`, `Ăn trưa cùng mọi người nè 🍜`, `Trời đẹp quá, chụp vài tấm ☀️`, `Tối nay ngủ sớm để mai tập tiếp 🌙`, `Cảm ơn ly trà sữa của ai đó gửi tới 🧋`]),
    teaser: (n) => U.pick([`Sắp có điều bất ngờ... 👀`, `Đếm ngược bắt đầu ⏳`, `Mọi người đoán thử xem đây là gì nào? 🎬`]),
    thanks: (n) => U.pick([`Cảm ơn tất cả vì đã luôn bên cạnh ${n} 💌`, `Nhờ có mọi người nên mới có ngày hôm nay. Yêu nhiều! 💖`]),
  };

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
  So.post = function (e, type, text) {
    const s = G.state;
    const chk = So.canPost(e, type);
    if (!chk.ok) return { ok: false, msg: chk.why };
    const name = G.Fans.name(e);
    if (type === 'publicize') {
      e.publicized = true;
      G.Artists.diary(e, 'Công ty đăng bài công khai mình trên Phở bò. Chính thức có tên tuổi rồi!');
      So.news({ title: `${s.ceo.companyName} công khai thực tập sinh ${name}`, body: `Gương mặt mới ${G.Artists.age(e)} tuổi đến từ ${e.hometown}.`, heat: 12 + e.stats.visual / 6, tag: 'Tân binh', ref: G.Fans.ref(e) });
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
    const p = {
      id: U.uid('p'), ref: G.Fans.ref(e), type, text: (text || '').trim().slice(0, 140) || TEXT[type](name),
      day: s.day, minute: s.minute, target: { likes, shares, comments }, speed, cmts: [],
    };
    const pool = likes > 2000 ? COMMENTS.high : likes > 80 ? COMMENTS.mid : COMMENTS.low;
    for (let i = 0; i < Math.min(3, comments); i++) p.cmts.push(U.pick(pool));
    if (comments > 5 && e.anti > e.fans * 0.08) p.cmts.push(U.pick(COMMENTS.anti));
    s.posts.unshift(p);
    if (s.posts.length > 60) s.posts.length = 60;
    G.Fans.gain(e, likes * 0.04 + shares * 0.4, 0.05);
    G.Fans.markActive(e);
    G.Fans.members(e).forEach((m) => { m.mood = U.clamp(m.mood + (likes > 0 ? 3 : -1), 0, 100); });
    if (e.fandom) e.fandom.loyalty = U.clamp(e.fandom.loyalty + 0.6, 0, 100);
    if (likes > 50000) So.news({ title: `Bài đăng của ${name} gây bão Phở bò`, body: `Hơn ${G.Fans.fmt(likes)} lượt thích chỉ sau vài giờ.`, heat: 50 + Math.min(40, likes / 10000), tag: 'Mạng xã hội', ref: p.ref });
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
