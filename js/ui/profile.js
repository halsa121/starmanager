/* Hồ sơ nghệ sĩ: khung pixel lớn, bong bóng thoại, tim thân thiết, 3 tab */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;

  const P = (G.Profile = {});

  P.open = function (a, opts = {}) {
    const preview = !!opts.preview;
    const s = G.state;
    const day = s ? s.day : 0;
    let tab = 'info';
    let speech = preview ? A().line(a, 'candidate') : A().moodLine(a);
    let exprOverride = null, exprTimer = null;
    let editingName = false;

    const body = document.createElement('div');
    const m = UI.modal({
      title: preview ? 'Hồ sơ ứng viên' : 'Hồ sơ nghệ sĩ',
      body,
      bodyClass: 'flex-1 overflow-y-auto',
      className: 'modal-duo',
      onClose: () => { clearTimeout(exprTimer); if (!preview) G.Office.refresh(); },
    });

    const setJoy = (ms = 2500) => {
      exprOverride = 'joy';
      clearTimeout(exprTimer);
      exprTimer = setTimeout(() => { exprOverride = null; }, ms);
    };

    function header() {
      const ceoPts = a.closeness.ceo || 0;
      const hearts = A().hearts(ceoPts);
      return `
        <div class="relative border-b-[3px] border-ink px-3 pb-3 pt-3" style="background:repeating-linear-gradient(45deg,#FFE6DF 0 8px,#FFF1EC 8px 16px)">
          <div class="flex items-end gap-3">
            <div class="relative shrink-0 rounded-xl border-[3px] border-ink bg-cream" style="width:136px;height:200px;box-shadow:0 4px 0 #3B2B2B">
              <div class="absolute inset-x-0 bottom-0 h-10 rounded-b-lg bg-[#F2E2CF]"></div>
              <div class="absolute left-1/2 top-1 -translate-x-1/2" data-bigsprite></div>
            </div>
            <div class="min-w-0 flex-1 pb-1">
              <div class="speech mb-3 text-[13px]" aria-live="polite">${U.esc(speech)}</div>
              <p class="truncate text-lg font-extrabold leading-tight">${U.esc(A().name(a))}</p>
              ${a.stageName ? `<p class="truncate text-[11px] font-bold text-ink/60">Tên thật: ${U.esc(a.realName)}</p>` : ''}
              <div class="mt-1 flex flex-wrap gap-1">${UI.statusBadge(a)}${G.Career.debutText(a) === 'Chưa debut' ? '' : `<span class="chip bg-white">📅 ${G.Career.debutText(a)}</span>`}${preview ? '' : G.Eval.badge(a, true)}${a.lineup && a.status === 'trainee' ? '<span class="chip bg-butter">★ Đội hình dự bị</span>' : ''}${a.titles.map((t) => `<span class="chip bg-butter" title="${D.titleHow(t)}">🏆 ${D.MAX_TITLES[t]}</span>`).join('')}</div>
              ${preview ? '' : `<div class="mt-2">
                <p class="text-[10px] font-extrabold uppercase text-ink/60">Thân thiết với Chủ tịch</p>
                <div class="flex flex-wrap items-center gap-x-1">${UI.hearts(ceoPts)}<span class="whitespace-nowrap text-[11px] font-bold text-ink/70">${A().heartLabel(hearts)}</span></div>
              </div>`}
            </div>
          </div>
        </div>`;
    }

    function actions() {
      if (preview) return '';
      const isTrainee = a.status === 'trainee';
      return `
        <div class="grid grid-cols-4 gap-2 border-b-[3px] border-ink bg-white px-3 py-3">
          <button class="btn btn-sm flex-col gap-0 py-1.5 btn-sky" data-act="talk"><span class="text-base">💬</span>Trò chuyện</button>
          <button class="btn btn-sm flex-col gap-0 py-1.5 btn-peach" data-act="gift" title="${U.money(D.GIFT_COST)}"><span class="text-base">🎁</span>Tặng quà</button>
          <button class="btn btn-sm flex-col gap-0 py-1.5 btn-lav" data-act="care"><span class="text-base">✨</span>Nhan sắc</button>
          ${isTrainee
            ? (() => {
              const can = A().canDebut(a, day);
              const label = a.contract ? 'Ký lại' : can.ok ? 'Ra mắt' : can.left ? `Còn ${can.left} ngày` : 'Hết chỗ';
              return `<button class="btn btn-sm flex-col gap-0 py-1.5 ${can.ok ? 'btn-butter' : 'opacity-60'}" data-act="debut" ${a.hospital ? 'disabled' : ''} aria-label="${can.ok ? label : `Ra mắt: ${can.why}`}"><span class="text-base">🎤</span>${label}</button>`;
            })()
            : `<button class="btn btn-sm flex-col gap-0 py-1.5 btn-butter" data-act="contract"><span class="text-base">📜</span>Hợp đồng</button>`}
        </div>
        <div class="grid grid-cols-2 gap-2 border-b-[3px] border-ink bg-cream px-3 py-2">
          <button class="btn btn-sm ${a.account ? 'btn-mint' : ''}" data-act="account" aria-pressed="${a.account}" title="Cho phép nghệ sĩ mở tài khoản Phở bò riêng">📱 Tài khoản riêng: ${a.account ? 'Cho phép' : 'Hạn chế'}</button>
          <button class="btn btn-sm btn-rose" data-act="fire">🚪 Cho thôi việc</button>
        </div>`;
    }

    function tabs() {
      if (preview) return '';
      const t = (k, l) => `<button class="tab" role="tab" data-tab="${k}" aria-selected="${tab === k}">${l}</button>`;
      return `<div class="flex border-b-[3px] border-ink bg-cream" role="tablist">${t('info', 'Thông tin')}${t('proj', 'Dự án')}${t('diary', 'Nhật ký')}${t('rel', 'Quan hệ')}</div>`;
    }

    const row = (label, value) => `<div class="flex gap-2 border-b border-dashed border-ink/20 py-1.5 text-[13px]"><span class="w-[92px] shrink-0 font-bold text-ink/60">${label}</span><span class="min-w-0 flex-1 font-semibold">${value}</span></div>`;

    /* Màn hình rộng: chỉ số nằm dưới chân dung; màn hẹp: nằm cuối thẻ Thông tin */
    const statsBlock = () => `<h4 class="section-title mb-2">Chỉ số</h4><div class="space-y-1.5">${D.STAT_KEYS.map((k) => UI.statBar(k, a.stats[k])).join('')}</div>`;

    function infoTab() {
      const age = A().age(a, day);
      const dob = `${U.p2(a.dob.d)}/${U.p2(a.dob.m)}/${a.dob.y}`;
      const term = a.status === 'debuted' && a.contract
        ? row('Hợp đồng còn', `${U.duration(a.contract.endDay - day)} <span class="text-ink/50">(đến ${U.fmtDate(a.contract.endDay)})</span>`)
        : row('Thời gian thực tập', (() => {
          const can = A().canDebut(a, day);
          const note = a.contract || preview ? '' : can.ok
            ? ' <span class="chip bg-mint">Đủ điều kiện ra mắt</span>'
            : ` <span class="text-ink/50">(${can.busy ? can.busy.toLowerCase() : can.left ? `cần thêm ${can.left} ngày để ra mắt` : 'đủ ngày, nhưng trụ sở đã đủ số nghệ sĩ'})</span>`;
          return (day - a.joinDay > 0 ? U.duration(day - a.joinDay) : 'Mới vào hôm nay') + note;
        })());
      const stageVal = editingName
        ? `<form class="flex gap-1" data-nameform><input class="field px-2 py-1 text-xs" name="stage" maxlength="20" value="${U.esc(a.stageName)}" placeholder="${U.esc(a.realName)}" aria-label="Nghệ danh" /><button class="btn btn-sm btn-mint" type="submit">Lưu</button><button class="btn btn-sm" type="button" data-cancelname>Hủy</button></form>`
        : `${a.stageName ? U.esc(a.stageName) : '<span class="text-ink/50">Chưa đặt (dùng tên thật)</span>'} ${preview ? '' : '<button class="ml-1 rounded border-2 border-ink bg-butter px-1 text-[11px] font-bold" data-editname aria-label="Sửa nghệ danh">✎ Sửa</button>'}`;
      const talents = a.talents.length
        ? a.talents.map((t) => `<span class="chip bg-lav" title="${U.esc(D.TALENTS[t].desc)}">✦ ${D.TALENTS[t].name}</span>`).join(' ')
        : '<span class="text-ink/50">Không có</span>';
      const notes = [];
      if (a.braces) notes.push(`😬 Đang niềng răng, còn ${a.braces.until - day} ngày`);
      if (a.recovery) notes.push(`${a.recovery.ban ? '⚠️ Tạm ngừng hoạt động' : `🩹 Hồi phục sau ${a.recovery.label}`} tới ${U.fmtDate(a.recovery.until)}`);
      if (a.hospital) notes.push(`🏥 Nằm viện tới ${U.fmtDate(a.hospital.until)}`);
      return `
        <div class="px-4 py-3">
          ${notes.length ? `<div class="mb-2 rounded-lg border-2 border-ink bg-[#FFF0F1] px-2 py-1.5 text-xs font-bold">${notes.join('<br/>')}</div>` : ''}
          ${preview ? '' : `<div class="mb-2"><div class="mb-1 flex items-center justify-between"><span class="text-[12px] font-extrabold text-ink/60">Lịch hôm nay</span><button class="chip bg-lav" data-act="plan">📅 Thời khóa biểu</button></div><div data-slots></div></div>`}
          ${row('Tên thật', U.esc(a.realName))}
          ${row('Nghệ danh', stageVal)}
          ${roleRows()}
          ${row('Tuổi', `${age} tuổi · ${a.gender} · ${dob}`)}
          ${row('Quốc tịch', `${U.esc(a.nationality)} · ${U.esc(a.hometown)}`)}
          ${row('Chiều cao', `${a.height} cm · ${String(a.weight).replace('.', ',')} kg`)}
          ${row('Tính cách', a.personality.join(', '))}
          ${row('Sở thích', `<b>Thích:</b> ${a.likes.join(', ')} · <b>Ghét:</b> ${a.dislikes.join(', ')}`)}
          ${row('MBTI', a.mbti)}
          ${term}
          ${row('Tài năng', `<span class="flex flex-wrap gap-1">${talents}</span>`)}
          ${row('Ngôn ngữ', a.languages.join(', '))}
          ${preview ? '' : row('Áp lực', `${G.V5UI.stressBar(a)}<span class="mt-1 flex flex-wrap gap-1">${G.Vacation.of(a) ? `<span class="chip bg-sky2">🏖️ Đi nghỉ ${U.fmtDM(G.Vacation.of(a).start)}–${U.fmtDM(G.Vacation.of(a).end)}</span>` : '<button class="chip bg-sky2" data-act="vac">🏖️ Cho đi nghỉ</button>'}${G.Stress.of(a) >= 50 ? `<button class="chip bg-lav" data-act="counsel">💬 Chuyên gia tâm lý · ${U.moneyShort(D.COUNSEL_FEE)}</button>` : ''}</span>`)}
          ${preview ? '' : evalRow()}
          ${row('Danh tiếng', `<span class="flex items-center gap-2"><span class="stat-bar"><span style="width:${a.reputation}%;background:#FFB38A"></span></span><b class="tabular-nums">${a.reputation}</b></span>`)}
          ${row('Fan', `<b class="tabular-nums">${a.fans.toLocaleString('vi-VN')}</b> người hâm mộ<div class="mt-1">${G.Apps.fanBar(a)}</div>${a.fandom ? `<span class="chip mt-1" style="background:${(D.FANDOM_COLORS.find((c) => c.key === a.fandom.color) || {}).hex}">💖 Fandom ${U.esc(a.fandom.name)}</span>` : ''}`)}
          ${v2Rows()}
          <div class="duo-hide mt-4">${statsBlock()}</div>
          <p class="note mt-2 text-[11px] font-semibold text-ink/50">Thanh nhạc 100 mở khóa "Giọng hát thiên thần", Vũ đạo 100 mở khóa "Vũ vương".</p>
        </div>`;
    }

    /* Nghề (ca sĩ, diễn viên, thành viên nhóm nào) và ngày debut: luôn nằm đầu hồ sơ */
    function roleRows() {
      const out = [];
      out.push(row(G.Career.isPro(a) ? 'Nghề' : 'Hướng hoạt động', `<b>${G.Career.icon(a)} ${U.esc(G.Career.role(a).replace(/^Hướng (.)/, (m, c) => c.toUpperCase()))}</b>${A().age(a, day) < 18 ? ' · <span class="text-ink/60">Diễn viên nhí khi đóng phim</span>' : ''}`));
      out.push(row('Ngày debut', G.Career.debutRow(a)));
      return out.join('');
    }

    /* Lịch sử đánh giá thực tập sinh, kỷ niệm debut, giải nghệ */
    function evalRow() {
      const g = a.grade, out = [];
      if (a.status === 'trainee' && !a.contract) {
        const nx = G.Eval.nextDay(), nc = G.Eval.next(a);
        out.push(row('Đánh giá', `${g ? `<span class="flex flex-wrap items-center gap-1">${g.hist.map((h) => G.V5UI.classBadge(h.cls)).join('')}<span>Lớp ${g.cls}: ${D.CLASS_INFO[g.cls].name}</span></span>` : 'Chưa dự kỳ nào'}<span class="block">Trung bình 5 chỉ số: <b>${G.Eval.fmt(G.Eval.score(a))}</b></span><span class="note">Lớp tính theo trung bình cộng của thanh nhạc, vũ đạo, diễn xuất, ứng biến và ngoại hình: ${G.Eval.rule()}. ${nc ? `Bạn ấy cần thêm ${G.Eval.fmt(nc.need)} điểm trung bình để đủ lớp ${nc.cls}.` : 'Bạn ấy đã đủ điểm lớp A.'}</span>${nx ? `<span class="block text-[11px] text-ink/55">Kỳ tới: ${U.fmtDate(nx)}</span>` : ''}`));
      }
      const an = a.status === 'debuted' ? G.Anniversary.next(a) : null;
      if (an != null) out.push(row('Kỷ niệm', `Tròn ${G.Anniversary.years(a, an)} năm ra mắt vào ${U.fmtDate(an)}`));
      if (G.V5UI.canTalkRetire(a)) out.push(row('Tương lai', `<button class="chip bg-cream" data-act="retire">🎓 Bàn chuyện giải nghệ</button>`));
      return out.join('');
    }

    /* Thông tin V2: hướng hoạt động, công khai, nhóm/unit/vai trò, quản lý, ký túc xá, công việc */
    function v2Rows() {
      const out = [];
      if (a.status !== 'debuted') out.push(row('Công khai', a.publicized ? '<span class="chip bg-mint">🌱 Đã công khai</span>' : '<span class="text-ink/50">Chưa công khai<span class="note">Đăng bài trên Phở bò để công khai thực tập sinh.</span></span>'));
      if (preview) return out.join('') + (G.V4UI ? G.V4UI.familyRow(a, row) : '');
      const g = G.Company.groupOf(a);
      if (g) {
        const units = G.Company.unitsOf(a);
        out.push(row('Nhóm nhạc', `<b>${U.esc(g.name)}</b> <span class="text-ink/50">(${g.members.length} thành viên${g.status === 'debuted' ? '' : ', chưa ra mắt'})</span>${units.length ? `<br/>Unit: <b>${units.map((u) => U.esc(u.name)).join(', ')}</b>` : ''}`));
        out.push(row('Vai trò', `<span class="flex flex-wrap gap-1">${(g.roles[a.id] || []).map(G.Apps.roleChip).join('') || '<span class="text-ink/50">Chưa phân vai</span>'}</span>`));
      }
      const mgr = G.Company.managerOf(a);
      out.push(row('Quản lý', mgr ? `🧑‍💼 ${U.esc(mgr.name)}` : '<span class="text-ink/50">Chưa có</span>'));
      const room = G.Company.roomOf(a);
      const mates = G.Company.roommates(a);
      out.push(row('Ký túc xá', a.label ? `Ở khu tập thể của ${U.esc(G.Label.name(a))}` : a.home ? 'Đang ở nhà riêng' : room === undefined ? '<span class="text-rose">Chưa có phòng</span>' : `Phòng ${room + 1}${mates.length ? ` · ở cùng ${mates.map((x) => U.esc(A().name(x))).join(', ')}` : ''}`));
      out.push(G.V6UI.lifeRows(a, row));
      const ws = G.Works.forArtist(a.id).sort((x, y) => x.start - y.start).slice(0, 4);
      if (ws.length) out.push(row('Công việc', ws.map((w) => `<span class="block">• ${U.esc(w.title)} <span class="text-ink/50">(${U.esc(G.Works.phaseLabel(w))})</span></span>`).join('') + '<span class="text-[11px] text-ink/50">Xem đầy đủ ở tab Dự án</span>'));
      // V3: tài khoản riêng, mức hài lòng, scandal, hẹn hò, học ngoại ngữ
      out.push(row('Phở bò riêng', a.account ? '<span class="chip bg-mint">📱 Được phép</span> <span class="note">Có tài khoản Phở bò riêng thì fan tăng nhanh hơn nhưng dễ lỡ lời hơn.</span>' : '<span class="text-ink/50">Hạn chế<span class="note">Tài khoản Phở bò bị hạn chế thì chỉ đăng bài qua công ty.</span></span>'));
      if (a.status === 'debuted' && a.contract) {
        const sat = G.Drama.satisfaction(a);
        out.push(row('Mức hài lòng', `<span class="flex items-center gap-2"><span class="stat-bar"><span style="width:${sat.value}%;background:${sat.value < 35 ? '#E8505B' : '#7ED6A5'}"></span></span><b class="tabular-nums">${sat.value}</b></span>${sat.reasons.length ? `<span class="text-[11px] text-ink/60">Không vui vì: ${sat.reasons.map((r) => D.DISSATISFY[r]).join(', ')}</span>` : ''}${a.contract.noRenew ? '<br/><span class="chip bg-[#FFE6E8]">Sẽ rời công ty khi hết hạn</span>' : ''}`));
      }
      const scs = G.Drama.active(a);
      if (scs.length) out.push(row('Scandal', scs.map((x) => `<span class="block text-rose">🔥 ${U.esc(x.title)}</span>`).join('')));
      const partner = G.Drama.partnerOf(a);
      if (partner && (a.caughtWith || a.status === 'debuted' && G.state.scandals.some((x) => x.type === 'dating' && x.ref.id === a.id))) out.push(row('Hẹn hò', `💕 ${U.esc(A().name(partner))}${partner.outside ? ` <span class="text-ink/50">(${U.esc(G.Rivals.where(partner))})</span>` : ''}`));
      if (a.datingBan > day) out.push(row('Hẹn hò', `<span class="text-rose">Bị cấm hẹn hò tới ${U.fmtDate(a.datingBan)}</span>`));
      const lp = Object.entries(a.langProgress || {}).filter(([, v]) => v > 0);
      if (lp.length) out.push(row('Học ngoại ngữ', lp.map(([k, v]) => `${k}: ${Math.round(v / D.LANG_CLASS_SESSIONS * 100)}%`).join(' · ')));
      if (G.V4UI) out.push(G.V4UI.infoRows(a, row));
      return out.join('');
    }

    function diaryTab() {
      if (!a.diary.length) return '<p class="p-6 text-center text-sm font-semibold text-ink/60">Nhật ký còn trống.</p>';
      let html = '', lastDay = null;
      a.diary.forEach((e) => {
        if (e.day !== lastDay) {
          html += `<p class="mt-3 text-[11px] font-extrabold text-ink/60">${U.weekday(e.day)}, ${U.fmtDate(e.day)}</p>`;
          lastDay = e.day;
        }
        html += `<p class="mt-1 rounded-lg border-2 border-ink/80 bg-white px-2 py-1.5 text-[13px] font-semibold leading-snug">${G.AwardArt.bold(e.text)}</p>`;
      });
      return `<div class="px-4 pb-4 pt-1" data-diary>${html}</div>`;
    }

    function relTab() {
      const items = [];
      const ceoPts = a.closeness.ceo || 0;
      items.push(`<div class="px-card-flat flex items-center gap-3 bg-butter p-2">
        <span class="flex h-10 w-10 items-center justify-center rounded-md border-2 border-ink bg-white text-xl">👔</span>
        <div class="flex-1"><p class="text-sm font-extrabold">Chủ tịch <span class="text-[11px] font-bold text-ink/60">(là bạn)</span></p>
        <div class="flex items-center gap-1">${UI.hearts(ceoPts, true)}<span class="text-[11px] font-bold text-ink/70">${A().heartLabel(A().hearts(ceoPts))}</span></div></div>
      </div>`);
      const relRow = (o, sub) => {
        const pts = a.closeness[o.id] || 0;
        const bond = G.Drama.bond(a, o);
        const lang = G.Drama.commonLang(a, o);
        items.push(`<div class="px-card-flat flex items-center gap-3 bg-white p-2 ${o.rival ? 'cursor-pointer' : ''}" ${o.rival ? `data-rival="${o.id}" role="button" tabindex="0" aria-label="Xem hồ sơ ${U.esc(A().name(o))}"` : ''}>
          <span data-avatar="${o.id}" data-size="40" class="rounded-md bg-cream"></span>
          <div class="min-w-0 flex-1"><p class="truncate text-sm font-extrabold">${U.esc(A().name(o))}${sub ? ` <span class="text-[10px] font-bold text-ink/50">${U.esc(sub)}</span>` : ''}</p>
          <div class="flex flex-wrap items-center gap-1">${UI.hearts(pts, true)}<span class="text-[11px] font-bold text-ink/70">${bond === 'married' ? 'Vợ chồng 💍' : bond === 'dating' && (a.caughtWith || o.caughtWith || a.status === 'debuted') ? 'Đang hẹn hò 💕' : bond === 'dislike' ? 'Không ưa nhau 😤' : A().heartLabel(A().hearts(pts), a, o)}</span>${G.V4UI ? G.V4UI.familyChip(a, o) : ''}</div>
          ${o.outside ? '' : `<p class="text-[11px] font-bold text-ink/65">${U.esc(G.Career.line(o))}</p>`}
          ${o.rival && G.Acq ? `<p class="text-[10px] font-bold text-ink/55">🤝 ${U.esc(G.Acq.reason(a, o))}</p>` : ''}
          ${lang ? '' : '<p class="text-[10px] font-bold text-[#5F86BF]">🌐 Không chung ngôn ngữ<span class="note">Hai người không chung ngôn ngữ chỉ thân tới 2 tim. Cho đi học ngoại ngữ để thân hơn.</span></p>'}</div>
          ${G.Family && G.Family.tag(a, o) && !['exspouse'].includes(G.Family.tag(a, o)) ? `<button class="btn btn-sm shrink-0 px-2 text-[11px]" data-visit="${o.id}" title="Về thăm nhà cùng nhau (2 triệu, mỗi tháng một lần)">🏠 Thăm nhà</button>` : ''}
          ${o.rival && a.status === 'debuted' && G.Collab.close(a, o) ? `<button class="btn btn-sm btn-lav shrink-0 px-2 text-[11px]" data-collab="${o.id}">🤝 Hợp tác</button>` : ''}
          ${o.rival ? '<span class="text-ink/40">›</span>' : ''}
        </div>`);
      };
      s.artists.filter((o) => o.id !== a.id).forEach((o) => relRow(o, ''));
      const famOut = G.Family ? G.Family.list(a).map((x) => x.o).filter((o) => o.rival) : [];
      if (famOut.length) {
        items.push('<h4 class="section-title pt-2">Người thân ngoài công ty</h4>');
        famOut.forEach((o) => relRow(o, `· ${G.Rivals.where(o)}`));
      }
      const outside = Object.keys(a.closeness).map((id) => G.Rivals.artist(id)).filter((o) => o && !famOut.includes(o) && (G.Rivals.isPublic(o) || o.outside && a.status === 'debuted' || o.prevAgency === s.ceo.companyName)).sort((x, y) => (a.closeness[y.id] || 0) - (a.closeness[x.id] || 0)).slice(0, 8);
      if (outside.length) {
        items.push('<h4 class="section-title pt-2">Bạn bè ngoài công ty</h4>');
        outside.forEach((o) => relRow(o, `· ${G.Rivals.where(o)}`));
      }
      if (s.artists.length < 2) items.push('<p class="py-2 text-center text-xs font-semibold text-ink/60">Chưa có đồng nghiệp nào khác trong công ty.</p>');
      return `<div class="space-y-2 px-4 py-3">${items.join('')}</div>`;
    }

    function render() {
      body.className = 'duo';
      body.innerHTML = `<div class="duo-l">${header()}${actions()}<div class="duo-only px-4 py-3">${statsBlock()}</div></div><div class="duo-r">${tabs()}<div data-tabbody>${tab === 'info' ? infoTab() : tab === 'proj' ? `<div class="px-4 py-3">${G.Apps.projectsHtml(a)}</div>` : tab === 'diary' ? diaryTab() : relTab()}</div></div>`;
      const c = document.createElement('canvas');
      c.width = 32; c.height = 48;
      c.style.width = '128px'; c.style.height = '192px';
      body.querySelector('[data-bigsprite]').appendChild(c);
      G.Anim.register(c, () => ({ ap: a.appearance, expr: exprOverride || A().expression(a) }));
      const slots = body.querySelector('[data-slots]');
      if (slots) slots.replaceWith(G.SlotUI.strip(a, s.day, () => G.SchedUI.dayModal(a, s.day, render)));
      if (tab === 'rel') UI.hydrateAvatars(body, (id) => A().anyById(id));
      if (tab === 'diary') requestAnimationFrame(() => { m.body.scrollTop = m.body.scrollHeight; });
      bind();
    }

    function say(text) { speech = text; render(); }

    function bind() {
      body.querySelectorAll('[data-rival]').forEach((el) => {
        const go = () => G.Profile.openRival(G.Rivals.artist(el.dataset.rival));
        el.onclick = go;
        el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
      });
      body.querySelectorAll('[data-collab]').forEach((b) => (b.onclick = (ev) => { ev.stopPropagation(); G.V5UI.collab(a, G.Rivals.artist(b.dataset.collab), render); }));
      body.querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => { tab = b.dataset.tab; editingName = false; render(); }));
      const ed = body.querySelector('[data-editname]');
      if (ed) ed.onclick = () => { editingName = true; render(); const i = body.querySelector('[name=stage]'); i && i.focus(); };
      const nf = body.querySelector('[data-nameform]');
      if (nf) {
        nf.onsubmit = (e) => {
          e.preventDefault();
          a.stageName = nf.stage.value.trim().slice(0, 20);
          editingName = false;
          G.autosave();
          UI.toast(a.stageName ? `Đã đổi nghệ danh thành "${a.stageName}".` : 'Đã bỏ nghệ danh, dùng lại tên thật.', 'ok');
          render();
        };
        nf.querySelector('[data-cancelname]').onclick = () => { editingName = false; render(); };
      }
      body.querySelectorAll('[data-act]').forEach((b) => (b.onclick = () => handle(b.dataset.act)));
      body.querySelectorAll('[data-life]').forEach((b) => (b.onclick = () => G.V6UI.life(a, b.dataset.life, render)));
      const hb = body.querySelector('[data-height]');
      if (hb) hb.onclick = () => G.V4UI.heightModal(a, render);
      body.querySelectorAll('[data-visit]').forEach((b) => (b.onclick = (ev) => {
        ev.stopPropagation();
        const o = A().anyById(b.dataset.visit);
        const r = o && G.V4UI.familyVisit(a, o);
        if (!r) return;
        if (!r.ok) { UI.toast(r.msg, 'warn'); return; }
        UI.toast(r.msg, 'ok');
        setJoy();
        say(r.line);
      }));
    }

    function handle(act) {
      if (act === 'talk') {
        if (a.lastTalkDay === s.day) return say(A().line(a, 'talkDone'));
        a.lastTalkDay = s.day;
        let gain = U.ri(6, 12);
        if (a.personality.some((p) => ['Hoạt bát', 'Tình cảm', 'Hài hước'].includes(p))) gain += 3;
        A().addCloseness(a, 'ceo', gain);
        a.mood = U.clamp(a.mood + 4, 0, 100);
        A().diary(a, `Nói chuyện với Chủ tịch, thấy vui hơn hẳn.`);
        setJoy();
        G.autosave();
        say(A().line(a, 'talk'));
      } else if (act === 'gift') {
        if (a.lastGiftDay === s.day) return say(`Hôm nay Chủ tịch tặng em quà rồi mà, để dành lần sau nha!`);
        if (!G.canAfford(D.GIFT_COST)) return UI.toast('Không đủ tiền mua quà.', 'warn');
        a.lastGiftDay = s.day;
        G.spend(D.GIFT_COST, `Quà tặng – ${A().name(a)}`);
        A().addCloseness(a, 'ceo', U.ri(15, 25));
        a.mood = U.clamp(a.mood + 8, 0, 100);
        A().diary(a, `Được Chủ tịch tặng quà, là ${U.pick(a.likes)} luôn!`);
        setJoy();
        G.autosave();
        G.Office.updateClock();
        say(A().line(a, 'gift'));
      } else if (act === 'vac') {
        const why = G.Vacation.can(a);
        if (why) return UI.toast(why + '.', 'warn');
        G.V5UI.vacation({ ids: [a.id], after: () => { setJoy(); render(); } });
      } else if (act === 'plan') {
        G.SlotUI.plan(a, render);
      } else if (act === 'counsel') {
        const r = G.Stress.counsel(a);
        UI.toast(r.msg, r.ok ? 'ok' : 'warn');
        render();
      } else if (act === 'retire') {
        G.V5UI.talkRetire(a, (gone) => (gone ? m.close() : render()));
      } else if (act === 'care') {
        P.openCare(a, () => render());
      } else if (act === 'debut') {
        G.Contract.open(a, () => { setJoy(4000); speech = A().line(a, 'debut'); render(); });
      } else if (act === 'contract') {
        G.Contract.view(a);
      } else if (act === 'account') {
        a.account = !a.account;
        G.autosave();
        UI.toast(a.account ? `📱 ${A().name(a)} được mở tài khoản Phở bò riêng: fan tăng nhanh hơn nhưng dễ lỡ lời.` : `🔒 Đã hạn chế tài khoản riêng của ${A().name(a)}.`, a.account ? 'ok' : 'info');
        render();
      } else if (act === 'fire') {
        const sev = a.status === 'debuted' && a.contract ? D.ALLOWANCE * D.FIRE_SEVERANCE_MONTHS : 0;
        UI.confirm({ title: `Cho ${U.esc(A().name(a))} thôi việc?`, message: `${U.esc(A().name(a))} sẽ rời công ty ngay, bị rút khỏi nhóm và mọi công việc chưa xong.${sev ? ` Công ty phải bồi thường <b>${U.money(sev)}</b>.` : ''} Bạn ấy có thể ký hợp đồng với công ty đối thủ sau này.`, confirm: 'Cho thôi việc', danger: true }).then((ok) => {
          if (!ok) return;
          const name = A().name(a);
          G.Drama.fire(a);
          m.close();
          UI.toast(`🚪 ${name} đã rời công ty.`);
          G.Office.refresh();
        });
      }
    }

    render();
    return m;
  };

  /* ---------- Chăm sóc nhan sắc ---------- */
  P.openCare = function (a, after) {
    const body = document.createElement('div');
    const m = UI.modal({ title: `✨ Chăm sóc nhan sắc – ${U.esc(A().name(a))}`, body, headClass: 'bg-lav' });
    const render = () => {
      const age = A().age(a);
      body.innerHTML = `<p class="mb-3 text-xs font-semibold text-ink/70">Ngoại hình hiện tại: <b>${a.stats.visual}</b>/100 · ${age} tuổi · Số dư: <b>${U.money(G.state.money)}</b></p>
        <button class="px-card-flat mb-2 flex w-full items-center gap-3 bg-lav p-2 text-left" data-look>
          <span class="shrink-0 overflow-hidden rounded-lg border-2 border-ink bg-white" data-lookpic></span>
          <span class="min-w-0 flex-1"><span class="block text-sm font-extrabold">👗 Tóc và trang phục</span><span class="block text-[11px] font-bold text-ink/70">Miễn phí<span class="note">Tóc và trang phục: ${G.Style.isTrainee(a) ? 'đổi kiểu tóc và chọn bộ đồ tập' : 'đổi kiểu tóc, màu tóc, quần áo, giày và phụ kiện'}.</span></span></span><span class="text-lg font-extrabold">›</span>
        </button>
        <div class="space-y-2">${D.TREATMENT_KEYS.map((k) => {
          const t = D.TREATMENTS[k];
          const chk = A().canTreat(a, k);
          const locked = age < t.minAge;
          return `<div class="px-card-flat flex items-center gap-2 p-2 ${locked ? 'bg-[#EEE9E4]' : 'bg-white'}">
            <div class="min-w-0 flex-1">
              <p class="text-sm font-extrabold">${locked ? '🔒 ' : ''}${t.name}</p>
              <p class="text-[11px] font-bold text-ink/60">${t.desc}</p>
              <p class="text-[11px] font-bold">Ngoại hình +${t.visual[0] === t.visual[1] ? t.visual[0] : t.visual[0] + '–' + t.visual[1]} · ${U.money(t.cost)}${t.minAge ? ` · Từ ${t.minAge} tuổi` : ' · Mọi độ tuổi'}</p>
            </div>
            <button class="btn btn-sm ${chk.ok ? 'btn-lav' : ''}" data-t="${k}" ${chk.ok ? '' : 'disabled'} title="${chk.ok ? '' : U.esc(chk.why)}">${chk.ok ? 'Thực hiện' : U.esc(chk.why)}</button>
          </div>`;
        }).join('')}</div>`;
      body.querySelector('[data-lookpic]').appendChild(UI.avatar(a.appearance, 48, 'happy'));
      body.querySelector('[data-look]').onclick = () => G.StyleUI.open(a, (ok) => { if (!ok) return; render(); G.Office.refresh(); after && after(); }, a.status === 'debuted' ? ['daily', 'gala'] : ['daily']);
      body.querySelectorAll('[data-t]').forEach((b) => (b.onclick = async () => {
        const t = D.TREATMENTS[b.dataset.t];
        const ok = await UI.confirm({
          title: t.name,
          message: `Chi ${U.money(t.cost)} cho <b>${U.esc(A().name(a))}</b>?${t.downtime ? `<br/>Sau đó cần <b>${t.downtime} ngày hồi phục</b>, mọi lịch tập trong thời gian này sẽ bị hủy.` : ''}`,
          confirm: 'Thực hiện',
        });
        if (!ok) return;
        const msg = A().treat(a, b.dataset.t);
        G.save();
        UI.toast(`✨ ${msg}`, 'ok');
        G.Office.refresh();
        render();
        after && after();
      }));
    };
    render();
    return m;
  };
})();
