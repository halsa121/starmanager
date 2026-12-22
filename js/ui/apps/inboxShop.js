/* App Tin nhắn & Cửa hàng */
(function () {
  const G = window.G, U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;
  const Ph = G.Phone;

  /* ======================= TIN NHẮN ======================= */
  let thread = null;
  const fmtWhen = (m) => (m.day === G.state.day ? U.fmtTime(m.minute) : U.fmtDM(m.day));
  Ph.register('message', {
    label: 'Tin nhắn', icon: 'message', bg: 'bg-mint', title: 'Tin nhắn', guide: 'message',
    badge: () => (G.state ? G.Inbox.unread() : 0),
    render(el) {
      const s = G.state;
      const a = thread && (A().byId(thread) || G.Inbox.staff(thread));
      if (a) return chat(el, a);
      thread = null;
      const rows = s.artists.concat(G.Inbox.staffThreads()).map((x) => {
        const t = G.Inbox.thread(x.id);
        const last = t[t.length - 1];
        const unread = t.filter((m) => m.who === 'a' && !m.read).length;
        return { x, last, unread, pend: G.Inbox.pending(x.id).length };
      }).sort((p, q) => (q.unread - p.unread) || ((q.last ? q.last.day * 2000 + q.last.minute : -1) - (p.last ? p.last.day * 2000 + p.last.minute : -1)));
      if (!rows.length) { el.innerHTML = '<p class="p-6 text-center text-sm font-semibold text-ink/60">Chưa có nghệ sĩ nào để nhắn tin.</p>'; return; }
      const list = U.el('<div class="msg-font divide-y-2 divide-ink/10"></div>');
      rows.forEach(({ x, last, unread, pend }) => {
        const b = U.el(`<button class="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-white/60">
          <span data-av></span>
          <span class="min-w-0 flex-1"><span class="flex items-center gap-1"><span class="truncate text-[13px] font-extrabold">${U.esc(nameOf(x))}</span>${x.title ? `<span class="chip bg-sky2 !px-1 !py-0 text-[9px]">${x.title}</span>` : ''}${pend ? '<span class="chip bg-peach !px-1 !py-0 text-[9px]">Chờ trả lời</span>' : ''}<span class="ml-auto shrink-0 text-[10px] font-bold text-ink/45">${last ? fmtWhen(last) : ''}</span></span>
          <span class="block truncate text-[11px] ${unread ? 'font-extrabold text-ink' : 'font-semibold text-ink/55'}">${last ? `${last.who === 'ceo' ? 'Bạn: ' : ''}${U.esc(last.text)}` : 'Chưa có tin nhắn<span class="note">Chạm vào tên nghệ sĩ để hỏi thăm.</span>'}</span></span>
          ${unread ? `<span class="flex h-5 min-w-[20px] items-center justify-center rounded-full border-2 border-ink bg-rose px-1 text-[10px] font-extrabold text-white">${unread}</span>` : ''}</button>`);
        b.querySelector('[data-av]').replaceWith(UI.avatar(x.appearance, 38, x.title ? 'happy' : A().expression(x), 'shrink-0 rounded-full bg-cream'));
        b.onclick = () => { thread = x.id; Ph.refresh(); };
        list.appendChild(b);
      });
      el.appendChild(list);
    },
  });
  /* Nhân viên (thư ký, quản lý…) cũng nhắn cho Chủ tịch: có chức danh, không có hồ sơ nghệ sĩ */
  const nameOf = (x) => (x.title ? x.name : A().name(x));
  function chat(el, a) {
    G.Inbox.markRead(a.id);
    const t = G.Inbox.thread(a.id);
    const top = U.el(`<div class="sticky top-0 z-10 flex items-center gap-2 border-b-2 border-ink/20 bg-cream px-3 py-1.5">
      <button class="btn btn-sm px-2" data-back>← Danh sách</button><span data-av></span><span class="min-w-0 flex-1 truncate text-[13px] font-extrabold">${U.esc(nameOf(a))}${a.title ? ` <span class="chip bg-sky2">${a.title}</span>` : ''}</span>
      ${a.title ? '' : '<button class="btn btn-sm px-2" data-prof>Hồ sơ</button>'}</div>`);
    top.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 28, a.title ? 'happy' : A().expression(a), 'shrink-0 rounded-full bg-cream'));
    top.querySelector('[data-back]').onclick = () => { thread = null; Ph.refresh(); };
    if (!a.title) top.querySelector('[data-prof]').onclick = () => G.Profile.open(a);
    el.appendChild(top);
    const box = U.el('<div class="msg-font space-y-1.5 px-3 py-2" data-msgs></div>');
    let lastDay = null;
    if (!t.length) box.innerHTML = '<p class="py-4 text-center text-xs font-semibold text-ink/50">Chưa có tin nhắn nào.</p>';
    t.forEach((m) => {
      if (m.day !== lastDay) { box.insertAdjacentHTML('beforeend', `<p class="pt-1 text-center text-[10px] font-bold text-ink/40">${U.weekday(m.day)}, ${U.fmtDate(m.day)}</p>`); lastDay = m.day; }
      const me = m.who === 'ceo';
      box.insertAdjacentHTML('beforeend', `<div class="flex ${me ? 'justify-end' : 'justify-start'}"><p class="max-w-[80%] rounded-2xl border-2 border-ink px-2.5 py-1.5 text-[12px] font-semibold leading-snug ${me ? 'bg-[#D4ECFF]' : 'bg-white'}">${U.esc(m.text)}<span class="mt-0.5 block text-right text-[9px] font-bold text-ink/40">${U.fmtTime(m.minute)}</span></p></div>`);
    });
    el.appendChild(box);
    const pend = G.Inbox.pending(a.id);
    const foot = U.el('<div class="msg-font space-y-1.5 border-t-2 border-dashed border-ink/20 px-3 py-2"></div>');
    if (pend.length) {
      const m = pend[0];
      foot.insertAdjacentHTML('beforeend', '<p class="text-[11px] font-extrabold text-ink/60">Trả lời:</p>');
      D.INBOX[m.key].replies.forEach((r, i) => {
        const b = U.el(`<button class="btn btn-sm w-full justify-start text-left text-[12px]">${U.esc(r.label.replace(/\{(\w+)\}/g, (q, k) => (m.names && m.names[k]) || q))}${r.money ? ` <span class="ml-auto text-[10px] text-ink/50">${U.moneyShort(r.money)}</span>` : ''}</button>`);
        b.onclick = () => { const res = G.Inbox.reply(m.id, i); if (res && !res.ok) UI.toast(res.msg, 'warn'); Ph.refresh(); };
        foot.appendChild(b);
      });
    } else if (!a.title) {
      const ok = G.Inbox.canCheckin(a);
      const b = U.el(`<button class="btn btn-peach w-full" ${ok ? '' : 'disabled'}>${ok ? '💬 Nhắn hỏi thăm' : 'Hôm nay đã hỏi thăm rồi'}</button>`);
      b.onclick = () => { G.Inbox.checkin(a); Ph.refresh(); };
      foot.appendChild(b);
    }
    if (foot.children.length) el.appendChild(foot);
    requestAnimationFrame(() => { el.scrollTop = el.scrollHeight; });
  }

  /* ======================= CỬA HÀNG ======================= */
  let shopCat = 'Tất cả';
  Ph.register('shop', {
    label: 'Cửa hàng', icon: 'shop', bg: 'bg-butter', title: 'Cửa hàng', guide: 'shop',
    render(el) {
      const cats = ['Tất cả', ...new Set(D.SHOP_ITEMS.map((x) => x.cat))];
      const bar = U.el(`<div class="sticky top-0 z-10 flex gap-1 overflow-x-auto border-b-2 border-ink/20 bg-cream px-3 py-2">${cats.map((c) => `<button class="chip-select shrink-0 px-2 py-0.5 text-[11px]" data-c="${c}" aria-pressed="${shopCat === c}">${c}</button>`).join('')}</div>`);
      bar.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => { shopCat = b.dataset.c; Ph.refresh(); }));
      el.appendChild(bar);
      const grid = U.el('<div class="grid grid-cols-2 gap-2 p-3"></div>');
      D.SHOP_ITEMS.filter((it) => shopCat === 'Tất cả' || it.cat === shopCat).forEach((it) => {
        const left = G.Shop.left(it);
        const card = U.el(`<div class="px-card-flat flex flex-col bg-white p-2 ${left ? '' : 'opacity-60'}">
          <span class="text-3xl">${it.icon}</span>
          <p class="mt-1 text-[12px] font-extrabold leading-tight">${U.esc(it.name)}</p>
          <p class="mt-0.5 flex-1 text-[10px] font-bold text-ink/60">${U.esc(it.desc).replace(/ ?\((mỗi[^)]*)\)/, (_, t) => `<span class="note" data-h="${U.esc(it.name)}">${t}</span>`)}</p>
          <p class="mt-1 text-[10px] font-bold text-ink/45">Còn ${left}/${it.stock} tuần này</p>
          <button class="btn btn-sm btn-peach mt-1 w-full" ${left ? '' : 'disabled'}>${U.moneyShort(it.price)}</button></div>`);
        card.querySelector('button').onclick = () => buy(it);
        grid.appendChild(card);
      });
      el.appendChild(grid);
    },
  });
  async function buy(it) {
    if (it.target === 'artist' || it.target === 'fandom') return pick(it);
    const why = G.Shop.why(it, null);
    if (why) return UI.toast(why, 'warn');
    const ok = await UI.confirm({ title: `${it.icon} ${it.name}`, message: `Mua với giá <b>${U.money(it.price)}</b>? ${U.esc(it.desc)}.`, confirm: 'Mua' });
    if (!ok) return;
    const r = G.Shop.buy(it.key);
    UI.toast(r.msg, r.ok ? 'ok' : 'warn');
    G.Office.updateClock(); Ph.refresh();
  }
  function pick(it) {
    const list = G.Shop.targets(it);
    const body = U.el(`<div class="space-y-1.5"><p class="text-xs font-semibold text-ink/70">${U.esc(it.desc)} · ${U.money(it.price)}</p><div class="space-y-1.5" data-l></div></div>`);
    const m = UI.modal({ title: `${it.icon} Tặng ${U.esc(it.name.toLowerCase())} cho ai?`, body });
    const l = body.querySelector('[data-l]');
    if (!list.length) l.innerHTML = `<p class="py-3 text-center text-xs font-semibold text-ink/60">${it.target === 'fandom' ? 'Chưa có fandom nào.' : 'Không có ai nhận được.'}</p>`;
    list.forEach((e) => {
      const why = G.Shop.why(it, e);
      const isG = G.Fans.isGroup(e);
      const info = it.target === 'fandom' ? `Fandom ${U.esc(e.fandom.name)} · gắn bó ${Math.round(e.fandom.loyalty)}` : it.fx.stat ? Object.keys(it.fx.stat).map((k) => `${D.STATS[k].name} ${e.stats[k]}`).join(' · ') : `Thể lực ${e.stats.stamina} · Tâm trạng ${Math.round(e.mood)}`;
      const b = U.el(`<button class="px-card-flat flex w-full items-center gap-2 p-1.5 text-left ${why ? 'bg-[#F3EEE9]' : 'bg-white'}" ${why ? 'aria-disabled="true"' : ''}>
        <span data-av></span><span class="min-w-0 flex-1"><span class="block truncate text-xs font-extrabold">${U.esc(G.Fans.name(e))}</span>
        <span class="block text-[10px] font-bold ${why ? 'text-rose' : 'text-ink/60'}">${why ? U.esc(why) : info}</span></span></button>`);
      b.querySelector('[data-av]').replaceWith(isG ? G.Apps.entAvatar(e, 30) : UI.avatar(e.appearance, 30, A().expression(e), 'rounded bg-cream shrink-0'));
      b.onclick = () => {
        if (why) return UI.toast(why, 'warn');
        const r = G.Shop.buy(it.key, e.id);
        UI.toast(r.msg, r.ok ? 'ok' : 'warn');
        if (r.ok) { m.close(); G.Office.updateClock(); Ph.refresh(); }
      };
      l.appendChild(b);
    });
  }
})();
