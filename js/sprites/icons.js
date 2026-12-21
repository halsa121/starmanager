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
    canvas.width = map[0].length; canvas.height = map.length;
    const ctx = canvas.getContext('2d');
    map.forEach((row, y) => [...row].forEach((ch, x) => { if (PAL[ch]) { ctx.fillStyle = PAL[ch]; ctx.fillRect(x, y, 1, 1); } }));
  }

  /* Hình nền điện thoại: thành phố hoàng hôn kiểu pixel */
  function drawWallpaper(canvas) {
    const Wd = 90, Ht = 180;
    canvas.width = Wd; canvas.height = Ht;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const img = G.Aseprite && G.Aseprite.wallpaperImage();
    if (img) { ctx.drawImage(img, 0, 0, Wd, Ht); return; }
    const bands = ['#3C2E5E', '#5A3E78', '#7E4E8C', '#B0608E', '#E0808A', '#F5A88A', '#FFD08A'];
    const bh = 18;
    bands.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, i * bh, Wd, bh + 1); });
    // dải chuyển kiểu dither
    for (let i = 1; i < bands.length; i++) {
      ctx.fillStyle = bands[i];
      for (let x = 0; x < Wd; x += 2) ctx.fillRect(x + (i % 2), i * bh - 1, 1, 1);
      ctx.fillStyle = bands[i - 1];
      for (let x = 1; x < Wd; x += 2) ctx.fillRect(x, i * bh, 1, 1);
    }
    const rnd = G.U.seeded(20260101);
    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 26; i++) ctx.fillRect(Math.floor(rnd() * Wd), Math.floor(rnd() * 60), 1, 1);
    // mặt trăng
    ctx.fillStyle = '#FFF4D0'; ctx.beginPath(); ctx.arc(68, 28, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = bands[1]; ctx.beginPath(); ctx.arc(72, 25, 7, 0, Math.PI * 2); ctx.fill();
    // tòa nhà
    const layers = [['#4A3A66', 108, 0.5], ['#2E2440', 128, 1]];
    layers.forEach(([c, base, dens]) => {
      let x = 0;
      while (x < Wd) {
        const w = 8 + Math.floor(rnd() * 12);
        const h = 20 + Math.floor(rnd() * 40);
        ctx.fillStyle = c; ctx.fillRect(x, base - h + 40, w, Ht);
        ctx.fillStyle = '#FFE48A';
        for (let yy = base - h + 44; yy < Ht - 8; yy += 5) for (let xx = x + 2; xx < x + w - 2; xx += 3) if (rnd() < 0.35 * dens) ctx.fillRect(xx, yy, 1, 2);
        x += w + 1;
      }
    });
    ctx.fillStyle = '#1E1830'; ctx.fillRect(0, Ht - 10, Wd, 10);
  }

  G.Icons = { drawIcon, drawWallpaper, ICONS };
})();
