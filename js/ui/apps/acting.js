/* Ứng dụng Diễn xuất: bảng tuyển vai (cameo, phim truyền hình, điện ảnh), thử vai 1 ngày, phim đang quay */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;
  const Ph = G.Phone;
  const Apps = (G.Apps = G.Apps || {});

  const TYPE_BG = { cameo: 'bg-sky2', drama: 'bg-lav', film: 'bg-butter' };

  function lengthText(c) {
    if (c.type === 'drama') return `${c.episodes} tập · quay ${c.days} ngày`;
    if (c.type === 'film') return `Quay ${U.duration(c.days)} · hậu kỳ 3–12 tháng · cine tour ${c.tour} ngày`;
    return 'Quay 1 ngày';
  }
  const estChance = (a, c) => U.clamp((D.HARD ? D.HARD.auditionBase : 0.3) + (a.stats.acting - c.req) / 45 + a.reputation / 250 + a.stats.visual / 500 + (a.career === 'actor' ? 0.1 : a.career === 'all' ? 0.04 : 0) + (a.talents.includes('method') ? 0.08 : 0), 0.05, 0.93);

  function pickActor(c) {
    const s = G.state;
    const body = document.createElement('div');
    const m = UI.modal({ title: `🎭 Thử vai "${U.esc(c.title)}"`, body });
    body.innerHTML = `<p class="mb-2 text-xs font-semibold text-ink/70">Buổi thử vai mất 1 ngày, có thể đỗ hoặc trượt. Một người được thử nhiều vai, đỗ rồi vẫn có quyền từ chối.</p>${(() => { const n = G.Works.castingNeed && G.Works.castingNeed(c); return n ? `<p class="mb-2 rounded-lg border-2 border-ink/40 bg-cream px-2 py-1 text-[11px] font-bold">📋 Đoàn phim chỉ gọi người có: ${G.Fans.fmt(n.fans)} fan · danh tiếng ${n.rep} · diễn xuất ${n.acting} trở lên</p>` : ''; })()}<div class="space-y-1.5" data-l></div>`;
    const l = body.querySelector('[data-l]');
    s.artists.forEach((a) => {
      const chk = G.Works.canAudition(a, c);
      const p = Math.round(estChance(a, c) * 100);
      const b = U.el(`<button class="px-card-flat flex w-full items-center gap-2 p-1.5 text-left ${chk.ok ? 'bg-white' : 'bg-[#F3EEE9]'}" ${chk.ok ? '' : 'aria-disabled="true"'}>
        <span data-av></span><span class="min-w-0 flex-1"><span class="block truncate text-xs font-extrabold">${U.esc(A().name(a))} <span class="font-bold text-ink/50">· ${A().age(a)} tuổi · Diễn ${a.stats.acting}</span></span>
        <span class="block text-[10px] font-bold ${chk.ok ? 'text-[#2F8F5B]' : 'text-rose'}">${chk.ok ? `Khả năng đỗ ~${p}%` : U.esc(chk.why)}</span></span></button>`);
      b.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 30, A().expression(a), 'rounded bg-cream shrink-0'));
      b.onclick = () => {
        if (!chk.ok) return UI.toast(chk.why, 'warn');
        const r = G.Works.audition(a, c);
        UI.toast((r.ok ? '🎭 ' : '') + r.msg, r.ok ? 'ok' : 'warn');
        if (r.ok) { m.close(); Ph.refresh(); G.Office.refresh(); }
      };
      l.appendChild(b);
    });
  }

  Ph.register('acting', {
    label: 'Diễn xuất', icon: 'acting', bg: 'bg-[#E8E2F5]', title: 'Diễn xuất', render(el) {
      const s = G.state;
      G.Works.refreshCastings();
      const mine = s.works.filter((w) => (w.kind === 'audition' || w.kind === 'acting') && w.status === 'active');
      el.innerHTML = `
        <p class="mx-3 mt-3 text-[11px] font-bold text-ink/60">Diễn viên nhí (dưới 18) và diễn viên trưởng thành (từ 18) có vai riêng. Phim truyền hình: 12 tập = 1 tháng quay. Điện ảnh: 3 tháng đến 3 năm, kèm cine tour sau khi ra rạp. Nhận vai xong phải <b>xếp lịch quay vào app Lịch</b>, vắng ${D.FILM_ABSENT_LIMIT} buổi là bị thay vai. Đóng máy xong phim vào <b>hậu kỳ</b> rồi mới lên sóng, có <b>họp báo</b> trước ngày phát sóng. <b class="text-rose">Nhận nhiều phim cùng lúc sẽ dính chỉ trích "chạy show".</b></p>
        ${mine.length ? `<h4 class="section-title mx-3 mb-1 mt-3">Đang thực hiện</h4><div class="mx-3 space-y-1">${mine.map((w) => {
          const a = A().byId(w.artistIds[0]);
          return `<div class="rounded-lg border-2 border-ink/70 bg-white px-2 py-1 text-[11px] font-bold"><p class="truncate">${w.kind === 'audition' ? '◎' : '🎬'} ${U.esc(w.title)}</p><p class="text-[10px] text-ink/60">${a ? U.esc(A().name(a)) : ''} · ${w.kind === 'audition' ? `Thử vai ngày ${U.fmtDM(w.start)}` : (w.phase || 'filming') === 'filming' ? (w.start > s.day ? `Khởi quay ${U.fmtDM(w.start)}` : `Đang quay tới ${U.fmtDM(w.filmEnd ?? w.end)}`) + ((w.slots || []).some((x) => !x.placed && !x.missed) ? ' · <span class="text-rose">⏳ Chưa xếp lịch quay</span>' : '') + (w.absent ? ` · vắng ${w.absent} buổi` : '') : w.phase === 'post' ? `Đang hậu kỳ · ${w.actType === 'film' ? 'ra rạp' : 'lên sóng'} ${U.fmtDM(w.releaseDay)}${w.pressDay ? ` · họp báo ${U.fmtDM(w.pressDay)}` : ''}` : `Cine tour tới ${U.fmtDM(w.end)}`}</p></div>`;
        }).join('')}</div>` : ''}
        <div class="mx-3 mt-3 flex items-center justify-between"><h4 class="section-title">Bảng tuyển vai</h4><span class="text-[10px] font-bold text-ink/50">Cập nhật mỗi tuần</span></div>
        <div class="space-y-2 px-3 pb-3 pt-1" data-list></div>`;
      const list = el.querySelector('[data-list]');
      s.castings.filter((c) => !c.taken && c.deadline > s.day).forEach((c) => {
        const t = D.ACTING_TYPES[c.type];
        const card = U.el(`<div class="px-card-flat bg-white p-2">
          <div class="flex items-start justify-between gap-2"><div class="min-w-0"><p class="truncate text-xs font-extrabold">"${U.esc(c.title)}"</p>
            <p class="text-[10px] font-bold text-ink/60">${U.esc(t.name)} · ${U.esc(c.genre)}</p></div><span class="chip ${TYPE_BG[c.type]} shrink-0">${U.esc(c.role)}</span></div>
          <div class="mt-1 flex flex-wrap gap-1 text-[10px]">
            <span class="chip bg-cream">${c.child ? '👶 Diễn viên nhí <18' : '🧑 Từ 18 tuổi'}</span>${c.gender ? `<span class="chip bg-cream">${c.gender}</span>` : ''}
            <span class="chip bg-cream">Diễn xuất ~${c.req}</span><span class="chip bg-butter">💰 ${U.moneyShort(c.pay)}</span></div>
          <p class="mt-1 text-[10px] font-bold text-ink/60">${lengthText(c)} · Hạn thử vai ${U.fmtDM(c.deadline)}${c.shootStart ? ` · Khởi quay ${U.fmtDM(c.shootStart)}` : ''}</p>
          <button class="btn btn-sm btn-lav mt-1.5 w-full">Gửi nghệ sĩ đi thử vai</button></div>`);
        card.querySelector('button').onclick = () => pickActor(c);
        list.appendChild(card);
      });
      if (!list.children.length) list.innerHTML = '<p class="text-xs font-semibold text-ink/60">Tuần này chưa có vai mới.</p>';
    },
  });
})();
/* Thứ tự ứng dụng trên màn hình chính điện thoại */
G.Phone.ORDER = ['recruit', 'estate', 'dorm', 'pho', 'press', 'group', 'studio', 'stage', 'acting', 'fandom'];
