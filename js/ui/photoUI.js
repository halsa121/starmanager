/* Phòng chụp ảnh: chọn phông nền, đội hình, dáng, biểu cảm, trang phục rồi lưu vào album hoặc đưa lên Phở bò. */
(function () {
  const G = window.G, U = G.U, UI = G.UI, L = G.D.LOOK, St = G.Style, Pt = G.Photo;
  const A = () => G.Artists;
  const Pu = (G.PhotoUI = {});
  const ALBUM_MAX = 40;
  const SCENE_GROUPS = [...new Set(L.scene.map((x) => x.g))];
  const small = (ph) => JSON.parse(JSON.stringify(ph));

  /* Khung ảnh dùng ở bảng tin: vẽ khi cuộn tới để danh sách dài không bị khựng */
  const seen = typeof IntersectionObserver === 'function' ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && e.target._ph) { seen.unobserve(e.target); Pt.draw(e.target.getContext('2d'), e.target._ph, undefined, e.target._opt); } }), { rootMargin: '300px' }) : null;
  Pu.still = function (ph, cls, opt) {
    const c = Pt.canvas(ph, cls);
    if (seen) { c._ph = ph; c._opt = opt; seen.observe(c); } else Pt.draw(c.getContext('2d'), ph, undefined, opt);
    return c;
  };

  /* opt: { people: [nghệ sĩ], ent: người hoặc nhóm sẽ đăng bài, photo: ảnh có sẵn để sửa, onUse(photo) } */
  Pu.open = function (opt) {
    const s = G.state;
    s.photos = s.photos || [];
    let ph = opt.photo ? small(opt.photo) : { s: 'Solid pastel studio backdrop', f: opt.people.length > 1 ? 'Two staggered rows' : 'Single straight line', o: 'daily', m: opt.people.slice(0, Pt.MAX).map((a) => [a.id, '', '']) };
    ph.m = ph.m.filter((r) => A().anyById(r[0]));
    let tab = 'scene', sg = (L.scene.find((x) => x.id === ph.s) || { g: SCENE_GROUPS[0] }).g, who = ph.m[0] && ph.m[0][0], part = 'pose', alive = true, t = 0;
    const body = U.el(`<div class="studio is-photo space-y-2">
      <div data-stage class="style-stage"><div class="overflow-hidden rounded-xl border-[3px] border-ink" data-room></div>
        <div class="mt-1 flex items-center justify-center gap-2"><p class="text-center text-[12px] font-bold leading-snug text-ink/70" data-desc></p><button class="chip-select shrink-0 px-2 py-0.5 text-[11px]" data-zoom>🔍 Cận cảnh</button></div></div>
      <div class="flex flex-wrap gap-1" data-tabs></div>
      <div data-body></div>
      <div class="sticky bottom-0 z-[3] flex flex-wrap gap-1.5 border-t-2 border-ink/20 bg-cream pb-1 pt-2">
        <button class="btn btn-sm btn-sky flex-1" data-rand>🎲 Ngẫu nhiên</button><button class="btn btn-sm btn-mint flex-1" data-keep>💾 Lưu album</button><button class="btn btn-sm btn-peach flex-1" data-use>${opt.onUse ? '📷 Dùng ảnh này' : '📣 Đăng Phở bò'}</button>
      </div></div>`);
    const m = UI.modal({ title: '📸 Phòng chụp ảnh', body, headClass: 'bg-sky2', className: 'modal-stage', onClose: () => { alive = false; if (opt.onClose) opt.onClose(); } });
    const q = (x) => body.querySelector(x);
    const cv = Pt.canvas(ph);
    q('[data-room]').appendChild(cv);
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    (function loop() {
      if (!alive || (!cv.isConnected && t > 20)) return;
      if (t % 4 === 0 && !(still && t % 24)) Pt.draw(cv.getContext('2d'), ph, still ? 40 : t, { focus: tab === 'who' && ph.m.length > 1 ? who : null });
      t++;
      requestAnimationFrame(loop);
    })();
    const nameOf = (id) => { const a = A().anyById(id); return a ? A().name(a) : ''; };
    const describe = () => { q('[data-desc]').textContent = `${L.name('scene', ph.s)} · ${ph.m.length > 1 ? L.name('formation', ph.f) + ' · ' : ''}${St.OCCASIONS.find((o) => o[0] === ph.o)[2].toLowerCase()}`; cv.setAttribute('aria-label', Pt.caption(ph)); const z = q('[data-zoom]'); z.hidden = ph.m.length > Pt.CLOSE; z.setAttribute('aria-pressed', !!ph.z); };
    const mini = (over) => { const c = document.createElement('canvas'); c.width = 112; c.height = 63; c.className = 'pixelated block w-full'; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; if (over.scene) x.drawImage(G.Backdrop.canvas(over.scene), 0, 0, 112, 63); return c; };

    let run = 0;
    const later = (btns, fn) => { const my = ++run; let i = 0; (function go() { if (!alive || my !== run) return; const end = Math.min(btns.length, i + 5); for (; i < end; i++) fn(btns[i]); if (i < btns.length) requestAnimationFrame(go); })(); };
    function render() {
      const tabs = [['scene', '🖼️ Phông nền'], ['form', '👥 Đội hình'], ['who', '🧍 Dáng và nét mặt'], ['wear', '👕 Trang phục'], ['album', `📔 Album (${s.photos.length})`]];
      q('[data-tabs]').innerHTML = tabs.map(([k, n]) => `<button class="chip-select px-2 py-1 text-[12px]" data-k="${k}" aria-pressed="${tab === k}">${n}</button>`).join('');
      body.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { tab = b.dataset.k; render(); }));
      const host = q('[data-body]');
      run++;
      ({ scene, form, who: whoTab, wear, album })[tab](host);
      describe();
    }
    const press = (host, attr, val) => host.querySelectorAll(`[${attr}]`).forEach((b) => b.setAttribute('aria-pressed', b.getAttribute(attr) === val));
    function scene(host) {
      host.innerHTML = `<div class="mb-1.5 flex flex-wrap gap-1">${SCENE_GROUPS.map((g) => `<button class="chip-select px-2 py-0.5 text-[11px]" data-g="${U.esc(g)}" aria-pressed="${g === sg}">${U.esc(g)}</button>`).join('')}</div>
        <div class="photo-grid">${L.scene.filter((x) => x.g === sg).map((x) => `<button class="style-item" data-s="${U.esc(x.id)}" aria-pressed="${ph.s === x.id}"><span data-pic class="photo-ph"></span><span>${x.name}</span></button>`).join('')}</div>`;
      host.querySelectorAll('[data-g]').forEach((b) => (b.onclick = () => { sg = b.dataset.g; scene(host); }));
      const btns = [...host.querySelectorAll('[data-s]')];
      btns.forEach((b) => (b.onclick = () => { ph.s = b.dataset.s; press(host, 'data-s', ph.s); describe(); }));
      later(btns, (b) => b.querySelector('[data-pic]').replaceWith(mini({ scene: b.dataset.s })));
    }
    function form(host) {
      const n = ph.m.length;
      if (n < 2) { host.innerHTML = '<p class="rounded-xl border-2 border-dashed border-ink/40 p-3 text-center text-[13px] font-bold text-ink/70">Đội hình cần từ 2 người. Thêm người ở thẻ Dáng và nét mặt.</p>'; return; }
      host.innerHTML = `<div class="photo-grid">${L.formation.map((x) => `<button class="style-item" data-f="${U.esc(x.id)}" aria-pressed="${ph.f === x.id}"><canvas width="112" height="63" class="block w-full"></canvas><span>${x.name}</span></button>`).join('')}</div>`;
      const btns = [...host.querySelectorAll('[data-f]')];
      btns.forEach((b) => (b.onclick = () => { ph.f = b.dataset.f; ph.m.forEach((r) => { r[1] = ''; }); press(host, 'data-f', ph.f); describe(); }));
      later(btns, (b) => { // sơ đồ: mỗi người một hình nhỏ
        const x = b.querySelector('canvas').getContext('2d');
        x.fillStyle = '#EAF6FF'; x.fillRect(0, 0, 112, 63); x.fillStyle = '#D5E6F5'; x.fillRect(0, 42, 112, 21);
        Pt.layout(b.dataset.f, n).sort((p, r) => p.y - r.y).forEach((o, i) => { const cx = Math.round(o.x / 2), y = Math.round(o.y / 2); x.fillStyle = '#5B4A5E'; x.fillRect(cx - 5, y - 21, 10, 21); x.fillStyle = ['#FFB3C4', '#9CD3FF', '#C9B4F5', '#FFDF8E', '#A8E3BE'][i % 5]; x.fillRect(cx - 4, y - 12, 8, 11); x.fillStyle = '#FFE3CF'; x.fillRect(cx - 4, y - 20, 8, 7); x.fillStyle = ['#7A5342', '#4A4560', '#C98A5A', '#5B4A5E', '#B98AA8'][i % 5]; x.fillRect(cx - 4, y - 20, 8, 3); x.fillRect(cx - 4, y - 17, 1, 2); x.fillRect(cx + 3, y - 17, 1, 2); x.fillStyle = '#5B4A5E'; x.fillRect(cx - 2, y - 16, 1, 1); x.fillRect(cx + 1, y - 16, 1, 1); });
      });
    }
    function whoTab(host) {
      if (!ph.m.some((r) => r[0] === who)) who = ph.m[0] && ph.m[0][0];
      const cur = ph.m.find((r) => r[0] === who), others = s.artists.filter((a) => !ph.m.some((r) => r[0] === a.id));
      const minor = cur && St.minor(A().anyById(who));
      const items = part === 'pose' ? L.pose : L.expr.filter((x) => St.kindOk('expr', x.id, minor));
      host.innerHTML = `<div class="flex flex-wrap items-center gap-1" data-ms>${ph.m.map((r) => `<button class="chip-select flex items-center gap-1 px-1 py-0.5 text-[12px]" data-w="${r[0]}" aria-pressed="${r[0] === who}"><span data-avatar="${r[0]}" data-size="26"></span>${U.esc(nameOf(r[0]))}</button>`).join('')}
          ${others.length && ph.m.length < Pt.MAX ? `<select class="field w-auto py-1 text-[12px]" data-add aria-label="Thêm người vào ảnh"><option value="">＋ Thêm người</option>${others.map((a) => `<option value="${a.id}">${U.esc(A().name(a))}</option>`).join('')}</select>` : ''}
          ${ph.m.length > 1 ? `<button class="btn btn-sm px-2 text-[11px]" data-center>⭐ Đưa vào giữa</button><button class="btn btn-sm btn-rose px-2 text-[11px]" data-out>✕ Bớt người này</button>` : ''}</div>
        <div class="my-1.5 flex flex-wrap gap-1"><button class="chip-select px-2 py-0.5 text-[12px]" data-p="pose" aria-pressed="${part === 'pose'}">Dáng</button><button class="chip-select px-2 py-0.5 text-[12px]" data-p="expr" aria-pressed="${part === 'expr'}">Nét mặt</button>${ph.m.length > 1 ? '<button class="btn btn-sm px-2 text-[11px]" data-all>Cả nhóm làm giống</button>' : ''}</div>
        <div class="style-grid">${[{ id: '', name: part === 'pose' ? 'Theo đội hình' : 'Vui vẻ' }, ...items].map((x) => `<button class="style-item" data-i="${U.esc(x.id)}" aria-pressed="${(cur ? cur[part === 'pose' ? 1 : 2] : '') === x.id}"><canvas width="${part === 'pose' ? 32 : 28}" height="${part === 'pose' ? 48 : 28}" class="pixelated ${part === 'pose' ? 'full' : 'head'}"></canvas><span>${x.name}</span></button>`).join('')}</div>`;
      UI.hydrateAvatars(host, (id) => A().anyById(id));
      const on = (sel, fn) => host.querySelectorAll(sel).forEach((b) => (b.onclick = () => fn(b)));
      on('[data-w]', (b) => { who = b.dataset.w; whoTab(host); });
      on('[data-p]', (b) => { part = b.dataset.p; whoTab(host); });
      on('[data-center]', () => { ph.m = [cur, ...ph.m.filter((r) => r !== cur)]; whoTab(host); });
      on('[data-out]', () => { ph.m = ph.m.filter((r) => r !== cur); whoTab(host); describe(); });
      on('[data-all]', () => { const k = part === 'pose' ? 1 : 2; ph.m.forEach((r) => { if (St.kindOk('expr', cur[k], St.minor(A().anyById(r[0])))) r[k] = cur[k]; }); });
      const add = host.querySelector('[data-add]');
      if (add) add.onchange = () => { if (!add.value) return; ph.m.push([add.value, '', '']); who = add.value; whoTab(host); describe(); };
      const btns = [...host.querySelectorAll('[data-i]')];
      btns.forEach((b) => (b.onclick = () => { if (!cur) return; cur[part === 'pose' ? 1 : 2] = b.dataset.i; press(host, 'data-i', b.dataset.i); }));
      const a = cur && A().anyById(who);
      if (a) later(btns, (b) => { const c = b.querySelector('canvas').getContext('2d'); c.imageSmoothingEnabled = false; const ap = St.dressed(a, ph.o), id = b.dataset.i; if (part === 'pose') c.drawImage(G.Sprites.frameCanvas(ap, cur[2] || 'happy', 0, false, id), 0, 0); else c.drawImage(G.Sprites.frameCanvas(ap, id || 'happy', 0, false), 2, 0, 28, 28, 0, 0, 28, 28); });
    }
    function wear(host) {
      host.innerHTML = `<div class="grid grid-cols-3 gap-1.5">${St.OCCASIONS.map(([k, ic, n]) => `<button class="chip-select px-1 text-center" data-o="${k}" aria-pressed="${ph.o === k}">${ic} ${n}</button>`).join('')}</div>
        <div class="style-grid mt-2">${ph.m.map((r) => `<button class="style-item" data-ed="${r[0]}"><canvas width="32" height="48" class="pixelated full"></canvas><span>👗 ${U.esc(nameOf(r[0]))}</span></button>`).join('')}</div>`;
      host.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => { ph.o = b.dataset.o; wear(host); describe(); }));
      const btns = [...host.querySelectorAll('[data-ed]')];
      btns.forEach((b) => { const a = A().anyById(b.dataset.ed); if (!s.artists.includes(a)) b.disabled = true; else b.onclick = () => G.StyleUI.open(a, () => { if (alive && tab === 'wear') wear(host); }, ph.o); });
      later(btns, (b) => { const c = b.querySelector('canvas').getContext('2d'); c.imageSmoothingEnabled = false; c.drawImage(G.Sprites.frameCanvas(St.dressed(A().anyById(b.dataset.ed), ph.o), 'happy', 0, false), 0, 0); });
    }
    function album(host) {
      if (!s.photos.length) { host.innerHTML = '<p class="rounded-xl border-2 border-dashed border-ink/40 p-3 text-center text-[13px] font-bold text-ink/70">Album còn trống. Bấm Lưu album để giữ lại tấm đang chụp.</p>'; return; }
      host.innerHTML = '<div class="photo-grid"></div>';
      s.photos.forEach((p, i) => {
        const el = U.el(`<div class="style-item"><button class="block w-full" data-op aria-label="Mở lại ảnh ${i + 1}"></button><span class="flex w-full items-center justify-between gap-1"><span>${U.fmtDate(p.d)}</span><button class="text-rose underline" data-del aria-label="Xóa ảnh ${i + 1}">Xóa</button></span></div>`);
        el.querySelector('[data-op]').appendChild(Pu.still(p));
        el.querySelector('[data-op]').onclick = () => { const x = small(p); delete x.d; x.m = x.m.filter((r) => A().anyById(r[0])); ph = x; sg = (L.scene.find((y) => y.id === ph.s) || { g: sg }).g; describe(); };
        el.querySelector('[data-del]').onclick = () => { s.photos.splice(i, 1); G.autosave(); render(); };
        host.firstChild.appendChild(el);
      });
    }
    q('[data-zoom]').onclick = () => { if (ph.z) delete ph.z; else ph.z = 1; describe(); };
    q('[data-rand]').onclick = () => { const z = ph.z, keep = ph.m.map((r) => A().anyById(r[0])).filter(Boolean); if (!keep.length) return; ph = Pt.random(keep, ph.o); if (z) ph.z = 1; sg = L.scene.find((x) => x.id === ph.s).g; render(); };
    q('[data-keep]').onclick = () => {
      if (!ph.m.length) { UI.toast('Ảnh cần ít nhất một người.', 'warn'); return; }
      s.photos.unshift(Object.assign(small(ph), { d: s.day }));
      const over = s.photos.length > ALBUM_MAX;
      if (over) s.photos.length = ALBUM_MAX;
      G.autosave();
      UI.toast(`📔 Đã lưu ảnh vào album.${over ? ' Album đầy nên tấm cũ nhất đã được bỏ.' : ''}`, 'ok');
      render();
    };
    q('[data-use]').onclick = () => {
      if (!ph.m.length) { UI.toast('Ảnh cần ít nhất một người.', 'warn'); return; }
      const out = small(ph);
      if (opt.onUse) { m.close(); opt.onUse(out); return; }
      const ent = opt.ent || A().byId(out.m[0][0]);
      const chk = G.Social.canPost(ent, 'daily');
      if (!chk.ok && !G.Social.canPost(ent, 'publicize').ok) { UI.toast(`Chưa đăng được: ${chk.why.charAt(0).toLowerCase()}${chk.why.slice(1)}.`, 'warn'); return; }
      m.close();
      // cất các hộp thoại đang che điện thoại (hồ sơ, trang nhóm)
      [...UI.stack].reverse().every((x) => { if (x.el.querySelector('.phone-frame')) return false; x.close(); return true; });
      G.Apps.composeWith(ent, out);
    };
    render();
    return m;
  };
})();
