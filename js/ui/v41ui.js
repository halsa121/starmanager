/* V4.1 giao diện: banner ngày đầu lịch trình, bảng xếp hạng tuần show sống còn, nhóm dự án T11 */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const F = () => G.Fans;
  const A = () => G.Artists;
  const PG = () => G.ProjectGroup;

  /* ---------- Banner thông báo (tự ẩn sau vài giây) ---------- */
  UI.banner = function (text, a) {
    let host = document.getElementById('dayBanners');
    if (!host) {
      host = U.el('<div id="dayBanners" class="pointer-events-none fixed inset-x-0 top-14 z-[65] flex flex-col items-center gap-2 px-3" aria-live="polite"></div>');
      document.body.appendChild(host);
    }
    const b = U.el(`<div class="day-banner" role="status"><span data-av></span><span class="min-w-0 flex-1"><span class="block text-[10px] font-extrabold uppercase tracking-wide text-ink/50">Lịch trình hôm nay</span><span class="block text-xs font-extrabold leading-snug">${U.esc(text)}</span></span></div>`);
    const av = b.querySelector('[data-av]');
    if (a && a.appearance) av.replaceWith(UI.avatar(a.appearance, 36, A().expression ? A().expression(a) : 'happy', 'rounded-lg bg-cream shrink-0'));
    else av.remove();
    host.appendChild(b);
    while (host.children.length > 2) host.firstElementChild.remove();
    let gone = false;
    function hide() { if (gone) return; gone = true; b.classList.add('out'); setTimeout(() => b.remove(), 300); }
    setTimeout(hide, 4800);
  };

  /* ---------- Nhãn hoạt động: nhóm dự án & vòng thi ---------- */
  const label = UI.activityLabel;
  UI.activityLabel = function (a) {
    if (PG() && PG().away(a)) return PG().tag(a);
    const sv = G.Broadcast && G.Broadcast.survivalOf && G.Broadcast.survivalOf(a);
    const e = G.Schedule.on(a.id, G.state.day);
    if (sv && e && e.activity === 'survival' && !a.hospital && !a.recovery) return `${sv.st.round}: ${sv.st.activity}`;
    return label(a);
  };

  /* Dòng trạng thái show sống còn (hồ sơ, lịch) */
  UI.survivalLine = function (a) {
    const sv = G.Broadcast && G.Broadcast.survivalOf && G.Broadcast.survivalOf(a);
    if (!sv) return '';
    const { w, x, st } = sv;
    if (x.out) return `<span class="block font-extrabold">⚔️ "${U.esc(w.show)}"</span><span class="block">Dừng chân ở ${U.esc(x.outRound || `tuần ${x.outWeek}`)} với hạng ${x.rank}</span>`;
    return `<span class="block font-extrabold">⚔️ "${U.esc(w.show)}" · ${U.esc(st.round)}${st.roundNo ? ` (vòng ${st.roundNo}/${st.rounds})` : ''}</span>
      <span class="block">🎬 Đang làm gì: ${U.esc(st.activity)}</span>
      <span class="block">📊 Hạng tạm thời: ${st.rank ? `<b>${st.rank}</b>/${st.field}` : 'chưa công bố'}</span>`;
  };
  UI.projectGroupLine = function (a) {
    const pg = PG() && PG().of(a);
    if (!a.projectGroup) return '';
    if (!pg) return a.projectGroup.until > G.state.day ? `⭐ Thành viên nhóm dự án "${U.esc(a.projectGroup.show)}" tới ${U.fmtDate(a.projectGroup.until)}` : '';
    const albums = pg.albumIds.map((id) => G.Works.byId(id)).filter(Boolean);
    return `<span class="block font-extrabold">⭐ ${U.esc(PG().tag(a))}</span>
      <span class="block">Nhóm ${U.esc(pg.name)} · hạng ${a.projectGroup.rank || '?'} chung cuộc · ${F().fmt(pg.fans)} fan nhóm</span>
      <span class="block">Trở về công ty ngày ${U.fmtDate(pg.until)}${albums.length ? ` · ${albums.map((w) => `💿 ${U.esc(w.name)}`).join(', ')}` : ''}</span>`;
  };

  /* ---------- Sự kiện: bảng xếp hạng tuần ---------- */
  UI.EVENTS.survivalRank = function (ev, done) {
    const w = G.Works.byId(ev.workId);
    if (!w) { done(); return; }
    const rows = ev.rows.map((r) => {
      const a = A().byId(r.id) || G.Company.group(r.id);
      const mv = r.prev ? (r.rank < r.prev ? `<span class="text-[#2F8F5B]">▲${r.prev - r.rank}</span>` : r.rank > r.prev ? `<span class="text-rose">▼${r.rank - r.prev}</span>` : '<span class="text-ink/50">–</span>') : '<span class="text-ink/50">mới</span>';
      return `<li class="flex items-center gap-2 rounded-lg border-2 border-ink/70 ${r.out ? 'bg-[#FFE6E8]' : 'bg-white'} px-2 py-1 text-xs font-bold" data-id="${r.id}">
        <span data-av></span><span class="min-w-0 flex-1 truncate">${U.esc(r.name)}</span>
        <span class="font-extrabold">Hạng ${r.rank}/${ev.field}</span> ${mv}
        ${r.out ? '<span class="chip bg-[#FFD9DC]">Dừng chân</span>' : ev.cut ? '<span class="chip bg-mint">Đi tiếp</span>' : ''}</li>`;
    }).join('');
    const next = G.Broadcast.roundAt(w.type, w.week);
    const body = U.el(`<div>
      <p class="text-sm font-extrabold">"${U.esc(w.show)}" · Tuần ${ev.week}</p>
      <p class="mb-2 text-[11px] font-bold text-ink/60">${U.esc(ev.round)}${ev.cut ? ` · Vòng loại trừ: chỉ ${ev.cut} người đi tiếp` : ''}</p>
      <ul class="space-y-1">${rows}</ul>
      ${w.status === 'active' ? `<p class="mt-2 text-[11px] font-bold text-ink/60">Tuần sau: ${U.esc(next.r.name)}</p>` : ''}
      <button class="btn btn-peach mt-3 w-full" data-close>Xem tiếp</button></div>`);
    body.querySelectorAll('li[data-id]').forEach((li) => {
      const e = A().byId(li.dataset.id);
      const slot = li.querySelector('[data-av]');
      if (e) slot.replaceWith(UI.avatar(e.appearance, 28, A().expression(e), 'rounded-md bg-cream shrink-0')); else slot.remove();
    });
    UI.modal({ title: '⚔️ Công bố thứ hạng', body, headClass: 'bg-[#FFE0E0]', onClose: done });
  };

  /* ---------- Sự kiện: nhóm dự án ra mắt ---------- */
  UI.EVENTS.pgDebut = function (ev, done) {
    const pg = PG().byId(ev.id);
    if (!pg) { done(); return; }
    const body = U.el(`<div>
      <p class="text-sm font-extrabold">Chào mừng ${U.esc(pg.name)}!</p>
      <p class="mb-2 text-[11px] font-bold text-ink/60">Nhóm dự án gồm Top 11 của "${U.esc(pg.show)}" · Ra mắt ${U.fmtDate(pg.debutDay)} · Tan rã ${U.fmtDate(pg.until)}</p>
      <ol class="grid grid-cols-2 gap-1">${pg.lineup.map((l) => `<li class="flex items-center gap-1 rounded-lg border-2 ${l.mine ? 'border-ink bg-butter' : 'border-ink/40 bg-white'} px-1.5 py-1 text-[11px] font-bold" ${l.mine ? `data-id="${l.id}"` : ''}><span class="w-5 text-center font-extrabold">${l.rank}</span>${l.mine ? '<span data-av></span>' : ''}<span class="min-w-0 truncate">${U.esc(l.name)}</span></li>`).join('')}</ol>
      <ul class="mt-2 space-y-1 text-[11px] font-bold text-ink/70">
        <li>⭐ Thành viên của công ty sẽ vắng mặt 6 tháng: không xếp lịch, không vào phòng tập.</li>
        <li>💗 Mỗi tuần: fan, danh tiếng và độ gắn bó fandom tăng đều.</li>
        <li>💿 Nhóm sẽ phát hành ${pg.plan.length} album/EP, công ty được chia doanh thu.</li>
        <li>🏆 Nhóm và album được xét đề cử Tân binh, Nhóm nhạc xuất sắc, Album/Bài hát của năm.</li>
      </ul>
      <button class="btn btn-peach mt-3 w-full" data-close>Chúc mừng!</button></div>`);
    body.querySelectorAll('li[data-id]').forEach((li) => { const a = A().byId(li.dataset.id); const slot = li.querySelector('[data-av]'); if (a && slot) slot.replaceWith(UI.avatar(a.appearance, 22, 'happy', 'rounded bg-cream shrink-0')); });
    UI.modal({ title: `🌟 Nhóm dự án ${pg.name} ra mắt`, body, headClass: 'bg-butter', onClose: done });
  };

  /* ---------- Sự kiện: tan rã & trở về ---------- */
  UI.EVENTS.pgFarewell = function (ev, done) {
    const pg = PG().byId(ev.id);
    if (!pg) { done(); return; }
    const albums = pg.albumIds.map((id) => G.Works.byId(id)).filter(Boolean);
    const back = (ev.back || []).map((id) => A().byId(id)).filter(Boolean);
    const trophies = back.flatMap((a) => (a.trophies || []).filter((t) => t.y >= U.dateParts(pg.debutDay).y));
    const body = U.el(`<div>
      <p class="text-sm font-extrabold">${U.esc(pg.name)} khép lại 6 tháng hoạt động</p>
      <p class="mb-2 text-[11px] font-bold text-ink/60">Concert chia tay kín chỗ, fan hát theo từ đầu tới cuối.</p>
      <ul class="space-y-1">
        <li class="rounded-lg border-2 border-ink/70 bg-white px-2 py-1 text-xs font-bold">💗 Fan của nhóm: ${F().fmt(pg.fans)}</li>
        ${albums.map((w) => `<li class="rounded-lg border-2 border-ink/70 bg-white px-2 py-1 text-xs font-bold">💿 ${U.esc(w.title)} · hạng cao nhất ${w.sales ? w.sales.peak : '?'}</li>`).join('')}
        ${trophies.map((t) => `<li class="rounded-lg border-2 border-ink/70 bg-butter px-2 py-1 text-xs font-bold">🏆 ${t.y} · ${U.esc(t.award)}: ${U.esc(t.cat)}</li>`).join('')}
      </ul>
      <p class="mt-2 text-xs font-extrabold">Trở về công ty:</p>
      <div class="mt-1 flex flex-wrap gap-2" data-back></div>
      <p class="mt-2 text-[11px] font-bold text-ink/60">Fan, danh tiếng, nhật ký và giải thưởng đều được giữ nguyên. Ra mắt sau này sẽ được chú ý rất lớn.</p>
      <button class="btn btn-peach mt-3 w-full" data-close>Chào mừng về nhà!</button></div>`);
    const host = body.querySelector('[data-back]');
    back.forEach((a) => {
      const c = U.el(`<span class="flex items-center gap-1 rounded-lg border-2 border-ink bg-white px-1.5 py-1 text-[11px] font-bold"><span data-av></span>${U.esc(A().name(a))} · ${F().fmt(a.fans)} fan</span>`);
      c.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 24, 'happy', 'rounded bg-cream'));
      host.appendChild(c);
    });
    UI.modal({ title: '💐 Tạm biệt nhóm dự án', body, headClass: 'bg-lav', onClose: done });
  };
})();
