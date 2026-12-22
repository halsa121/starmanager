/* Cúp riêng cho từng hạng mục của 10 lễ trao giải.
   Cùng một lễ thì chung bảng màu và đế; mỗi hạng mục có một khối tượng khác nhau.
   Giải lớn (grand) dùng biểu tượng của lễ, thêm vương miện, vòng nguyệt quế và bệ cao.
   Khóa trùng D.AWARDS[].key và cats[].key. Vùng vẽ 24×32, tâm x = 12, đế từ y = 26. */
(function () {
  const G = (window.G = window.G || {});
  const D = G.D, AA = G.AwardArt;

  /* d m l: đậm, vừa, nhạt · g: điểm nhấn · s: màu phụ · i: nét tối · b t: đế */
  const PAL = {
    melody: { d: '#D9507F', m: '#FF8FB4', l: '#FFE0EA', g: '#F2C14E', s: '#E8385F', i: '#5A2140', b: '#7A2B4E', t: '#B85582' },
    youth: { d: '#2C8FB8', m: '#7ED6F0', l: '#D9F7FF', g: '#FFD35C', s: '#FF8FA3', i: '#17506B', b: '#E87A5C', t: '#FFC4B0' },
    star: { d: '#6A46C8', m: '#B79CFF', l: '#EDE5FF', g: '#FFD35C', s: '#8EC5FF', i: '#2A1550', b: '#5A3596', t: '#B996F0' },
    kite: { d: '#B47C1A', m: '#EDBB3C', l: '#FFF0A8', g: '#7FB24E', s: '#C94F3D', i: '#4A300E', b: '#5E3F1E', t: '#8E6533' },
    redscreen: { d: '#A8202E', m: '#E8505B', l: '#FFB0B0', g: '#FFE48A', s: '#FFF6DC', i: '#33202A', b: '#33202A', t: '#6B4552' },
    dragon: { d: '#2C7A44', m: '#4DB35F', l: '#B4EBA0', g: '#FFD35C', s: '#D8F07C', i: '#12271A', b: '#1C3B28', t: '#4C8A5E' },
    lotus: { d: '#D96A94', m: '#F58FB4', l: '#FFE0EA', g: '#FFE48A', s: '#6CC79B', i: '#6B2A45', b: '#2F6E57', t: '#6CC79B' },
    bee: { d: '#D07A18', m: '#FFB93A', l: '#FFE9A8', g: '#E3F6FF', s: '#E8505B', i: '#33201A', b: '#33201A', t: '#6B4530' },
    globe: { d: '#5B93C4', m: '#A6DBF7', l: '#F4FBFF', g: '#D9B04A', s: '#3F7FD0', i: '#14304F', b: '#1B3A5C', t: '#6FA9D6' },
    phoenix: { d: '#C9331F', m: '#FF8A3D', l: '#FFE48A', g: '#FFD35C', s: '#8E1F1C', i: '#33090C', b: '#5A0F12', t: '#B3261E' },
  };
  const W = '#FFFFFF';

  /* ---------- Mảnh dùng chung ---------- */
  const heart = (k, x, y, r, c, hi) => { k.disc(x - r * 0.52, y, r * 0.6, c); k.disc(x + r * 0.52, y, r * 0.6, c); k.poly([[x - r * 1.08, y + 1], [x + r * 1.08, y + 1], [x, y + r * 1.25]], c); if (hi) k.r(x - r * 0.75, y - r * 0.28, 2, 1, hi); };
  const stem = (k, P, y = 21) => { k.r(10, y, 4, 26 - y, P.d); k.r(10, y, 1, 26 - y, P.l); };
  const mic = (k, P, x, y, r, end) => { // micro đứng
    k.disc(x, y, r, P.d); k.disc(x, y, r - 1, P.m); for (let j = -r + 2; j < r; j += 2) k.r(x - r + 2, y + j, r * 2 - 4, 1, P.d); k.r(x - r + 2, y - r + 2, 2, 2, W);
    k.r(x - r + 1, y + r - 1, r * 2 - 2, 2, P.g); k.poly([[x - r + 2, y + r + 1], [x + r - 2, y + r + 1], [x + 2, end], [x - 2, end]], P.d); k.r(x - 1, y + r + 1, 1, end - y - r - 1, P.l);
  };
  const petals = (k, P, y) => { // đài sen
    k.poly([[1, y - 5], [8, y - 1], [12, y + 5], [5, y + 4]], P.m); k.poly([[23, y - 5], [16, y - 1], [12, y + 5], [19, y + 4]], P.d); k.poly([[5, y - 6], [10, y], [12, y + 5], [7, y + 3]], P.l); k.poly([[19, y - 6], [14, y], [12, y + 5], [17, y + 3]], P.m); k.disc(12, y + 5, 7, P.s, 2);
  };
  const wing = (k, P, y) => [-1, 1].forEach((s) => { const X = (v) => 12 + s * v; k.poly([[X(3), y + 9], [X(5), y + 2], [X(12), y - 4], [X(12), y + 2], [X(9), y + 7], [X(5), y + 11]], P.d); k.poly([[X(3), y + 8], [X(6), y + 3], [X(11), y - 1], [X(9), y + 5], [X(5), y + 9]], P.m); k.poly([[X(3), y + 7], [X(6), y + 4], [X(8), y + 3], [X(6), y + 7]], P.l); });
  const mask = (k, P, x, y, r, face = P.l) => { k.disc(x, y - 1, r, P.d, r); k.poly([[x - r, y], [x + r, y], [x + r * 0.55, y + r * 1.2], [x - r * 0.55, y + r * 1.2]], P.d); k.disc(x, y - 1, r - 1, face, r - 1); k.poly([[x - r + 1, y], [x + r - 1, y], [x + r * 0.45, y + r * 1.05], [x - r * 0.45, y + r * 1.05]], face); };
  const flame = (k, P, x, y, h, w) => { k.poly([[x, y - h], [x + w * 0.5, y - h * 0.55], [x + w, y - h * 0.3], [x + w * 0.6, y], [x - w * 0.6, y], [x - w, y - h * 0.35], [x - w * 0.4, y - h * 0.5]], P.d); k.poly([[x, y - h * 0.75], [x + w * 0.55, y - h * 0.25], [x + w * 0.35, y], [x - w * 0.35, y], [x - w * 0.55, y - h * 0.28]], P.m); k.poly([[x, y - h * 0.42], [x + w * 0.25, y - h * 0.1], [x, y], [x - w * 0.25, y - h * 0.1]], P.l); };
  const statue = (k, P, x, y, h, c, hi) => { k.disc(x, y + 2, 2.5, c); k.poly([[x - 3, y + 5], [x + 3, y + 5], [x + 2, y + h * 0.55], [x + 2, y + h], [x - 2, y + h], [x - 2, y + h * 0.55]], c); k.r(x - 1, y + 5, 1, h - 6, hi); k.r(x - 1, y + 1, 1, 1, hi); };
  const disk = (k, P, x, y, r, c) => { k.disc(x, y, r, P.i); k.disc(x, y, r - 2, '#4A3A48'); k.disc(x, y, r - 3, P.i); k.disc(x, y, Math.max(2, r * 0.42), c); k.disc(x, y, 1, W); k.line(x - r + 3, y - 2, x - 3, y - r + 3, '#9A8A98'); };

  /* ---------- Khối tượng từng hạng mục (giải lớn vẽ riêng ở dưới) ---------- */
  const C = {
    melody: {
      album: (k, P) => { k.r(0, 3, 16, 17, P.d); k.r(1, 4, 14, 15, P.m); k.r(1, 4, 14, 1, P.l); k.r(3, 6, 6, 6, P.l); disk(k, P, 15, 12, 8, P.g); stem(k, P, 20); },
      vocal: (k, P) => mic(k, P, 12, 7, 7, 26),
      writer: (k, P) => { k.r(2, 13, 16, 12, '#FFF6E6'); k.r(2, 13, 16, 1, W); k.r(1, 23, 18, 3, P.l); [16, 18, 20].forEach((y, i) => k.r(4, y, 11 - i * 2, 1, P.d)); k.poly([[23, 0], [23, 7], [16, 15], [11, 19], [13, 11], [18, 4]], P.d); k.poly([[22, 1], [17, 6], [13, 14], [12, 17], [18, 9]], P.l); k.line(22, 2, 9, 22, P.g); },
      dance: (k, P) => { k.disc(14, 3, 3, P.g); k.poly([[11, 6], [16, 6], [15, 13], [10, 13]], P.d); k.line(11, 7, 3, 3, P.m, 2); k.line(15, 7, 21, 10, P.m, 2); k.poly([[9, 12], [16, 12], [21, 18], [4, 18]], P.m); k.poly([[9, 12], [12, 12], [10, 18], [4, 18]], P.l); k.line(10, 18, 2, 23, P.d, 2); k.line(13, 18, 13, 25, P.d, 2); k.r(1, 23, 3, 2, P.s); },
      concert: (k, P) => { [[12, P.d], [10, P.m], [8, P.d], [6, P.l]].forEach(([r, c]) => k.disc(12, 13, r, c, r)); k.r(0, 15, 24, 11, P.i); k.r(1, 15, 22, 4, P.g); k.r(1, 15, 22, 1, W); k.r(11, 9, 2, 6, P.s); k.disc(12, 8, 1.6, P.i); for (let q = 0; q < 6; q++) { k.disc(3 + q * 3.7, 23, 1.6, P.d); k.r(2 + q * 3.7, 19 + (q % 2), 1, 3, q % 2 ? P.l : P.m); } }, // vỏ sân khấu tròn và hàng khán giả
    },
    youth: {
      fav: (k, P) => { heart(k, 12, 8, 10, P.s); heart(k, 12, 8, 7.5, '#FFB9C6', W); k.poly([[1, 25], [3, 19], [8, 17], [12, 21], [16, 17], [21, 19], [23, 25]], P.m); k.r(3, 20, 4, 1, W); k.r(17, 20, 4, 1, W); k.r(4, 23, 16, 1, P.d); },
      sales: (k, P) => { [24, 20, 16, 12].forEach((y, i) => { const x = 12 + [0, 1, -1, 0][i]; k.disc(x, y, 10, P.i, 3); k.disc(x, y - 1, 10, i % 2 ? P.m : P.d, 3); k.disc(x, y - 1, 3, P.l, 1); }); k.star(12, 5, 6, P.g); k.r(11, 3, 1, 2, W); },
      viral: (k, P) => { k.r(3, 1, 14, 24, P.i); k.r(4, 3, 12, 18, P.m); k.r(4, 3, 12, 2, P.l); k.r(9, 22, 3, 2, P.l); heart(k, 10, 11, 5, P.s, W); k.r(14, 5, 10, 8, W); k.poly([[15, 12], [20, 12], [15, 16]], W); k.r(16, 7, 6, 1, P.d); k.r(16, 9, 4, 1, P.d); k.disc(20, 20, 3, P.g); k.r(19, 18, 1, 3, P.i); k.r(19, 22, 1, 1, P.i); },
      fandom: (k, P) => { k.disc(12, 8, 8, P.d); k.disc(12, 8, 7, P.l); k.star(12, 8, 6, P.g); k.r(7, 4, 2, 2, W); k.r(8, 15, 8, 3, P.s); k.r(9, 18, 6, 8, P.d); k.r(10, 18, 1, 8, P.m); k.r(11, 20, 2, 2, P.g); [[1, 3], [22, 3], [0, 12], [23, 12]].forEach(([x, y]) => k.r(x, y, 1, 2, P.g)); },
      group: (k, P) => { statue(k, P, 4, 6, 14, P.d, P.l); statue(k, P, 20, 6, 14, P.d, P.l); statue(k, P, 12, 1, 18, P.s, W); k.line(5, 12, 11, 8, P.d, 2); k.line(18, 12, 13, 8, P.d, 2); k.poly([[0, 25], [2, 19], [8, 17], [12, 20], [16, 17], [22, 19], [24, 25]], P.m); k.r(2, 20, 5, 1, W); k.r(17, 20, 5, 1, W); k.star(12, 22, 4, P.g); },
      clean: (k, P) => { k.poly([[9, 14], [3, 0], [12, 5], [15, 11]], P.m); k.poly([[10, 13], [6, 3], [12, 7], [14, 11]], W); k.poly([[7, 13], [0, 9], [0, 17], [8, 17]], P.m); k.disc(12, 14, 7, W, 4); k.disc(18, 10, 3, W); k.r(21, 10, 2, 1, P.g); k.r(18, 9, 1, 1, P.i); k.line(21, 11, 23, 15, '#5CB878'); k.disc(23, 15, 1, '#5CB878'); k.r(8, 17, 7, 1, P.l); k.poly([[9, 18], [15, 18], [17, 26], [7, 26]], P.d); k.r(10, 19, 1, 7, P.m); },
    },
    star: {
      rookie: (k, P) => { [[0, 21, P.m], [4, 24, P.s], [0, 14, P.d]].forEach(([x, y, c]) => k.line(x, y, 14, 9, c, 3)); k.line(1, 19, 13, 9, W); k.star(16, 8, 9, P.d); k.star(16, 8, 7.5, P.g); k.r(14, 6, 2, 2, W); stem(k, P, 18); },
      song: (k, P) => { k.r(6, 3, 3, 17, P.d); k.r(19, 1, 3, 17, P.d); k.poly([[6, 2], [22, 0], [22, 6], [6, 8]], P.m); k.poly([[6, 2], [22, 0], [22, 1], [6, 3]], W); k.disc(5, 20, 5, P.d, 4); k.disc(5, 20, 4, P.m, 3); k.disc(18, 18, 5, P.d, 4); k.disc(18, 18, 4, P.m, 3); k.r(3, 18, 2, 1, W); k.r(16, 16, 2, 1, W); k.star(12, 11, 3, P.g); k.r(11, 21, 3, 5, P.d); },
      stage: (k, P) => { k.poly([[7, 0], [17, 0], [19, 5], [5, 5]], P.d); k.r(8, 0, 2, 4, P.m); k.poly([[7, 5], [17, 5], [23, 22], [1, 22]], P.l); k.poly([[10, 5], [14, 5], [17, 22], [7, 22]], W); statue(k, P, 12, 8, 13, P.d, P.m); k.disc(12, 22, 11, P.d, 3); k.disc(12, 21, 10, P.m, 2); k.r(3, 24, 18, 2, P.d); [4, 9, 14, 19].forEach((x) => k.r(x, 23, 2, 1, P.g)); },
      versatile: (k, P) => { k.poly([[4, 2], [20, 2], [24, 9], [12, 23], [0, 9]], P.d); k.poly([[5, 3], [9, 9], [1, 9]], P.s); k.poly([[5, 3], [19, 3], [15, 9], [9, 9]], P.l); k.poly([[19, 3], [23, 9], [15, 9]], '#FF9DB0'); k.poly([[1, 9], [9, 9], [12, 21]], '#8EF0D0'); k.poly([[9, 9], [15, 9], [12, 21]], P.g); k.poly([[15, 9], [23, 9], [12, 21]], P.m); k.r(7, 4, 4, 1, W); k.r(11, 11, 1, 5, W); k.r(10, 21, 4, 5, P.d); },
    },
    kite: {
      drama: (k, P) => { k.line(12, 6, 6, 0, P.d); k.line(12, 6, 18, 0, P.d); k.r(5, 0, 2, 2, P.s); k.r(18, 0, 2, 2, P.s); k.r(1, 6, 22, 16, P.d); k.r(2, 7, 20, 14, P.m); k.r(3, 8, 14, 12, P.i); k.r(4, 9, 12, 10, '#BFE6F5'); k.disc(12, 12, 2, W); k.poly([[4, 19], [8, 13], [12, 19]], P.g); k.poly([[9, 19], [13, 15], [16, 19]], '#5C9440'); k.disc(20, 11, 1.5, P.s); k.disc(20, 15, 1.5, P.l); k.r(4, 22, 3, 4, P.d); k.r(17, 22, 3, 4, P.d); },
      tvactor: (k, P) => { k.poly([[3, 8], [0, 20], [4, 18], [6, 12]], P.s); k.poly([[21, 8], [24, 20], [20, 18], [18, 12]], P.s); mask(k, P, 12, 10, 10); k.r(6, 8, 4, 2, P.i); k.r(14, 8, 4, 2, P.i); k.r(6, 7, 4, 1, P.d); k.r(14, 7, 4, 1, P.d); k.poly([[6, 13], [18, 13], [15, 18], [9, 18]], P.i); k.r(8, 14, 8, 1, P.s); k.r(5, 3, 3, 1, W); k.r(10, 21, 4, 5, P.d); },
      tvsupport: (k, P) => { k.star(12, 7, 8, P.d); k.star(12, 7, 6.5, P.l); k.poly([[1, 9], [4, 9], [6, 16], [12, 20], [12, 26], [6, 24], [2, 17]], P.m); k.poly([[23, 9], [20, 9], [18, 16], [12, 20], [12, 26], [18, 24], [22, 17]], P.d); [[1, 7], [4, 9], [6, 13]].forEach(([x, y]) => { k.r(x, y, 2, 5, P.m); k.r(22 - x, y, 2, 5, P.d); }); k.r(7, 23, 11, 3, P.g); },
      rising: (k, P) => { k.disc(12, 11, 11, P.l); k.disc(12, 11, 9, '#FFDB7A'); [[0, 0], [23, 0], [12, -1]].forEach(([x, y]) => k.r(x, y, 1, 2, P.m)); k.poly([[12, 1], [18, 13], [19, 25], [5, 25], [6, 13]], '#5C9440'); k.poly([[12, 3], [15, 12], [12, 16], [8, 12]], '#A8CF6A'); k.poly([[6, 13], [12, 17], [11, 25], [5, 25]], P.g); k.poly([[18, 13], [13, 17], [14, 25], [19, 25]], '#7FB24E'); k.line(12, 17, 12, 25, '#3F6B2C'); k.line(6, 13, 12, 17, '#3F6B2C'); k.line(18, 13, 12, 17, '#3F6B2C'); },
      child: (k, P) => { k.disc(5, 4, 3.5, P.d); k.disc(19, 4, 3.5, P.d); k.disc(5, 4, 2, P.l); k.disc(19, 4, 2, P.l); k.disc(12, 20, 8, P.d, 6); k.disc(12, 21, 5, P.l, 4); k.disc(12, 9, 9, P.m, 7.5); k.disc(12, 12, 4, P.l, 3); k.r(7, 7, 2, 2, P.i); k.r(15, 7, 2, 2, P.i); k.r(11, 10, 3, 2, P.i); k.r(12, 12, 1, 2, P.i); k.disc(4, 18, 3, P.m); k.disc(20, 18, 3, P.m); k.poly([[7, 16], [12, 18], [7, 20]], P.s); k.poly([[17, 16], [12, 18], [17, 20]], P.s); },
    },
    redscreen: {
      box: (k, P) => { [[5, 6], [10, 3], [15, 4], [19, 7], [8, 8], [14, 8]].forEach(([x, y], i) => { k.disc(x, y, 3.6, i % 2 ? P.g : P.s); k.r(x - 1, y - 2, 2, 1, W); k.r(x, y + 1, 2, 1, '#E9B93A'); }); k.poly([[2, 10], [22, 10], [19, 26], [5, 26]], P.s); [[2, 5, 5, 7.4], [10, 13.5, 10.5, 13], [18.5, 22, 16.6, 19]].forEach(([a, b, c, d]) => k.poly([[a, 10], [b, 10], [d, 26], [c, 26]], P.m)); k.r(2, 10, 20, 2, P.d); k.star(12, 18, 4, P.g); },
      favactor: (k, P) => { k.poly([[2, 5], [21, 0], [22, 4], [3, 9]], P.i); [[5, 5], [11, 3], [17, 2]].forEach(([x, y]) => k.poly([[x, y], [x + 3, y - 1], [x + 1, y + 3], [x - 2, y + 4]], P.s)); k.r(2, 9, 20, 15, P.i); k.r(3, 13, 18, 10, '#5A3A48'); for (let x = 3; x < 21; x += 6) k.poly([[x, 12], [x + 2, 9], [x + 5, 9], [x + 3, 12]], P.s); heart(k, 12, 16, 5.5, P.m, W); k.r(9, 24, 6, 2, P.d); },
      newface: (k, P) => { k.r(3, 0, 18, 25, P.i); for (let y = 2; y < 24; y += 4) { k.r(4, y, 2, 2, P.s); k.r(18, y, 2, 2, P.s); } k.r(7, 2, 10, 20, P.l); k.r(7, 2, 10, 1, W); k.disc(12, 9, 3.5, P.d); k.poly([[8, 22], [8, 16], [10, 14], [14, 14], [16, 16], [16, 22]], P.d); k.star(17, 19, 5, P.g); k.r(16, 17, 1, 2, W); },
      look: (k, P) => { k.r(7, 2, 10, 5, P.i); k.r(9, 3, 6, 2, P.l); k.r(0, 6, 24, 15, P.d); k.r(0, 6, 24, 3, P.i); k.r(1, 9, 22, 1, P.l); k.disc(12, 14, 7, P.i); k.disc(12, 14, 5.5, '#7EC3E8'); k.disc(12, 14, 3, '#2C5F8A'); k.r(9, 11, 2, 2, W); k.r(19, 11, 3, 2, P.g); k.r(2, 4, 4, 2, P.m); k.r(9, 21, 6, 5, P.i); k.r(10, 21, 1, 5, P.t); },
    },
    dragon: {
      film: (k, P) => { const reel = (x, y, r) => { k.disc(x, y, r, P.d); k.disc(x, y, r - 1, P.m); for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2; k.disc(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.24, P.i); } k.r(x - 1, y - 1, 2, 2, P.g); }; reel(6, 6, 6.5); reel(18, 8, 5.5); k.r(3, 13, 15, 10, P.i); k.r(4, 14, 13, 8, P.d); k.r(4, 14, 13, 1, P.l); k.poly([[18, 15], [23, 13], [23, 22], [18, 20]], P.g); k.r(7, 17, 5, 3, P.s); k.r(6, 23, 3, 3, P.i); k.r(13, 23, 3, 3, P.i); },
      lead: (k, P) => { k.line(9, 9, 3, 3, P.g, 2); k.line(14, 9, 19, 3, P.g, 2); k.star(12, 2.5, 3.5, P.s); statue(k, P, 12, 5, 19, P.g, W); k.r(8, 10, 8, 2, P.g); k.poly([[8, 12], [5, 23], [9, 23], [10, 14]], P.m); k.poly([[16, 12], [19, 23], [15, 23], [14, 14]], P.d); k.disc(12, 25, 8, P.d, 2); k.r(1, 1, 3, 3, P.l); k.r(19, 1, 3, 3, P.l); },
      support: (k, P) => { statue(k, P, 7, 5, 19, P.d, P.l); statue(k, P, 17, 1, 23, P.g, W); k.line(9, 11, 15, 8, P.m, 2); k.line(5, 11, 2, 16, P.d, 2); k.line(19, 7, 22, 12, P.g, 2); k.poly([[2, 21], [22, 21], [23, 26], [1, 26]], P.m); k.r(2, 21, 20, 1, P.l); },
      devotion: (k, P) => { for (let i = 0; i < 7; i++) { const a = 0.42 + i * 0.36; [-1, 1].forEach((s) => { const x = 12 + s * Math.sin(a) * 10, y = 13 + Math.cos(a) * 11; k.disc(x, y, 2.6, i % 2 ? P.m : P.d, 2); k.r(x - 1, y - 1, 1, 1, P.s); }); } k.r(10, 12, 5, 12, W); k.r(13, 12, 2, 12, '#D9E4D0'); k.r(9, 23, 7, 3, P.g); flame(k, { d: '#FF8A3D', m: P.g, l: W }, 12.5, 12, 10, 3.5); },
    },
    lotus: {
      newsinger: (k, P) => { mic(k, { ...P, d: '#3E9C74', m: P.s, l: '#D5F3E3' }, 12, 5, 5, 20); petals(k, P, 19); },
      newactor: (k, P) => { petals(k, P, 19); mask(k, { d: P.g, l: '#FFFBEF' }, 12, 8, 8, '#FFFBEF'); k.r(8, 6, 2, 3, P.i); k.r(14, 6, 2, 3, P.i); k.poly([[8, 11], [16, 11], [14, 14], [10, 14]], P.d); k.r(5, 9, 2, 1, P.m); k.r(17, 9, 2, 1, P.m); k.poly([[14, 0], [20, 0], [16, 4]], P.s); },
      newgroup: (k, P) => { const bud = (x, y, r) => { k.r(x, y + r, 1, 25 - y - r, '#3E9C74'); k.poly([[x, y - r], [x + r, y + 1], [x + 1, y + r + 2], [x - 1, y + r + 2], [x - r, y + 1]], P.m); k.poly([[x, y - r], [x + r * 0.45, y + 1], [x, y + r + 1], [x - r * 0.45, y + 1]], P.l); k.r(x - 2, y + r + 1, 5, 1, P.s); }; bud(5, 10, 5); bud(19, 8, 5); bud(12, 6, 6); k.disc(12, 24, 11, '#3E9C74', 2.5); k.disc(12, 23, 10, P.s, 1.6); },
      newlove: (k, P) => { petals(k, P, 20); heart(k, 12, 7, 8, '#E8385F'); heart(k, 12, 7, 6, '#FF7A9C', W); k.star(20, 3, 3, P.g); k.star(4, 15, 2.5, P.g); },
    },
    bee: {
      tvstar: (k, P) => { k.line(9, 4, 5, 0, P.i); k.line(15, 4, 19, 0, P.i); k.r(4, 0, 2, 2, P.m); k.r(18, 0, 2, 2, P.m); k.poly([[6, 3], [18, 3], [24, 12], [18, 21], [6, 21], [0, 12]], P.i); k.poly([[7, 4], [17, 4], [22, 12], [17, 20], [7, 20], [2, 12]], P.m); k.poly([[8, 6], [16, 6], [20, 12], [16, 18], [8, 18], [4, 12]], '#4A2A5A'); k.star(12, 12, 6, P.l); k.r(11, 9, 1, 2, W); k.r(10, 21, 4, 5, P.d); },
      wit: (k, P) => { k.r(2, 0, 21, 14, P.i); k.r(1, 2, 23, 10, P.i); k.r(3, 1, 19, 12, P.l); k.r(2, 3, 21, 8, P.l); k.poly([[6, 13], [12, 13], [6, 18]], P.l); k.r(8, 4, 2, 3, P.i); k.r(15, 4, 2, 3, P.i); k.poly([[7, 8], [18, 8], [15, 12], [10, 12]], P.i); k.r(10, 10, 5, 1, P.s); mic(k, P, 18, 17, 3.5, 26); k.r(4, 21, 9, 5, P.d); k.r(4, 21, 9, 1, P.m); },
      live: (k, P) => { k.line(12, 16, 4, 25, P.i, 2); k.line(12, 16, 19, 25, P.i, 2); k.r(12, 16, 2, 9, P.i); k.r(1, 2, 22, 14, P.i); k.r(3, 3, 18, 12, P.m); k.poly([[9, 5], [16, 9], [9, 13]], W); k.disc(5, 5, 1.6, P.s); k.r(15, 4, 5, 2, P.s); heart(k, 20, 1, 3, P.s); k.r(10, 16, 6, 2, P.d); },
      survivor: (k, P) => { k.poly([[0, 26], [8, 12], [11, 16], [15, 9], [24, 26]], P.d); k.poly([[15, 9], [18, 16], [14, 18], [12, 14]], W); k.poly([[8, 12], [10, 16], [7, 17], [6, 16]], W); k.poly([[0, 26], [8, 12], [9, 26]], P.m); k.r(14, 0, 1, 11, P.i); k.poly([[15, 0], [23, 3], [15, 6]], P.s); k.r(16, 2, 2, 1, W); k.poly([[2, 26], [6, 20], [10, 26]], P.i); },
    },
    globe: {
      intlalbum: (k, P) => { k.line(0, 16, 23, 5, P.g, 2); disk(k, P, 12, 11, 10, P.m); k.poly([[9, 9], [12, 8], [12, 12], [10, 14]], '#5CB878'); k.r(13, 11, 2, 2, '#5CB878'); k.line(0, 17, 9, 15, P.g, 2); k.line(16, 11, 23, 6, P.g, 2); k.disc(22, 4, 2, P.g); stem(k, P, 21); },
      intltour: (k, P) => { k.disc(12, 16, 9, P.d); k.disc(12, 16, 8, P.m); k.poly([[6, 12], [12, 10], [13, 14], [9, 16], [8, 20], [5, 17]], '#7CC98A'); k.poly([[15, 14], [19, 15], [18, 20], [15, 21]], '#7CC98A'); [[1, 10], [4, 7], [7, 5]].forEach(([x, y]) => k.r(x, y, 2, 1, P.g)); k.poly([[9, 6], [20, 1], [23, 1], [23, 3], [12, 8]], W); k.poly([[14, 5], [11, 0], [13, 0], [18, 3]], P.s); k.poly([[15, 6], [18, 11], [20, 10], [19, 4]], P.s); k.poly([[9, 6], [7, 3], [9, 3], [11, 5]], P.s); },
      asia: (k, P) => { [[4, 0], [10, 2], [17, 4]].forEach(([y, e]) => { const w = 6 + e; k.r(12 - w * 0.55, y + 3, w * 1.1, 5, P.l); k.r(11, y + 4, 2, 4, P.s); k.poly([[12 - w - 1, y + 4], [12 - w * 0.45, y], [12 + w * 0.45, y], [12 + w + 1, y + 4]], P.d); k.r(12 - w * 0.45, y, w * 0.9, 1, P.g); k.r(12 - w - 1, y + 2, 1, 2, P.g); k.r(12 + w, y + 2, 1, 2, P.g); }); k.r(12, 0, 1, 4, P.g); k.r(11, 1, 3, 1, P.g); k.r(4, 25, 17, 1, P.l); },
      intlfilm: (k, P) => { k.disc(12, 11, 10, P.d); k.disc(12, 11, 9, P.m); k.poly([[6, 5], [11, 3], [12, 7], [8, 9]], P.l); k.poly([[14, 15], [19, 13], [18, 18], [14, 19]], P.l); k.poly([[0, 15], [0, 8], [24, 5], [24, 12]], P.i); for (let i = 0; i < 6; i++) { k.r(1 + i * 4, 9 - i * 0.5, 2, 1, W); k.r(1 + i * 4, 13.4 - i * 0.5, 2, 1, W); if (i < 5) k.r(2 + i * 4.4, 10.6 - i * 0.5, 3, 2, P.g); } stem(k, P, 21); },
    },
    phoenix: {
      eravoice: (k, P) => { wing(k, P, 6); mic(k, { ...P, m: P.g }, 12, 7, 6, 26); },
      eraactor: (k, P) => { [[4, 9, 3], [20, 9, 3], [12, 9, 4], [8, 8, 3], [16, 8, 3]].forEach(([x, h, w]) => flame(k, P, x, 10, h, w)); mask(k, { d: P.s }, 12, 13, 9, P.l); k.r(6, 11, 4, 2, P.i); k.r(14, 11, 4, 2, P.i); k.r(12, 13, 1, 3, P.m); k.poly([[8, 18], [16, 18], [14, 20], [10, 20]], P.d); k.r(5, 15, 2, 1, P.m); k.r(17, 15, 2, 1, P.m); k.r(10, 23, 4, 3, P.s); },
      eragroup: (k, P) => { flame(k, P, 12, 25, 25, 12); statue(k, P, 5, 9, 16, P.s, P.m); statue(k, P, 19, 9, 16, P.s, P.m); statue(k, P, 12, 5, 20, P.i, P.g); [[12, 2], [5, 6], [19, 6]].forEach(([x, y]) => { k.r(x - 2, y, 1, 2, P.g); k.r(x, y - 1, 1, 3, P.g); k.r(x + 2, y, 1, 2, P.g); k.r(x - 2, y + 2, 5, 1, P.g); }); },
      erafandom: (k, P) => { flame(k, P, 12, 15, 15, 9); heart(k, 12, 9, 4, '#FFF6D2'); k.poly([[4, 14], [20, 14], [17, 18], [7, 18]], P.g); k.r(4, 14, 16, 1, W); k.poly([[9, 18], [15, 18], [13, 26], [11, 26]], P.s); k.r(10, 18, 1, 7, P.m); k.r(9, 21, 6, 1, P.g); [[1, 5], [22, 4], [2, 12], [22, 11]].forEach(([x, y]) => k.r(x, y, 1, 2, P.g)); },
    },
  };

  /* Đế: mỗi lễ một dáng, giữa đế gắn huy hiệu của lễ */
  function base(k, key, P) {
    const wide = { youth: 1, star: 1, dragon: 1, redscreen: 1 }[key] ? 1 : 0;
    k.r(6 - wide, 26, 13 + wide * 2, 2, P.g); k.r(6 - wide, 26, 13 + wide * 2, 1, P.l);
    if (key === 'star' || key === 'globe') { k.r(4, 28, 17, 2, P.t); k.r(2, 30, 21, 2, P.b); } // bệ bậc thang
    else if (key === 'bee') k.poly([[4, 28], [21, 28], [23, 30], [21, 32], [4, 32], [2, 30]], P.b);
    else if (key === 'lotus') { k.disc(12, 30, 10, P.b, 2.2); k.r(4, 28, 17, 1, P.t); }
    else { k.r(3, 28, 19, 4, P.b); k.r(3, 28, 19, 1, P.t); }
    k.r(8, 29, 9, 2, P.g); k.r(9, 29, 7, 1, W);
  }

  /* ---------- Dựng khung ảnh ---------- */
  const SMALL = [26, 34], GRAND = [38, 48];
  const cache = {};
  const defOf = (key) => D.AWARDS.find((x) => x.key === key);
  AA.catOf = (key, cat) => { const d = defOf(key); return (cat && d && d.cats.find((c) => c.key === cat || c.name === cat)) || null; };
  const signature = AA.trophyCanvas;
  function frame(w, h, paint) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    paint(x);
    const im = x.getImageData(0, 0, w, h), d = im.data, solid = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) solid[i] = d[i * 4 + 3] > 0 ? 1 : 0;
    const on = (i, j) => i >= 0 && j >= 0 && i < w && j < h && solid[j * w + i];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!on(i, j) && (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1))) d.set([43, 29, 38, 255], (j * w + i) * 4);
    x.putImageData(im, 0, 0);
    return c;
  }
  /* cat: khóa hoặc tên hạng mục; bỏ trống thì ra cúp biểu tượng của lễ */
  AA.trophyCanvas = function (key, cat) {
    const c = AA.catOf(key, cat);
    if (!c || (!c.grand && !(C[key] && C[key][c.key]))) return signature(key);
    const id = `${key}.${c.key}`;
    if (cache[id]) return cache[id];
    const P = PAL[key];
    if (!c.grand) return (cache[id] = frame(...SMALL, (x) => { x.translate(1, 1); x.beginPath(); x.rect(0, 0, 24, 32); x.clip(); const k = AA.kit(x); C[key][c.key](k, P); base(k, key, P); }));
    return (cache[id] = frame(...GRAND, (x) => {
      const k = AA.kit(x);
      for (let i = 0; i < 8; i++) { // vòng nguyệt quế ôm hai bên
        const a = 0.5 + i * 0.3;
        [-1, 1].forEach((s) => { const px = 19 + s * Math.sin(a) * 16, py = 26 + Math.cos(a) * 15; k.disc(px, py, 3, i % 2 ? '#E9B93A' : '#C8921E', 2.2); k.r(px - 1, py - 1, 2, 1, '#FFF0A8'); });
      }
      x.drawImage(signature(key), 6, 9);
      k.r(5, 42, 28, 2, P.g); k.r(5, 42, 28, 1, W); k.r(3, 44, 32, 3, P.b); k.r(3, 44, 32, 1, P.t); k.r(14, 45, 10, 1, P.g);
      k.poly([[11, 1], [15, 5], [19, 0], [23, 5], [27, 1], [26, 9], [12, 9]], '#FFD35C'); k.poly([[11, 1], [15, 5], [19, 0], [19, 9], [12, 9]], '#FFE998'); k.r(12, 8, 14, 2, '#E9A93A'); [[14, '#E8505B'], [18, '#7EC3E8'], [22, '#7ED6A5']].forEach(([px, col]) => k.r(px, 8, 2, 1, col)); // vương miện
    }));
  };
  /* Vẽ cúp lên sân khấu: tâm cx, chân cúp ở y */
  AA.putCup = function (ctx, key, cat, cx, y) { const c = AA.trophyCanvas(key, cat); ctx.drawImage(c, Math.round(cx - c.width / 2), Math.round(y - c.height)); };
  /* h: chiều cao của cúp thường (cúp giải lớn cao hơn theo đúng tỉ lệ) */
  AA.trophy = function (key, h = 68, cat = null) {
    const c = AA.trophyCanvas(key, cat), q = h / SMALL[1];
    return `<img class="pixelated shrink-0" src="${G.Crisp.up(c).toDataURL()}" style="image-rendering:auto" width="${Math.round(c.width * q)}" height="${Math.round(c.height * q)}" alt="" />`;
  };
  /* Dùng với tên giải và tên hạng mục đã lưu trong lịch sử */
  AA.cup = (award, cat, h = 34) => { const key = AA.keyOf(award); return key ? AA.trophy(key, h, cat) : '🏆'; };
})();
