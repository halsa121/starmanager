/* Bảng "Lên lịch nghệ sĩ" trên màn hình chính */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;

  const DURATIONS = [[1, '1 ngày'], [3, '3 ngày'], [7, '1 tuần'], [14, '2 tuần'], [30, '1 tháng']];

  G.SchedulePanel = {
    open(preselectId) {
      const s = G.state;
      const hour = Math.floor(s.minute / 60);
      const st = {
        artists: new Set(preselectId ? [preselectId] : s.artists.filter(G.Artists.available).length === 1 ? [s.artists.find(G.Artists.available).id] : []),
        activity: null,
        duration: 7,
        startOffset: hour >= 16 ? 1 : 0,
        group: 'all', // lọc danh sách khi công ty đông người
      };
      const body = document.createElement('div');
      const m = UI.modal({ title: '📅 Lên lịch nghệ sĩ', body, sheet: true, onClose: () => G.Office.refresh() });

      const render = () => {
        const startDay = s.day + st.startOffset;
        const endDay = startDay + st.duration - 1;
        const chosen = s.artists.filter((a) => st.artists.has(a.id));
        const Fc = G.Facility;
        const many = s.artists.length > 8;
        const people = st.group === 'artist' ? Fc.artists() : st.group === 'trainee' ? Fc.trainees() : s.artists;
        const idle = Fc.unplanned(startDay);
        const old = body.querySelector('#spArtists');
        const keep = old ? old.scrollTop : 0;
        body.innerHTML = `
          <div class="cols2 sched-cols space-y-4 pb-2">
            ${idle.length > 1 ? `<button class="btn btn-mint span2 w-full" id="spAuto">⚡ Tự xếp tuần tập cho ${idle.length} người trống lịch</button>` : ''}
            <section>
              <h3 class="section-title mb-2">1. Chọn nghệ sĩ</h3>
              ${many ? `<div class="mb-2 flex gap-1.5" role="group" aria-label="Lọc danh sách">${[['all', 'Tất cả', s.artists.length], ['artist', 'Nghệ sĩ', Fc.artists().length], ['trainee', 'Thực tập sinh', Fc.trainees().length]].map(([k, l, n]) => `<button class="chip-select flex-1 whitespace-nowrap px-1 py-1 text-[11px]" data-group="${k}" aria-pressed="${st.group === k}">${l} ${n}</button>`).join('')}</div>` : ''}
              <div class="flex flex-wrap gap-2 ${many ? 'max-h-[232px] overflow-y-auto p-0.5' : ''}" id="spArtists"></div>
            </section>
            <div class="side space-y-4">
            <section>
              <h3 class="section-title mb-2">2. Chọn hoạt động</h3>
              <div class="grid grid-cols-2 gap-2" id="spActs"></div>
            </section>
            <section>
              <h3 class="section-title mb-2">3. Thời gian</h3>
              <div class="flex flex-wrap gap-2">
                <button class="chip-select" data-start="0" aria-pressed="${st.startOffset === 0}" ${hour >= D.WORK_END ? 'disabled' : ''}>Từ hôm nay</button>
                <button class="chip-select" data-start="1" aria-pressed="${st.startOffset === 1}">Từ ngày mai</button>
              </div>
              <div class="mt-2 flex flex-wrap gap-2">
                ${DURATIONS.map(([d, l]) => `<button class="chip-select" data-dur="${d}" aria-pressed="${st.duration === d}">${l}</button>`).join('')}
              </div>
              <p class="mt-2 text-xs font-bold text-ink/70">🗓️ ${U.fmtDate(startDay)} → ${U.fmtDate(endDay)} (${st.duration} ngày)</p>
              ${chosen.length && st.activity && D.ACTIVITIES[st.activity].fee ? `<p class="mt-1 text-xs font-bold text-ink/70">💸 Phí đào tạo ước tính: ${U.money(D.ACTIVITIES[st.activity].fee * D.SESSION_HOURS.length * chosen.length * st.duration)} <span class="note">Mỗi ngày có ${D.SESSION_HOURS.length} buổi tập. Chưa có huấn luyện viên thì vẫn tốn tiền điện nước, phòng và dụng cụ.</span></p>` : ''}
            </section>
            <button class="btn btn-peach w-full py-3" id="spSubmit" ${chosen.length && st.activity ? '' : 'disabled'}>
              ${chosen.length && st.activity ? `Xếp lịch cho ${chosen.length} người` : 'Chọn nghệ sĩ và hoạt động'}
            </button>
            </div>
            <section>
              <div class="mb-2 flex items-center justify-between">
                <h3 class="section-title">Lịch sắp tới</h3>
                <button class="btn btn-sm btn-lav" id="spCalendar">Xem dòng thời gian</button>
              </div>
              <div class="space-y-2" id="spCurrent"></div>
            </section>
          </div>`;

        // Nghệ sĩ
        const wrap = body.querySelector('#spArtists');
        people.forEach((a) => {
          const ok = G.Artists.available(a);
          const sel = st.artists.has(a.id);
          const b = U.el(`<button class="chip-select flex items-center gap-2 pr-3" aria-pressed="${sel}" ${ok ? '' : 'disabled'}>
            <span data-av></span>
            <span class="text-left">
              <span class="block text-xs font-extrabold">${U.esc(G.Artists.name(a))}</span>
              ${G.Career.short(a) ? `<span class="block text-[10px] font-bold">${U.esc(G.Career.short(a))}</span>` : ''}
              <span class="block text-[10px] font-bold ${a.stats.stamina <= 20 ? 'text-rose' : 'text-ink/60'}">${ok ? `Thể lực ${a.stats.stamina}` : U.esc(UI.activityLabel(a))}</span>
            </span>
          </button>`);
          if (!ok) b.classList.add('opacity-50');
          b.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 32, G.Artists.expression(a), 'rounded bg-cream'));
          b.onclick = () => { sel ? st.artists.delete(a.id) : st.artists.add(a.id); render(); };
          wrap.appendChild(b);
        });
        if (!people.length) wrap.innerHTML = `<p class="text-xs font-semibold text-ink/60">Công ty chưa có ${st.group === 'trainee' ? 'thực tập sinh' : 'nghệ sĩ'} nào.</p>`;
        wrap.scrollTop = keep;

        // Hoạt động
        const acts = body.querySelector('#spActs');
        D.ACTIVITY_KEYS.forEach((k) => {
          const act = D.ACTIVITIES[k];
          if (act.minor && chosen.length && !chosen.some((a) => G.Height && G.Height.eligible(a))) return; // tăng chiều cao: chỉ dưới 18 tuổi
          const talentMatch = act.stat && chosen.some((a) => a.talents.some((t) => D.TALENTS[t].stats.includes(act.stat)));
          const effect = act.restore ? `+${act.restore} thể lực/buổi · miễn phí` : !D.STATS[act.stat] ? `Tăng chiều cao (dưới 18 tuổi) · -${act.drain} thể lực · ${U.moneyShort(act.fee || 0)}/buổi` : `+${D.STATS[act.stat].name} · -${act.drain} thể lực · ${U.moneyShort(act.fee)}/buổi`;
          const practice = act.room && Fc.isPractice(act.room);
          const free = practice ? Fc.freeRange(act.room, startDay, endDay) : 0;
          const seat = practice ? ` · <span class="${free ? '' : 'text-rose'}">${free ? `còn ${free}/${Fc.cap(act.room)} chỗ` : 'có ngày kín chỗ'}</span>` : '';
          const b = U.el(`<button class="chip-select flex items-start gap-2 p-2 text-left" style="${st.activity === k ? '' : `background:${act.color}`}" aria-pressed="${st.activity === k}">
            <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-2 border-ink bg-white text-sm font-black">${act.icon}</span>
            <span class="min-w-0">
              <span class="block text-xs font-extrabold">${act.name}</span>
              <span class="block text-[10px] font-bold text-ink/70">${effect}</span>
              <span class="block text-[10px] font-bold text-ink/50">${act.room && D.ROOMS[act.room] ? D.ROOMS[act.room].name : 'Ngoài công ty'}${seat}${talentMatch ? ' · <span class="text-[#7C5CFF]">✦ hợp tài năng</span>' : ''}</span>
            </span>
          </button>`);
          b.onclick = () => { st.activity = k; render(); };
          acts.appendChild(b);
        });

        body.querySelectorAll('[data-group]').forEach((b) => (b.onclick = () => { st.group = b.dataset.group; render(); body.querySelector('#spArtists').scrollTop = 0; }));
        const auto = body.querySelector('#spAuto');
        if (auto) auto.onclick = () => {
          const r = Fc.autoPlan(startDay);
          UI.toast(`✅ Đã xếp lịch cho ${r.total} người: ${[r.trained && `${r.trained} người tập môn yếu nhất 5 ngày rồi nghỉ 2 ngày`, r.rested && `${r.rested} người nghỉ ngơi`].filter(Boolean).join(', ')}.`, 'ok');
          G.Office.refresh();
          render();
        };
        body.querySelectorAll('[data-start]').forEach((b) => (b.onclick = () => { st.startOffset = Number(b.dataset.start); render(); }));
        body.querySelectorAll('[data-dur]').forEach((b) => (b.onclick = () => { st.duration = Number(b.dataset.dur); render(); }));
        body.querySelector('#spCalendar').onclick = () => { m.close(); G.Phone.open('calendar'); };

        body.querySelector('#spSubmit').onclick = () => {
          const msgs = [];
          let okCount = 0;
          chosen.forEach((a) => {
            const r = G.Schedule.add(a.id, st.activity, startDay, endDay);
            if (r.ok) okCount++;
            if (!r.ok || r.partial) msgs.push(r.msg);
          });
          if (okCount) UI.toast(`✅ Đã xếp ${D.ACTIVITIES[st.activity].name.toLowerCase()} cho ${okCount} người (${U.fmtDM(startDay)}–${U.fmtDM(endDay)}).`, 'ok');
          if (msgs.length > 2) UI.toast(`${msgs.length} người chưa xếp đủ ngày vì phòng kín chỗ. Sếp đổi môn hoặc đổi ngày cho họ nhé.`, 'warn');
          else msgs.forEach((x) => UI.toast(x, 'warn'));
          st.artists.clear(); st.activity = null;
          G.Office.refresh();
          render();
        };

        // Lịch hiện có
        const cur = body.querySelector('#spCurrent');
        let any = false;
        s.artists.forEach((a) => {
          const list = G.Schedule.forArtist(a.id).filter((e) => e.end >= s.day);
          if (a.hospital) list.unshift({ fake: true, label: '🏥 Nằm viện', start: a.hospital.start, end: a.hospital.until - 1 });
          if (a.recovery) list.unshift({ fake: true, label: a.recovery.ban ? '⚠️ Tạm ngừng' : '🩹 Hồi phục', start: a.recovery.start, end: a.recovery.until - 1 });
          if (!list.length) return;
          any = true;
          const box = U.el(`<div class="px-card-flat bg-white p-2"><p class="mb-1 text-xs font-extrabold">${U.esc(G.Artists.name(a))}</p><div class="space-y-1"></div></div>`);
          const inner = box.querySelector('div');
          list.forEach((e) => {
            const act = e.fake ? null : D.ACTIVITIES[e.activity];
            const row = U.el(`<div class="flex items-center gap-2 rounded-md border-2 border-ink px-2 py-1 text-[11px] font-bold" style="background:${act ? act.color : '#FFE6E8'}">
              <span class="flex-1">${e.fake ? e.label : act.name} · ${U.fmtDM(e.start)} → ${U.fmtDM(e.end)}</span>
              ${e.fake ? '' : '<button class="btn btn-sm px-1.5 py-0" data-cancel>Hủy</button>'}
            </div>`);
            const c = row.querySelector('[data-cancel]');
            if (c) c.onclick = () => { G.Schedule.cancel(e.id); UI.toast('Đã hủy lịch.'); G.Office.refresh(); render(); };
            inner.appendChild(row);
          });
          cur.appendChild(box);
        });
        if (!any) cur.innerHTML = '<p class="rounded-lg border-2 border-dashed border-ink/30 p-3 text-center text-xs font-semibold text-ink/60">Chưa có lịch nào.<span class="note">Chọn nghệ sĩ và hoạt động ở trên để bắt đầu.</span></p>';
      };
      render();
    },
  };
})();
