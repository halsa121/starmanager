/* Đồ họa riêng cho 6 lễ trao giải: cúp, sân khấu, biển tên, phong bì, pháo giấy.
   Mỗi lễ là một mục trong ART (khóa trùng D.AWARDS[].key); icon 16×16 nằm ở pixelIcons.js (khóa "aw-…"). */
(function () {
  const G = (window.G = window.G || {});
  const D = G.D, U = G.U;
  const AA = (G.AwardArt = {});
  const W = (AA.W = 192), H = (AA.H = 116);

  /* ---------- Dụng cụ vẽ: chỉ tô ô vuông nên nét luôn sắc ---------- */
  function kit(ctx) {
    const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const disc = (cx, cy, rad, c, ry = rad) => { for (let y = -Math.ceil(ry); y <= ry; y++) { const k = 1 - ((y + 0.5) / ry) ** 2; if (k <= 0) continue; const w = Math.round(rad * Math.sqrt(k)); if (w > 0) r(cx - w, cy + y, w * 2, 1, c); } };
    const poly = (pts, c) => {
      const ys = pts.map((p) => p[1]);
      for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
        const xs = [];
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y + 0.5) !== (yj > y + 0.5)) xs.push(((xj - xi) * (y + 0.5 - yi)) / (yj - yi) + xi); }
        xs.sort((a, b) => a - b);
        for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) r(a, y, b - a, 1, c); }
      }
    };
    const line = (x0, y0, x1, y1, c, w = 1) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) r(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, w, w, c); };
    const map = (x, y, rows, pal) => rows.forEach((row, j) => [...row].forEach((ch, i) => { if (pal[ch]) r(x + i, y + j, 1, 1, pal[ch]); }));
    const star = (cx, cy, rad, c, inner = 0.45) => poly(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? rad * inner : rad; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; }), c);
    const bands = (cols, y0, h) => cols.forEach((c, i) => r(0, y0 + i * h, W, h, c));
    return { ctx, r, disc, poly, line, map, star, bands };
  }
  const NOTE = ['..aa', '..aa', '..a.', '..a.', 'aaa.', 'aaa.'];
  const NOTE2 = ['aaaaaa', 'aaaaaa', 'a....a', 'a....a', 'aa..aa', 'aa..aa'];
  const DIGIT = { 3: ['aaa', '..a', 'aaa', '..a', 'aaa'], 2: ['aaa', '..a', 'aaa', 'a..', 'aaa'], 1: ['.a.', 'aa.', '.a.', '.a.', 'aaa'] };
  const ART = {
    /* Giai Điệu Hồng: nhà hát nhung hồng, dàn ống đại phong cầm, hoa hồng và nốt nhạc hồng */
    melody: {
      head: '#FFD0DF', sign: { bg: '#FFF0F5', edge: '#D9507F', ink: '#A3295A' }, floor: ['#A34A73', '#FFB3CC'], trim: '#FFE0EA',
      env: ['#D9507F', '#FFB3CC', '#FFFFFF'], sticks: ['#FF8FB4', '#FFFFFF', '#FFC9DA'], paper: ['#FF8FB4', '#FFD6E4', '#E8608F', '#FFFFFF'], bit: 'note',
      trophy(k) {
        k.r(7, 5, 3, 16, '#D9507F'); k.r(18, 3, 3, 16, '#D9507F'); k.r(7, 5, 1, 16, '#FFE6EF'); k.r(18, 3, 1, 16, '#FFE6EF');
        k.poly([[7, 4], [21, 1], [21, 6], [7, 9]], '#FF8FB4'); k.poly([[7, 4], [21, 1], [21, 2], [7, 5]], '#FFE6EF');
        k.disc(6, 21, 4, '#FF8FB4', 3); k.disc(17, 19, 4, '#FF8FB4', 3); k.r(4, 19, 2, 1, '#FFE6EF'); k.r(15, 17, 2, 1, '#FFE6EF');
        k.r(10, 22, 4, 5, '#D9507F'); k.r(6, 26, 13, 2, '#FF8FB4'); k.r(4, 28, 17, 4, '#7A2B4E'); k.r(4, 28, 17, 1, '#B85582'); k.r(9, 29, 7, 2, '#FFE6EF');
        k.disc(20, 24, 3, '#E8385F'); k.r(19, 23, 2, 1, '#FF9DB0'); k.r(20, 25, 2, 1, '#A81F45'); k.r(17, 26, 2, 1, '#5CB878'); k.r(22, 26, 2, 1, '#5CB878');
      },
      still(k) {
        k.r(0, 0, W, 80, '#5A2140');
        for (let x = 0; x < W; x += 16) { k.r(x, 0, 15, 80, '#6E2C50'); k.r(x + 2, 4, 11, 70, '#7E3860'); }
        k.disc(96, 50, 56, '#A34A73', 46); k.r(40, 50, 112, 30, '#A34A73');
        for (let i = 0; i < 15; i++) { const a = Math.abs(i - 7), x = 49 + i * 6.4, y = 26 + (7 - a) * 1.4 + (a > 4 ? (a - 4) * -3 : 0); k.r(x, y, 5, 74 - y, '#E8759F'); k.r(x + 1, y, 2, 74 - y, '#FFE0EC'); k.r(x + 4, y, 1, 74 - y, '#B84A78'); k.r(x + 1, 62, 3, 4, '#7A2B4E'); }
        k.r(46, 72, 100, 8, '#6E2C50'); k.r(46, 72, 100, 2, '#FFB3CC');
        [[4, 0], [160, 1]].forEach(([x]) => [24, 50].forEach((y) => { // ban công
          k.r(x + 2, y, 24, 14, '#3B1630'); k.disc(x + 9, y + 9, 3, '#7E4A68'); k.disc(x + 19, y + 9, 3, '#7E4A68');
          k.r(x, y + 12, 28, 8, '#E8608F'); k.r(x, y + 12, 28, 1, '#FFE6EF'); k.r(x, y + 19, 28, 1, '#FFB3CC'); for (let i = 3; i < 28; i += 6) k.r(x + i, y + 14, 2, 4, '#FFE6EF');
        }));
        for (let x = 0; x < W; x += 16) k.disc(x + 8, 0, 9, '#D9507F', 7); k.r(0, 0, W, 2, '#FFE6EF'); for (let x = 0; x < W; x += 16) k.r(x + 7, 6, 2, 3, '#FFE6EF');
        k.r(24, 64, 24, 8, '#F7E6EC'); k.poly([[26, 63], [46, 63], [44, 50], [32, 54]], '#FFFFFF'); k.r(24, 70, 10, 1, '#8A5A72'); [[52, 78], [58, 76], [63, 78], [128, 78], [133, 76]].forEach(([x, y]) => { k.disc(x, y, 3, '#E8385F'); k.r(x - 1, y - 1, 2, 1, '#FF9DB0'); }); k.r(26, 72, 2, 8, '#F7E6EC'); k.r(43, 72, 2, 8, '#F7E6EC'); // đàn dương cầm
      },
      live(k, t) {
        for (let i = 0; i < 6; i++) { const p = ((t * 0.35 + i * 22) % 64), x = 40 + ((i * 41) % 112) + Math.sin((t + i * 40) / 18) * 4; k.map(x, 74 - p, i % 2 ? NOTE : NOTE2, { a: p > 52 ? '#FFB3CC' : '#FFFFFF' }); }
      },
    },

    /* Làn Sóng Trẻ: sân khấu bãi biển lúc hoàng hôn, sóng vỗ, ván lướt */
    youth: {
      head: '#BFEBF7', sign: { bg: '#FFFFFF', edge: '#2C8FB8', ink: '#176A8E' }, floor: ['#D9A86C', '#F2CD96'], trim: '#7ED6F0',
      env: ['#2C9FC4', '#7ED6F0', '#FF8FA3'], sticks: ['#7ED6F0', '#FFFFFF', '#FFB36B', '#8EF0D0'], paper: ['#7ED6F0', '#FFFFFF', '#FFB36B', '#FF9DB0'], bit: 'drop',
      trophy(k) {
        k.poly([[2, 26], [3, 14], [8, 6], [15, 4], [21, 8], [22, 14], [18, 12], [14, 13], [13, 18], [17, 23], [23, 26]], '#37A9D6');
        k.poly([[4, 25], [5, 15], [9, 9], [14, 7], [11, 13], [11, 19], [15, 25]], '#7ED6F0'); k.poly([[6, 24], [7, 16], [10, 11], [9, 18], [11, 24]], '#C9F3FF');
        [[8, 5], [11, 3], [14, 3], [17, 4], [20, 6], [22, 9], [23, 13], [20, 13], [17, 12]].forEach(([x, y]) => k.disc(x, y, 2, '#FFFFFF'));
        k.star(18, 19, 5, '#FFD35C'); k.r(17, 17, 1, 1, '#FFF0B8');
        k.r(5, 26, 15, 2, '#FFFFFF'); k.r(3, 28, 19, 4, '#FF9A7A'); k.r(3, 28, 19, 1, '#FFC4B0'); for (let x = 5; x < 21; x += 4) k.r(x, 30, 2, 1, '#FFFFFF');
      },
      still(k) {
        k.bands(['#5C6FD0', '#7288DE', '#8FA6EA', '#B0B8EC', '#D9BEE0', '#F9C3C4', '#FFD0A8', '#FFDFA6'], 0, 7);
        k.disc(96, 54, 25, '#FFF1B8'); k.disc(96, 54, 21, '#FFD978');
        [[30, 30], [128, 22], [150, 38]].forEach(([x, y]) => { k.disc(x, y, 9, '#F3D3EA', 2.5); k.disc(x + 7, y - 2, 6, '#F3D3EA', 2.5); });
        k.r(0, 54, W, 26, '#2C8FB8'); k.r(0, 54, W, 1, '#BFEBF7');
        [[10, -1], [181, 1]].forEach(([x, s]) => { // dừa
          for (let y = 24; y < 80; y++) k.r(x + Math.round(Math.sin((y - 24) / 30) * 4 * s), y, 4, 1, y % 5 ? '#8A5A3A' : '#6B432A');
          [[-14, 6], [-12, -4], [-2, -9], [10, -6], [16, 4]].forEach(([dx, dy]) => { k.line(x + 1, 24, x + dx, 24 + dy, '#2F8F6B', 3); k.line(x + 1, 23, x + dx, 23 + dy, '#5CC08A'); }); k.disc(x + 1, 27, 2, '#6B432A');
        });
        k.r(30, 4, 5, 76, '#EFF7FA'); k.r(157, 4, 5, 76, '#EFF7FA'); k.r(30, 3, 132, 5, '#EFF7FA'); for (let i = 0; i < 38; i++) { k.r(31 + (i % 2) * 2, 8 + i * 2, 1, 2, '#9CC7D8'); k.r(158 + (i % 2) * 2, 8 + i * 2, 1, 2, '#9CC7D8'); } for (let x = 32; x < 160; x += 6) { k.r(x, 5, 3, 1, '#9CC7D8'); }
        [[40, '#FF8FA3', '#FFFFFF'], [48, '#FFD35C', '#FF9A7A']].forEach(([x, c, s]) => { k.disc(x, 64, 4, c, 17); k.r(x - 1, 50, 2, 28, s); }); // ván lướt
      },
      live(k, t) {
        for (let j = 0; j < 4; j++) for (let x = -12; x < W + 12; x += 12) { const o = ((t * (0.25 + j * 0.08)) % 12) * (j % 2 ? 1 : -1); k.r(x + o + (j * 5) % 12, 58 + j * 6 + (Math.floor(t / 20 + j) % 2), 6 - (j < 2 ? 2 : 0), 1, j % 2 ? '#BFEBF7' : '#7ED6F0'); }
        for (let i = 0; i < 9; i++) { k.disc(40 + i * 14, 9, 2, ['#FF8FA3', '#FFD35C', '#8EF0D0'][(i + Math.floor(t / 16)) % 3]); }
      },
    },

    /* Ngôi Sao Âm Nhạc: nhà thi đấu khổng lồ, ngôi sao đèn LED, biển lightstick */
    star: {
      head: '#E0D4FF', sign: { bg: '#3A1D5C', edge: '#B79CFF', ink: '#F1EAFF' }, floor: ['#4A2A78', '#B79CFF'], trim: '#FFD35C',
      env: ['#6A46C8', '#B79CFF', '#FFD35C'], sticks: ['#B79CFF', '#FFFFFF', '#8EC5FF', '#FFD35C'], paper: ['#B79CFF', '#FFD35C', '#8EC5FF', '#FFFFFF'], bit: 'star',
      trophy(k) {
        k.star(12, 11, 12, '#8A63E6', 0.5); k.star(12, 11, 9, '#B79CFF', 0.5); k.poly([[12, 1], [12, 11], [9, 8]], '#F1EAFF'); k.poly([[1, 8], [12, 11], [8, 7]], '#D9CCFF'); k.disc(12, 12, 3, '#FFD35C'); k.r(11, 10, 1, 2, '#FFFFFF');
        k.poly([[10, 19], [14, 19], [16, 27], [8, 27]], '#C7E8FF'); k.r(11, 19, 1, 8, '#FFFFFF'); k.r(13, 21, 1, 6, '#8EBBEA');
        k.r(6, 26, 12, 2, '#FFD35C'); k.r(4, 28, 16, 2, '#7A4FC0'); k.r(2, 30, 20, 2, '#5A3596'); k.r(4, 28, 16, 1, '#B996F0');
      },
      still(k) {
        k.bands(['#160B30', '#1C0F3C', '#241348', '#2D1756', '#371C64', '#432272', '#502A80', '#5E328C'], 0, 10);
        for (let j = 0; j < 4; j++) { k.r(0, 30 + j * 11, 44, 1, '#6A3DA0'); k.r(148, 30 + j * 11, 44, 1, '#6A3DA0'); }
        k.star(96, 54, 47, '#B79CFF', 0.5); k.star(96, 54, 43, '#371C64', 0.5); k.star(96, 54, 36, '#7A3F9E', 0.5); k.star(96, 54, 33, '#4B2580', 0.5);
        [[6, 0], [156, 1]].forEach(([x, f]) => { k.r(x, 10, 30, 19, '#120824'); k.r(x + 1, 11, 28, 17, '#B79CFF'); k.r(x + 1, 20, 28, 8, '#8EC5FF'); k.disc(x + 15, 19, 5, '#3A1D6E'); k.r(x + 8, 23, 14, 5, '#3A1D6E'); k.r(x + (f ? 20 : 8), 17, 2, 7, '#FFFFFF'); }); // màn hình LED
        k.r(0, 0, W, 5, '#2A2340'); for (let x = 0; x < W; x += 8) { k.line(x, 0, x + 4, 4, '#6E6490'); k.line(x + 4, 4, x + 8, 0, '#6E6490'); }
      },
      live(k, t) {
        for (let i = 0; i < 88; i++) { const s = i % 2, x = (s ? 148 : 0) + ((i * 29) % 44), y = 33 + ((i * 17) % 44); if ((i * 7 + Math.floor(t / 12)) % 5) k.r(x, y, 1, 2, ['#B79CFF', '#FFFFFF', '#8EC5FF', '#FFD35C'][i % 4]); }
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? 22 : 45; if ((i + Math.floor(t / 8)) % 3 === 0) k.disc(96 + Math.cos(a) * q, 54 + Math.sin(a) * q, 2, '#FFFFFF'); }
        k.ctx.fillStyle = 'rgba(183,156,255,.14)'; [-1, 1].forEach((s) => { const a = Math.sin(t / 40) * 24 * s; k.ctx.beginPath(); k.ctx.moveTo(96 + s * 60, 4); k.ctx.lineTo(96 + s * 24 + a, 88); k.ctx.lineTo(96 + s * 52 + a, 88); k.ctx.fill(); });
      },
    },

    /* Cây Tre Vàng: rừng tre vàng lúc nắng chiều, cổng tre và nhà sàn bên suối */
    kite: {
      head: '#FBE7A0', sign: { bg: '#FFF6D2', edge: '#C48A1E', ink: '#6B4A0E' }, floor: ['#A9782E', '#F2C84B'], trim: '#F2C84B',
      env: ['#7E9B3A', '#F6E08E', '#D9A62E'], sticks: ['#F2C84B', '#FFF6D2', '#A8CF6A'], paper: ['#F2C84B', '#A8CF6A', '#FFF0B0', '#7FB24E'], bit: 'leaf',
      trophy(k) {
        [[5, 9], [16, 6], [10, 1]].forEach(([x, y]) => { // ba thân tre
          k.r(x, y, 5, 27 - y, '#E3A92C'); k.r(x + 1, y, 2, 27 - y, '#FFE07A'); k.r(x + 4, y, 1, 27 - y, '#B47C1A');
          for (let j = y + 5; j < 26; j += 6) { k.r(x - 1, j, 7, 1, '#B47C1A'); k.r(x, j + 1, 5, 1, '#FFF2BC'); } k.r(x, y, 5, 1, '#FFF2BC'); k.r(x + 1, y, 3, 1, '#B47C1A');
        });
        [[[15, 9], [22, 3], [19, 9]], [[15, 11], [23, 11], [18, 14]], [[9, 6], [2, 1], [5, 7]], [[6, 14], [0, 13], [4, 18]]].forEach((p, i) => k.poly(p, i % 2 ? '#7FB24E' : '#5C9440'));
        k.r(4, 26, 17, 2, '#C94F3D'); k.r(3, 28, 19, 4, '#5E3F1E'); k.r(3, 28, 19, 1, '#8E6533'); k.r(8, 29, 9, 2, '#FFE07A');
      },
      still(k) {
        k.bands(['#F0B95A', '#F5C768', '#F9D47A', '#FCDF8E', '#FEE9A6', '#FFF1BE', '#FFF6D0', '#F4EFC0'], 0, 10);
        k.disc(96, 48, 23, '#FFF6D2'); k.disc(96, 48, 18, '#FFE07A');
        k.poly([[0, 80], [0, 58], [36, 48], [70, 62], [104, 54], [142, 62], [170, 50], [192, 58], [192, 80]], '#C9C06A'); k.poly([[0, 80], [0, 68], [50, 62], [96, 70], [150, 62], [192, 70], [192, 80]], '#9DAE52');
        for (let i = 0; i < 26; i++) { const x = (i * 7.6) % 192, top = 26 + ((i * 11) % 18); if (x > 60 && x < 128) continue; k.r(x, top, 2, 78 - top, '#B9A94C'); } // tre xa
        k.r(74, 60, 44, 3, '#8E6533'); k.poly([[68, 60], [82, 46], [110, 46], [124, 60]], '#B47C1A'); for (let x = 72; x < 122; x += 5) k.line(x, 59, 84 + (x - 72) * 0.5, 47, '#D9A62E'); k.r(78, 63, 36, 9, '#D9B36A'); k.r(91, 63, 10, 9, '#7A5424'); [78, 88, 102, 112].forEach((x) => k.r(x, 72, 2, 8, '#7A5424')); // nhà sàn
        k.poly([[118, 80], [134, 70], [150, 70], [138, 80]], '#8CC7D6'); k.r(134, 74, 8, 1, '#D8F0F4');
        const stalk = (x, top, w) => { k.r(x, top, w, 80 - top, '#E3A92C'); k.r(x + 1, top, Math.max(1, w - 4), 80 - top, '#FFE07A'); k.r(x + w - 1, top, 1, 80 - top, '#B47C1A'); for (let y = top + 8; y < 80; y += 12) { k.r(x - 1, y, w + 2, 1, '#B47C1A'); k.r(x, y + 1, w, 1, '#FFF2BC'); } };
        [[2, 0, 6], [11, 4, 5], [20, 0, 7], [31, 10, 5], [155, 10, 5], [164, 0, 7], [175, 4, 5], [184, 0, 6]].forEach(([x, t, w]) => stalk(x, t, w));
        k.r(28, 5, 136, 4, '#C48A1E'); k.r(28, 5, 136, 1, '#FFE07A'); for (let x = 40; x < 160; x += 16) k.r(x, 5, 2, 4, '#8E6533'); // xà cổng tre
      },
      live(k, t) {
        [[4, 14], [16, 30], [26, 8], [34, 24], [158, 22], [168, 10], [178, 32], [188, 16], [22, 50], [172, 52], [8, 60], [186, 62]].forEach(([x, y], i) => {
          const w = Math.round(Math.sin((t + i * 25) / 30) * 2), g = i % 2 ? '#7FB24E' : '#5C9440';
          [-1, 1].forEach((s) => { k.poly([[x, y], [x + s * 5, y - 1], [x + s * 11 + w, y + 5], [x + s * 5, y + 3]], g); k.poly([[x, y + 1], [x + s * 3, y + 2], [x + s * 6 + w, y + 10], [x + s * 2, y + 5]], '#A8CF6A'); });
        });
        for (let i = 0; i < 9; i++) { const y = (t * (0.18 + (i % 3) * 0.05) + i * 23) % 84, x = 20 + ((i * 37) % 150) + Math.sin((t + i * 30) / 20) * 6; k.r(x, y, 3, 1, i % 2 ? '#7FB24E' : '#F2C84B'); k.r(x + 1, y + 1, 2, 1, '#5C9440'); } // lá rơi
      },
    },

    /* Màn Ảnh Đỏ: rạp phim cổ điển, màn chiếu đếm ngược, bóng đèn chạy */
    redscreen: {
      head: '#FFC4C4', sign: { bg: '#E8505B', edge: '#FFE48A', ink: '#FFF6DC' }, floor: ['#2A1118', '#FFE48A'], trim: '#FFE48A',
      env: ['#8E1F2D', '#E8505B', '#FFE48A'], sticks: ['#FFE48A', '#FF8A8A', '#FFFFFF'], paper: ['#FFF6DC', '#FFE48A', '#E8505B', '#FFFFFF'], bit: 'corn',
      trophy(k) {
        k.disc(12, 11, 11, '#C2303E'); k.disc(12, 11, 9, '#E8505B'); k.disc(12, 11, 2, '#FFE48A');
        for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * Math.PI * 2) / 5; k.disc(12 + Math.cos(a) * 5.6, 11 + Math.sin(a) * 5.6, 2.4, '#4A1420'); }
        k.r(6, 3, 4, 1, '#FF9C9C'); k.r(4, 5, 2, 2, '#FF9C9C');
        k.poly([[14, 21], [23, 17], [23, 22], [15, 26]], '#33202A'); [[16, 22], [18, 21], [20, 20]].forEach(([x, y]) => k.r(x, y, 1, 2, '#FFF6DC'));
        k.r(10, 21, 4, 5, '#E9A93A'); k.r(5, 25, 14, 3, '#33202A'); for (let x = 5; x < 19; x += 4) k.poly([[x, 28], [x + 2, 25], [x + 4, 25], [x + 2, 28]], '#FFF6DC'); k.r(3, 28, 18, 4, '#33202A'); k.r(6, 29, 12, 2, '#FFE48A');
      },
      still(k) {
        k.r(0, 0, W, 80, '#3A0F1A'); for (let x = 0; x < W; x += 12) for (let y = 0; y < 80; y += 12) k.poly([[x + 6, y + 1], [x + 11, y + 6], [x + 6, y + 11], [x + 1, y + 6]], '#4A1522');
        k.r(40, 28, 112, 50, '#1A0A10'); k.r(43, 31, 106, 44, '#EFE4CB'); k.r(43, 31, 106, 2, '#D8C9A8');
        [0, 158].forEach((x) => { for (let i = 0; i < 34; i += 7) { k.r(x + i, 0, 7, 80, '#B3263A'); k.r(x + i, 0, 2, 80, '#D8404F'); k.r(x + i + 5, 0, 2, 80, '#861A2A'); } });
        for (let x = 0; x < W; x += 24) { k.disc(x + 12, 0, 13, '#C62839', 10); k.disc(x + 12, 0, 10, '#E8505B', 7); k.r(x + 11, 9, 2, 3, '#FFE48A'); }
        [35, 153].forEach((x) => { k.r(x, 20, 5, 60, '#16090E'); for (let y = 21; y < 80; y += 4) k.r(x + 1, y, 3, 2, '#D8C9A8'); }); // cuộn phim
      },
      live(k, t) {
        const p = t % 60, n = 3 - (Math.floor(t / 60) % 3);
        k.disc(96, 53, 19, '#C9B992'); k.disc(96, 53, 17, '#EFE4CB'); k.r(43, 53, 106, 1, '#C9B992'); k.r(96, 31, 1, 44, '#C9B992');
        const a = -Math.PI / 2 + (p / 60) * Math.PI * 2; k.line(96, 53, 96 + Math.cos(a) * 17, 53 + Math.sin(a) * 17, '#8A6A50', 2);
        DIGIT[n].forEach((row, j) => [...row].forEach((c, i) => { if (c === 'a') k.r(90 + i * 4, 43 + j * 4, 4, 4, '#4A1522'); }));
        for (let i = 0; i < 28; i++) { const on = (i + Math.floor(t / 10)) % 3 === 0; k.r(41 + i * 4, 28, 2, 2, on ? '#FFFFFF' : '#E9A93A'); k.r(41 + i * 4, 76, 2, 2, on ? '#FFFFFF' : '#E9A93A'); }
      },
    },

    /* Rắn Xanh: đền cổ trong rừng đêm, rắn lục uốn mình trên cột đá, đom đóm */
    dragon: {
      head: '#C9EBC4', sign: { bg: '#1F6B3C', edge: '#C6E86A', ink: '#F4FFD8' }, floor: ['#274A33', '#8ED06A'], trim: '#C6E86A',
      env: ['#2C7A44', '#8ED06A', '#FFD35C'], sticks: ['#8ED06A', '#C6E86A', '#FFE48A'], paper: ['#8ED06A', '#C6E86A', '#3FA45B', '#FFE48A'], bit: 'petal',
      trophy(k) {
        k.disc(12, 24, 11, '#2C7A44', 4); k.disc(12, 23, 10, '#4DB35F', 3); k.disc(13, 19, 8, '#2C7A44', 4); k.disc(13, 18, 7, '#4DB35F', 3);
        for (let x = 3; x < 21; x += 4) { k.r(x, 23, 2, 2, '#D8F07C'); k.r(x + 1, 25, 1, 1, '#D8F07C'); } for (let x = 8; x < 19; x += 4) k.r(x, 18, 2, 2, '#D8F07C');
        k.line(17, 17, 18, 11, '#2C7A44', 5); k.line(17, 17, 18, 11, '#4DB35F', 4); k.line(18, 11, 14, 6, '#4DB35F', 5); k.line(18, 16, 19, 11, '#D8F07C', 1); // cổ
        k.disc(11, 6, 8, '#2C7A44', 5.5); k.disc(11, 5, 7, '#4DB35F', 4.5); k.r(6, 2, 7, 1, '#9BE089'); k.r(4, 8, 11, 1, '#D8F07C'); // đầu
        k.r(7, 3, 3, 4, '#FFE48A'); k.r(8, 3, 1, 4, '#1B2A1E'); k.r(3, 5, 1, 1, '#1B2A1E'); k.r(1, 9, 3, 1, '#E8505B'); k.r(0, 8, 1, 1, '#E8505B'); k.r(0, 10, 1, 1, '#E8505B'); // mắt, lưỡi
        k.disc(6, 17, 4, '#E9A93A'); k.disc(6, 17, 3, '#FFD35C'); k.r(4, 15, 2, 1, '#FFFFFF');
        k.r(5, 27, 15, 1, '#FFD35C'); k.r(3, 28, 19, 4, '#1C3B28'); k.r(3, 28, 19, 1, '#4C8A5E'); k.r(8, 30, 9, 1, '#FFD35C');
      },
      still(k) {
        k.bands(['#0E2A22', '#113228', '#153B2E', '#1A4635', '#20523D', '#286046', '#326E50', '#3E7D5A'], 0, 10);
        k.disc(96, 46, 27, '#2F6B4E'); k.disc(96, 46, 21, '#F4F7CE'); k.disc(88, 40, 3, '#DDE3A8'); k.disc(103, 53, 4, '#DDE3A8');
        k.poly([[56, 80], [56, 72], [64, 72], [64, 64], [74, 64], [74, 57], [84, 57], [84, 50], [108, 50], [108, 57], [118, 57], [118, 64], [128, 64], [128, 72], [136, 72], [136, 80]], '#24473A'); // đền bậc thang
        [[56, 72, 80], [64, 64, 64], [74, 57, 44], [84, 50, 24]].forEach(([x, y, w]) => k.r(x, y, w, 1, '#5C8F6E')); k.r(91, 58, 10, 22, '#12261E'); k.r(90, 57, 12, 1, '#C6E86A');
        [[14, 0], [160, 1]].forEach(([x]) => { k.r(x, 12, 16, 68, '#5B7A68'); k.r(x + 1, 12, 4, 68, '#83A38E'); k.r(x + 13, 12, 3, 68, '#3E5A4B'); for (let y = 20; y < 78; y += 12) k.r(x, y, 16, 1, '#3E5A4B'); k.r(x - 2, 10, 20, 4, '#83A38E'); k.r(x - 2, 75, 20, 5, '#4A6757'); [[2, 26], [9, 44], [4, 62]].forEach(([dx, y]) => k.r(x + dx, y, 5, 3, '#3FA45B')); }); // cột đá phủ rêu
        for (let i = 0; i < 26; i++) { const x = i * 7.6; k.disc(x + 3, (i * 5) % 5, 7, i % 2 ? '#1F6B3C' : '#2C7A44', 5); k.disc(x + 1, ((i * 5) % 5) - 1, 4, '#4DB35F', 2); } // tán lá
        [[3, 78], [44, 80], [148, 80], [188, 78]].forEach(([x, y]) => [[-9, -10], [-4, -15], [3, -15], [9, -9]].forEach(([dx, dy]) => k.poly([[x - 2, y], [x + dx, y + dy], [x + 2, y]], dx < 0 ? '#2C7A44' : '#3FA45B')));
      },
      live(k, t) {
        // rắn lục bò quanh trăng: thân tròn đều, lưng có hoa văn thoi vàng
        const at = (i) => { const u = t / 52 - i * 0.05; return [84 + Math.cos(u) * 40 + Math.sin(u * 5) * 3, 50 + Math.sin(u) * 15 + Math.cos(u * 6) * 3]; };
        for (let i = 60; i >= 1; i--) { const [x, y] = at(i), q = i > 52 ? 1.6 : i > 40 ? 2.6 : 4; k.disc(x, y, q + 0.6, '#1C5A32'); }
        for (let i = 60; i >= 1; i--) { const [x, y] = at(i), q = i > 52 ? 1 : i > 40 ? 2 : 3; k.disc(x, y, q, '#4DB35F'); if (i % 4 === 0 && i < 50) { k.r(x - 1, y - 1, 2, 2, '#D8F07C'); } }
        const [hx, hy] = at(0), [px] = at(3), f = hx >= px ? 1 : -1;
        k.disc(hx, hy, 6.6, '#1C5A32', 5); k.disc(hx, hy - 0.5, 5.6, '#4DB35F', 4); k.r(hx - 3, hy - 4, 5, 1, '#9BE089'); k.r(hx + (f > 0 ? 1 : -3), hy - 3, 3, 3, '#FFE48A'); k.r(hx + (f > 0 ? 2 : -2), hy - 3, 1, 3, '#1B2A1E');
        if (t % 50 < 24) { k.r(f > 0 ? hx + 6 : hx - 9, hy + 1, 3, 1, '#E8505B'); k.r(hx + f * 9, hy, 1, 1, '#E8505B'); k.r(hx + f * 9, hy + 2, 1, 1, '#E8505B'); }
        for (let i = 0; i < 12; i++) if ((i * 5 + Math.floor(t / 14)) % 4) k.r(36 + ((i * 43) % 122) + Math.sin((t + i * 60) / 40) * 5, 30 + ((i * 17) % 46) + Math.cos((t + i * 40) / 30) * 3, 2, 2, i % 2 ? '#E8FF9A' : '#FFE48A'); // đom đóm
      },
    },
  };
  AA.ART = ART;

  /* ---------- Cúp ---------- */
  const TW = 26, TH = 34;
  const trophies = {};
  AA.trophyCanvas = function (key) {
    if (trophies[key]) return trophies[key];
    const src = document.createElement('canvas'); src.width = TW; src.height = TH;
    const x = src.getContext('2d', { willReadFrequently: true });
    x.translate(1, 1); ART[key].trophy(kit(x));
    // viền ngoài màu mực nâu cho cúp nổi trên mọi nền
    const im = x.getImageData(0, 0, TW, TH), d = im.data, on = (i, j) => i >= 0 && j >= 0 && i < TW && j < TH && d[(j * TW + i) * 4 + 3] > 0 && !edge.has(j * TW + i);
    const edge = new Set();
    for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) if (!on(i, j) && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) { const o = j * TW + i; edge.add(o); d[o * 4] = 43; d[o * 4 + 1] = 29; d[o * 4 + 2] = 38; d[o * 4 + 3] = 255; }
    x.putImageData(im, 0, 0);
    return (trophies[key] = src);
  };
  AA.trophy = (key, h = 68) => `<img class="pixelated shrink-0" src="${AA.trophyCanvas(key).toDataURL()}" width="${Math.round((h * TW) / TH)}" height="${h}" alt="" />`;

  /* ---------- Sân khấu ---------- */
  const stills = {};
  AA.stage = function (ctx, key, t) {
    const a = ART[key];
    if (!stills[key]) { const c = document.createElement('canvas'); c.width = W; c.height = H; a.still(kit(c.getContext('2d'))); stills[key] = c; }
    const k = kit(ctx);
    ctx.drawImage(stills[key], 0, 0);
    a.live(k, t);
    // biển tên
    k.r(46, 8, 100, 19, '#2B1D26'); k.r(47, 9, 98, 17, a.sign.edge); k.r(49, 11, 94, 13, a.sign.bg);
    [47, 144].forEach((x) => [9, 25].forEach((y) => k.r(x, y, 1, 1, '#2B1D26')));
  };
  AA.floor = function (ctx, key) {
    const a = ART[key], k = kit(ctx);
    k.r(0, 80, W, H - 80, '#1E1428'); k.r(14, 80, W - 28, 8, a.floor[0]); k.r(14, 80, W - 28, 2, a.floor[1]);
    k.poly([[68, 88], [124, 88], [145, H + 1], [47, H + 1]], a.trim); k.poly([[71, 88], [121, 88], [141, H + 1], [51, H + 1]], '#C62839'); k.r(72, 88, 48, 2, '#E8505B');
  };
  AA.plinth = function (ctx, key, x, up) {
    const a = ART[key], k = kit(ctx);
    k.r(x - 9, 72, 18, 9, '#2B1D26'); k.r(x - 8, 73, 16, 8, a.floor[0]); k.r(x - 8, 73, 16, 2, a.trim);
    if (up) ctx.drawImage(AA.trophyCanvas(key), x - 13, 40);
  };
  /* Pháo giấy: mỗi lễ một hình */
  const BITS = {
    note: [['.aa', '.a.', 'aa.', 'aa.'], 1], drop: [['.a.', 'aaa', 'aaa', '.a.'], 1], star: [['..a..', 'aaaaa', '.aaa.', '.a.a.'], 1],
    leaf: [['..aa', '.aaa', 'aaa.', 'a...'], 1], corn: [['.aa', 'aaa', 'aa.'], 1], petal: [['.aa', 'aaa', 'a..'], 1],
  };
  AA.bit = (ctx, key, x, y, c) => { const m = BITS[ART[key].bit][0]; ctx.fillStyle = c; for (let j = 0; j < m.length; j++) for (let i = 0; i < m[j].length; i++) if (m[j][i] === 'a') ctx.fillRect(x + i, y + j, 1, 1); };

  /* ---------- Dùng trong giao diện ---------- */
  AA.sign = (key) => { const d = D.AWARDS.find((x) => x.key === key); return `<p class="award-sign font-pixel" style="color:${ART[key].sign.ink}"><span class="award-name">${U.esc(d.short)}</span></p>`; };
  /* Ảnh bìa tĩnh: sân khấu + biển tên + cúp ở giữa */
  AA.banner = function (key) {
    const c = document.createElement('canvas'); c.width = W; c.height = 84; c.className = 'pixelated block w-full';
    const x = c.getContext('2d'); AA.stage(x, key, 30); AA.floor(x, key); AA.plinth(x, key, 96, true);
    const el = U.el(`<div class="award-banner">${AA.sign(key)}</div>`);
    el.appendChild(c);
    return el;
  };
  /* Tên ngắn, tên đầy đủ hoặc khóa đều tra được */
  AA.keyOf = (n) => { const d = D.AWARDS.find((x) => x.key === n || x.short === n || x.name === n); return d ? d.key : null; };
  AA.icon = (n) => { const k = AA.keyOf(n), v = k && G.PixelIcons.get('aw-' + k); return v ? `<span class="px-emoji" style="background-image:url(${v.url})" aria-hidden="true"></span>` : '🏆'; };
  AA.name = (n) => `<b class="award-name">${U.esc(n)}</b>`;
  AA.label = (n) => `${AA.icon(n)} ${AA.name(n)}`;
  /* In đậm tên giải trong một đoạn chữ bất kỳ (đã được làm sạch bằng U.esc) */
  let RX = null;
  AA.bold = function (text) {
    if (!RX) RX = new RegExp(D.AWARDS.flatMap((d) => [d.name, d.short]).sort((a, b) => b.length - a.length).join('|'), 'g');
    return U.esc(text).replace(RX, (m) => `<b class="award-name">${m}</b>`);
  };
})();
