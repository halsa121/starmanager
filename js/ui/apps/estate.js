/* Ứng dụng Bất động sản (10 cấp có điều kiện, thuê hoặc mua đứt) và Ký túc xá (xếp phòng) */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;
  const Co = () => G.Company;
  const Ph = G.Phone;

  const seats = (o) => `${o.capacity} nghệ sĩ · ${o.trainees} thực tập sinh`;
  const roomsOf = (o) => (o.sets > 1 ? `mỗi loại ${o.sets} phòng tập` : 'mỗi loại 1 phòng tập');
  const thumb = (cls) => `<canvas class="pixelated shrink-0 rounded-md border-2 border-ink ${cls}" aria-hidden="true"></canvas>`;

  async function moveTo(o, mode) {
    const owned = Co().owns(o.level);
    const chk = G.Facility.canMove(o.level);
    if (!chk.ok) return UI.toast(chk.msg, 'warn');
    const cost = o.rent * D.MOVE_FEE_MONTHS;
    const ok = await UI.confirm({ title: mode === 'buy' ? `${o.buyName}?` : `Chuyển tới ${o.name}?`, message: mode === 'buy' ? `Thanh toán <b>${U.money(o.price)}</b> một lần. Từ nay không phải trả tiền thuê ở đây.` : owned ? 'Nơi này đã thuộc sở hữu của công ty, chuyển về miễn phí.' : `Đặt cọc <b>${U.money(cost)}</b>, sau đó trả <b>${U.money(o.rent)}</b> cuối mỗi tháng.`, confirm: mode === 'buy' ? 'Mua đứt' : 'Chuyển tới' });
    if (!ok) return;
    const r = Co().move(o.level, mode);
    UI.toast((r.ok ? '🏢 ' : '') + r.msg, r.ok ? 'ok' : 'warn');
    G.Office.refresh(); Ph.refresh();
  }
  /* Nút thuê / mua / chuyển về của một trụ sở */
  function actions(host, o, short) {
    const here = o.level === G.state.officeLevel, owned = Co().owns(o.level);
    const ok = here || G.Facility.canMove(o.level).ok;
    const add = (label, cls, mode) => { const b = U.el(`<button class="btn btn-sm flex-1 ${ok ? cls : ''}" ${ok ? '' : 'aria-disabled="true"'}>${label}</button>`); b.onclick = () => moveTo(o, mode); host.appendChild(b); };
    if (!here) add(owned ? 'Chuyển về' : short ? 'Thuê' : `Thuê · cọc ${U.moneyShort(o.rent * D.MOVE_FEE_MONTHS)}`, 'btn-sky', 'rent');
    if (!owned) add(short ? 'Mua đứt' : `Mua đứt · ${U.moneyShort(o.price)}`, 'btn-butter', 'buy');
  }

  Ph.register('estate', {
    label: 'Bất động sản', icon: 'estate', bg: 'bg-mint', title: 'Bất động sản', render(el) {
      const s = G.state, Fc = G.Facility;
      const cur = G.office();
      const next = D.OFFICES.find((o) => o.level === Math.max(s.peakLevel || 1, cur.level) + 1);
      el.innerHTML = `
        <div class="mx-3 mt-3 px-card bg-white p-3">
          <div class="flex gap-3">${thumb('h-[88px] w-[100px]')}
            <div class="min-w-0"><p class="text-[11px] font-bold text-ink/60">Trụ sở hiện tại · Cấp ${cur.level}/${D.OFFICE_MAX}</p>
              <p class="text-[15px] font-extrabold leading-tight">${U.esc(cur.name)}</p>
              <p class="mt-1 text-[11px] font-bold">🎤 Nghệ sĩ ${Fc.artists().length}/${cur.capacity}</p>
              <p class="text-[11px] font-bold">🌱 Thực tập sinh ${Fc.trainees().length}/${cur.trainees}</p>
              <p class="text-[11px] font-bold">${Co().owns(cur.level) ? '🏠 Đã sở hữu, không mất tiền thuê' : `💰 Thuê ${U.moneyShort(cur.rent)}/tháng`}</p></div></div>
          <div class="mt-2 flex gap-1.5" data-here></div>
        </div>
        ${next ? `<div class="mx-3 mt-3 px-card bg-butter p-3" data-next="${next.level}">
          <div class="flex gap-3">${thumb('h-[88px] w-[100px]')}
            <div class="min-w-0"><p class="text-[11px] font-bold text-ink/60">Cấp tiếp theo · Cấp ${next.level}</p>
              <p class="text-[15px] font-extrabold leading-tight">${U.esc(next.name)}</p>
              <p class="mt-1 text-[11px] font-bold">Đủ chỗ cho ${seats(next)}, ${roomsOf(next)}.</p></div></div>
          <h4 class="mt-2 text-[12px] font-extrabold">Điều kiện lên cấp</h4>
          <ul class="mt-1 space-y-1">${Fc.needs(next.level).map((n) => `<li class="need-row ${n.ok ? 'ok' : ''}"><span>${n.ok ? '✅' : n.icon}</span><span class="min-w-0 flex-1">${n.label}</span><b>${Math.min(n.have, 1e9).toLocaleString('vi-VN')}/${n.need.toLocaleString('vi-VN')}</b></li>`).join('')}</ul>
          <div class="mt-2 flex gap-1.5" data-go></div></div>` : ''}
        <h4 class="section-title mx-3 mt-4">Tất cả các cấp</h4>
        <div class="space-y-1.5 p-3 pt-2" data-list></div>
        <p class="note mx-3 mb-3 text-[11px] font-semibold text-ink/55">Thuê: đặt cọc ${D.MOVE_FEE_MONTHS} tháng rồi trả tiền thuê cuối mỗi tháng. Mua đứt: trả một lần, ở mãi mãi. Quản lý nghệ sĩ tuyển được từ cấp ${D.MANAGER_MIN_LEVEL}.</p>`;
      const cvs = el.querySelectorAll('canvas');
      if (cur.level >= D.CAFE_MIN_LEVEL - 1 || s.cafe) el.firstElementChild.after(G.V5UI.cafeCard());
      G.Street.thumb(cvs[0], cur.level);
      if (!Co().owns(cur.level)) actions(el.querySelector('[data-here]'), cur);
      if (next) { G.Street.thumb(cvs[1], next.level); actions(el.querySelector('[data-go]'), next); }
      const list = el.querySelector('[data-list]');
      D.OFFICES.forEach((o) => {
        const here = o.level === cur.level, open = Fc.reached(o.level);
        const row = U.el(`<details class="px-card-flat ${here ? 'bg-butter' : 'bg-white'} px-2 py-1.5" data-lv="${o.level}">
          <summary class="flex cursor-pointer items-center gap-2 text-[12px] font-extrabold"><span class="w-6 shrink-0 text-center font-pixel text-[19px] leading-none">${o.level}</span><span class="min-w-0 flex-1">${U.esc(o.name)}</span>${here ? '<span class="chip bg-white">Đang ở</span>' : Co().owns(o.level) ? '<span class="chip bg-mint">Sở hữu</span>' : open ? '' : '🔒'}</summary>
          <div class="mt-1.5 flex gap-2" data-more></div></details>`);
        row.addEventListener('toggle', () => {
          const more = row.querySelector('[data-more]');
          if (!row.open || more.firstChild) return;
          more.innerHTML = `${thumb('h-[70px] w-[80px]')}<div class="min-w-0 flex-1 text-[11px] font-bold"><p class="note text-ink/60" data-h="${U.esc(o.name)}">${U.esc(o.desc)}</p><p>${seats(o)}, ${roomsOf(o)}</p><p>Thuê ${U.moneyShort(o.rent)}/tháng · Mua ${U.moneyShort(o.price)}</p>${!open ? `<p class="mt-0.5 text-ink/60">Điều kiện: ${Fc.needs(o.level).map((n) => `${n.label.charAt(0).toLowerCase() + n.label.slice(1)} ${n.need.toLocaleString('vi-VN')}`).join(', ')}</p>` : ''}<div class="mt-1 flex gap-1.5" data-acts></div></div>`;
          G.Street.thumb(more.querySelector('canvas'), o.level);
          if (open && !here) actions(more.querySelector('[data-acts]'), o, true);
        });
        list.appendChild(row);
      });
    },
  });

  /* ================= KÝ TÚC XÁ ================= */
  let pick = null;
  Ph.register('dorm', {
    label: 'Ký túc xá', icon: 'dorm', bg: 'bg-sky2', title: 'Ký túc xá', render(el) {
      const s = G.state;
      const d = Co().dorm();
      const next = D.DORMS.find((x) => x.level === d.level + 1);
      const rooms = Co().rooms();
      const homeless = s.artists.filter((a) => !Co().housed(a));
      const away = s.artists.filter((a) => a.home);
      el.innerHTML = `
        <div class="mx-3 mt-3 px-card bg-white p-3">
          <p class="text-sm font-extrabold">${U.esc(d.name)} <span class="chip bg-sky2">Cấp ${d.level}</span></p>
          <p class="note text-[11px] font-bold text-ink/60">${U.esc(d.desc)}</p>
          <p class="mt-1 text-[11px] font-bold">🛏️ ${d.rooms} phòng × ${d.beds} giường · Hồi thể lực mỗi sáng ${25 + d.bonus} (+${d.bonus}) · Vận hành ${U.moneyShort(d.upkeep)}/tháng</p>
          ${next ? `<button class="btn btn-sm btn-butter mt-2 w-full" data-up>⬆ Nâng cấp lên ${U.esc(next.name)} (${U.moneyShort(next.cost)}) · Hồi +${next.bonus}</button>` : '<p class="mt-1 text-[11px] font-bold text-[#2F8F5B]">✓ Ký túc xá tốt nhất</p>'}
        </div>
        
        ${homeless.length ? `<div class="mx-3 mt-2 rounded-lg border-2 border-rose bg-[#FFE6E8] p-2"><p class="text-[11px] font-extrabold text-rose">Chưa có phòng (${homeless.length})</p><div class="mt-1 flex flex-wrap gap-1" data-homeless></div></div>` : ''}
        ${away.length ? `<p class="mx-3 mt-2 rounded-lg border-2 border-ink/50 bg-white px-2 py-1 text-[12px] font-bold">🏡 Ở nhà riêng: ${away.map((a) => U.esc(A().name(a))).join(', ')}</p>` : ''}
        <div class="grid grid-cols-2 gap-2 p-3" data-rooms></div>`;
      const up = el.querySelector('[data-up]');
      if (up) up.onclick = async () => {
        const ok = await UI.confirm({ title: `Nâng cấp ${next.name}?`, message: `Chi ${U.money(next.cost)}. Mọi người sẽ được xếp phòng lại.`, confirm: 'Nâng cấp' });
        if (!ok) return;
        const r = Co().upgradeDorm(); UI.toast(r.msg, r.ok ? 'ok' : 'warn'); Ph.refresh(); G.Office.updateClock();
      };
      const chip = (a) => {
        const b = U.el(`<button class="chip-select flex items-center gap-1 px-1 py-0.5 text-[10px]" aria-pressed="${pick === a.id}"><span data-av></span>${U.esc(A().name(a))}</button>`);
        b.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 18, A().expression(a), 'rounded bg-cream'));
        b.onclick = (ev) => { ev.stopPropagation(); pick = pick === a.id ? null : a.id; Ph.refresh(); };
        return b;
      };
      const hl = el.querySelector('[data-homeless]');
      if (hl) homeless.forEach((a) => hl.appendChild(chip(a)));
      const grid = el.querySelector('[data-rooms]');
      rooms.forEach((r) => {
        const pa = pick && A().byId(pick);
        const can = pa && Co().canRoom(pa, r.idx);
        const box = U.el(`<div class="rounded-xl border-[3px] border-ink p-1.5 ${r.gender === 'Nữ' ? 'bg-[#FFE0EA]' : r.gender === 'Nam' ? 'bg-sky2' : 'bg-white'} ${pa ? (can.ok ? 'cursor-pointer ring-4 ring-[#7ED6A5]' : 'opacity-60') : ''}" role="button" tabindex="0">
          <p class="text-[11px] font-extrabold">Phòng ${r.idx + 1} <span class="font-bold text-ink/50">· ${r.members.length}/${r.beds}${r.gender ? ` · ${r.gender}` : ''}</span></p>
          <div class="mt-1 flex flex-wrap gap-1" data-m></div>
          ${Array.from({ length: Math.max(0, r.beds - r.members.length) }, () => '<span class="mr-1 mt-1 inline-block h-4 w-6 rounded border-2 border-dashed border-ink/30"></span>').join('')}
        </div>`);
        const mm = box.querySelector('[data-m]');
        r.members.forEach((id) => { const a = A().byId(id); if (a) mm.appendChild(chip(a)); });
        box.onclick = () => {
          if (!pa) return;
          const res = Co().assignRoom(pa, r.idx);
          if (!res.ok) return UI.toast(res.why, 'warn');
          pick = null; Ph.refresh();
        };
        grid.appendChild(box);
      });
    },
  });
})();
