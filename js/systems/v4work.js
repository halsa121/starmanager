/* V4 – Lịch phát sóng & biểu diễn lớn: concert lớn / tour vòng quanh thế giới, truyền hình thực tế
   (khách mời, khách mời cố định), show sống còn (thực tập sinh / ca sĩ – nhóm nhạc), livestream. */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;
  const A = () => G.Artists;
  const F = () => G.Fans;
  const Sc = () => G.Schedule;
  const W = () => G.Works;
  const lerp = (a, b, k) => a + (b - a) * U.clamp(k, 0, 1);
  const fill = (t, o = {}) => String(t).replace(/\{(\w+)\}/g, (m, k) => (o[k] !== undefined ? o[k] : m));
  /* Bỏ lịch của một người trong một công việc từ ngày `from` */
  const dropSched = (aid, wid, from) => {
    const s = G.state;
    s.schedules = s.schedules.filter((e) => {
      if (e.artistId !== aid || e.workId !== wid || e.end < from) return true;
      if (e.start < from) { e.end = from - 1; return true; }
      return false;
    });
  };
  const avail = (ids) => ids.every((id) => { const a = A().byId(id); return a && A().available(a); });

  /* ===================================================================
     LƯU DIỄN
     work = { kind: 'tour', type: tierKey, scale, stops: [{ city, lang, day, done, sold, rev }], cost }
     =================================================================== */
  const T = (G.Tours = {});
  T.reqMiss = function (e, key) {
    const t = D.TOURS[key];
    const miss = [];
    if (e.status !== 'debuted') miss.push('Chưa ra mắt');
    if (e.fans < t.fans) miss.push(`Fan ${F().fmt(e.fans)}/${F().fmt(t.fans)}`);
    if ((e.reputation || 0) < t.rep) miss.push(`Danh tiếng ${e.reputation || 0}/${t.rep}`);
    const s = G.state;
    const albums = s.works.filter((w) => w.kind === 'album' && w.status === 'done' && w.ref.id === e.id).length;
    if (albums < (t.albums || 0)) miss.push(`Album đã phát hành ${albums}/${t.albums}`);
    const idx = D.TOUR_KEYS.indexOf(key);
    const tours = s.works.filter((w) => w.kind === 'tour' && w.ref.id === e.id && w.status === 'done');
    if (idx > 0 && !tours.some((w) => D.TOUR_KEYS.indexOf(w.type) >= idx - 1)) miss.push(`Hoàn thành ${D.TOURS[D.TOUR_KEYS[idx - 1]].name} trước`);
    const last = tours.reduce((m, w) => Math.max(m, w.end), -999);
    const rest = (D.TOUR_REST || 0) - (s.day - last);
    if (rest > 0) miss.push(`Vừa kết thúc tour, nghỉ thêm ${rest} ngày`);
    if (G.Drama && F().members(e).some((m) => G.Drama.active(m).length) || G.Drama && G.Drama.active(e).length) miss.push('Đang dính scandal');
    const ms = F().active(e);
    const sta = ms.reduce((x, m) => x + m.stats.stamina, 0) / Math.max(1, ms.length);
    if (sta < (D.TOUR_MIN_STAMINA || 0)) miss.push(`Thể lực trung bình ${Math.round(sta)}/${D.TOUR_MIN_STAMINA}`);
    return miss;
  };
  T.active = (e) => W().active().find((w) => w.kind === 'tour' && w.ref.id === e.id) || null;
  /* Thành viên biết ngôn ngữ nơi diễn (mức khá trở lên) */
  T.speaks = function (e, lang) {
    return F().members(e).find((m) => (G.Drama.langs(m)[lang] ?? -1) >= 1) || null;
  };
  T.plan = function (e, key) {
    const t = D.TOURS[key];
    const home = t.stops.filter(([c]) => /Hà Nội|TP\. Hồ Chí Minh/.test(c));
    const away = U.shuffle(t.stops.filter((x) => !home.includes(x)));
    const list = key === 'domestic' ? U.shuffle(t.stops).slice(0, t.n) : away.slice(0, t.n - 1).concat(home.length ? [U.pick(home)] : []);
    return list.slice(0, t.n).map(([city, lang]) => ({ city, lang }));
  };
  /* Ước tính: doanh thu theo độ nổi tiếng (so với yêu cầu) và độ trung thành */
  T.estimate = function (e, key, scaleKey, stops) {
    const t = D.TOURS[key];
    const sc = D.TOUR_SCALE.find((x) => x.key === scaleKey) || D.TOUR_SCALE[1];
    const pop = U.clamp(Math.log10(Math.max(1, e.fans / t.fans)) / Math.log10(6), 0, 1);
    const fillRate = U.clamp(0.42 + F().loyalty(e) / 180 + pop * 0.25 + (e.fanCore / Math.max(1, e.fans)) * 0.6, 0.25, 1);
    const perStop = lerp(t.revenue[0], t.revenue[1], pop) / stops.length;
    const langStops = stops.filter((st) => T.speaks(e, st.lang)).length;
    const rev = perStop * fillRate * sc.revK * (stops.length + langStops * D.TOUR_LANG_BONUS);
    const cost = Math.round(lerp(t.cost[0], t.cost[1], sc.costK) / 1e6) * 1e6;
    return { cost, rev: Math.round(rev), fill: fillRate, langStops, pop };
  };
  T.start = function (e, key, scaleKey, stops) {
    const s = G.state;
    const t = D.TOURS[key];
    const miss = T.reqMiss(e, key);
    if (miss.length) return { ok: false, msg: `Chưa đủ điều kiện: ${miss.join(', ')}.` };
    if (T.active(e)) return { ok: false, msg: 'Đang có một tour chưa kết thúc.' };
    const ids = F().active(e).map((m) => m.id);
    if (!avail(ids)) return { ok: false, msg: 'Có thành viên đang nằm viện hoặc hồi phục.' };
    stops = stops || T.plan(e, key);
    const est = T.estimate(e, key, scaleKey, stops);
    if (!G.canAfford(est.cost)) return { ok: false, msg: `Cần ${U.money(est.cost)} để dàn dựng tour.` };
    const len = t.prep + stops.length * t.gap;
    const start = Sc().firstFree(ids, len, s.day + 3);
    if (start === null) return { ok: false, msg: 'Lịch quá kín, chưa tìm được khoảng trống đủ dài.' };
    G.spend(est.cost, `Dàn dựng ${t.name} – ${F().name(e)}`);
    const first = start + t.prep;
    const st = stops.map((x, i) => ({ city: x.city, lang: x.lang, day: first + i * t.gap, done: false }));
    const w = W().create({ kind: 'tour', type: key, scale: scaleKey, title: `${t.name} – ${F().name(e)}`, ref: F().ref(e), artistIds: ids, start, end: st[st.length - 1].day, stops: st, cost: est.cost, est: est.rev, sold: 0, revenue: 0, fansGained: 0 });
    const reh = Sc().bestSlots(ids, 'rehearse', null, start, first - 1).slots;
    ids.forEach((id) => { Sc().addWork(id, 'rehearse', start, first - 1, w.id, reh); st.forEach((x) => Sc().addWork(id, 'tour', x.day, x.day, w.id)); });
    const [tt, bb] = U.pick(D.TOUR_NEWS.announce);
    G.Social.news({ title: fill(tt, { name: F().name(e), tour: t.name, n: st.length }), body: fill(bb, { region: t.region }), heat: 45 + D.TOUR_KEYS.indexOf(key) * 12, tag: 'Lưu diễn', ref: F().ref(e) });
    F().members(e).forEach((m) => A().diary(m, `Công ty chốt ${t.name}! ${st.length} điểm diễn, bắt đầu từ ${st[0].city} ngày ${U.fmtDM(st[0].day)}.`));
    G.autosave();
    return { ok: true, work: w, msg: `Đã chốt ${t.name}: ${st.length} điểm diễn từ ${U.fmtDM(st[0].day)} đến ${U.fmtDM(w.end)}.` };
  };
  /* Mỗi tối: diễn ở điểm hôm nay */
  T.tick = function (w) {
    const s = G.state;
    const e = F().entity(w.ref);
    const t = D.TOURS[w.type];
    if (!e) { w.status = 'cancelled'; return null; }
    const st = w.stops.find((x) => x.day === s.day && !x.done);
    if (st) {
      st.done = true;
      const ms = F().members(e).filter((m) => A().available(m) && w.artistIds.includes(m.id));
      if (!ms.length) { st.cancelled = true; e.reputation = U.clamp(e.reputation - 3, 0, 100); G.Social.news({ title: `${F().name(e)} hủy đêm diễn tại ${st.city}`, body: 'Ban tổ chức hoàn tiền vé, khán giả rất thất vọng.', heat: 55, tag: 'Lưu diễn', ref: w.ref }); return null; }
      const est = T.estimate(e, w.type, w.scale, w.stops);
      const speaker = T.speaks(e, st.lang);
      const k = (speaker ? 1 + D.TOUR_LANG_BONUS : 1) * U.rf(0.88, 1.12);
      const fillRate = U.clamp(est.fill * U.rf(0.92, 1.08) * (speaker ? 1.05 : 1), 0.2, 1);
      const rev = Math.round(lerp(t.revenue[0], t.revenue[1], est.pop) / w.stops.length * fillRate * (D.TOUR_SCALE.find((x) => x.key === w.scale) || D.TOUR_SCALE[1]).revK * k * W().share(w.artistIds));
      const cap = { domestic: 8000, sea: 12000, eastasia: 20000, west: 30000 }[w.type];
      const sold = Math.round(cap * fillRate);
      st.sold = sold; st.rev = rev;
      w.sold += sold; w.revenue += rev;
      G.addIncome(rev, `Doanh thu đêm diễn ${st.city} – ${F().name(e)}`);
      const g = F().gain(e, (sold * 0.25 + D.TOUR_KEYS.indexOf(w.type) * 900) * k, 0.18);
      w.fansGained += g;
      if (e.fandom) e.fandom.loyalty = U.clamp(e.fandom.loyalty + (fillRate >= 0.9 ? 1.5 : 0.5), 0, 100);
      ms.forEach((m) => { m.stats.stamina = U.clamp(m.stats.stamina - 6, 0, 100); A().checkStamina(m); });
      G.Memo.add(e, 'tour', { title: t.name, city: st.city, concert: true, intl: w.type !== 'domestic' });
      if (speaker) {
        G.Social.news({ title: fill(U.pick(D.TOUR_NEWS.lang), { name: A().name(speaker), city: st.city, lang: st.lang.toLowerCase() }), body: `Khoảnh khắc ${A().name(speaker)} nói ${st.lang.toLowerCase()} khiến khán giả ${st.city} hò reo.`, heat: 40, tag: 'Lưu diễn', ref: w.ref });
      }
      if (fillRate >= 0.9 || U.chance(0.4)) {
        const [tt, bb] = U.pick(D.TOUR_NEWS.stop);
        G.Social.news({ title: fill(tt, { name: F().name(e), city: st.city, sold: Math.round(fillRate * 100) }), body: fill(bb, { city: st.city }), heat: 32 + D.TOUR_KEYS.indexOf(w.type) * 8, tag: 'Lưu diễn', ref: w.ref });
      }
      // Fandom trung thành ở nước ngoài làm dự án ủng hộ
      if (e.fandom && e.fandom.loyalty >= 55 && w.type !== 'domestic' && U.chance(0.35)) {
        const txt = fill(U.pick(D.TOUR_NEWS.support), { name: F().name(e), city: st.city, fandom: e.fandom.name });
        if (G.Media) G.Media.post('quocte', `🌐 ${txt}`, e, { force: true, pool: 'global' });
        e.fandom.loyalty = U.clamp(e.fandom.loyalty + 2, 0, 100);
        F().gain(e, 400 + D.TOUR_KEYS.indexOf(w.type) * 400, 0.2);
      }
      G.UI && !G.Time.skipping && G.UI.toast(`✈️ ${F().name(e)} diễn tại ${st.city}: ${Math.round(fillRate * 100)}% ghế${speaker ? ' · nói tiếng bản địa +20%' : ''} · ${U.moneyShort(rev)}`);
    }
    if (s.day < w.end) return null;
    // Kết thúc tour
    w.status = 'done';
    const sc = D.TOUR_SCALE.find((x) => x.key === w.scale) || D.TOUR_SCALE[1];
    const rep = sc.rep + D.TOUR_KEYS.indexOf(w.type) * 2 + (w.revenue > w.cost ? 2 : 0);
    e.reputation = U.clamp(e.reputation + rep, 0, 100);
    F().members(e).forEach((m) => { m.mood = U.clamp(m.mood + 12, 0, 100); A().diary(m, `Kết thúc ${t.name}! ${w.stops.length} thành phố, ${w.sold.toLocaleString('vi-VN')} khán giả. Không bao giờ quên được.`); });
    const [tt, bb] = U.pick(D.TOUR_NEWS.done);
    G.Social.news({ title: fill(tt, { name: F().name(e), tour: t.name }), body: fill(bb, { sold: w.sold.toLocaleString('vi-VN') }), heat: 50 + D.TOUR_KEYS.indexOf(w.type) * 10, tag: 'Lưu diễn', ref: w.ref });
    if (G.Trophy) G.Trophy.tour(w, e);
    if (G.Drama) G.Drama.archive(w, `${w.stops.length} điểm diễn · ${w.sold.toLocaleString('vi-VN')} khán giả`);
    const profit = w.revenue - w.cost;
    return [`✈️ ${t.name}: ${w.stops.filter((x) => !x.cancelled).length}/${w.stops.length} đêm diễn`, `🎟️ ${w.sold.toLocaleString('vi-VN')} khán giả`, `💰 Doanh thu công ty ${U.money(w.revenue)} · Chi phí ${U.money(w.cost)} · ${profit >= 0 ? 'Lãi' : 'Lỗ'} ${U.money(Math.abs(profit))}`, `💗 +${w.fansGained.toLocaleString('vi-VN')} fan trong và ngoài nước`, `⭐ Danh tiếng +${rep}`];
  };

  /* ===================================================================
     TRUYỀN HÌNH THỰC TẾ
     =================================================================== */
  const B = (G.Broadcast = {});
  B.canReality = function (a, type) {
    if (!(a.status === 'debuted' || a.publicized)) return 'Cần công khai hoặc ra mắt trước';
    if (!A().available(a)) return 'Đang không khả dụng';
    if (type === 'fixed' && a.status !== 'debuted') return 'Khách mời cố định chỉ dành cho nghệ sĩ đã ra mắt';
    const R = D.REALITY[type];
    if (a.stats.improv < (R.minImprov || 0)) return `Cần Ứng biến ${R.minImprov} (hiện ${a.stats.improv})`;
    const lastGuest = W().forArtist ? G.state.works.filter((w) => w.kind === 'reality' && w.artistIds.includes(a.id) && w.type === 'guest').reduce((m, w) => Math.max(m, w.end), -999) : -999;
    if (type === 'guest' && G.state.day - lastGuest < (R.gap || 0)) return `Vừa quay show, ${R.gap - (G.state.day - lastGuest)} ngày nữa nhà đài mới mời tiếp`;
    if (a.fans < (R.minFans || 0)) return `Cần ít nhất ${F().fmt(R.minFans)} fan`;
    if (a.reputation < (R.minRep || 0)) return `Cần danh tiếng ${R.minRep} (hiện ${a.reputation})`;
    if (G.Drama && G.Drama.active(a).length) return 'Đang dính scandal, nhà đài ngại mời';
    if (W().forArtist(a.id).some((w) => w.kind === 'reality' && w.type === 'fixed') && type === 'fixed') return 'Đang là khách mời cố định của một chương trình';
    return null;
  };
  /* Lời mời hiện có (đổi mỗi tuần) */
  B.offers = function (a) {
    const s = G.state;
    a.realityOffers = a.realityOffers && a.realityOffers.week === Math.floor(s.day / 7) ? a.realityOffers : null;
    if (!a.realityOffers) {
      const famous = U.clamp(Math.log10(a.fans + 10) / 6, 0.1, 1);
      // Nhà đài chỉ mời người đủ tiếng: ít fan thì tuần này có thể không có lời mời nào
      const OF = D.REALITY_OFFERS;
      const tier = OF.findIndex((x) => a.fans < x.fans);
      const [lo, hi] = (tier < 0 ? OF[OF.length - 1] : OF[tier]).n;
      let n = U.ri(lo, hi);
      if (a.stats.improv >= 60) n += U.chance(0.4) ? 1 : 0;
      if (G.Drama && G.Drama.active(a).length) n = 0;
      const shows = U.pickN(D.REALITY_SHOWS, Math.min(3, n));
      const fixedOk = a.status === 'debuted' && a.fans >= D.REALITY.fixed.minFans && a.reputation >= (D.REALITY.fixed.minRep || 0) && U.chance(0.45);
      a.realityOffers = {
        week: Math.floor(s.day / 7),
        list: shows.map((sh, i) => {
          const type = i === 0 && fixedOk ? 'fixed' : 'guest';
          const R = D.REALITY[type];
          return type === 'fixed'
            ? { show: sh.name, genre: sh.genre, type, weeks: U.ri(R.weeks[0], R.weeks[1]), perEp: Math.round(lerp(R.perEp[0], R.perEp[1], famous) / 1e6) * 1e6 }
            : { show: sh.name, genre: sh.genre, type, days: U.ri(R.days[0], R.days[1]), pay: Math.round(lerp(R.pay[0], R.pay[1], famous) / 1e6) * 1e6 };
        }),
      };
    }
    return a.realityOffers.list;
  };
  B.reality = function (a, offer, fromDay) {
    const s = G.state;
    const err = B.canReality(a, offer.type);
    if (err) return { ok: false, msg: err };
    if (offer.type === 'guest') {
      const plan = Sc().findPlan([a.id], [{ act: 'reality', days: offer.days }], Math.max(fromDay || s.day + 1, s.day + 1)), start = plan ? plan.start : null;
      if (start === null) return { ok: false, msg: 'Lịch quá kín.' };
      const w = W().create({ kind: 'reality', type: 'guest', title: `Khách mời "${offer.show}"`, show: offer.show, ref: { type: 'artist', id: a.id }, artistIds: [a.id], start, end: start + offer.days - 1, pay: offer.pay });
      Sc().addWork(a.id, 'reality', start, w.end, w.id, plan.slots[0]);
      a.realityOffers.list = a.realityOffers.list.filter((x) => x !== offer && x.show !== offer.show);
      A().diary(a, `Nhận lời làm khách mời "${offer.show}", quay ${offer.days} ngày từ ${U.fmtDM(start)}.`);
      G.autosave();
      return { ok: true, work: w, msg: `Đã nhận lời: ${A().name(a)} quay "${offer.show}" từ ${U.fmtDM(start)} (${offer.days} ngày, ${Sc().timeText(plan.slots[0])}).` };
    }
    // Khách mời cố định: mỗi tuần quay một ngày
    const plan = Sc().findDays([a.id], Array.from({ length: offer.weeks }, (_, i) => i * 7), 'reality', Math.max(fromDay || s.day + 2, s.day + 2)), first = plan ? plan.start : null;
    if (first === null) return { ok: false, msg: 'Lịch quá kín.' };
    const eps = [];
    for (let i = 0; i < offer.weeks; i++) eps.push({ day: first + i * 7, done: false });
    const w = W().create({ kind: 'reality', type: 'fixed', title: `Khách mời cố định "${offer.show}"`, show: offer.show, ref: { type: 'artist', id: a.id }, artistIds: [a.id], start: first, end: eps[eps.length - 1].day, eps, perEp: offer.perEp, earned: 0, fansGained: 0 });
    eps.forEach((ep) => Sc().addWork(a.id, 'reality', ep.day, ep.day, w.id, plan.slots));
    a.realityOffers.list = a.realityOffers.list.filter((x) => x !== offer && x.show !== offer.show);
    A().diary(a, `Trở thành khách mời cố định của "${offer.show}" trong ${offer.weeks} tuần!`);
    G.Social.news({ title: `${A().name(a)} gia nhập dàn khách mời cố định "${offer.show}"`, body: `Chương trình ${offer.genre} được mong chờ nhất mùa này.`, heat: 34 + Math.min(20, a.fans / 5000), tag: 'Truyền hình', ref: F().ref(a) });
    G.autosave();
    return { ok: true, work: w, msg: `${A().name(a)} quay "${offer.show}" mỗi ${U.weekday(first).toLowerCase()}, ${Sc().timeText(plan.slots)}, trong ${offer.weeks} tuần.` };
  };
  function realityMoment(a, show) {
    const sc = a.stats.improv + U.ri(-15, 15);
    const kind = sc >= 65 ? 'good' : sc >= 38 ? 'mid' : 'bad';
    return { kind, text: fill(U.pick(D.REALITY_MOMENTS[kind]), { name: A().name(a), show }) };
  }
  B.realityTick = function (w) {
    const s = G.state;
    const a = A().byId(w.artistIds[0]);
    if (!a) { w.status = 'cancelled'; return null; }
    if (w.type === 'guest') {
      if (s.day < w.end) return null;
      w.status = 'done';
      const m = realityMoment(a, w.show);
      G.Awards.bump(a, 'tv', w.end - w.start + 1);
      if (m.kind === 'good') G.Awards.bump(a, 'tvGood', 2);
      const mult = m.kind === 'good' ? 1.6 : m.kind === 'mid' ? 1 : 0.5;
      G.addIncome(Math.round(w.pay * W().share(w.artistIds)), `Cát-xê khách mời "${w.show}" – ${A().name(a)}`);
      const g = F().gain(a, D.REALITY.guest.fans * mult * (1 + a.stats.visual / 200), 0.05);
      const rep = m.kind === 'bad' ? 0 : D.REALITY.guest.rep + (m.kind === 'good' ? 1 : 0);
      a.reputation = U.clamp(a.reputation + rep, 0, 100);
      if (m.kind === 'bad') F().add(a, 0, 0, Math.round(30 + a.fans * 0.004));
      a.stats.improv = Math.min(100, a.stats.improv + (U.chance(0.5) ? 1 : 0));
      if (m.kind === 'good') { G.Memo.add(a, 'viral'); G.Social.news({ title: m.text, body: `Tập phát sóng có ${A().name(a)} đạt lượt xem cao nhất mùa.`, heat: 46, tag: 'Truyền hình', ref: F().ref(a) }); }
      else if (m.kind === 'bad' && G.Media) G.Media.post('hongbien', `🍿 ${m.text}. Mọi người xem tập mới chưa?`, a);
      A().diary(a, m.kind === 'good' ? `Quay "${w.show}" vui quá, mọi người khen mình duyên!` : m.kind === 'bad' ? `Quay "${w.show}" mình run quá, nói gì cũng vấp...` : `Quay xong "${w.show}". Cũng ổn.`);
      if (G.Drama) G.Drama.archive(w, m.kind === 'good' ? 'Được khen duyên dáng' : m.kind === 'bad' ? 'Bị chê kém tự nhiên' : 'Tròn vai');
      return [`📺 ${m.text}`, `💰 Cát-xê ${U.money(w.pay)}`, `💗 +${g.toLocaleString('vi-VN')} fan`, rep ? `⭐ Danh tiếng +${rep}` : '😶 Danh tiếng không đổi'];
    }
    // Cố định: mỗi tập
    const ep = w.eps.find((x) => x.day === s.day && !x.done);
    if (ep) {
      ep.done = true;
      if (A().available(a)) {
        const m = realityMoment(a, w.show);
        ep.kind = m.kind;
        G.Awards.bump(a, 'tv');
        if (m.kind === 'good') G.Awards.bump(a, 'tvGood');
        const pay = Math.round(w.perEp * W().share(w.artistIds));
        G.addIncome(pay, `Cát-xê tập ${w.eps.indexOf(ep) + 1} "${w.show}" – ${A().name(a)}`);
        w.earned += pay;
        const g = F().gain(a, D.REALITY.fixed.fans * (m.kind === 'good' ? 1.5 : m.kind === 'mid' ? 1 : 0.6), 0.06);
        w.fansGained += g;
        if (w.eps.filter((x) => x.done).length % 4 === 0) a.reputation = U.clamp(a.reputation + D.REALITY.fixed.rep + (m.kind === 'good' ? 1 : 0), 0, 100);
        if (m.kind === 'good' && U.chance(0.4)) G.Social.news({ title: m.text, body: 'Đoạn clip được cắt ra và lan truyền khắp Phở bò.', heat: 38, tag: 'Truyền hình', ref: F().ref(a) });
      } else { ep.missed = true; a.reputation = U.clamp(a.reputation - 1, 0, 100); }
    }
    if (s.day < w.end) return null;
    w.status = 'done';
    const good = w.eps.filter((x) => x.kind === 'good').length;
    if (G.Drama) G.Drama.archive(w, `${w.eps.length} tập · ${good} tập được khen`);
    A().diary(a, `Chia tay "${w.show}" sau ${w.eps.length} tuần. Ekip như gia đình thứ hai vậy.`);
    return [`📺 Hoàn thành ${w.eps.filter((x) => !x.missed).length}/${w.eps.length} tập "${w.show}"`, `💰 Tổng cát-xê ${U.money(w.earned)}`, `💗 +${w.fansGained.toLocaleString('vi-VN')} fan`, `🌟 ${good} tập có khoảnh khắc được khen`];
  };

  /* ===================================================================
     SHOW SỐNG CÒN
     work = { kind: 'survival', type: 'trainee'|'idol', show, weeks, entrants: [{ id, rank, out, best }], week }
     =================================================================== */
  B.survivalOpen = function (type) {
    const s = G.state;
    return !W().active().some((w) => w.kind === 'survival' && w.type === type);
  };
  B.canSurvival = function (e, type) {
    if (type === 'trainee') {
      if (F().isGroup(e) || e.status !== 'trainee') return 'Chỉ dành cho thực tập sinh';
      if (!A().available(e)) return 'Đang không khả dụng';
      if (W().forArtist(e.id).length) return 'Đang có công việc khác';
      const SR = D.SURVIVAL_REQ.trainee;
      const days = G.state.day - (e.joinDay ?? G.state.day);
      if (days < SR.days) return `Cần tập luyện ít nhất ${SR.days} ngày (mới ${Math.max(0, days)} ngày)`;
      const sk = (e.stats.vocal + e.stats.dance) / 2;
      if (sk < SR.skill) return `Hát + Nhảy trung bình ${Math.round(sk)}/${SR.skill}`;
      return null;
    }
    if (e.status !== 'debuted') return 'Chỉ dành cho ca sĩ / nhóm đã ra mắt';
    const SI = D.SURVIVAL_REQ.idol;
    if (e.fans < SI.fans) return `Cần ${F().fmt(SI.fans)} fan (hiện ${F().fmt(e.fans)})`;
    if ((e.reputation || 0) < SI.rep) return `Cần danh tiếng ${SI.rep} (hiện ${e.reputation || 0})`;
    const ms = F().active(e);
    if (!ms.every((m) => A().available(m))) return 'Có thành viên đang không khả dụng';
    return null;
  };
  B.survival = function (type, ents) {
    const s = G.state;
    const def = D.SURVIVAL_SHOWS[type];
    if (!B.survivalOpen(type)) return { ok: false, msg: 'Mùa này công ty đã có người tham gia rồi.' };
    if (!ents.length) return { ok: false, msg: 'Chọn ít nhất một người tham gia.' };
    for (const e of ents) { const err = B.canSurvival(e, type); if (err) return { ok: false, msg: `${F().name(e)}: ${err}` }; }
    const ids = ents.flatMap((e) => F().active(e).map((m) => m.id));
    // Ca sĩ, nhóm nhạc chỉ ghi hình hai ngày mỗi tuần: chọn ngày mở màn để không buổi nào trùng việc đã nhận
    const tapes = Array.from({ length: def.weeks }, (_, k) => [k * 7 + 4, k * 7 + 5]).flat();
    const start = type === 'trainee' ? Sc().firstFree(ids, def.weeks * 7, s.day + 3) : ((Sc().findDays(ids, tapes, 'survival', s.day + 3, 'day') || {}).start ?? null);
    if (start === null) return { ok: false, msg: 'Lịch quá kín.' };
    const end = start + def.weeks * 7 - 1;
    const w = W().create({
      kind: 'survival', type, show: def.name, title: `${def.name}${type === 'idol' ? ' (ca sĩ & nhóm nhạc)' : ' (thực tập sinh)'}`, ref: F().ref(ents[0]), artistIds: ids, start, end,
      entrants: ents.map((e) => ({ id: e.id, group: F().isGroup(e), rank: null, best: 99, out: false, hist: [] })), week: 0, field: def.field,
    });
    if (type === 'trainee') {
      // Sống trong trại huấn luyện suốt mùa thi
      ids.forEach((id) => Sc().addWork(id, 'survival', start, end, w.id, D.ALL_SLOTS));
      ents.forEach((a) => { if (!a.publicized) { a.publicized = true; A().diary(a, 'Tham gia show sống còn, mặt mình sắp lên sóng toàn quốc rồi!'); } });
    } else {
      // Mỗi tuần ghi hình hai ngày
      for (let k = 0; k < def.weeks; k++) ids.forEach((id) => Sc().addWork(id, 'survival', start + k * 7 + 4, start + k * 7 + 5, w.id));
    }
    G.Social.news({ title: `${s.ceo.companyName} gửi ${ents.map((e) => F().name(e)).join(', ')} tới "${def.name}"`, body: def.desc, heat: 36, tag: 'Truyền hình', ref: F().ref(ents[0]), force: true });
    G.autosave();
    return { ok: true, work: w, msg: `Đã đăng ký "${def.name}" từ ${U.fmtDM(start)}, kéo dài ${def.weeks} tuần.` };
  };
  function survScore(e, type) {
    const ms = F().members(e);
    const avg = (k) => ms.reduce((t, m) => t + m.stats[k], 0) / ms.length;
    const base = type === 'trainee' ? avg('vocal') * 0.3 + avg('dance') * 0.3 + avg('visual') * 0.25 + avg('improv') * 0.15 : avg('vocal') * 0.4 + avg('dance') * 0.35 + avg('improv') * 0.25;
    return base + Math.log10(e.fans + 10) * 4 + U.ri(-8, 8);
  }
  /* Hạng trong đấu trường ảo: điểm càng cao càng đứng đầu */
  const rankOf = (score, field) => U.clamp(Math.round(field * (1 - U.clamp((score - 30) / 55, 0, 1)) + U.ri(-1, 1)), 1, field);
  /* Vòng thi theo số tuần (tính từ 0) */
  B.roundAt = function (type, week) {
    const plan = D.SURVIVAL_PLAN[type];
    let acc = 0;
    for (let i = 0; i < plan.length; i++) { acc += plan[i].weeks; if (week < acc) return { r: plan[i], idx: i, last: week === acc - 1, first: week === acc - plan[i].weeks }; }
    return { r: plan[plan.length - 1], idx: plan.length - 1, last: true, first: false };
  };
  /* Trạng thái hiện tại của một người/nhóm trong show: vòng thi, đang làm gì, thứ hạng tạm thời */
  B.survivalStatus = function (w, x) {
    const s = G.state;
    const def = D.SURVIVAL_SHOWS[w.type];
    const plan = D.SURVIVAL_PLAN[w.type];
    const field = w.fieldNow || w.field || def.field;
    if (s.day < w.start) return { round: 'Chờ khởi quay', roundNo: 0, rounds: plan.length, activity: `Chuẩn bị vào trại huấn luyện từ ${U.fmtDM(w.start)}`, rank: null, field, week: 0, dow: -1 };
    const d = s.day - w.start;
    const week = Math.min(def.weeks - 1, Math.floor(d / 7));
    const { r, idx, last } = B.roundAt(w.type, week);
    const dow = d % 7;
    const train = fill(r.train, { theme: w.theme || 'Chạm Tới Ước Mơ' });
    let act;
    if (x && x.quit) act = 'Đã rút lui giữa chừng';
    else if (x && x.out) act = `Đã dừng chân ở ${x.outRound || 'vòng trước'}`;
    else if (w.status !== 'active') act = x && x.final ? `Kết thúc với hạng ${x.final} chung cuộc` : 'Chương trình đã kết thúc';
    else if (w.type === 'idol' && dow < 4) act = `${train} (tập ở công ty)`;
    else if (dow <= 3) act = train;
    else if (dow <= 5) act = r.stage;
    else act = w.type === 'trainee' && idx === plan.length - 1 ? D.SURVIVAL_WAIT.final : last && r.cut ? D.SURVIVAL_WAIT.cut : D.SURVIVAL_WAIT.normal;
    return { round: r.name, roundNo: idx + 1, rounds: plan.length, activity: act, rank: x ? x.rank : null, field, week: week + 1, dow };
  };
  /* Người/nhóm của công ty đang thi (để hiện ở hồ sơ, lịch) */
  B.survivalOf = function (e) {
    const ids = new Set([e.id, ...(e.groupId ? [e.groupId] : [])]);
    for (const w of W().active().filter((x) => x.kind === 'survival')) {
      const x = w.entrants.find((en) => ids.has(en.id) || (en.group && F().members(G.Company.group(en.id) || { members: [] }).some((m) => m.id === e.id)));
      if (x) return { w, x, st: B.survivalStatus(w, x) };
    }
    return null;
  };
  /* Một người rút khỏi show (nhập viện, rời công ty). Trả về true nếu công ty vẫn còn người đang thi */
  B.survivalLeave = function (w, a) {
    const x = w.entrants.find((en) => !en.group && en.id === a.id);
    if (x && !x.out) { x.out = true; x.quit = true; x.outWeek = Math.max(1, w.week); x.outRound = 'giữa chừng'; }
    const left = w.entrants.filter((en) => !en.out && (!en.group || ((G.Company.group(en.id) || {}).members || []).some((id) => id !== a.id && w.artistIds.includes(id))));
    if (!left.length) return false;
    if (w.ref.id === a.id) w.ref = { type: left[0].group ? 'group' : 'artist', id: left[0].id };
    if (x) A().diary(a, `Phải rút khỏi "${w.show}" giữa chừng. Các bạn thi thay phần mình nhé.`);
    return true;
  };
  B.survivalTick = function (w) {
    const s = G.state;
    const def = D.SURVIVAL_SHOWS[w.type];
    if (!w.theme) w.theme = U.pick(D.SURVIVAL_THEMES);
    if (s.day < w.start || (s.day - w.start + 1) % 7 !== 0) return s.day >= w.end ? B.survivalEnd(w) : null;
    const { r, last } = B.roundAt(w.type, w.week);
    w.week++;
    const round = r.name;
    const base = w.field || def.field;
    const field = w.fieldNow || base;
    const cut = last && r.cut ? r.cut : 99;
    const alive = w.entrants.filter((x) => !x.out);
    const rows = [];
    const taken = new Set();
    alive.forEach((x) => {
      const e = x.group ? G.Company.group(x.id) : A().byId(x.id);
      if (!e) { x.out = true; return; }
      const prev = x.rank;
      // Thứ hạng tính trên toàn bộ thí sinh ban đầu, rồi gói lại trong số người còn trụ lại
      x.rank = Math.min(field, rankOf(survScore(e, w.type) + (prev ? (field - prev) / field * 6 : 0), base));
      // Mỗi thứ hạng chỉ một người: trùng thì xếp sau
      while (taken.has(x.rank) && x.rank < field) x.rank++;
      while (taken.has(x.rank) && x.rank > 1) x.rank--;
      taken.add(x.rank);
      x.best = Math.min(x.best, x.rank);
      x.hist.push(x.rank);
      // Phát sóng: fan tăng theo thứ hạng
      const k = x.rank <= 3 ? 3 : x.rank <= 11 ? 1.8 : 1;
      const g = F().gain(e, (w.type === 'trainee' ? 1200 : 1800) * k * U.rf(0.8, 1.2), 0.2);
      x.fans = (x.fans || 0) + g;
      F().members(e).forEach((m) => { const st = U.pick(['vocal', 'dance', 'improv']); if (U.chance(0.6)) m.stats[st] = Math.min(100, m.stats[st] + 1); });
      if (x.rank <= 5 || U.chance(0.3)) {
        const move = prev ? (x.rank < prev ? 'vươn lên' : x.rank > prev ? 'tụt xuống' : 'giữ vững') : 'đứng';
        G.Social.news({ title: fill(U.pick(D.SURVIVAL_TEXT.rank), { week: w.week, show: w.show, name: F().name(e), rank: x.rank, move }), body: `${round}: ${x.rank <= 3 ? 'màn trình diễn được khen hết lời' : x.rank >= field * 0.7 ? 'cần bứt phá ở vòng sau' : 'phong độ ổn định'}.`, heat: 30 + Math.max(0, 20 - x.rank), tag: 'Truyền hình', ref: F().ref(e), rookie: true });
      }
      const row = { id: x.id, name: F().name(e), rank: x.rank, prev, out: false };
      // Vòng loại trừ
      if (x.rank > cut) {
        x.out = true; x.outWeek = w.week; x.outRound = round; row.out = true;
        F().members(e).forEach((m) => { dropSched(m.id, w.id, s.day + 1); m.mood = U.clamp(m.mood - 8, 0, 100); A().diary(m, `Dừng chân ở ${round.toLowerCase()} "${w.show}" với hạng ${x.rank}. Tiếc lắm, nhưng mình đã cố hết sức.`); });
        if (w.type === 'idol') { F().add(e, 0, 0, Math.round(e.fans * 0.01)); if (G.Media) G.Media.post('hongbien', `🍿 ${fill(U.pick(D.SURVIVAL_TEXT.lowIdol), { name: F().name(e), show: w.show })}`, e.members ? null : e); }
      } else F().members(e).forEach((m) => A().diary(m, `Tuần ${w.week} "${w.show}" (${round}): xếp hạng ${x.rank}/${field}.`));
      rows.push(row);
    });
    if (cut < 99) w.fieldNow = cut;
    if (rows.length && s.day < w.end) s.eventQueue.push({ type: 'survivalRank', workId: w.id, week: w.week, round, field, cut: cut < 99 ? cut : null, final: s.day >= w.end, rows });
    if (G.Media && alive.length && U.chance(0.6)) {
      const top = alive.filter((x) => x.rank).sort((a, b) => a.rank - b.rank)[0];
      const e = top && (top.group ? G.Company.group(top.id) : A().byId(top.id));
      if (e) G.Media.post('hautruong', `🎒 "${w.show}" tuần ${w.week} (${round}): ${F().name(e)} hạng ${top.rank}. Hậu trường tập luyện tới 3 giờ sáng!`, e.members ? null : e, { pool: 'praise' });
    }
    return s.day >= w.end ? B.survivalEnd(w) : null;
  };
  B.survivalEnd = function (w) {
    const s = G.state;
    if (w.status !== 'active') return null;
    w.status = 'done';
    const lines = [`⚔️ Khép lại "${w.show}"`];
    const pgName = G.ProjectGroup ? G.ProjectGroup.nameFor(G.ProjectGroup.list().length) : 'T11';
    w.entrants.forEach((x) => {
      const e = x.group ? G.Company.group(x.id) : A().byId(x.id);
      if (!e) return;
      if (x.quit) { lines.push(`🌙 ${F().name(e)}: rút lui giữa chừng`); return; }
      const final = x.rank;
      if (w.type === 'trainee') {
        if (!x.out && final <= (D.SURVIVAL_TOP || 11)) {
          e.debutHype = 1.6;
          e.reputation = U.clamp(e.reputation + 8, 0, 100);
          F().gain(e, 6000 + (12 - final) * 1500, 0.25);
          G.Social.news({ title: fill(U.pick(D.SURVIVAL_TEXT.winTrainee), { name: A().name(e), rank: final, show: w.show, group: pgName }), body: `Nhóm dự án ${pgName} sẽ hoạt động 6 tháng trước khi các thành viên trở về công ty.`, heat: 70, tag: 'Truyền hình', ref: F().ref(e), force: true });
          lines.push(`🏆 ${A().name(e)}: hạng ${final} chung cuộc, ra mắt nhóm dự án ${pgName} trong 6 tháng`);
          (w.top11 = w.top11 || []).push({ id: e.id, rank: final });
        } else {
          e.debutHype = Math.max(e.debutHype || 1, x.best <= 15 ? 1.35 : 1.15);
          e.reputation = U.clamp(e.reputation + (x.best <= 15 ? 4 : 2), 0, 100);
          if (x.best <= 15) G.Social.news({ title: fill(U.pick(D.SURVIVAL_TEXT.topTrainee), { name: A().name(e), rank: final, show: w.show, company: s.ceo.companyName }), body: 'Fan đã lập sẵn tài khoản đếm ngược ngày ra mắt.', heat: 48, tag: 'Truyền hình', ref: F().ref(e), force: true });
          lines.push(`🌱 ${A().name(e)}: ${x.out ? `dừng ở tuần ${x.outWeek}` : `hạng ${final}`} · cao nhất hạng ${x.best} · ra mắt sẽ được chú ý hơn`);
        }
        A().diary(e, `Kết thúc "${w.show}" với thứ hạng cao nhất là ${x.best}. Một hành trình đáng nhớ.`);
      } else {
        const name = F().name(e);
        if (!x.out && final === 1) {
          e.reputation = U.clamp(e.reputation + 12, 0, 100);
          F().gain(e, 15000 + e.fans * 0.1, 0.25);
          if (e.fandom) e.fandom.loyalty = U.clamp(e.fandom.loyalty + 6, 0, 100);
          G.Social.news({ title: fill(U.pick(D.SURVIVAL_TEXT.winIdol), { name, show: w.show }), body: 'Chiến thắng mở ra loạt lời mời quảng cáo và lưu diễn.', heat: 85, tag: 'Truyền hình', ref: F().ref(e), force: true });
          lines.push(`🏆 ${name} vô địch! Danh tiếng +12`);
        } else if (!x.out && final <= 3) {
          e.reputation = U.clamp(e.reputation + 6, 0, 100);
          F().gain(e, 7000 + e.fans * 0.05, 0.2);
          lines.push(`🥈 ${name}: top ${final} chung cuộc · danh tiếng +6`);
        } else {
          e.reputation = U.clamp(e.reputation + (x.best <= 5 ? 2 : -2), 0, 100);
          lines.push(`${x.best <= 5 ? '🙂' : '😣'} ${name}: ${x.out ? `bị loại tuần ${x.outWeek}` : `hạng ${final}`} · cao nhất hạng ${x.best}`);
        }
        F().members(e).forEach((m) => A().diary(m, `Kết thúc "${w.show}", thứ hạng cao nhất là ${x.best}.`));
      }
      x.final = final;
    });
    if (G.Drama) G.Drama.archive(w, lines[1] ? lines[1].replace(/^\S+\s/, '') : '');
    // Đêm chung kết có hình động riêng (thay cho hộp thoại kết quả thường)
    const fev = { type: 'survivalFinal', workId: w.id, lines, critical: true };
    s.eventQueue.push(fev);
    if (w.type === 'trainee' && G.ProjectGroup) { const pg = G.ProjectGroup.form(w); if (pg) { fev.pgId = pg.id; lines.push(`🌟 Nhóm dự án "${pg.name}" ra mắt ngày ${U.fmtDM(pg.debutDay)}, hoạt động 6 tháng`); } }
    return null;
  };

  /* ===================================================================
     LIVESTREAM (1–2 giờ buổi tối, không chiếm cả ngày)
     s.lives = [{ id, artistId, day, hours, done }]
     =================================================================== */
  /* Người lớn livestream 20:00; người dưới 18 tuổi livestream buổi chiều để không phạm giờ nghỉ tối */
  B.liveSlot = (a, day) => (Sc().isMinor(a, day) || (G.Height && G.Height.noNight(a)) ? 3 : D.EVENING);
  B.liveHour = (l) => ((l.slot ?? D.EVENING) === D.EVENING ? '20:00' : '16:00');
  B.canLive = function (a, day) {
    const s = G.state, slot = B.liveSlot(a, day);
    if (!(a.status === 'debuted' || a.publicized)) return 'Cần công khai hoặc ra mắt trước';
    if (day < s.day || (day === s.day && s.minute >= (slot === D.EVENING ? 20 : 16) * 60)) return 'Đã quá giờ livestream hôm nay';
    if ((s.lives || []).some((l) => l.artistId === a.id && l.day === day)) return 'Ngày này đã có lịch livestream';
    if (day < Sc().backDay(a.id)) return a.hospital ? 'Đang nằm viện' : a.leave ? G.Leave.label(a) : 'Đang hồi phục';
    const clash = Sc().clashes(a.id, [slot], day, day);
    return clash.length ? Sc().clashText(clash) : null;
  };
  B.addLive = function (a, day, hours) {
    const s = G.state;
    const err = B.canLive(a, day);
    if (err) return { ok: false, msg: err };
    s.lives = (s.lives || []).filter((l) => !l.done || s.day - l.day < 30);
    s.lives.push({ id: U.uid('lv'), artistId: a.id, day, slot: B.liveSlot(a, day), hours: U.clamp(hours || 1, 1, 2), done: false });
    G.autosave();
    return { ok: true, msg: `Đã hẹn livestream ${hours} giờ cho ${A().name(a)} lúc ${B.liveHour(s.lives[s.lives.length - 1])} ngày ${U.fmtDM(day)}.` };
  };
  B.livesOn = (id, day) => (G.state.lives || []).filter((l) => l.artistId === id && l.day === day);
  B.cancelLive = function (lid) { const s = G.state; s.lives = (s.lives || []).filter((l) => l.id !== lid); G.autosave(); };
  B.runLives = function () {
    const s = G.state;
    const out = [];
    (s.lives || []).forEach((l) => {
      if (l.done || l.day !== s.day) return;
      l.done = true;
      const a = A().byId(l.artistId);
      if (!a || !A().available(a)) { l.skipped = true; return; }
      const h = l.hours;
      G.Awards.bump(a, 'live');
      a.stats.stamina = U.clamp(a.stats.stamina - U.ri(D.LIVESTREAM.drain[0], D.LIVESTREAM.drain[1]) * h, 0, 100);
      const core = Math.round((a.fanCore * 0.012 + 15 + a.stats.improv / 4) * h);
      const casual = Math.round((a.fanCasual * 0.004 + 10) * h);
      F().add(a, casual, core, 0);
      if (a.fandom) a.fandom.loyalty = U.clamp(a.fandom.loyalty + 0.8 * h, 0, 100);
      a.mood = U.clamp(a.mood + 3, 0, 100);
      let note = fill(U.pick(D.LIVESTREAM.normal), { name: A().name(a) });
      if (a.stats.improv >= 70 && U.chance(0.25)) {
        note = fill(U.pick(D.LIVESTREAM.funny), { name: A().name(a) });
        const g = F().gain(a, 800 + a.stats.improv * 15, 0.25);
        G.Memo.add(a, 'viral');
        G.Social.news({ title: note, body: `Clip cắt từ buổi livestream đạt hàng triệu lượt xem, thêm ${g.toLocaleString('vi-VN')} người theo dõi.`, heat: 44, tag: 'Tin nóng', ref: F().ref(a) });
      } else if (a.stats.improv < 35 && U.chance(0.06)) {
        note = fill(U.pick(D.LIVESTREAM.slip), { name: A().name(a) });
        if (a.status === 'debuted' && G.Drama) G.Drama.scandal(a, 'slip');
      }
      l.note = note;
      A().diary(a, `Livestream ${h} giờ với fan, có thêm ${core.toLocaleString('vi-VN')} fan cứng.`);
      A().checkStamina(a);
      out.push(note);
    });
    if (out.length && G.UI && !G.Time.skipping) G.UI.toast(`📡 ${out[0]}`);
  };

  /* ---------- Tick hằng ngày cho các công việc V4 ---------- */
  B.tick = function (w) {
    if (w.kind === 'tour') return T.tick(w);
    if (w.kind === 'reality') return B.realityTick(w);
    if (w.kind === 'survival') return B.survivalTick(w);
    return null;
  };
  B.KINDS = ['tour', 'reality', 'survival'];
  B.label = (w) => ({ tour: 'Lưu diễn', reality: w.type === 'fixed' ? 'Khách mời cố định' : 'Truyền hình thực tế', survival: 'Show sống còn' })[w.kind];
})();

/* V4: điểm nối vào vòng lặp ngày (gọi từ time.js) */
(function () {
  const G = (window.G = window.G || {});
  G.V4 = {
    morning() { G.Awards.morning(); },
    evening() {
      G.Broadcast.runLives();
      G.Marriage.daily();
      G.Roommate.daily();
      G.RandomEv.daily();
      G.Media.daily();
      if (G.Inbox) G.Inbox.daily();
    },
    monthly() { G.Height.monthly(); },
  };
  G.Family.install();
  G.Media.install();
})();
