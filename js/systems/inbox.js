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
  const vars = (a) => {
    const s = G.state;
    const w = G.Works.forArtist(a.id).filter((x) => x.start > s.day && x.start <= s.day + 3).sort((x, y) => x.start - y.start)[0];
    const room = s.artists.find((o) => o !== a && G.Drama && G.Drama.bond(a, o) === 'dislike' && G.Company.roomOf(a) !== undefined && G.Company.roomOf(o) === G.Company.roomOf(a));
    return { ceo: G.ceoFirst(), work: w ? (w.dealTitle || w.title).toLowerCase() : 'lịch sắp tới', home: a.hometown || 'quê', room: room ? A().name(room) : 'bạn cùng phòng', hasWork: !!w, hasRoom: !!room };
  };
  /* Chọn chủ đề phù hợp với tình trạng nghệ sĩ */
  function topic(a, v) {
    const opts = [];
    if (a.stats.stamina < 35) opts.push('tired', 'tired');
    if (a.mood < 35) opts.push('sad', 'sad');
    if (a.mood > 75) opts.push('happy');
    if (v.hasWork) opts.push('work', 'work');
    if (a.nationality !== 'Việt Nam' || U.chance(0.15)) opts.push('homesick');
    if (v.hasRoom) opts.push('roommate', 'roommate');
    if (a.status === 'trainee' && G.state.day - (a.joinDay || 0) > 120) opts.push('debut', 'debut');
    if (a.fans > 5000) opts.push('fans');
    const I = D.INBOX;
    if (I.sick && (a.stats.stamina < 25 || U.chance(0.06))) opts.push('sick');
    if (I.diet && U.chance(0.12)) opts.push('diet');
    if (I.idea && a.stats.improv >= 45) opts.push('idea');
    if (I.pet && U.chance(0.08)) opts.push('pet');
    if (I.thanks && A().hearts(a.closeness.ceo || 0) >= 4) opts.push('thanks', 'thanks');
    if (I.study && A().age(a) < 20) opts.push('study');
    if (I.rumor && (G.Drama && G.Drama.active(a).length || U.chance(0.04))) opts.push('rumor', 'rumor');
    opts.push('chat');
    return U.pick(opts);
  }
  Ib.daily = function () {
    const s = G.state;
    let n = 0;
    U.shuffle(s.artists.slice()).forEach((a) => {
      if (n >= D.INBOX_DAILY_MAX || a.hospital) return;
      const close = A().hearts(a.closeness.ceo || 0);
      if (!U.chance(D.INBOX_CHANCE + close * 0.01)) return;
      if (Ib.pending(a.id).length) return; // chưa trả lời thì không nhắn dồn
      const v = vars(a);
      const key = topic(a, v);
      const def = D.INBOX[key];
      const li = U.ri(0, def.lines.length - 1);
      push({ from: a.id, who: 'a', key, line: li, text: fill(def.lines[li], v), answered: null });
      n++;
    });
  };
  Ib.markRead = (id) => Ib.list().forEach((m) => { if (m.from === id) m.read = true; });
  /* Trả lời một tin nhắn: áp dụng hiệu ứng, ghi nhật ký */
  Ib.reply = function (msgId, idx) {
    const s = G.state;
    const m = Ib.list().find((x) => x.id === msgId);
    if (!m || m.answered != null) return null;
    const a = A().byId(m.from);
    const r = D.INBOX[m.key] && D.INBOX[m.key].replies[idx];
    if (!a || !r) return null;
    if (r.money && !G.canAfford(r.money)) return { ok: false, msg: 'Không đủ tiền.' };
    m.answered = idx;
    if (r.money) G.spend(r.money, `Tin nhắn – ${A().name(a)}`);
    if (r.mood) a.mood = U.clamp(a.mood + r.mood, 0, 100);
    if (r.stamina) a.stats.stamina = U.clamp(a.stats.stamina + r.stamina, 0, 100);
    if (r.close) A().addCloseness(a, 'ceo', r.close);
    if (r.loyalty && a.fandom) a.fandom.loyalty = U.clamp(a.fandom.loyalty + r.loyalty, 0, 100);
    if (r.diary) A().diary(a, fill(r.diary, { ceo: G.ceoFirst() }));
    push({ from: a.id, who: 'ceo', text: r.label.replace(/^\S+\s/, ''), read: true });
    const back = r.close > 0 ? U.pick(['Dạ em cảm ơn {ceo} nhiều ạ 🥰', 'Vâng ạ! Em sẽ cố gắng', 'Hihi em biết rồi ạ', 'Cảm ơn {ceo}, em thấy đỡ hơn rồi']) : r.close < 0 ? U.pick(['Dạ…', 'Vâng ạ.', 'Em biết rồi ạ.']) : 'Dạ.';
    push({ from: a.id, who: 'a', text: fill(back, { ceo: G.ceoFirst() }), read: true, key: 'ack', answered: -1 });
    G.autosave();
    return { ok: true, good: (r.close || 0) >= 0 };
  };
  /* Giám đốc chủ động hỏi thăm (mỗi người một lần/ngày) */
  Ib.canCheckin = (a) => a.lastCheckin !== G.state.day;
  Ib.checkin = function (a) {
    const s = G.state;
    if (!Ib.canCheckin(a)) return { ok: false, msg: 'Hôm nay đã hỏi thăm rồi.' };
    a.lastCheckin = s.day;
    push({ from: a.id, who: 'ceo', text: U.pick(['Hôm nay em thế nào?', 'Ăn uống đầy đủ chưa em?', 'Tập có mệt không em?', 'Có chuyện gì cứ nhắn mình nhé']), read: true });
    const k = a.mood >= 65 && a.stats.stamina >= 40 ? 'good' : a.mood >= 35 ? 'mid' : 'bad';
    push({ from: a.id, who: 'a', text: fill(U.pick(D.INBOX_CHECKIN[k]), { ceo: G.ceoFirst() }), read: true, key: 'ack', answered: -1 });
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
