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
    if (s.works.length > 140) s.works = s.works.filter((x) => x.status === 'active' || x.end >= s.day - 75);
    return w;
  }
  W.create = newWork;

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
    // Thực tập sinh dù đã công khai vẫn chưa được nhận phỏng vấn báo chí, tạp chí
    else if (p.district === 'press' && a.status !== 'debuted') miss.push('Chưa ra mắt (thực tập sinh chưa nhận phỏng vấn)');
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
    return { ok: true, work: w, msg: `Chốt hợp đồng ${U.moneyShort(pay)}! Ngày làm việc ${U.fmtDM(w.start)}. Nhớ xếp vào app Lịch, không sẽ bị tính vắng mặt.` };
  };

  W.jobLead = () => { const J = D.JOB_START; return U.chance(J.farChance) ? U.ri(J.far[0], J.far[1]) : U.ri(J.near[0], J.near[1]); };
  W.bookJob = function (a, p, pay, invited, from) {
    const s = G.state;
    const start = Sc().firstFree([a.id], p.job.days, Math.max(s.day + 2, from || s.day + W.jobLead()));
    if (start === null) return null;
    const w = newWork({ kind: 'job', title: `${p.job.title} – ${p.name}`, ref: { type: 'artist', id: a.id }, artistIds: [a.id], start, end: start + p.job.days - 1, partnerId: p.id, pay, invited });
    W.addSlot(w, 'job', w.start, w.end);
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
      s.eventQueue.push({ type: 'invite', artistId: a.id, partnerId: p.id, pay: Math.round(p.job.pay * U.rf(1.05, 1.25) / 100000) * 100000, from: s.day + W.jobLead() });
      return;
    }
  };
  W.acceptInvite = function (ev) {
    const a = A().byId(ev.artistId), p = W.partner(ev.partnerId);
    if (!a || !p) return { ok: false, msg: 'Lời mời không còn hiệu lực.' };
    const w = W.bookJob(a, p, ev.pay, true, ev.from);
    if (!w) return { ok: false, msg: 'Lịch kín, không nhận được.' };
    return { ok: true, work: w, msg: `Đã nhận lời ${p.name}. Ngày làm việc ${U.fmtDM(w.start)}, nhớ xếp vào app Lịch.` };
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
      const gk = U.pick(D.FILM_GENRE_KEYS);
      const gen = D.FILM_GENRES[gk];
      let title = U.pick(gen.titles);
      for (let k = 0; k < 8 && used.has(title); k++) title = U.pick(gen.titles);
      used.add(title);
      const req = U.ri(type === 'film' ? 40 : 20, type === 'film' ? 75 : 60) + (tier === 'lead' ? 8 : 0) - (child ? 12 : 0);
      const lvl = (req - 15) / 70;
      const c = { id: U.uid('c'), type, title, genre: gen.name, genreKey: gk, role, tier, child, gender: tier === 'cameo' ? null : female ? 'Nữ' : 'Nam', req: Math.max(10, req), deadline: s.day + U.ri(10, 20) };
      const SS = D.SHOOT_START;
      c.shootStart = c.deadline + (U.chance(SS.farChance) ? U.ri(SS.far[0], SS.far[1]) : U.ri(SS.near[0], SS.near[1]));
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
    const w = newWork({ kind: 'audition', title: `Thử vai ${c.role.toLowerCase().replace(/^vai /, "")} "${c.title}"`, ref: { type: 'artist', id: a.id }, artistIds: [a.id], start: day, end: day, castingId: c.id, casting: Object.assign({}, c) });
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
      A().diary(a, `Trượt vai ${c.role.toLowerCase().replace(/^vai /, "")} trong "${c.title}". Phải tập diễn nhiều hơn.`);
      G.UI && G.UI.toast(`🎭 ${A().name(a)} chưa qua buổi thử vai "${c.title}".`);
    }
  }

  W.acceptRole = function (auditionW) {
    const s = G.state;
    const a = A().byId(auditionW.artistIds[0]);
    const c = auditionW.casting;
    if (!a) return { ok: false, msg: 'Không tìm thấy diễn viên.' };
    const start = Math.max(c.shootStart || 0, s.day + 2);
    const filmEnd = start + c.days - 1;
    const overlap = W.active().some((w) => w.kind === 'acting' && w.artistIds.includes(a.id) && (w.phase || 'filming') === 'filming' && w.start <= filmEnd && (w.filmEnd ?? w.end) >= start);
    const upfront = Math.round(c.pay * 0.3);
    const share = W.share([a.id]);
    const w = newWork({ kind: 'acting', actType: c.type, title: `${D.ACTING_TYPES[c.type].name} "${c.title}"`, film: c.title, ref: { type: 'artist', id: a.id }, artistIds: [a.id], start, end: filmEnd, filmEnd, phase: 'filming', role: c.role, tier: c.tier, genre: c.genre, genreKey: c.genreKey || null, pay: c.pay, episodes: c.episodes || 0, tour: c.tour || 0 });
    W.addSlot(w, 'filming', start, filmEnd);
    w.upfront = Math.round(upfront * share);
    G.addIncome(upfront * share, `Tạm ứng 30% cát-xê "${c.title}" – ${A().name(a)}`);
    const st = s.castings.find((x) => x.id === c.id); if (st) st.taken = true;
    const lines = [];
    if (overlap) {
      a.reputation = U.clamp(a.reputation - D.MULTI_FILM_REP, 0, 100);
      if (G.Drama) G.Drama.scandal(a, 'multifilm');
      lines.push(`⚠️ Nhận nhiều phim cùng lúc: Danh tiếng −${D.MULTI_FILM_REP}, dính chỉ trích "chạy show".`);
    } else {
      G.Social.news({ title: `${A().name(a)} nhận vai ${c.role.toLowerCase().replace(/^vai /, "")} trong "${c.title}"`, body: `Dự án ${String(c.genre).toLowerCase()} dự kiến ${c.type === 'drama' ? `dài ${c.episodes} tập` : c.type === 'film' ? 'ra rạp sau khi hoàn tất hậu kỳ' : 'lên sóng sau hậu kỳ'}.`, heat: 18 + (c.tier === 'lead' ? 18 : 6) + (c.type === 'film' ? 10 : 0), tag: 'Điện ảnh', ref: w.ref });
    }
    A().diary(a, `Chính thức nhận vai ${c.role.toLowerCase().replace(/^vai /, "")} trong "${c.title}".`);
    G.autosave();
    return { ok: true, lines, work: w, msg: `Đã nhận vai. Khởi quay ${U.fmtDM(start)}, đóng máy dự kiến ${U.fmtDM(filmEnd)}. Nhớ xếp lịch quay vào app Lịch, vắng ${D.FILM_ABSENT_LIMIT} ngày là bị loại khỏi đoàn phim.` };
  };

  /* ---- Phim: quay → hậu kỳ (chờ lên sóng) → họp báo → công chiếu/lên sóng → (cine tour) ---- */
  W.postDays = function (w) {
    const P = D.POST_PRODUCTION;
    if (w.actType === 'cameo') return U.ri(P.cameo[0], P.cameo[1]);
    if (w.actType === 'drama') { const r = w.episodes >= 25 ? P.dramaLong : P.dramaShort; return U.ri(r[0], r[1]); }
    const g = D.FILM_GENRES[w.genreKey];
    return Math.min(P.film[1], U.ri(P.film[0], 270) + (g ? Math.round(g.post * U.rf(0.5, 1)) : 0));
  };
  W.phaseLabel = function (w) {
    if (w.kind !== 'acting') return w.status === 'active' ? 'Đang sản xuất' : w.status === 'done' ? 'Đã phát hành' : 'Đã hủy';
    if (w.status === 'cancelled') return 'Đã hủy';
    const ph = w.phase || 'filming';
    return { filming: 'Đang quay', post: 'Đang hậu kỳ · Chờ lên sóng', tour: 'Đã phát hành · Cine tour' }[ph] || 'Đã phát hành';
  };

  function wrapActing(w, a) {
    const s = G.state;
    const days = W.postDays(w);
    w.phase = 'post';
    w.wrapDay = s.day;
    w.releaseDay = s.day + days;
    w.end = w.releaseDay;
    w.pressDay = w.actType === 'cameo' ? null : w.releaseDay - U.ri(D.PRESSCON_LEAD[0], D.PRESSCON_LEAD[1]);
    Sc().removeWork(w.id, s.day + 1);
    if (a) {
      if (w.pressDay) W.addSlot(w, 'presscon', w.pressDay, w.pressDay);
      W.addSlot(w, 'premiere', w.releaseDay, w.releaseDay);
    }
    const share = W.share(w.artistIds);
    const rest = Math.round(w.pay * 0.7 * share);
    if (a && !w.paid) { G.addIncome(rest, `Cát-xê còn lại "${w.film || w.title}" – ${A().name(a)}`); w.paid = true; }
    const verb = w.actType === 'film' ? 'ra rạp' : 'lên sóng';
    if (a) A().diary(a, `Đóng máy "${w.film || w.title}"! Phim vào hậu kỳ, dự kiến ${verb} ${U.fmtDate(w.releaseDay)}.`);
    return [`🎬 Đóng máy! Phim chuyển sang giai đoạn hậu kỳ (${U.duration(days)}).`, `📅 Dự kiến ${verb}: ${U.fmtDate(w.releaseDay)}`, w.pressDay ? `🎙 Họp báo ra mắt: ${U.fmtDate(w.pressDay)}` : '🎞 Vai khách mời không có họp báo riêng', a ? `💰 Nhận 70% cát-xê còn lại: ${U.money(rest)}` : ''].filter(Boolean);
  }

  function pressConference(w, a) {
    const s = G.state;
    w.pressDone = true;
    if (!a) return null;
    const film = w.film || w.title;
    // Đang vướng scandal nghiêm trọng: đoàn phim có thể không cho dự họp báo
    if (G.Drama && G.Drama.serious(a) && U.chance(0.8)) {
      w.barred = true;
      w.hype = 0.6;
      a.reputation = U.clamp(a.reputation - 4, 0, 100);
      F().add(a, -Math.round(a.fanCasual * 0.015), 0, Math.round(a.fans * 0.01) + 20);
      a.mood = U.clamp(a.mood - 12, 0, 100);
      s.schedules = s.schedules.filter((e) => !(e.workId === w.id && e.activity === 'presscon'));
      A().diary(a, `Đoàn phim "${film}" không cho mình dự họp báo vì scandal. Buồn và xấu hổ quá.`);
      G.Social.news({ title: `${A().name(a)} vắng mặt tại họp báo "${film}"`, body: 'Đoàn phim được cho là chủ động gạch tên diễn viên đang vướng ồn ào để bảo vệ dự án.', heat: 80, tag: 'Điện ảnh', ref: w.ref, force: true });
      if (G.Drama) G.Drama.gossipPost(U.pick(D.HONGBIEN.barred).replace(/\{name\}/g, A().name(a)).replace(/\{film\}/g, film), a);
      s.eventQueue.push({ type: 'pressBarred', artistId: a.id, workId: w.id });
      return null;
    }
    if (!A().available(a)) { w.hype = 1; return null; }
    if (w.pressAbsent) {
      w.hype = 0.75;
      a.reputation = U.clamp(a.reputation - 3, 0, 100);
      A().diary(a, `Lỡ buổi họp báo "${film}" vì lịch không được xếp. Đoàn phim chắc giận lắm.`);
      G.Social.news({ title: `${A().name(a)} vắng mặt không lý do tại họp báo "${film}"`, body: 'Ê-kíp phải xin lỗi báo chí vì diễn viên không xuất hiện như đã thông báo.', heat: 62, tag: 'Điện ảnh', ref: w.ref });
      return null;
    }
    w.hype = 1.12 + a.stats.improv / 500 + a.stats.visual / 800;
    a.reputation = U.clamp(a.reputation + 1, 0, 100);
    const g = F().gain(a, D.ACTING_TYPES[w.actType].fans * 0.12 * U.rf(0.7, 1.3), 0.08);
    A().diary(a, `Dự họp báo ra mắt "${film}". Máy ảnh chớp liên tục, run mà vui!`);
    G.Social.news({ title: `Dàn diễn viên "${film}" rạng rỡ tại họp báo ra mắt`, body: `${A().name(a)} gây chú ý với phần trả lời phỏng vấn duyên dáng. Phim ${w.actType === 'film' ? 'ra rạp' : 'lên sóng'} ngày ${U.fmtDM(w.releaseDay)}.`, heat: 30 + (w.tier === 'lead' ? 12 : 0) + (w.actType === 'film' ? 8 : 0), tag: 'Điện ảnh', ref: w.ref });
    if (G.Drama) G.Drama.fansitePost(a, film);
    G.UI && G.UI.toast(`🎙 ${A().name(a)} dự họp báo "${film}": +${g.toLocaleString('vi-VN')} fan.`);
    return null;
  }

  function releaseActing(w, a) {
    const s = G.state;
    w.releasedDay = s.day;
    w.releaseYear = U.dateParts(s.day).y; // tính giải thưởng theo năm lên sóng
    if (!a) { w.status = 'done'; w.phase = 'released'; return null; }
    const t = D.ACTING_TYPES[w.actType];
    const hype = (w.hype || 1) * (w.premiereAbsent ? 0.85 : 1);
    if (w.premiereAbsent) a.reputation = U.clamp(a.reputation - 1, 0, 100);
    const q = U.clamp((a.stats.acting * 0.7 + a.stats.visual * 0.3) / 70 * U.rf(0.7, 1.3), 0.3, 1.8);
    const g = F().gain(a, t.fans * q * (w.tier === 'lead' ? 1.6 : 1) * hype * (w.barred ? 0.7 : 1), 0.1);
    const repD = Math.round((w.actType === 'film' ? 5 : w.actType === 'drama' ? 3 : 1) * q * Math.min(1.2, hype));
    a.reputation = U.clamp(a.reputation + repD, 0, 100);
    const film = w.film || w.title;
    let metric;
    if (w.actType === 'drama') metric = `Rating trung bình ${(U.clamp(q * hype * U.rf(1.5, 5), 0.4, 14)).toFixed(1).replace('.', ',')}%`;
    else if (w.actType === 'film') metric = `Doanh thu phòng vé ~${Math.max(1, Math.round(U.rf(8, 90) * q * hype))} tỷ đồng`;
    else metric = `${G.Fans.fmt(Math.round(U.rf(0.3, 3) * 1e6 * q * hype))} lượt xem trên mạng`;
    w.result = { metric, fans: g, rep: repD, quality: Math.round(q * 50) };
    const verb = w.actType === 'film' ? 'ra rạp' : 'lên sóng';
    A().diary(a, `"${film}" đã chính thức ${verb}! ${metric}. Có thêm ${g.toLocaleString('vi-VN')} fan.`);
    G.Social.news({ title: q * hype > 1.25 ? `Diễn xuất của ${A().name(a)} trong "${film}" gây sốt` : `"${film}" chính thức ${verb}, ${A().name(a)} được chú ý`, body: `${metric}. Vai ${String(w.role).toLowerCase()} giúp ${A().name(a)} có thêm nhiều khán giả mới.`, heat: 22 + (w.actType === 'film' ? 22 : w.actType === 'drama' ? 12 : 4) + q * hype * 12, tag: 'Điện ảnh', ref: w.ref });
    const lines = [`📺 ${metric}`, `⭐ Danh tiếng +${repD}`, `💗 +${g.toLocaleString('vi-VN')} fan${w.barred || w.pressAbsent ? ' (giảm vì vắng họp báo)' : hype > 1 ? ' (nhờ họp báo)' : ''}`];
    if (w.premiereAbsent) lines.push('😶 Không có mặt ở buổi công chiếu vì lịch chưa xếp: fan hơi hụt hẫng.');
    if (w.tour) {
      w.phase = 'tour';
      w.end = s.day + 2 + w.tour;
      W.addSlot(w, 'cinetour', s.day + 3, w.end);
      lines.push(`✈️ Cine tour ${w.tour} ngày bắt đầu ${U.fmtDM(s.day + 3)}. Nhớ xếp vào app Lịch.`);
    } else {
      w.phase = 'released';
      w.status = 'done';
    }
    if (G.Drama) G.Drama.archive(w, metric);
    return lines;
  }

  function actingTick(w) {
    const s = G.state;
    const a = A().byId(w.artistIds[0]);
    if (!w.phase) w.phase = 'filming';
    if (w.phase === 'filming') return s.day >= (w.filmEnd ?? w.end) ? wrapActing(w, a) : null;
    if (w.phase === 'post') {
      if (w.pressDay === s.day && !w.pressDone) return pressConference(w, a);
      if (s.day >= w.releaseDay) return releaseActing(w, a);
      return null;
    }
    if (w.phase === 'tour' && s.day >= w.end) {
      w.status = 'done';
      w.phase = 'released';
      if (a) { F().gain(a, D.ACTING_TYPES[w.actType].fans * 0.15, 0.15); A().diary(a, `Kết thúc cine tour "${w.film || w.title}". Cảm ơn khán giả khắp nơi!`); }
    }
    return null;
  }

  /* ================= LỊCH TRÌNH CẦN XẾP =================
     Việc nhận từ bên ngoài (quay phim, công việc đối tác, họp báo, công chiếu, cine tour) có ngày cố định
     nhưng giám đốc phải tự xếp vào Lịch. Tới ngày mà chưa xếp thì tính là vắng mặt. */
  W.addSlot = function (w, act, start, end) {
    w.slots = w.slots || [];
    const sl = { id: U.uid('sl'), act, start, end, placed: false };
    w.slots.push(sl);
    return sl;
  };
  /* Các lịch chưa xếp (của một nghệ sĩ hoặc tất cả) */
  W.pending = function (artistId) {
    const s = G.state;
    const out = [];
    W.active().forEach((w) => {
      if (!w.slots) return;
      if (artistId && !w.artistIds.includes(artistId)) return;
      w.slots.forEach((sl) => { if (!sl.placed && !sl.missed && sl.end >= s.day) out.push({ w, sl }); });
    });
    return out.sort((x, y) => x.sl.start - y.sl.start);
  };
  W.slotLabel = (w, sl) => `${D.SLOT_LABEL[sl.act] || D.ACTIVITIES[sl.act].name}: ${w.film ? `"${w.film}"` : w.title}`;
  /* Ngày trùng với lịch công việc khác đã xếp */
  W.slotConflicts = function (w, sl) {
    const s = G.state;
    const from = Math.max(sl.start, s.day);
    const soft = sl.act === 'filming' || sl.act === 'cinetour';
    const hits = new Set();
    w.artistIds.forEach((id) => {
      s.schedules.forEach((e) => {
        if (e.artistId !== id || !e.workId || e.workId === w.id || e.end < from || e.start > sl.end) return;
        const eSoft = e.activity === 'filming' || e.activity === 'cinetour';
        if (soft && eSoft) return; // hai phim chồng nhau đã bị tính "chạy show" lúc nhận vai
        const ow = W.byId(e.workId);
        if (ow) hits.add(ow.title);
      });
    });
    return [...hits];
  };
  W.placeSlot = function (w, slId) {
    const s = G.state;
    const sl = (w.slots || []).find((x) => x.id === slId);
    if (!sl || w.status !== 'active') return { ok: false, msg: 'Lịch này không còn hiệu lực.' };
    if (sl.placed) return { ok: false, msg: 'Đã có trong lịch rồi.' };
    if (sl.end < s.day) return { ok: false, msg: 'Đã quá ngày của lịch này.' };
    const clash = W.slotConflicts(w, sl);
    w.artistIds.forEach((id) => Sc().addWork(id, sl.act, Math.max(sl.start, s.day), sl.end, w.id));
    sl.placed = true;
    const names = w.artistIds.map((id) => A().byId(id)).filter(Boolean).map((a) => A().name(a)).join(', ');
    G.autosave();
    return { ok: true, clash, msg: `Đã xếp ${(D.SLOT_LABEL[sl.act] || '').toLowerCase()} cho ${names}: ${U.fmtDM(Math.max(sl.start, s.day))}${sl.end > sl.start ? `–${U.fmtDM(sl.end)}` : ''}.${clash.length ? ` Trùng ngày với: ${clash.join(', ')} (ngày trùng sẽ ưu tiên việc ngắn).` : ''}` };
  };

  /* Mỗi sáng: nhắc các lịch sắp tới mà chưa xếp */
  W.remind = function () {
    const s = G.state;
    const items = W.pending().filter(({ sl }) => !sl.reminded && sl.start - s.day <= D.SCHED_REMIND_DAYS);
    if (!items.length) return;
    items.forEach(({ sl }) => { sl.reminded = true; });
    s.eventQueue.push({ type: 'schedReminder', items: items.map(({ w, sl }) => ({ workId: w.id, slotId: sl.id })) });
  };

  /* Mỗi tối: lịch tới ngày mà chưa xếp thì tính vắng mặt */
  W.checkAbsence = function () {
    const s = G.state;
    W.active().forEach((w) => {
      if (!w.slots) return;
      w.slots.forEach((sl) => {
        if (sl.placed || sl.missed || sl.start > s.day || sl.end < s.day || w.status !== 'active') return;
        const a = A().byId(w.artistIds[0]);
        if (!a || a.hospital) return;
        const name = A().name(a);
        const lines = [];
        if (sl.act === 'job') {
          const p = W.partner(w.partnerId);
          sl.missed = true;
          w.status = 'failed';
          Sc().removeWork(w.id, s.day);
          a.reputation = U.clamp(a.reputation - 4, 0, 100);
          F().add(a, -Math.round(a.fanCasual * 0.01), 0, U.ri(5, 20));
          if (p) s.partnerCooldown[p.id] = s.day + 45;
          A().diary(a, `Lỡ hẹn với ${p ? p.name : 'đối tác'} vì không ai xếp lịch cho mình. Ngại quá trời.`);
          G.Social.news({ title: `${name} vắng mặt trong buổi làm việc với ${p ? p.name : 'đối tác'}`, body: 'Phía nhãn hàng cho biết đã chờ cả buổi nhưng nghệ sĩ không xuất hiện, hợp đồng bị hủy.', heat: 48 + (p ? p.tier * 6 : 0), tag: 'Hậu trường', ref: w.ref });
          lines.push(`❌ ${name} không có mặt: ${w.title}`, '📉 Hợp đồng bị hủy, không có thù lao. Danh tiếng −4.', p ? `🚫 ${p.name} không muốn làm việc lại trong 45 ngày.` : '');
        } else if (sl.act === 'filming') {
          w.absent = (w.absent || 0) + 1;
          a.reputation = U.clamp(a.reputation - 1, 0, 100);
          if (w.absent >= Math.min(D.FILM_ABSENT_LIMIT, sl.end - sl.start + 1)) {
            sl.missed = true;
            w.status = 'cancelled';
            Sc().removeWork(w.id, s.day);
            a.reputation = U.clamp(a.reputation - 5, 0, 100);
            if (w.upfront) G.spend(w.upfront, `Hoàn tạm ứng cát-xê "${w.film}" – ${name}`);
            A().diary(a, `Bị loại khỏi đoàn phim "${w.film}" vì vắng mặt nhiều ngày. Tiếc quá.`);
            G.Social.news({ title: `${name} bị thay vai trong "${w.film}" vì liên tục vắng mặt`, body: 'Đoàn phim cho biết đã nhiều lần liên hệ nhưng diễn viên không có mặt ở phim trường.', heat: 70, tag: 'Điện ảnh', ref: w.ref, force: true });
            if (G.Drama) G.Drama.gossipPost(`🍿 Hóng nè: ${name} bị đoàn phim "${w.film}" thay vai vì vắng mặt mấy ngày liền. Công ty quản lý kiểu gì vậy trời?`, a);
            lines.push(`🎬 ${name} bị loại khỏi "${w.film}" sau ${w.absent} ngày vắng mặt.`, `💸 Phải hoàn tạm ứng cát-xê${w.upfront ? `: ${U.money(w.upfront)}` : ''}.`, '📉 Danh tiếng −5, báo chí đưa tin.');
          } else if (w.absent === 1) {
            lines.push(`🎬 ${name} vắng buổi quay "${w.film}" hôm nay vì lịch quay chưa được xếp.`, `⚠️ Vắng ${D.FILM_ABSENT_LIMIT} ngày là bị loại khỏi đoàn phim. Danh tiếng −1.`);
          }
        } else if (sl.act === 'presscon') {
          sl.missed = true;
          w.pressAbsent = true;
          lines.push(`🎙 ${name} không có mặt ở họp báo "${w.film}" vì chưa xếp lịch.`, '📉 Độ nóng của phim giảm, danh tiếng −3.');
        } else if (sl.act === 'premiere') {
          sl.missed = true;
          w.premiereAbsent = true;
          lines.push(`★ ${name} vắng buổi công chiếu "${w.film}" vì chưa xếp lịch.`, '📉 Fan mới ít hơn một chút, danh tiếng −1.');
        } else if (sl.act === 'cinetour') {
          w.tourAbsent = (w.tourAbsent || 0) + 1;
          if (w.tourAbsent <= 5) a.reputation = U.clamp(a.reputation - 1, 0, 100);
          if (w.tourAbsent === 1) lines.push(`✈️ ${name} không đi cine tour "${w.film}" vì lịch chưa xếp. Mỗi ngày vắng mất 1 danh tiếng.`);
        }
        if (lines.filter(Boolean).length) s.eventQueue.push({ type: 'absent', artistId: a.id, workId: w.id, lines: lines.filter(Boolean) });
      });
    });
  };

  /* ================= VÒNG ĐỜI ================= */
  /* Nghệ sĩ nhập viện / hồi phục: rút khỏi mọi công việc từ hôm nay */
  W.dropArtist = function (a) {
    const s = G.state;
    W.forArtist(a.id).forEach((w) => {
      if (w.end < s.day) return;
      // Phim đã đóng máy: chỉ bỏ lịch họp báo/công chiếu, phim vẫn lên sóng
      if (w.kind === 'acting' && w.phase && w.phase !== 'filming') { Sc().removeWork(w.id, s.day); return; }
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
    W.checkAbsence();
    W.active().forEach((w) => {
      const busy = w.kind === 'acting' ? (w.phase || 'filming') === 'filming' || w.phase === 'tour' || s.day === w.pressDay || s.day === w.releaseDay : true;
      if (busy && w.start <= s.day && w.end >= s.day && w.kind !== 'audition') { const e = F().entity(w.ref); if (e) F().markActive(e); }
      if (w.kind === 'acting') {
        const wasFilming = (w.phase || 'filming') === 'filming';
        const lines = actingTick(w);
        if (lines) s.eventQueue.push({ type: 'workDone', workId: w.id, lines, title: wasFilming ? '🎬 Đóng máy' : '📺 Phim lên sóng' });
        return;
      }
      if (w.end > s.day) return;
      w.status = 'done';
      let lines = null;
      if (w.kind === 'audition') { auditionResult(w); return; }
      if (w.kind === 'job') lines = completeJob(w);
      else if (w.kind === 'album') lines = completeAlbum(w);
      else if (w.kind === 'show') lines = completeShow(w);
      else if (w.kind === 'predebut' && G.Drama) lines = G.Drama.completePredebut(w);
      if (lines && G.Drama) G.Drama.archive(w, String(lines[0]).replace(/^\S+\s/, ''));
      if (lines) s.eventQueue.push({ type: 'workDone', workId: w.id, lines });
    });
  };

  W.morning = function () {
    W.rollInvites();
    W.refreshCastings();
    W.remind();
  };
})();
