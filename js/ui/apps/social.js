/* Ứng dụng: Phở bò (mạng xã hội), Báo tháng, Fandom */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;
  const F = () => G.Fans;
  const Ph = G.Phone;

  const Apps = (G.Apps = G.Apps || {});

  /* Danh sách chủ thể có thể đăng bài / có fan: nghệ sĩ + nhóm */
  Apps.entities = () => [...G.state.groups, ...G.state.artists];
  /* Ảnh đại diện theo tạo hình mới nhất (đang quảng bá album thì mặc đồ concept) */
  const lookOf = (a) => (a.looks ? G.Style.dressed(a, 'now') : a.appearance);
  Apps.entAvatar = function (e, size = 36) {
    if (e.kind) return U.el(`<span class="flex shrink-0 items-center justify-center rounded-md border-2 border-ink font-extrabold text-white" style="width:${size}px;height:${size}px;background:${e.color || '#5F86BF'};font-size:${Math.round(size * 0.45)}px">${e.icon || U.esc(e.name.charAt(0))}</span>`);
    if (!F().isGroup(e)) return UI.avatar(lookOf(e), size, A().expression(e), 'rounded-md bg-cream shrink-0');
    const box = U.el(`<span class="relative inline-block shrink-0 overflow-hidden rounded-md border-2 border-ink bg-lav" style="width:${size}px;height:${size}px"></span>`);
    F().members(e).slice(0, 4).forEach((m, i) => {
      const c = UI.avatar(lookOf(m), size / 2, 'happy');
      c.style.position = 'absolute'; c.style.left = (i % 2) * size / 2 - 2 + 'px'; c.style.top = Math.floor(i / 2) * size / 2 - 2 + 'px';
      box.appendChild(c);
    });
    return box;
  };
  /* Logo tài khoản công ty mình */
  Apps.coAvatar = function (size = 36) {
    const n = G.state.ceo.companyName || 'C';
    return U.el(`<span class="flex shrink-0 items-center justify-center rounded-md border-2 border-ink bg-peach font-pixel leading-none text-ink" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.6)}px" aria-hidden="true">${U.esc(n.charAt(0).toUpperCase())}</span>`);
  };
  const handleOf = (n) => U.esc(String(n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ''));
  const fdColor = (e) => (e.fandom ? (D.FANDOM_COLORS.find((c) => c.key === e.fandom.color) || {}).hex : null);

  /* ================= PHỞ BÒ ================= */
  let phoTab = 'feed', phoAuthor = null, phoType = 'daily', phoFilter = 'all';
  const isMine = (p) => p.ref.type === 'artist' || p.ref.type === 'group';
  const ago = (p) => {
    const s = G.state;
    const mins = (s.day - p.day) * 900 + (s.minute - p.minute);
    if (mins < 60) return mins <= 1 ? 'Vừa xong' : `${mins} phút`;
    if (s.day === p.day) return `${Math.floor(mins / 60)} giờ`;
    return s.day - p.day === 1 ? 'Hôm qua' : U.fmtDM(p.day);
  };

  function pho(el) {
    const s = G.state;
    el.innerHTML = `
      <div class="sticky top-0 z-10 grid grid-cols-2 gap-1 border-b-2 border-ink/20 bg-cream px-3 py-2">
        <button class="chip-select" data-pt="feed" aria-pressed="${phoTab === 'feed'}">🏠 Bảng tin</button>
        <button class="chip-select" data-pt="new" aria-pressed="${phoTab === 'new'}">✏️ Đăng bài</button>
      </div>
      <div class="px-3 pt-2" data-body></div>`;
    el.querySelectorAll('[data-pt]').forEach((b) => (b.onclick = () => { phoTab = b.dataset.pt; Ph.refresh(); }));
    const host = el.querySelector('[data-body]');
    if (phoTab === 'new') { compose(host); return; }
    if (!s.posts.length) {
      host.innerHTML = `<div class="mt-6 rounded-xl border-[3px] border-dashed border-ink/30 p-4 text-center">
        <p class="text-sm font-extrabold">Chưa có bài đăng nào</p>
        <p class="note mt-1 text-xs font-semibold text-ink/60">Bắt đầu bằng bài "Công khai thực tập sinh" để giới thiệu gương mặt mới với mọi người.</p>
        <button class="btn btn-peach btn-sm mt-3" data-go>✏️ Viết bài đầu tiên</button></div>`;
      host.querySelector('[data-go]').onclick = () => { phoTab = 'new'; phoType = 'publicize'; Ph.refresh(); };
      return;
    }
    const filt = U.el(`<div class="mb-2 flex gap-1 overflow-x-auto">${[['all', 'Tất cả'], ['mine', 'Công ty mình'], ['press', 'Báo & fansite'], ['others', 'Công ty khác']].map(([k, l]) => `<button class="chip-select shrink-0 px-2 py-0.5 text-[11px]" data-f="${k}" aria-pressed="${phoFilter === k}">${l}</button>`).join('')}</div>`);
    filt.querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => { phoFilter = b.dataset.f; Ph.refresh(); }));
    host.appendChild(filt);
    s.posts.forEach((p) => {
      if (phoFilter === 'mine' && !isMine(p)) return;
      if (phoFilter === 'others' && (isMine(p) || p.ref.type === 'page')) return;
      if (phoFilter === 'press' && p.ref.type !== 'page') return;
      const e = F().entity(p.ref);
      if (!e) return;
      if (p.ref.type === 'rival' && !G.Rivals.isPublic(e)) return; // thực tập sinh công ty khác: không lộ diện
      const live = G.Social.live(p);
      const col = fdColor(e);
      const co = p.by === 'co';
      const typ = (D.POST_TYPES[p.type] || D.POST_TYPES.daily);
      const head = co
        ? `<div class="min-w-0 flex-1"><p class="truncate text-[13px] font-extrabold">${U.esc(s.ceo.companyName)} <span class="text-[#5F86BF]" title="Trang chính thức">✔</span></p>
            <p class="truncate text-[10px] font-bold text-ink/50">@${handleOf(s.ceo.companyName)} · ${ago(p)}</p>
            <p class="truncate text-[10px] font-bold text-ink/50">${typ.icon} ${typ.name} · về <b class="text-ink/75">${U.esc(F().name(e))}</b></p></div>`
        : null;
      const card = U.el(`<article class="mb-3 overflow-hidden rounded-2xl border-[3px] border-ink bg-white">
        <div class="flex items-center gap-2 px-2.5 pt-2">
          <span data-av></span>
          ${head || `<div class="min-w-0 flex-1"><p class="truncate text-[13px] font-extrabold">${p.ref.type === 'rival' ? `<button class="font-extrabold underline decoration-dotted underline-offset-2" data-rivalp="${p.ref.id}">${U.esc(F().name(e))}</button>` : U.esc(F().name(e))} ${e.fandom || e.kind === 'agency' || e.media || (e.fansite && e.big) ? '<span class="text-[#5F86BF]" title="Đã xác minh">✔</span>' : ''}${e.media && e.tag ? ` <span class="rounded border border-ink/40 px-1 text-[9px] font-bold text-ink/60">${U.esc(e.tag)}</span>` : ''}${e.fansite ? ` <span class="rounded border border-ink/40 px-1 text-[9px] font-bold ${e.status === 'active' ? 'text-ink/60' : 'text-rose'}">${e.big ? 'Fan lớn' : 'Fansite'}${e.status === 'rest' ? ' · tạm nghỉ' : e.status === 'closed' ? ' · đã đóng' : ''}</span>` : ''}${p.ref.type === 'rival' && G.Rivals.of(e) ? ` <span class="text-[10px] font-bold text-ink/50">· ${U.esc(G.Rivals.of(e).name)}</span>` : ''}</p>
            <p class="text-[10px] font-bold text-ink/50">@${U.esc(F().name(e).toLowerCase().replace(/\s+/g, ''))} · ${ago(p)} · ${typ.icon} ${typ.name}${p.auto ? ' · tài khoản riêng' : ''}</p></div>`}
        </div>
        <p class="px-2.5 py-1.5 text-[13px] font-semibold leading-snug">${G.AwardArt.bold(p.text)}</p>
        <div class="relative mx-2.5 overflow-hidden rounded-xl border-2 border-ink" style="background:${col || '#FFE6DF'}" data-pic></div>
        <div class="flex items-center gap-4 px-2.5 py-2 text-[12px] font-extrabold">
          <span>❤️ ${G.Fans.fmt(live.likes)}</span><span>🔁 ${G.Fans.fmt(live.shares)}</span><span>💬 ${G.Fans.fmt(live.comments)}</span>
          ${live.k < 1 ? '<span class="ml-auto text-[10px] font-bold text-ink/40">đang lan tỏa…</span>' : ''}
        </div>
        ${live.comments && p.cmts.length ? cmtsHtml(p, live) : ''}
        ${!p.target.likes && live.k >= 1 ? '<p class="border-t-2 border-dashed border-ink/15 px-2.5 py-1 text-[10px] font-bold text-ink/40">Chưa ai để ý tới bài này.<span class="note">Có thêm fan thì tương tác sẽ khá hơn.</span></p>' : ''}
      </article>`);
      card.querySelector('[data-av]').replaceWith(co ? Apps.coAvatar(34) : Apps.entAvatar(e, 34));
      card.querySelectorAll('[data-reply]').forEach((b) => (b.onclick = () => Apps.replyModal(p, Number(b.dataset.reply))));
      const rp = card.querySelector('[data-rivalp]');
      if (rp) rp.onclick = () => G.Profile.openRival(G.Rivals.artist(rp.dataset.rivalp));
      const pic = card.querySelector('[data-pic]');
      let shown;
      if (e.kind === 'agency') { const st = p.star && G.Rivals.artist(p.star); shown = st && G.Rivals.isPublic(st) ? [st] : G.Rivals.publicRoster(e).slice(0, 3); }
      else if (e.kind === 'page') { const ab = p.about && F().entity(p.about); shown = ab ? F().members(ab) : []; }
      else shown = F().members(e);
      shown = shown.filter(Boolean);
      const own = p.photo && G.Photo.people(p.photo).length;
      if (own || shown.length) pic.appendChild(G.PhotoUI.still(own ? p.photo : G.Photo.auto(p, shown)));
      else pic.appendChild(U.el(`<span class="flex h-[110px] items-center justify-center text-5xl">${e.icon || '📢'}</span>`));
      host.appendChild(card);
    });
  }

  /* Khối bình luận: bình luận + các trả lời thụt vào; bài của công ty mình có nút "Trả lời" */
  function cmtsHtml(p, live) {
    const list = G.Comments.norm(p);
    const shown = list.slice(0, Math.min(list.length, Math.max(1, live.comments)));
    const mine = isMine(p);
    const line = (c, small) => `<p class="${small ? 'text-[10.5px]' : 'text-[11px]'} font-semibold ${c.def ? 'text-[#2F8F5B]' : c.atk || c.anti ? 'text-rose' : ''}"><b class="${c.owner ? 'text-[#C2410C]' : c.peer ? 'text-[#7C5CFF]' : ''}">${U.esc(c.h)}</b> ${U.esc(c.t)}</p>`;
    return `<div class="space-y-1.5 border-t-2 border-dashed border-ink/15 px-2.5 py-1.5">${shown.map((c) => {
      const i = list.indexOf(c);
      const replies = (c.r || []).length ? `<div class="ml-2 mt-0.5 space-y-0.5 border-l-2 border-ink/15 pl-2">${c.r.map((r) => line(r, true)).join('')}</div>` : '';
      const btn = mine && !c.replied ? `<button class="ml-1 text-[10px] font-extrabold text-ink/45 underline decoration-dotted underline-offset-2 hover:text-ink" data-reply="${i}" aria-label="Trả lời bình luận của ${U.esc(c.h)}">↩ Trả lời</button>` : '';
      return `<div>${line(c).replace(/<\/p>$/, `${btn}</p>`)}${replies}</div>`;
    }).join('')}</div>`;
  }

  /* Hộp trả lời bình luận: chọn giọng điệu, tự viết hoặc dùng câu gợi ý */
  Apps.replyModal = function (p, idx) {
    const Cm = G.Comments;
    Cm.norm(p);
    const c = p.cmts[idx];
    const chk = Cm.canReply(p, c);
    if (!chk.ok) { UI.toast(chk.why, 'warn'); return; }
    const e = chk.e;
    const tones = Cm.tones(c);
    let tone = tones[0];
    let typed = false;
    const body = U.el(`<div class="space-y-2">
      <div class="rounded-lg border-2 border-ink/60 bg-white px-2 py-1.5 text-[12px] font-semibold ${Cm.isAnti(c) ? 'text-rose' : ''}"><b class="${c.peer ? 'text-[#7C5CFF]' : 'text-ink'}">${U.esc(c.h)}</b> ${U.esc(c.t)}</div>
      
      <p class="field-label">Trả lời với tư cách ${U.esc(Cm.replier(p))}${Cm.voice(p) === 'co' ? ' (trang chính thức)' : ''}</p>
      <div class="space-y-1.5" data-tones></div>
      <div class="flex items-end justify-between"><label class="field-label" for="replyText">Nội dung (có thể sửa)</label>
        <span class="flex gap-1"><button class="chip-select px-2 py-0.5 text-[11px]" data-sug>🎲 Câu khác</button></span></div>
      <textarea id="replyText" class="field h-16 resize-none py-1.5 text-[13px]" maxlength="140"></textarea>
      <p class="text-[10px] font-bold text-ink/45">Còn ${6 - Cm.repliesToday(e)} lượt trả lời hôm nay.<span class="note">Trả lời quá nhiều thì hiệu quả giảm dần.</span></p>
      <button class="btn btn-peach w-full" data-send>↩ Gửi trả lời</button>
    </div>`);
    const m = UI.modal({ title: '💬 Trả lời bình luận', body, sheet: true });
    const ta = body.querySelector('#replyText');
    ta.oninput = () => { typed = true; };
    const fill = () => { ta.value = Cm.suggest(p, c, tone, ta.value); typed = false; };
    const drawTones = () => {
      const host = body.querySelector('[data-tones]');
      host.innerHTML = '';
      tones.forEach((k) => {
        const T = D.REPLY_TONES[k];
        const ch = Cm.chance(p, c, k);
        const b = U.el(`<button class="chip-select flex w-full items-center justify-between px-2 py-1 text-left text-[12px]" aria-pressed="${tone === k}"><span>${T.name}<span class="note block text-[10px] font-bold text-ink/50" data-h="${T.name}">${U.esc(T.hint)}</span></span>${ch < 1 ? `<span class="text-[11px] font-extrabold">${Math.round(ch * 100)}%</span>` : ''}</button>`);
        b.onclick = () => { tone = k; drawTones(); if (!typed) fill(); };
        host.appendChild(b);
      });
    };
    drawTones();
    fill();
    body.querySelector('[data-sug]').onclick = fill;
    body.querySelector('[data-send]').onclick = () => {
      const r = Cm.reply(p, idx, tone, ta.value);
      if (!r.ok) { UI.toast(r.msg, 'warn'); return; }
      m.close();
      UI.toast(r.msg, r.good ? 'ok' : 'warn');
      if (r.lines.length > 1) r.lines.slice(1).forEach((l) => UI.toast(l, r.good ? 'ok' : 'warn'));
      Ph.refresh();
    };
  };

  function compose(host) {
    const s = G.state;
    const ents = Apps.entities();
    if (!ents.length) { host.innerHTML = '<p class="text-xs font-semibold text-ink/60">Chưa có nghệ sĩ.</p>'; return; }
    if (!phoAuthor || !ents.some((e) => e.id === phoAuthor)) phoAuthor = ents[ents.length - 1].id;
    const e = ents.find((x) => x.id === phoAuthor);
    const hidden = s.artists.filter((a) => a.status !== 'debuted' && !a.publicized);
    host.innerHTML = `
      ${hidden.length ? `<div class="mb-3 rounded-xl border-[3px] border-ink bg-mint p-2">
        <p class="text-xs font-extrabold">🌱 Thực tập sinh chưa công khai (${hidden.length})</p>
        
        <div class="mt-1 flex flex-wrap gap-1">${hidden.map((a) => `<button class="chip-select px-2 py-0.5 text-[11px]" data-pub="${a.id}">${U.esc(A().name(a))}</button>`).join('')}</div></div>` : ''}
      <div class="mb-2 flex items-center gap-2 rounded-xl border-2 border-ink/30 bg-white px-2 py-1.5" data-coinfo></div>
      <div data-projects></div>
      <label class="field-label" for="phoAuthor">Bài viết về</label>
      <select class="field py-1.5" id="phoAuthor">${ents.map((x) => `<option value="${x.id}" ${x.id === phoAuthor ? 'selected' : ''}>${U.esc(F().name(x))}${F().isGroup(x) ? ' (nhóm)' : ''}</option>`).join('')}</select>
      <p class="field-label mt-2">Loại bài</p>
      <div class="grid grid-cols-2 gap-1.5" data-types></div>
      <div class="mt-2 flex items-end justify-between"><label class="field-label" for="phoText">Nội dung<span class="note">Để trống nội dung thì admin tự viết.</span></label>
        <button class="chip-select px-2 py-0.5 text-[11px]" data-suggest>🎲 Gợi ý</button></div>
      <textarea class="field h-20 resize-none py-1.5 text-xs" id="phoText" maxlength="240" placeholder="Ví dụ: Hôm nay ${U.esc(F().name(e))} tập tới tối muộn…"></textarea>
      
      <p class="field-error hidden" data-err></p>
      <button class="btn btn-peach mt-2 w-full" data-post>Đăng lên Phở bò</button>`;
    host.querySelectorAll('[data-pub]').forEach((b) => (b.onclick = () => { phoAuthor = b.dataset.pub; phoType = 'publicize'; Ph.refresh(); }));
    const info = host.querySelector('[data-coinfo]');
    info.appendChild(Apps.coAvatar(28));
    info.appendChild(U.el(`<p class="min-w-0 text-[11px] font-bold leading-tight text-ink/70">Đăng trên trang chính thức <b class="text-ink">${U.esc(s.ceo.companyName)} ✔</b></p>`));
    // Bật mí dự án: các album sắp ra. Chụp ảnh concept xong mới đăng được ảnh teaser
    const pj = G.Music5.projects();
    if (pj.length) {
      const box = U.el('<section class="mb-3 rounded-xl border-[3px] border-ink bg-[#F3ECFF] p-2"><p class="text-[13px] font-extrabold">🤫 Bật mí dự án</p><div class="mt-1.5 space-y-1.5" data-l></div></section>');
      pj.forEach((w) => {
        const o = F().entity(w.ref), ok = G.Social.canPost(o, 'phototeaser');
        const r = U.el(`<div class="rounded-lg border-2 border-ink bg-white p-2"><div class="flex items-center gap-2"><span data-av></span><div class="min-w-0 flex-1"><p class="truncate text-[12px] font-extrabold">${w.era ? `<span class="chip ${w.era === 'debut' ? 'bg-butter' : 'bg-sky2'}">${G.Music5.eraName(w.era)}</span> ` : ''}${U.esc(w.name)}</p>
          <p class="text-[10px] font-bold text-ink/60">${U.esc(F().name(o))} · ra ngày ${U.fmtDM(w.end)} · ${(w.pre || 0).toLocaleString('vi-VN')} lượt ${D.ALBUM_TYPES[w.type].price ? 'đặt trước' : 'lưu trước'}</p></div></div>
          <div class="mt-1.5 grid grid-cols-2 gap-1.5"><button class="btn btn-sm ${w.photo ? (ok.ok ? 'btn-peach' : 'opacity-60') : 'btn-sky'}" data-t>${w.photo ? '📸 Đăng ảnh teaser' : '📷 Chụp ảnh concept'}</button><button class="btn btn-sm" data-w>✏️ Viết bài hé lộ</button></div>${w.photo && !ok.ok ? `<p class="mt-1 text-[10px] font-bold text-ink/55">${U.esc(ok.why)}</p>` : ''}</div>`);
        r.querySelector('[data-av]').replaceWith(Apps.entAvatar(o, 32));
        r.querySelector('[data-t]').onclick = () => {
          if (!w.photo) { G.PhotoUI.open({ people: w.artistIds.map((id) => A().byId(id)).filter(Boolean), photo: null, onUse: (x) => { w.photo = x; G.autosave(); Ph.refresh(); } }); return; }
          const res = G.Social.post(o, 'phototeaser', '');
          UI.toast(res.ok ? '📸 Ảnh teaser đã lên Phở bò!' : res.msg, res.ok ? 'ok' : 'warn');
          if (res.effect) UI.toast(res.effect, 'ok');
          if (res.ok) { phoTab = 'feed'; Ph.refresh(); }
        };
        r.querySelector('[data-w]').onclick = () => { phoAuthor = o.id; phoType = 'teaser'; Ph.refresh(); const ta = document.getElementById('phoText'); if (ta) ta.focus(); };
        box.querySelector('[data-l]').appendChild(r);
      });
      host.querySelector('[data-projects]').appendChild(box);
    }
    host.querySelector('#phoAuthor').onchange = (ev) => { phoAuthor = ev.target.value; Ph.refresh(); };
    const types = host.querySelector('[data-types]');
    if (!G.Social.canPost(e, phoType).ok) phoType = D.POST_KEYS.find((k) => G.Social.canPost(e, k).ok) || phoType;
    D.POST_KEYS.forEach((k) => {
      const chk = G.Social.canPost(e, k);
      const b = U.el(`<button class="chip-select flex flex-col items-center px-1 py-1 text-center text-[11px] leading-tight ${chk.ok ? '' : 'opacity-50'}" aria-pressed="${phoType === k}"><span class="block">${D.POST_TYPES[k].icon} ${D.POST_TYPES[k].name}</span>${chk.ok ? '' : `<span class="mt-0.5 block text-[9px] font-bold text-ink/60">${chk.why}</span>`}</button>`);
      b.onclick = () => { phoType = k; Ph.refresh(); };
      types.appendChild(b);
    });
    let sug = null;
    host.querySelector('[data-suggest]').onclick = () => { const ta = host.querySelector('#phoText'); sug = G.Social.suggestCo(e, phoType, ta.value); ta.value = sug.t; };
    host.querySelector('[data-post]').onclick = () => {
      const r = G.Social.post(e, phoType, host.querySelector('#phoText').value, sug ? { key: sug.k, keyText: sug.t, ctx: sug.ctx } : {});
      const err = host.querySelector('[data-err]');
      if (!r.ok) { err.textContent = r.msg; err.classList.remove('hidden'); return; }
      UI.toast('🍜 ' + r.msg, 'ok');
      if (r.effect) UI.toast(r.effect, 'ok');
      phoTab = 'feed';
      Ph.refresh();
    };
  }

  Ph.register('pho', {
    label: 'Phở bò', icon: 'pho', bg: 'bg-peach', title: 'Phở bò', headBg: 'bg-[#FFB38A]', render: pho,
    badge: () => G.state.artists.filter((a) => a.status !== 'debuted' && !a.publicized).length,
  });

  /* ================= BÁO THÁNG ================= */
  Apps.openPress = function (onClose, issue) {
    const So = G.Social;
    issue = issue ?? So.latestIssue();
    if (issue == null) {
      UI.toast(`Số báo đầu tiên sẽ phát hành ngày ${U.fmtDM(So.latestIssue(G.state.day + 31) || G.state.day + 30)}.`);
      if (onClose) onClose();
      return;
    }
    const items = So.paper(issue);
    const [top, ...rest] = items;
    const r = So.issueRange(issue);
    const body = U.el(`<div class="contract-paper rounded-md border-2 border-[#C9B89A] px-3 py-3">
      <div class="border-b-[3px] border-double border-ink pb-1 text-center">
        <p class="font-pixel text-[34px] leading-none tracking-wide">BÁO GIẢI TRÍ</p>
        <p class="text-[10px] font-bold uppercase tracking-widest text-ink/70">Số tháng ${r.m}/${r.y} · Phát hành ${U.fmtDate(issue)}</p>
      </div>
      <div class="mt-2 border-b-2 border-ink/30 pb-2">
        <span class="chip bg-rose text-white">🔥 Tin nóng nhất tháng</span>
        <p class="mt-1 text-[17px] font-extrabold leading-tight">${G.AwardArt.bold(top.title)}</p>
        <p class="mt-1 text-xs font-semibold leading-snug text-ink/80">${G.AwardArt.bold(top.body)}</p>
        <p class="mt-1 text-[10px] font-bold text-ink/50">${U.esc(top.tag)}${top.filler ? '' : ` · ${U.fmtDM(top.day)} · Độ nóng ${top.heat}`}</p>
      </div>
      <div class="mt-1 divide-y divide-dashed divide-ink/25">${rest.map((n, i) => `<div class="py-1.5">
        <p class="text-[13px] font-extrabold leading-tight">${i < 2 && n.heat >= 40 ? '🔥 ' : ''}${G.AwardArt.bold(n.title)}</p>
        <p class="text-[11px] font-semibold leading-snug text-ink/70">${G.AwardArt.bold(n.body)}</p>
        <p class="text-[10px] font-bold text-ink/40">${U.esc(n.tag)}${n.filler ? '' : ` · ${U.fmtDM(n.day)} · Độ nóng ${n.heat}`}</p></div>`).join('')}</div>
    </div>`);
    const wrap = U.el('<div></div>');
    wrap.appendChild(body);
    wrap.appendChild(U.el('<button class="btn btn-butter mt-3 w-full" data-close>Gấp báo lại</button>'));
    UI.modal({ title: `📰 Báo tháng ${r.m}/${r.y}`, body: wrap, headClass: 'bg-[#F2E6D0]', onClose: () => onClose && onClose() });
  };
  Ph.register('press', { label: 'Báo tháng', icon: 'press', bg: 'bg-[#F2E6D0]', title: 'Kho báo', render(el) {
    const So = G.Social;
    const list = So.issues(12);
    if (!list.length) {
      el.innerHTML = `<div class="p-3"><p class="rounded-xl border-[3px] border-dashed border-ink/30 p-4 text-center text-xs font-bold text-ink/60">Chưa có số báo nào.<span class="note">Báo phát hành mỗi tháng một số vào ngày 1. Số đầu tiên sẽ tổng hợp tin của tháng này.</span></p></div>`;
      return;
    }
    el.innerHTML = `<div class="space-y-2 p-3">${list.map((d) => {
      const r = So.issueRange(d);
      const top = So.paper(d)[0];
      return `<button class="px-card-flat block w-full bg-white p-2 text-left" data-d="${d}"><p class="text-[10px] font-bold text-ink/50">Số tháng ${r.m}/${r.y}</p><p class="truncate text-xs font-extrabold">${G.AwardArt.bold(top.title)}</p></button>`;
    }).join('')}</div>`;
    el.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => Apps.openPress(null, Number(b.dataset.d))));
  } });

  /* ================= FANDOM ================= */
  /* Lightstick pixel theo mẫu và màu */
  Apps.drawStick = function (canvas, stick, hex) {
    const art = G.Crisp.buffer(14, 24), c = art.getContext('2d');
    const px = (x, y, col) => { c.fillStyle = col; c.fillRect(x, y, 1, 1); };
    const shapes = {
      star: ['......k......', '.....kck.....', '....kccck....', 'kkkkcccccckkk', '.kcccwccccck.', '..kcccccccck.', '...kcccccck..', '..kccckkccck.', '.kcck....kcck', '.kk.......kk.'],
      heart: ['.kkk...kkk..', 'kccck.kccck.', 'kcwccckcccck', 'kccccccccck.', 'kccccccccck.', '.kcccccccck..', '..kcccccck...', '...kcccck....', '....kcck.....', '.....kk......'],
      moon: ['....kkkk....', '..kkcccck...', '.kccwckk....', '.kcck.......', 'kccck.......', 'kccck.......', '.kccck......', '.kcccckkk...', '..kkccccck..', '....kkkkk...'],
      orb: ['....kkkk....', '..kkcccckk..', '.kcwcccccck.', '.kccccccccck', 'kcccccccccck', 'kcccccccccck', '.kccccccccck', '.kcccccccck.', '..kkcccckk..', '....kkkk....'],
      flower: ['....kk.kk...', '...kcckcck..', '..kkccccckk.', '.kccckkccck.', '.kcck.wkcck.', '.kccckkccck.', '..kkccccckk.', '...kcckcck..', '....kk.kk...', '............'],
    };
    const rows = shapes[stick] || shapes.orb;
    rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'k') px(x + 1, y, '#3B2B2B'); else if (ch === 'c') px(x + 1, y, hex); else if (ch === 'w') px(x + 1, y, '#FFFFFF'); }));
    for (let y = 10; y < 24; y++) { px(5, y, '#3B2B2B'); px(6, y, y > 20 ? '#3B2B2B' : '#F1ECE8'); px(7, y, y > 20 ? '#3B2B2B' : '#C2BDC9'); px(8, y, '#3B2B2B'); }
    G.Crisp.show(canvas, art);
  };

  Apps.fandomCreate = function (e, after) {
    let color = D.FANDOM_COLORS[0].key, stick = D.LIGHTSTICKS[0].key;
    const body = document.createElement('div');
    let finished = false;
    const m = UI.modal({ title: `💖 Fandom của ${U.esc(F().name(e))}`, body, headClass: 'bg-[#FFE0EA]', onClose: () => { if (!finished) { finished = true; after && after(); } } });
    const render = () => {
      const hex = D.FANDOM_COLORS.find((c) => c.key === color).hex;
      body.innerHTML = `
        <div class="flex items-center gap-3"><div class="flex h-[96px] w-[64px] items-center justify-center rounded-xl border-[3px] border-ink bg-cream" data-prev></div>
          <p class="note flex-1 text-xs font-semibold leading-relaxed">Đặt tên fandom, chọn màu chính thức và mẫu lightstick. Fandom mở thêm nguồn thu từ <b>lightstick & merch</b>, và fan cứng sẽ tự tổ chức <b>dự án ủng hộ</b>.</p></div>
        <label class="field-label mt-3" for="fdName">Tên fandom</label>
        <input class="field" id="fdName" maxlength="18" placeholder="Ví dụ: Ngôi Sao Nhỏ" />
        <p class="field-label mt-2">Màu chính thức</p>
        <div class="grid grid-cols-4 gap-1.5">${D.FANDOM_COLORS.map((c) => `<button class="chip-select flex-col px-1 py-1 text-[10px]" data-col="${c.key}" aria-pressed="${c.key === color}"><span class="mb-0.5 block h-4 w-full rounded border-2 border-ink" style="background:${c.hex}"></span>${c.name}</button>`).join('')}</div>
        <p class="field-label mt-2">Mẫu lightstick</p>
        <div class="grid grid-cols-5 gap-1.5">${D.LIGHTSTICKS.map((l) => `<button class="chip-select flex-col px-0 py-1 text-[10px]" data-st="${l.key}" aria-pressed="${l.key === stick}"><canvas class="pixelated mx-auto" style="width:28px;height:48px"></canvas>${l.name}</button>`).join('')}</div>
        <p class="field-error hidden" data-err></p>
        <button class="btn btn-peach mt-3 w-full" data-ok>Ra mắt fandom (−${U.moneyShort(D.FANDOM_COST)})</button>`;
      const prev = document.createElement('canvas'); prev.className = 'pixelated'; prev.style.width = '42px'; prev.style.height = '72px';
      Apps.drawStick(prev, stick, hex); body.querySelector('[data-prev]').appendChild(prev);
      body.querySelectorAll('[data-st]').forEach((b) => Apps.drawStick(b.querySelector('canvas'), b.dataset.st, hex));
      const name = body.querySelector('#fdName');
      name.value = body.dataset.name || '';
      name.oninput = () => { body.dataset.name = name.value; };
      body.querySelectorAll('[data-col]').forEach((b) => (b.onclick = () => { color = b.dataset.col; render(); }));
      body.querySelectorAll('[data-st]').forEach((b) => (b.onclick = () => { stick = b.dataset.st; render(); }));
      body.querySelector('[data-ok]').onclick = () => {
        const r = F().createFandom(e, { name: name.value, color, stick });
        if (!r.ok) { const er = body.querySelector('[data-err]'); er.textContent = r.msg; er.classList.remove('hidden'); return; }
        UI.toast('💖 ' + r.msg, 'ok');
        G.save();
        m.close();
        Ph.refresh();
      };
    };
    render();
  };

  function fanBar(e) {
    const tot = Math.max(1, e.fanCasual + e.fanCore + e.anti);
    return `<div class="flex h-3.5 overflow-hidden rounded border-2 border-ink">
      <span style="width:${e.fanCasual / tot * 100}%;background:#A9D6FF"></span><span style="width:${e.fanCore / tot * 100}%;background:#F59AB8"></span><span style="width:${e.anti / tot * 100}%;background:#8D8796"></span></div>
      <div class="mt-0.5 flex flex-wrap gap-x-3 text-[10px] font-bold"><span>🔵 Fan thường ${G.Fans.fmt(e.fanCasual)}</span><span>💗 Fan cứng ${G.Fans.fmt(e.fanCore)}</span><span>⚫ Antifan ${G.Fans.fmt(e.anti)}</span></div>`;
  }
  Apps.fanBar = fanBar;

  Ph.register('fandom', { label: 'Fandom', icon: 'fandom', bg: 'bg-[#FFE0EA]', title: 'Fan & Fandom', render(el) {
    const ents = Apps.entities().filter((e) => F().exposure(e) > 0);
    el.innerHTML = `<div class="space-y-3 p-3" data-list></div>`;
    const list = el.querySelector('[data-list]');
    if (!ents.length) list.innerHTML = '<p class="text-xs font-semibold text-ink/60">Chưa ai được công khai.<span class="note">Hãy đăng bài công khai trên Phở bò.</span></p>';
    ents.forEach((e) => {
      const fd = e.fandom;
      const col = fdColor(e);
      const card = U.el(`<div class="px-card bg-white p-2">
        <div class="flex items-center gap-2"><span data-av></span>
          <div class="min-w-0 flex-1"><p class="truncate text-sm font-extrabold">${U.esc(F().name(e))}${F().isGroup(e) ? ' <span class="chip bg-lav">Nhóm</span>' : ''}</p>
          <p class="text-[10px] font-bold text-ink/60">Tổng ${G.Fans.fmt(e.fans)} fan · Danh tiếng ${e.reputation}</p></div>
          ${fd ? `<span data-stick></span>` : ''}</div>
        <div class="mt-2">${fanBar(e)}</div>
        ${fd ? `<div class="mt-2 rounded-lg border-2 border-ink p-2" style="background:${col}33">
          <p class="text-xs font-extrabold">💖 ${U.esc(fd.name)} <span class="font-bold text-ink/60">· ${D.FANDOM_COLORS.find((c) => c.key === fd.color).name} · ${D.LIGHTSTICKS.find((l) => l.key === fd.stick).name}</span></p>
          <div class="mt-1 flex items-center gap-2 text-[11px] font-bold"><span class="w-20">Trung thành</span><div class="stat-bar"><span style="width:${fd.loyalty}%;background:${col}"></span></div><span class="w-7 text-right">${Math.round(fd.loyalty)}</span></div>
          <div class="mt-1 flex items-center gap-2 text-[11px] font-bold"><span class="w-20">Sức mạnh</span><div class="stat-bar"><span style="width:${F().power(e)}%;background:#E5505A"></span></div><span class="w-7 text-right">${F().power(e)}</span></div>
          <p class="mt-1 text-[10px] font-bold text-ink/60">Merch đã bán: ${U.moneyShort(fd.merch)} · ${fd.projects} dự án ủng hộ · Từ ${U.fmtDate(fd.createdDay)}</p></div>`
          : F().canFandom(e) ? '<button class="btn btn-peach btn-sm mt-2 w-full" data-make>💖 Đặt tên fandom & chọn lightstick</button>'
            : `<div class="mt-2"><p class="text-[10px] font-bold text-ink/60">Mở fandom khi đạt ${D.FANDOM_MIN_FANS.toLocaleString('vi-VN')} fan${e.status !== 'debuted' ? ' và đã ra mắt' : ''}</p><div class="stat-bar mt-0.5"><span style="width:${Math.min(100, e.fans / D.FANDOM_MIN_FANS * 100)}%;background:#F59AB8"></span></div></div>`}
      </div>`);
      card.querySelector('[data-av]').replaceWith(Apps.entAvatar(e, 38));
      const st = card.querySelector('[data-stick]');
      if (st) { const c = document.createElement('canvas'); c.className = 'pixelated'; c.style.width = '21px'; c.style.height = '36px'; Apps.drawStick(c, fd.stick, col); st.replaceWith(c); }
      const mk = card.querySelector('[data-make]');
      if (mk) mk.onclick = () => Apps.fandomCreate(e);
      list.appendChild(card);
    });
  } });
})();
