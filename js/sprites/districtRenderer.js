/* Khu phố bên ngoài công ty (pixel art 192x128): 4 mặt tiền đối tác mỗi khu */
(function () {
  const G = (window.G = window.G || {});
  const RW = 192, RH = 128;
  let ctx;
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const box = (x, y, w, h, fill, line = '#3B2B2B') => { r(x, y, w, h, line); r(x + 1, y + 1, w - 2, h - 2, fill); };

  const THEMES = {
    press: { sky: ['#BFE3FF', '#D9EEFF'], walls: ['#E8E2D8', '#D7E6F2', '#F2E6D0', '#3E4A78'], signs: ['#5F86BF', '#E5505A', '#2F2F3A', '#FFD34D'], awn: ['#A9D6FF', '#FFB0B0', '#C2BDC9', '#FFE48A'] },
    fashion: { sky: ['#FFD9E6', '#FFEAF1'], walls: ['#FFF4EC', '#F6E2F0', '#EDE7FF', '#2E2440'], signs: ['#F59AB8', '#9A6A4A', '#9C86E0', '#F1ECE8'], awn: ['#FFD0E0', '#E8C9A8', '#CDBDFF', '#FFE48A'] },
    brand: { sky: ['#FFF0C4', '#FFF8E0'], walls: ['#FFF1E0', '#FFF8D8', '#DFF5E6', '#3B3B48'], signs: ['#FF9F5A', '#E5505A', '#5FB878', '#8FD3FF'], awn: ['#FFC8A2', '#FFE48A', '#B6E8C8', '#A9D6FF'] },
    food: { sky: ['#FFE3C2', '#FFF0DD'], walls: ['#FFF6E8', '#F3E1CF', '#FFE9F0', '#3A6B8A'], signs: ['#E8A33D', '#8A5A3C', '#F59AB8', '#E5505A'], awn: ['#FFD49A', '#D9B38C', '#FFC2D4', '#A9D6FF'] },
    tech: { sky: ['#CFEFE6', '#E4F7F2'], walls: ['#EEF2F5', '#DDE6EE', '#E8E4F5', '#24303D'], signs: ['#5FB878', '#2F2F3A', '#7C5CFF', '#5F86BF'], awn: ['#B6E8C8', '#C2BDC9', '#CDBDFF', '#A9D6FF'] },
    luxury: { sky: ['#F2E4C8', '#FAF1DE'], walls: ['#FFF8EC', '#F1E7F5', '#1F2A3A', '#2E2440'], signs: ['#C9A227', '#9C86E0', '#F1ECE8', '#FFD34D'], awn: ['#F2DFA6', '#E3D3F0', '#C9A227', '#FFE48A'] },
  };

  /* Ô đứng cho 4 mặt tiền (tính theo pixel) */
  const STORES = [0, 1, 2, 3].map((i) => ({ x: 3 + i * 47, w: 45 }));

  /* Pha màu: k < 0 tối hơn, k > 0 sáng hơn (dùng làm viền mềm thay cho màu mực đen) */
  function tone(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k));
    return '#' + c.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
  }
  /* Hộp bo góc kiểu pixel: góc khuyết 1–2 ô, viền cùng tông màu */
  function rbox(x, y, w, h, fill, line, rad = 2) {
    line = line || tone(fill, -0.38);
    for (let i = 0; i < h; i++) {
      const cut = i < rad ? rad - i : i >= h - rad ? i - (h - rad) + 1 : 0;
      r(x + cut, y + i, w - cut * 2, 1, line);
    }
    for (let i = 1; i < h - 1; i++) {
      const cut = i < rad ? rad - i : i >= h - rad ? i - (h - rad) + 1 : 0;
      r(x + 1 + cut, y + i, w - 2 - cut * 2, 1, fill);
    }
  }
  function blob(cx, cy, rx, ry, c) { // hình tròn/elip pixel
    for (let y = -ry; y <= ry; y++) {
      const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.01))));
      r(cx - half, cy + y, half * 2 + 1, 1, c);
    }
  }
  function cloud(x, y, k = 1) {
    blob(x + 6 * k, y + 4, 6 * k, 3, '#FFFFFF');
    blob(x + 13 * k, y + 2, 6 * k, 4, '#FFFFFF');
    blob(x + 20 * k, y + 4, 5 * k, 3, '#FFFFFF');
    r(x + 2, y + 6, 22 * k, 2, '#FFFFFF');
    r(x + 4, y + 8, 18 * k, 1, 'rgba(200,215,240,.7)');
  }
  function tree(x, y) {
    r(x + 4, y + 12, 3, 14, '#9B7550'); r(x + 4, y + 12, 1, 14, '#B98F66');
    blob(x + 5, y + 7, 8, 7, '#6FC08A');
    blob(x + 3, y + 4, 5, 4, '#8ED6A2');
    blob(x + 8, y + 9, 4, 3, '#5DAE79');
    r(x + 1, y + 2, 2, 1, '#B8EBC4'); r(x + 5, y + 1, 2, 1, '#B8EBC4');
    // chậu bo tròn
    rbox(x, y + 24, 11, 4, '#E8B59A', '#B98068', 1);
  }

  function drawDistrict(canvas, key) {
    const art = G.Crisp.buffer(RW, RH);
    ctx = art.getContext('2d');
    const img = G.Aseprite && G.Aseprite.roomImage && G.Aseprite.roomImage('out_' + key);
    if (img) { ctx.drawImage(img, 0, 0, RW, RH); G.Crisp.show(canvas, art); return; }
    const t = THEMES[key] || THEMES.press;
    // Bầu trời chuyển màu nhẹ (dither thưa) + mây bồng
    r(0, 0, RW, 56, t.sky[0]);
    r(0, 26, RW, 30, t.sky[1]);
    for (let x = 0; x < RW; x += 2) { r(x, 25, 1, 1, t.sky[1]); r(x + 1, 22, 1, 1, t.sky[1]); r(x, 28, 1, 1, t.sky[0]); }
    cloud(14, 6); cloud(86, 3, 1.2); cloud(150, 10, 0.9);
    // Đồi & nhà xa dạng vòm mềm
    const far = tone(t.sky[0], -0.14);
    for (let x = -6; x < RW; x += 22) { const h = 12 + ((x * 37) % 13); blob(x + 10, 50 - h / 2, 11, Math.round(h / 2) + 2, far); }
    r(0, 48, RW, 10, far);
    // Mặt tiền
    const partners = G.D.PARTNERS.filter((p) => p.district === key && !p.extra);
    STORES.forEach((st, i) => {
      const p = partners[i];
      const top = p && p.tier >= 4 ? 8 : p && p.tier === 3 ? 14 : 20;
      const dark = i === 3;
      const lum = (h) => { const n = parseInt(h.slice(1), 16); return (((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; };
      const wall = lum(t.walls[i]) < 0.4 ? tone(t.walls[i], 0.28) : t.walls[i];
      const line = tone(wall, dark ? -0.45 : -0.32);
      // mái bo tròn + thân nhà
      rbox(st.x, top, st.w, 96 - top, wall, line, 3);
      r(st.x + 2, top + 2, st.w - 4, 1, tone(wall, 0.35));
      // Cửa sổ vòm tầng trên, có rèm & chậu hoa
      for (let y = top + 4; y < 33; y += 9) for (let x = st.x + 5; x < st.x + st.w - 7; x += 10) {
        rbox(x, y, 7, 7, dark ? '#FFE9A8' : '#D8F0FF', tone(wall, -0.4), 2);
        r(x + 1, y + 2, 2, 1, '#FFFFFF');
        r(x + 1, y + 6, 5, 1, dark ? '#F7B7C8' : '#9ED9A8');
      }
      // Biển hiệu bo tròn
      rbox(st.x + 3, 35, st.w - 6, 10, t.signs[i], tone(t.signs[i], -0.35), 2);
      r(st.x + 5, 36, st.w - 10, 1, tone(t.signs[i], 0.3));
      for (let x = st.x + 8; x < st.x + st.w - 9; x += 4) r(x, 39, 2, 3, dark || (i === 2 && key === 'press') ? '#FFF1B8' : '#FFFFFF');
      // Mái hiên sọc, mép dưới lượn sóng
      for (let x = st.x + 1; x < st.x + st.w - 1; x += 4) { r(x, 46, 2, 5, t.awn[i]); r(x + 2, 46, 2, 5, '#FFFFFF'); }
      r(st.x + 1, 46, st.w - 2, 1, tone(t.awn[i], -0.2));
      for (let x = st.x + 1; x < st.x + st.w - 2; x += 4) { blob(x + 1, 51, 1, 1, t.awn[i]); r(x + 3, 51, 1, 1, '#FFFFFF'); }
      r(st.x + 1, 53, st.w - 2, 1, 'rgba(59,43,43,.12)'); // bóng mềm dưới mái hiên
      // Tủ kính bo góc + cửa vòm
      rbox(st.x + 3, 56, 15, 21, '#DDF2FF', tone(wall, -0.4), 2);
      r(st.x + 5, 58, 2, 6, '#FFFFFF');
      r(st.x + 4, 70, 13, 6, t.awn[i]);
      const door = dark ? '#7A6A92' : '#C89A72';
      rbox(st.x + 22, 58, 14, 38, door, tone(door, -0.35), 4);
      r(st.x + 24, 62, 10, 1, tone(door, 0.25));
      r(st.x + 33, 77, 2, 2, '#FFD34D');
      rbox(st.x + 38, 56, 5, 21, '#DDF2FF', tone(wall, -0.4), 1);
      // bậc thềm & chậu hoa nhỏ
      r(st.x + 20, 95, 18, 1, tone(wall, -0.2));
      blob(st.x + 10, 90, 3, 2, '#8ED6A2'); r(st.x + 9, 88, 1, 1, '#FF9DB0'); r(st.x + 12, 89, 1, 1, '#FFD34D');
      rbox(st.x + 6, 91, 9, 5, '#E8B59A', '#B98068', 1);
      // Đối tác chỉ nhận lời mời: viền vàng mềm + dây nhung
      if (p && p.invitedOnly) {
        r(st.x + 3, top, st.w - 6, 1, '#F2C94C'); r(st.x, top + 3, 1, 93 - top - 6, '#F2C94C'); r(st.x + st.w - 1, top + 3, 1, 93 - top - 6, '#F2C94C');
        r(st.x + 19, 87, 2, 9, '#C9A227'); r(st.x + 37, 87, 2, 9, '#C9A227'); r(st.x + 21, 89, 16, 2, '#D9576A');
      }
    });
    // Vỉa hè gạch pastel + mép bo
    r(0, 96, RW, 11, '#F1E7DA');
    for (let x = 0; x < RW; x += 12) r(x + (x % 24 ? 6 : 0), 101, 1, 5, '#E2D4C3');
    r(0, 101, RW, 1, '#E8DCCD');
    r(0, 106, RW, 1, '#D8C8B6');
    r(0, 107, RW, 2, '#B9AEB2');
    // Đường nhựa dịu màu
    r(0, 109, RW, 19, '#8A8796');
    r(0, 109, RW, 1, '#9C99A8');
    for (let x = 6; x < RW; x += 24) rbox(x, 117, 12, 3, '#FFF1B8', '#FFF1B8', 1);
    // Cây tròn & đèn đường bo
    [40, 134].forEach((x) => tree(x, 70));
    [92].forEach((x) => {
      r(x, 60, 2, 36, '#6E6078'); r(x, 60, 1, 36, '#8C7E96');
      blob(x + 1, 58, 4, 3, '#FFF1B8'); r(x - 2, 56, 6, 1, '#6E6078');
      blob(x + 1, 58, 2, 1, '#FFFFFF');
      rbox(x - 2, 94, 6, 3, '#6E6078', '#5A4E64', 1);
    });
    G.Crisp.show(canvas, art);
  }

  G.Rooms.drawDistrict = drawDistrict;
  G.Rooms.STORES = STORES.map((s) => ({ left: (s.x / RW) * 100, width: (s.w / RW) * 100 }));
})();
