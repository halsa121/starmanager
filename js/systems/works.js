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
    if (s.works.length > 140) {
      const keep = (x) => x.status === 'active' || x.end >= s.day - 75 || (x.sales && x.sales.weeks.length < x.sales.plan.length);
      if (G.Awards) G.Awards.archive(s.works.filter((x) => !keep(x))); // giữ số liệu để xét giải cuối kỳ
      s.works = s.works.filter(keep);
    }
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
    const H = D.HARD;
    if (H) {
      if (p.tier >= H.debutTier && a.status !== 'debuted' && !miss.some((m) => /ra mắt/.test(m))) miss.push('Chỉ làm việc với nghệ sĩ đã ra mắt');
      if (p.tier >= H.scandalTier && G.Drama && G.Drama.active(a).length) miss.push('Đang dính scandal');
      const pend = W.active().filter((w) => w.kind === 'job' && w.artistIds.includes(a.id)).length;
      if (pend >= H.maxPendingJobs) miss.push(`Đang có ${pend} hợp đồng chưa xong (tối đa ${H.maxPendingJobs})`);
      if (a.mood < H.lowMood) miss.push(`Tâm trạng quá tệ (${Math.round(a.mood)})`);
    }
    return { ok: miss.length === 0, miss };
  };
  W.cooldown = (p) => Math.max(0, (G.state.partnerCooldown[p.id] || 0) - G.state.day);

  W.negChance = function (a, p, t) {
    const over = U.clamp((a.reputation - p.req.rep) / 200 + (a.fans / p.req.fans - 1) * 0.015 + (a.stats.improv - 40) / 400, 0, 0.18);
    return U.clamp(t.chance + over + W.trust(a, p), 0.05, 0.98);
  };
  /* Uy tín với nhãn hàng (hệ quả của việc trước đó): vừa bỏ lịch thì bị trừ, đã hợp tác tốt với chính đối tác này thì được cộng */
  W.trust = function (a, p) {
    const Mm = G.Memo;
    let d = 0;
    const bad = Mm.recent(a, 60, ['absent', 'fired']);
    if (bad.length) d -= bad.some((m) => m.partnerId === p.id) ? 0.3 : 0.12;
    if (Mm.unapologized(a) == null && bad.length) d += 0.05; // đã xin lỗi công khai: đỡ hơn
    if (Mm.recent(a, 120, 'job').some((m) => m.partnerId === p.id)) d += 0.06;
    if (G.Legacy && G.Legacy.head()) d += 0.04 + (G.Legacy.head().legacy || 50) / 2500; // có Trưởng phòng kỳ cựu đứng ra nói giúp
    if (G.state.prestige != null) d += (G.state.prestige - 50) / 800; // uy tín công ty (fan chỉ trích thì giảm)
    return d;
  };
  /* Loại thương vụ của đối tác (việc chính + các thương vụ khác) */
  W.deals = (p) => p.deals || [{ key: 'main', title: p.job.title, days: p.job.days, pay: p.job.pay, rep: p.job.rep, fans: p.job.fans }];
  W.deal = (p, key) => W.deals(p).find((d) => d.key === key) || W.deals(p)[0];

  /* Đàm phán thành công thì ra bản hợp đồng; ký xong mới chính thức nhận việc (W.signDeal) */
  W.negotiate = function (a, p, tierKey, dealKey) {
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
    const dl = W.deal(p, dealKey);
    const pay = Math.round(dl.pay * t.mult / 100000) * 100000;
    const offer = W.makeOffer(a, p, dl.key, pay, false, s.day + W.jobLead());
    if (!offer) return { ok: false, msg: 'Lịch kín quá, không còn ngày trống trong năm nay.' };
    return { ok: true, offer, msg: `${p.name} đồng ý mức ${U.moneyShort(pay)}! Mời sếp xem và ký hợp đồng.` };
  };
  /* Ngày và giờ làm: một buổi, nửa ngày hay cả ngày tùy việc. keep: các buổi đã hẹn trước */
  W.jobSpan = function (a, p, dl, from, keep) {
    const act = p.foreign ? 'overseas' : 'job', kind = p.foreign ? 'full' : D.jobTime(dl.title);
    const fixed = keep && Sc().findPlan([a.id], [{ act, kind: [keep], days: dl.days }], from);
    const r = fixed && fixed.start === from ? fixed : Sc().findPlan([a.id], [{ act, kind, days: dl.days }], from);
    return r && { start: r.start, slots: r.slots[0] };
  };
  /* Bản chào hợp đồng (chưa ký) */
  W.makeOffer = function (a, p, dealKey, pay, invited, from) {
    const s = G.state;
    const dl = W.deal(p, dealKey);
    const t = W.jobSpan(a, p, dl, Math.max(s.day + 2, from || s.day + W.jobLead()));
    if (!t) return null;
    const start = t.start;
    return { slots: t.slots, artistId: a.id, partnerId: p.id, dealKey: dl.key, title: dl.title, days: dl.days, pay, rep: dl.rep, fans: dl.fans, start, end: start + dl.days - 1, invited: !!invited, rep_name: U.pick(D.PARTNER_REPS || ['Đại diện nhãn hàng']), no: (s.contractNo || 0) + 1, day: s.day };
  };
  /* Ký hợp đồng thương vụ: chính thức nhận việc */
  W.signDeal = function (offer, signature) {
    const s = G.state;
    const a = A().byId(offer.artistId), p = W.partner(offer.partnerId);
    if (!a || !p) return { ok: false, msg: 'Thương vụ không còn hiệu lực.' };
    const w = W.bookJob(a, p, offer.pay, offer.invited, offer.start, offer.dealKey, offer.slots);
    if (!w) return { ok: false, msg: 'Lịch kín, không nhận được.' };
    s.contractNo = (s.contractNo || 0) + 1;
    w.contract = { no: offer.no, day: s.day, repName: offer.rep_name, signature: signature || null };
    G.autosave();
    return { ok: true, work: w, msg: `Đã ký hợp đồng với ${p.name}: ${w.dealTitle}, ngày ${U.fmtDM(w.start)}${w.end > w.start ? `–${U.fmtDM(w.end)}` : ''}, ${Sc().timeText(w.slots[0].slots)}.` };
  };

  W.jobLead = () => { const J = D.JOB_START; return U.chance(J.farChance) ? U.ri(J.far[0], J.far[1]) : U.ri(J.near[0], J.near[1]); };
  W.bookJob = function (a, p, pay, invited, from, dealKey, keep) {
    const s = G.state;
    const dl = W.deal(p, dealKey);
    const t = W.jobSpan(a, p, dl, Math.max(s.day + 2, from || s.day + W.jobLead()), keep);
    if (!t) return null;
    const start = t.start;
    const w = newWork({ kind: 'job', title: `${dl.title} – ${p.name}`, dealTitle: dl.title, dealKey: dl.key, ref: { type: 'artist', id: a.id }, artistIds: [a.id], start, end: start + dl.days - 1, partnerId: p.id, pay, invited, jobRep: dl.rep, jobFans: dl.fans });
    W.addSlot(w, p.foreign ? 'overseas' : 'job', w.start, w.end, t.slots);
    A().diary(a, `Ký hợp đồng ${dl.title.toLowerCase()} với ${p.name}${invited ? ' (được mời)' : ''}.`);
    G.autosave();
    return w;
  };

  /* Mỗi sáng: đối tác có thể gửi lời mời (kể cả nhãn hàng chỉ nhận lời mời) */
  W.rollInvites = function () {
    const s = G.state;
    if (s.eventQueue.some((e) => e.type === 'invite')) return;
    const pool = U.shuffle(s.artists.filter((a) => A().available(a) && canPublic(a)));
    for (const a of pool) {
      // Vừa bỏ lịch thì nhãn hàng ngại mời; vừa hợp tác tốt thì dễ được mời lại
      const bad = G.Memo.recent(a, 45, ['absent', 'fired']).length;
      const good = G.Memo.recent(a, 45, 'job').length;
      if (!U.chance((D.INVITE_CHANCE + Math.min(0.03, a.reputation / 3000)) * (bad ? 0.3 : 1) * (good ? 1.3 : 1))) continue;
      const ps = D.PARTNERS.filter((p) => !p.foreign && W.meets(a, p).ok && !W.cooldown(p) && !G.Memo.recent(a, 90, ['absent']).some((m) => m.partnerId === p.id)).sort((x, y) => y.tier - x.tier);
      if (!ps.length) continue;
      const p = ps[0].invitedOnly || U.chance(0.6) ? ps[0] : U.pick(ps);
      const dl = U.chance(0.5) ? W.deals(p)[0] : U.pick(W.deals(p));
      s.eventQueue.push({ type: 'invite', artistId: a.id, partnerId: p.id, dealKey: dl.key, pay: Math.round(dl.pay * U.rf(1.05, 1.25) / 100000) * 100000, from: s.day + W.jobLead() });
      return;
    }
  };
  /* Nhận lời mời: ra bản hợp đồng để ký */
  W.inviteOffer = function (ev) {
    const a = A().byId(ev.artistId), p = W.partner(ev.partnerId);
    if (!a || !p) return null;
    return W.makeOffer(a, p, ev.dealKey, ev.pay, true, ev.from);
  };
  W.acceptInvite = function (ev) {
    const offer = W.inviteOffer(ev);
    if (!offer) return { ok: false, msg: 'Lịch kín hoặc lời mời không còn hiệu lực.' };
    return W.signDeal(offer, null);
  };
  W.declineInvite = function (ev) { G.state.partnerCooldown[ev.partnerId] = G.state.day + 3; };

  function completeJob(w) {
    const a = A().byId(w.artistIds[0]);
    const p = W.partner(w.partnerId);
    if (!a || !p) return;
    const share = W.share(w.artistIds);
    G.addIncome(w.pay * share, `Thù lao ${p.name} – ${A().name(a)}`);
    const jr = w.jobRep ?? p.job.rep, jf = w.jobFans ?? p.job.fans, jt = w.dealTitle || p.job.title;
    a.reputation = U.clamp(a.reputation + jr, 0, 100);
    const g = F().gain(a, jf * U.rf(0.75, 1.25) * (0.7 + a.stats.visual / 120), 0.12);
    A().diary(a, `Hoàn thành ${jt.toLowerCase()} với ${p.name}. Có thêm ${g.toLocaleString('vi-VN')} fan.`);
    G.Memo.add(a, 'job', { partner: p.name, partnerId: p.id, deal: jt });
    G.Social.newsT(p.tier >= 4 ? 'jobDoneBig' : 'jobDone', a, { partner: p.name, deal: jt, deal_l: jt.charAt(0).toLowerCase() + jt.slice(1), pay: U.moneyShort(w.pay) }, { heat: p.tier * 16 + (w.invited ? 8 : 0) + U.ri(0, 8), tag: D.DISTRICTS[p.district].name, ref: w.ref });
    return [`💰 Thù lao: ${U.money(w.pay)} (công ty hưởng ${Math.round(share * 100)}%)`, `⭐ Danh tiếng +${jr}`, `💗 +${g.toLocaleString('vi-VN')} fan`];
  }

  /* ================= ÂM NHẠC ================= */
  /* crew: 0–2 thuê ngoài · 'self' nghệ sĩ tự làm · 'h_<id>' nhạc sĩ của công ty (nghệ sĩ giải nghệ ở lại) */
  W.houseWriter = (c) => (typeof c === 'string' && c.startsWith('h_') ? G.state.staff.find((x) => x.id === c.slice(2) && x.role === 'songwriter') || null : null);
  const crewFee = (c, k) => (c === 'self' ? null : W.houseWriter(c) ? 0 : (D.CREW_TIERS[c] || D.CREW_TIERS[0]).fee * k);
  W.crewSkill = (c, self, k) => (c === 'self' ? self * k : W.houseWriter(c) ? W.houseWriter(c).write : (D.CREW_TIERS[c] || D.CREW_TIERS[0]).skill);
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
    const song = crewFee(crew.song, o.titles) ?? D.SELF_COMPOSE_FEE * o.titles;
    const arr = Math.round(crewFee(crew.arr, 0.6) ?? D.SELF_COMPOSE_FEE);
    const mv = o.mvs * (D.MV_BASE + D.CREW_TIERS[crew.mv].fee);
    const guest = t.guest && o.guest != null ? D.GUEST_ARTISTS[o.guest].fee : 0;
    const days = t.days + o.mvs * D.MV_DAYS;
    return { base: t.base, song, arr, mv, guest, total: t.base + song + arr + mv + guest, days };
  };

  /* Ai đang vắng mặt và vì sao */
  W.awayMsg = function (ids) {
    const a = ids.map((id) => A().byId(id)).find((x) => x && !A().available(x));
    return a ? `${A().name(a)} ${a.hospital ? 'đang nằm viện' : a.leave ? `đang ${G.Leave.text(a)}` : 'đang hồi phục'} tới ${U.fmtDate(Sc().backDay(a.id))}.` : 'Có thành viên đang vắng mặt.';
  };
  W.startAlbum = function (o) {
    const s = G.state;
    const e = o.e;
    const t = D.ALBUM_TYPES[o.type];
    const ids = o.members && o.members.length ? o.members : F().active(e).map((m) => m.id);
    if (e.status !== 'debuted') return { ok: false, msg: 'Cần ra mắt trước khi phát hành nhạc.' };
    if (!ids.length || (o.members && !o.members.length)) return { ok: false, msg: 'Chưa chọn thành viên nào cho đội hình.' };
    if (ids.some((id) => !A().available(A().byId(id)))) return { ok: false, msg: W.awayMsg(ids) };
    if (!G.Music5.typeOk(e, o.type)) return { ok: false, msg: `Album đầu tay (Debut) chỉ được chọn ${D.DEBUT_TYPES.map((k) => D.ALBUM_TYPES[k].name).join(', ')}. Full Album mở từ lần Comeback.` };
    if (o.mvs > o.titles) return { ok: false, msg: 'Số MV không vượt quá số bài chủ đề.' };
    if ((o.crew.song === 'self' || o.crew.arr === 'self') && selfSkill(ids) < 35) return { ok: false, msg: 'Chưa ai đủ khả năng tự sáng tác (cần Thanh nhạc + Ứng biến tốt hơn).' };
    if (t.partner && !o.partnerRef) return { ok: false, msg: 'Chọn nghệ sĩ để hợp tác.' };
    if (t.guest && o.guest == null) return { ok: false, msg: 'Chọn khách mời góp giọng.' };
    const q = W.albumQuote(o);
    if (!G.canAfford(q.total)) return { ok: false, msg: `Cần ${U.money(q.total)} để sản xuất.` };
    const allIds = t.partner ? [...new Set([...ids, ...F().active(F().entity(o.partnerRef)).map((m) => m.id)])] : ids;
    // Thu âm mỗi ngày một buổi, quay MV mỗi ngày hai buổi: các buổi còn lại vẫn tập hoặc nhận việc khác
    const plan = Sc().findPlan(allIds, [{ act: 'record', days: t.days }, { act: 'mvshoot', days: q.days - t.days }], s.day + 1);
    if (!plan) return { ok: false, msg: 'Lịch quá kín.' };
    const start = plan.start;
    const M5 = G.Music5;
    const genre = D.GENRES[o.genre] ? o.genre : M5.bestGenre(ids);
    const fit = M5.fit(ids, genre); // thế mạnh của nghệ sĩ có hợp thể loại không
    const trend = G.Trend.album({ genre, type: o.type, size: ids.length, group: F().isGroup(e), mvs: o.mvs });
    const perf = (perfOf(ids) * 0.45 + fit * 0.55) * G.Stress.workK(ids);
    const sw = W.crewSkill(o.crew.song, selfSkill(ids), 0.85);
    const ar = W.crewSkill(o.crew.arr, selfSkill(ids), 0.8);
    const mv = o.mvs ? D.CREW_TIERS[o.crew.mv].skill : perf;
    const gear = s.studioGear || 0; // thiết bị phòng thu được tài trợ
    s.studioGear = 0;
    const quality = Math.round(U.clamp(sw * 0.35 + ar * 0.2 + perf * 0.3 + mv * 0.15 + U.ri(-7, 7) + gear, 10, 100));
    G.spend(q.total, `Sản xuất ${t.name} – ${F().name(e)}`);
    const era = M5.isAlbum(o.type) ? M5.era(e) : null;
    const title = (o.name || '').trim().slice(0, 30) || G.Songs.product(o.type, genre);
    const songs = G.Songs.tracks(o.type, genre, title, o.titles);
    const recEnd = start + t.days - 1;
    const w = newWork({
      kind: 'album', type: o.type, title: `${era ? `${M5.eraName(era)} ` : ''}${t.name} "${title}"`, name: title, songs, era, genre, fit, tk: trend.k, twhy: trend.why, concept: M5.conceptScore ? M5.conceptScore(ids) : 0, pre: 0, ref: F().ref(e), artistIds: allIds, start, end: start + q.days - 1,
      recEnd, titles: o.titles, mvs: o.mvs, quality, cost: q.total, guest: o.guest, partnerRef: o.partnerRef || null, self: o.crew.song === 'self',
    });
    w.plat = G.Digital.split(genre);
    ids.map((id) => A().byId(id)).filter(Boolean).forEach((m) => { if (m.looks && m.looks.stage) m.lookNow = 'stage'; }); // vào giai đoạn quảng bá: ảnh trên Phở bò theo tạo hình mới
    if (o.photo) w.photo = o.photo; // ảnh bìa
    allIds.forEach((id) => { Sc().addWork(id, 'record', start, recEnd, w.id, plan.slots[0]); if (o.mvs) Sc().addWork(id, 'mvshoot', recEnd + 1, w.end, w.id, plan.slots[1]); });
    F().members(e).forEach((m) => A().diary(m, `Bắt đầu thu âm ${t.name} "${title}". Phát hành ngày ${U.fmtDate(w.end)}.`));
    G.autosave();
    return { ok: true, work: w, msg: `Đã lên kế hoạch ${t.name}: thu âm ${Sc().timeText(plan.slots[0])} mỗi ngày từ ${U.fmtDM(start)}${o.mvs ? `, quay MV ${Sc().timeText(plan.slots[1])}` : ''}. Phát hành ${U.fmtDate(w.end)}.` };
  };

  /* Phát hành album: lên bảng xếp hạng ngay, còn số đĩa và lượt nghe tính theo từng tuần */
  function completeAlbum(w) {
    const s = G.state;
    const e = F().entity(w.ref);
    if (!e) return;
    const t = D.ALBUM_TYPES[w.type];
    const loyal = F().loyalty(e);
    const q = w.quality / 70;
    const teasers = s.posts.filter((p) => p.ref.id === e.id && p.type === 'teaser' && p.day >= w.start - 14).length;
    const shots = s.posts.filter((p) => p.ref.id === e.id && p.type === 'phototeaser' && p.day >= w.start - 14).length;
    // Bài hé lộ + ảnh teaser + tạo hình đẹp + bắt đúng xu hướng năm
    const hype = (1 + (w.titles - 1) * 0.08 + Math.min(0.42, teasers * 0.1 + shots * 0.14) + (w.concept || 0)) * (1 + (w.tk || 0));
    // Tuần đầu bán chạy nhất, các tuần sau giảm dần (fandom gắn bó + nhạc hay thì giảm chậm)
    const c1 = t.price ? Math.round((e.fanCore * (0.5 + loyal / 100) * 1.1 + e.fanCasual * 0.03) * q * t.mult * hype * U.rf(0.85, 1.15)) + Math.round((w.pre || 0) * 0.6) : 0;
    let s1 = Math.round((e.fanCasual * 2 + e.fanCore * 6 + 300) * q * q * t.mult * hype * 7 * U.rf(0.8, 1.2)) + (t.price ? 0 : (w.pre || 0) * 9);
    let guestFans = 0;
    if (t.guest && w.guest != null) { const g = D.GUEST_ARTISTS[w.guest]; guestFans = Math.round(g.fans * 0.012 * q); s1 += Math.round(g.fans * 0.8 * q); }
    const dc = U.clamp(0.38 + q * 0.12 + loyal / 600, 0.35, 0.7);
    const ds = U.clamp(dc + 0.15, 0.5, 0.86);
    const plan = [];
    for (let k = 0; k < D.ALBUM_SALE_WEEKS; k++) {
      const copies = k === 0 ? c1 : Math.round(c1 * dc ** k * U.rf(0.85, 1.15));
      const streams = k === 0 ? s1 : Math.round(s1 * ds ** k * U.rf(0.85, 1.15));
      if (k > 1 && copies < 10 && streams < 2000) break;
      plan.push({ copies, streams });
    }
    if (G.Music5.isAlbum(w.type)) e.albumN = (e.albumN || 0) + 1;
    w.year = U.dateParts(s.day).y;
    const share = W.share(w.artistIds);
    // Ra mắt: gây chú ý ngay, fan tăng một phần (phần còn lại theo doanh số từng tuần)
    const g = F().gain(e, (c1 * 0.15 + s1 / 120) * 0.4 + guestFans, 0.12);
    if (w.partnerRef) { const pe = F().entity(w.partnerRef); if (pe) { F().gain(pe, g * 0.6, 0.1); F().markActive(pe); } }
    let repD = w.quality >= 78 ? 3 : w.quality >= 55 ? 1 : 0;
    if (w.quality < 35) { F().add(e, 0, 0, Math.round(e.fans * 0.03)); repD = -1; }
    e.reputation = U.clamp(e.reputation + repD, 0, 100);
    if (e.fandom) e.fandom.loyalty = U.clamp(e.fandom.loyalty + 2, 0, 100);
    const rank = W.albumRank(s1, w.quality);
    w.sales = { start: s.day, share, price: t.price, plan, weeks: [], copies: 0, streams: 0, revenue: 0, peak: rank };
    G.Memo.add(e, 'release', { title: w.title });
    if (G.Media) G.Media.review('album', e, w.name || w.title, w.quality, G.Music5.reviewLine(w));
    w.result = { copies: 0, streams: 0, revenue: 0, rank };
    F().members(e).forEach((m) => { m.mood = U.clamp(m.mood + 10, 0, 100); A().diary(m, `${w.title} đã phát hành! Ra mắt ở hạng ${rank} bảng xếp hạng.`); });
    G.Social.news({ title: rank <= 3 ? `${w.title} của ${F().name(e)} ra mắt ở hạng ${rank} bảng xếp hạng!` : `${F().name(e)} phát hành ${w.title}`, body: `${t.price ? 'Đĩa đã lên kệ, doanh số tuần đầu sẽ được công bố sau 7 ngày. ' : ''}Bài chủ đề đang được nghe nhiều trên các nền tảng.`, heat: 20 + Math.min(45, Math.log10(c1 + s1 / 50 + 1) * 9) + (rank <= 10 ? 10 : 0), tag: 'Âm nhạc', ref: w.ref });
    return [`💿 ${w.title} đã phát hành · Ra mắt hạng ${rank}`, ...(w.genre ? [`🎼 ${D.GENRES[w.genre].name}${w.tk ? ` · 🔥 Đúng xu hướng năm, doanh thu +${Math.round(w.tk * 100)}%` : ''}`] : []), `🎚 Chất lượng ${w.quality}/100${t.price ? ` · Giá đĩa ${U.moneyShort(t.price)}` : ' · Chỉ phát hành nhạc số'}`, `📅 ${t.price ? 'Số đĩa bán ra và lượt nghe' : 'Lượt nghe'} được công bố mỗi tuần trong ${plan.length} tuần tới`, `💗 +${g.toLocaleString('vi-VN')} fan ngay khi ra mắt`];
  }
  W.albumRank = (weeklyStreams, quality) => Math.max(1, Math.round(100 - Math.log10(weeklyStreams * 4 + 10) * 9 - quality * 0.35));

  /* Mỗi tối: album nào tròn tuần thì công bố doanh số tuần đó */
  W.albumWeekly = function () {
    const s = G.state;
    s.works.forEach((w) => {
      const sa = w.sales;
      if (!sa || sa.weeks.length >= sa.plan.length || s.day < sa.start + 7 * (sa.weeks.length + 1)) return;
      const k = sa.weeks.length;
      const wk = sa.plan[k];
      const e = F().entity(w.ref);
      const rank = W.albumRank(wk.streams, w.quality);
      const revenue = Math.round((wk.copies * sa.price + wk.streams * (w.plat ? G.Digital.price(w) : D.ALBUM_STREAM_PRICE)) * sa.share);
      if (revenue > 0) G.addIncome(revenue, `Doanh thu ${w.title} – tuần ${k + 1}`);
      sa.weeks.push({ copies: wk.copies, streams: wk.streams, revenue, rank });
      sa.copies += wk.copies; sa.streams += wk.streams; sa.revenue += revenue; sa.peak = Math.min(sa.peak, rank);
      w.result = { copies: sa.copies, streams: sa.streams, revenue: sa.revenue, rank: sa.peak };
      G.Digital.weekly(w);
      let g = 0;
      if (e) {
        g = F().gain(e, (wk.copies * 0.15 + wk.streams / 120) * 0.6 / (k + 1), 0.12);
        if (k === 0) F().markActive(e);
      }
      const last = sa.weeks.length >= sa.plan.length;
      const name = e ? F().name(e) : '';
      const line = `${sa.price ? `${wk.copies.toLocaleString('vi-VN')} đĩa · ` : ''}${G.Fans.fmt(wk.streams)} lượt nghe · Hạng ${rank}`;
      if (G.Drama) G.Drama.archive(w, `${sa.price ? `${sa.copies.toLocaleString('vi-VN')} đĩa · ` : ''}${G.Fans.fmt(sa.streams)} lượt nghe · Hạng cao nhất ${sa.peak}${last ? '' : ` (tuần ${sa.weeks.length})`}`);
      if (k === 0) {
        if (e) G.Memo.add(e, 'week1', { title: w.title, copies: wk.copies });
        G.Social.news({ title: `${w.title} của ${name} bán ${wk.copies ? `${wk.copies.toLocaleString('vi-VN')} bản` : `${G.Fans.fmt(wk.streams)} lượt nghe`} tuần đầu`, body: `Album đứng hạng ${rank} trên bảng xếp hạng tuần.`, heat: 25 + Math.min(50, Math.log10(wk.copies + wk.streams / 50 + 1) * 10) + (rank <= 10 ? 10 : 0), tag: 'Âm nhạc', ref: w.ref });
        s.eventQueue.push({ type: 'workDone', workId: w.id, title: '💿 Doanh số tuần đầu', lines: [`💿 ${w.title}`, `📦 Tuần 1: ${line}`, `💰 Công ty nhận: ${U.money(revenue)}`, `💗 +${g.toLocaleString('vi-VN')} fan`, '📅 Doanh số các tuần tiếp theo xem trong app Âm nhạc.'] });
      } else if (last) {
        s.eventQueue.push({ type: 'workDone', workId: w.id, title: '📊 Tổng kết album', lines: [`💿 ${w.title} sau ${sa.weeks.length} tuần`, `📦 Tổng: ${sa.price ? `${sa.copies.toLocaleString('vi-VN')} đĩa · ` : ''}${G.Fans.fmt(sa.streams)} lượt nghe`, `🏆 Hạng cao nhất: ${sa.peak}`, `💰 Tổng doanh thu công ty: ${U.money(sa.revenue)}`] });
      } else {
        G.UI && G.UI.toast(`💿 ${w.title} tuần ${k + 1}: ${line}`);
        if (rank <= 5) G.Social.news({ title: `${w.title} tiếp tục trụ hạng ${rank} tuần thứ ${k + 1}`, body: `${line}.`, heat: 30 + (6 - rank) * 5, tag: 'Âm nhạc', ref: w.ref });
      }
    });
  };

  /* ================= BIỂU DIỄN ================= */
  W.startShow = function (e, key) {
    const s = G.state;
    const t = D.SHOW_TYPES[key];
    const ids = F().active(e).map((m) => m.id);
    if (e.status !== 'debuted') return { ok: false, msg: 'Cần ra mắt trước khi biểu diễn.' };
    if (e.fans < t.fans) return { ok: false, msg: `Cần ít nhất ${t.fans.toLocaleString('vi-VN')} fan.` };
    if (ids.some((id) => !A().available(A().byId(id)))) return { ok: false, msg: W.awayMsg(ids) };
    if (!G.canAfford(t.venue)) return { ok: false, msg: `Cần ${U.money(t.venue)} thuê địa điểm.` };
    const len = t.prep + t.perform;
    const plan = Sc().findPlan(ids, [{ act: 'rehearse', days: t.prep }, { act: 'perform', kind: D.SHOW_TIME[key], days: t.perform }], s.day + 1);
    if (!plan) return { ok: false, msg: 'Lịch quá kín.' };
    const start = plan.start;
    if (t.venue) G.spend(t.venue, `Thuê địa điểm ${t.name} – ${F().name(e)}`);
    const w = newWork({ kind: 'show', type: key, title: `${t.name} – ${F().name(e)}`, ref: F().ref(e), artistIds: ids, start, end: start + len - 1, perfStart: start + t.prep, cost: t.venue });
    ids.forEach((id) => { if (t.prep) Sc().addWork(id, 'rehearse', start, start + t.prep - 1, w.id, plan.slots[0]); Sc().addWork(id, 'perform', w.perfStart, w.end, w.id, plan.slots[1]); });
    G.autosave();
    return { ok: true, work: w, msg: `Đã chốt ${t.name} ngày ${U.fmtDM(w.perfStart)}, ${Sc().timeText(plan.slots[1])}.` };
  };

  function completeShow(w) {
    const e = F().entity(w.ref);
    if (!e) return;
    const t = D.SHOW_TYPES[w.type];
    const loyal = F().loyalty(e);
    const share = W.share(w.artistIds);
    const lines = [];
    let sold = 0, rate = 1, revenue = 0;
    const calm = G.Stress.workK(w.artistIds); // áp lực cao thì diễn kém hơn
    if (t.capacity) {
      const cap = t.capacity * t.perform;
      const demand = (e.fanCore * (0.35 + loyal / 100) * 0.9 + e.fanCasual * 0.05) * U.rf(0.85, 1.15) * calm;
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
    G.Memo.add(e, t.capacity && rate < 0.4 ? 'flop' : 'show', { title: t.name, what: t.name.toLowerCase() });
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
  /* Vai này đã có nghệ sĩ khác của công ty nhận */
  W.castingTaken = (c) => G.state.works.some((w) => w.kind === 'acting' && w.castingId === c.id);
  W.canAudition = function (a, c) {
    const s = G.state;
    if (W.castingTaken(c)) return { ok: false, why: 'Vai đã có người nhận' };
    const age = A().age(a);
    if (c.child && age >= 18) return { ok: false, why: 'Vai dành cho diễn viên nhí (dưới 18)' };
    if (!c.child && age < 18) return { ok: false, why: 'Vai dành cho diễn viên từ 18 tuổi' };
    if (c.gender && a.gender !== c.gender) return { ok: false, why: `Vai ${c.gender.toLowerCase()}` };
    if (!canPublic(a)) return { ok: false, why: 'Chưa công khai' };
    const need = W.castingNeed(c);
    if (need) {
      const miss = [];
      if (a.fans < need.fans) miss.push(`Fan ${F().fmt(a.fans)}/${F().fmt(need.fans)}`);
      if (a.reputation < need.rep) miss.push(`Danh tiếng ${a.reputation}/${need.rep}`);
      if (a.stats.acting < need.acting) miss.push(`Diễn xuất ${a.stats.acting}/${need.acting}`);
      if (miss.length) return { ok: false, why: miss.join(' · ') };
    }
    if (!A().available(a)) return { ok: false, why: 'Không khả dụng' };
    if (W.active().some((w) => w.castingId === c.id && w.artistIds.includes(a.id))) return { ok: false, why: 'Đã đăng ký thử vai' };
    if (c.deadline < s.day + 1) return { ok: false, why: 'Hết hạn' };
    return { ok: true };
  };
  /* Điều kiện tối thiểu để đoàn phim gọi thử vai */
  W.castingNeed = function (c) {
    const H = D.HARD && D.HARD.casting;
    if (!H) return null;
    const b = H[c.tier] || H.sub;
    const n = { fans: b.fans, rep: b.rep, acting: b.acting };
    if (c.type === 'film' && !c.child) { n.fans += H.film.fans; n.rep += H.film.rep; }
    return n;
  };
  W.audition = function (a, c) {
    const s = G.state;
    const chk = W.canAudition(a, c);
    if (!chk.ok) return { ok: false, msg: chk.why };
    const plan = Sc().findPlan([a.id], [{ act: 'audition', days: 1 }], s.day + 1), day = plan ? plan.start : null;
    if (day === null || day > c.deadline) return { ok: false, msg: 'Không còn ngày trống trước hạn thử vai.' };
    const w = newWork({ kind: 'audition', title: `Thử vai ${c.role.toLowerCase().replace(/^vai /, "")} "${c.title}"`, ref: { type: 'artist', id: a.id }, artistIds: [a.id], start: day, end: day, castingId: c.id, casting: Object.assign({}, c) });
    Sc().addWork(a.id, 'audition', day, day, w.id, plan.slots[0]);
    G.autosave();
    return { ok: true, msg: `${A().name(a)} sẽ đi thử vai ngày ${U.fmtDM(day)}, ${Sc().timeText(plan.slots[0])}.` };
  };

  function auditionResult(w) {
    const a = A().byId(w.artistIds[0]);
    const c = w.casting;
    if (!a) return;
    if (W.castingTaken(c)) { A().diary(a, `Tới nơi mới biết vai trong "${c.title}" đã chốt người rồi. Hẹn dịp khác vậy.`); return; }
    const bonus = a.career === 'actor' ? 0.1 : a.career === 'all' ? 0.04 : 0;
    const p = U.clamp((D.HARD ? D.HARD.auditionBase : 0.3) + (a.stats.acting - c.req) / 45 + a.reputation / 250 + a.stats.visual / 500 + bonus + (a.talents.includes('method') ? 0.08 : 0), 0.05, 0.93);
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

  /* Ngày khởi quay và đóng máy nếu nhận vai này hôm nay */
  W.shootSpan = function (c) {
    const start = Math.max(c.shootStart || 0, G.state.day + 2);
    return { start, end: start + c.days - 1 };
  };
  /* Các phim khác đang giữ vai mà thời gian quay trùng với khoảng [start, end]: [{ w, days, bad }]
     Chỉ bị chỉ trích "chạy show" khi trùng quá D.FILM_OVERLAP_OK ngày quay. */
  W.filmOverlaps = function (artistId, start, end) {
    return W.active()
      .filter((w) => w.kind === 'acting' && w.artistIds.includes(artistId) && (w.phase || 'filming') === 'filming')
      .map((w) => ({ w, days: Math.min(end, w.filmEnd ?? w.end) - Math.max(start, w.start) + 1 }))
      .filter((o) => o.days > 0)
      .map((o) => Object.assign(o, { bad: o.days > D.FILM_OVERLAP_OK }));
  };

  W.acceptRole = function (auditionW) {
    const s = G.state;
    const a = A().byId(auditionW.artistIds[0]);
    const c = auditionW.casting;
    if (!a) return { ok: false, msg: 'Không tìm thấy diễn viên.' };
    if (W.castingTaken(c)) return { ok: false, msg: `Vai trong "${c.title}" đã có người nhận rồi.` };
    const { start, end: filmEnd } = W.shootSpan(c);
    const clash = W.filmOverlaps(a.id, start, filmEnd).filter((o) => o.bad);
    const upfront = Math.round(c.pay * 0.3);
    const share = W.share([a.id]);
    const w = newWork({ kind: 'acting', castingId: c.id, actType: c.type, title: `${D.ACTING_TYPES[c.type].name} "${c.title}"`, film: c.title, ref: { type: 'artist', id: a.id }, artistIds: [a.id], start, end: filmEnd, filmEnd, phase: 'filming', role: c.role, tier: c.tier, genre: c.genre, genreKey: c.genreKey || null, pay: c.pay, episodes: c.episodes || 0, tour: c.tour || 0 });
    const shoot = W.addSlot(w, 'filming', start, filmEnd);
    w.upfront = Math.round(upfront * share);
    G.addIncome(upfront * share, `Tạm ứng 30% cát-xê "${c.title}" – ${A().name(a)}`);
    const st = s.castings.find((x) => x.id === c.id); if (st) st.taken = true;
    const lines = [];
    if (clash.length) {
      a.reputation = U.clamp(a.reputation - D.MULTI_FILM_REP, 0, 100);
      if (G.Drama) G.Drama.scandal(a, 'multifilm');
      lines.push(`⚠️ Quay ${clash.length + 1} phim cùng một thời điểm (${clash.map((o) => `trùng ${o.days} ngày với "${o.w.film || o.w.title}"`).join(', ')}): Danh tiếng −${D.MULTI_FILM_REP}, dính chỉ trích "chạy show".`);
    } else {
      G.Social.news({ title: `${A().name(a)} nhận vai ${c.role.toLowerCase().replace(/^vai /, "")} trong "${c.title}"`, body: `Dự án ${String(c.genre).toLowerCase()} dự kiến ${c.type === 'drama' ? `dài ${c.episodes} tập` : c.type === 'film' ? 'ra rạp sau khi hoàn tất hậu kỳ' : 'lên sóng sau hậu kỳ'}.`, heat: 18 + (c.tier === 'lead' ? 18 : 6) + (c.type === 'film' ? 10 : 0), tag: 'Điện ảnh', ref: w.ref });
    }
    A().diary(a, `Chính thức nhận vai ${c.role.toLowerCase().replace(/^vai /, "")} trong "${c.title}".`);
    G.autosave();
    return { ok: true, lines, work: w, msg: `Đã nhận vai. Khởi quay ${U.fmtDM(start)}, đóng máy dự kiến ${U.fmtDM(filmEnd)}, mỗi ngày quay ${Sc().timeText(shoot.slots)}. Nhớ xếp lịch quay vào app Lịch, vắng ${D.FILM_ABSENT_LIMIT} ngày là bị loại khỏi đoàn phim.` };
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
    w.hype = 1.12 + a.stats.improv / 500 + a.stats.visual / 800 + (G.Styling ? G.Styling.appear(a, 'presscon') : 0);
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
    const trend = G.Trend.film(w.genreKey || (w.casting || {}).genreKey || (D.FILM_GENRE_KEYS.find((k) => D.FILM_GENRES[k].name === w.genre)));
    w.tk = trend.k;
    const hype = (w.hype || 1) * (w.premiereAbsent ? 0.85 : 1) * (1 + trend.k) * (1 + (w.goodwill || 0)) * G.Stress.workK([a]);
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
    w.result = { metric, fans: g, rep: repD, quality: Math.round(q * 50), box: w.actType === 'film' ? Number((metric.match(/~(\d+)/) || [])[1] || 0) : 0 };
    if (G.Media && w.actType !== 'cameo') G.Media.review('film', a, film, Math.round(q * 50));
    G.Memo.add(a, 'film', { title: film });
    const verb = w.actType === 'film' ? 'ra rạp' : 'lên sóng';
    A().diary(a, `"${film}" đã chính thức ${verb}! ${metric}. Có thêm ${g.toLocaleString('vi-VN')} fan.`);
    G.Social.news({ title: q * hype > 1.25 ? `Diễn xuất của ${A().name(a)} trong "${film}" gây sốt` : `"${film}" chính thức ${verb}, ${A().name(a)} được chú ý`, body: `${metric}. Vai ${String(w.role).toLowerCase()} giúp ${A().name(a)} có thêm nhiều khán giả mới.`, heat: 22 + (w.actType === 'film' ? 22 : w.actType === 'drama' ? 12 : 4) + q * hype * 12, tag: 'Điện ảnh', ref: w.ref });
    const lines = [`📺 ${metric}`, ...(trend.k ? [`🔥 Đúng xu hướng năm (${trend.why[0]}): +${Math.round(trend.k * 100)}%`] : []), `⭐ Danh tiếng +${repD}`, `💗 +${g.toLocaleString('vi-VN')} fan${w.barred || w.pressAbsent ? ' (giảm vì vắng họp báo)' : hype > 1 ? ' (nhờ họp báo)' : ''}`];
    if (w.premiereAbsent) lines.push('😶 Không có mặt ở buổi công chiếu vì lịch chưa xếp: fan hơi hụt hẫng.');
    if (w.tour) {
      w.phase = 'tour';
      w.end = s.day + 2 + w.tour;
      W.planTour(w);
      s.eventQueue.push({ type: 'cineTourInvite', artistId: a.id, workId: w.id });
      lines.push(`✈️ Nhà sản xuất mời đi cine tour ${w.tourStops.length} buổi từ ${U.fmtDM(s.day + 3)}. Sếp sẽ chọn buổi nào tham gia.`);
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
    if (w.phase === 'tour') W.tourTick(w, a);
    if (w.phase === 'tour' && s.day >= w.end) {
      w.status = 'done';
      w.phase = 'released';
      const went = (w.tourStops || []).filter((x) => x.status === 'done').length;
      if (a && (!w.tourStops || went)) { F().gain(a, D.ACTING_TYPES[w.actType].fans * (w.tourStops ? 0.03 * went : 0.15), 0.15); A().diary(a, `Kết thúc cine tour "${w.film || w.title}"${w.tourStops ? ` sau ${went} buổi giao lưu` : ''}. Cảm ơn khán giả khắp nơi!`); }
    }
    return null;
  }

  /* ================= LỊCH TRÌNH CẦN XẾP =================
     Việc nhận từ bên ngoài (quay phim, công việc đối tác, họp báo, công chiếu, cine tour) có ngày cố định
     nhưng giám đốc phải tự xếp vào Lịch. Tới ngày mà chưa xếp thì tính là vắng mặt. */
  /* slots: các buổi trong ngày; bỏ trống thì chọn khung giờ ít trùng nhất cho cả đội hình */
  W.slotKind = (w, act) => (act === 'filming' && w.actType === 'cameo' ? 'day' : act === 'job' ? D.jobTime(w.dealTitle || w.title) : act);
  W.addSlot = function (w, act, start, end, slots) {
    w.slots = w.slots || [];
    const sl = { id: U.uid('sl'), act, start, end, slots: slots ? slots.slice() : Sc().bestSlots(w.artistIds, act, W.slotKind(w, act), start, end, w.id).slots, placed: false };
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
  W.slotLabel = (w, sl) => `${D.SLOT_LABEL[sl.act] || D.ACTIVITIES[sl.act].name}${sl.city ? ` ${sl.city}` : ''}: ${w.film ? `"${w.film}"` : w.title}`;
  W.slotTime = (sl) => Sc().timeText(Sc().rawSlots(sl));
  /* Các việc khác trùng đúng khung giờ: ["Chụp ảnh tạp chí 10:00–12:00", …] */
  W.slotConflicts = function (w, sl, slots) {
    const from = Math.max(sl.start, G.state.day), out = new Set();
    w.artistIds.forEach((id) => Sc().clashes(id, slots || Sc().rawSlots(sl), from, sl.end, w.id).forEach((c) => out.add(`${c.title} ${c.time}`)));
    return [...out];
  };
  /* Bao nhiêu ngày của lịch này bị trùng giờ (0–1) */
  W.clashRate = function (w, sl, slots) {
    const from = Math.max(sl.start, G.state.day), n = sl.end - from + 1, step = Math.max(1, Math.floor(n / 40));
    let bad = 0, all = 0;
    const use = slots || Sc().rawSlots(sl);
    const people = w.artistIds.map((id) => A().byId(id)).filter(Boolean).map((a) => [a, Sc().busySpans(a.id, w.id)]);
    for (let d = from; d <= sl.end; d += step) { all++; if (people.some(([a, spans]) => spans.some((sp) => Sc().hits(a, sp, d, use)))) bad++; }
    return all ? bad / all : 0;
  };
  W.placeSlot = function (w, slId) {
    const s = G.state;
    const sl = (w.slots || []).find((x) => x.id === slId);
    if (!sl || w.status !== 'active') return { ok: false, msg: 'Lịch này không còn hiệu lực.' };
    if (sl.placed) return { ok: false, msg: 'Đã có trong lịch rồi.' };
    if (sl.end < s.day) return { ok: false, msg: 'Đã quá ngày của lịch này.' };
    if (!sl.slots) sl.slots = Sc().bestSlots(w.artistIds, sl.act, W.slotKind(w, sl.act), sl.start, sl.end, w.id).slots;
    let clash = W.slotConflicts(w, sl), moved = false;
    if (clash.length && W.clashRate(w, sl) >= 1) {
      // Trùng giờ hoàn toàn: xin đối tác dời sang khung giờ khác trong ngày; không dời được thì không cho xếp chồng
      const alt = Sc().bestSlots(w.artistIds, sl.act, W.slotKind(w, sl.act), sl.start, sl.end, w.id).slots;
      if (W.clashRate(w, sl, alt) < 1) { sl.slots = alt; moved = true; clash = W.slotConflicts(w, sl); }
      else if (sl.act !== 'filming') return { ok: false, clash, msg: `Trùng giờ với: ${clash.join(', ')}. Bên kia không còn khung giờ nào khác trong ngày.` };
    }
    w.artistIds.forEach((id) => Sc().addWork(id, sl.act, Math.max(sl.start, s.day), sl.end, w.id, sl.slots));
    sl.placed = true;
    const names = w.artistIds.map((id) => A().byId(id)).filter(Boolean).map((a) => A().name(a)).join(', ');
    G.autosave();
    return { ok: true, clash, msg: `Đã xếp ${(D.SLOT_LABEL[sl.act] || '').toLowerCase()} cho ${names}: ${U.fmtDM(Math.max(sl.start, s.day))}${sl.end > sl.start ? `–${U.fmtDM(sl.end)}` : ''}, ${W.slotTime(sl)}.${moved ? ' Bên kia đã đồng ý dời giờ cho khỏi trùng.' : ''}${clash.length ? ` Có hôm trùng giờ với: ${clash.join(', ')} (ngày trùng sẽ ưu tiên việc ngắn).` : ''}` };
  };

  /* Mỗi sáng: nhắc các lịch sắp tới mà chưa xếp */
  W.remind = function () {
    const s = G.state;
    const items = W.pending().filter(({ sl }) => !sl.reminded && sl.start - s.day <= D.SCHED_REMIND_DAYS);
    if (!items.length) return;
    items.forEach(({ sl }) => { sl.reminded = true; });
    s.eventQueue.push({ type: 'schedReminder', items: items.map(({ w, sl }) => ({ workId: w.id, slotId: sl.id })) });
  };

  /* Báo chí + trang hóng biến chỉ trích chuyện vắng mặt */
  W.absentPress = function (kind, a, w, extra = {}) {
    const pool = D.ABSENT_NEWS && D.ABSENT_NEWS[kind];
    if (!pool) return;
    const p = w.partnerId ? W.partner(w.partnerId) : null;
    const fill = (x) => x.replace(/\{name\}/g, A().name(a)).replace(/\{partner\}/g, p ? p.name : 'đối tác').replace(/\{film\}/g, w.film || w.title).replace(/\{city\}/g, extra.city || 'tỉnh bạn');
    const [title, body] = U.pick(pool);
    G.Social.news({ title: fill(title), body: fill(body), heat: (extra.heat || 55) + (p ? p.tier * 5 : 0), tag: 'Hậu trường', ref: F().ref(a), force: !!extra.force });
    const what = { job: `buổi làm việc với ${p ? p.name : 'nhãn hàng'}`, filming: `phim trường "${w.film}"`, fired: `phim trường "${w.film}"`, presscon: `họp báo phim "${w.film}"`, premiere: `buổi công chiếu "${w.film}"`, cinetour: `buổi cine tour "${w.film}" ở ${extra.city || 'tỉnh'}` }[kind] || 'lịch trình';
    // Ghi nhớ: fan sẽ nhắc lại, nhãn hàng dè dặt hơn, công ty có thể đăng bài xin lỗi
    G.Memo.add(a, kind === 'fired' ? 'fired' : 'absent', { what, title: w.film || w.title, partnerId: p ? p.id : null });
    if (kind === 'job' && U.chance(0.4)) G.Social.newsT('brandWary', a, {}, { heat: 38, tag: 'Hậu trường', ref: F().ref(a) });
    if (G.Drama && D.ABSENT_GOSSIP) {
      G.Drama.gossipPost(U.pick(D.ABSENT_GOSSIP).replace(/\{name\}/g, A().name(a)).replace(/\{what\}/g, what), a);
    }
    F().add(a, -Math.round((a.fanCasual || 0) * 0.006), 0, U.ri(4, 15));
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
        if (sl.act === 'job' || sl.act === 'overseas') {
          const p = W.partner(w.partnerId);
          sl.missed = true;
          w.status = 'failed';
          Sc().removeWork(w.id, s.day);
          a.reputation = U.clamp(a.reputation - 4, 0, 100);
          F().add(a, -Math.round(a.fanCasual * 0.01), 0, U.ri(5, 20));
          if (p) s.partnerCooldown[p.id] = s.day + 45;
          const fine = w.contract ? Math.round(w.pay * D.DEAL_PENALTY / 100000) * 100000 : 0;
          if (fine) G.spend(fine, `Bồi thường vi phạm hợp đồng – ${p ? p.name : 'đối tác'}`);
          A().diary(a, `Lỡ hẹn với ${p ? p.name : 'đối tác'} vì không ai xếp lịch cho mình. Ngại quá trời.`);
          W.absentPress('job', a, w, { heat: 48 });
          lines.push(`❌ ${name} không có mặt: ${w.title}`, '📉 Hợp đồng bị hủy, không có thù lao. Danh tiếng −4.', fine ? `💸 Bồi thường vi phạm hợp đồng ${Math.round(D.DEAL_PENALTY * 100)}% thù lao: ${U.money(fine)}.` : '', p ? `🚫 ${p.name} không muốn làm việc lại trong 45 ngày.` : '', '📰 Báo chí và trang Hóng Biến đang chỉ trích.');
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
            W.absentPress('fired', a, w, { heat: 70, force: true });
            lines.push(`🎬 ${name} bị loại khỏi "${w.film}" sau ${w.absent} ngày vắng mặt.`, `💸 Phải hoàn tạm ứng cát-xê${w.upfront ? `: ${U.money(w.upfront)}` : ''}.`, '📉 Danh tiếng −5, báo chí đưa tin.');
          } else if (w.absent === 1) {
            W.absentPress('filming', a, w, { heat: 45 });
            lines.push(`🎬 ${name} vắng buổi quay "${w.film}" hôm nay vì lịch quay chưa được xếp.`, `⚠️ Vắng ${D.FILM_ABSENT_LIMIT} ngày là bị loại khỏi đoàn phim. Danh tiếng −1.`);
          }
        } else if (sl.act === 'presscon') {
          sl.missed = true;
          w.pressAbsent = true;
          W.absentPress('presscon', a, w, { heat: 60 });
          lines.push(`🎙 ${name} không có mặt ở họp báo "${w.film}" vì chưa xếp lịch.`, '📉 Độ nóng của phim giảm, danh tiếng −3.');
        } else if (sl.act === 'premiere') {
          sl.missed = true;
          w.premiereAbsent = true;
          if (U.chance(0.6)) W.absentPress('premiere', a, w, { heat: 40 });
          lines.push(`★ ${name} vắng buổi công chiếu "${w.film}" vì chưa xếp lịch.`, '📉 Fan mới ít hơn một chút, danh tiếng −1.');
        } else if (sl.act === 'cinetour') {
          w.tourAbsent = (w.tourAbsent || 0) + 1;
          if (sl.stopId) {
            // Buổi đã nhận lời tham dự mà không tới
            sl.missed = true;
            const st = (w.tourStops || []).find((x) => x.id === sl.stopId);
            if (st) st.status = 'missed';
            a.reputation = U.clamp(a.reputation - 2, 0, 100);
            W.absentPress('cinetour', a, w, { heat: 42, city: sl.city });
            lines.push(`✈️ ${name} không có mặt ở buổi cine tour "${w.film}" tại ${sl.city} dù đã nhận lời.`, '📉 Danh tiếng −2, khán giả và báo chí chê trách.');
          } else {
            if (w.tourAbsent <= 5) a.reputation = U.clamp(a.reputation - 1, 0, 100);
            if (w.tourAbsent === 1) lines.push(`✈️ ${name} không đi cine tour "${w.film}" vì lịch chưa xếp. Mỗi ngày vắng mất 1 danh tiếng.`);
          }
        }
        if (lines.filter(Boolean).length) s.eventQueue.push({ type: 'absent', artistId: a.id, workId: w.id, lines: lines.filter(Boolean) });
      });
    });
  };

  /* ================= CINE TOUR THEO BUỔI =================
     Nhà sản xuất gửi lời mời các buổi giao lưu ở nhiều tỉnh. Giám đốc chọn buổi tham gia:
     buổi đã chọn bắt buộc có mặt (chưa xếp lịch = vắng mặt), buổi không chọn thì không sao. */
  W.planTour = function (w) {
    const s = G.state;
    const first = s.day + 3;
    const n = U.clamp(Math.round(w.tour / 2.5), 3, 8);
    const cities = U.pickN(D.TOUR_CITIES, Math.min(n, D.TOUR_CITIES.length));
    const step = Math.max(1, Math.floor((w.end - first) / Math.max(1, n - 1)));
    w.tourStops = cities.map((city, i) => ({ id: U.uid('ts'), city, day: Math.min(w.end, first + i * step), kind: U.pick(D.TOUR_KINDS), status: 'invited' }));
  };
  W.chooseTour = function (w, ids, place) {
    const s = G.state;
    const pick = new Set(ids);
    let placed = 0;
    (w.tourStops || []).forEach((st) => {
      if (st.status !== 'invited') return;
      if (!pick.has(st.id) || st.day < s.day) { st.status = 'skip'; return; }
      st.status = 'join';
      const sl = W.addSlot(w, 'cinetour', st.day, st.day);
      sl.stopId = st.id;
      sl.city = st.city;
      if (place && W.placeSlot(w, sl.id).ok) placed++;
    });
    const a = A().byId(w.artistIds[0]);
    const n = pick.size;
    if (a) A().diary(a, n ? `Nhận lời đi ${n} buổi cine tour "${w.film}".` : `Không tham gia cine tour "${w.film}" lần này.`);
    G.autosave();
    return { ok: true, n, placed };
  };
  W.tourTick = function (w, a) {
    const s = G.state;
    if (!a || !w.tourStops) return;
    (w.slots || []).forEach((sl) => {
      if (sl.act !== 'cinetour' || !sl.stopId || !sl.placed || sl.start !== s.day) return;
      const st = w.tourStops.find((x) => x.id === sl.stopId);
      if (!st || st.status !== 'join') return;
      if (!A().available(a)) { st.status = 'missed'; return; }
      st.status = 'done';
      G.Memo.add(a, 'tour', { city: st.city, title: w.film });
      const g = F().gain(a, D.ACTING_TYPES[w.actType].fans * 0.05 * U.rf(0.7, 1.3), 0.15);
      if (U.chance(0.4)) a.reputation = U.clamp(a.reputation + 1, 0, 100);
      st.fans = g;
      A().diary(a, `${st.kind} "${w.film}" ở ${st.city}. Khán giả nhiệt tình quá! (+${g.toLocaleString('vi-VN')} fan)`);
      G.UI && G.UI.toast(`✈️ ${A().name(a)} giao lưu "${w.film}" tại ${st.city}: +${g.toLocaleString('vi-VN')} fan.`);
      if (U.chance(0.3)) G.Social.news({ title: `${A().name(a)} gây bất ngờ khi xuất hiện tại rạp ở ${st.city}`, body: `Buổi ${st.kind.toLowerCase()} phim "${w.film}" chật kín khán giả.`, heat: 26, tag: 'Điện ảnh', ref: w.ref });
    });
  };

  /* ================= VÒNG ĐỜI ================= */
  /* Nghệ sĩ nhập viện / hồi phục tới ngày `until`: rút khỏi công việc đang chạy hoặc bắt đầu trong lúc nghỉ.
     Việc bắt đầu sau ngày trở lại vẫn giữ nguyên. */
  /* planned: nghỉ dài hạn đã báo trước nên đối tác thông cảm, không mất danh tiếng */
  W.dropArtist = function (a, until = Infinity, planned = false) {
    const s = G.state;
    W.forArtist(a.id).forEach((w) => {
      if (w.end < s.day || w.start >= until) return;
      // Phim đã đóng máy: phim vẫn lên sóng, lịch họp báo/công chiếu trong lúc nghỉ đã được gỡ ở Schedule.cancelAll
      if (w.kind === 'acting' && w.phase && w.phase !== 'filming') return;
      w.artistIds = w.artistIds.filter((id) => id !== a.id);
      s.schedules = s.schedules.filter((e) => e.artistId !== a.id || e.workId !== w.id || e.end < s.day);
      if (w.kind === 'survival' && G.Broadcast.survivalLeave(w, a)) return; // các bạn khác vẫn thi tiếp
      if (!w.artistIds.length || w.ref.id === a.id) {
        w.status = 'cancelled';
        Sc().removeWork(w.id, s.day);
        if (w.kind !== 'audition' && !planned) {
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
    W.albumWeekly();
    W.active().forEach((w) => {
      const busy = w.kind === 'acting' ? (w.phase || 'filming') === 'filming' || w.phase === 'tour' || s.day === w.pressDay || s.day === w.releaseDay : true;
      if (busy && w.start <= s.day && w.end >= s.day && w.kind !== 'audition') { const e = F().entity(w.ref); if (e) F().markActive(e); }
      if (w.kind === 'acting') {
        const wasFilming = (w.phase || 'filming') === 'filming';
        const lines = actingTick(w);
        if (lines) s.eventQueue.push({ type: 'workDone', workId: w.id, lines, title: wasFilming ? '🎬 Đóng máy' : '📺 Phim lên sóng' });
        return;
      }
      if (G.Broadcast && G.Broadcast.KINDS.includes(w.kind)) {
        const lines = G.Broadcast.tick(w);
        if (lines) s.eventQueue.push({ type: 'workDone', workId: w.id, lines, title: G.Broadcast.label(w) });
        return;
      }
      if (w.end > s.day) return;
      w.status = 'done';
      let lines = null;
      if (w.kind === 'audition') { auditionResult(w); return; }
      if (w.kind === 'job') lines = completeJob(w);
      else if (w.kind === 'album') lines = completeAlbum(w);
      else if (w.kind === 'show') lines = completeShow(w);
      else if (w.kind === 'xcollab') lines = G.Collab.complete(w);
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
