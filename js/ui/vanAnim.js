/* Xe đưa đón nghệ sĩ: thay banner "bắt đầu lịch trình" bằng hình động pixel.
   Nghệ sĩ rời công ty, lên xe van, xe chạy tới nơi làm việc. Không chặn thao tác, tự ẩn. */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, UI = G.UI;
  const Wd = 192, Ht = 60;
  const reduce = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const queue = [];
  let busy = false;

  function host() {
    let h = document.getElementById('vanTrips');
    if (!h) {
      h = U.el('<div id="vanTrips" class="pointer-events-none absolute inset-x-0 top-14 z-[65] flex flex-col items-center px-3" aria-live="polite"></div>');
      (document.getElementById('game') || document.body).appendChild(h);
    }
    return h;
  }

  /* Vẽ một chuyến xe. t: 0 → 1 */
  function drawTrip(ctx, t, trip, frames, tick) {
    const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const blob = (cx, cy, rx, ry, c) => { ctx.fillStyle = c; for (let y = -ry; y <= ry; y++) { const h = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.01)))); ctx.fillRect(cx - h, cy + y, h * 2 + 1, 1); } };
    // trời & mây trôi
    r(0, 0, Wd, Ht, '#CFE9FF'); r(0, 18, Wd, 20, '#E3F2FF');
    const cx = (tick * 0.15) % (Wd + 40);
    [[20, 8], [110, 5], [170, 11]].forEach(([x, y]) => { const xx = ((x - cx) % (Wd + 40) + Wd + 40) % (Wd + 40) - 20; blob(xx, y, 7, 2, '#FFFFFF'); blob(xx + 6, y - 1, 5, 2, '#FFFFFF'); });
    // công ty bên trái
    r(4, 14, 40, 30, '#B79CF0'); r(5, 15, 38, 28, '#E3D9FF'); r(4, 12, 40, 3, '#9C86E0');
    r(10, 18, 8, 6, '#CFEBFF'); r(30, 18, 8, 6, '#CFEBFF'); r(10, 27, 8, 6, '#CFEBFF');
    r(26, 30, 10, 14, '#C89A72'); r(27, 31, 8, 1, '#E0B48E'); r(33, 37, 1, 1, '#FFD34D');
    r(15, 9, 14, 4, '#FFD34D'); r(21, 10, 2, 2, '#FFFFFF');
    // nơi làm việc bên phải: màu theo loại lịch trình
    const col = trip.color || '#FFC8A2';
    r(150, 10, 40, 34, col); r(151, 11, 38, 32, 'rgba(255,255,255,.45)'); r(150, 8, 40, 3, 'rgba(59,43,43,.25)');
    r(156, 15, 28, 8, '#FFFFFF'); r(158, 17, 24, 4, col);
    [[156, 27], [174, 27]].forEach(([x, y]) => r(x, y, 9, 7, '#CFEBFF'));
    r(165, 34, 10, 10, '#8B6B8F');
    // sao lấp lánh khi tới nơi
    if (t > 0.86 && tick % 10 < 6) { r(158, 4, 1, 3, '#FFD34D'); r(157, 5, 3, 1, '#FFD34D'); r(184, 6, 1, 3, '#FFFFFF'); r(183, 7, 3, 1, '#FFFFFF'); }
    // vỉa hè & đường
    r(0, 44, Wd, 4, '#F1E7DA'); r(0, 48, Wd, 12, '#8A8796'); r(0, 48, Wd, 1, '#9C99A8');
    for (let x = ((-tick * (t > 0.3 && t < 0.86 ? 1.2 : 0)) % 16 + 16) % 16 - 16; x < Wd; x += 16) r(x, 54, 8, 1, '#FFF1B8');
    // nghệ sĩ đi bộ ra xe (0 → 0.3)
    const vanX = t < 0.32 ? 50 : t < 0.86 ? 50 + ((t - 0.32) / 0.54) * 52 : 102;
    if (t < 0.3) {
      frames.forEach((f, i) => {
        const p = Math.min(1, t / 0.26 - i * 0.12);
        if (p <= 0) return;
        const x = 30 + p * (vanX + 6 - 30) - i * 2;
        const bob = Math.floor(tick / 6 + i) % 2;
        ctx.drawImage(f, Math.round(x - 8), 22 - bob, 16, 24);
      });
    }
    // xe van đưa đón nghệ sĩ: MPV đen bóng, kính tối màu, nóc cao, cửa lùa
    const moving = t > 0.32 && t < 0.86;
    const vy = 29 + (moving && Math.floor(tick / 4) % 2 ? -1 : 0);
    const vx = Math.round(vanX);
    const OUT = '#161925', BODY = '#2B3145', HI = '#48506C', CHROME = '#C9CED8';
    // [lề trái, lề phải] từng hàng của thân xe (đầu xe bên phải: kính lái dốc, nắp capô ngắn)
    const rows = [[4, 33], [2, 35], [1, 36], [1, 37], [1, 38], [1, 39], [0, 41], [0, 43], [0, 44], [0, 44], [0, 44], [0, 44], [0, 44], [0, 44], [1, 43]];
    rows.forEach(([a, b], y) => r(vx + a, vy + y, b - a + 1, 1, OUT));
    rows.forEach(([a, b], y) => { if (y > 0 && y < rows.length - 1) r(vx + a + 1, vy + y, b - a - 1, 1, y < 2 ? HI : BODY); });
    r(vx + 5, vy + 1, 27, 1, '#5E6787'); // ánh nóc xe
    // cửa sổ kính tối, có bóng nghệ sĩ mờ phía sau
    const wins = [[3, 8, 0], [12, 10, 0], [24, 9, 1]]; // [x, rộng, nghiêng theo kính lái]
    wins.forEach(([wx0, ww, slant], i) => {
      const wx = vx + wx0, wy = vy + 2;
      for (let y = 0; y < 5; y++) r(wx, wy + y, ww + (slant ? y : 0), 1, '#56688A');
      const pi = i === 0 ? 2 : i - 1; // ghế sau, cửa lùa, ghế trước
      if (t >= 0.3 && frames[pi]) { ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww + (slant ? 4 : 0), 5); ctx.clip(); ctx.drawImage(frames[pi], wx + Math.floor(ww / 2) - 8, wy - 1, 16, 24); ctx.fillStyle = 'rgba(30,38,62,.5)'; ctx.fillRect(wx, wy, ww + 5, 5); ctx.restore(); }
      r(wx + 1, wy, 2, 1, '#9FB3D6'); r(wx, wy + 1, 1, 1, '#9FB3D6'); // ánh phản chiếu
    });
    r(vx + 39, vy + 4, 1, 2, '#9FB3D6'); // kính lái
    // nẹp crôm, đường cửa lùa, tay nắm
    r(vx + 1, vy + 7, 43, 1, '#5A6280'); r(vx + 2, vy + 8, 40, 1, CHROME);
    r(vx + 11, vy + 2, 1, 11, OUT); r(vx + 23, vy + 2, 1, 11, OUT); r(vx + 34, vy + 7, 1, 6, OUT);
    r(vx + 20, vy + 10, 2, 1, CHROME); r(vx + 31, vy + 10, 2, 1, CHROME);
    r(vx + 33, vy + 6, 2, 1, OUT); // gương chiếu hậu
    // đèn & ba-đờ-xốc
    r(vx + 42, vy + 8, 2, 2, '#FFF4C8'); r(vx + 43, vy + 11, 1, 2, CHROME);
    r(vx + 1, vy + 6, 1, 3, '#E8505B');
    r(vx + 1, vy + 13, 43, 1, '#20242F');
    // ngôi sao nhỏ của công ty trên cửa lùa
    r(vx + 16, vy + 10, 3, 1, '#FFD34D'); r(vx + 17, vy + 9, 1, 3, '#FFD34D');
    // hốc & bánh xe có la-zăng bạc
    [vx + 8, vx + 35].forEach((wx) => {
      blob(wx, vy + 13, 4, 2, OUT);
      blob(wx, vy + 15, 3, 3, '#1E1A24'); blob(wx, vy + 15, 1, 1, CHROME);
      if (moving) { const a = Math.floor(tick / 3) % 2; r(wx + (a ? 2 : -2), vy + 15, 1, 1, '#8E89A0'); r(wx, vy + 15 + (a ? -2 : 2), 1, 1, '#8E89A0'); }
    });
    // bóng đổ dưới gầm
    r(vx + 3, vy + 18, 39, 1, 'rgba(40,36,56,.25)');
    // khói xe
    if (moving) for (let k = 0; k < 3; k++) { const age = (tick + k * 7) % 21; blob(vx - 2 - age / 2, vy + 12 - age / 5, 1 + Math.floor(age / 8), 1, `rgba(255,255,255,${0.7 - age / 30})`); }
  }

  function play(trip) {
    busy = true;
    const h = host();
    const card = U.el(`<div class="van-card" role="status">
      <canvas width="${Wd}" height="${Ht}" class="pixelated block w-full rounded-lg"></canvas>
      <p class="mt-1 px-1 text-[12px] font-extrabold leading-snug">${U.esc(trip.text)}</p>
    </div>`);
    h.appendChild(card);
    const c = card.querySelector('canvas');
    c.style.imageRendering = 'pixelated';
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const frames = (trip.people || []).slice(0, 3).map((ap) => G.Sprites.frameCanvas(ap, 'happy', 0, false));
    const dur = reduce() ? 1800 : 4200;
    const t0 = performance.now();
    let tick = 0;
    const step = (now) => {
      tick++;
      const t = reduce() ? 1 : Math.min(1, (now - t0) / (dur - 700));
      drawTrip(ctx, t, trip, frames, tick);
      if (now - t0 < dur) requestAnimationFrame(step);
      else {
        card.classList.add('out');
        setTimeout(() => { card.remove(); busy = false; next(); }, 320);
      }
    };
    requestAnimationFrame(step);
  }
  function next() {
    if (busy || !queue.length) return;
    if (G.Time && G.Time.skipping) { queue.length = 0; return; }
    play(queue.shift());
  }

  /* trips: [{ text, people: [appearance], color }] */
  UI.vanTrip = function (trips) {
    if (!trips || !trips.length) return;
    const list = trips.slice(0, 3);
    if (trips.length > 3) list[2] = Object.assign({}, list[2], { text: `${list[2].text} (+${trips.length - 3} lịch trình khác)` });
    queue.push(...list);
    next();
  };
})();
