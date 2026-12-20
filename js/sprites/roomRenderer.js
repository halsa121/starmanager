/* Nền phòng pixel art 192x128 (tầng hầm). Có ảnh Aseprite thì dùng ảnh. */
(function () {
  const G = (window.G = window.G || {});
  const RW = 192, RH = 128;
  const FLOOR_Y = 85;

  let ctx;
  const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const px = (x, y, c) => r(x, y, 1, 1, c);
  const box = (x, y, w, h, fill, line = '#3B2B2B') => { r(x, y, w, h, line); r(x + 1, y + 1, w - 2, h - 2, fill); };

  function shell(wall, wallDark, floorA, floorB) {
    // Tường
    r(0, 0, RW, FLOOR_Y, wall);
    r(0, 64, RW, 19, wallDark);
    for (let x = 4; x < RW; x += 12) r(x, 64, 1, 19, 'rgba(59,43,43,.10)');
    r(0, 63, RW, 1, 'rgba(59,43,43,.25)');
    // Trần bê tông + ống nước lộ thiên
    r(0, 0, RW, 5, '#8C7F7A'); r(0, 5, RW, 1, '#6E625D');
    r(0, 7, RW, 4, '#C2B4AA'); r(0, 7, RW, 1, '#E2D6CC'); r(0, 10, RW, 1, '#8F8178');
    for (let x = 20; x < RW; x += 46) { r(x, 6, 4, 6, '#8F8178'); r(x, 6, 4, 1, '#B9AAA0'); }
    r(4, 11, 4, 72, '#C2B4AA'); r(4, 11, 1, 72, '#E2D6CC'); r(7, 11, 1, 72, '#8F8178');
    r(3, 30, 6, 3, '#8F8178');
    // Cửa sổ nhỏ sát trần (nhìn ra mặt đất)
    box(146, 14, 30, 16, '#CFEBFF', '#6B5A52');
    r(147, 25, 28, 4, '#8BCF8B'); r(147, 25, 28, 1, '#A8E0A0');
    for (let x = 149; x < 174; x += 5) px(x, 24, '#6DBA6D');
    r(160, 15, 1, 14, '#6B5A52');
    ctx.fillStyle = 'rgba(255,248,210,.22)';
    ctx.beginPath(); ctx.moveTo(147, 30); ctx.lineTo(175, 30); ctx.lineTo(150, 110); ctx.lineTo(110, 110); ctx.closePath(); ctx.fill();
    // Chân tường
    r(0, 82, RW, 3, '#6B5A52'); r(0, 82, RW, 1, '#8A776D');
    // Sàn
    r(0, FLOOR_Y, RW, RH - FLOOR_Y, floorA);
    for (let y = FLOOR_Y + 7, i = 0; y < RH; y += 8, i++) {
      r(0, y, RW, 1, floorB);
      for (let x = (i % 2) * 16 + 6; x < RW; x += 32) r(x, y - 7, 1, 7, floorB);
    }
    // Bóng đèn treo
    r(96, 0, 1, 14, '#3B2B2B');
    ctx.fillStyle = 'rgba(255,240,170,.18)';
    ctx.beginPath(); ctx.arc(96, 17, 14, 0, Math.PI * 2); ctx.fill();
    box(94, 14, 5, 6, '#FFE48A'); px(95, 15, '#FFFFFF');
  }

  function plant(x, y) {
    box(x + 2, y + 14, 12, 12, '#E89A6A'); r(x + 3, y + 15, 10, 2, '#F2B48A');
    const leaf = '#5FB878', dark = '#3E9258';
    r(x + 6, y + 2, 4, 13, leaf); r(x, y + 6, 6, 4, leaf); r(x + 10, y + 4, 6, 4, leaf); r(x + 2, y, 4, 4, leaf); r(x + 11, y + 10, 5, 3, leaf);
    r(x + 8, y + 3, 1, 12, dark); r(x + 1, y + 8, 5, 1, dark); r(x + 10, y + 6, 5, 1, dark);
  }

  const ROOM_DRAW = {
    ceo() {
      shell('#FFF4CF', '#F2E2B0', '#C89A6E', '#A97C55');
      // Kệ sách
      box(14, 30, 30, 55, '#A8744E');
      [42, 55, 68].forEach((y) => r(15, y, 28, 2, '#7E5536'));
      const books = ['#E5505A', '#5F86BF', '#FFE48A', '#7FC39C', '#CDBDFF', '#FFC4B5'];
      [[31, 11], [44, 11], [57, 11], [70, 12]].forEach(([y, h], row) => {
        let x = 16;
        for (let i = 0; i < 7 && x < 41; i++) { const w = 2 + ((i + row) % 3); r(x, y + (12 - h), w, h - 1, books[(i + row * 2) % books.length]); x += w + 1; }
      });
      // Tranh treo tường
      box(56, 24, 22, 18, '#FFFFFF', '#7E5536'); r(58, 26, 18, 14, '#FFD6CC');
      [[66, 28], [65, 30], [66, 30], [67, 30], [63, 31], [64, 31], [65, 31], [66, 31], [67, 31], [68, 31], [69, 31], [65, 33], [67, 33], [64, 34], [68, 34]].forEach(([x, y]) => px(x, y, '#E5A100'));
      // Bàn làm việc
      box(70, 68, 64, 6, '#C08A5E'); r(71, 69, 62, 1, '#D9A87C');
      box(74, 73, 56, 18, '#9A6A4A'); r(80, 78, 18, 1, '#7E5536'); r(106, 78, 18, 1, '#7E5536'); px(89, 81, '#FFD34D'); px(115, 81, '#FFD34D');
      // Laptop + cốc
      box(88, 56, 22, 13, '#5A5560'); r(90, 58, 18, 9, '#BFE3FF'); r(91, 59, 8, 1, '#FFFFFF'); r(91, 61, 12, 1, '#8FC4EE');
      r(85, 68, 28, 1, '#3B2B2B');
      box(116, 62, 6, 7, '#FFFFFF'); r(122, 64, 2, 3, '#3B2B2B');
      // Ghế xoay
      box(140, 62, 14, 16, '#5A4A60'); r(141, 63, 12, 2, '#7A6A80'); r(146, 78, 2, 10, '#3B2B2B'); r(140, 88, 14, 2, '#3B2B2B');
      plant(170, 60);
    },
    vocal() {
      shell('#FFE3DC', '#F5C8BE', '#B8927A', '#9A765F');
      // Mút tiêu âm
      box(18, 20, 84, 42, '#D98890');
      for (let y = 21; y < 61; y += 6) for (let x = 19; x < 101; x += 6) {
        r(x, y, 5, 5, ((x + y) / 6) % 2 < 1 ? '#E8A0A8' : '#CF7C85'); px(x, y, '#F5BFC5');
      }
      // Đàn phím
      r(22, 80, 2, 18, '#3B2B2B'); r(74, 80, 2, 18, '#3B2B2B');
      box(18, 72, 62, 10, '#3A363F');
      r(20, 74, 58, 6, '#FFFFFF');
      for (let x = 22; x < 78; x += 4) r(x, 74, 1, 6, '#BBB');
      [23, 27, 35, 39, 43, 51, 55, 63, 67, 71].forEach((x) => r(x, 74, 2, 4, '#2A2430'));
      // Micro đứng
      r(124, 50, 1, 44, '#3B2B2B'); r(118, 94, 13, 2, '#3B2B2B');
      box(121, 42, 7, 9, '#8D8796'); r(122, 43, 5, 3, '#C2BDC9');
      // Loa
      box(150, 50, 24, 44, '#3A363F');
      ctx.fillStyle = '#605B66'; ctx.beginPath(); ctx.arc(162, 62, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(162, 82, 9, 0, Math.PI * 2); ctx.fill();
      r(161, 61, 2, 2, '#24212A'); r(161, 81, 2, 2, '#24212A');
      // Nốt nhạc
      [[112, 26], [128, 32], [138, 22]].forEach(([x, y]) => { r(x, y, 1, 8, '#B0323E'); r(x - 3, y + 7, 4, 3, '#B0323E'); r(x, y, 4, 1, '#B0323E'); });
    },
    dance() {
      shell('#FFF0C2', '#F2DFA0', '#D9AE7A', '#BF925E');
      // Gương lớn
      box(14, 18, 166, 52, '#DFF3FF', '#8A776D');
      for (let i = 0; i < 7; i++) { const x = 24 + i * 24; ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.moveTo(x, 19); ctx.lineTo(x + 6, 19); ctx.lineTo(x - 10, 69); ctx.lineTo(x - 16, 69); ctx.closePath(); ctx.fill(); }
      [56, 98, 140].forEach((x) => r(x, 19, 1, 50, '#B9D8EA'));
      // Thanh vịn
      r(14, 60, 166, 3, '#B07A52'); r(14, 60, 166, 1, '#D9A87C');
      [30, 96, 162].forEach((x) => r(x, 63, 2, 8, '#8A5E3E'));
      // Loa cát-xét
      box(156, 90, 28, 15, '#E5505A'); r(158, 92, 24, 3, '#FF9B9B');
      ctx.fillStyle = '#3A363F'; ctx.beginPath(); ctx.arc(163, 99, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(177, 99, 3.5, 0, Math.PI * 2); ctx.fill();
      r(164, 87, 12, 2, '#3B2B2B');
      // Chai nước & khăn
      box(10, 94, 6, 12, '#A9D6FF'); r(11, 92, 4, 2, '#3E4A78');
      box(18, 100, 14, 6, '#FFFFFF'); r(19, 102, 12, 1, '#E8968A');
    },
    acting() {
      shell('#ECE4FF', '#D8CCF5', '#A8865F', '#8C6C48');
      // Sân khấu mini
      box(26, 70, 140, 16, '#B07A52'); r(27, 71, 138, 2, '#D9A87C');
      for (let x = 34; x < 166; x += 16) r(x, 74, 1, 11, '#8A5E3E');
      // Rèm đỏ
      const curtain = (x, dir) => {
        r(x, 12, 24, 72, '#C0394A');
        for (let i = 0; i < 5; i++) r(x + 2 + i * 5, 12, 2, 72, '#A02A3A');
        for (let i = 0; i < 5; i++) r(x + 4 + i * 5, 12, 1, 72, '#E06070');
        r(dir > 0 ? x + 18 : x, 50, 6, 4, '#FFD34D');
      };
      curtain(4, 1); curtain(164, -1);
      r(0, 11, RW, 4, '#8A1F2E'); for (let x = 0; x < RW; x += 8) r(x + 2, 15, 4, 2, '#8A1F2E');
      // Đèn spotlight
      box(90, 16, 12, 7, '#3A363F');
      ctx.fillStyle = 'rgba(255,245,200,.28)'; ctx.beginPath(); ctx.moveTo(91, 23); ctx.lineTo(101, 23); ctx.lineTo(130, 84); ctx.lineTo(62, 84); ctx.closePath(); ctx.fill();
      // Đèn ring + chân máy (góc tạo dáng)
      ctx.strokeStyle = '#3B2B2B'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(140, 44, 9, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#FFFBEA'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(140, 44, 9, 0, Math.PI * 2); ctx.stroke();
      r(139, 53, 2, 18, '#3B2B2B');
      // Ghế đạo diễn
      box(36, 52, 16, 6, '#3A363F'); r(37, 53, 14, 1, '#FFFFFF'); r(37, 58, 2, 12, '#8A5E3E'); r(49, 58, 2, 12, '#8A5E3E'); r(36, 62, 16, 3, '#3A363F');
    },
    improv() {
      shell('#DDF0FF', '#C2E0F5', '#C4A2D8', '#A784BE');
      // Bảng trắng
      box(22, 20, 70, 42, '#FFFFFF', '#8D8796');
      const doodle = [['#E5505A', [[30, 30], [40, 26], [48, 34], [56, 28]]], ['#3E4A78', [[30, 44], [60, 44]]], ['#3F7A5A', [[66, 30], [82, 30], [82, 46], [66, 46], [66, 30]]], ['#E0B850', [[30, 52], [44, 50], [52, 54]]]];
      doodle.forEach(([c, pts]) => { ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x + .5, y + .5) : ctx.moveTo(x + .5, y + .5))); ctx.stroke(); });
      r(40, 62, 34, 2, '#8D8796');
      // Giấy note
      [[104, 26, '#FFE48A'], [116, 30, '#FFC4B5'], [108, 40, '#B6E8C8'], [122, 44, '#CDBDFF']].forEach(([x, y, c]) => { box(x, y, 9, 9, c, '#8A776D'); r(x + 2, y + 3, 5, 1, 'rgba(59,43,43,.3)'); });
      // Thảm tròn
      ctx.fillStyle = '#FFE48A'; ctx.beginPath(); ctx.ellipse(96, 110, 52, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFC4B5'; ctx.beginPath(); ctx.ellipse(96, 110, 36, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#A9D6FF'; ctx.beginPath(); ctx.ellipse(96, 110, 18, 4, 0, 0, Math.PI * 2); ctx.fill();
      // Ghế lười
      const bean = (x, y, c, d) => { ctx.fillStyle = '#3B2B2B'; ctx.beginPath(); ctx.ellipse(x, y, 13, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, 12, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = d; ctx.beginPath(); ctx.ellipse(x + 2, y + 3, 8, 4, 0, 0, Math.PI * 2); ctx.fill(); };
      bean(16, 96, '#CDBDFF', '#9C86E0'); bean(176, 98, '#B6E8C8', '#7FC39C');
      // Thùng đạo cụ
      box(150, 66, 28, 20, '#C08A5E'); r(151, 67, 26, 3, '#D9A87C');
      box(154, 58, 10, 9, '#3A363F'); r(152, 65, 14, 2, '#3A363F');
      r(168, 54, 2, 13, '#8A5E3E'); box(166, 50, 6, 6, '#FFE48A');
    },
    lounge() {
      shell('#E2F6EA', '#C6EAD4', '#B89870', '#9A7C56');
      // Sofa
      box(14, 56, 72, 18, '#F59AB8'); r(15, 57, 70, 2, '#FFC2D6');
      box(14, 72, 72, 14, '#E07FA2'); box(10, 64, 10, 22, '#CF6F93'); box(80, 64, 10, 22, '#CF6F93');
      box(26, 62, 14, 12, '#FFE48A'); box(58, 62, 14, 12, '#A9D6FF');
      r(18, 86, 3, 3, '#3B2B2B'); r(80, 86, 3, 3, '#3B2B2B');
      // Kệ TV
      box(104, 66, 50, 20, '#C08A5E'); r(105, 67, 48, 2, '#D9A87C'); r(128, 70, 1, 14, '#8A5E3E');
      box(108, 38, 42, 27, '#3A363F'); r(110, 40, 38, 23, '#8FC4EE'); r(112, 42, 14, 2, '#CFEBFF');
      r(128, 64, 2, 3, '#3A363F');
      box(114, 72, 8, 6, '#FFC4B5'); box(134, 74, 10, 5, '#B6E8C8');
      // Tủ lạnh
      box(162, 30, 24, 56, '#FFFFFF', '#8D8796'); r(163, 52, 22, 1, '#8D8796'); r(181, 38, 2, 8, '#8D8796'); r(181, 58, 2, 10, '#8D8796');
      box(166, 34, 6, 6, '#FFE48A'); box(172, 40, 5, 5, '#F59AB8');
      // Đèn cây
      r(97, 44, 2, 42, '#3B2B2B'); box(91, 36, 14, 10, '#FFF1B8'); r(93, 86, 10, 2, '#3B2B2B');
      ctx.fillStyle = 'rgba(255,240,170,.25)'; ctx.beginPath(); ctx.arc(98, 42, 16, 0, Math.PI * 2); ctx.fill();
      // Thảm
      r(30, 100, 130, 14, '#FFF1B8'); r(30, 100, 130, 1, '#E0B850'); r(30, 113, 130, 1, '#E0B850');
      for (let x = 36; x < 160; x += 10) r(x, 104, 5, 6, '#FFE48A');
    },
  };

  G.Rooms = {
    W: RW, H: RH,
    draw(canvas, key) {
      canvas.width = RW; canvas.height = RH;
      ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      const img = G.Aseprite && G.Aseprite.roomImage(key);
      if (img) { ctx.drawImage(img, 0, 0, RW, RH); return; }
      (ROOM_DRAW[key] || ROOM_DRAW.ceo)();
    },
    /* Vị trí đứng (tính theo %) cho tối đa 6 nhân vật */
    SLOTS: [
      { x: 34, y: 92 }, { x: 64, y: 93 }, { x: 50, y: 99 }, { x: 20, y: 99 }, { x: 80, y: 99 }, { x: 88, y: 92 },
    ],
  };
})();
