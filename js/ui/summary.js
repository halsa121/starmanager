/* Tổng kết 22:00 + hàng đợi sự kiện bắt buộc (giảm cân, nhập viện, hết hạn hợp đồng) */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;

  let summaryOpen = false;
  let eventOpen = false;

  const lines = (items, sign) => items.length
    ? items.map((x) => `<div class="flex justify-between gap-2 py-0.5 text-xs font-semibold"><span class="min-w-0 flex-1">${U.esc(x.label)}${x.merged && x.count > 1 ? ` <span class="text-ink/50">(${x.count} buổi)</span>` : ''}</span><span class="tabular-nums font-bold">${sign}${U.money(x.amount)}</span></div>`).join('')
    : '<p class="py-0.5 text-xs font-semibold text-ink/50">Không có</p>';

  UI.showSummary = function () {
    const s = G.state;
    const sum = s.lastSummary;
    if (!sum || summaryOpen) return;
    summaryOpen = true;
    const roster = s.artists.map((a) => {
      const gains = Object.entries(a.today.gains || {}).filter(([, v]) => v > 0);
      const st = a.stats.stamina;
      return `<div class="flex items-center gap-2 rounded-lg border-2 border-ink bg-white p-2">
        <span data-avatar="${a.id}" data-size="36" class="rounded bg-cream"></span>
        <div class="min-w-0 flex-1">
          <p class="truncate text-xs font-extrabold">${U.esc(A().name(a))} <span class="font-bold text-ink/50">· ${a.hospital ? 'Nằm viện' : a.status === 'debuted' ? U.esc(G.Career.role(a)) : 'Thực tập sinh'}</span></p>
          <p class="text-[11px] font-bold ${st <= 20 ? 'text-rose' : 'text-ink/60'}">Thể lực ${st}${a.hospital ? '' : ` → mai ${Math.min(100, st + G.Company.recovery(a))}`} · Fan ${a.fans.toLocaleString('vi-VN')}</p>
          ${gains.length ? `<div class="mt-0.5 flex flex-wrap gap-1">${gains.map(([k, v]) => `<span class="chip bg-mint">${D.STATS[k].name} +${v}</span>`).join('')}</div>` : ''}
        </div>
      </div>`;
    }).join('');
    const body = U.el(`<div class="space-y-3">
      ${sum.monthly.length ? '<div class="rounded-lg border-2 border-ink bg-lav px-2 py-1.5 text-xs font-bold">📆 Hôm nay là ngày cuối tháng: đã trừ tiền thuê, lương và trợ cấp.</div>' : ''}
      <div class="grid grid-cols-2 gap-2">
        <div class="px-card-flat bg-mint p-2"><p class="text-[10px] font-extrabold uppercase text-ink/60">Tổng thu</p><p class="text-sm font-extrabold tabular-nums">${sum.totalIncome ? '+' : ''}${U.money(sum.totalIncome)}</p></div>
        <div class="px-card-flat bg-peach p-2"><p class="text-[10px] font-extrabold uppercase text-ink/60">Tổng chi</p><p class="text-sm font-extrabold tabular-nums">${sum.totalExpense ? '-' : ''}${U.money(sum.totalExpense)}</p></div>
      </div>
      <div class="col-grid space-y-3"><div class="px-card-flat bg-white p-2"><h4 class="section-title mb-1">Thu nhập</h4>${lines(sum.income, '+')}</div>
      <div class="px-card-flat bg-white p-2"><h4 class="section-title mb-1">Chi phí</h4>${lines(sum.expense, '-')}</div></div>
      <div class="px-card-flat flex items-center justify-between bg-butter p-3">
        <span class="text-xs font-extrabold uppercase">Số dư hiện tại</span>
        <span class="text-lg font-extrabold tabular-nums ${sum.balance < 0 ? 'text-rose' : ''}">${U.money(sum.balance)}</span>
      </div>
      ${s.bank.loan > 0 ? `<p class="text-[11px] font-bold text-ink/60">Dư nợ ngân hàng: ${U.money(s.bank.loan)} · Tiết kiệm: ${U.money(s.bank.savings)}</p>` : ''}
      ${sum.balance < 0 ? '<p class="rounded-lg border-2 border-rose bg-[#FFE6E8] p-2 text-xs font-bold text-rose">Công ty đang âm tiền!<span class="note">Hãy vay ngân hàng hoặc rút tiết kiệm để xoay xở.</span></p>' : ''}
      <div><h4 class="section-title mb-1">Nghệ sĩ (${s.artists.length})</h4><div class="col-grid space-y-2">${roster || '<p class="text-xs font-semibold text-ink/50">Chưa có nghệ sĩ.</p>'}</div></div>
      <button class="btn btn-peach w-full py-3" data-next>☀ Bắt đầu ngày mới</button>
    </div>`);
    UI.hydrateAvatars(body, (id) => A().byId(id));
    const m = UI.modal({ title: `🌙 Tổng kết ${U.weekday(sum.day)}, ${U.fmtDate(sum.day)}`, body, closable: false, headClass: 'bg-lav', className: 'modal-wide', onClose: () => { summaryOpen = false; } });
    body.querySelector('[data-next]').onclick = () => { m.close(); G.Time.startNewDay(); };
  };

  function spriteBox(a, expr) {
    const box = U.el('<div class="flex h-[100px] w-[68px] shrink-0 items-start justify-center rounded-lg border-[3px] border-ink bg-cream"></div>');
    const c = document.createElement('canvas');
    c.width = 32; c.height = 48; c.style.width = '64px'; c.style.height = '96px';
    box.appendChild(c);
    G.Anim.register(c, () => ({ ap: a.appearance, expr }));
    return box;
  }

  /* Hàng đợi sự kiện: mỗi loại có một trình xử lý; sự kiện có artistId mà nghệ sĩ không còn thì bỏ qua */
  UI.EVENTS = {};
  UI.flushEvents = function () {
    const s = G.state;
    if (!s || eventOpen || summaryOpen || s.dayEnded || (G.Time && G.Time.skipping)) return;
    const ev = s.eventQueue.shift();
    if (!ev) return;
    const handler = UI.EVENTS[ev.type];
    const a = ev.artistId ? A().byId(ev.artistId) : null;
    if (!handler || (ev.artistId && !a)) { UI.flushEvents(); return; }
    eventOpen = true;
    s.openEvent = ev; // tải lại trang khi hộp thoại còn mở thì sự kiện hiện lại (xem G.load)
    const done = () => { eventOpen = false; delete s.openEvent; G.save(); G.Office.refresh(); setTimeout(UI.flushEvents, 60); };
    handler(ev, done, a);
  };
  UI.eventOpen = () => eventOpen;
  /* Đóng hết hộp thoại thì coi như không còn sự kiện nào đang mở, tránh kẹt hàng đợi */
  UI.resetEvents = () => { eventOpen = false; summaryOpen = false; if (G.state) delete G.state.openEvent; };
  /* Đã bấm chọn trong hộp thoại thì sự kiện coi như đang xử lý, không hiện lại lần hai (lễ trao giải tự biết đã trao chưa) */
  document.addEventListener('click', (e) => {
    const s = G.state;
    if (s && s.openEvent && s.openEvent.type !== 'awardShow' && e.target.closest && e.target.closest('.overlay button')) delete s.openEvent;
  }, true);

  UI.EVENTS.weight = function (ev, done, a) {
    const body = U.el(`<div>
      <div class="flex gap-3">
        <div data-sp></div>
        <div class="text-sm font-semibold leading-relaxed">
          Bộ phận hình ảnh báo cáo: vóc dáng của <b>${U.esc(A().name(a))}</b> đang vượt chuẩn lên hình. Là Chủ tịch, sếp bắt buộc phải chọn một phương án.
        </div>
      </div>
      <div class="mt-3 space-y-2" data-opts></div>
    </div>`);
    body.querySelector('[data-sp]').replaceWith(spriteBox(a, 'sad'));
    const wrap = body.querySelector('[data-opts]');
    const m = UI.modal({ title: '⚖️ Yêu cầu giảm cân', body, closable: false, headClass: 'bg-peach', onClose: done });
    A().WEIGHT_OPTIONS.forEach((opt) => {
      const can = !opt.cost || G.canAfford(opt.cost);
      const b = U.el(`<button class="btn w-full flex-col items-start text-left ${can ? 'bg-white' : ''}" ${can ? '' : 'disabled'}>
        <span class="text-sm font-extrabold">${opt.label}${opt.cost ? ` (${U.money(opt.cost)})` : ''}</span>
        <span class="text-[11px] font-bold text-ink/60">${opt.desc}${can ? '' : ' · Không đủ tiền'}</span>
      </button>`);
      b.onclick = () => {
        A().applyWeightPlan(a, opt);
        m.close();
        UI.toast(`${A().name(a)}: "${opt.key === 'strict' ? `Dạ... em sẽ cố nhịn ăn vậy, sếp.` : opt.key === 'pt' ? `Tập với PT mệt nhưng vui, cảm ơn sếp!` : `Em sẽ ăn uống điều độ hơn, sếp yên tâm!`}"`);
      };
      wrap.appendChild(b);
    });
  };

  UI.EVENTS.hospital = function (ev, done, a) {
    const s = G.state;
    const body = U.el(`<div><div class="flex gap-3"><div data-sp></div>
      <p class="text-sm font-semibold leading-relaxed"><b>${U.esc(A().name(a))}</b> kiệt sức và ngất xỉu khi đang tập. Bác sĩ yêu cầu nằm viện <b>${D.HOSPITAL_DAYS} ngày</b>.</p></div>
      <ul class="mt-3 space-y-1 text-xs font-bold text-ink/70">
        <li>💸 Viện phí ${U.money(D.HOSPITAL_FEE)} đã được thanh toán.</li>
        <li>🗓️ Lịch và công việc của ${U.esc(A().name(a))} trong thời gian nằm viện đã bị hủy, các lịch sau đó vẫn giữ.</li>
        <li>🏥 Xuất viện ngày ${U.fmtDate(a.hospital ? a.hospital.until : s.day + D.HOSPITAL_DAYS)}.</li>
      </ul>
      <button class="btn btn-peach mt-4 w-full" data-close>Đã hiểu</button></div>`);
    body.querySelector('[data-sp]').replaceWith(spriteBox(a, 'sad'));
    UI.modal({ title: '🏥 Nhập viện khẩn cấp', body, headClass: 'bg-[#FFD9DC]', onClose: done });
  };

  UI.EVENTS.contractEnd = function (ev, done, a) {
    const body = U.el(`<div><p class="text-sm font-semibold leading-relaxed">Hợp đồng nghệ sĩ của <b>${U.esc(A().name(a))}</b> đã hết hạn. Mở hồ sơ và bấm <b>Ký lại</b> để gia hạn.</p>
      <div class="mt-4 flex gap-2"><button class="btn" data-close>Để sau</button><button class="btn btn-butter flex-1" data-open>Mở hồ sơ</button></div></div>`);
    const m = UI.modal({ title: '📜 Hợp đồng hết hạn', body, onClose: done });
    body.querySelector('[data-open]').onclick = () => { m.close(); setTimeout(() => G.Profile.open(a), 80); };
  };

  /* Bảng thông tin dùng chung cho thẻ chi tiết NPC */
  UI.infoGrid = (rows) => `<div class="grid grid-cols-2 gap-1.5">${rows.map(([k, v, cls]) => `<div class="rounded-lg border-2 border-ink ${cls || 'bg-white'} px-2 py-1"><p class="text-[10px] font-extrabold uppercase text-ink/60">${k}</p><p class="text-[13px] font-extrabold leading-tight">${v}</p></div>`).join('')}</div>`;

  /* Lời mời công việc: Trưởng phòng Quản lý nghệ sĩ báo cáo */
  UI.EVENTS.invite = function (ev, done, a) {
    const p = G.Works.partner(ev.partnerId);
    if (!p) { done(); return; }
    const offer = G.Works.inviteOffer(ev);
    if (!offer) { G.Works.declineInvite(ev); UI.toast(`Lịch của ${A().name(a)} kín quá nên đành lỡ lời mời của ${p.name}.`, 'warn'); done(); return; }
    const share = G.Works.share([a.id]);
    const detail = `<div class="rounded-xl border-[3px] border-ink bg-white p-2">
      <div class="mb-2 flex items-center gap-2"><span data-av></span><div class="min-w-0"><p class="truncate text-sm font-extrabold">${U.esc(offer.title)}</p><p class="text-[11px] font-bold text-ink/60">${U.esc(p.name)} · ${D.DISTRICTS[p.district].name}${p.invitedOnly ? ' · <span class="text-[#7C5CFF]">Chỉ nhận lời mời</span>' : ''}</p></div></div>
      ${UI.infoGrid([
        ['Thù lao', U.moneyShort(offer.pay), 'bg-butter'],
        ['Công ty nhận', U.moneyShort(offer.pay * share), 'bg-mint'],
        ['Thời gian', `${offer.days} ngày`, 'bg-white'],
        ['Ngày làm việc', U.fmtDM(offer.start) + (offer.end > offer.start ? `–${U.fmtDM(offer.end)}` : ''), 'bg-white'],
        ['Giờ làm việc', offer.slots ? G.Schedule.timeText(offer.slots) : 'Cả ngày', 'bg-white'],
        ['Danh tiếng', `+${offer.rep}`, 'bg-peach'],
        ['Fan dự kiến', `+${G.Fans.fmt(offer.fans * 0.8)}–${G.Fans.fmt(offer.fans * 1.3)}`, 'bg-lav'],
      ])}
      <p class="note mt-2 text-[11px] font-bold text-ink/60">📜 Nhận lời thì ký hợp đồng. Vắng mặt sẽ phải bồi thường ${Math.round((D.DEAL_PENALTY || 0.3) * 100)}% thù lao.</p></div>`;
    const accept = (place) => {
      G.Contract.openDeal(offer, (r) => {
        if (!r) { G.Works.declineInvite(ev); UI.toast(`Không ký hợp đồng, lời mời của ${p.name} bị hủy.`, 'warn'); done(); return; }
        if (place && r.work) G.SchedUI.placeAll(r.work);
        UI.toast('📜 ' + (place ? `Đã ký với ${p.name} và xếp vào lịch ngày ${U.fmtDM(r.work.start)}.` : r.msg + ' Nhớ xếp vào Lịch nhé.'), 'ok');
        done();
      });
    };
    const m = G.NPC.dialog('dept', {
      closable: false,
      finalLabel: '✓ Nhận & xếp lịch luôn',
      finalClass: 'btn-mint',
      extraButtons: [
        { label: 'Nhận, xếp lịch sau', cls: 'flex-1', onClick: () => accept(false) },
        { label: '✕ Từ chối', cls: 'flex-1 btn-rose', onClick: () => { G.Works.declineInvite(ev); UI.toast(`Đã từ chối lời mời của ${p.name}.`); done(); } },
      ],
      steps: [{ text: `${p.foreign ? 'Tin vui thưa Chủ tịch, có thư mời chính thức từ nước ngoài!' : 'Báo cáo Chủ tịch:'} <b>${U.esc(p.name)}</b> mời <b>${U.esc(A().name(a))}</b> tham gia <b>${U.esc(offer.title.charAt(0).toLowerCase() + offer.title.slice(1))}</b>. Nhận thì mình ký hợp đồng rồi xếp vào Lịch, không là bị tính vắng mặt đó ạ.`, detail, expr: 'joy' }],
      onDone: (accepted) => { if (!accepted) { done(); return; } accept(true); },
    });
    const slot = m.body.querySelector('[data-av]');
    if (slot) slot.replaceWith(UI.avatar(a.appearance, 36, A().expression(a), 'rounded bg-cream shrink-0'));
  };

  /* Đỗ thử vai: nhận hoặc từ chối */
  UI.EVENTS.castingOffer = function (ev, done, a) {
    const w = G.Works.byId(ev.workId);
    if (!w) { done(); return; }
    if (G.Works.castingTaken(w.casting)) { A().diary(a, `Đậu vai trong "${w.casting.title}", nhưng vai đã giao cho người khác trong công ty.`); UI.toast(`🎬 ${A().name(a)} cũng đậu vai trong "${w.casting.title}", nhưng vai này đã có người nhận.`); done(); return; }
    const c = w.casting;
    const t = D.ACTING_TYPES[c.type];
    const span = G.Works.shootSpan(c);
    const overlaps = G.Works.filmOverlaps(a.id, span.start, span.end);
    const clash = overlaps.filter((o) => o.bad);
    const listOf = (xs) => xs.map((o) => `trùng ${o.days} ngày với "${U.esc(o.w.film || o.w.title)}"`).join(', ');
    const detail = `<div class="rounded-xl border-[3px] border-ink bg-white p-2">
      <p class="text-sm font-extrabold">${U.esc(t.name)} "${U.esc(c.title)}"</p>
      <p class="mb-2 text-[11px] font-bold text-ink/60">Thể loại ${U.esc(c.genre)} · Vai ${U.esc(c.role.toLowerCase().replace(/^vai /, ""))}</p>
      ${UI.infoGrid([
        ['Cát-xê', U.moneyShort(c.pay), 'bg-butter'],
        ['Khởi quay', U.fmtDM(span.start), 'bg-peach'],
        ['Thời gian quay', c.type === 'drama' ? `${c.episodes} tập · ${c.days} ngày` : c.type === 'film' ? U.duration(c.days) : '1 ngày', 'bg-white'],
        ['Thanh toán', '30% khi nhận · 70% khi xong', 'bg-white'],
        [c.tour ? 'Cine tour' : 'Fan dự kiến', c.tour ? `${c.tour} ngày sau đóng máy` : `+${G.Fans.fmt(t.fans * 0.6)}–${G.Fans.fmt(t.fans * 1.5)}`, 'bg-lav'],
      ])}
      ${clash.length ? `<p class="mt-2 rounded-lg border-2 border-rose bg-[#FFE6E8] px-2 py-1 text-[11px] font-bold text-rose">⚠️ ${U.esc(A().name(a))} sẽ quay ${clash.length + 1} phim cùng lúc: ${listOf(clash)}. Nhận vai này sẽ mất ${D.MULTI_FILM_REP} danh tiếng và tăng antifan.</p>`
        : overlaps.length ? `<p class="note mt-2 rounded-lg border-2 border-ink/60 bg-mint px-2 py-1 text-[11px] font-bold">✅ Lịch quay ${listOf(overlaps)}, không quá ${D.FILM_OVERLAP_OK} ngày nên không bị chỉ trích.</p>` : ''}
    </div>`;
    const accept = (place) => {
      const r = G.Works.acceptRole(w);
      if (r.ok && place && r.work) G.SchedUI.placeAll(r.work);
      const msg = r.ok && place && r.work ? `Đã nhận vai và xếp lịch quay ${U.fmtDM(r.work.start)}–${U.fmtDM(r.work.filmEnd)} vào Lịch.` : r.msg;
      UI.toast((r.ok ? '🎬 ' : '') + msg + (r.lines && r.lines.length ? ' ' + r.lines.join(' ') : ''), r.lines && r.lines.length ? 'warn' : 'ok');
      done();
    };
    G.NPC.dialog('dept', {
      closable: false,
      finalLabel: '✓ Nhận vai & xếp lịch quay',
      finalClass: 'btn-mint',
      extraButtons: [
        { label: 'Nhận, xếp lịch sau', cls: 'flex-1', onClick: () => accept(false) },
        { label: '✕ Từ chối', cls: 'flex-1 btn-rose', onClick: () => { A().diary(a, `Công ty từ chối vai trong "${c.title}".`); UI.toast('Đã từ chối lời mời đóng phim.'); done(); } },
      ],
      steps: [{ text: `Tin vui sếp! <b>${U.esc(A().name(a))}</b> đã qua buổi thử vai. Đoàn phim muốn ký ngay. Nhận vai rồi thì phải xếp lịch quay vào Lịch, vắng ${D.FILM_ABSENT_LIMIT} buổi là bị thay vai đó.`, detail, expr: 'joy' }],
      onDone: (ok) => { if (!ok) { done(); return; } accept(true); },
    });
  };

  /* Kết quả công việc hoàn thành */
  UI.EVENTS.workDone = function (ev, done) {
    const w = G.Works.byId(ev.workId);
    if (!w) { // tin tổng kết không gắn với công việc nào (goods, đánh giá…)
      if (!ev.lines || !ev.lines.length) { done(); return; }
      const b = U.el(`<div><ul class="space-y-1">${ev.lines.map((l) => `<li class="rounded-lg border-2 border-ink/70 bg-white px-2 py-1 text-xs font-bold">${U.esc(l)}</li>`).join('')}</ul><button class="btn btn-peach mt-3 w-full" data-close>Đã xem</button></div>`);
      UI.modal({ title: ev.title || 'Tổng kết', body: b, headClass: 'bg-mint', onClose: done });
      return;
    }
    const e = G.Fans.entity(w.ref);
    const icon = { job: '🤝', album: '💿', show: '🎤', acting: '🎬' }[w.kind] || '★';
    const body = U.el(`<div>
      <p class="text-sm font-extrabold">${U.esc(w.title)}</p>
      <p class="mb-2 text-[11px] font-bold text-ink/60">${e ? U.esc(G.Fans.name(e)) : ''} · ${U.fmtDM(w.start)}–${U.fmtDM(w.end)}</p>
      <ul class="space-y-1">${ev.lines.map((l) => `<li class="rounded-lg border-2 border-ink/70 bg-white px-2 py-1 text-xs font-bold">${U.esc(l)}</li>`).join('')}</ul>
      <button class="btn btn-peach mt-3 w-full" data-close>Tuyệt!</button></div>`);
    if (w.photo) { const pic = U.el('<div class="mb-2 overflow-hidden rounded-xl border-[3px] border-ink"></div>'); pic.appendChild(G.PhotoUI.still(w.photo)); body.querySelector('ul').before(pic); }
    UI.modal({ title: ev.title || `${icon} Hoàn thành`, body, headClass: 'bg-mint', onClose: done });
  };

  UI.EVENTS.fandomReady = function (ev, done) {
    const e = G.Fans.entity(ev.ref);
    if (!e || e.fandom) { done(); return; }
    G.Secretary.dialog({
      finalLabel: '💖 Đặt tên fandom',
      skipLabel: 'Để sau',
      extraButtons: [{ label: 'Để sau', onClick: done }],
      steps: [{ text: `Sếp ơi! ${U.esc(G.Fans.name(e))} vừa vượt mốc ${D.FANDOM_MIN_FANS.toLocaleString('vi-VN')} fan. Mình có thể đặt tên fandom chính thức, chọn màu và mẫu lightstick để bán merch rồi đó!`, expr: 'joy' }],
      onDone: (ok) => { if (ok) setTimeout(() => G.Apps.fandomCreate(e, done), 60); else done(); },
    });
  };

  UI.EVENTS.support = function (ev, done) {
    const e = G.Fans.entity(ev.ref);
    if (!e || !e.fandom) { done(); return; }
    const col = D.FANDOM_COLORS.find((c) => c.key === e.fandom.color);
    const body = U.el(`<div class="text-center">
      <div class="mx-auto mb-2 inline-block rounded-xl border-[3px] border-ink px-3 py-1 text-sm font-extrabold" style="background:${col ? col.hex : '#FFF1B8'}">💝 ${U.esc(e.fandom.name)}</div>
      <p class="text-sm font-semibold leading-relaxed">Fandom vừa tự tổ chức <b>${U.esc(ev.name.toLowerCase())}</b> cho ${U.esc(G.Fans.name(e))}.</p>
      <p class="mt-2 rounded-lg border-2 border-ink bg-mint px-2 py-1 text-xs font-bold">${U.esc(ev.effect)}</p>
      <button class="btn btn-peach mt-3 w-full" data-close>Cảm ơn fan!</button></div>`);
    UI.modal({ title: '💝 Dự án ủng hộ', body, headClass: 'bg-[#FFE0EA]', onClose: done });
  };

  UI.EVENTS.press = function (ev, done) {
    G.Apps.openPress(done);
  };
})();
