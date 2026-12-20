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
          <p class="truncate text-xs font-extrabold">${U.esc(A().name(a))} <span class="font-bold text-ink/50">· ${a.hospital ? 'Nằm viện' : a.status === 'debuted' ? 'Nghệ sĩ' : 'Thực tập sinh'}</span></p>
          <p class="text-[11px] font-bold ${st <= 20 ? 'text-rose' : 'text-ink/60'}">Thể lực ${st}${a.hospital ? '' : ` → mai ${Math.min(100, st + 25 + (a.talents.includes('iron') ? 5 : 0))}`} · Fan ${a.fans.toLocaleString('vi-VN')}</p>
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
      <div class="px-card-flat bg-white p-2"><h4 class="section-title mb-1">Thu nhập</h4>${lines(sum.income, '+')}</div>
      <div class="px-card-flat bg-white p-2"><h4 class="section-title mb-1">Chi phí</h4>${lines(sum.expense, '-')}</div>
      <div class="px-card-flat flex items-center justify-between bg-butter p-3">
        <span class="text-xs font-extrabold uppercase">Số dư hiện tại</span>
        <span class="text-lg font-extrabold tabular-nums ${sum.balance < 0 ? 'text-rose' : ''}">${U.money(sum.balance)}</span>
      </div>
      ${s.bank.loan > 0 ? `<p class="text-[11px] font-bold text-ink/60">Dư nợ ngân hàng: ${U.money(s.bank.loan)} · Tiết kiệm: ${U.money(s.bank.savings)}</p>` : ''}
      ${sum.balance < 0 ? '<p class="rounded-lg border-2 border-rose bg-[#FFE6E8] p-2 text-xs font-bold text-rose">Công ty đang âm tiền! Hãy vay ngân hàng hoặc rút tiết kiệm để xoay xở.</p>' : ''}
      <div><h4 class="section-title mb-1">Nghệ sĩ (${s.artists.length})</h4><div class="space-y-2">${roster || '<p class="text-xs font-semibold text-ink/50">Chưa có nghệ sĩ.</p>'}</div></div>
      <button class="btn btn-peach w-full py-3" data-next>☀ Bắt đầu ngày mới</button>
    </div>`);
    UI.hydrateAvatars(body, (id) => A().byId(id));
    const m = UI.modal({ title: `🌙 Tổng kết ${U.weekday(sum.day)}, ${U.fmtDate(sum.day)}`, body, closable: false, headClass: 'bg-lav', onClose: () => { summaryOpen = false; } });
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

  UI.flushEvents = function () {
    const s = G.state;
    if (!s || eventOpen || summaryOpen || s.dayEnded || (G.Time && G.Time.skipping)) return;
    const ev = s.eventQueue.shift();
    if (!ev) return;
    const a = A().byId(ev.artistId);
    if (!a) { UI.flushEvents(); return; }
    eventOpen = true;
    const done = () => { eventOpen = false; G.save(); G.Office.refresh(); setTimeout(UI.flushEvents, 60); };

    if (ev.type === 'weight') {
      const body = U.el(`<div>
        <div class="flex gap-3">
          <div data-sp></div>
          <div class="text-sm font-semibold leading-relaxed">
            Bộ phận hình ảnh báo cáo: vóc dáng của <b>${U.esc(A().name(a))}</b> đang vượt chuẩn lên hình. Là giám đốc, ${U.esc(G.ceoFirst())} bắt buộc phải chọn một phương án.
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
          UI.toast(`${A().name(a)}: "${opt.key === 'strict' ? `Dạ... em sẽ cố nhịn ăn vậy, ${G.ceoFirst()}.` : opt.key === 'pt' ? `Tập với PT mệt nhưng vui, cảm ơn ${G.ceoFirst()}!` : `Em sẽ ăn uống điều độ hơn, ${G.ceoFirst()} yên tâm!`}"`);
        };
        wrap.appendChild(b);
      });
      return;
    }

    if (ev.type === 'hospital') {
      const body = U.el(`<div><div class="flex gap-3"><div data-sp></div>
        <p class="text-sm font-semibold leading-relaxed"><b>${U.esc(A().name(a))}</b> kiệt sức và ngất xỉu khi đang tập. Bác sĩ yêu cầu nằm viện <b>${D.HOSPITAL_DAYS} ngày</b>.</p></div>
        <ul class="mt-3 space-y-1 text-xs font-bold text-ink/70">
          <li>💸 Viện phí ${U.money(D.HOSPITAL_FEE)} đã được thanh toán.</li>
          <li>🗓️ Mọi lịch trình của ${U.esc(A().name(a))} đã bị hủy.</li>
          <li>🏥 Xuất viện ngày ${U.fmtDate(a.hospital ? a.hospital.until : s.day + D.HOSPITAL_DAYS)}.</li>
        </ul>
        <button class="btn btn-peach mt-4 w-full" data-close>Đã hiểu</button></div>`);
      body.querySelector('[data-sp]').replaceWith(spriteBox(a, 'sad'));
      UI.modal({ title: '🏥 Nhập viện khẩn cấp', body, headClass: 'bg-[#FFD9DC]', onClose: done });
      return;
    }

    if (ev.type === 'contractEnd') {
      const body = U.el(`<div><p class="text-sm font-semibold leading-relaxed">Hợp đồng nghệ sĩ của <b>${U.esc(A().name(a))}</b> đã hết hạn. Mở hồ sơ và bấm <b>Ký lại</b> để gia hạn.</p>
        <div class="mt-4 flex gap-2"><button class="btn" data-close>Để sau</button><button class="btn btn-butter flex-1" data-open>Mở hồ sơ</button></div></div>`);
      const m = UI.modal({ title: '📜 Hợp đồng hết hạn', body, onClose: done });
      body.querySelector('[data-open]').onclick = () => { m.close(); setTimeout(() => G.Profile.open(a), 80); };
      return;
    }
    done();
  };
})();
