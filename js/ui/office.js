/* Màn hình chính: văn phòng công ty */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;

  const O = (G.Office = {});
  let lastRoomKey = null;

  O.show = function () {
    const s = G.state;
    document.getElementById('screen').innerHTML = `
      <div class="office-wrap flex h-full flex-col gap-3 overflow-y-auto bg-cream px-3 pb-4 pt-3 no-scrollbar">
        <header class="o-hud px-card bg-white px-3 pb-3 pt-2">
          <div class="flex items-center justify-between gap-2">
            <button class="icon-btn shrink-0 bg-sky2 font-serif text-[18px] font-extrabold italic" id="btnGuide" aria-label="Sổ tay: hướng dẫn và điều kiện" title="Hướng dẫn & điều kiện">i</button>
            <div class="min-w-0 flex-1">
              <p class="truncate text-base font-extrabold leading-tight" id="hudCompany"></p>
              <p class="truncate text-[11px] font-bold text-ink/60" id="hudOffice"></p>
            </div>
            <div class="flex shrink-0 gap-2">
              <button class="icon-btn bg-butter" id="btnPress" aria-label="Đọc báo tháng" title="Báo tháng">📰</button>
              <button class="icon-btn bg-lav relative" id="btnPhone" aria-label="Mở điện thoại" title="Điện thoại">📱</button>
              <button class="icon-btn" id="btnSettings" aria-label="Cài đặt" title="Cài đặt">⚙</button>
            </div>
          </div>
          <div class="mt-2 flex items-stretch gap-2">
            <div class="px-inset flex flex-col justify-center px-2 py-1">
              <span class="font-pixel text-[30px] leading-none" id="hudClock">07:00</span>
              <span class="text-[10px] font-bold text-ink/60" id="hudDate"></span>
            </div>
            <div class="px-inset flex min-w-0 flex-1 flex-col justify-center px-2 py-1">
              <span class="text-[10px] font-bold text-ink/60">Số dư</span>
              <span class="font-pixel truncate text-[24px] leading-none tabular-nums" id="hudMoney"></span>
            </div>
          </div>
          <div class="mt-2 flex items-center gap-1.5" role="group" aria-label="Tốc độ thời gian">
            ${D.SPEEDS.map((v) => `<button class="chip-select flex-1 px-0 py-1" data-speed="${v}" aria-pressed="false" title="${v ? 'Tốc độ x' + v : 'Tạm dừng'}">${v ? 'x' + v : 'Dừng'}</button>`).join('')}
            <button class="chip-select whitespace-nowrap bg-peach px-2 py-1" id="btnSkip" title="Tua nhanh tới 22:00">⏭ Ngày</button>
            <button class="chip-select whitespace-nowrap bg-lav px-2 py-1" id="btnSkipMonth" title="Tua nhanh 30 ngày, tự dừng khi có sự kiện quan trọng">⏩ Tháng</button>
          </div>
        </header>

        <section class="o-room px-card relative overflow-hidden bg-white p-0" aria-label="Phòng hiện tại">
          <div class="o-room-in relative w-full" style="aspect-ratio:3/2">
            <canvas id="roomCanvas" class="absolute inset-0 h-full w-full"></canvas>
            <div id="roomSprites" class="absolute inset-0"></div>
            <div class="absolute left-2 top-2 flex flex-col items-start gap-1">
              <span class="chip bg-white" id="roomName"></span>
              <button class="chip hidden bg-butter" id="btnRoomChat" aria-label="Xem trò chuyện trong phòng">💬 Trò chuyện</button>
            </div>
            <button class="btn btn-sm btn-butter absolute right-2 top-2" id="btnMap">🗺️ Di chuyển</button>
            <p id="roomEmpty" class="absolute inset-x-0 bottom-3 hidden text-center text-[11px] font-bold text-ink/60"></p>
          </div>
        </section>

        <section class="o-roster">
          <div class="mb-1.5 flex items-center justify-between px-1">
            <h3 class="section-title">Nghệ sĩ của bạn</h3>
            <span class="text-[11px] font-bold text-ink/50" id="rosterCount"></span>
          </div>
          <div id="rosterStrip" class="flex gap-2 overflow-x-auto pb-2 no-scrollbar"></div>
        </section>

        <button class="o-sched btn btn-peach w-full py-3 text-base" id="btnSchedule">📅 Lên lịch nghệ sĩ</button>
        <p class="o-hint text-center text-[11px] font-semibold text-ink/50">Giờ tập 08:00–18:00 · 4 buổi/ngày · Nghỉ trưa 12:00</p>
      </div>`;

    document.querySelectorAll('[data-speed]').forEach((b) => (b.onclick = () => { G.Time.setSpeed(Number(b.dataset.speed)); O.updateClock(); }));
    document.getElementById('btnSkip').onclick = () => G.Time.skipDay();
    document.getElementById('btnSkipMonth').onclick = async () => {
      const ok = await UI.confirm({ title: '⏩ Qua tháng?', message: 'Tua nhanh 30 ngày: lịch tập, quay phim, sản xuất album, tiền thuê, lương và trợ cấp đều được xử lý tự động. Game sẽ <b>tự dừng</b> khi có sự kiện quan trọng (nhập viện, hợp đồng, scandal, lời mời lớn…).', confirm: 'Tua 30 ngày' });
      if (ok) setTimeout(() => G.UI.skipMonth(), 50);
    };
    document.getElementById('btnMap').onclick = () => O.openMap();
    document.getElementById('btnSchedule').onclick = () => G.SchedulePanel.open();
    document.getElementById('btnPhone').onclick = () => G.Phone.open();
    document.getElementById('btnPress').onclick = () => G.Apps.openPress();
    document.getElementById('btnSettings').onclick = () => O.openSettings();
    document.getElementById('btnGuide').onclick = () => G.Guide.open('start');
    document.getElementById('btnRoomChat').onclick = () => G.RoomTalk.openLog();
    lastRoomKey = null;
    O.refresh();
  };

  O.updateClock = function () {
    const s = G.state;
    const clock = document.getElementById('hudClock');
    if (!clock || !s) return;
    clock.textContent = U.fmtTime(s.minute);
    document.getElementById('hudDate').textContent = `${U.weekday(s.day)}, ${U.fmtDate(s.day)}`;
    const money = document.getElementById('hudMoney');
    money.textContent = U.money(s.money);
    money.classList.toggle('text-rose', s.money < 0);
    document.querySelectorAll('[data-speed]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.speed) === s.speed)));
  };

  O.refresh = function () {
    const s = G.state;
    if (!s || !document.getElementById('roomCanvas')) return;
    const office = G.office();
    document.getElementById('hudCompany').textContent = s.ceo.companyName;
    document.getElementById('hudOffice').textContent = `Cấp ${office.level} · ${office.name}`;
    O.updateClock();

    // Phòng hoặc khu phố bên ngoài
    if (!D.ROOMS[s.currentRoom] && !O.districtOf(s.currentRoom)) s.currentRoom = 'ceo';
    const key = s.currentRoom;
    const district = O.districtOf(key);
    const look = `${key}|${office.level}`; // đổi cấp trụ sở thì trần, cửa sổ cũng đổi
    if (lastRoomKey !== look) {
      if (district) G.Rooms.drawDistrict(document.getElementById('roomCanvas'), district);
      else G.Rooms.draw(document.getElementById('roomCanvas'), key);
      lastRoomKey = look;
    }
    document.getElementById('roomName').textContent = district ? `📍 ${D.DISTRICTS[district].name}` : D.ROOMS[key].name;
    const sprites = document.getElementById('roomSprites');
    sprites.innerHTML = '';
    if (district) {
      // Mặt tiền đối tác: bấm để vào đàm phán
      D.PARTNERS.filter((p) => p.district === district && !p.extra).forEach((p, i) => {
        const st = G.Rooms.STORES[i];
        const cd = G.Works.cooldown(p);
        const b = U.el(`<button class="absolute flex flex-col items-center justify-start" style="left:${st.left}%;width:${st.width}%;top:6%;height:68%" aria-label="Vào ${U.esc(p.name)}">
          <span class="mt-[26%] max-w-full truncate rounded border-2 border-ink ${p.invitedOnly ? 'bg-butter' : 'bg-white'} px-1 text-[9px] font-extrabold leading-3 shadow-[0_2px_0_#3B2B2B]">${p.invitedOnly ? '★ ' : ''}${U.esc(p.short || p.name)}</span>
          ${cd ? `<span class="mt-0.5 rounded bg-ink px-1 text-[8px] font-bold text-white">⏳ ${cd} ngày</span>` : ''}
        </button>`);
        b.onclick = () => G.Outside.openPartner(p);
        sprites.appendChild(b);
      });
      // Danh bạ cả phố và mũi tên đi sang dãy khác
      const street = D.streetOf(district);
      const n = D.PARTNERS.filter((p) => street.blocks.includes(p.district)).length;
      const mb = U.el(`<button class="street-tab absolute bottom-[3%] right-[2%] z-10 bg-butter px-2" aria-label="Xem danh bạ ${n} đối tác của ${street.name}">🏬 Danh bạ (${n})</button>`);
      mb.onclick = () => G.Outside.openDirectory(district);
      sprites.appendChild(mb);
      if (street.blocks.length > 1) {
        const at = street.blocks.indexOf(district);
        const nav = U.el(`<div class="absolute bottom-[3%] left-[2%] z-10 flex items-center gap-1" role="group" aria-label="Đi dọc phố">
          <button class="street-tab w-8 bg-white" data-go="-1" aria-label="Dãy trước">‹</button>
          <span class="street-tab bg-white px-2">${D.DISTRICTS[district].block} · ${at + 1}/${street.blocks.length}</span>
          <button class="street-tab w-8 bg-white" data-go="1" aria-label="Dãy tiếp theo">›</button></div>`);
        nav.querySelectorAll('[data-go]').forEach((x) => (x.onclick = () => {
          O.goTo('out_' + street.blocks[(at + Number(x.dataset.go) + street.blocks.length) % street.blocks.length]);
          const again = document.querySelector(`#roomSprites [data-go="${x.dataset.go}"]`);
          if (again) again.focus({ preventScroll: true });
        }));
        sprites.appendChild(nav);
      }
    }
    const here = s.artists.filter((a) => G.Schedule.roomOf(a) === key);
    here.forEach((a, i) => {
      const slot = district ? { x: 18 + ((i * 23) % 70), y: 83 } : G.Rooms.SLOTS[i % G.Rooms.SLOTS.length];
      const el = U.el(`<button class="sprite-slot" data-aid="${a.id}" style="left:${slot.x}%;top:${slot.y}%;transform:translate(-50%,-100%)" aria-label="Hồ sơ ${U.esc(G.Artists.name(a))}"></button>`);
      const c = document.createElement('canvas');
      c.width = 32; c.height = 48;
      if (!district) c.className = 'sprite-big';
      c.style.width = '64px'; c.style.height = '96px';
      G.Anim.register(c, () => ({ ap: a.appearance, expr: G.Artists.expression(a) }));
      el.appendChild(c);
      const act = G.Schedule.todayActivity(a);
      const h = Math.floor(s.minute / 60);
      const working = act && h >= D.WORK_START && h < D.WORK_END && h !== 12;
      if (a.stats.stamina <= 20) el.appendChild(U.el(`<span class="sprite-emote bg-[#FFD9DC] text-rose">!</span>`));
      else if (working) el.appendChild(U.el(`<span class="sprite-emote">${D.ACTIVITIES[act].icon}</span>`));
      if (district) { el.querySelector('canvas').style.width = '48px'; el.querySelector('canvas').style.height = '72px'; }
      el.appendChild(U.el(`<span class="sprite-tag">${U.esc(G.Artists.name(a))}</span>`));
      el.onclick = () => G.Profile.open(a);
      sprites.appendChild(el);
    });
    // Thư ký luôn ngồi ở Phòng CEO
    if (key === 'ceo') {
      const sec = G.Secretary.get();
      const el = U.el(`<button class="sprite-slot" style="left:80%;top:96%;transform:translate(-50%,-100%)" aria-label="Nói chuyện với thư ký ${U.esc(sec.name)}"></button>`);
      const c = document.createElement('canvas');
      c.width = 32; c.height = 48;
      c.className = 'sprite-big';
      c.style.width = '64px'; c.style.height = '96px';
      G.Anim.register(c, () => ({ ap: sec.appearance, expr: 'happy' }));
      el.appendChild(c);
      el.appendChild(U.el('<span class="sprite-emote">💬</span>'));
      el.appendChild(U.el(`<span class="sprite-tag bg-butter">Thư ký ${U.esc(sec.name)}</span>`));
      el.onclick = () => G.Secretary.talk();
      sprites.appendChild(el);
    }
    const empty = document.getElementById('roomEmpty');
    empty.classList.toggle('hidden', here.length > 0 || key === 'ceo' || !!district);
    empty.textContent = key === 'ceo' ? 'Phòng làm việc của bạn. Mọi quyết định lớn bắt đầu từ đây.' : 'Hiện không có ai ở phòng này.';

    // Danh sách nghệ sĩ
    const strip = document.getElementById('rosterStrip');
    strip.innerHTML = '';
    s.artists.forEach((a) => {
      const st = a.stats.stamina;
      const card = U.el(`
        <button class="px-card flex w-[148px] shrink-0 items-center gap-2 p-2 text-left ${a.hospital ? 'bg-[#FFE6E8]' : 'bg-white'}">
          <span data-av></span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-xs font-extrabold">${U.esc(G.Artists.name(a))}</span>
            <span class="block truncate text-[10px] font-bold text-ink/60">${U.esc(UI.activityLabel(a))}</span>
            <span class="stat-bar mt-1 block h-2.5 ${st <= 20 ? 'warn-blink' : ''}"><span style="width:${st}%;background:${st <= 20 ? '#E8505B' : '#7ED6A5'}"></span></span>
          </span>
        </button>`);
      card.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 40, G.Artists.expression(a), 'rounded-md bg-cream shrink-0'));
      card.title = `Thể lực ${st}`;
      card.onclick = () => G.Profile.open(a);
      strip.appendChild(card);
    });
    const cap = office.capacity;
    for (let i = s.artists.length; i < cap; i++) {
      strip.appendChild(U.el(`<div class="flex w-[148px] shrink-0 items-center justify-center rounded-[10px] border-[3px] border-dashed border-ink/30 p-2 text-center text-[11px] font-bold text-ink/40">Chỗ trống</div>`));
    }
    document.getElementById('rosterCount').textContent = `${s.artists.length}/${cap} người`;
    if (G.RoomTalk) G.RoomTalk.render();
  };

  /* ---------- Bản đồ di chuyển ---------- */
  O.districtOf = (key) => (typeof key === 'string' && key.startsWith('out_') && D.DISTRICTS[key.slice(4)] ? key.slice(4) : null);
  O.goTo = function (key) { G.state.currentRoom = key; G.autosave(); O.refresh(); };

  O.openMap = function () {
    const s = G.state;
    const office = G.office();
    const B = G.Building;
    const at = (o) => `left:${o.left}%;top:${o.top}%;width:${o.width}%;height:${o.height}%`;
    const body = U.el(`<div class="map-wrap">
      <div class="map-house px-card overflow-hidden p-0">
        <div class="map-stage relative w-full" style="aspect-ratio:${B.W}/${B.H}">
          <canvas class="absolute inset-0 h-full w-full" aria-hidden="true"></canvas>
          <p class="map-sign absolute flex items-center justify-center px-1 ${s.ceo.companyName.length > 24 ? 'map-sign-sm' : ''}" style="${at(B.signAt(office.level))}"><span class="truncate">${U.esc(s.ceo.companyName)}</span></p>
        </div>
      </div>
      <div class="map-out">
        <h4 class="section-title mb-1.5">Ra ngoài</h4>
        <div class="map-streets"></div>
      </div>
    </div>`);
    const stage = body.querySelector('.map-stage');
    B.draw(stage.querySelector('canvas'), office.level);
    let leaving = false;
    // Phóng vào đúng phòng vừa bấm rồi mới chuyển cảnh
    const enter = (k) => {
      if (leaving) return;
      leaving = true;
      const o = B.ROOMS[k];
      stage.style.transformOrigin = `${o.left + o.width / 2}% ${o.top + o.height / 2}%`;
      stage.classList.add('map-enter');
      const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(() => { if (m.closed) return; m.close(); O.goTo(k); }, calm ? 0 : 280);
    };
    B.FLOORS.flat().forEach((k) => {
      const here = s.artists.filter((a) => G.Schedule.roomOf(a) === k);
      const cur = s.currentRoom === k;
      const b = U.el(`<button class="map-room" style="${at(B.ROOMS[k])}" data-room="${k}" ${cur ? 'aria-current="location"' : ''} title="${U.esc(D.ROOMS[k].desc)}"
        aria-label="Vào ${D.ROOMS[k].name}${cur ? ' (đang ở đây)' : ''}${here.length ? `, có ${here.map((a) => U.esc(G.Artists.name(a))).join(', ')}` : ', không có ai'}">
        <span class="map-tag" style="background:${D.ROOMS[k].color}">${cur ? '📍 ' : ''}${k === 'lounge' ? D.ROOMS[k].name : D.ROOMS[k].name.replace('Phòng ', '')}</span></button>`);
      const show = here.slice(0, 5).map((a) => ({ ap: a.appearance, expr: () => G.Artists.expression(a) }));
      if (k === 'ceo') show.unshift({ ap: G.Secretary.get().appearance, expr: () => 'happy' });
      show.slice(0, 5).forEach((x, i) => {
        const c = document.createElement('canvas');
        c.width = 32; c.height = 48;
        const slot = k === 'ceo' && i === 0 ? { x: 82, y: 97 } : G.Rooms.SLOTS[i];
        c.className = 'map-person pixelated';
        c.style.left = slot.x + '%'; c.style.top = slot.y + '%';
        G.Anim.register(c, () => ({ ap: x.ap, expr: x.expr() }));
        b.appendChild(c);
      });
      if (here.length) b.appendChild(U.el(`<span class="map-count">👤 ${here.length}</span>`));
      b.onclick = () => enter(k);
      stage.appendChild(b);
    });
    const out = body.querySelector('.map-streets');
    D.STREETS.forEach((st) => {
      const cur = st.blocks.includes(O.districtOf(s.currentRoom));
      const at2 = (k) => s.artists.filter((a) => G.Schedule.roomOf(a) === 'out_' + k).length;
      const count = st.blocks.reduce((t, k) => t + at2(k), 0);
      const n = D.PARTNERS.filter((p) => st.blocks.includes(p.district)).length;
      const b = U.el(`<button class="map-street px-card overflow-hidden p-0 text-left ${cur ? 'ring-4 ring-[#7C5CFF]' : ''}" ${cur ? 'aria-current="location"' : ''}>
        <canvas class="block w-full border-b-[3px] border-ink"></canvas>
        <span class="block px-1.5 py-1" style="background:${st.color}">
          <span class="block text-[11px] font-extrabold leading-tight">${st.name}</span>
          <span class="block text-[10px] font-bold text-ink/70">${count ? `👤 ${count} đang làm việc` : `${n} đối tác`}</span>
        </span>
      </button>`);
      G.Rooms.drawDistrict(b.querySelector('canvas'), st.blocks[0]);
      // Có nghệ sĩ đang làm việc ở dãy nào thì tới thẳng dãy đó
      b.onclick = () => { m.close(); O.goTo('out_' + (st.blocks.find(at2) || st.blocks[0])); };
      out.appendChild(b);
    });
    const m = UI.modal({ title: '🗺️ Di chuyển', body, sheet: true, className: 'map-sheet' });
  };

  /* ---------- Cài đặt ---------- */
  O.openSettings = function () {
    const s = G.state;
    const body = U.el(`<div class="space-y-3 text-sm font-semibold">
      <div class="px-card-flat bg-white p-3 text-xs leading-relaxed">
        <p><b>Công ty:</b> ${U.esc(s.ceo.companyName)}</p>
        <p><b>Ngày chơi:</b> ${s.day + 1} (${U.fmtDate(s.day)})</p>
        <p class="mt-1 text-ink/60">Tiến trình tự động lưu mỗi giờ trong game và khi bạn thao tác.</p>
      </div>
      <button class="btn btn-lav w-full" id="btnGuide">📖 Nghe thư ký hướng dẫn lại</button>
      <button class="btn btn-mint w-full" id="btnSaveNow">💾 Lưu ngay</button>
      <button class="btn w-full" id="btnTitle">🏠 Về màn hình chính</button>
      <button class="btn btn-rose w-full" id="btnReset">Xóa dữ liệu & chơi lại</button>
    </div>`);
    const m = UI.modal({ title: '⚙ Cài đặt', body });
    body.querySelector('#btnGuide').onclick = () => { m.close(); G.Tutorial.open(); };
    body.querySelector('#btnSaveNow').onclick = () => {
      const ok = G.save();
      UI.toast(ok ? '✅ Đã lưu tiến trình.' : 'Chưa lưu được, hãy kiểm tra bộ nhớ trình duyệt.', ok ? 'ok' : 'warn');
    };
    body.querySelector('#btnTitle').onclick = () => { G.save(); m.close(); G.Setup.showTitle(); };
    body.querySelector('#btnReset').onclick = async () => {
      const ok = await UI.confirm({ title: 'Xóa toàn bộ dữ liệu?', message: `Công ty <b>${U.esc(s.ceo.companyName)}</b> cùng mọi nghệ sĩ, tiền bạc và lịch trình sẽ bị xóa vĩnh viễn.`, confirm: 'Xóa dữ liệu', danger: true });
      if (!ok) return;
      G.clearSave();
      G.state = null;
      UI.closeAll();
      G.Setup.showTitle();
    };
  };
})();
