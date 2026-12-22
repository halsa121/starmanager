/* Tin nhắn (nghệ sĩ nhắn cho giám đốc) & Cửa hàng (mua đồ dùng ngay cho nghệ sĩ / công ty)
   s.inbox = [{ id, from, day, minute, key, line, text, who: 'a'|'ceo', answered, read }]
   s.shop = { week, sold: { key: n } } · a.shopCd = { itemKey: dayUsable } */
(function () {
  const G = window.G, U = G.U, D = G.D;
  const A = () => G.Artists;
  const fill = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => (o[k] !== undefined ? o[k] : m));

  /* ======================= TIN NHẮN ======================= */
  const Ib = (G.Inbox = {});
  Ib.list = () => (G.state.inbox = G.state.inbox || []);
  Ib.thread = (id) => Ib.list().filter((m) => m.from === id).sort((x, y) => x.day - y.day || x.minute - y.minute);
  Ib.unread = () => Ib.list().filter((m) => m.who === 'a' && !m.read).length;
  Ib.pending = (id) => Ib.list().filter((m) => m.who === 'a' && m.from === id && m.answered == null && D.INBOX[m.key] && D.INBOX[m.key].replies.length);
  function push(m) {
    const L = Ib.list();
    L.push(Object.assign({ id: U.uid('m'), day: G.state.day, minute: G.state.minute, read: false }, m));
    if (L.length > D.INBOX_KEEP) L.splice(0, L.length - D.INBOX_KEEP);
  }
  const lc = (t) => t.charAt(0).toLowerCase() + t.slice(1);
  const DAY_WORK = ['job', 'record', 'mvshoot', 'perform', 'presscon', 'premiere', 'cinetour', 'reality']; // việc làm xong trong ngày
  const vars = Ib.vars = (a) => {
    const s = G.state;
    const works = G.Works.forArtist(a.id);
    const w = works.filter((x) => x.start > s.day && x.start <= s.day + 3).sort((x, y) => x.start - y.start)[0];
    const room = s.artists.find((o) => o !== a && G.Drama && G.Drama.bond(a, o) === 'dislike' && G.Company.roomOf(a) !== undefined && G.Company.roomOf(o) === G.Company.roomOf(a));
    const friend = s.artists.filter((o) => o !== a && (a.closeness[o.id] || 0) >= 200 && !(G.Drama && G.Drama.bond(a, o))).sort((x, y) => a.closeness[y.id] - a.closeness[x.id])[0];
    const group = a.groupId && G.Company.group(a.groupId);
    const today = G.Schedule.on(a.id, s.day);
    const tw = today && today.workId && G.Works.byId(today.workId);
    return {
      work: w ? lc(w.dealTitle || w.title) : undefined, last: tw && DAY_WORK.includes(today.activity) ? lc(tw.dealTitle || tw.title) : undefined,
      film: tw && today.activity === 'filming' ? tw.film || tw.title : undefined,
      room: room ? A().name(room) : undefined, friend: friend ? A().name(friend) : undefined, group: group ? group.name : undefined,
      home: a.hometown || 'quê', like: U.pick(a.likes), dislike: U.pick(a.dislikes),
    };
  };
  /* Chủ đề và trọng số theo tình trạng nghệ sĩ (0: không xuất hiện). Nội dung ở inboxData, v41Data, messageData */
  const TOPICS = {
    tired: (a) => (a.stats.stamina < 35 ? 6 : 0),
    sad: (a) => (a.mood < 35 ? 7 : 0),
    happy: (a) => (a.mood > 75 ? 3 : 0),
    work: (a, v) => (v.work ? 5 : 0),
    afterwork: (a, v) => (v.last && !v.film ? 6 : 0),
    filming: (a, v) => (v.film ? 7 : 0),
    homesick: (a) => (a.nationality !== 'Việt Nam' ? 3 : 0.8),
    roommate: (a, v) => (v.room ? 5 : 0),
    debut: (a) => (a.status === 'trainee' && !a.contract && G.state.day - (a.joinDay || 0) > 120 ? 5 : 0),
    firstdays: (a) => (G.state.day - (a.joinDay || 0) <= 21 ? 6 : 0),
    birthday: (a) => { const t = U.dateParts(G.state.day); return a.dob.d === t.d && a.dob.m === t.m ? 200 : 0; },
    fans: (a) => (a.fans > 5000 ? 3 : 0),
    famous: (a) => (a.status === 'debuted' && a.fans > 20000 ? 3 : 0),
    bored: (a) => (a.status === 'debuted' && G.state.day - (a.lastWorkDay || a.joinDay || 0) > 21 ? 5 : 0),
    sick: (a) => (a.stats.stamina < 25 ? 4 : 0.6),
    diet: () => 1,
    pet: () => 0.7,
    idea: (a) => (a.stats.improv >= 45 ? 2 : 0),
    thanks: (a, v, h) => (h >= 5 ? 3 : 0),
    care: (a, v, h) => (h >= 4 ? 3 : 0),
    dream: (a, v, h) => (h >= 2 ? 2 : 0.5),
    study: (a) => (A().age(a) < 20 ? 3 : 0),
    rumor: (a) => (G.Drama && G.Drama.active(a).length ? 6 : a.fans > 2000 ? 0.5 : 0),
    friend: (a, v) => (v.friend ? 3 : 0),
    group: (a, v) => (v.group ? 3 : 0),
    crush: (a, v, h) => (G.Drama && G.Drama.partnerOf(a) && G.Drama.bond(a, G.Drama.partnerOf(a)) === 'dating' && !a.caughtWith && h >= 4 ? 3 : 0),
    jealous: (a) => (G.state.artists.length > 2 && a.mood < 60 ? 2 : 0),
    yearend: () => { const t = U.dateParts(G.state.day); return (t.m === 12 && t.d >= 10) || (t.m === 1 && t.d >= 10) ? 4 : 0; },
    family: () => 1.5, style: () => 1.2, coach: () => 1.5, night: () => 1.5, broke: () => 0.8, late: () => 1,
    // V5
    v5practice: (a) => (a.status === 'trainee' && !a.contract ? 3 : 0),
    v5anti: (a) => ((a.anti || 0) > 30 && a.fans > 300 ? Math.min(5, 1 + (a.anti / (a.fans + 1)) * 20) : 0),
    v5tough: (a, v) => (v.last || v.film ? 5 : 0),
    v5stress: (a) => ((a.stress || 0) >= 60 ? 7 : 0),
    likes: () => 1.5, dislikes: () => 1, feedback: () => 1.5, rain: () => 1.2,
    chat: () => 4,
  };
  /* Bốc chủ đề và câu, tránh lặp lại chủ đề của hai tin gần nhất và những câu người này từng nhắn */
  /* Bỏ câu không hợp nghề (diễn viên không khoe nốt cao, album…) */
  const fitting = (a, key, idx) => { const ok = idx.filter((i) => G.Career.fits(a, D.INBOX[key].lines[i])); return ok.length ? ok : idx; };
  function compose(a, v) {
    const asked = Ib.thread(a.id).filter((m) => m.who === 'a' && D.INBOX[m.key]);
    const recent = asked.slice(-2).map((m) => m.key);
    const h = A().hearts(a.closeness.ceo || 0);
    let keys;
    if (a.hospital) keys = [['hospital', 1]];
    else {
      keys = Object.keys(TOPICS).filter((k) => D.INBOX[k]).map((k) => [k, TOPICS[k](a, v, h)]).filter(([, w]) => w > 0);
      const fresh = keys.filter(([k]) => !recent.includes(k));
      if (fresh.length) keys = fresh;
    }
    let r = Math.random() * keys.reduce((t, [, w]) => t + w, 0);
    const key = (keys.find(([, w]) => (r -= w) < 0) || keys[0])[0];
    // chỉ dùng câu mà mọi biến trong đó đều có giá trị
    const all = fitting(a, key, D.INBOX[key].lines.map((t, i) => i).filter((i) => (D.INBOX[key].lines[i].match(/\{(\w+)\}/g) || []).every((x) => v[x.slice(1, -1)] !== undefined)));
    const used = new Set(asked.filter((m) => m.key === key).map((m) => m.line));
    const unused = all.filter((i) => !used.has(i));
    return { key, line: U.pick(unused.length ? unused : all) };
  }
  Ib.daily = function () {
    const s = G.state;
    let n = 0;
    U.shuffle(s.artists.slice()).forEach((a) => {
      if (n >= D.INBOX_DAILY_MAX || a.leave) return; // đang nghỉ dài hạn thì có tin nhắn riêng
      const close = A().hearts(a.closeness.ceo || 0);
      const t = U.dateParts(s.day);
      const bday = a.dob.d === t.d && a.dob.m === t.m;
      if (!bday && !U.chance(D.INBOX_CHANCE + close * 0.006 + (a.hospital ? 0.2 : 0))) return;
      if (Ib.pending(a.id).length) return; // chưa trả lời thì không nhắn dồn
      const v = vars(a);
      const { key, line } = compose(a, v);
      push({ from: a.id, who: 'a', key, line, text: fill(D.INBOX[key].lines[line], v), names: { friend: v.friend }, answered: null });
      n++;
    });
  };
  /* Gửi một tin do sự kiện gây ra (đánh giá, giải thưởng, kỳ nghỉ…). Người đang có 2 tin chưa trả lời thì thôi */
  Ib.send = function (a, key, extra = {}) {
    if (!D.INBOX[key] || Ib.pending(a.id).length >= 2) return null;
    const v = Object.assign(vars(a), extra);
    const used = new Set(Ib.thread(a.id).filter((m) => m.key === key).map((m) => m.line));
    const all = fitting(a, key, D.INBOX[key].lines.map((t, i) => i).filter((i) => (D.INBOX[key].lines[i].match(/\{(\w+)\}/g) || []).every((x) => v[x.slice(1, -1)] !== undefined)));
    const line = U.pick(all.filter((i) => !used.has(i)).length ? all.filter((i) => !used.has(i)) : all);
    if (line === undefined) return null;
    push({ from: a.id, who: 'a', key, line, text: fill(D.INBOX[key].lines[line], v), names: extra, answered: null });
    return true;
  };
  /* Nhân viên nhắn cho Chủ tịch: quản lý phụ trách nghệ sĩ đó, chưa có quản lý thì thư ký nhắn thay */
  Ib.staff = function (id) {
    if (id === 'sec') { const n = G.Secretary.get(); return { id: 'sec', name: n.name, title: 'Thư ký', appearance: n.appearance }; }
    const st = String(id).startsWith('staff_') && G.state.staff.find((x) => 'staff_' + x.id === id);
    return st ? { id, name: st.name, title: { manager: 'Quản lý', trainer: 'Huấn luyện viên', stylist: 'Stylist', songwriter: 'Nhạc sĩ', head: 'Trưởng phòng' }[st.role] || 'Nhân viên', appearance: st.appearance } : null;
  };
  Ib.staffThreads = () => ['sec', ...G.state.staff.map((x) => 'staff_' + x.id)].filter((id) => Ib.list().some((m) => m.from === id)).map(Ib.staff).filter(Boolean);
  Ib.staffSend = function (key, extra, a, w) {
    const mgr = (a && G.Company.managerOf(a)) || G.Company.managers()[0];
    const from = mgr ? 'staff_' + mgr.id : 'sec';
    if (Ib.pending(from).length >= 2) return null;
    const v = Object.assign({ star: a ? A().name(a) : undefined }, extra);
    const all = D.INBOX[key].lines.map((t, i) => i).filter((i) => (D.INBOX[key].lines[i].match(/\{(\w+)\}/g) || []).every((x) => v[x.slice(1, -1)] !== undefined));
    if (!all.length) return null;
    const line = U.pick(all);
    push({ from, who: 'a', key, line, text: fill(D.INBOX[key].lines[line], v), names: v, about: a ? a.id : null, workId: w ? w.id : null, answered: null });
    return true;
  };
  /* Mỗi tối: quản lý có thể xin duyệt chi hoặc báo thay đổi lịch */
  Ib.staffDaily = function () {
    const s = G.state;
    if (!U.chance(0.12) || (s.staffMsgCool || 0) > s.day) return;
    const cands = [];
    s.artists.forEach((a) => {
      if (a.hospital || a.leave) return;
      const e = G.Schedule.on(a.id, s.day), w = e && e.workId && G.Works.byId(e.workId);
      if (w && e.activity === 'filming' && !(w.goodwill > 0.09)) cands.push(['mg_snack', { film: w.film }, a, w, 4]);
      const t = G.Schedule.on(a.id, s.day + 1);
      if (t && t.workId && G.Works.byId(t.workId) && D.ACTIVITIES[t.activity].work) cands.push(['mg_sched', {}, a, null, 2]);
      if ((a.stress || 0) >= 65) cands.push(['mg_rest', {}, a, null, 5]);
      if (w && w.kind === 'job') cands.push(['mg_brand', {}, a, null, 2]);
    });
    if (!cands.length) return;
    let r = Math.random() * cands.reduce((t, c) => t + c[4], 0);
    const c = cands.find((x) => (r -= x[4]) < 0) || cands[0];
    if (Ib.staffSend(c[0], c[1], c[2], c[3])) s.staffMsgCool = s.day + 4;
  };
  Ib.markRead = (id) => Ib.list().forEach((m) => { if (m.from === id) m.read = true; });
  /* Trả lời một tin nhắn: áp dụng hiệu ứng, ghi nhật ký */
  Ib.reply = function (msgId, idx) {
    const s = G.state;
    const m = Ib.list().find((x) => x.id === msgId);
    if (!m || m.answered != null) return null;
    const boss = Ib.staff(m.from); // tin của nhân viên: hiệu ứng tính cho nghệ sĩ được nhắc tới
    const a = A().byId(boss ? m.about : m.from);
    const r = D.INBOX[m.key] && D.INBOX[m.key].replies[idx];
    if (!r || (!a && !boss)) return null;
    if (r.money && !G.canAfford(r.money)) return { ok: false, msg: 'Không đủ tiền.' };
    m.answered = idx;
    if (r.money) G.spend(r.money, `Tin nhắn – ${boss ? boss.name : A().name(a)}`);
    if (!a || (boss && !r.about)) return finish();
    if (r.stress && G.Stress) G.Stress.add(a, r.stress);
    if (r.rep) a.reputation = U.clamp(a.reputation + r.rep, 0, 100);
    if (r.antiCut) G.Fans.add(a, 0, 0, -Math.round((a.anti || 0) * r.antiCut));
    if (r.goodwill) { const w = G.Works.byId(m.workId); if (w) w.goodwill = Math.min(0.12, (w.goodwill || 0) + r.goodwill); }
    if (r.train) { const k = D.SKILL_KEYS.slice().sort((x, y) => a.stats[x] - a.stats[y])[0]; a.stats[k] = Math.min(100, a.stats[k] + 1); A().checkTitles(a); }
    if (r.mood) a.mood = U.clamp(a.mood + r.mood, 0, 100);
    if (r.stamina) a.stats.stamina = U.clamp(a.stats.stamina + r.stamina, 0, 100);
    if (r.close) A().addCloseness(a, 'ceo', r.close);
    if (r.loyalty && a.fandom) a.fandom.loyalty = U.clamp(a.fandom.loyalty + r.loyalty, 0, 100);
    if (r.diary) A().diary(a, fill(r.diary, m.names || {}));
    return finish();
    function finish() {
    push({ from: m.from, who: 'ceo', text: fill(r.label, m.names || {}).replace(/^\S+\s/, ''), read: true });
    const names = m.names || {};
    const back = r.back || (r.close > 0 ? D.INBOX_BACK.good : r.close < 0 ? D.INBOX_BACK.bad : D.INBOX_BACK.flat);
    push({ from: m.from, who: 'a', text: fill(U.pick(back), names), read: true, key: 'ack', answered: -1 });
    G.autosave();
    return { ok: true, good: (r.close || 0) >= 0 };
    }
  };
  /* Giám đốc chủ động hỏi thăm (mỗi người một lần/ngày) */
  Ib.canCheckin = (a) => a.lastCheckin !== G.state.day;
  Ib.checkin = function (a) {
    const s = G.state;
    if (!Ib.canCheckin(a)) return { ok: false, msg: 'Hôm nay đã hỏi thăm rồi.' };
    a.lastCheckin = s.day;
    push({ from: a.id, who: 'ceo', text: U.pick(D.INBOX_ASK), read: true });
    const k = a.mood >= 65 && a.stats.stamina >= 40 ? 'good' : a.mood >= 35 ? 'mid' : 'bad';
    push({ from: a.id, who: 'a', text: U.pick(D.INBOX_CHECKIN[k]), read: true, key: 'ack', answered: -1 });
    A().addCloseness(a, 'ceo', U.ri(2, 4));
    a.mood = U.clamp(a.mood + 2, 0, 100);
    G.autosave();
    return { ok: true };
  };

  /* ======================= CỬA HÀNG ======================= */
  const Sh = (G.Shop = {});
  Sh.state = function () {
    const s = G.state;
    const wk = Math.floor(s.day / 7);
    if (!s.shop || s.shop.week !== wk) s.shop = { week: wk, sold: {} };
    return s.shop;
  };
  Sh.item = (key) => D.SHOP_ITEMS.find((x) => x.key === key);
  Sh.left = (it) => Math.max(0, it.stock - (Sh.state().sold[it.key] || 0));
  Sh.cdLeft = (e, it) => Math.max(0, ((e.shopCd || {})[it.key] || 0) - G.state.day);
  /* Lý do không dùng được cho một mục tiêu cụ thể (null nếu dùng được) */
  Sh.why = function (it, e) {
    if (!Sh.left(it)) return 'Hết hàng tuần này';
    if (!G.canAfford(it.price)) return 'Không đủ tiền';
    if (e && it.cd && Sh.cdLeft(e, it)) return `Dùng lại sau ${Sh.cdLeft(e, it)} ngày`;
    if (e && it.fx.stat) { const k = Object.keys(it.fx.stat)[0]; if (e.stats[k] >= 95) return 'Chỉ số đã rất cao'; }
    if (it.target === 'fandom' && e && !e.fandom) return 'Chưa có fandom';
    return null;
  };
  Sh.targets = function (it) {
    const s = G.state;
    if (it.target === 'fandom') return [...s.groups.filter((g) => g.fandom), ...s.artists.filter((a) => a.fandom)];
    if (it.target === 'artist') return s.artists.filter((a) => !a.hospital);
    return [];
  };
  function apply(a, fx, it) {
    if (fx.stamina) a.stats.stamina = U.clamp(a.stats.stamina + fx.stamina, 0, 100);
    if (fx.mood) a.mood = U.clamp(a.mood + fx.mood, 0, 100);
    if (fx.close) A().addCloseness(a, 'ceo', fx.close);
    if (fx.stat) Object.entries(fx.stat).forEach(([k, v]) => { a.stats[k] = U.clamp(a.stats[k] + v, 0, 100); });
    A().checkTitles(a);
    if (it) A().diary(a, `Được công ty tặng ${it.name.toLowerCase()}.`);
  }
  Sh.buy = function (key, targetId) {
    const s = G.state;
    const it = Sh.item(key);
    if (!it) return { ok: false, msg: 'Không có món này.' };
    const e = targetId ? (A().byId(targetId) || G.Company.group(targetId)) : null;
    const why = Sh.why(it, e);
    if (why) return { ok: false, msg: why };
    if ((it.target === 'artist' || it.target === 'fandom') && !e) return { ok: false, msg: 'Chọn người nhận trước.' };
    G.spend(it.price, `Cửa hàng – ${it.name}`);
    const st = Sh.state();
    st.sold[it.key] = (st.sold[it.key] || 0) + 1;
    const fx = it.fx;
    let msg = '';
    if (it.target === 'artist') { apply(e, fx, it); msg = `${it.icon} ${A().name(e)}: ${it.desc.replace(/ \(.*\)$/, '')}`; }
    else if (it.target === 'all') { s.artists.forEach((a) => apply(a, fx)); msg = `${it.icon} Cả công ty: ${it.desc.replace('Mọi nghệ sĩ: ', '')}`; }
    else if (it.target === 'fandom') { e.fandom.loyalty = U.clamp(e.fandom.loyalty + fx.loyalty, 0, 100); msg = `${it.icon} Fandom ${e.fandom.name}: gắn bó +${fx.loyalty}`; }
    else {
      if (fx.gear) s.studioGear = (s.studioGear || 0) + fx.gear;
      if (fx.mood) s.artists.forEach((a) => (a.mood = U.clamp(a.mood + fx.mood, 0, 100)));
      if (fx.prestige) s.prestige = U.clamp((s.prestige ?? 50) + fx.prestige, 0, 100);
      msg = `${it.icon} ${it.desc}`;
    }
    if (e && it.cd) { e.shopCd = e.shopCd || {}; e.shopCd[it.key] = s.day + it.cd; }
    G.autosave();
    return { ok: true, msg };
  };
})();
