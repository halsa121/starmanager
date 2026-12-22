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
              <span class="font-pixel truncate text-[clamp(18px,5.8vw,24px)] leading-none tabular-nums" id="hudMoney"></span>
            </div>
          </div>
          <div class="mt-2 flex items-center gap-1.5" role="group" aria-label="Tốc độ thời gian">
            ${D.SPEEDS.map((v) => `<button class="chip-select ${v ? 'flex-1' : 'flex-[1.9]'} px-0 py-1" data-speed="${v}" aria-pressed="false" title="${v ? 'Tốc độ x' + v : 'Tạm dừng'}">${v ? 'x' + v : 'Dừng'}</button>`).join('')}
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
            <h3 class="sr-only">Người của công ty</h3>
            <div class="flex w-full gap-1.5" role="group" aria-label="Danh sách người của công ty">
              <button class="chip-select flex-1 whitespace-nowrap px-1 py-1 text-[12px]" data-roster="artist" aria-pressed="true">Nghệ sĩ <span class="text-ink/60" data-n></span></button>
              <button class="chip-select flex-1 whitespace-nowrap px-1 py-1 text-[12px]" data-roster="trainee" aria-pressed="false">Thực tập sinh <span class="text-ink/60" data-n></span></button>
            </div>
          </div>
          <div id="rosterStrip" class="flex gap-2 overflow-x-auto pb-2 no-scrollbar"></div>
        </section>

        <button class="o-sched btn btn-peach w-full py-3 text-base" id="btnSchedule">📅 Lên lịch nghệ sĩ</button>
      </div>`;

    document.querySelectorAll('[data-speed]').forEach((b) => (b.onclick = () => { G.Time.setSpeed(Number(b.dataset.speed)); O.updateClock(); }));
    document.getElementById('btnSkip').onclick = () => G.Time.skipDay();
    document.getElementById('btnSkipMonth').onclick = async () => {
      const ok = await UI.confirm({ title: '⏩ Qua tháng?', message: 'Tua nhanh 30 ngày?<span class="note">Lịch tập, quay phim, sản xuất album, tiền thuê, lương và trợ cấp đều được xử lý tự động. Game sẽ <b>tự dừng</b> khi có sự kiện quan trọng (nhập viện, hợp đồng, scandal, lời mời lớn…).</span>', confirm: 'Tua 30 ngày' });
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
    O.rosterTab = null; O.rosterPicked = false;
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
    if ((!D.ROOMS[s.currentRoom] && !O.districtOf(s.currentRoom)) || (s.currentRoom === 'style' && !G.Styling.roomOpen()) || (s.currentRoom === 'cafe' && !G.Cafe.running())) s.currentRoom = 'ceo';
    const key = s.currentRoom;
    const district = O.districtOf(key);
    const Fc = G.Facility;
    const nRooms = district ? 1 : Fc.count(key);
    if (!(s.roomNo < nRooms)) s.roomNo = 0;
    const no = district ? 0 : s.roomNo;
    const look = `${key}|${office.level}|${district ? 0 : key === 'cafe' ? s.cafe.level : Fc.level(key)}`; // đổi cấp trụ sở hoặc sắm thêm thiết bị thì vẽ lại
    if (lastRoomKey !== look) {
      if (district) G.Rooms.drawDistrict(document.getElementById('roomCanvas'), district);
      else G.Rooms.draw(document.getElementById('roomCanvas'), key);
      lastRoomKey = look;
    }
    document.getElementById('roomName').textContent = district ? `📍 ${D.DISTRICTS[district].name}` : Fc.roomName(key, no);
    const sprites = document.getElementById('roomSprites');
    sprites.innerHTML = '';
    if (district) {
      // Mặt tiền đối tác: bấm để vào đàm phán
      D.PARTNERS.filter((p) => p.district === district && !p.extra).forEach((p, i) => {
        const st = G.Rooms.STORES[i];
        const cd = G.Works.cooldown(p);
        const b = U.el(`<button class="absolute flex flex-col items-center justify-start" style="left:${st.left}%;width:${st.width}%;top:6%;height:68%" aria-label="Vào ${U.esc(p.name)}">
          <span class="mt-[22%] max-w-full rounded border-2 border-ink bg-white px-1 text-center shadow-[0_2px_0_#3B2B2B]"><span class="block truncate text-[9px] font-extrabold leading-3">${U.esc(p.short || p.name)}</span><span class="shop-stars" aria-label="${p.tier} sao">${'★'.repeat(p.tier)}</span></span>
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
    const here = district ? s.artists.filter((a) => G.Schedule.roomOf(a) === key) : Fc.inRoom(key, no);
    const crowd = key === 'lounge';
    const coach = district ? [] : Fc.trainersIn(key, no).slice(0, 2);
    // Có huấn luyện viên thì học trò đứng dồn lại, chừa chỗ bên phải (và bên trái nếu có hai người)
    const squeeze = (q) => (coach.length ? { x: (coach.length > 1 ? 15 : 3) + q.x * (coach.length > 1 ? 0.68 : 0.82), y: q.y } : q);
    sprites.classList.toggle('crowd', crowd);
    here.forEach((a, i) => {
      const slot = district ? { x: 18 + ((i * 23) % 70), y: 83 } : crowd ? G.Rooms.LOUNGE_SLOTS[i % 15] : squeeze(G.Rooms.SLOTS[i % G.Rooms.SLOTS.length]);
      const el = U.el(`<button class="sprite-slot" data-aid="${a.id}" style="left:${slot.x}%;top:${slot.y}%;transform:translate(-50%,-100%)" aria-label="Hồ sơ ${U.esc(G.Artists.name(a))}"></button>`);
      const c = document.createElement('canvas');
      c.width = 32; c.height = 48;
      if (!district) c.className = crowd ? 'sprite-small' : 'sprite-big';
      c.style.width = '64px'; c.style.height = '96px';
      if (crowd) el.style.zIndex = Math.round(slot.y);
      G.Anim.register(c, () => ({ ap: a.appearance, expr: G.Artists.expression(a) }));
      el.appendChild(c);
      const act = G.Schedule.todayActivity(a);
      const h = Math.floor(s.minute / 60);
      const working = act && h >= D.WORK_START && h < D.WORK_END && h !== 12;
      if (a.stats.stamina <= 20) el.appendChild(U.el(`<span class="sprite-emote bg-[#FFD9DC] text-rose">!</span>`));
      else if (working) el.appendChild(U.el(`<span class="sprite-emote">${D.ACTIVITIES[act].icon}</span>`));
      if (district) { el.querySelector('canvas').style.width = '48px'; el.querySelector('canvas').style.height = '72px'; }
      const full = G.Artists.name(a);
      el.appendChild(U.el(`<span class="sprite-tag">${U.esc((crowd && here.length > 5) || (coach.length && here.length > 3) ? full.split(' ').pop() : full)}</span>`));
      el.onclick = () => G.Profile.open(a);
      sprites.appendChild(el);
    });
    if (!district) {
      // Huấn luyện viên đứng lớp
      coach.forEach((t, i) => {
        const slot = [{ x: 90, y: 88 }, { x: 10, y: 88 }][i];
        const el = U.el(`<button class="sprite-slot" style="left:${slot.x}%;top:${slot.y}%;transform:translate(-50%,-100%)" aria-label="Huấn luyện viên ${U.esc(t.name)}"></button>`);
        const c = document.createElement('canvas');
        c.width = 32; c.height = 48; c.className = 'sprite-big'; c.style.width = '64px'; c.style.height = '96px';
        G.Anim.register(c, () => ({ ap: t.appearance, expr: 'happy' }));
        el.appendChild(c);
        el.appendChild(U.el('<span class="sprite-emote">📣</span>'));
        el.appendChild(U.el(`<span class="sprite-tag bg-sky2">HLV ${U.esc(t.name.split(' ').pop())}</span>`));
        el.onclick = () => G.FacilityUI.trainer(t);
        sprites.appendChild(el);
      });
      // Nâng cấp thiết bị, đổi sang phòng cùng loại
      if (Fc.isPractice(key)) {
        const b = U.el(`<button class="street-tab absolute right-2 top-12 z-20 bg-mint px-2" id="btnGear" aria-label="Nâng cấp ${D.ROOMS[key].name}, đang ở cấp ${Fc.level(key)}">🔧 Cấp ${Fc.level(key)}${Fc.canUpgrade(key).ok ? ' ⬆' : ''}</button>`);
        b.onclick = () => G.FacilityUI.room(key);
        sprites.appendChild(b);
      }
      if (nRooms > 1) {
        const nav = U.el(`<div class="absolute left-2 top-12 z-20 flex items-center gap-1" role="group" aria-label="Đổi phòng cùng loại">${Array.from({ length: nRooms }, (_, i) => `<button class="street-tab w-7 ${i === no ? 'bg-butter' : 'bg-white'}" data-no="${i}" aria-pressed="${i === no}" aria-label="${Fc.roomName(key, i)}">${i + 1}</button>`).join('')}</div>`);
        nav.querySelectorAll('[data-no]').forEach((x) => (x.onclick = () => { O.goTo(key, Number(x.dataset.no)); const again = document.querySelector(`#roomSprites [data-no="${x.dataset.no}"]`); if (again) again.focus({ preventScroll: true }); }));
        sprites.appendChild(nav);
      }
    }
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
    if (!district && G.V5UI) G.V5UI.roomExtras(key, sprites);
    const empty = document.getElementById('roomEmpty');
    empty.classList.toggle('hidden', here.length > 0 || key === 'ceo' || !!district || G.V5UI.quiet.includes(key));
    empty.textContent = key === 'ceo' ? 'Phòng làm việc của bạn. Mọi quyết định lớn bắt đầu từ đây.' : 'Hiện không có ai ở phòng này.';

    // Danh sách: nghệ sĩ và thực tập sinh có giới hạn riêng nên xem riêng
    const lists = { artist: Fc.artists(), trainee: Fc.trainees() };
    if (!O.rosterTab || (!lists[O.rosterTab].length && !O.rosterPicked)) O.rosterTab = lists.artist.length ? 'artist' : 'trainee';
    document.querySelectorAll('[data-roster]').forEach((b) => {
      const k = b.dataset.roster;
      b.setAttribute('aria-pressed', String(k === O.rosterTab));
      b.querySelector('[data-n]').textContent = `${lists[k].length}/${G.Company.capacity(k)}`;
      b.onclick = () => { O.rosterTab = k; O.rosterPicked = true; O.refresh(); };
    });
    const strip = document.getElementById('rosterStrip');
    const keep = [strip.scrollLeft, strip.scrollTop];
    strip.innerHTML = '';
    lists[O.rosterTab].forEach((a) => {
      const st = a.stats.stamina;
      const card = U.el(`
        <button class="px-card flex w-[148px] shrink-0 items-center gap-2 p-2 text-left ${a.hospital ? 'bg-[#FFE6E8]' : 'bg-white'}">
          <span data-av></span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-xs font-extrabold">${U.esc(G.Artists.name(a))}</span>
            ${G.Career.short(a) ? `<span class="block text-[10px] font-bold leading-tight">${U.esc(G.Career.short(a))}</span>` : ''}
            <span class="block truncate text-[10px] font-bold text-ink/60">${U.esc(UI.activityLabel(a))}</span>
            <span class="stat-bar mt-1 block h-2.5 ${st <= 20 ? 'warn-blink' : ''}"><span style="width:${st}%;background:${st <= 20 ? '#E8505B' : '#7ED6A5'}"></span></span>
          </span>
        </button>`);
      card.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 40, G.Artists.expression(a), 'rounded-md bg-cream shrink-0'));
      card.title = `${G.Career.short(a) ? `${G.Career.role(a)} · ${G.Career.debutText(a)} · ` : ''}Thể lực ${st}`;
      card.onclick = () => G.Profile.open(a);
      strip.appendChild(card);
    });
    const free = G.Company.capacity(O.rosterTab) - lists[O.rosterTab].length;
    if (free > 0) strip.appendChild(U.el(`<div class="flex w-[148px] shrink-0 items-center justify-center rounded-[10px] border-[3px] border-dashed border-ink/30 p-2 text-center text-[11px] font-bold text-ink/40">Còn ${free} chỗ trống</div>`));
    [strip.scrollLeft, strip.scrollTop] = keep;
    if (G.RoomTalk) G.RoomTalk.render();
  };

  /* ---------- Bản đồ di chuyển ---------- */
  O.districtOf = (key) => (typeof key === 'string' && key.startsWith('out_') && D.DISTRICTS[key.slice(4)] ? key.slice(4) : null);
  O.goTo = function (key, no = 0) { G.state.currentRoom = key; G.state.roomNo = no; G.autosave(); O.refresh(); };

  /* O.openMap: xem mapUI.js */

  /* ---------- Cài đặt ---------- */
  O.openSettings = function () {
    const s = G.state;
    const body = U.el(`<div class="space-y-3 text-sm font-semibold">
      <div class="px-card-flat bg-white p-3 text-xs leading-relaxed">
        <p><b>Công ty:</b> ${U.esc(s.ceo.companyName)}</p>
        <p><b>Ngày chơi:</b> ${s.day + 1} (${U.fmtDate(s.day)})</p>
        <p class="note mt-1 text-ink/60">Tiến trình tự động lưu mỗi giờ trong game và khi bạn thao tác.</p>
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
