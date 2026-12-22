/* NPC thư ký: dẫn phần mở đầu, hướng dẫn chơi và luôn có mặt ở Phòng CEO.
   Mọi nhân vật gọi người chơi là "sếp", thư ký xưng "em". */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;

  const NAMES = ['Thu', 'Hạnh', 'Ngân', 'Trâm', 'Linh', 'Yến', 'Diệp', 'My', 'Hà', 'Quyên'];

  const Sec = (G.Secretary = {});

  /* Tạo thư ký mới cho một ván chơi */
  Sec.create = function () {
    const ap = G.Sprites.randomAppearance('Nữ');
    Object.assign(ap, {
      hairStyle: U.pick(['topbun', 'ponytail', 'bob', 'halfup', 'longcurtain']),
      outfit: U.pick(['blouse', 'cardigan']),
      bottomType: 'skirt',
      bottom: U.pick([5, 6, 10, 15]),
      accessory: U.pick(['none', 'hairpin', 'none']),
      extra: U.pick(['none', 'necklace']),
      shoeType: 'sneaker',
      socks: 2,
      tips: null,
      streak: null,
    });
    return { name: U.pick(NAMES), appearance: ap };
  };

  /* Thư ký của ván hiện tại (tạo bù cho bản lưu cũ chưa có) */
  Sec.get = function () {
    if (G.state) {
      if (!G.state.secretary) { G.state.secretary = Sec.create(); G.autosave(); }
      return G.state.secretary;
    }
    if (!G.pendingSecretary) G.pendingSecretary = Sec.create();
    return G.pendingSecretary;
  };


  /* Khung hội thoại: chân dung thư ký + bong bóng lời thoại.
     step: { title?, text, tip?, expr? }, opts: { index, total, buttons: [{ label, kind, onClick }] } */
  function sceneHTML(npc, step, opts) {
    const dots = opts.total > 1
      ? `<div class="flex justify-center gap-1.5" aria-hidden="true">${Array.from({ length: opts.total }, (_, k) => `<span class="h-2 rounded-full border-2 border-ink ${k === opts.index ? 'w-5 bg-peach' : 'w-2 bg-white'}"></span>`).join('')}</div>`
      : '';
    return `
      <div class="space-y-3">
        <div class="flex items-end gap-3">
          <div class="relative flex h-[132px] w-[88px] shrink-0 items-end justify-center rounded-xl border-[3px] border-ink ${npc.bg || 'bg-butter'}" data-portrait>
            <span class="absolute -bottom-3 left-1/2 max-w-[120px] -translate-x-1/2 truncate whitespace-nowrap rounded-md border-2 border-ink bg-white px-1.5 text-[11px] font-bold">${U.esc(npc.tag)}</span>
          </div>
          <div class="speech min-w-0 flex-1">
            ${step.title ? `<p class="font-pixel mb-1 text-[20px] leading-none">${step.title}</p>` : ''}
            <p class="text-[13px] font-semibold leading-relaxed">${step.text}</p>
          </div>
        </div>
        ${step.detail ? `<div class="mt-4">${step.detail}</div>` : ''}
        ${step.tip ? `<p class="mt-4 rounded-lg border-2 border-dashed border-ink/40 bg-cream px-3 py-2 text-xs font-bold leading-relaxed text-ink/80">💡 ${step.tip}</p>` : '<div class="h-1"></div>'}
        ${dots}
        <div class="flex flex-wrap gap-2" data-buttons></div>
      </div>`;
  }

  /* Hiện một chuỗi lời thoại. Trả về modal. */
  Sec.npc = () => { const sec = Sec.get(); return { name: sec.name, tag: `Thư ký ${sec.name}`, appearance: sec.appearance, bg: 'bg-butter' }; };
  Sec.dialog = function ({ title, steps, closable = true, finalLabel = 'Đã hiểu!', skipLabel = 'Bỏ qua', onDone, extraButtons, npc, headClass, finalClass }) {
    const sec = npc || Sec.npc();
    let i = 0;
    let finished = false;
    const body = document.createElement('div');
    const m = UI.modal({
      title: title || `💼 ${U.esc(sec.tag)}`,
      body,
      closable,
      headClass,
      onClose: () => { if (!finished) { finished = true; onDone && onDone(false); } },
    });
    const done = (completed) => { finished = true; m.close(); onDone && onDone(completed); };
    const render = () => {
      const st = steps[i];
      const last = i === steps.length - 1;
      body.innerHTML = sceneHTML(sec, st, { index: i, total: steps.length });
      const c = document.createElement('canvas');
      c.width = 32; c.height = 48;
      c.style.width = '80px'; c.style.height = '120px';
      body.querySelector('[data-portrait]').prepend(c);
      G.Anim.register(c, () => ({ ap: sec.appearance, expr: st.expr || 'happy' }));
      const bar = body.querySelector('[data-buttons]');
      const btn = (label, cls, fn) => {
        const b = U.el(`<button class="btn ${cls}">${label}</button>`);
        b.onclick = fn;
        bar.appendChild(b);
        return b;
      };
      if (i > 0) btn('← Quay lại', 'flex-1', () => { i--; render(); });
      else if (steps.length > 1 && closable) btn(skipLabel, 'flex-1', () => done(false));
      if (last && extraButtons) extraButtons.forEach((x) => btn(x.label, x.cls || 'flex-1', () => { finished = true; m.close(); x.onClick(); }));
      const next = btn(last ? finalLabel : 'Tiếp theo →', `${last && finalClass ? finalClass : 'btn-peach'} flex-[2]`, () => { if (last) done(true); else { i++; render(); } });
      next.focus({ preventScroll: true });
    };
    render();
    return m;
  };

  /* Phần mở đầu: sau khi đặt tên công ty, trước khi chọn thực tập sinh */
  Sec.intro = function (ceo, onDone) {
    const sec = Sec.get();
    const office = D.OFFICES[0];
    Sec.dialog({
      title: '🌱 Ngày đầu nhậm chức',
      closable: false,
      finalLabel: 'Xem hồ sơ ứng viên',
      steps: [
        { text: `Chào sếp! Em là ${U.esc(sec.name)}, thư ký của ${U.esc(ceo.companyName)}. Từ hôm nay em sẽ phụ sếp lo giấy tờ, lịch trình và sổ sách nha.`, expr: 'joy' },
        { text: `Công ty mình mới thành lập nên đang thuê tạm ${U.esc(office.name.toLowerCase())}, tiền thuê ${U.moneyShort(office.rent)} mỗi tháng. Chỗ hơi chật, chỉ đủ cho ${office.capacity} thực tập sinh thôi ạ.`, expr: 'normal' },
        { text: `Vốn ban đầu là ${U.money(D.START_MONEY)}. Tiền thuê, trợ cấp và phí đào tạo đều trừ vào đây, nên mình chi tiêu khéo một chút nha sếp.`, expr: 'normal' },
        { text: `Việc đầu tiên là tuyển người! Em đã lọc được 6 hồ sơ. Sếp xem kỹ chỉ số, tài năng rồi chọn tối đa ${D.START_PICKS} bạn nha.`, tip: 'Bấm vào thẻ ứng viên để xem hồ sơ chi tiết. Không ưng thì bấm "Đổi lượt khác".', expr: 'happy' },
      ],
      onDone: () => onDone && onDone(),
    });
  };

  /* Sau khi nhận thực tập sinh: thư ký hỏi có cần hướng dẫn không */
  Sec.welcome = function () {
    const s = G.state;
    const names = s.artists.map((a) => G.Artists.name(a)).join(' và ');
    Sec.dialog({
      title: `Chào mừng sếp tới ${U.esc(s.ceo.companyName)}!`,
      finalLabel: '📖 Nghe em hướng dẫn',
      extraButtons: [{ label: 'Tự khám phá', onClick: () => { s.tutorialSeen = true; G.autosave(); } }],
      steps: [
        { text: `Xong rồi sếp! ${U.esc(names)} đã chính thức về công ty mình. Hai bạn đang hồi hộp lắm đó.`, expr: 'joy' },
        { text: 'Lần đầu làm Chủ tịch chắc còn bỡ ngỡ. Sếp có muốn em hướng dẫn nhanh cách xếp lịch, giữ sức cho các bạn và quản lý tiền không?', expr: 'happy' },
      ],
      onDone: (completed) => { if (completed) G.Tutorial.open(); },
    });
  };

  /* Bấm vào thư ký ở Phòng CEO */
  Sec.talk = function () {
    const s = G.state;
    const tired = s.artists.filter((a) => !a.hospital && a.stats.stamina <= 30);
    const idle = s.artists.filter((a) => G.Artists.available(a) && !G.Schedule.forArtist(a.id).some((e) => e.end >= s.day));
    const ready = s.artists.filter((a) => a.status === 'trainee' && !a.contract && G.Artists.canDebut(a).ok);
    const names = (l) => U.esc(l.slice(0, 4).map((a) => G.Artists.name(a)).join(', ')) + (l.length > 4 ? ` và ${l.length - 4} bạn nữa` : '');
    const tips = [];
    if (s.money < 0) tips.push('Sếp ơi, tài khoản đang âm rồi! Mình nên vay ngân hàng hoặc bớt lịch tập lại ạ.');
    if (tired.length) tips.push(`${names(tired)} đang đuối sức lắm, sếp cho nghỉ ngơi vài buổi nha.`);
    if (idle.length) tips.push(`${names(idle)} chưa có lịch tập. Sếp bấm "Lên lịch nghệ sĩ" để xếp nha.`);
    if (ready.length) tips.push(`${names(ready)} đã thực tập đủ ${D.MIN_TRAINING_DAYS} ngày, có thể cho ra mắt rồi đó sếp!`);
    const hidden = s.artists.filter((a) => a.status !== 'debuted' && !a.publicized);
    if (hidden.length) tips.push(`${names(hidden)} chưa được công khai nên chưa có fan. Sếp mở app Phở bò đăng bài công khai nha.`);
    const fd = [...s.artists, ...s.groups].find((e) => G.Fans.canFandom(e));
    if (fd) tips.push(`${U.esc(G.Fans.name(fd))} đủ fan để lập fandom rồi! Vào mục Fandom trong app Phở bò để đặt tên và chọn lightstick nha sếp.`);
    const next = s.officeLevel < D.OFFICE_MAX ? s.officeLevel + 1 : 0;
    if (next && G.Facility.canMove(next).ok) tips.push(`Công ty đủ điều kiện lên <b>cấp ${next}</b> rồi! Sếp mở app Nhà đất để chuyển trụ sở nha.`);
    else if (next && (!G.Company.hasRoom('artist') || !G.Company.hasRoom('trainee'))) tips.push(`Trụ sở kín chỗ cho ${G.Company.hasRoom('trainee') ? 'nghệ sĩ' : 'thực tập sinh'} rồi sếp. Sếp xem điều kiện lên cấp trong app Nhà đất nha.`);
    const up = D.PRACTICE_ROOMS.find((k) => G.Facility.canUpgrade(k).ok && D.ROOM_COST[G.Facility.level(k) + 1] < s.money / 4);
    if (up) tips.push(`${D.ROOMS[up].name} còn thô sơ quá. Sếp vào phòng bấm <b>Nâng cấp</b> để sắm thêm đồ cho các bạn tập nha.`);
    // Lúc rảnh thì nói chuyện phiếm; có việc cần báo thì thỉnh thoảng mới tán gẫu trước
    const chat = !tips.length || U.chance(0.25) ? U.pick(D.SEC_CHAT) : null;
    Sec.dialog({
      finalLabel: 'Cảm ơn em',
      extraButtons: [{ label: '📖 Hướng dẫn lại', onClick: () => G.Tutorial.open() }],
      steps: [
        ...(chat ? [{ text: chat, expr: 'happy' }] : []),
        ...(tips.length ? [{ text: tips[0], expr: s.money < 0 || tired.length ? 'normal' : 'happy' }] : []),
      ],
    });
  };
})();
