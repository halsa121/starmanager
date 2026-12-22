/* Ứng dụng Tuyển dụng (Trưởng phòng Nhân sự): thực tập sinh, nhân viên (HLV, quản lý), nghệ sĩ tự do */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;
  const Co = () => G.Company;
  const Ph = G.Phone;
  const Apps = (G.Apps = G.Apps || {});

  let tab = 'trainee';
  const CAREER = { singer: 'Ca sĩ', actor: 'Diễn viên', all: 'Đa năng' };
  Apps.CAREER = CAREER;

  function staffAvatar(st, size = 36) {
    return UI.avatar(st.appearance, size, 'happy', 'rounded-md bg-cream shrink-0');
  }
  const statChips = (a) => ['vocal', 'dance', 'acting', 'visual'].map((k) => `<span class="chip bg-cream">${D.STATS[k].short} ${a.stats[k]}</span>`).join('');

  function recruit(el) {
    const s = G.state;
    Co().refreshPool();
    const left = (k) => Math.max(0, Co().capacity(k) - Co().headcount(k));
    const part = (k, l) => `${Co().headcount(k)}/${Co().capacity(k)} ${l}`;
    const next = 7 - (s.day - s.recruit.day);
    el.innerHTML = `
      <div class="mx-3 mt-3 flex items-end gap-2">
        <span data-npc></span>
        <div class="speech min-w-0 flex-1 text-[12px]">${tab === 'trainee' ? `Em đã lọc ${s.recruit.trainees.length} hồ sơ mới. Công ty còn nhận được ${left('trainee')} thực tập sinh nữa ạ.`
          : tab === 'global' ? 'Sếp muốn đoàn mình sang nước nào tìm gương mặt mới ạ?' : tab === 'staff' ? 'Ứng viên đợt này đây ạ, sếp xem ưng ai không.<span class="note">Huấn luyện viên giúp tập hiệu quả hơn. Quản lý thì lo sức khỏe và lịch trình cho nghệ sĩ.</span>'
            : '<span class="note">Nghệ sĩ tự do đã có kinh nghiệm và fan riêng, ký xong là hoạt động được ngay.</span>Trụ sở mình còn ' + left('artist') + ' chỗ cho nghệ sĩ.'}</div>
      </div>
      <div class="sticky top-0 z-10 mt-2 grid grid-cols-4 gap-1 bg-cream px-3 py-2">
        <button class="chip-select px-1 text-[11px]" data-t="trainee" aria-pressed="${tab === 'trainee'}">Thực tập sinh</button>
        <button class="chip-select px-1 text-[11px]" data-t="staff" aria-pressed="${tab === 'staff'}">Nhân viên</button>
        <button class="chip-select px-1 text-[11px]" data-t="artist" aria-pressed="${tab === 'artist'}">Nghệ sĩ</button>
        <button class="chip-select px-1 text-[11px]" data-t="global" aria-pressed="${tab === 'global'}">Toàn cầu</button>
      </div>
      <p class="mx-3 text-[10px] font-bold text-ink/50">${part('artist', 'nghệ sĩ')} · ${part('trainee', 'thực tập sinh')} · ${s.staff.length} nhân viên · Danh sách mới sau ${Math.max(1, next)} ngày</p>
      <div class="space-y-2 px-3 pt-2" data-body></div>`;
    const npc = G.NPC.get('hr');
    el.querySelector('[data-npc]').replaceWith(G.NPC.portrait('hr', 48));
    el.querySelectorAll('[data-t]').forEach((b) => (b.onclick = () => { tab = b.dataset.t; Ph.refresh(); }));
    const host = el.querySelector('[data-body]');
    ({ trainee, staff, artist, global }[tab])(host);
    void npc;
  }

  function trainee(host) {
    const s = G.state;
    const full = !Co().hasRoom('trainee');
    if (full) host.appendChild(U.el(`<p class="rounded-lg border-2 border-rose bg-[#FFE6E8] px-2 py-1.5 text-[11px] font-bold text-rose">Đã đủ ${Co().capacity('trainee')} thực tập sinh.<span class="note">Lên cấp công ty trong app Nhà đất để nhận thêm.</span></p>`));
    s.recruit.trainees.forEach((a) => {
      const card = U.el(`<div class="px-card-flat bg-white p-2">
        <div class="flex items-center gap-2"><span data-av></span>
          <div class="min-w-0 flex-1"><p class="truncate text-xs font-extrabold">${U.esc(a.realName)}</p>
          <p class="text-[10px] font-bold text-ink/60">${A().age(a)} tuổi · ${a.gender} · ${U.esc(a.nationality)}</p>
          <div class="mt-0.5 flex flex-wrap gap-1">${statChips(a)}</div>
          ${a.talents.length ? `<p class="mt-0.5 text-[10px] font-bold text-[#7C5CFF]">✦ ${a.talents.map((t) => D.TALENTS[t].name).join(', ')}</p>` : ''}</div></div>
        <div class="mt-2 flex gap-2"><button class="btn btn-sm flex-1" data-view>Hồ sơ</button><button class="btn btn-sm btn-mint flex-1" data-hire ${full ? 'disabled' : ''}>Tuyển (${U.moneyShort(D.TRAINEE_HIRE_FEE)})</button></div>
      </div>`);
      card.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 44, 'happy', 'rounded-md bg-cream shrink-0'));
      card.querySelector('[data-view]').onclick = () => G.Profile.open(a, { preview: true });
      card.querySelector('[data-hire]').onclick = () => {
        const r = Co().hireTrainee(a);
        UI.toast((r.ok ? '🎉 ' : '') + r.msg, r.ok ? 'ok' : 'warn');
        Ph.refresh(); G.Office.refresh();
      };
      host.appendChild(card);
    });
    if (!s.recruit.trainees.length) host.appendChild(U.el('<p class="text-xs font-semibold text-ink/60">Đã xem hết hồ sơ đợt này.</p>'));
    const b = U.el(`<button class="btn btn-sm w-full">📢 Đăng tin tuyển đợt mới (${U.moneyShort(D.RECRUIT_REFRESH_FEE)})</button>`);
    b.onclick = () => { const r = Co().payRefresh(); UI.toast(r.msg, r.ok ? 'ok' : 'warn'); Ph.refresh(); };
    host.appendChild(b);
  }

  function staffRow(st, actions) {
    const row = U.el(`<div class="px-card-flat bg-white p-2">
      <div class="flex items-center gap-2"><span data-av></span>
        <div class="min-w-0 flex-1"><p class="truncate text-xs font-extrabold">${U.esc(st.name)} <span class="font-bold text-ink/50">· ${st.role === 'trainer' ? `HLV ${D.STATS[st.stat].name}` : { manager: 'Quản lý', stylist: 'Stylist', songwriter: 'Nhạc sĩ', head: 'Trưởng phòng' }[st.role]}</span>${st.retired ? ' <span class="chip bg-butter">Cựu nghệ sĩ</span>' : ''}</p>
        <p class="text-[10px] font-bold text-ink/60">${st.role === 'trainer' ? `${D.TRAINER_TIERS[st.tier - 1].label} · Tăng ${Math.round(st.boost * 100)}% hiệu quả · Kèm ${D.TRAINER_SLOTS} người/buổi` : st.role === 'stylist' ? `Bậc ${st.tier}/3 · ${D.STYLIST_TIERS[st.tier - 1].label}` : st.role === 'songwriter' ? `Tay nghề ${st.write}/100 · Sáng tác không tốn phí` : st.role === 'head' ? 'Hỗ trợ toàn công ty' : `Năng lực ${Math.round(st.skill * 100)}/100`} · Lương ${U.moneyShort(st.salary)}/tháng</p>
        <div data-extra></div></div></div>
      <div class="mt-2 flex gap-2" data-acts></div></div>`);
    row.querySelector('[data-av]').replaceWith(staffAvatar(st, 40));
    const acts = row.querySelector('[data-acts]');
    actions.forEach(([label, cls, fn, disabled]) => { const b = U.el(`<button class="btn btn-sm flex-1 ${cls}" ${disabled ? 'disabled' : ''}>${label}</button>`); b.onclick = fn; acts.appendChild(b); });
    return row;
  }

  function managedText(m) {
    const g = m.assign.groupId ? Co().group(m.assign.groupId) : null;
    if (g) return `👥 Nhóm ${U.esc(g.name)} (${g.members.length} người)`;
    const names = m.assign.artists.map((id) => A().byId(id)).filter(Boolean).map((a) => U.esc(A().name(a)));
    return names.length ? `👤 ${names.join(', ')} (${names.length}/${D.MANAGER_SOLO_MAX})` : 'Chưa phụ trách ai';
  }

  function staff(host) {
    const s = G.state;
    const mgrOpen = s.officeLevel >= D.MANAGER_MIN_LEVEL;
    host.appendChild(U.el('<h4 class="section-title mt-1">Đang làm việc</h4>'));
    if (!s.staff.length) host.appendChild(U.el('<p class="text-xs font-semibold text-ink/60">Chưa có nhân viên nào.</p>'));
    s.staff.forEach((st) => {
      const row = staffRow(st, [
        ...(st.role === 'manager' ? [['📋 Phân công', 'btn-lav', () => assignDialog(st)]] : []),
        ['Cho nghỉ việc', 'btn-rose', async () => {
          const ok = await UI.confirm({ title: 'Cho nghỉ việc?', message: `${U.esc(st.name)} sẽ nhận trợ cấp ${U.money(st.salary * 0.5)}.`, confirm: 'Cho nghỉ', danger: true });
          if (ok) { Co().fire(st); Ph.refresh(); }
        }],
      ]);
      if (st.role === 'manager') row.querySelector('[data-extra]').innerHTML = `<p class="mt-0.5 rounded border-2 border-ink/40 bg-sky2 px-1 text-[10px] font-bold">${managedText(st)}</p>`;
      host.appendChild(row);
    });
    host.appendChild(U.el('<h4 class="section-title mt-3">Ứng viên huấn luyện viên</h4>'));
    (s.recruit.trainers || []).forEach((st) => host.appendChild(staffRow(st, [['Tuyển', 'btn-mint', () => { const r = Co().hireStaff(st); UI.toast(r.msg, r.ok ? 'ok' : 'warn'); Ph.refresh(); }]])));
    if (!(s.recruit.trainers || []).length) host.appendChild(U.el('<p class="text-xs font-semibold text-ink/60">Hết ứng viên đợt này.</p>'));
    // Stylist cố định: mở cùng Phòng Tạo Hình
    const sOpen = G.Styling.roomOpen();
    host.appendChild(U.el(`<h4 class="section-title mt-3">Ứng viên stylist ${sOpen ? '' : '🔒'}</h4>`));
    if (!sOpen) host.appendChild(U.el(`<p class="rounded-lg border-2 border-dashed border-ink/40 bg-cream px-2 py-1.5 text-[11px] font-bold">🔒 Mở khi công ty đạt cấp ${D.STYLE_ROOM_LEVEL}<span class="note">Stylist mở cùng Phòng Tạo Hình. Có stylist riêng thì mỗi lần ra mắt công chúng chỉ tốn tiền thuê đồ.</span></p>`));
    G.Styling.pool().forEach((st) => host.appendChild(staffRow(st, [['Tuyển', 'btn-mint', () => { const r = Co().hireStaff(st); UI.toast(r.msg, r.ok ? 'ok' : 'warn'); Ph.refresh(); G.Office.refresh(); }]])));
    if (sOpen && !G.Styling.pool().length) host.appendChild(U.el('<p class="text-xs font-semibold text-ink/60">Hết ứng viên đợt này.</p>'));
    host.appendChild(U.el(`<h4 class="section-title mt-3">Ứng viên quản lý ${mgrOpen ? '' : '🔒'}</h4>`));
    if (!mgrOpen) {
      host.appendChild(U.el(`<p class="rounded-lg border-2 border-dashed border-ink/40 bg-cream px-2 py-1.5 text-[11px] font-bold">🔒 Mở khi công ty đạt cấp ${D.MANAGER_MIN_LEVEL}<span class="note">Mỗi quản lý phụ trách tối đa ${D.MANAGER_SOLO_MAX} nghệ sĩ solo/diễn viên hoặc 1 nhóm nhạc.</span></p>`));
      return;
    }
    (s.recruit.managers || []).forEach((st) => host.appendChild(staffRow(st, [['Tuyển', 'btn-mint', () => { const r = Co().hireStaff(st); UI.toast(r.msg, r.ok ? 'ok' : 'warn'); Ph.refresh(); }]])));
  }

  function assignDialog(m) {
    const s = G.state;
    const body = document.createElement('div');
    let mode = m.assign.groupId ? 'group' : 'solo';
    let pickG = m.assign.groupId, pickA = m.assign.artists.slice();
    const md = UI.modal({ title: `📋 Phân công: ${U.esc(m.name)}`, body, headClass: 'bg-sky2' });
    const render = () => {
      const solos = s.artists.filter((a) => !a.groupId);
      const takenA = (id) => Co().managers().some((x) => x !== m && x.assign.artists.includes(id));
      const takenG = (id) => Co().managers().some((x) => x !== m && x.assign.groupId === id);
      body.innerHTML = `<div class="grid grid-cols-2 gap-1"><button class="chip-select" data-m="solo" aria-pressed="${mode === 'solo'}">Solo / Diễn viên (≤${D.MANAGER_SOLO_MAX})</button><button class="chip-select" data-m="group" aria-pressed="${mode === 'group'}">1 nhóm nhạc</button></div>
        <div class="mt-2 space-y-1.5" data-l></div>
        
        <button class="btn btn-peach mt-2 w-full" data-save>Lưu phân công</button>`;
      body.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { mode = b.dataset.m; render(); }));
      const l = body.querySelector('[data-l]');
      if (mode === 'group') {
        if (!s.groups.length) l.innerHTML = '<p class="text-xs font-semibold text-ink/60">Chưa có nhóm nhạc.</p>';
        s.groups.forEach((g) => {
          const t = takenG(g.id);
          const b = U.el(`<button class="chip-select w-full justify-between px-2 text-left text-xs ${t ? 'opacity-50' : ''}" aria-pressed="${pickG === g.id}" ${t ? 'disabled' : ''}>👥 ${U.esc(g.name)} · ${g.members.length} người${t ? ' (đã có quản lý)' : ''}</button>`);
          b.onclick = () => { pickG = g.id; render(); };
          l.appendChild(b);
        });
      } else {
        if (!solos.length) l.innerHTML = '<p class="text-xs font-semibold text-ink/60">Không có nghệ sĩ solo.</p>';
        solos.forEach((a) => {
          const t = takenA(a.id);
          const on = pickA.includes(a.id);
          const b = U.el(`<button class="chip-select w-full px-2 text-left text-xs ${t ? 'opacity-50' : ''}" aria-pressed="${on}" ${t ? 'disabled' : ''}>${on ? '☑' : '☐'} ${U.esc(A().name(a))} ${a.status === 'debuted' ? ` · ${CAREER[a.career]}` : ''}${t ? ' (đã có quản lý)' : ''}</button>`);
          b.onclick = () => {
            if (on) pickA = pickA.filter((x) => x !== a.id);
            else if (pickA.length >= D.MANAGER_SOLO_MAX) return UI.toast(`Tối đa ${D.MANAGER_SOLO_MAX} nghệ sĩ solo/diễn viên.`, 'warn');
            else pickA.push(a.id);
            render();
          };
          l.appendChild(b);
        });
      }
      body.querySelector('[data-save]').onclick = () => {
        const r = Co().assign(m, mode === 'group' ? { groupId: pickG } : { artists: pickA });
        UI.toast(r.msg, r.ok ? 'ok' : 'warn');
        if (r.ok) { md.close(); Ph.refresh(); }
      };
    };
    render();
  }

  function artist(host) {
    const s = G.state;
    const full = !Co().hasRoom('artist');
    if (full) host.appendChild(U.el(`<p class="rounded-lg border-2 border-rose bg-[#FFE6E8] px-2 py-1.5 text-[11px] font-bold text-rose">Đã đủ ${Co().capacity('artist')} nghệ sĩ.<span class="note">Lên cấp công ty trong app Nhà đất để ký thêm.</span></p>`));
    (s.recruit.artists || []).forEach((a) => {
      const card = U.el(`<div class="px-card-flat bg-white p-2">
        <div class="flex items-center gap-2"><span data-av></span>
          <div class="min-w-0 flex-1"><p class="truncate text-xs font-extrabold">${U.esc(a.realName)}</p>
          <p class="text-[11px] font-extrabold">${U.esc(G.Career.line(a))}</p>
          <p class="text-[10px] font-bold text-ink/60">${A().age(a)} tuổi · ${a.gender} · ${G.Fans.fmt(a.fans)} fan · DT ${a.reputation}</p>
          <p class="text-[10px] font-bold text-ink/50">${U.esc(a.freeReason)} ${U.esc(a.prevAgency)}</p>
          <div class="mt-0.5 flex flex-wrap gap-1">${statChips(a)}</div></div></div>
        <div class="mt-2 flex gap-2"><button class="btn btn-sm flex-1" data-view>Hồ sơ</button><button class="btn btn-sm btn-butter flex-[2]" data-sign ${full ? 'disabled' : ''}>📜 Ký hợp đồng (${U.moneyShort(a.signFee)})</button></div>
      </div>`);
      card.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 44, 'happy', 'rounded-md bg-cream shrink-0'));
      card.querySelector('[data-view]').onclick = () => G.Profile.open(a, { preview: true });
      card.querySelector('[data-sign]').onclick = () => {
        if (!G.canAfford(a.signFee)) return UI.toast(`Cần ${U.money(a.signFee)} phí ký hợp đồng.`, 'warn');
        G.Contract.open(a, () => { Ph.refresh(); G.Office.refresh(); }, { freeAgent: true });
      };
      host.appendChild(card);
    });
    if (!(s.recruit.artists || []).length) host.appendChild(U.el('<p class="text-xs font-semibold text-ink/60">Tuần này chưa có nghệ sĩ tự do nào phù hợp.</p>'));
  }

  /* ----- Tuyển sinh toàn cầu ----- */
  function global(host) {
    const s = G.state, Gl = G.Global, g = Gl.now();
    if (!Gl.open()) { host.appendChild(U.el(`<p class="rounded-lg border-2 border-dashed border-ink/40 bg-cream px-2 py-1.5 text-[12px] font-bold">🔒 Mở khi công ty đạt cấp ${D.GLOBAL_LEVEL}<span class="note">Đoàn tuyển sinh sang nước ngoài tìm thực tập sinh giỏi hơn mặt bằng chung, nói tiếng bản ngữ.</span></p>`)); return; }
    if (g && !g.pool) {
      const l = Gl.land(g.land), done = U.clamp((s.day - g.start) / (g.ready - g.start), 0, 1);
      host.appendChild(U.el(`<div class="px-card-flat p-2" style="background:${l.color}"><p class="text-[13px] font-extrabold">✈️ Đoàn đang tuyển ở ${l.city}</p><span class="stat-bar mt-1 block"><span style="width:${Math.max(6, done * 100)}%;background:#7ED6A5"></span></span><p class="mt-1 text-[11px] font-bold text-ink/60">Có kết quả ngày ${U.fmtDate(g.ready)}</p></div>`));
      return;
    }
    if (g && g.pool && g.pool.length) {
      const l = Gl.land(g.land), full = !Co().hasRoom('trainee');
      host.appendChild(U.el(`<h4 class="section-title mt-1">Trúng tuyển ở ${l.city}</h4>`));
      host.appendChild(U.el(`<p class="text-[11px] font-bold text-ink/60">Chốt trước ngày ${U.fmtDate(g.until)}${full ? ' · <span class="text-rose">Trụ sở đã đủ thực tập sinh</span>' : ''}</p>`));
      g.pool.forEach((a) => {
        const card = U.el(`<div class="px-card-flat p-2" style="background:${l.color}66"><div class="flex items-center gap-2"><span data-av></span><div class="min-w-0 flex-1"><p class="truncate text-[13px] font-extrabold">${U.esc(a.realName)}</p>
          <p class="text-[11px] font-bold text-ink/60">${A().age(a)} tuổi · ${a.gender} · ${U.esc(a.hometown)}, ${U.esc(a.nationality)}</p><div class="mt-0.5 flex flex-wrap gap-1">${statChips(a)}</div>
          <p class="mt-0.5 text-[11px] font-bold">🗣️ ${a.languages.map(U.esc).join(', ')}</p>${a.talents.length ? `<p class="text-[11px] font-bold text-[#7C5CFF]">✦ ${a.talents.map((t) => D.TALENTS[t].name).join(', ')}</p>` : ''}</div></div>
          <div class="mt-2 flex gap-2"><button class="btn btn-sm flex-1" data-view>Hồ sơ</button><button class="btn btn-sm btn-mint flex-1" data-hire ${full ? 'disabled' : ''}>Ký (${U.moneyShort(D.GLOBAL_FEE)})</button></div></div>`);
        card.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 48, 'happy', 'rounded-md bg-cream shrink-0'));
        card.querySelector('[data-view]').onclick = () => G.Profile.open(a, { preview: true });
        card.querySelector('[data-hire]').onclick = () => { const r = Gl.sign(a); UI.toast((r.ok ? '🎉 ' : '') + r.msg, r.ok ? 'ok' : 'warn'); Ph.refresh(); G.Office.refresh(); };
        host.appendChild(card);
      });
      return;
    }
    const no = Gl.why();
    host.appendChild(U.el(`<h4 class="section-title mt-1">Mở vòng tuyển sinh ở nước ngoài<span class="note" data-h="Tuyển sinh toàn cầu">Đoàn đi ${D.GLOBAL_DAYS} ngày, mang về ba tới bốn hồ sơ. Các bạn có chỉ số khởi điểm cao hơn, nói tiếng bản ngữ, nhưng ít biết tiếng Việt: cho học tiếng thì mới thân được với đồng nghiệp. Bạn dưới 18 tuổi vẫn đi học buổi sáng ở trường quốc tế.</span></h4>`));
    if (no) host.appendChild(U.el(`<p class="text-[12px] font-bold text-ink/60">${U.esc(no)}.</p>`));
    D.GLOBAL_LANDS.forEach((l) => {
      const b = U.el(`<button class="btn w-full justify-between text-left ${no ? 'opacity-60' : ''}" style="background:${l.color}"><span class="min-w-0"><span class="block text-[14px] font-extrabold">${l.nation}</span><span class="block text-[11px] font-bold text-ink/65">${l.city} · nổi bật ${l.top.map((k) => D.STATS[k].name.toLowerCase()).join(', ')}</span></span><span class="shrink-0 text-[13px]">${U.moneyShort(l.cost)}</span></button>`);
      b.onclick = async () => {
        if (no) { UI.toast(no + '.', 'warn'); return; }
        const ok = await UI.confirm({ title: `Tuyển sinh ở ${l.city}?`, message: `Chi ${U.money(l.cost)} cho chuyến đi ${D.GLOBAL_DAYS} ngày.`, confirm: 'Lên đường' });
        if (!ok) return;
        const r = Gl.start(l.key); UI.toast((r.ok ? '✈️ ' : '') + r.msg, r.ok ? 'ok' : 'warn'); Ph.refresh(); G.Office.updateClock();
      };
      host.appendChild(b);
    });
  }

  Apps.recruitTab = (k) => { tab = k; };
  Apps.openRecruit = (k) => { if (k) tab = k; Ph.open('recruit'); };
  Ph.register('recruit', {
    label: 'Tuyển dụng', icon: 'recruit', bg: 'bg-lav', title: 'Tuyển dụng', render(el) {
      const s = G.state;
      recruit(el);
      if (!s.seen.hrIntro) {
        s.seen.hrIntro = true;
        G.NPC.dialog('hr', { steps: [
          { text: `Chào Chủ tịch, em là ${U.esc(G.NPC.get('hr').name)} bên phòng Nhân sự. Từ giờ mọi việc tuyển người cứ giao em nha!`, expr: 'joy' },
          { text: 'App có 3 mục: <b>Thực tập sinh</b> để tìm gương mặt mới, <b>Nhân viên</b> để thuê huấn luyện viên và quản lý, còn <b>Nghệ sĩ</b> là người đã có kinh nghiệm muốn ký hợp đồng.', tip: `Quản lý mở khi công ty lên cấp ${D.MANAGER_MIN_LEVEL}. Mỗi tuần danh sách ứng viên sẽ được làm mới.` },
        ] });
      }
    },
  });
})();
