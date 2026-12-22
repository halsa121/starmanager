/* V5 – Kinh doanh & hình ảnh: quán cà phê tầng trệt, stylist & Phòng Tạo Hình, nhãn hàng nước ngoài, Phòng Truyền thống.
   s.cafe = { level, name, day, total, today, visitors } · nhân viên role 'stylist' { tier }
   s.styling = { 'loại:mã': { who: 'free'|'house', theme, ids, res } } · s.hall = { plaques: [], tours: {} } */
(function () {
  const G = window.G, U = G.U, D = G.D;
  const A = () => G.Artists;
  const F = () => G.Fans;
  const Co = G.Company;
  const fill = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => (o[k] !== undefined ? o[k] : m));

  /* ======================= QUÁN CÀ PHÊ ======================= */
  const Cf = (G.Cafe = {});
  Cf.def = (lv) => D.CAFE.find((x) => x.level === lv);
  Cf.unlocked = () => G.state.officeLevel >= D.CAFE_MIN_LEVEL && Co.owns(G.state.officeLevel);
  Cf.running = () => !!(G.state.cafe && Cf.unlocked());
  Cf.why = () => (G.state.officeLevel < D.CAFE_MIN_LEVEL ? `Cần công ty cấp ${D.CAFE_MIN_LEVEL} trở lên` : !Co.owns(G.state.officeLevel) ? 'Cần mua đứt tòa nhà đang ở' : null);
  Cf.name = () => (G.state.cafe && G.state.cafe.name) || `Tiệm nước ${G.state.ceo.companyName}`;
  const totalFans = () => { const s = G.state; return [...s.groups, ...s.artists].reduce((t, e) => t + (e.status === 'debuted' ? e.fans : 0), 0); };
  /* Lượng khách trung bình mỗi ngày */
  Cf.visitors = function () {
    const c = Cf.def((G.state.cafe || { level: 1 }).level);
    const wd = U.dayToDate(G.state.day).getUTCDay();
    return Math.round(Math.min(c.seats, 22 + Math.sqrt(totalFans()) * 0.85) * (wd === 0 || wd === 6 ? 1.25 : 1));
  };
  Cf.income = () => Math.round(Cf.visitors() * Cf.def((G.state.cafe || { level: 1 }).level).spend * D.CAFE_MARGIN);
  Cf.build = function (name) {
    const s = G.state, why = Cf.why();
    if (why) return { ok: false, msg: why + '.' };
    const next = Cf.def(s.cafe ? s.cafe.level + 1 : 1);
    if (!next) return { ok: false, msg: 'Quán đã ở mức lớn nhất.' };
    if (!G.canAfford(next.cost)) return { ok: false, msg: `Cần ${U.money(next.cost)}.` };
    G.spend(next.cost, `${s.cafe ? 'Mở rộng' : 'Mở'} ${next.name.toLowerCase()}`);
    if (!s.cafe) {
      s.cafe = { level: 1, name: (name || '').trim().slice(0, 24) || `Tiệm nước ${s.ceo.companyName}`, day: s.day, total: 0, today: 0, visitors: 0 };
      G.Social.news({ title: `${s.ceo.companyName} mở quán cà phê ngay tầng trệt trụ sở`, body: `${s.cafe.name} đón khách từ hôm nay. Fan kháo nhau đây là chỗ dễ gặp thần tượng nhất thành phố.`, heat: 40, tag: 'Đời sống', force: true });
    } else s.cafe.level = next.level;
    G.autosave();
    return { ok: true, msg: s.cafe.level === 1 ? `${s.cafe.name} đã khai trương!` : `Đã nâng lên ${next.name.toLowerCase()}.` };
  };
  Cf.rename = (n) => { if ((n || '').trim()) { G.state.cafe.name = n.trim().slice(0, 24); G.autosave(); } };
  Cf.nightly = function () {
    const s = G.state;
    if (!Cf.running()) return;
    const v = Math.round(Cf.visitors() * U.rf(0.82, 1.18));
    const inc = Math.round(v * Cf.def(s.cafe.level).spend * D.CAFE_MARGIN);
    s.cafe.visitors = v; s.cafe.today = inc; s.cafe.total = (s.cafe.total || 0) + inc;
    G.addIncome(inc, `Quán cà phê – ${s.cafe.name}`);
    if (!U.chance(0.07) || s.cafe.cool > s.day) return;
    // Nghệ sĩ xuống quán gặp fan, ảnh chụp vội lan khắp Phở bò
    const here = s.artists.filter((a) => (a.status === 'debuted' || a.publicized) && A().available(a) && !(G.Schedule.on(a.id, s.day) || {}).workId);
    const ev = U.pick(D.CAFE_EVENTS.filter((x) => x.any || here.length));
    const a = ev.any ? null : U.pick(here), o = { name: a ? A().name(a) : '', cafe: s.cafe.name };
    s.cafe.cool = s.day + 5;
    if (a) {
      const p = G.Media.fansitePhoto(a, fill(ev.p, o)) || G.Media.post('fandom247', fill(ev.p, o), a, { force: true, pool: 'fandom', k: 1.4 });
      const g = F().gain(a, ev.fans * (1 + a.stats.visual / 100) + a.fans * 0.002, 0.2);
      a.mood = U.clamp(a.mood + 5, 0, 100);
      G.Stress.add(a, -3);
      A().diary(a, `${fill(ev.t, o).replace(A().name(a), 'Hôm nay mình')}. Vui ghê.`);
      if (p && g > 400) G.Memo.add(a, 'viral');
      if (G.UI && !G.Time.skipping) G.UI.toast(`☕ ${fill(ev.t, o)}. +${g.toLocaleString('vi-VN')} fan`);
    } else { G.Media.post('fandom247', fill(ev.p, o), null, { force: true, pool: 'fandom' }); G.addIncome(inc * 0.6, `Quán cà phê – ${s.cafe.name}`); }
  };

  /* ======================= STYLIST ======================= */
  const Sy = (G.Styling = {});
  Sy.roomOpen = () => G.state.officeLevel >= D.STYLE_ROOM_LEVEL;
  /* Stylist của công ty (giỏi nhất) */
  Sy.house = () => (Sy.roomOpen() ? G.state.staff.filter((x) => x.role === 'stylist').sort((a, b) => b.tier - a.tier)[0] || null : null);
  Sy.store = () => (G.state.styling = G.state.styling || {});
  const keyOf = (occ, id) => `${occ}:${id}`;
  Sy.get = (occ, id) => Sy.store()[keyOf(occ, id)] || null;
  Sy.fee = (who, ids) => (who === 'house' ? D.STYLIST_HOUSE_FEE : D.STYLIST_FREE.fee) * ids.length;
  /* Khả năng được khen (0–1) */
  Sy.odds = function (occ, theme, who, ids) {
    const ms = ids.map((id) => A().byId(id)).filter(Boolean);
    const visual = ms.reduce((t, a) => t + a.stats.visual, 0) / Math.max(1, ms.length);
    const h = Sy.house();
    const k = who === 'house' && h ? D.STYLIST_TIERS[h.tier - 1].k + 0.04 : D.STYLIST_FREE.k;
    const i = D.STYLE_OCC[occ].best.indexOf(theme);
    return U.clamp(0.16 + (i === 0 ? 0.3 : i > 0 ? 0.22 : theme === 'bold' ? 0.1 : 0) + k + visual / 420, 0.05, 0.95);
  };
  Sy.hire = function (occ, id, ids, who, theme) {
    if (who === 'house' && !Sy.house()) return { ok: false, msg: 'Công ty chưa có stylist riêng.' };
    const fee = Sy.fee(who, ids);
    if (!G.canAfford(fee)) return { ok: false, msg: `Cần ${U.money(fee)}.` };
    G.spend(fee, `${who === 'house' ? 'Thuê đồ' : 'Stylist tự do'} – ${D.STYLE_OCC[occ].name.toLowerCase()}`);
    Sy.store()[keyOf(occ, id)] = { who, theme, ids: ids.slice(), day: G.state.day, odds: Sy.odds(occ, theme, who, ids) };
    G.autosave();
    return { ok: true, msg: `Đã chốt phong cách "${D.STYLE_THEMES[theme].name}" cho ${D.STYLE_OCC[occ].name.toLowerCase()}.` };
  };
  /* Tự phối nếu không đặt trước: stylist của công ty luôn lo, còn không thì để mặc định */
  Sy.auto = function (occ, id, ids) {
    const cur = Sy.get(occ, id);
    if (cur) return cur;
    if (!Sy.house()) return null;
    const r = Sy.hire(occ, id, ids, 'house', D.STYLE_OCC[occ].best[0]);
    return r.ok ? Sy.get(occ, id) : null;
  };
  /* Kết quả khi xuất hiện trước công chúng. Trả về 'great' | 'ok' | 'bad' | null (không có stylist) */
  Sy.reveal = function (occ, id, ids, whereName) {
    const st = Sy.auto(occ, id, ids);
    if (!st) return null;
    if (st.res) return st.res;
    const s = G.state, r = Math.random();
    const risky = st.theme === 'bold';
    st.res = r < st.odds ? 'great' : r < st.odds + (1 - st.odds) * (risky ? 0.45 : 0.75) ? 'ok' : 'bad';
    const ms = ids.map((x) => A().byId(x)).filter(Boolean);
    const star = ms.slice().sort((x, y) => y.stats.visual - x.stats.visual)[0];
    if (!star) return st.res;
    const o = { name: ms.length > 1 && star.groupId && Co.group(star.groupId) ? Co.group(star.groupId).name : A().name(star), theme: D.STYLE_THEMES[st.theme].name, where: whereName || D.STYLE_OCC[occ].where };
    G.Media.post('thamdo', fill(U.pick(D.STYLE_POST[st.res]), o), star, { force: true, pool: 'praise', k: st.res === 'great' ? (risky ? 2.2 : 1.6) : 1 });
    ms.forEach((a) => {
      a.styled = { day: s.day, k: st.res === 'great' ? 0.4 : st.res === 'ok' ? 0.1 : 0 }; // fansite dễ chụp được ảnh để đời
      if (st.res === 'great') { a.reputation = U.clamp(a.reputation + (risky ? 2 : 1), 0, 100); F().gain(a, 180 + a.stats.visual * 6 + a.fans * 0.004, 0.15); a.mood = U.clamp(a.mood + 5, 0, 100); }
      if (st.res === 'bad') { a.mood = U.clamp(a.mood - 4, 0, 100); G.Stress.add(a, 3, 85); }
    });
    A().diary(star, st.res === 'great' ? `Bộ "${o.theme}" hôm nay được khen khắp nơi. Đứng thẳng lưng hẳn ra.` : st.res === 'bad' ? 'Bị chê đồ. Thôi, tắt điện thoại đi ngủ.' : 'Mặc đẹp vừa đủ, thoải mái là chính.');
    return st.res;
  };
  /* Họp báo phim: cộng thêm sức nóng */
  Sy.appear = function (a, occ) {
    const r = Sy.reveal(occ, `${a.id}_${G.state.day}`, [a.id]);
    return r === 'great' ? 0.1 : r === 'ok' ? 0.03 : r === 'bad' ? -0.03 : 0;
  };
  /* Các dịp sắp tới cần chọn trang phục (trong `days` ngày) */
  Sy.upcoming = function (days = 7) {
    const s = G.state, out = [];
    G.Works.active().forEach((w) => {
      if (w.kind === 'acting' && w.pressDay != null && !w.pressDone && w.pressDay >= s.day && w.pressDay <= s.day + days) out.push({ occ: 'presscon', id: `${w.artistIds[0]}_${w.pressDay}`, ids: w.artistIds.slice(), day: w.pressDay, title: `Họp báo "${w.film}"` });
      if (w.kind === 'tour' && w.type !== 'domestic') { const st = w.stops[0]; if (st && !st.done && st.day - 1 >= s.day && st.day - 1 <= s.day + days) out.push({ occ: 'airport', id: w.id, ids: w.artistIds.slice(), day: st.day - 1, title: `Ra sân bay: ${w.title}`, where: `sân bay lên đường đi ${st.city}` }); }
      if (w.kind === 'job' && w.start >= s.day && w.start <= s.day + days && (G.Works.partner(w.partnerId) || {}).foreign) out.push({ occ: 'overseas', id: w.id, ids: w.artistIds.slice(), day: w.start, title: w.title, where: w.dealTitle ? w.dealTitle.charAt(0).toLowerCase() + w.dealTitle.slice(1) : null });
    });
    const Aw = G.Awards, aw = Aw && Aw.state && Aw.state(), t = U.dateParts(s.day);
    if (aw && aw.year === t.y) Aw.season().forEach((d) => {
      const day = U.dateToDay(t.y, 12, d.day);
      if (aw.done[d.key] || day < s.day || day > s.day + days) return;
      const ids = [...new Set((aw.attend[d.key] || []).flatMap((id) => { const e = A().byId(id) || Co.group(id); return e ? F().members(e).map((m) => m.id) : []; }))];
      if (ids.length) out.push({ occ: 'award', id: `${d.key}_${t.y}`, ids, day, title: `Thảm đỏ ${d.name}`, where: `thảm đỏ ${d.name}` });
    });
    return out.sort((x, y) => x.day - y.day);
  };
  /* Sáng trước ngày xuất hiện: hỏi có cần stylist không (chỉ khi công ty chưa có stylist riêng) */
  Sy.morning = function () {
    const s = G.state;
    // Ra sân bay (ngày trước đêm diễn đầu tiên ở nước ngoài)
    Sy.upcoming(1).forEach((o) => {
      if (Sy.get(o.occ, o.id) || s.eventQueue.some((x) => x.type === 'stylingAsk' && x.o.id === o.id) || Sy.house() || Sy.store()['asked_' + keyOf(o.occ, o.id)]) return;
      Sy.store()['asked_' + keyOf(o.occ, o.id)] = s.day;
      s.eventQueue.push({ type: 'stylingAsk', o });
    });
    Object.keys(Sy.store()).forEach((k) => { const v = s.styling[k]; if ((typeof v === 'number' ? v : v.day) < s.day - 40) delete s.styling[k]; });
  };
  Sy.nightly = function () {
    Sy.upcoming(0).forEach((o) => { if (o.occ === 'airport' || o.occ === 'overseas') Sy.reveal(o.occ, o.id, o.ids, o.where); });
  };
  /* Tạo hình cho album: càng có gu càng gây chú ý khi trở lại (0–0,14) */
  G.Music5.conceptScore = function (ids) {
    const ms = ids.map((id) => A().byId(id)).filter(Boolean);
    const fresh = ms.filter((a) => a.concept || (a.looks && a.looks.stage)).length / Math.max(1, ms.length);
    const h = Sy.house();
    ms.forEach((a) => { a.concept = null; });
    return Math.round(fresh * (0.05 + (h ? h.tier * 0.03 : 0)) * 100) / 100;
  };

  /* ======================= STYLIST TRONG TUYỂN DỤNG ======================= */
  const makePerson = Co.makePerson;
  Sy.make = function () {
    const lv = G.state.officeLevel, tier = U.pick(lv >= 8 ? [1, 2, 2, 3, 3] : lv >= 7 ? [1, 2, 2, 3] : [1, 1, 2]);
    const t = D.STYLIST_TIERS[tier - 1];
    return Object.assign(makePerson('Stylist'), { role: 'stylist', tier, salary: Math.round(t.salary * U.rf(0.92, 1.12) / 1e5) * 1e5 });
  };
  Sy.pool = function () {
    const r = G.state.recruit;
    if (!Sy.roomOpen()) return [];
    if (!r.stylists) r.stylists = [Sy.make(), Sy.make()];
    return r.stylists;
  };

  /* ======================= NHÃN HÀNG NƯỚC NGOÀI ======================= */
  const Ov = (G.Overseas = {});
  Ov.speaks = (a, p) => (G.Drama.langs(a)[p.lang] ?? -1) >= 1;
  Ov.meets = function (a, p) {
    if (a.status !== 'debuted') return false;
    const k = Ov.speaks(a, p) ? D.OVERSEAS_LANG_K : 1; // nói được tiếng bản địa thì dễ lọt vào mắt nhãn hàng hơn
    return a.reputation >= p.req.rep * (k < 1 ? 0.8 : 1) && a.fans >= p.req.fans * k && Object.entries(p.req.stat).every(([x, v]) => a.stats[x] >= v * (k < 1 ? 0.88 : 1)) && !G.Drama.active(a).length;
  };
  /* Mỗi thứ Hai: nhãn hàng nước ngoài có thể gửi thư mời qua Trưởng phòng quản lý nghệ sĩ */
  Ov.morning = function () {
    const s = G.state;
    if (U.dayToDate(s.day).getUTCDay() !== 1 || s.eventQueue.some((e) => e.type === 'invite')) return;
    for (const a of U.shuffle(s.artists.filter((x) => A().available(x)))) {
      if ((a.overseasCool || 0) > s.day) continue;
      const ps = D.OVERSEAS.filter((p) => Ov.meets(a, p) && !G.Works.cooldown(p));
      if (!ps.length || !U.chance(D.OVERSEAS_CHANCE)) continue;
      const p = U.pick(ps.filter((x) => Ov.speaks(a, x)).concat(ps));
      a.overseasCool = s.day + D.OVERSEAS_COOL;
      s.eventQueue.push({ type: 'invite', artistId: a.id, partnerId: p.id, dealKey: 'main', pay: Math.round(p.job.pay * U.rf(1, 1.25) * (Ov.speaks(a, p) ? 1.12 : 1) / 1e6) * 1e6, from: s.day + U.ri(12, 30), foreign: true, critical: true });
      return;
    }
  };

  /* ======================= PHÒNG TRUYỀN THỐNG ======================= */
  const Tp = (G.Trophy = {});
  Tp.hall = function () {
    const s = G.state;
    if (!s.hall) {
      s.hall = { plaques: [], tours: {} };
      s.works.forEach((w) => { const e = w.ref && F().entity(w.ref); if (w.kind === 'album' && w.sales && e) Tp.album(w, e, true); if (w.kind === 'tour' && w.status === 'done' && e) Tp.tour(w, e); });
    }
    return s.hall;
  };
  Tp.album = function (w, e, quiet) {
    const H = Tp.hall(), sa = w.sales, name = F().name(e), y = U.dateParts(sa.start).y;
    const put = (kind, d, n) => {
      const cur = H.plaques.find((x) => x.w === w.id && x.kind === kind);
      if (cur && cur.n >= n) return;
      const row = { w: w.id, kind, n, name: d.name, color: d.color, title: w.name || w.title, who: name, y };
      if (cur) Object.assign(cur, row); else H.plaques.push(row);
      if (H.plaques.length > 200) H.plaques.shift();
      if (quiet) return;
      G.UI && !G.Time.skipping && G.UI.toast(`💿 "${row.title}" của ${name} nhận ${d.name}! Đã treo trong Phòng Truyền thống.`, 'ok');
      G.Social.news({ title: `"${row.title}" của ${name} đạt ${d.name}`, body: kind === 'cd' ? `Hơn ${n.toLocaleString('vi-VN')} đĩa đã đến tay người nghe.` : `Hơn ${F().fmt(n)} lượt nghe trên các nền tảng nhạc số.`, heat: 45, tag: 'Âm nhạc', ref: F().ref(e) });
    };
    const cd = D.PLAQUES.filter((p) => sa.copies >= p.copies).pop();
    if (cd) put('cd', cd, cd.copies);
    const st = D.STREAM_PLAQUES.filter((p) => sa.streams >= p.n).pop();
    if (st) put('st', st, st.n);
  };
  Tp.tour = function (w, e) {
    const H = Tp.hall(), T = H.tours, name = F().name(e), stops = w.stops.filter((x) => !x.cancelled).length;
    T.count = (T.count || 0) + 1; T.nights = (T.nights || 0) + stops; T.fans = (T.fans || 0) + w.sold; T.money = (T.money || 0) + w.revenue;
    const best = (k, v) => { if (!T[k] || v > T[k].v) T[k] = { v, name, title: D.TOURS[w.type].name, y: U.dateParts(w.end).y }; };
    best('bestSold', w.sold); best('bestRev', w.revenue); best('bestStops', stops);
    const best1 = w.stops.filter((x) => x.sold).sort((x, y) => y.sold - x.sold)[0];
    if (best1 && (!T.bestNight || best1.sold > T.bestNight.v)) T.bestNight = { v: best1.sold, name, title: best1.city, y: U.dateParts(best1.day).y };
  };
  /* Cúp theo từng lễ: [{ def, wins: [{ y, cat, name }] }] */
  Tp.shelves = function () {
    const hist = G.state.awardHistory || [];
    return D.AWARDS.map((d) => ({ def: d, wins: hist.filter((h) => h.award === d.short).sort((a, b) => b.y - a.y) }));
  };

  G.V5.mornings.push(() => { Sy.morning(); Ov.morning(); });
  G.V5.evenings.push(() => { Sy.nightly(); Cf.nightly(); });
})();
