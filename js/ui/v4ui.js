/* V4 – Giao diện: app Giải thưởng, app Phát sóng (thực tế, sống còn, livestream), tour trong app Sân khấu,
   lễ trao giải (thảm đỏ + sân khấu pixel), xin cưới, trò chuyện bạn cùng phòng, sự kiện ngẫu nhiên,
   fan chỉ trích công ty, kế hoạch chiều cao, nhãn gia đình trên hồ sơ & lịch livestream. */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;
  const F = () => G.Fans;
  const Ph = G.Phone;
  const V = (G.V4UI = {});
  const fill = (t, o = {}) => String(t).replace(/\{(\w+)\}/g, (m, k) => (o[k] !== undefined ? o[k] : m));

  /* ---------- Biểu tượng ứng dụng mới ---------- */
  if (G.Icons && G.Icons.ICONS) Object.assign(G.Icons.ICONS, {
    awards: [
      '............',
      '.kkkkkkkkkk.',
      'kykyyyyyykyk',
      'kykyYyyyykyk',
      '.kkyYyyyykk.',
      '..kyyyyyyk..',
      '...kyyyyk...',
      '....kyyk....',
      '.....kk.....',
      '....kyyk....',
      '...kkkkkk...',
      '...knnnnk...',
    ],
    broadcast: [
      '...k....k...',
      '....k..k....',
      '.....kk.....',
      'kkkkkkkkkkkk',
      'kBBBBBBBBkrk',
      'kBwBBBBBBkwk',
      'kBBBBBBBBkrk',
      'kBBBBBBBBkwk',
      'kBBBBBBBBkrk',
      'kkkkkkkkkkkk',
      '.kk......kk.',
      '............',
    ],
  });

  /* ---------- Khung sprite lớn ---------- */
  function sprite(ap, expr, size = 64) {
    const c = document.createElement('canvas');
    c.width = 32; c.height = 48; c.style.width = size + 'px'; c.style.height = Math.round(size * 1.5) + 'px';
    c.className = 'pixelated';
    G.Anim.register(c, () => ({ ap, expr }));
    return c;
  }
  const chip = (txt, bg = 'bg-white') => `<span class="chip ${bg}">${txt}</span>`;

  /* ===================================================================
     LỄ TRAO GIẢI: sân khấu pixel (canvas) + thảm đỏ + công bố từng hạng mục
     =================================================================== */
  function stageCanvas(d, people) {
    const Wd = 192, Ht = 116;
    const c = document.createElement('canvas');
    c.width = Wd; c.height = Ht;
    c.className = 'pixelated block w-full rounded-xl border-[3px] border-ink';
    c.style.imageRendering = 'pixelated';
    const ctx = c.getContext('2d');
    const confetti = [];
    let t = 0, alive = true, burst = 0;
    const sprites = people.map((ap, i) => ({ ap, x: -20 - i * 26, target: 40 + i * 24 }));
    const frames = sprites.map((sp) => G.Sprites.frameCanvas(sp.ap, 'joy', 0, false));
    function draw() {
      if (!alive || !c.isConnected && t > 5) { alive = false; return; }
      t++;
      // nền & rèm
      ctx.fillStyle = '#2A1838'; ctx.fillRect(0, 0, Wd, Ht);
      ctx.fillStyle = '#3B2450'; for (let x = 0; x < Wd; x += 8) ctx.fillRect(x, 0, 4, 46);
      ctx.fillStyle = '#B3263A'; ctx.fillRect(0, 0, 26, 80); ctx.fillRect(Wd - 26, 0, 26, 80);
      ctx.fillStyle = '#8A1C2D'; for (let x = 2; x < 26; x += 6) { ctx.fillRect(x, 0, 2, 80); ctx.fillRect(Wd - 26 + x, 0, 2, 80); }
      ctx.fillStyle = '#D9A62E'; ctx.fillRect(0, 0, Wd, 5);
      // bảng tên lễ trao giải
      ctx.fillStyle = d.color; ctx.fillRect(56, 9, 80, 16);
      ctx.fillStyle = '#2B1D1D'; ctx.fillRect(56, 9, 80, 1); ctx.fillRect(56, 24, 80, 1); ctx.fillRect(56, 9, 1, 16); ctx.fillRect(135, 9, 1, 16);
      ctx.fillStyle = '#FFF4D0'; ctx.fillRect(92, 12, 8, 10); ctx.fillStyle = '#FFD34D'; ctx.fillRect(93, 13, 6, 5); ctx.fillRect(95, 18, 2, 3);
      // đèn chiếu
      ctx.fillStyle = 'rgba(255,244,190,0.16)';
      [[46, Math.sin(t / 30) * 18], [146, Math.cos(t / 34) * 18]].forEach(([x0, dx]) => {
        ctx.beginPath(); ctx.moveTo(x0 - 3, 0); ctx.lineTo(x0 + 3, 0); ctx.lineTo(x0 + 26 + dx, 86); ctx.lineTo(x0 - 26 + dx, 86); ctx.closePath(); ctx.fill();
      });
      // sân khấu
      ctx.fillStyle = '#5A3E2B'; ctx.fillRect(20, 80, Wd - 40, 8);
      ctx.fillStyle = '#7A563C'; ctx.fillRect(20, 80, Wd - 40, 2);
      // thảm đỏ
      ctx.fillStyle = '#C62839'; ctx.beginPath(); ctx.moveTo(70, 88); ctx.lineTo(122, 88); ctx.lineTo(142, Ht); ctx.lineTo(50, Ht); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#E8505B'; ctx.fillRect(72, 88, 48, 2);
      // khán giả + lightstick
      for (let i = 0; i < 26; i++) {
        const x = 4 + i * 7.4, y = 98 + (i % 2) * 4;
        if (x > 46 && x < 142) continue;
        ctx.fillStyle = '#1B1226'; ctx.fillRect(x, y, 6, 18);
        ctx.fillStyle = ['#FF9DB0', '#8EC5FF', '#FFE48A', '#B79CF0', '#7ED6A5'][i % 5];
        ctx.fillRect(x + 2, y - 4 - ((t / 6 + i) % 4 < 2 ? 1 : 0), 2, 3);
      }
      // nghệ sĩ bước lên thảm đỏ
      sprites.forEach((sp, i) => {
        if (sp.x < sp.target) sp.x += 0.9;
        const bob = Math.floor(t / 8 + i) % 2;
        ctx.drawImage(frames[i], Math.round(sp.x), 50 - bob, 32, 48);
      });
      // pháo giấy
      if (burst > 0) {
        burst--;
        for (let i = 0; i < 6; i++) confetti.push({ x: U.ri(20, Wd - 20), y: -2, vy: U.rf(0.6, 1.6), vx: U.rf(-0.4, 0.4), c: U.pick(['#FFD34D', '#FF9DB0', '#8EC5FF', '#7ED6A5', '#FFFFFF']) });
      }
      for (let i = confetti.length - 1; i >= 0; i--) {
        const p = confetti[i];
        p.x += p.vx; p.y += p.vy;
        ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
        if (p.y > Ht) confetti.splice(i, 1);
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
    return { canvas: c, celebrate: () => { burst = 40; }, stop: () => { alive = false; } };
  }

  /* Chọn người dự lễ (dùng ở app và trong sự kiện) */
  V.attendForm = function (key, host, onSaved) {
    const aw = G.Awards.state();
    const d = G.Awards.def(key);
    const noms = G.Awards.mineNominees(key);
    const picked = new Set(aw.attend[key] || (aw.decided && aw.decided[key] ? [] : noms.map((x) => x.e.id)));
    const people = (e) => F().members(e).length;
    const render = () => {
      const cost = [...picked].reduce((t, id) => { const n = noms.find((x) => x.e.id === id); const already = (aw.attend[key] || []).includes(id); return t + (n && !already ? people(n.e) * d.fee : 0); }, 0);
      host.innerHTML = `<div class="space-y-1.5">${noms.map(({ e, cats }) => `<label class="flex cursor-pointer items-center gap-2 rounded-lg border-2 ${picked.has(e.id) ? 'border-ink bg-butter' : 'border-ink/30 bg-white'} p-1.5">
          <input type="checkbox" class="h-4 w-4 accent-[#7C5CFF]" data-id="${e.id}" ${picked.has(e.id) ? 'checked' : ''} />
          <span data-av="${e.id}"></span>
          <span class="min-w-0 flex-1"><span class="block truncate text-[12px] font-extrabold">${U.esc(F().name(e))}${F().isGroup(e) ? ` (${people(e)} người)` : ''}</span>
          <span class="block text-[10px] font-bold text-ink/60">${cats.map((c) => U.esc(c.cat)).join(' · ')}</span></span></label>`).join('') || '<p class="text-xs font-semibold text-ink/60">Công ty không có đề cử ở lễ này.</p>'}</div>
        ${noms.length ? `<p class="mt-2 text-[11px] font-bold text-ink/60">Phí làm tóc, trang điểm, trang phục: ${U.moneyShort(d.fee)}/người · thể lực −10 ngày dự lễ. ${d.popular ? 'Giải bình chọn: vắng mặt thường khó thắng.' : 'Có mặt được cộng điểm thiện cảm với ban giám khảo.'}</p>
        <button class="btn btn-peach mt-2 w-full" data-save>💄 Chốt danh sách${cost ? ` · ${U.money(cost)}` : ''}</button>` : ''}`;
      host.querySelectorAll('[data-av]').forEach((sl) => { const n = noms.find((x) => x.e.id === sl.dataset.av); if (n) sl.replaceWith(G.Apps.entAvatar(n.e, 30)); });
      host.querySelectorAll('input[data-id]').forEach((i) => (i.onchange = () => { if (i.checked) picked.add(i.dataset.id); else picked.delete(i.dataset.id); render(); }));
      const sv = host.querySelector('[data-save]');
      if (sv) sv.onclick = () => { const r = G.Awards.setAttend(key, [...picked]); UI.toast((r.ok ? '💄 ' : '') + r.msg, r.ok ? 'ok' : 'warn'); if (r.ok && onSaved) onSaved(); };
    };
    render();
  };

  V.ceremony = function (key, done) {
    const s = G.state;
    const d = G.Awards.def(key);
    const aw = G.Awards.state();
    const res = aw.results[key] || G.Awards.run(key) || [];
    const att = (aw.attend[key] || []).map((id) => A().byId(id) || G.Company.group(id)).filter(Boolean).flatMap((e) => F().members(e)).slice(0, 5);
    const body = U.el(`<div class="space-y-2">
      <div class="relative" data-stage><p class="absolute inset-x-0 top-[8%] z-10 text-center font-pixel text-[15px] leading-none text-ink">${U.esc(d.short)}</p></div>
      <p class="text-center text-[11px] font-bold text-ink/60">${U.weekday(s.day)}, ${U.fmtDate(s.day)} · ${U.esc(d.desc)}</p>
      <div data-step></div>
      <div class="flex gap-2"><button class="btn flex-1" data-skip>Xem nhanh kết quả</button><button class="btn btn-peach flex-[2]" data-next>🎬 Bước lên thảm đỏ</button></div>
    </div>`);
    const m = UI.modal({ title: `🏆 ${U.esc(d.name)}`, body, closable: false, headClass: 'bg-butter', onClose: () => { sc.stop(); done && done(); } });
    const sc = stageCanvas(d, att.map((x) => x.appearance));
    body.querySelector('[data-stage]').appendChild(sc.canvas);
    const step = body.querySelector('[data-step]');
    const next = body.querySelector('[data-next]');
    let i = -1, opened = false;
    const nomList = (r, reveal) => `<div class="rounded-xl border-[3px] border-ink bg-white p-2">
      <p class="text-[13px] font-extrabold">${r.grand ? '👑 ' : '🏅 '}${U.esc(r.cat)}</p>
      <ul class="mt-1 space-y-0.5">${r.list.map((n) => `<li class="flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[12px] font-bold ${reveal && n === r.winner ? 'bg-butter outline outline-2 outline-ink' : ''}">
        <span>${reveal && n === r.winner ? '🏆' : '•'}</span><span class="min-w-0 flex-1 truncate">${U.esc(n.name)}${n.work ? ` <span class="text-ink/50">– ${U.esc(n.work)}</span>` : ''}</span>${n.mine ? chip('Công ty bạn', 'bg-peach') : n.agency ? `<span class="text-[10px] text-ink/40">${U.esc(n.agency)}</span>` : ''}</li>`).join('')}</ul>
      ${reveal && r.winner.mine && r.winner.reward ? `<p class="mt-1.5 rounded-lg border-2 border-ink bg-mint px-2 py-1 text-[12px] font-extrabold">🎉 ${U.esc(r.winner.name)} thắng giải! Danh tiếng +${r.winner.reward.rep} · +${r.winner.reward.fans.toLocaleString('vi-VN')} fan</p>` : ''}
    </div>`;
    const speech = (r) => {
      const e = G.Awards.entityOf(r.winner);
      const m0 = e ? F().members(e)[0] : null;
      if (!m0) return '';
      return `<div class="mt-2 flex items-end gap-2"><span data-sp></span><div class="speech min-w-0 flex-1 text-[12px]">${U.esc(fill(U.pick(D.AWARD_SPEECH), { company: s.ceo.companyName, ceo: G.ceoFirst(), fandom: e.fandom ? e.fandom.name : 'các bạn fan' }))}</div></div>`;
    };
    const show = () => {
      if (i < 0) {
        step.innerHTML = `<div class="rounded-xl border-[3px] border-ink bg-[#FFF4D6] p-2 text-[12px] font-bold">${att.length ? `📸 ${att.map((x) => U.esc(A().name(x))).join(', ')} đang bước trên thảm đỏ. Phóng viên xếp hàng dài chờ chụp ảnh!` : 'Công ty không có ai dự lễ năm nay. Bạn theo dõi qua sóng truyền hình trực tiếp.'}</div>`;
        next.textContent = '🎤 Bắt đầu trao giải';
        return;
      }
      if (i >= res.length) {
        const wins = res.filter((r) => r.winner.mine);
        step.innerHTML = `<div class="rounded-xl border-[3px] border-ink ${wins.length ? 'bg-mint' : 'bg-white'} p-2"><p class="text-[13px] font-extrabold">${wins.length ? `🎉 ${s.ceo.companyName} mang về ${wins.length} giải!` : 'Năm nay chưa có giải nào, nhưng được đề cử đã là thành công.'}</p>
          ${wins.map((r) => `<p class="text-[12px] font-bold">🏆 ${U.esc(r.cat)}: ${U.esc(r.winner.name)}</p>`).join('')}
          <p class="mt-1 text-[11px] font-bold text-ink/60">Tin tức về lễ trao giải đã lên Phở bò và báo tháng sau.</p></div>`;
        next.textContent = 'Kết thúc lễ';
        return;
      }
      const r = res[i];
      step.innerHTML = nomList(r, opened) + (opened && r.winner.mine ? speech(r) : '');
      const sp = step.querySelector('[data-sp]');
      if (sp) { const e = G.Awards.entityOf(r.winner); sp.replaceWith(sprite(F().members(e)[0].appearance, 'joy', 52)); }
      next.textContent = opened ? (i === res.length - 1 ? 'Xem tổng kết' : 'Hạng mục tiếp theo →') : '✉️ Mở phong bì';
    };
    next.onclick = () => {
      if (i < 0) { i = 0; opened = false; show(); return; }
      if (i >= res.length) { m.close(); return; }
      if (!opened) { opened = true; if (res[i].winner.mine) sc.celebrate(); show(); return; }
      i++; opened = false; show();
    };
    body.querySelector('[data-skip]').onclick = () => { i = res.length; show(); if (res.some((r) => r.winner.mine)) sc.celebrate(); };
    show();
  };

  UI.EVENTS.awardNoms = function (ev, done) {
    const noms = G.Awards.mineNominees();
    const total = noms.reduce((t, x) => t + x.cats.length, 0);
    const detail = `<div class="space-y-1 rounded-xl border-[3px] border-ink bg-white p-2">${noms.length ? noms.map(({ e, cats }) => `<p class="text-[12px] font-bold">🏅 <b>${U.esc(F().name(e))}</b>: ${cats.map((c) => `${U.esc(c.cat)} <span class="text-ink/50">(${U.esc(G.Awards.def(c.award).short)})</span>`).join(', ')}</p>`).join('') : '<p class="text-[12px] font-bold text-ink/60">Năm nay công ty chưa có đề cử nào. Ra sản phẩm và đóng phim nhiều hơn để năm sau góp mặt nha!</p>'}
      <p class="pt-1 text-[11px] font-bold text-ink/60">Lịch lễ: ${D.AWARDS.slice().sort((a, b) => a.day - b.day).map((x) => `${x.short} ${x.day}/12`).join(' · ')}</p></div>`;
    G.NPC.dialog('dept', {
      closable: false,
      finalLabel: noms.length ? '🏆 Chọn người dự lễ' : 'Đã hiểu',
      finalClass: 'btn-butter',
      extraButtons: noms.length ? [{ label: 'Để sau', cls: 'flex-1', onClick: () => done() }] : [],
      steps: [{ text: noms.length ? `{Boss} ơi! Danh sách đề cử 6 lễ trao giải cuối năm vừa công bố. Công ty mình có <b>${total} đề cử</b>! Mình nên chọn ai đi dự để còn chuẩn bị trang phục nha.` : '{Boss} ơi, danh sách đề cử cuối năm vừa công bố rồi ạ.', detail, expr: noms.length ? 'joy' : 'normal' }],
      onDone: (ok) => { if (ok && noms.length) { done(); setTimeout(() => Ph.open('awards'), 80); } else done(); },
    });
  };
  UI.EVENTS.awardShow = function (ev, done) {
    const aw = G.Awards.state();
    if (!aw || aw.done[ev.key]) { done(); return; }
    const noms = G.Awards.mineNominees(ev.key);
    if (noms.length && !(aw.decided && aw.decided[ev.key])) {
      const d = G.Awards.def(ev.key);
      const host = U.el('<div></div>');
      const body = U.el(`<div class="space-y-2"><p class="text-sm font-semibold">Tối nay là <b>${U.esc(d.name)}</b>. Chọn ai sẽ bước lên thảm đỏ nhé.</p></div>`);
      body.appendChild(host);
      const skip = U.el('<button class="btn mt-1 w-full">Không ai đi, chỉ xem truyền hình</button>');
      body.appendChild(skip);
      let moved = false;
      const m = UI.modal({ title: `💄 Chuẩn bị dự ${U.esc(d.short)}`, body, closable: false, headClass: 'bg-butter' });
      const go = () => { if (moved) return; moved = true; m.close(); V.ceremony(ev.key, done); };
      V.attendForm(ev.key, host, go);
      skip.onclick = () => { G.Awards.setAttend(ev.key, []); go(); };
      return;
    }
    V.ceremony(ev.key, done);
  };

  /* ---------- App Giải thưởng ---------- */
  let awTab = null;
  Ph.register('awards', {
    label: 'Giải thưởng', icon: 'awards', bg: 'bg-butter', title: 'Giải thưởng cuối năm',
    badge: () => { const aw = G.state && G.Awards.active(); return aw ? D.AWARDS.filter((d) => !aw.done[d.key] && !(aw.decided && aw.decided[d.key]) && G.Awards.mineNominees(d.key).length).length : 0; },
    render(el) {
      const s = G.state;
      const aw = G.Awards.active();
      const y = U.dateParts(s.day).y;
      const hist = (s.awardHistory || []).slice().reverse();
      el.innerHTML = '';
      if (!aw) {
        el.innerHTML = `<div class="space-y-2 p-3">
          <div class="rounded-xl border-[3px] border-ink bg-white p-3"><p class="text-sm font-extrabold">📅 Mùa giải ${y}</p>
          <p class="mt-1 text-[12px] font-semibold text-ink/70">Đề cử công bố ngày <b>${D.AWARD_NOM_DAY.d}/${D.AWARD_NOM_DAY.m}</b>. Các lễ diễn ra trong tháng 12: ${D.AWARDS.slice().sort((a, b) => a.day - b.day).map((d) => `${d.short} (${d.day}/12)`).join(', ')}.</p>
          <p class="mt-1 text-[11px] font-bold text-ink/50">Album, phim phát hành từ 01/12 năm trước tới trước ngày công bố đề cử đều được xét.</p></div>
          <div class="grid grid-cols-2 gap-2">${D.AWARDS.map((d) => `<div class="rounded-xl border-2 border-ink p-2" style="background:${d.color}33"><p class="text-[12px] font-extrabold">${d.kind === 'music' ? '🎵' : '🎬'} ${U.esc(d.short)}</p><p class="text-[10px] font-bold text-ink/60">${U.esc(d.desc)}</p></div>`).join('')}</div>
          <div class="space-y-1.5">${D.AWARDS.map((d) => `<details class="rounded-xl border-2 border-ink/40 bg-white p-2"><summary class="cursor-pointer text-[12px] font-extrabold">📋 Điều kiện đề cử · ${U.esc(d.short)}</summary>${d.cats.map((c) => `<p class="mt-1 text-[11px] font-bold">${c.grand ? '👑' : '•'} ${U.esc(c.name)}: <span class="text-ink/60">${U.esc(G.Awards.reqText(c.by))}</span></p>`).join('')}</details>`).join('')}
          <p class="text-[10px] font-bold text-ink/50">Đạt điều kiện mới được xét, sau đó còn phải vượt các ngôi sao gạo cội trong ngành để vào top 5 đề cử.</p></div>
          ${histHtml(hist)}</div>`;
        return;
      }
      if (!awTab || !aw.noms[awTab]) awTab = D.AWARDS.slice().sort((a, b) => a.day - b.day).find((d) => !aw.done[d.key])?.key || D.AWARDS[0].key;
      const tabs = U.el(`<div class="sticky top-0 z-10 flex gap-1 overflow-x-auto border-b-2 border-ink/20 bg-cream px-3 py-2">${D.AWARDS.slice().sort((a, b) => a.day - b.day).map((d) => `<button class="chip-select shrink-0 px-2 py-0.5 text-[11px]" data-k="${d.key}" aria-pressed="${awTab === d.key}">${aw.done[d.key] ? '✓ ' : ''}${U.esc(d.short)}</button>`).join('')}</div>`);
      tabs.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { awTab = b.dataset.k; Ph.refresh(); }));
      el.appendChild(tabs);
      const d = G.Awards.def(awTab);
      const day = G.Awards.dayOf(aw.year, awTab);
      const box = U.el(`<div class="space-y-2 p-3">
        <div class="rounded-xl border-[3px] border-ink p-2" style="background:${d.color}44"><p class="text-sm font-extrabold">${U.esc(d.name)}</p>
          <p class="text-[11px] font-bold text-ink/70">${U.weekday(day)}, ${U.fmtDate(day)} · ${U.esc(d.desc)}</p></div>
        ${aw.done[awTab] ? '' : '<div class="rounded-xl border-[3px] border-ink bg-white p-2"><p class="mb-1 text-[12px] font-extrabold">💄 Người dự lễ</p><div data-att></div></div>'}
        <div class="space-y-2" data-cats></div>
      </div>`);
      el.appendChild(box);
      const att = box.querySelector('[data-att]');
      if (att) V.attendForm(awTab, att, () => Ph.refresh());
      const res = aw.results[awTab];
      const cats = box.querySelector('[data-cats]');
      (aw.noms[awTab] || []).forEach((c, k) => {
        const r = res && res[k];
        const by = (d.cats.find((x) => x.key === c.cat) || {}).by;
        cats.appendChild(U.el(`<div class="rounded-xl border-2 border-ink bg-white p-2"><p class="text-[12px] font-extrabold">${c.grand ? '👑 ' : '🏅 '}${U.esc(c.name)}</p>${by ? `<p class="text-[10px] font-bold text-ink/45">Điều kiện đề cử: ${U.esc(G.Awards.reqText(by))}</p>` : ''}
          <ul class="mt-0.5">${c.list.map((n) => `<li class="flex items-center gap-1 text-[11px] font-bold ${r && r.winner === n ? 'text-[#C2410C]' : ''}">${r && r.winner.id === n.id && r.winner.name === n.name ? '🏆' : '•'} <span class="min-w-0 flex-1 truncate">${U.esc(n.name)}${n.work ? ` <span class="text-ink/45">– ${U.esc(n.work)}</span>` : ''}</span>${n.mine ? chip('Của bạn', 'bg-peach') : ''}</li>`).join('')}</ul></div>`));
      });
      box.insertAdjacentHTML('beforeend', histHtml(hist));
    },
  });
  function histHtml(hist) {
    if (!hist.length) return '';
    return `<div class="rounded-xl border-2 border-ink bg-white p-2"><p class="text-[12px] font-extrabold">🏆 Tủ cúp của công ty (${hist.length})</p>${hist.slice(0, 20).map((h) => `<p class="text-[11px] font-bold">${h.y} · ${U.esc(h.award)} · ${U.esc(h.cat)}: <b>${U.esc(h.name)}</b></p>`).join('')}</div>`;
  }

  /* ===================================================================
     XIN CƯỚI
     =================================================================== */
  UI.EVENTS.marriage = function (ev, done, a) {
    const b = G.Drama.any(ev.otherId);
    if (!b || !G.Drama.partnerOf(a) || G.Drama.partnerOf(a).id !== b.id) { a.askedMarry = null; done(); return; }
    const npc = { name: A().name(a), tag: A().name(a), appearance: a.appearance, bg: 'bg-[#FFE6EF]' };
    const ceo = G.ceoFirst();
    const where = b.rival ? ` (${U.esc((G.Rivals.of(b) || {}).name || 'công ty khác')})` : '';
    const detail = `<div data-pair></div><p class="mt-2 text-[11px] font-bold text-ink/60">Hai bạn đã giữ 6 tim hơn ${D.MARRIAGE_DAYS} ngày. Đồng ý: công ty mừng cưới & lo truyền thông ${U.money(D.WEDDING_COST)}, fan idol có thể hụt hẫng. Phản đối: bạn ấy rất buồn, có thể chia tay, bị lộ chuyện hoặc đòi chấm dứt hợp đồng.</p>`;
    const m = G.Secretary.dialog({
      title: '💍 Một lời xin phép',
      npc, closable: false,
      finalLabel: '💍 Đồng ý', finalClass: 'btn-mint',
      extraButtons: [{ label: '✋ Phản đối', cls: 'flex-1 btn-rose', onClick: () => {
        const lines = G.Marriage.oppose(a, b);
        G.Secretary.dialog({ npc, closable: false, finalLabel: 'Đóng', steps: [{ text: U.esc(fill(U.pick(D.MARRIAGE_TEXT.oppose), { ceo })), detail: `<ul class="space-y-1">${lines.map((l) => `<li class="rounded-lg border-2 border-ink/70 bg-white px-2 py-1 text-xs font-bold">${U.esc(l)}</li>`).join('')}</ul>`, expr: 'sad' }], onDone: () => done() });
      } }],
      steps: [{ text: U.esc(fill(U.pick(D.MARRIAGE_TEXT.ask), { ceo, other: A().name(b) })) + where, detail, expr: 'normal' }],
      onDone: (ok) => {
        if (!ok) { done(); return; }
        const body = U.el(`<div class="space-y-2"><p class="text-sm font-semibold">Chọn ngày cưới cho <b>${U.esc(A().name(a))}</b> và <b>${U.esc(A().name(b))}</b>:</p>
          <div class="grid grid-cols-3 gap-2">${[30, 60, 90].map((n) => `<button class="btn btn-sm flex-col" data-n="${n}"><b>${n} ngày nữa</b><span class="text-[10px]">${U.fmtDate(G.state.day + n)}</span></button>`).join('')}</div></div>`);
        const md = UI.modal({ title: '💒 Chọn ngày cưới', body, closable: false, headClass: 'bg-[#FFE6EF]' });
        body.querySelectorAll('[data-n]').forEach((x) => (x.onclick = () => {
          md.close();
          const day = G.Marriage.approve(a, b, Number(x.dataset.n));
          G.Secretary.dialog({ npc, closable: false, finalLabel: 'Chúc mừng!', steps: [{ text: U.esc(fill(U.pick(D.MARRIAGE_TEXT.approve), { ceo, other: A().name(b) })), detail: `<p class="rounded-lg border-2 border-ink bg-mint px-2 py-1 text-xs font-bold">💍 Đám cưới ngày ${U.fmtDate(day)}. Lịch hôm đó đã được giữ trống.</p>`, expr: 'joy' }], onDone: () => done() });
        }));
      },
    });
    const slot = m.body.querySelector('[data-pair]');
    if (slot) {
      const box = U.el('<div class="flex items-center justify-center gap-3 rounded-xl border-[3px] border-ink bg-[#FFE6EE] p-2"></div>');
      [a, b].forEach((x, i) => { box.appendChild(UI.avatar(x.appearance, 48, 'joy', 'rounded-md bg-cream')); if (!i) box.appendChild(U.el('<span class="text-xl">💍</span>')); });
      slot.replaceWith(box);
    }
  };

  /* ===================================================================
     TRÒ CHUYỆN BẠN CÙNG PHÒNG
     =================================================================== */
  UI.EVENTS.roommate = function (ev, done) {
    const c = ev.conv;
    const a = A().byId(c.a), b = A().byId(c.b);
    if (!a || !b) { done(); return; }
    const title = { sibling: '🏠 Chuyện nhà ở ký túc xá', tense: '😶 Không khí hơi căng', barrier: '🌐 Nói chuyện bằng tay chân', tired: '🌙 Một tối mệt nhoài', memo: '🏠 Tâm sự sau giờ làm', friends: '🏠 Tối nay ở ký túc xá' }[c.kind] || '🏠 Ký túc xá';
    const body = U.el(`<div class="space-y-2">
      <div class="relative flex items-end justify-around rounded-xl border-[3px] border-ink px-2 pt-2" style="background:repeating-linear-gradient(0deg,#F2E2CF 0 6px,#EAD6BF 6px 12px)">
        <div class="flex flex-col items-center" data-a></div><div class="mb-6 text-2xl">🛏️</div><div class="flex flex-col items-center" data-b></div>
      </div>
      <div class="max-h-[240px] space-y-1.5 overflow-y-auto" data-lines aria-live="polite"></div>
      <button class="btn btn-peach w-full" data-next>Tiếp →</button>
    </div>`);
    const lab = (x) => `<span class="mt-0.5 max-w-[100px] truncate rounded border-2 border-ink bg-white px-1 text-[10px] font-extrabold">${U.esc(A().name(x))}</span>`;
    const exprOf = (who) => (c.kind === 'tense' ? 'sad' : c.kind === 'tired' ? 'tired' : who === 'a' ? 'happy' : 'joy');
    body.querySelector('[data-a]').append(sprite(a.appearance, exprOf('a'), 64)); body.querySelector('[data-a]').insertAdjacentHTML('beforeend', lab(a));
    body.querySelector('[data-b]').append(sprite(b.appearance, exprOf('b'), 64)); body.querySelector('[data-b]').insertAdjacentHTML('beforeend', lab(b));
    const box = body.querySelector('[data-lines]');
    let i = 0;
    const m = UI.modal({ title, body, closable: false, headClass: 'bg-lav' });
    const next = body.querySelector('[data-next]');
    const step = () => {
      if (i >= c.lines.length) { G.Roommate.apply(c); m.close(); UI.toast(c.close >= 0 ? `💗 ${A().name(a)} và ${A().name(b)} thân nhau hơn một chút.` : `😶 ${A().name(a)} và ${A().name(b)} vẫn còn khúc mắc.`, c.close >= 0 ? 'ok' : 'warn'); done(); return; }
      const l = c.lines[i++];
      const left = l.who === 'a';
      box.appendChild(U.el(`<div class="flex ${left ? 'justify-start' : 'justify-end'}"><p class="max-w-[82%] rounded-2xl border-2 border-ink px-2.5 py-1.5 text-[12.5px] font-semibold ${left ? 'bg-white' : 'bg-[#FFF4D6]'}"><b class="block text-[10px] text-ink/60">${U.esc(A().name(left ? a : b))}</b>${U.esc(l.text)}</p></div>`));
      box.scrollTop = box.scrollHeight;
      next.textContent = i >= c.lines.length ? 'Tắt đèn đi ngủ 🌙' : 'Tiếp →';
    };
    next.onclick = step;
    step();
  };

  /* ===================================================================
     SỰ KIỆN NGẪU NHIÊN
     =================================================================== */
  UI.EVENTS.randomEv = function (ev, done) {
    const r = G.RandomEv.revive(ev);
    if (!r) { done(); return; }
    const { def, ctx } = r;
    const who = [ctx.a, ...(ctx.ms || []), ...(ctx.pair || [])].filter((x) => x && x.appearance && !x.rival).slice(0, 3);
    const body = U.el(`<div class="space-y-2">
      <div class="flex items-end gap-2"><div class="flex shrink-0 gap-1" data-who></div><p class="min-w-0 flex-1 rounded-xl border-[3px] border-ink bg-white p-2 text-[13px] font-semibold leading-relaxed">${U.esc(def.text(ctx))}</p></div>
      <div class="space-y-1.5" data-ch></div></div>`);
    const wbox = body.querySelector('[data-who]');
    who.forEach((x) => wbox.appendChild(sprite(x.appearance, 'normal', who.length > 1 ? 44 : 60)));
    if (!who.length) wbox.innerHTML = `<span class="text-4xl">${def.icon}</span>`;
    let chosen = false;
    const m = UI.modal({ title: `${def.icon} ${def.cat}`, body, closable: false, headClass: 'bg-[#FFF4D6]' });
    const ch = body.querySelector('[data-ch]');
    def.choices.forEach((c) => {
      const b = U.el(`<button class="btn w-full flex-col items-start gap-0 py-2 text-left"><span class="text-[13px] font-extrabold">${U.esc(c.label)}</span><span class="text-[11px] font-bold text-ink/60">${U.esc(c.desc)}</span></button>`);
      b.onclick = () => {
        if (chosen) return;
        chosen = true;
        const lines = c.fx(ctx) || [];
        G.autosave();
        ch.innerHTML = `<ul class="space-y-1">${lines.map((l) => `<li class="rounded-lg border-2 border-ink/70 bg-white px-2 py-1 text-xs font-bold">${U.esc(l)}</li>`).join('')}</ul><button class="btn btn-peach mt-2 w-full" data-ok>Tiếp tục</button>`;
        ch.querySelector('[data-ok]').onclick = () => { m.close(); G.Office && G.Office.refresh(); done(); };
      };
      ch.appendChild(b);
    });
  };

  /* ===================================================================
     FAN CHỈ TRÍCH CÔNG TY
     =================================================================== */
  const CRITIC_FIX = {
    neglect: 'Nhận việc đối tác, ra nhạc, tổ chức sân khấu hoặc cho đi show thực tế là fan sẽ dịu lại.',
    overwork: 'Giảm lịch, xếp ngày nghỉ và thuê quản lý để bớt hao sức.',
    dorm: 'Vào app Ký túc xá xếp phòng hoặc nâng cấp ký túc xá.',
    scandal: 'Mở mục scandal để xử lý khủng hoảng (họp báo, xin lỗi, im lặng có chủ đích…).',
  };
  UI.EVENTS.criticism = function (ev, done, a) {
    G.NPC.dialog('dept', {
      closable: false, finalLabel: '📱 Xem trên Phở bò', finalClass: 'btn-sky',
      extraButtons: [{ label: 'Để em xử lý', cls: 'flex-1', onClick: () => done() }],
      steps: [{ text: `{Boss} ơi, fansite và tài khoản fan lớn của <b>${U.esc(A().name(a))}</b> đang đồng loạt chỉ trích công ty mình. ${U.esc(D.CRITIC_REASON[ev.kind] || '')}`, detail: `<p class="rounded-lg border-2 border-ink bg-white px-2 py-1.5 text-xs font-bold">💡 ${U.esc(CRITIC_FIX[ev.kind] || '')}<br/><span class="text-ink/60">Để lâu: uy tín công ty giảm (hiện ${G.Media.prestige()}/100), fandom bớt gắn bó, báo lá cải sẽ hóng chuyện.</span></p>`, expr: 'sad' }],
      onDone: (ok) => { done(); if (ok) setTimeout(() => Ph.open('pho'), 80); },
    });
  };

  /* ===================================================================
     APP PHÁT SÓNG: thực tế · sống còn · livestream
     =================================================================== */
  let bcTab = 'reality', bcArtist = null;
  Ph.register('broadcast', {
    label: 'Phát sóng', icon: 'broadcast', bg: 'bg-[#D4ECFF]', title: 'Truyền hình & Livestream',
    render(el) {
      const s = G.state;
      el.innerHTML = `<div class="sticky top-0 z-10 grid grid-cols-3 gap-1 border-b-2 border-ink/20 bg-cream px-3 py-2">
        ${[['reality', '📺 Thực tế'], ['survival', '⚔️ Sống còn'], ['live', '📡 Livestream']].map(([k, l]) => `<button class="chip-select px-1 text-[11px]" data-t="${k}" aria-pressed="${bcTab === k}">${l}</button>`).join('')}</div><div class="space-y-2 p-3" data-b></div>`;
      el.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { bcTab = b.dataset.t; Ph.refresh(); }));
      const host = el.querySelector('[data-b]');
      if (bcTab === 'reality') realityTab(host);
      else if (bcTab === 'survival') survivalTab(host);
      else liveTab(host);
      const ws = s.works.filter((w) => ['reality', 'survival'].includes(w.kind) && (w.status === 'active' || s.day - w.end < 20)).slice(-6).reverse();
      if (ws.length) host.insertAdjacentHTML('beforeend', `<h4 class="section-title pt-1">Đang & vừa phát sóng</h4>${ws.map(workCard).join('')}`);
    },
  });
  function workCard(w) {
    const s = G.state;
    let info = '';
    if (w.kind === 'reality' && w.type === 'fixed') info = `Đã quay ${w.eps.filter((x) => x.done).length}/${w.eps.length} tập · Cát-xê ${U.moneyShort(w.earned || 0)}`;
    else if (w.kind === 'reality') info = `Quay ${U.fmtDM(w.start)}${w.end > w.start ? `–${U.fmtDM(w.end)}` : ''}`;
    else if (w.kind === 'survival') info = w.entrants.map((x) => { const e = x.group ? G.Company.group(x.id) : A().byId(x.id); return e ? `${F().name(e)}: ${x.out ? `dừng tuần ${x.outWeek}` : x.final ? `hạng ${x.final} chung cuộc` : x.rank ? `hạng ${x.rank}/${w.field}` : 'chờ phát sóng'}` : ''; }).filter(Boolean).join(' · ') + ` · tuần ${w.week}/${D.SURVIVAL_SHOWS[w.type].weeks}`;
    return `<div class="rounded-lg border-2 border-ink/70 bg-white px-2 py-1.5 text-[11px] font-bold"><p class="truncate text-[12px] font-extrabold">${w.status === 'active' ? '🔴' : '✓'} ${U.esc(w.title)}</p><p class="text-ink/60">${U.esc(info)}</p></div>`;
  }
  function artistPicker(host, list, label) {
    if (!list.length) { host.insertAdjacentHTML('beforeend', `<p class="rounded-xl border-2 border-dashed border-ink/30 p-3 text-center text-xs font-semibold text-ink/60">${label}</p>`); return null; }
    if (!bcArtist || !list.some((a) => a.id === bcArtist)) bcArtist = list[0].id;
    const sel = U.el(`<div><label class="field-label" for="bcSel">Nghệ sĩ</label><select class="field py-1.5" id="bcSel">${list.map((a) => `<option value="${a.id}" ${a.id === bcArtist ? 'selected' : ''}>${U.esc(A().name(a))} · ${F().fmt(a.fans)} fan · Ứng biến ${a.stats.improv}</option>`).join('')}</select></div>`);
    sel.querySelector('select').onchange = (e) => { bcArtist = e.target.value; Ph.refresh(); };
    host.appendChild(sel);
    return list.find((a) => a.id === bcArtist);
  }
  function realityTab(host) {
    const list = G.state.artists.filter((a) => a.status === 'debuted' || a.publicized);
    host.insertAdjacentHTML('beforeend', '<p class="text-[11px] font-bold text-ink/60">Thực tế dựa nhiều vào <b>Ứng biến</b>: duyên thì được khen và có thêm fan thường, kém thì dễ bị chê. Khách mời cố định quay mỗi tuần một ngày, thu nhập đều nhưng giữ lịch.</p>');
    const a = artistPicker(host, list, 'Cần có nghệ sĩ đã công khai hoặc ra mắt.');
    if (!a) return;
    G.Broadcast.offers(a).forEach((o) => {
      const err = G.Broadcast.canReality(a, o.type);
      const card = U.el(`<div class="px-card-flat p-2 ${err ? 'bg-[#F3EEE9]' : 'bg-white'}">
        <div class="flex items-start justify-between gap-2"><p class="text-[12px] font-extrabold">📺 ${U.esc(o.show)}</p>${chip(o.type === 'fixed' ? 'Cố định' : 'Khách mời', o.type === 'fixed' ? 'bg-lav' : 'bg-sky2')}</div>
        <p class="text-[10px] font-bold text-ink/60">Thể loại ${U.esc(o.genre)} · ${o.type === 'fixed' ? `${o.weeks} tuần, mỗi tuần 1 ngày quay · ${U.moneyShort(o.perEp)}/tập` : `Quay ${o.days} ngày · Cát-xê ${U.moneyShort(o.pay)}`}</p>
        <button class="btn btn-sm btn-peach mt-1.5 w-full" ${err ? 'disabled' : ''}>${err ? U.esc(err) : 'Nhận lời'}</button></div>`);
      card.querySelector('button').onclick = () => { const r = G.Broadcast.reality(a, o); UI.toast((r.ok ? '📺 ' : '') + r.msg, r.ok ? 'ok' : 'warn'); G.Office.refresh(); Ph.refresh(); };
      host.appendChild(card);
    });
    host.insertAdjacentHTML('beforeend', '<p class="text-[10px] font-bold text-ink/45">Lời mời đổi mới mỗi tuần.</p>');
  }
  function survivalTab(host) {
    const s = G.state;
    ['trainee', 'idol'].forEach((type) => {
      const def = D.SURVIVAL_SHOWS[type];
      const open = G.Broadcast.survivalOpen(type);
      const cands = type === 'trainee' ? s.artists.filter((a) => a.status === 'trainee') : [...s.groups.filter((g) => g.status === 'debuted'), ...s.artists.filter((a) => a.status === 'debuted' && !G.Company.groupOf(a))];
      const pick = new Set();
      const card = U.el(`<div class="px-card-flat bg-white p-2">
        <p class="text-[13px] font-extrabold">⚔️ ${U.esc(def.name)} <span class="text-[10px] font-bold text-ink/50">${type === 'trainee' ? 'cho thực tập sinh' : 'cho ca sĩ / nhóm nhạc'}</span></p>
        <p class="text-[11px] font-bold text-ink/60">${U.esc(def.desc)} ${def.weeks} tuần · ${type === 'trainee' ? 'ở trại huấn luyện suốt mùa (không nhận việc khác)' : 'ghi hình 2 ngày mỗi tuần'} · xếp hạng mỗi tuần theo ${type === 'trainee' ? 'Hát, Nhảy, Ngoại hình, Ứng biến' : 'Hát, Nhảy, Ứng biến'}.</p>
        <div class="mt-1.5 space-y-1" data-l></div>
        <button class="btn btn-sm btn-peach mt-1.5 w-full" data-go ${open ? '' : 'disabled'}>${open ? 'Đăng ký tham gia' : 'Mùa này đã có người của công ty'}</button></div>`);
      const l = card.querySelector('[data-l]');
      if (!cands.length) l.innerHTML = `<p class="text-[11px] font-semibold text-ink/50">${type === 'trainee' ? 'Chưa có thực tập sinh.' : 'Chưa có nghệ sĩ / nhóm đã ra mắt.'}</p>`;
      cands.forEach((e) => {
        const err = G.Broadcast.canSurvival(e, type);
        const row = U.el(`<label class="flex items-center gap-2 rounded-lg border-2 border-ink/30 px-2 py-1 ${err ? 'opacity-50' : 'cursor-pointer'}"><input type="checkbox" class="h-4 w-4 accent-[#7C5CFF]" ${err || !open ? 'disabled' : ''} /><span class="min-w-0 flex-1 text-[12px] font-extrabold">${U.esc(F().name(e))}<span class="block text-[10px] font-bold text-ink/50">${err ? U.esc(err) : `${F().fmt(e.fans)} fan${F().isGroup(e) ? ` · ${e.members.length} thành viên` : ` · Hát ${e.stats.vocal} · Nhảy ${e.stats.dance}`}`}</span></span></label>`);
        row.querySelector('input').onchange = (ev) => { if (ev.target.checked) pick.add(e); else pick.delete(e); };
        l.appendChild(row);
      });
      card.querySelector('[data-go]').onclick = async () => {
        if (!pick.size) { UI.toast('Chọn ít nhất một người.', 'warn'); return; }
        if (type === 'trainee' && pick.size > 3) { UI.toast('Mỗi công ty gửi tối đa 3 thực tập sinh.', 'warn'); return; }
        if (type === 'idol' && pick.size > 1) { UI.toast('Mỗi mùa chỉ gửi một nghệ sĩ hoặc một nhóm.', 'warn'); return; }
        const ok = await UI.confirm({ title: def.name, message: `Gửi <b>${[...pick].map((e) => U.esc(F().name(e))).join(', ')}</b> tham gia ${def.weeks} tuần?${type === 'idol' ? ' Thắng thì danh tiếng tăng vọt, thua sớm dễ bị chê.' : ' Lọt top 7 sẽ vào nhóm dự án và ra mắt cực kỳ được chú ý.'}`, confirm: 'Đăng ký' });
        if (!ok) return;
        const r = G.Broadcast.survival(type, [...pick]);
        UI.toast((r.ok ? '⚔️ ' : '') + r.msg, r.ok ? 'ok' : 'warn'); G.Office.refresh(); Ph.refresh();
      };
      host.appendChild(card);
    });
  }
  function liveTab(host) {
    const s = G.state;
    const list = s.artists.filter((a) => a.status === 'debuted' || a.publicized);
    host.insertAdjacentHTML('beforeend', '<p class="text-[11px] font-bold text-ink/60">Livestream lúc 20:00, dài 1–2 giờ, ít hao sức và không chiếm lịch tập. Tăng <b>fan cứng</b> và độ gắn bó của fandom. Ứng biến cao dễ có khoảnh khắc hài hước lan truyền; ứng biến quá thấp thì đôi khi lỡ lời.</p>');
    const a = artistPicker(host, list, 'Cần có nghệ sĩ đã công khai hoặc ra mắt.');
    if (!a) return;
    const form = U.el(`<form class="space-y-2 rounded-xl border-2 border-dashed border-ink/40 p-2" novalidate>
      <div class="grid grid-cols-2 gap-2"><div><label class="field-label" for="lvDay">Ngày</label><input class="field px-2 py-1.5 text-xs" type="date" id="lvDay" name="day" min="${U.isoOf(s.day)}" value="${U.isoOf(s.minute >= 20 * 60 ? s.day + 1 : s.day)}" /></div>
      <div><label class="field-label" for="lvH">Thời lượng</label><select class="field py-1.5" id="lvH" name="h"><option value="1">1 giờ</option><option value="2">2 giờ</option></select></div></div>
      <p class="field-error hidden" data-err></p><button class="btn btn-peach w-full" type="submit">📡 Hẹn livestream</button></form>`);
    form.onsubmit = (e) => {
      e.preventDefault();
      const day = U.dayFromIso(form.day.value);
      const r = day === null ? { ok: false, msg: 'Chọn ngày.' } : G.Broadcast.addLive(a, day, Number(form.h.value));
      if (!r.ok) { const er = form.querySelector('[data-err]'); er.textContent = r.msg; er.classList.remove('hidden'); return; }
      UI.toast('📡 ' + r.msg, 'ok'); Ph.refresh();
    };
    host.appendChild(form);
    const up = (s.lives || []).filter((l) => !l.done && l.day >= s.day).sort((x, y) => x.day - y.day);
    const past = (s.lives || []).filter((l) => l.done && l.note).slice(-4).reverse();
    host.insertAdjacentHTML('beforeend', `<h4 class="section-title pt-1">Lịch livestream sắp tới</h4>${up.length ? up.map((l) => { const x = A().byId(l.artistId); return `<div class="flex items-center gap-2 rounded-lg border-2 border-ink/60 bg-white px-2 py-1 text-[11px] font-bold"><span class="flex-1">📡 ${U.esc(x ? A().name(x) : '?')} · ${U.weekday(l.day)} ${U.fmtDM(l.day)} · 20:00 · ${l.hours} giờ</span><button class="btn btn-sm" data-cancel="${l.id}">Hủy</button></div>`; }).join('') : '<p class="text-[11px] font-semibold text-ink/50">Chưa có lịch nào.</p>'}
      ${past.length ? `<h4 class="section-title pt-1">Vừa livestream</h4>${past.map((l) => `<p class="text-[11px] font-bold text-ink/70">• ${U.fmtDM(l.day)}: ${U.esc(l.note)}</p>`).join('')}` : ''}`);
    host.querySelectorAll('[data-cancel]').forEach((b) => (b.onclick = () => { G.Broadcast.cancelLive(b.dataset.cancel); UI.toast('Đã hủy lịch livestream.'); Ph.refresh(); }));
  }

  /* ===================================================================
     TOUR TRONG APP SÂN KHẤU
     =================================================================== */
  const stageDef = Ph.APPS.stage;
  if (stageDef) {
    const orig = stageDef.render;
    let tourScale = 'std';
    stageDef.render = function (el) {
      orig(el);
      const sel = el.querySelector('#ownSel');
      const ents = [...G.state.groups.filter((g) => g.status === 'debuted'), ...G.state.artists.filter((a) => a.status === 'debuted')];
      const e = sel ? ents.find((x) => x.id === sel.value) : null;
      if (!e) return;
      const box = U.el(`<div class="mx-3 mb-3 mt-3 space-y-2"><h4 class="section-title">🌍 Concert lớn & World Tour</h4>
        <p class="text-[10px] font-bold text-ink/60">Thành viên nói được tiếng nơi diễn (mức khá trở lên): +20% vé và fan quốc tế ở điểm đó. Đêm diễn hao thể lực nặng.</p>
        <div class="flex gap-1">${D.TOUR_SCALE.map((x) => `<button class="chip-select flex-1 px-1 text-[11px]" data-sc="${x.key}" aria-pressed="${tourScale === x.key}" title="${U.esc(x.desc)}">${x.name}</button>`).join('')}</div><div class="space-y-2" data-tl></div></div>`);
      box.querySelectorAll('[data-sc]').forEach((b) => (b.onclick = () => { tourScale = b.dataset.sc; Ph.refresh(); }));
      const tl = box.querySelector('[data-tl]');
      const cur = G.Tours.active(e);
      if (cur) tl.appendChild(U.el(`<div class="rounded-lg border-2 border-ink bg-[#FFE6F2] p-2 text-[11px] font-bold"><p class="text-[12px] font-extrabold">✈️ ${U.esc(cur.title)}</p>${cur.stops.map((st) => `<p>${st.done ? (st.cancelled ? '✗' : '✓') : '•'} ${U.esc(st.city)} · ${U.fmtDM(st.day)}${st.done && !st.cancelled ? ` · ${st.sold.toLocaleString('vi-VN')} vé · ${U.moneyShort(st.rev)}` : ''}${G.Tours.speaks(e, st.lang) ? ' 🗣️' : ''}</p>`).join('')}</div>`));
      D.TOUR_KEYS.forEach((k) => {
        const t = D.TOURS[k];
        const miss = G.Tours.reqMiss(e, k);
        const stops = G.Tours.plan(e, k);
        const est = G.Tours.estimate(e, k, tourScale, stops);
        const card = U.el(`<div class="px-card-flat p-2 ${miss.length ? 'bg-[#F3EEE9]' : 'bg-white'}">
          <div class="flex items-start justify-between gap-2"><p class="text-[12px] font-extrabold">${miss.length ? '🔒 ' : ''}${t.icon} ${U.esc(t.name)}</p>${chip(`≥ ${F().fmt(t.fans)} fan${t.rep ? ` · DT ≥ ${t.rep}` : ''}`, miss.length ? 'bg-white' : 'bg-mint')}</div>
          <p class="text-[10px] font-bold text-ink/60">Chi phí ${U.moneyShort(t.cost[0])}–${U.moneyShort(t.cost[1])} · Doanh thu dự kiến ${U.moneyShort(t.revenue[0])}–${U.moneyShort(t.revenue[1])}+ · ${t.n} điểm · tập dượt ${t.prep} ngày</p>
          ${miss.length ? `<p class="text-[10px] font-bold text-rose">Thiếu: ${U.esc(miss.join(', '))}</p>` : `<p class="text-[10px] font-bold">Lộ trình: ${stops.map((st) => `${U.esc(st.city)}${G.Tours.speaks(e, st.lang) ? ' 🗣️' : ''}`).join(' → ')}</p>
          <p class="text-[10px] font-bold">Mức ${D.TOUR_SCALE.find((x) => x.key === tourScale).name.toLowerCase()}: chi ${U.moneyShort(est.cost)} · ước thu ~${U.moneyShort(Math.round(est.rev * G.Works.share(F().members(e).map((m) => m.id))))} · lấp đầy ~${Math.round(est.fill * 100)}%${est.langStops ? ` · ${est.langStops} điểm nói được tiếng bản địa` : ''}</p>`}
          <button class="btn btn-sm btn-peach mt-1.5 w-full" ${miss.length || cur ? 'disabled' : ''}>${cur ? 'Đang có tour' : 'Khởi động tour'}</button></div>`);
        card.querySelector('button').onclick = async () => {
          const ok = await UI.confirm({ title: t.name, message: `Chi <b>${U.money(est.cost)}</b> dàn dựng (trả ngay). ${stops.length} đêm diễn: ${stops.map((x) => U.esc(x.city)).join(', ')}.`, confirm: 'Khởi động' });
          if (!ok) return;
          const r = G.Tours.start(e, k, tourScale, stops);
          UI.toast((r.ok ? '✈️ ' : '') + r.msg, r.ok ? 'ok' : 'warn'); G.Office.refresh(); Ph.refresh();
        };
        tl.appendChild(card);
      });
      el.appendChild(box);
    };
  }

  /* ===================================================================
     KẾ HOẠCH CHIỀU CAO
     =================================================================== */
  V.heightModal = function (a, after) {
    const body = document.createElement('div');
    const m = UI.modal({ title: `📏 Tăng chiều cao – ${U.esc(A().name(a))}`, body, headClass: 'bg-sky2', onClose: () => after && after() });
    const render = () => {
      const g = G.Height.plan(a);
      const ok = G.Height.eligible(a);
      const row = (k, on, extra = '') => {
        const p = D.HEIGHT_PLANS[k];
        return `<div class="px-card-flat flex items-center gap-2 bg-white p-2"><span class="text-2xl">${p.icon}</span><div class="min-w-0 flex-1"><p class="text-[12px] font-extrabold">${p.name}</p><p class="text-[10px] font-bold text-ink/60">${p.desc}</p>${extra}</div>
          ${k === 'sports' ? '' : `<button class="btn btn-sm ${on ? 'btn-mint' : ''}" data-k="${k}" aria-pressed="${on}" ${ok ? '' : 'disabled'}>${on ? 'Đang áp dụng' : 'Bật'}</button>`}</div>`;
      };
      body.innerHTML = `<div class="space-y-2">
        <p class="text-[12px] font-bold">Chiều cao hiện tại <b>${String(a.height).replace('.', ',')} cm</b> · ${A().age(a)} tuổi${g.total ? ` · đã tăng thêm ${String(g.total).replace('.', ',')} cm nhờ kế hoạch` : ''}</p>
        ${ok ? '' : '<p class="rounded-lg border-2 border-ink bg-[#FFE6E8] px-2 py-1 text-[11px] font-bold">Đã đủ 18 tuổi, kế hoạch tự khóa.</p>'}
        ${row('nutrition', g.nutrition)}
        ${row('sports', false, `<p class="text-[10px] font-extrabold text-[#2F8F5B]">Tháng này: ${g.sessions || 0}/${D.HEIGHT_SPORT_FULL} buổi</p>`)}
        ${row('sleep', g.sleep)}
        <p class="text-[10px] font-bold text-ink/50">Ba kế hoạch dùng chung được. Chiều cao đo vào cuối tháng; cân nặng cũng thay đổi theo nên chỉ số cơ thể (ẩn) tự tính lại.</p>
        ${ok ? '<button class="btn btn-sky w-full" data-sched>📅 Xếp lịch thể thao trên Lịch</button>' : ''}</div>`;
      body.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; G.Height.toggle(a, b.dataset.k, on); UI.toast(on ? `✅ Bật ${D.HEIGHT_PLANS[b.dataset.k].name.toLowerCase()}.` : 'Đã tắt.', 'ok'); render(); }));
      const sch = body.querySelector('[data-sched]');
      if (sch) sch.onclick = () => { m.close(); G.SchedUI.dayModal(a, G.state.day, () => {}, 'growth'); };
    };
    render();
  };

  /* ===================================================================
     LỊCH: đánh dấu livestream + mục "Lịch đặc biệt" trong hộp thêm lịch theo ngày
     =================================================================== */
  V.calMarks = function (a, track, from, to, COL, redraw) {
    const s = G.state;
    (s.lives || []).forEach((l) => {
      if (l.artistId !== a.id || l.day < from || l.day > to) return;
      const b = U.el(`<button class="tl-bar absolute z-[5] flex items-center justify-center rounded border-2 border-ink bg-[#FFD6E8] text-[10px]" style="left:${(l.day - from) * COL + COL - 20}px;top:1px;width:18px;height:14px;padding:0" title="Livestream ${l.hours} giờ lúc 20:00 ${U.fmtDM(l.day)}${l.done ? ' (đã xong)' : ''}" aria-label="Livestream ${U.fmtDM(l.day)}">📡</button>`);
      b.onclick = async (ev) => {
        ev.stopPropagation();
        if (l.done) { UI.toast(l.note ? `📡 ${l.note}` : 'Buổi livestream đã diễn ra.'); return; }
        const ok = await UI.confirm({ title: '📡 Livestream', message: `${U.esc(A().name(a))} livestream ${l.hours} giờ lúc 20:00 ngày ${U.fmtDate(l.day)}. Hủy lịch này?`, confirm: 'Hủy lịch', cancel: 'Giữ lại' });
        if (ok) { G.Broadcast.cancelLive(l.id); redraw(); }
      };
      track.appendChild(b);
    });
  };
  V.daySpecial = function (a, day, close) {
    const s = G.state;
    const pub = a.status === 'debuted' || a.publicized;
    const box = U.el(`<div class="space-y-1.5 rounded-xl border-2 border-ink/40 bg-[#F4F9FF] p-2"><p class="field-label">Lịch đặc biệt</p>
      ${pub ? `<div class="flex items-center gap-1.5"><select class="field flex-1 py-1 text-xs" aria-label="Thời lượng livestream" data-h><option value="1">Livestream 1 giờ (20:00)</option><option value="2">Livestream 2 giờ (20:00)</option></select><button class="btn btn-sm btn-peach" data-live>📡 Hẹn</button></div>
      <div class="grid grid-cols-2 gap-1.5"><button class="btn btn-sm" data-tv>📺 Show thực tế</button><button class="btn btn-sm" data-sv>⚔️ Show sống còn</button></div>` : a.status === 'trainee' ? '<button class="btn btn-sm w-full" data-sv>⚔️ Show sống còn cho thực tập sinh</button>' : ''}
      ${G.Height.eligible(a) ? '<button class="btn btn-sm w-full" data-hg>📏 Kế hoạch tăng chiều cao</button>' : ''}</div>`);
    if (pub) box.querySelector('[data-live]').onclick = () => { const r = G.Broadcast.addLive(a, day, Number(box.querySelector('[data-h]').value)); UI.toast((r.ok ? '📡 ' : '') + r.msg, r.ok ? 'ok' : 'warn'); if (r.ok) close(); };
    const tv = box.querySelector('[data-tv]'), sv = box.querySelector('[data-sv]');
    if (tv) tv.onclick = () => { bcTab = 'reality'; bcArtist = a.id; close(true); Ph.open('broadcast'); };
    if (sv) sv.onclick = () => { bcTab = 'survival'; close(true); Ph.open('broadcast'); };
    const hg = box.querySelector('[data-hg]');
    if (hg) hg.onclick = () => { close(true); V.heightModal(a); };
    return box;
  };

  /* ===================================================================
     HỒ SƠ: nhãn gia đình, hôn nhân, chiều cao, cúp
     =================================================================== */
  V.familyChip = function (a, o) {
    const t = G.Family.tag(a, o);
    if (!t) return '';
    const bg = t === 'spouse' ? 'bg-[#FFE6EF]' : t === 'exspouse' ? 'bg-[#EEE9E4]' : 'bg-[#E6F4EA]';
    return `<span class="chip ${bg} !px-1 !py-0 text-[10px]">${G.Family.icon(a, o)} ${U.esc(G.Family.label(a, o))}</span>`;
  };
  V.familyRow = function (a, row) {
    const s = G.state;
    const fam = G.Family.list(a);
    if (!fam.length) return '';
    return row('Gia đình', fam.map(({ o }) => `<span class="block">${G.Family.icon(a, o)} ${U.esc(G.Family.label(a, o))}: <b>${U.esc(A().name(o))}</b>${o.rival ? ` <span class="text-ink/50">(${U.esc((G.Rivals.of(o) || { name: 'tự do' }).name)})</span>` : s.artists.includes(o) ? ' <span class="text-ink/50">(cùng công ty)</span>' : ''}</span>`).join(''));
  };
  V.infoRows = function (a, row) {
    const s = G.state;
    const out = [];
    out.push(V.familyRow(a, row));
    const fam = [];
    if (fam.length) out.push(row('Gia đình', fam.map(({ o }) => `<span class="block">${G.Family.icon(a, o)} ${U.esc(G.Family.label(a, o))}: <b>${U.esc(A().name(o))}</b>${o.rival ? ` <span class="text-ink/50">(${U.esc((G.Rivals.of(o) || { name: 'tự do' }).name)})</span>` : s.artists.includes(o) ? ' <span class="text-ink/50">(cùng công ty)</span>' : ''}</span>`).join('')));
    const wd = (s.weddings || []).find((w) => !w.done && (w.a === a.id || w.b === a.id));
    if (wd) out.push(row('Đám cưới', `💒 Ngày ${U.fmtDate(wd.day)}`));
    if (G.Height.eligible(a)) {
      const g = a.growth || {};
      const on = [g.nutrition && '🥛 dinh dưỡng', g.sleep && '🌙 ngủ sớm', (g.sessions || 0) > 0 && `🏀 ${g.sessions} buổi thể thao`].filter(Boolean);
      out.push(row('Chiều cao', `${on.length ? on.join(' · ') : '<span class="text-ink/50">Chưa có kế hoạch</span>'} <button class="ml-1 rounded border-2 border-ink bg-sky2 px-1 text-[11px] font-bold" data-height>📏 Kế hoạch</button>`));
    }
    if ((a.trophies || []).length) out.push(row('Giải thưởng', a.trophies.slice(-5).reverse().map((t) => `<span class="block">🏆 ${t.y} · ${U.esc(t.award)}: ${U.esc(t.cat)}</span>`).join('')));
    if (a.projectGroup && a.projectGroup.until > s.day) out.push(row('Nhóm dự án', `⭐ Thành viên nhóm dự án "${U.esc(a.projectGroup.show)}" tới ${U.fmtDate(a.projectGroup.until)}`));
    if (a.critic) out.push(row('Fan lên tiếng', `<span class="text-rose">📢 ${U.esc(D.CRITIC_REASON[a.critic.type] || '')}</span>`));
    const fs = G.Media.fansitesOf(a);
    const fmiss = G.Media.fansiteMiss(a);
    const nextTxt = fmiss.length && fmiss[0] !== 'Đã đủ 5 trạm' ? `<span class="block text-[11px] text-ink/50">${fs.length ? 'Trạm tiếp theo' : 'Fan sẽ lập fansite khi đủ'}: ${fmiss.map(U.esc).join(' · ')}</span>` : !fmiss.length && fs.length < 5 ? '<span class="block text-[11px] text-[#2F8F5B]">Đã đủ điều kiện, fan có thể lập trạm mới bất cứ lúc nào</span>' : '';
    out.push(row('Fansite', fs.map((f) => `<span class="block">${f.big ? '💗' : '📸'} ${U.esc(f.name)}${f.status === 'rest' ? ' <span class="text-ink/50">(tạm nghỉ)</span>' : f.status === 'closed' ? ' <span class="text-rose">(đã đóng)</span>' : ''}</span>`).join('') + nextTxt));
    return out.join('');
  };

  /* Thăm nhà cùng người thân (mỗi 30 ngày một lần) */
  V.familyVisit = function (a, o) {
    const s = G.state;
    if ((a.lastFamilyVisit || -99) > s.day - 30) return { ok: false, msg: 'Tháng này đã về thăm nhà rồi.' };
    if (!G.canAfford(2000000)) return { ok: false, msg: 'Không đủ tiền.' };
    G.spend(2000000, `Về thăm gia đình – ${A().name(a)}`);
    a.lastFamilyVisit = s.day;
    A().addCloseness(a, o.id, U.ri(12, 24));
    a.mood = U.clamp(a.mood + 10, 0, 100);
    if (!o.rival) { o.lastFamilyVisit = s.day; o.mood = U.clamp(o.mood + 10, 0, 100); }
    const line = U.pick(D.FAMILY_TALK[G.Family.tag(a, o)] || D.FAMILY_TALK.cousin);
    A().diary(a, `Về thăm nhà cùng ${A().name(o)}. ${fill(line, { other: A().name(o), ceo: G.ceoFirst() })}`);
    if (U.chance(0.3) && G.Media && (a.status === 'debuted' || a.publicized)) G.Media.post('kenhsao', `⚡ ${A().name(a)} và ${A().name(o)} được bắt gặp về quê ăn cơm cùng gia đình, dễ thương quá`, a, { pool: 'praise' });
    G.autosave();
    return { ok: true, msg: `🏠 ${A().name(a)} và ${A().name(o)} về thăm nhà, vui hẳn lên.`, line: fill(line, { other: A().name(o), ceo: G.ceoFirst() }) };
  };
})();
