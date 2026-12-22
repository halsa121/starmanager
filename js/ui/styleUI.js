/* Phòng tạo hình: đổi tóc, màu nhuộm, quần áo, giày, phụ kiện cho nghệ sĩ và chọn đồ sân khấu / thảm đỏ. */
(function () {
  const G = window.G, U = G.U, UI = G.UI, L = G.D.LOOK, St = G.Style;
  const A = () => G.Artists;
  const Sy = (G.StyleUI = {});
  const HAIR_TABS = [['hair', 'Kiểu tóc'], ['bangs', 'Mái'], ['hc', 'Màu tóc'], ['dye', 'Kiểu nhuộm']];
  const CLOTH_TABS = [['top', 'Áo'], ['jacket', 'Áo khoác'], ['bottom', 'Quần, váy'], ['shoes', 'Giày'], ['acc', 'Phụ kiện'], ['train', 'Đồ tập'], ['stage', 'Bộ sân khấu'], ['formal', 'Lễ phục'], ['trad', 'Truyền thống']];
  /* khóa màu chính / màu phụ / họa tiết của từng loại món */
  const COL = { top: ['topC', 'topC2', 'topP'], jacket: ['jacC', 'jacC2', 'jacP'], bottom: ['botC', 'botC2', 'botP'], shoes: ['shoesC'] };
  const SETS = ['train', 'stage', 'formal', 'trad'];
  const SHARED = ['train', 'stage']; // bộ dùng chung cho nam và nữ, màu đã phối sẵn
  const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const RAINBOW = 'linear-gradient(135deg,#FF7F92,#FFE06B,#8FDD94,#7EC4F5,#B39AF0)';
  const swatch = (cat, id) => { const it = L.get(cat, id); return it && /fx=/.test(it.spec) ? RAINBOW : G.LookSprite.color(id).hex; };

  /* occs: những dịp được chỉnh ở nơi mở (Nhan sắc: thường ngày, thảm đỏ · chuẩn bị album: sân khấu) */
  Sy.open = function (a, after, occs = ['daily']) {
    const tr = St.isTrainee(a); // thực tập sinh: chỉ đổi kiểu tóc, sắc đen và bộ đồ tập
    const minor = St.minor(a), baseHc = tr ? 'Natural black' : 'Dark brown', gender = a.gender, cats = L.cats(gender);
    const clone = (o) => (o ? JSON.parse(JSON.stringify(o)) : null);
    const draft = { daily: Object.assign({ g: gender }, clone(a.appearance.look)), stage: clone(a.looks && a.looks.stage), gala: clone(a.looks && a.looks.gala) };
    let occ = occs[0], tab = occ === 'daily' ? 'hair' : occ === 'stage' ? 'stage' : 'formal', query = '', colorOf = 0, accSel = null, run = 0, saved = false;
    const body = U.el(`<div class="studio space-y-2">
      <div data-stage class="style-stage">
        <div class="relative mx-auto overflow-hidden rounded-xl border-[3px] border-ink" data-room><canvas width="96" height="72" class="pixelated block w-full" data-view aria-label="Xem trước tạo hình" role="img"></canvas></div>
        <p class="mt-1 text-center text-[12px] font-bold leading-snug text-ink/70" data-desc></p>
      </div>
      <div class="flex gap-1.5" data-occ></div>
      <div class="flex flex-wrap gap-1" data-tabs></div>
      ${tr ? '<p class="rounded-lg border-2 border-ink bg-butter px-2 py-1 text-[12px] font-bold leading-snug">🌱 Thực tập sinh để tóc đen và mặc đồ tập. Ra mắt rồi sẽ được đổi màu tóc và trang phục tự do.</p>' : ''}
      <div data-colors></div>
      <div data-body></div>
      <div class="sticky bottom-0 z-[3] flex gap-1.5 border-t-2 border-ink/20 bg-cream pb-1 pt-2" data-foot>
        <button class="btn btn-sm btn-sky flex-1" data-rand>🎲 Phối ngẫu nhiên</button><button class="btn btn-sm flex-1" data-reset></button><button class="btn btn-sm btn-peach flex-1" data-save>💾 Lưu tạo hình</button>
      </div></div>`);
    const m = UI.modal({ title: `👗 Tạo hình: ${U.esc(A().name(a))}`, body, headClass: 'bg-lav', className: 'modal-stage', onClose: () => { alive = false; if (after) after(saved); } });
    const q = (s) => body.querySelector(s);

    /* ----- Dữ liệu đang chỉnh ----- */
    const isHair = () => HAIR_TABS.some(([k]) => k === tab);
    const cloth = () => (occ === 'daily' ? draft.daily : draft[occ]);
    const ensure = () => { if (occ === 'daily') { draft.daily.wear = 1; return draft.daily; } if (!draft[occ]) draft[occ] = clone(occ === 'stage' ? St.autoStage(a) : St.autoGala(a)); return draft[occ]; };
    const apOf = (over) => {
      const day = Object.assign({}, draft.daily, over && over.hair);
      if (occ === 'daily') return Object.assign({}, a.appearance, { g: gender, look: Object.assign({}, day, over && over.cloth) });
      const cl = Object.assign({}, draft[occ] || (occ === 'stage' ? St.autoStage(a) : St.autoGala(a)), over && over.cloth);
      return Object.assign({}, a.appearance, { g: gender, look: Object.assign({ g: gender, wear: 1 }, St.hairOf(day), St.clothesOf(cl)) });
    };
    /* thử một món lên người (dùng cho cả ô xem trước nhỏ và khi chọn) */
    const tryOn = (id) => {
      if (tab === 'hair') return { hair: { hair: id, hc: draft.daily.hc || baseHc } };
      if (isHair()) return { hair: { [tab]: id, hair: draft.daily.hair || defHair(), hc: tab === 'hc' ? id : draft.daily.hc || baseHc } };
      if (SETS.includes(tab)) return { cloth: { wear: 1, set: { k: tab, id }, shoes: null, shoesC: null } };
      if (tab === 'acc') return { cloth: { wear: 1, acc: [id] } };
      if (tab === 'shoes') return { cloth: { wear: 1, shoes: id, shoesC: null } };
      return { cloth: { wear: 1, set: null, [tab]: id, [COL[tab][0]]: null, [COL[tab][1]]: null, [COL[tab][2]]: null } };
    };
    const defHair = () => (gender === 'Nữ' ? 'Long layered hair' : 'Two-block cut');
    const zone = (id) => { const p = L.get('acc', id).p; return p.z === 'wrist' ? p.k : p.z; };
    function choose(id) {
      if (isHair()) { const h = tryOn(id).hair; if (tab === 'hair' && !draft.daily.hair) draft.daily.bangs = draft.daily.bangs || null; Object.assign(draft.daily, h); return; }
      const o = ensure();
      if (tab === 'acc') {
        const cur = (o.acc || []).map((x) => (x.id ? x : { id: x }));
        const had = cur.some((x) => x.id === id);
        o.acc = cur.filter((x) => x.id !== id && zone(x.id) !== zone(id));
        if (!had) { o.acc.push({ id }); accSel = id; } else accSel = null;
        return;
      }
      Object.assign(o, tryOn(id).cloth);
      if (!SETS.includes(tab)) o.set = null;
      colorOf = 0;
    }
    const selected = () => {
      const o = cloth() || {};
      if (isHair()) return [draft.daily[tab] || (tab === 'dye' && draft.daily.hair ? 'Solid color' : null)];
      if (tab === 'acc') return (o.acc || []).map((x) => x.id || x);
      if (SETS.includes(tab)) return [o.set && o.set.k === tab ? o.set.id : null];
      return [o.set && tab !== 'shoes' ? null : o[tab]];
    };
    const list = () => {
      if (tab === 'hc') return tr ? L.hairColor.filter((x) => St.BLACKS.includes(x.id)) : L.hairColor;
      if (tab === 'dye') return L.dye;
      if (tab === 'bangs') return L.bangs;
      return St.items(tab, gender, minor);
    };

    /* ----- Khung xem trước ----- */
    let alive = true, t = 0;
    const cv = q('[data-view]'), ctx = cv.getContext('2d');
    const SCENES = { daily: 'Dance practice mirror room', stage: 'Music show LED stage', gala: 'Red carpet press wall' };
    (function loop() {
      if (!alive || (!cv.isConnected && t > 20)) return;
      if (t % 6 === 0) {
        const ap = apOf(), fr = Math.floor(t / 24) % 4, turn = Math.floor(t / 260) % 3;
        const pose = turn === 1 ? 'One hand on hip' : turn === 2 ? 'Back-to-camera glance' : '';
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(G.Backdrop.canvas(SCENES[occ]), 64, 40, 96, 72, 0, 0, 96, 72);
        ctx.fillStyle = 'rgba(46,32,56,.2)'; ctx.fillRect(38, 66, 20, 3); ctx.fillRect(40, 65, 16, 5);
        ctx.drawImage(G.Sprites.frameCanvas(ap, turn === 1 ? 'joy' : 'happy', pose ? 0 : fr, t % 200 < 8, pose), 32, 21);
      }
      t++;
      requestAnimationFrame(loop);
    })();

    /* ----- Vẽ các phần ----- */
    function describe() {
      const d = draft.daily, out = [];
      if (d.hair) out.push(L.name(cats.hair, d.hair), L.name('hairColor', d.hc || 'Natural black').toLowerCase());
      const auto = occ !== 'daily' && !draft[occ], o = auto ? (occ === 'stage' ? St.autoStage(a) : St.autoGala(a)) : cloth();
      if (o && (o.wear || occ !== 'daily')) {
        if (o.set) out.push(L.name(SHARED.includes(o.set.k) ? o.set.k : cats[o.set.k], o.set.id));
        else ['top', 'jacket', 'bottom'].forEach((k) => o[k] && out.push(L.name(cats[k], o[k])));
        if (o.shoes) out.push(L.name('shoes', o.shoes));
      }
      q('[data-desc]').textContent = (auto ? 'Công ty tự phối: ' : '') + (out.length ? out.join(' · ') : 'Đang để tạo hình gốc');
    }
    function drawOcc() {
      q('[data-occ]').style.display = occs.length < 2 ? 'none' : '';
      q('[data-occ]').innerHTML = St.OCCASIONS.filter(([k]) => occs.includes(k)).map(([k, ic, n]) => `<button class="chip-select flex-1 px-1 text-center" data-o="${k}" aria-pressed="${occ === k}">${ic} ${n}</button>`).join('');
      body.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => { occ = b.dataset.o; if (occ === 'stage') tab = 'stage'; else if (occ === 'gala') tab = 'formal'; else if (SETS.includes(tab)) tab = 'top'; query = ''; accSel = null; render(); }));
      const tabsNow = [...HAIR_TABS.filter(([k]) => (k !== 'bangs' || gender === 'Nữ') && !(tr && k === 'dye')), ...CLOTH_TABS.filter(([k]) => !tr || k === 'train')];
      q('[data-tabs]').innerHTML = tabsNow.map(([k, n]) => `<button class="chip-select px-2 py-1 text-[12px]" data-k="${k}" aria-pressed="${tab === k}">${n}</button>`).join('');
      body.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { tab = b.dataset.k; query = ''; colorOf = 0; accSel = null; render(); }));
      q('[data-reset]').textContent = isHair() ? '↺ Tóc gốc' : occ === 'daily' ? (tr ? '↺ Đồ tập mặc định' : '↺ Đồ gốc') : '↺ Để công ty phối';
    }
    /* Hàng chọn màu và họa tiết của món đang mặc */
    function drawColors() {
      const host = q('[data-colors]');
      host.innerHTML = '';
      let opts = [];
      const o = cloth() || {};
      if (tab === 'dye') { if (draft.daily.hair && draft.daily.dye && G.LookSprite.dyeNeedsSecond(draft.daily.dye)) opts = [['Màu nhuộm thứ hai', draft.daily.hc2, (id) => { draft.daily.hc2 = id; }, 'hairColor']]; }
      else if (tab === 'hair') { if (draft.daily.hair && /tie|ribbon|bow|scrunch|tails|pony|bun/i.test(draft.daily.hair)) opts = [['Màu dây buộc, nơ', draft.daily.tie, (id) => { draft.daily.tie = id; }, 'color']]; }
      else if (tab === 'acc') { const x = (o.acc || []).map((y) => (y.id ? y : { id: y })).find((y) => y.id === accSel); if (x) opts = [[`Màu ${L.name('acc', accSel).toLowerCase()}`, x.c, (id) => { const e = ensure(); e.acc = e.acc.map((y) => ((y.id || y) === accSel ? { id: accSel, c: id } : y)); }, 'color']]; }
      else if (SETS.includes(tab)) { if (!SHARED.includes(tab) && o.set && o.set.k === tab) opts = [['Màu chính', o.set.c, (id) => { ensure().set.c = id; }, 'color'], ['Màu phối', o.set.c2, (id) => { ensure().set.c2 = id; }, 'color']]; }
      else if (COL[tab] && o[tab] && (!o.set || tab === 'shoes')) {
        const [c1, c2, p] = COL[tab];
        opts = [['Màu chính', o[c1], (id) => { ensure()[c1] = id; }, 'color']];
        if (c2) opts.push(['Màu phối', o[c2], (id) => { ensure()[c2] = id; }, 'color'], ['Họa tiết', o[p], (id) => { ensure()[p] = id; }, 'pattern']);
      }
      if (!opts.length) return;
      colorOf = Math.min(colorOf, opts.length - 1);
      const [, cur, set, cat] = opts[colorOf];
      const items = cat === 'pattern' ? L.pattern.filter((x) => St.kindOk('pattern', x.id, minor)) : L[cat];
      const box = U.el(`<div class="rounded-xl border-2 border-ink bg-white p-1.5">
        <div class="mb-1 flex flex-wrap gap-1">${opts.map((x, i) => `<button class="chip-select px-2 py-0.5 text-[11px]" data-ci="${i}" aria-pressed="${i === colorOf}">${x[0]}</button>`).join('')}</div>
        <div class="flex max-h-[92px] flex-wrap gap-1 overflow-y-auto p-0.5"><button class="chip-select px-1.5 py-0 text-[11px]" data-c="" aria-pressed="${!cur}">Mặc định</button>${items.map((x) => (cat === 'pattern'
    ? `<button class="chip-select px-1.5 py-0.5 text-[11px]" data-c="${U.esc(x.id)}" aria-pressed="${cur === x.id}">${x.name}</button>`
    : `<button class="style-dot" data-c="${U.esc(x.id)}" aria-pressed="${cur === x.id}" aria-label="${x.name}" title="${x.name}" style="background:${swatch(cat, x.id)}"></button>`)).join('')}</div></div>`);
      box.querySelectorAll('[data-ci]').forEach((b) => (b.onclick = () => { colorOf = Number(b.dataset.ci); drawColors(); }));
      box.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => { set(b.dataset.c || null); box.querySelectorAll('[data-c]').forEach((x) => x.setAttribute('aria-pressed', x === b)); describe(); }));
      host.appendChild(box);
    }
    function drawBody() {
      const host = q('[data-body]'), my = ++run;
      const all = list(), nq = norm(query), items = nq ? all.filter((x) => norm(x.name).includes(nq)) : all;
      const sel = selected();
      const crop = tab === 'shoes' ? 'feet' : isHair() || tab === 'acc' ? 'head' : 'full';
      host.innerHTML = `${all.length > 24 ? `<input class="field mb-1.5 py-1 text-[13px]" type="search" placeholder="Tìm trong ${all.length} mẫu" aria-label="Tìm mẫu" value="${U.esc(query)}" />` : ''}
        <div class="style-grid">${items.map((x) => `<button class="style-item" data-id="${U.esc(x.id)}" aria-pressed="${sel.includes(x.id)}">${tab === 'hc' ? `<span class="style-hue" style="background:${swatch('hairColor', x.id)}"></span>` : `<canvas width="${crop === 'full' ? 32 : 28}" height="${crop === 'full' ? 48 : crop === 'feet' ? 16 : 28}" class="pixelated ${crop}"></canvas>`}<span>${x.name}</span></button>`).join('') || '<p class="col-span-full p-3 text-center text-xs font-bold text-ink/60">Không có mẫu nào khớp.</p>'}</div>`;
      const inp = host.querySelector('input');
      if (inp) inp.oninput = U.debounce(() => { query = inp.value; const pos = inp.selectionStart; drawBody(); const n = host.querySelector('input'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { /* một số trình duyệt không hỗ trợ */ } } }, 180);
      const btns = [...host.querySelectorAll('[data-id]')];
      btns.forEach((b) => (b.onclick = () => { choose(b.dataset.id); const s2 = selected(); btns.forEach((x) => x.setAttribute('aria-pressed', s2.includes(x.dataset.id))); drawColors(); describe(); }));
      if (tab === 'hc') return;
      let i = 0;
      (function chunk() { // vẽ từng đợt để mở tab không bị khựng
        if (my !== run || !alive) return;
        const end = Math.min(btns.length, i + 14);
        for (; i < end; i++) {
          const c = btns[i].querySelector('canvas'), x = c.getContext('2d');
          x.imageSmoothingEnabled = false;
          const img = G.Sprites.frameCanvas(apOf(tryOn(btns[i].dataset.id)), 'happy', 0, false);
          if (crop === 'full') x.drawImage(img, 0, 0); else if (crop === 'feet') x.drawImage(img, 2, 32, 28, 16, 0, 0, 28, 16); else x.drawImage(img, 2, tab === 'acc' ? 6 : 0, 28, 28, 0, 0, 28, 28);
        }
        if (i < btns.length) requestAnimationFrame(chunk);
      })();
    }
    function render() { drawOcc(); drawColors(); drawBody(); describe(); }

    q('[data-rand]').onclick = () => {
      if (isHair()) { HAIR_TABS.forEach(([k]) => { draft.daily[k] = null; }); draft.daily.hc2 = null; Object.assign(draft.daily, St.randomHair(gender)); if (tr) Object.assign(draft.daily, { hc: U.pick(St.BLACKS), hc2: null, dye: null }); }
      else if (occ === 'daily') { St.clothesOf(draft.daily) && Object.keys(St.clothesOf(draft.daily)).forEach((k) => { draft.daily[k] = null; }); Object.assign(draft.daily, tr ? { set: { k: 'train', id: U.pick(L.train).id } } : St.randomClothes(gender, minor), { wear: 1 }); }
      else { const k = SETS.includes(tab) ? tab : occ === 'stage' ? 'stage' : 'formal'; draft[occ] = { set: { k, id: U.pick(St.items(k, gender, minor)).id } }; }
      accSel = null;
      render();
    };
    q('[data-reset]').onclick = () => {
      if (isHair()) [...HAIR_TABS.map(([k]) => k), 'hc2', 'tie'].forEach((k) => { draft.daily[k] = null; });
      else if (occ === 'daily') { Object.keys(St.clothesOf(draft.daily)).forEach((k) => { draft.daily[k] = null; }); draft.daily.wear = 0; if (tr) Object.assign(draft.daily, St.autoTrain(a), { wear: 1 }); } else draft[occ] = null;
      accSel = null;
      render();
    };
    q('[data-save]').onclick = async () => {
      St.save(a, draft);
      saved = true;
      const g = G.Company.groupOf(a), worn = cloth();
      if (!isHair() && g && g.members.length > 1 && worn && (occ !== 'daily' || worn.wear)) {
        const ok = await UI.confirm({ title: 'Mặc đồng bộ cả nhóm?', message: `Cho mọi thành viên ${U.esc(g.name)} mặc giống bộ này khi ${occ === 'daily' ? 'đi hằng ngày' : occ === 'stage' ? 'lên sân khấu' : 'lên thảm đỏ'}?`, confirm: 'Cả nhóm mặc', cancel: 'Chỉ người này' });
        if (ok) { const r = St.matchGroup(a, occ, worn); UI.toast(`👗 ${r.n} thành viên khác đã mặc đồng bộ.${r.skip ? ` ${r.skip} người giữ đồ riêng vì bộ này chưa hợp.` : ''}`, 'ok'); }
      }
      G.autosave();
      UI.toast(`👗 Đã lưu tạo hình của ${A().name(a)}.`, 'ok');
      m.close();
    };
    render();
    return m;
  };
})();
