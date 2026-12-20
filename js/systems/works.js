/* Công việc của nghệ sĩ: việc đối tác (đàm phán & lời mời), album, biểu diễn, thử vai & đóng phim.
   Mỗi công việc = { id, kind, title, ref (chủ thể: nghệ sĩ/nhóm), artistIds, start, end, status, ... } */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;
  const F = () => G.Fans;
  const Sc = () => G.Schedule;
  const A = () => G.Artists;

  const W = (G.Works = {});

  W.byId = (id) => G.state.works.find((w) => w.id === id);
  W.active = () => G.state.works.filter((w) => w.status === 'active');
  W.forArtist = (id) => W.active().filter((w) => w.artistIds.includes(id));
  W.upcomingFor = (e) => W.active().filter((w) => (w.ref.id === e.id || (F().isGroup(e) && w.ref.id === e.id)) && ['album', 'show', 'acting'].includes(w.kind));
  W.partner = (id) => D.PARTNERS.find((p) => p.id === id);
  W.label = (w) => w.title;

  function newWork(o) {
    const s = G.state;
    const w = Object.assign({ id: U.uid('w'), status: 'active', createdDay: s.day }, o);
    s.works.push(w);
    if (s.works.length > 160) s.works = s.works.filter((x) => x.status === 'active' || x.end >= s.day - 120);
    return w;
  }

  /* Tỷ lệ công ty hưởng (thực tập sinh chưa có hợp đồng: công ty giữ toàn bộ thù lao) */
  W.share = function (ids) {
    const ms = ids.map((id) => A().byId(id)).filter(Boolean);
    if (!ms.length) return 0.6;
    return ms.reduce((t, a) => t + (a.contract && a.status === 'debuted' ? a.contract.companyShare : 1), 0) / ms.length;
  };
  const canPublic = (a) => a.status === 'debuted' || a.publicized;

  /* ================= ĐỐI TÁC & VIỆC NGOÀI ================= */
  W.meets = function (a, p) {
    const miss = [];
    if (!canPublic(a)) miss.push('Chưa công khai');
    if (a.reputation < p.req.rep) miss.push(`Danh tiếng ${a.reputation}/${p.req.rep}`);
    if (a.fans < p.req.fans) miss.push(`Fan ${F().fmt(a.fans)}/${F().fmt(p.req.fans)}`);
    Object.entries(p.req.stat).forEach(([k, v]) => { if (a.stats[k] < v) miss.push(`${D.STATS[k].name} ${a.stats[k]}/${v}`); });
    return { ok: miss.length === 0, miss };
  };
  W.cooldown = (p) => Math.max(0, (G.state.partnerCooldown[p.id] || 0) - G.state.day);

  W.negChance = function (a, p, t) {
    const over = U.clamp((a.reputation - p.req.rep) / 200 + (a.fans / p.req.fans - 1) * 0.015 + (a.stats.improv - 40) / 400, 0, 0.18);
    return U.clamp(t.chance + over, 0.05, 0.98);
  };
  W.negotiate = function (a, p, tierKey) {
    const s = G.state;
    const t = D.NEGOTIATE.find((x) => x.key === tierKey);
    if (p.invitedOnly) return { ok: false, msg: `${p.name} chỉ làm việc qua lời mời.` };
    if (W.cooldown(p)) return { ok: false, msg: `${p.name} chưa muốn gặp lại, thử lại sau ${W.cooldown(p)} ngày.` };
    const chk = W.meets(a, p);
    if (!chk.ok) return { ok: false, msg: 'Chưa đủ điều kiện: ' + chk.miss.join(', ') };
    if (!A().available(a)) return { ok: false, msg: `${A().name(a)} đang không khả dụng.` };
    const chance = W.negChance(a, p, t);
    if (!U.chance(chance)) {
      s.partnerCooldown[p.id] = s.day + D.PARTNER_COOLDOWN;
      A().diary(a, `Buổi đàm phán với ${p.name} không thành. Lần sau phải chuẩn bị kỹ hơn.`);
      G.autosave();
      return { ok: false, failed: true, msg: `${p.name} từ chối mức giá này. ${D.PARTNER_COOLDOWN} ngày nữa mới đàm phán lại được.` };
    }
    const pay = Math.round(p.job.pay * t.mult / 100000) * 100000;
    const w = W.bookJob(a, p, pay, false);
    if (!w) return { ok: false, msg: 'Lịch kín quá, không còn ngày trống trong năm nay.' };
    return { ok: true, work: w, msg: `Chốt hợp đồng ${U.moneyShort(pay)}! ${A().name(a)} đi làm từ ${U.fmtDM(w.start)}.` };
  };

  W.bookJob = function (a, p, pay, invited) {
    const s = G.state;
    const start = Sc().firstFree([a.id], p.job.days, s.day + 1);
    if (start === null) return null;
    const w = newWork({ kind: 'job', title: `${p.job.title} – ${p.name}`, ref: { type: 'artist', id: a.id }, artistIds: [a.id], start, end: start + p.job.days - 1, partnerId: p.id, pay, invited });
    Sc().addWork(a.id, 'job', w.start, w.end, w.id);
    A().diary(a, `Nhận lời ${p.job.title.toLowerCase()} cho ${p.name}${invited ? ' (được mời)' : ''}.`);
    G.autosave();
    return w;
  };

  /* Mỗi sáng: đối tác có thể gửi lời mời (kể cả nhãn hàng chỉ nhận lời mời) */
  W.rollInvites = function () {
    const s = G.state;
    if (s.eventQueue.some((e) => e.type === 'invite')) return;
    const pool = U.shuffle(s.artists.filter((a) => A().available(a) && canPublic(a)));
    for (const a of pool) {
      if (!U.chance(D.INVITE_CHANCE + Math.min(0.06, a.reputation / 1500))) continue;
      const ps = D.PARTNERS.filter((p) => W.meets(a, p).ok && !W.cooldown(p)).sort((x, y) => y.tier - x.tier);
      if (!ps.length) continue;
      const p = ps[0].invitedOnly || U.chance(0.6) ? ps[0] : U.pick(ps);
      s.eventQueue.push({ type: 'invite', artistId: a.id, partnerId: p.id, pay: Math.round(p.job.pay * U.rf(1.05, 1.25) / 100000) * 100000 });
      return;
    }
  };
  W.acceptInvite = function (ev) {
    const a = A().byId(ev.artistId), p = W.partner(ev.partnerId);
    if (!a || !p) return { ok: false, msg: 'Lời mời không còn hiệu lực.' };
    const w = W.bookJob(a, p, ev.pay, true);
    if (!w) return { ok: false, msg: 'Lịch kín, không nhận được.' };
    return { ok: true, msg: `Đã nhận lời ${p.name}. Bắt đầu ${U.fmtDM(w.start)}.` };
  };
  W.declineInvite = function (ev) { G.state.partnerCooldown[ev.partnerId] = G.state.day + 3; };

  function completeJob(w) {
    const a = A().byId(w.artistIds[0]);
    const p = W.partner(w.partnerId);
    if (!a || !p) return;
    const share = W.share(w.artistIds);
    G.addIncome(w.pay * share, `Thù lao ${p.name} – ${A().name(a)}`);
    a.reputation = U.clamp(a.reputation + p.job.rep, 0, 100);
    const g = F().gain(a, p.job.fans * U.rf(0.75, 1.25) * (0.7 + a.stats.visual / 120), 0.12);
    A().diary(a, `Hoàn thành ${p.job.title.toLowerCase()} với ${p.name}. Có thêm ${g.toLocaleString('vi-VN')} fan.`);
    G.Social.news({ title: p.tier >= 4 ? `Chấn động: ${A().name(a)} được ${p.name} chọn làm gương mặt chính` : `${A().name(a)} xuất hiện trong ${p.job.title.toLowerCase()} của ${p.name}`, body: `Thù lao được cho là khoảng ${U.moneyShort(w.pay)}.`, heat: p.tier * 16 + (w.invited ? 8 : 0) + U.ri(0, 8), tag: D.DISTRICTS[p.district].name, ref: w.ref });
    return [`💰 Thù lao: ${U.money(w.pay)} (công ty hưởng ${Math.round(share * 100)}%)`, `⭐ Danh tiếng +${p.job.rep}`, `💗 +${g.toLocaleString('vi-VN')} fan`];
  }

  /* ================= ÂM NHẠC ================= */
  W.crewSkill = (c, perf) => (c === 'self' ? perf * 0.8 : D.CREW_TIERS[c].skill);
  function perfOf(ids) {
    const ms = ids.map((id) => A().byId(id)).filter(Boolean);
    if (!ms.length) return 0;
    return ms.reduce((t, m) => t + m.stats.vocal * 0.55 + m.stats.dance * 0.25 + m.stats.visual * 0.2, 0) / ms.length;
  }
  function selfSkill(ids) {
    const ms = ids.map((id) => A().byId(id)).filter(Boolean);
    return ms.length ? Math.max(...ms.map((m) => m.stats.vocal * 0.5 + m.stats.improv * 0.5)) : 0;
  }

  /* Báo giá album. o: { e, type, titles, mvs, crew:{song,arr,mv}, guest, members } */
  W.albumQuote = function (o) {
    const t = D.ALBUM_TYPES[o.type];
    const crew = o.crew;
    const song = crew.song === 'self' ? D.SELF_COMPOSE_FEE * o.titles : D.CREW_TIERS[crew.song].fee * o.titles;
    const arr = crew.arr === 'self' ? D.SELF_COMPOSE_FEE : Math.round(D.CREW_TIERS[crew.arr].fee * 0.6);
    const mv = o.mvs * (D.MV_BASE + D.CREW_TIERS[crew.mv].fee);
    const guest = t.guest && o.guest != null ? D.GUEST_ARTISTS[o.guest].fee : 0;
    const days = t.days + o.mvs * D.MV_DAYS;
    return { base: t.base, song, arr, mv, guest, total: t.base + song + arr + mv + guest, days };
  };

  W.startAlbum = function (o) {
    const s = G.state;
    const e = o.e;
    const t = D.ALBUM_TYPES[o.type];
    const ids = o.members && o.members.length ? o.members : F().members(e).map((m) => m.id);
    if (e.status !== 'debuted') return { ok: false, msg: 'Cần ra mắt trước khi phát hành nhạc.' };
    if (!ids.length) return { ok: false, msg: 'Chưa chọn thành viên.' };
    if (ids.some((id) => !A().available(A().byId(id)))) return { ok: false, msg: 'Có thành viên đang nằm viện hoặc hồi phục.' };
    if (o.mvs > o.titles) return { ok: false, msg: 'Số MV không vượt quá số bài chủ đề.' };
    if ((o.crew.song === 'self' || o.crew.arr === 'self') && selfSkill(ids) < 35) return { ok: false, msg: 'Chưa ai đủ khả năng tự sáng tác (cần Thanh nhạc + Ứng biến tốt hơn).' };
    if (t.partner && !o.partnerRef) return { ok: false, msg: 'Chọn nghệ sĩ để hợp tác.' };
    if (t.guest && o.guest == null) return { ok: false, msg: 'Chọn khách mời góp giọng.' };
    const q = W.albumQuote(o);
    if (!G.canAfford(q.total)) return { ok: false, msg: `Cần ${U.money(q.total)} để sản xuất.` };
    const allIds = t.partner ? [...new Set([...ids, ...F().members(F().entity(o.partnerRef)).map((m) => m.id)])] : ids;
    const start = Sc().firstFree(allIds, q.days, s.day + 1);
    if (start === null) return { ok: false, msg: 'Lịch quá kín.' };
    const perf = perfOf(ids);
    const sw = o.crew.song === 'self' ? selfSkill(ids) * 0.85 : D.CREW_TIERS[o.crew.song].skill;
    const ar = o.crew.arr === 'self' ? selfSkill(ids) * 0.8 : D.CREW_TIERS[o.crew.arr].skill;
    const mv = o.mvs ? D.CREW_TIERS[o.crew.mv].skill : perf;
    const quality = Math.round(U.clamp(sw * 0.35 + ar * 0.2 + perf * 0.3 + mv * 0.15 + U.ri(-7, 7), 10, 100));
    G.spend(q.total, `Sản xuất ${t.name} – ${F().name(e)}`);
    const title = (o.name || '').trim().slice(0, 30) || U.pick(['Mùa Hè Rực Rỡ', 'Đêm Không Ngủ', 'Gửi Em Ngàn Sao', 'Tim Đập Nhanh', 'Bước Ra Ánh Sáng', 'Lặng Thầm', 'Hello Tomorrow', 'Pastel']);
    const recEnd = start + t.days - 1;
    const w = newWork({
      kind: 'album', type: o.type, title: `${t.name} "${title}"`, name: title, ref: F().ref(e), artistIds: allIds, start, end: start + q.days - 1,
      recEnd, titles: o.titles, mvs: o.mvs, quality, cost: q.total, guest: o.guest, partnerRef: o.partnerRef || null, self: o.crew.song === 'self',
    });
    allIds.forEach((id) => { Sc().addWork(id, 'record', start, recEnd, w.id); if (o.mvs) Sc().addWork(id, 'mvshoot', recEnd + 1, w.end, w.id); });
    F().members(e).forEach((m) => A().diary(m, `Bắt đầu thu âm ${t.name} "${title}". Phát hành ngày ${U.fmtDate(w.end)}.`));
    G.autosave();
    return { ok: true, work: w, msg: `Đã lên kế hoạch ${t.name}. Phát hành ${U.fmtDate(w.end)}.` };
  };

  function completeAlbum(w) {
    const s = G.state;
    const e = F().entity(w.ref);
    if (!e) return;
    const t = D.ALBUM_TYPES[w.type];
    const loyal = F().loyalty(e);
    const q = w.quality / 70;
    const teasers = s.posts.filter((p) => p.ref.id === e.id && p.type === 'teaser' && p.day >= w.start - 14).length;
    const hype = 1 + (w.titles - 1) * 0.08 + Math.min(0.3, teasers * 0.1);
    const copies = t.price ? Math.round((e.fanCore * (0.5 + loyal / 100) * 1.1 + e.fanCasual * 0.03) * q * t.mult * hype * U.rf(0.85, 1.15)) : 0;
    let streams = Math.round((e.fanCasual * 2 + e.fanCore * 6 + 300) * q * q * t.mult * hype * 30 * U.rf(0.8, 1.2));
    let guestFans = 0;
    if (t.guest && w.guest != null) { const g = D.GUEST_ARTISTS[w.guest]; guestFans = Math.round(g.fans * 0.012 * q); streams += Math.round(g.fans * 3 * q); }
    const share = W.share(w.artistIds);
    const revenue = Math.round((copies * t.price + streams * 22) * share);
    G.addIncome(revenue, `Doanh thu ${w.title}`);
    const g = F().gain(e, copies * 0.15 + streams / 500 + guestFans, 0.12);
    if (w.partnerRef) { const pe = F().entity(w.partnerRef); if (pe) { F().gain(pe, g * 0.6, 0.1); F().markActive(pe); } }
    let repD = w.quality >= 78 ? 3 : w.quality >= 55 ? 1 : 0;
    if (w.quality < 35) { F().add(e, 0, 0, Math.round(e.fans * 0.03)); repD = -1; }
    e.reputation = U.clamp(e.reputation + repD, 0, 100);
    if (e.fandom) e.fandom.loyalty = U.clamp(e.fandom.loyalty + 2, 0, 100);
    const rank = Math.max(1, Math.round(100 - Math.log10(streams + 10) * 9 - w.quality * 0.35));
    w.result = { copies, streams, revenue, rank };
    F().members(e).forEach((m) => { m.mood = U.clamp(m.mood + 10, 0, 100); A().diary(m, `${w.title} đã phát hành! Hạng ${rank} trên bảng xếp hạng.`); });
    G.Social.news({ title: rank <= 3 ? `${w.title} của ${F().name(e)} chiếm hạng ${rank} bảng xếp hạng!` : `${F().name(e)} phát hành ${w.title}`, body: `${copies ? `Bán ${copies.toLocaleString('vi-VN')} bản tuần đầu. ` : ''}${G.Fans.fmt(streams)} lượt nghe trong tháng.`, heat: 20 + Math.min(55, Math.log10(copies + streams / 50 + 1) * 10) + (rank <= 10 ? 10 : 0), tag: 'Âm nhạc', ref: w.ref });
    return [`💿 ${copies ? `${copies.toLocaleString('vi-VN')} bản album · ` : ''}${G.Fans.fmt(streams)} lượt nghe`, `📈 Hạng ${rank} · Chất lượng ${w.quality}/100`, `💰 Doanh thu công ty: ${U.money(revenue)}`, `💗 +${g.toLocaleString('vi-VN')} fan`];
  }

  /* ================= BIỂU DIỄN ================= */
  W.startShow = function (e, key) {
    const s = G.state;
    const t = D.SHOW_TYPES[key];
    const ids = F().members(e).map((m) => m.id);
    if (e.status !== 'debuted') return { ok: false, msg: 'Cần ra mắt trước khi biểu diễn.' };
    if (e.fans < t.fans) return { ok: false, msg: `Cần ít nhất ${t.fans.toLocaleString('vi-VN')} fan.` };
    if (ids.some((id) => !A().available(A().byId(id)))) return { ok: false, msg: 'Có thành viên đang nằm viện hoặc hồi phục.' };
    if (!G.canAfford(t.venue)) return { ok: false, msg: `Cần ${U.money(t.venue)} thuê địa điểm.` };
    const len = t.prep + t.perform;
    const start = Sc().firstFree(ids, len, s.day + 1);
    if (start === null) return { ok: false, msg: 'Lịch quá kín.' };
    if (t.venue) G.spend(t.venue, `Thuê địa điểm ${t.name} – ${F().name(e)}`);
    const w = newWork({ kind: 'show', type: key, title: `${t.name} – ${F().name(e)}`, ref: F().ref(e), artistIds: ids, start, end: start + len - 1, perfStart: start + t.prep, cost: t.venue });
    ids.forEach((id) => { if (t.prep) Sc().addWork(id, 'rehearse', start, start + t.prep - 1, w.id); Sc().addWork(id, 'perform', w.perfStart, w.end, w.id); });
    G.autosave();
    return { ok: true, work: w, msg: `Đã chốt ${t.name} ngày ${U.fmtDM(w.perfStart)}.` };
  };

  function completeShow(w) {
    const e = F().entity(w.ref);
    if (!e) return;
    const t = D.SHOW_TYPES[w.type];
    const loyal = F().loyalty(e);
    const share = W.share(w.artistIds);
    const lines = [];
    let sold = 0, rate = 1, revenue = 0;
    if (t.capacity) {
      const cap = t.capacity * t.perform;
      const demand = (e.fanCore * (0.35 + loyal / 100) * 0.9 + e.fanCasual * 0.05) * U.rf(0.85, 1.15);
      sold = Math.min(cap, Math.round(demand));
      rate = sold / cap;
      const ticket = Math.round(sold * t.ticket * share);
      const sticks = e.fandom ? Math.round(sold * (0.15 + loyal / 250)) : 0;
      const stickRev = sticks * D.LIGHTSTICK_PRICE;
      revenue = ticket + stickRev;
      G.addIncome(ticket, `Bán vé ${w.title}`);
      if (stickRev) G.addIncome(stickRev, `Lightstick tại ${t.name} – ${e.fandom.name}`);
      lines.push(`🎟️ Bán ${sold.toLocaleString('vi-VN')}/${cap.toLocaleString('vi-VN')} vé (${Math.round(rate * 100)}%)`);
      if (sticks) lines.push(`🔦 ${sticks.toLocaleString('vi-VN')} lightstick bán ra`);
    } else {
      revenue = Math.round(t.payIn * (1 + e.reputation / 200) * share);
      G.addIncome(revenue, `Cát-xê ${w.title}`);
    }
    lines.push(`💰 Doanh thu công ty: ${U.money(revenue)}${t.venue ? ` · Chi phí địa điểm ${U.moneyShort(t.venue)}` : ''}`);
    const g = F().gain(e, t.fans * 0.06 * U.rf(0.7, 1.3) + sold * 0.06, 0.25);
    lines.push(`💗 +${g.toLocaleString('vi-VN')} fan`);
    if (e.fandom) e.fandom.loyalty = U.clamp(e.fandom.loyalty + (rate >= 0.95 ? 4 : 1.5), 0, 100);
    if (t.capacity && rate < 0.4) e.reputation = U.clamp(e.reputation - 1, 0, 100);
    else e.reputation = U.clamp(e.reputation + (rate >= 0.95 ? 2 : 1), 0, 100);
    F().members(e).forEach((m) => { m.mood = U.clamp(m.mood + (rate >= 0.6 ? 10 : -6), 0, 100); A().diary(m, rate >= 0.95 ? `${t.name} cháy vé! Biển lightstick đẹp không tả nổi.` : rate < 0.4 ? `${t.name} vắng khán giả quá... buồn ghê.` : `Diễn xong ${t.name.toLowerCase()}, mệt mà vui.`); });
    G.Social.news({ title: t.capacity ? (rate >= 0.98 ? `${t.name} của ${F().name(e)} cháy vé chỉ sau vài phút!` : rate < 0.4 ? `${t.name} của ${F().name(e)} ế vé, ghế trống la liệt` : `${F().name(e)} tổ chức ${t.name.toLowerCase()} thành công`) : `${F().name(e)} khuấy động ${t.name.toLowerCase()}`, body: lines[0].replace(/^\S+\s/, ''), heat: (t.capacity ? (rate >= 0.98 ? 50 : rate < 0.4 ? 42 : 25) : 22) + Math.min(30, t.fans / 1000), tag: 'Biểu diễn', ref: w.ref });
    return lines;
  }

  /* ================= DIỄN XUẤT ================= */
  const ROLES = { lead: ['Nam chính', 'Nữ chính'], sub: ['Nam phụ', 'Nữ phụ'], child: ['Vai nhí (nam)', 'Vai nhí (nữ)'] };
  W.refreshCastings = function (force) {
    const s = G.state;
    if (!force && s.day - s.castingDay < 7 && s.castings.length) return;
    s.castingDay = s.day;
    s.castings = s.castings.filter((c) => c.deadline >= s.day && c.taken !== true && W.active().some((w) => w.kind === 'audition' && w.castingId === c.id));
    const used = new Set(s.castings.map((c) => c.title));
    for (let i = 0; i < 6; i++) {
      const type = U.pick(['cameo', 'cameo', 'drama', 'drama', 'drama', 'film']);
      const t = D.ACTING_TYPES[type];
      const child = U.chance(0.22);
      const female = U.chance(0.5);
      const tier = child ? 'child' : type === 'cameo' ? 'cameo' : U.chance(0.4) ? 'lead' : 'sub';
      const role = tier === 'cameo' ? 'Khách mời' : ROLES[tier][female ? 1 : 0];
      let title = U.pick(D.ACTING_TITLES);
      for (let k = 0; k < 5 && used.has(title); k++) title = U.pick(D.ACTING_TITLES);
      used.add(title);
      const req = U.ri(type === 'film' ? 40 : 20, type === 'film' ? 75 : 60) + (tier === 'lead' ? 8 : 0) - (child ? 12 : 0);
      const lvl = (req - 15) / 70;
      const c = { id: U.uid('c'), type, title, genre: U.pick(D.ACTING_GENRES), role, tier, child, gender: tier === 'cameo' ? null : female ? 'Nữ' : 'Nam', req: Math.max(10, req), deadline: s.day + U.ri(10, 20) };
      if (type === 'drama') { c.episodes = U.pick(t.episodes); c.days = Math.round(c.episodes / D.EPISODES_PER_MONTH * 30); c.pay = Math.round((t.pay[0] + (t.pay[1] - t.pay[0]) * lvl) * (tier === 'lead' ? 1.6 : child ? 0.6 : 1) / 100000) * 100000 * c.episodes; }
      else if (type === 'film') { c.days = U.pick([90, 120, 180, 240, 365, 540, 730, 1095]); c.tour = U.ri(t.cineTour[0], t.cineTour[1]); c.pay = Math.round((t.pay[0] + (t.pay[1] - t.pay[0]) * lvl * (c.days / 1095 + 0.3)) * (tier === 'lead' ? 1.5 : child ? 0.5 : 1) / 1e6) * 1e6; }
      else { c.days = 1; c.pay = Math.round((t.pay[0] + (t.pay[1] - t.pay[0]) * lvl) / 100000) * 100000; }
      s.castings.push(c);
    }
  };
  W.canAudition = function (a, c) {
    const s = G.state;
    const age = A().age(a);
    if (c.child && age >= 18) return { ok: false, why: 'Vai dành cho diễn viên nhí (dưới 18)' };
    if (!c.child && age < 18) return { ok: false, why: 'Vai dành cho diễn viên từ 18 tuổi' };
    if (c.gender && a.gender !== c.gender) return { ok: false, why: `Vai ${c.gender.toLowerCase()}` };
    if (!canPublic(a)) return { ok: false, why: 'Chưa công khai' };
    if (!A().available(a)) return { ok: false, why: 'Không khả dụng' };
    if (W.active().some((w) => w.castingId === c.id && w.artistIds.includes(a.id))) return { ok: false, why: 'Đã đăng ký thử vai' };
    if (c.deadline < s.day + 1) return { ok: false, why: 'Hết hạn' };
    return { ok: true };
  };
  W.audition = function (a, c) {
    const s = G.state;
    const chk = W.canAudition(a, c);
    if (!chk.ok) return { ok: false, msg: chk.why };
    const day = Sc().firstFree([a.id], 1, s.day + 1);
    if (day === null || day > c.deadline) return { ok: false, msg: 'Không còn ngày trống trước hạn thử vai.' };
    const w = newWork({ kind: 'audition', title: `Thử vai ${c.role.toLowerCase()} "${c.title}"`, ref: { type: 'artist', id: a.id }, artistIds: [a.id], start: day, end: day, castingId: c.id, casting: Object.assign({}, c) });
    Sc().addWork(a.id, 'audition', day, day, w.id);
    G.autosave();
    return { ok: true, msg: `${A().name(a)} sẽ đi thử vai ngày ${U.fmtDM(day)}.` };
  };

  function auditionResult(w) {
    const a = A().byId(w.artistIds[0]);
    const c = w.casting;
    if (!a) return;
    const bonus = a.career === 'actor' ? 0.1 : a.career === 'all' ? 0.04 : 0;
    const p = U.clamp(0.3 + (a.stats.acting - c.req) / 45 + a.reputation / 250 + a.stats.visual / 500 + bonus + (a.talents.includes('method') ? 0.08 : 0), 0.05, 0.93);
    w.passed = U.chance(p);
    if (w.passed) {
      G.state.eventQueue.push({ type: 'castingOffer', artistId: a.id, workId: w.id });
      A().diary(a, `Thử vai "${c.title}" thành công! Đang chờ công ty quyết định.`);
    } else {
      a.mood = U.clamp(a.mood - 4, 0, 100);
      A().diary(a, `Trượt vai ${c.role.toLowerCase()} trong "${c.title}". Phải tập diễn nhiều hơn.`);
      G.UI && G.UI.toast(`🎭 ${A().name(a)} chưa qua buổi thử vai "${c.title}".`);
    }
  }

  W.acceptRole = function (auditionW) {
    const s = G.state;
    const a = A().byId(auditionW.artistIds[0]);
    const c = auditionW.casting;
    if (!a) return { ok: false, msg: 'Không tìm thấy diễn viên.' };
    const start = s.day + 1;
    const filmEnd = start + c.days - 1;
    const end = filmEnd + (c.tour || 0);
    const overlap = W.active().some((w) => w.kind === 'acting' && w.artistIds.includes(a.id) && w.start <= end && w.end >= start);
    const upfront = Math.round(c.pay * 0.3);
    const share = W.share([a.id]);
    const w = newWork({ kind: 'acting', actType: c.type, title: `${D.ACTING_TYPES[c.type].name} "${c.title}"`, ref: { type: 'artist', id: a.id }, artistIds: [a.id], start, end, filmEnd, role: c.role, tier: c.tier, genre: c.genre, pay: c.pay, episodes: c.episodes || 0 });
    Sc().addWork(a.id, 'filming', start, filmEnd, w.id);
    if (c.tour) Sc().addWork(a.id, 'cinetour', filmEnd + 1, end, w.id);
    G.addIncome(upfront * share, `Tạm ứng 30% cát-xê "${c.title}" – ${A().name(a)}`);
    const st = s.castings.find((x) => x.id === c.id); if (st) st.taken = true;
    const lines = [];
    if (overlap) {
      a.reputation = U.clamp(a.reputation - D.MULTI_FILM_REP, 0, 100);
      F().add(a, -Math.round(a.fanCasual * 0.02), 0, Math.round(a.fans * 0.04) + 20);
      G.Social.news({ title: `${A().name(a)} bị chỉ trích vì "chạy show" nhận nhiều phim cùng lúc`, body: 'Khán giả lo ngại chất lượng diễn xuất khi diễn viên phải chia sức cho nhiều đoàn phim.', heat: 58, tag: 'Điện ảnh', ref: w.ref });
      lines.push(`⚠️ Nhận nhiều phim cùng lúc: Danh tiếng −${D.MULTI_FILM_REP}, antifan tăng.`);
    } else {
      G.Social.news({ title: `${A().name(a)} nhận vai ${c.role.toLowerCase()} trong "${c.title}"`, body: `Dự án ${c.genre} dự kiến ${c.type === 'drama' ? `dài ${c.episodes} tập` : c.type === 'film' ? 'ra rạp sau khi đóng máy' : 'lên sóng sớm'}.`, heat: 18 + (c.tier === 'lead' ? 18 : 6) + (c.type === 'film' ? 10 : 0), tag: 'Điện ảnh', ref: w.ref });
    }
    A().diary(a, `Chính thức nhận vai ${c.role.toLowerCase()} trong "${c.title}".`);
    G.autosave();
    return { ok: true, lines, msg: `Đã nhận vai. Quay từ ${U.fmtDM(start)} tới ${U.fmtDM(filmEnd)}.` };
  };

  function completeActing(w) {
    const a = A().byId(w.artistIds[0]);
    if (!a) return;
    const t = D.ACTING_TYPES[w.actType];
    const share = W.share([a.id]);
    const rest = Math.round(w.pay * 0.7 * share);
    G.addIncome(rest, `Cát-xê còn lại ${w.title} – ${A().name(a)}`);
    const q = U.clamp((a.stats.acting * 0.7 + a.stats.visual * 0.3) / 70 * U.rf(0.7, 1.3), 0.3, 1.8);
    const g = F().gain(a, t.fans * q * (w.tier === 'lead' ? 1.6 : 1), 0.1);
    const repD = Math.round((w.actType === 'film' ? 5 : w.actType === 'drama' ? 3 : 1) * q);
    a.reputation = U.clamp(a.reputation + repD, 0, 100);
    A().diary(a, `${w.title} đã ${w.actType === 'film' ? 'ra rạp' : 'lên sóng'}. Có thêm ${g.toLocaleString('vi-VN')} fan.`);
    G.Social.news({ title: q > 1.2 ? `Diễn xuất của ${A().name(a)} trong ${w.title} gây sốt` : `${w.title} ${w.actType === 'film' ? 'ra rạp' : 'lên sóng'}, ${A().name(a)} được chú ý`, body: `Vai ${w.role.toLowerCase()} giúp ${A().name(a)} có thêm nhiều khán giả mới.`, heat: 20 + (w.actType === 'film' ? 20 : 10) + q * 12, tag: 'Điện ảnh', ref: w.ref });
    return [`💰 70% cát-xê còn lại: ${U.money(rest)}`, `⭐ Danh tiếng +${repD}`, `💗 +${g.toLocaleString('vi-VN')} fan`];
  }

  /* ================= VÒNG ĐỜI ================= */
  /* Nghệ sĩ nhập viện / hồi phục: rút khỏi mọi công việc từ hôm nay */
  W.dropArtist = function (a) {
    const s = G.state;
    W.forArtist(a.id).forEach((w) => {
      if (w.end < s.day) return;
      w.artistIds = w.artistIds.filter((id) => id !== a.id);
      if (!w.artistIds.length || w.ref.id === a.id) {
        w.status = 'cancelled';
        Sc().removeWork(w.id, s.day);
        if (w.kind !== 'audition') {
          a.reputation = U.clamp(a.reputation - 2, 0, 100);
          G.Social.news({ title: `${A().name(a)} hủy lịch trình "${w.title}" vì lý do sức khỏe`, body: 'Công ty gửi lời xin lỗi tới đối tác và người hâm mộ.', heat: 35, tag: 'Sức khỏe', ref: w.ref });
        }
      }
    });
  };

  /* Mỗi tối: đánh dấu hoạt động, hoàn thành công việc tới hạn */
  W.evening = function () {
    const s = G.state;
    W.active().forEach((w) => {
      if (w.start <= s.day && w.end >= s.day && w.kind !== 'audition') { const e = F().entity(w.ref); if (e) F().markActive(e); }
      if (w.end > s.day) return;
      w.status = 'done';
      let lines = null;
      if (w.kind === 'audition') { auditionResult(w); return; }
      if (w.kind === 'job') lines = completeJob(w);
      else if (w.kind === 'album') lines = completeAlbum(w);
      else if (w.kind === 'show') lines = completeShow(w);
      else if (w.kind === 'acting') lines = completeActing(w);
      if (lines) s.eventQueue.push({ type: 'workDone', workId: w.id, lines });
    });
  };

  W.morning = function () {
    W.rollInvites();
    W.refreshCastings();
  };
})();
