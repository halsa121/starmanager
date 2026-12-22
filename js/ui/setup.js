/* Màn hình đầu game: tiêu đề → đặt tên công ty → chọn thực tập sinh */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;

  const Setup = (G.Setup = {});
  const screen = () => document.getElementById('screen');

  function spriteCanvas(ap, scale = 2, expr = 'normal') {
    const c = document.createElement('canvas');
    c.width = 32; c.height = 48;
    c.style.width = 32 * scale + 'px'; c.style.height = 48 * scale + 'px';
    c.className = 'pixelated';
    G.Anim.register(c, () => ({ ap, expr }));
    return c;
  }
  Setup.spriteCanvas = spriteCanvas;

  /* ---------- Màn hình tiêu đề ---------- */
  /* Câu mở đầu: mỗi lần mở một câu, không trùng câu lần trước */
  const TITLE_LINES = {
    // Lúc nào cũng dùng được
    any: [
      'Ngôi sao nào cũng từng là một người tập hát dưới tầng hầm.',
      'Có những giấc mơ chỉ cần một người chịu tin trước.',
      'Hôm nay còn hát lạc nhịp, ngày mai cả sân vận động hát theo.',
      'Phía sau mỗi sân khấu sáng đèn là một phòng tập sáng đèn tới khuya.',
      'Khán giả thấy ba phút trên sân khấu. Sếp thấy cả ngàn ngày trước đó.',
      'Tài năng cần thời gian, còn thời gian thì cần trả tiền thuê nhà.',
      'Tiếng vỗ tay đầu tiên luôn là tiếng khó quên nhất.',
      'Trồng cây thì tưới nước. Trồng ngôi sao thì tưới cả thanh xuân.',
      'Không ai sinh ra đã tỏa sáng. Phải có người bật đèn trước đã.',
      'Một bản hợp đồng, một phòng tập, và rất nhiều ly cà phê.',
    ],
    // Chưa có bản lưu
    fresh: [
      'Một tầng hầm, hai thực tập sinh và một giấc mơ hơi quá khổ.',
      'Trần hơi thấp, tiền hơi ít, nhưng ước mơ thì không ai đo.',
      'Căn hầm này chưa có gì cả. Chính vì thế mà cái gì cũng có thể bắt đầu.',
      'Công ty nhỏ xíu, giấc mơ to đùng. Mình bắt đầu từ đâu đây, sếp?',
      'Ngoài kia có người đang chờ được gọi tên. Sếp chọn ai?',
    ],
    // Đã có bản lưu
    back: [
      'Sếp về rồi! Phòng tập vẫn còn sáng đèn.',
      'Mọi người đang chờ sếp, có người giả vờ như không chờ.',
      'Lịch hôm nay kín rồi, chỉ còn thiếu mỗi sếp thôi.',
      'Cà phê đã pha, nhạc đã bật, sếp vào là mình bắt đầu.',
      'Lúc sếp đi vắng, tụi nhỏ vẫn tập chăm lắm. Gần như vậy.',
    ],
  };
  const LINE_KEY = 'uomMamNgoiSao.titleLine';
  function titleLine(has) {
    let last = null;
    try { last = localStorage.getItem(LINE_KEY); } catch (e) { /* trình duyệt chặn lưu trữ */ }
    // Nửa số lần dùng câu hợp với người mới hoặc người quay lại
    const pool = (U.chance(0.5) ? TITLE_LINES[has ? 'back' : 'fresh'] : TITLE_LINES.any).filter((x) => x !== last);
    const line = U.pick(pool);
    try { localStorage.setItem(LINE_KEY, line); } catch (e) { /* bỏ qua */ }
    return line;
  }

  Setup.showTitle = function () {
    const has = G.hasSave();
    screen().innerHTML = `
      <div class="flex h-full flex-col items-center justify-between overflow-y-auto bg-cream px-6 py-8">
        <div class="w-full text-center">
          <p class="font-pixel text-[16px] tracking-widest text-ink/60">MÔ PHỎNG CÔNG TY GIẢI TRÍ</p>
          <h1 class="font-pixel mt-2 text-[52px] leading-[0.9] text-ink" style="text-shadow:3px 3px 0 #FFD6CC">Ươm Mầm<br/>Ngôi Sao</h1>
          <p class="mt-3 text-sm font-semibold text-ink/70" id="titleLine" style="text-wrap:balance">${U.esc(titleLine(has))}</p>
        </div>
        <div class="title-stage relative my-6 w-full">
          <div class="px-card relative overflow-hidden bg-peach">
            <canvas id="titleRoom" class="block w-full"></canvas>
            <div id="titleParade" class="absolute inset-x-0 bottom-[6%] flex items-end justify-center gap-1"></div>
          </div>
        </div>
        <div class="flex w-full flex-col gap-3">
          ${has ? '<button class="btn btn-mint w-full py-3 text-base" id="btnContinue">▶ Chơi tiếp</button>' : ''}
          <button class="btn ${has ? '' : 'btn-peach'} w-full py-3 text-base" id="btnNew">${has ? 'Chơi lại từ đầu' : '★ Bắt đầu'}</button>
        </div>
      </div>`;
    G.Rooms.draw(document.getElementById('titleRoom'), 'lounge');
    const parade = document.getElementById('titleParade');
    for (let i = 0; i < 4; i++) {
      const ap = G.Sprites.randomAppearance(i % 2 ? 'Nam' : 'Nữ');
      parade.appendChild(spriteCanvas(ap, 2, i === 1 ? 'happy' : 'normal'));
    }
    const cont = document.getElementById('btnContinue');
    if (cont) cont.onclick = () => G.main.continueGame();
    document.getElementById('btnNew').onclick = async () => {
      if (has) {
        const ok = await UI.confirm({
          title: 'Chơi lại từ đầu?',
          message: 'Toàn bộ tiến trình hiện tại (nghệ sĩ, tiền, lịch trình) sẽ bị xóa vĩnh viễn.',
          confirm: 'Xóa & chơi lại', danger: true,
        });
        if (!ok) return;
        G.clearSave();
      }
      Setup.showCeoForm();
    };
  };

  /* ---------- Đặt tên công ty ---------- */
  Setup.showCeoForm = function (prefill = {}) {
    screen().innerHTML = `
      <form id="ceoForm" class="flex h-full flex-col overflow-y-auto bg-cream px-5 py-6" novalidate>
        <p class="font-pixel text-[16px] tracking-widest text-ink/60">BƯỚC 1/2</p>
        <div class="mt-1 flex items-center justify-between gap-2" data-tools><h2 class="order-first text-2xl font-extrabold">Thành lập công ty</h2></div>
        <p class="note mt-1 text-sm font-semibold text-ink/70">Đặt tên cho công ty của sếp. Hợp đồng và ngân hàng sẽ dùng tên này.</p>
        <div class="px-card mt-5 space-y-4 bg-white p-4">
          <div>
            <label class="field-label" for="fCompany">Tên công ty</label>
            <input class="field" id="fCompany" name="companyName" maxlength="32" value="${U.esc(prefill.companyName || '')}" />
            <p class="note mt-1 text-[11px] font-semibold text-ink/50">Ví dụ: Sao Mai Entertainment</p>
            <p class="field-error hidden" data-err="companyName"></p>
          </div>
        </div>
        <div class="px-card-flat mt-4 bg-butter p-3 text-xs font-semibold leading-relaxed">
          💼 Vốn khởi nghiệp: <b>${U.money(D.START_MONEY)}</b><br/>
          🏚️ Trụ sở: <b>${D.OFFICES[0].name}</b> – thuê ${U.money(D.OFFICES[0].rent)}/tháng, chứa ${D.OFFICES[0].capacity} nghệ sĩ và ${D.OFFICES[0].trainees} thực tập sinh<br/>
          📅 Bắt đầu lúc <b>07:00 ngày 01/01/2026</b>
        </div>
        <div class="mt-auto flex gap-3 pt-6">
          <button type="button" class="btn" id="btnBack">← Quay lại</button>
          <button type="submit" class="btn btn-peach flex-1">Chọn thực tập sinh →</button>
        </div>
      </form>`;
    const form = document.getElementById('ceoForm');
    UI.watchNotes(form, form.querySelector('[data-tools]'));
    const rules = {
      companyName: (v) => (v.trim().length < 2 ? 'Tên công ty cần ít nhất 2 ký tự.' : ''),
    };
    const check = (input) => {
      const msg = rules[input.name](input.value);
      const err = form.querySelector(`[data-err="${input.name}"]`);
      err.textContent = msg;
      err.classList.toggle('hidden', !msg);
      input.classList.toggle('is-invalid', !!msg);
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    };
    form.querySelectorAll('input').forEach((inp) => {
      inp.addEventListener('blur', () => check(inp));
      inp.addEventListener('input', () => { if (inp.classList.contains('is-invalid')) check(inp); });
    });
    document.getElementById('btnBack').onclick = () => Setup.showTitle();
    form.onsubmit = (e) => {
      e.preventDefault();
      const inputs = [...form.querySelectorAll('input')];
      const ok = inputs.map(check).every(Boolean);
      if (!ok) { inputs.find((i) => i.classList.contains('is-invalid')).focus(); return; }
      const ceo = { companyName: form.companyName.value.trim() };
      G.pendingSecretary = G.Secretary.create();
      G.Secretary.intro(ceo, () => Setup.showRoster(ceo));
    };
    setTimeout(() => { const f = document.getElementById('fCompany'); if (f && (!document.activeElement || document.activeElement === document.body)) f.focus(); }, 50);
  };

  /* ---------- Chọn thực tập sinh ---------- */
  Setup.showRoster = function (ceo) {
    let candidates = G.Artists.generateMany(6, 0, { vnOnly: true });
    const selected = new Set();
    const MAX = D.START_PICKS;

    const render = () => {
      screen().innerHTML = `
        <div class="flex h-full flex-col bg-cream">
          <div class="border-b-[3px] border-ink bg-butter px-4 py-3">
            <p class="font-pixel text-[16px] tracking-widest text-ink/60">BƯỚC 2/2</p>
            <div class="flex items-end justify-between gap-2">
              <h2 class="text-xl font-extrabold leading-tight">Chọn thực tập sinh</h2>
              <span class="flex shrink-0 items-center gap-2" data-tools><span class="chip bg-white" id="pickCount">Đã chọn ${selected.size}/${MAX}</span></span>
            </div>
            <p class="note text-xs font-semibold text-ink/70">Vốn còn mỏng, đợt đầu nhận tối đa ${MAX} bạn. Bấm vào thẻ để xem hồ sơ chi tiết.</p>
          </div>
          <div class="flex-1 overflow-y-auto px-3 py-3">
            <div class="grid grid-cols-2 gap-3" id="candGrid"></div>
          </div>
          <div class="flex gap-2 border-t-[3px] border-ink bg-white px-3 py-3">
            <button class="btn" id="btnReroll" title="Đổi những ứng viên chưa chọn">🎲 Đổi lượt khác</button>
            <button class="btn btn-peach flex-1" id="btnSign" ${selected.size ? '' : 'disabled'}>Nhận vào công ty (${selected.size})</button>
          </div>
        </div>`;
      UI.watchNotes(screen().firstElementChild, screen().querySelector('[data-tools]'));
      const grid = document.getElementById('candGrid');
      candidates.forEach((a) => {
        const sel = selected.has(a.id);
        const top = D.SKILL_KEYS.map((k) => [k, a.stats[k]]).sort((x, y) => y[1] - x[1]).slice(0, 2);
        const card = U.el(`
          <div class="px-card ${sel ? 'bg-butter' : 'bg-white'} relative flex flex-col overflow-hidden p-2 text-left" data-id="${a.id}">
            <button class="absolute inset-0 z-0" data-open aria-label="Xem hồ sơ ${U.esc(a.realName)}"></button>
            <div class="pointer-events-none relative z-10 flex items-end gap-2">
              <div class="flex h-[96px] w-[64px] shrink-0 items-end justify-center rounded-md bg-cream" data-sprite></div>
              <div class="min-w-0 pb-1">
                <p class="text-sm font-extrabold leading-tight">${U.esc(a.realName)}</p>
                <p class="text-[11px] font-bold text-ink/70">${G.Artists.age(a, 0)} tuổi · ${a.gender}</p>
                <p class="truncate text-[11px] font-semibold text-ink/60">${U.esc(a.hometown)}</p>
                <p class="text-[11px] font-semibold text-ink/60">${a.mbti}</p>
              </div>
            </div>
            <div class="pointer-events-none relative z-10 mt-2 flex min-h-[22px] flex-wrap gap-1">
              ${a.talents.length ? a.talents.map((t) => `<span class="chip bg-lav">✦ ${D.TALENTS[t].name}</span>`).join('') : '<span class="chip bg-cream text-ink/50">Chưa có tài năng</span>'}
            </div>
            <div class="pointer-events-none relative z-10 mt-2 space-y-1">${top.map(([k, v]) => UI.statBar(k, v, { compact: true })).join('')}</div>
            <button class="btn btn-sm relative z-10 mt-2 ${sel ? 'btn-mint' : ''}" data-pick aria-pressed="${sel}">${sel ? '✓ Đã chọn' : '+ Chọn'}</button>
          </div>`);
        card.querySelector('[data-sprite]').appendChild(spriteCanvas(a.appearance, 2, 'normal'));
        card.querySelector('[data-open]').onclick = () => G.Profile.open(a, { preview: true });
        card.querySelector('[data-pick]').onclick = (e) => {
          e.stopPropagation();
          if (selected.has(a.id)) selected.delete(a.id);
          else if (selected.size >= MAX) { UI.toast(`Đợt đầu chỉ nhận tối đa ${MAX} bạn.`, 'warn'); return; }
          else selected.add(a.id);
          render();
        };
        grid.appendChild(card);
      });
      document.getElementById('btnReroll').onclick = () => {
        candidates = candidates.map((c) => (selected.has(c.id) ? c : G.Artists.generate(0, { vnOnly: true })));
        render();
      };
      document.getElementById('btnSign').onclick = () => {
        const picks = candidates.filter((c) => selected.has(c.id));
        G.state = G.newState(ceo, picks);
        G.state.secretary = G.pendingSecretary || G.Secretary.create();
        G.pendingSecretary = null;
        G.save();
        G.Office.show();
        G.Secretary.welcome();
      };
    };
    render();
  };
})();
