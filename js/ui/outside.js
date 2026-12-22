/* Ra ngoài gặp đối tác: xem yêu cầu, chọn nghệ sĩ, đàm phán thù lao */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;

  const Out = (G.Outside = {});

  const stars = (n) => '★'.repeat(n) + '☆'.repeat(4 - n);
  const chanceLabel = (c) => (c >= 0.9 ? 'Rất dễ' : c >= 0.7 ? 'Khá dễ' : c >= 0.5 ? 'Ngang ngửa' : c >= 0.3 ? 'Khó' : 'Rất khó');

  /* Danh bạ của cả con phố: mỗi dãy một thẻ, mỗi nhãn hàng chỉ có tên và số sao */
  Out.openDirectory = function (district) {
    const street = D.streetOf(district);
    let cur = district;
    const body = document.createElement('div');
    const m = UI.modal({ title: `🏬 Danh bạ ${U.esc(street.name)}`, body, sheet: true });
    const render = () => {
      const list = D.PARTNERS.filter((p) => p.district === cur).sort((x, y) => x.tier - y.tier || x.name.localeCompare(y.name, 'vi'));
      body.innerHTML = `${street.blocks.length > 1 ? `<div class="mb-2 flex gap-1.5" role="group" aria-label="Chọn dãy phố">${street.blocks.map((k) => `<button class="chip-select flex-1 px-1 py-1.5 text-[12px]" data-block="${k}" aria-pressed="${k === cur}">${D.DISTRICTS[k].block}</button>`).join('')}</div>` : ''}<div class="shop-grid"></div>`;
      const grid = body.querySelector('.shop-grid');
      list.forEach((p) => {
        const cd = G.Works.cooldown(p);
        const b = U.el(`<button class="shop-card" data-partner="${p.id}" style="border-left-color:${D.DISTRICTS[cur].color}">
          <span class="block text-[13px] font-extrabold leading-tight">${U.esc(p.name)}</span>
          <span class="shop-stars text-[15px]" aria-label="${p.tier} sao">${stars(p.tier)}</span>
          ${cd ? `<span class="block text-[10px] font-bold text-rose">⏳ Gặp lại sau ${cd} ngày</span>` : ''}</button>`);
        b.onclick = () => { m.close(); Out.openPartner(p); };
        grid.appendChild(b);
      });
      body.querySelectorAll('[data-block]').forEach((b) => (b.onclick = () => { cur = b.dataset.block; render(); body.querySelector(`[data-block="${cur}"]`).focus({ preventScroll: true }); }));
    };
    render();
  };

  Out.openPartner = function (p) {
    const body = document.createElement('div');
    const m = UI.modal({ title: `🏢 ${U.esc(p.name)}`, body, sheet: true, headClass: '', onClose: () => G.Office.refresh() });
    m.el.querySelector('.modal-head').style.background = D.DISTRICTS[p.district].color;
    let picked = null;
    let dealKey = 'main';

    const render = () => {
      const s = G.state;
      const cd = G.Works.cooldown(p);
      const req = [`Danh tiếng ≥ ${p.req.rep}`, `Fan ≥ ${p.req.fans.toLocaleString('vi-VN')}`, ...Object.entries(p.req.stat).map(([k, v]) => `${D.STATS[k].name} ≥ ${v}`)];
      const list = s.artists.slice().sort((x, y) => Number(G.Works.meets(y, p).ok) - Number(G.Works.meets(x, p).ok));
      body.className = 'cols2';
      body.innerHTML = `
        <div class="px-card-flat bg-white p-2">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0"><p class="text-[11px] font-bold text-ink/60">${D.DISTRICTS[p.district].name} · <span class="text-[#C9A227]">${stars(p.tier)}</span></p>
              <p class="text-sm font-extrabold">${U.esc(p.job.title)}</p></div>
          </div>
          <p class="mt-2 text-[10px] font-extrabold uppercase text-ink/60">Các thương vụ</p>
          <div class="mt-1 space-y-1">${G.Works.deals(p).map((d) => `<button class="chip-select flex w-full items-center justify-between gap-2 px-2 py-1 text-left text-[11px]" data-deal="${d.key}" aria-pressed="${dealKey === d.key}"><span class="min-w-0"><span class="block font-extrabold">${U.esc(d.title)}</span><span class="block text-[10px] font-bold text-ink/55">${d.days} ngày · Danh tiếng +${d.rep} · ~+${G.Fans.fmt(d.fans)} fan</span></span><span class="shrink-0 font-pixel text-[18px] leading-none">${U.moneyShort(d.pay)}</span></button>`).join('')}</div>
          <p class="mt-2 text-[11px] font-bold text-ink/70">Yêu cầu nghiêm ngặt: ${req.join(' · ')} · Đã công khai hoặc ra mắt</p>
        </div>
        ${cd ? `<p class="mt-2 rounded-lg border-2 border-rose bg-[#FFE6E8] px-3 py-2 text-xs font-bold text-rose">Đối tác vừa từ chối. Quay lại sau ${cd} ngày.</p>` : ''}
        <div class="side"><h4 class="section-title mb-1 mt-3">Chọn nghệ sĩ</h4>
        <div class="side-scroll space-y-2" data-list>${list.length ? '' : '<p class="text-xs font-semibold text-ink/60">Chưa có nghệ sĩ.</p>'}</div></div>
        <div data-neg></div>`;
      body.querySelectorAll('[data-deal]').forEach((b) => (b.onclick = () => { dealKey = b.dataset.deal; render(); }));
      const wrap = body.querySelector('[data-list]');
      list.forEach((a) => {
        const chk = G.Works.meets(a, p);
        const avail = A().available(a);
        const row = U.el(`<button class="px-card-flat flex w-full items-center gap-2 p-2 text-left ${picked === a.id ? 'ring-4 ring-[#7C5CFF]' : ''} ${chk.ok && avail ? 'bg-white' : 'bg-[#F3EEE9]'}" ${chk.ok && avail && !p.invitedOnly && !cd ? '' : 'aria-disabled="true"'}>
          <span data-av></span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-xs font-extrabold">${U.esc(A().name(a))} <span class="font-bold text-ink/50">· DT ${a.reputation} · ${G.Fans.fmt(a.fans)} fan</span></span>
            <span class="block text-[10px] font-bold ${chk.ok ? 'text-[#2F8F5B]' : 'text-rose'}">${chk.ok ? (avail ? '✓ Đủ điều kiện' : 'Đang không khả dụng') : '✗ ' + U.esc(chk.miss.join(' · '))}</span>
          </span>
        </button>`);
        row.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 32, A().expression(a), 'rounded bg-cream shrink-0'));
        row.onclick = () => {
          if (p.invitedOnly) return UI.toast(`${p.name} tự chọn gương mặt hợp tác. Nghệ sĩ đủ điều kiện có thể nhận thư mời vào buổi sáng.`);
          if (cd) return UI.toast(`Đối tác chưa muốn gặp lại, còn ${cd} ngày.`);
          if (!chk.ok) return UI.toast(`Chưa đủ điều kiện: ${chk.miss.join(', ')}`, 'warn');
          if (!avail) return UI.toast(`${A().name(a)} đang không khả dụng.`, 'warn');
          picked = a.id; render();
          requestAnimationFrame(() => body.querySelector('[data-neg]').scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
        };
        wrap.appendChild(row);
      });
      if (picked && !p.invitedOnly && !cd) negotiation(body.querySelector('[data-neg]'), A().byId(picked));
    };

    function negotiation(host, a) {
      if (!a) return;
      const dl = G.Works.deal(p, dealKey);
      host.innerHTML = `<div class="mt-3 rounded-xl border-[3px] border-ink bg-butter p-2">
        <p class="text-xs font-extrabold">🤝 Đàm phán cho ${U.esc(A().name(a))}</p>
        <p class="text-[11px] font-extrabold text-[#7C5CFF]">Thương vụ: ${U.esc(dl.title)} · ${dl.days} ngày</p>
        <p class="note text-[11px] font-bold text-ink/60">Đòi giá càng cao càng dễ bị từ chối. Bị từ chối phải chờ ${D.PARTNER_COOLDOWN} ngày.</p>
        <div class="mt-2 space-y-1.5" data-tiers></div></div>`;
      const tiers = host.querySelector('[data-tiers]');
      D.NEGOTIATE.forEach((t) => {
        const c = G.Works.negChance(a, p, t);
        const pay = Math.round(dl.pay * t.mult / 100000) * 100000;
        const b = U.el(`<button class="btn w-full justify-between bg-white text-left">
          <span><span class="block text-sm font-extrabold">${t.label}</span><span class="block text-[11px] font-bold text-ink/60">Khả năng chốt: ${chanceLabel(c)} (${Math.round(c * 100)}%)</span></span>
          <span class="font-pixel text-[22px] leading-none">${U.moneyShort(pay)}</span></button>`);
        b.onclick = () => {
          const r = G.Works.negotiate(a, p, t.key, dealKey);
          UI.toast((r.ok ? '🤝 ' : '😥 ') + r.msg, r.ok ? 'ok' : 'warn');
          G.Office.updateClock();
          picked = null;
          if (r.ok && r.offer) {
            m.close();
            G.Contract.openDeal(r.offer, (res) => {
              if (!res) {
                G.state.partnerCooldown[p.id] = G.state.day + 3;
                UI.toast(`Chưa ký hợp đồng nên thương vụ với ${p.name} bị hủy.`, 'warn');
                return;
              }
              UI.toast('📜 ' + res.msg, 'ok');
              G.SchedUI.offer(res.work);
              G.Office.refresh();
            });
            return;
          }
          render();
        };
        tiers.appendChild(b);
      });
    }
    render();
  };
})();
