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
  const DRAGON = [
    '..h.........h..',
    '..hh.......hh..',
    '...hh.....hh...',
    '.m..bbbbbbb..m.',
    '.mmbbbllbbbbmm.',
    '..mbbbbbbbbbm..',
    '.mmbwkbbbwkbmm.',
    '..mbwkbbbwkbm..',
    '...bbbbbbbbb...',
    '..gblllllllbg..',
    '.g.blnlllnlb.g.',
    '.g.blllllllb.g.',
    '....brrrrrb....',
    '....bwbbbwb....',
    '.....bbbbb.....',
  ];
  const DRAGON_PAL = { h: '#FFD35C', b: '#3F7FD0', l: '#A9D8FF', m: '#2BB3A3', w: '#FFFFFF', k: '#1B2440', g: '#FFE9A8', n: '#2B5CA8', r: '#E8505B' };

  const ART = {
    /* Giai Điệu Vàng: nhà hát gỗ ấm, dàn ống đại phong cầm, nốt nhạc vàng */
    melody: {
      head: '#FFE9A8', sign: { bg: '#FFF1C4', edge: '#B57F26', ink: '#5A3312' }, floor: ['#7A4B2A', '#A56D3F'], trim: '#FFD35C',
      env: ['#D9A62E', '#FFD978', '#8A3B2A'], sticks: ['#FFD35C', '#FFF0B8', '#FFB65C'], paper: ['#FFD35C', '#FFF0B8', '#E9A93A', '#FFFFFF'], bit: 'note',
      trophy(k) {
        k.r(7, 5, 3, 16, '#E9A93A'); k.r(18, 3, 3, 16, '#E9A93A'); k.r(7, 5, 1, 16, '#FFF0B8'); k.r(18, 3, 1, 16, '#FFF0B8');
        k.poly([[7, 4], [21, 1], [21, 6], [7, 9]], '#FFD35C'); k.poly([[7, 4], [21, 1], [21, 2], [7, 5]], '#FFF0B8');
        k.disc(6, 21, 4, '#FFD35C', 3); k.disc(17, 19, 4, '#FFD35C', 3); k.r(4, 19, 2, 1, '#FFF0B8'); k.r(15, 17, 2, 1, '#FFF0B8');
        k.r(10, 22, 4, 5, '#E9A93A'); k.r(6, 26, 13, 2, '#FFD35C'); k.r(4, 28, 17, 4, '#7E4A2E'); k.r(4, 28, 17, 1, '#B07A52'); k.r(9, 29, 7, 2, '#FFD35C');
      },
      still(k) {
        k.r(0, 0, W, 80, '#4A2A1C');
        for (let x = 0; x < W; x += 16) { k.r(x, 0, 15, 80, '#5A3524'); k.r(x + 2, 4, 11, 70, '#643D2A'); }
        k.disc(96, 50, 56, '#7A4B2E', 46); k.r(40, 50, 112, 30, '#7A4B2E');
        for (let i = 0; i < 15; i++) { const a = Math.abs(i - 7), x = 49 + i * 6.4, y = 26 + (7 - a) * 1.4 + (a > 4 ? (a - 4) * -3 : 0); k.r(x, y, 5, 74 - y, '#C98F35'); k.r(x + 1, y, 2, 74 - y, '#FFE08A'); k.r(x + 4, y, 1, 74 - y, '#9A6622'); k.r(x + 1, 62, 3, 4, '#5A3312'); }
        k.r(46, 72, 100, 8, '#5A3524'); k.r(46, 72, 100, 2, '#E9A93A');
        [[4, 0], [160, 1]].forEach(([x]) => [24, 50].forEach((y) => { // ban công
          k.r(x + 2, y, 24, 14, '#2E1912'); k.disc(x + 9, y + 9, 3, '#6A4332'); k.disc(x + 19, y + 9, 3, '#6A4332');
          k.r(x, y + 12, 28, 8, '#A8323E'); k.r(x, y + 12, 28, 1, '#FFD35C'); k.r(x, y + 19, 28, 1, '#E9A93A'); for (let i = 3; i < 28; i += 6) k.r(x + i, y + 14, 2, 4, '#FFD35C');
        }));
        for (let x = 0; x < W; x += 16) k.disc(x + 8, 0, 9, '#8A2433', 7); k.r(0, 0, W, 2, '#FFD35C'); for (let x = 0; x < W; x += 16) k.r(x + 7, 6, 2, 3, '#FFD35C');
        k.r(24, 64, 24, 8, '#20120F'); k.poly([[26, 63], [46, 63], [44, 50], [32, 54]], '#2E1B17'); k.r(24, 70, 10, 1, '#FFFFFF'); k.r(26, 72, 2, 8, '#20120F'); k.r(43, 72, 2, 8, '#20120F'); // đàn dương cầm
      },
      live(k, t) {
        for (let i = 0; i < 6; i++) { const p = ((t * 0.35 + i * 22) % 64), x = 40 + ((i * 41) % 112) + Math.sin((t + i * 40) / 18) * 4; k.map(x, 74 - p, i % 2 ? NOTE : NOTE2, { a: p > 52 ? '#E9A93A' : '#FFF0B8' }); }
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
      head: '#FFC9D6', sign: { bg: '#3A1D5C', edge: '#FF8FC0', ink: '#FFE3F0' }, floor: ['#4A2A78', '#FF8FC0'], trim: '#FFD35C',
      env: ['#D9508C', '#FF9DC4', '#FFD35C'], sticks: ['#FF9DC4', '#FFFFFF', '#C7A6FF', '#FFD35C'], paper: ['#FF9DC4', '#FFD35C', '#C7A6FF', '#FFFFFF'], bit: 'star',
      trophy(k) {
        k.star(12, 11, 12, '#F06BA0', 0.5); k.star(12, 11, 9, '#FF9DC4', 0.5); k.poly([[12, 1], [12, 11], [9, 8]], '#FFE3F0'); k.poly([[1, 8], [12, 11], [8, 7]], '#FFD0E0'); k.disc(12, 12, 3, '#FFD35C'); k.r(11, 10, 1, 2, '#FFFFFF');
        k.poly([[10, 19], [14, 19], [16, 27], [8, 27]], '#C7E8FF'); k.r(11, 19, 1, 8, '#FFFFFF'); k.r(13, 21, 1, 6, '#8EBBEA');
        k.r(6, 26, 12, 2, '#FFD35C'); k.r(4, 28, 16, 2, '#7A4FC0'); k.r(2, 30, 20, 2, '#5A3596'); k.r(4, 28, 16, 1, '#B996F0');
      },
      still(k) {
        k.bands(['#160B30', '#1C0F3C', '#241348', '#2D1756', '#371C64', '#432272', '#502A80', '#5E328C'], 0, 10);
        for (let j = 0; j < 4; j++) { k.r(0, 30 + j * 11, 44, 1, '#6A3DA0'); k.r(148, 30 + j * 11, 44, 1, '#6A3DA0'); }
        k.star(96, 54, 47, '#FF8FC0', 0.5); k.star(96, 54, 43, '#371C64', 0.5); k.star(96, 54, 36, '#7A3F9E', 0.5); k.star(96, 54, 33, '#4B2580', 0.5);
        [[6, 0], [156, 1]].forEach(([x, f]) => { k.r(x, 10, 30, 19, '#120824'); k.r(x + 1, 11, 28, 17, '#FF9DC4'); k.r(x + 1, 20, 28, 8, '#C7A6FF'); k.disc(x + 15, 19, 5, '#5A2A6E'); k.r(x + 8, 23, 14, 5, '#5A2A6E'); k.r(x + (f ? 20 : 8), 17, 2, 7, '#FFFFFF'); }); // màn hình LED
        k.r(0, 0, W, 5, '#2A2340'); for (let x = 0; x < W; x += 8) { k.line(x, 0, x + 4, 4, '#6E6490'); k.line(x + 4, 4, x + 8, 0, '#6E6490'); }
      },
      live(k, t) {
        for (let i = 0; i < 88; i++) { const s = i % 2, x = (s ? 148 : 0) + ((i * 29) % 44), y = 33 + ((i * 17) % 44); if ((i * 7 + Math.floor(t / 12)) % 5) k.r(x, y, 1, 2, ['#FF9DC4', '#FFFFFF', '#C7A6FF', '#FFD35C'][i % 4]); }
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? 22 : 45; if ((i + Math.floor(t / 8)) % 3 === 0) k.disc(96 + Math.cos(a) * q, 54 + Math.sin(a) * q, 2, '#FFFFFF'); }
        k.ctx.fillStyle = 'rgba(255,157,196,.14)'; [-1, 1].forEach((s) => { const a = Math.sin(t / 40) * 24 * s; k.ctx.beginPath(); k.ctx.moveTo(96 + s * 60, 4); k.ctx.lineTo(96 + s * 24 + a, 88); k.ctx.lineTo(96 + s * 52 + a, 88); k.ctx.fill(); });
      },
    },

    /* Cánh Diều Bạc: trời xanh bạc, diều bay trên mái đình làng, lũy tre */
    kite: {
      head: '#DCE6F3', sign: { bg: '#F4F8FD', edge: '#7C93B5', ink: '#33496B' }, floor: ['#8B9BB5', '#C9D6E8'], trim: '#FFFFFF',
      env: ['#7C93B5', '#DCE6F3', '#5A7FB8'], sticks: ['#FFFFFF', '#C9D6E8', '#8EC5FF'], paper: ['#FFFFFF', '#C9D6E8', '#9DB7DA', '#FFE9A8'], bit: 'kite',
      trophy(k) {
        k.poly([[13, 0], [22, 9], [13, 21], [4, 9]], '#B9C7DB'); k.poly([[13, 0], [13, 9], [4, 9]], '#F4F8FD'); k.poly([[13, 9], [22, 9], [13, 21]], '#8EA3C2'); k.poly([[13, 9], [13, 21], [4, 9]], '#D3DEEC');
        k.line(13, 1, 13, 20, '#5E7596'); k.line(5, 9, 21, 9, '#5E7596'); k.disc(13, 9, 2, '#FFD978');
        k.line(12, 21, 9, 24, '#5E7596'); k.line(9, 24, 5, 24, '#5E7596'); k.line(5, 24, 2, 20, '#5E7596'); k.line(2, 20, 2, 16, '#5E7596');
        [[8, 23], [4, 22], [1, 17]].forEach(([x, y]) => { k.r(x - 1, y - 1, 2, 3, '#6FA8E8'); k.r(x + 2, y - 1, 2, 3, '#6FA8E8'); k.r(x + 1, y, 1, 1, '#FFFFFF'); });
        k.r(12, 20, 3, 7, '#A9B9D0'); k.r(12, 20, 1, 7, '#F4F8FD'); k.r(7, 26, 13, 2, '#D3DEEC'); k.r(5, 28, 17, 4, '#3E5478'); k.r(5, 28, 17, 1, '#6F88B0'); k.r(10, 29, 7, 2, '#D3DEEC');
      },
      still(k) {
        k.bands(['#6F8FBE', '#7F9DC8', '#90ACD2', '#A2BBDC', '#B5CAE5', '#C8D9ED', '#DAE6F4', '#E9F1F9'], 0, 10);
        k.disc(150, 34, 9, '#FFFBE8'); k.poly([[0, 80], [0, 64], [30, 54], [62, 68], [100, 56], [140, 68], [170, 58], [192, 66], [192, 80]], '#A3B6CF');
        k.poly([[56, 66], [62, 60], [130, 60], [136, 66], [142, 62], [138, 70], [54, 70], [50, 62]], '#5E7596'); k.r(62, 70, 68, 10, '#DCE6F3'); for (let x = 64; x < 130; x += 10) k.r(x, 70, 2, 10, '#5E7596'); k.r(92, 70, 8, 10, '#465C7E'); k.r(62, 60, 68, 1, '#8EA3C2'); // mái đình
        [2, 9, 15, 174, 181, 187].forEach((x, i) => { const top = 12 + ((i * 13) % 20); k.r(x, top, 3, 80 - top, '#6E9A86'); for (let y = top; y < 80; y += 9) k.r(x, y, 3, 1, '#4A7564'); [6, 16, 27].forEach((d, j) => { const s = (i + j) % 2 ? 1 : -1; k.line(x + 1, top + d, x + 1 + s * 7, top + d + 3, '#8CBCA4', 2); }); }); // lũy tre
      },
      live(k, t) {
        [[40, 40, 26], [150, 58, 14], [92, 34, 20]].forEach(([x, y, v], i) => { const cx = ((x + t / v) % 220) - 14; k.disc(cx, y, 11, '#F4F8FD', 3); k.disc(cx + 8, y - 2, 7, '#F4F8FD', 3); });
        [[42, 26, '#F4F8FD', '#9DB7DA'], [152, 50, '#FF9DB0', '#D9708A'], [36, 56, '#FFE48A', '#E0B04A'], [122, 44, '#F4F8FD', '#9DB7DA']].forEach(([x, y, a, b], i) => {
          const cx = Math.round(x + Math.sin((t + i * 50) / 40) * 6), cy = Math.round(y + Math.cos((t + i * 70) / 32) * 3);
          k.poly([[cx, cy - 7], [cx + 6, cy], [cx, cy + 8], [cx - 6, cy]], b); k.poly([[cx, cy - 7], [cx, cy + 8], [cx - 6, cy]], a); k.r(cx, cy - 6, 1, 13, '#5E7596');
          for (let j = 0; j < 7; j++) k.r(cx + Math.sin((t / 8 + j) * 0.9) * 2, cy + 8 + j * 2, 1, 2, j % 3 ? '#5E7596' : b);
        });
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

    /* Rồng Xanh: cung điện ngọc bích dưới trăng, rồng uốn quanh cột mây */
    dragon: {
      head: '#C6DAF5', sign: { bg: '#1F4E8C', edge: '#FFD35C', ink: '#FFF0B8' }, floor: ['#123A4E', '#FFD35C'], trim: '#FFD35C',
      env: ['#1F4E8C', '#5F9BE0', '#FFD35C'], sticks: ['#8EC5FF', '#7FE0CC', '#FFD35C'], paper: ['#8EC5FF', '#7FE0CC', '#FFD35C', '#FFFFFF'], bit: 'petal',
      trophy(k) {
        k.disc(12, 24, 9, '#2B5CA8', 4); k.disc(12, 23, 8, '#3F7FD0', 3); k.disc(12, 19, 7, '#2B5CA8', 4); k.disc(12, 18, 6, '#3F7FD0', 3);
        for (let x = 5; x < 20; x += 3) k.r(x, 24, 2, 2, '#A9D8FF'); for (let x = 7; x < 17; x += 3) k.r(x, 20, 2, 1, '#A9D8FF');
        k.map(5, 1, DRAGON, DRAGON_PAL); k.disc(20, 20, 3, '#FFD35C'); k.r(19, 18, 1, 1, '#FFFFFF');
        k.r(5, 27, 15, 1, '#FFD35C'); k.r(3, 28, 19, 4, '#1B3A5C'); k.r(3, 28, 19, 1, '#4C82B8'); k.r(8, 30, 9, 1, '#FFD35C');
      },
      still(k) {
        k.bands(['#0C1836', '#101F42', '#15284F', '#1B325C', '#223D69', '#2A4A77', '#345884', '#406790'], 0, 10);
        k.disc(96, 52, 31, '#33527E'); k.disc(96, 52, 26, '#FFF6D6'); k.disc(87, 46, 4, '#F0E2B4'); k.disc(104, 60, 5, '#F0E2B4'); k.disc(106, 44, 2, '#F0E2B4');
        [[36, 30], [60, 34], [140, 32], [150, 50], [44, 46]].forEach(([x, y]) => k.r(x, y, 1, 1, '#FFFFFF'));
        k.poly([[0, 80], [0, 66], [40, 56], [58, 70], [80, 64], [110, 72], [136, 58], [192, 68], [192, 80]], '#1D4560'); k.poly([[0, 80], [34, 70], [70, 76], [120, 74], [160, 68], [192, 78], [192, 80]], '#25607A');
        [12, 166].forEach((x) => { k.r(x, 10, 14, 70, '#2B8F88'); k.r(x + 2, 10, 3, 70, '#7FE0CC'); k.r(x + 11, 10, 3, 70, '#1B6763'); for (let y = 18; y < 72; y += 14) { k.line(x, y + 6, x + 13, y, '#FFD35C', 2); } k.r(x - 2, 10, 18, 4, '#FFD35C'); k.r(x - 2, 75, 18, 5, '#E9A93A'); }); // cột ngọc
        k.r(0, 0, W, 5, '#1B4B7A'); for (let x = 0; x < W; x += 6) { k.r(x, 0, 1, 7, '#123558'); k.disc(x + 3, 7, 3, '#2F74B5', 2); } k.r(0, 5, W, 1, '#FFD35C'); // mái ngói
      },
      live(k, t) {
        const at = (i) => { const u = t / 46 - i * 0.075; return [84 + Math.cos(u) * 44, 52 + Math.sin(u * 2) * 15, Math.sin(u)]; };
        for (let i = 46; i >= 0; i--) { const [x, y] = at(i), q = i > 38 ? 2 : i > 26 ? 3 : 4; k.disc(x, y, q, '#24559C'); if (i % 3 === 0) k.r(x - 1, y - q - 1, 2, 2, '#2BB3A3'); k.disc(x, y - 1, q - 1, '#4C8FDD'); if (i % 2) k.r(x - 1, y + 1, 2, 1, '#A9D8FF'); }
        const [hx, hy] = at(1); k.map(hx - 7, hy - 9, DRAGON, DRAGON_PAL);
        [[34, 72, 17], [120, 76, 23], [70, 70, 30]].forEach(([x, y, v]) => { const cx = ((x + t / v) % 210) - 9; k.disc(cx, y, 12, '#8FB4DA', 3); k.disc(cx + 9, y - 2, 7, '#B7D2EE', 3); });
        [38, 150].forEach((x, i) => { const s = Math.round(Math.sin((t + i * 30) / 26)); k.r(x, 7, 1, 12, '#FFD35C'); k.disc(x + s, 23, 5, '#E8505B', 4.5); k.r(x + s - 1, 20, 2, 6, '#FFB45C'); k.r(x + s, 28, 1, 4, '#FFD35C'); });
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
    kite: [['.a.', 'aaa', '.a.', '.a.'], 1], corn: [['.aa', 'aaa', 'aa.'], 1], petal: [['.aa', 'aaa', 'a..'], 1],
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
