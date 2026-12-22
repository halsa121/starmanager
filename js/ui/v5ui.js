/* Giao diện V5: áp lực & kỳ nghỉ, đánh giá thực tập sinh, kỷ niệm debut, giải nghệ, stylist & Phòng Tạo Hình, quán cà phê,
   Phòng Truyền thống, hợp tác khác công ty, hai thẻ trong điện thoại: Nghe nhạc số và Goods. */
(function () {
  const G = window.G, U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;
  const F = () => G.Fans;
  const Ph = G.Phone;
  const Apps = G.Apps;
  const V = (G.V5UI = {});
  const fill = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => (o[k] !== undefined ? o[k] : m));
  const nm = (x) => U.esc(A().name(x));
  const num = (n) => Math.round(n).toLocaleString('vi-VN');
  const pc = (k) => `${Math.round(k * 100)}%`;
  const put = (root, sel, node) => { const x = root.querySelector(sel); if (x) x.replaceWith(node); };
  const face = (a, size, expr, cls = 'rounded-md bg-cream shrink-0') => UI.avatar(a.appearance, size, expr || A().expression(a), cls);
  const toast = (r, icon = '') => UI.toast((r.ok && icon ? icon + ' ' : '') + r.msg, r.ok ? 'ok' : 'warn');
  const redraw = () => { G.Office.refresh(); if (Ph.isOpen()) Ph.refresh(); };
  /* Toàn thân nhân vật trong khung nhỏ */
  function figure(ap, h = 72, expr = 'happy') {
    const c = document.createElement('canvas');
    c.width = 32; c.height = 48; c.className = 'pixelated shrink-0';
    c.style.width = `${Math.round(h * 2 / 3)}px`; c.style.height = `${h}px`;
    G.Sprites.drawTo(c, ap, expr, 0, false);
    return c;
  }

  /* ======================= ÁP LỰC & KỲ NGHỈ ======================= */
  V.stressBar = function (a) {
    const v = G.Stress.of(a), L = G.Stress.level(a);
    return `<span class="flex items-center gap-2"><span class="stat-bar"><span style="width:${v}%;background:${L.color}"></span></span><b class="tabular-nums">${v}</b><span class="shrink-0 whitespace-nowrap text-[11px]">${L.name}</span></span>`;
  };
  /* Xếp kỳ nghỉ. opts: { ids, from, after } */
  V.vacation = function (opts = {}) {
    const s = G.state;
    let ids = (opts.ids || []).filter((id) => A().byId(id) && !G.Vacation.can(A().byId(id)));
    let key = opts.key || 'beach';
    const body = document.createElement('div');
    const m = UI.modal({ title: '🏖️ Xếp kỳ nghỉ', body, sheet: true, headClass: 'bg-sky2' });
    const render = () => {
      const v = D.VACATIONS[key], start = ids.length ? G.Schedule.firstFree(ids, v.days, Math.max(opts.from ?? 0, s.day + 1), false) : null;
      body.innerHTML = `<p class="field-label">Đi đâu</p>
        <div class="grid grid-cols-2 gap-1.5">${D.VACATION_KEYS.map((k) => { const x = D.VACATIONS[k]; return `<button class="chip-select flex flex-col items-start gap-0 px-2 py-1.5 text-left" data-k="${k}" aria-pressed="${k === key}">
          <span class="text-[13px] font-extrabold">${x.icon} ${x.name}</span><span class="text-[10px] font-bold text-ink/60">${x.days} ngày · ${U.moneyShort(x.cost)}/người · Áp lực −${x.stress}</span></button>`; }).join('')}</div>
        ${D.VACATION_KEYS.map((k) => `<p class="note" data-h="${D.VACATIONS[k].name}">${D.VACATIONS[k].desc}.</p>`).join('')}
        <p class="field-label mt-2">Ai được đi (${ids.length})</p><div class="col-grid space-y-1" data-l></div>
        <div class="mt-3 rounded-lg border-2 border-ink bg-butter p-2 text-[12px] font-bold">${ids.length ? (start === null ? 'Lịch kín quá, chưa có mấy ngày trống liền nhau.' : `🗓️ ${U.fmtDM(start)} đến ${U.fmtDM(start + v.days - 1)} · Tổng ${U.money(v.cost * ids.length)}`) : 'Chọn người đi nghỉ.<span class="note">Đi nghỉ chung thì thân nhau hơn.</span>'}</div>
        <button class="btn btn-peach mt-2 w-full" data-ok ${ids.length && start !== null ? '' : 'aria-disabled="true"'}>Cho đi nghỉ</button>`;
      body.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { key = b.dataset.k; render(); }));
      const l = body.querySelector('[data-l]');
      s.artists.slice().sort((x, y) => G.Stress.of(y) - G.Stress.of(x)).forEach((a) => {
        const why = G.Vacation.can(a), on = ids.includes(a.id);
        const b = U.el(`<button class="chip-select flex w-full items-center gap-2 px-2 py-1 text-left ${why ? 'opacity-55' : ''}" aria-pressed="${on}" ${why ? 'aria-disabled="true"' : ''}><span>${on ? '☑' : '☐'}</span><span data-av></span>
          <span class="min-w-0 flex-1"><span class="block truncate text-[12px] font-extrabold">${nm(a)}</span><span class="block text-[10px] font-bold text-ink/60">${why ? U.esc(why) : `Áp lực ${G.Stress.of(a)} · Thể lực ${a.stats.stamina}`}</span></span></button>`);
        put(b, '[data-av]', face(a, 28));
        b.onclick = () => { if (why) return UI.toast(`${A().name(a)}: ${why.charAt(0).toLowerCase() + why.slice(1)}.`, 'warn'); ids = on ? ids.filter((x) => x !== a.id) : ids.concat(a.id); render(); };
        l.appendChild(b);
      });
      if (!s.artists.length) l.innerHTML = '<p class="text-xs font-semibold text-ink/60">Chưa có nghệ sĩ nào.</p>';
      body.querySelector('[data-ok]').onclick = () => {
        const r = G.Vacation.book(ids, key, opts.from);
        toast(r, '🏖️');
        if (r.ok) { m.close(); redraw(); opts.after && opts.after(r); }
      };
    };
    render();
    return m;
  };
  /* Bấm vào kỳ nghỉ trong Lịch */
  V.trip = function (id, after) {
    const t = G.Vacation.byId(id);
    if (!t) return;
    const v = D.VACATIONS[t.key], names = t.artistIds.map((x) => A().byId(x)).filter(Boolean).map(nm).join(', ');
    const can = t.start > G.state.day;
    const body = U.el(`<div class="space-y-2 text-sm font-semibold"><div class="rounded-lg border-2 border-ink bg-sky2 p-2"><p class="font-extrabold">${v.icon} ${v.name}</p><p class="text-xs">${names}</p></div>
      <p>📅 ${U.fmtDate(t.start)} đến ${U.fmtDate(t.end)}</p><p class="text-xs text-ink/70">${v.desc}.</p>
      ${can ? '<button class="btn btn-rose w-full" data-x>Hủy kỳ nghỉ (hoàn 70%)</button>' : '<p class="text-xs font-bold text-ink/60">Chuyến đi đã bắt đầu, cứ để mọi người nghỉ cho trọn.</p>'}</div>`);
    const m = UI.modal({ title: 'Kỳ nghỉ', body });
    if (can) body.querySelector('[data-x]').onclick = () => { toast(G.Vacation.cancel(id)); m.close(); G.Office.refresh(); after && after(); };
  };

  UI.EVENTS.burnout = function (ev, done, a) {
    const other = (r, icon) => { toast(r, icon); if (!r.ok) { UI.EVENTS.burnout(ev, done, a); return; } done(); };
    const m = G.NPC.dialog(a.status === 'debuted' ? 'dept' : 'trainee', {
      closable: false, finalLabel: '🏖️ Cho đi nghỉ', finalClass: 'btn-mint',
      extraButtons: [
        { label: `💬 Mời chuyên gia tâm lý (${U.moneyShort(D.COUNSEL_FEE)})`, cls: 'w-full btn-sky', onClick: () => other(G.Stress.counsel(a), '💬') },
        { label: 'Bảo cố thêm chút nữa', cls: 'flex-1 btn-rose', onClick: () => { UI.toast(G.Stress.push(a).msg, 'warn'); G.Office.refresh(); done(); } },
      ],
      steps: [{ text: fill(U.pick(D.BURNOUT_TEXT), { name: `<b>${nm(a)}</b>` }), detail: `<div class="flex items-center gap-2 rounded-xl border-[3px] border-ink bg-white p-2"><span data-av></span><div class="min-w-0 flex-1 text-[12px] font-bold"><p class="font-extrabold">${nm(a)}</p><p class="mt-1">Áp lực</p>${V.stressBar(a)}</div></div>`, expr: 'sad' }],
      onDone: (ok) => {
        if (!ok) { done(); return; }
        const key = D.VACATION_KEYS.slice().sort((x, y) => D.VACATIONS[y].stress - D.VACATIONS[x].stress).find((k) => G.canAfford(D.VACATIONS[k].cost));
        a.lastVacation = null; // chuyện khẩn: không tính khoảng cách giữa hai kỳ nghỉ
        const r = key ? G.Vacation.book([a.id], key) : { ok: false, msg: 'Không đủ tiền cho kỳ nghỉ.' };
        if (!r.ok && G.Vacation.of(a)) { UI.toast(`${A().name(a)} đã có kỳ nghỉ sắp tới rồi.`); done(); return; }
        if (!r.ok) { toast(r); if (r.msg.startsWith('Không đủ')) { UI.EVENTS.burnout(ev, done, a); return; } G.Stress.add(a, -12); a.burn = 0; UI.toast(`Tạm cho ${A().name(a)} nghỉ sớm vài buổi.`); done(); return; }
        other(r, '🏖️');
      },
    });
    put(m.body, '[data-av]', face(a, 44, 'sad'));
  };

  /* ======================= KỶ NIỆM NGÀY DEBUT ======================= */
  UI.EVENTS.anniversary = function (ev, done) {
    const e = G.Company.group(ev.refId) || A().byId(ev.refId);
    if (!e) { done(); return; }
    let ended = false;
    const end = () => { if (!ended) { ended = true; done(); } };
    const T = [`<div class="rounded-xl border-[3px] border-ink bg-[#FFF0F5] p-2"><div class="flex items-end justify-center -space-x-1" data-figs></div>
      <p class="mt-1 text-center font-pixel text-[24px] leading-none">${ev.n} năm ${U.esc(F().name(e))}</p></div>
      <div class="mt-2 space-y-1.5">${Object.entries(D.ANNIV).map(([k, x]) => { const c = G.Anniversary.cost(e, k), ok = G.canAfford(c); return `<button class="btn w-full flex-col items-start gap-0 text-left ${ok ? 'bg-white' : ''}" data-an="${k}" ${ok ? '' : 'aria-disabled="true"'}><span class="flex w-full justify-between gap-2 text-[13px] font-extrabold"><span>${x.icon} ${x.name}</span><span>${U.moneyShort(c)}</span></span><span class="text-[11px] font-bold text-ink/60">${x.desc}</span></button>`; }).join('')}</div>`];
    const m = G.Secretary.dialog({
      title: '🎂 Kỷ niệm ngày debut', closable: false, headClass: 'bg-[#FFE0EA]', finalLabel: 'Năm nay không tổ chức', finalClass: 'opacity-80',
      steps: [{ text: fill(U.pick(D.ANNIV_TEXT), { n: ev.n, name: `<b>${U.esc(F().name(e))}</b>` }), detail: T[0], expr: 'joy' }],
      onDone: () => { if (!ended) G.Anniversary.skip(e, ev.n); end(); },
    });
    const figs = m.body.querySelector('[data-figs]');
    F().members(e).slice(0, 7).forEach((a) => figs.appendChild(figure(G.Style.dressed(a, 'now'), 78, 'joy')));
    m.body.querySelectorAll('[data-an]').forEach((b) => (b.onclick = () => {
      const r = G.Anniversary.celebrate(e, b.dataset.an, ev.n);
      toast(r, '🎂');
      if (!r.ok) return;
      ended = true; m.close(); G.Office.refresh(); done();
    }));
  };

  /* ======================= ĐÁNH GIÁ THỰC TẬP SINH ======================= */
  const badge = (c, big) => (c ? `<span class="class-badge${big ? ' class-badge-lg' : ''}" style="background:${D.CLASS_INFO[c].color}">${c}</span>` : '<span class="class-badge bg-white text-ink/40">–</span>');
  V.classBadge = badge;
  V.evalReport = function (rep, onClose) {
    if (!rep) return null;
    const R = G.Eval;
    const n = (c) => rep.rows.filter((r) => !r.exempt && r.cls === c).length;
    const rows = rep.rows.filter((r) => A().byId(r.id));
    const hasLb = rows.some((r) => A().byId(r.id).label);
    const body = U.el(`<div>
      <div class="flex items-end gap-2"><div data-portrait></div><div class="speech min-w-0 flex-1 text-[13px] font-semibold">${U.esc(rows.length ? fill(U.pick(D.EVAL_OPEN), { period: rep.period, n: rows.length, a: n('A') }) : 'Các bạn trong đợt này không còn thực tập ở công ty nữa ạ.')}</div></div>
      <div class="mt-3 grid grid-cols-5 gap-1">${D.CLASSES.map((c) => `<div class="rounded-lg border-2 border-ink py-1 text-center" style="background:${D.CLASS_INFO[c].color}" title="${D.CLASS_INFO[c].name}"><p class="font-pixel text-[24px] leading-none">${c}</p><p class="text-[11px] font-extrabold">${n(c)} bạn</p></div>`).join('')}</div>
      <p class="mt-1.5 text-[11px] font-bold text-ink/60"><span class="note">Xếp lớp theo trung bình cộng của thanh nhạc, vũ đạo, diễn xuất, ứng biến và ngoại hình: ${G.Eval.rule()}.</span>Ban giám khảo: ${rep.panel.map(U.esc).join(', ')}</p>
      ${hasLb ? `<div class="mt-2 flex flex-wrap gap-1" data-flt><button class="chip-select px-2 text-[11px]" data-f="" aria-pressed="true">Tất cả</button><button class="chip-select px-2 text-[11px]" data-f="me" aria-pressed="false">${U.esc(G.state.ceo.companyName)}</button>${G.Label.list().filter((x) => rows.some((r) => A().byId(r.id).label === x.id)).map((x) => `<button class="chip-select px-2 text-[11px]" data-f="${x.id}" aria-pressed="false">${U.esc(x.name)}</button>`).join('')}</div>` : ''}
      <div class="eval-list mt-2" data-l></div>
      ${(rep.team || []).length ? `<h4 class="section-title mb-1 mt-3">Bài diễn nhóm thử</h4><div class="space-y-1">${rep.team.map((t) => `<p class="rounded-lg border-2 border-ink px-2 py-1 text-[12px] font-semibold ${{ good: 'bg-[#E3F7EA]', ok: 'bg-white', bad: 'bg-[#FFE9E6]' }[t.kind]}">${{ good: '💞', ok: '🙂', bad: '💢' }[t.kind]} ${U.esc(t.text)}</p>`).join('')}</div>` : ''}
      <button class="btn btn-peach mt-3 w-full" data-close>Xem xong</button></div>`);
    body.querySelector('[data-portrait]').replaceWith(G.NPC.portrait('trainee', 60));
    const l = body.querySelector('[data-l]');
    let m = null;
    rows.forEach((r) => {
      const a = A().byId(r.id);
      const up = !r.exempt && r.prev ? R.rank(r.prev) - R.rank(r.cls) : 0;
      const row = U.el(`<article class="px-card-flat bg-white p-2" data-id="${a.id}" data-lb="${a.label || 'me'}">
        <div class="flex gap-2"><button class="eval-fig" aria-label="Hồ sơ ${nm(a)}" data-prof></button>
          <div class="min-w-0 flex-1">
            ${a.label ? `<p class="truncate text-[11px] font-extrabold text-[#5F6FB8]">${U.esc(G.Label.tag(a))}</p>` : ''}
            <div class="flex items-center gap-1.5"><p class="min-w-0 flex-1 truncate text-[13px] font-extrabold">${nm(a)}</p>
              ${r.exempt ? `${badge(r.prev)}` : `${badge(r.prev)}<span class="text-[11px] font-extrabold text-ink/50">→</span>${badge(r.cls, true)}<span class="eval-arrow ${up > 0 ? 'text-[#2F8F5B]' : up < 0 ? 'text-rose' : 'text-ink/35'}" title="${up > 0 ? 'Lên lớp' : up < 0 ? 'Tụt lớp' : 'Giữ nguyên'}">${up > 0 ? '▲' : up < 0 ? '▼' : '＝'}</span>`}</div>
            ${r.exempt ? `<p class="mt-0.5 inline-block rounded border-2 border-ink bg-sky2 px-1.5 text-[11px] font-extrabold">Miễn đánh giá – ${r.exempt === 'Tạm nghỉ học' ? 'Tạm nghỉ học' : 'Lịch trình đặc biệt'}</p><p class="text-[11px] font-bold text-ink/60">${U.esc(r.exempt)}. Giữ nguyên lớp cũ.</p>`
              : `<p class="text-[11px] font-bold text-ink/65">Trung bình <b class="text-ink">${G.Eval.fmt(r.score)}</b> · ${D.CLASS_INFO[r.cls].name}${r.fresh ? ' · xếp tạm vì mới vào' : ''}</p>
                <div class="mt-0.5 flex flex-wrap gap-1">${R.KEYS.map((k) => `<span class="eval-gain ${r.by[k] > 0 ? 'on' : ''}">${D.STATS[k].name} <b>${Math.round(a.stats[k])}</b>${r.known && r.by[k] ? ` <i>${r.by[k] > 0 ? '+' : ''}${String(r.by[k]).replace('.', ',')}</i>` : ''}</span>`).join('')}</div>
                <p class="mt-1 text-[12px] font-semibold leading-snug">“${U.esc(r.fb)}”</p>
                ${r.boost ? `<p class="text-[11px] font-bold text-[#7C5CFF]">🎓 ${U.esc(r.mentor)} kèm thêm: ${U.esc(r.boost)}</p>` : ''}
                ${r.warn ? '<p class="text-[11px] font-extrabold text-[#C2410C]">⚠️ Trưởng phòng đã gửi cảnh cáo chính thức</p>' : ''}
                ${r.drop ? `<p class="text-[11px] font-extrabold text-rose">${r.drop === 'f2' ? 'Hai kỳ liền ở lớp F' : 'Cả kỳ không tiến bộ'}: cần Chủ tịch quyết định</p>` : ''}`}
          </div></div>
        <div class="mt-1.5 grid grid-cols-2 gap-1 sm:grid-cols-4" data-acts></div></article>`);
      row.querySelector('[data-prof]').appendChild(figure(a.appearance, 84, r.exempt ? 'normal' : up > 0 || r.cls === 'A' ? 'joy' : R.rank(r.cls) >= 3 ? 'sad' : 'happy'));
      row.querySelector('[data-prof]').onclick = () => G.Profile.open(a);
      const acts = row.querySelector('[data-acts]');
      const drawActs = () => {
        acts.innerHTML = '';
        const add = (label, cls, fn, off) => { const b = U.el(`<button class="btn btn-sm px-1 text-[11px] ${cls}" ${off ? 'disabled' : ''}>${label}</button>`); b.onclick = fn; acts.appendChild(b); };
        const ok = !r.exempt && R.rank(r.cls) <= 1;
        add(a.lineup ? '★ Trong đội hình dự bị' : 'Đưa vào đội hình dự bị', a.lineup ? 'btn-butter' : ok ? 'btn-mint' : '', () => { a.lineup = !a.lineup; if (a.lineup) { a.mood = U.clamp(a.mood + 4, 0, 100); A().diary(a, 'Có tên trong đội hình debut dự bị! Phải viết vào đây ngay kẻo tưởng mơ.'); } G.autosave(); drawActs(); }, !ok && !a.lineup);
        add(a.publicized ? 'Đã công khai' : 'Công khai', a.publicized ? '' : 'btn-sky', () => {
          const res = G.Social.post(a, 'publicize', '');
          UI.toast(res.ok ? `🌱 Đã công khai ${A().name(a)} trên Phở bò.` : res.msg || res.why || 'Chưa đăng được.', res.ok ? 'ok' : 'warn'); drawActs();
        }, a.publicized);
        add(r.decided === 'keep' ? '✓ Giữ nguyên' : 'Giữ nguyên', r.decided === 'keep' ? 'btn-butter' : '', () => { if (r.drop && !r.decided) a.mood = U.clamp(a.mood + 3, 0, 100); r.decided = 'keep'; G.autosave(); drawActs(); });
        add('Cho nghỉ', 'btn-rose', async () => {
          const yes = await UI.confirm({ title: `Cho ${nm(a)} nghỉ?`, message: 'Bạn ấy sẽ rời công ty ngay hôm nay.', confirm: 'Cho nghỉ', danger: true });
          if (!yes) return;
          G.Drama.release(a, 'dismiss'); r.decided = 'out'; row.remove(); UI.toast(`${A().name(a)} đã rời công ty.`); G.Office.refresh();
        }, !!r.exempt);
      };
      drawActs();
      l.appendChild(row);
    });
    body.querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => { body.querySelectorAll('[data-f]').forEach((x) => x.setAttribute('aria-pressed', x === b)); l.querySelectorAll('article').forEach((x) => { x.hidden = !!b.dataset.f && x.dataset.lb !== b.dataset.f; }); }));
    m = UI.modal({ title: `📋 Đánh giá thực tập sinh ${rep.period}`, body, sheet: true, headClass: 'bg-mint', className: 'modal-wide', onClose: () => { onClose && onClose(); } });
    return m;
  };
  UI.EVENTS.evalReport = function (ev, done) {
    if (!G.state.evalReport) { done(); return; }
    V.evalReport(G.state.evalReport, () => { G.Eval.followUp(); G.Office.refresh(); done(); });
  };
  /* Phòng Nhân sự và phòng Thực tập sinh cùng trình */
  UI.EVENTS.traineeEval = function (ev, done, a) {
    const tr = G.NPC.get('trainee'), rows = ['vocal', 'dance', 'improv', 'acting', 'visual'];
    const m = G.NPC.dialog('hr', {
      title: '📋 Đề nghị từ hai phòng ban', closable: false, finalLabel: '🤝 Giữ lại', finalClass: 'btn-mint',
      extraButtons: [{ label: '✕ Cho nghỉ', cls: 'flex-1 btn-rose', onClick: () => { G.Drama.release(a, 'dismiss'); UI.toast(`${A().name(a)} đã rời công ty.`); G.Office.refresh(); done(); } }],
      steps: [{
        text: fill(U.pick(D.EVAL_DROP[ev.kind] || D.EVAL_DROP.zero), { name: `<b>${nm(a)}</b>` }), expr: 'normal',
        detail: `<div class="rounded-xl border-[3px] border-ink bg-white p-2"><div class="mb-1 flex items-center gap-2"><span data-av></span><div class="min-w-0 flex-1"><p class="text-sm font-extrabold">${nm(a)}</p><p class="text-[11px] font-bold text-ink/60">Thực tập ${U.duration(G.state.day - a.joinDay)} · ${U.esc(tr.title)} cùng ký</p></div>${badge(a.grade && a.grade.cls, true)}</div>
          <div class="space-y-1">${rows.map((k) => UI.statBar(k, a.stats[k])).join('')}</div></div>`,
      }],
      onDone: (ok) => {
        if (ok) { a.mood = U.clamp(a.mood - 2, 0, 100); G.Stress.add(a, 4, 90); A().addCloseness(a, 'ceo', 8); A().diary(a, 'Chủ tịch nói vẫn tin mình. Kỳ sau nhất định phải khác.'); UI.toast(`Giữ ${A().name(a)} lại thêm một kỳ nữa.`); }
        done();
      },
    });
    put(m.body, '[data-av]', face(a, 40, 'sad', 'rounded bg-cream'));
  };

  /* ======================= GIẢI NGHỆ ======================= */
  /* Chọn việc cho nghệ sĩ giải nghệ */
  V.legacyRoles = function (a, done, closable) {
    const L = G.Legacy, score = L.score(a);
    const best = D.TRAINER_STATS.slice().sort((x, y) => a.stats[y] - a.stats[x])[0];
    let ended = false;
    const end = (r) => { if (ended) return; ended = true; done && done(r); };
    const extra = { trainer: `Dạy ${D.STATS[best].name}, học trò lên điểm nhanh hơn ${Math.round((0.45 + score / 100 * 0.45) * 100)}%`, manager: `Năng lực ${Math.round(Math.min(1, 0.6 + score / 100 * 0.45) * 100)}/100`, songwriter: `Tay nghề ${Math.round(U.clamp((a.stats.vocal + a.stats.improv) / 2 * 0.55 + score * 0.45 + 8, 40, 97))}`, head: 'Hỗ trợ toàn công ty' };
    const body = U.el(`<div>
      <div class="flex items-center gap-3 rounded-xl border-[3px] border-ink bg-[#FFF6DC] p-2"><span data-fig></span><div class="min-w-0 flex-1"><p class="text-[15px] font-extrabold">${nm(a)}</p>
        <p class="text-[12px] font-bold text-ink/65">${Math.max(0, L.years(a)).toFixed(1).replace('.', ',')} năm sự nghiệp · ${(a.trophies || []).length} cúp · ${F().fmt(a.fans)} fan</p>
        <p class="mt-1 text-[12px] font-extrabold">Điểm di sản ${score}/100</p><span class="stat-bar block"><span style="width:${score}%;background:#F2C14E"></span></span></div></div>
      <p class="note mt-2 text-[12px] font-semibold">Sự nghiệp càng rực rỡ thì khi ở lại càng giúp được nhiều cho lớp sau.</p>
      <div class="mt-2 space-y-1.5" data-l></div></div>`);
    put(body, '[data-fig]', figure(a.appearance, 90, 'happy'));
    const m = UI.modal({ title: '🎓 Mời ở lại công ty', body, closable: !!closable, headClass: 'bg-butter', onClose: () => end(null) });
    const l = body.querySelector('[data-l]');
    const finish = (role) => { const r = L.retire(a, role); UI.toast((role ? '🎓 ' : '👋 ') + r.msg, 'ok'); ended = true; m.close(); redraw(); done && done(r); };
    Object.entries(D.LEGACY_ROLES).forEach(([k, x]) => {
      const ok = L.roleOk(k);
      const b = U.el(`<button class="btn w-full flex-col items-start gap-0 text-left ${ok ? 'bg-white' : ''}" ${ok ? '' : 'aria-disabled="true"'}><span class="flex w-full justify-between gap-2 text-[13px] font-extrabold"><span>${x.icon} ${x.name}</span><span class="shrink-0 text-[11px]">${U.moneyShort(D.LEGACY_SALARY[k] * (0.75 + score / 200))}/tháng</span></span>
        <span class="text-[11px] font-bold text-ink/65">${ok ? x.desc : 'Công ty đã có trưởng phòng rồi.'}</span><span class="text-[11px] font-extrabold text-[#2F8F5B]">${extra[k]}</span></button>`);
      b.onclick = () => (ok ? finish(k) : UI.toast('Công ty đã có trưởng phòng rồi.', 'warn'));
      l.appendChild(b);
    });
    const bye = U.el('<button class="btn w-full btn-rose">👋 Tiễn bạn ấy lên đường</button>');
    bye.onclick = async () => { const yes = await UI.confirm({ title: 'Chia tay hẳn?', message: `${nm(a)} sẽ rời công ty và nghỉ ngơi. Cúp và kỷ lục vẫn ở lại Phòng Truyền thống.`, confirm: 'Tiễn bạn ấy' }); if (yes) finish(null); };
    l.appendChild(bye);
    return m;
  };
  UI.EVENTS.retire = function (ev, done, a) {
    if (a.status !== 'debuted') { done(); return; }
    const m = G.NPC.dialog('dept', {
      title: '🌅 Xin giải nghệ', closable: false, finalLabel: '🎓 Mời làm nhân sự', finalClass: 'btn-mint',
      extraButtons: [
        { label: '🎤 Thuyết phục hát tiếp', cls: 'w-full btn-sky', onClick: () => { const r = G.Legacy.keep(a); toast(r, '🎤'); if (r.ok) done(); else V.legacyRoles(a, done); } },
        { label: '👋 Chia tay', cls: 'flex-1', onClick: () => { const r = G.Legacy.retire(a, null); UI.toast('👋 ' + r.msg); redraw(); done(); } },
      ],
      steps: [{ text: fill(U.pick(D.RETIRE_TEXT), { name: `<b>${nm(a)}</b>`, why: `<i>${D.RETIRE_WHY[ev.why] || D.RETIRE_WHY.long}</i>` }), detail: `<div class="flex items-center gap-2 rounded-xl border-[3px] border-ink bg-white p-2"><span data-av></span><div class="text-[12px] font-bold"><p class="text-sm font-extrabold">${nm(a)}</p><p class="text-ink/65">${A().age(a)} tuổi · Danh tiếng ${a.reputation} · ${F().fmt(a.fans)} fan · Điểm di sản ${G.Legacy.score(a)}</p></div></div>`, expr: 'normal' }],
      onDone: (ok) => (ok ? V.legacyRoles(a, done) : done()),
    });
    put(m.body, '[data-av]', face(a, 44, 'happy'));
  };
  /* Chủ tịch chủ động mở lời (từ hồ sơ) */
  V.canTalkRetire = (a) => a.status === 'debuted' && !!a.contract && (A().age(a) >= 26 || G.Legacy.years(a) >= 5);
  V.talkRetire = function (a, after) {
    const s = G.state;
    if (a.retireTalk > s.day) { UI.toast(`Vừa nói chuyện này rồi, ${a.retireTalk - s.day} ngày nữa hãy nhắc lại.`, 'warn'); return; }
    if (G.ProjectGroup && G.ProjectGroup.away(a)) { UI.toast('Bạn ấy đang hoạt động cùng nhóm dự án.', 'warn'); return; }
    if (!G.Legacy.reason(a) && !U.chance(0.35 + Math.max(0, A().age(a) - 26) * 0.06)) {
      a.retireTalk = s.day + 60; a.mood = U.clamp(a.mood - 6, 0, 100);
      A().diary(a, 'Chủ tịch hỏi mình có muốn dừng lại không. Mình lắc đầu. Mình còn muốn hát.');
      UI.toast(`${A().name(a)} vẫn còn muốn đứng trên sân khấu.`); G.autosave(); after && after(false);
      return;
    }
    V.legacyRoles(a, (r) => after && after(!!r), true);
  };

  /* ======================= STYLIST & PHÒNG TẠO HÌNH ======================= */
  /* Chọn trang phục cho một dịp. o = { occ, id, ids, day, title, where } */
  V.styling = function (o, done) {
    const Sy = G.Styling, O = D.STYLE_OCC[o.occ], h = Sy.house();
    const ms = o.ids.map((id) => A().byId(id)).filter(Boolean);
    let who = h ? 'house' : 'free', theme = null, ended = false;
    const end = () => { if (!ended) { ended = true; done && done(); } };
    if (!ms.length) { end(); return null; }
    const body = document.createElement('div');
    const m = UI.modal({ title: `👗 ${U.esc(o.title || O.name)}`, body, sheet: true, headClass: 'bg-[#FFD9EC]', onClose: end });
    const render = () => {
      body.innerHTML = `<div class="flex items-end justify-center -space-x-1 rounded-xl border-[3px] border-ink bg-[#FFF0F6] px-2 pt-2" data-figs></div>
        <p class="mt-2 text-[12px] font-bold text-ink/70">${O.icon} ${O.name}${o.day != null ? ` · ${U.weekday(o.day)}, ${U.fmtDM(o.day)}` : ''} · ${ms.length} người</p>
        <p class="field-label mt-2">Ai phối đồ</p><div class="grid grid-cols-2 gap-1.5">
          <button class="chip-select flex flex-col items-start gap-0 px-2 py-1.5 text-left" data-w="free" aria-pressed="${who === 'free'}"><span class="text-[13px] font-extrabold">Stylist tự do</span><span class="text-[11px] font-bold text-ink/60">${U.moneyShort(Sy.fee('free', o.ids))} cả buổi</span></button>
          <button class="chip-select flex flex-col items-start gap-0 px-2 py-1.5 text-left ${h ? '' : 'opacity-55'}" data-w="house" aria-pressed="${who === 'house'}" ${h ? '' : 'aria-disabled="true"'}><span class="text-[13px] font-extrabold">${h ? U.esc(h.name) : 'Stylist công ty'}</span><span class="text-[11px] font-bold text-ink/60">${h ? `${D.STYLIST_TIERS[h.tier - 1].label} · tiền thuê đồ ${U.moneyShort(Sy.fee('house', o.ids))}` : Sy.roomOpen() ? 'Chưa tuyển (app Công ty, mục Tuyển dụng)' : `Mở ở công ty cấp ${D.STYLE_ROOM_LEVEL}`}</span></button></div>
        <p class="field-label mt-2">Phong cách</p><div class="grid grid-cols-2 gap-1.5">${Object.entries(D.STYLE_THEMES).map(([k, t]) => { const p = Sy.odds(o.occ, k, who, o.ids); return `<button class="chip-select flex flex-col items-stretch gap-0 px-2 py-1.5 text-left" data-t="${k}" aria-pressed="${theme === k}"><span class="flex justify-between gap-1 text-[12px] font-extrabold"><span>${t.name}</span><span class="${p > 0.6 ? 'text-[#2F8F5B]' : p > 0.42 ? 'text-[#C2410C]' : 'text-ink/50'}">${pc(p)}</span></span><span class="text-[10px] font-bold text-ink/60">${t.desc}</span></button>`; }).join('')}</div>
        <p class="note mt-1 text-[11px] font-bold text-ink/55">Phần trăm là khả năng được trang thời trang khen. Đẹp thì fansite cũng dễ chụp được ảnh để đời.</p>
        <button class="btn btn-peach mt-2 w-full" data-ok ${theme ? '' : 'aria-disabled="true"'}>${theme ? `Chốt "${D.STYLE_THEMES[theme].name}" · ${U.moneyShort(Sy.fee(who, o.ids))}` : 'Chọn một phong cách'}</button>
        <button class="btn mt-1.5 w-full" data-no>Để nghệ sĩ tự mặc</button>`;
      const figs = body.querySelector('[data-figs]');
      ms.slice(0, 8).forEach((a) => figs.appendChild(figure(G.Style.dressed(a, o.occ === 'airport' ? 'daily' : 'gala'), 84)));
      body.querySelectorAll('[data-w]').forEach((b) => (b.onclick = () => { if (b.dataset.w === 'house' && !h) return UI.toast('Công ty chưa có stylist riêng.', 'warn'); who = b.dataset.w; render(); }));
      body.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { theme = b.dataset.t; render(); }));
      body.querySelector('[data-no]').onclick = () => m.close();
      body.querySelector('[data-ok]').onclick = () => {
        if (!theme) return UI.toast('Chọn phong cách trước nhé.', 'warn');
        const r = Sy.hire(o.occ, o.id, o.ids, who, theme);
        toast(r, '👗');
        if (r.ok) { m.close(); redraw(); }
      };
    };
    render();
    return m;
  };
  UI.EVENTS.stylingAsk = function (ev, done) {
    if (!ev.o || ev.o.day < G.state.day || G.Styling.get(ev.o.occ, ev.o.id)) { done(); return; } // đã chọn rồi, hoặc dịp đó đã qua
    if (!V.styling(ev.o, done)) return;
  };
  /* Danh sách dịp sắp tới cần chọn đồ */
  function occasions(host, after, occs) {
    const list = G.Styling.upcoming(30).filter((o) => !occs || occs.includes(o.occ));
    if (!list.length) { host.innerHTML = '<p class="rounded-lg border-2 border-dashed border-ink/30 p-2 text-[12px] font-semibold text-ink/60">Trong 30 ngày tới chưa có họp báo phim, thảm đỏ, chuyến bay lưu diễn hay sự kiện quốc tế nào.</p>'; return; }
    list.forEach((o) => {
      const st = G.Styling.get(o.occ, o.id), O = D.STYLE_OCC[o.occ];
      const b = U.el(`<button class="px-card-flat flex w-full items-center gap-2 ${st ? 'bg-mint' : 'bg-white'} p-2 text-left"><span class="text-xl">${O.icon}</span><span class="min-w-0 flex-1"><span class="block truncate text-[13px] font-extrabold">${U.esc(o.title)}</span><span class="block text-[11px] font-bold text-ink/60">${U.fmtDate(o.day)} · ${o.ids.length} người${st ? ` · ${D.STYLE_THEMES[st.theme].name}` : ''}</span></span><span class="shrink-0 text-[11px] font-extrabold">${st ? '✓ Xong' : 'Chọn đồ ›'}</span></button>`);
      b.onclick = () => (st ? UI.toast('Đã chốt trang phục cho dịp này rồi.') : V.styling(o, after));
      host.appendChild(b);
    });
  }
  /* Khối "Trang phục sắp tới" gắn vào các app Diễn xuất, Giải thưởng, Sân khấu. occs: các dịp cần hiện */
  V.wardrobe = function (occs) {
    if (!G.Styling.upcoming(30).some((o) => occs.includes(o.occ))) return null;
    const el = U.el('<section class="mx-3 mt-3 rounded-xl border-[3px] border-ink bg-[#FFF0F6] p-2"><p class="text-[13px] font-extrabold">👗 Trang phục sắp tới</p><div class="mt-1.5 space-y-1.5" data-l></div></section>');
    occasions(el.querySelector('[data-l]'), () => Ph.refresh(), occs);
    return el;
  };
  V.styleRoom = function () {
    const body = document.createElement('div');
    UI.modal({ title: '💄 Phòng Tạo Hình', body, sheet: true, headClass: 'bg-[#FFD9EC]' });
    const render = () => {
      const h = G.Styling.house(), all = G.state.staff.filter((x) => x.role === 'stylist');
      body.innerHTML = `<div data-who></div>
        <h4 class="section-title mb-1 mt-3">Dịp sắp tới</h4><div class="space-y-1.5" data-occ></div>
        <h4 class="section-title mb-1 mt-3">Bảng phối cho album</h4>
        <div class="grid grid-cols-2 gap-1.5 sm:grid-cols-3">${D.MAKEOVERS.map((x) => { const ok = x.tier <= (h ? h.tier : 0); return `<div class="rounded-lg border-2 border-ink px-2 py-1 text-[12px] font-extrabold ${ok ? 'bg-white' : 'bg-[#F1ECE8] text-ink/45'}">${ok ? '' : '🔒 '}${x.name}<span class="block text-[10px] font-bold text-ink/50">${x.tier ? `Stylist bậc ${x.tier}` : 'Có sẵn'}</span></div>`; }).join('')}</div>
        <p class="note mt-1 text-[11px] font-bold text-ink/60">Dùng bảng phối ở phần Tạo hình khi chuẩn bị album (app Âm nhạc, thẻ Thu âm).</p>`;
      const w = body.querySelector('[data-who]');
      if (h) {
        w.appendChild(U.el(`<div class="flex items-center gap-3 rounded-xl border-[3px] border-ink bg-[#FFF0F6] p-2"><span data-fig></span><div class="min-w-0"><p class="text-[15px] font-extrabold">${U.esc(h.name)}</p><p class="text-[12px] font-bold text-ink/65">Stylist · ${D.STYLIST_TIERS[h.tier - 1].label} (bậc ${h.tier}/3)</p><p class="text-[12px] font-bold">Lương ${U.moneyShort(h.salary)}/tháng</p>${all.length > 1 ? `<p class="text-[11px] font-bold text-ink/55">Cùng ${all.length - 1} stylist khác</p>` : ''}<p class="note mt-1 text-[12px] font-semibold">Dịp nào chưa chọn đồ thì ${U.esc(h.name.split(' ').pop())} sẽ tự phối, chỉ tốn tiền thuê đồ.</p></div></div>`));
        put(w, '[data-fig]', figure(h.appearance, 90));
      } else {
        const b = U.el('<div class="rounded-xl border-[3px] border-dashed border-ink/40 bg-white p-3 text-center"><p class="text-[13px] font-extrabold">Phòng chưa có stylist</p><p class="note mt-1 text-[12px] font-semibold text-ink/65">Tuyển một stylist cố định thì mỗi lần ra mắt công chúng chỉ tốn tiền thuê đồ.</p><button class="btn btn-peach btn-sm mt-2">Tuyển stylist</button></div>');
        b.querySelector('button').onclick = () => { UI.closeAll(); Apps.recruitTab && Apps.recruitTab('staff'); Ph.open('recruit'); };
        w.appendChild(b);
      }
      occasions(body.querySelector('[data-occ]'), render);
    };
    render();
  };

  /* ======================= QUÁN CÀ PHÊ ======================= */
  V.cafe = function () {
    const body = document.createElement('div');
    const m = UI.modal({ title: '☕ Quán cà phê tầng trệt', body, headClass: 'bg-[#F3D9B8]' });
    const render = () => {
      const s = G.state, C = G.Cafe, why = C.why(), c = s.cafe, next = C.def(c ? c.level + 1 : 1);
      body.innerHTML = `<canvas class="pixelated block w-full rounded-lg border-[3px] border-ink" style="aspect-ratio:288/192" aria-hidden="true"></canvas>
        ${c ? `<form class="mt-2 flex gap-1.5" data-f><label class="sr-only" for="cfName">Tên quán</label><input class="field flex-1 py-1.5" id="cfName" maxlength="24" value="${U.esc(C.name())}"/><button class="btn btn-sm">Đổi tên</button></form>
          <div class="mt-2">${UI.infoGrid([['Quy mô', C.def(c.level).name, 'bg-white'], ['Khách hôm qua', `${num(c.visitors || 0)} người`, 'bg-sky2'], ['Thu mỗi ngày', `~${U.moneyShort(C.income())}`, 'bg-mint'], ['Tổng đã thu', U.moneyShort(c.total || 0), 'bg-butter']])}</div>
          ${why ? `<p class="mt-2 rounded-lg border-2 border-ink bg-[#FFF4D6] p-2 text-[12px] font-bold">Quán đang tạm đóng: ${why.charAt(0).toLowerCase() + why.slice(1)}.</p>` : ''}`
          : `<p class="note mt-2 text-[13px] font-semibold">Mở quán ở tầng trệt để fan ghé uống nước mỗi ngày. Công ty có thêm tiền đều đặn, lâu lâu nghệ sĩ xuống mua cà phê lại gặp fan.</p>
          ${why ? `<p class="mt-2 rounded-lg border-2 border-ink bg-[#FFF4D6] p-2 text-[12px] font-bold">🔒 ${why}.</p>` : `<label class="field-label mt-2" for="cfNew">Tên quán</label><input class="field py-1.5" id="cfNew" maxlength="24" placeholder="Tiệm nước ${U.esc(s.ceo.companyName)}"/>`}`}
        ${!why && next ? `<button class="btn btn-peach mt-3 w-full" data-up>${c ? '⬆ Nâng lên' : '☕ Mở'} ${next.name.toLowerCase()} · ${U.moneyShort(next.cost)}</button><p class="mt-1 text-[11px] font-bold text-ink/60">Tối đa ${next.seats} khách mỗi ngày.<span class="note">Càng nhiều fan thì quán càng đông.</span></p>` : ''}`;
      G.Rooms.draw(body.querySelector('canvas'), 'cafe');
      const f = body.querySelector('[data-f]');
      if (f) f.onsubmit = (e) => { e.preventDefault(); C.rename(f.querySelector('input').value); UI.toast('Đã đổi biển hiệu quán.', 'ok'); render(); };
      const up = body.querySelector('[data-up]');
      if (up) up.onclick = () => { const i = body.querySelector('#cfNew'); const r = C.build(i && i.value); toast(r, '☕'); if (r.ok) { redraw(); render(); } };
    };
    render();
    return m;
  };
  V.cafeCard = function () {
    const C = G.Cafe, c = G.state.cafe, why = C.why();
    const el = U.el(`<button class="mx-3 mt-3 px-card flex items-center gap-3 bg-[#FBEBD6] p-2 text-left" style="width:calc(100% - 1.5rem)" data-cafe><canvas class="pixelated h-[64px] w-[96px] shrink-0 rounded-md border-2 border-ink" aria-hidden="true"></canvas>
      <span class="min-w-0 flex-1"><span class="block text-[14px] font-extrabold">☕ ${c ? U.esc(C.name()) : 'Quán cà phê tầng trệt'}</span><span class="block text-[11px] font-bold text-ink/65">${why ? `🔒 ${why}` : c ? `${C.def(c.level).name} · ~${U.moneyShort(C.income())}/ngày` : `Mở quán từ ${U.moneyShort(D.CAFE[0].cost)}`}</span></span><span class="text-ink/40">›</span></button>`);
    G.Rooms.draw(el.querySelector('canvas'), 'cafe');
    el.onclick = V.cafe;
    return el;
  };

  /* ======================= PHÒNG TRUYỀN THỐNG ======================= */
  /* Đĩa treo tường (cd) hoặc bảng nút phát (st) */
  const plaqueImg = {};
  function plaque(kind, color) {
    const id = kind + color;
    if (!plaqueImg[id]) {
      const c = G.Crisp.buffer(34, 34), x = c.getContext('2d');
      const r = (a, b, w, h, k) => { x.fillStyle = k; x.fillRect(a, b, w, h); };
      const disc = (rad, k) => { for (let y = -rad; y <= rad; y++) { const w = Math.floor(Math.sqrt(rad * rad + rad * 0.6 - y * y)); r(17 - w, 14 + y, w * 2 + 1, 1, k); } };
      r(1, 0, 32, 34, '#3B2B2B'); r(0, 1, 34, 32, '#3B2B2B'); r(1, 1, 32, 32, '#8E5E43'); r(1, 1, 32, 1, '#C08C66'); r(3, 3, 28, 28, '#FFF8EC'); r(3, 3, 28, 1, '#E2D3C0');
      if (kind === 'cd') { disc(10, '#3B2B2B'); disc(9, color); r(12, 8, 6, 1, '#FFFFFF'); r(10, 10, 3, 1, '#FFFFFF'); disc(3, '#FFF8EC'); disc(1, '#3B2B2B'); }
      else { r(6, 6, 22, 17, '#3B2B2B'); r(7, 7, 20, 15, color); r(7, 7, 20, 1, '#FFFFFF'); for (let i = 0; i < 8; i++) r(14, 10 + i, i < 4 ? 2 + i * 2 : 16 - i * 2, 1, '#FFFFFF'); }
      r(9, 26, 16, 3, '#E9B94E'); r(10, 27, 14, 1, '#8E5E43');
      plaqueImg[id] = c.toDataURL();
    }
    return `<img class="pixelated" src="${plaqueImg[id]}" width="68" height="68" alt="" />`;
  }
  let trophyTab = 'award';
  V.trophyRoom = function () {
    const body = document.createElement('div');
    UI.modal({ title: '🏆 Phòng Truyền thống', body, sheet: true, headClass: 'bg-[#F2C27E]', className: 'modal-wide' });
    const render = () => {
      const s = G.state, H = G.Trophy.hall(), T = H.tours, S = G.Trophy.shelves(), al = s.alumni || [];
      const wins = S.reduce((t, x) => t + x.wins.length, 0);
      const P = (k) => H.plaques.filter((p) => p.kind === k).sort((a, b) => b.n - a.n);
      const cd = P('cd'), st = P('st');
      const tabs = [['award', `🏆 Cúp (${wins})`], ['cd', `💿 Đĩa (${cd.length})`], ['st', `🎧 Lượt nghe (${st.length})`], ['tour', '🌏 Lưu diễn'], ['alumni', `🎓 Cựu nghệ sĩ (${al.length})`]];
      body.innerHTML = `<div class="flex gap-1 overflow-x-auto pb-1" role="tablist">${tabs.map(([k, l]) => `<button class="chip-select shrink-0 px-2 py-1 text-[12px]" role="tab" data-t="${k}" aria-selected="${trophyTab === k}" aria-pressed="${trophyTab === k}">${l}</button>`).join('')}</div><div class="hall mt-2 ${trophyTab === 'award' ? 'hall-wall' : ''}" data-h></div><div class="mt-2" data-d></div>`;
      body.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { trophyTab = b.dataset.t; render(); }));
      const h = body.querySelector('[data-h]'), d = body.querySelector('[data-d]');
      const none = (t) => { h.innerHTML = `<div class="hall-row"><p class="col-span-full px-3 py-8 text-center text-[13px] font-bold text-[#FFF1DC]">${t}</p></div>`; };
      if (trophyTab === 'award') {
        // Mỗi lễ một kệ, bày riêng cúp của từng hạng mục; kệ đã có cúp xếp trước
        S.slice().sort((a, b) => b.wins.length - a.wins.length).forEach((x) => {
          const n = x.wins.length, key = x.def.key;
          const shelf = U.el(`<section class="hall-shelf"><h4 class="hall-head">${G.AwardArt.label(x.def.short)}<span>${n ? `${n} cúp` : 'Chưa có cúp'}</span></h4><div class="hall-cups"></div><p class="hall-note hidden" aria-live="polite"></p></section>`);
          const note = shelf.querySelector('.hall-note');
          x.def.cats.forEach((c) => {
            const w = x.wins.filter((v) => v.cat === c.name);
            const b = U.el(`<button class="hall-cup ${w.length ? '' : 'empty'}" aria-label="${U.esc(c.name)}: ${w.length} cúp">${G.AwardArt.trophy(key, 68, c.key)}${w.length > 1 ? `<span class="hall-n">×${w.length}</span>` : ''}</button>`);
            b.onclick = () => {
              shelf.querySelectorAll('.hall-cup').forEach((o) => o.classList.toggle('on', o === b));
              note.classList.remove('hidden');
              note.innerHTML = `<b>${c.grand ? '👑 ' : ''}${U.esc(c.name)}</b>${w.length ? w.slice(0, 12).map((v) => `<span>${v.y} · ${U.esc(v.name)}</span>`).join('') : '<span>Chưa có ai của công ty nhận giải này.</span>'}`;
            };
            shelf.querySelector('.hall-cups').appendChild(b);
          });
          // Giải của bản lưu cũ có tên hạng mục đã đổi: vẫn kể tên để không mất
          const lost = x.wins.filter((v) => !x.def.cats.some((c) => c.name === v.cat));
          if (lost.length) { note.classList.remove('hidden'); note.innerHTML = lost.map((v) => `<span>${v.y} · ${U.esc(v.cat)}: ${U.esc(v.name)}</span>`).join(''); }
          h.appendChild(shelf);
        });
        if (!wins) d.innerHTML = '<p class="text-[12px] font-semibold text-ink/65">Các kệ còn trống.<span class="note">Bấm vào từng chiếc cúp để xem đó là hạng mục nào.</span></p>';
      } else if (trophyTab === 'cd' || trophyTab === 'st') {
        const L = trophyTab === 'cd' ? cd : st;
        if (!L.length) none(trophyTab === 'cd' ? `Chưa có đĩa chứng nhận nào.<span class="note">Bán ${num(D.PLAQUES[0].copies)} đĩa của một album để treo chiếc ${D.PLAQUES[0].name} đầu tiên.</span>` : `Chưa có bảng vinh danh nào.<span class="note">Một sản phẩm đạt ${F().fmt(D.STREAM_PLAQUES[0].n)} lượt nghe sẽ có bảng vinh danh ở đây.</span>`);
        else {
          const row = U.el('<div class="hall-row"></div>');
          L.forEach((p) => row.appendChild(U.el(`<div class="hall-item">${plaque(p.kind, p.color)}<span class="hall-plate hall-plate-lg"><b>${U.esc(p.title)}</b><br/>${U.esc(p.who)}<br/>${p.name} · ${p.y}</span></div>`)));
          h.appendChild(row);
        }
      } else if (trophyTab === 'tour') {
        if (!T.count) none('Chưa có tour nào hoàn thành.<span class="note">Kỷ lục lưu diễn sẽ được ghi ở đây.</span>');
        else {
          h.remove();
          const rec = (l, x, f) => (x ? `<div class="flex items-center gap-2 rounded-lg border-2 border-ink bg-white px-2 py-1.5"><span class="min-w-0 flex-1"><span class="block text-[11px] font-bold text-ink/60">${l}</span><span class="block truncate text-[13px] font-extrabold">${U.esc(x.name)} · ${U.esc(x.title)} (${x.y})</span></span><b class="shrink-0 text-[13px]">${f(x.v)}</b></div>` : '');
          d.innerHTML = `${UI.infoGrid([['Số tour', T.count, 'bg-butter'], ['Số đêm diễn', num(T.nights), 'bg-sky2'], ['Tổng khán giả', num(T.fans), 'bg-lav'], ['Tổng doanh thu', U.moneyShort(T.money), 'bg-mint']])}
            <h4 class="section-title mb-1 mt-3">Kỷ lục mọi thời đại</h4><div class="space-y-1.5">${rec('Tour đông khán giả nhất', T.bestSold, (v) => `${num(v)} vé`)}${rec('Tour doanh thu cao nhất', T.bestRev, U.moneyShort)}${rec('Tour dài nhất', T.bestStops, (v) => `${v} đêm`)}${rec('Đêm diễn đông nhất', T.bestNight, (v) => `${num(v)} người`)}</div>`;
        }
      } else {
        h.remove();
        d.className = 'mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2';
        if (!al.length) d.innerHTML = '<p class="rounded-lg border-2 border-dashed border-ink/30 p-4 text-center text-[13px] font-semibold text-ink/60 sm:col-span-2">Chưa có chân dung nào.<span class="note">Nghệ sĩ giải nghệ ở công ty sẽ có chân dung treo tại đây.</span></p>';
        al.slice().reverse().forEach((x) => {
          const c = U.el(`<div class="flex items-center gap-2 rounded-lg border-2 border-ink bg-white p-2"><span data-f></span><div class="min-w-0"><p class="truncate text-[13px] font-extrabold">${U.esc(x.name)}</p>${x.career ? `<p class="text-[11px] font-bold">${U.esc(x.career)}${x.debutDay != null ? ` · Debut ${U.fmtDate(x.debutDay)}` : ''}</p>` : ''}<p class="text-[11px] font-bold text-ink/65">Giải nghệ ${U.fmtDate(x.day)}${x.years >= 1 ? ` sau ${String(x.years).replace('.', ',')} năm` : ''}</p><p class="text-[11px] font-bold">${x.trophies.length} cúp · ${F().fmt(x.fans)} fan · Di sản ${x.score}</p><p class="text-[11px] font-extrabold text-[#2F8F5B]">${x.role ? D.LEGACY_ROLES[x.role].name : 'Đã rời công ty'}</p></div></div>`);
          put(c, '[data-f]', figure(x.appearance, 72));
          d.appendChild(c);
        });
      }
    };
    render();
  };

  /* ======================= HỢP TÁC VỚI CÔNG TY KHÁC ======================= */
  V.collab = function (a, r, after) {
    const Cl = G.Collab, ag = G.Rivals.of(r);
    const body = U.el(`<div><div class="flex items-center justify-center gap-3 rounded-xl border-[3px] border-ink bg-[#EEE6FF] p-2"><span data-a></span><span class="text-2xl">🤝</span><span data-b></span></div>
      <p class="mt-2 text-center text-[13px] font-extrabold">${nm(a)} và ${nm(r)}</p><p class="text-center text-[11px] font-bold text-ink/65">${ag ? U.esc(ag.name) : ''} · thân ${Cl.hearts(a, r)}/${D.HEART_MAX} tim${ag && ag.collabs ? ` · đã hợp tác ${ag.collabs} lần` : ''}</p>
      <div class="mt-3 space-y-1.5" data-l></div></div>`);
    put(body, '[data-a]', figure(G.Style.dressed(a, 'stage'), 96, 'joy')); put(body, '[data-b]', figure(r.appearance, 96));
    const m = UI.modal({ title: '🤝 Gửi lời mời hợp tác', body, headClass: 'bg-lav' });
    Object.entries(D.COLLABS).forEach(([k, x]) => {
      const no = Cl.can(a, r, k) || (G.canAfford(x.cost) ? null : `Cần ${U.moneyShort(x.cost)}`);
      const b = U.el(`<button class="btn w-full flex-col items-start gap-0 text-left ${no ? '' : 'bg-white'}" ${no ? 'aria-disabled="true"' : ''}><span class="flex w-full justify-between gap-2 text-[13px] font-extrabold"><span>${x.icon} ${x.name}</span><span class="shrink-0">${U.moneyShort(x.cost)}</span></span>
        <span class="text-[11px] font-bold text-ink/65">${x.desc} · ${x.days} ngày</span><span class="text-[11px] font-extrabold ${no ? 'text-rose' : 'text-[#2F8F5B]'}">${no ? U.esc(no) : `Khả năng bên kia đồng ý ${pc(Cl.chance(a, r, k))}`}</span></button>`);
      b.onclick = () => { if (no) return UI.toast(no + '.', 'warn'); const res = Cl.invite(a, r, k); toast(res, '🤝'); if (res.ok || res.refused) { m.close(); redraw(); after && after(); } };
      body.querySelector('[data-l]').appendChild(b);
    });
  };

  /* ======================= THẺ: NGHE NHẠC SỐ ======================= */
  V.trendCard = function () {
    const T = G.Trend, t = T.now();
    return `<div class="rounded-xl border-[3px] border-ink bg-[#FFF4D6] p-2"><p class="text-[13px] font-extrabold">📰 Xu hướng ${t.y}</p>
      <div class="mt-1 space-y-0.5 text-[12px] font-bold"><p>🎵 ${T.def('music').name}</p><p>🎬 ${T.def('film').name}</p><p>✨ ${T.def('concept').name}</p></div>
      <p class="note mt-1 text-[11px] font-bold text-ink/60">Làm đúng xu hướng: doanh thu +${pc(t.bonus)}, dễ được đề cử cuối năm hơn.</p></div>`;
  };
  let chartKey = D.PLATFORMS[0].key;
  Ph.register('digital', {
    label: 'Nghe nhạc số', icon: 'studio', bg: 'bg-lav', title: 'Nghe nhạc số', render(el) {
      const Dg = G.Digital, list = Dg.playing().sort((a, b) => Dg.live(b).today - Dg.live(a).today);
      const p = D.PLATFORMS.find((x) => x.key === chartKey);
      el.innerHTML = `<div class="space-y-3 p-3">${V.trendCard()}
        <section><h4 class="section-title mb-1">Đang phát của công ty mình</h4><div class="space-y-1.5" data-live></div></section>
        <section><h4 class="section-title mb-1">Bảng xếp hạng tuần</h4><div class="grid grid-cols-3 gap-1">${D.PLATFORMS.map((x) => `<button class="chip-select px-1 py-1 text-[12px]" data-p="${x.key}" aria-pressed="${x.key === chartKey}">${x.name}</button>`).join('')}</div>
          <p class="mt-1 text-[11px] font-bold text-ink/60"><span class="note" data-h="${p.name}">${p.desc}.</span>Trả ${p.price}đ mỗi lượt nghe</p>
          <ol class="mt-1 overflow-hidden rounded-xl border-[3px] border-ink bg-white" data-c></ol></section></div>`;
      const live = el.querySelector('[data-live]');
      if (!list.length) live.innerHTML = '<p class="rounded-xl border-[3px] border-dashed border-ink/30 p-3 text-center text-[12px] font-semibold text-ink/60">Chưa có sản phẩm nào đang phát.<span class="note">Ra album ở thẻ Thu âm, tuần đầu bắt đầu tính ngay hôm phát hành.</span></p>';
      list.forEach((w) => {
        const x = Dg.live(w), e = F().entity(w.ref), sp = w.plat || Dg.split(w.genre), next = D.STREAM_MILES.find((n) => n > x.total);
        const c = U.el(`<div class="px-card-flat bg-white p-2"><div class="flex items-center gap-2"><span data-av></span><div class="min-w-0 flex-1"><p class="truncate text-[13px] font-extrabold">${U.esc(w.name || w.title)}</p><p class="truncate text-[11px] font-bold text-ink/60">${e ? U.esc(F().name(e)) : ''} · ${D.ALBUM_TYPES[w.type].name}${w.genre ? ` · ${D.GENRES[w.genre].name}` : ''}</p></div>
            <div class="text-right"><p class="font-pixel text-[22px] leading-none">${num(x.total)}</p><p class="text-[10px] font-bold text-[#2F8F5B]">+${num(x.today)} hôm nay</p></div></div>
          <div class="mt-1.5 flex h-3 overflow-hidden rounded border-2 border-ink">${D.PLATFORMS.map((q) => `<span style="width:${sp[q.key] * 100}%;background:${q.color}" title="${q.name}"></span>`).join('')}</div>
          <div class="mt-0.5 flex flex-wrap gap-x-2 text-[10px] font-bold">${D.PLATFORMS.map((q) => `<span><i class="mr-0.5 inline-block h-2 w-2 border border-ink" style="background:${q.color}"></i>${q.name} ${F().fmt(x.total * sp[q.key])}</span>`).join('')}</div>
          ${next ? `<div class="mt-1 flex items-center gap-2 text-[10px] font-bold"><span class="stat-bar h-2 flex-1"><span style="width:${Math.min(100, x.total / next * 100)}%;background:#B7A3F5"></span></span><span>Mốc ${F().fmt(next)}</span></div>` : ''}
          <p class="mt-1 text-[11px] font-bold text-ink/60">Bản quyền ước tính ${U.moneyShort(x.total * Dg.price(w) * (w.sales.share || 1))} · Tuần ${w.sales.weeks.length + 1}/${w.sales.plan.length}${w.chartBest ? ` · Hạng cao nhất ${w.chartBest}` : ''}</p></div>`);
        put(c, '[data-av]', e ? Apps.entAvatar(e, 38) : U.el('<span></span>'));
        live.appendChild(c);
      });
      el.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { chartKey = b.dataset.p; Ph.refresh(); }));
      const ol = el.querySelector('[data-c]'), rows = Dg.chart(chartKey);
      rows.slice(0, 10).concat(rows.slice(10).filter((r) => r.mine)).forEach((r) => {
        const li = U.el(`<li class="flex items-center gap-2 border-b border-ink/10 px-2 py-1 last:border-0 ${r.mine ? 'bg-butter' : ''}"><span class="w-6 text-center font-pixel text-[20px] leading-none ${r.rank <= 3 ? 'text-[#C2410C]' : ''}">${r.rank}</span><span data-av></span><span class="min-w-0 flex-1"><span class="block truncate text-[12px] font-extrabold">${U.esc(r.title)}</span><span class="block truncate text-[10px] font-bold text-ink/60">${U.esc(r.name)}</span></span><span class="text-[11px] font-bold tabular-nums">${F().fmt(r.n)}</span></li>`);
        put(li, '[data-av]', Apps.entAvatar(r.e, 26));
        ol.appendChild(li);
      });
      if (!rows.length) ol.innerHTML = '<li class="p-3 text-center text-[12px] font-semibold text-ink/60">Tuần này chưa có ai trên bảng.</li>';
    },
  });

  /* ======================= THẺ: GOODS ======================= */
  const gf = { e: null, type: 'season', qty: 1000, rare: 0 };
  Ph.register('goods', {
    label: 'Goods', icon: 'fandom', bg: 'bg-[#FFE0EA]', title: 'Goods', render(el) {
      const s = G.state, Gd = G.Goods, open = Gd.open(), y = U.dateParts(s.day).y;
      const ents = [...s.groups, ...s.artists].filter((e) => e.status === 'debuted');
      const old = Gd.list().slice().reverse();
      el.innerHTML = `<div class="space-y-3 p-3"><div data-form></div><div data-old></div></div>`;
      const host = el.querySelector('[data-form]');
      if (!ents.length) host.innerHTML = '<p class="rounded-xl border-[3px] border-dashed border-ink/30 p-4 text-center text-[13px] font-semibold text-ink/60">Cần có nghệ sĩ hoặc nhóm đã ra mắt để làm goods.</p>';
      else if (!open) host.innerHTML = `<div class="rounded-xl border-[3px] border-ink bg-[#FFF0F5] p-3 text-center"><p class="text-[15px] font-extrabold">📅 Season's Greetings và 🃏 photocard</p><p class="mt-1 text-[13px] font-semibold">Mở bán vào tháng 11 và tháng 12 hằng năm.<span class="note">Ngoại hình càng cao, fandom càng gắn bó thì bán càng chạy.</span></p></div>`;
      else {
        if (!ents.some((e) => e.id === gf.e)) gf.e = ents[0].id;
        const e = ents.find((x) => x.id === gf.e), k = D.GOODS[gf.type], q = Gd.quote(gf.type, gf.qty, gf.rare), want = Gd.demand(e, gf.type, gf.rare), had = Gd.of(e, gf.type);
        const share = G.Works.share(F().members(e).map((m) => m.id)), sell = Math.min(gf.qty, want), profit = sell * k.price * share - q.total;
        host.innerHTML = `<div class="px-card bg-white p-3"><label class="field-label" for="gdE">Nghệ sĩ / nhóm</label><select class="field py-1.5" id="gdE">${ents.map((x) => `<option value="${x.id}" ${x.id === gf.e ? 'selected' : ''}>${U.esc(F().name(x))}${F().isGroup(x) ? ' (nhóm)' : ''}</option>`).join('')}</select>
          <div class="mt-2 grid grid-cols-2 gap-1.5">${Object.entries(D.GOODS).map(([t, x]) => `<button class="chip-select flex flex-col items-start gap-0 px-2 py-1.5 text-left" data-ty="${t}" aria-pressed="${gf.type === t}"><span class="text-[13px] font-extrabold">${x.icon} ${x.name}</span><span class="text-[10px] font-bold text-ink/60">${x.desc} · ${U.moneyShort(x.price)}</span></button>`).join('')}</div>
          <p class="field-label mt-2">Thẻ hiếm</p><div class="grid gap-1">${D.GOODS_RARE.map((x) => `<button class="chip-select flex justify-between px-2 py-1 text-[12px]" data-r="${x.key}" aria-pressed="${gf.rare === x.key}"><span>${x.name}</span>${x.cost ? `<span class="text-[10px] text-ink/60">giá vốn +${pc(x.cost)}</span>` : ''}</button>`).join('')}</div>
          <p class="field-label mt-2">Số lượng sản xuất</p><div class="flex flex-wrap gap-1">${D.GOODS_QTY.map((n) => `<button class="chip-select px-2 py-1 text-[12px]" data-q="${n}" aria-pressed="${gf.qty === n}">${num(n)}</button>`).join('')}</div>
          <div class="mt-3 rounded-lg border-2 border-ink bg-butter p-2 text-[12px] font-bold"><p>Fandom dự kiến mua ${num(want * 0.85)} đến ${num(want * 1.18)} bộ</p><p>Chi phí ${U.money(q.total)} · ${profit >= 0 ? 'Lãi' : 'Lỗ'} dự kiến ${U.moneyShort(Math.abs(profit))}</p></div>
          <button class="btn btn-peach mt-2 w-full" data-go ${had ? 'disabled' : ''}>${had ? 'Năm nay đã mở bán' : `Mở bán trong ${D.GOODS_DAYS} ngày`}</button></div>`;
        host.querySelector('#gdE').onchange = (ev) => { gf.e = ev.target.value; Ph.refresh(); };
        host.querySelectorAll('[data-ty]').forEach((b) => (b.onclick = () => { gf.type = b.dataset.ty; Ph.refresh(); }));
        host.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => { gf.rare = Number(b.dataset.r); Ph.refresh(); }));
        host.querySelectorAll('[data-q]').forEach((b) => (b.onclick = () => { gf.qty = Number(b.dataset.q); Ph.refresh(); }));
        host.querySelector('[data-go]').onclick = () => { const r = Gd.launch(e, gf.type, gf.qty, gf.rare); toast(r, k.icon); if (r.ok) { G.Office.updateClock(); Ph.refresh(); } };
      }
      if (old.length) el.querySelector('[data-old]').innerHTML = `<h4 class="section-title mb-1">Các đợt bán</h4><div class="space-y-1.5">${old.slice(0, 20).map((g) => { const e = F().entity(g.ref), k = D.GOODS[g.type]; return `<div class="rounded-lg border-2 border-ink bg-white p-2 text-[12px] font-bold"><div class="flex justify-between gap-2"><span class="min-w-0 truncate font-extrabold">${k.icon} ${k.name} ${g.y + 1} · ${e ? U.esc(F().name(e)) : 'nghệ sĩ cũ'}</span><span class="chip ${g.done ? (g.out ? 'bg-peach' : 'bg-cream') : 'bg-mint'} shrink-0">${g.done ? (g.out ? 'Cháy hàng' : 'Đã xong') : 'Đang bán'}</span></div>
        <div class="stat-bar mt-1 h-2"><span style="width:${g.sold / g.qty * 100}%;background:#F59AB8"></span></div><p class="mt-0.5 text-[11px] text-ink/65">${num(g.sold)}/${num(g.qty)} bộ · Thu ${U.moneyShort(g.rev)} · Chi ${U.moneyShort(g.cost)}${g.done || y !== g.y ? '' : ` · tới ${U.fmtDM(g.end)}`}</p></div>`; }).join('')}</div>`;
    },
  });
  Ph.GROUPS.find((g) => g.key === 'gMusic').tabs.push(['digital', 'Nhạc số']);
  Ph.GROUPS.find((g) => g.key === 'gSocial').tabs.splice(2, 0, ['goods', 'Goods']);

  /* ======================= CÁC PHÒNG MỚI & PHÒNG CEO ======================= */
  let guests = null; // khách ngồi quán hôm nay
  V.roomExtras = function (key, host) {
    const s = G.state;
    const tab = (label, cls, fn) => { const b = U.el(`<button class="street-tab absolute right-2 top-12 z-20 px-2 ${cls}">${label}</button>`); b.onclick = fn; host.appendChild(b); };
    const stand = (ap, x, y, label, fn, cls = '') => {
      const el = U.el(`<${fn ? 'button' : 'div'} class="sprite-slot" style="left:${x}%;top:${y}%;transform:translate(-50%,-100%)" ${fn ? `aria-label="${U.esc(label)}"` : 'aria-hidden="true"'}></${fn ? 'button' : 'div'}>`);
      const c = document.createElement('canvas');
      c.width = 32; c.height = 48; c.className = 'sprite-big'; c.style.width = '64px'; c.style.height = '96px';
      G.Anim.register(c, () => ({ ap, expr: 'happy' }));
      el.appendChild(c);
      if (label) el.appendChild(U.el(`<span class="sprite-tag ${cls}">${U.esc(label)}</span>`));
      if (fn) el.onclick = fn; else el.style.pointerEvents = 'none';
      host.appendChild(el);
    };
    if (key === 'ceo') { tab('🏆 Phòng Truyền thống', 'bg-butter', V.trophyRoom); return; }
    if (key === 'style') {
      tab('👗 Tạo hình', 'bg-[#FFD9EC]', V.styleRoom);
      const h = G.Styling.house();
      if (h) stand(h.appearance, 46, 96, `Stylist ${h.name.split(' ').pop()}`, V.styleRoom, 'bg-[#FFD9EC]');
      return;
    }
    if (key === 'cafe') {
      tab('☕ Quản lý quán', 'bg-[#F3D9B8]', V.cafe);
      if (!guests || guests.day !== s.day) guests = { day: s.day, list: Array.from({ length: 3 }, () => G.Sprites.randomAppearance(U.pick(['Nam', 'Nữ']))) };
      guests.list.forEach((ap, i) => stand(ap, [60, 76, 91][i], [92, 97, 91][i], ''));
    }
  };
  V.quiet = ['style', 'cafe']; // hai phòng này không hiện dòng "không có ai"
})();
