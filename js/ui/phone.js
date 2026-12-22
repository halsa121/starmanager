/* Điện thoại thông minh: màn hình chính, Lịch, Ngân hàng, danh sách công ty và các nhóm ứng dụng.
   Mỗi nhóm (Ph.GROUPS) gom vài ứng dụng liên quan thành các thẻ trong cùng một app. */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;

  const Ph = (G.Phone = {});
  /* Ứng dụng đăng ký thêm: { label, icon, bg, title, headBg, render(el), extra? } */
  Ph.APPS = {};
  Ph.register = (key, def) => { Ph.APPS[key] = def; };
  /* tabs: [khóa ứng dụng, tên thẻ]. Nhóm chỉ có một thẻ thì mở thẳng, không hiện thanh thẻ. */
  Ph.GROUPS = [
    { key: 'gMusic', label: 'Âm nhạc', icon: 'group', bg: 'bg-lav', tabs: [['group', 'Nhóm nhạc'], ['studio', 'Thu âm'], ['stage', 'Sân khấu']] },
    { key: 'gShow', label: 'Phim & Show', icon: 'broadcast', bg: 'bg-sky2', tabs: [['acting', 'Diễn xuất'], ['broadcast', 'Truyền hình'], ['awards', 'Giải thưởng']] },
    { key: 'gSocial', label: 'Phở bò', icon: 'pho', bg: 'bg-peach', tabs: [['pho', 'Bài đăng'], ['fandom', 'Fandom'], ['press', 'Báo tháng']] },
    { key: 'gHouse', label: 'Nhà đất', icon: 'estate', bg: 'bg-mint', tabs: [['estate', 'Trụ sở'], ['gear', 'Phòng tập'], ['dorm', 'Ký túc xá']] },
    { key: 'gMsg', label: 'Tin nhắn', icon: 'message', bg: 'bg-mint', tabs: [['message', 'Tin nhắn']] },
    { key: 'gShop', label: 'Cửa hàng', icon: 'shop', bg: 'bg-butter', tabs: [['shop', 'Cửa hàng']] },
    { key: 'gCorp', label: 'Công ty', icon: 'company', bg: 'bg-butter', dock: true, tabs: [['company', 'Thành viên'], ['recruit', 'Tuyển dụng'], ['trainee', 'Thực tập'], ['rivals', 'Đối thủ']] },
  ];
  Ph.groupOf = (key) => Ph.GROUPS.find((g) => g.tabs.some(([k]) => k === key));
  const lastTab = {}; // thẻ mở gần nhất của mỗi nhóm
  const badgeOf = (key) => { const d = Ph.APPS[key]; return d && d.badge ? d.badge() || 0 : 0; };
  const badgeEl = (n, cls) => `<span class="app-badge ${cls}" aria-label="${n} mục mới">${n > 9 ? '9+' : n}</span>`;
  let current = 'home';

  let m = null, screenEl = null;

  function icon(name, size = 36) {
    const c = document.createElement('canvas');
    G.Icons.drawIcon(c, name);
    c.style.width = size + 'px'; c.style.height = size + 'px';
    c.className = 'pixelated';
    return c;
  }

  function statusBar(light) {
    const s = G.state;
    const pct = Math.round(U.clamp(100 - ((s.minute - D.DAY_START) / (D.DAY_END - D.DAY_START)) * 80, 15, 100));
    const col = light ? 'text-white' : 'text-ink';
    return `<div class="relative z-10 flex h-9 shrink-0 items-center justify-between px-6 pt-1 text-[12px] font-extrabold ${col}">
      <span class="tabular-nums">${U.fmtTime(s.minute)}</span>
      <span class="flex items-center gap-1.5" aria-hidden="true">
        <span class="flex items-end gap-[2px]">${[4, 6, 8, 10].map((h) => `<span class="w-[3px] rounded-sm ${light ? 'bg-white' : 'bg-ink'}" style="height:${h}px"></span>`).join('')}</span>
        <span class="text-[10px]">5G</span>
        <span class="relative inline-flex h-[11px] w-[22px] items-center rounded-[3px] border-2 ${light ? 'border-white' : 'border-ink'} p-[1px]">
          <span class="block h-full rounded-[1px] ${pct <= 20 ? 'bg-rose' : light ? 'bg-white' : 'bg-ink'}" style="width:${pct}%"></span>
          <span class="absolute -right-[4px] top-[2px] h-[4px] w-[2px] rounded-r ${light ? 'bg-white' : 'bg-ink'}"></span>
        </span>
      </span>
    </div>`;
  }

  Ph.open = function (app) {
    if (m && !m.closed) { Ph.go(app || 'home'); return; }
    const frame = U.el(`<div class="phone-frame">
      <div class="phone-notch"></div>
      <div class="relative flex min-h-0 flex-1 flex-col" data-screen></div>
      <button class="phone-home" aria-label="Về màn hình chính" data-home></button>
    </div>`);
    const wrap = U.el(`<div class="phone-wrap relative flex flex-col items-center"></div>`);
    wrap.appendChild(frame);
    wrap.appendChild(U.el(`<button class="btn btn-sm mt-3" data-close>✕ Cất điện thoại</button>`));
    m = UI.modal({ boxClass: 'relative', noHead: true, bodyClass: '', body: wrap, onClose: () => { m = null; G.Office.refresh(); } });
    screenEl = frame.querySelector('[data-screen]');
    frame.querySelector('[data-home]').onclick = () => Ph.go('home');
    Ph.go(app || 'home');
  };

  Ph.go = function (app) {
    if (!screenEl) return;
    current = app || 'home';
    const grp = Ph.GROUPS.find((g) => g.key === current);
    if (grp) current = lastTab[grp.key] || grp.tabs[0][0];
    const own = Ph.groupOf(current);
    if (own) lastTab[own.key] = current;
    const builtin = { home, calendar, bank, company }[current];
    if (builtin) { builtin(); return; }
    const def = Ph.APPS[current];
    if (!def) { current = 'home'; home(); return; }
    const el = appShell(def.title || def.label, def.headBg || def.bg, def.extra ? def.extra() : '');
    def.render(el, screenEl);
  };
  Ph.refresh = () => { if (m && !m.closed) Ph.go(current); };
  Ph.isOpen = () => !!(m && !m.closed);
  Ph.shell = (...args) => appShell(...args);
  Ph.icon = icon;

  /* ---------- Màn hình chính ---------- */
  function home() {
    const s = G.state;
    screenEl.innerHTML = `
      <canvas class="absolute inset-0 h-full w-full" data-wall></canvas>
      ${statusBar(true)}
      <div class="relative z-10 flex min-h-0 flex-1 flex-col px-5 pb-10">
        <div class="mt-4 text-center text-white" style="text-shadow:0 2px 6px rgba(80,40,80,.45)">
          <p class="font-pixel text-[52px] leading-none">${U.fmtTime(s.minute)}</p>
          <p class="mt-1 text-xs font-bold">${U.weekday(s.day)}, ${U.fmtDate(s.day)}</p>
        </div>
        <div class="app-grid mt-8 grid grid-cols-3 gap-x-2 gap-y-5" data-grid></div>
        <div class="mt-auto rounded-[30px] border-2 border-white/50 bg-white/30 p-2 shadow-[0_6px_16px_rgba(60,30,60,.18)] backdrop-blur-sm">
          <div class="grid grid-cols-3 justify-items-center gap-2" data-dock></div>
        </div>
      </div>`;
    G.Icons.drawWallpaper(screenEl.querySelector('[data-wall]'));
    const grid = screenEl.querySelector('[data-grid]');
    const dock = screenEl.querySelector('[data-dock]');
    const appBtn = (key, label, bg, target, n) => {
      const b = U.el(`<button class="flex flex-col items-center" aria-label="${U.esc(label)}${n ? ` (${n} mục mới)` : ''}">
        <span class="relative"><span class="app-icon ${bg}"></span>${n ? badgeEl(n, '-right-1.5 -top-1.5') : ''}</span>
        <span class="app-label w-[92px] truncate">${U.esc(label)}</span>
      </button>`);
      b.querySelector('.app-icon').appendChild(icon(key));
      b.onclick = () => Ph.go(target);
      return b;
    };
    const groupBtn = (g) => appBtn(g.icon, g.label, g.bg, g.key, g.tabs.reduce((t, [k]) => t + badgeOf(k), 0));
    Ph.GROUPS.filter((g) => !g.dock).forEach((g) => grid.appendChild(groupBtn(g)));
    dock.appendChild(appBtn('calendar', 'Lịch', 'bg-white', 'calendar', G.Works.pending().length));
    dock.appendChild(appBtn('bank', 'Ngân hàng', 'bg-mint', 'bank', 0));
    Ph.GROUPS.filter((g) => g.dock).forEach((g) => dock.appendChild(groupBtn(g)));
  }

  function appShell(title, headBg, extra = '') {
    const grp = Ph.groupOf(current);
    const tabs = grp && grp.tabs.length > 1 ? grp : null;
    if (tabs) { title = current === 'company' ? title : grp.label; headBg = grp.bg; }
    screenEl.innerHTML = `
      <div class="absolute inset-0 bg-cream"></div>
      <div class="relative z-10 ${headBg}">${statusBar(false)}
        <div class="flex items-center gap-2 px-3 pb-2 ${tabs ? '' : 'border-b-[3px] border-ink'}">
          <button class="icon-btn h-8 w-8" data-back aria-label="Quay lại">‹</button>
          <h3 class="min-w-0 flex-1 truncate text-base font-extrabold">${U.esc(title)}</h3>${extra}
        </div>
        ${tabs ? `<div class="app-tabs" role="tablist">${tabs.tabs.map(([k, l]) => `<button class="app-tab" role="tab" data-gtab="${k}" aria-selected="${k === current}">${U.esc(l)}${badgeOf(k) ? badgeEl(badgeOf(k), '-right-1 -top-2') : ''}</button>`).join('')}</div>` : ''}
      </div>
      <div class="relative z-10 min-h-0 flex-1 overflow-y-auto pb-8" data-app></div>`;
    screenEl.querySelector('[data-back]').onclick = () => Ph.go('home');
    screenEl.querySelectorAll('[data-gtab]').forEach((b) => (b.onclick = () => Ph.go(b.dataset.gtab)));
    if (G.Guide) { const def = Ph.APPS[current]; screenEl.querySelector('[data-back]').after(G.Guide.button((def && def.guide) || G.Guide.APP_MAP[current] || 'start', '', screenEl)); }
    return screenEl.querySelector('[data-app]');
  }

  /* ---------- Lịch ---------- */
  const COL = 40, LANE = 13, ROW = LANE * 5 + 6, NAMEW = 78; // mỗi hàng có 5 làn: 4 buổi ban ngày và buổi tối
  let calDay = null; // ngày đang xem ở bảng theo buổi
  function calendar() {
    const s = G.state;
    const el = appShell('Lịch', 'bg-peach', '<button class="btn btn-sm" data-today>Hôm nay</button>');
    const today = s.day;
    const maxEnd = Math.max(s.schedules.reduce((mx, e) => Math.max(mx, e.end), today), ...G.Works.pending().map((p) => p.sl.end));
    const from = Math.max(0, today - 7);
    const to = Math.min(today + 180, Math.max(today + 45, maxEnd + 5));
    const days = to - from + 1;
    const trackW = days * COL;

    const artists = s.artists;
    const opt = (v, l, sel) => `<option value="${v}" ${sel ? 'selected' : ''}>${U.esc(l)}</option>`;
    const pending = G.Works.pending();
    el.innerHTML = `
      ${pending.length ? `<div class="mx-3 mt-3 rounded-xl border-[3px] border-ink bg-[#FFF4D6] p-2">
        <p class="text-sm font-extrabold">📌 Lịch đã nhận, chưa xếp (${pending.length})</p>
        
        <div class="space-y-1.5" data-pending></div></div>` : ''}
      <details class="mx-3 mt-3 px-card bg-white" ${artists.length && !s.schedules.some((e) => e.end >= today) && !pending.length ? 'open' : ''}>
        <summary class="cursor-pointer list-none px-3 py-2 text-sm font-extrabold">＋ Thêm lịch mới</summary>
        <form class="space-y-2 border-t-2 border-dashed border-ink/30 px-3 pb-3 pt-2" data-form novalidate>
          <div><label class="field-label" for="calArtist">Nghệ sĩ</label>
            <select class="field py-1.5" id="calArtist" name="artist">${artists.map((a) => opt(a.id, A().name(a) + (A().available(a) ? '' : ' (không khả dụng)'), false)).join('')}</select></div>
          <div><label class="field-label" for="calAct">Hoạt động</label>
            <select class="field py-1.5" id="calAct" name="act">${D.ACTIVITY_KEYS.map((k) => opt(k, D.ACTIVITIES[k].name, false)).join('')}<optgroup label="Lớp ngoại ngữ (2 tháng)">${D.LANG_CLASS_CHOICES.map((l) => opt('lang:' + l, 'Học ' + l.toLowerCase(), false)).join('')}</optgroup></select>
            <p class="note mt-1 hidden text-[10px] font-bold text-ink/60" data-langnote>Khóa học kéo dài ${D.LANG_CLASS_DAYS} ngày kể từ ngày bắt đầu (bỏ qua ngày kết thúc). Học xong lên một bậc, giúp nghệ sĩ khác quốc tịch thân nhau hơn.</p></div>
          <div class="grid grid-cols-2 gap-2">
            <div><label class="field-label" for="calStart">Bắt đầu</label><input class="field px-2 py-1.5 text-xs" type="date" id="calStart" name="start" min="${U.isoOf(today)}" value="${U.isoOf(today)}" /></div>
            <div><label class="field-label" for="calEnd">Kết thúc</label><input class="field px-2 py-1.5 text-xs" type="date" id="calEnd" name="end" min="${U.isoOf(today)}" value="${U.isoOf(today + 6)}" /></div>
          </div>
          <p class="field-label">Buổi trong ngày</p><div data-slots></div>
          <p class="field-error hidden" data-err></p>
          <button class="btn btn-peach w-full" type="submit" ${artists.length ? '' : 'disabled'}>Thêm vào lịch</button>
        </form>
      </details>
      ${artists.length ? `<section class="mx-3 mt-3 px-card bg-white p-2">
        <div class="flex items-center gap-2"><button class="btn btn-sm px-2" data-dprev aria-label="Ngày trước">‹</button><p class="flex-1 text-center text-[13px] font-extrabold" data-dtitle></p><button class="btn btn-sm px-2" data-dnext aria-label="Ngày sau">›</button></div>
        <div class="mt-2 max-h-[300px] space-y-2 overflow-y-auto" data-daylist></div></section>` : ''}
      ${artists.length ? '<button class="btn btn-sky mx-3 mt-2" style="width:calc(100% - 1.5rem)" data-vac>🏖️ Cho nghệ sĩ đi nghỉ dưỡng</button><button class="btn btn-lav mx-3 mt-1.5" style="width:calc(100% - 1.5rem)" data-fam>🎪 Sự kiện đại gia đình</button>' : ''}
      <div class="mx-3 mt-3 flex flex-wrap gap-1">${D.ACTIVITY_KEYS.map((k) => `<span class="chip" style="background:${D.ACTIVITIES[k].color}">${D.ACTIVITIES[k].short}</span>`).join('')}<span class="chip hatch bg-[#FF9AA2]">Nằm viện</span><span class="chip hatch bg-[#BFD7EA]">Hồi phục</span><span class="chip border-dashed bg-white/60">⏳ Chờ xếp</span></div>
      
      <div class="relative mx-3 mt-2 overflow-x-auto rounded-xl border-[3px] border-ink bg-white" data-scroll>
        <div class="relative" style="width:${NAMEW + trackW}px">
          <div class="sticky top-0 z-20 flex border-b-2 border-ink bg-cream" style="height:44px">
            <div class="sticky left-0 z-30 flex shrink-0 items-end border-r-2 border-ink bg-cream px-2 pb-1 text-[10px] font-extrabold" style="width:${NAMEW}px">Nghệ sĩ</div>
            <div class="relative flex" data-head></div>
          </div>
          <div data-rows></div>
        </div>
      </div>`;

    // Tiêu đề ngày
    const head = el.querySelector('[data-head]');
    for (let d = from; d <= to; d++) {
      const p = U.dateParts(d);
      const wd = U.dayToDate(d).getUTCDay();
      const isToday = d === today;
      head.appendChild(U.el(`<div class="relative flex shrink-0 flex-col items-center justify-end border-r border-ink/10 pb-1 ${isToday ? 'bg-butter' : wd === 0 || wd === 6 ? 'bg-[#F7EFE6]' : ''}" style="width:${COL}px">
        ${p.d === 1 || d === from ? `<span class="absolute left-1 top-0.5 z-10 whitespace-nowrap text-[9px] font-extrabold text-[#7C5CFF]">Th${p.m}/${p.y}</span>` : ''}
        <span class="text-[9px] font-bold text-ink/60">${U.WEEKDAYS_SHORT[wd]}</span>
        <span class="text-[12px] font-extrabold leading-none ${isToday ? 'text-rose' : ''}">${p.d}</span>
      </div>`));
    }

    // Hàng nghệ sĩ
    const rows = el.querySelector('[data-rows]');
    const todayX = (today - from) * COL;
    if (!artists.length) rows.innerHTML = '<p class="p-4 text-xs font-semibold text-ink/60">Chưa có nghệ sĩ.</p>';
    artists.forEach((a) => {
      const row = U.el(`<div class="flex border-b border-ink/15" style="height:${ROW}px">
        <div class="sticky left-0 z-10 flex shrink-0 items-center gap-1 border-r-2 border-ink bg-white px-1" style="width:${NAMEW}px">
          <span data-av></span><span class="min-w-0 truncate text-[10px] font-extrabold leading-tight">${U.esc(A().name(a))}</span>
        </div>
        <div class="tl-grid relative" style="width:${trackW}px">
          <div class="absolute inset-y-0 bg-butter/60" style="left:${todayX}px;width:${COL}px"></div>
          ${[1, 2, 3, 4].map((i) => `<div class="absolute inset-x-0 border-t ${i === 2 || i === 4 ? 'border-ink/20' : 'border-ink/5'}" style="top:${3 + i * LANE}px"></div>`).join('')}
          ${schoolBand(a, from, to)}
        </div>
      </div>`);
      row.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 24, A().expression(a), 'shrink-0 rounded bg-cream'));
      const track = row.querySelector('.tl-grid');
      const lanes = (e) => { const sl = G.Schedule.rawSlots(e).slice().sort((x, y) => x - y); return [3 + sl[0] * LANE, (sl[sl.length - 1] - sl[0] + 1) * LANE - 1]; };
      const bar = (start, end, label, style, cls, onClick, box = [3, LANE * 5 - 1]) => {
        const s0 = Math.max(start, from), e0 = Math.min(end, to);
        if (e0 < s0) return;
        const b = U.el(`<button class="tl-bar ${cls}" style="left:${(s0 - from) * COL + 2}px;width:${(e0 - s0 + 1) * COL - 4}px;top:${box[0]}px;height:${box[1]}px;${style}" title="${U.esc(label)} · ${U.fmtDate(start)} → ${U.fmtDate(end)}">
          <span class="truncate">${U.esc(label)} · ${U.fmtDM(start)}–${U.fmtDM(end)}</span></button>`);
        if (box[1] < 20) b.classList.add('tl-thin');
        if (onClick) b.onclick = onClick;
        track.appendChild(b);
      };
      const list = G.Schedule.forArtist(a.id);
      list.filter((e) => !e.workId).forEach((e) => {
        const act = D.ACTIVITIES[e.activity];
        bar(e.start, e.end, e.lang ? `${act.short} ${e.lang.replace('Tiếng ', '')}` : act.short, `background:${act.color}`, e.end < today ? 'opacity-50' : '', () => scheduleDetail(e), lanes(e));
      });
      // Lịch công việc nằm đè lên lịch tập, mảnh hơn
      list.filter((e) => e.workId).forEach((e) => {
        const act = D.ACTIVITIES[e.activity];
        const w = G.Works.byId(e.workId);
        const s0 = Math.max(e.start, from), e0 = Math.min(e.end, to);
        if (e0 < s0) return;
        const pgx = !w && String(e.workId).startsWith('pg_') && G.ProjectGroup ? G.ProjectGroup.byId(e.workId.slice(3)) : null;
        const wl = w ? (w.kind === 'survival' && w.status === 'active' && G.Broadcast.survivalStatus ? `${w.title} · ${G.Broadcast.survivalStatus(w, null).round}` : w.title) : pgx ? `Nhóm dự án ${pgx.name}` : null;
        const b = U.el(`<button class="tl-bar ${e.end < today ? 'opacity-50' : ''}" style="left:${(s0 - from) * COL + 2}px;width:${(e0 - s0 + 1) * COL - 4}px;top:${lanes(e)[0]}px;height:${lanes(e)[1]}px;background:${act.color};border-width:2px;box-shadow:inset 0 0 0 1px #3B2B2B" title="${U.esc(wl || act.name)} · ${G.Schedule.timeText(G.Schedule.rawSlots(e))}"><span class="truncate">${act.icon} ${U.esc(wl || act.short)}</span></button>`);
        if (lanes(e)[1] < 20) b.classList.add('tl-thin');
        b.onclick = () => scheduleDetail(e);
        track.appendChild(b);
      });
      // Lịch đã nhận nhưng chưa xếp: thanh mờ viền đứt, chạm để xếp
      G.Works.pending(a.id).forEach(({ w, sl }) => {
        const s0 = Math.max(sl.start, from), e0 = Math.min(sl.end, to);
        if (e0 < s0) return;
        const act = D.ACTIVITIES[sl.act];
        const b = U.el(`<button class="tl-bar" style="left:${(s0 - from) * COL + 2}px;width:${(e0 - s0 + 1) * COL - 4}px;top:${lanes(sl)[0]}px;height:${lanes(sl)[1]}px;background:${act.color}66;border-style:dashed;color:#3B2B2B" title="Chưa xếp: ${U.esc(G.Works.slotLabel(w, sl))}"><span class="truncate">⏳ ${U.esc(act.short)} · chưa xếp</span></button>`);
        if (lanes(sl)[1] < 20) b.classList.add('tl-thin');
        b.onclick = (ev) => { ev.stopPropagation(); G.SchedUI.dayModal(a, Math.max(sl.start, today), calendar); };
        track.appendChild(b);
      });
      if (G.V4UI) G.V4UI.calMarks(a, track, from, to, COL, calendar);
      // Chạm vào ô trống: thêm lịch cho nghệ sĩ ngày đó
      track.addEventListener('click', (ev) => {
        if (ev.target.closest('.tl-bar')) return;
        const box = track.getBoundingClientRect();
        const x = (ev.clientX - box.left) * (track.offsetWidth / box.width); // khung có thể đang được phóng to
        const day = from + Math.floor(x / COL);
        if (day < today) { UI.toast('Ngày đã qua, không xếp lịch được nữa.'); return; }
        const lane = U.clamp(Math.floor(((ev.clientY - box.top) * (track.offsetHeight / box.height) - 3) / LANE), 0, 4);
        G.SchedUI.dayModal(a, day, calendar, null, lane);
      });
      track.classList.add('cursor-pointer');
      if (a.hospital) bar(a.hospital.start, a.hospital.until - 1, 'Nằm viện', 'background:#FF9AA2', 'hatch', null);
      if (a.recovery) bar(a.recovery.start, a.recovery.until - 1, a.recovery.ban ? 'Tạm ngừng' : 'Hồi phục', 'background:#BFD7EA', 'hatch', null);
      if (a.leave) bar(a.leave.start, a.leave.until - 1, G.Leave.label(a), 'background:#CFE3F7', 'hatch', null);
      rows.appendChild(row);
    });

    // Bảng theo buổi của từng ngày
    const dl = el.querySelector('[data-daylist]');
    if (dl) {
      if (calDay === null || calDay < today) calDay = today;
      const drawDay = () => {
        el.querySelector('[data-dtitle]').textContent = `${calDay === today ? 'Hôm nay, ' : ''}${U.weekday(calDay)} ${U.fmtDate(calDay)}`;
        el.querySelector('[data-dprev]').disabled = calDay <= today;
        dl.innerHTML = '';
        artists.forEach((a) => {
          const r = U.el(`<div><div class="mb-0.5 flex items-center justify-between"><span class="text-[11px] font-extrabold">${U.esc(A().name(a))}</span><button class="text-[10px] font-extrabold text-[#7C5CFF] underline" data-p>Thời khóa biểu</button></div></div>`);
          r.querySelector('[data-p]').onclick = () => G.SlotUI.plan(a, calendar);
          r.appendChild(G.SlotUI.strip(a, calDay, (i, x) => { if (x && x.e && x.e.workId) scheduleDetail(x.e); else G.SchedUI.dayModal(a, calDay, calendar, null, i); }));
          dl.appendChild(r);
        });
      };
      el.querySelector('[data-dprev]').onclick = () => { calDay = Math.max(today, calDay - 1); drawDay(); };
      el.querySelector('[data-dnext]').onclick = () => { calDay++; drawDay(); };
      drawDay();
    }

    const vb = el.querySelector('[data-vac]');
    const fb = el.querySelector('[data-fam]');
    if (fb) fb.onclick = () => G.V6UI.family();
    if (vb) vb.onclick = () => G.V5UI.vacation({ after: calendar });
    const ph = el.querySelector('[data-pending]');
    if (ph) pending.forEach(({ w, sl }) => ph.appendChild(G.SchedUI.slotRow(w, sl, calendar)));
    const scroller = el.querySelector('[data-scroll]');
    const toToday = () => { scroller.scrollLeft = Math.max(0, todayX - COL); };
    requestAnimationFrame(toToday);
    screenEl.querySelector('[data-today]').onclick = toToday;

    // Form thêm lịch
    const form = el.querySelector('[data-form]');
    const err = form.querySelector('[data-err]');
    const startIn = form.start, endIn = form.end;
    startIn.addEventListener('change', () => { if (endIn.value < startIn.value) endIn.value = startIn.value; endIn.min = startIn.value; err.classList.add('hidden'); });
    endIn.addEventListener('change', () => err.classList.add('hidden'));
    const picked = new Set(D.DAY_SLOTS);
    const drawSlots = () => {
      const x = U.dayFromIso(startIn.value) ?? today, h = form.querySelector('[data-slots]'), a = A().byId(form.artist.value);
      h.innerHTML = '';
      if (a) h.appendChild(G.SlotUI.picker({ people: [a], start: x, end: form.act.value.startsWith('lang:') ? x + 13 : Math.max(x, U.dayFromIso(endIn.value) ?? x), value: picked }));
    };
    [startIn, endIn, form.artist, form.act].forEach((i) => i.addEventListener('change', () => { if (i === form.artist) D.DAY_SLOTS.forEach((k) => picked.add(k)); drawSlots(); }));
    drawSlots();
    form.act.addEventListener('change', () => { el.querySelector('[data-langnote]').classList.toggle('hidden', !form.act.value.startsWith('lang:')); endIn.disabled = form.act.value.startsWith('lang:'); });
    form.onsubmit = (e) => {
      e.preventDefault();
      const st = U.dayFromIso(startIn.value), en = U.dayFromIso(endIn.value);
      if (st === null || en === null) { err.textContent = 'Chọn đầy đủ ngày bắt đầu và kết thúc.'; err.classList.remove('hidden'); return; }
      const v = form.act.value;
      if (!picked.size) { err.textContent = 'Chọn ít nhất một buổi.'; err.classList.remove('hidden'); return; }
      const r = v.startsWith('lang:') ? G.Schedule.addLang(form.artist.value, v.slice(5), st, [...picked]) : G.Schedule.add(form.artist.value, v, st, en, [...picked]);
      if (!r.ok) { err.textContent = r.msg; err.classList.remove('hidden'); return; }
      UI.toast('✅ ' + r.msg, 'ok');
      calendar();
    };
  }

  /* Giờ học buổi sáng thứ Hai – thứ Sáu của người dưới 18 tuổi: một dải nền lặp lại theo tuần */
  function schoolBand(a, from, to) {
    const end = Math.min(to + 1, G.Schedule.adultDay(a));
    if (end <= from) return '';
    const mon = from - ((U.dayToDate(from).getUTCDay() + 6) % 7), x = (mon - from) * COL;
    return `<div class="pointer-events-none absolute overflow-hidden" style="left:0;width:${(end - from) * COL}px;top:3px;height:${LANE * 2 - 1}px" title="Giờ học văn hóa"><div class="absolute inset-y-0" style="left:${x}px;right:0;opacity:.75;background:repeating-linear-gradient(90deg,${D.ACTIVITIES.school.color} 0 ${5 * COL}px,transparent ${5 * COL}px ${7 * COL}px)"></div></div>`;
  }

  function scheduleDetail(e) {
    const s = G.state;
    if (String(e.workId || '').startsWith('vac_') && G.Vacation.byId(e.workId)) { G.V5UI.trip(e.workId, calendar); return; }
    const a = A().byId(e.artistId);
    const act = D.ACTIVITIES[e.activity];
    const past = e.end < s.day;
    const w = e.workId ? G.Works.byId(e.workId) : null;
    const body = U.el(`<div class="space-y-2 text-sm font-semibold">
      <div class="rounded-lg border-2 border-ink p-2" style="background:${act.color}">
        <p class="font-extrabold">${act.name}${e.lang ? ` · ${U.esc(e.lang)}` : ''}${w ? ` · ${U.esc(w.title)}` : ''}</p>
        <p class="text-xs">${U.esc(A().name(a))} · ${act.room ? D.ROOMS[act.room].name : 'Bên ngoài công ty'}</p>
      </div>
      <p>📅 Bắt đầu: <b>${U.weekday(e.start)}, ${U.fmtDate(e.start)}</b></p>
      <p>🏁 Kết thúc: <b>${U.weekday(e.end)}, ${U.fmtDate(e.end)}</b></p>
      <p>⏱️ Thời lượng: <b>${e.end - e.start + 1} ngày</b> · mỗi ngày ${G.Schedule.lengthText(G.Schedule.rawSlots(e))}</p>
      <p>🕘 Giờ: <b>${G.Schedule.timeText(G.Schedule.rawSlots(e))}</b></p>
      ${w ? `<p class="rounded-lg border-2 border-dashed border-ink/40 bg-cream px-2 py-1 text-xs font-bold text-ink/70">${w.contract ? `Đã ký hợp đồng số ${String(w.contract.no).padStart(3, '0')}/HĐQB.<span class="note">Vắng mặt sẽ phải bồi thường ${Math.round((D.DEAL_PENALTY || 0.3) * 100)}% thù lao và bị báo chí chỉ trích.</span>` : 'Lịch công việc đã nhận, không thể tự hủy.<span class="note">Vắng mặt sẽ bị báo chí chỉ trích.</span>'}<span class="note">Ngày có công việc thì nghệ sĩ đi làm thay vì tập.</span></p>` : ''}
      <div class="flex gap-2 pt-2">
        <button class="btn flex-1" data-close>Đóng</button>
        ${w && w.contract ? '<button class="btn btn-butter flex-1" data-deal>📜 Xem hợp đồng</button>' : ''}
        ${past || w ? '' : `<button class="btn btn-rose flex-1" data-del>${e.start < s.day ? 'Dừng từ hôm nay' : 'Hủy lịch'}</button>`}
      </div>
    </div>`);
    const md = UI.modal({ title: 'Chi tiết lịch', body });
    const del = body.querySelector('[data-del]');
    if (del) del.onclick = () => { G.Schedule.cancel(e.id); md.close(); UI.toast('Đã hủy lịch.'); calendar(); };
    const dv = body.querySelector('[data-deal]');
    if (dv) dv.onclick = () => G.Contract.viewDeal(w);
  }

  /* ---------- Ngân hàng ---------- */
  let bankTab = 'borrow';
  function bank() {
    const s = G.state;
    const el = appShell('Ngân hàng Heo Đất', 'bg-mint');
    const acc = s.bank.account;
    const TABS = { borrow: 'Vay', repay: 'Trả nợ', deposit: 'Gửi tiết kiệm', withdraw: 'Rút' };
    const info = {
      borrow: `Lãi suất 1,2%/tháng, trừ vào cuối mỗi tháng. Hạn mức còn lại: ${U.money(D.LOAN_LIMIT - s.bank.loan)}.`,
      repay: `Dư nợ hiện tại: ${U.money(s.bank.loan)}.`,
      deposit: 'Lãi 0,5%/tháng, cộng vào sổ cuối mỗi tháng. Rút bất cứ lúc nào.',
      withdraw: `Sổ tiết kiệm: ${U.money(s.bank.savings)}.`,
    }[bankTab];
    const quick = bankTab === 'repay' ? [[10e6, '10 tr'], [50e6, '50 tr'], [s.bank.loan, 'Trả hết']]
      : bankTab === 'withdraw' ? [[10e6, '10 tr'], [50e6, '50 tr'], [s.bank.savings, 'Rút hết']]
        : [[10e6, '10 tr'], [50e6, '50 tr'], [100e6, '100 tr']];
    el.innerHTML = `
      <div class="mx-3 mt-3 rounded-2xl border-[3px] border-ink p-4 text-ink" style="background:linear-gradient(135deg,#CDEFD9 0%,#D4ECFF 55%,#E3D9FF 100%);box-shadow:0 4px 0 #3B2B2B">
        <div class="flex items-center justify-between"><span class="text-xs font-extrabold">🐷 HEO ĐẤT BANK</span><span class="font-pixel text-[10px]">DEBIT</span></div>
        <p class="mt-3 text-[10px] font-bold text-ink/60">Số dư khả dụng</p>
        <p class="text-2xl font-extrabold tabular-nums ${s.money < 0 ? 'text-rose' : ''}">${U.money(s.money)}</p>
        <p class="mt-3 font-pixel text-[16px] tracking-widest">•••• •••• ${acc.slice(-4)}</p>
        <div class="mt-1 flex items-end justify-between">
          <div><p class="text-[9px] font-bold text-ink/60">CHỦ TÀI KHOẢN</p><p class="max-w-[170px] truncate text-[13px] font-extrabold uppercase">${U.esc(s.ceo.companyName)}</p></div>
          <p class="text-[10px] font-bold text-ink/60">STK ${acc}</p>
        </div>
      </div>
      <div class="mx-3 mt-3 grid grid-cols-2 gap-2">
        <div class="px-card-flat bg-white p-2"><p class="text-[10px] font-extrabold uppercase text-ink/60">Dư nợ vay</p><p class="text-sm font-extrabold tabular-nums">${U.money(s.bank.loan)}</p><p class="text-[10px] font-bold text-ink/50">1,2%/tháng</p></div>
        <div class="px-card-flat bg-white p-2"><p class="text-[10px] font-extrabold uppercase text-ink/60">Tiết kiệm</p><p class="text-sm font-extrabold tabular-nums">${U.money(s.bank.savings)}</p><p class="text-[10px] font-bold text-ink/50">0,5%/tháng</p></div>
      </div>
      <div class="mx-3 mt-3 px-card bg-white p-3">
        <div class="grid grid-cols-4 gap-1" role="tablist">${Object.entries(TABS).map(([k, l]) => `<button class="chip-select px-1 text-[11px]" data-bt="${k}" aria-pressed="${bankTab === k}">${l}</button>`).join('')}</div>
        <form class="mt-3" data-bform novalidate>
          <label class="field-label" for="bankAmt">Số tiền (₫)</label>
          <input class="field tabular-nums" id="bankAmt" inputmode="numeric" autocomplete="off" placeholder="Ví dụ: 20.000.000" />
          <p class="mt-1 text-[11px] font-bold text-ink/60" data-preview>&nbsp;</p>
          <div class="mt-1 flex gap-1">${quick.map(([v, l]) => `<button type="button" class="chip-select flex-1 px-1 text-[11px]" data-q="${Math.round(v)}">${l}</button>`).join('')}</div>
          <p class="mt-2 text-[11px] font-semibold text-ink/60">${info}</p>
          <p class="field-error hidden" data-err></p>
          <button class="btn btn-mint mt-2 w-full" type="submit">Xác nhận ${TABS[bankTab].toLowerCase()}</button>
        </form>
      </div>
      <div class="mx-3 mt-3">
        <h4 class="section-title mb-1">Lịch sử giao dịch</h4>
        <div class="space-y-1">${s.bank.history.length ? s.bank.history.slice(0, 20).map((h) => `<div class="flex items-center justify-between rounded-lg border-2 border-ink/70 bg-white px-2 py-1 text-[11px] font-bold">
          <span><span class="block">${U.esc(h.label)}</span><span class="text-[10px] text-ink/50">${U.fmtDate(h.day)} ${U.fmtTime(h.minute)}</span></span>
          <span class="tabular-nums ${h.amount >= 0 ? 'text-[#2F8F5B]' : 'text-rose'}">${h.amount >= 0 ? '+' : ''}${U.money(h.amount)}</span></div>`).join('') : '<p class="text-[11px] font-semibold text-ink/50">Chưa có giao dịch nào.</p>'}</div>
      </div>`;
    el.querySelectorAll('[data-bt]').forEach((b) => (b.onclick = () => { bankTab = b.dataset.bt; bank(); }));
    const input = el.querySelector('#bankAmt');
    const preview = el.querySelector('[data-preview]');
    const err = el.querySelector('[data-err]');
    const fmt = () => {
      const v = UI.parseMoney(input.value);
      input.value = v ? v.toLocaleString('vi-VN') : '';
      preview.textContent = v ? `= ${U.moneyShort(v)}` : '\u00a0';
      err.classList.add('hidden');
    };
    input.addEventListener('input', fmt);
    el.querySelectorAll('[data-q]').forEach((b) => (b.onclick = () => { input.value = b.dataset.q; fmt(); }));
    el.querySelector('[data-bform]').onsubmit = (e) => {
      e.preventDefault();
      const v = UI.parseMoney(input.value);
      const fn = { borrow: G.Bank.borrow, repay: G.Bank.repay, deposit: G.Bank.deposit, withdraw: G.Bank.withdraw }[bankTab];
      const r = fn(v);
      if (!r.ok) { err.textContent = r.msg; err.classList.remove('hidden'); return; }
      UI.toast('🏦 ' + r.msg, 'ok');
      G.Office.updateClock();
      bank();
    };
  }

  /* ---------- App công ty ---------- */
  let compTab = 'list', compStat = 'vocal';
  function company() {
    const s = G.state;
    const office = G.office();
    const el = appShell(s.ceo.companyName, 'bg-butter');
    const nArt = G.Company.headcount('artist'), trainees = G.Company.headcount('trainee');
    const totalFans = s.artists.reduce((t, a) => t + a.fans, 0) + s.groups.reduce((t, g) => t + g.fans, 0);
    el.innerHTML = `
      <div class="mx-3 mt-3 px-card bg-white p-3">
        <p class="text-[11px] font-bold text-ink/60">Trụ sở hiện tại</p>
        <p class="text-sm font-extrabold">Cấp ${office.level} · ${office.name}</p>
        <div class="mt-2 grid grid-cols-3 gap-2 text-center">
          <div class="rounded-lg border-2 border-ink bg-mint p-1"><p class="text-base font-extrabold">${nArt}/${office.capacity}</p><p class="text-[9px] font-bold">Nghệ sĩ</p></div>
          <div class="rounded-lg border-2 border-ink bg-peach p-1"><p class="text-base font-extrabold">${trainees}/${office.trainees}</p><p class="text-[9px] font-bold">Thực tập sinh</p></div>
          <div class="rounded-lg border-2 border-ink bg-lav p-1"><p class="text-base font-extrabold">${G.Fans.fmt(totalFans)}</p><p class="text-[9px] font-bold">Tổng fan</p></div>
        </div>
      </div>
      <div class="mx-3 mt-3 grid grid-cols-2 gap-2">
        <button class="chip-select" data-ct="list" aria-pressed="${compTab === 'list'}">Danh sách</button>
        <button class="chip-select" data-ct="compare" aria-pressed="${compTab === 'compare'}">So sánh chỉ số</button>
      </div>
      <div class="mx-3 mt-3" data-content></div>`;
    el.querySelectorAll('[data-ct]').forEach((b) => (b.onclick = () => { compTab = b.dataset.ct; company(); }));
    const content = el.querySelector('[data-content]');
    if (!s.artists.length) { content.innerHTML = '<p class="text-xs font-semibold text-ink/60">Công ty chưa có nghệ sĩ.</p>'; return; }

    if (compTab === 'list') {
      s.artists.forEach((a) => {
        const card = U.el(`<button class="px-card mb-3 block w-full bg-white p-2 text-left">
          <div class="flex items-center gap-2">
            <span data-av></span>
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-extrabold">${U.esc(A().name(a))}</p>
              <p class="text-[10px] font-bold text-ink/60">${A().age(a)} tuổi · ${a.gender} · ${a.mbti} · Fan ${a.fans.toLocaleString('vi-VN')} · DT ${a.reputation}</p>
              <div class="mt-0.5 flex flex-wrap gap-1">${UI.statusBadge(a)}</div>
            </div>
          </div>
          <div class="mt-2 space-y-1">${D.STAT_KEYS.map((k) => UI.statBar(k, a.stats[k], { compact: true })).join('')}</div>
        </button>`);
        card.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 44, A().expression(a), 'rounded-md bg-cream shrink-0'));
        card.onclick = () => G.Profile.open(a);
        content.appendChild(card);
      });
      return;
    }

    // So sánh
    const metrics = [...D.STAT_KEYS.map((k) => [k, D.STATS[k].name]), ['fans', 'Fan'], ['reputation', 'Danh tiếng']];
    const val = (a, k) => (k === 'fans' ? a.fans : k === 'reputation' ? a.reputation : a.stats[k]);
    const sorted = s.artists.slice().sort((x, y) => val(y, compStat) - val(x, compStat));
    const max = compStat === 'fans' ? Math.max(1, ...s.artists.map((a) => a.fans)) : 100;
    const color = D.STATS[compStat] ? D.STATS[compStat].color : '#FFB38A';
    content.innerHTML = `
      <div class="flex flex-wrap gap-1">${metrics.map(([k, l]) => `<button class="chip-select px-2 py-1 text-[11px]" data-cs="${k}" aria-pressed="${compStat === k}">${l}</button>`).join('')}</div>
      <div class="px-card mt-3 space-y-2 bg-white p-3" data-chart></div>
      <h4 class="section-title mb-1 mt-4">Bảng tổng hợp</h4>
      <div class="overflow-x-auto rounded-xl border-[3px] border-ink bg-white">
        <table class="w-full text-center text-[11px] font-bold">
          <thead class="bg-cream"><tr><th class="sticky left-0 bg-cream px-2 py-1 text-left">Tên</th>${D.STAT_KEYS.map((k) => `<th class="px-1 py-1">${D.STATS[k].short}</th>`).join('')}</tr></thead>
          <tbody>${s.artists.map((a) => `<tr class="border-t border-ink/15"><td class="sticky left-0 max-w-[80px] truncate bg-white px-2 py-1 text-left">${U.esc(A().name(a))}</td>${D.STAT_KEYS.map((k) => {
            const v = a.stats[k];
            const best = Math.max(...s.artists.map((o) => o.stats[k]));
            return `<td class="px-1 py-1 tabular-nums ${v === best && s.artists.length > 1 ? 'bg-butter' : ''}">${v}</td>`;
          }).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
      <p class="note mt-1 text-[10px] font-bold text-ink/50">Ô vàng: cao nhất công ty.</p>`;
    content.querySelectorAll('[data-cs]').forEach((b) => (b.onclick = () => { compStat = b.dataset.cs; company(); }));
    const chart = content.querySelector('[data-chart]');
    sorted.forEach((a, i) => {
      const v = val(a, compStat);
      const r = U.el(`<div class="flex items-center gap-2">
        <span class="w-4 text-xs font-extrabold text-ink/50">${i + 1}</span><span data-av></span>
        <div class="min-w-0 flex-1"><p class="truncate text-[11px] font-extrabold">${U.esc(A().name(a))}</p>
          <div class="stat-bar h-3.5"><span style="width:${Math.max(2, (v / max) * 100)}%;background:${color}"></span></div></div>
        <span class="w-14 text-right text-xs font-extrabold tabular-nums">${v.toLocaleString('vi-VN')}</span>
      </div>`);
      r.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 28, A().expression(a), 'rounded bg-cream shrink-0'));
      chart.appendChild(r);
    });
  }
})();
