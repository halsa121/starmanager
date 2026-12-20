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

  function drawDistrict(canvas, key) {
    canvas.width = RW; canvas.height = RH;
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const img = G.Aseprite && G.Aseprite.roomImage && G.Aseprite.roomImage('out_' + key);
    if (img) { ctx.drawImage(img, 0, 0, RW, RH); return; }
    const t = THEMES[key] || THEMES.press;
    // Bầu trời + mây
    r(0, 0, RW, 50, t.sky[0]); r(0, 30, RW, 20, t.sky[1]);
    [[18, 10], [92, 6], [150, 14]].forEach(([x, y]) => { r(x, y + 2, 22, 4, '#FFFFFF'); r(x + 4, y, 12, 3, '#FFFFFF'); });
    // Tòa nhà xa
    for (let x = 0; x < RW; x += 16) { const h = 16 + ((x * 37) % 19); r(x, 46 - h, 14, h + 8, 'rgba(110,98,140,.25)'); }
    // Mặt tiền
    const partners = G.D.PARTNERS.filter((p) => p.district === key && !p.extra);
    STORES.forEach((st, i) => {
      const p = partners[i];
      const top = p && p.tier >= 4 ? 8 : p && p.tier === 3 ? 14 : 20;
      const wall = t.walls[i];
      const dark = i === 3;
      box(st.x, top, st.w, 94 - top, wall);
      // Cửa sổ tầng trên
      for (let y = top + 4; y < 34; y += 9) for (let x = st.x + 4; x < st.x + st.w - 6; x += 10) box(x, y, 7, 6, dark ? '#FFE48A' : '#CFEBFF');
      // Biển hiệu
      box(st.x + 3, 36, st.w - 6, 9, t.signs[i]);
      for (let x = st.x + 7; x < st.x + st.w - 8; x += 4) r(x, 39, 2, 3, dark || i === 2 && key === 'press' ? '#FFF1B8' : '#FFFFFF');
      // Mái hiên sọc
      for (let x = st.x + 1; x < st.x + st.w - 1; x += 4) { r(x, 46, 2, 5, t.awn[i]); r(x + 2, 46, 2, 5, '#FFFFFF'); }
      r(st.x + 1, 51, st.w - 2, 1, '#3B2B2B');
      // Tủ kính + cửa
      box(st.x + 3, 55, 15, 22, '#D9F0FF');
      r(st.x + 4, 70, 13, 6, t.awn[i]);
      box(st.x + 22, 58, 14, 36, dark ? '#5A4B6E' : '#B88A62');
      r(st.x + 33, 75, 2, 2, '#FFD34D');
      box(st.x + 38, 55, 5, 22, '#D9F0FF');
      // Đối tác chỉ nhận lời mời: viền vàng + dây nhung
      if (p && p.invitedOnly) {
        r(st.x, top, st.w, 1, '#FFD34D'); r(st.x, top, 1, 94 - top, '#FFD34D'); r(st.x + st.w - 1, top, 1, 94 - top, '#FFD34D');
        r(st.x + 19, 86, 2, 8, '#C9A227'); r(st.x + 37, 86, 2, 8, '#C9A227'); r(st.x + 21, 88, 16, 2, '#C0394A');
      }
    });
    // Vỉa hè + đường
    r(0, 94, RW, 12, '#E9DFD3');
    for (let x = 0; x < RW; x += 12) r(x, 94, 1, 12, '#D2C5B6');
    r(0, 105, RW, 2, '#9A8B80');
    r(0, 107, RW, 21, '#6E6A72');
    for (let x = 6; x < RW; x += 24) r(x, 117, 12, 2, '#FFF1B8');
    // Cây & đèn đường
    [44, 138].forEach((x) => { r(x + 2, 80, 2, 16, '#7A5A3A'); r(x - 4, 70, 14, 10, '#5FB878'); r(x - 2, 66, 10, 5, '#7ED6A5'); });
    [92].forEach((x) => { r(x, 60, 2, 36, '#3B2B2B'); box(x - 3, 56, 8, 5, '#FFF1B8'); });
  }

  G.Rooms.drawDistrict = drawDistrict;
  G.Rooms.STORES = STORES.map((s) => ({ left: (s.x / RW) * 100, width: (s.w / RW) * 100 }));
})();
