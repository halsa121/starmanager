/* Giao diện xếp lịch công việc đã nhận: nhắc lịch, báo vắng mặt, hộp xếp lịch theo ngày */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;
  const W = () => G.Works;

  const SU = (G.SchedUI = {});

  /* Một dòng lịch chờ xếp: tên việc, nghệ sĩ, ngày, nút xếp */
  SU.slotRow = function (w, sl, onPlaced) {
    const s = G.state;
    const names = w.artistIds.map((id) => A().byId(id)).filter(Boolean).map((a) => A().name(a)).join(', ');
    const act = D.ACTIVITIES[sl.act];
    const left = sl.start - s.day;
    const when = left <= 0 ? '<span class="text-rose">Đã tới ngày, đang bị tính vắng mặt!</span>' : left === 1 ? '<span class="text-rose">Bắt đầu ngày mai</span>' : `Còn ${left} ngày`;
    const clash = W().slotConflicts(w, sl);
    const row = U.el(`<div class="rounded-lg border-2 border-ink bg-white p-2">
      <div class="flex items-start gap-2">
        <span class="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-2 border-ink text-sm" style="background:${act.color}">${act.icon}</span>
        <div class="min-w-0 flex-1">
          <p class="text-[12px] font-extrabold leading-tight">${U.esc(W().slotLabel(w, sl))}</p>
          <p class="text-[10px] font-bold text-ink/60">${U.esc(names)} · ${U.fmtDM(sl.start)}${sl.end > sl.start ? `–${U.fmtDM(sl.end)} (${sl.end - sl.start + 1} ngày)` : ''} · <b>${W().slotTime(sl)}</b> · ${when}</p>
          ${clash.length ? `<p class="text-[10px] font-bold text-[#C2410C]">⚠️ Trùng giờ với: ${U.esc(clash.join(', '))}</p>` : ''}
        </div>
        <button class="btn btn-sm btn-mint shrink-0" data-place>📅 Xếp</button>
      </div>
    </div>`);
    row.querySelector('[data-place]').onclick = () => {
      const r = W().placeSlot(w, sl.id);
      UI.toast((r.ok ? '📅 ' : '') + r.msg, r.ok ? (r.clash && r.clash.length ? 'warn' : 'ok') : 'warn');
      if (r.ok && onPlaced) onPlaced();
    };
    return row;
  };

  /* Xếp hết các lịch của một việc */
  SU.placeAll = function (w) {
    let n = 0;
    (w.slots || []).forEach((sl) => { if (!sl.placed && !sl.missed && W().placeSlot(w, sl.id).ok) n++; });
    return n;
  };

  /* Sau khi chốt việc: hỏi xếp vào lịch luôn không */
  SU.offer = async function (w) {
    const sl = (w.slots || []).find((x) => !x.placed);
    if (!sl) return;
    const ok = await UI.confirm({ title: '📅 Xếp vào lịch?', message: `<b>${U.esc(W().slotLabel(w, sl))}</b><br/>Ngày ${U.fmtDM(sl.start)}${sl.end > sl.start ? `–${U.fmtDM(sl.end)}` : ''}, ${W().slotTime(sl)}.<span class="note">Chưa xếp vào Lịch thì tới ngày nghệ sĩ sẽ không có mặt.</span>`, confirm: '📅 Xếp ngay', cancel: 'Để sau' });
    if (!ok) return;
    const n = SU.placeAll(w);
    if (n) UI.toast(`📅 Đã xếp vào Lịch: ${w.title}.`, 'ok');
  };

  /* Nhắc lịch sắp tới chưa xếp (Trưởng phòng Quản lý nghệ sĩ) */
  UI.EVENTS.schedReminder = function (ev, done) {
    const items = (ev.items || []).map((x) => { const w = W().byId(x.workId); const sl = w && w.status === 'active' && (w.slots || []).find((y) => y.id === x.slotId); return w && sl && !sl.placed && !sl.missed ? { w, sl } : null; }).filter(Boolean);
    if (!items.length) { done(); return; }
    const detail = `<div class="space-y-1.5" data-list></div>`;
    const m = G.NPC.dialog('dept', {
      closable: false,
      finalLabel: '📅 Xếp tất cả vào lịch',
      finalClass: 'btn-mint',
      extraButtons: [{ label: 'Để sau', cls: 'flex-1', onClick: () => { UI.toast('Nhớ xếp trước ngày làm việc nha, không là bị tính vắng mặt.', 'warn'); done(); } }],
      steps: [{ text: U.pick(D.NPC_TEXT.schedRemind), detail, expr: 'normal' }],
      onDone: (ok) => {
        if (ok) {
          let n = 0;
          items.forEach(({ w, sl }) => { if (!sl.placed && W().placeSlot(w, sl.id).ok) n++; });
          UI.toast(`📅 Đã xếp ${n} lịch vào app Lịch.`, 'ok');
          G.Office && G.Office.refresh();
        }
        done();
      },
    });
    const host = m.body.querySelector('[data-list]');
    if (host) {
      const draw = () => {
        host.innerHTML = '';
        items.filter(({ sl }) => !sl.placed).forEach(({ w, sl }) => host.appendChild(SU.slotRow(w, sl, draw)));
        if (!items.some(({ sl }) => !sl.placed)) host.innerHTML = '<p class="text-xs font-bold text-[#2F8F5B]">✓ Đã xếp xong hết rồi.</p>';
      };
      draw();
    }
  };

  /* Nhà sản xuất mời đi cine tour: chọn buổi tham gia */
  UI.EVENTS.cineTourInvite = function (ev, done, a) {
    const w = W().byId(ev.workId);
    const s = G.state;
    const stops = w && w.status === 'active' && w.tourStops ? w.tourStops.filter((x) => x.status === 'invited' && x.day >= s.day) : [];
    if (!stops.length) { done(); return; }
    const pick = new Set();
    const half = (day) => G.Schedule.bestSlots([a.id], 'cinetour', null, day, day, w.id).slots;
    const busy = (day) => G.Schedule.clashes(a.id, half(day), day, day, w.id).map((c) => `${c.title} ${c.time}`);
    const detail = `<div class="rounded-xl border-[3px] border-ink bg-white p-2">
      <p class="note text-[11px] font-bold text-ink/60">Chọn buổi sẽ tham gia. Buổi đã chọn mà không có mặt sẽ bị tính vắng mặt và lên báo; buổi không chọn thì không sao.</p>
      <div class="mt-2 space-y-1" data-stops></div>
      <div class="mt-2 flex gap-1.5"><button class="btn btn-sm flex-1" data-all>Chọn hết</button><button class="btn btn-sm flex-1" data-none>Bỏ chọn</button></div>
      <p class="mt-1 text-[11px] font-extrabold" data-count></p></div>`;
    const finish = (ids, place) => {
      const r = W().chooseTour(w, ids, place);
      UI.toast(r.n ? `✈️ Nhận ${r.n} buổi cine tour "${w.film}"${place ? `, đã xếp ${r.placed} buổi vào Lịch` : '. Nhớ xếp vào Lịch nhé'}.` : `Đã báo nhà sản xuất: ${A().name(a)} không đi cine tour lần này.`, 'ok');
      G.Office && G.Office.refresh();
      done();
    };
    const m = G.NPC.dialog('dept', {
      closable: false,
      finalLabel: '✓ Đi & xếp lịch',
      finalClass: 'btn-mint',
      extraButtons: [
        { label: 'Xếp sau', cls: 'flex-1', onClick: () => finish([...pick], false) },
        { label: 'Không đi', cls: 'flex-1 btn-rose', onClick: () => finish([], false) },
      ],
      steps: [{ text: U.pick(D.NPC_TEXT.tourInvite).replace(/\{film\}/g, U.esc(w.film)).replace(/\{name\}/g, `<b>${U.esc(A().name(a))}</b>`), detail, expr: 'joy' }],
      onDone: (ok) => finish(ok ? [...pick] : [], ok),
    });
    const host = m.body.querySelector('[data-stops]');
    if (!host) return;
    const count = m.body.querySelector('[data-count]');
    const draw = () => {
      host.innerHTML = '';
      stops.forEach((st) => {
        const clash = busy(st.day);
        const on = pick.has(st.id);
        const row = U.el(`<label class="flex cursor-pointer items-center gap-2 rounded-lg border-2 ${on ? 'border-ink bg-mint' : 'border-ink/30 bg-cream'} px-2 py-1">
          <input type="checkbox" class="h-4 w-4 shrink-0 accent-[#7C5CFF]" ${on ? 'checked' : ''} />
          <span class="min-w-0 flex-1"><span class="block text-[12px] font-extrabold">${U.esc(st.city)} · ${U.fmtDM(st.day)} (${U.weekday(st.day)}), ${G.Schedule.timeText(half(st.day))}</span>
          <span class="block text-[10px] font-bold text-ink/60">${U.esc(st.kind)}${clash.length ? ` · <span class="text-rose">trùng giờ với ${U.esc(clash.join(', '))}</span>` : ''}</span></span></label>`);
        row.querySelector('input').onchange = (e) => { if (e.target.checked) pick.add(st.id); else pick.delete(st.id); draw(); };
        host.appendChild(row);
      });
      count.textContent = pick.size ? `Đã chọn ${pick.size}/${stops.length} buổi.` : 'Chưa chọn buổi nào.';
    };
    m.body.querySelector('[data-all]').onclick = () => { stops.forEach((st) => pick.add(st.id)); draw(); };
    m.body.querySelector('[data-none]').onclick = () => { pick.clear(); draw(); };
    draw();
  };

  /* Báo vắng mặt vì chưa xếp lịch */
  UI.EVENTS.absent = function (ev, done, a) {
    const w = W().byId(ev.workId);
    const pend = w && w.status === 'active' ? (w.slots || []).filter((sl) => !sl.placed && !sl.missed) : [];
    const detail = `<div class="space-y-1 rounded-xl border-[3px] border-ink bg-white p-2 text-[12px] font-bold">${(ev.lines || []).map((l) => `<p>${U.esc(l)}</p>`).join('')}</div>`;
    G.NPC.dialog('dept', {
      closable: false,
      finalLabel: pend.length ? '📅 Xếp lịch ngay' : 'Em hiểu rồi',
      finalClass: pend.length ? 'btn-mint' : 'btn-peach',
      extraButtons: pend.length ? [{ label: 'Để sau', cls: 'flex-1', onClick: () => done() }] : [],
      steps: [{ text: U.pick(D.NPC_TEXT.absent), detail, expr: 'sad' }],
      onDone: (ok) => {
        if (ok && pend.length) { const n = SU.placeAll(w); UI.toast(`📅 Đã xếp ${n} lịch còn lại của "${w.film || w.title}".`, 'ok'); }
        done();
      },
    });
  };

  /* Bấm vào ngày trống trên Lịch: thêm lịch cho nghệ sĩ ngày đó */
  SU.dayModal = function (a, day, after, preset, slot) {
    const s = G.state, Sc = G.Schedule;
    const away = G.SlotUI.awayText(a, day);
    if (away) { UI.toast(`${away}: khóa lịch tới ${U.fmtDate(Sc.backDay(a.id))}.`, 'warn'); return; }
    const free = D.DAY_SLOTS.filter((i) => !Sc.isSchool(a, day, i) && !Sc.clashes(a.id, [i], day, day).length);
    const chosen = new Set(slot != null && (free.includes(slot) || slot === D.EVENING) ? [slot] : free);
    const pend = W().pending(a.id).filter(({ sl }) => sl.start <= day && sl.end >= day);
    const soon = W().pending(a.id).filter(({ sl }) => !pend.some((p) => p.sl === sl));
    const opt = (v, l) => `<option value="${v}">${U.esc(l)}</option>`;
    const body = U.el(`<div class="space-y-3">
      <div class="flex items-center gap-2"><span data-av></span><div><p class="text-sm font-extrabold">${U.esc(A().name(a))}</p><p class="text-[11px] font-bold text-ink/60">${U.weekday(day)}, ${U.fmtDate(day)}</p></div></div>
      <div><p class="field-label">Lịch trong ngày</p><div data-strip></div></div>
      ${pend.length ? '<div><p class="field-label">Lịch đã nhận rơi vào ngày này</p><div class="space-y-1.5" data-pend></div></div>' : ''}
      <form class="space-y-2 rounded-xl border-2 border-dashed border-ink/40 p-2" data-form novalidate>
        <p class="field-label">Thêm lịch tập / lớp học</p>
        <select class="field py-1.5" name="act" aria-label="Hoạt động">${D.ACTIVITY_KEYS.filter((k) => !D.ACTIVITIES[k].minor || (G.Height && G.Height.eligible(a))).map((k) => opt(k, D.ACTIVITIES[k].name)).join('')}<optgroup label="Lớp ngoại ngữ (2 tháng)">${D.LANG_CLASS_CHOICES.map((l) => opt('lang:' + l, 'Học ' + l.toLowerCase())).join('')}</optgroup></select>
        <div class="grid grid-cols-2 gap-2">
          <div><label class="field-label" for="dmStart">Từ ngày</label><input class="field px-2 py-1.5 text-xs" type="date" id="dmStart" name="start" min="${U.isoOf(s.day)}" value="${U.isoOf(day)}" /></div>
          <div><label class="field-label" for="dmEnd">Đến ngày</label><input class="field px-2 py-1.5 text-xs" type="date" id="dmEnd" name="end" min="${U.isoOf(day)}" value="${U.isoOf(day + 6)}" /></div>
        </div>
        <div class="flex flex-wrap gap-1">${[[0, '1 ngày'], [6, '1 tuần'], [13, '2 tuần'], [29, '1 tháng']].map(([n, l]) => `<button type="button" class="chip-select px-2 py-0.5 text-[11px]" data-len="${n}">${l}</button>`).join('')}</div>
        <p class="field-label">Tập vào buổi nào</p>
        <div data-slots></div>
        <p class="field-error hidden" data-err></p>
        <button class="btn btn-peach w-full" type="submit">＋ Thêm vào lịch</button>
      </form>
      ${soon.length ? `<details class="rounded-xl border-2 border-ink/30 bg-cream p-2"><summary class="cursor-pointer text-[11px] font-extrabold">📌 Lịch đã nhận khác chưa xếp (${soon.length})</summary><div class="mt-1.5 space-y-1.5" data-soon></div></details>` : ''}
    </div>`);
    const m = UI.modal({ title: '📅 Thêm lịch trình', body, sheet: true });
    const range = () => { const x = U.dayFromIso(body.querySelector('[name=start]').value) ?? day; return [x, body.querySelector('[name=act]').value.startsWith('lang:') ? x + 13 : Math.max(x, U.dayFromIso(body.querySelector('[name=end]').value) ?? x)]; };
    const drawSlots = () => { const [x, y] = range(), h = body.querySelector('[data-slots]'); h.innerHTML = ''; h.appendChild(G.SlotUI.picker({ people: [a], start: x, end: y, value: chosen })); };
    const drawStrip = () => { const h = body.querySelector('[data-strip]'); h.innerHTML = ''; h.appendChild(G.SlotUI.strip(a, day, (i, x) => {
      if (x && x.lock) { UI.toast(x.activity === 'live' ? 'Buổi này đã hẹn livestream.' : x.activity === 'school' ? 'Buổi này là giờ học ở trường.' : 'Buổi tối của người dưới 18 tuổi để tự học và nghỉ ngơi.'); return; }
      if (x && x.e && x.e.workId) { UI.toast(`${Sc.itemTitle(x.e)}, ${Sc.timeText(Sc.slotsOn(x.e, day, a))}.`); return; }
      chosen.clear(); chosen.add(i); drawSlots();
    })); };
    body.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 36, A().expression(a), 'rounded-md bg-cream shrink-0'));
    const refresh = () => { m.close(); if (after) after(); };
    const ph = body.querySelector('[data-pend]');
    if (ph) pend.forEach(({ w, sl }) => ph.appendChild(SU.slotRow(w, sl, refresh)));
    const sh = body.querySelector('[data-soon]');
    if (sh) soon.forEach(({ w, sl }) => sh.appendChild(SU.slotRow(w, sl, refresh)));
    const form = body.querySelector('[data-form]');
    const err = form.querySelector('[data-err]');
    if (preset && form.act.querySelector(`option[value="${preset}"]`)) form.act.value = preset;
    if (G.V4UI && (a.status === 'debuted' || a.publicized || (G.Height && G.Height.eligible(a)))) form.after(G.V4UI.daySpecial(a, day, (silent) => { m.close(); if (!silent && after) after(); }));
    form.querySelectorAll('[data-len]').forEach((b) => (b.onclick = () => { const st = U.dayFromIso(form.start.value) ?? day; form.end.value = U.isoOf(st + Number(b.dataset.len)); }));
    drawStrip(); drawSlots();
    ['start', 'end', 'act'].forEach((k) => form[k].addEventListener('change', drawSlots));
    form.querySelectorAll('[data-len]').forEach((b) => b.addEventListener('click', drawSlots));
    form.start.addEventListener('change', () => { if (form.end.value < form.start.value) form.end.value = form.start.value; form.end.min = form.start.value; });
    form.act.addEventListener('change', () => { form.end.disabled = form.act.value.startsWith('lang:'); });
    form.onsubmit = (e) => {
      e.preventDefault();
      const st = U.dayFromIso(form.start.value), en = U.dayFromIso(form.end.value);
      if (st === null || (en === null && !form.act.value.startsWith('lang:'))) { err.textContent = 'Chọn đủ ngày bắt đầu và kết thúc.'; err.classList.remove('hidden'); return; }
      const v = form.act.value;
      if (!chosen.size) { err.textContent = 'Chọn ít nhất một buổi.'; err.classList.remove('hidden'); return; }
      const r = v.startsWith('lang:') ? Sc.addLang(a.id, v.slice(5), st, [...chosen]) : Sc.add(a.id, v, st, en, [...chosen]);
      if (!r.ok) { err.textContent = r.msg; err.classList.remove('hidden'); return; }
      UI.toast('✅ ' + r.msg, 'ok');
      refresh();
    };
  };
})();
