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
      if (t.marble) { // đá hoa cương
        for (let y = FY, j = 0; y < RH; y += 13, j++) for (let x = (j % 2) * -18; x < RW; x += 36) { r(x, y, 36, 13, (x / 18 + j) % 4 ? tone(fl, 0.25) : tone(fl, -0.06)); r(x, y, 36, 1, '#FFFFFF'); r(x, y, 1, 13, tone(fl, -0.14)); line(x + 6, y + 3, x + 18, y + 8, tone(fl, -0.09)); }
        r(0, FY - 5, RW, 1, '#F0C24E');
      } else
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
    if (lvl <= 2) basement(wall, lvl > 1); else if (raw) bareCeiling(); else ceiling(wall, lvl);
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
  function basement(wall, dry) {
    if (dry) { // cấp 2: đã sơn trần, bọc ống, thay đèn tuýp
      r(0, 0, RW, 7, '#EDE8E0'); r(0, 7, RW, 1, '#B9B0A8'); r(0, 9, RW, 5, '#D6DEE6'); r(0, 9, RW, 1, '#FFFFFF'); r(0, 13, RW, 1, '#9FACBA'); r(0, 14, RW, 1, 'rgba(70,40,60,.12)');
      for (let x = 34; x < RW; x += 70) box(x, 7, 6, 9, '#B4C0CC', { rad: 2, d: 1 });
      for (let x = 60; x < RW; x += 150) { r(x + 8, 14, 1, 5, '#8E96AE'); r(x + 50, 14, 1, 5, '#8E96AE'); box(x, 19, 58, 5, '#FFFFFF', { rad: 1, d: 1 }); glow(x + 29, 24, 22, '255,248,220'); }
      return;
    }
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
    if (lvl <= 2) { y = 22; h = 24; }
    box(x, y, w, h, '#FFFDF8', { rad: 3, line: '#B59C96' });
    const X = x + 3, Yy = y + 3, w2 = w - 6, h2 = h - 6;
    fade(X, Yy, w2, h2, ['#BFE2FA', '#D3ECFC', '#E8F6FE']);
    ctx.save(); ctx.beginPath(); ctx.rect(X, Yy, w2, h2); ctx.clip();
    blob(X + w2 * 0.28, Yy + 6, 6, 2, '#FFFFFF'); blob(X + w2 * 0.28 + 5, Yy + 5, 4, 2, '#FFFFFF');
    if (lvl <= 2) { blob(X + 9, Yy + h2, 13, 5, '#A9DBA2'); blob(X + w2 - 8, Yy + h2, 15, 6, '#93CF95'); for (let k = X + 3; k < X + w2; k += 7) { px(k, Yy + h2 - 6, k % 2 ? '#F7A3C2' : '#FFE48A'); } }
    else {
      [[2, 0.42, '#C9D3EE'], [12, 0.6, '#B8C5E8'], [23, 0.36, '#C9D3EE'], [33, 0.52, '#AEBDE4'], [44, 0.4, '#C2CDEC'], [54, 0.62, '#B8C5E8']].forEach(([dx, k, c]) => { const bh = Math.round(h2 * k * (lvl >= 4 ? 0.7 : 1)); shape(X + dx, Yy + h2 - bh, 9, bh + 3, 2, c); for (let q = Yy + h2 - bh + 3; q < Yy + h2 - 1; q += 4) { px(X + dx + 2, q, '#FFF3C4'); px(X + dx + 6, q, '#FFF3C4'); } });
      blob(X + w2 / 2, Yy + h2 + 2, w2 / 2, 5, '#A9DBA2');
    }
    ctx.restore();
    r(x + w / 2 - 1, y + 2, 2, h - 4, '#FFFDF8'); r(x + w / 2 + 1, y + 3, 1, h - 6, 'rgba(120,100,120,.2)');
    if (lvl > 2) { r(x + 2, y + h * 0.42, w - 4, 2, '#FFFDF8'); }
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
  function sofaSet(c) {
    // sofa phồng
    shadow(74, 134, 60, 4);
    box(22, 78, 104, 36, c[0], { rad: 11, d: 3 }); r(73, 84, 2, 26, c[3]); shape(32, 82, 36, 3, 2, tone(c[0], 0.5)); shape(80, 82, 36, 3, 2, tone(c[0], 0.5));
    box(26, 104, 48, 18, c[1], { rad: 6, d: 3 }); box(74, 104, 48, 18, c[1], { rad: 6, d: 3 });
    box(14, 94, 20, 34, c[2], { rad: 8, d: 3 }); box(114, 94, 20, 34, c[2], { rad: 8, d: 3 }); box(24, 118, 100, 11, c[3], { rad: 4 }); r(26, 129, 6, 5, '#A8744E'); r(116, 129, 6, 5, '#A8744E');
    box(37, 90, 20, 19, '#FFE48A', { rad: 5 }); star(47, 99, 1, '#FFFFFF'); box(90, 90, 20, 19, '#A9D6FF', { rad: 5 }); heart(98, 98, '#FFFFFF');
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

  /* ================= PHÒNG CEO & PHÒNG NGHỈ: mỗi cấp trụ sở một diện mạo ================= */
  const CEO_T = [null,
    { wall: '#FFF1CE', panel: '#F6E2BC', floor: '#D8AC82' }, { wall: '#ECE9D6', panel: '#C6D6C2', floor: '#C4A48A' },
    { wall: '#FFF1CE', panel: '#F3DDB2', floor: '#D8AC82' }, { wall: '#FFE9DC', panel: '#F6CDBB', floor: '#D3A27C' },
    { wall: '#E6F3E6', panel: '#BCDCC4', floor: '#CF9F78' }, { wall: '#E6F0FA', panel: '#C3D8EC', floor: '#D9C3A8' },
    { wall: '#F0E8FC', panel: '#D3C3EE', floor: '#C69A7C' }, { wall: '#FFE6EC', panel: '#EFB4C5', floor: '#BD8A6E' },
    { wall: '#DCEAE6', panel: '#86B8AE', floor: '#A8745A' }, { wall: '#FFF6DC', panel: '#EDD08E', floor: '#EFE6DC', marble: true }];
  const LOUNGE_T = [null,
    { wall: '#E1F5E9', panel: '#C9EBD6', floor: '#D3AE84' }, { wall: '#EDE8D8', panel: '#D8CBB2', floor: '#C4A48A' },
    { wall: '#E9F4E4', panel: '#CBE4C2', floor: '#D3AE84' }, { wall: '#E1F5E9', panel: '#BFE6CF', floor: '#D3AE84' },
    { wall: '#FFF0DC', panel: '#FAD3AC', floor: '#CDA07A' }, { wall: '#E4F1FB', panel: '#BCD9EF', floor: '#D9C3A8' },
    { wall: '#F3E8FB', panel: '#D9C2EE', floor: '#C69A7C' }, { wall: '#FFE4EE', panel: '#F2B2CB', floor: '#B98BB0' },
    { wall: '#DDF0EE', panel: '#93CDC4', floor: '#B98468' }, { wall: '#FFF5DC', panel: '#EFD294', floor: '#EFE6DC', marble: true }];
  /* Độ hoàn thiện: cấp 1 xi măng loang lổ · 2–3 sơn mới, sàn gỗ · từ 4 giấy dán tường */
  const OFFICE_FIT = (lvl) => (lvl <= 1 ? 2 : lvl <= 3 ? 5 : 10);

  /* Cửa kính lớn nhìn ra thành phố */
  function bigWindow(x, y, w, h, gold) {
    const ln = gold ? '#C79A3E' : '#8E96AE', fr = gold ? '#F6DE9C' : '#F4F7FC';
    box(x, y, w, h, fr, { rad: 3, line: ln }); const X = x + 3, Y = y + 3, w2 = w - 6, h2 = h - 6;
    fade(X, Y, w2, h2, gold ? ['#FFC9A8', '#FFD9B8', '#FFE9CC', '#FFF4DE'] : ['#A9D4F7', '#BFE0FA', '#D8EDFC', '#EFF8FE']);
    ctx.save(); ctx.beginPath(); ctx.rect(X, Y, w2, h2); ctx.clip();
    if (gold) { blob(X + w2 * 0.76, Y + 16, 10, 10, '#FFF3C4'); blob(X + w2 * 0.76, Y + 16, 7, 7, '#FFE08A'); }
    blob(X + w2 * 0.22, Y + 10, 9, 3, '#FFFFFF'); blob(X + w2 * 0.22 + 8, Y + 8, 7, 3, '#FFFFFF');
    const far = gold ? '#E7B9A6' : '#B5CBEA', near = gold ? ['#C98F92', '#B87F8C', '#D9A29A'] : ['#8FA9D8', '#A3B9E2', '#7F9BCF'];
    for (let i = 0, q = X - 3; q < X + w2; i++, q += 11) { const bh = 14 + (i * 7 % 5) * 4; r(q, Y + h2 - bh - 8, 10, bh + 8, far); }
    for (let i = 0, q = X - 6; q < X + w2; i++, q += 15) { const bh = 12 + (i * 5 % 4) * 7; const c = near[i % 3]; shape(q, Y + h2 - bh, 13, bh + 3, 1, c); for (let yy = Y + h2 - bh + 3; yy < Y + h2 - 1; yy += 4) for (let k = 0; k < 3; k++) if ((i + k + yy) % 3) px(q + 3 + k * 3, yy, '#FFF1B8'); if (i % 4 === 1) r(q + 6, Y + h2 - bh - 6, 1, 6, c); }
    ctx.restore();
    const n = Math.max(2, Math.round(w / 38)); for (let i = 1; i < n; i++) { r(x + (w * i) / n - 1, y + 2, 2, h - 4, fr); r(x + (w * i) / n + 1, y + 3, 1, h - 6, 'rgba(90,90,120,.2)'); }
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.moveTo(X + w2 * 0.35, Y); ctx.lineTo(X + w2 * 0.5, Y); ctx.lineTo(X + w2 * 0.3, Y + h2); ctx.lineTo(X + w2 * 0.15, Y + h2); ctx.fill();
  }
  function drapes(x, y, w, h, c) { [[x - 5, 1], [x + w - 7, -1]].forEach(([q]) => { for (let i = 0; i < 3; i++) box(q + i * 4, y - 2, 5, h + 8 + (i % 2) * 2, i % 2 ? c : tone(c, -0.08), { rad: 1, d: 1 }); r(q, y + h * 0.62, 13, 2, '#F0C860'); }); box(x - 9, y - 6, w + 18, 4, '#C99A5A', { rad: 2, d: 1 }); }
  /* Đèn chùm pha lê */
  function chandelier(cx, y, k = 1) {
    glow(cx, y + 16, 46 * k, '255,226,150'); r(cx, 0, 1, y, '#C79A3E'); box(cx - 3, y - 2, 7, 5, '#F0C860', { rad: 2, d: 1 });
    [[-24, 10], [-13, 13], [0, 15], [13, 13], [24, 10]].forEach(([dx, dy]) => { line(cx, y + 3, cx + dx * k, y + dy, '#D9A83E'); r(cx + dx * k - 1, y + dy - 6, 3, 5, '#FFF6D8'); px(cx + dx * k, y + dy - 7, '#FFD76A'); blob(cx + dx * k, y + dy, 3, 1, '#F0C860'); r(cx + dx * k, y + dy + 2, 1, 3, '#CBE6F7'); px(cx + dx * k, y + dy + 5, '#FFFFFF'); });
    blob(cx, y + 19, 5, 4, '#CBE6F7'); blob(cx, y + 18, 3, 2, '#F4FBFF');
  }
  function lampStand(x) { shadow(x, 135, 12); glow(x, 66, 28); r(x - 1, 72, 3, 60, '#C98F66'); box(x - 9, 131, 19, 5, '#C98F66', { rad: 2, d: 1 }); for (let i = 0; i < 17; i++) { const w = 13 + Math.round(i * 0.7); r(x - w / 2 - 1, 56 + i, w + 3, 1, '#D9A87C'); r(x - w / 2, 56 + i, w + 1, 1, i < 2 ? '#FFFFFF' : '#FFF1C0'); } }
  function goldDisc(x, y) { frame(x, y, 26, 26, '#FFF8E6'); blob(x + 13, y + 13, 8, 8, '#C79A3E'); blob(x + 13, y + 13, 7, 7, '#FFD35C'); blob(x + 11, y + 11, 3, 2, '#FFF0B4'); blob(x + 13, y + 13, 2, 2, '#A9782E'); }
  function cup(x, y, k = 1) { const c = '#FFD35C'; box(x, y, 9 * k, 8 * k, c, { rad: 2, d: 1 }); r(x - 2, y + 1, 2, 4, '#D9A23C'); r(x + 9 * k, y + 1, 2, 4, '#D9A23C'); r(x + 4 * k - 1, y + 8 * k, 3, 3, '#D9A23C'); r(x + 1, y + 8 * k + 3, 9 * k - 2, 2, '#8A5A48'); }
  /* Tủ kính trưng cúp */
  function trophyCase(x, y, w, h, wood = '#8B6A8E') {
    shadow(x + w / 2, FY + 6, w / 2 + 4); box(x, y, w, h, wood, { rad: 4, d: 3 }); const n = 3, sh = (h - 14) / n;
    for (let j = 0; j < n; j++) { const yy = y + 5 + j * sh; shape(x + 4, yy, w - 8, sh - 4, 2, '#FFF3D6'); glow(x + w / 2, yy + 5, 12); r(x + 4, yy + sh - 5, w - 8, 2, tone(wood, 0.35)); for (let i = 0; i * 17 + 14 < w - 6; i++) (i + j) % 3 === 2 ? star(x + 13 + i * 17, yy + sh - 13, 1, '#A993D8') : cup(x + 8 + i * 17, yy + sh - 18); }
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.moveTo(x + 8, y + 5); ctx.lineTo(x + 18, y + 5); ctx.lineTo(x + 10, y + h - 12); ctx.lineTo(x + 4, y + h - 12); ctx.fill();
  }
  function aquarium(x, y, w, h) {
    shadow(x + w / 2, FY + 8, w / 2 + 3); box(x, y + h, w, FY + 7 - y - h, '#8A5A48', { rad: 3, d: 3 }); r(x + w / 2, y + h + 5, 1, FY - y - h - 4, '#6B4436');
    box(x, y, w, h, '#5F86BF', { rad: 3 }); fade(x + 3, y + 4, w - 6, h - 8, ['#BFEAF7', '#9ADBF0', '#7CC6E6', '#69B3DB']); r(x + 3, y + h - 9, w - 6, 5, '#F2DDA8');
    for (let i = 0; i * 17 + 10 < w; i++) { const q = x + 9 + i * 17; for (let k = 0; k < 11; k++) px(q + Math.round(Math.sin(k * 0.8) * 1.5), y + h - 9 - k, i % 2 ? '#5DB87E' : '#F08AA8'); }
    [[0.3, 0.35, '#FFB36A'], [0.62, 0.5, '#F0808C'], [0.78, 0.28, '#FFE48A'], [0.45, 0.6, '#A993D8']].forEach(([a, b, c]) => { const fx = x + w * a, fy = y + h * b; blob(fx, fy, 4, 2, c); r(fx - 6, fy - 2, 2, 5, c); px(fx + 2, fy - 1, '#3E3038'); }); [[0.2, 0.3], [0.21, 0.2], [0.7, 0.2]].forEach(([a, b]) => px(x + w * a, y + h * b, '#FFFFFF'));
    r(x + 5, y + 5, 1, h - 16, 'rgba(255,255,255,.7)');
  }

  /* ----- Phòng CEO ----- */
  const CHAIR = [null, null, '#9FB3A4', '#9FBFEA', '#A993D8', '#A993D8', '#5F6F96', '#5F6F96', '#D9566E', '#8F5A44', '#F0C24E'];
  function bossChair(lvl) {
    if (lvl <= 1) { box(140, 74, 26, 22, '#E98A8A', { rad: 4 }); [146, 152, 158].forEach((x) => r(x, 78, 2, 12, '#C96A72')); return; } // ghế nhựa đỏ
    const c = CHAIR[lvl], top = lvl >= 9 ? 52 : lvl >= 6 ? 58 : 66;
    box(136, top, 34, 112 - top, c, { rad: 9, d: 3 }); shape(141, top + 6, 24, 26, 6, tone(c, 0.2)); [[148, 14], [157, 14], [148, 24], [157, 24]].forEach(([x, y]) => px(x, top + y, tone(c, -0.3)));
    if (lvl >= 9) { box(132, top - 3, 42, 6, '#F6D36A', { rad: 3, d: 1 }); star(153, top - 6, 2, '#F6D36A'); }
  }
  function bossDesk(lvl) {
    shadow(152, 140, 58, 4);
    if (lvl <= 1) { // tấm ván kê trên hai thùng gỗ
      crate(104, 112); crate(172, 112); r(112, 101, 14, 11, '#A79F9D'); r(180, 101, 14, 11, '#A79F9D'); box(96, 102, 112, 7, '#C09070', { rad: 1, d: 2 }); r(110, 104, 40, 1, '#A8744E'); r(160, 105, 32, 1, '#A8744E');
    } else {
      const S = lvl === 2 ? ['#D9B690', '#EACBA6'] : lvl === 3 ? ['#D2A06E', '#E8BE92'] : lvl <= 5 ? ['#C98F66', '#E3B188'] : lvl <= 7 ? ['#E9EDF5', '#FFFFFF'] : lvl === 8 ? ['#B8788A', '#E6AFBE'] : lvl === 9 ? ['#7A4A3C', '#A46A50'] : ['#FFF6E2', '#FFFFFF'];
      if (lvl <= 3) { [106, 188].forEach((x) => { box(x, 106, 8, 33, S[0], { rad: 1, d: 2 }); }); if (lvl === 3) { box(160, 106, 32, 24, S[0], { rad: 2 }); r(163, 117, 26, 1, tone(S[0], -0.3)); r(174, 111, 5, 2, '#FFD98A'); r(174, 122, 5, 2, '#FFD98A'); } }
      else { box(104, 106, 96, 34, S[0], { rad: 4, d: 3 }); const a = tone(S[0], -0.15), b = tone(S[0], 0.12); [[110, 38], [156, 38]].forEach(([x, w]) => { shape(x, 112, w, 21, 3, a); shape(x + 1, 113, w - 2, 19, 2, b); }); blob(129, 122, 2, 1, '#FFD98A'); blob(175, 122, 2, 1, '#FFD98A'); }
      if (lvl >= 9) { r(105, 108, 94, 2, '#F0C24E'); r(105, 136, 94, 2, '#F0C24E'); star(152, 122, 2, '#F0C24E'); }
      box(98, 98, 108, 11, S[1], { rad: lvl <= 3 ? 2 : 4, d: 3 });
    }
    // máy tính: cũ → laptop → hai màn hình
    if (lvl <= 1) { box(136, 78, 32, 23, '#D8D0C2', { rad: 2 }); shape(140, 81, 24, 15, 1, '#7FA08E'); r(142, 84, 12, 1, '#CDE8D2'); r(142, 87, 8, 1, '#CDE8D2'); r(146, 100, 12, 2, '#B9B0A2'); }
    else if (lvl >= 7) { [[118, '#D6ECFF'], [154, '#FFE1EC']].forEach(([x, c], i) => { box(x, 74, 34, 23, '#5E5A70', { rad: 3 }); shape(x + 3, 77, 28, 16, 1, c); if (i) star(x + 17, 85, 2, '#F0808C'); else [4, 8, 6, 11, 9].forEach((h, k) => r(x + 6 + k * 5, 91 - h, 3, h, '#7DB7E8')); r(x + 14, 97, 6, 2, '#5E5A70'); }); }
    else { box(134, 78, 38, 24, '#8B849C', { rad: 4 }); shape(137, 81, 32, 17, 2, '#D6ECFF'); star(153, 89, 2, '#FFFFFF'); r(139, 82, 8, 1, '#FFFFFF'); box(130, 100, 46, 4, '#B9B2C6', { rad: 2, d: 1 }); }
    if (lvl <= 1) { box(176, 91, 9, 11, '#F4F0E8', { rad: 1, d: 1 }); r(178, 88, 5, 3, '#F0808C'); r(106, 98, 18, 4, '#FFFDF8'); r(108, 95, 15, 3, '#EDE3C8'); return; } // mì ly và xấp hồ sơ
    mug(190, 88, lvl >= 9 ? '#FFE9A8' : '#FFFFFF'); box(102, 91, 14, 7, '#FFFDF8', { rad: 1, d: 1 }); r(104, 94, 9, 1, '#D8C6C8');
    if (lvl >= 5 && lvl <= 6) { r(180, 84, 2, 14, '#6F8F7C'); box(174, 78, 14, 7, '#7FBF9A', { rad: 3, d: 1 }); glow(181, 88, 10); }
  }
  const BOOK = ['#F08A92', '#8FB4E4', '#FFD98A', '#96D2AE', '#C5B2F2', '#FFBFA8'];
  function bookcase(x, w, wood) {
    shadow(x + w / 2, FY + 5, w / 2 + 3); box(x, 40, w, 90, wood, { rad: 5, d: 3 });
    [47, 68, 89, 109].forEach((y, j) => {
      shape(x + 5, y, w - 10, 17, 2, tone(wood, -0.35)); r(x + 5, y + 16, w - 10, 2, tone(wood, 0.35));
      if (j === 3) { for (let q = x + 7; q + 15 < x + w - 4; q += 18) box(q, 113, 15, 12, ['#FFD6DE', '#C4E3FF', '#FFE9A8', '#CDEBD6'][(q - x) / 18 | 0], { rad: 2 }); return; }
      let q = x + 6; for (let i = 0; i < 30; i++) { const bw = 3 + ((i * 5 + j * 3) % 3), h = 11 + ((i * 7 + j * 2) % 4); if (q + bw > x + w - (j === 1 ? 19 : 6)) break; const c = BOOK[(i + j * 2) % 6]; shape(q, y + 16 - h, bw, h, 1, c); r(q, y + 18 - h, bw, 1, tone(c, 0.5)); q += bw + (i % 4 === 3 ? 2 : 0); }
      if (j === 1) cup(x + w - 17, y + 3);
    });
    blob(x + 18, 36, 7, 5, '#6BBD88'); blob(x + 14, 34, 4, 3, '#8ED6A2'); blob(x + 23, 38, 4, 3, '#8ED6A2'); box(x + 12, 38, 13, 6, '#FFFFFF', { rad: 2, d: 1 });
  }
  /* Kệ sắt lắp ráp của tầng hầm sửa sang */
  function rack(x) { shadow(x + 24, FY + 5, 27); [x, x + 45].forEach((q) => { r(q, 52, 3, 78, '#8E96AE'); r(q, 52, 1, 78, '#C3CADB'); }); [64, 86, 108, 128].forEach((y) => { r(x, y, 48, 3, '#A9B0C4'); r(x, y + 2, 48, 1, '#7F869C'); }); box(x + 5, 51, 18, 13, '#D9B088', { rad: 1, d: 1 }); r(x + 13, 52, 2, 11, '#EDE3B8'); [[28, '#F08A92'], [33, '#8FB4E4'], [38, '#FFD98A']].forEach(([q, c]) => box(x + q, 53, 5, 11, c, { rad: 1, d: 1 })); [5, 11, 17, 23].forEach((q, i) => box(x + q, 73 - (i % 2), 6, 13 + (i % 2), BOOK[i], { rad: 1, d: 1 })); mug(x + 33, 76); box(x + 5, 94, 38, 14, '#8FA9B8', { rad: 2 }); r(x + 20, 99, 8, 2, '#DCE6EC'); box(x + 8, 116, 30, 12, '#D9B088', { rad: 1 }); }
  function drawCeo(lvl) {
    shell(CEO_T[lvl], lvl, OFFICE_FIT(lvl));
    // 1) cửa sổ
    if (lvl <= 2) windowAt(202, 30, 62, 52, lvl, '#FFD0BE', OFFICE_FIT(lvl));
    else if (lvl <= 4) windowAt(202, 30, 62, 52, lvl, lvl === 3 ? '#CDE6C6' : '#FFD0BE');
    else if (lvl === 5) windowAt(192, 24, 82, 62, lvl, '#BCE0C8');
    else if (lvl <= 7) bigWindow(182, 20, 98, 70);
    else if (lvl === 8) { bigWindow(184, 20, 94, 70); drapes(184, 20, 94, 70, '#F08FA8'); }
    else if (lvl === 9) { bigWindow(182, 18, 98, 74); drapes(182, 18, 98, 74, '#4F9C8E'); }
    else { bigWindow(76, 16, 206, 78, true); drapes(76, 16, 206, 78, '#E8A93C'); }
    // 2) mảng tường bên trái
    if (lvl <= 1) { puddle(40, 176); crate(18, 126); crate(48, 130); box(24, 92, 20, 22, '#D9B088', { rad: 1 }); r(33, 93, 2, 20, '#EDE3B8'); }
    else if (lvl === 2) rack(20);
    else if (lvl <= 4) bookcase(22, 48, lvl === 3 ? '#D2A878' : '#C08C64');
    else if (lvl <= 6) bookcase(12, 70, lvl === 5 ? '#B98A66' : '#C9B8A6');
    else trophyCase(12, 34, lvl === 10 ? 52 : 68, 96, lvl === 7 ? '#8E7CC4' : lvl === 8 ? '#C9748E' : lvl === 9 ? '#7A4A3C' : '#D9A83E');
    // 3) giữa tường
    if (lvl <= 1) { box(84, 34, 38, 46, '#FFF1C8', { rad: 0, d: 0 }); star(103, 52, 2, '#F0808C'); r(91, 66, 24, 2, '#B98962'); r(95, 71, 16, 1, '#B98962'); [[80, 32], [116, 32], [80, 76], [116, 76]].forEach(([x, y]) => r(x, y, 10, 4, '#EDE3B8')); }
    else if (lvl === 2) { box(86, 36, 32, 38, '#FFF1C8', { rad: 0, d: 0 }); star(102, 52, 2, '#F0808C'); r(93, 64, 18, 2, '#B98962'); wallClock(148, 46); }
    else if (lvl === 3) { frame(88, 36, 36, 30, '#FFE0D6', () => star(106, 51, 2, '#F0B44C')); wallClock(150, 48); }
    else if (lvl === 4) { frame(84, 28, 36, 30, '#FFE0D6', () => star(102, 43, 2, '#F0B44C')); frame(84, 64, 24, 20, '#DDF0FC', () => heart(94, 72, '#F08A92')); wallClock(150, 44); }
    else if (lvl === 5) { frame(94, 26, 38, 32, '#FFE9C4', () => { star(113, 42, 2, '#F0B44C'); }); frame(94, 64, 38, 20, '#FFFDF6', () => { r(102, 70, 22, 1, '#8FB4E4'); r(105, 74, 16, 1, '#C9B9C0'); blob(121, 77, 2, 2, '#F0808C'); }); wallClock(158, 42); }
    else if (lvl === 6) { box(94, 26, 74, 42, '#5E5A70', { rad: 3 }); fade(97, 29, 68, 35, ['#2F3A5C', '#3A4870']); [[102, 56], [114, 49], [126, 52], [138, 42], [156, 34]].forEach((q, i, A) => { if (i) line(...A[i - 1], ...q, '#7ED6A5', 2); blob(q[0], q[1], 2, 2, '#FFE48A'); }); }
    else if (lvl === 7) { goldDisc(92, 26); goldDisc(121, 34); goldDisc(150, 26); }
    else if (lvl === 8) { glow(134, 46, 34, '255,150,190'); star(134, 42, 2, '#FF7FA6'); box(94, 28, 80, 38, '#FFF6FA', { rad: 5, line: '#FF8FB4' }); [[110, 0], [134, 1], [158, 0]].forEach(([x, k]) => star(x, k ? 44 : 49, 2, k ? '#FF6F9C' : '#FFB3CB')); r(104, 58, 60, 2, '#FF8FB4'); }
    else if (lvl === 9) { frame(94, 24, 76, 46, '#CFE6E0', () => { blob(116, 58, 20, 9, '#7FB8A6'); blob(148, 60, 22, 11, '#5F9C8C'); blob(150, 36, 5, 5, '#FFD98A'); r(99, 60, 66, 5, '#A9D6E8'); }); [84, 174].forEach((x) => { glow(x + 2, 40, 14); box(x, 38, 5, 9, '#F6DE9C', { rad: 2, d: 1 }); }); }
    // 4) thảm, ghế, bàn
    if (lvl >= 2) rug(152, 160, lvl === 2 ? 60 : lvl >= 8 ? 96 : 78, lvl === 2 ? 11 : lvl >= 8 ? 18 : 15, [null, null, ['#C9BFA8', '#DDD5C0'], ['#CDE3C4', '#E9F4E2', '#D8EBCF'], ['#F3B9BE', '#FFE3DC', '#F9CDCB'], ['#9CCDAA', '#DDF0E0', '#BCE0C6'], ['#A9C6E8', '#E6F0FA', '#C6DBF2'], ['#B9A2E4', '#EFE6FC', '#D3C3F2'], ['#D9566E', '#F6B8C6', '#E88A9E'], ['#3F7F74', '#D9B65A', '#5F9C8C'], ['#C23F54', '#F0C24E', '#D9566E']][lvl]);
    bossChair(lvl); bossDesk(lvl);
    // 5) góc phải
    if (lvl <= 1) { shadow(262, 152, 14); box(250, 132, 24, 20, '#8FB4D8', { rad: 3 }); r(250, 136, 24, 2, '#6F93B8'); blob(262, 134, 9, 2, '#CFE6F4'); r(262, 60, 1, 4, '#9CC4DC'); r(262, 90, 1, 4, '#9CC4DC'); }
    else if (lvl === 2) { shadow(262, 142, 15); r(260, 100, 4, 38, '#8E96AE'); box(250, 136, 24, 6, '#A9B0C4', { rad: 2, d: 1 }); blob(262, 88, 16, 16, '#7F869C'); blob(262, 88, 14, 14, '#EAF0F6'); for (let a = 0; a < 3; a++) { const t = a * 2.09; blob(262 + Math.cos(t) * 7, 88 + Math.sin(t) * 7, 5, 4, '#9ADBB2'); } blob(262, 88, 3, 3, '#7F869C'); }
    else plant(256, 92, 2);
    if (lvl >= 6) { plant(228, 90); if (lvl === 10) { shadow(80, 142, 13); box(70, 116, 20, 24, '#FFFFFF', { rad: 2 }); r(68, 113, 24, 4, '#F0C24E'); star(80, 102, 2, '#F0C24E'); r(79, 106, 3, 7, '#D9A23C'); } }
    if (lvl === 5) fairy(14);
    if (lvl >= 9) chandelier(152, 4, lvl === 10 ? 1 : 0.85);
  }

  /* ----- Phòng nghỉ: ghép từ các góc, mỗi góc vẽ trong ô rộng khoảng 144 ----- */
  const C = {
    // cấp 1: nệm cũ trên pallet, ti vi bóng đèn, thùng mì
    pallet() { frame(94, 34, 28, 24, '#FFE0D6', () => heart(106, 45, '#F08A92')); shadow(72, 134, 58, 4); for (let i = 0; i < 6; i++) box(16 + i * 19, 122, 17, 10, '#B98962', { rad: 1 }); r(14, 119, 116, 4, '#C99A72'); box(18, 104, 108, 16, '#C6D3E8', { rad: 5, d: 3 }); for (let x = 28; x < 120; x += 12) r(x, 106, 3, 11, '#AFC0DC'); box(22, 95, 26, 12, '#F4EEE2', { rad: 5 }); box(82, 100, 40, 18, '#E9B08A', { rad: 4 }); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) r(84 + i * 9, 102 + j * 7, 9, 7, '#D98F78'); },
    crt() { crate(34, 114); crate(64, 114); box(32, 70, 62, 44, '#8F7A6C', { rad: 5, d: 3 }); box(38, 75, 40, 32, '#5E5262', { rad: 6 }); fade(41, 78, 34, 26, ['#A9C6CF', '#C3D8DC']); for (let y = 79; y < 104; y += 3) r(41, y, 34, 1, 'rgba(255,255,255,.25)'); blob(86, 82, 3, 3, '#D9C6A8'); blob(86, 92, 3, 3, '#D9C6A8'); line(62, 69, 48, 48, '#7E736F'); line(62, 69, 78, 46, '#7E736F'); shadow(122, 134, 16); box(108, 100, 28, 32, '#7FA6CC', { rad: 3 }); box(106, 94, 32, 9, '#F4F8FC', { rad: 3 }); r(118, 91, 8, 3, '#7FA6CC'); },
    noodles() { shadow(62, 142, 50); crate(24, 116); crate(82, 116); box(14, 106, 104, 7, '#C09070', { rad: 1 }); [[26, '#F08A92'], [42, '#FFD98A'], [58, '#96D2AE']].forEach(([x, c]) => { box(x, 94, 12, 12, '#FFFDF6', { rad: 2, d: 1 }); r(x + 1, 98, 10, 4, c); }); box(80, 90, 26, 16, '#D9B088', { rad: 1 }); r(84, 95, 18, 6, '#F08A92'); [10, 112].forEach((x) => { shadow(x + 9, 150, 11); box(x, 130, 19, 5, '#F0808C', { rad: 2, d: 1 }); r(x + 2, 135, 2, 14, '#C96A72'); r(x + 15, 135, 2, 14, '#C96A72'); }); r(60, 46, 1, 6, '#6A585C'); box(40, 40, 46, 26, '#FFFDF6', { rad: 0, d: 0 }); r(46, 47, 34, 1, '#8FB4E4'); r(46, 52, 28, 1, '#C9B9C0'); r(46, 57, 30, 1, '#C9B9C0'); },
    // tủ lạnh mini, bếp điện (cấp 2)
    miniKitchen() { shadow(66, 136, 56); box(12, 96, 78, 38, '#E3D6C0', { rad: 3, d: 3 }); r(50, 100, 1, 30, '#BFAE94'); r(42, 112, 5, 2, '#A9977E'); r(54, 112, 5, 2, '#A9977E'); box(8, 90, 86, 8, '#F6EEDD', { rad: 2 }); box(18, 82, 22, 8, '#5E5A70', { rad: 1 }); box(22, 72, 15, 11, '#C9D3DE', { rad: 3 }); r(36, 75, 6, 2, '#8E96AE'); r(27, 67, 1, 4, '#FFFFFF'); r(31, 65, 1, 5, '#FFFFFF'); mug(54, 80, '#FFD98A'); mug(70, 80, '#A9D6FF'); shadow(114, 136, 17); box(98, 82, 32, 52, '#F4FAFF', { rad: 4, d: 3 }); r(99, 100, 30, 1, '#B9C9DC'); box(122, 87, 3, 9, '#B9C9DC', { rad: 1, d: 0 }); box(122, 106, 3, 14, '#B9C9DC', { rad: 1, d: 0 }); heart(106, 88, '#F08A92'); box(14, 46, 66, 5, '#D9B690', { rad: 1, d: 1 }); [18, 30, 42, 56].forEach((x, i) => box(x, 36, 9, 10, ['#F7A3C2', '#A9D6FF', '#FFD98A', '#B6E8C8'][i], { rad: 2, d: 1 })); },
    tv(size) { return () => { lampStand(14); const w = size; shadow(82, 134, 48); box(32, 104, 100, 28, size > 80 ? '#F4F7FC' : '#D9A47A', { rad: 4, d: 3 }); [38, 71, 104].forEach((x) => { shape(x, 110, 22, 14, 2, size > 80 ? '#DCE4F0' : '#B87F58'); }); r(76, 113, 3, 10, '#F08A92'); r(80, 111, 3, 12, '#8FB4E4'); r(84, 114, 3, 9, '#FFD98A'); const h = Math.round(w * 0.6), x = 82 - w / 2, y = 97 - h; box(x, y, w, h, '#6B6480', { rad: 4 }); fade(x + 3, y + 3, w - 6, h - 8, ['#A9CFF6', '#BFDDFA', '#FFD9DE']); blob(82, y + h - 8, w * 0.3, 4, '#F7A3C2'); star(82, y + h / 2 - 2, 2, '#FFFFFF'); box(72, 97, 20, 6, '#6B6480', { rad: 2, d: 1 }); }; },
    // quầy cà phê
    cafe(gold) { return () => { const a = gold ? '#FFF6E2' : '#B98A66', b = gold ? '#F0C24E' : '#FFF6E8'; box(10, 34, 122, 5, tone(a, -0.12), { rad: 1, d: 1 }); [16, 28, 40, 54, 68, 82, 96, 110].forEach((x, i) => box(x, 34 - 9 - (i % 3) * 2, 8, 9 + (i % 3) * 2, ['#F7A3C2', '#FFFFFF', '#A9D6FF', '#FFD98A', '#B6E8C8'][i % 5], { rad: 2, d: 1 })); box(16, 46, 46, 26, '#4E5A54', { rad: 2, line: '#8A6A50' }); [[21, 52, 22], [21, 57, 30], [21, 62, 18]].forEach(([x, y, w]) => r(x, y, w, 1, '#E8F0E4')); star(54, 53, 1, '#FFE48A');
      shadow(72, 138, 62); box(8, 94, 128, 42, a, { rad: 4, d: 3 }); for (let x = 16; x < 126; x += 18) { shape(x, 102, 14, 26, 2, tone(a, -0.12)); shape(x + 1, 103, 12, 24, 1, tone(a, 0.12)); } if (gold) r(9, 97, 126, 2, '#F0C24E'); box(4, 86, 136, 9, b, { rad: 3, d: 3 });
      box(72, 58, 36, 28, gold ? '#F0C24E' : '#D9566E', { rad: 4, d: 3 }); r(76, 62, 28, 5, '#EAF0F6'); shape(78, 71, 24, 13, 2, '#5E5262'); r(86, 72, 2, 4, '#C9C4D6'); r(94, 72, 2, 4, '#C9C4D6'); box(84, 78, 12, 7, '#FFFFFF', { rad: 2, d: 1 }); r(88, 52, 1, 4, '#FFFFFF'); r(94, 50, 1, 6, '#FFFFFF');
      shape(16, 74, 34, 12, 4, 'rgba(210,235,250,.9)'); [[20, '#F08A92'], [30, '#FFD98A'], [40, '#C98F66']].forEach(([x, c]) => { blob(x + 2, 81, 4, 3, c); blob(x + 2, 79, 3, 1, '#FFFFFF'); }); mug(116, 76, '#FFC2D4');
      [28, 66, 104].forEach((x) => { shadow(x + 7, 156, 10); box(x, 128, 16, 6, gold ? '#D9566E' : '#7FBF9A', { rad: 2, d: 1 }); r(x + 7, 134, 2, 19, '#8E96AE'); r(x + 2, 153, 12, 2, '#8E96AE'); }); }; },
    // sân khấu karaoke đèn neon
    karaoke() { glow(72, 56, 58, '255,140,200'); box(18, 26, 108, 60, '#5A4A86', { rad: 6, line: '#FF8FC0' }); fade(23, 31, 98, 50, ['#3F3568', '#5A4A92', '#8E63B0', '#E07FB4']); star(72, 48, 2, '#FFE48A'); [40, 104].forEach((x) => star(x, 42, 1, '#FFFFFF')); r(40, 64, 64, 3, '#FFFFFF'); r(40, 64, 28, 3, '#FFE48A'); r(48, 71, 48, 2, '#D6C8FA'); [[4, 88], [124, 88]].forEach(([x, y]) => { shadow(x + 9, 136, 12); box(x, y, 19, 46, '#6B6480', { rad: 3 }); blob(x + 9, y + 12, 6, 6, '#3F3A54'); blob(x + 9, y + 12, 3, 3, '#A79CBC'); blob(x + 9, y + 31, 7, 7, '#3F3A54'); blob(x + 9, y + 31, 4, 4, '#A79CBC'); }); blob(72, 140, 58, 10, '#8D74C4'); blob(72, 136, 58, 10, '#C7B2F2'); blob(72, 136, 50, 7, '#E2D6FB'); for (let a = 0; a < 18; a++) { const t = a / 18 * Math.PI; blob(72 + Math.cos(t) * 57, 139 + Math.sin(t) * 9, 1, 1, a % 2 ? '#FFE48A' : '#FFA9D6'); } r(72, 98, 2, 36, '#8E96AE'); ball(73, 95, 5, 5, '#6B6480'); r(66, 133, 14, 3, '#6B6480'); },
    fish() { aquarium(12, 46, 118, 52); },
    // đại dương cầm
    piano() { shadow(72, 142, 58, 5); r(26, 108, 6, 34, '#3A3142'); r(110, 108, 6, 34, '#3A3142'); r(66, 112, 6, 28, '#3A3142'); blob(76, 90, 48, 17, '#2F2838'); box(18, 88, 106, 24, '#3F3650', { rad: 5, d: 4 }); ctx.fillStyle = '#4E4462'; ctx.beginPath(); ctx.moveTo(40, 88); ctx.lineTo(122, 88); ctx.lineTo(134, 42); ctx.lineTo(74, 50); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.beginPath(); ctx.moveTo(60, 84); ctx.lineTo(82, 84); ctx.lineTo(104, 50); ctx.lineTo(90, 50); ctx.fill(); r(20, 98, 70, 7, '#FFFFFF'); for (let x = 23; x < 88; x += 5) r(x, 98, 2, 4, '#3A3142'); r(18, 95, 106, 1, '#F0C24E'); shadow(50, 156, 20); box(34, 136, 34, 8, '#C23F54', { rad: 3 }); r(38, 144, 3, 11, '#3A3142'); r(62, 144, 3, 11, '#3A3142'); [[18, 40], [30, 28]].forEach(([x, y]) => { r(x + 5, y, 2, 13, '#F0C24E'); blob(x + 3, y + 13, 4, 3, '#F0C24E'); r(x + 7, y, 4, 3, '#F0C24E'); }); },
    // sofa: kiểu theo cấp
    sofa(cols, wall) { return () => { wall && wall(); sofaSet(cols); }; },
    shelves() { frame(20, 34, 40, 30, '#FFF1C0', () => star(40, 48, 2, '#F0B44C')); plant(18, 88, 2); plant(48, 88); shelf(82); },
  };
  const SOFA = { brown: ['#C9A07E', '#D9B694', '#B98C6A', '#A87A58'], green: ['#A9D3A6', '#C0E2BC', '#94C290', '#82B07E'], pink: ['#F5A9C2', '#F9BBD0', '#EC97B4', '#E48BAA'], blue: ['#9FBFEA', '#B7D0F2', '#8AAEDF', '#7A9DD0'], orange: ['#F6B37E', '#FBC99C', '#EB9F66', '#DB8E54'], navy: ['#7F9BCF', '#9BB3DE', '#6B88BE', '#5C78AE'], violet: ['#B9A2E4', '#CDBBF0', '#A68DD6', '#957BC8'], rose: ['#E8708E', '#F28FA8', '#D95C7C', '#C64C6C'], cream: ['#F2E6D2', '#FBF3E4', '#E4D4BA', '#D2BE9E'], gold: ['#F0C860', '#F8DA86', '#E0B448', '#C89A34'] };
  const winAt = (cloth) => (lvl) => () => windowAt(38, 28, 60, 44, lvl, cloth, OFFICE_FIT(lvl));
  const pane = (gold) => () => bigWindow(4, 20, 136, 56, gold);
  /* Mỗi cấp: ba góc đầu hiện trong phòng, các góc sau chỉ thấy trên bản đồ tòa nhà */
  function loungeCorners(lvl) {
    const w = winAt, F = (c, wall) => C.sofa(SOFA[c], wall);
    const drink = () => pantry(lvl);
    return [null,
      [C.pallet, C.crt, C.noodles],
      [F('brown', w('#E6D8C0')(lvl)), C.tv(52), C.miniKitchen],
      [F('green', w('#FFF1C8')(lvl)), C.tv(62), C.miniKitchen, C.shelves],
      [F('pink', w('#FFF1C8')(lvl)), C.tv(68), drink, F('blue', w('#D6E6FF')(lvl)), C.shelves],
      [F('orange', w('#FFE0C0')(lvl)), C.shelves, drink, C.tv(74), F('green', w('#FFF1C8')(lvl)), gameCorner],
      [F('navy', pane()), C.tv(88), C.cafe(), gameCorner, F('blue', pane()), C.shelves],
      [F('violet', pane()), gameCorner, C.cafe(), C.tv(92), F('pink', pane()), C.shelves],
      [C.karaoke, F('rose', pane()), C.cafe(), gameCorner, C.tv(92), F('violet', pane())],
      [F('cream', pane()), C.fish, C.cafe(true), C.karaoke, gameCorner, C.tv(96)],
      [C.piano, F('gold', pane(true)), C.cafe(true), C.fish, C.karaoke, F('rose', pane(true))],
    ][lvl];
  }
  const L_RUG = [null, null, ['#CDBFA2', '#E4DAC2'], ['#CDE3C4', '#EEF6E6', '#DDEDD2'], ['#FFE9A8', '#FFF6DA', '#FFE0C4'], ['#F6B98A', '#FFE9D2', '#FAD0AC'], ['#A9C6E8', '#EAF3FC', '#C6DBF2'], ['#B9A2E4', '#F2EAFD', '#D3C3F2'], ['#F08FB4', '#FFE1EC', '#F9BDD2'], ['#5FA89C', '#E8F4F0', '#9CCFC6'], ['#C23F54', '#F0C24E', '#D9566E']];
  function drawLounge(lvl) {
    shell(LOUNGE_T[lvl], lvl, OFFICE_FIT(lvl));
    if (lvl <= 1) { puddle(250, RH - 14); if (RW > 400) puddle(372, 150); }
    const tall = RH > 200;
    if (L_RUG[lvl]) rug(RW / 2, Math.min(163, RH - 26) + (tall ? 26 : 0), Math.round(RW * 0.36), tall ? 26 : 17, L_RUG[lvl]);
    const list = loungeCorners(lvl), n = Math.min(list.length, Math.max(2, Math.floor(RW / 140))), step = RW / n;
    for (let k = 0; k < n; k++) { ctx.save(); ctx.translate(Math.round(k * step + (step - 144) / 2), 0); list[k](); ctx.restore(); }
    ctx.save(); ctx.translate(0, YT);
    if (lvl === 5 || lvl === 7) fairy(14);
    if (lvl >= 9) for (let k = 0; k < Math.max(2, Math.round(RW / 220)); k++) chandelier(RW * (k + 0.5) / Math.max(2, Math.round(RW / 220)), 12, lvl === 10 ? 1.15 : 0.9);
    ctx.restore();
  }

  /* Phòng Tạo Hình: gương trang điểm viền đèn, ghế xoay, giá quần áo, kệ tóc giả, đèn vòng */
  function drawStyle(lvl) {
    shell({ wall: '#FFE6F1', panel: '#F7CCDF', floor: '#E0B79C' }, lvl, 10);
    windowAt(232, 28, 44, 46, lvl, '#FFC7DE', 10);
    rug(128, 168, 96, 15, ['#F7A9C6', '#FFEAF3', '#FBCFE0']);
    // hai gương viền đèn trên bàn dài
    [30, 92].forEach((x) => {
      box(x, 28, 54, 58, '#FFF7E6', { rad: 7, line: '#C98FA6' }); box(x + 6, 34, 42, 46, '#CDE9F7', { rad: 5, line: '#C98FA6', d: 0 });
      line(x + 12, 58, x + 26, 40, '#FFFFFF', 2); line(x + 20, 62, x + 36, 42, '#EAF7FF');
      for (let i = 0; i < 5; i++) { [[x + 3 + i * 12, 31], [x + 3 + i * 12, 83]].forEach(([bx, by]) => { blob(bx, by, 2, 2, '#FFE9A0'); px(bx - 1, by - 1, '#FFFFFF'); }); }
      for (let i = 1; i < 4; i++) [[x + 3, 31 + i * 13], [x + 51, 31 + i * 13]].forEach(([bx, by]) => { blob(bx, by, 2, 2, '#FFE9A0'); px(bx - 1, by - 1, '#FFFFFF'); });
      glow(x + 27, 56, 34, '255,240,200');
    });
    shadow(88, 129, 66, 4);
    box(22, 90, 132, 9, '#FFF3E4', { rad: 3 }); box(26, 98, 36, 30, '#F6D3BE', { rad: 3 }); box(114, 98, 36, 30, '#F6D3BE', { rad: 3 });
    [[30, 103], [30, 115], [118, 103], [118, 115]].forEach(([x, y]) => { box(x, y, 28, 10, '#FFE6D6', { rad: 2, d: 1 }); r(x + 12, y + 4, 5, 2, '#E0A45C'); });
    // son phấn, cọ, lược, lọ nước hoa
    [['#F08A92', 32], ['#FFC2D4', 38], ['#C5B2F2', 44]].forEach(([c, x]) => { r(x, 83, 4, 7, tone(c, -0.35)); r(x + 1, 81, 2, 4, c); });
    box(54, 82, 11, 8, '#96D2AE', { rad: 2, d: 1 }); [55, 58, 61].forEach((x, i) => { r(x, 75, 1, 8, '#C98F66'); r(x - 1, 73, 3, 3, ['#F08A92', '#FFD98A', '#8FB4E4'][i]); });
    box(100, 81, 9, 9, '#BFE2FA', { rad: 3, d: 1 }); r(103, 78, 3, 3, '#E8B93C'); box(118, 84, 16, 6, '#6B5E78', { rad: 2, d: 1 }); r(120, 85, 4, 3, '#F08A92'); r(125, 85, 3, 3, '#FFD98A'); r(129, 85, 3, 3, '#FFC2D4');
    // hai ghế xoay
    [[70, 0], [104, 0]].forEach(([x]) => { shadow(x, 143, 13); r(x - 1, 128, 3, 13, '#A9A0BC'); r(x - 8, 141, 17, 2, '#8B849C'); box(x - 10, 118, 21, 11, '#F08FB0', { rad: 5, d: 2 }); });
    // giá treo quần áo
    shadow(204, 133, 32); r(176, 62, 3, 70, '#C9A0B2'); r(230, 62, 3, 70, '#C9A0B2'); r(174, 60, 61, 3, '#E3BFCD'); r(172, 130, 11, 3, '#A97F92'); r(226, 130, 11, 3, '#A97F92'); r(176, 116, 57, 3, '#E3BFCD');
    [['#F7A3C2', 182, 1], ['#8FB4E4', 191, 0], ['#FFE48A', 200, 1], ['#C5B2F2', 209, 0], ['#96D2AE', 218, 1]].forEach(([c, x, dress]) => {
      r(x + 3, 63, 1, 4, '#8B7A88'); line(x - 1, 70, x + 3, 67, '#8B7A88'); line(x + 3, 67, x + 8, 70, '#8B7A88');
      shape(x - 2, 70, 11, dress ? 20 : 26, 2, tone(c, -0.35)); shape(x - 1, 71, 9, dress ? 18 : 24, 2, c); r(x, 72, 1, 14, tone(c, 0.5));
      if (dress) { shape(x - 4, 86, 15, 22, 3, tone(c, -0.35)); shape(x - 3, 87, 13, 20, 3, tone(c, 0.12)); r(x + 1, 88, 1, 17, tone(c, -0.14)); r(x + 5, 88, 1, 17, tone(c, -0.14)); }
    });
    [[186, '#F08A92'], [200, '#6B5E78'], [214, '#FFFFFF']].forEach(([x, c]) => { box(x, 122, 10, 6, c, { rad: 2, d: 1 }); });
    // kệ tóc giả
    r(156, 56, 62, 3, '#D9A87C'); [['#8E5A4A', 162], ['#F7A3C2', 180], ['#FFE48A', 198]].forEach(([c, x]) => { blob(x + 5, 47, 5, 6, '#FFE3D3'); r(x + 3, 53, 5, 3, '#E9C4B0'); blob(x + 5, 43, 7, 5, tone(c, -0.25)); blob(x + 5, 42, 6, 4, c); r(x - 1, 44, 3, 9, c); r(x + 9, 44, 3, 9, c); px(x + 3, 40, tone(c, 0.6)); });
    // đèn vòng
    shadow(262, 137, 12); r(261, 100, 2, 36, '#6B5E78'); line(262, 132, 254, 137, '#6B5E78', 2); line(262, 132, 270, 137, '#6B5E78', 2);
    blob(262, 90, 14, 14, '#6B5E78'); blob(262, 90, 13, 13, '#FFF6D8'); blob(262, 90, 9, 9, '#F3D3E1'); glow(262, 90, 22, '255,245,215');
    star(150, 24, 3, '#FFD98A'); heart(14, 40, '#F08A92'); heart(17, 56, '#FFC2D4');
    plant(16, 132);
  }
  /* Quán cà phê tầng trệt: quầy pha, bảng thực đơn, tủ bánh, bàn tròn, cửa kính nhìn ra phố */
  function drawCafe(lvl) {
    const big = G.state && G.state.cafe ? G.state.cafe.level : 1;
    shell({ wall: '#FFF1DE', panel: '#E3B88E', floor: '#C99A72' }, lvl, 10);
    // cửa kính rộng nhìn ra phố
    box(176, 26, 98, 84, '#FFFDF8', { rad: 4, line: '#A9785A' }); fade(180, 30, 90, 76, ['#BFE2FA', '#D6EEFC', '#EAF7FE', '#F4EBDD']);
    ctx.save(); ctx.beginPath(); ctx.rect(180, 30, 90, 76); ctx.clip();
    [[182, 30, '#C9D3EE'], [200, 42, '#B8C5E8'], [222, 26, '#C9D3EE'], [240, 46, '#AEBDE4'], [258, 34, '#C2CDEC']].forEach(([x, h, c]) => { shape(x, 106 - h - 8, 16, h + 8, 2, c); for (let k = 0; k < 4; k++) r(x + 4, 102 - h + k * 9, 3, 4, '#FFF4C8'); });
    blob(196, 104, 14, 7, '#8FCF98'); blob(252, 106, 16, 8, '#A9DBA2'); ctx.restore();
    r(223, 28, 3, 80, '#FFFDF8'); r(180, 66, 90, 2, '#FFFDF8');
    for (let i = 0; i < 9; i++) shape(172 + i * 12, 18, 12, 15, 5, i % 2 ? '#FFFFFF' : '#F08A92'); r(172, 16, 108, 4, '#C96A74');
    // bảng thực đơn
    box(22, 22, 58, 42, '#54685E', { rad: 4, line: '#A9785A' }); r(30, 28, 24, 2, '#FFFFFF'); [35, 42, 49, 56].forEach((y, i) => { r(30, y, 20 + (i * 7) % 10, 1, '#DDEBDD'); r(66, y, 8, 1, '#FFE48A'); });
    box(90, 28, 42, 5, '#D9A87C', { rad: 2, d: 1 }); [['#F08A92', 94], ['#FFFFFF', 103], ['#8FB4E4', 112], ['#FFD98A', 121]].forEach(([c, x]) => box(x, 20, 7, 8, c, { rad: 2, d: 1 }));
    box(90, 48, 42, 5, '#D9A87C', { rad: 2, d: 1 }); [['#96D2AE', 94], ['#C5B2F2', 106], ['#F7A3C2', 118]].forEach(([c, x]) => { box(x, 38, 9, 10, c, { rad: 3, d: 1 }); r(x + 3, 36, 3, 2, '#8B6A54'); });
    // quầy
    shadow(76, 137, 66, 4); box(12, 86, 132, 9, '#F6E3CC', { rad: 3 }); box(14, 94, 128, 42, '#D39A74', { rad: 4, d: 4 }); for (let x = 20; x < 138; x += 10) r(x, 99, 1, 30, '#B97F5C');
    heart(76, 112, '#FFE6D6');
    box(20, 64, 34, 23, '#C9D3DE', { rad: 3 }); r(24, 69, 26, 5, '#6B7486'); [28, 40].forEach((x) => { r(x, 76, 5, 3, '#5E5A70'); box(x - 1, 80, 7, 6, '#FFFFFF', { rad: 2, d: 1 }); }); blob(37, 62, 9, 2, '#E3EAF1'); px(26, 67, '#F08A92'); px(28, 67, '#7ED6A5');
    box(64, 78, 14, 9, '#6B5E78', { rad: 2 }); r(66, 80, 10, 4, '#BDEBDD'); // máy tính tiền
    box(88, 66, 50, 21, '#EAF6FC', { rad: 4, line: '#A9785A', d: 1 }); r(90, 76, 46, 1, '#C9A98C'); [['#F2C28A', 93], ['#F7A3C2', 104], ['#C98F66', 115], ['#FFE48A', 126]].forEach(([c, x], i) => { blob(x + 4, 73, 4, 2, tone(c, -0.25)); blob(x + 4, 72, 4, 2, c); blob(x + 4, 83, 4, 2, tone(c, -0.2)); if (i % 2) px(x + 4, 69, '#F0607A'); });
    // bàn tròn và ghế
    const table = (x, y) => { shadow(x, y + 24, 22); [[-26, '#F2B3BD'], [16, '#A9CFF6']].forEach(([dx, c]) => { box(x + dx, y - 6, 11, 13, c, { rad: 3 }); box(x + dx - 1, y + 7, 13, 5, tone(c, 0.2), { rad: 2, d: 1 }); r(x + dx + 1, y + 12, 1, 9, '#A9785A'); r(x + dx + 9, y + 12, 1, 9, '#A9785A'); });
      r(x - 1, y + 6, 3, 16, '#A9785A'); r(x - 7, y + 21, 15, 2, '#8F6248'); blob(x, y + 4, 17, 4, '#B98660'); blob(x, y + 2, 17, 4, '#FFF3E0'); box(x - 8, y - 5, 6, 6, '#FFFFFF', { rad: 2, d: 1 }); r(x + 4, y - 8, 4, 9, '#F7B8C6'); r(x + 5, y - 11, 1, 4, '#F08A92'); };
    table(186, 124); if (big >= 2) table(248, 128);
    if (big >= 3) { // kệ goods
      box(150, 78, 22, 56, '#FFE3EE', { rad: 3 }); [86, 102, 118].forEach((y, j) => { r(151, y + 10, 20, 2, '#D98DA6'); [0, 1, 2].forEach((i) => r(153 + i * 6, y, 5, 9, ['#8FB4E4', '#FFD98A', '#F08A92', '#96D2AE'][(i + j) % 4])); });
    }
    [40, 92, 144].forEach((x) => { r(x, 9, 1, 8, '#8B6A54'); shape(x - 6, 16, 13, 7, 4, '#D9744E'); r(x - 4, 22, 9, 1, '#FFE9A0'); glow(x, 25, 15); });
    plant(280, 132);
  }

  const ROOM_DRAW = {
    ceo: drawCeo,
    style: drawStyle,
    cafe: drawCafe,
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
    lounge: drawLounge,
  };

  G.Rooms = {
    W: 288, H: 192,
    /* Cấp trụ sở quyết định trần và cửa sổ */
    level() { try { return (G.state && G.office && G.office().level) || 1; } catch (e) { return 1; } },
    /* rl: cấp thiết bị phòng tập · wide: bề ngang riêng (phòng nghỉ trên mặt cắt tòa nhà) */
    draw(canvas, key, lvl, rl, wide, n = 4) {
      lvl = lvl || G.Rooms.level();
      rl = rl || (G.Facility ? G.Facility.level(key) : 1);
      const big = key === 'lounge' && !wide; // phòng nghỉ rộng hơn nên lùi góc nhìn ra xa
      RW = wide || (big ? 432 : 288); RH = big ? 242 : 192; YT = big ? -46 : 0;
      const art = G.Crisp.buffer(RW, RH - YT);
      ctx = art.getContext('2d');
      const img = G.Aseprite && G.Aseprite.roomImage(key);
      if (img) { ctx.drawImage(img, 0, 0, RW, RH - YT); G.Crisp.show(canvas, art, n); return; }
      ctx.save(); ctx.translate(0, -YT);
      (ROOM_DRAW[key] || ROOM_DRAW.ceo)(lvl, rl);
      ctx.restore();
      G.Crisp.show(canvas, art, n);
    },
    /* Vị trí đứng (tính theo %) cho tối đa 6 nhân vật */
    SLOTS: [
      { x: 34, y: 92 }, { x: 64, y: 93 }, { x: 50, y: 99 }, { x: 20, y: 99 }, { x: 80, y: 99 }, { x: 88, y: 92 },
    ],
    /* Phòng nghỉ: 3 hàng so le, đủ 15 người */
    LOUNGE_SLOTS: Array.from({ length: 15 }, (_, i) => { const k = [7, 12, 2, 6, 13, 8, 11, 3, 5, 10, 14, 1, 9, 4, 0][i]; return { x: 10 + (k % 5) * 19 + (Math.floor(k / 5) % 2) * 5, y: 77 + Math.floor(k / 5) * 11 }; }),
  };
})();
