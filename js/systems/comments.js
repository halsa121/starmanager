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

  /* Đoán kiểu bình luận (cho bình luận cũ / bình luận theo từ khóa) để chọn câu trả lời khớp */
  Cm.intent = function (text) {
    const x = String(text || '').toLowerCase();
    if (/^(ai đây|mới thấy|lần đầu)|chào|điểm danh|fan đầu tiên|làm quen|đánh dấu ngày/.test(x)) return 'greet';
    if (/\?|ở đâu|bao giờ|khi nào|mấy giờ|là gì|vậy admin/.test(x)) return 'ask';
    if (/đăng (thêm|nữa|video|bản)|livestream|cho (nghe|xem|xin)|hé thêm|nhá hàng thêm|cover thêm/.test(x)) return 'request';
    if (/nhớ (ăn|ngủ|mặc|uống|giữ|mang|gọi)|giữ (sức|ấm|giọng|gìn)|uống (nước|đủ|ít)|vừa sức|nghỉ ngơi|ăn uống|đừng (tập|thức|uống|ăn kiêng)|giãn cơ|ngủ sớm/.test(x)) return 'care';
    if (/cố lên|ủng hộ|đồng hành|tiến lên|sẽ thành công/.test(x)) return 'cheer';
    if (/😂|🤣|😆|haha|chừa cho|ké|bị la|tăng lương/.test(x)) return 'joke';
    if (/!!!|stream|số một|đỉnh|lightstick|đâu hết rồi|mãi |fan cứng|cháy/.test(x)) return 'hype';
    return 'praise';
  };

  /* Bài của tài khoản công ty theo mẫu: bình luận lấy đúng kho của chủ đề bài, kèm vài câu chung theo độ nổi tiếng */
  function buildKeyed(e, p, n) {
    const pool = D.CO_CMT[p.k];
    const likes = p.target ? p.target.likes : 0;
    const pop = D.CO_CMT_POP[likes > 2000 ? 'high' : likes > 80 ? 'mid' : 'low'];
    const used = new Set();
    const out = [];
    const take = (src, k) => {
      const intents = U.shuffle(Object.keys(src).filter((i) => src[i].some((x) => !used.has(x))));
      // ưu tiên kiểu bình luận chưa có để bộ bình luận đa dạng
      const fresh = intents.filter((i) => !out.some((c) => c.i === i));
      const i = (fresh.length ? fresh : intents)[0];
      if (!i) return false;
      const t = U.pick(G.Career.only(e, src[i].filter((x) => !used.has(x))));
      used.add(t);
      out.push(Cm.make(G.Social.fill(t, e, p.ctx), null, { i, k }));
      return true;
    };
    const nKey = Math.max(1, Math.round(n * 0.75));
    for (let j = 0; j < nKey; j++) if (!take(pool, p.k)) break;
    while (out.length < n) { if (!take(pop, 'pop') && !take(pool, p.k)) break; }
    return U.shuffle(out);
  }

  /* Tạo bộ bình luận, thêm một bình luận nhắc lại sự kiện gần đây của nghệ sĩ (hệ quả của việc trước đó) */
  Cm.build = function (e, p, n) {
    const out = buildBase(e, p, n);
    if (out.length && G.Memo && p.type !== 'apology' && p.type !== 'publicize' && U.chance(0.6)) {
      // Bài quảng bá / nhá hàng: chỉ nhắc chuyện vui; bài đời thường, cảm ơn: nhắc mọi chuyện gần đây
      const ec = G.Memo.echo(e, p.type === 'promo' || p.type === 'teaser' ? ['debut', 'job', 'release', 'week1', 'film', 'show', 'tour', 'viral'] : null);
      if (ec) {
        const c = Cm.make(G.Social.fill(ec.t, e, G.Memo.vars(ec.m)), null, { i: ec.i, k: 'echo_' + ec.m.t });
        out.splice(Math.min(out.length, U.ri(0, 2)), 0, c);
      }
    }
    return out;
  };
  function buildBase(e, p, n) {
    const C = D.COMMENTS;
    const likes = p.target ? p.target.likes : 0;
    const total = p.target ? p.target.comments : n;
    n = Math.min(n == null ? 4 : n, total);
    if (n <= 0) return [];
    if (p.k && D.CO_CMT[p.k]) {
      const out = buildKeyed(e, p, n);
      if (total > 5 && (e.anti || 0) > (e.fans || 0) * 0.08) out.push(Cm.make(G.Social.fill(U.pick(G.Career.only(e, C.anti)), e), null, { anti: true }));
      Cm.threads(e, out);
      return out;
    }
    let topics = Cm.topics(p.text);
    if (p.type === 'publicize') topics = topics.filter((k) => k !== 'release' && k !== 'practice');
    const pop = likes > 2000 ? C.high : likes > 80 ? C.mid : C.low;
    const texts = [];
    const add = (pool) => { const cands = G.Career.only(e, pool.filter((x) => !texts.includes(x))); if (cands.length) texts.push(U.pick(cands)); };
    // 1–2 bình luận đúng chủ đề nội dung, 1 bình luận theo loại bài, còn lại theo độ nổi tiếng
    if (topics.length) {
      add(topicPool(U.pick(topics.slice(0, 2))));
      if (n >= 3 && U.chance(0.7)) add(topicPool(U.pick(topics.slice(0, 3))));
    }
    if (texts.length < n && C[p.type] && U.chance(topics.length ? 0.55 : 0.85)) add(C[p.type]);
    while (texts.length < n) { const before = texts.length; add(pop); if (texts.length === before) break; }
    const out = U.shuffle(texts.slice(0, n)).map((t) => { const f = G.Social.fill(t, e); return Cm.make(f, null, { i: Cm.intent(f) }); });
    // Antifan chen vào khi anti đông
    if (total > 5 && (e.anti || 0) > (e.fans || 0) * 0.08) out.push(Cm.make(G.Social.fill(U.pick(G.Career.only(e, C.anti)), e), null, { anti: true }));
    Cm.threads(e, out);
    return out;
  }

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
  /* Bài của tài khoản công ty thì công ty trả lời, bài tự đăng thì nghệ sĩ trả lời */
  Cm.voice = (p) => (p && p.by === 'co' ? 'co' : 'self');
  Cm.replier = (p) => (Cm.voice(p) === 'co' ? G.state.ceo.companyName : F().name(Cm.owner(p)));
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
    if (Cm.repliesToday(e) >= REPLY_DAILY) return { ok: false, why: Cm.voice(p) === 'co' ? `Hôm nay trang đã trả lời ${REPLY_DAILY} bình luận về ${F().name(e)}, để mai nha` : `Hôm nay ${F().name(e)} đã trả lời ${REPLY_DAILY} bình luận, để mai nha` };
    return { ok: true, e };
  };
  Cm.isAnti = (c) => !!(c && (c.anti || c.atk));
  Cm.tones = (c) => (Cm.isAnti(c) ? D.REPLY_ANTI_KEYS : D.REPLY_TONE_KEYS);
  Cm.suggest = function (p, c, tone, not) {
    const e = Cm.owner(p);
    const v = Cm.voice(p);
    let pool;
    if (c.peer) pool = D.REPLY_PEER[v];
    else if (Cm.isAnti(c)) pool = v === 'co' ? D.REPLY_ANTI_CO[tone] : D.REPLY_TONES[tone].lines;
    else {
      const intent = c.i || Cm.intent(c.t);
      const ask = D.REPLY_ASK[c.k] || D.REPLY_ASK[p.k];
      const lines = D.REPLY_LINES[v][intent] || D.REPLY_LINES[v].praise;
      pool = lines[tone] || D.REPLY_TONES[tone].lines;
      if (intent === 'ask' && v === 'co' && ask && tone !== 'playful') pool = ask;
      else if (v === 'self' && tone === 'warm' && (intent === 'praise' || intent === 'care')) { const tp = Cm.topics(p.text).find((k) => D.REPLY_TOPIC[k]); if (tp && U.chance(0.5)) pool = D.REPLY_TOPIC[tp]; }
    }
    const fan = c.h.replace(/\s*✔$/, '');
    const all = pool.map((x) => G.Social.fill(x, e).replace(/\{fan\}/g, fan));
    const left = all.filter((x) => x !== not);
    return U.pick(left.length ? left : all);
  };
  /* Người bình luận phản ứng khi được trả lời */
  Cm.react = function (p, c, e) {
    const intent = c.i || Cm.intent(c.t);
    const R = D.FAN_REACT_CO;
    const pool = Cm.voice(p) === 'co' ? (R[intent] && U.chance(0.65) ? R[intent] : R.any) : D.FAN_REACT;
    return G.Social.fill(U.pick(pool), e).replace(/\{fan\}/g, c.h);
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
    c.r.push({ h: `${Cm.replier(p)} ✔`, t: reply, owner: true, tone });
    const lines = [];
    const reach = Math.min(600, 4 + (p.target ? p.target.likes : 0) * 0.004) * fade;
    const fillFan = (t) => G.Social.fill(t, e).replace(/\{fan\}/g, c.h);
    let good = true;
    if (c.peer) {
      // Trả lời nghệ sĩ công ty khác: hai bên thân thêm
      const r = c.rid && G.Rivals ? G.Rivals.artist(c.rid) : null;
      if (r) ms.forEach((m) => { if (G.Acq && m.closeness[r.id] === undefined) G.Acq.set(m, r, 'Làm quen qua bình luận qua lại trên Phở bò'); A().addCloseness(m, r.id, U.ri(6, 14)); });
      const g = F().gain(e, reach * 0.8, 0.1);
      c.r.push({ h: c.h, t: U.pick(Cm.voice(p) === 'co' ? [`Cảm ơn trang nha, nhắn ${name} hẹn gặp ở đài!`, `Gửi lời chào tới ${name} giùm mình nha`, 'Lần sau diễn chung nha'] : ['Haha dễ thương ghê, hẹn gặp ở đài nha', 'Rảnh đi ăn với mình nha', 'Cố lên nha, mình ủng hộ đó', 'Lần sau diễn chung nha']), peer: true });
      lines.push(`🤝 Thân thiết hơn với ${c.h.replace(/\s*✔$/, '')}`, `💗 +${g} fan nhờ màn tương tác dễ thương`);
    } else if (!Cm.isAnti(c)) {
      const ok = tone === 'playful' ? U.chance(Cm.chance(p, c, tone)) : true;
      good = ok;
      if (ok) {
        const mult = tone === 'playful' ? 1.5 : tone === 'sincere' ? 1.1 : 1;
        const g = F().gain(e, reach * mult, tone === 'sincere' ? 0.35 : 0.22);
        if (e.fandom) e.fandom.loyalty = U.clamp(e.fandom.loyalty + (tone === 'sincere' ? 0.7 : 0.3) * fade, 0, 100);
        ms.forEach((m) => { m.mood = U.clamp(m.mood + 1, 0, 100); });
        c.r.push({ h: c.h, t: Cm.react(p, c, e) });
        if (U.chance(0.35)) c.r.push({ h: Cm.randomHandle(), t: U.pick(['Ghen tị ghê, rep mình nữa đi 🥺', 'Ủa sao không rep mình', 'Bình luận này được rep, đi chùa linh ghê', 'Mình cũng muốn được trả lời quá']) });
        lines.push(tone === 'playful' ? `😆 Trả lời duyên dáng, fan thích thú: +${g} fan` : tone === 'sincere' ? `🤍 Lời tâm sự chạm tới fan: +${g} fan${e.fandom ? ', fandom gắn bó hơn' : ''}` : `💛 Fan vui vì được trả lời: +${g} fan`);
        if (c.i === 'sorry') {
          const cut = Math.min(e.anti || 0, U.ri(2, 8) + Math.round((e.anti || 0) * 0.01));
          if (cut > 0) { F().add(e, 0, 0, -cut); lines.push(`🙏 Lời đáp cầu thị làm dịu dư luận: bớt ${cut} antifan`); }
        }
      } else {
        c.r.push({ h: c.h, t: U.pick(Cm.voice(p) === 'co' ? ['Ủa admin nói gì vậy ta 😅', 'Admin đùa hơi khó hiểu nha', 'Mình hỏi thật mà admin 🥲', 'Hơi quê giùm admin luôn 🤭'] : ['Ủa câu này là sao ta 😅', 'Đùa hơi khó hiểu nha', 'Mình không hiểu lắm nhưng vẫn thương', 'Hơi quê giùm luôn 🤭']) });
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
        c.r.push({ h: Cm.randomHandle(), t: fillFan(U.pick(Cm.voice(p) === 'co' ? ['Trang chính thức mà trả lời vậy hả?', 'Chụp màn hình lại rồi nha', 'Admin này nên được nghỉ việc', 'Công ty quản lý kiểu gì vậy', 'Hóng Biến ơi vào đây có biến'] : D.FAN_REACT_SHARP_BAD)) });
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
