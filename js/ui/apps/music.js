/* Ứng dụng: Nhóm nhạc (2–24 thành viên, unit, vai trò), Âm nhạc (sản xuất album/OST/collab/feat), Sân khấu (biểu diễn) */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;
  const F = () => G.Fans;
  const Co = () => G.Company;
  const Ph = G.Phone;
  const Apps = (G.Apps = G.Apps || {});

  const ROLE_COLORS = { Vocal: 'bg-[#FFD0E0]', Dancer: 'bg-butter', Visual: 'bg-lav', Center: 'bg-mint' };
  const roleChip = (r) => `<span class="chip ${ROLE_COLORS[Object.keys(ROLE_COLORS).find((k) => r.includes(k))] || 'bg-white'} px-1 text-[9px]">${r}</span>`;
  Apps.roleChip = roleChip;

  /* ================= NHÓM NHẠC ================= */
  let createMode = false, createGender = 'Nữ', createPick = [], createName = '';

  function groups(el) {
    const s = G.state;
    if (createMode) { createForm(el); return; }
    el.innerHTML = `<div class="p-3">
      <button class="btn btn-peach w-full" data-new>＋ Thành lập nhóm mới</button>
      
      <div class="mt-3 space-y-2" data-list></div></div>`;
    el.querySelector('[data-new]').onclick = () => { createMode = true; createPick = []; createName = ''; Ph.refresh(); };
    const list = el.querySelector('[data-list]');
    if (!s.groups.length) list.innerHTML = '<p class="rounded-xl border-[3px] border-dashed border-ink/30 p-4 text-center text-xs font-semibold text-ink/60">Chưa có nhóm nhạc nào.</p>';
    s.groups.forEach((g) => {
      const card = U.el(`<button class="px-card block w-full bg-white p-2 text-left">
        <div class="flex items-center gap-2"><span data-av></span>
          <div class="min-w-0 flex-1"><p class="truncate text-sm font-extrabold">${U.esc(g.name)} <span class="chip ${g.status === 'debuted' ? 'bg-butter' : 'bg-mint'}">${g.status === 'debuted' ? '★ Đã ra mắt' : 'Chuẩn bị ra mắt'}</span></p>
          <p class="text-[10px] font-bold text-ink/60">Nhóm ${g.gender === 'Nữ' ? 'nữ' : 'nam'} · ${g.members.length} thành viên · ${g.units.length} unit · ${G.Fans.fmt(g.fans)} fan${g.fandom ? ` · 💖 ${U.esc(g.fandom.name)}` : ''}</p></div></div>
        <div class="mt-1.5 flex -space-x-1" data-faces></div></button>`);
      card.querySelector('[data-av]').replaceWith(Apps.entAvatar(g, 40));
      const faces = card.querySelector('[data-faces]');
      g.members.slice(0, 12).forEach((id) => { const m = A().byId(id); if (m) faces.appendChild(UI.avatar(m.appearance, 22, 'happy', 'rounded-full border-2 border-ink bg-cream')); });
      card.onclick = () => Apps.openGroup(g);
      list.appendChild(card);
    });
  }

  function createForm(el) {
    const s = G.state;
    const pool = G.Eval.sort(s.artists.filter((a) => !a.groupId && a.gender === createGender));
    el.innerHTML = `<div class="p-3">
      <label class="field-label" for="gName">Tên nhóm</label>
      <input class="field" id="gName" maxlength="20" placeholder="Ví dụ: Mầm Xanh" value="${U.esc(createName)}" />
      <div class="mt-2 grid grid-cols-2 gap-1"><button class="chip-select" data-g="Nữ" aria-pressed="${createGender === 'Nữ'}">Nhóm nữ</button><button class="chip-select" data-g="Nam" aria-pressed="${createGender === 'Nam'}">Nhóm nam</button></div>
      <p class="field-label mt-2">Chọn thành viên (${createPick.length}/${D.GROUP_MAX})</p>
      <div class="space-y-1" data-pool>${pool.length ? '' : `<p class="text-xs font-semibold text-ink/60">Không còn nghệ sĩ ${createGender.toLowerCase()} nào chưa vào nhóm.</p>`}</div>
      <p class="field-error hidden" data-err></p>
      <div class="mt-3 flex gap-2"><button class="btn flex-1" data-cancel>Hủy</button><button class="btn btn-peach flex-[2]" data-ok>Thành lập</button></div></div>`;
    const name = el.querySelector('#gName');
    name.oninput = () => { createName = name.value; };
    el.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => { createGender = b.dataset.g; createPick = []; Ph.refresh(); }));
    const host = el.querySelector('[data-pool]');
    pool.forEach((a) => {
      const on = createPick.includes(a.id);
      const b = U.el(`<button class="chip-select flex w-full items-center gap-2 px-2 py-1 text-left text-xs" aria-pressed="${on}"><span>${on ? '☑' : '☐'}</span><span data-av></span>${G.Eval.badge(a)}<span class="min-w-0 flex-1 truncate">${a.lineup && a.status === 'trainee' ? '★ ' : ''}${U.esc(A().name(a))}</span><span class="text-[10px] text-ink/60">Hát ${a.stats.vocal} · Nhảy ${a.stats.dance} · NH ${a.stats.visual}</span></button>`);
      b.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 22, 'happy', 'rounded bg-cream'));
      b.onclick = () => { if (on) createPick = createPick.filter((x) => x !== a.id); else if (createPick.length < D.GROUP_MAX) createPick.push(a.id); Ph.refresh(); };
      host.appendChild(b);
    });
    el.querySelector('[data-cancel]').onclick = () => { createMode = false; Ph.refresh(); };
    el.querySelector('[data-ok]').onclick = () => {
      const r = Co().createGroup({ name: createName, members: createPick });
      if (!r.ok) { const e = el.querySelector('[data-err]'); e.textContent = r.msg; e.classList.remove('hidden'); return; }
      UI.toast('👥 ' + r.msg, 'ok');
      createMode = false;
      Ph.refresh();
      Apps.openGroup(r.group);
    };
  }

  Apps.openGroup = function (g) {
    const body = document.createElement('div');
    const m = UI.modal({ title: `👥 ${U.esc(g.name)}`, body, sheet: true, headClass: 'bg-lav', onClose: () => Ph.refresh() });
    const render = () => {
      if (!G.state.groups.includes(g)) { m.close(); return; }
      const ms = g.members.map((id) => A().byId(id)).filter(Boolean);
      body.innerHTML = `
        <div class="px-card-flat bg-white p-2">
          <p class="text-xs font-bold text-ink/60">Nhóm ${g.gender === 'Nữ' ? 'nữ' : 'nam'} · ${ms.length} thành viên · Thành lập ${U.fmtDate(g.createdDay)}</p>
          <p class="text-sm font-extrabold">${g.status === 'debuted' ? `★ Ra mắt ${U.fmtDate(g.debutDay)}` : 'Chưa ra mắt'} · Danh tiếng ${g.reputation}</p>
          <div class="mt-1">${Apps.fanBar(g)}</div>
          ${Co().managers().find((x) => x.assign.groupId === g.id) ? `<p class="mt-1 text-[10px] font-bold">🧑‍💼 Quản lý: ${U.esc(Co().managers().find((x) => x.assign.groupId === g.id).name)}</p>` : ''}
        </div>
        <div class="mt-2 grid grid-cols-2 gap-2">
          ${g.status !== 'debuted' ? `<button class="btn btn-sm btn-butter col-span-2" data-debut>🎤 Ra mắt nhóm (${U.moneyShort(D.GROUP_DEBUT_COST)})</button>` : ''}
          <button class="btn btn-sm btn-sky" data-auto>✨ Phân vai tự động</button>
          <button class="btn btn-sm btn-mint" data-unit ${Co().canUnit(g) ? '' : 'disabled'}>＋ Lập unit</button>
          <button class="btn btn-sm btn-rose col-span-2" data-disband>Giải tán nhóm</button>
        </div>
        ${Co().canUnit(g) ? '' : ''}
        ${g.units.length ? `<h4 class="section-title mb-1 mt-3">Unit</h4><div class="space-y-1">${g.units.map((u) => `<div class="flex items-center gap-2 rounded-lg border-2 border-ink bg-sky2 px-2 py-1 text-xs font-bold"><span class="flex-1">${U.esc(u.name)}: ${u.members.map((id) => U.esc(A().name(A().byId(id) || { realName: '?' }))).join(', ')}</span><button class="rounded border-2 border-ink bg-white px-1 text-[10px]" data-delu="${u.id}">Xóa</button></div>`).join('')}</div>` : ''}
        <details class="mt-3 px-card-flat bg-white"><summary class="cursor-pointer px-2 py-1.5 text-xs font-extrabold">📁 Dự án của nhóm</summary><div class="px-2 pb-2">${G.Apps.projectsHtml(g)}</div></details>
        <h4 class="section-title mb-1 mt-3">Thành viên</h4>
        
        <div class="space-y-1.5" data-members></div>`;
      const host = body.querySelector('[data-members]');
      ms.forEach((a) => {
        const roles = g.roles[a.id] || [];
        const units = g.units.filter((u) => u.members.includes(a.id));
        const row = U.el(`<div class="px-card-flat flex items-center gap-2 bg-white p-1.5">
          <button class="flex min-w-0 flex-1 items-center gap-2 text-left" data-p><span data-av></span>
            <span class="min-w-0"><span class="block truncate text-xs font-extrabold">${U.esc(A().name(a))} ${a.status === 'debuted' ? '' : '<span class="chip bg-mint">TTS</span>'}</span>
            <span class="mt-0.5 flex flex-wrap gap-0.5">${roles.map(roleChip).join('') || '<span class="text-[10px] text-ink/50">Chưa có vai trò</span>'}</span>
            ${units.length ? `<span class="block text-[10px] font-bold text-[#5F86BF]">Unit: ${units.map((u) => U.esc(u.name)).join(', ')}</span>` : ''}</span></button>
          <button class="btn btn-sm px-1.5" data-r>✎ Vai</button></div>`);
        row.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 34, A().expression(a), 'rounded-md bg-cream shrink-0'));
        row.querySelector('[data-p]').onclick = () => G.Profile.open(a);
        row.querySelector('[data-r]').onclick = () => editRoles(g, a, render);
        host.appendChild(row);
      });
      const deb = body.querySelector('[data-debut]');
      if (deb) deb.onclick = () => { const r = Co().debutGroup(g); UI.toast((r.ok ? '🎉 ' : '') + r.msg, r.ok ? 'ok' : 'warn'); render(); G.Office.updateClock(); };
      body.querySelector('[data-auto]').onclick = () => { Co().autoRoles(g); G.autosave(); render(); };
      body.querySelector('[data-unit]').onclick = () => unitForm(g, render);
      body.querySelectorAll('[data-delu]').forEach((b) => (b.onclick = () => { Co().removeUnit(g, b.dataset.delu); render(); }));
      body.querySelector('[data-disband]').onclick = async () => {
        const ok = await UI.confirm({ title: `Giải tán ${U.esc(g.name)}?`, message: `${ms.length} thành viên sẽ trở thành nghệ sĩ solo. Công việc chung của nhóm bị hủy${g.status === 'debuted' ? ' và fan sẽ rất buồn' : ''}.`, confirm: 'Giải tán nhóm', danger: true });
        if (!ok) return;
        Co().disband(g);
        UI.toast(`Nhóm ${g.name} đã giải tán.`);
        m.close();
      };
    };
    render();
  };

  function editRoles(g, a, after) {
    let roles = (g.roles[a.id] || []).slice();
    const body = document.createElement('div');
    const m = UI.modal({ title: `Vai trò: ${U.esc(A().name(a))}`, body });
    const render = () => {
      body.innerHTML = `<div class="grid grid-cols-2 gap-1.5">${D.GROUP_ROLES.map((r) => `<button class="chip-select text-xs" data-r="${r}" aria-pressed="${roles.includes(r)}">${r}</button>`).join('')}</div>
        <p class="mt-2 text-[10px] font-bold text-ink/50">Hát ${a.stats.vocal} · Nhảy ${a.stats.dance} · Ngoại hình ${a.stats.visual}</p>
        <button class="btn btn-peach mt-2 w-full" data-ok>Lưu</button>`;
      body.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => {
        const r = b.dataset.r;
        const line = r.split(' ')[1];
        if (roles.includes(r)) roles = roles.filter((x) => x !== r);
        else { if (line === 'Vocal' || line === 'Dancer') roles = roles.filter((x) => !x.endsWith(line)); roles.push(r); }
        render();
      }));
      body.querySelector('[data-ok]').onclick = () => { Co().setRoles(g, a.id, roles); m.close(); after(); };
    };
    render();
  }

  function unitForm(g, after) {
    let pick = [], name = '';
    const body = document.createElement('div');
    const m = UI.modal({ title: `＋ Unit mới của ${U.esc(g.name)}`, body });
    const render = () => {
      body.innerHTML = `<label class="field-label" for="uName">Tên unit</label><input class="field" id="uName" maxlength="20" value="${U.esc(name)}" />
        <p class="field-label mt-2">Thành viên (${pick.length}/${Co().unitMax(g)})</p><div class="space-y-1" data-l></div>
        <p class="field-error hidden" data-err></p><button class="btn btn-peach mt-2 w-full" data-ok>Lập unit</button>`;
      const n = body.querySelector('#uName'); n.oninput = () => { name = n.value; };
      const l = body.querySelector('[data-l]');
      g.members.forEach((id) => {
        const a = A().byId(id); if (!a) return;
        const on = pick.includes(id);
        const b = U.el(`<button class="chip-select w-full px-2 text-left text-xs" aria-pressed="${on}">${on ? '☑' : '☐'} ${U.esc(A().name(a))}</button>`);
        b.onclick = () => { if (on) pick = pick.filter((x) => x !== id); else if (pick.length < Co().unitMax(g)) pick.push(id); else UI.toast(`Unit tối đa ${Co().unitMax(g)} người (một nửa nhóm).`, 'warn'); render(); };
        l.appendChild(b);
      });
      body.querySelector('[data-ok]').onclick = () => {
        const r = Co().addUnit(g, name, pick);
        if (!r.ok) { const e = body.querySelector('[data-err]'); e.textContent = r.msg; e.classList.remove('hidden'); return; }
        UI.toast(r.msg, 'ok'); m.close(); after();
      };
    };
    render();
  }

  Ph.register('group', { label: 'Nhóm nhạc', icon: 'group', bg: 'bg-lav', title: 'Nhóm nhạc', render: groups });

  /* ================= CHỌN CHỦ THỂ (solo / nhóm đã ra mắt) ================= */
  let owner = null;
  function ownerPicker(el, list, onChange) {
    if (!list.length) return null;
    if (!owner || !list.some((e) => e.id === owner)) owner = list[0].id;
    const sel = U.el(`<div class="mx-3 mt-3"><label class="field-label" for="ownSel">Nghệ sĩ / nhóm</label><select class="field py-1.5" id="ownSel">${list.map((e) => `<option value="${e.id}" ${e.id === owner ? 'selected' : ''}>${U.esc(F().name(e))}${F().isGroup(e) ? ' (nhóm)' : ''} · ${G.Fans.fmt(e.fans)} fan</option>`).join('')}</select></div>`);
    sel.querySelector('select').onchange = (ev) => { owner = ev.target.value; onChange(); };
    el.appendChild(sel);
    return list.find((e) => e.id === owner);
  }
  const debutedEnts = () => [...G.state.groups.filter((g) => g.status === 'debuted'), ...G.state.artists.filter((a) => a.status === 'debuted')];
  /* Doanh số album theo tuần: cột nhỏ cho từng tuần */
  function salesHtml(w) {
    const sa = w.sales;
    const byCopies = sa.price > 0;
    const vals = sa.weeks.map((x) => (byCopies ? x.copies : x.streams));
    const max = Math.max(1, ...vals);
    const bars = sa.plan.map((_, i) => {
      const x = sa.weeks[i];
      const v = x ? (byCopies ? x.copies : x.streams) : 0;
      return `<div class="flex flex-1 flex-col items-center justify-end gap-0.5" title="${x ? `Tuần ${i + 1}: ${byCopies ? `${x.copies.toLocaleString('vi-VN')} đĩa · ` : ''}${G.Fans.fmt(x.streams)} lượt nghe · hạng ${x.rank}` : `Tuần ${i + 1}: chưa công bố`}">
        <span class="text-[8px] font-extrabold text-ink/60">${x ? (byCopies ? G.Fans.fmt(x.copies) : G.Fans.fmt(x.streams)) : ''}</span>
        <span class="block w-full rounded-t border-2 border-ink ${x ? '' : 'border-dashed opacity-40'}" style="height:${x ? Math.max(4, Math.round((v / max) * 44)) : 6}px;background:${x ? '#8EC5FF' : '#FFFFFF'}"></span>
        <span class="text-[8px] font-bold text-ink/50">T${i + 1}</span></div>`;
    }).join('');
    const done = sa.weeks.length >= sa.plan.length;
    return `<div class="mt-1 rounded-md border-2 border-ink/20 bg-cream px-1.5 pb-1 pt-1">
      <p class="text-[10px] font-extrabold">${done ? '📊 Đã khép lại' : `📦 Đang bán · tuần ${sa.weeks.length}/${sa.plan.length}`} · ${byCopies ? `${sa.copies.toLocaleString('vi-VN')} đĩa · ` : ''}${G.Fans.fmt(sa.streams)} lượt nghe · hạng cao nhất ${sa.peak}</p>
      <div class="mt-1 flex h-[64px] items-end gap-1">${bars}</div>
      <p class="text-[9px] font-bold text-ink/50"><span class="note">${byCopies ? 'Cột trong biểu đồ album: số đĩa bán ra mỗi tuần.' : 'Cột trong biểu đồ nhạc số: lượt nghe mỗi tuần, không bán đĩa.'}</span>Doanh thu công ty ${U.moneyShort(sa.revenue)}</p></div>`;
  }
  /* Tên bài chủ đề và danh sách bài trong album */
  function songsHtml(w) {
    if (!w.songs || w.songs.length < 2) return '';
    const n = w.titles || 1;
    return `<details class="mt-0.5 text-[11px]"><summary class="cursor-pointer">🎵 ${w.songs.slice(0, n).map((x) => `"${U.esc(x)}"`).join(', ')} <span class="text-ink/60">· ${w.songs.length} bài</span></summary>
      <ol class="mt-1 grid grid-cols-2 gap-x-2 text-[11px] font-semibold">${w.songs.map((x, i) => `<li>${i + 1}. ${U.esc(x)}${i < n ? '&nbsp;★' : ''}</li>`).join('')}</ol></details>`;
  }
  function worksList(kind, e) {
    const s = G.state;
    const ws = s.works.filter((w) => w.kind === kind && w.ref.id === e.id && w.status !== 'cancelled').slice(-8).reverse();
    if (!ws.length) return '';
    return `<h4 class="section-title mx-3 mb-1 mt-3">Đã & sắp thực hiện</h4><div class="mx-3 space-y-1">${ws.map((w) => `<div class="rounded-lg border-2 border-ink/70 bg-white px-2 py-1 text-[11px] font-bold">
      <p class="truncate">${U.esc(w.title)}</p>
      ${w.genre ? `<p class="mt-0.5 flex flex-wrap gap-1"><span class="chip" style="background:${D.GENRES[w.genre].color}">${D.GENRES[w.genre].name}</span>${w.tk ? `<span class="chip bg-peach">🔥 Xu hướng +${Math.round(w.tk * 100)}%</span>` : ''}${w.status === 'active' && w.pre ? `<span class="chip bg-white">${w.pre.toLocaleString('vi-VN')} lượt ${D.ALBUM_TYPES[w.type].price ? 'đặt trước' : 'lưu trước'}</span>` : ''}</p>` : ''}
      ${kind === 'album' ? songsHtml(w) : ''}
      ${kind === 'album' && (w.photo || w.status === 'active') ? `<div class="my-1 flex items-center gap-2" data-cover="${w.id}"></div>` : ''}
      ${w.sales ? salesHtml(w) : `<p class="text-[10px] text-ink/60">${w.status === 'active' ? `⏳ ${kind === 'show' ? 'Diễn' : 'Phát hành'} ${U.fmtDate(kind === 'show' ? w.perfStart : w.end)}` : w.result ? `✓ Hạng ${w.result.rank} · ${w.result.copies ? w.result.copies.toLocaleString('vi-VN') + ' bản · ' : ''}${G.Fans.fmt(w.result.streams)} lượt nghe` : `✓ Hoàn thành ${U.fmtDM(w.end)}`}</p>`}</div>`).join('')}</div>`;
  }

  /* Tạo hình sân khấu cho từng người và chụp ảnh bìa (dùng khi chuẩn bị album) */
  function conceptBox(host, people, photo, setPhoto) {
    if (!people.length) { host.innerHTML = '<p class="text-[11px] font-bold text-ink/60">Chọn ít nhất một thành viên ở mục Đội hình trước nhé.</p>'; return; }
    const tier = G.Music5.stylistTier();
    host.innerHTML = `<p class="text-[11px] font-extrabold">Bảng phối cho cả đội hình</p>
      <div class="mt-1 flex flex-wrap gap-1">${D.MAKEOVERS.map((x) => { const ok = x.tier <= tier; return `<button class="chip-select gap-1 px-2 py-0.5 text-[11px] ${ok ? '' : 'opacity-50'}" data-mk="${x.key}" aria-pressed="${people.every((a) => a.concept === x.key)}" ${ok ? '' : `aria-disabled="true" title="Cần stylist công ty bậc ${x.tier}"`}>${ok ? '' : '🔒 '}${x.name}</button>`; }).join('')}</div>
      <p class="mb-1 mt-2 text-[11px] font-extrabold">Tóc và trang phục<span class="note">Chạm từng người để đổi tóc, trang phục.</span></p><div class="flex flex-wrap gap-1.5" data-ps></div>
      ${photo ? '<div class="mt-2 overflow-hidden rounded-lg border-2 border-ink" data-shot></div>' : ''}
      <div class="mt-2 flex gap-1.5"><button class="btn btn-sm btn-sky flex-1" data-shoot>📸 ${photo ? 'Chụp lại ảnh bìa' : 'Chụp ảnh bìa'}</button>${photo ? '<button class="btn btn-sm" data-drop>✕ Bỏ ảnh</button>' : ''}</div>`;
    host.querySelectorAll('[data-mk]').forEach((b) => (b.onclick = () => {
      if (b.getAttribute('aria-disabled')) return UI.toast(b.title + '.', 'warn');
      const r = people.map((a) => G.Music5.applyMakeover(a, b.dataset.mk));
      const bad = r.find((x) => !x.ok);
      UI.toast(bad ? bad.msg : `Cả đội hình đã đổi sang "${D.MAKEOVERS.find((x) => x.key === b.dataset.mk).name}". Ảnh trên Phở bò cũng đổi theo.`, bad ? 'warn' : 'ok');
      Ph.refresh(); G.Office.refresh();
    }));
    people.forEach((a) => {
      const b = U.el(`<button class="chip-select flex w-[72px] flex-col items-center gap-0.5 px-1 pb-1 pt-0.5 text-center text-[11px] leading-tight" aria-label="Tạo hình cho ${U.esc(A().name(a))}"><canvas width="32" height="48" class="pixelated" style="width:48px;height:72px"></canvas><span class="w-full truncate">${U.esc(A().name(a))}</span><span class="text-[10px] text-ink/60">👗 Tạo hình</span></button>`);
      G.Sprites.drawTo(b.querySelector('canvas'), G.Style.dressed(a, 'stage'), 'happy', 0, false);
      b.onclick = () => G.StyleUI.open(a, (ok) => { if (ok) Ph.refresh(); }, ['stage']);
      host.querySelector('[data-ps]').appendChild(b);
    });
    if (photo) { host.querySelector('[data-shot]').appendChild(G.PhotoUI.still(photo)); host.querySelector('[data-drop]').onclick = () => setPhoto(null); }
    host.querySelector('[data-shoot]').onclick = () => G.PhotoUI.open({ people, photo, onUse: setPhoto });
  }
  /* Chụp ảnh concept xong: mở ngay lựa chọn đăng ảnh teaser lên Phở bò */
  async function offerTeaser(w) {
    const e = F().entity(w.ref);
    if (!e || !G.Social.canPost(e, 'phototeaser').ok) return;
    const ok = await UI.confirm({ title: '📸 Đăng ảnh teaser?', message: `Ảnh concept của <b>${U.esc(w.name)}</b> đẹp lắm! Đăng lên Phở bò để fan đặt trước thì ngày ra mắt bán chạy hơn.<span class="note">Lúc khác vẫn đăng được ở Phở bò, mục Bật mí dự án.</span>`, confirm: 'Đăng ngay', cancel: 'Để sau' });
    if (!ok) return;
    const r = G.Social.post(e, 'phototeaser', '');
    UI.toast(r.ok ? '📸 Ảnh teaser đã lên Phở bò!' : r.msg, r.ok ? 'ok' : 'warn');
    if (r.effect) UI.toast(r.effect, 'ok');
    Ph.refresh();
  }
  /* Ảnh bìa trong danh sách album; album chưa phát hành thì còn chụp lại được */
  function bindCovers(el) {
    el.querySelectorAll('[data-cover]').forEach((slot) => {
      const w = G.Works.byId(slot.dataset.cover);
      if (!w) return;
      if (w.photo) { const box = U.el('<span class="block w-[112px] shrink-0 overflow-hidden rounded-lg border-2 border-ink"></span>'); box.appendChild(G.PhotoUI.still(w.photo)); slot.appendChild(box); }
      if (w.status !== 'active') return;
      const b = U.el(`<button class="btn btn-sm btn-sky px-2 text-[11px]">📸 ${w.photo ? 'Chụp lại ảnh bìa' : 'Chụp ảnh bìa'}</button>`);
      b.onclick = () => G.PhotoUI.open({ people: w.artistIds.map((id) => A().byId(id)).filter(Boolean), photo: w.photo, onUse: (x) => { w.photo = x; G.autosave(); Ph.refresh(); offerTeaser(w); } });
      slot.appendChild(b);
    });
  }

  /* ================= ÂM NHẠC ================= */
  let form = { type: 'mini', name: '', titles: 1, mvs: 1, song: 1, arr: 1, mv: 1, genre: null, guest: null, partner: null, members: null, photo: null };
  function studio(el) {
    const s = G.state;
    el.innerHTML = '';
    const ents = debutedEnts();
    const e = ownerPicker(el, ents, () => { form.members = null; form.partner = null; form.photo = null; Ph.refresh(); });
    if (!e) { el.innerHTML = '<p class="p-4 text-center text-xs font-semibold text-ink/60">Cần có nghệ sĩ hoặc nhóm đã ra mắt để sản xuất âm nhạc.</p>'; return; }
    const M5 = G.Music5;
    if (!M5.typeOk(e, form.type)) form.type = 'mini'; // album đầu tay chưa mở Full Album
    ['song', 'arr'].forEach((k) => { if (/^h_/.test(form[k]) && !G.Works.houseWriter(form[k])) form[k] = 1; });
    const t = D.ALBUM_TYPES[form.type];
    form.titles = U.clamp(form.titles, t.titles[0], t.titles[1]);
    form.mvs = U.clamp(form.mvs, 0, form.titles);
    const isG = F().isGroup(e);
    const allIds = F().members(e).map((m) => m.id);
    if (!form.members || form.members.some((id) => !allIds.includes(id))) { form.members = F().active(e).map((m) => m.id); form.photo = null; }
    if (form.photo && form.photo.m.some((r) => allIds.includes(r[0]) && !form.members.includes(r[0]))) form.photo = null; // bỏ bớt thành viên thì chụp lại bìa
    const partners = ents.filter((x) => x.id !== e.id && !(F().isGroup(x) && x.members.some((id) => allIds.includes(id))) && !(isG && e.members.includes(x.id)));
    const people = F().members(e).filter((m) => form.members.includes(m.id));
    const best = M5.bestGenre(people);
    const genre = D.GENRES[form.genre] ? form.genre : best;
    const era = M5.isAlbum(form.type) ? M5.era(e) : null;
    const tr = G.Trend.album({ genre, type: form.type, size: people.length, group: isG, mvs: form.mvs });
    const hotG = G.Trend.def('music').genres;
    const crewOpt = (sel, self) => `${self ? G.Legacy.writers().map((x) => `<option value="h_${x.id}" ${sel === 'h_' + x.id ? 'selected' : ''}>${U.esc(x.name)} (nhạc sĩ công ty) · miễn phí · Tay nghề ${x.write}</option>`).join('') : ''}${self ? `<option value="self" ${sel === 'self' ? 'selected' : ''}>Nghệ sĩ tự làm (${U.moneyShort(D.SELF_COMPOSE_FEE)})</option>` : ''}${D.CREW_TIERS.map((c) => `<option value="${c.key}" ${String(sel) === String(c.key) ? 'selected' : ''}>${c.label} · ${U.moneyShort(c.fee)} · Tay nghề ${c.skill}</option>`).join('')}`;
    const wrap = U.el(`<div class="mx-3 mt-2 px-card bg-white p-3">
      <p class="field-label">Loại sản phẩm</p>
      <div class="grid grid-cols-3 gap-1">${D.ALBUM_KEYS.map((k) => { const ok = M5.typeOk(e, k); return `<button class="chip-select px-1 text-[11px] ${ok ? '' : 'opacity-50'}" data-ty="${k}" aria-pressed="${form.type === k}" ${ok ? '' : 'aria-disabled="true" title="Mở từ lần Comeback"'}>${ok ? '' : '🔒 '}${D.ALBUM_TYPES[k].name}</button>`; }).join('')}</div>
      ${era ? `<p class="mt-1.5 text-[12px] font-extrabold"><span class="chip ${era === 'debut' ? 'bg-butter' : 'bg-sky2'}">${M5.eraName(era)}</span> ${era === 'debut' ? 'Album đầu tay<span class="note">Album đầu tay chọn EP, Mini Album hoặc Digital Album. Full Album mở từ lần Comeback.</span>' : `Album thứ ${(e.albumN || 0) + (M5.pendingAlbum(e) ? 2 : 1)} của ${U.esc(F().name(e))}`}</p>` : ''}
      <p class="mt-1 text-[10px] font-bold text-ink/50">${t.tracks[0] === t.tracks[1] ? `${t.tracks[0]} bài` : `${t.tracks[0]}–${t.tracks[1]} bài`} · ${t.price ? `Album vật lý ${U.moneyShort(t.price)}/bản` : 'Phát hành nhạc số'} · Thu âm ${t.days} ngày</p>
      <label class="field-label mt-2" for="alName">Tên sản phẩm</label>
      <div class="flex items-center gap-1.5"><input class="field min-w-0 flex-1 py-1.5" id="alName" maxlength="30" placeholder="Để trống sẽ tự đặt" value="${U.esc(form.name)}" /><button class="chip-select shrink-0 px-2 py-1 text-[11px]" data-namesug>🎲 Gợi ý</button></div>
      <div class="mt-2 grid grid-cols-2 gap-2">
        <div><label class="field-label" for="alT">Bài chủ đề</label><select class="field py-1.5" id="alT">${Array.from({ length: t.titles[1] - t.titles[0] + 1 }, (_, i) => t.titles[0] + i).map((n) => `<option ${n === form.titles ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
        <div><label class="field-label" for="alM">Số MV</label><select class="field py-1.5" id="alM">${Array.from({ length: form.titles + 1 }, (_, i) => i).map((n) => `<option ${n === form.mvs ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      </div>
      <p class="field-label mt-2">Thể loại nhạc</p>
      <div class="grid grid-cols-2 gap-1">${D.GENRE_KEYS.map((k) => { const g = D.GENRES[k], f = M5.fit(people, k); return `<button class="chip-select flex flex-col items-stretch gap-0 px-2 py-1 text-left" data-ge="${k}" aria-pressed="${genre === k}"><span class="flex items-center justify-between gap-1 text-[12px] font-extrabold"><span>${g.name}${hotG.includes(k) ? ' 🔥' : ''}</span><span class="${f >= 60 ? 'text-[#2F8F5B]' : f >= 45 ? 'text-ink/70' : 'text-rose'}">${f}</span></span><span class="text-[10px] font-bold text-ink/55">${k === best ? '<b>Hợp nhất</b>' : ''}<span class="note" data-h="${g.name}">${g.hint}</span></span></button>`; }).join('')}</div>
      <p class="mt-1 text-[11px] font-bold ${tr.k ? 'text-[#C2410C]' : 'text-ink/50'}">${tr.k ? `🔥 Đúng xu hướng ${G.Trend.now().y}: ${tr.why.join(', ')}. Doanh thu +${Math.round(tr.k * 100)}%` : `Xu hướng ${G.Trend.now().y}: ${G.Trend.def('music').name}. ${G.Trend.def('concept').name}.`}</p>
      <label class="field-label mt-2" for="alS">Nhạc sĩ sáng tác</label><select class="field py-1.5 text-xs" id="alS">${crewOpt(form.song, true)}</select>
      <label class="field-label mt-2" for="alA">Nhà phối khí</label><select class="field py-1.5 text-xs" id="alA">${crewOpt(form.arr, true)}</select>
      ${form.mvs ? `<label class="field-label mt-2" for="alV">Đạo diễn MV</label><select class="field py-1.5 text-xs" id="alV">${crewOpt(form.mv, false)}</select>` : ''}
      ${t.partner ? `<label class="field-label mt-2" for="alP">Hợp tác cùng</label><select class="field py-1.5" id="alP"><option value="">Chọn nghệ sĩ trong công ty</option>${partners.map((x) => `<option value="${x.id}" ${form.partner === x.id ? 'selected' : ''}>${U.esc(F().name(x))}</option>`).join('')}</select>` : ''}
      ${t.guest ? `<label class="field-label mt-2" for="alG">Khách mời góp giọng (feat)</label><select class="field py-1.5" id="alG"><option value="">Chọn khách mời</option>${D.GUEST_ARTISTS.map((x, i) => `<option value="${i}" ${form.guest === i ? 'selected' : ''}>${U.esc(x.name)} · ${G.Fans.fmt(x.fans)} fan · ${U.moneyShort(x.fee)}</option>`).join('')}</select>` : ''}
      ${isG ? `<p class="field-label mt-2">${t.ost ? 'Thành viên hát OST' : 'Đội hình'}</p>
        ${e.units.length && !t.ost ? `<div class="mb-1 flex flex-wrap gap-1"><button class="chip-select px-2 text-[11px]" data-unit="" aria-pressed="${form.members.length === allIds.length}">Toàn nhóm</button>${e.units.map((u) => `<button class="chip-select px-2 text-[11px]" data-unit="${u.id}">Unit ${U.esc(u.name)}</button>`).join('')}</div>` : ''}
        <div class="flex flex-wrap gap-1" data-mem></div>` : ''}
      <p class="field-label mt-3">Tạo hình và ảnh bìa</p>
      <div class="rounded-lg border-2 border-ink bg-[#F6F0FF] p-2" data-concept></div>
      <div class="mt-3 rounded-lg border-2 border-ink bg-butter p-2 text-[11px] font-bold" data-quote></div>
      <p class="field-error hidden" data-err></p>
      <button class="btn btn-peach mt-2 w-full" data-go>🎙️ Bắt đầu sản xuất</button></div>`);
    el.appendChild(wrap);
    el.insertAdjacentHTML('beforeend', worksList('album', e));
    bindCovers(el);
    conceptBox(wrap.querySelector('[data-concept]'), F().members(e).filter((m) => form.members.includes(m.id)), form.photo, (x) => { form.photo = x; Ph.refresh(); });
    wrap.querySelectorAll('[data-ty]').forEach((b) => (b.onclick = () => { if (b.getAttribute('aria-disabled')) return UI.toast('Full Album mở từ lần Comeback. Album đầu tay chọn EP, Mini Album hoặc Digital Album nhé.', 'warn'); form.type = b.dataset.ty; Ph.refresh(); }));
    wrap.querySelectorAll('[data-ge]').forEach((b) => (b.onclick = () => { form.genre = b.dataset.ge; Ph.refresh(); }));
    wrap.querySelector('#alName').oninput = (ev) => { form.name = ev.target.value; };
    wrap.querySelector('[data-namesug]').onclick = () => { form.name = wrap.querySelector('#alName').value = G.Songs.product(form.type, genre); };
    const bindSel = (id, key, num) => { const x = wrap.querySelector(id); if (x) x.onchange = () => { form[key] = x.value === '' ? null : x.value === 'self' || /^h_/.test(x.value) ? x.value : num ? Number(x.value) : x.value; Ph.refresh(); }; };
    bindSel('#alT', 'titles', true); bindSel('#alM', 'mvs', true); bindSel('#alS', 'song', true); bindSel('#alA', 'arr', true); bindSel('#alV', 'mv', true); bindSel('#alP', 'partner', false); bindSel('#alG', 'guest', true);
    const mem = wrap.querySelector('[data-mem]');
    if (mem) {
      F().members(e).forEach((m) => {
        const on = form.members.includes(m.id);
        const b = U.el(`<button class="chip-select px-2 py-0.5 text-[11px]" aria-pressed="${on}">${on ? '☑' : '☐'} ${U.esc(A().name(m))}</button>`);
        b.onclick = () => { form.members = on ? form.members.filter((x) => x !== m.id) : [...form.members, m.id]; Ph.refresh(); };
        mem.appendChild(b);
      });
      wrap.querySelectorAll('[data-unit]').forEach((b) => (b.onclick = () => { const u = e.units.find((x) => x.id === b.dataset.unit); form.members = u ? u.members.slice() : allIds.slice(); Ph.refresh(); }));
    }
    const opts = { e, genre, type: form.type, titles: form.titles, mvs: form.mvs, crew: { song: form.song, arr: form.arr, mv: form.mv }, guest: form.guest, members: form.members, name: form.name, photo: form.photo, partnerRef: form.partner ? F().ref(ents.find((x) => x.id === form.partner)) : null };
    const q = G.Works.albumQuote(opts);
    const ids = form.members.length ? form.members : allIds;
    const td = D.ALBUM_TYPES[form.type].days, plan = G.Schedule.findPlan(ids, [{ act: 'record', days: td }, { act: 'mvshoot', days: q.days - td }], s.day + 1), start = plan ? plan.start : null;
    wrap.querySelector('[data-quote]').innerHTML = `<div class="flex justify-between"><span>Sản xuất & thu âm</span><span>${U.moneyShort(q.base)}</span></div>
      <div class="flex justify-between"><span>Sáng tác</span><span>${U.moneyShort(q.song)}</span></div><div class="flex justify-between"><span>Phối khí</span><span>${U.moneyShort(q.arr)}</span></div>
      ${q.mv ? `<div class="flex justify-between"><span>${form.mvs} MV</span><span>${U.moneyShort(q.mv)}</span></div>` : ''}${q.guest ? `<div class="flex justify-between"><span>Khách mời</span><span>${U.moneyShort(q.guest)}</span></div>` : ''}
      <div class="mt-1 flex justify-between border-t-2 border-ink/30 pt-1 text-xs font-extrabold"><span>Tổng chi</span><span>${U.money(q.total)}</span></div>
      <p class="mt-1 text-ink/60">${q.days} ngày (thu âm 1 buổi/ngày${form.mvs ? ', quay MV 2 buổi/ngày' : ''}) · Dự kiến phát hành ${start !== null ? U.fmtDate(start + q.days - 1) : '—'}</p>`;
    wrap.querySelector('[data-go]').onclick = () => {
      const r = G.Works.startAlbum(opts);
      if (!r.ok) { const er = wrap.querySelector('[data-err]'); er.textContent = r.msg; er.classList.remove('hidden'); return; }
      UI.toast('💿 ' + r.msg, 'ok'); form.name = ''; form.photo = null; G.Office.refresh(); Ph.refresh();
      if (r.work.photo) offerTeaser(r.work);
    };
  }
  Ph.register('studio', { label: 'Âm nhạc', icon: 'studio', bg: 'bg-sky2', title: 'Âm nhạc', render: studio });

  /* ================= SÂN KHẤU ================= */
  function stage(el) {
    el.innerHTML = '';
    const e = ownerPicker(el, debutedEnts(), () => Ph.refresh());
    if (!e) { el.innerHTML = '<p class="p-4 text-center text-xs font-semibold text-ink/60">Cần có nghệ sĩ hoặc nhóm đã ra mắt để biểu diễn.</p>'; return; }
    const wd = G.V5UI.wardrobe(['airport', 'overseas']); // chuyến lưu diễn, sự kiện quốc tế sắp tới
    if (wd) el.appendChild(wd);
    const loyal = F().loyalty(e);
    const list = U.el('<div class="space-y-2 p-3"></div>');
    D.SHOW_KEYS.forEach((k) => {
      const t = D.SHOW_TYPES[k];
      const ok = e.fans >= t.fans;
      const demand = e.fanCore * (0.35 + loyal / 100) * 0.9 + e.fanCasual * 0.05;
      const est = t.capacity ? Math.min(100, Math.round(demand / (t.capacity * t.perform) * 100)) : null;
      const card = U.el(`<div class="px-card-flat p-2 ${ok ? 'bg-white' : 'bg-[#F3EEE9]'}">
        <div class="flex items-start justify-between gap-2"><p class="text-xs font-extrabold">${ok ? '' : '🔒 '}${t.name}</p><span class="chip ${ok ? 'bg-mint' : 'bg-white'}">≥ ${t.fans.toLocaleString('vi-VN')} fan</span></div>
        <p class="text-[10px] font-bold text-ink/60">${t.capacity ? `${t.capacity.toLocaleString('vi-VN')} ghế × ${t.perform} đêm · Vé ${U.moneyShort(t.ticket)} · Thuê địa điểm ${U.moneyShort(t.venue)}` : `Cát-xê ~${U.moneyShort(t.payIn)}`} · Tập dượt ${t.prep} ngày</p>
        ${est !== null && ok ? `<div class="mt-1 flex items-center gap-2 text-[10px] font-bold"><span>Dự đoán lấp đầy</span><div class="stat-bar h-2.5"><span style="width:${est}%;background:${est >= 95 ? '#7ED6A5' : est < 40 ? '#E8505B' : '#FFC86B'}"></span></div><span>${est}%</span></div>` : ''}
        <button class="btn btn-sm btn-peach mt-1.5 w-full" ${ok ? '' : 'disabled'}>Tổ chức</button></div>`);
      card.querySelector('button').onclick = async () => {
        if (t.venue) { const c = await UI.confirm({ title: t.name, message: `Thuê địa điểm <b>${U.money(t.venue)}</b> (trả ngay).<span class="note">Vé bán được bao nhiêu tùy độ trung thành của fan.</span>`, confirm: 'Tổ chức' }); if (!c) return; }
        const r = G.Works.startShow(e, k);
        UI.toast((r.ok ? '🎤 ' : '') + r.msg, r.ok ? 'ok' : 'warn'); G.Office.refresh(); Ph.refresh();
      };
      list.appendChild(card);
    });
    el.appendChild(list);
    el.insertAdjacentHTML('beforeend', worksList('show', e));
  }
  Ph.register('stage', { label: 'Sân khấu', icon: 'stage', bg: 'bg-[#FFD9DC]', title: 'Sân khấu', render: stage });
})();
