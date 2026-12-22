/* Mặt cắt trụ sở (pixel art): 3 tầng, mỗi tầng 2 phòng, cầu thang hoặc thang máy ở giữa.
   Vỏ nhà đổi theo cấp trụ sở; ruột mỗi ô là chính cảnh phòng đang dùng trong game. */
(function () {
  const G = (window.G = window.G || {});
  const S = 2; // mỗi ô vẽ của vỏ nhà = 2 điểm ảnh, phòng vẽ 288x192 vừa khít 144x96 ô
  const W = 352, H = 380;
  const RW = 144, RH = 96, TOP = 63, STEP = 101;
  const XA = 14, XB = 194, SX = 161, SW = 30;
  const FLOORS = [['ceo', 'acting'], ['vocal', 'improv'], ['dance', 'lounge']];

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
  const cloud = (x, y) => { blob(x, y, 7, 3, '#FFFFFF'); blob(x + 8, y - 2, 7, 4, '#FFFFFF'); blob(x + 17, y, 7, 3, '#FFFFFF'); };
  const bush = (x, y) => { blob(x, y, 6, 5, '#5DAE79'); blob(x - 1, y - 1, 5, 4, '#7CCB95'); r(x - 3, y - 3, 2, 1, '#B8EBC4'); };
  function star(cx, cy, c) { r(cx, cy - 5, 1, 11, c); r(cx - 5, cy - 1, 11, 2, c); r(cx - 2, cy - 3, 5, 6, c); r(cx - 3, cy + 2, 2, 3, c); r(cx + 2, cy + 2, 2, 3, c); }

  const WALL = ['#C9AE96', '#F6C9B4', '#CFE0EE', '#D9D2F2', '#F4E3B4'];
  const ROOF = ['#D98F78', '#E08A7A', '#8FA9C4', '#9A8CC8', '#D9B24A'];

  function sky(night) {
    const c = night ? ['#4A4672', '#5B5688', '#75699A', '#927BA5'] : ['#BFE3FF', '#CDE9FF', '#DDF1FF', '#FBE9E4'];
    c.forEach((x, i) => { const y0 = Math.round(i * H / 4); r(0, y0, W, H / 4 + 1, x); if (i) for (let k = 0; k < W; k += 4) r(k, y0 - 1, 2, 1, x); });
    if (night) { for (let i = 0; i < 26; i++) r((i * 61 + 9) % W, (i * 23 + 4) % 56, 1, 1, '#FFF1B8'); blob(322, 17, 8, 8, '#FFF1B8'); blob(319, 15, 7, 7, '#4A4672'); }
    else { cloud(18, 18); cloud(300, 14); cloud(262, 34); }
  }
  function sign(x, y, w, h, c) { box(x, y, w, h, '#FFF8EA', tone(c, -0.45)); r(x + 2, y + h - 3, w - 4, 1, tone(c, 0.2)); }

  /* Phần trên cùng: mái, biển tên công ty */
  function top(lvl, night) {
    const wall = WALL[lvl - 1], roof = ROOF[lvl - 1];
    if (lvl === 1) {
      // Mặt đất: căn nhà nhỏ phía trên, công ty nằm dưới lòng đất
      r(0, 50, W, H - 50, '#A98468');
      for (let i = 0; i < 90; i++) { const x = (i * 97) % W, y = 60 + (i * 53) % (H - 64); r(x, y, 3, 2, i % 3 ? '#977257' : '#BD987B'); }
      r(0, 46, W, 5, '#7CCB95'); r(0, 46, W, 1, '#A9E3BA'); r(0, 51, W, 1, '#5DAE79');
      for (let x = 2; x < W; x += 7) r(x, 51, 3, 1 + (x % 3), '#7CCB95');
      box(60, 16, 232, 31, '#FBE3D2');
      for (let i = 0; i < 9; i++) { r(70 - 2 * i, 7 + i, 212 + 4 * i, 1, i % 3 === 2 ? tone(roof, -0.2) : roof); }
      box(67, 27, 14, 12, night ? '#FFE9A8' : '#D8F0FF'); box(271, 27, 14, 12, night ? '#FFE9A8' : '#D8F0FF');
      bush(40, 43); bush(306, 43); bush(320, 44);
      sign(88, 22, 176, 17, roof);
      return;
    }
    r(0, H - 14, W, 14, '#7CCB95'); r(0, H - 14, W, 1, '#A9E3BA'); r(0, H - 5, W, 5, '#D8C8B6');
    if (lvl === 2) {
      for (let i = 0; i < 44; i++) {
        const half = 66 + i * 2.5;
        r(W / 2 - half, 14 + i, half * 2, 1, i % 6 === 5 ? tone(roof, -0.22) : roof);
        if (i % 6 === 3) for (let x = W / 2 - half + 5 + (i % 12 ? 0 : 5); x < W / 2 + half - 4; x += 11) r(x, 14 + i - 3, 1, 5, tone(roof, -0.16));
      }
      r(W / 2 - 66, 13, 132, 2, tone(roof, 0.4));
      box(262, 4, 15, 22, '#D9A08C'); r(260, 3, 19, 3, tone('#D9A08C', -0.3));
      box(4, 55, W - 8, 5, tone(roof, 0.1));
      sign(88, 31, 176, 19, roof);
      return;
    }
    // Mái bằng có lan can
    box(6, 52, W - 12, 8, tone(wall, -0.08));
    for (let x = 14; x < W - 12; x += 12) r(x, 45, 2, 7, tone(roof, -0.1));
    r(10, 44, W - 20, 2, roof); r(10, 44, W - 20, 1, tone(roof, 0.4));
    if (lvl === 3) { box(34, 24, 30, 20, '#B7C6D6'); r(38, 44, 2, 8, '#7D8CA0'); r(58, 44, 2, 8, '#7D8CA0'); bush(300, 46); bush(286, 47); }
    if (lvl >= 4) { r(52, 12, 2, 40, '#7D7390'); r(46, 18, 14, 1, '#7D7390'); r(48, 25, 10, 1, '#7D7390'); blob(53, 10, 2, 2, '#F0808C'); bush(286, 46); bush(300, 45); bush(314, 47); bush(80, 47); }
    if (lvl === 5) {
      [[80, 30, 192], [104, 20, 144], [126, 11, 100]].forEach(([x, y, w]) => box(x, y, w, 24, tone(wall, 0.15), tone(roof, -0.3)));
      star(W / 2, 6, '#F2C230');
    }
    box(94, 22, 4, 30, tone(roof, -0.2)); box(254, 22, 4, 30, tone(roof, -0.2));
    sign(88, 22, 176, 20, roof);
    for (let x = 92; x < 262; x += 9) r(x, 20, 2, 2, night ? '#FFE48A' : '#FFD34D');
  }

  function shaft(y, i, lvl) {
    const wall = lvl === 1 ? '#D9C3AE' : '#F3E7DA';
    r(SX, y, SW, RH, wall); r(SX, y, SW, 3, tone(wall, -0.2)); r(SX, y + RH - 3, SW, 3, '#C89A72');
    if (lvl >= 3) {
      // Thang máy
      r(SX + 3, y + 3, SW - 6, RH - 6, '#8C86A0'); r(SX + SW / 2 - 1, y + 3, 1, RH - 6, '#C9C4D6'); r(SX + SW / 2 + 1, y + 3, 1, RH - 6, '#6E6885');
      if (i === 1) { box(SX + 4, y + 50, SW - 8, 42, '#FFE9A8'); r(SX + SW / 2, y + 52, 1, 38, '#C9A24C'); r(SX + 7, y + 55, 5, 1, '#FFFFFF'); }
      r(SX + SW / 2 - 2, y + 6, 4, 3, i === 1 ? '#7ED6A5' : '#FFD34D');
      return;
    }
    // Cầu thang hai nhịp
    for (let f = 0; f < 2; f++) {
      const base = y + RH - 3 - f * 47;
      for (let k = 0; k < 12; k++) {
        const x = f ? SX + SW - 4 - k * 2 : SX + 2 + k * 2;
        const yy = base - (k + 1) * 4 + (f ? 0 : 1);
        r(x, yy, 3, 2, '#C89A72'); r(x, yy + 2, 3, 2, '#A97B58'); r(x + 1, yy - 9, 1, 9, 'rgba(140,96,70,.45)');
      }
    }
    r(SX + 1, y + RH - 51, SW - 2, 3, '#B98660');
    blob(SX + SW / 2, y + 7, 3, 2, '#FFE48A');
  }

  function draw(canvas, lvl) {
    lvl = Math.max(1, Math.min(5, lvl || G.Rooms.level()));
    canvas.width = W * S; canvas.height = H * S;
    const m = G.state ? G.state.minute : 600;
    const night = m >= 1110 || m < 330;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    sky(night);
    top(lvl, night);
    const wall = WALL[lvl - 1];
    // Thân nhà và sàn các tầng
    box(9, TOP - 6, W - 18, STEP * 3 + 7, wall);
    const tmp = document.createElement('canvas');
    FLOORS.forEach((keys, i) => {
      const y = TOP + i * STEP;
      keys.forEach((k, j) => {
        const x = j ? XB : XA;
        r(x - 1, y - 1, RW + 2, RH + 2, tone(wall, -0.5));
        G.Rooms.draw(tmp, k, lvl);
        ctx.drawImage(tmp, x * S, y * S, RW * S, RH * S);
      });
      r(SX - 1, y - 1, SW + 2, RH + 2, tone(wall, -0.5));
      shaft(y, i, lvl);
      // Cửa thông từ thang vào hai phòng
      [SX - 3, SX + SW].forEach((x) => { r(x, y + RH - 34, 3, 32, '#8A5F48'); r(x + 1, y + RH - 33, 1, 31, '#FFE9A8'); });
    });
  }

  const pct = (v, t) => (v / t) * 100;
  const ROOMS = {};
  FLOORS.forEach((keys, i) => keys.forEach((k, j) => { ROOMS[k] = { left: pct(j ? XB : XA, W), top: pct(TOP + i * STEP, H), width: pct(RW, W), height: pct(RH, H) }; }));
  const signAt = (lvl) => { const [x, y, w, h] = lvl === 1 ? [88, 22, 176, 17] : lvl === 2 ? [88, 31, 176, 19] : [88, 22, 176, 20]; return { left: pct(x, W), top: pct(y, H), width: pct(w, W), height: pct(h, H) }; };
  G.Building = { W, H, FLOORS, ROOMS, signAt, draw };
})();
