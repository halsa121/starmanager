/* Icon pixel 12x12 cho ứng dụng điện thoại + hình nền pixel */
(function () {
  const G = (window.G = window.G || {});
  const PAL = {
    k: '#3B2B2B', w: '#FFFFFF', W: '#F1ECE8', r: '#E5505A', R: '#FF9B9B', y: '#FFD34D', Y: '#FFF1B8',
    g: '#5FB878', G: '#B6E8C8', b: '#5F86BF', B: '#A9D6FF', p: '#F59AB8', P: '#FFD0E0', v: '#9C86E0', V: '#CDBDFF',
    s: '#8D8796', S: '#C2BDC9', o: '#FF9F5A', n: '#9A6A4A',
  };
  const ICONS = {
    calendar: [
      '..k......k..',
      '.kkkkkkkkkk.',
      'krrrrrrrrrrk',
      'krRrrrrrrRrk',
      'kkkkkkkkkkkk',
      'kwwwwwwwwwwk',
      'kwkwwkwwkwwk',
      'kwwwwwwwwwwk',
      'kwkwwrrwkwwk',
      'kwwwwrrwwwwk',
      'kwwwwwwwwwwk',
      '.kkkkkkkkkk.',
    ],
    bank: [
      '.....kk.....',
      '...kkyykk...',
      '.kkyyyyyykk.',
      'kkkkkkkkkkkk',
      '.kWk.kWk.kWk',
      '.kWk.kWk.kWk',
      '.kWk.kWk.kWk',
      '.kWk.kWk.kWk',
      '.kWk.kWk.kWk',
      'kkkkkkkkkkkk',
      'kyyyyyyyyyyk',
      'kkkkkkkkkkkk',
    ],
    company: [
      '.....kk.....',
      '....kyyk....',
      '....kyyk....',
      'kkkkyyyykkkk',
      'kyyyyYYyyyyk',
      '.kyyyyyyyyk.',
      '..kyyyyyyk..',
      '..kyyyyyyk..',
      '.kyyykkyyyk.',
      '.kyyk..kyyk.',
      'kyyk....kyyk',
      'kkk......kkk',
    ],
    message: [
      '............',
      '.kkkkkkkkkk.',
      'kGGGGGGGGGGk',
      'kGwwwwwwwwGk',
      'kGGGGGGGGGGk',
      'kGwwwwwwGGGk',
      'kGGGGGGGGGGk',
      '.kkkGGkkkkk.',
      '...kGk......',
      '...kk.......',
      '............',
      '............',
    ],
    social: [
      '............',
      '.kkk...kkk..',
      'kpppk.kpppk.',
      'kpPppkppppk.',
      'kppppppppppk',
      'kppppppppppk',
      '.kppppppppk.',
      '..kppppppk..',
      '...kppppk...',
      '....kppk....',
      '.....kk.....',
      '............',
    ],
    recruit: [
      '....kkkk....',
      '...kPPPPk...',
      '...kPPPPk...',
      '...kPPPPk...',
      '....kkkk..k.',
      '..kkVVVVkkgk',
      '.kVVVVVVkggg',
      '.kVVVVVVVkgk',
      '.kVVVVVVVVk.',
      '.kVVVVVVVVk.',
      '.kkkkkkkkkk.',
      '............',
    ],
    upgrade: [
      '.....kk.....',
      '....kGGk....',
      '...kGGGGk...',
      '..kGGGGGGk..',
      '.kGGGGGGGGk.',
      'kkkkGGGGkkkk',
      '...kGGGGk...',
      '...kGGGGk...',
      '...kGGGGk...',
      '...kGGGGk...',
      '...kkkkkk...',
      '............',
    ],
    group: [
      '.......kkkk.',
      '....kkkvvvk.',
      '....kvvvvvk.',
      '....kvkkkvk.',
      '....kk...vk.',
      '....k....vk.',
      '....k..kkvk.',
      '..kkk.kvvvk.',
      '.kvvvkkvvvk.',
      '.kvvvk.kkk..',
      '..kkk.......',
      '............',
    ],
    studio: [
      '............',
      '..kkk.......',
      '.kssskkkkkk.',
      'kkkkkkkkkkkk',
      'kSSSSkkSSSSk',
      'kSSSkBBkSSSk',
      'kSSkBwBBkSSk',
      'kSSkBBBBkSSk',
      'kSSSkBBkSSSk',
      'kSSSSkkSSSSk',
      'kkkkkkkkkkkk',
      '............',
    ],
    shop: [
      '....kkkk....',
      '...k....k...',
      '...k....k...',
      '.kkkkkkkkkk.',
      '.kooooooook.',
      '.kooooooook.',
      '.kooYYYYook.',
      '.koooYYoook.',
      '.kooooooook.',
      '.kooooooook.',
      '.kkkkkkkkkk.',
      '............',
    ],
    estate: [
      '.....kk.....',
      '....kRRk....',
      '...kRRRRk...',
      '..kRRRRRRk..',
      '.kkkkkkkkkk.',
      '.kYYYYYYYYk.',
      '.kYBkYYkBYk.',
      '.kYkkYYkkYk.',
      '.kYYYYYYYYk.',
      '.kYBkYnnYYk.',
      '.kYkkYnnYYk.',
      '.kkkkkkkkkk.',
    ],
    dorm: [
      '............',
      'k...........',
      'k...........',
      'kWWk........',
      'kWWkkkkkkkkk',
      'kPPPPPPPPPPk',
      'kPpPpPpPpPPk',
      'kkkkkkkkkkkk',
      'knnnnnnnnnnk',
      'kk........kk',
      'k..........k',
      '............',
    ],
    pho: [
      '..k..k..k...',
      '...k..k..k..',
      '..k..k..k...',
      '............',
      'kkkkkkkkkkkk',
      'kwwwwwwwwwwk',
      'kwoowGGwYYwk',
      '.kwwwwwwwwk.',
      '.kWwwwwwwWk.',
      '..kWWWWWWk..',
      '...kkkkkk...',
      '............',
    ],
    press: [
      '............',
      '.kkkkkkkkk..',
      '.kwwwwwwwkk.',
      '.kwkkkkkwkWk',
      '.kwkBBBkwkWk',
      '.kwkBBBkwkWk',
      '.kwkkkkkwkWk',
      '.kwwwwwwwkWk',
      '.kwssssswkWk',
      '.kwssssswkWk',
      '.kkkkkkkkkkk',
      '............',
    ],
    stage: [
      'kkkkkkkkkkkk',
      'krrrrrrrrrrk',
      'krRk....kRrk',
      'krRk.y..kRrk',
      'krk.yyy..krk',
      'krk..y...krk',
      'krk.kkk..krk',
      'krk.kVk..krk',
      'kk..kkk...kk',
      'knnnnnnnnnnk',
      'kkkkkkkkkkkk',
      '............',
    ],
    acting: [
      '............',
      'kkkkkkkkkk..',
      'kwkwkwkwkk..',
      'kkkkkkkkkk..',
      'ksssssssskk.',
      'ksssssssskBk',
      'ksswwwssskBk',
      'ksswwwssskBk',
      'ksssssssskBk',
      'ksssssssskk.',
      'kkkkkkkkkk..',
      '............',
    ],
    fandom: [
      '....kkkk....',
      '...kPPPPk...',
      '..kPwPPPPk..',
      '..kPPPPPPk..',
      '...kPPPPk...',
      '....kkkk....',
      '.....kk.....',
      '.....kk.....',
      '....kvvk....',
      '....kvvk....',
      '....kvvk....',
      '....kkkk....',
    ],
    rivals: [
      '............',
      '.kkk....kkk.',
      'kBBBk..kRRRk',
      'kBBBk..kRRRk',
      '.kkk....kkk.',
      'kbbbk..krrrk',
      'kbbbbkkrrrrk',
      'kbbbk..krrrk',
      'kkkkk..kkkkk',
      '....kyyk....',
      '...kyyyyk...',
      '....kkkk....',
    ],
    trainee: [
      '.....kk.....',
      '....kGGk....',
      '..kkkGGkkk..',
      '.kGGkggkGGk.',
      '..kkkggkkk..',
      '.....gg.....',
      '.....gg.....',
      '..kkkkkkkk..',
      '..knnnnnnk..',
      '...knnnnk...',
      '...knnnnk...',
      '....kkkk....',
    ],
    settings: [
      '.....kk.....',
      '..k.kSSk.k..',
      '.kSkSSSSkSk.',
      '..kSSSSSSk..',
      '.kSSSkkSSSk.',
      'kSSSk..kSSSk',
      'kSSSk..kSSSk',
      '.kSSSkkSSSk.',
      '..kSSSSSSk..',
      '.kSkSSSSkSk.',
      '..k.kSSk.k..',
      '.....kk.....',
    ],
    lock: [
      '..kkkk..',
      '.k....k.',
      '.k....k.',
      'kkkkkkkk',
      'kyyyyyyk',
      'kyyykyyk',
      'kyyyyyyk',
      'kkkkkkkk',
    ],
  };

  function drawIcon(canvas, name) {
    const map = ICONS[name];
    if (!map) return;
    const art = G.Crisp.buffer(map[0].length, map.length), ctx = art.getContext('2d');
    map.forEach((row, y) => [...row].forEach((ch, x) => { if (PAL[ch]) { ctx.fillStyle = PAL[ch]; ctx.fillRect(x, y, 1, 1); } }));
    G.Crisp.show(canvas, art);
  }

  /* Hình nền điện thoại: thành phố hoàng hôn kiểu pixel */
  function drawWallpaper(canvas) {
    const Wd = 90, Ht = 180;
    const art = G.Crisp.buffer(Wd, Ht), ctx = art.getContext('2d');
    const img = G.Aseprite && G.Aseprite.wallpaperImage();
    if (img) { ctx.drawImage(img, 0, 0, Wd, Ht); G.Crisp.show(canvas, art); return; }
    // Hoàng hôn pastel: chuyển màu mịn (dither thưa), mây bông, đồi tròn, nhà mái vòm
    const bands = ['#5C4C86', '#7A64A0', '#A07CB4', '#C893BE', '#EDA9BE', '#F8C3B4', '#FFDDB5'];
    const bh = 18;
    ctx.fillStyle = bands[bands.length - 1]; ctx.fillRect(0, 0, Wd, Ht);
    bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, i * bh, Wd, bh + 1); });
    for (let i = 1; i < bands.length; i++) {
      ctx.fillStyle = bands[i];
      for (let x = 0; x < Wd; x += 2) ctx.fillRect(x, i * bh - 1, 1, 1);
      for (let x = 1; x < Wd; x += 4) ctx.fillRect(x, i * bh - 2, 1, 1);
      ctx.fillStyle = bands[i - 1];
      for (let x = 1; x < Wd; x += 2) ctx.fillRect(x, i * bh, 1, 1);
      for (let x = 3; x < Wd; x += 4) ctx.fillRect(x, i * bh + 1, 1, 1);
    }
    const rnd = G.U.seeded(20260101);
    const dot = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); };
    for (let i = 0; i < 22; i++) { const x = Math.floor(rnd() * Wd), y = Math.floor(rnd() * 52); dot(x, y, i % 4 ? '#FFFFFF' : '#FFE9A8'); if (i % 6 === 0) { dot(x - 1, y, 'rgba(255,255,255,.5)'); dot(x + 1, y, 'rgba(255,255,255,.5)'); dot(x, y - 1, 'rgba(255,255,255,.5)'); dot(x, y + 1, 'rgba(255,255,255,.5)'); } }
    const blob = (cx, cy, rx, ry, c) => { ctx.fillStyle = c; for (let y = -ry; y <= ry; y++) { const h = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.01)))); ctx.fillRect(cx - h, cy + y, h * 2 + 1, 1); } };
    // mặt trăng tròn có quầng sáng
    blob(75, 24, 11, 11, 'rgba(255,240,210,.18)');
    blob(75, 24, 7, 7, '#FFF4D6');
    blob(73, 22, 2, 2, '#F6E2BC'); dot(78, 27, '#F6E2BC');
    // mây bông
    const cloud = (x, y, c) => { blob(x, y, 6, 3, c); blob(x + 7, y - 2, 6, 4, c); blob(x + 14, y, 5, 3, c); ctx.fillStyle = c; ctx.fillRect(x - 4, y + 2, 22, 2); };
    cloud(10, 46, 'rgba(255,232,240,.75)'); cloud(56, 70, 'rgba(255,236,236,.7)'); cloud(18, 108, 'rgba(255,240,230,.65)');
    // đồi tròn xa và gần
    ctx.fillStyle = '#9A7BB4'; ctx.fillRect(0, 136, Wd, Ht);
    [[8, 134, 26, 12], [52, 130, 30, 14], [92, 136, 24, 10]].forEach(([cx, cy, rx, ry]) => blob(cx, cy, rx, ry, '#9A7BB4'));
    ctx.fillStyle = '#7E64A0'; ctx.fillRect(0, 152, Wd, Ht);
    [[24, 150, 30, 10], [76, 152, 26, 9]].forEach(([cx, cy, rx, ry]) => blob(cx, cy, rx, ry, '#7E64A0'));
    // nhà nhỏ mái vòm, cửa sổ sáng ấm
    let x = 2;
    while (x < Wd - 6) {
      const w = 9 + Math.floor(rnd() * 7), h = 12 + Math.floor(rnd() * 14), base = 166;
      ctx.fillStyle = '#5F4A80'; ctx.fillRect(x, base - h, w, h + 14);
      blob(x + Math.floor(w / 2), base - h, Math.floor(w / 2), 3, '#5F4A80');
      ctx.fillStyle = '#FFD99A';
      for (let yy = base - h + 3; yy < base + 6; yy += 5) for (let xx = x + 2; xx < x + w - 2; xx += 3) if (rnd() < 0.4) ctx.fillRect(xx, yy, 1, 2);
      x += w + 2 + Math.floor(rnd() * 3);
    }
    ctx.fillStyle = '#4C3A68'; ctx.fillRect(0, Ht - 8, Wd, 8);
    ctx.fillStyle = '#5A4776'; ctx.fillRect(0, Ht - 8, Wd, 1);
    G.Crisp.show(canvas, art);
  }

  G.Icons = { drawIcon, drawWallpaper, ICONS };
})();
