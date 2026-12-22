/* V6 – Giao diện theo buổi: thanh khung giờ, bộ chọn buổi, thời khóa biểu mặc định */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;
  const Sc = () => G.Schedule;

  const SL = (G.SlotUI = {});
  const LOCK_WHY = { school: 'Giờ học ở trường', selfstudy: 'Dưới 18 tuổi: tối để tự học và nghỉ ngơi' };

  /* Nhãn ngắn của một buổi */
  SL.label = function (a, x) {
    if (!x) return 'Trống';
    if (x.activity === 'school') return a.nationality && a.nationality !== 'Việt Nam' ? 'Trường quốc tế' : 'Đi học';
    const e = x.e, act = D.ACTIVITIES[x.activity], w = e && e.workId && G.Works.byId(e.workId);
    if (w && w.kind === 'job') return w.dealTitle || act.short;
    const lang = e ? e.lang : x.plan && x.activity === 'langclass' ? a.plan.lang : null;
    return lang ? lang.replace('Tiếng ', 'Học tiếng ') : act.short;
  };
  /* Lý do khóa cả ngày: nằm viện, tạm ngưng hoạt động, du học, thai sản… */
  SL.awayText = function (a, day) {
    if (day >= Sc().backDay(a.id)) return '';
    return a.hospital ? '🏥 Nằm viện' : a.leave ? G.Leave.label(a) : a.recovery && a.recovery.ban ? '⚠️ Tạm ngừng hoạt động' : '🩹 Đang hồi phục';
  };
  /* Thanh khung giờ gọn: 4 buổi ban ngày + buổi tối. onPick(slot, item): chạm vào một buổi */
  SL.strip = function (a, day, onPick) {
    const s = G.state, away = SL.awayText(a, day), now = day === s.day ? Sc().nowSlot() : null;
    const el = U.el(`<div class="slot-strip" role="${onPick ? 'group' : 'list'}" aria-label="Lịch theo buổi của ${U.esc(A().name(a))} ngày ${U.fmtDM(day)}"></div>`);
    if (away) { el.appendChild(U.el(`<span class="slot-cell slot-away" style="grid-column:1/-1">${U.esc(away)} · khóa lịch tới ${U.fmtDate(Sc().backDay(a.id))}</span>`)); return el; }
    Sc().day(a.id, day).forEach((x, i) => {
      const act = x && D.ACTIVITIES[x.activity], label = i === D.EVENING && !x ? 'Nghỉ' : SL.label(a, x);
      const tag = onPick ? 'button' : 'span';
      const c = U.el(`<${tag} class="slot-cell ${x ? '' : 'slot-free'} ${x && x.plan ? 'slot-plan' : ''} ${x && x.lock && x.activity !== 'live' ? 'slot-lock' : ''} ${now === i ? 'slot-now' : ''}" ${onPick ? 'type="button"' : 'role="listitem"'} style="${act ? `background-color:${act.color}` : ''}" title="${Sc().slotTime(i)}: ${U.esc(x && x.e && x.e.workId ? Sc().itemTitle(x.e) : label)}">
        <b>${Sc().slotShort(i)}</b><i>${U.esc(label)}</i></${tag}>`);
      if (onPick) c.onclick = (ev) => { ev.stopPropagation(); onPick(i, x); };
      el.appendChild(c);
    });
    return el;
  };

  /* Bộ chọn buổi. opts: { people, start, end, value: Set, evening, onChange } — buổi vướng việc hoặc giờ học thì mờ đi, có ghi lý do */
  SL.picker = function (opts) {
    const people = opts.people || [], el = U.el('<div class="space-y-1"><div class="slot-pick" role="group" aria-label="Chọn buổi"></div><p class="text-[10px] font-bold text-[#C2410C]" data-why></p></div>');
    const row = el.querySelector('.slot-pick'), why = el.querySelector('[data-why]');
    const state = (i) => { // trống hẳn · vướng một phần · không dùng được
      let bad = 0, all = 0, text = '';
      people.forEach((a) => {
        for (let d = opts.start; d <= Math.min(opts.end, opts.start + 13); d++) {
          all++;
          if (opts.start === opts.end && Sc().gone(d, i)) { bad++; text = text || 'Buổi này hôm nay đã qua'; continue; }
          if (Sc().isSchool(a, d, i)) { bad++; text = text || LOCK_WHY.school; continue; }
          if (i === D.EVENING && Sc().isMinor(a, d)) { bad++; text = text || LOCK_WHY.selfstudy; continue; }
          const c = Sc().clashes(a.id, [i], d, d);
          if (c.length) { bad++; text = text || Sc().clashText(c) + (people.length > 1 ? ` (${A().name(a)})` : ''); }
        }
      });
      return { off: all > 0 && bad === all, part: bad > 0 && bad < all, text };
    };
    const draw = () => {
      row.innerHTML = '';
      const notes = [];
      (opts.evening === false ? D.DAY_SLOTS : D.ALL_SLOTS).forEach((i) => {
        const st = people.length ? state(i) : { off: false, part: false, text: '' };
        if (st.off) opts.value.delete(i);
        const on = opts.value.has(i);
        const b = U.el(`<button type="button" class="slot-btn ${st.off ? 'slot-off' : ''}" aria-pressed="${on}" ${st.off ? 'aria-disabled="true"' : ''} data-slot="${i}" title="${U.esc(st.text)}"><b>${Sc().slotShort(i)}</b><i>${D.SLOTS[i].part}</i></button>`);
        b.onclick = () => {
          if (st.off) { UI.toast(st.text, 'warn'); return; }
          if (on) opts.value.delete(i); else opts.value.add(i);
          draw(); if (opts.onChange) opts.onChange();
        };
        if (st.off || (st.part && on)) notes.push(`${Sc().slotShort(i)}: ${st.text}`);
        row.appendChild(b);
      });
      why.textContent = [...new Set(notes)].slice(0, 2).join(' · ');
    };
    draw();
    return el;
  };

  /* Thời khóa biểu mặc định: 4 buổi ngày thường, 4 buổi cuối tuần */
  SL.plan = function (a, after) {
    const cur = a.plan || Sc().makePlan(a);
    const st = { wk: cur.wk.slice(), we: cur.we.slice(), lang: cur.lang || D.LANG_CLASS_CHOICES.find((l) => ((G.Drama.langs(a) || {})[l] ?? -1) < 1) || D.LANG_CLASS_CHOICES[0] };
    const keys = D.PLAN_KEYS.concat(G.Height && G.Height.eligible(a) && D.ACTIVITIES.growth ? ['growth'] : []);
    const body = U.el(`<div class="space-y-3">
      <div class="flex items-center gap-2"><span data-av></span><div><p class="text-sm font-extrabold">${U.esc(A().name(a))}</p><p class="note text-[11px] font-bold text-ink/60">Buổi nào không có lịch riêng thì tự theo bảng này</p></div></div>
      <div data-rows class="space-y-3"></div>
      <label class="block" data-langrow><span class="field-label">Ngoại ngữ theo học</span><select class="field py-1.5" data-lang>${D.LANG_CLASS_CHOICES.map((l) => `<option ${l === st.lang ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <p class="text-xs font-bold text-ink/70" data-fee></p>
      <p class="note text-[11px] font-bold text-ink/60">Lịch trình chen vào buổi nào thì chỉ thay đúng buổi đó, các buổi khác vẫn tập như thường. Để trống một, hai buổi thì người đỡ mệt và giảm áp lực.</p>
      <div class="grid grid-cols-2 gap-2"><button class="btn btn-lav" data-auto>✨ Gợi ý phù hợp</button><button class="btn" data-clear>Để trống hết</button></div>
      <button class="btn btn-mint w-full" data-copy>📋 Chép cho người khác…</button>
      <button class="btn btn-peach w-full py-3" data-save>Lưu thời khóa biểu</button>
    </div>`);
    const m = UI.modal({ title: '🗓️ Thời khóa biểu mặc định', body, sheet: true });
    body.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 36, A().expression(a), 'rounded-md bg-cream shrink-0'));
    const rows = body.querySelector('[data-rows]');
    const minor = Sc().isMinor(a);
    const draw = () => {
      rows.innerHTML = '';
      [['wk', 'Thứ Hai – Thứ Sáu'], ['we', 'Thứ Bảy, Chủ nhật']].forEach(([key, title]) => {
        const sec = U.el(`<section><h4 class="field-label">${title}</h4><div class="grid grid-cols-2 gap-1.5"></div></section>`);
        const grid = sec.querySelector('.grid');
        D.DAY_SLOTS.forEach((i) => {
          const locked = minor && key === 'wk' && i < 2, k = st[key][i], act = k && D.ACTIVITIES[k];
          const c = U.el(`<label class="plan-cell" style="background-color:${locked ? D.ACTIVITIES.school.color : act ? act.color : '#FFFDF7'}"><b>${Sc().slotTime(i)}</b>${locked ? `<span class="text-[11px] font-extrabold">🔒 ${Sc().schoolName(a)}</span>` : `<select class="field py-1 text-xs" data-k="${key}${i}" aria-label="${title} ${Sc().slotTime(i)}"><option value="">Trống</option>${keys.map((x) => `<option value="${x}" ${x === k ? 'selected' : ''}>${D.ACTIVITIES[x].name}</option>`).join('')}</select>`}</label>`);
          const sel = c.querySelector('select');
          if (sel) sel.onchange = () => { st[key][i] = sel.value || null; draw(); };
          grid.appendChild(c);
        });
        rows.appendChild(sec);
      });
      body.querySelector('[data-langrow]').classList.toggle('hidden', !st.wk.concat(st.we).includes('langclass'));
      const fee = (row, from) => row.reduce((t, k, i) => t + (k && i >= from ? D.ACTIVITIES[k].fee || 0 : 0), 0);
      body.querySelector('[data-fee]').textContent = `💸 Phí đào tạo ước tính mỗi tuần: ${U.money(fee(st.wk, minor ? 2 : 0) * 5 + fee(st.we, 0) * 2)}`;
    };
    draw();
    const save = (b) => Sc().setPlan(b, { wk: Sc().isMinor(b) ? [null, null, st.wk[2], st.wk[3]] : st.wk, we: st.we, lang: st.lang });
    body.querySelector('[data-lang]').onchange = (e) => { st.lang = e.target.value; };
    body.querySelector('[data-auto]').onclick = () => { const p = Sc().makePlan(a); st.wk = p.wk; st.we = p.we; draw(); };
    body.querySelector('[data-clear]').onclick = () => { st.wk = [null, null, null, null]; st.we = [null, null, null, null]; draw(); };
    body.querySelector('[data-save]').onclick = () => { save(a); m.close(); UI.toast(`🗓️ Đã lưu thời khóa biểu của ${A().name(a)}.`, 'ok'); if (G.Office) G.Office.refresh(); if (after) after(); };
    body.querySelector('[data-copy]').onclick = () => {
      const pick = new Set(), list = G.state.artists.filter((b) => b.id !== a.id);
      if (!list.length) { UI.toast('Công ty chưa có ai khác để chép.'); return; }
      const bd = U.el('<div class="space-y-3"><div class="flex flex-wrap gap-1.5" data-l></div><button class="btn btn-peach w-full" data-ok>Áp dụng cho người đã chọn</button></div>');
      const md = UI.modal({ title: '📋 Chép thời khóa biểu cho', body: bd });
      list.forEach((b) => { const x = U.el(`<button class="chip-select" aria-pressed="false">${U.esc(A().name(b))}</button>`); x.onclick = () => { if (pick.has(b.id)) pick.delete(b.id); else pick.add(b.id); x.setAttribute('aria-pressed', String(pick.has(b.id))); }; bd.querySelector('[data-l]').appendChild(x); });
      bd.querySelector('[data-ok]').onclick = () => {
        if (!pick.size) { UI.toast('Chọn ít nhất một người nhé.'); return; }
        save(a); pick.forEach((id) => save(A().byId(id)));
        md.close(); m.close(); UI.toast(`🗓️ Đã áp dụng thời khóa biểu cho ${pick.size + 1} người.`, 'ok'); if (G.Office) G.Office.refresh(); if (after) after();
      };
    };
  };
})();
