/* Đồ họa riêng cho 10 lễ trao giải: cúp, sân khấu, biển tên, phong bì, pháo giấy.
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
    /* Búp Sen: đầm sen buổi sớm, thủy đình và lá sen */
    lotus: {
      head: '#D5F3E3', sign: { bg: '#F4FFF8', edge: '#4FAE87', ink: '#1F6B52' }, floor: ['#5B9C82', '#BFEBD3'], trim: '#BFEBD3',
      env: ['#4FAE87', '#D5F3E3', '#F58FB4'], sticks: ['#BFEBD3', '#FFFFFF', '#FFB3CC'], paper: ['#FFB3CC', '#FFFFFF', '#BFEBD3', '#F58FB4'], bit: 'petal',
      trophy(k) {
        k.poly([[12, 1], [17, 8], [17, 15], [12, 20], [7, 15], [7, 8]], '#F58FB4'); k.poly([[12, 1], [14, 8], [14, 15], [12, 20], [10, 15], [10, 8]], '#FFD6E4');
        k.poly([[3, 7], [9, 12], [12, 20], [6, 19], [2, 13]], '#F9B3CB'); k.poly([[21, 7], [15, 12], [12, 20], [18, 19], [22, 13]], '#E8759F'); k.poly([[3, 7], [6, 12], [8, 18], [5, 17], [3, 13]], '#FFE6EF'); k.r(12, 4, 1, 10, '#FFFFFF');
        k.disc(12, 22, 9, '#3E9C74', 3); k.disc(12, 21, 8, '#6CC79B', 2); k.r(11, 23, 3, 4, '#3E9C74');
        k.r(6, 26, 13, 2, '#FFE48A'); k.r(4, 28, 17, 4, '#2F6E57'); k.r(4, 28, 17, 1, '#6CC79B'); k.r(9, 30, 7, 1, '#FFE48A');
      },
      still(k) {
        k.bands(['#A9DDE8', '#B9E5E8', '#C9ECE6', '#D9F3E4', '#E8F8E2', '#F5FBE0', '#FFF6D6', '#FFEBCB'], 0, 7);
        k.disc(136, 40, 9, '#FFFBE8'); k.poly([[0, 54], [22, 38], [48, 50], [80, 40], [112, 52], [150, 42], [192, 54]], '#A8D8C4'); k.poly([[0, 56], [40, 48], [90, 54], [140, 48], [192, 56]], '#86C5A8');
        k.r(0, 54, W, 26, '#7FC8C4'); k.r(0, 54, W, 1, '#E8FFFA'); for (let i = 0; i < 26; i++) k.r((i * 47) % 188, 57 + ((i * 13) % 22), 6, 1, '#A9E0DB');
        k.poly([[66, 46], [76, 36], [116, 36], [126, 46], [130, 43], [128, 49], [64, 49], [62, 43]], '#C9594A'); k.r(76, 35, 40, 2, '#E8806E'); k.poly([[80, 35], [86, 29], [106, 29], [112, 35]], '#C9594A'); [74, 88, 102, 116].forEach((x) => k.r(x, 49, 2, 20, '#8A3B32')); k.r(68, 66, 56, 3, '#A9705A'); k.r(72, 69, 3, 7, '#8A3B32'); k.r(117, 69, 3, 7, '#8A3B32'); // thủy đình
        [[14, 68, 12], [40, 74, 10], [174, 66, 13], [152, 75, 10], [60, 77, 7], [132, 77, 7]].forEach(([x, y, r]) => { k.disc(x, y, r, '#3E9C74', r / 2.6); k.disc(x - 1, y - 1, r - 2, '#6CC79B', r / 3.4); k.r(x, y - 2, r - 2, 1, '#3E9C74'); });
        [[24, 40], [6, 48], [184, 40], [164, 50], [46, 56], [148, 58]].forEach(([x, y]) => { for (let j = y; j < 76; j++) k.r(x + Math.round(Math.sin(j / 9)), j, 1, 1, '#3E9C74'); k.poly([[x, y - 11], [x + 5, y - 3], [x, y + 3], [x - 5, y - 3]], '#F58FB4'); k.poly([[x, y - 11], [x + 2, y - 3], [x, y + 3], [x - 2, y - 3]], '#FFD6E4'); k.poly([[x - 8, y - 5], [x - 2, y - 1], [x, y + 3], [x - 6, y + 1]], '#F9B3CB'); k.poly([[x + 8, y - 5], [x + 2, y - 1], [x, y + 3], [x + 6, y + 1]], '#E8759F'); });
      },
      live(k, t) {
        for (let i = 0; i < 5; i++) { const r = (t / 6 + i * 9) % 20, x = 30 + ((i * 53) % 140), y = 62 + ((i * 7) % 14); if (r < 14) { k.r(x - r, y, 2, 1, '#E8FFFA'); k.r(x + r, y, 2, 1, '#E8FFFA'); } }
        [[60, 30], [122, 56]].forEach(([x, y], i) => { const cx = x + Math.sin((t + i * 80) / 34) * 16, cy = y + Math.cos((t + i * 50) / 22) * 5, f = t % 8 < 4; k.r(cx, cy, 1, 7, '#D9453A'); k.r(cx - 5, cy + (f ? 1 : 0), 11, 1, '#FFFFFF'); k.r(cx - 4, cy + 3, 9, 1, '#E8FFFA'); }); // chuồn chuồn
        for (let i = 0; i < 6; i++) { const y = (t * 0.2 + i * 17) % 80; k.r(20 + ((i * 31) % 150) + Math.sin((t + i * 30) / 18) * 6, y, 2, 2, '#FFB3CC'); }
      },
    },

    /* Ong Vàng: trường quay truyền hình vách tổ ong, đèn LED, ong bay */
    bee: {
      head: '#FFD9A3', sign: { bg: '#33201A', edge: '#FFB03A', ink: '#FFDF9E' }, floor: ['#5A3420', '#FFB03A'], trim: '#FFB03A',
      env: ['#E88A1E', '#FFD27A', '#33201A'], sticks: ['#FFB03A', '#FFE48A', '#FFFFFF'], paper: ['#FFB03A', '#FFE48A', '#33201A', '#FFFFFF'], bit: 'hex',
      trophy(k) {
        k.poly([[12, 13], [20, 17], [20, 24], [12, 28], [4, 24], [4, 17]], '#E88A1E'); k.poly([[12, 15], [18, 18], [18, 23], [12, 26], [6, 23], [6, 18]], '#FFC352'); k.poly([[12, 18], [15, 19], [15, 22], [12, 24], [9, 22], [9, 19]], '#E88A1E');
        k.disc(5, 5, 5, '#E3F6FF', 4); k.disc(19, 5, 5, '#E3F6FF', 4); k.disc(5, 5, 3, '#FFFFFF', 2); k.disc(19, 5, 3, '#FFFFFF', 2);
        k.disc(12, 10, 7, '#33201A', 6); k.disc(12, 10, 6, '#FFC83D', 5); k.r(6, 11, 12, 2, '#33201A'); k.r(8, 14, 8, 1, '#33201A'); k.r(9, 8, 1, 2, '#33201A'); k.r(14, 8, 1, 2, '#33201A'); k.r(8, 6, 3, 1, '#FFE9A8'); k.line(10, 4, 8, 1, '#33201A'); k.line(14, 4, 16, 1, '#33201A'); k.r(7, 0, 2, 2, '#FFC83D'); k.r(16, 0, 2, 2, '#FFC83D');
        k.r(5, 27, 15, 1, '#FFE9A8'); k.r(3, 28, 19, 4, '#33201A'); k.r(3, 28, 19, 1, '#6B4530'); k.r(8, 30, 9, 1, '#FFC83D');
      },
      still(k) {
        k.r(0, 0, W, 80, '#2B1A16');
        for (let j = 0; j < 8; j++) for (let i = 0; i < 14; i++) { const x = i * 15 + (j % 2) * 7.5 - 4, y = j * 11 + 2, v = (i * 7 + j * 5) % 6; k.poly([[x, y - 7], [x + 7, y - 3], [x + 7, y + 4], [x, y + 8], [x - 7, y + 4], [x - 7, y - 3]], '#1C100E'); k.poly([[x, y - 6], [x + 6, y - 3], [x + 6, y + 3], [x, y + 6], [x - 6, y + 3], [x - 6, y - 3]], ['#8A4A1C', '#B8691F', '#6B3A1C', '#D98A2B', '#7A421C', '#A35B1E'][v]); if (v === 3) k.r(x - 3, y - 3, 4, 1, '#FFD27A'); }
        k.r(56, 32, 80, 46, '#1C100E'); k.r(58, 34, 76, 42, '#FFB03A'); k.r(60, 36, 72, 38, '#4A2A5A'); k.disc(96, 58, 17, '#6B3F80'); k.r(60, 66, 72, 8, '#33203F'); k.star(96, 54, 10, '#FFE48A'); // màn hình lớn
        [[40, '#E8505B'], [142, '#4DA6C9']].forEach(([x, c]) => { k.r(x, 58, 14, 14, c); k.r(x, 54, 14, 6, c); k.r(x - 2, 62, 3, 12, c); k.r(x + 13, 62, 3, 12, c); k.r(x + 1, 56, 5, 1, '#FFFFFF'); k.r(x, 74, 2, 6, '#1C100E'); k.r(x + 12, 74, 2, 6, '#1C100E'); }); // ghế khách mời
        k.r(12, 52, 16, 11, '#3A3240'); k.r(14, 54, 8, 7, '#6E6480'); k.r(28, 55, 5, 5, '#1C100E'); k.disc(33, 57, 2, '#8EC5FF'); k.line(19, 63, 11, 80, '#1C100E', 2); k.line(20, 63, 28, 80, '#1C100E', 2); k.r(16, 49, 8, 3, '#1C100E'); // máy quay
        k.r(0, 0, W, 5, '#1C100E'); for (let x = 6; x < W; x += 16) { k.r(x, 3, 8, 5, '#4A3A34'); k.r(x + 1, 7, 6, 2, '#FFE9A8'); }
      },
      live(k, t) {
        k.disc(14, 51, 1.5, t % 40 < 20 ? '#FF4D4D' : '#6B1A1A');
        for (let i = 0; i < 18; i++) { const on = (i + Math.floor(t / 9)) % 3 === 0; k.r(58 + i * 4.3, 33, 2, 2, on ? '#FFFFFF' : '#E88A1E'); k.r(58 + i * 4.3, 75, 2, 2, on ? '#FFFFFF' : '#E88A1E'); }
        for (let i = 0; i < 7; i++) { const h = 3 + Math.abs(Math.sin(t / 10 + i)) * 9; k.r(66 + i * 9, 74 - h, 6, h, ['#FF8FA3', '#FFD35C', '#8EF0D0'][i % 3]); }
        [[40, 34, 26], [150, 40, 31], [100, 30, 38]].forEach(([x, y, v], i) => { const cx = x + Math.sin((t + i * 60) / v) * 20, cy = y + Math.cos((t + i * 44) / (v / 2)) * 7, f = t % 6 < 3; k.disc(cx - 1, cy - 3, 2, '#E3F6FF', f ? 2 : 1); k.disc(cx + 3, cy - 3, 2, '#E3F6FF', f ? 1 : 2); k.disc(cx, cy, 4, '#33201A', 3); k.disc(cx, cy, 3, '#FFC83D', 2); k.r(cx, cy - 2, 1, 4, '#33201A'); k.r(cx + 2, cy - 1, 1, 2, '#33201A'); });
      },
    },

    /* Quả Cầu Pha Lê: đại sảnh băng, bản đồ thế giới bằng đèn, lá cờ các nước */
    globe: {
      head: '#E3F2FA', sign: { bg: '#0E2A4A', edge: '#BDEBFF', ink: '#EAFBFF' }, floor: ['#5F86A8', '#EAFBFF'], trim: '#EAFBFF',
      env: ['#7FB4D9', '#F4FBFF', '#C9A24A'], sticks: ['#EAFBFF', '#BDEBFF', '#FFE9A8'], paper: ['#FFFFFF', '#BDEBFF', '#D9E4F0', '#FFE9A8'], bit: 'gem',
      trophy(k) {
        k.disc(12, 11, 11, '#6FA9D6'); k.disc(12, 11, 10, '#BDEBFF'); k.disc(12, 12, 8, '#9AD4F5'); k.poly([[5, 6], [11, 4], [13, 8], [9, 11], [10, 15], [7, 17], [4, 11]], '#F4FBFF'); k.poly([[15, 7], [20, 9], [20, 14], [16, 17], [14, 12]], '#F4FBFF');
        k.r(6, 3, 4, 1, '#FFFFFF'); k.r(4, 5, 2, 3, '#FFFFFF'); k.line(1, 14, 23, 8, '#5B93C4'); k.line(17, 19, 19, 17, '#5B93C4');
        k.poly([[5, 20], [9, 23], [15, 23], [19, 20], [17, 26], [7, 26]], '#D9E4F0'); k.poly([[5, 20], [9, 23], [9, 26], [7, 26]], '#FFFFFF'); k.poly([[19, 20], [15, 23], [15, 26], [17, 26]], '#9FB3C9');
        k.r(6, 26, 13, 2, '#C9A24A'); k.r(4, 28, 17, 4, '#1B3A5C'); k.r(4, 28, 17, 1, '#6FA9D6'); k.r(9, 30, 7, 1, '#FFE9A8');
      },
      still(k) {
        k.bands(['#0E2340', '#12305A', '#173E70', '#1E4E86', '#285F9A', '#3673AE', '#4A8AC0', '#66A3D2'], 0, 10);
        [[52, 40], [60, 37], [56, 46], [64, 44], [68, 38], [60, 52], [63, 58], [66, 64], [90, 38], [96, 36], [94, 42], [100, 40], [92, 50], [96, 54], [98, 60], [104, 46], [110, 36], [116, 40], [122, 37], [112, 44], [120, 46], [126, 42], [130, 50], [134, 62], [128, 64], [72, 44], [104, 38], [118, 52]].forEach(([x, y]) => { k.r(x, y, 5, 3, '#8CC4EA'); k.r(x + 1, y - 2, 3, 2, '#6FA9D6'); }); // bản đồ thế giới
        [0, 10, 20, 166, 176, 186].forEach((x, i) => { const top = [8, 26, 44, 44, 26, 8][i]; k.poly([[x, 80], [x, top + 6], [x + 4, top], [x + 9, top + 6], [x + 9, 80]], '#BDE3F5'); k.poly([[x + 4, top], [x + 9, top + 6], [x + 9, 80], [x + 6, 80]], '#7FB4D9'); k.r(x + 1, top + 8, 1, 68 - top, '#FFFFFF'); }); // cột pha lê
        k.poly([[78, 80], [84, 70], [108, 70], [114, 80]], '#DCEEFA'); k.r(84, 70, 24, 1, '#FFFFFF'); k.r(81, 75, 30, 1, '#9AC4E0');
        [[34, '#E8505B', '#FFD35C'], [42, '#FFFFFF', '#E8505B'], [50, '#3F7FD0', '#FFFFFF'], [138, '#4DB35F', '#FFFFFF'], [146, '#FFD35C', '#3F7FD0'], [130, '#FF9A4D', '#4DB35F']].forEach(([x, a, b]) => { k.r(x, 58, 1, 22, '#D9E4F0'); k.r(x + 1, 58, 6, 5, a); k.r(x + 3, 60, 2, 1, b); }); // cờ
        k.r(0, 0, W, 4, '#0A1A30'); for (let x = 4; x < W; x += 8) { const h = 3 + ((x * 7) % 6); k.r(x, 4, 2, h, '#BDEBFF'); k.r(x, 4 + h, 2, 2, '#FFFFFF'); } // đèn pha lê
      },
      live(k, t) {
        const cities = [[56, 41], [98, 38], [124, 40], [96, 54], [132, 62], [66, 62]];
        cities.forEach(([x, y], i) => { const r = ((t + i * 18) % 60) / 10; k.r(x, y, 2, 2, '#FFE9A8'); if (r < 5) { k.r(x - r, y, 1, 1, '#FFFFFF'); k.r(x + 1 + r, y, 1, 1, '#FFFFFF'); k.r(x, y - r, 1, 1, '#FFFFFF'); k.r(x, y + 1 + r, 1, 1, '#FFFFFF'); } });
        const u = (t / 90) % 1, i = Math.floor(t / 90) % cities.length, [x0, y0] = cities[i], [x1, y1] = cities[(i + 1) % cities.length], px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 14, f = x1 > x0 ? 1 : -1; // máy bay
        k.r(px - 3, py, 7, 2, '#FFFFFF'); k.r(px - 1, py - 2, 2, 6, '#EAFBFF'); k.r(px - f * 3, py - 2, 1, 2, '#E8505B');
        for (let j = 0; j < 14; j++) { const y = (t * 0.22 + j * 19) % 80; k.r((j * 41) % 190 + Math.sin((t + j * 20) / 24) * 3, y, 1, 1, '#FFFFFF'); }
      },
    },

    /* Phượng Hoàng Lửa: đỉnh núi lửa vàng son, phượng hoàng sải cánh giữa biển lửa */
    phoenix: {
      head: '#FFC79A', sign: { bg: '#5A0F12', edge: '#FFC23D', ink: '#FFEDB8' }, floor: ['#6B1A14', '#FFC23D'], trim: '#FFC23D',
      env: ['#B3261E', '#FF8A3D', '#FFE48A'], sticks: ['#FF8A3D', '#FFD35C', '#FFF6D2'], paper: ['#FF8A3D', '#FFD35C', '#E8402A', '#FFF6D2'], bit: 'flame',
      trophy(k) {
        [[-1], [1]].forEach(([d]) => { const X = (x) => 12 + d * x; // hai cánh
          k.poly([[X(2), 18], [X(4), 9], [X(11), 1], [X(12), 8], [X(10), 14], [X(6), 19]], '#D93A22'); k.poly([[X(3), 17], [X(5), 10], [X(10), 4], [X(10), 9], [X(8), 14], [X(5), 18]], '#FF8A3D'); k.poly([[X(3), 16], [X(6), 11], [X(8), 9], [X(7), 13], [X(5), 17]], '#FFD35C'); });
        k.poly([[12, 8], [16, 15], [14, 24], [12, 27], [10, 24], [8, 15]], '#E8502A'); k.poly([[12, 11], [14, 16], [12, 23], [10, 16]], '#FFD35C');
        k.disc(12, 6, 3, '#FF8A3D'); k.r(11, 5, 1, 1, '#33121A'); k.r(13, 5, 1, 1, '#33121A'); k.r(12, 7, 1, 2, '#FFF0B8'); k.r(12, 0, 1, 3, '#FFD35C'); k.r(10, 1, 1, 2, '#FF8A3D'); k.r(14, 1, 1, 2, '#FF8A3D');
        [[6, 24], [9, 22], [16, 22], [19, 24]].forEach(([x, y]) => { k.poly([[x, y - 5], [x + 2, y], [x + 1, 27], [x - 1, 27], [x - 2, y]], '#FF8A3D'); k.r(x, y, 1, 3, '#FFE48A'); });
        k.r(5, 26, 15, 2, '#FFD35C'); k.r(3, 28, 19, 4, '#5A0F12'); k.r(3, 28, 19, 1, '#B3261E'); k.r(8, 29, 9, 2, '#FFD35C'); k.r(10, 30, 5, 1, '#B3261E');
      },
      still(k) {
        k.bands(['#3A0A1E', '#5A1020', '#7E1A20', '#A32A20', '#C94322', '#E5652A', '#F58A38', '#FFB04D'], 0, 10);
        k.disc(96, 52, 30, '#F58A38'); k.disc(96, 52, 24, '#FFC85C'); k.disc(96, 52, 17, '#FFF0B0');
        k.poly([[0, 80], [0, 58], [20, 48], [44, 66], [62, 80]], '#4A1018'); k.poly([[192, 80], [192, 58], [172, 48], [148, 66], [130, 80]], '#4A1018'); k.line(20, 49, 26, 62, '#FF8A3D', 2); k.line(26, 62, 24, 78, '#FFD35C', 2); k.line(172, 49, 166, 62, '#FF8A3D', 2); k.line(166, 62, 168, 78, '#FFD35C', 2);
        [4, 174].forEach((x) => { k.r(x, 8, 14, 72, '#8E1F1C'); k.r(x + 2, 8, 3, 72, '#C9392C'); k.r(x + 11, 8, 3, 72, '#5A0F12'); for (let y = 16; y < 76; y += 15) { k.r(x - 1, y, 16, 3, '#FFC23D'); k.r(x - 1, y + 2, 16, 1, '#B87A1C'); } k.r(x - 3, 6, 20, 4, '#FFC23D'); k.r(x - 3, 75, 20, 5, '#D99A2B'); }); // cột son
        k.r(0, 0, W, 4, '#5A0F12'); for (let x = 0; x < W; x += 12) { k.poly([[x, 4], [x + 6, 9], [x + 12, 4]], '#B3261E'); k.r(x + 5, 6, 2, 2, '#FFC23D'); } k.r(0, 4, W, 1, '#FFC23D');
        [36, 152].forEach((x) => { k.poly([[x - 6, 66], [x + 6, 66], [x + 4, 72], [x - 4, 72]], '#D99A2B'); k.r(x - 6, 65, 13, 1, '#FFE48A'); k.r(x - 1, 72, 3, 8, '#8E5A1C'); }); // chậu lửa
      },
      live(k, t) {
        const flame = (x, y, h, i) => { const f = Math.sin(t / 5 + i * 2) * 2; k.poly([[x - 5, y], [x - 4, y - h * 0.5], [x + f, y - h], [x + 4, y - h * 0.5], [x + 5, y]], '#E8402A'); k.poly([[x - 3, y], [x - 2, y - h * 0.4], [x + f * 0.6, y - h * 0.75], [x + 3, y - h * 0.4], [x + 3, y]], '#FF8A3D'); k.poly([[x - 1, y], [x + f * 0.3, y - h * 0.45], [x + 2, y]], '#FFE48A'); };
        flame(36, 66, 16 + Math.sin(t / 7) * 2, 0); flame(152, 66, 16 + Math.cos(t / 7) * 2, 1);
        // phượng hoàng vỗ cánh
        const cy = 46 + Math.sin(t / 24) * 2, w = Math.sin(t / 11) * 9;
        [-1, 1].forEach((d) => { const X = (x) => 96 + d * x;
          k.poly([[X(2), cy + 5], [X(8), cy - 5], [X(22), cy - 12 - w], [X(38), cy - 9 - w], [X(34), cy - 1 - w * 0.6], [X(28), cy + 4 - w * 0.4], [X(20), cy + 7], [X(8), cy + 9]], '#B3261E');
          k.poly([[X(3), cy + 4], [X(9), cy - 3], [X(22), cy - 9 - w], [X(33), cy - 7 - w], [X(27), cy - 1 - w * 0.6], [X(18), cy + 4], [X(8), cy + 7]], '#F2652E');
          k.poly([[X(4), cy + 3], [X(10), cy - 1], [X(22), cy - 6 - w * 0.9], [X(17), cy + 1], [X(8), cy + 5]], '#FFD35C');
          k.line(X(2), cy + 12, X(11 + w * 0.3), cy + 27, '#F2652E', 2); k.disc(X(11 + w * 0.3), cy + 28, 2, '#FFD35C'); });
        k.poly([[96, cy - 6], [101, cy + 3], [98, cy + 14], [96, cy + 30], [94, cy + 14], [91, cy + 3]], '#E8402A'); k.poly([[96, cy], [99, cy + 5], [96, cy + 14], [93, cy + 5]], '#FFD35C'); k.disc(96, cy - 8, 4, '#F2652E'); k.r(94, cy - 9, 1, 2, '#33121A'); k.r(97, cy - 9, 1, 2, '#33121A'); k.r(95, cy - 7, 2, 2, '#FFE48A'); k.r(95, cy - 16, 1, 4, '#FFD35C'); k.r(97, cy - 15, 1, 3, '#FFD35C');
        for (let i = 0; i < 16; i++) { const y = 80 - ((t * (0.3 + (i % 3) * 0.1) + i * 13) % 74); k.r(24 + ((i * 37) % 146) + Math.sin((t + i * 30) / 16) * 4, y, i % 3 ? 1 : 2, i % 3 ? 1 : 2, i % 2 ? '#FFE48A' : '#FF8A3D'); } // tàn lửa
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
  AA.trophy = (key, h = 68) => `<img class="pixelated shrink-0" src="${G.Crisp.up(AA.trophyCanvas(key)).toDataURL()}" style="image-rendering:auto" width="${Math.round((h * TW) / TH)}" height="${h}" alt="" />`;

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
    hex: [['.a.', 'aaa', 'aaa', '.a.'], 1], gem: [['.a.', 'aaa', '.a.'], 1], flame: [['.a.', '.aa', 'aaa', '.a.'], 1],
  };
  AA.bit = (ctx, key, x, y, c) => { const m = BITS[ART[key].bit][0]; ctx.fillStyle = c; for (let j = 0; j < m.length; j++) for (let i = 0; i < m[j].length; i++) if (m[j][i] === 'a') ctx.fillRect(x + i, y + j, 1, 1); };

  /* ---------- Dùng trong giao diện ---------- */
  AA.sign = (key) => { const d = D.AWARDS.find((x) => x.key === key); return `<p class="award-sign font-pixel" style="color:${ART[key].sign.ink}"><span class="award-name">${U.esc(d.short)}</span></p>`; };
  /* Ảnh bìa tĩnh: sân khấu + biển tên + cúp ở giữa */
  AA.banner = function (key) {
    const c = document.createElement('canvas'); c.className = 'pixelated block w-full';
    const x = G.Crisp.stage(c, W, 84); AA.stage(x, key, 30); AA.floor(x, key); AA.plinth(x, key, 96, true); x.flush();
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
