/* Nâng cấp phòng tập: bảng thiết bị của từng phòng, thẻ "Phòng tập" trong app Nhà đất, thẻ huấn luyện viên */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const Fc = () => G.Facility;
  const FU = (G.FacilityUI = {});
  const pct = (x) => `+${String(Math.round(x * 1000) / 10).replace('.', ',')}%`;
  const pips = (lv) => `<span class="gear-pips" role="img" aria-label="Cấp ${lv} trên ${D.ROOM_MAX}">${Array.from({ length: D.ROOM_MAX }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</span>`;

  /* Nút nâng cấp dùng chung; after chạy khi nâng xong */
  function upgradeBtn(key, after) {
    const c = Fc().canUpgrade(key), lv = Fc().level(key);
    if (c.max) return U.el('<p class="mt-2 rounded-lg border-2 border-ink bg-mint px-2 py-1.5 text-center text-[12px] font-extrabold">Đã đủ mọi thiết bị</p>');
    const b = U.el(`<div class="mt-2"><button class="btn w-full ${c.ok ? 'btn-butter' : ''}" data-up ${c.ok ? '' : 'aria-disabled="true"'}>⬆ Lên cấp ${lv + 1} · ${U.moneyShort(c.cost)}</button>${c.ok ? '' : `<p class="mt-1 text-[11px] font-bold ${c.locked ? 'text-ink/60' : 'text-rose'}">${c.locked ? '🔒 ' : ''}${c.msg}</p>`}</div>`);
    b.querySelector('[data-up]').onclick = () => {
      const r = Fc().upgrade(key);
      UI.toast((r.ok ? '🔧 ' : '') + r.msg, r.ok ? 'ok' : 'warn');
      if (!r.ok) return;
      G.Office.refresh();
      after();
    };
    return b;
  }

  FU.room = function (key) {
    const body = document.createElement('div');
    UI.modal({ title: `🔧 ${D.ROOMS[key].name}`, body, sheet: true });
    const render = () => {
      const lv = Fc().level(key), gear = D.ROOM_GEAR[key];
      const next = lv < D.ROOM_MAX;
      body.className = 'cols2';
      body.innerHTML = `<div>
        <canvas class="pixelated block w-full rounded-lg border-[3px] border-ink" style="aspect-ratio:3/2" role="img" aria-label="${D.ROOMS[key].name} cấp ${lv}"></canvas>
        <div class="mt-2 flex items-center justify-between gap-2"><p class="text-base font-extrabold">Cấp ${lv}/${D.ROOM_MAX}</p>${pips(lv)}</div>
        <p class="text-[12px] font-semibold text-ink/70">Dễ lên điểm hơn <b class="text-ink">${pct(Fc().bonus(key))}</b>${next ? `, cấp sau <b class="text-ink">${pct(lv * D.ROOM_BONUS)}</b>` : ''}</p><p class="note">Thiết bị giúp mỗi buổi tập dễ lên điểm hơn. Muốn tiến bộ thì vẫn phải tập đều.</p>
        <div data-btn></div></div>
        <div class="side"><h4 class="section-title mb-1 mt-3">Thiết bị</h4>
        <ol class="gear-list">${gear.map((g, i) => `<li class="${i < lv ? 'on' : ''}"><span>${i + 1}</span>${U.esc(g)}${i === lv ? '<em>Tiếp theo</em>' : ''}</li>`).join('')}</ol>
        <p class="note mt-2 text-[11px] font-semibold text-ink/55">Mỗi phòng tập được ${D.ROOM_CAP} người một buổi.${Fc().sets() > 1 ? ` Công ty có ${Fc().sets()} phòng loại này, nâng cấp một lần là lắp cho tất cả.` : ' Trụ sở lớn hơn sẽ có thêm phòng cùng loại.'}</p></div>`;
      G.Rooms.draw(body.querySelector('canvas'), key);
      body.querySelector('[data-btn]').replaceWith(upgradeBtn(key, render));
    };
    render();
  };

  /* Bấm vào huấn luyện viên trong phòng tập */
  FU.trainer = function (t) {
    const tier = D.TRAINER_TIERS[t.tier - 1];
    const body = U.el(`<div>
      <div class="flex items-center gap-3"><span data-av></span><div class="min-w-0"><p class="text-base font-extrabold">${U.esc(t.name)}</p><p class="text-[12px] font-bold text-ink/60">Huấn luyện viên ${D.STATS[t.stat].name} · ${tier.label}</p></div></div>
      <p class="note mt-2 text-[13px] font-semibold leading-relaxed">Buổi tập có huấn luyện viên dễ lên điểm hơn ${Math.round(t.boost * 100)}%, kèm tối đa ${D.TRAINER_SLOTS} người mỗi buổi.</p>
      <p class="mt-1 text-[12px] font-bold text-ink/60">Lương ${U.moneyShort(t.salary)} mỗi tháng</p></div>`);
    body.querySelector('[data-av]').replaceWith(UI.avatar(t.appearance, 64, 'happy', 'rounded-md bg-cream shrink-0'));
    UI.modal({ title: '📣 Huấn luyện viên', body });
  };

  G.Phone.register('gear', {
    label: 'Phòng tập', icon: 'estate', bg: 'bg-mint', title: 'Phòng tập', render(el) {
      el.innerHTML = `<p class="mx-3 mt-3 text-[11px] font-bold text-ink/60"><span class="note">Phòng tập lên được tới cấp ${Fc().maxLevel()} khi công ty ở cấp ${G.state.officeLevel}.</span>Tổng cấp 4 phòng: ${Fc().totalLevel()}</p><div class="space-y-2 p-3" data-list></div>`;
      const list = el.querySelector('[data-list]');
      D.PRACTICE_ROOMS.forEach((key) => {
        const lv = Fc().level(key);
        const card = U.el(`<div class="px-card-flat bg-white p-2">
          <div class="flex gap-2"><canvas class="pixelated h-[64px] w-[96px] shrink-0 rounded-md border-2 border-ink" aria-hidden="true"></canvas>
            <div class="min-w-0 flex-1"><p class="text-[13px] font-extrabold">${D.ROOMS[key].name}</p><p class="text-[11px] font-bold text-ink/60">Cấp ${lv} · ${pct(Fc().bonus(key))} lên điểm</p>${pips(lv)}
              ${lv < D.ROOM_MAX ? `<p class="mt-0.5 text-[11px] font-bold">Tiếp theo: ${U.esc(D.ROOM_GEAR[key][lv])}</p>` : ''}</div></div>
          <div data-btn></div></div>`);
        G.Rooms.draw(card.querySelector('canvas'), key, 0, 0, 0, 2);
        card.querySelector('[data-btn]').replaceWith(upgradeBtn(key, () => G.Phone.refresh()));
        list.appendChild(card);
      });
    },
  });
})();
