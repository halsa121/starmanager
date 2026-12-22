/* Hộp thoại sự kiện V6: xin tạm ngưng, phụ huynh tới gặp, ra ở riêng, rắc rối nhà riêng, khui cặp đôi đầu năm,
   tin vui em bé, con của nghệ sĩ vào nghề, kết quả tuyển sinh toàn cầu, sự kiện đại gia đình; các dòng "đời sống" trong hồ sơ. */
(function () {
  const G = window.G, U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists, F = () => G.Fans, Ph = G.Phone;
  const V = G.V6UI;
  const fill = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m);
  const nm = (x) => U.esc(A().name(x));
  const redraw = () => { G.Office.refresh(); if (Ph.isOpen()) Ph.refresh(); };
  const li = (l) => `<li class="rounded-lg border-2 border-ink/70 bg-white px-2 py-1 text-[13px] font-bold">${U.esc(l)}</li>`;

  /* Kết quả sau khi quyết định */
  V.result = function (title, lines, head, done, says) {
    const body = U.el(`<div>${says ? `<div class="mb-2 flex items-end gap-2"><span data-av></span><div class="speech min-w-0 flex-1 text-[13px] font-semibold">${U.esc(says.text)}</div></div>` : ''}<ul class="space-y-1">${lines.map(li).join('')}</ul><button class="btn btn-peach mt-3 w-full" data-close>Đã hiểu</button></div>`);
    if (says) body.querySelector('[data-av]').replaceWith(UI.avatar(says.ap, 52, says.expr || 'happy', 'shrink-0 rounded-md bg-cream'));
    return UI.modal({ title, body, headClass: head || 'bg-mint', onClose: () => { redraw(); done && done(); } });
  };
  /* Một người đứng trước Chủ tịch, nói vài câu, rồi các lựa chọn. o.options: [{ icon, name, sub, desc, cls, off, fn(close) }] */
  V.scene = function (o) {
    // Hai người đứng cạnh nhau và lời dài: khung thoại nằm bên dưới cho đủ rộng
    const wide = o.figs.length > 1 && o.text.length > 90;
    const talk = `<div class="speech mt-1 text-[14px] font-semibold leading-snug" aria-live="polite">${o.text}</div>`;
    const body = U.el(`<div>
      <div class="flex ${wide ? 'items-center' : 'items-end'} gap-2"><div data-figs class="flex shrink-0 items-end justify-center"></div>
        <div class="min-w-0 flex-1 pb-1"><p class="text-[13px] font-extrabold">${o.name}</p>${o.tag ? `<p class="text-[11px] font-bold text-ink/60">${o.tag}</p>` : ''}${wide ? '' : talk}</div></div>${wide ? talk : ''}
      ${o.extra || ''}
      <div class="mt-3 space-y-1.5" data-opts></div></div>`);
    o.figs.forEach(([ap, expr, h]) => body.querySelector('[data-figs]').appendChild(V.figure(ap, h || (o.figs.length > 1 ? 84 : 104), expr)));
    const m = UI.modal({ title: o.title, body, closable: false, headClass: o.head || 'bg-butter', onClose: () => {} });
    o.options.forEach((c) => {
      const b = U.el(`<button class="btn w-full flex-col items-start gap-0 text-left ${c.cls || 'bg-white'}" ${c.off ? 'aria-disabled="true"' : ''}><span class="flex w-full items-center justify-between gap-2 text-[14px] font-extrabold"><span>${c.icon} ${c.name}</span>${c.sub ? `<span class="shrink-0 text-[12px]">${c.sub}</span>` : ''}</span>${c.desc ? `<span class="note" data-h="${U.esc(c.name)}">${U.esc(c.desc)}</span>` : ''}</button>`);
      b.onclick = () => { if (c.off) { UI.toast(c.off, 'warn'); return; } c.fn(() => m.close()); };
      body.querySelector('[data-opts]').appendChild(b);
    });
    return m;
  };
  V.figure = function (ap, h = 84, expr = 'happy') {
    const c = document.createElement('canvas');
    c.width = 32; c.height = 48; c.className = 'pixelated shrink-0';
    c.style.width = `${Math.round(h * 2 / 3)}px`; c.style.height = `${h}px`;
    G.Sprites.drawTo(c, ap, expr, 0, false);
    return c;
  };
  const tagOf = (a) => `${A().age(a)} tuổi · ${U.esc(G.Career.role(a))}`;

  UI.EVENTS.note = function (ev, done, a) {
    const body = U.el(`<div>${a ? '<div class="mb-2 flex justify-center" data-fig></div>' : ''}<ul class="space-y-1">${(ev.lines || []).map(li).join('')}</ul><button class="btn btn-peach mt-3 w-full" data-close>Tiếp tục</button></div>`);
    if (a) body.querySelector('[data-fig]').appendChild(V.figure(a.appearance, 96, 'joy'));
    UI.modal({ title: U.esc(ev.title), body, headClass: 'bg-mint', onClose: () => { redraw(); done(); } });
  };

  /* ======================= XIN TẠM NGƯNG ======================= */
  UI.EVENTS.leaveAsk = function (ev, done, a) {
    if (G.Leave.why(a) || a.status !== 'debuted') { done(); return; }
    const land = G.Leave.land(ev.land), type = ev.why === 'abroad' ? 'abroad' : 'heal';
    const go = (months) => (close) => {
      if (type === 'abroad' && !G.canAfford(D.LEAVE_TUITION * Math.ceil(months / 6))) { UI.toast('Chưa đủ tiền học phí.', 'warn'); return; }
      close();
      G.Leave.start(a, type, months, { land: ev.land });
      A().addCloseness(a, 'ceo', 30); G.Stress.add(a, -12);
      V.result(`${D.LEAVE[type].icon} ${D.LEAVE[type].name}`, [`${A().name(a)} nghỉ tới ${U.fmtDate(a.leave.until)}.`, 'Lịch trình đã nhận được dời hoặc giao cho người khác.', 'Hợp đồng được cộng thêm đúng thời gian nghỉ.'], 'bg-mint', done, { ap: a.appearance, text: U.pick(D.LEAVE_ANSWER.yes) });
    };
    const fee = (m) => (type === 'abroad' ? `Học phí ${U.moneyShort(D.LEAVE_TUITION * Math.ceil(m / 6))}` : '');
    V.scene({
      title: type === 'abroad' ? `✈️ Xin đi du học ${land.land}` : '🌿 Xin tạm ngưng hoạt động', figs: [[a.appearance, type === 'abroad' ? 'happy' : 'sad']], name: nm(a), tag: tagOf(a),
      text: U.esc(fill(U.pick(D.LEAVE_ASK[ev.why].filter((x) => G.Career.fits(a, x)).concat(D.LEAVE_ASK[ev.why][0]).slice(0, 3)), land ? { city: land.city, school: land.school } : {})),
      extra: `<div class="mt-2 rounded-xl border-2 border-ink bg-white px-2 py-1.5 text-[12px] font-bold">${G.V5UI.stressBar(a)}<p class="mt-1">💛 Độ gắn bó của fan: ${Math.round(F().loyalty(a))}/100<span class="note">Fan trung thành sẽ đợi, fan qua đường có thể rời đi dần trong lúc nghỉ.</span></p></div>`,
      options: [
        { icon: '✅', name: 'Đồng ý, nghỉ 6 tháng', sub: fee(6), cls: 'btn-mint', fn: go(6) },
        { icon: '✅', name: 'Đồng ý, nghỉ 1 năm', sub: fee(12), cls: 'btn-sky', fn: go(12) },
        { icon: '✋', name: 'Chưa phải lúc này', desc: 'Bạn ấy sẽ buồn, áp lực tăng thêm.', fn: (close) => { close(); G.Leave.refuse(a, ev.why); V.result('Chưa đồng ý', [`${A().name(a)} quay lại làm việc.`], 'bg-cream', done, { ap: a.appearance, expr: 'sad', text: U.pick(D.LEAVE_ANSWER.no) }); } },
      ],
    });
  };

  /* ======================= PHỤ HUYNH TỚI GẶP ======================= */
  UI.EVENTS.parentVisit = function (ev, done, a) {
    if (!G.Schedule.isMinor(a) || a.leave) { done(); return; }
    const p = G.Parents.person(a), o = { role: p.role, name: A().name(a), age: A().age(a) };
    const months = U.pick(D.LEAVE.school.months);
    V.scene({
      title: '🎒 Phụ huynh tới gặp', head: 'bg-[#CFE3F7]', figs: [[p.appearance, ev.mood === 'normal' ? 'normal' : 'sad'], [a.appearance, 'sad']], name: U.esc(p.name), tag: `Phụ huynh của ${nm(a)}, ${o.age} tuổi`,
      text: `${U.esc(fill(U.pick(D.PARENT_VISIT[ev.mood] || D.PARENT_VISIT.normal), o))}<br/><br/>${U.esc(D.PARENT_VISIT.ask)}`,
      options: [
        { icon: '🎒', name: 'Cho nghỉ tạm để hoàn thành việc học', sub: `${months} tháng`, cls: 'btn-mint', desc: 'Vẫn là người của công ty, giữ nguyên lớp và chỗ ở, được miễn đánh giá.', fn: (close) => { close(); const lines = G.Parents.grant(a, months); V.result('🎒 Tạm nghỉ để học', lines, 'bg-mint', done, { ap: p.appearance, text: U.pick(D.PARENT_VISIT.grant) }); } },
        { icon: '👋', name: 'Cho rời khỏi công ty', desc: 'Kết thúc nhẹ nhàng, không bên nào phải đền bù.', fn: async (close) => {
          const yes = await UI.confirm({ title: 'Cho rời khỏi công ty?', message: `${nm(a)} sẽ về lại làm học sinh. Bạn ấy không quay lại công ty nữa.`, confirm: 'Cho rời công ty', danger: true });
          if (!yes) return;
          close(); const lines = G.Parents.release(a); V.result('👋 Chia tay trong êm đẹp', lines, 'bg-butter', done, { ap: p.appearance, text: U.pick(D.PARENT_VISIT.release) });
        } },
      ],
    });
  };

  /* ======================= RA Ở RIÊNG ======================= */
  UI.EVENTS.moveOut = function (ev, done, a) {
    if (!G.Home.can(a)) { done(); return; }
    const minor = G.Schedule.isMinor(a);
    V.scene({
      title: '🏡 Xin ra ở riêng', head: 'bg-[#DDF3E4]', figs: [[a.appearance, 'happy']], name: nm(a), tag: `${tagOf(a)} · danh tiếng ${a.reputation}`,
      text: U.esc(minor ? D.HOME_ASK_MINOR : U.pick(D.HOME_ASK)),
      options: [
        { icon: '🔑', name: 'Đồng ý', cls: 'btn-mint', desc: 'Áp lực giảm mỗi ngày, thân hơn với Chủ tịch, trống một giường ký túc xá. Nhưng ở riêng dễ gặp phóng viên và người bám đuôi.', fn: (close) => { close(); G.Home.start(a); V.result('🔑 Dọn ra nhà riêng', [`${A().name(a)} có nhà riêng, giường ở ký túc xá đã trống.`, 'Áp lực mỗi ngày giảm thêm một chút.'], 'bg-mint', done, { ap: a.appearance, expr: 'joy', text: U.pick(D.HOME_YES) }); } },
        { icon: '✋', name: 'Ở lại ký túc xá thêm một thời gian', fn: (close) => { close(); G.Home.refuse(a); V.result('Ở lại ký túc xá', [`${A().name(a)} sẽ hỏi lại sau.`], 'bg-cream', done, { ap: a.appearance, expr: 'sad', text: U.pick(D.HOME_NO) }); } },
      ],
    });
  };
  UI.EVENTS.homeRisk = function (ev, done, a) {
    if (!a.home) { done(); return; }
    const E = D.HOME_EVENTS[ev.kind], other = ev.other && G.Drama.any(ev.other), o = { name: A().name(a), other: other ? G.Outsiders.alias(other, a) : '' };
    V.scene({
      title: E.title, head: 'bg-[#FFD9DC]', figs: [[a.appearance, 'sad']], name: nm(a), tag: ev.rep ? `Danh tiếng −${ev.rep}` : 'Áp lực tăng vọt',
      text: U.esc(fill(E.text[ev.i] || E.text[0], o)) + (other ? `<br/><br/>${U.esc(fill(E.love, o))}` : ''),
      options: G.Home.CHOICES[ev.kind].filter((k) => !(k === 'guard' && a.home.guard)).map((k) => {
        const c = G.Home.choice[k], cost = c.cost();
        return { icon: c.icon, name: c.name, sub: cost ? U.moneyShort(cost) + (k === 'guard' ? '/tháng' : '') : '', desc: c.desc, fn: (close) => {
          const r = G.Home.resolve(a, ev, k);
          if (!r.ok) { UI.toast(r.msg, 'warn'); return; }
          close(); V.result(E.title, r.lines, r.bad ? 'bg-[#FFE6E8]' : 'bg-mint', done);
        } };
      }),
    });
  };

  /* ======================= KHUI CẶP ĐÔI ĐẦU NĂM ======================= */
  UI.EVENTS.newyearCouple = function (ev, done, a) {
    const b = G.Drama.any(ev.otherId);
    if (!b) { done(); return; }
    let wish = ev.wish || null;
    const decide = (key) => (close) => { close(); const lines = G.Couple.decide(a, b, key, wish); V.result(key === 'confirm' ? '💞 Công ty xác nhận' : '🙅 Công ty phủ nhận', lines, key === 'confirm' ? 'bg-[#FFE6EF]' : 'bg-cream', done); };
    const main = () => V.scene({
      title: '💣 Khui cặp đôi đầu năm', head: 'bg-[#FFD9DC]', figs: [[a.appearance, 'sad'], [b.appearance, 'sad']], name: `${nm(a)} và ${nm(b)}`, tag: b.rival ? U.esc(G.Rivals.where(b)) : 'Cùng công ty',
      text: `<b>${U.esc(ev.title)}</b>`,
      extra: `<div class="mt-2 flex items-center gap-2 rounded-xl border-2 border-ink bg-white px-2 py-1.5 text-[12px] font-bold">${UI.hearts(a.closeness[b.id] || 0, true)}<span>${A().heartLabel(A().hearts(a.closeness[b.id] || 0))}</span></div>${wish ? `<p class="mt-2 rounded-xl border-2 border-ink bg-[#FFF6DC] px-2 py-1.5 text-[13px] font-bold">💭 ${nm(a)} muốn ${wish.open ? 'công khai' : 'giữ kín'}.</p>` : ''}`,
      options: [
        { icon: '💞', name: 'Xác nhận', cls: wish && wish.open ? 'btn-mint' : 'bg-white', desc: 'Một số fan qua đường rời đi, fan lâu năm phần lớn ủng hộ, báo chí hết chuyện để đoán.', fn: decide('confirm') },
        { icon: '🙅', name: 'Phủ nhận', cls: wish && !wish.open ? 'btn-mint' : 'bg-white', desc: 'Giữ được fan lúc này, nhưng nếu lộ thêm ảnh thì phản ứng rất dữ dội.', fn: decide('deny') },
      ].concat(wish ? [] : [{ icon: '💬', name: 'Hỏi nghệ sĩ xem có muốn công khai hay không', cls: 'btn-sky', fn: (close) => { close(); ask(); } }]),
    });
    /* Nói chuyện riêng với nghệ sĩ rồi quay lại quyết định */
    const ask = () => {
      const w = G.Couple.wish(a, b);
      V.scene({
        title: `💬 Nói chuyện với ${nm(a)}`, head: 'bg-[#DDEBFF]', figs: [[a.appearance, w.open ? 'happy' : 'sad']], name: nm(a), tag: `${a.personality.join(', ')} · ${a.mbti}`,
        text: U.esc(w.text), extra: `<p class="mt-2 rounded-xl border-2 border-dashed border-ink/40 bg-cream px-2 py-1.5 text-[12px] font-semibold italic">"${U.esc(D.COUPLE_TALK.ask)}"</p>`,
        options: [{ icon: '↩️', name: 'Mình hiểu rồi, để mình lo', cls: 'btn-mint', fn: (close) => { wish = ev.wish = w; close(); main(); } }],
      });
    };
    main();
  };

  /* ======================= EM BÉ ======================= */
  UI.EVENTS.babyNews = function (ev, done, a) {
    const kid = G.F2.byId(ev.kid);
    if (!kid || kid.state !== 'due') { done(); return; }
    const other = G.Drama.any(ev.otherId), dad = a.gender === 'Nam';
    const go = (months) => (close) => { close(); const lines = G.F2.announce(a, kid, months); V.result('🍼 Tin vui của cả công ty', lines, 'bg-[#FFE6EF]', done, { ap: a.appearance, expr: 'joy', text: 'Em cảm ơn Chủ tịch! Bé mà ra đời, người đầu tiên bế là Chủ tịch nha!' }); };
    V.scene({
      title: '🍼 Tin vui!', head: 'bg-[#FFE6EF]', figs: [[a.appearance, 'joy']].concat(other ? [[other.appearance, 'joy']] : []), name: nm(a), tag: other ? `Vợ chồng với ${nm(other)}` : '',
      text: U.esc(fill(U.pick(D.BABY_SAY), { role: dad ? 'bố' : 'mẹ' })),
      options: [
        { icon: '🍼', name: `${G.Leave.kind(a, 'parental')} 3 tháng`, cls: 'btn-mint', fn: go(3) },
        { icon: '🍼', name: `${G.Leave.kind(a, 'parental')} 6 tháng`, cls: 'btn-sky', desc: 'Được khóa lịch, fan không chê trách công ty trong thời gian này.', fn: go(6) },
      ],
    });
  };
  UI.EVENTS.f2Ask = function (ev, done) {
    const k = G.F2.byId(ev.kid);
    if (!k || k.state !== 'home') { done(); return; }
    const p = G.F2.speaker(k), age = G.F2.age(k), s = G.state;
    const looks = G.F2.looks(k);
    const later = (days) => { k.ask = s.day + days; };
    const join = (role) => (close) => {
      const r = G.F2.enter(k, role);
      if (!r.ok) { UI.toast(r.msg, 'warn'); return; }
      close(); V.result('🌟 Thế hệ thứ hai', [`${k.name}, ${age} tuổi, vào công ty với vai trò ${role === 'actor' ? 'diễn viên nhí' : 'thực tập sinh'}.`, '🎒 Buổi sáng ngày thường vẫn đi học, tối nghỉ ở nhà tới năm 18 tuổi.', '📰 Báo chí chú ý ngay từ ngày đầu.'], 'bg-butter', done, { ap: r.artist.appearance, expr: 'joy', text: 'Con chào Chủ tịch ạ! Con sẽ tập chăm lắm luôn!' });
    };
    V.scene({
      title: '🌟 Bé muốn vào nghề', head: 'bg-butter', figs: [[p.appearance, 'happy'], [looks, 'joy', 62]], name: U.esc(p.stageName || p.realName), tag: `${k.gender === 'Nữ' ? 'Con gái' : 'Con trai'}: ${U.esc(k.name)}, ${age} tuổi`,
      text: U.esc(fill(U.pick(D.F2_ASK), { kid: k.name, age })),
      options: [
        { icon: '🎬', name: 'Nhận làm diễn viên nhí', cls: 'btn-mint', fn: join('actor') },
        ...(age >= D.F2_TRAINEE_AGE ? [{ icon: '🎤', name: 'Nhận làm thực tập sinh', cls: 'btn-sky', fn: join('trainee') }] : []),
        { icon: '📚', name: 'Để bé học thêm đã', desc: 'Gia đình có thể hỏi lại vào sinh nhật các năm sau.', fn: (close) => { close(); later(300); done(); } },
      ],
    });
  };

  /* ======================= TUYỂN SINH TOÀN CẦU & ĐẠI GIA ĐÌNH ======================= */
  UI.EVENTS.globalReady = function (ev, done) {
    const l = G.Global.land(ev.land), g = G.Global.now();
    if (!g || !g.pool) { done(); return; }
    G.NPC.dialog('hr', {
      title: `🌐 Kết quả tuyển sinh ${l.city}`, closable: true, finalLabel: 'Xem hồ sơ', finalClass: 'btn-mint',
      steps: [{ text: `${U.esc(l.talk)} Em đã chọn được <b>${g.pool.length} bạn</b>, sếp xem rồi quyết giúp em trước ngày ${U.fmtDM(g.until)} nha.`, expr: 'joy' }],
      onDone: (ok) => { done(); if (ok) G.Apps.openRecruit('global'); },
    });
  };
  UI.EVENTS.famDone = function (ev, done) {
    const e = G.Family6.byId(ev.id);
    if (!e) { done(); return; }
    const ms = (e.came || e.ids).map((id) => A().byId(id)).filter(Boolean), concert = e.type === 'concert';
    const body = U.el(`<div><div class="fam-stage ${concert ? 'fam-concert' : 'fam-sports'}" data-stage></div><ul class="mt-2 space-y-1">${e.lines.map(li).join('')}</ul><button class="btn btn-peach mt-3 w-full" data-close>Một ngày đáng nhớ</button></div>`);
    ms.slice(0, 12).forEach((a, i) => { const f = V.figure(concert ? G.Style.dressed(a, 'now') : a.appearance, 76, 'joy'); f.style.animationDelay = `${(i % 5) * 0.14}s`; body.querySelector('[data-stage]').appendChild(f); });
    UI.modal({ title: `${D.FAM[e.type].icon} ${U.esc(e.title)}`, body, headClass: concert ? 'bg-[#FFE0EA]' : 'bg-mint', onClose: () => { redraw(); done(); } });
  };

  /* ======================= HỒ SƠ: ĐỜI SỐNG ======================= */
  V.lifeRows = function (a, row) {
    const out = [], s = G.state, lb = G.Label.of(a);
    if (lb) out.push(row('Công ty con', `<span class="chip" style="background:${lb.color}55">🏢 ${U.esc(lb.name)}</span>`));
    if (a.leave) {
      out.push(row('Đang nghỉ', `<b>${G.Leave.label(a)}</b><span class="block">Tới ${U.fmtDate(a.leave.until)} (còn ${U.duration(a.leave.until - s.day)})</span>${['heal', 'abroad'].includes(a.leave.type) ? '<button class="chip bg-cream mt-1" data-life="recall">📞 Mời về sớm</button>' : ''}`));
    } else if (a.status === 'debuted' && a.contract && !G.Schedule.isMinor(a)) out.push(row('Tạm ngưng', '<button class="chip bg-cream" data-life="leave">🌿 Bàn chuyện nghỉ dài / du học</button>'));
    else if (G.Schedule.isMinor(a)) out.push(row('Việc học', `🎒 Sáng thứ Hai tới thứ Sáu đi học <button class="chip bg-cream" data-life="study">Cho nghỉ tạm để học</button>`));
    if (a.home) {
      out.push(row('Nhà riêng', `<span class="flex flex-wrap gap-1"><span>Từ ${U.fmtDate(a.home.since)}</span><button class="chip ${a.home.guard ? 'bg-mint' : 'bg-cream'}" data-life="guard" aria-pressed="${!!a.home.guard}">🛡️ Vệ sĩ: ${a.home.guard ? 'đang thuê' : 'chưa có'}</button><button class="chip bg-cream" data-life="dorm">🛏️ Đón về ký túc xá</button></span>`));
    } else if (G.Home.can(a)) out.push(row('Chỗ ở', '<button class="chip bg-cream" data-life="home">🔑 Cho ra ở riêng</button>'));
    const kids = G.F2.of(a).filter((k) => k.born != null || k.state === 'due');
    if (kids.length) out.push(row('Con cái', kids.map((k) => `<span class="block">${k.state === 'due' ? `🍼 Bé dự kiến ngày ${U.fmtDate(k.due)}` : `👶 ${U.esc(k.name)}, ${G.F2.age(k)} tuổi`}</span>`).join('')));
    return out.join('');
  };
  V.life = function (a, act, render) {
    const say = (r) => { UI.toast(r.msg, r.ok ? 'ok' : 'warn'); render(); };
    if (act === 'recall') return say(G.Leave.recall(a));
    if (act === 'guard') return say(G.Home.setGuard(a, !a.home.guard));
    if (act === 'dorm') return say(G.Home.back(a));
    if (act === 'home') return UI.confirm({ title: 'Cho ra ở riêng?', message: `${nm(a)} sẽ trả giường ký túc xá và dọn ra căn hộ riêng.`, confirm: 'Đồng ý' }).then((ok) => { if (ok) { G.Home.start(a); say({ ok: true, msg: `${A().name(a)} đã dọn ra nhà riêng.` }); } });
    const why = G.Leave.why(a);
    if (why) return UI.toast(why + '.', 'warn');
    if (a.leaveCool > G.state.day) return UI.toast(`Mới nghỉ dài xong, ${a.leaveCool - G.state.day} ngày nữa hãy bàn tiếp.`, 'warn');
    if (act === 'study') {
      return UI.confirm({ title: 'Cho nghỉ tạm để học?', message: `${nm(a)} sẽ nghỉ 3 tháng để tập trung thi cử, giữ nguyên lớp và chỗ ở.`, confirm: 'Cho nghỉ 3 tháng' }).then((ok) => { if (ok) { G.Parents.grant(a, 3); say({ ok: true, msg: `${A().name(a)} nghỉ tới ${U.fmtDate(a.leave.until)}.` }); } });
    }
    const body = U.el('<div class="space-y-1.5"></div>'), m = UI.modal({ title: `🌿 Tạm ngưng: ${nm(a)}`, body, headClass: 'bg-[#DDF3E4]' });
    let long = 6;
    const add = (icon, name, sub, fn) => { const b = U.el(`<button class="btn w-full justify-between bg-white text-left text-[13px]"><span>${icon} ${name}</span><span class="shrink-0 text-[12px]">${sub}</span></button>`); b.onclick = fn; body.appendChild(b); };
    const start = (type, months, land) => { if (type === 'abroad' && !G.canAfford(D.LEAVE_TUITION * Math.ceil(months / 6))) { UI.toast('Chưa đủ tiền học phí.', 'warn'); return; } m.close(); G.Leave.start(a, type, months, { land }); say({ ok: true, msg: `${A().name(a)} nghỉ tới ${U.fmtDate(a.leave.until)}.` }); };
    const draw = () => {
      body.innerHTML = `<div class="grid grid-cols-2 gap-1.5">${[[6, '6 tháng'], [12, '1 năm']].map(([n, l]) => `<button class="chip-select" data-n="${n}" aria-pressed="${n === long}">${l}</button>`).join('')}</div>`;
      body.querySelectorAll('[data-n]').forEach((b) => (b.onclick = () => { long = +b.dataset.n; draw(); }));
      add('🌿', 'Nghỉ dưỡng sức', '', () => start('heal', long));
      D.STUDY_LANDS.forEach((l) => add('✈️', `Du học ${l.land}`, U.moneyShort(D.LEAVE_TUITION * Math.ceil(long / 6)), () => start('abroad', long, l.key)));
      body.appendChild(U.el('<p class="note text-[11px] font-semibold">Khi nghỉ, mọi buổi trong ngày đều khóa. Du học giúp lên kỹ năng và ngoại ngữ. Fan trung thành sẽ đợi, fan qua đường vơi dần.</p>'));
    };
    draw();
    return null;
  };
})();
