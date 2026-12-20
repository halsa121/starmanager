/* Ứng dụng Bất động sản (5 cấp, thuê hoặc mua đứt) và Ký túc xá (xếp phòng) */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;
  const Co = () => G.Company;
  const Ph = G.Phone;

  /* Hình tòa nhà pixel theo cấp */
  function drawBuilding(canvas, level) {
    const W = 40, H = 40;
    canvas.width = W; canvas.height = H;
    const c = canvas.getContext('2d');
    const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    r(0, 0, W, H, '#D4ECFF'); r(0, 34, W, 6, '#9A8B80');
    const floors = [1, 2, 4, 6, 9][level - 1];
    const fh = Math.min(5, Math.floor(30 / floors));
    const bw = 14 + level * 4, bx = Math.floor((W - bw) / 2);
    const top = 34 - floors * fh;
    if (level === 1) { r(6, 28, 28, 6, '#8C7F7A'); r(8, 30, 6, 3, '#FFE48A'); r(26, 30, 6, 3, '#FFE48A'); r(17, 29, 6, 5, '#6B5A52'); return; }
    r(bx - 1, top - 1, bw + 2, 35 - top + 1, '#3B2B2B');
    r(bx, top, bw, 34 - top, ['#FFF1E0', '#F2E6D0', '#E3D9FF', '#CFE7F7', '#FFE0EA'][level - 1]);
    for (let f = 0; f < floors; f++) for (let x = bx + 2; x < bx + bw - 2; x += 4) r(x, top + f * fh + 1, 2, Math.max(1, fh - 2), (f + x) % 3 ? '#8FD3FF' : '#FFE48A');
    r(bx + bw / 2 - 2, 30, 4, 4, '#6B5A52');
    if (level === 5) { r(bx + bw / 2 - 1, top - 6, 2, 6, '#3B2B2B'); r(bx + bw / 2 - 2, top - 7, 4, 2, '#E5505A'); }
  }

  Ph.register('estate', {
    label: 'Bất động sản', icon: 'estate', bg: 'bg-mint', title: 'Bất động sản', render(el) {
      const s = G.state;
      const cur = G.office();
      el.innerHTML = `
        <div class="mx-3 mt-3 px-card bg-white p-3">
          <p class="text-[11px] font-bold text-ink/60">Trụ sở hiện tại</p>
          <p class="text-sm font-extrabold">Cấp ${cur.level} · ${U.esc(cur.name)}</p>
          <p class="text-[11px] font-bold">${Co().owns(cur.level) ? '🏠 Đã sở hữu · Không mất tiền thuê' : `Tiền thuê ${U.moneyShort(cur.rent)}/tháng`} · Sức chứa ${s.artists.length}/${cur.capacity} nghệ sĩ</p>
        </div>
        <p class="mx-3 mt-2 text-[10px] font-bold text-ink/50">Thuê: đặt cọc ${D.MOVE_FEE_MONTHS} tháng, sau đó trả tiền thuê cuối mỗi tháng. Mua đứt: trả một lần, sở hữu vĩnh viễn, không còn tiền thuê. Quản lý nghệ sĩ mở từ cấp ${D.MANAGER_MIN_LEVEL}.</p>
        <div class="space-y-2 p-3" data-list></div>`;
      const list = el.querySelector('[data-list]');
      D.OFFICES.forEach((o) => {
        const here = o.level === s.officeLevel;
        const owned = Co().owns(o.level);
        const tooSmall = s.artists.length > o.capacity;
        const card = U.el(`<div class="px-card-flat flex gap-2 p-2 ${here ? 'bg-butter' : 'bg-white'}">
          <canvas class="pixelated h-[60px] w-[60px] shrink-0 rounded-md border-2 border-ink"></canvas>
          <div class="min-w-0 flex-1">
            <p class="text-xs font-extrabold">Cấp ${o.level} · ${U.esc(o.name)} ${here ? '<span class="chip bg-white">Đang ở</span>' : ''} ${owned ? '<span class="chip bg-mint">Sở hữu</span>' : ''}</p>
            <p class="text-[10px] font-bold text-ink/60">${U.esc(o.desc)}</p>
            <p class="text-[10px] font-bold">👥 ${o.capacity} nghệ sĩ · Thuê ${U.moneyShort(o.rent)}/tháng · Mua ${U.moneyShort(o.price)}</p>
            ${o.level >= D.MANAGER_MIN_LEVEL ? '<p class="text-[10px] font-bold text-[#7C5CFF]">✦ Tuyển được Quản lý nghệ sĩ</p>' : ''}
            <div class="mt-1.5 flex gap-1.5" data-acts></div>
          </div></div>`);
        drawBuilding(card.querySelector('canvas'), o.level);
        const acts = card.querySelector('[data-acts]');
        const btn = (label, cls, fn, dis) => { const b = U.el(`<button class="btn btn-sm flex-1 ${cls}" ${dis ? 'disabled' : ''}>${label}</button>`); b.onclick = fn; acts.appendChild(b); };
        const go = async (mode) => {
          const cost = mode === 'buy' ? o.price : owned ? 0 : o.rent * D.MOVE_FEE_MONTHS;
          const ok = await UI.confirm({ title: mode === 'buy' ? `Mua đứt ${o.buyName}?` : `Chuyển tới ${o.name}?`, message: mode === 'buy' ? `Thanh toán <b>${U.money(o.price)}</b> một lần. Từ nay không phải trả tiền thuê ở đây.` : owned ? 'Nơi này đã thuộc sở hữu của công ty, chuyển về miễn phí.' : `Đặt cọc <b>${U.money(cost)}</b>, sau đó trả <b>${U.money(o.rent)}</b> cuối mỗi tháng.`, confirm: mode === 'buy' ? 'Mua đứt' : 'Chuyển tới' });
          if (!ok) return;
          const r = Co().move(o.level, mode);
          UI.toast((r.ok ? '🏢 ' : '') + r.msg, r.ok ? 'ok' : 'warn');
          G.Office.refresh(); Ph.refresh();
        };
        if (!here) btn(owned ? 'Chuyển về' : 'Thuê', 'btn-sky', () => go('rent'), tooSmall);
        if (!owned) btn('Mua đứt', 'btn-butter', () => go('buy'), tooSmall);
        if (tooSmall) acts.appendChild(U.el('<span class="text-[10px] font-bold text-rose">Không đủ chỗ</span>'));
        list.appendChild(card);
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
      const homeless = s.artists.filter((a) => Co().roomOf(a) === undefined);
      el.innerHTML = `
        <div class="mx-3 mt-3 px-card bg-white p-3">
          <p class="text-sm font-extrabold">${U.esc(d.name)} <span class="chip bg-sky2">Cấp ${d.level}</span></p>
          <p class="text-[11px] font-bold text-ink/60">${U.esc(d.desc)}</p>
          <p class="mt-1 text-[11px] font-bold">🛏️ ${d.rooms} phòng × ${d.beds} giường · Hồi thể lực mỗi sáng ${25 + d.bonus} (+${d.bonus}) · Vận hành ${U.moneyShort(d.upkeep)}/tháng</p>
          ${next ? `<button class="btn btn-sm btn-butter mt-2 w-full" data-up>⬆ Nâng cấp lên ${U.esc(next.name)} (${U.moneyShort(next.cost)}) · Hồi +${next.bonus}</button>` : '<p class="mt-1 text-[11px] font-bold text-[#2F8F5B]">✓ Ký túc xá tốt nhất</p>'}
        </div>
        <p class="mx-3 mt-2 text-[10px] font-bold text-ink/50">Chọn một người rồi chạm vào phòng để chuyển. Phòng chỉ xếp cùng giới tính. Ở chung lâu sẽ thân nhau hơn. Không có phòng: mỗi sáng hồi ít hơn ${D.NO_DORM_PENALTY} thể lực.</p>
        ${homeless.length ? `<div class="mx-3 mt-2 rounded-lg border-2 border-rose bg-[#FFE6E8] p-2"><p class="text-[11px] font-extrabold text-rose">Chưa có phòng (${homeless.length})</p><div class="mt-1 flex flex-wrap gap-1" data-homeless></div></div>` : ''}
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
