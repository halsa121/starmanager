/* Màn hình đầu game: tiêu đề → hồ sơ CEO → chọn thực tập sinh */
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
  Setup.showTitle = function () {
    const has = G.hasSave();
    screen().innerHTML = `
      <div class="flex h-full flex-col items-center justify-between overflow-y-auto bg-cream px-6 py-8">
        <div class="w-full text-center">
          <p class="font-pixel text-[16px] tracking-widest text-ink/60">MÔ PHỎNG CÔNG TY GIẢI TRÍ</p>
          <h1 class="font-pixel mt-2 text-[52px] leading-[0.9] text-ink" style="text-shadow:3px 3px 0 #FFD6CC">Ươm Mầm<br/>Ngôi Sao</h1>
          <p class="mt-3 text-sm font-semibold text-ink/70">Từ tầng hầm thuê 8 triệu/tháng, bạn sẽ đưa ai lên đỉnh?</p>
        </div>
        <div class="relative my-6 w-full">
          <div class="px-card relative overflow-hidden bg-peach">
            <canvas id="titleRoom" class="block w-full"></canvas>
            <div id="titleParade" class="absolute inset-x-0 bottom-[6%] flex items-end justify-center gap-1"></div>
          </div>
        </div>
        <div class="flex w-full flex-col gap-3">
          ${has ? '<button class="btn btn-mint w-full py-3 text-base" id="btnContinue">▶ Chơi tiếp</button>' : ''}
          <button class="btn ${has ? '' : 'btn-peach'} w-full py-3 text-base" id="btnNew">${has ? 'Chơi lại từ đầu' : '★ Bắt đầu'}</button>
          <p class="text-center text-[11px] font-semibold text-ink/50">Tiến trình được tự động lưu trên trình duyệt này.</p>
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

  /* ---------- Hồ sơ CEO ---------- */
  Setup.showCeoForm = function (prefill = {}) {
    screen().innerHTML = `
      <form id="ceoForm" class="flex h-full flex-col overflow-y-auto bg-cream px-5 py-6" novalidate>
        <p class="font-pixel text-[16px] tracking-widest text-ink/60">BƯỚC 1/2</p>
        <h2 class="mt-1 text-2xl font-extrabold">Hồ sơ giám đốc</h2>
        <p class="mt-1 text-sm font-semibold text-ink/70">Giấy tờ, hợp đồng và ngân hàng sẽ dùng họ tên đầy đủ. Nghệ sĩ sẽ gọi bạn bằng tên.</p>
        <div class="px-card mt-5 space-y-4 bg-white p-4">
          <div>
            <label class="field-label" for="fLast">Họ và tên đệm</label>
            <input class="field" id="fLast" name="lastName" autocomplete="family-name" maxlength="30" value="${U.esc(prefill.lastName || '')}" />
            <p class="field-error hidden" data-err="lastName"></p>
          </div>
          <div>
            <label class="field-label" for="fFirst">Tên</label>
            <input class="field" id="fFirst" name="firstName" autocomplete="given-name" maxlength="20" value="${U.esc(prefill.firstName || '')}" />
            <p class="field-error hidden" data-err="firstName"></p>
          </div>
          <div>
            <label class="field-label" for="fCompany">Tên công ty</label>
            <input class="field" id="fCompany" name="companyName" maxlength="32" value="${U.esc(prefill.companyName || '')}" />
            <p class="mt-1 text-[11px] font-semibold text-ink/50">Ví dụ: Sao Mai Entertainment</p>
            <p class="field-error hidden" data-err="companyName"></p>
          </div>
        </div>
        <div class="px-card-flat mt-4 bg-butter p-3 text-xs font-semibold leading-relaxed">
          💼 Vốn khởi nghiệp: <b>${U.money(D.START_MONEY)}</b><br/>
          🏚️ Trụ sở: <b>Tầng hầm chật chội</b> – thuê ${U.money(8000000)}/tháng, tối đa 2 nghệ sĩ<br/>
          📅 Bắt đầu lúc <b>07:00 ngày 01/01/2026</b>
        </div>
        <div class="mt-auto flex gap-3 pt-6">
          <button type="button" class="btn" id="btnBack">← Quay lại</button>
          <button type="submit" class="btn btn-peach flex-1">Chọn thực tập sinh →</button>
        </div>
      </form>`;
    const form = document.getElementById('ceoForm');
    const rules = {
      lastName: (v) => (!v.trim() ? 'Nhập họ và tên đệm của bạn.' : ''),
      firstName: (v) => (!v.trim() ? 'Nhập tên của bạn.' : /\s/.test(v.trim()) ? 'Tên chỉ gồm một từ, ví dụ: Minh.' : ''),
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
      const ceo = { lastName: form.lastName.value.trim(), firstName: form.firstName.value.trim(), companyName: form.companyName.value.trim() };
      G.pendingCeo = ceo;
      G.pendingSecretary = G.Secretary.create();
      G.Secretary.intro(ceo, () => Setup.showRoster(ceo));
    };
    setTimeout(() => { const f = document.getElementById('fLast'); if (f && (!document.activeElement || document.activeElement === document.body)) f.focus(); }, 50);
  };

  /* ---------- Chọn thực tập sinh ---------- */
  Setup.showRoster = function (ceo) {
    G.pendingCeo = ceo;
    let candidates = G.Artists.generateMany(6, 0, { vnOnly: true });
    const selected = new Set();
    const MAX = D.OFFICES[0].capacity;

    const render = () => {
      screen().innerHTML = `
        <div class="flex h-full flex-col bg-cream">
          <div class="border-b-[3px] border-ink bg-butter px-4 py-3">
            <p class="font-pixel text-[16px] tracking-widest text-ink/60">BƯỚC 2/2</p>
            <div class="flex items-end justify-between gap-2">
              <h2 class="text-xl font-extrabold leading-tight">Chọn thực tập sinh</h2>
              <span class="chip bg-white" id="pickCount">Đã chọn ${selected.size}/${MAX}</span>
            </div>
            <p class="text-xs font-semibold text-ink/70">Tầng hầm chỉ đủ chỗ cho ${MAX} người. Bấm vào thẻ để xem hồ sơ chi tiết.</p>
          </div>
          <div class="flex-1 overflow-y-auto px-3 py-3">
            <div class="grid grid-cols-2 gap-3" id="candGrid"></div>
          </div>
          <div class="flex gap-2 border-t-[3px] border-ink bg-white px-3 py-3">
            <button class="btn" id="btnReroll" title="Đổi những ứng viên chưa chọn">🎲 Đổi lượt khác</button>
            <button class="btn btn-peach flex-1" id="btnSign" ${selected.size ? '' : 'disabled'}>Nhận vào công ty (${selected.size})</button>
          </div>
        </div>`;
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
          else if (selected.size >= MAX) { UI.toast(`Tầng hầm chỉ chứa tối đa ${MAX} người.`, 'warn'); return; }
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
        G.pendingCeo = null;
        G.pendingSecretary = null;
        G.save();
        G.Office.show();
        G.Secretary.welcome();
      };
    };
    render();
  };
})();
