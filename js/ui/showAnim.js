/* Hình động pixel: công bố thứ hạng show sống còn (kim tự tháp ghế), đêm chung kết,
   mở phong bì lễ trao giải. Khi có hình động, các lịch trình này không bật banner thông báo nữa. */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const F = () => G.Fans;
  const A = () => G.Artists;
  const SA = (G.ShowAnim = {});
  const reduce = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduce() ? Math.min(ms, 120) : ms));

  /* ---------------- Sân khấu kim tự tháp ---------------- */
  const Wd = 192, Ht = 124;
  // Vị trí ghế theo hạng (1 ở đỉnh, 2–3, 4–6, 7–11), ngoài top 11 đứng dưới sàn
  const TIERS = [[96], [78, 114], [60, 96, 132], [42, 69, 96, 123, 150]];
  const TIER_Y = [24, 42, 60, 78];
  function seatOf(rank) {
    let n = rank;
    for (let t = 0; t < TIERS.length; t++) {
      if (n <= TIERS[t].length) return { x: TIERS[t][n - 1], y: TIER_Y[t] };
      n -= TIERS[t].length;
    }
    return { x: 18 + ((rank * 41) % 156), y: 102 };
  }
  SA.seatOf = seatOf;

  /* Font số pixel 3×5 cho huy hiệu thứ hạng */
  const DIG = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111', '#': '010111010111010' };
  function pxText(ctx, str, cx, y, col) {
    const w = str.length * 4 - 1;
    let x = Math.round(cx - w / 2);
    ctx.fillStyle = col;
    for (const ch of str) { const g = DIG[ch]; if (g) for (let i = 0; i < 15; i++) if (g[i] === '1') ctx.fillRect(x + (i % 3), y + Math.floor(i / 3), 1, 1); x += 4; }
    return w;
  }
  /* Huy hiệu: 'ok' (✓ xanh), 'out' (✗ đỏ), hoặc số hạng */
  function badge(ctx, kind, cx, y) {
    const r = (x, yy, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, yy, w, h); };
    if (kind === 'ok' || kind === 'out') {
      const bg = kind === 'ok' ? '#5FB878' : '#E8505B';
      r(cx - 4, y, 9, 9, bg); r(cx - 5, y + 1, 11, 7, bg); r(cx - 3, y + 1, 7, 1, kind === 'ok' ? '#8ED6A2' : '#FF8A93');
      ctx.fillStyle = '#FFFFFF';
      if (kind === 'ok') [[-2, 4], [-1, 5], [0, 6], [1, 5], [2, 4], [3, 3]].forEach(([dx, dy]) => ctx.fillRect(cx + dx, y + dy - 1, 1, 2));
      else for (let i = -2; i <= 2; i++) { ctx.fillRect(cx + i, y + 4 + i, 1, 1); ctx.fillRect(cx + i, y + 4 - i, 1, 1); }
      return;
    }
    const w = kind.length * 4 + 3;
    r(Math.round(cx - w / 2), y, w, 9, '#FFD34D'); r(Math.round(cx - w / 2) + 1, y + 1, w - 2, 1, '#FFF1B8');
    pxText(ctx, kind, cx, y + 2, '#6B4A1E');
  }

  function pyramid(opts = {}) {
    const c = document.createElement('canvas');
    c.width = Wd; c.height = Ht;
    c.className = 'pixelated block w-full rounded-xl border-[3px] border-ink';
    c.style.imageRendering = 'pixelated';
    const ctx = c.getContext('2d');
    const actors = new Map();
    const lit = new Set();      // ghế sáng (thí sinh khác đã công bố)
    const confetti = [], fireworks = [];
    let t = 0, alive = true, spotX = Wd / 2, spotTo = Wd / 2, burst = 0, fw = 0, dark = 0;
    const r = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
    function draw() {
      if (!alive || (!c.isConnected && t > 5)) { alive = false; return; }
      t++;
      // nền sân khấu: xanh tím dịu, dải đèn LED
      r(0, 0, Wd, Ht, '#2B2342');
      for (let x = 0; x < Wd; x += 12) r(x, 0, 6, Ht, '#31284B');
      for (let i = 0; i < 24; i++) r(4 + i * 8, 4, 2, 2, ['#FF9DB0', '#8EC5FF', '#FFE48A', '#B79CF0'][(i + Math.floor(t / 10)) % 4]);
      // bảng tên show
      if (opts.title) {
        r(62, 8, 68, 10, '#E6A9BE'); r(63, 9, 66, 8, '#FFF1B8');
        for (let i = 0; i < 5; i++) { const sx = 70 + i * 13, on = (i + Math.floor(t / 12)) % 2; r(sx, 12, 3, 1, on ? '#E7B93C' : '#F2C0D0'); r(sx + 1, 11, 1, 3, on ? '#E7B93C' : '#F2C0D0'); }
      }
      // kim tự tháp: các bậc bo góc màu pastel
      const step = (y, x0, x1, col, top) => { r(x0 + 2, y, x1 - x0 - 4, 1, top); r(x0 + 1, y + 1, x1 - x0 - 2, 1, top); r(x0, y + 2, x1 - x0, 6, col); r(x0, y + 8, x1 - x0, 1, '#4A3B66'); };
      step(36, 84, 108, '#E9C9F0', '#FFF0FA');
      step(54, 66, 126, '#D9C2F0', '#F4E9FF');
      step(72, 48, 144, '#C9B6EE', '#ECE4FF');
      step(90, 30, 162, '#B8A8E6', '#E3DCFF');
      // ngai vàng hạng 1
      r(91, 26, 10, 10, '#E7B93C'); r(92, 27, 8, 8, '#FFD34D'); r(95, 22, 2, 3, '#FFF4D0');
      // ghế
      for (let rk = 2; rk <= 11; rk++) { const s = seatOf(rk); r(s.x - 4, s.y + 6, 8, 6, lit.has(rk) ? '#FFE9A8' : '#7C6AA6'); r(s.x - 4, s.y + 6, 8, 1, lit.has(rk) ? '#FFFFFF' : '#9A8AC4'); }
      // bóng thí sinh khác (đã công bố) trên ghế sáng
      lit.forEach((rk) => { if ([...actors.values()].some((a) => a.rank === rk && a.seated)) return; const s = seatOf(rk); r(s.x - 3, s.y - 4, 6, 6, '#5E4E86'); r(s.x - 4, s.y + 1, 8, 6, '#5E4E86'); r(s.x - 2, s.y - 3, 4, 2, '#7A6AA2'); });
      // sàn
      r(0, 98, Wd, Ht - 98, '#3A2F57'); r(0, 98, Wd, 1, '#5A4B7E');
      // đèn chiếu dò tìm
      spotX += (spotTo - spotX) * 0.12;
      ctx.fillStyle = 'rgba(255,244,200,0.16)';
      ctx.beginPath(); ctx.moveTo(spotX - 4, 0); ctx.lineTo(spotX + 4, 0); ctx.lineTo(spotX + 22, Ht); ctx.lineTo(spotX - 22, Ht); ctx.closePath(); ctx.fill();
      // nhân vật của công ty
      actors.forEach((a, k) => {
        a.x += (a.tx - a.x) * 0.1; a.y += (a.ty - a.y) * 0.1;
        if (Math.abs(a.tx - a.x) < 0.5 && Math.abs(a.ty - a.y) < 0.5) a.seated = a.rank != null;
        const bob = a.seated ? 0 : Math.floor(t / 8 + k.length) % 2;
        if (a.glow) { ctx.fillStyle = 'rgba(255,233,168,.35)'; ctx.beginPath(); ctx.arc(a.x, a.y - 2, 12, 0, Math.PI * 2); ctx.fill(); }
        ctx.globalAlpha = a.dim ? 0.45 : 1;
        ctx.drawImage(a.frame, Math.round(a.x - 8), Math.round(a.y - 16 - bob), 16, 24);
        ctx.globalAlpha = 1;
        if (a.tag) badge(ctx, a.tag, Math.round(a.x), Math.round(a.y + 9));
      });
      // tắt đèn khi có người dừng chân
      if (dark > 0) { dark--; ctx.fillStyle = `rgba(10,5,20,${Math.min(0.5, dark / 40)})`; ctx.fillRect(0, 0, Wd, Ht); }
      // pháo hoa
      if (fw > 0 && t % 14 === 0) { fw--; const fx = U.ri(30, Wd - 30), fy = U.ri(14, 44), col = U.pick(['#FFD34D', '#FF9DB0', '#8EC5FF', '#7ED6A5', '#FFFFFF']); for (let i = 0; i < 14; i++) { const ang = (i / 14) * Math.PI * 2; fireworks.push({ x: fx, y: fy, vx: Math.cos(ang) * 1.1, vy: Math.sin(ang) * 1.1, life: 26, c: col }); } }
      for (let i = fireworks.length - 1; i >= 0; i--) { const p = fireworks[i]; p.x += p.vx; p.y += p.vy; p.vy += 0.03; p.life--; ctx.fillStyle = p.c; ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); if (p.life <= 0) fireworks.splice(i, 1); }
      // pháo giấy
      if (burst > 0) { burst--; for (let i = 0; i < 4; i++) confetti.push({ x: U.ri(10, Wd - 10), y: -2, vy: U.rf(0.6, 1.5), vx: U.rf(-0.4, 0.4), c: U.pick(['#FFD34D', '#FF9DB0', '#8EC5FF', '#7ED6A5', '#FFFFFF']) }); }
      for (let i = confetti.length - 1; i >= 0; i--) { const p = confetti[i]; p.x += p.vx; p.y += p.vy; r(Math.round(p.x), Math.round(p.y), 2, 2, p.c); if (p.y > Ht) confetti.splice(i, 1); }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
    return {
      canvas: c,
      add(id, ap) { const a = { frame: G.Sprites.frameCanvas(ap, 'normal', 0, false), ap, x: Wd / 2 + (actors.size % 2 ? 1 : -1) * (actors.size * 10), y: 112, tx: Wd / 2 + (actors.size % 2 ? 1 : -1) * (actors.size * 10), ty: 112, rank: null }; actors.set(id, a); return a; },
      center(id) { const a = actors.get(id); if (!a) return; a.tx = Wd / 2; a.ty = 112; a.glow = true; spotTo = Wd / 2; },
      seat(id, rank, out, tag) {
        const a = actors.get(id); if (!a) return;
        const s = out ? { x: 18 + ((rank * 41) % 156), y: 102 } : seatOf(rank);
        a.rank = rank; a.tx = s.x; a.ty = s.y + (rank > 11 ? 0 : 2); a.dim = !!out; a.glow = !out && rank <= 11; a.tag = tag || '';
        a.frame = G.Sprites.frameCanvas(a.ap, out ? 'sad' : rank <= 11 ? 'joy' : 'normal', 0, false);
        spotTo = s.x; if (out) dark = 40; else if (rank <= 3) burst = 30;
      },
      light(rank) { lit.add(rank); spotTo = seatOf(rank).x; },
      spot(x) { spotTo = x; },
      sweep() { spotTo = U.ri(30, Wd - 30); },
      celebrate() { burst = 50; fw = 10; },
      stop() { alive = false; },
    };
  }
  SA.pyramid = pyramid;

  /* Chữ số chạy (hiệu ứng hồi hộp) rồi dừng ở giá trị thật */
  async function roll(el, final, max, ms = 1500) {
    if (reduce()) { el.textContent = final; return; }
    const t0 = performance.now();
    let delay = 40;
    while (performance.now() - t0 < ms) {
      el.textContent = U.ri(1, Math.max(2, max));
      await new Promise((r) => setTimeout(r, delay));
      delay = Math.min(220, delay * 1.12);
    }
    el.textContent = final;
    el.classList.remove('sa-pop'); void el.offsetWidth; el.classList.add('sa-pop');
  }
  SA.roll = roll;

  const entOf = (id) => A().byId(id) || G.Company.group(id);
  const apOf = (e) => (e && e.appearance) || (e && F().members(e)[0] ? F().members(e)[0].appearance : null);

  /* ================= CÔNG BỐ THỨ HẠNG TUẦN ================= */
  UI.EVENTS.survivalRank = function (ev, done) {
    const w = G.Works.byId(ev.workId);
    if (!w) { done(); return; }
    const rows = ev.rows.slice().sort((a, b) => b.rank - a.rank); // công bố từ thấp tới cao cho hồi hộp
    const body = U.el(`<div class="space-y-2">
      <div data-stage></div>
      <div class="rounded-xl border-[3px] border-ink bg-[#FFF4F6] p-2 text-center">
        <p class="text-[11px] font-extrabold text-ink/60" data-sub>"${U.esc(w.show)}" · Tuần ${ev.week} · ${U.esc(ev.round)}</p>
        <p class="font-pixel text-[36px] leading-none text-[#C2416B]" data-num>?</p>
        <p class="min-h-[18px] text-[13px] font-extrabold" data-cap>Ánh đèn sân khấu vụt tắt…</p>
      </div>
      <div class="flex gap-2"><button class="btn flex-1" data-skip>Xem nhanh</button><button class="btn btn-peach flex-[2]" data-next disabled>…</button></div>
    </div>`);
    const sc = pyramid({ title: w.show });
    body.querySelector('[data-stage]').appendChild(sc.canvas);
    rows.forEach((r) => { const e = entOf(r.id); const ap = apOf(e); if (ap) sc.add(r.id, ap); });
    const num = body.querySelector('[data-num]'), cap = body.querySelector('[data-cap]'), next = body.querySelector('[data-next]');
    let skipped = false, closed = false;
    const m = UI.modal({ title: '⚔️ Công bố thứ hạng', body, closable: false, headClass: 'bg-[#FFE0E0]', onClose: () => { closed = true; sc.stop(); done(); } });
    const tap = () => new Promise((res) => { next.disabled = false; next.onclick = () => { next.disabled = true; res(); }; if (skipped) res(); });
    const summary = () => {
      cap.innerHTML = ev.cut ? `Vòng loại trừ: ${ev.cut} người đi tiếp` : 'Thứ hạng tuần này đã công bố';
      num.textContent = '★';
      const list = U.el(`<ul class="space-y-1">${ev.rows.slice().sort((a, b) => a.rank - b.rank).map((r) => {
        const mv = r.prev ? (r.rank < r.prev ? `<span class="text-[#2F8F5B]">▲${r.prev - r.rank}</span>` : r.rank > r.prev ? `<span class="text-rose">▼${r.rank - r.prev}</span>` : '<span class="text-ink/50">–</span>') : '<span class="text-ink/50">mới</span>';
        return `<li class="flex items-center gap-2 rounded-lg border-2 border-ink/70 ${r.out ? 'bg-[#FFE6E8]' : 'bg-white'} px-2 py-1 text-xs font-bold"><span class="min-w-0 flex-1 truncate">${U.esc(r.name)}</span><span class="font-extrabold">Hạng ${r.rank}/${ev.field}</span> ${mv} ${r.out ? '<span class="chip bg-[#FFD9DC]">Dừng chân</span>' : ev.cut ? '<span class="chip bg-mint">Đi tiếp</span>' : ''}</li>`;
      }).join('')}</ul>`);
      body.querySelector('[data-next]').parentElement.before(list);
      const nx = w.status === 'active' ? G.Broadcast.roundAt(w.type, w.week) : null;
      if (nx) list.insertAdjacentHTML('afterend', `<p class="text-[11px] font-bold text-ink/60">Tuần sau: ${U.esc(nx.r.name)}</p>`);
      body.querySelector('[data-skip]').remove();
      next.disabled = false; next.textContent = 'Xem tiếp'; next.onclick = () => m.close();
    };
    body.querySelector('[data-skip]').onclick = () => {
      skipped = true;
      rows.forEach((r) => sc.seat(r.id, r.rank, r.out, r.out ? 'out' : ev.cut ? 'ok' : String(r.rank)));
      next.onclick && next.onclick();
    };
    (async () => {
      await wait(700);
      for (const r of rows) {
        if (closed || skipped) break;
        sc.center(r.id);
        cap.textContent = `Hạng tiếp theo thuộc về…`;
        sc.sweep();
        await roll(num, r.rank, ev.field, 1500);
        if (closed || skipped) break;
        cap.innerHTML = `<b>${U.esc(r.name)}</b>${r.out ? ' · dừng chân tại đây' : r.prev ? (r.rank < r.prev ? ` · vươn lên ${r.prev - r.rank} bậc!` : r.rank > r.prev ? ` · tụt ${r.rank - r.prev} bậc` : ' · giữ vững thứ hạng') : ''}`;
        sc.seat(r.id, r.rank, r.out, r.out ? 'out' : ev.cut ? 'ok' : String(r.rank));
        next.textContent = r === rows[rows.length - 1] ? 'Xem tổng kết' : 'Người tiếp theo →';
        await tap();
      }
      if (!closed) summary();
    })();
  };

  /* ================= ĐÊM CHUNG KẾT ================= */
  function fakeName() {
    const f = U.chance(0.5);
    return `${U.pick(D.VN_LAST)} ${U.pick(f ? D.VN_MID_F : D.VN_MID_M)} ${U.pick(f ? D.VN_FIRST_F : D.VN_FIRST_M)}`;
  }
  UI.EVENTS.survivalFinal = function (ev, done) {
    const w = G.Works.byId(ev.workId);
    if (!w) { done(); return; }
    const pg = ev.pgId && G.ProjectGroup ? G.ProjectGroup.byId(ev.pgId) : null;
    const trainee = w.type === 'trainee';
    const topN = trainee ? D.SURVIVAL_TOP || 11 : 3;
    // Danh sách công bố: từ hạng thấp nhất trong top lên hạng 1
    let lineup;
    if (pg) lineup = pg.lineup.slice();
    else {
      lineup = [];
      for (let rk = 1; rk <= topN; rk++) {
        const x = w.entrants.find((en) => !en.out && en.final === rk);
        const e = x && entOf(x.id);
        lineup.push(e ? { rank: rk, id: x.id, name: F().name(e), mine: true } : { rank: rk, name: trainee ? fakeName() : U.pick(D.AWARD_FILLERS.music), mine: false });
      }
    }
    lineup.sort((a, b) => b.rank - a.rank);
    const mine = w.entrants.map((x) => ({ x, e: entOf(x.id) })).filter((o) => o.e);
    const body = U.el(`<div class="space-y-2">
      <div data-stage></div>
      <div class="rounded-xl border-[3px] border-ink bg-[#FFF8E6] p-2 text-center">
        <p class="text-[11px] font-extrabold text-ink/60">🔴 Trực tiếp · Đêm chung kết "${U.esc(w.show)}"</p>
        <p class="font-pixel text-[32px] leading-none text-[#C2416B]" data-num>${trainee ? 'TOP 11' : 'TOP 3'}</p>
        <p class="min-h-[18px] text-[13px] font-extrabold" data-cap>${trainee ? 'Ai sẽ góp mặt trong đội hình ra mắt?' : 'Ai sẽ trở thành quán quân?'}</p>
      </div>
      <div class="flex gap-2"><button class="btn flex-1" data-skip>Xem nhanh</button><button class="btn btn-peach flex-[2]" data-next disabled>…</button></div>
    </div>`);
    const sc = pyramid({ title: 'CHUNG KẾT' });
    body.querySelector('[data-stage]').appendChild(sc.canvas);
    mine.forEach(({ x, e }) => { const ap = apOf(e); if (ap) sc.add(x.id, ap); });
    const num = body.querySelector('[data-num]'), cap = body.querySelector('[data-cap]'), next = body.querySelector('[data-next]');
    let skipped = false, closed = false;
    const m = UI.modal({ title: '🌟 Đêm chung kết', body, closable: false, headClass: 'bg-butter', onClose: () => { closed = true; sc.stop(); done(); } });
    const tap = (auto) => new Promise((res) => { next.disabled = false; let ok = false; const go = () => { if (ok) return; ok = true; next.disabled = true; res(); }; next.onclick = go; if (skipped) go(); if (auto) setTimeout(go, reduce() ? 150 : auto); });
    const finish = () => {
      // người của công ty không vào top: xếp dưới sàn, mờ đi
      mine.forEach(({ x }) => { if (!lineup.some((l) => l.id === x.id)) sc.seat(x.id, Math.max(12, x.final || x.rank || 12), true, 'out'); });
      sc.celebrate();
      num.textContent = trainee ? (pg ? pg.name : 'TOP 11') : '👑';
      cap.innerHTML = trainee ? (pg ? `Đội hình <b>${U.esc(pg.name)}</b> chính thức ra mắt!` : 'Đội hình Top 11 chính thức ra mắt!') : `Quán quân: <b>${U.esc(lineup[lineup.length - 1].name)}</b>`;
      const res = U.el(`<ul class="space-y-1">${(ev.lines || []).map((l) => `<li class="rounded-lg border-2 border-ink/70 bg-white px-2 py-1 text-xs font-bold">${U.esc(l)}</li>`).join('')}</ul>`);
      next.parentElement.before(res);
      body.querySelector('[data-skip]').remove();
      next.disabled = false; next.textContent = 'Tuyệt vời!'; next.onclick = () => m.close();
    };
    body.querySelector('[data-skip]').onclick = () => {
      skipped = true;
      lineup.forEach((l) => { if (l.mine && l.id) sc.seat(l.id, l.rank, false, String(l.rank)); else sc.light(l.rank); });
      next.onclick && next.onclick();
    };
    (async () => {
      await wait(900);
      for (const l of lineup) {
        if (closed || skipped) break;
        const big = l.rank <= 3;
        cap.textContent = l.rank === 1 ? (trainee ? 'Vị trí trung tâm – hạng 1 thuộc về…' : 'Và quán quân là…') : `Hạng ${l.rank} thuộc về…`;
        num.textContent = l.rank === 1 ? '#1' : `#${l.rank}`;
        sc.sweep();
        if (l.mine && l.id) sc.center(l.id);
        await wait(big ? 1500 : 800);
        if (closed || skipped) break;
        cap.innerHTML = `<b>${U.esc(l.name)}</b>${l.mine ? ' <span class="chip bg-peach">Công ty bạn</span>' : ''}`;
        if (l.mine && l.id) sc.seat(l.id, l.rank, false, String(l.rank)); else sc.light(l.rank);
        if (l.rank === 1) sc.celebrate();
        next.textContent = l.rank === 1 ? 'Xem tổng kết' : 'Tiếp →';
        await tap(l.mine || big ? 0 : 1100);
      }
      if (!closed) finish();
    })();
  };
  // Khi tua tháng: kết quả đêm chung kết ghi vào báo cáo như trước
  if (G.Time && G.Time.skipMonth) {
    const isCrit = G.Time.isCritical;
    G.Time.isCritical = (ev) => ev.type === 'survivalFinal' || isCrit(ev);
  }
})();
