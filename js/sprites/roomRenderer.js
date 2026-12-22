/* Phòng trong công ty, pixel art 288x192: khối bo tròn, viền cùng tông màu, bóng đổ nhẹ, ánh sáng ấm.
   Trần và cửa sổ thay đổi theo cấp trụ sở (tầng hầm → tòa nhà). Phòng tập bắt đầu rất thô sơ,
   mỗi cấp thiết bị (1–10) vẽ thêm một món. Có ảnh Aseprite thì dùng ảnh. */
(function () {
  const G = (window.G = window.G || {});
  let RW = 288, RH = 192, YT = 0; // YT: mép trên của tường (âm khi cảnh cao hơn, vd. phòng nghỉ)
  const FY = 126; // mép trên của sàn

  let ctx;
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const px = (x, y, c) => r(x, y, 1, 1, c);

  /* Pha màu: k < 0 tối hơn, k > 0 sáng hơn */
  function tone(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v, i) => {
      const t = k < 0 ? [62, 36, 52][i] : [255, 252, 244][i]; // bóng ngả mận, sáng ngả kem cho dịu mắt
      return Math.max(0, Math.min(255, Math.round(v + (t - v) * Math.abs(k)))).toString(16).padStart(2, '0');
    }).join('');
  }
  const mix = (a, b, k) => {
    const [x, y] = [a, b].map((h) => parseInt(h.slice(1), 16));
    return '#' + [16, 8, 0].map((q) => Math.round(((x >> q) & 255) * (1 - k) + ((y >> q) & 255) * k).toString(16).padStart(2, '0')).join('');
  };
  /* Độ khuyết góc của hàng i trong khối cao h, bán kính rad */
  const cutAt = (i, h, rad) => {
    const k = i < rad ? rad - i - 0.5 : i >= h - rad ? i - (h - rad) + 0.5 : 0;
    return k > 0 ? Math.round(rad - Math.sqrt(Math.max(0, rad * rad - k * k))) : 0;
  };
  function shape(x, y, w, h, rad, c) { for (let i = 0; i < h; i++) { const k = cutAt(i, h, rad); r(x + k, y + i, w - k * 2, 1, c); } }
  /* Khối bo góc: viền mềm, mép trên sáng, mép dưới tối */
  function box(x, y, w, h, c, o = {}) {
    const rad = o.rad ?? 3;
    shape(x, y, w, h, rad, o.line || tone(c, -0.5));
    shape(x + 1, y + 1, w - 2, h - 2, Math.max(0, rad - 1), o.lo || tone(c, -0.16));
    shape(x + 1, y + 1, w - 2, h - 2 - (o.d ?? 2), Math.max(0, rad - 1), c);
    if (o.hi !== null) r(x + rad + 1, y + 1, w - rad * 2 - 2, 1, o.hi || tone(c, 0.45));
  }
  function blob(cx, cy, rx, ry, c) {
    for (let y = -ry; y <= ry; y++) { const h = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.5)))); r(cx - h, cy + y, h * 2 + 1, 1, c); }
  }
  /* Quả cầu có viền và đốm sáng */
  function ball(cx, cy, rx, ry, c) { blob(cx, cy, rx, ry, tone(c, -0.45)); blob(cx, cy, rx - 1, ry - 1, tone(c, -0.12)); blob(cx - 1, cy - 1, rx - 2, ry - 2, c); blob(cx - rx * 0.35, cy - ry * 0.4, Math.max(1, Math.round(rx * 0.25)), Math.max(1, Math.round(ry * 0.2)), tone(c, 0.45)); }
  const shadow = (cx, y, rx, ry = 3) => blob(cx, y, rx, ry, 'rgba(70,40,60,.15)');
  const glow = (cx, cy, rad, c = '255,236,170') => { [1, 0.72, 0.45].forEach((k) => blob(cx, cy, Math.round(rad * k), Math.round(rad * k), `rgba(${c},.13)`)); };
  const line = (x0, y0, x1, y1, c, w = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) r(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, w, c); };
  /* Chuyển màu dọc theo dải, mép răng cưa thưa cho mịn */
  function fade(x, y, w, h, colors) {
    const bh = h / colors.length;
    colors.forEach((c, i) => {
      const y0 = Math.round(y + i * bh);
      r(x, y0, w, Math.ceil(bh), c);
      if (i) { for (let k = 0; k < w; k += 2) px(x + k, y0 - 1, c); for (let k = 1; k < w; k += 4) px(x + k, y0 - 2, c); }
    });
  }

  /* ---------------- Vỏ phòng ---------------- */
  /* fit: độ hoàn thiện của phòng. 1–2 tường xi măng loang lổ, nền xi măng · 3–5 sơn tạm, lót sàn gỗ · từ 6 giấy dán tường */
  function shell(t, lvl, fit = 10) {
    const raw = fit <= 2, plain = fit <= 5;
    const wall = raw ? mix(t.wall, '#B9B0AB', 0.72) : plain ? mix(t.wall, '#D8CFC8', 0.3) : t.wall;
    const pan = raw ? tone(wall, -0.1) : plain ? mix(t.panel, '#CFC4BC', 0.3) : t.panel;
    const fl = raw ? '#A79F9D' : t.floor;
    r(0, YT, RW, 1 - YT, tone(wall, -0.07));
    fade(0, 0, RW, 96, [tone(wall, -0.07), tone(wall, -0.03), wall, tone(wall, raw ? 0.08 : 0.25)]);
    const rnd = G.U.seeded(77);
    if (raw) rawWall(wall);
    else if (!plain) for (let y = YT + 26, j = 0; y < 92; y += 11, j++) for (let x = (j % 2) * 8 + 5; x < RW; x += 16) { px(x, y, tone(wall, 0.6)); px(x + 1, y, tone(wall, -0.1)); px(x, y + 1, tone(wall, -0.1)); }
    if (raw) {
      // chân tường ẩm, chưa ốp
      r(0, 100, RW, FY - 100, tone(wall, -0.07)); for (let x = 0; x < RW; x += 3) r(x, 100 - Math.round(2 + 3 * Math.abs(Math.sin(x * 0.11)) + (x % 5)), 3, 8, tone(wall, -0.07));
      for (let x = 0; x < RW; x += 5) if ((x * 7) % 11 < 4) r(x, FY - 4 - (x % 3), 4, 2, '#8FA08A');
    } else {
      r(0, 94, RW, FY - 94, pan); r(0, 93, RW, 1, tone(pan, -0.25)); r(0, 94, RW, 2, tone(pan, 0.5));
      if (!plain) for (let x = 4; x < RW; x += 28) { shape(x, 99, 22, 19, 3, tone(pan, -0.1)); shape(x + 1, 100, 21, 18, 3, tone(pan, 0.22)); }
    }
    r(0, FY - 5, RW, 5, tone(fl, -0.28)); r(0, FY - 5, RW, 1, tone(fl, 0.15)); r(0, FY - 1, RW, 1, tone(fl, -0.45));
    r(0, FY, RW, RH - FY, fl);
    if (raw) {
      // nền xi măng: vệt loang, khe co giãn, vết nứt
      for (let i = 0; i < RW * (RH - FY) / 520; i++) blob(rnd() * RW, FY + 5 + rnd() * (RH - FY - 8), 6 + rnd() * 14, 1 + rnd() * 2, tone(fl, (rnd() - 0.55) * 0.12));
      for (let x = 72; x < RW; x += 96) line(x, FY, x - 14, RH, tone(fl, -0.16));
      r(0, FY + 30, RW, 1, tone(fl, -0.13));
      for (let k = 0; k * 190 < RW; k++) { let x = 118 + k * 190, y = FY + 8; for (let i = 0; i < 16; i++) { px(x, y, tone(fl, -0.4)); x += i % 3 ? 1 : 2; y += rnd() < 0.5 ? 1 : 0; } }
    } else {
      // sàn gỗ: ván so le, nhiều sắc độ, vân nhẹ
      for (let y = FY; y < RH; y += 11) {
        let x = -Math.floor(rnd() * 40);
        while (x < RW) {
          const w = 40 + Math.floor(rnd() * 26);
          r(x, y, w, 11, tone(fl, (rnd() - 0.45) * 0.13));
          r(x + 4, y + 3 + Math.floor(rnd() * 4), 8 + rnd() * 12, 1, tone(fl, -0.09));
          r(x, y, 1, 11, tone(fl, -0.17));
          x += w;
        }
        r(0, y, RW, 1, tone(fl, 0.2)); r(0, y + 10, RW, 1, tone(fl, -0.17));
      }
    }
    r(0, FY, RW, 3, 'rgba(70,40,60,.12)'); r(0, FY + 3, RW, 2, 'rgba(70,40,60,.06)');
    ctx.save(); ctx.translate(0, YT);
    if (lvl <= 1) basement(wall); else if (raw) bareCeiling(); else ceiling(wall, lvl);
    ctx.restore();
  }
  /* Tường xi măng: mảng gạch lộ, vết nứt, vệt ố */
  function rawWall(wall) {
    const brick = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { if ((i + j * 3) % (w + 1) === 0 && (j === 0 || j === h - 1)) continue; const bx = x + i * 9 + (j % 2) * 4; r(bx, y + j * 5, 8, 4, (i + j) % 3 ? '#C08D78' : '#B07B68'); r(bx, y + j * 5, 8, 1, '#D0A28E'); } };
    for (let x0 = 0; x0 < RW; x0 += 288) {
      brick(x0 + 150, 66, 5, 4); brick(x0 + 6, 40, 3, 4);
      [[x0 + 70, 24, 13], [x0 + 196, 20, 17], [x0 + 262, 60, 12]].forEach(([x, y, k]) => { blob(x, y + k, k, k * 0.7, tone(wall, -0.08)); blob(x + 3, y + k + 2, k * 0.6, k * 0.4, tone(wall, -0.13)); r(x - 4, y + k, 1, k + 8, tone(wall, -0.13)); r(x + 5, y + k, 1, k + 3, tone(wall, -0.12)); });
      let x = x0 + 104, y = 22; for (let i = 0; i < 40; i++) { px(x, y, tone(wall, -0.4)); y++; if (i % 4 === 1) x += i % 8 < 4 ? 1 : -1; if (i === 18) for (let k = 0; k < 8; k++) px(x + k, y + k / 2, tone(wall, -0.35)); }
    }
  }
  /* Nhà cũ chưa sửa sang: trần bê tông, bóng đèn tuýp */
  function bareCeiling() {
    r(0, 0, RW, 8, '#C9C0BA'); r(0, 8, RW, 1, '#978D88');
    for (let x = 30; x < RW; x += 288) { box(x + 84, 9, 58, 5, '#FFFFFF', { rad: 1, d: 1 }); glow(x + 113, 14, 20, '235,245,255'); }
  }
  /* Tầng hầm ẩm thấp: ống nước rỉ sét, vệt nước rỉ, bóng đèn treo */
  function basement(wall) {
    r(0, 0, RW, 6, '#A39894'); r(0, 6, RW, 1, '#7E736F');
    r(0, 9, RW, 6, '#B9ABA3'); r(0, 9, RW, 1, '#D6CAC2'); r(0, 13, RW, 2, '#988A82'); r(0, 15, RW, 1, 'rgba(70,40,60,.16)');
    for (let x = 34; x < RW; x += 70) { box(x, 7, 7, 10, '#A8968C', { rad: 2, d: 1 }); r(x + 1, 17, 1, 6 + (x % 9), '#A97860'); }
    // nước rỉ từ mối nối
    for (let x = 104; x < RW; x += 140) { blob(x, 22, 8, 5, tone(wall, -0.16)); r(x - 3, 20, 2, 26, tone(wall, -0.16)); r(x + 2, 20, 1, 16, tone(wall, -0.2)); r(x - 3, 47, 2, 3, '#9CC4DC'); }
    r(6, 15, 6, FY - 20 - YT, '#B9ABA3'); r(6, 15, 1, FY - 20 - YT, '#D6CAC2'); r(10, 15, 2, FY - 20 - YT, '#988A82'); r(12, 15, 1, FY - 20 - YT, 'rgba(70,40,60,.1)');
    box(4, 46, 10, 5, '#A8968C', { rad: 2, d: 1 });
    for (let x = 143; x < RW; x += 200) { r(x, 0, 1, 20, '#6A585C'); glow(x + 1, 27, 24); box(x - 4, 19, 10, 6, '#8E777A', { rad: 2 }); ball(x + 1, 28, 5, 5, '#FFE9A0'); }
  }
  /* Vũng nước nhỏ trên nền tầng hầm */
  const puddle = (x, y, k = 1) => { blob(x, y, 17 * k, 4 * k, '#8D9AA6'); blob(x, y, 15 * k, 3 * k, '#A9BCCB'); blob(x - 4, y - 1, 6 * k, 1, '#DCEBF4'); };
  /* Từ cấp 2: trần phào chỉ, dải đèn âm trần */
  function ceiling(wall, lvl) {
    r(0, 0, RW, 9, '#FFFCF6'); r(0, 7, RW, 2, '#EFE4DC'); r(0, 9, RW, 1, '#D8C8C2'); r(0, 10, RW, 3, 'rgba(70,40,60,.07)');
    for (let x = 36; x < RW; x += 72) { shape(x - 12, 2, 24, 4, 2, '#FFF0B8'); r(x - 9, 3, 18, 1, '#FFFFFF'); glow(x, 12, 17); }
    if (lvl >= 4) for (let x = 3; x < RW; x += 8) { r(x, 9, 4, 2, '#F4D890'); px(x + 1, 9, '#FFF6D0'); }
  }
  /* Cửa sổ có rèm. Tầng hầm nhìn ra bãi cỏ, tầng cao nhìn ra phố */
  function windowAt(x, y, w, h, lvl, cloth = '#FFD6DE', fit = 10) {
    if (lvl <= 1) { y = 22; h = 24; }
    box(x, y, w, h, '#FFFDF8', { rad: 3, line: '#B59C96' });
    const X = x + 3, Yy = y + 3, w2 = w - 6, h2 = h - 6;
    fade(X, Yy, w2, h2, ['#BFE2FA', '#D3ECFC', '#E8F6FE']);
    ctx.save(); ctx.beginPath(); ctx.rect(X, Yy, w2, h2); ctx.clip();
    blob(X + w2 * 0.28, Yy + 6, 6, 2, '#FFFFFF'); blob(X + w2 * 0.28 + 5, Yy + 5, 4, 2, '#FFFFFF');
    if (lvl <= 1) { blob(X + 9, Yy + h2, 13, 5, '#A9DBA2'); blob(X + w2 - 8, Yy + h2, 15, 6, '#93CF95'); for (let k = X + 3; k < X + w2; k += 7) { px(k, Yy + h2 - 6, k % 2 ? '#F7A3C2' : '#FFE48A'); } }
    else {
      [[2, 0.42, '#C9D3EE'], [12, 0.6, '#B8C5E8'], [23, 0.36, '#C9D3EE'], [33, 0.52, '#AEBDE4'], [44, 0.4, '#C2CDEC'], [54, 0.62, '#B8C5E8']].forEach(([dx, k, c]) => { const bh = Math.round(h2 * k * (lvl >= 4 ? 0.7 : 1)); shape(X + dx, Yy + h2 - bh, 9, bh + 3, 2, c); for (let q = Yy + h2 - bh + 3; q < Yy + h2 - 1; q += 4) { px(X + dx + 2, q, '#FFF3C4'); px(X + dx + 6, q, '#FFF3C4'); } });
      blob(X + w2 / 2, Yy + h2 + 2, w2 / 2, 5, '#A9DBA2');
    }
    ctx.restore();
    r(x + w / 2 - 1, y + 2, 2, h - 4, '#FFFDF8'); r(x + w / 2 + 1, y + 3, 1, h - 6, 'rgba(120,100,120,.2)');
    if (lvl > 1) { r(x + 2, y + h * 0.42, w - 4, 2, '#FFFDF8'); }
    // rèm vải mềm
    if (lvl > 1 && fit >= 3) {
      [[x - 6, 1], [x + w - 7, -1]].forEach(([cx]) => { shape(cx, y - 3, 13, h + 6, 4, tone(cloth, -0.32)); shape(cx + 1, y - 2, 11, h + 4, 3, cloth); r(cx + 3, y, 1, h - 1, tone(cloth, 0.5)); r(cx + 7, y, 1, h, tone(cloth, -0.14)); r(cx + 1, y + h * 0.62, 11, 2, tone(cloth, -0.25)); });
      box(x - 9, y - 6, w + 18, 4, '#D9A87C', { rad: 2, d: 1 });
    }
    box(x - 3, y + h - 1, w + 6, 4, '#FFFDF8', { rad: 2, d: 1, line: '#B59C96' });
    // nắng hắt xuống sàn
    ctx.fillStyle = 'rgba(255,246,206,.2)'; ctx.beginPath(); ctx.moveTo(x + 4, y + h + 3); ctx.lineTo(x + w - 4, y + h + 3); ctx.lineTo(x + w - 34, RH - 20); ctx.lineTo(x - 48, RH - 20); ctx.closePath(); ctx.fill();
  }

  /* ---------------- Đồ đạc dùng chung ---------------- */
  function plant(x, y, k = 1) {
    shadow(x + 10, y + 46, 14);
    const lf = (cx, cy, rx, ry, c = '#7CCB96') => { blob(cx, cy, rx, ry, tone(c, -0.38)); blob(cx, cy, rx - 1, ry - 1, c); blob(cx - 1, cy - 1, Math.max(1, rx - 4), Math.max(1, ry - 3), tone(c, 0.3)); };
    line(x + 10, y + 32, x + 3, y + 14, '#5DA878', 2); line(x + 10, y + 32, x + 18, y + 12, '#5DA878', 2); r(x + 10, y + 6, 2, 26, '#5DA878');
    lf(x, y + 14, 7, 5); lf(x + 21, y + 11, 7, 5); lf(x + 11, y + 4, 6, 7, '#8ED6A2'); lf(x + 3, y + 24, 6, 4, '#6BBD88'); lf(x + 19, y + 22, 6, 4, '#6BBD88');
    box(x + 1, y + 30, 20, 16, '#F2B79B', { rad: 4 }); box(x - 1, y + 28, 24, 6, '#F7C6AC', { rad: 2, d: 1 });
    if (k > 1) { r(x + 8, y + 38, 1, 2, '#8A5A50'); r(x + 13, y + 38, 1, 2, '#8A5A50'); r(x + 10, y + 40, 2, 1, '#8A5A50'); }
  }
  function frame(x, y, w, h, bg, art) { r(x + 2, y + h, w - 2, 2, 'rgba(70,40,60,.12)'); box(x, y, w, h, '#D9A87C', { rad: 2 }); shape(x + 3, y + 3, w - 6, h - 6, 1, '#FFFFFF'); r(x + 5, y + 5, w - 10, h - 10, bg); art && art(); }
  const star = (cx, cy, s, c) => { const rows = s > 1 ? ['....o....', '...ooo...', 'ooooooooo', '.ooooooo.', '..ooooo..', '..ooooo..', '.ooo.ooo.', '.o.....o.'] : ['..o..', 'ooooo', '.ooo.', '.o.o.']; const o = s > 1 ? 4 : 2; rows.forEach((q, j) => [...q].forEach((ch, i) => { if (ch === 'o') px(cx - o + i, cy - o + j, c); })); };
  const heart = (x, y, c) => ['oo.oo', 'ooooo', '.ooo.', '..o..'].forEach((q, j) => [...q].forEach((ch, i) => { if (ch === 'o') px(x + i, y + j, c); }));
  function wallClock(cx, cy) { blob(cx, cy, 9, 9, '#B07A52'); blob(cx, cy, 8, 8, '#F0C79E'); blob(cx, cy, 6, 6, '#FFFDF6'); r(cx, cy - 4, 1, 5, '#6B4A50'); r(cx, cy, 4, 1, '#6B4A50'); [[0, -5], [5, 0], [0, 5], [-5, 0]].forEach(([a, b]) => px(cx + a, cy + b, '#C99A8A')); }
  function rug(cx, cy, rx, ry, cols) { blob(cx, cy + 1, rx + 1, ry + 1, 'rgba(70,40,60,.13)'); cols.forEach((c, i) => { const k = 1 - i / cols.length; blob(cx, cy, Math.round(rx * k), Math.max(1, Math.round(ry * k)), c); }); for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2; px(cx + Math.cos(t) * rx * 0.92, cy + Math.sin(t) * ry * 0.9, '#FFFFFF'); } }
  function mug(x, y, c = '#FFFFFF') { r(x + 8, y + 2, 3, 1, tone(c, -0.35)); r(x + 10, y + 3, 1, 3, tone(c, -0.35)); r(x + 8, y + 6, 3, 1, tone(c, -0.35)); box(x, y, 9, 10, c, { rad: 2, d: 1 }); heart(x + 2, y + 3, '#F7A3C2'); r(x + 3, y - 4, 1, 2, 'rgba(255,255,255,.8)'); r(x + 5, y - 6, 1, 3, 'rgba(255,255,255,.8)'); }
  /* Dây đèn nhỏ mắc võng */
  function fairy(y, n = 6) { const w = 288 / n; for (let i = 0; i < Math.ceil(RW / w); i++) for (let k = 0; k <= w; k++) { const yy = y + Math.sin(k / w * Math.PI) * 7; px(i * w + k, yy, '#B08E8E'); if (k % 12 === 6) { const c = ['#FFE48A', '#F7A3C2', '#A9D6FF', '#B6E8C8'][(i + Math.floor(k / 12)) % 4]; blob(i * w + k, yy + 3, 3, 3, 'rgba(255,240,190,.25)'); blob(i * w + k, yy + 3, 1, 1, c); } } }

  /* Thùng gỗ, thùng các-tông thay ghế lúc mới lập nghiệp */
  function crate(x, y) { shadow(x + 14, y + 25, 18); box(x, y, 28, 24, '#C99A72', { rad: 1, d: 2 }); r(x + 2, y + 7, 24, 1, '#A8744E'); r(x + 2, y + 15, 24, 1, '#A8744E'); r(x + 5, y + 2, 2, 20, '#B98962'); r(x + 21, y + 2, 2, 20, '#B98962'); box(x + 5, y - 11, 18, 12, '#D9B088', { rad: 1, d: 1 }); r(x + 13, y - 10, 2, 10, '#EDE3B8'); }
  function poly3(x0, y0, x1, y1, x2, y2, c) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.fill(); }
  /* Phòng CEO, phòng nghỉ: hoàn thiện dần theo cấp trụ sở */
  const OFFICE_FIT = (lvl) => (lvl <= 1 ? 2 : lvl <= 3 ? 5 : 10);

  function sofaSet(c) {
    // sofa phồng
    shadow(74, 134, 60, 4);
    box(22, 78, 104, 36, c[0], { rad: 11, d: 3 }); r(73, 84, 2, 26, c[3]); shape(32, 82, 36, 3, 2, tone(c[0], 0.5)); shape(80, 82, 36, 3, 2, tone(c[0], 0.5));
    box(26, 104, 48, 18, c[1], { rad: 6, d: 3 }); box(74, 104, 48, 18, c[1], { rad: 6, d: 3 });
    box(14, 94, 20, 34, c[2], { rad: 8, d: 3 }); box(114, 94, 20, 34, c[2], { rad: 8, d: 3 }); box(24, 118, 100, 11, c[3], { rad: 4 }); r(26, 129, 6, 5, '#A8744E'); r(116, 129, 6, 5, '#A8744E');
    box(37, 90, 20, 19, '#FFE48A', { rad: 5 }); star(47, 99, 1, '#FFFFFF'); box(90, 90, 20, 19, '#A9D6FF', { rad: 5 }); heart(98, 98, '#FFFFFF');
  }
  function tvCorner() {
    // đèn cây
    shadow(147, 135, 12); glow(147, 66, 30); r(146, 72, 3, 60, '#C98F66'); box(138, 131, 19, 5, '#C98F66', { rad: 2, d: 1 }); for (let i = 0; i < 17; i++) { const w = 13 + Math.round(i * 0.7); r(147 - w / 2 - 1, 56 + i, w + 3, 1, '#D9A87C'); r(147 - w / 2, 56 + i, w + 1, 1, i < 2 ? '#FFFFFF' : '#FFF1C0'); } r(134, 73, 27, 1, '#D9A87C');
    // TV + kệ
    shadow(198, 134, 42); box(160, 102, 76, 30, '#D9A47A', { rad: 4, d: 3 }); shape(165, 108, 20, 17, 2, '#B87F58'); shape(211, 108, 20, 17, 2, '#B87F58'); shape(166, 109, 18, 15, 2, '#E9BD94'); shape(212, 109, 18, 15, 2, '#E9BD94'); shape(190, 108, 16, 17, 2, '#8F6248'); r(192, 115, 4, 10, '#F08A92'); r(196, 113, 3, 12, '#8FB4E4'); r(199, 116, 4, 9, '#FFD98A');
    box(166, 54, 64, 42, '#7D7390', { rad: 5 }); fade(170, 58, 56, 33, ['#A9CFF6', '#BFDDFA', '#FFD9DE']); blob(198, 90, 20, 5, '#F7A3C2'); star(198, 74, 2, '#FFFFFF'); r(173, 60, 14, 1, '#FFFFFF'); ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.moveTo(206, 58); ctx.lineTo(218, 58); ctx.lineTo(200, 91); ctx.lineTo(188, 91); ctx.fill(); box(188, 96, 20, 6, '#7D7390', { rad: 2, d: 1 });
    // tủ lạnh dán nam châm
    shadow(261, 134, 21); box(243, 44, 37, 88, '#F4FAFF', { rad: 6, d: 3, line: '#94A6BE' }); r(244, 76, 35, 1, '#B9C9DC'); r(244, 77, 35, 1, '#FFFFFF'); box(271, 56, 4, 14, '#B9C9DC', { rad: 2, d: 1 }); box(271, 84, 4, 18, '#B9C9DC', { rad: 2, d: 1 });
    shape(249, 52, 10, 10, 1, '#FFE48A'); r(251, 55, 6, 1, '#C9A24C'); heart(262, 60, '#F08A92'); star(256, 68, 1, '#A993D8'); shape(250, 86, 12, 14, 1, '#FFFFFF'); shape(251, 87, 10, 9, 0, '#BFEACD'); r(252, 98, 8, 1, '#C9B9C0');
  }
  /* Quầy nước, bàn ăn nhẹ và máy bán hàng */
  function pantry(lvl) {
    shadow(122, 134, 22); box(102, 48, 40, 84, '#F08A92', { rad: 5, d: 3 }); shape(107, 54, 22, 50, 2, '#544A68'); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) shape(109 + i * 7, 57 + j * 12, 5, 8, 1, ['#A9D6FF', '#FFE48A', '#B6E8C8', '#FFC2D4'][(i + j) % 4]); shape(132, 58, 6, 14, 1, '#FFF1C8'); r(107, 112, 22, 8, '#C94A5C'); r(109, 114, 18, 3, '#8F3344');
    shadow(48, 138, 44); box(8, 98, 82, 8, '#E3B188', { rad: 3 }); r(16, 106, 4, 30, '#A8744E'); r(78, 106, 4, 30, '#A8744E');
    box(20, 88, 12, 10, '#FFFFFF', { rad: 2, d: 1 }); r(22, 91, 8, 1, '#F7A3C2'); box(40, 84, 16, 14, '#FFE9A8', { rad: 3 }); blob(44, 85, 3, 3, '#F08A92'); blob(51, 85, 3, 3, '#9ADBB2'); mug(64, 88, '#A9D6FF');
    [26, 58].forEach((x) => { shadow(x + 8, 146, 11); box(x, 122, 17, 6, '#A9E0C0', { rad: 2, d: 1 }); r(x + 3, 128, 2, 17, '#A8744E'); r(x + 12, 128, 2, 17, '#A8744E'); });
    if (lvl > 1) { box(14, 40, 70, 5, '#D9A87C', { rad: 1, d: 1 }); [18, 30, 44, 58, 70].forEach((x, i) => box(x, 40 - 10 - (i % 2) * 3, 9, 10 + (i % 2) * 3, ['#F7A3C2', '#FFFFFF', '#A9D6FF', '#FFD98A', '#B6E8C8'][i], { rad: 2, d: 1 })); }
  }
  /* Bàn bóng đá mini và máy chơi game */
  function gameCorner() {
    shadow(48, 142, 46); box(8, 104, 80, 18, '#7FB6E8', { rad: 4, d: 4 }); shape(13, 107, 70, 9, 2, '#8ED6A2'); r(47, 107, 1, 9, '#FFFFFF'); for (let i = 0; i < 4; i++) { r(20 + i * 18, 102, 1, 18, '#E2DFEB'); blob(20 + i * 18, 111, 2, 2, i % 2 ? '#F0808C' : '#FFFFFF'); } r(14, 122, 5, 18, '#5F86BF'); r(77, 122, 5, 18, '#5F86BF');
    shadow(120, 134, 22); box(102, 50, 38, 82, '#A993D8', { rad: 5, d: 3 }); shape(106, 60, 30, 24, 2, '#3F3A5C'); star(121, 72, 2, '#FFE48A'); px(112, 78, '#9ADBB2'); px(130, 66, '#F7A3C2'); box(104, 90, 34, 9, '#C5B2F2', { rad: 2, d: 1 }); r(112, 86, 2, 6, '#6B5E78'); blob(113, 85, 2, 2, '#F0808C'); blob(126, 93, 1, 1, '#FFE48A'); blob(131, 93, 1, 1, '#9ADBB2'); r(108, 53, 26, 4, '#FFE48A');
  }
  /* Kệ truyện, cúp và đĩa */
  function shelf(x) { shadow(x + 26, 134, 28); box(x, 56, 52, 76, '#C99A72', { rad: 4, d: 3 }); [62, 85, 108].forEach((y, j) => { shape(x + 4, y, 44, 19, 2, '#8F6248'); for (let i = 0; i < 9; i++) { if (j === 1 && i > 4) break; const h = 11 + ((i * 5 + j) % 4); shape(x + 6 + i * 4.6, y + 18 - h, 4, h, 1, ['#F08A92', '#8FB4E4', '#FFD98A', '#96D2AE', '#C5B2F2'][(i + j) % 5]); } }); box(x + 34, 91, 10, 8, '#FFD35C', { rad: 2, d: 1 }); r(x + 38, 99, 2, 4, '#D9A23C'); }

  const ROOM_DRAW = {
    ceo(lvl) {
      shell({ wall: '#FFF1CE', panel: '#F6E2BC', floor: '#D8AC82' }, lvl, OFFICE_FIT(lvl));
      if (lvl <= 1) puddle(40, 176);
      windowAt(202, 30, 62, 52, lvl, '#FFD0BE');
      // kệ sách
      shadow(46, FY + 5, 27); box(22, 40, 48, 90, '#C08C64', { rad: 5, d: 3 });
      [47, 68, 89, 109].forEach((y) => { shape(27, y, 38, 17, 2, '#8F6248'); r(27, y + 16, 38, 2, '#DBAE84'); });
      const bk = ['#F08A92', '#8FB4E4', '#FFD98A', '#96D2AE', '#C5B2F2', '#FFBFA8'];
      [47, 68, 89].forEach((y, j) => { let x = 28; for (let i = 0; i < 9; i++) { const w = 3 + ((i * 5 + j * 3) % 3), h = 11 + ((i * 7 + j * 2) % 4); if (x + w > (j === 1 ? 50 : 63)) break; const c = bk[(i + j * 2) % 6]; shape(x, y + 16 - h, w, h, 1, c); r(x, y + 18 - h, w, 1, tone(c, 0.5)); r(x + w - 1, y + 17 - h, 1, h - 1, tone(c, -0.2)); x += w + (i % 4 === 3 ? 2 : 0); } });
      box(53, 73, 9, 6, '#FFD98A', { rad: 2, d: 1 }); r(56, 79, 3, 3, '#D9A23C'); r(54, 82, 7, 2, '#8A5A48'); // cúp nhỏ
      box(29, 113, 14, 12, '#FFD6DE', { rad: 2 }); box(47, 113, 15, 12, '#C4E3FF', { rad: 2 }); r(34, 118, 4, 1, '#B5788A'); r(52, 118, 5, 1, '#6F93B8');
      blob(40, 36, 7, 5, '#6BBD88'); blob(36, 34, 4, 3, '#8ED6A2'); blob(45, 38, 4, 3, '#8ED6A2'); box(34, 38, 13, 6, '#FFFFFF', { rad: 2, d: 1 });
      // tranh ngôi sao, đồng hồ
      frame(88, 36, 36, 30, '#FFE0D6', () => { star(106, 51, 2, '#F0B44C'); px(97, 45, '#FFFFFF'); px(114, 57, '#FFFFFF'); });
      wallClock(150, 48);
      // thảm + ghế giám đốc + bàn
      rug(152, 160, 78, 15, ['#F3B9BE', '#FFE3DC', '#F9CDCB']);
      shadow(152, 140, 58, 4);
      box(136, 66, 34, 46, '#A993D8', { rad: 9, d: 3 }); shape(141, 72, 24, 26, 6, '#BBA8E6'); [[148, 80], [157, 80], [148, 90], [157, 90]].forEach(([x, y]) => px(x, y, '#8D78C2'));
      box(104, 106, 96, 34, '#C98F66', { rad: 4, d: 3 }); shape(110, 112, 38, 21, 3, '#B87F58'); shape(156, 112, 38, 21, 3, '#B87F58'); shape(111, 113, 36, 19, 2, '#D29B72'); shape(157, 113, 36, 19, 2, '#D29B72'); blob(129, 122, 2, 1, '#FFD98A'); blob(175, 122, 2, 1, '#FFD98A');
      box(98, 98, 108, 11, '#E3B188', { rad: 4, d: 3 });
      box(134, 78, 38, 24, '#8B849C', { rad: 4 }); shape(137, 81, 32, 17, 2, '#D6ECFF'); star(153, 89, 2, '#FFFFFF'); r(139, 82, 8, 1, '#FFFFFF'); box(130, 100, 46, 4, '#B9B2C6', { rad: 2, d: 1 });
      mug(182, 90); box(104, 92, 20, 8, '#FFFDF8', { rad: 2, d: 1 }); r(107, 95, 13, 1, '#D8C6C8');
      r(113, 91, 3, 2, '#F7A3C2');
      plant(256, 92, 2);
    },
    vocal(lvl, rl) {
      const has = (n) => rl >= n;
      shell({ wall: '#FFE2DE', panel: '#F9CFCB', floor: '#D3A88C' }, lvl, rl);
      if (!has(3)) puddle(252, 172);
      windowAt(214, 30, 52, 46, lvl, '#FFC7D3', rl);
      if (has(7)) rug(150, 166, 92, 15, ['#F7B7C0', '#FFE6E2', '#F9CFD2']);
      if (has(3)) { // mút tiêu âm bo tròn
        box(24, 32, 132, 58, '#D98D9C', { rad: 6 });
        for (let j = 0; j < 4; j++) for (let i = 0; i < 10; i++) { const x = 28 + i * 12.6, y = 36 + j * 13; const c = (i + j) % 2 ? '#F2B3BD' : '#E79DAA'; shape(x, y, 11, 11, 3, tone(c, -0.18)); shape(x, y, 10, 10, 3, c); r(x + 3, y + 1, 4, 1, tone(c, 0.5)); }
      }
      if (has(6)) { // nốt nhạc dán tường
        const nt = (x, y, c) => { r(x + 5, y, 2, 13, c); blob(x + 3, y + 13, 4, 3, c); r(x + 7, y, 3, 2, c); r(x + 9, y + 2, 2, 3, c); px(x + 1, y + 12, '#FFFFFF'); };
        if (!has(8)) { nt(168, 38, '#E98BA0'); nt(186, 52, '#A993D8'); }
      }
      if (has(8)) { // màn hình phân tích giọng
        box(162, 30, 46, 34, '#6B5E78', { rad: 4 }); fade(166, 34, 38, 25, ['#4F4A78', '#5E568C']);
        for (let i = 0; i < 12; i++) { const h = 3 + Math.round(9 * Math.abs(Math.sin(i * 0.9 + 0.6))); r(168 + i * 3, 47 - h, 2, h * 2, i % 3 ? '#9ADBB2' : '#FFD98A'); }
        r(166, 58, 38, 1, '#F7A3C2'); r(182, 64, 6, 4, '#6B5E78');
      }
      if (has(10)) { // đĩa vàng
        [[52, 47], [90, 43], [128, 47]].forEach(([x, y]) => { box(x - 11, y - 11, 22, 22, '#8F6248', { rad: 2 }); r(x - 9, y - 9, 18, 18, '#FFF8EA'); blob(x, y, 7, 7, '#E3A92E'); blob(x, y, 5, 5, '#FFD75E'); blob(x - 2, y - 2, 1, 1, '#FFF6D0'); blob(x, y, 1, 1, '#8F6248'); });
      }
      if (!has(2)) crate(50, 122);
      if (has(2)) { // đàn phím
        shadow(74, 150, 46); line(40, 122, 58, 148, '#8B7A88', 3); line(108, 122, 90, 148, '#8B7A88', 3); line(58, 122, 40, 148, '#A596A2', 3); line(90, 122, 108, 148, '#A596A2', 3);
        box(26, 106, 98, 18, '#7D7390', { rad: 5, d: 3 }); shape(31, 111, 88, 9, 1, '#FFFFFF'); for (let x = 37; x < 118; x += 6) r(x, 111, 1, 9, '#D9D2DE'); [35, 41, 53, 59, 65, 77, 83, 95, 101, 107].forEach((x) => shape(x, 111, 3, 5, 1, '#5C5270')); [36, 42, 48].forEach((x, i) => blob(x, 109, 1, 1, ['#FFD98A', '#F7A3C2', '#9ADBB2'][i]));
      }
      if (has(6)) { frame(58, 92, 30, 16, '#FFFDF8', () => { r(64, 98, 18, 1, '#C9B9C0'); r(64, 101, 14, 1, '#C9B9C0'); }); }
      if (has(9)) { // đàn guitar trên giá
        shadow(143, 154, 12); line(136, 150, 143, 118, '#8B7A88', 2); line(151, 150, 143, 118, '#8B7A88', 2);
        r(142, 84, 3, 34, '#8F6248'); box(139, 76, 9, 10, '#6F4A38', { rad: 2, d: 1 }); blob(143, 125, 9, 7, '#8F5A3A'); blob(143, 137, 12, 10, '#8F5A3A'); blob(143, 125, 8, 6, '#E0A067'); blob(143, 137, 11, 9, '#E0A067'); blob(143, 129, 3, 3, '#6F4A38'); r(139, 141, 9, 2, '#6F4A38'); r(143, 86, 1, 55, '#FFF1D8');
      }
      if (has(5)) { // micro thu âm + màng lọc
        shadow(176, 156, 15); r(175, 96, 2, 58, '#8B7A88'); box(164, 152, 24, 5, '#8B7A88', { rad: 2, d: 1 });
        box(168, 76, 16, 24, '#C9C2D6', { rad: 7 }); for (let y = 80; y < 90; y += 3) r(171, y, 10, 1, '#9F97B0'); r(169, 91, 14, 2, '#F0B44C'); blob(191, 86, 8, 8, '#8B7A88'); blob(191, 86, 7, 7, 'rgba(255,255,255,.55)'); r(184, 96, 6, 1, '#8B7A88');
      } else { // micro cũ dán băng keo trên cây gỗ
        shadow(176, 156, 13); line(170, 155, 177, 104, '#A8744E', 2); line(184, 155, 177, 104, '#8F6248', 2); line(177, 156, 177, 104, '#B98962', 2);
        box(173, 90, 9, 16, '#8A8494', { rad: 3, d: 1 }); blob(177, 88, 6, 6, '#6E687E'); blob(177, 88, 5, 5, '#A9A4B8'); px(175, 86, '#FFFFFF'); r(172, 98, 11, 3, '#EDE3B8'); r(174, 116, 7, 3, '#EDE3B8');
      }
      if (has(10)) { // bàn trộn âm
        shadow(204, 154, 14); box(192, 100, 24, 52, '#6B5E78', { rad: 4, d: 2 }); for (let j = 0; j < 4; j++) { shape(195, 104 + j * 11, 18, 9, 1, '#4F4560'); for (let i = 0; i < 5; i++) { r(197 + i * 3, 105 + j * 11, 1, 7, '#8B7A98'); r(196 + i * 3, 106 + j * 11 + ((i * 3 + j) % 5), 2, 2, ['#FFD98A', '#9ADBB2', '#F7A3C2'][(i + j) % 3]); } }
      }
      if (has(4)) { // loa
        shadow(238, 154, 24); box(218, 84, 40, 68, '#8A7F9E', { rad: 6, d: 3 }); blob(238, 103, 11, 11, '#5F5574'); blob(238, 103, 8, 8, '#A79CBC'); blob(238, 103, 3, 3, '#5F5574'); blob(238, 132, 15, 14, '#5F5574'); blob(238, 132, 11, 10, '#A79CBC'); blob(238, 132, 4, 4, '#5F5574'); px(234, 98, '#FFFFFF'); r(232, 124, 2, 1, '#FFFFFF'); blob(252, 90, 1, 1, '#9ADBB2');
      }
      if (has(7)) fairy(14);
    },
    dance(lvl, rl) {
      const has = (n) => rl >= n;
      shell({ wall: '#FFEFC6', panel: '#F8DFA6', floor: '#E3BC8E' }, lvl, rl);
      if (!has(3)) puddle(54, 168);
      if (has(4)) { // gương lớn bo góc, phản chiếu
      box(18, 24, 252, 84, '#FFFDF8', { rad: 6, line: '#C4A08A' });
      fade(22, 28, 244, 76, ['#D3EAF8', '#DDF0FB', '#EAF7FE', '#F6EBD9']);
      ctx.save(); ctx.beginPath(); ctx.rect(22, 28, 244, 76); ctx.clip();
      for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.6)'; const x = 40 + i * 44, w = i % 2 ? 5 : 11; ctx.beginPath(); ctx.moveTo(x, 28); ctx.lineTo(x + w, 28); ctx.lineTo(x - 30 + w, 104); ctx.lineTo(x - 30, 104); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      [82, 143, 204].forEach((x) => { r(x, 28, 2, 76, '#FFFFFF'); r(x + 2, 28, 1, 76, '#C2DCEA'); });
      // sao dán gương
      star(50, 46, 2, '#FFE9A8'); star(236, 60, 2, '#FFD0DE'); star(178, 40, 1, '#FFFFFF'); heart(110, 48, '#F9B4C6');
      } else if (has(2)) { // hai tấm gương cũ ghép lại
        [[84, 34, 46, 72], [136, 40, 42, 66]].forEach(([x, y, w, h], i) => { box(x, y, w, h, '#B98962', { rad: 2 }); fade(x + 3, y + 3, w - 6, h - 6, ['#C6DCE8', '#D5E8F2', '#DCEDF5']); line(x + 10, y + h - 8, x + 24, y + 10, '#F4FBFF', 3); if (i) { line(x + 28, y + 5, x + 36, y + 20, '#8FA9B8'); line(x + 32, y + 13, x + 38, y + 12, '#8FA9B8'); } r(x + w / 2 - 6, y - 2, 12, 5, '#EDE3B8'); });
      }
      if (has(5)) { // thanh vịn
        [44, 143, 242].forEach((x) => { box(x - 3, 84, 7, 9, '#C98F66', { rad: 2, d: 1 }); });
        box(18, 82, 252, 6, '#E3B188', { rad: 3 });
      }
      if (has(9)) { // màn hình xem lại động tác
        box(114, 20, 60, 38, '#6B5E78', { rad: 4 }); fade(118, 24, 52, 29, ['#A9CFF6', '#CFE4FB']); blob(133, 33, 3, 3, '#6B5E78'); line(133, 36, 131, 45, '#6B5E78', 2); line(131, 38, 125, 34, '#6B5E78', 2); line(133, 38, 140, 33, '#6B5E78', 2); line(131, 45, 127, 51, '#6B5E78', 2); line(132, 45, 138, 50, '#6B5E78', 2); star(154, 38, 2, '#FFD98A'); r(118, 50, 52, 2, '#F7A3C2'); r(118, 50, 30, 2, '#F0808C');
      }
      if (has(3)) { for (let i = 0; i < 5; i++) blob(40 + i * 54, 168 - (i % 2) * 14, 18, 2, 'rgba(255,255,255,.22)'); } else [[104, 156], [150, 172], [196, 156]].forEach(([x, y]) => { line(x - 5, y - 2, x + 5, y + 2, '#F2D36A', 2); line(x + 5, y - 2, x - 5, y + 2, '#F2D36A', 2); }); // dấu băng keo tập đội hình
      if (has(8)) { // cặp loa lớn
        [[4, 0], [248, 0]].forEach(([x]) => { shadow(x + 18, 146, 20); box(x, 74, 36, 70, '#7D7390', { rad: 5, d: 3 }); blob(x + 18, 91, 9, 9, '#544A68'); blob(x + 18, 91, 6, 6, '#A79CBC'); blob(x + 18, 91, 2, 2, '#544A68'); blob(x + 18, 121, 13, 13, '#544A68'); blob(x + 18, 121, 10, 9, '#A79CBC'); blob(x + 18, 121, 4, 4, '#544A68'); px(x + 14, 87, '#FFFFFF'); r(x + 12, 113, 2, 1, '#FFFFFF'); });
      }
      // cát-xét
        shadow(252, 160, 24); r(238, 131, 28, 2, '#8B7A88'); r(238, 131, 2, 7, '#8B7A88'); r(264, 131, 2, 7, '#8B7A88');
        box(230, 136, 44, 23, '#F08A92', { rad: 5, d: 3 }); blob(241, 148, 7, 7, '#6B5E78'); blob(241, 148, 4, 4, '#B9AFC6'); blob(263, 148, 7, 7, '#6B5E78'); blob(263, 148, 4, 4, '#B9AFC6'); shape(248, 140, 8, 6, 1, '#FFF1C8'); blob(250, 152, 1, 1, '#FFFFFF'); blob(254, 152, 1, 1, '#FFD98A');
      if (has(6)) { // ghế dài, bình nước, khăn
        shadow(40, 158, 32); box(12, 140, 56, 7, '#E3B188', { rad: 3 }); r(18, 147, 4, 11, '#A8744E'); r(58, 147, 4, 11, '#A8744E');
        box(18, 124, 9, 17, '#A9D6FF', { rad: 3 }); box(20, 120, 5, 5, '#6F93C8', { rad: 1, d: 1 }); box(30, 126, 8, 15, '#B6E8C8', { rad: 3 }); box(32, 122, 4, 5, '#5FA880', { rad: 1, d: 1 });
        box(43, 133, 21, 8, '#FFFFFF', { rad: 3 }); r(46, 136, 15, 1, '#F7A3C2'); r(46, 138, 15, 1, '#F7C9D6');
      }
      if (has(10)) { // đèn sân khấu đổi màu
        box(20, 9, 248, 5, '#8B7A88', { rad: 2, d: 1 });
        [[50, '247,163,194', '#F7A3C2'], [112, '255,217,138', '#FFD98A'], [176, '154,219,178', '#9ADBB2'], [238, '169,214,255', '#A9D6FF']].forEach(([x, c, col], i) => { ctx.fillStyle = `rgba(${c},.24)`; ctx.beginPath(); ctx.moveTo(x - 4, 23); ctx.lineTo(x + 4, 23); ctx.lineTo(x + (i < 2 ? 46 : -4), 168); ctx.lineTo(x + (i < 2 ? 4 : -46), 168); ctx.closePath(); ctx.fill(); box(x - 6, 12, 12, 11, '#6B5E78', { rad: 3 }); r(x - 4, 21, 8, 3, col); });
      } else if (has(7)) fairy(lvl > 1 ? 12 : 16);
    },
    acting(lvl, rl) {
      const has = (n) => rl >= n;
      shell({ wall: '#EBE2FF', panel: '#DACDF7', floor: '#C79D7C' }, lvl, rl);
      if (has(3)) { // phông nền sao trăng
        blob(144, 62, 58, 36, '#DCCFFC'); blob(144, 62, 50, 30, '#E6DBFF'); star(116, 50, 2, '#FFE9A8'); star(170, 44, 1, '#FFFFFF'); star(128, 78, 1, '#FFFFFF'); blob(164, 66, 9, 9, '#FFF1C0'); blob(168, 63, 7, 7, '#E6DBFF');
      } else { // tấm vải cũ căng dây
        line(88, 30, 200, 28, '#8B7A6A'); shape(92, 30, 104, 62, 2, '#CFC4DA'); shape(93, 31, 102, 60, 2, '#E6DEEE'); for (let x = 104; x < 194; x += 16) { r(x, 33, 1, 56, '#CFC4DA'); r(x + 5, 40, 1, 46, '#F5F0F9'); } box(120, 58, 14, 12, '#B9A6D8', { rad: 1, d: 0 }); for (let k = 0; k < 7; k++) { px(119, 58 + k * 2, '#FFFFFF'); px(135, 58 + k * 2, '#FFFFFF'); } [98, 144, 190].forEach((x) => r(x, 27, 3, 6, '#D9A87C'));
      }
      if (has(4)) { // sân khấu
        shadow(144, 142, 112, 4); box(34, 116, 220, 24, '#C98F66', { rad: 5, d: 4 }); shape(37, 117, 214, 8, 4, '#E9BD94'); for (let x = 56; x < 250; x += 24) r(x, 126, 1, 10, '#A8744E'); for (let x = 46; x < 250; x += 18) { blob(x, 131, 2, 2, '#FFE9A8'); px(x, 130, '#FFFFFF'); }
      } else { // bục gỗ thô đóng từ pallet
        shadow(144, 142, 62, 3); for (let i = 0; i < 3; i++) box(88 + i * 38, 122, 36, 18, ['#B98962', '#C99A72', '#AE7E58'][i], { rad: 1, d: 5 }); for (let x = 92; x < 200; x += 12) r(x, 125, 1, 9, '#8F6248'); r(100, 128, 2, 2, '#6F5A52'); r(178, 127, 2, 2, '#6F5A52');
      }
      if (has(5)) { // rèm nhung hồng đỏ, nếp gợn
        const cur = (x, flip) => { for (let i = 0; i < 6; i++) { const cx = x + i * 7, len = 108 - (flip ? i : 5 - i) * 2; shape(cx, 14, 8, len, 3, '#B9566C'); shape(cx + 1, 14, 6, len - 1, 3, '#DB7488'); r(cx + 2, 18, 1, len - 8, '#EFA0AE'); } box(flip ? x - 1 : x, 82, 43, 6, '#F6CE7C', { rad: 3, d: 1 }); blob(flip ? x + 3 : x + 38, 91, 3, 5, '#F0B44C'); };
        cur(4, false); cur(242, true);
        for (let x = -4; x < RW; x += 24) { blob(x + 12, 16, 13, 10, '#B9566C'); blob(x + 12, 15, 12, 9, '#DB7488'); r(x + 5, 23, 14, 1, '#F6CE7C'); r(x + 7, 13, 8, 1, '#EFA0AE'); }
        box(-3, 4, RW + 6, 11, '#C9637A', { rad: 2 });
      }
      if (has(8)) { // đèn chiếu
        ctx.fillStyle = 'rgba(255,246,206,.24)'; ctx.beginPath(); ctx.moveTo(138, 34); ctx.lineTo(150, 34); ctx.lineTo(192, 122); ctx.lineTo(96, 122); ctx.closePath(); ctx.fill(); blob(144, 121, 46, 4, 'rgba(255,246,206,.4)');
        box(136, 24, 16, 11, '#8A7F9E', { rad: 3 }); r(139, 33, 10, 2, '#FFF1C0');
      }
      if (has(10)) { // giá phục trang + gương hóa trang
        shadow(30, 158, 24); r(8, 96, 2, 60, '#8B7A88'); r(48, 96, 2, 60, '#8B7A88'); r(8, 96, 42, 2, '#A596A2');
        [['#F08A92', 34], ['#8FB4E4', 40], ['#FFD98A', 32], ['#9ADBB2', 38], ['#C5B2F2', 36]].forEach(([c, h], i) => { const x = 12 + i * 7; shape(x, 99, 8, h, 2, tone(c, -0.35)); shape(x + 1, 100, 6, h - 2, 2, c); r(x + 2, 104, 1, h - 10, tone(c, 0.4)); });
        shadow(264, 156, 20); box(246, 126, 38, 28, '#E3B188', { rad: 3, d: 3 }); box(248, 88, 34, 38, '#FFFDF8', { rad: 4 }); fade(252, 92, 26, 30, ['#D3EAF8', '#EAF7FE']); [[250, 92], [250, 102], [250, 112], [280, 92], [280, 102], [280, 112]].forEach(([x, y]) => blob(x, y, 2, 2, '#FFF1A8')); r(256, 121, 4, 6, '#F7A3C2'); r(264, 119, 3, 8, '#A993D8');
      }
      if (has(2)) { // ghế đạo diễn
        shadow(66, 150, 20); line(52, 118, 78, 146, '#A8744E', 3); line(78, 118, 52, 146, '#C98F66', 3); box(50, 90, 32, 12, '#8FB4E4', { rad: 3 }); star(66, 95, 1, '#FFFFFF'); r(51, 100, 3, 18, '#C98F66'); r(78, 100, 3, 18, '#C98F66'); box(48, 113, 36, 7, '#8FB4E4', { rad: 3 });
      } else crate(40, 124);
      if (has(6)) { // bảng phân cảnh
        box(88, 142, 26, 17, '#5C5270', { rad: 2 }); r(90, 149, 22, 1, '#FFFFFF'); r(90, 153, 14, 1, '#C9C2D6'); for (let i = 0; i < 4; i++) r(89 + i * 6, 142, 3, 4, '#FFFFFF');
      }
      if (has(7)) { // đèn vòng tạo dáng
        shadow(222, 152, 16); r(221, 100, 3, 48, '#8B7A88'); line(222, 138, 212, 151, '#8B7A88', 2); line(222, 138, 232, 151, '#8B7A88', 2); glow(222, 84, 26, '255,246,214'); blob(222, 84, 17, 17, '#A596A2'); blob(222, 84, 16, 16, '#FFF8DC'); blob(222, 84, 10, 10, '#A596A2'); blob(222, 84, 9, 9, '#EFE6FF'); box(219, 79, 7, 11, '#6B5E78', { rad: 2, d: 1 });
      }
      if (has(9)) { // máy quay trên chân
        shadow(186, 170, 18); line(186, 138, 175, 169, '#6B5E78', 2); line(186, 138, 197, 169, '#6B5E78', 2); line(186, 138, 186, 170, '#8B7A98', 2); box(172, 120, 28, 18, '#6B5E78', { rad: 3, d: 3 }); box(164, 124, 9, 10, '#544A68', { rad: 2, d: 1 }); blob(165, 129, 2, 3, '#A9D6FF'); blob(180, 117, 5, 5, '#544A68'); blob(191, 117, 5, 5, '#544A68'); blob(180, 117, 2, 2, '#A79CBC'); blob(191, 117, 2, 2, '#A79CBC'); blob(196, 124, 1, 1, '#F0808C');
      }
    },
    improv(lvl, rl) {
      const has = (n) => rl >= n;
      shell({ wall: '#DDF0FC', panel: '#C6E3F5', floor: '#CDB0DC' }, lvl, rl);
      if (!has(3)) puddle(96, 172);
      windowAt(220, 32, 50, 46, lvl, '#FFE6A8', rl);
      if (has(2)) { // bảng trắng
      box(28, 32, 110, 62, '#FFFFFF', { rad: 5, line: '#A9A0BC' }); r(31, 88, 104, 2, '#ECE8F4');
      const dr = (pts, c) => pts.slice(1).forEach((q, i) => line(...pts[i], ...q, c, 2));
      dr([[40, 52], [50, 44], [60, 56], [72, 42]], '#F08A92'); dr([[40, 66], [78, 66]], '#8FB4E4'); dr([[40, 74], [66, 74]], '#B9CDEB'); dr([[92, 46], [120, 46], [120, 66], [92, 66], [92, 46]], '#86C99E'); star(107, 56, 2, '#FFD98A'); heart(84, 76, '#F7A3C2'); heart(94, 78, '#F9C4D4');
      box(52, 93, 60, 4, '#C9C2D6', { rad: 2, d: 1 }); r(60, 91, 9, 2, '#F08A92'); r(74, 91, 9, 2, '#8FB4E4'); box(94, 89, 11, 5, '#A993D8', { rad: 1, d: 1 });
      } else { // tấm bìa các-tông viết tay
        box(50, 44, 70, 46, '#D9B088', { rad: 1, d: 0 }); r(50, 66, 70, 1, '#C09468'); line(62, 54, 104, 54, '#6F5242', 2); line(62, 61, 92, 61, '#6F5242', 2); line(62, 75, 100, 75, '#C94A5C', 2); line(94, 71, 100, 75, '#C94A5C', 2); line(94, 79, 100, 75, '#C94A5C', 2); [[46, 42], [114, 42], [46, 86], [114, 86]].forEach(([x, y]) => r(x, y, 10, 5, '#EDE3B8'));
      }
      if (has(6)) { // giấy nhớ
        [[152, 40, '#FFE9A0'], [170, 46, '#FFCBBF'], [156, 60, '#BFEACD'], [176, 66, '#D6C8FA'], [192, 42, '#FFD0DE']].forEach(([x, y, c], i) => { r(x + 1, y + 13, 13, 2, 'rgba(70,40,60,.12)'); shape(x, y, 14, 14, 1, c); r(x, y + 12, 14, 2, tone(c, -0.12)); r(x + 3, y + 5, 8, 1, tone(c, -0.4)); r(x + 3, y + 8, 5 + i % 3, 1, tone(c, -0.4)); blob(x + 7, y + 1, 1, 1, '#F08A92'); });
      }
      if (has(8)) { // màn hình xem lại trên kệ đẩy
        shadow(164, 134, 24); box(146, 118, 38, 5, '#8B7A88', { rad: 2, d: 1 }); r(150, 122, 2, 10, '#8B7A88'); r(178, 122, 2, 10, '#8B7A88'); box(142, 86, 46, 32, '#6B5E78', { rad: 4 }); fade(146, 90, 38, 23, ['#BFDDFA', '#FFD9DE']); poly3(161, 95, 171, 101, 161, 108, '#FFFFFF');
      }
      if (has(10)) { // bục diễn mini có đèn neon
        blob(144, 168, 92, 19, 'rgba(255,170,214,.28)'); blob(144, 166, 86, 17, '#8D74C4'); blob(144, 163, 86, 16, '#C7B2F2'); blob(144, 163, 78, 14, '#DDCEFB'); for (let a = 0; a < 30; a++) { const t = a / 30 * Math.PI * 2; if (Math.sin(t) > -0.1) blob(144 + Math.cos(t) * 86, 166 + Math.sin(t) * 16, 2, 2, a % 2 ? '#FFE48A' : '#FFA9D6'); } star(144, 163, 2, '#FFFFFF');
      } else if (has(3)) rug(144, 164, 84, 19, ['#FFE9A8', '#FFD0C4', '#C9E6FF', '#FFFFFF']);
      if (has(4)) { // ghế lười
        const bean = (x, y, c) => { shadow(x, y + 14, 23, 4); const o = tone(c, -0.45), lo = tone(c, -0.12); blob(x, y - 4, 15, 13, o); shape(x - 22, y - 4, 44, 19, 9, o); blob(x, y - 4, 14, 12, c); shape(x - 21, y - 3, 42, 17, 8, lo); shape(x - 21, y - 3, 42, 12, 6, c); blob(x, y - 5, 11, 7, tone(c, -0.1)); blob(x, y - 4, 9, 5, tone(c, 0.18)); r(x - 3, y - 16, 6, 2, tone(c, 0.45)); line(x - 14, y + 4, x - 9, y + 9, lo); line(x + 13, y + 4, x + 8, y + 9, lo); };
        bean(28, 142, '#CDBDFF'); bean(260, 146, '#A9E0C0');
      } else { crate(16, 126); crate(248, 122); }
      if (has(5)) { // thùng đạo cụ
        shadow(212, 132, 24); r(222, 80, 3, 26, '#C98F66'); star(223, 78, 2, '#FFD98A'); box(196, 88, 18, 12, '#6B5E78', { rad: 3 }); box(192, 98, 26, 5, '#6B5E78', { rad: 2, d: 1 }); r(197, 96, 16, 2, '#F08A92');
        box(190, 102, 44, 29, '#E3B188', { rad: 4, d: 3 }); r(192, 110, 40, 1, '#B98962'); heart(209, 116, '#F08A92');
      }
      if (has(9)) { box(118, 82, 14, 9, '#FFD35C', { rad: 4, d: 2 }); r(116, 90, 18, 2, '#8B7A88'); r(124, 80, 2, 2, '#C9A24C'); }
      if (has(7)) fairy(14);
      if (has(9)) { // đồng hồ bấm giờ
        box(150, 18, 52, 17, '#544A68', { rad: 3 }); ['0', '1', '3', '0'].forEach((ch, i) => { const X = 155 + i * 10 + (i > 1 ? 5 : 0); const seg = { 0: [1, 1, 1, 0, 1, 1, 1], 1: [0, 0, 1, 0, 0, 1, 0], 3: [1, 0, 1, 1, 0, 1, 1] }[ch]; const c = '#FF9D8A'; if (seg[0]) r(X, 21, 6, 1, c); if (seg[1]) r(X, 22, 1, 4, c); if (seg[2]) r(X + 5, 22, 1, 4, c); if (seg[3]) r(X, 26, 6, 1, c); if (seg[4]) r(X, 27, 1, 4, c); if (seg[5]) r(X + 5, 27, 1, 4, c); if (seg[6]) r(X, 31, 6, 1, c); }); r(177, 23, 1, 2, '#FF9D8A'); r(177, 28, 1, 2, '#FF9D8A');
      }
    },
    /* Phòng nghỉ rộng nhất công ty: ghép từ các góc nhỏ cho vừa bề ngang */
    lounge(lvl) {
      shell({ wall: '#E1F5E9', panel: '#C9EBD6', floor: '#D3AE84' }, lvl, OFFICE_FIT(lvl));
      if (lvl <= 1) { puddle(250, RH - 14); if (RW > 400) puddle(372, 150); }
      const at = (dx, fn) => { ctx.save(); ctx.translate(dx, 0); fn(); ctx.restore(); };
      rug(RW / 2, Math.min(163, RH - 26) + (RH > 200 ? 26 : 0), Math.round(RW * 0.36), RH > 200 ? 26 : 17, lvl <= 1 ? ['#CFC2A8', '#DDD3BD', '#C9B99C'] : ['#FFE9A8', '#FFF6DA', '#FFE0C4']);
      const corners = [
        () => { windowAt(38, 28, 60, 44, lvl, '#FFF1C8', OFFICE_FIT(lvl)); if (lvl <= 1) frame(112, 40, 26, 22, '#FFE0D6', () => heart(123, 50, '#F08A92')); sofaSet(['#F5A9C2', '#F9BBD0', '#EC97B4', '#E48BAA']); },
        tvCorner,
        () => pantry(lvl),
        () => { windowAt(38, 28, 60, 44, lvl, '#D6E6FF', OFFICE_FIT(lvl)); sofaSet(['#9FBFEA', '#B7D0F2', '#8AAEDF', '#7A9DD0']); },
        gameCorner,
        () => { frame(20, 34, 40, 30, '#FFF1C0', () => star(40, 48, 2, '#F0B44C')); plant(18, 88, 2); plant(48, 88); shelf(82); },
      ];
      const w = [135, 153, 144, 146, 150, 150];
      for (let x = 0, k = 0; x < RW - 60 && k < corners.length; x += w[k], k++) at(k === 1 ? 0 : x, corners[k]); // góc TV vẽ sẵn ở nửa phải của ô đầu
    },
  };

  G.Rooms = {
    W: 288, H: 192,
    /* Cấp trụ sở quyết định trần và cửa sổ */
    level() { try { return (G.state && G.office && G.office().level) || 1; } catch (e) { return 1; } },
    /* rl: cấp thiết bị phòng tập · wide: bề ngang riêng (phòng nghỉ trên mặt cắt tòa nhà) */
    draw(canvas, key, lvl, rl, wide) {
      lvl = lvl || G.Rooms.level();
      rl = rl || (G.Facility ? G.Facility.level(key) : 1);
      const big = key === 'lounge' && !wide; // phòng nghỉ rộng hơn nên lùi góc nhìn ra xa
      RW = wide || (big ? 432 : 288); RH = big ? 242 : 192; YT = big ? -46 : 0;
      canvas.width = RW; canvas.height = RH - YT;
      ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      const img = G.Aseprite && G.Aseprite.roomImage(key);
      if (img) { ctx.drawImage(img, 0, 0, RW, RH - YT); return; }
      ctx.save(); ctx.translate(0, -YT);
      (ROOM_DRAW[key] || ROOM_DRAW.ceo)(lvl, rl);
      ctx.restore();
    },
    /* Vị trí đứng (tính theo %) cho tối đa 6 nhân vật */
    SLOTS: [
      { x: 34, y: 92 }, { x: 64, y: 93 }, { x: 50, y: 99 }, { x: 20, y: 99 }, { x: 80, y: 99 }, { x: 88, y: 92 },
    ],
    /* Phòng nghỉ: 3 hàng so le, đủ 15 người */
    LOUNGE_SLOTS: Array.from({ length: 15 }, (_, i) => { const k = [7, 12, 2, 6, 13, 8, 11, 3, 5, 10, 14, 1, 9, 4, 0][i]; return { x: 10 + (k % 5) * 19 + (Math.floor(k / 5) % 2) * 5, y: 77 + Math.floor(k / 5) * 11 }; }),
  };
})();
