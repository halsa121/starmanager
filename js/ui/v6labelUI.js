/* Giao diện V6 trong điện thoại: thẻ "Công ty con" (thu mua, quản lý công ty con) và thẻ "Đại gia đình" (concert chung, hội thao). */
(function () {
  const G = window.G, U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists, F = () => G.Fans, Ph = G.Phone, Lb = G.Label, V = G.V6UI;
  const nm = (x) => U.esc(A().name(x));
  const done = (r, icon = '') => { UI.toast((r.ok && icon ? icon + ' ' : '') + r.msg, r.ok ? 'ok' : 'warn'); G.Office.refresh(); if (Ph.isOpen()) Ph.refresh(); };

  /* ======================= THU MUA ======================= */
  V.buyout = function (ag, after) {
    const ms = G.Rivals.roster(ag), stars = ms.filter((a) => a.status === 'debuted'), price = Lb.price(ag), st = Lb.state(ag);
    const body = U.el(`<div class="space-y-2">
      <div class="px-card-flat p-2" style="background:${ag.color}33"><p class="text-sm font-extrabold">${U.esc(ag.name)}</p><p class="text-[12px] font-bold text-ink/70">Cấp ${ag.level} · <span style="color:${st[2]}">●</span> ${st[1]}</p></div>
      <div class="grid grid-cols-3 gap-1.5 text-center">${[['Nghệ sĩ', stars.length], ['Thực tập sinh', ms.length - stars.length], ['Tổng fan', F().fmt(G.Rivals.fans(ag))]].map(([k, v]) => `<div class="rounded-lg border-2 border-ink bg-white p-1"><p class="font-pixel text-[22px] leading-none">${v}</p><p class="text-[10px] font-extrabold text-ink/60">${k}</p></div>`).join('')}</div>
      <div class="flex flex-wrap justify-center gap-1" data-figs></div>
      <div class="contract-paper rounded-md border-2 border-[#C9B89A] p-2"><p class="text-[12px] font-bold">Giá thu mua</p><p class="text-lg font-extrabold">${U.money(price)}</p><p class="note text-[11px] font-semibold">Nhận toàn bộ nghệ sĩ, thực tập sinh, nhóm nhạc và bản quyền kho nhạc. Mỗi tháng công ty con chuyển lợi nhuận về một lần.</p></div>
      <div data-miss></div>
      <button class="btn btn-mint w-full" data-buy>🤝 Ký hợp đồng thu mua</button></div>`);
    ms.slice(0, 10).forEach((a) => body.querySelector('[data-figs]').appendChild(V.figure(a.appearance, 58, 'normal')));
    const miss = Lb.miss(ag), btn = body.querySelector('[data-buy]');
    if (miss.length) { btn.setAttribute('aria-disabled', 'true'); body.querySelector('[data-miss]').innerHTML = `<ul class="space-y-1">${miss.map((x) => `<li class="text-[12px] font-bold text-rose">✗ ${U.esc(x)}</li>`).join('')}</ul>`; }
    const m = UI.modal({ title: '🏢 Thu mua công ty', body, headClass: 'bg-butter' });
    btn.onclick = async () => {
      if (miss.length) { UI.toast(miss[0] + '.', 'warn'); return; }
      const ok = await UI.confirm({ title: `Mua ${U.esc(ag.name)}?`, message: `Chi <b>${U.money(price)}</b>. Công ty này sẽ thành công ty con của bạn.`, confirm: 'Ký' });
      if (!ok) return;
      const r = Lb.acquire(ag);
      if (!r.ok) { UI.toast(r.msg, 'warn'); return; }
      m.close(); after && after();
      V.result(`🎉 ${U.esc(r.label.name)} về chung nhà`, [`👥 ${r.n} người gia nhập, giữ nguyên quan hệ và fan.`, `🎵 ${r.label.songs} bài hát trong kho nhạc.`, `💰 Lợi nhuận ước tính ${U.moneyShort(Lb.estimate(r.label))} mỗi tháng.`], 'bg-mint', () => { if (Ph.isOpen()) Ph.refresh(); });
    };
    return m;
  };

  /* ======================= CÔNG TY CON ======================= */
  V.label = function (lb) {
    const body = document.createElement('div');
    const m = UI.modal({ title: `🏢 ${U.esc(lb.name)}`, body, sheet: true, headClass: 'bg-lav', onClose: () => { G.Office.refresh(); if (Ph.isOpen()) Ph.refresh(); } });
    const render = () => {
      const ms = Lb.roster(lb).sort((x, y) => (y.status === 'debuted') - (x.status === 'debuted') || y.fans - x.fans), cap = Lb.cap(lb);
      const wait = lb.promoDay + D.PROMO_GAP - G.state.day;
      body.innerHTML = `<div class="space-y-2">
        <div class="px-card-flat p-2" style="background:${lb.color}33"><p class="text-[12px] font-bold text-ink/70">Cấp ${lb.level} · về chung nhà từ ${U.fmtDate(lb.since)} · uy tín ${lb.reputation}</p>
          <p class="mt-1 text-[13px] font-extrabold">💰 Khoảng ${U.moneyShort(Lb.estimate(lb))}/tháng · 🎵 ${lb.songs} bài hát<span class="note" data-h="Lợi nhuận công ty con">Tính vào ngày cuối mỗi tháng, đúng một lần, dựa vào kho nhạc, số fan và danh tiếng của nghệ sĩ bên đó.</span></p>
          ${lb.log && lb.log.length ? `<div class="mt-1 flex flex-wrap gap-1">${lb.log.slice(-6).map((x) => `<span class="chip bg-white">T${x.m}: +${U.moneyShort(x.n)}</span>`).join('')}</div>` : ''}</div>
        <button class="btn btn-sky w-full" data-promo ${ms.some((a) => a.status === 'debuted') ? '' : 'disabled'}>🤝 Quảng bá chung ${wait > 0 ? `(còn ${wait} ngày)` : `(${U.moneyShort(D.PROMO_COST)})`}</button>
        <h4 class="section-title">Nghệ sĩ ${Lb.count(lb, 'artist')}/${cap.artist} · Thực tập sinh ${Lb.count(lb, 'trainee')}/${cap.trainee}</h4><div class="col-grid space-y-1.5" data-l></div>
        <h4 class="section-title">Chuyển người từ ${U.esc(G.state.ceo.companyName)} sang</h4><div class="flex flex-wrap gap-1" data-in></div></div>`;
      const l = body.querySelector('[data-l]');
      ms.forEach((a) => {
        const r = U.el(`<div class="px-card-flat flex items-center gap-2 bg-white p-1.5"><button data-av aria-label="Hồ sơ ${nm(a)}"></button><div class="min-w-0 flex-1"><p class="truncate text-[13px] font-extrabold">${G.Eval.badge(a)} ${nm(a)}</p><p class="text-[11px] font-bold text-ink/60">${U.esc(G.Career.role(a))} · ${F().fmt(a.fans)} fan</p></div><button class="btn btn-sm shrink-0 px-2 text-[11px]" data-mv>Về công ty mẹ</button></div>`);
        r.querySelector('[data-av]').appendChild(UI.avatar(a.appearance, 38, A().expression(a), 'rounded-md bg-cream'));
        r.querySelector('[data-av]').onclick = () => G.Profile.open(a);
        r.querySelector('[data-mv]').onclick = () => move(a, null);
        l.appendChild(r);
      });
      if (!ms.length) l.innerHTML = '<p class="text-[12px] font-semibold text-ink/60">Hiện chưa có ai ở đây.</p>';
      const inn = body.querySelector('[data-in]'), seen = new Set();
      G.state.artists.filter((a) => !a.label).forEach((a) => {
        const g = G.Company.groupOf(a);
        if (g && seen.has(g.id)) return;
        if (g) seen.add(g.id);
        const b = U.el(`<button class="chip-select px-2 text-[11px]">${g ? `👥 ${U.esc(g.name)}` : nm(a)}</button>`);
        b.onclick = () => move(a, lb.id);
        inn.appendChild(b);
      });
      body.querySelector('[data-promo]').onclick = () => promo();
    };
    const move = async (a, to) => {
      const g = G.Company.groupOf(a);
      const ok = await UI.confirm({ title: 'Chuyển công ty?', message: `${g ? `Cả nhóm ${U.esc(g.name)}` : nm(a)} sẽ chuyển ${to ? `sang ${U.esc(lb.name)}` : `về ${U.esc(G.state.ceo.companyName)}`}.`, confirm: 'Chuyển' });
      if (!ok) return;
      const r = Lb.move(a, to); UI.toast(r.msg, r.ok ? 'ok' : 'warn'); render();
    };
    const promo = () => {
      const mine = G.state.artists.filter((a) => a.status === 'debuted' && !a.label), sub = Lb.roster(lb).filter((a) => a.status === 'debuted');
      if (!mine.length) { UI.toast('Công ty mẹ chưa có nghệ sĩ ra mắt.', 'warn'); return; }
      let x = mine[0], y = sub[0];
      const bd = document.createElement('div'), pm = UI.modal({ title: '🤝 Quảng bá chung', body: bd, headClass: 'bg-sky2' });
      const draw = () => {
        const chips = (list, cur, k) => `<div class="flex flex-wrap gap-1">${list.map((a) => `<button class="chip-select px-2 text-[12px]" data-${k}="${a.id}" aria-pressed="${a === cur}">${nm(a)}</button>`).join('')}</div>`;
        bd.innerHTML = `<h4 class="section-title mb-1">${U.esc(G.state.ceo.companyName)}</h4>${chips(mine, x, 'x')}<h4 class="section-title mb-1 mt-2">${U.esc(lb.name)}</h4>${chips(sub, y, 'y')}<p class="note mt-2 text-[11px] font-semibold">Hai ngày, mỗi ngày nửa ngày. Fan của người này biết tới người kia, hai bên thân nhau hơn.</p><button class="btn btn-mint mt-3 w-full" data-go>Chốt lịch (${U.moneyShort(D.PROMO_COST)})</button>`;
        bd.querySelectorAll('[data-x]').forEach((b) => (b.onclick = () => { x = A().byId(b.dataset.x); draw(); }));
        bd.querySelectorAll('[data-y]').forEach((b) => (b.onclick = () => { y = A().byId(b.dataset.y); draw(); }));
        bd.querySelector('[data-go]').onclick = () => { const r = Lb.promo(lb, x, y); UI.toast((r.ok ? '🤝 ' : '') + r.msg, r.ok ? 'ok' : 'warn'); if (r.ok) { pm.close(); render(); } };
      };
      draw();
    };
    render();
    return m;
  };

  /* Hai mục trong app Đối thủ: bảng xếp hạng và công ty con */
  let view = 'rank';
  V.rivalView = (k) => { view = k; };
  const app = Ph.APPS.rivals, rank = app.render;
  app.render = function (el) {
    const n = Lb.targets().length && Lb.list().length < Lb.max() ? Lb.targets().length : 0;
    el.innerHTML = `<div class="grid grid-cols-2 gap-1 px-3 pt-2">${[['rank', 'Đối thủ'], ['labels', `Công ty con${n ? ` (${n})` : ''}`]].map(([k, l]) => `<button class="chip-select text-[12px]" data-v="${k}" aria-pressed="${k === view}">${l}</button>`).join('')}</div><div data-in></div>`;
    el.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => { view = b.dataset.v; Ph.refresh(); }));
    (view === 'labels' ? labels : rank)(el.querySelector('[data-in]'));
  };
    function labels(el) {
      const s = G.state, list = Lb.list(), max = Lb.max(), sale = Lb.targets(), small = s.rivals.filter((ag) => ag.level <= D.MA_TARGET && !sale.includes(ag));
      el.innerHTML = `<div class="space-y-2 p-3">
        <h4 class="section-title">Công ty con ${max ? `${list.length}/${max}` : ''}<span class="note" data-h="Thu mua công ty">Từ cấp ${D.MA_LEVEL}, bạn có thể mua lại công ty cấp 1–${D.MA_TARGET} đang gặp khó. Cấp 8 quản được 1 công ty con, cấp 9 được 2, cấp 10 được 3.</span></h4>
        ${s.officeLevel < D.MA_LEVEL && !list.length ? `<p class="rounded-lg border-2 border-dashed border-ink/40 bg-cream px-2 py-1.5 text-[12px] font-bold">🔒 Mở khi công ty đạt cấp ${D.MA_LEVEL}</p>` : ''}
        <div class="space-y-1.5" data-mine></div>
        <h4 class="section-title mt-3">Đang tìm người mua</h4><div class="space-y-1.5" data-sale></div>
        ${small.length ? '<h4 class="section-title mt-3">Công ty nhỏ khác</h4><div class="space-y-1.5" data-small></div>' : ''}</div>`;
      const mine = el.querySelector('[data-mine]');
      list.forEach((lb) => {
        const b = U.el(`<button class="px-card-flat flex w-full items-center gap-2 bg-white p-2 text-left"><span class="h-9 w-2 shrink-0 rounded border-2 border-ink" style="background:${lb.color}"></span><span class="min-w-0 flex-1"><span class="block truncate text-[13px] font-extrabold">${U.esc(lb.name)}</span><span class="block text-[11px] font-bold text-ink/60">${Lb.roster(lb).length} người · khoảng ${U.moneyShort(Lb.estimate(lb))}/tháng</span></span><span class="text-ink/40">›</span></button>`);
        b.onclick = () => V.label(lb); mine.appendChild(b);
      });
      if (!list.length && max) mine.innerHTML = '<p class="text-[12px] font-semibold text-ink/60">Chưa có công ty con nào.</p>';
      const card = (ag, host) => {
        const st = Lb.state(ag);
        const b = U.el(`<button class="px-card-flat flex w-full items-center gap-2 bg-white p-2 text-left"><span class="h-9 w-2 shrink-0 rounded border-2 border-ink" style="background:${ag.color}"></span><span class="min-w-0 flex-1"><span class="block truncate text-[13px] font-extrabold">${U.esc(ag.name)}</span><span class="block text-[11px] font-bold text-ink/60">Cấp ${ag.level} · <span style="color:${st[2]}">●</span> ${st[1]}</span></span><span class="shrink-0 text-[12px] font-extrabold">${U.moneyShort(Lb.price(ag))}</span></button>`);
        b.onclick = () => V.buyout(ag, () => Ph.refresh()); host.appendChild(b);
      };
      const sl = el.querySelector('[data-sale]');
      sale.forEach((ag) => card(ag, sl));
      if (!sale.length) sl.innerHTML = '<p class="text-[12px] font-semibold text-ink/60">Lúc này chưa có công ty nào muốn bán.</p>';
      const sm = el.querySelector('[data-small]');
      if (sm) small.forEach((ag) => card(ag, sm));
    }

  /* ======================= ĐẠI GIA ĐÌNH ======================= */
  V.family = function () {
    const el = document.createElement('div'), m = UI.modal({ title: '🎪 Đại gia đình công ty', body: el, headClass: 'bg-[#FFE0EA]' });
    const render = () => {
      const Fm = G.Family6, no = Fm.why(), soon = Fm.list().filter((e) => !e.done), past = Fm.list().filter((e) => e.done && e.type !== 'promo').slice(-3).reverse();
      el.innerHTML = `<div class="space-y-2"><h4 class="section-title">Sự kiện thường niên<span class="note" data-h="Đại gia đình công ty">Mỗi năm một lần, cần ít nhất ${D.FAM_MIN} người đang hoạt động. Ai đang nghỉ dài hạn, nằm viện, ở nhóm T11 hay show sống còn thì được miễn. Lịch tự rơi vào cuối tuần đông đủ nhất.</span></h4>
        ${no ? `<p class="rounded-lg border-2 border-ink/50 bg-cream px-2 py-1.5 text-[12px] font-bold">${U.esc(no)}</p>` : ''}<div class="space-y-2" data-l></div>
        ${soon.length ? `<h4 class="section-title mt-3">Sắp diễn ra</h4>${soon.map((e) => `<div class="px-card-flat bg-white p-2"><p class="text-[13px] font-extrabold">${U.esc(e.title)}</p><p class="text-[11px] font-bold text-ink/60">${U.fmtDate(e.day)} · ${G.Schedule.timeText(e.slots)} · ${e.ids.length} người</p></div>`).join('')}` : ''}
        ${past.length ? `<h4 class="section-title mt-3">Kỷ niệm</h4>${past.map((e) => `<div class="px-card-flat bg-white p-2"><p class="text-[13px] font-extrabold">${D.FAM[e.type].icon} ${U.esc(e.title)} <span class="text-[11px] text-ink/50">${U.fmtDate(e.day)}</span></p>${(e.lines || []).slice(0, 2).map((x) => `<p class="text-[11px] font-bold text-ink/65">${U.esc(x)}</p>`).join('')}</div>`).join('')}` : ''}</div>`;
      const DESC = { concert: 'Mọi nghệ sĩ và thực tập sinh chung một sân khấu. Doanh thu lớn, các fandom làm quen với nhau.', sports: 'Chạy tiếp sức, kéo co, ăn dưa hấu. Áp lực giảm mạnh, đồng nghiệp thân nhau hơn.' };
      Object.values(D.FAM).forEach((f) => {
        const c = U.el(`<div class="px-card-flat p-2 ${f.key === 'concert' ? 'bg-[#FFF0F5]' : 'bg-[#EAF8EC]'}"><p class="text-[14px] font-extrabold">${f.icon} ${f.name}</p><p class="text-[11px] font-bold text-ink/60">Một ngày cuối tuần, ${f.time}</p><p class="note" data-h="${f.name}">${DESC[f.key]}</p><button class="btn btn-sm btn-peach mt-1.5 w-full" ${no ? 'aria-disabled="true"' : ''}>Tổ chức (${U.moneyShort(f.cost)})</button></div>`);
        c.querySelector('button').onclick = async () => {
          if (no) { UI.toast(no + '.', 'warn'); return; }
          const p = Fm.pick(f.key);
          if (!p) { UI.toast('Chưa tìm được cuối tuần nào đủ năm người rảnh trong năm nay.', 'warn'); return; }
          const ok = await UI.confirm({ title: `${f.icon} ${f.name}?`, message: `Ngày <b>${U.fmtDate(p.day)}</b>, ${G.Schedule.timeText(p.slots)}, ${p.ids.length} người tham gia. Chi ${U.money(f.cost)}.`, confirm: 'Tổ chức' });
          if (ok) { done(Fm.book(f.key), f.icon); render(); }
        };
        el.querySelector('[data-l]').appendChild(c);
      });
    };
    render();
    return m;
  };
})();
