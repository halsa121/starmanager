/* Lõi giao diện: modal, toast, xác nhận, các mảnh UI dùng chung */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;

  const UI = (G.UI = { stack: [] });

  UI.root = () => document.getElementById('game');
  UI.isBlocked = () => UI.stack.length > 0;

  /* Mở modal / bottom sheet.
     opts: { title, body (html|Element), sheet, closable=true, onClose, className, head (html bổ sung), noHead } */
  UI.modal = function (opts) {
    const closable = opts.closable !== false;
    const overlay = U.el(`<div class="overlay ${opts.sheet ? '' : 'center'}" role="dialog" aria-modal="true"></div>`);
    const box = U.el(`<div class="${opts.boxClass || (opts.sheet ? 'sheet' : 'modal')} ${opts.className || ''}"></div>`);
    if (!opts.noHead) {
      const head = U.el(`<div class="modal-head ${opts.headClass || 'bg-butter'}">
        <h2 class="text-base font-extrabold leading-tight">${opts.title || ''}</h2>
        <div class="flex shrink-0 items-center gap-2" data-tools>${opts.head || ''}${closable ? '<button class="icon-btn" data-close aria-label="Đóng">✕</button>' : ''}</div>
      </div>`);
      box.appendChild(head);
    }
    const body = document.createElement('div');
    body.className = opts.bodyClass || 'modal-body';
    if (typeof opts.body === 'string') body.innerHTML = opts.body;
    else if (opts.body) body.appendChild(opts.body);
    box.appendChild(body);
    overlay.appendChild(box);
    UI.root().appendChild(overlay);
    if (!opts.noHead) UI.watchNotes(box, box.querySelector('[data-tools]'));
    const prevFocus = document.activeElement;

    const api = {
      el: box, body, overlay,
      close() {
        if (api.closed) return;
        api.closed = true;
        overlay.remove();
        UI.stack = UI.stack.filter((x) => x !== api);
        if (prevFocus && prevFocus.focus && prevFocus.isConnected) prevFocus.focus();
        opts.onClose && opts.onClose();
        if (G.Office && G.state) G.Office.updateClock();
      },
    };
    UI.stack.push(api);
    if (closable) {
      overlay.addEventListener('click', (e) => { if (e.target === overlay) api.close(); });
      box.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', api.close));
    }
    overlay.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && closable && UI.stack[UI.stack.length - 1] === api) { e.stopPropagation(); api.close(); }
      if (e.key === 'Tab') { // giữ focus trong modal
        const f = [...box.querySelectorAll('button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter((x) => x.offsetParent);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
    setTimeout(() => {
      const first = box.querySelector('[autofocus]') || box.querySelector('button:not(.note-btn), input, select');
      first && first.focus({ preventScroll: true });
    }, 30);
    if (G.Office && G.state) G.Office.updateClock();
    return api;
  };

  /* ---- Chú thích nằm trong nút i ----
     Mọi dòng hướng dẫn, chú thích mang lớp "note": không hiện trên màn hình, chỉ đọc được khi bấm nút i.
     data-h: tên mục mà dòng đó giải thích. */
  UI.notes = (root) => {
    const seen = new Set();
    return [...root.querySelectorAll('.note')].filter((n) => {
      const key = (n.dataset.h || '') + n.textContent.trim();
      if (!n.textContent.trim() || n.closest('.hidden') || seen.has(key)) return false;
      seen.add(key);
      return true;
    }).map((n) => ({ h: n.dataset.h || '', html: n.innerHTML.trim().replace(/^[·,]\s*/, '') }));
  };
  UI.noteList = (list) => `<ul class="note-list">${list.map((x) => `<li>${x.h ? `<b>${U.esc(x.h)}:</b> ` : ''}${x.html}</li>`).join('')}</ul>`;
  UI.noteButton = (root) => {
    const b = U.el('<button type="button" class="icon-btn note-btn" aria-label="Xem hướng dẫn" title="Hướng dẫn">i</button>');
    b.onclick = (e) => { e.stopPropagation(); UI.modal({ title: 'ⓘ Hướng dẫn', headClass: 'bg-sky2', body: UI.noteList(UI.notes(root)) }); };
    return b;
  };
  /* Nút i tự hiện khi nội dung có chú thích và tự ẩn khi không còn */
  UI.watchNotes = (root, host) => {
    const b = UI.noteButton(root);
    const sync = () => { b.style.display = UI.notes(root).length ? '' : 'none'; };
    host.prepend(b);
    sync();
    new MutationObserver((list) => { if (list.some((x) => x.type === 'childList' || !b.contains(x.target))) sync(); })
      .observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  };

  UI.closeAll = () => { [...UI.stack].forEach((m) => m.close()); if (UI.resetEvents) UI.resetEvents(); };

  UI.toast = function (msg, type = 'info') {
    const host = document.getElementById('toasts');
    if (!host) return;
    const bg = type === 'warn' ? 'bg-[#FFD9DC]' : type === 'ok' ? 'bg-mint' : 'bg-white';
    const t = U.el(`<div class="toast ${bg}" role="status">${U.esc(msg)}</div>`);
    host.appendChild(t);
    while (host.children.length > 3) host.firstElementChild.remove();
    setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 320); }, 3200);
  };

  UI.confirm = function ({ title, message, confirm = 'Đồng ý', cancel = 'Thôi', danger = false }) {
    return new Promise((resolve) => {
      let done = false;
      const m = UI.modal({
        title,
        className: 'modal-sm',
        headClass: danger ? 'bg-[#FFD9DC]' : 'bg-butter',
        body: `<p class="text-sm font-semibold leading-relaxed">${message}</p>
          <div class="mt-4 flex justify-end gap-2">
            <button class="btn" data-no>${cancel}</button>
            <button class="btn ${danger ? 'btn-rose' : 'btn-mint'}" data-yes>${confirm}</button>
          </div>`,
        onClose: () => { if (!done) resolve(false); },
      });
      m.body.querySelector('[data-no]').onclick = () => { done = true; m.close(); resolve(false); };
      m.body.querySelector('[data-yes]').onclick = () => { done = true; m.close(); resolve(true); };
    });
  };

  /* ---- Mảnh UI dùng chung ---- */
  UI.avatar = function (ap, size = 40, expr = 'normal', cls = '') {
    const c = document.createElement('canvas');
    c.width = 28; c.height = 28;
    c.style.width = size + 'px'; c.style.height = size + 'px';
    c.className = 'pixelated ' + cls;
    G.Sprites.drawAvatar(c, ap, expr);
    return c;
  };
  /* Chèn avatar vào các thẻ <span data-avatar="id"> sau khi render HTML */
  UI.hydrateAvatars = function (root, lookup) {
    root.querySelectorAll('[data-avatar]').forEach((slot) => {
      const a = lookup(slot.dataset.avatar);
      if (!a) return;
      const size = Number(slot.dataset.size || 40);
      slot.replaceWith(UI.avatar(a.appearance, size, G.Artists.expression(a), slot.className));
    });
  };

  UI.hearts = function (pts, small) {
    const h = G.Artists.hearts(pts);
    const row = (from) => `<span class="heart-row">${Array.from({ length: 5 }, (_, i) => `<i class="px-heart${from + i <= h ? ' on' : ''}"></i>`).join('')}</span>`;
    return `<span class="hearts${small ? ' hearts-sm' : ''}" role="img" aria-label="${h}/${D.HEART_MAX} tim">${row(1)}${row(6)}<b>${h}/${D.HEART_MAX}</b></span>`;
  };

  UI.statBar = function (key, value, opts = {}) {
    const st = D.STATS[key];
    const warn = key === 'stamina' && value <= 20;
    const color = warn ? '#E8505B' : st.color;
    return `<div class="flex items-center gap-2 ${opts.compact ? 'text-[11px]' : 'text-xs'} font-bold">
      <span class="${opts.compact ? 'w-16' : 'w-20'} shrink-0">${st.name}</span>
      <div class="stat-bar ${warn ? 'warn-blink' : ''}"><span style="width:${value}%;background:${color}"></span></div>
      <span class="w-7 shrink-0 text-right tabular-nums ${warn ? 'text-rose' : ''}">${value}</span>
    </div>`;
  };

  UI.statusBadge = function (a) {
    if (a.hospital) return '<span class="chip bg-[#FFD9DC]">🏥 Nằm viện</span>';
    if (a.recovery && a.recovery.ban) return '<span class="chip bg-[#FFD9DC]">⚠️ Tạm ngừng</span>';
    if (a.recovery) return '<span class="chip bg-sky2">🩹 Hồi phục</span>';
    if (a.leave) return `<span class="chip bg-sky2">${U.esc(G.Leave.label(a))}</span>`;
    const g = G.Company && G.state && G.Company.groupOf(a);
    const gc = g ? ` <span class="chip bg-lav">👥 ${U.esc(g.name)}</span>` : '';
    const C = G.Career, tm = C.team(a), own = tm && g && tm.id === g.id;
    const role = `<span class="chip bg-butter">${C.icon(a)} ${U.esc(C.role(a))}</span>`;
    if (C.isPro(a)) return role + (own ? '' : gc);
    if (tm) return role + gc;
    return `<span class="chip bg-mint">Thực tập sinh${a.publicized ? ' · 🌱 Đã công khai' : ''}</span>` + gc;
  };

  UI.activityLabel = function (a) {
    if (a.hospital) return `Nằm viện tới ${U.fmtDM(a.hospital.until)}`;
    if (a.recovery) return `${a.recovery.ban ? 'Tạm ngừng' : 'Hồi phục'} tới ${U.fmtDM(a.recovery.until)}`;
    if (a.leave) return `${G.Leave.label(a)} tới ${U.fmtDM(a.leave.until)}`;
    // Đang làm gì ngay lúc này; giữa hai buổi thì nói buổi sắp tới
    const Sc = G.Schedule, s = G.state, i = Sc.nowSlot();
    const x = i === null ? null : Sc.at(a.id, s.day, i);
    const name = (it) => { const w = it.e && it.e.workId && G.Works.byId(it.e.workId); return it.activity === 'school' ? Sc.schoolName(a) : w ? `${D.ACTIVITIES[it.activity].short}: ${w.title}` : D.ACTIVITIES[it.activity].name; };
    if (x) return name(x);
    if (i !== null) return i === D.EVENING ? 'Nghỉ ở nhà' : 'Buổi trống, đang nghỉ';
    if (s.minute / 60 >= D.LUNCH[0] && s.minute / 60 < D.LUNCH[1]) return 'Nghỉ trưa';
    const next = s.minute / 60 < 8 ? Sc.at(a.id, s.day, 0) : null;
    return next ? `08:00 ${name(next)}` : 'Nghỉ ngơi';
  };

  /* Ô nhập tiền dạng số + hiển thị định dạng */
  UI.parseMoney = (v) => Number(String(v).replace(/[^\d]/g, '')) || 0;
})();
