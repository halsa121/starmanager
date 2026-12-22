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
      h = U.el('<div id="vanTrips" class="pointer-events-none fixed inset-x-0 top-14 z-[65] flex flex-col items-center px-3" aria-live="polite"></div>');
      document.body.appendChild(h);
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
    const vanX = t < 0.32 ? 52 : t < 0.86 ? 52 + ((t - 0.32) / 0.54) * 78 : 130;
    if (t < 0.3) {
      frames.forEach((f, i) => {
        const p = Math.min(1, t / 0.26 - i * 0.12);
        if (p <= 0) return;
        const x = 30 + p * (vanX + 6 - 30) - i * 2;
        const bob = Math.floor(tick / 6 + i) % 2;
        ctx.drawImage(f, Math.round(x - 8), 22 - bob, 16, 24);
      });
    }
    // xe van bo tròn (bạc hà) có lắc nhẹ khi chạy
    const moving = t > 0.32 && t < 0.86;
    const vy = 30 + (moving && Math.floor(tick / 4) % 2 ? -1 : 0);
    const vx = Math.round(vanX);
    r(vx + 2, vy, 34, 1, '#4E8E6A'); r(vx + 1, vy + 1, 36, 1, '#4E8E6A'); r(vx, vy + 2, 40, 13, '#4E8E6A');
    r(vx + 2, vy + 1, 33, 1, '#8ED6A2'); r(vx + 1, vy + 2, 37, 12, '#8ED6A2'); r(vx + 1, vy + 12, 38, 2, '#6FC08A');
    r(vx + 37, vy + 6, 2, 3, '#FFF1B8'); // đèn pha
    r(vx + 18, vy + 8, 6, 3, '#FFD34D'); r(vx + 20, vy + 9, 2, 1, '#FFFFFF'); // logo ngôi sao
    // cửa sổ có mặt nghệ sĩ khi đã lên xe
    const wins = [[vx + 4, vy + 3], [vx + 13, vy + 3], [vx + 27, vy + 3]];
    wins.forEach(([wx, wy], i) => {
      r(wx, wy, 8, 6, '#CFEBFF');
      if (t >= 0.3 && frames[i]) { ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, 8, 6); ctx.clip(); ctx.drawImage(frames[i], wx - 4, wy - 1, 16, 24); ctx.restore(); }
      r(wx, wy, 8, 1, 'rgba(255,255,255,.6)');
    });
    r(vx + 27, vy + 3, 8, 6, 'rgba(207,235,255,.25)');
    // bánh xe xoay
    [vx + 8, vx + 30].forEach((wx) => {
      blob(wx, vy + 15, 3, 3, '#3B3346'); blob(wx, vy + 15, 1, 1, '#C9C4D6');
      if (moving) { const a = Math.floor(tick / 3) % 2; r(wx + (a ? 2 : -2), vy + 15, 1, 1, '#8E89A0'); }
    });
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
