/* Bình luận Phở bò: chọn bình luận hợp nội dung bài, fan trả lời nhau,
   và cho giám đốc trả lời bình luận dưới bài của nghệ sĩ/nhóm mình.
   Bình luận lưu dạng { id, h, t, r: [trả lời], ... } (bài cũ có thể còn dạng chuỗi). */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;
  const F = () => G.Fans;
  const A = () => G.Artists;

  const Cm = (G.Comments = {});
  const REPLY_DAILY = 6; // mỗi tài khoản trả lời tối đa 6 bình luận/ngày

  /* Tên tài khoản cố định theo nội dung (giữ đúng tên với bình luận cũ dạng chuỗi) */
  Cm.handleFor = function (text) {
    let h = 7;
    for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
    return `${D.FAN_HANDLES[h % D.FAN_HANDLES.length]}${h % 3 ? (h >>> 5) % 9000 + 100 : ''}`;
  };
  Cm.randomHandle = () => `${U.pick(D.FAN_HANDLES)}${U.chance(0.65) ? U.ri(100, 9999) : ''}`;
  Cm.make = (t, h, extra) => Object.assign({ id: U.uid('c'), h: h || Cm.handleFor(t), t, r: [] }, extra || {});

  /* Chuyển bình luận cũ dạng chuỗi sang dạng đối tượng */
  Cm.norm = function (p) {
    if (!p || !Array.isArray(p.cmts)) return [];
    p.cmts = p.cmts.map((c) => (typeof c === 'string' ? Cm.make(c) : c));
    p.cmts.forEach((c) => { if (!c.id) c.id = U.uid('c'); if (!c.r) c.r = []; });
    return p.cmts;
  };

  /* Dò chủ đề bài viết theo từ khóa (so khớp nguyên từ, không dấu câu) */
  Cm.topics = function (text) {
    let low = ' ' + String(text || '').toLowerCase() + ' ';
    D.CMT_STOP.forEach((w) => { low = low.split(w).join(' '); });
    const words = ' ' + low.split(/[^\p{L}\p{N}😂🤣]+/u).filter(Boolean).join(' ') + ' ';
    return D.CMT_TOPICS.filter((tp) => tp.kw.some((k) => words.includes(' ' + k + ' '))).map((tp) => tp.key);
  };
  const topicPool = (key) => (D.CMT_TOPICS.find((x) => x.key === key) || { cmts: [] }).cmts;

  /* Tạo bộ bình luận cho một bài. e: chủ bài (nghệ sĩ/nhóm/nghệ sĩ công ty khác) */
  Cm.build = function (e, p, n) {
    const C = D.COMMENTS;
    const likes = p.target ? p.target.likes : 0;
    const total = p.target ? p.target.comments : n;
    n = Math.min(n == null ? 4 : n, total);
    if (n <= 0) return [];
    let topics = Cm.topics(p.text);
    if (p.type === 'publicize') topics = topics.filter((k) => k !== 'release' && k !== 'practice');
    const pop = likes > 2000 ? C.high : likes > 80 ? C.mid : C.low;
    const texts = [];
    const add = (pool) => { const cands = pool.filter((x) => !texts.includes(x)); if (cands.length) texts.push(U.pick(cands)); };
    // 1–2 bình luận đúng chủ đề nội dung, 1 bình luận theo loại bài, còn lại theo độ nổi tiếng
    if (topics.length) {
      add(topicPool(U.pick(topics.slice(0, 2))));
      if (n >= 3 && U.chance(0.7)) add(topicPool(U.pick(topics.slice(0, 3))));
    }
    if (texts.length < n && C[p.type] && U.chance(topics.length ? 0.55 : 0.85)) add(C[p.type]);
    while (texts.length < n) { const before = texts.length; add(pop); if (texts.length === before) break; }
    const out = U.shuffle(texts.slice(0, n)).map((t) => Cm.make(G.Social.fill(t, e)));
    // Antifan chen vào khi anti đông
    if (total > 5 && (e.anti || 0) > (e.fans || 0) * 0.08) out.push(Cm.make(G.Social.fill(U.pick(C.anti), e), null, { anti: true }));
    Cm.threads(e, out);
    return out;
  };

  /* Fan trả lời nhau: đồng tình, hoặc fandom vào bênh khi có antifan */
  Cm.threads = function (e, list) {
    list.forEach((c) => {
      if (c.peer) return;
      if (c.anti || c.atk) {
        const strong = e.fandom && e.fandom.loyalty > 40;
        if (U.chance(strong ? 0.75 : 0.4)) c.r.push({ h: e.fandom ? `${e.fandom.name.toLowerCase().replace(/\s+/g, '_')}_${U.ri(10, 999)}` : Cm.randomHandle(), t: G.Social.fill(U.pick(D.THREAD_DEFEND), e), def: true });
        else if (U.chance(0.25)) c.r.push({ h: Cm.randomHandle(), t: U.pick(D.THREAD_ANTI_PILE), atk: true });
      } else if (U.chance(0.2)) {
        c.r.push({ h: Cm.randomHandle(), t: U.pick(D.THREAD_AGREE) });
      }
    });
  };

  /* ---------------- Trả lời bình luận ---------------- */
  Cm.owner = (p) => (p && (p.ref.type === 'artist' || p.ref.type === 'group') ? F().entity(p.ref) : null);
  Cm.repliesToday = function (e) {
    const s = G.state;
    s.replyLog = s.replyLog && s.replyLog.day === s.day ? s.replyLog : { day: s.day, n: {} };
    return s.replyLog.n[e.id] || 0;
  };
  Cm.canReply = function (p, c) {
    const e = Cm.owner(p);
    if (!e) return { ok: false, why: 'Chỉ trả lời được dưới bài của nghệ sĩ công ty mình' };
    if (!c || typeof c === 'string') return { ok: true, e };
    if (c.replied) return { ok: false, why: 'Đã trả lời bình luận này rồi' };
    if (F().members(e).every((m) => m.hospital)) return { ok: false, why: 'Nghệ sĩ đang nằm viện' };
    if (Cm.repliesToday(e) >= REPLY_DAILY) return { ok: false, why: `Hôm nay ${F().name(e)} đã trả lời ${REPLY_DAILY} bình luận, để mai nha` };
    return { ok: true, e };
  };
  Cm.isAnti = (c) => !!(c && (c.anti || c.atk));
  Cm.tones = (c) => (Cm.isAnti(c) ? D.REPLY_ANTI_KEYS : D.REPLY_TONE_KEYS);
  Cm.suggest = function (p, c, tone) {
    const e = Cm.owner(p);
    const T = D.REPLY_TONES[tone];
    let pool = T.lines;
    if (tone === 'warm') { const tp = Cm.topics(p.text).find((k) => D.REPLY_TOPIC[k]); if (tp && U.chance(0.6)) pool = D.REPLY_TOPIC[tp]; }
    return G.Social.fill(U.pick(pool), e).replace(/\{fan\}/g, c.h.replace(/\s*✔$/, ''));
  };
  /* Tỷ lệ thành công của từng kiểu trả lời (để hiện cho người chơi) */
  Cm.chance = function (p, c, tone) {
    const e = Cm.owner(p);
    if (!e) return 0;
    const ms = F().members(e);
    const imp = ms.reduce((t, m) => t + m.stats.improv, 0) / Math.max(1, ms.length);
    const loyal = F().loyalty(e);
    if (tone === 'playful') return U.clamp(0.45 + imp / 160, 0.3, 0.95);
    if (tone === 'graceful') return U.clamp(0.4 + imp / 180 + (e.fandom ? 0.08 : 0), 0.25, 0.92);
    if (tone === 'sharp') return U.clamp(0.15 + imp / 320 + loyal / 400, 0.1, 0.6);
    return 1;
  };

  /* Giám đốc trả lời thay nghệ sĩ: hiệu ứng fan/danh tiếng tùy kiểu trả lời */
  Cm.reply = function (p, cIndex, tone, text) {
    const s = G.state;
    Cm.norm(p);
    const c = p.cmts[cIndex];
    const chk = Cm.canReply(p, c);
    if (!chk.ok) return { ok: false, msg: chk.why };
    const e = chk.e;
    const ms = F().members(e);
    const name = F().name(e);
    const T = D.REPLY_TONES[tone];
    if (!T) return { ok: false, msg: 'Chưa chọn cách trả lời' };
    const reply = (String(text || '').trim().slice(0, 140)) || Cm.suggest(p, c, tone);
    const replyNo = Cm.repliesToday(e);
    s.replyLog.n[e.id] = replyNo + 1;
    const fade = replyNo >= 3 ? 0.5 : 1; // trả lời quá nhiều trong ngày thì hiệu quả giảm
    c.replied = true;
    c.r.push({ h: `${name} ✔`, t: reply, owner: true, tone });
    const lines = [];
    const reach = Math.min(600, 4 + (p.target ? p.target.likes : 0) * 0.004) * fade;
    const fillFan = (t) => G.Social.fill(t, e).replace(/\{fan\}/g, c.h);
    let good = true;
    if (c.peer) {
      // Trả lời nghệ sĩ công ty khác: hai bên thân thêm
      const r = c.rid && G.Rivals ? G.Rivals.artist(c.rid) : null;
      if (r) ms.forEach((m) => A().addCloseness(m, r.id, U.ri(6, 14)));
      const g = F().gain(e, reach * 0.8, 0.1);
      c.r.push({ h: c.h, t: U.pick(['Haha dễ thương ghê, hẹn gặp ở đài nha', 'Rảnh đi ăn với mình nha', 'Cố lên nha, mình ủng hộ đó', 'Lần sau diễn chung nha']), peer: true });
      lines.push(`🤝 Thân thiết hơn với ${c.h.replace(/\s*✔$/, '')}`, `💗 +${g} fan nhờ màn tương tác dễ thương`);
    } else if (!Cm.isAnti(c)) {
      const ok = tone === 'playful' ? U.chance(Cm.chance(p, c, tone)) : true;
      good = ok;
      if (ok) {
        const mult = tone === 'playful' ? 1.5 : tone === 'sincere' ? 1.1 : 1;
        const g = F().gain(e, reach * mult, tone === 'sincere' ? 0.35 : 0.22);
        if (e.fandom) e.fandom.loyalty = U.clamp(e.fandom.loyalty + (tone === 'sincere' ? 0.7 : 0.3) * fade, 0, 100);
        ms.forEach((m) => { m.mood = U.clamp(m.mood + 1, 0, 100); });
        c.r.push({ h: c.h, t: fillFan(U.pick(D.FAN_REACT)) });
        if (U.chance(0.35)) c.r.push({ h: Cm.randomHandle(), t: U.pick(['Ghen tị ghê, rep mình nữa đi 🥺', 'Ủa sao không rep mình', 'Bình luận này được rep, đi chùa linh ghê', 'Mình cũng muốn được trả lời quá']) });
        lines.push(tone === 'playful' ? `😆 Trả lời duyên dáng, fan thích thú: +${g} fan` : tone === 'sincere' ? `🤍 Lời tâm sự chạm tới fan: +${g} fan${e.fandom ? ', fandom gắn bó hơn' : ''}` : `💛 Fan vui vì được trả lời: +${g} fan`);
      } else {
        c.r.push({ h: c.h, t: U.pick(['Ủa câu này là sao ta 😅', 'Đùa hơi khó hiểu nha', 'Mình không hiểu lắm nhưng vẫn thương', 'Hơi quê giùm luôn 🤭']) });
        lines.push('😅 Câu đùa không "trúng" lắm, fan hơi ngơ ngác. Ứng biến cao hơn sẽ duyên hơn.');
      }
    } else if (tone === 'graceful') {
      const ok = U.chance(Cm.chance(p, c, tone));
      good = ok;
      if (ok) {
        const g = F().gain(e, reach * 1.4, 0.15);
        F().add(e, 0, 0, -Math.min(e.anti || 0, Math.round(5 + (e.anti || 0) * 0.02)));
        ms.forEach((m) => { m.reputation = U.clamp(m.reputation + 1, 0, 100); });
        c.r.push({ h: U.chance(0.4) ? c.h : Cm.randomHandle(), t: fillFan(U.pick(D.FAN_REACT_ANTI_GOOD)) });
        lines.push(`🌿 Cách trả lời tinh tế được khen: +${g} fan, bớt antifan, danh tiếng +1`);
      } else {
        F().add(e, 0, 0, U.ri(2, 6));
        c.r.push({ h: c.h, t: U.pick(D.FAN_REACT_ANTI_FAIL) });
        lines.push('😕 Người kia vẫn không phục. Không sao, ít nhất không thành chuyện lớn.');
      }
    } else if (tone === 'sharp') {
      const ok = U.chance(Cm.chance(p, c, tone));
      good = ok;
      if (ok) {
        F().add(e, 0, Math.round(reach * 0.2), U.ri(3, 10));
        if (e.fandom) e.fandom.loyalty = U.clamp(e.fandom.loyalty + 1, 0, 100);
        c.r.push({ h: Cm.randomHandle(), t: fillFan(U.pick(D.FAN_REACT_SHARP_GOOD)) });
        lines.push('🔥 Fan cứng hả hê vì thần tượng có chính kiến, nhưng antifan cũng tăng chút.');
      } else {
        F().add(e, -Math.round((e.fanCasual || 0) * 0.01), 0, U.ri(8, 25));
        ms.forEach((m) => { m.reputation = U.clamp(m.reputation - 2, 0, 100); });
        c.r.push({ h: Cm.randomHandle(), t: fillFan(U.pick(D.FAN_REACT_SHARP_BAD)) });
        lines.push('💢 Câu trả lời bị cho là "thái độ": danh tiếng −2, fan qua đường bỏ đi.');
        if (G.Drama && U.chance(0.35)) { const sc = G.Drama.scandal(e, 'slip'); if (sc) lines.push('🚨 Ảnh chụp màn hình lan khắp nơi, thành lùm xùm luôn rồi!'); }
      }
    }
    p.target.comments += 1 + c.r.length;
    G.Fans.markActive(e);
    G.autosave();
    return { ok: true, good, msg: lines[0] || 'Đã trả lời.', lines, comment: c, reply };
  };

  /* Nghệ sĩ có tài khoản riêng đôi khi tự trả lời bình luận dưới bài tự đăng */
  Cm.autoReply = function (p) {
    const e = Cm.owner(p);
    if (!e || !p.cmts || !p.cmts.length) return;
    Cm.norm(p);
    const c = p.cmts.find((x) => !Cm.isAnti(x) && !x.peer && !x.replied);
    if (!c) return;
    c.replied = true;
    c.r.push({ h: `${F().name(e)} ✔`, t: Cm.suggest(p, c, 'warm'), owner: true, tone: 'warm' });
    c.r.push({ h: c.h, t: G.Social.fill(U.pick(D.FAN_REACT), e) });
  };
})();
