/* Nút "Di chuyển": chọn Công ty hoặc Ra ngoài trước, rồi mới tới bản đồ phòng hoặc các con phố */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const O = G.Office;
  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const partnersOf = (st) => D.PARTNERS.filter((p) => st.blocks.includes(p.district));
  const workingAt = (k) => G.state.artists.filter((a) => G.Schedule.roomOf(a) === 'out_' + k).length;

  O.openMap = function (first) {
    const s = G.state;
    const wrap = document.createElement('div');
    const m = UI.modal({ title: '🗺️ Di chuyển', body: wrap, sheet: true, className: 'map-sheet', head: '<button class="btn btn-sm hidden" data-back>↩ Quay lại</button>' });
    const back = m.el.querySelector('[data-back]');
    const title = m.el.querySelector('.modal-head h2');
    const show = (step) => {
      wrap.innerHTML = '';
      m.body.scrollTop = 0;
      back.classList.toggle('hidden', step === 'home');
      title.textContent = { home: '🗺️ Di chuyển', in: '🏢 Trong công ty', out: '🚶 Ra ngoài' }[step];
      m.el.dataset.step = step;
      wrap.appendChild({ home, in: inside, out: outside }[step]());
      const f = wrap.querySelector('[data-focus]') || wrap.querySelector('button');
      if (f && step !== 'home') f.focus({ preventScroll: true });
    };
    back.onclick = () => show('home');

    /* ---------- Bước 1: Công ty hay Ra ngoài ---------- */
    function home() {
      const office = G.office();
      const busy = D.STREETS.reduce((t, st) => t + st.blocks.reduce((q, k) => q + workingAt(k), 0), 0);
      const el = U.el(`<div class="map-home">
        <div class="map-scene px-card relative overflow-hidden p-0">
          <canvas class="pixelated block w-full" style="aspect-ratio:${G.Street.W}/${G.Street.SCENE_H}" role="img" aria-label="Trụ sở ${U.esc(s.ceo.companyName)} bên con phố có xe và người qua lại"></canvas>
          <p class="map-sign map-sign-front absolute ${s.ceo.companyName.length > 20 ? 'map-sign-sm' : ''}"><span class="truncate">${U.esc(s.ceo.companyName)}</span></p>
        </div>
        <div class="map-choices">
          <button class="map-choice bg-butter" data-step="in" data-focus>
            <span class="map-choice-icon">🏢</span>
            <span class="min-w-0"><span class="block text-[17px] font-extrabold leading-tight">Công ty</span><span class="block text-[11px] font-bold text-ink/65">Cấp ${office.level} · ${U.esc(office.name)}</span></span></button>
          <button class="map-choice bg-sky2" data-step="out">
            <span class="map-choice-icon">🚶</span>
            <span class="min-w-0"><span class="block text-[17px] font-extrabold leading-tight">Ra ngoài</span><span class="block text-[11px] font-bold text-ink/65">${busy ? `${busy} nghệ sĩ đang làm việc ngoài phố` : `${D.STREETS.length} khu phố`}</span><span class="note">Ra ngoài để gặp báo chí, nhãn hàng và nhận việc.</span></span></button>
        </div></div>`);
      const f = G.Street.scene(el.querySelector('canvas'), office.level);
      const sign = el.querySelector('.map-sign-front');
      sign.style.cssText = `left:${(f.sign.x / G.Street.W) * 100}%;top:${(f.sign.y / G.Street.SCENE_H) * 100}%;width:${(f.sign.w / G.Street.W) * 100}%;height:${(f.sign.h / G.Street.SCENE_H) * 100}%`;
      el.querySelectorAll('[data-step]').forEach((b) => (b.onclick = () => show(b.dataset.step)));
      return el;
    }

    /* ---------- Bước 2a: bản đồ trong công ty ---------- */
    function inside() {
      const Fc = G.Facility, B = G.Building;
      const L = B.layout(s.officeLevel);
      const el = U.el(`<div class="map-wrap">
        <div class="map-house px-card overflow-hidden p-0" style="--ar:${L.W / L.H}">
          <div class="map-stage relative w-full" style="aspect-ratio:${L.W}/${L.H}">
            <canvas class="absolute inset-0 h-full w-full" aria-hidden="true" data-house></canvas>
            <canvas class="pixelated absolute w-full" style="left:0;top:${((L.street.y - G.Street.HEAD) / L.H) * 100}%;height:${((L.street.h + G.Street.HEAD) / L.H) * 100}%" aria-hidden="true" data-street></canvas>
            <p class="map-sign absolute flex items-center justify-center px-1 ${s.ceo.companyName.length > 20 ? 'map-sign-sm' : ''}" style="${B.pct(L, L.sign)}"><span class="truncate">${U.esc(s.ceo.companyName)}</span></p>
          </div>
        </div>
        <p class="map-note" data-note></p>
      </div>`);
      const stage = el.querySelector('.map-stage');
      B.draw(stage.querySelector('[data-house]'), s.officeLevel);
      G.Street.strip(stage.querySelector('[data-street]'));
      let leaving = false;
      // Phóng vào đúng phòng vừa bấm rồi mới chuyển cảnh
      const enter = (q) => {
        if (leaving) return;
        leaving = true;
        stage.style.transformOrigin = `${((q.x + q.w / 2) / L.W) * 100}% ${((q.y + q.h / 2) / L.H) * 100}%`;
        stage.classList.add('map-enter');
        setTimeout(() => { if (m.closed) return; m.close(); O.goTo(q.key, q.no); }, calm() ? 0 : 280);
      };
      const multi = Fc.sets() > 1;
      L.rooms.forEach((q) => {
        const here = Fc.inRoom(q.key, q.no);
        const coach = Fc.trainersIn(q.key, q.no);
        const cur = s.currentRoom === q.key && (s.roomNo || 0) === q.no;
        const name = Fc.roomName(q.key, q.no);
        const b = U.el(`<button class="map-room ${L.plan ? 'map-room-plan' : ''}" style="${B.pct(L, q)}" data-room="${q.key}" data-no="${q.no}" ${cur ? 'aria-current="location"' : ''} title="${U.esc(D.ROOMS[q.key].desc)}"
          aria-label="Vào ${name}${cur ? ' (đang ở đây)' : ''}, ${here.length ? `có ${here.length} người` : 'chưa có ai'}${coach.length ? `, huấn luyện viên ${coach.map((t) => U.esc(t.name)).join(', ')}` : ''}">
          <span class="map-tag ${multi ? 'map-tag-sm' : ''}" style="background:${D.ROOMS[q.key].color}">${cur ? '📍 ' : ''}${q.key === 'lounge' ? name : name.replace('Phòng ', '')}</span></button>`);
        const people = here.map((a) => ({ ap: a.appearance, expr: () => G.Artists.expression(a) }));
        const w = ((L.plan ? 17 : q.h * 0.26) / q.w) * 100; // bề ngang nhân vật theo % phòng
        const put = (p, slot) => {
          const c = document.createElement('canvas');
          c.width = 32; c.height = 48;
          c.className = 'map-person pixelated';
          c.style.cssText = `left:${slot.x}%;top:${slot.y}%;width:${w}%;z-index:${Math.round(slot.y / 10)}`;
          G.Anim.register(c, () => ({ ap: p.ap, expr: p.expr() }));
          b.appendChild(c);
        };
        const n = people.length;
        people.forEach((p, i) => {
          if (q.key === 'lounge') put(p, { x: 6 + (i + 0.5) * (88 / Math.max(n, 6)), y: L.plan ? 70 + (i % 3) * 13 : 90 + (i % 3) * 4.5 });
          else put(p, L.plan ? { x: [30, 64, 47, 22, 78][i % 5], y: [80, 76, 97, 99, 97][i % 5] } : G.Rooms.SLOTS[i % 5]);
        });
        coach.slice(0, 1).forEach((t) => put({ ap: t.appearance, expr: () => 'happy' }, L.plan ? { x: 90, y: 74 } : { x: 90, y: 89 }));
        if (q.key === 'ceo') put({ ap: G.Secretary.get().appearance, expr: () => 'happy' }, L.plan ? { x: 80, y: 96 } : { x: 82, y: 97 });
        if (q.key === 'style' && G.Styling.house()) put({ ap: G.Styling.house().appearance, expr: () => 'happy' }, { x: 45, y: 92 });
        if (n) b.appendChild(U.el(`<span class="map-count ${multi && q.key !== 'lounge' ? 'map-count-sm' : ''}">${multi && q.key !== 'lounge' ? '' : '👤 '}${n}${q.key === 'ceo' ? '' : `/${q.key === 'lounge' ? D.LOUNGE_CAP : D.ROOM_CAP}`}</span>`));
        b.onclick = () => enter(q);
        stage.appendChild(b);
      });
      const home2 = s.artists.filter((a) => G.Schedule.roomOf(a) === 'dorm').length;
      const outN = s.artists.filter((a) => /^out/.test(G.Schedule.roomOf(a) || '')).length;
      el.querySelector('[data-note]').innerHTML = [home2 && `🛏️ ${home2} người nghỉ ở ký túc xá`, outN && `💼 ${outN} người đi làm bên ngoài`].filter(Boolean).join(' · ') || '';
      el.appendChild(U.el('<p class="note">Bấm vào phòng để ghé xem.</p>'));
      return el;
    }

    /* ---------- Bước 2b: các con phố ---------- */
    function outside() {
      const el = U.el('<div class="map-streets"></div>');
      D.STREETS.forEach((st) => {
        const cur = st.blocks.includes(O.districtOf(s.currentRoom));
        const count = st.blocks.reduce((t, k) => t + workingAt(k), 0);
        const b = U.el(`<button class="map-street px-card overflow-hidden p-0 text-left ${cur ? 'ring-4 ring-[#7C5CFF]' : ''}" ${cur ? 'aria-current="location"' : ''}>
          <canvas class="block" aria-hidden="true"></canvas>
          <span class="map-street-text" style="background:${st.color}">
            <span class="block text-[15px] font-extrabold leading-tight">${cur ? '📍 ' : ''}${st.name}</span>
            <span class="block text-[11px] font-bold text-ink/70">${st.blocks.map((k) => D.DISTRICTS[k].block).join(', ')}</span>
            <span class="mt-0.5 block text-[11px] font-bold text-ink/55">${count ? `👤 ${count} người đang làm việc` : `${partnersOf(st).length} nơi để ghé`}</span>
          </span>
        </button>`);
        G.Rooms.drawDistrict(b.querySelector('canvas'), st.blocks[0]);
        // Có nghệ sĩ đang làm việc ở dãy nào thì tới thẳng dãy đó
        b.onclick = () => { m.close(); O.goTo('out_' + (st.blocks.find(workingAt) || st.blocks[0])); };
        el.appendChild(b);
      });
      return el;
    }
    show(first || 'home');
    return m;
  };
})();
