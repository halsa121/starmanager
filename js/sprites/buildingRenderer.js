/* Bản đồ trong công ty (pixel art).
   Cấp 1–2: sơ đồ tầng hầm nhìn từ trên xuống. Từ cấp 3: mặt cắt dọc tòa nhà, mỗi loại phòng tập
   có 1–3 phòng tùy cấp, phòng nghỉ chiếm trọn tầng trệt, bên dưới là con phố.
   G.Building.layout(lvl) trả về vị trí từng phòng để giao diện đặt nút bấm. */
(function () {
  const G = (window.G = window.G || {});
  const D = G.D;
  const S = 3; // mỗi ô vẽ = 3 điểm ảnh; phòng 96x64 ô vừa khít cảnh 288x192
  const W = 352, GAP = 4, SW = 26;

  let ctx;
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x) * S, Math.round(y) * S, Math.round(w) * S, Math.round(h) * S); };
  function tone(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v, i) => {
      const t = k < 0 ? [62, 36, 52][i] : [255, 252, 244][i];
      return Math.round(v + (t - v) * Math.abs(k)).toString(16).padStart(2, '0');
    }).join('');
  }
  function box(x, y, w, h, c, line = tone(c, -0.5)) {
    r(x + 1, y, w - 2, h, line); r(x, y + 1, w, h - 2, line);
    r(x + 1, y + 1, w - 2, h - 2, c); r(x + 2, y + 1, w - 4, 1, tone(c, 0.45)); r(x + 1, y + h - 2, w - 2, 1, tone(c, -0.14));
  }
  function blob(cx, cy, rx, ry, c) {
    for (let y = -ry; y <= ry; y++) { const h = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.5)))); r(cx - h, cy + y, h * 2 + 1, 1, c); }
  }
  const line = (x0, y0, x1, y1, c, w = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) r(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w, c); };
  const cloud = (x, y) => { blob(x, y, 7, 3, '#FFFFFF'); blob(x + 8, y - 2, 7, 4, '#FFFFFF'); blob(x + 17, y, 7, 3, '#FFFFFF'); };
  const bush = (x, y) => { blob(x, y, 6, 5, '#5DAE79'); blob(x - 1, y - 1, 5, 4, '#7CCB95'); r(x - 3, y - 3, 2, 1, '#B8EBC4'); };
  function star(cx, cy, c) { r(cx, cy - 5, 1, 11, c); r(cx - 5, cy - 1, 11, 2, c); r(cx - 2, cy - 3, 5, 6, c); r(cx - 3, cy + 2, 2, 3, c); r(cx + 2, cy + 2, 2, 3, c); }

  const WALL = [null, null, '#F6D9A8', '#F6C9B4', '#CFE8D8', '#F4E3B4', '#CFE0EE', '#E3D9F7', '#FFD9E2', '#D6ECE8', '#FFF0C8'];
  const ROOF = [null, null, '#C97B62', '#D98F78', '#6FA88A', '#D9A24A', '#6F9DC4', '#8E7CC4', '#D9748E', '#4FA39A', '#D9A42E'];
  const clampLvl = (l) => Math.max(1, Math.min(D.OFFICE_MAX, l || 1));

  /* ================= VỊ TRÍ PHÒNG ================= */
  const PLAN = { H: 436, street: 378 };
  function layout(lvl) {
    lvl = clampLvl(lvl);
    if (lvl <= D.BASEMENT_MAX) {
      const room = (key, x, y, w, h) => ({ key, no: 0, x, y, w, h });
      return {
        lvl, plan: true, W, H: PLAN.H, sign: { x: 88, y: 8, w: 176, h: 18 }, street: { y: PLAN.street, h: G.Street.STRIP_H },
        rooms: [room('ceo', 14, 38, 146, 76), room('vocal', 14, 120, 146, 76), room('dance', 192, 120, 146, 76), room('acting', 14, 202, 146, 76), room('improv', 192, 202, 146, 76), room('lounge', 14, 290, 258, 82)],
      };
    }
    const n = D.OFFICES[lvl - 1].sets;
    const cols = n === 1 ? 2 : n;
    const [w, h] = n === 1 ? [132, 88] : n === 2 ? [112, 75] : [96, 64];
    const inner = cols * w + cols * GAP + SW;
    const X = Math.round((W - inner) / 2), TOP = 46, STEP = h + 5;
    const colX = (i) => X + i * (w + GAP);
    const rows = n === 1 ? [['vocal', 'dance'], ['acting', 'improv']] : D.PRACTICE_ROOMS.map((k) => Array(n).fill(k));
    const rooms = [{ key: 'ceo', no: 0, x: colX(cols - 1), y: TOP, w, h }];
    if (lvl >= D.STYLE_ROOM_LEVEL) rooms.push({ key: 'style', no: 0, x: colX(cols - 2), y: TOP, w, h }); // Phòng Tạo Hình cạnh phòng CEO
    rows.forEach((row, j) => row.forEach((k, i) => rooms.push({ key: k, no: n === 1 ? 0 : i, x: colX(i), y: TOP + (j + 1) * STEP, w, h })));
    const ly = TOP + (rows.length + 1) * STEP;
    // Tầng trệt: phòng nghỉ rộng nhất; mua đứt tòa nhà và mở quán thì nhường một góc cho quán cà phê
    const wide = cols * w + (cols - 1) * GAP, cafe = lvl >= D.CAFE_MIN_LEVEL && G.state && G.state.officeLevel === lvl && G.Cafe && G.Cafe.running() ? Math.round(wide * 0.36) : 0;
    if (cafe) rooms.push({ key: 'cafe', no: 0, x: X, y: ly, w: cafe, h });
    rooms.push({ key: 'lounge', no: 0, x: X + (cafe ? cafe + GAP : 0), y: ly, w: wide - (cafe ? cafe + GAP : 0), h });
    const ground = ly + h + 5;
    return { lvl, plan: false, W, H: ground + G.Street.STRIP_H, X, TOP, STEP, h, w, inner, cols, floors: rows.length + 2, shaft: X + cols * (w + GAP), ground, sign: { x: 88, y: 12, w: 176, h: 19 }, street: { y: ground, h: G.Street.STRIP_H }, rooms };
  }

  /* ================= MẶT CẮT DỌC (từ cấp 3) ================= */
  function sky(H, night) {
    const c = night ? ['#4A4672', '#5B5688', '#75699A', '#927BA5'] : ['#BFE3FF', '#CDE9FF', '#DDF1FF', '#FBE9E4'];
    c.forEach((x, i) => { const y0 = Math.round(i * H / 4); r(0, y0, W, H / 4 + 1, x); if (i) for (let k = 0; k < W; k += 4) r(k, y0 - 1, 2, 1, x); });
    if (night) { for (let i = 0; i < 26; i++) r((i * 61 + 9) % W, (i * 23 + 4) % 90, 1, 1, '#FFF1B8'); blob(322, 17, 8, 8, '#FFF1B8'); blob(319, 15, 7, 7, '#4A4672'); }
    else { cloud(14, 18); cloud(306, 14); cloud(278, 36); }
  }
  const topX = (L) => Math.min(...L.rooms.filter((q) => q.y === L.TOP).map((q) => q.x));
  function terrace(L, night) {
    // Sân thượng cạnh phòng CEO: lan can, bồn nước inox, chậu cây, dây phơi
    const roof = ROOF[L.lvl], x0 = L.X - 2, x1 = topX(L) - 3, y = L.TOP + L.h;
    if (x1 - x0 < 30) return; // tầng trên đã kín phòng
    r(x0, y - 11, x1 - x0, 2, roof); r(x0, y - 11, x1 - x0, 1, tone(roof, 0.4)); for (let x = x0 + 3; x < x1; x += 8) r(x, y - 9, 2, 9, tone(roof, -0.1));
    if (L.lvl <= 4) {
      const bx = x0 + 12; r(bx + 3, y - 18, 2, 18, '#7D8CA0'); r(bx + 27, y - 18, 2, 18, '#7D8CA0'); box(bx, y - 34, 32, 17, '#C6D3DE'); for (let k = 0; k < 4; k++) r(bx + 5 + k * 7, y - 33, 1, 15, '#A9B9C8'); r(bx + 3, y - 32, 26, 2, '#EAF2F7');
      r(x1 - 46, y - 30, 1, 30, '#8B7A88'); r(x1 - 8, y - 30, 1, 30, '#8B7A88'); r(x1 - 46, y - 29, 38, 1, '#C9BFC6'); [['#F08A92', 0], ['#FFFFFF', 9], ['#8FB4E4', 18], ['#FFE48A', 27]].forEach(([c, q]) => { r(x1 - 43 + q, y - 28, 6, 8, tone(c, -0.12)); r(x1 - 43 + q, y - 28, 6, 7, c); });
    } else {
      const m = (x0 + x1) / 2; blob(m, y - 24, 22, 9, L.lvl % 2 ? '#FFD98A' : '#F7A3C2'); r(m - 22, y - 23, 45, 9, L.lvl % 2 ? '#FFD98A' : '#F7A3C2'); for (let k = 0; k < 5; k++) blob(m - 18 + k * 9, y - 14, 4, 2, k % 2 ? '#FFFFFF' : (L.lvl % 2 ? '#F0B44C' : '#E48BAA')); r(m, y - 16, 2, 16, '#8B7A88'); box(m - 14, y - 7, 9, 3, '#C98F66'); box(m + 7, y - 7, 9, 3, '#C98F66');
      if (L.lvl >= 7) { r(x0 + 14, y - 46, 2, 46, '#7D7390'); r(x0 + 8, y - 42, 14, 1, '#7D7390'); r(x0 + 10, y - 36, 10, 1, '#7D7390'); blob(x0 + 15, y - 47, 2, 2, night ? '#FF7A88' : '#F0808C'); }
      if (L.cols === 3) { box(x0 + 30, y - 12, 18, 12, '#D6DEE6'); r(x0 + 33, y - 9, 12, 1, '#A9B9C8'); r(x0 + 33, y - 6, 12, 1, '#A9B9C8'); }
    }
    bush(x0 + 6, y - 4); bush(x1 - 7, y - 4);
  }
  function shaft(L, i, y) {
    const lift = L.lvl >= 5, x = L.shaft, h = L.h;
    r(x, y, SW, h, '#F3E7DA'); r(x, y, SW, 3, '#D9C9BA'); r(x, y + h - 3, SW, 3, '#C89A72');
    if (lift) {
      r(x + 3, y + 3, SW - 6, h - 6, '#8C86A0'); r(x + SW / 2 - 1, y + 3, 1, h - 6, '#C9C4D6'); r(x + SW / 2 + 1, y + 3, 1, h - 6, '#6E6885');
      if (i === 2) { const ch = Math.min(38, h - 22); box(x + 4, y + h - 4 - ch, SW - 8, ch, '#FFE9A8'); r(x + SW / 2, y + h - 2 - ch, 1, ch - 4, '#C9A24C'); }
      r(x + SW / 2 - 2, y + 5, 4, 3, i === 2 ? '#7ED6A5' : '#FFD34D');
      return;
    }
    const half = Math.floor((h + 5) / 2);
    for (let f = 0; f < 2; f++) for (let k = 0; k < 10; k++) {
      const sx = f ? x + SW - 4 - k * 2 : x + 2 + k * 2, yy = y + h - 3 - f * half - (k + 1) * (half / 10) + 1;
      r(sx, yy, 3, 2, '#C89A72'); r(sx, yy + 2, 3, 1, '#A97B58'); r(sx + 1, yy - 8, 1, 8, 'rgba(140,96,70,.4)');
    }
    r(x + 1, y + h - 3 - half, SW - 2, 2, '#B98660');
  }
  function section(L, night) {
    const wall = WALL[L.lvl], roof = ROOF[L.lvl];
    sky(L.H, night);
    // nhà hàng xóm mờ phía sau
    const far = night ? ['#6F6A96', '#7C75A0'] : ['#DCE6F2', '#EADFEF'];
    [[0, 40, 110], [L.X + L.inner + 6, 60, 150]].forEach(([x, w, h], i) => { if (x > W) return; r(x, L.ground - h, w, h, far[i]); for (let y = L.ground - h + 8; y < L.ground - 10; y += 14) for (let q = x + 5; q < x + w - 5; q += 10) r(q, y, 5, 7, tone(far[i], (q + y) % 3 ? 0.4 : -0.08)); });
    // biển tên trên mái
    const s = L.sign; [s.x + 14, s.x + s.w - 18].forEach((x) => r(x, s.y + s.h, 3, L.TOP + L.h - s.y - s.h - 2, tone(roof, -0.25)));
    if (L.lvl === 10) star(W / 2, 6, '#F2C230');
    terrace(L, night);
    // phòng CEO trên nóc
    const cx = topX(L), capW = L.X + L.inner - cx;
    box(cx - 3, L.TOP - 6, capW + 6, L.h + 10, wall); box(cx - 6, L.TOP - 9, capW + 12, 6, roof);
    // thân nhà
    const by = L.TOP + L.STEP - 5;
    box(L.X - 4, by, L.inner + 8, L.ground - by + 1, wall); box(L.X - 7, by - 1, L.inner + 14, 5, roof);
    r(L.X - 4, L.ground - 3, L.inner + 8, 3, tone(wall, -0.3));
    box(s.x, s.y, s.w, s.h, '#FFF8EA', tone(roof, -0.45)); r(s.x + 2, s.y + s.h - 3, s.w - 4, 1, tone(roof, 0.2));
    for (let x = s.x + 4; x < s.x + s.w - 2; x += 9) r(x, s.y - 2, 2, 2, night ? '#FFE48A' : '#FFD34D');
    const tmp = document.createElement('canvas');
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    L.rooms.forEach((q) => {
      r(q.x - 1, q.y - 1, q.w + 2, q.h + 2, tone(wall, -0.5));
      G.Rooms.draw(tmp, q.key, L.lvl, null, q.key === 'lounge' ? Math.round(q.w / q.h * 192) : 0, 2);
      if (q.key === 'cafe') { const sw = Math.min(tmp.width, tmp.height * q.w / q.h); ctx.drawImage(tmp, 0, 0, sw, tmp.height, q.x * S, q.y * S, q.w * S, q.h * S); }
      else ctx.drawImage(tmp, q.x * S, q.y * S, q.w * S, q.h * S);
    });
    ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < L.floors; i++) {
      const y = L.TOP + i * L.STEP;
      r(L.shaft - 1, y - 1, SW + 2, L.h + 2, tone(wall, -0.5));
      shaft(L, i, y);
      // cửa thông giữa các phòng và cầu thang
      const dh = Math.min(30, Math.round(L.h * 0.42));
      L.rooms.filter((q) => q.y === y).forEach((q) => { const x = q.x + q.w; r(x, y + L.h - dh, GAP, dh, '#8A5F48'); r(x + 1, y + L.h - dh + 1, GAP - 2, dh - 1, '#FFE9A8'); });
    }
  }

  /* ================= TẦNG HẦM NHÌN TỪ TRÊN XUỐNG (cấp 1–2) ================= */
  let dry = false; // cấp 2: hầm đã chống thấm, sơn lại
  /* Một phòng: tường dày, mặt tường phía bắc thấy được một chút, nền loang lổ */
  function cell(q, floor, face, door) {
    if (dry) { floor = tone(floor, 0.22); face = tone(face, 0.4); }
    r(q.x - 4, q.y - 4, q.w + 8, q.h + 8, '#6F6260'); r(q.x - 3, q.y - 3, q.w + 6, q.h + 6, dry ? '#B5A79F' : '#8D7F7B');
    r(q.x, q.y, q.w, q.h, floor); r(q.x, q.y, q.w, 13, face); r(q.x, q.y + 12, q.w, 1, tone(face, -0.35)); r(q.x, q.y + 13, q.w, 3, 'rgba(50,34,50,.2)'); r(q.x, q.y + 13, 2, q.h - 13, 'rgba(50,34,50,.12)');
    const wood = D.PRACTICE_ROOMS.includes(q.key) ? G.Facility.level(q.key) >= 3 : dry && q.key;
    if (wood) { // đã lót sàn gỗ
      const fl = tone(mixWood(q.key), 0.1); r(q.x, q.y + 13, q.w, q.h - 13, fl);
      for (let y = q.y + 13, j = 0; y < q.y + q.h; y += 7, j++) { r(q.x, y, q.w, 1, tone(fl, -0.13)); for (let x = q.x + (j * 17) % 30; x < q.x + q.w; x += 30) r(x, y, 1, Math.min(7, q.y + q.h - y), tone(fl, -0.13)); }
      r(q.x, q.y + 13, q.w, 3, 'rgba(50,34,50,.18)'); r(q.x, q.y + 12, q.w, 1, tone(face, -0.35));
    } else {
    for (let k = 0; k < 6; k++) blob(q.x + 12 + (k * 47) % (q.w - 24), q.y + 24 + (k * 29) % (q.h - 32), 5 + (k * 5) % 9, 1 + k % 2, tone(floor, k % 2 ? -0.07 : 0.07));
    for (let x = q.x + 34; x < q.x + q.w - 4; x += 40) r(x, q.y + 14, 1, q.h - 14, tone(floor, -0.1));
    r(q.x, q.y + 44, q.w, 1, tone(floor, -0.1));
    }
    if (!dry) [[18, 5], [q.w - 30, 7]].forEach(([dx, k]) => { blob(q.x + dx, q.y + 5, k, 3, tone(face, -0.15)); r(q.x + dx - 1, q.y + 6, 1, 6, tone(face, -0.2)); });
    if (door) { const [dx, dy, side] = door; r(dx, dy, side ? 4 : 18, side ? 18 : 4, '#C89A72'); r(dx + (side ? 1 : 1), dy + 1, side ? 2 : 16, side ? 16 : 2, '#E3B188'); }
  }
  const mixWood = (k) => ({ ceo: '#D2A880', vocal: '#D8AC98', dance: '#DDB67E', acting: '#C7A3B4', improv: '#C9AECB', lounge: '#CFA980' })[k] || '#D2A880';
  const shade = (x, y, w, h) => r(x + 1, y + 2, w, h, 'rgba(50,34,50,.2)');
  const top = (x, y, w, h, c, front = 3) => { shade(x, y, w, h); box(x, y, w, h, c); r(x + 1, y + h - front, w - 2, front - 1, tone(c, -0.25)); };
  const crate = (x, y) => { top(x, y, 13, 13, '#C99A72', 4); r(x + 2, y + 2, 9, 1, '#A8744E'); r(x + 2, y + 5, 9, 1, '#A8744E'); };
  const puddle = (x, y, k = 1) => { if (dry) return; blob(x, y, 11 * k, 4 * k, '#8D9AA6'); blob(x, y, 9 * k, 3 * k, '#A9BCCB'); r(x - 4, y - 1, 5, 1, '#DCEBF4'); };
  const plantTop = (x, y) => { shade(x - 5, y - 4, 10, 10); blob(x, y + 1, 5, 5, '#B98068'); blob(x, y, 7, 6, '#5DAE79'); blob(x - 1, y - 1, 5, 4, '#7CCB95'); r(x - 3, y - 3, 2, 1, '#B8EBC4'); r(x + 2, y, 2, 1, '#B8EBC4'); };
  function plan(L, night) {
    const R = Object.fromEntries(L.rooms.map((q) => [q.key, q]));
    const lv = (k) => G.Facility.level(k);
    // đất đá bao quanh
    dry = L.lvl > 1;
    r(0, 0, W, L.H, '#9C7A62');
    for (let i = 0; i < 230; i++) { const x = (i * 97) % W, y = (i * 53) % L.H; r(x, y, 3, 2, i % 3 ? '#8A6A54' : '#B08C72'); if (i % 9 === 0) { blob(x, y, 4, 3, '#8D8480'); r(x - 2, y - 2, 3, 1, '#ABA29D'); } }
    r(4, 28, W - 8, L.street.y - 28, '#5E5250'); r(6, 30, W - 12, L.street.y - 32, '#857875');
    // hành lang dọc và ngang, sảnh cầu thang
    const hall = dry ? '#D5C9BA' : '#958C89';
    if (dry) r(6, 30, W - 12, L.street.y - 32, '#A3968F');
    r(163, 34, 26, 250, hall); r(12, 281, 328, 5, hall); r(276, 281, 64, 92, hall);
    for (let y = 40; y < 280; y += 16) r(163, y, 26, 1, tone(hall, -0.1)); r(163, 34, 2, 250, 'rgba(50,34,50,.18)');
    if (!dry) { line(170, 60, 178, 74, '#6F6563'); line(178, 74, 174, 90, '#6F6563'); } else { r(171, 40, 11, 236, '#C98F86'); r(173, 40, 7, 236, '#DDAAA0'); }
    // kho đồ góc trên bên phải
    const st = { x: 192, y: 38, w: 146, h: 76 };
    cell(st, '#9A9290', '#A79C95', [188, 84, true]);
    cell(R.ceo, '#B9A28C', '#D8C4A0', [160, 84, true]); cell(R.vocal, '#B3A3A2', '#D3B7B2', [160, 160, true]); cell(R.dance, '#B1A894', '#D8C89C', [188, 160, true]);
    cell(R.acting, '#A9A1B3', '#C4B8D8', [160, 242, true]); cell(R.improv, '#A2A8B3', '#B6CAD8', [188, 242, true]); cell(R.lounge, '#A5AAA0', '#B9CDBD', [140, 284, false]);
    // --- Phòng CEO: kệ sách, bàn, ghế, thảm, cây
    let q = R.ceo;
    if (dry) {
      blob(q.x + 76, q.y + 52, 40, 18, '#C9BFA8'); blob(q.x + 76, q.y + 52, 33, 13, '#E4DCC8');
      top(q.x + 6, q.y + 4, 40, 14, '#A9B0C4', 4); ['#F08A92', '#8FB4E4', '#FFD98A', '#96D2AE', '#C5B2F2', '#FFBFA8', '#8FB4E4', '#F08A92'].forEach((c, i) => r(q.x + 9 + i * 4, q.y + 6, 3, 6, c));
      box(q.x + 69, q.y + 24, 15, 11, '#9FB3A4'); top(q.x + 50, q.y + 34, 54, 21, '#EACBA6', 6); box(q.x + 69, q.y + 37, 16, 9, '#8B849C'); r(q.x + 71, q.y + 39, 12, 5, '#D6ECFF'); box(q.x + 92, q.y + 38, 7, 7, '#FFFFFF'); r(q.x + 54, q.y + 38, 9, 7, '#FFFDF8');
      shade(q.x + 120, q.y + 22, 15, 14); blob(q.x + 128, q.y + 28, 8, 8, '#7F869C'); blob(q.x + 128, q.y + 28, 6, 6, '#EAF0F6'); blob(q.x + 125, q.y + 26, 2, 2, '#9ADBB2'); blob(q.x + 131, q.y + 27, 2, 2, '#9ADBB2'); blob(q.x + 128, q.y + 31, 2, 2, '#9ADBB2');
    } else { // tấm ván kê thùng gỗ, ghế nhựa, xô hứng nước
      crate(q.x + 8, q.y + 20); crate(q.x + 23, q.y + 22); crate(q.x + 12, q.y + 35);
      box(q.x + 70, q.y + 24, 13, 10, '#E98A8A'); top(q.x + 50, q.y + 34, 54, 19, '#C09070', 4); r(q.x + 53, q.y + 40, 30, 1, '#A8744E'); box(q.x + 69, q.y + 36, 16, 10, '#D8D0C2'); r(q.x + 71, q.y + 38, 12, 5, '#7FA08E'); r(q.x + 54, q.y + 38, 9, 7, '#FFFDF8'); box(q.x + 92, q.y + 38, 6, 6, '#F0808C');
      shade(q.x + 126, q.y + 28, 11, 10); blob(q.x + 132, q.y + 32, 6, 6, '#6F93B8'); blob(q.x + 132, q.y + 32, 4, 4, '#A9D6FF'); puddle(q.x + 22, q.y + 64);
    }
    // --- Thanh nhạc
    q = R.vocal; if (lv('vocal') >= 2) { top(q.x + 14, q.y + 26, 48, 15, '#7D7390', 4); r(q.x + 17, q.y + 29, 42, 6, '#FFFFFF'); for (let k = 0; k < 13; k++) r(q.x + 19 + k * 3, q.y + 29, 1, 4, '#5C5270'); box(q.x + 31, q.y + 45, 13, 8, '#C98F66'); } else { crate(q.x + 16, q.y + 24); crate(q.x + 32, q.y + 30); }
    shade(q.x + 94, q.y + 38, 14, 12); line(q.x + 101, q.y + 42, q.x + 93, q.y + 50, '#8F6248', 2); line(q.x + 101, q.y + 42, q.x + 110, q.y + 50, '#8F6248', 2); line(q.x + 101, q.y + 42, q.x + 101, q.y + 33, '#8F6248', 2); blob(q.x + 101, q.y + 41, 5, 5, '#6E687E'); blob(q.x + 100, q.y + 40, 3, 3, '#A9A4B8'); r(q.x + 97, q.y + 46, 9, 2, '#EDE3B8'); puddle(q.x + 128, q.y + 62, 0.8);
    if (lv('vocal') >= 3) for (let k = 0; k < 7; k++) { box(q.x + 14 + k * 11, q.y + 2, 10, 9, k % 2 ? '#E9A9B6' : '#F3C2CB'); }
    // --- Vũ đạo
    q = R.dance; if (lv('dance') >= 2) [[34, 34], [72, 30]].forEach(([dx, w]) => { box(q.x + dx, q.y + 3, w, 11, '#B98962'); r(q.x + dx + 2, q.y + 5, w - 4, 6, '#D5E8F2'); r(q.x + dx + 5, q.y + 5, 3, 6, '#F4FBFF'); });
    [[40, 34], [72, 50], [104, 34], [40, 62], [104, 62]].forEach(([dx, dy]) => { line(q.x + dx - 4, q.y + dy - 3, q.x + dx + 4, q.y + dy + 3, '#F2D36A', 2); line(q.x + dx + 4, q.y + dy - 3, q.x + dx - 4, q.y + dy + 3, '#F2D36A', 2); });
    top(q.x + 120, q.y + 22, 22, 12, '#F08A92', 4); blob(q.x + 125, q.y + 27, 3, 3, '#6B5E78'); blob(q.x + 136, q.y + 27, 3, 3, '#6B5E78'); puddle(q.x + 20, q.y + 48);
    // --- Diễn xuất
    q = R.acting; r(q.x + 44, q.y + 2, 60, 11, '#E6DEEE'); for (let k = 0; k < 8; k++) r(q.x + 47 + k * 7, q.y + 2, 1, 11, '#CFC4DA'); [0, 1, 2].forEach((k) => { top(q.x + 38 + k * 24, q.y + 22, 24, 18, ['#B98962', '#C99A72', '#AE7E58'][k], 4); r(q.x + 38 + k * 24 + 3, q.y + 28, 18, 1, '#8F6248'); });
    if (lv('acting') >= 2) { shade(q.x + 12, q.y + 44, 18, 15); box(q.x + 12, q.y + 44, 18, 13, '#8FB4E4'); r(q.x + 12, q.y + 43, 18, 4, '#5F86BF'); r(q.x + 10, q.y + 46, 2, 10, '#C98F66'); r(q.x + 30, q.y + 46, 2, 10, '#C98F66'); } else crate(q.x + 12, q.y + 42); puddle(q.x + 124, q.y + 58, 0.8);
    // --- Ứng biến
    q = R.improv; if (lv('improv') >= 2) { box(q.x + 40, q.y + 2, 62, 12, '#FFFFFF', '#A9A0BC'); line(q.x + 46, q.y + 9, q.x + 62, q.y + 5, '#F08A92'); r(q.x + 68, q.y + 6, 22, 1, '#8FB4E4'); r(q.x + 68, q.y + 9, 14, 1, '#8FB4E4'); } else { box(q.x + 48, q.y + 2, 44, 12, '#D9B088'); r(q.x + 54, q.y + 5, 28, 1, '#6F5242'); r(q.x + 54, q.y + 8, 20, 1, '#C94A5C'); }
    crate(q.x + 14, q.y + 30); crate(q.x + 118, q.y + 28); crate(q.x + 124, q.y + 52); crate(q.x + 18, q.y + 54); puddle(q.x + 84, q.y + 62);
    // --- Phòng nghỉ: rộng nhất
    q = R.lounge;
    if (dry) {
      blob(q.x + 118, q.y + 50, 66, 22, '#C9B99C'); blob(q.x + 118, q.y + 50, 57, 17, '#E4DAC2'); blob(q.x + 118, q.y + 50, 40, 11, '#D3C5A8');
      top(q.x + 10, q.y + 18, 66, 24, '#C9A07E', 5); r(q.x + 15, q.y + 26, 27, 10, '#D9B694'); r(q.x + 44, q.y + 26, 27, 10, '#D9B694'); r(q.x + 42, q.y + 26, 1, 10, '#A87A58'); box(q.x + 16, q.y + 23, 10, 9, '#FFE48A'); box(q.x + 60, q.y + 23, 10, 9, '#A9D6FF'); r(q.x + 10, q.y + 20, 5, 19, '#B98C6A'); r(q.x + 71, q.y + 20, 5, 19, '#B98C6A');
      top(q.x + 96, q.y + 4, 44, 14, '#D9A47A', 4); box(q.x + 102, q.y + 1, 32, 9, '#7D7390'); r(q.x + 104, q.y + 3, 28, 5, '#A9CFF6');
      top(q.x + 170, q.y + 3, 44, 16, '#F6EEDD', 5); box(q.x + 176, q.y + 5, 13, 8, '#5E5A70'); blob(q.x + 182, q.y + 9, 3, 2, '#C9D3DE'); box(q.x + 196, q.y + 6, 12, 7, '#C9D3DE'); top(q.x + 218, q.y + 2, 18, 20, '#F4FAFF', 6); r(q.x + 232, q.y + 6, 1, 8, '#94A6BE');
      top(q.x + 196, q.y + 38, 34, 19, '#E3B188', 5); box(q.x + 201, q.y + 41, 8, 7, '#FFFFFF'); box(q.x + 214, q.y + 41, 11, 8, '#FFE9A8'); [[200, 29], [216, 29], [200, 61], [216, 61]].forEach(([dx, dy]) => { shade(q.x + dx, q.y + dy, 9, 8); box(q.x + dx, q.y + dy, 9, 8, '#A9E0C0'); }); plantTop(q.x + 88, q.y + 26);
    } else { // nệm cũ trên pallet, ti vi bóng đèn, bàn thùng gỗ
      top(q.x + 8, q.y + 20, 72, 26, '#B98962', 4); for (let k = 0; k < 6; k++) r(q.x + 10 + k * 12, q.y + 41, 9, 3, '#C99A72'); box(q.x + 11, q.y + 19, 66, 21, '#C6D3E8'); for (let k = 0; k < 6; k++) r(q.x + 18 + k * 10, q.y + 21, 2, 17, '#AFC0DC'); box(q.x + 13, q.y + 23, 12, 13, '#F4EEE2'); box(q.x + 48, q.y + 20, 27, 19, '#E9B08A'); r(q.x + 52, q.y + 24, 7, 5, '#D98F78'); r(q.x + 63, q.y + 29, 7, 5, '#D98F78');
      crate(q.x + 102, q.y + 8); crate(q.x + 117, q.y + 8); box(q.x + 104, q.y + 2, 26, 13, '#8F7A6C'); r(q.x + 107, q.y + 5, 16, 7, '#A9C6CF'); r(q.x + 125, q.y + 6, 2, 2, '#D9C6A8'); top(q.x + 148, q.y + 5, 18, 14, '#7FA6CC', 5); r(q.x + 150, q.y + 6, 14, 3, '#F4F8FC');
      top(q.x + 192, q.y + 32, 42, 19, '#C09070', 4); r(q.x + 195, q.y + 38, 34, 1, '#A8744E'); [['#F08A92', 197], ['#FFD98A', 208], ['#96D2AE', 219]].forEach(([c, dx]) => { box(q.x + dx, q.y + 35, 8, 8, '#FFFDF6'); r(q.x + dx + 2, q.y + 38, 4, 3, c); }); [[198, 22], [218, 22], [198, 56], [218, 56]].forEach(([dx, dy]) => { shade(q.x + dx, q.y + dy, 9, 8); box(q.x + dx, q.y + dy, 9, 8, '#F0808C'); }); puddle(q.x + 24, q.y + 66); puddle(q.x + 130, q.y + 58, 1.2); puddle(q.x + 176, q.y + 70, 0.8);
    }
    // --- Kho: thùng, máy bơm, chổi, xô
    q = st; crate(q.x + 8, q.y + 20); crate(q.x + 22, q.y + 18); crate(q.x + 14, q.y + 34); top(q.x + 96, q.y + 20, 34, 20, '#8FA9B8', 5); blob(q.x + 106, q.y + 28, 6, 6, '#5F7686'); blob(q.x + 106, q.y + 28, 3, 3, '#C9D6DE'); r(q.x + 112, q.y + 26, 26, 4, '#B9ABA3'); r(q.x + 134, q.y + 2, 4, 28, '#B9ABA3'); r(q.x + 134, q.y + 2, 1, 28, '#D6CAC2'); line(q.x + 56, q.y + 20, q.x + 66, q.y + 48, '#C98F66', 2); r(q.x + 62, q.y + 48, 10, 6, '#F6CE7C'); puddle(q.x + 104, q.y + 52, 1.3); puddle(q.x + 46, q.y + 64, 0.8);
    // --- Hành lang: ống nước chạy dọc, xô hứng dột, vũng nước, bóng đèn
    if (!dry) { r(165, 34, 3, 248, '#B9ABA3'); r(165, 34, 1, 248, '#D6CAC2'); [70, 150, 232].forEach((y) => box(163, y, 7, 5, '#A8968C')); puddle(180, 108, 0.7); shade(173, 176, 9, 9); blob(178, 180, 5, 5, '#6F93B8'); blob(178, 180, 3, 3, '#A9D6FF'); puddle(178, 262, 0.7); } else { plantTop(176, 48); plantTop(176, 272); }
    // --- Cầu thang lên phố
    r(276, 288, 64, 84, '#8D8481'); for (let k = 0; k < 9; k++) { const y = 306 + k * 8; r(286, y, 44, 7, tone('#B9AFAA', -0.24 + k * 0.05)); r(286, y, 44, 1, tone('#DDD5D0', -0.2 + k * 0.03)); } r(283, 302, 3, 76, '#8A5F48'); r(330, 302, 3, 76, '#8A5F48'); r(286, 374, 44, 5, '#E6DBCD');
    r(303, 291, 10, 3, '#5FB878'); r(307, 294, 2, 3, '#5FB878'); r(305, 296, 6, 2, '#5FB878');
    // quầng đèn vàng và góc tối
    [[87, 80], [87, 162], [265, 162], [87, 244], [265, 244], [143, 336], [176, 130], [308, 330]].forEach(([x, y]) => { [40, 28, 16].forEach((k) => blob(x, y, k, Math.round(k * 0.7), 'rgba(255,236,170,.055)')); });
    L.rooms.concat(st).forEach((z) => { r(z.x, z.y + z.h - 3, z.w, 3, 'rgba(50,34,50,.1)'); r(z.x + z.w - 3, z.y, 3, z.h, 'rgba(50,34,50,.1)'); });
    const s = L.sign; box(s.x, s.y, s.w, s.h, '#FFF8EA', '#7A5A48'); r(s.x + 2, s.y + s.h - 3, s.w - 4, 1, '#D9A87C'); if (night) r(0, 0, W, L.street.y, 'rgba(40,32,80,.12)');
  }

  function draw(canvas, lvl) {
    const L = layout(lvl);
    canvas.width = W * S; canvas.height = L.H * S;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    (L.plan ? plan : section)(L, G.Street.isNight());
    return L;
  }
  /* Đổi vị trí ô vẽ sang % để đặt nút lên ảnh */
  const pct = (L, o) => `left:${(o.x / L.W) * 100}%;top:${(o.y / L.H) * 100}%;width:${(o.w / L.W) * 100}%;height:${(o.h / L.H) * 100}%`;
  G.Building = { W, layout, draw, pct };
})();
