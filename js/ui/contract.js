/* Hợp đồng ra mắt: giao diện giấy thật + ô ký tay bằng canvas */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;

  const C = (G.Contract = {});

  const SPLITS = [[0.7, '70% – 30%'], [0.6, '60% – 40%'], [0.5, '50% – 50%']];

  function dateLine(day) {
    const p = U.dateParts(day);
    return `ngày ${U.p2(p.d)} tháng ${U.p2(p.m)} năm ${p.y}`;
  }
  function abbr(name) {
    return name.split(/\s+/).map((w) => w[0]).join('').toUpperCase().replace(/[^A-ZÀ-Ỹ0-9]/g, '').slice(0, 4) || 'CTY';
  }

  /* Chữ ký sẵn: hai chữ cuối của tên, tên dài thì nhỏ lại để luôn nằm trên một dòng */
  function sign(name, deg) {
    const t = name.split(' ').slice(-2).join(' ');
    return `<span class="contract-sign" style="font-size:${Math.min(40, Math.round(340 / t.length))}px;transform:rotate(${deg}deg)">${U.esc(t)}</span>`;
  }
  function paper(a, c, editable) {
    const s = G.state;
    const day = c.startDay;
    const age = A().age(a, day);
    const minor = age < 18;
    const no = `${String(c.no).padStart(3, '0')}/${U.dateParts(day).y}/HĐNS-${abbr(s.ceo.companyName)}`;
    const dob = `${U.p2(a.dob.d)}/${U.p2(a.dob.m)}/${a.dob.y}`;
    const termSel = editable
      ? `<select class="rounded border-b-2 border-ink bg-[#FFF7DA] px-1 font-bold" data-years aria-label="Thời hạn hợp đồng">${[1, 2, 3, 4, 5].map((y) => `<option value="${y}" ${y === c.years ? 'selected' : ''}>${y} năm</option>`).join('')}</select>`
      : `<b>${c.years} năm</b>`;
    const splitSel = editable
      ? `<select class="rounded border-b-2 border-ink bg-[#FFF7DA] px-1 font-bold" data-split aria-label="Tỷ lệ ăn chia">${SPLITS.map(([v, l]) => `<option value="${v}" ${v === c.companyShare ? 'selected' : ''}>${l}</option>`).join('')}</select>`
      : `<b>${Math.round(c.companyShare * 100)}% – ${Math.round(100 - c.companyShare * 100)}%</b>`;
    const CAREERS = [['singer', 'Ca sĩ'], ['actor', 'Diễn viên'], ['all', 'Đa năng (ca sĩ & diễn viên)']];
    const careerSel = editable
      ? `<select class="rounded border-b-2 border-ink bg-[#FFF7DA] px-1 font-bold" data-career aria-label="Hướng hoạt động">${CAREERS.map(([v, l]) => `<option value="${v}" ${v === (c.career || a.career) ? 'selected' : ''}>${l}</option>`).join('')}</select>`
      : `<b>${(CAREERS.find(([v]) => v === (c.career || a.career)) || CAREERS[0])[1]}</b>`;
    const stage = editable
      ? `<input class="rounded border-b-2 border-ink bg-[#FFF7DA] px-1 contract-name" data-stage maxlength="20" value="${U.esc(a.stageName)}" placeholder="${U.esc(a.realName)}" aria-label="Nghệ danh" />`
      : `<b class="contract-name">${U.esc(A().name(a))}</b>`;
    return `
      <div class="contract-paper contract-doc rounded-md border-2 border-[#C9B89A] px-4 py-4 shadow-inner">
        <div class="text-center">
          <p class="text-[12px] font-bold uppercase">Công ty ${U.esc(s.ceo.companyName)}</p>
          <p class="-mt-1 text-[11px]">―――――――――</p>
          <p class="mt-2 text-[16px] font-bold uppercase tracking-wide">Hợp đồng độc quyền nghệ sĩ</p>
          <p class="text-[12px] italic">Số: ${no}</p>
        </div>
        <p class="mt-3 italic">Hôm nay, ${dateLine(day)}, tại trụ sở công ty, chúng tôi gồm:</p>
        <p class="mt-2 font-bold uppercase">Bên A: Công ty ${U.esc(s.ceo.companyName)}</p>
        <p>– Đại diện ký kết: <b class="contract-name">Công ty ${U.esc(s.ceo.companyName)}</b></p>
        <p>– Trụ sở: ${U.esc(G.office().name)}</p>
        <p class="mt-2 font-bold uppercase">Bên B: Nghệ sĩ</p>
        <p>– Họ và tên: <b class="contract-name">${U.esc(a.realName)}</b> &nbsp;·&nbsp; Ngày sinh: ${dob}</p>
        <p>– Quốc tịch: ${U.esc(a.nationality)} &nbsp;·&nbsp; Quê quán: ${U.esc(a.hometown)}</p>
        <p>– Nghệ danh: ${stage} <span class="note text-[11px] italic">(để trống sẽ dùng tên thật)</span></p>
        <p>– Hướng hoạt động: ${careerSel}</p>
        ${minor ? '<p>– Do Bên B chưa đủ 18 tuổi, người giám hộ hợp pháp đã đồng ý và ký xác nhận kèm theo.</p>' : ''}
        <p class="mt-2"><b>Điều 1. Thời hạn.</b> Hợp đồng có thời hạn ${termSel} (tối thiểu 1 năm), từ ${U.fmtDate(day)} đến <b data-enddate>${U.fmtDate(day + c.years * 365)}</b>.</p>
        <p><b>Điều 2. Ăn chia doanh thu.</b> Doanh thu từ hoạt động nghệ thuật chia theo tỷ lệ Bên A – Bên B: ${splitSel}.</p>
        <p><b>Điều 3. Trách nhiệm Bên A.</b> ${c.freeAgent ? `Thanh toán phí ký hợp đồng (${U.money(c.fee)})` : `Đào tạo, chịu chi phí ra mắt${editable && !c.renew ? ` (${U.money(D.DEBUT_COST)})` : ''}`}, chăm lo sức khỏe và trợ cấp sinh hoạt hằng tháng cho Bên B.</p>
        <p><b>Điều 4. Trách nhiệm Bên B.</b> Tuân thủ lịch trình, giữ gìn hình ảnh, không ký hợp đồng với đơn vị khác trong thời hạn hợp đồng.</p>
        <p><b>Điều 5.</b> Hợp đồng lập thành 02 bản có giá trị như nhau, mỗi bên giữ 01 bản.</p>
        <div class="mt-4 grid grid-cols-2 gap-3 text-center">
          <div>
            <p class="font-bold uppercase">Đại diện Bên A</p>
            <p class="text-[11px] italic">(Ký thay mặt công ty)</p>
            <div class="mt-1" data-signslot></div>
            <p class="contract-name mt-1">Công ty ${U.esc(s.ceo.companyName)}</p>
          </div>
          <div>
            <p class="font-bold uppercase">Bên B</p>
            <p class="text-[11px] italic">(Ký, ghi rõ họ tên)</p>
            <div class="relative mt-1 flex h-[80px] items-center justify-center">
              ${sign(a.realName, -6)}
              <span class="absolute bottom-0 right-1 rotate-[-8deg] rounded border-2 border-[#C0394A] px-1 text-[10px] font-bold uppercase text-[#C0394A] opacity-80">Đã ký</span>
            </div>
            <p class="contract-name mt-1">${U.esc(a.realName)}</p>
          </div>
        </div>
      </div>`;
  }

  /* Ô ký tay */
  function signaturePad(host) {
    const wrap = U.el(`<div class="relative">
      <canvas class="block h-[80px] w-full rounded-md border-2 border-dashed border-[#8A776D] bg-white/70" style="touch-action:none;image-rendering:auto;cursor:crosshair" aria-label="Ô ký tên bằng chuột hoặc ngón tay"></canvas>
      <p class="pointer-events-none absolute inset-0 flex items-center justify-center text-[11px] italic text-ink/40" data-hint>Ký vào đây</p>
    </div>`);
    host.appendChild(wrap);
    const cv = wrap.querySelector('canvas');
    const hint = wrap.querySelector('[data-hint]');
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    let ctx, drawing = false, last = null, ink = 0;
    const setup = () => {
      const r = cv.getBoundingClientRect();
      cv.width = Math.max(1, Math.round(r.width * dpr));
      cv.height = Math.max(1, Math.round(r.height * dpr));
      ctx = cv.getContext('2d');
      ctx.scale(dpr, dpr);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = '#1F2A6A'; ctx.lineWidth = 2.2;
    };
    requestAnimationFrame(setup);
    const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener('pointerdown', (e) => {
      if (!ctx) setup();
      drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId); hint.style.display = 'none';
      ctx.beginPath(); ctx.arc(last.x, last.y, 1, 0, Math.PI * 2); ctx.fillStyle = '#1F2A6A'; ctx.fill();
    });
    cv.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const p = pos(e);
      ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke();
      ink += Math.hypot(p.x - last.x, p.y - last.y);
      last = p;
      pad.onchange && pad.onchange();
    });
    const end = () => { drawing = false; };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    const pad = {
      signed: () => ink > 40,
      clear() { ctx && ctx.clearRect(0, 0, cv.width, cv.height); ink = 0; hint.style.display = ''; pad.onchange && pad.onchange(); },
      dataURL: () => cv.toDataURL('image/png'),
      onchange: null,
    };
    return pad;
  }

  C.open = function (a, onDone, opts = {}) {
    const s = G.state;
    const free = !!opts.freeAgent;
    const renew = !!a.contract;
    const can = free ? { ok: true } : A().canDebut(a);
    if (!can.ok) {
      UI.toast(can.left ? `${A().name(a)} mới thực tập ${A().trainingDays(a)} ngày. ${can.why}` : can.why, 'warn');
      return;
    }
    const draft = { no: s.contractNo + 1, startDay: s.day, years: free ? 2 : 1, companyShare: free ? 0.6 : 0.7, renew, freeAgent: free, fee: a.signFee, career: a.career };
    const body = document.createElement('div');
    const m = UI.modal({ title: free ? '📜 Ký hợp đồng nghệ sĩ' : renew ? '📜 Gia hạn hợp đồng' : '📜 Hợp đồng ra mắt', body, headClass: 'bg-butter', className: 'modal-paper max-h-[94%]' });
    body.innerHTML = `${paper(a, draft, true)}
      <div class="mt-3 flex flex-wrap items-center gap-2">
        <button class="btn btn-sm" data-clear>Ký lại</button>
        <span class="flex-1 text-[11px] font-bold text-ink/60" data-status>Bên B đã ký sẵn. Hãy ký vào ô của Bên A.</span>
      </div>
      <div class="mt-3 flex gap-2">
        <button class="btn" data-close>Để sau</button>
        <button class="btn btn-peach flex-1" data-sign disabled>${free ? `Ký hợp đồng (−${U.moneyShort(a.signFee)})` : renew ? 'Ký gia hạn' : `Ký & cho ra mắt (−${U.moneyShort(D.DEBUT_COST)})`}</button>
      </div>`;
    body.querySelector('[data-close]').onclick = () => m.close();
    const pad = signaturePad(body.querySelector('[data-signslot]'));
    const signBtn = body.querySelector('[data-sign]');
    const status = body.querySelector('[data-status]');
    pad.onchange = () => {
      signBtn.disabled = !pad.signed();
      status.textContent = pad.signed() ? '✓ Đã có chữ ký của công ty.' : 'Bên B đã ký sẵn. Hãy ký vào ô của Bên A.';
    };
    body.querySelector('[data-clear]').onclick = () => pad.clear();
    const yearsSel = body.querySelector('[data-years]');
    yearsSel.onchange = () => {
      draft.years = Number(yearsSel.value);
      body.querySelector('[data-enddate]').textContent = U.fmtDate(draft.startDay + draft.years * 365);
    };
    body.querySelector('[data-split]').onchange = (e) => { draft.companyShare = Number(e.target.value); };
    body.querySelector('[data-career]').onchange = (e) => { draft.career = e.target.value; };

    signBtn.onclick = () => {
      if (!pad.signed()) return;
      const stageName = body.querySelector('[data-stage]').value;
      if (free) {
        const r = G.Company.signFreeAgent(a, { years: draft.years, companyShare: draft.companyShare, signature: pad.dataURL(), stageName, career: draft.career });
        if (!r.ok) { UI.toast(r.msg, 'warn'); return; }
        G.save(); m.close(); G.Office.refresh(); onDone && onDone();
        UI.toast('🎉 ' + r.msg, 'ok');
        return;
      }
      if (!renew && !G.canAfford(D.DEBUT_COST)) { UI.toast(`Cần ${U.money(D.DEBUT_COST)} để lo chi phí ra mắt.`, 'warn'); return; }
      const boost = A().debut(a, { years: draft.years, companyShare: draft.companyShare, signature: pad.dataURL(), stageName, career: draft.career });
      G.save();
      m.close();
      G.Office.refresh();
      onDone && onDone();
      C.celebrate(a, boost, renew);
    };
  };

  C.celebrate = function (a, boost, renew) {
    const body = U.el(`<div class="text-center">
      <div class="mx-auto flex h-[200px] w-[136px] items-start justify-center rounded-xl border-[3px] border-ink bg-butter pt-1" data-sp></div>
      <p class="mt-3 text-lg font-extrabold">${renew ? 'Gia hạn thành công!' : `${U.esc(A().name(a))} chính thức ra mắt!`}</p>
      <p class="mt-1 text-sm font-semibold text-ink/70">${renew ? `Hợp đồng mới có hiệu lực tới ${U.fmtDate(a.contract.endDay)}.` : `Thêm ${boost.toLocaleString('vi-VN')} fan ngay ngày đầu.`}</p>
      <div class="speech mx-auto mt-3 max-w-[280px] text-left">${U.esc(A().line(a, 'debut'))}</div>
      <button class="btn btn-peach mt-4 w-full" data-close>Tuyệt vời!</button>
    </div>`);
    const c = document.createElement('canvas');
    c.width = 32; c.height = 48; c.style.width = '128px'; c.style.height = '192px';
    body.querySelector('[data-sp]').appendChild(c);
    G.Anim.register(c, () => ({ ap: a.appearance, expr: 'joy' }));
    UI.modal({ title: renew ? '📜 Gia hạn hợp đồng' : '🎉 Ra mắt!', body });
  };

  /* ---------------- Hợp đồng thương vụ với đối tác ---------------- */
  function dealPaper(o, signedA, signedB) {
    const s = G.state;
    const a = A().byId(o.artistId);
    const p = G.Works.partner(o.partnerId);
    const share = G.Works.share([o.artistId]);
    const no = `${String(o.no).padStart(3, '0')}/${U.dateParts(o.day).y}/HĐDV-${abbr(p.name)}`;
    const days = o.end > o.start ? `từ ${U.fmtDate(o.start)} đến ${U.fmtDate(o.end)} (${o.days} ngày)` : `ngày ${U.fmtDate(o.start)}`;
    return `
      <div class="contract-paper contract-doc rounded-md border-2 border-[#C9B89A] px-4 py-4 shadow-inner">
        <div class="text-center">
          <p class="text-[12px] font-bold uppercase">${U.esc(p.name)} × ${U.esc(G.state.ceo.companyName)}</p>
          <p class="-mt-1 text-[11px]">―――――――――</p>
          <p class="mt-2 text-[16px] font-bold uppercase tracking-wide">Hợp đồng hợp tác quảng bá</p>
          <p class="text-[12px] italic">Số: ${no}</p>
        </div>
        <p class="mt-3 italic">Hôm nay, ${dateLine(o.day)}, chúng tôi gồm:</p>
        <p class="mt-2 font-bold uppercase">Bên A: ${U.esc(p.name)}</p>
        <p>– Người đại diện: <b class="contract-name">${U.esc(o.rep_name)}</b> &nbsp;·&nbsp; Chức vụ: Giám đốc thương hiệu</p>
        <p>– Địa chỉ: ${U.esc(D.DISTRICTS[p.district].name)}</p>
        <p class="mt-2 font-bold uppercase">Bên B: Công ty ${U.esc(s.ceo.companyName)}</p>
        <p>– Đại diện ký kết: <b class="contract-name">Công ty ${U.esc(s.ceo.companyName)}</b></p>
        <p>– Nghệ sĩ thực hiện: <b class="contract-name">${U.esc(a ? A().name(a) : '')}</b>${a && a.stageName ? ` (tên thật <span class="contract-name">${U.esc(a.realName)}</span>)` : ''}</p>
        <p class="mt-2"><b>Điều 1. Nội dung công việc.</b> Bên B cử nghệ sĩ thực hiện: <b>${U.esc(o.title)}</b> cho Bên A.</p>
        <p><b>Điều 2. Thời gian.</b> ${days}. Lịch làm việc do Bên A sắp xếp, Bên B có trách nhiệm bố trí nghệ sĩ có mặt đúng giờ.</p>
        <p><b>Điều 3. Thù lao.</b> <b>${U.money(o.pay)}</b>, thanh toán sau khi hoàn thành công việc. Bên B hưởng ${Math.round(share * 100)}% theo hợp đồng với nghệ sĩ.</p>
        <p><b>Điều 4. Vi phạm.</b> Nếu nghệ sĩ không có mặt, Bên A được đơn phương chấm dứt hợp đồng và Bên B bồi thường <b>${Math.round(D.DEAL_PENALTY * 100)}% thù lao</b> (${U.money(Math.round(o.pay * D.DEAL_PENALTY / 100000) * 100000)}).</p>
        <p><b>Điều 5. Hình ảnh.</b> Bên A được sử dụng hình ảnh nghệ sĩ cho mục đích quảng bá trong 12 tháng.</p>
        <p><b>Điều 6.</b> Hợp đồng lập thành 02 bản có giá trị như nhau, mỗi bên giữ 01 bản.</p>
        <div class="mt-4 grid grid-cols-2 gap-3 text-center">
          <div>
            <p class="font-bold uppercase">Đại diện Bên A</p>
            <p class="text-[11px] italic">(Ký, đóng dấu)</p>
            <div class="relative mt-1 flex h-[80px] items-center justify-center">
              ${signedA ? `${sign(o.rep_name, -5)}
              <span class="absolute bottom-0 right-1 flex h-12 w-12 rotate-[-12deg] items-center justify-center rounded-full border-2 border-[#C0394A] text-center text-[7px] font-bold uppercase leading-tight text-[#C0394A] opacity-80">${U.esc(p.name.slice(0, 18))}</span>` : ''}
            </div>
            <p class="contract-name mt-1">${U.esc(o.rep_name)}</p>
          </div>
          <div>
            <p class="font-bold uppercase">Đại diện Bên B</p>
            <p class="text-[11px] italic">(Ký thay mặt công ty)</p>
            <div class="mt-1" data-signslot>${signedB || ''}</div>
            <p class="contract-name mt-1">Công ty ${U.esc(s.ceo.companyName)}</p>
          </div>
        </div>
      </div>`;
  }

  /* Ký hợp đồng thương vụ. onDone(result | null): null khi không ký */
  C.openDeal = function (offer, onDone) {
    const p = G.Works.partner(offer.partnerId);
    const body = document.createElement('div');
    let finished = false;
    const finish = (r) => { if (finished) return; finished = true; onDone && onDone(r); };
    const m = UI.modal({ title: '📜 Hợp đồng thương vụ', body, headClass: 'bg-butter', className: 'modal-paper max-h-[94%]', onClose: () => finish(null) });
    body.innerHTML = `${dealPaper(offer, true, '')}
      <div class="mt-3 flex flex-wrap items-center gap-2">
        <button class="btn btn-sm" data-clear>Ký lại</button>
        <span class="flex-1 text-[11px] font-bold text-ink/60" data-status>${U.esc(p.name)} đã ký và đóng dấu. Hãy ký vào ô của Bên B.</span>
      </div>
      <div class="mt-3 flex gap-2">
        <button class="btn" data-no>Không ký</button>
        <button class="btn btn-peach flex-1" data-sign disabled>✍️ Ký hợp đồng</button>
      </div>`;
    const pad = signaturePad(body.querySelector('[data-signslot]'));
    const signBtn = body.querySelector('[data-sign]');
    const status = body.querySelector('[data-status]');
    pad.onchange = () => { signBtn.disabled = !pad.signed(); status.textContent = pad.signed() ? '✓ Đã có chữ ký của công ty.' : `${p.name} đã ký và đóng dấu. Hãy ký vào ô của Bên B.`; };
    body.querySelector('[data-clear]').onclick = () => pad.clear();
    body.querySelector('[data-no]').onclick = () => m.close();
    signBtn.onclick = () => {
      if (!pad.signed()) return;
      const r = G.Works.signDeal(offer, pad.dataURL());
      if (!r.ok) { UI.toast(r.msg, 'warn'); return; }
      finish(r);
      m.close();
    };
  };
  C.viewDeal = function (w) {
    if (!w.contract) return;
    const a = A().byId(w.artistIds[0]);
    const offer = { artistId: w.artistIds[0], partnerId: w.partnerId, title: w.dealTitle || w.title, days: w.end - w.start + 1, start: w.start, end: w.end, pay: w.pay, rep_name: w.contract.repName, no: w.contract.no, day: w.contract.day };
    const sig = w.contract.signature ? `<img src="${w.contract.signature}" alt="Chữ ký Bên B" class="mx-auto h-[80px] w-full object-contain" style="image-rendering:auto" />` : '<p class="flex h-[80px] items-center justify-center contract-sign text-[34px]">(đã ký)</p>';
    const body = U.el(`<div>${dealPaper(offer, true, sig)}</div>`);
    UI.modal({ title: `📜 Hợp đồng – ${U.esc(a ? A().name(a) : '')}`, body, className: 'modal-paper' });
  };

  C.view = function (a) {
    if (!a.contract) return;
    const body = document.createElement('div');
    body.innerHTML = paper(a, a.contract, false);
    const slot = body.querySelector('[data-signslot]');
    slot.innerHTML = a.contract.signature
      ? `<img src="${a.contract.signature}" alt="Chữ ký Bên A" class="mx-auto h-[80px] w-full object-contain" style="image-rendering:auto" />`
      : '<p class="contract-sign flex h-[80px] items-center justify-center text-[34px]">(đã ký)</p>';
    UI.modal({ title: `📜 Hợp đồng – ${U.esc(A().name(a))}`, body, className: 'modal-paper' });
  };
})();
