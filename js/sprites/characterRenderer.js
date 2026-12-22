/* Nhân vật chibi pixel 32x48.
   Ưu tiên: sprite sheet Aseprite (preset) -> layer Aseprite rời -> hình vẽ bằng canvas (dự phòng). */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U;
  const W = 32, H = 48;
  const OUT = '#2B1D1D';
  const SHADOW = 'rgba(59,43,43,0.22)';
  const EYE_DARK = '#2A1C2A';

  const SKIN = [
    { l: '#FFEBDD', b: '#FFD9C2', s: '#F0B597' },
    { l: '#FBE0C8', b: '#F3C9A6', s: '#DBA27C' },
    { l: '#EFC9A1', b: '#E0AE80', s: '#C08A5C' },
    { l: '#D9A77A', b: '#C08657', s: '#98633C' },
    { l: '#C99A72', b: '#A87650', s: '#7E5434' }, // nâu đậm
    { l: '#FFF4EC', b: '#FCE4D6', s: '#EDBFA6' }, // trắng sứ
  ];
  const HAIR = [
    { l: '#5E4E63', b: '#3A2E40', s: '#231A28' }, // 0 đen
    { l: '#8A5A3C', b: '#6A402A', s: '#48291B' }, // 1 nâu đậm
    { l: '#C88A58', b: '#9A5E36', s: '#6E3E22' }, // 2 hạt dẻ
    { l: '#FFE6A6', b: '#F2C463', s: '#C9953D' }, // 3 vàng mật ong
    { l: '#FFD0E0', b: '#F59AB8', s: '#CF6F93' }, // 4 hồng pastel
    { l: '#E2D4FF', b: '#B79CF0', s: '#8A6FCB' }, // 5 tím lavender
    { l: '#CFF5E4', b: '#8FD9BA', s: '#5BAE8D' }, // 6 bạc hà
    { l: '#FFFFFF', b: '#E6E0EC', s: '#B5ACC4' }, // 7 bạch kim
    { l: '#C2BDC9', b: '#8D8796', s: '#625C6C' }, // 8 xám khói
    { l: '#FFA494', b: '#E0604F', s: '#A93C33' }, // 9 đỏ cam
    { l: '#9AAAE0', b: '#5A6CB0', s: '#38467E' }, // 10 xanh than
    { l: '#D98C9E', b: '#A04A62', s: '#6A2A3E' }, // 11 đỏ rượu
    { l: '#BEB0A0', b: '#8C7C6C', s: '#5E5246' }, // 12 nâu tro
    { l: '#D6F0FF', b: '#9ACFF2', s: '#5E9CCB' }, // 13 xanh pastel
    { l: '#FFD2A0', b: '#F29A50', s: '#BE6A2C' }, // 14 cam đào
  ];
  const HAIR_WEIGHTS = [24, 20, 13, 6, 5, 4, 3, 4, 4, 4, 3, 4, 5, 3, 3];
  const TIP_COLORS = [3, 4, 5, 6, 7, 9, 10, 11, 13, 14]; // màu nhuộm ombre đuôi tóc
  const CLOTH = [
    { l: '#FFE6DF', b: '#FFC4B5', s: '#E8968A' }, // 0 đào
    { l: '#E2F8EA', b: '#B6E8C8', s: '#7FC39C' }, // 1 bạc hà
    { l: '#FFF8D6', b: '#FFE48A', s: '#E0B850' }, // 2 bơ
    { l: '#F0EAFF', b: '#CDBDFF', s: '#9C86E0' }, // 3 lavender
    { l: '#E6F4FF', b: '#A9D6FF', s: '#6FA6DC' }, // 4 trời
    { l: '#6A78A8', b: '#3E4A78', s: '#2A3256' }, // 5 xanh than
    { l: '#605B66', b: '#3A363F', s: '#24212A' }, // 6 đen
    { l: '#FFFFFF', b: '#F1ECE8', s: '#C9C0BA' }, // 7 trắng
    { l: '#FF9B9B', b: '#E5505A', s: '#B0323E' }, // 8 đỏ
    { l: '#9CBEE6', b: '#5F86BF', s: '#3F5F94' }, // 9 jean
    { l: '#E2CDB0', b: '#B89870', s: '#8A6D4A' }, // 10 be
    { l: '#B8E0A8', b: '#6FAE62', s: '#467A42' }, // 11 xanh lá
    { l: '#FFC2DC', b: '#F27AAE', s: '#BE4A7E' }, // 12 hồng đậm
    { l: '#C9A27E', b: '#8A6142', s: '#5C3E28' }, // 13 nâu
    { l: '#FFDF9A', b: '#E8A93E', s: '#B07A22' }, // 14 vàng mù tạt
    { l: '#D7D3DC', b: '#A9A3B2', s: '#76707F' }, // 15 xám
  ];
  const SHOES = [
    { l: '#FFFFFF', b: '#ECE6E2', s: '#B9AFA8' },
    { l: '#605B66', b: '#3A363F', s: '#1E1B22' },
    { l: '#FF9B9B', b: '#E5505A', s: '#A8303B' },
    { l: '#E2D4FF', b: '#B79CF0', s: '#7E63BD' },
    { l: '#D8B48A', b: '#A47648', s: '#6E4C2C' },
    { l: '#A9D6FF', b: '#6FA6DC', s: '#3F6FA4' },
  ];
  const EYES = ['#6B4632', '#4A3A30', '#3D5A99', '#6A4A8A', '#3F7A5A', '#8A5A2A', '#2F6E8A', '#8A3A4A', '#555060'];
  const GOLD = '#FFD34D', GOLD_S = '#D9A62E';

  /* Kiểu tóc = phần tóc sau (back) + mái trước (front) + phần thêm (búi, bím...).
     Có cả tên kiểu cũ để bản lưu cũ vẫn vẽ được. */
  const STYLE = {
    // ---- Nữ ----
    long: { back: 'long', front: 'side', lock: 24 },
    wavy: { back: 'wavy', front: 'side', lock: 24 },
    hime: { back: 'long', front: 'blunt', lock: 22 },
    bob: { back: 'bob', front: 'side', lock: 19 },
    ponytail: { back: 'ponytail', front: 'side', lock: 15 },
    buns: { back: 'buns', front: 'side', lock: 15 },
    twintails: { back: 'twintails', front: 'side', lock: 15 },
    braid: { back: 'bob', front: 'side', lock: 17, braid: true },
    longcurtain: { back: 'long', front: 'curtain' },
    pixie: { back: 'nape', front: 'pixie' },
    curlylong: { back: 'curlylong', front: 'side', lock: 20 },
    halfup: { back: 'long', front: 'side', lock: 22, bun: 'small' },
    lowtails: { back: 'bob', front: 'side', lock: 16, lowtails: true },
    sidepony: { back: 'sidepony', front: 'side', lock: 15 },
    topbun: { back: null, front: 'side', lock: 18, bun: 'big' },
    wavyblunt: { back: 'wavy', front: 'blunt', lock: 22 },
    bobbang: { back: 'bob', front: 'blunt', lock: 17 },
    curlybang: { back: 'curlylong', front: 'curtain' },
    ponybang: { back: 'ponytail', front: 'blunt', lock: 14 },
    twinbang: { back: 'twintails', front: 'blunt', lock: 14 },
    longpart: { back: 'long', front: 'longpart', lock: 23 },
    // ---- Nam ----
    short: { back: null, front: 'short' },
    spiky: { back: null, front: 'short', spiky: true },
    sweep: { back: null, front: 'sweep' },
    curtain: { back: null, front: 'curtain' },
    curly: { back: null, front: 'curly' },
    mullet: { back: 'mullet', front: 'short' },
    wolf: { back: 'mullet', front: 'curtain' },
    buzz: { back: null, front: 'buzz' },
    mushroom: { back: 'mushroom', front: 'mushroom' },
    twoblock: { back: null, front: 'twoblock' },
    slick: { back: null, front: 'slick' },
    messy: { back: 'nape', front: 'messy' },
    manbun: { back: null, front: 'pulled', bun: 'small' },
    halflong: { back: 'shoulder', front: 'curtain' },
    parted: { back: null, front: 'parted' },
    comma: { back: null, front: 'comma' },
    crew: { back: null, front: 'crew' },
    undercut: { back: null, front: 'undercut' },
    quiff: { back: null, front: 'quiff' },
    fringe: { back: null, front: 'fringe' },
    fluffy: { back: null, front: 'fluffy' },
  };
  const styleOf = (ap) => STYLE[ap.hairStyle] || STYLE.short;

  /* Mỗi giới kiểu tóc riêng, tủ đồ riêng. Tóc nam chỉ có kiểu ngắn (không xõa vai, không mullet, không búi) */
  const STYLES_F = ['long', 'wavy', 'hime', 'bob', 'ponytail', 'buns', 'twintails', 'braid', 'longcurtain', 'curlylong', 'halfup', 'lowtails', 'sidepony', 'topbun', 'wavyblunt', 'bobbang', 'curlybang', 'ponybang', 'twinbang', 'longpart'];
  const STYLES_M = ['short', 'spiky', 'sweep', 'curtain', 'curly', 'buzz', 'mushroom', 'twoblock', 'slick', 'messy', 'parted', 'comma', 'crew', 'undercut', 'quiff', 'fringe', 'fluffy'];
  const LONG_M = { mullet: 1, wolf: 1, halflong: 1, manbun: 1 }; // kiểu cũ: tự đổi khi mở bản lưu
  const OUTFITS_F = ['crop', 'dress', 'tee', 'hoodie', 'cardigan', 'idol', 'sweater', 'blouse', 'sailor', 'overall', 'offshoulder', 'stripe', 'aodai', 'pinafore', 'turtleneck', 'blazer', 'sweatshirt'];
  const OUTFITS_M = ['tee', 'hoodie', 'jacket', 'idol', 'shirt', 'plaid', 'uniform', 'varsity', 'tank', 'vest', 'polo', 'denim', 'suit', 'turtleneck', 'jersey', 'coat', 'sweatshirt'];
  const LONG_SLEEVE = { hoodie: 1, jacket: 1, idol: 1, sweater: 1, plaid: 1, uniform: 1, varsity: 1, cardigan: 1, vest: 1, denim: 1, aodai: 1, turtleneck: 1, blazer: 1, sweatshirt: 1, suit: 1, coat: 1 };
  const INNER_SLEEVE = { varsity: 1, vest: 1, pinafore: 1 }; // tay áo lấy màu áo trong
  const OPEN_NECK = { tee: 1, tank: 1, crop: 1, dress: 1, stripe: 1, blouse: 1, overall: 1, offshoulder: 1, jersey: 1, blazer: 1 };

  function weighted(weights) {
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < weights.length; i++) { r -= weights[i]; if (r < 0) return i; }
    return 0;
  }
  const pickOther = (list, not) => U.pick(list.filter((x) => x !== not));

  function randomAppearance(gender) {
    const female = gender === 'Nữ';
    const hairStyle = U.pick(female ? STYLES_F : STYLES_M);
    const def = STYLE[hairStyle];
    const outfit = U.pick(female ? OUTFITS_F : OUTFITS_M);
    let top = U.ri(0, CLOTH.length - 1);
    let inner = U.pick([7, 7, 2, 0, 4, 15]);
    let accent = U.pick([8, 3, 2, 4, 0, 12, 11]);
    let bottom = U.pick([5, 6, 9, 9, 10, 7, 0, 3, 13, 15]);
    if (outfit === 'uniform') { top = U.pick([5, 6, 10, 15, 3]); inner = 7; accent = U.pick([8, 4, 12, 5]); }
    if (outfit === 'varsity') inner = U.pick([7, 2, 10]);
    if (outfit === 'sailor') { top = 7; accent = U.pick([5, 5, 6, 9]); inner = U.pick([8, 12, 2]); bottom = accent; }
    if (outfit === 'vest') { top = U.pick([10, 5, 15, 13, 14, 11]); inner = U.pick([7, 7, 4]); }
    if (outfit === 'denim') { top = 9; inner = U.pick([7, 6, 15, 2]); }
    if (outfit === 'suit' || outfit === 'blazer') { top = U.pick([5, 6, 10, 15, 13, 3, 0]); inner = 7; if (outfit === 'suit') bottom = U.pick([top, top, 6, 5]); }
    if (outfit === 'coat') { top = U.pick([10, 13, 6, 5, 15]); inner = U.pick([7, 6, 15, 2]); }
    if (outfit === 'aodai') { top = U.pick([0, 1, 2, 3, 4, 7, 8, 12]); bottom = U.pick([7, 7, 7, top]); }
    if (outfit === 'pinafore') { inner = 7; }
    if (outfit === 'jersey') { inner = 7; }
    if (bottom === top && outfit !== 'sailor' && outfit !== 'aodai' && outfit !== 'suit') bottom = top === 9 ? 6 : 9;

    let bottomType = 'pants';
    if (outfit === 'crop' || outfit === 'dress' || outfit === 'pinafore') bottomType = 'skirt';
    else if (outfit === 'aodai' || outfit === 'suit' || outfit === 'coat') bottomType = 'pants';
    else if (outfit === 'uniform' || outfit === 'sailor') bottomType = female ? 'skirt' : 'pants';
    else if (female) bottomType = U.pick(['pants', 'pants', 'skirt', 'skirt', 'shorts']);
    else bottomType = U.pick(['pants', 'pants', 'pants', 'shorts']);

    // Phụ kiện: tối đa 1 món trên đầu + 1 món khác (không có kính râm)
    const heads = female ? ['clip', 'ribbon', 'headband', 'hairpin', 'cap', 'beanie'] : ['cap', 'beanie', 'headband'];
    let accessory = Math.random() < (female ? 0.45 : 0.3) ? U.pick(heads) : 'none';
    if ((accessory === 'cap' || accessory === 'beanie') && (def.back === 'buns' || def.bun)) accessory = 'none';
    let extra = Math.random() < 0.3 ? U.pick(['earring', 'earring', 'necklace', 'headphones', 'bandaid']) : 'none';
    if (extra === 'necklace' && !OPEN_NECK[outfit]) extra = 'earring';

    const hair = weighted(HAIR_WEIGHTS);
    return {
      skin: weighted([24, 30, 22, 10, 6, 8]),
      hair,
      hairStyle,
      outfit,
      top,
      bottom,
      bottomType,
      inner,
      accent,
      shoes: weighted([40, 22, 12, 8, 10, 8]),
      shoeType: Math.random() < (female ? 0.2 : 0.12) ? 'boots' : 'sneaker',
      socks: U.pick([0, 0, 1, 2]),
      eye: weighted([36, 24, 8, 7, 6, 6, 5, 4, 4]),
      eyeShape: U.pick(['round', 'round', 'big', 'sharp', 'droopy']),
      brow: U.pick(['normal', 'normal', 'thick', 'arched']),
      mouth: U.pick(['line', 'line', 'smile', female ? 'lips' : 'smile']),
      mark: ['none', 'mole', 'freckles'][weighted([78, 11, 11])],
      tips: def.back && Math.random() < 0.12 ? pickOther(TIP_COLORS, hair) : null,
      streak: Math.random() < 0.07 ? pickOther([4, 5, 6, 7, 10, 13, 14], hair) : null,
      accessory,
      extra,
      preset: null, // khóa preset Aseprite (manifest.presets)
      layers: null, // { body, outfit, hair, face } (manifest.layers)
    };
  }

  /* ---------- Vẽ bằng lưới pixel ---------- */
  const grid = () => Array.from({ length: H }, () => new Array(W).fill(null));
  function P(g, x, y, c) { if (x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; }
  function R(g, x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(g, x + i, y + j, c); }
  function S(g, y0, spans, c) { spans.forEach((sp, j) => { if (sp) for (let x = sp[0]; x <= sp[1]; x++) P(g, x, y0 + j, c); }); }
  function pts(g, list, c, oy = 0) { list.forEach(([x, y]) => P(g, x, y + oy, c)); }
  const isHair = (c, Hc) => c === Hc.l || c === Hc.b || c === Hc.s;
  /* Đổi màu các pixel tóc trong vùng (nhuộm ombre / sợi highlight) */
  function recolor(g, Hc, To, test) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = g[y][x];
      if (!test(x, y) || !isHair(c, Hc)) continue;
      g[y][x] = c === Hc.l ? To.l : c === Hc.b ? To.b : To.s;
    }
  }

  function drawHairBack(g, ap, Hc, oy, frame) {
    const sway = frame === 1 || frame === 2 ? 1 : 0;
    const def = styleOf(ap);
    const back = def.back;
    if (back === 'long') {
      R(g, 7, 7 + oy, 18, 4, Hc.b);
      R(g, 6, 11 + oy, 20, 20 - oy, Hc.b);
      for (let y = 11 + oy; y < 31; y++) { P(g, 6, y, Hc.s); P(g, 25, y, Hc.s); }
      for (let y = 12 + oy; y < 22; y++) P(g, 7, y, Hc.l);
      S(g, 31, [[6 + sway, 9 + sway], [6 + sway, 7 + sway]], Hc.b);
      S(g, 31, [[22 - sway, 25 - sway], [24 - sway, 25 - sway]], Hc.b);
    } else if (back === 'wavy') {
      R(g, 7, 7 + oy, 18, 4, Hc.b);
      for (let y = 11 + oy; y < 32; y++) {
        const w = (y >> 2) % 2; // sóng dài 4 hàng cho mượt
        const xl = 6 - w, xr = 25 + w;
        for (let x = xl; x <= xr; x++) P(g, x, y, Hc.b);
        P(g, xl, y, Hc.s); P(g, xr, y, Hc.s);
        if (y < 24) P(g, xl + 1, y, Hc.l);
      }
      S(g, 32, [[5 + sway, 9 + sway], [6 + sway, 8 + sway]], Hc.b);
      S(g, 32, [[22 - sway, 26 - sway], [23 - sway, 25 - sway]], Hc.b);
    } else if (back === 'bob') {
      R(g, 7, 7 + oy, 18, 14, Hc.b);
      for (let y = 9 + oy; y < 21 + oy; y++) { P(g, 7, y, Hc.s); P(g, 24, y, Hc.s); }
      S(g, 21 + oy, [[7, 10]], Hc.s);
      S(g, 21 + oy, [[21, 24]], Hc.s);
    } else if (back === 'ponytail') {
      const t = sway;
      S(g, 5 + oy, [[22, 25], [22, 25], [23, 26], [23, 26]], Hc.b);
      for (let y = 9; y <= 19; y++) R(g, 24 + (y > 14 ? t : 0), y + oy, 3, 1, Hc.b);
      S(g, 20 + oy, [[25 + t, 27 + t], [25 + t, 27 + t], [26 + t, 27 + t], [26 + t, 26 + t]], Hc.b);
      for (let y = 10; y <= 21; y++) P(g, 26 + (y > 14 ? t : 0), y + oy, Hc.s);
      pts(g, [[23, 7], [24, 7], [23, 8], [24, 8]], CLOTH[ap.accent].b, oy);
    } else if (back === 'buns') {
      const bun = (cx) => {
        S(g, 1 + oy, [[cx - 1, cx + 1], [cx - 2, cx + 2], [cx - 2, cx + 2], [cx - 2, cx + 2], [cx - 1, cx + 1]], Hc.b);
        P(g, cx - 1, 2 + oy, Hc.l); P(g, cx + 1, 4 + oy, Hc.s); P(g, cx + 2, 3 + oy, Hc.s);
      };
      bun(9); bun(22);
    } else if (back === 'twintails') {
      // Hai bím buộc hai bên, đuôi đung đưa
      const rows = [[8, 6, 8], [9, 5, 8], [10, 4, 7], [11, 4, 7], [12, 4, 7]];
      for (let y = 13; y <= 25; y++) rows.push([y, 3, 6]);
      rows.push([26, 4, 6], [27, 4, 6], [28, 5, 6], [29, 5, 5]);
      const tie = CLOTH[ap.accent];
      [false, true].forEach((mirror) => {
        const X = (x) => (mirror ? 31 - x : x);
        rows.forEach(([y, x0, x1]) => {
          const d = y >= 18 ? sway : 0;
          for (let x = x0; x <= x1; x++) P(g, X(x + d), y + oy, Hc.b);
          P(g, X(x0 + d), y + oy, y < 22 ? Hc.l : Hc.b);
          P(g, X(x1 + d), y + oy, Hc.s);
        });
        for (let x = 4; x <= 7; x++) P(g, X(x), 10 + oy, tie.b);
        P(g, X(5), 11 + oy, tie.s);
      });
    } else if (back === 'mullet') {
      R(g, 9, 17 + oy, 14, 7, Hc.b);
      for (let y = 17 + oy; y < 24 + oy; y++) { P(g, 9, y, Hc.s); P(g, 22, y, Hc.s); }
      pts(g, [[9, 24], [10, 24], [12, 24], [19, 24], [21, 24], [22, 24], [10, 25], [21, 25]], Hc.b, oy);
    } else if (back === 'nape') {
      R(g, 9, 16 + oy, 14, 6, Hc.b);
      S(g, 22 + oy, [[9, 12]], Hc.s); S(g, 22 + oy, [[19, 22]], Hc.s);
    } else if (back === 'sidepony') {
      // Đuôi ngựa buộc lệch bên phải, thả xuống vai
      const tie = CLOTH[ap.accent];
      S(g, 6 + oy, [[21, 24], [21, 25], [22, 25], [23, 26]], Hc.b);
      const rows = [[10, 24, 26], [11, 24, 26], [12, 24, 27]];
      for (let y = 13; y <= 22; y++) rows.push([y, 24, 27]);
      rows.push([23, 24, 26], [24, 24, 26], [25, 25, 26], [26, 25, 25]);
      rows.forEach(([y, x0, x1]) => {
        const d = y >= 17 ? -sway : 0;
        for (let x = x0; x <= x1; x++) P(g, x + d, y + oy, Hc.b);
        P(g, x0 + d, y + oy, y < 20 ? Hc.l : Hc.b);
        P(g, x1 + d, y + oy, Hc.s);
      });
      R(g, 24, 10 + oy, 3, 1, tie.b); P(g, 26, 10 + oy, tie.s);
    } else if (back === 'curlylong') {
      // Xoăn lọn to: mép uốn lượn 1 pixel mỗi hàng (sóng 6 hàng) cho mượt, không chấm lẻ
      const WAVE = [0, 1, 2, 2, 1, 0];
      R(g, 7, 6 + oy, 18, 3, Hc.b);
      S(g, 9 + oy, [[6, 25], [6, 25]], Hc.b);
      for (let y = 11 + oy; y <= 31; y++) {
        const k = (y - 11 - oy) % 6, o = WAVE[k];
        const xl = 6 - o, xr = 25 + o;
        for (let x = xl; x <= xr; x++) P(g, x, y, Hc.b);
        P(g, xl, y, Hc.s); P(g, xr, y, Hc.s);
        if (o === 2) { P(g, xl + 1, y, Hc.l); P(g, xl + 2, y, Hc.l); }
      }
      S(g, 32, [[5 + sway, 8 + sway], [6 + sway, 7 + sway]], Hc.b);
      S(g, 32, [[23 - sway, 26 - sway], [24 - sway, 25 - sway]], Hc.b);
    } else if (back === 'mushroom') {
      R(g, 7, 6 + oy, 18, 11, Hc.b);
      for (let y = 8 + oy; y < 17 + oy; y++) { P(g, 7, y, Hc.s); P(g, 24, y, Hc.s); }
    } else if (back === 'shoulder') {
      // Tóc nam dài ngang vai, đuôi hơi vểnh
      R(g, 7, 7 + oy, 18, 4, Hc.b);
      R(g, 6, 11 + oy, 20, 12, Hc.b);
      for (let y = 11 + oy; y < 23 + oy; y++) { P(g, 6, y, Hc.s); P(g, 25, y, Hc.s); }
      for (let y = 12 + oy; y < 19 + oy; y++) P(g, 7, y, Hc.l);
      S(g, 23 + oy, [[5 + sway, 8 + sway], [5 + sway, 6 + sway]], Hc.b);
      S(g, 23 + oy, [[23 - sway, 26 - sway], [25 - sway, 26 - sway]], Hc.b);
    } else if (back === 'curly') {
      for (let y = 7 + oy; y <= 19 + oy; y++) {
        const w = y % 2 ? 0 : 1;
        for (let x = 6 - w; x <= 25 + w; x++) P(g, x, y, Hc.b);
        P(g, 6 - w, y, Hc.s); P(g, 25 + w, y, Hc.s);
      }
      S(g, 20 + oy, [[7, 10]], Hc.b); S(g, 20 + oy, [[21, 24]], Hc.b);
      S(g, 21 + oy, [[8, 9]], Hc.s); S(g, 21 + oy, [[22, 23]], Hc.s);
    }
    // Búi tóc trên đỉnh
    if (def.bun === 'small') {
      S(g, 1 + oy, [[14, 17], [13, 18], [13, 18], [14, 17]], Hc.b);
      pts(g, [[14, 2], [15, 2]], Hc.l, oy); pts(g, [[18, 3], [17, 4]], Hc.s, oy);
    } else if (def.bun === 'big') {
      S(g, 1 + oy, [[13, 18], [12, 19], [12, 19], [12, 19]], Hc.b);
      pts(g, [[13, 2], [14, 2], [13, 3]], Hc.l, oy);
      pts(g, [[15, 3], [16, 3], [17, 2], [19, 3], [19, 4]], Hc.s, oy);
    }
    // Nhuộm ombre phần đuôi tóc
    if (ap.tips != null && ap.tips !== ap.hair && HAIR[ap.tips]) recolor(g, Hc, HAIR[ap.tips], (x, y) => y >= 21);
  }

  function drawLegs(g, ap, Sk) {
    const bot = CLOTH[ap.bottom] || CLOTH[9];
    const shoe = SHOES[ap.shoes] || SHOES[0];
    const skirt = ap.outfit === 'crop' || ap.outfit === 'dress' || ap.bottomType === 'skirt';
    const sock = ap.socks === 1 ? { b: '#3A363F', s: '#24212A' } : ap.socks === 2 ? null : { b: '#FFFFFF', s: '#DDD6D0' };
    if (skirt) {
      R(g, 12, 38, 3, 4, Sk.b); R(g, 17, 38, 3, 4, Sk.b);
      P(g, 14, 38, Sk.s); P(g, 19, 38, Sk.s);
      if (sock) {
        R(g, 12, 39, 3, 3, sock.b); R(g, 17, 39, 3, 3, sock.b);
        P(g, 14, 40, sock.s); P(g, 19, 40, sock.s); P(g, 14, 41, sock.s); P(g, 19, 41, sock.s);
      } else for (let y = 39; y < 42; y++) { P(g, 14, y, Sk.s); P(g, 19, y, Sk.s); }
    } else if (ap.bottomType === 'shorts') {
      R(g, 11, 34, 10, 1, bot.b);
      R(g, 11, 35, 4, 3, bot.b); R(g, 17, 35, 4, 3, bot.b);
      for (let y = 34; y < 38; y++) { P(g, 14, y, bot.s); P(g, 20, y, bot.s); }
      R(g, 11, 37, 4, 1, bot.s); R(g, 17, 37, 4, 1, bot.s);
      R(g, 12, 38, 3, 4, Sk.b); R(g, 18, 38, 3, 4, Sk.b);
      for (let y = 38; y < 42; y++) { P(g, 14, y, Sk.s); P(g, 20, y, Sk.s); }
      if (sock) { R(g, 12, 40, 3, 2, sock.b); R(g, 18, 40, 3, 2, sock.b); P(g, 14, 41, sock.s); P(g, 20, 41, sock.s); }
    } else {
      R(g, 11, 34, 10, 1, bot.b);
      R(g, 11, 35, 4, 7, bot.b); R(g, 17, 35, 4, 7, bot.b);
      for (let y = 34; y < 42; y++) { P(g, 14, y, bot.s); P(g, 20, y, bot.s); }
      P(g, 12, 37, bot.l); P(g, 18, 37, bot.l);
    }
    if (ap.shoeType === 'boots') {
      R(g, 11, 39, 4, 3, shoe.b); R(g, 17, 39, 4, 3, shoe.b);
      for (let y = 39; y < 42; y++) { P(g, 14, y, shoe.s); P(g, 20, y, shoe.s); }
      P(g, 12, 39, shoe.l); P(g, 18, 39, shoe.l);
    }
    R(g, 10, 42, 5, 2, shoe.b); R(g, 17, 42, 5, 2, shoe.b);
    R(g, 11, 42, 2, 1, shoe.l); R(g, 18, 42, 2, 1, shoe.l);
    R(g, 10, 43, 5, 1, shoe.s); R(g, 17, 43, 5, 1, shoe.s);
  }

  function drawSkirt(g, skirt) {
    S(g, 32, [[10, 21], [9, 22], [9, 22], [8, 23], [8, 23], [8, 23]], skirt.b);
    R(g, 10, 32, 12, 1, skirt.s);
    [11, 15, 19].forEach((x) => { for (let yy = 34; yy < 38; yy++) P(g, x, yy, skirt.s); });
    R(g, 8, 37, 16, 1, skirt.s);
    R(g, 9, 33, 3, 1, skirt.l);
  }

  function drawTorso(g, ap, Sk, oy) {
    const top = CLOTH[ap.top] || CLOTH[0];
    const inner = CLOTH[ap.inner] || CLOTH[7];
    const acc = CLOTH[ap.accent] || CLOTH[8];
    const bot = CLOTH[ap.bottom] || CLOTH[9];
    const o = ap.outfit;
    const y = 24 + oy;
    const collarCol = ap.top === 7 ? '#A9D6FF' : '#FFFFFF';

    // Tay
    const sleeveRows = o === 'tank' ? 0 : LONG_SLEEVE[o] ? 7 : 3;
    R(g, 8, y + 1, 2, 9, Sk.b); R(g, 22, y + 1, 2, 9, Sk.b);
    for (let j = 1; j < 10; j++) P(g, 23, y + j, Sk.s);
    if (sleeveRows) {
      const sl = INNER_SLEEVE[o] ? inner : top;
      R(g, 8, y + 1, 2, sleeveRows, sl.b); R(g, 22, y + 1, 2, sleeveRows, sl.b);
      for (let j = 1; j <= sleeveRows; j++) P(g, 23, y + j, sl.s);
      if (sleeveRows === 3) R(g, 8, y + 1, 2, 1, sl.l);
    }
    if (o === 'blouse') { // tay phồng
      R(g, 7, y + 1, 3, 3, top.b); R(g, 22, y + 1, 3, 3, top.b);
      P(g, 7, y + 3, top.s); for (let j = 1; j <= 3; j++) P(g, 24, y + j, top.s);
      P(g, 8, y + 1, top.l);
    }
    if (o === 'idol') { R(g, 8, y + 7, 2, 1, '#FFFFFF'); R(g, 22, y + 7, 2, 1, '#FFFFFF'); }
    if (o === 'hoodie' || o === 'sweater' || o === 'cardigan' || o === 'denim' || o === 'sweatshirt' || o === 'turtleneck') { R(g, 8, y + 7, 2, 1, top.s); R(g, 22, y + 7, 2, 1, top.s); }
    if (o === 'suit' || o === 'blazer' || o === 'coat') { R(g, 8, y + 6, 2, 1, top.s); R(g, 22, y + 6, 2, 1, top.s); R(g, 8, y + 7, 2, 1, '#FFFFFF'); R(g, 22, y + 7, 2, 1, '#FFFFFF'); }
    if (o === 'sailor' || o === 'polo' || o === 'jersey') { R(g, 8, y + 3, 2, 1, acc.b); R(g, 22, y + 3, 2, 1, acc.b); }
    if (o === 'varsity') { R(g, 8, y + 7, 2, 1, acc.b); R(g, 22, y + 7, 2, 1, acc.b); }
    if (o === 'plaid') [3, 6].forEach((j) => { R(g, 8, y + j, 2, 1, top.s); R(g, 22, y + j, 2, 1, top.s); });

    if (o === 'crop' || o === 'dress') {
      // Thân trên + váy xòe
      S(g, y, [[11, 20]], top.b);
      R(g, 10, y + 1, 12, 5, top.b);
      for (let j = 0; j < 6; j++) P(g, 21, y + j, top.s);
      R(g, 11, y + 1, 3, 1, top.l);
      if (o === 'crop') {
        R(g, 11, y + 6, 10, 2, Sk.b); P(g, 20, y + 6, Sk.s); P(g, 20, y + 7, Sk.s);
      } else {
        R(g, 10, y + 6, 12, 2, top.b); R(g, 10, y + 6, 12, 1, acc.b); P(g, 21, y + 7, top.s);
      }
      drawSkirt(g, o === 'dress' ? top : bot);
      if (o === 'dress') pts(g, [[15, 30], [16, 30]], acc.s, oy);
      if (o === 'crop') pts(g, [[15, 27], [16, 27], [14, 28], [17, 28]], '#FFFFFF', oy);
      return;
    }

    if (o === 'pinafore') {
      // Váy yếm: sơ mi bên trong, yếm và váy cùng màu
      S(g, y, [[11, 20]], inner.b);
      R(g, 10, y + 1, 12, 7, inner.b);
      for (let j = 0; j < 8; j++) P(g, 21, y + j, inner.s);
      pts(g, [[15, 1], [16, 1]], acc.b, y); pts(g, [[14, 1], [17, 1]], acc.s, y);
      for (let j = 0; j <= 3; j++) { P(g, 12, y + j, top.b); P(g, 19, y + j, top.b); }
      R(g, 12, y + 3, 8, 3, top.b); for (let j = 3; j <= 5; j++) P(g, 19, y + j, top.s);
      R(g, 10, y + 6, 12, 2, top.b); P(g, 21, y + 6, top.s); P(g, 21, y + 7, top.s);
      pts(g, [[12, 3], [19, 3]], GOLD, y);
      R(g, 14, y + 4, 4, 1, top.s);
      drawSkirt(g, top);
      return;
    }

    // Thân áo thường
    S(g, y, [[11, 20]], top.b);
    R(g, 10, y + 1, 12, 9, top.b);
    for (let j = 0; j < 10; j++) P(g, 21, y + j, top.s);
    if (LONG_SLEEVE[o]) for (let j = 1; j < 10; j++) P(g, 10, y + j, top.s); // tách tay khỏi thân
    R(g, 10, y + 9, 12, 1, top.s);
    R(g, 11, y + 1, 3, 1, top.l);

    if (o === 'hoodie') {
      S(g, y, [[11, 20], [12, 19]], top.s);
      pts(g, [[14, 2], [14, 3], [17, 2], [17, 3]], '#FFFFFF', y);
      pts(g, [[14, 4], [17, 4]], '#D8D0CA', y);
      R(g, 12, y + 6, 8, 1, top.s); P(g, 12, y + 7, top.s); P(g, 19, y + 7, top.s);
    } else if (o === 'jacket') {
      R(g, 14, y, 4, 10, inner.b);
      for (let j = 0; j < 10; j++) P(g, 17, y + j, inner.s);
      for (let j = 1; j < 10; j++) { P(g, 13, y + j, top.s); P(g, 18, y + j, top.s); }
      pts(g, [[15, 4], [16, 4]], acc.b, y);
    } else if (o === 'tee') {
      R(g, 14, y, 4, 1, Sk.s);
      pts(g, [[15, 3], [16, 3], [14, 4], [15, 4], [16, 4], [17, 4], [15, 5], [16, 5]], acc.b, y);
    } else if (o === 'stripe') {
      R(g, 14, y, 4, 1, Sk.s);
      [3, 5, 7].forEach((j) => R(g, 10, y + j, 11, 1, inner.b === top.b ? '#FFFFFF' : inner.b));
    } else if (o === 'idol') {
      S(g, y, [[13, 18], [14, 17], [14, 17], [15, 16]], '#FFFFFF');
      pts(g, [[15, 1], [16, 1]], acc.s, y);
      for (let j = 2; j <= 6; j++) { P(g, 15, y + j, acc.b); P(g, 16, y + j, acc.b); }
      P(g, 16, y + 6, acc.s);
      for (let j = 1; j <= 4; j++) { P(g, 13, y + j, top.s); P(g, 18, y + j, top.s); }
      pts(g, [[12, 5], [12, 7]], GOLD, y);
    } else if (o === 'sweater') {
      for (let x = 10; x <= 21; x++) P(g, x, y + 9, x % 2 ? top.s : top.b); // bo gấu len
      pts(g, [[13, 0], [14, 0], [17, 0], [18, 0], [14, 1], [17, 1]], collarCol, y);
      for (let j = 2; j <= 7; j++) P(g, 15 + (j % 2), y + j, top.s); // vặn thừng
    } else if (o === 'shirt') {
      pts(g, [[12, 0], [13, 0], [13, 1], [14, 1], [17, 1], [18, 1], [18, 0], [19, 0]], top.l === top.b ? '#FFFFFF' : top.l, y);
      pts(g, [[14, 2], [17, 2]], top.s, y);
      for (let j = 2; j <= 8; j++) P(g, 16, y + j, top.s);
      pts(g, [[15, 3], [15, 5], [15, 7]], top.s, y);
      pts(g, [[18, 3], [19, 3]], top.s, y);
    } else if (o === 'plaid') {
      for (let j = 1; j <= 9; j++) if (j % 3 === 0) R(g, 10, y + j, 12, 1, top.s);
      [12, 19].forEach((x) => { for (let j = 1; j <= 9; j++) P(g, x, y + j, top.s); });
      R(g, 14, y, 4, 10, inner.b);
      for (let j = 0; j < 10; j++) { P(g, 17, y + j, inner.s); P(g, 13, y + j, top.s); P(g, 18, y + j, top.s); }
    } else if (o === 'uniform') {
      S(g, y, [[14, 17], [14, 17], [15, 16], [15, 16]], '#FFFFFF');
      for (let j = 0; j <= 4; j++) { P(g, 13, y + j, top.s); P(g, 18, y + j, top.s); }
      if (ap.bottomType === 'skirt') { // nơ cho đồng phục nữ
        pts(g, [[14, 1], [17, 1], [14, 2], [17, 2]], acc.b, y);
        pts(g, [[15, 1], [16, 1]], acc.s, y);
      } else { // cà vạt
        pts(g, [[15, 1], [16, 1]], acc.s, y);
        for (let j = 2; j <= 5; j++) { P(g, 15, y + j, acc.b); P(g, 16, y + j, acc.s); }
      }
      pts(g, [[14, 6], [14, 8]], GOLD, y);
      P(g, 19, y + 3, GOLD);
    } else if (o === 'varsity') {
      R(g, 11, y, 10, 1, acc.b);
      R(g, 10, y + 9, 12, 1, acc.b);
      for (let j = 1; j <= 8; j++) P(g, 16, y + j, top.s);
      pts(g, [[15, 2], [15, 4], [15, 6], [15, 8]], '#FFFFFF', y);
      pts(g, [[18, 3], [19, 3], [18, 4], [18, 5], [19, 5]], acc.b, y);
    } else if (o === 'tank') {
      S(g, y, [[13, 18], [14, 17]], Sk.b);
      P(g, 10, y + 1, Sk.b); P(g, 21, y + 1, Sk.s);
      R(g, 11, y + 6, 10, 1, acc.b);
    } else if (o === 'blouse') {
      pts(g, [[12, 0], [13, 0], [13, 1], [18, 0], [19, 0], [18, 1]], collarCol, y);
      pts(g, [[14, 1], [17, 1], [14, 2], [17, 2]], acc.b, y);
      pts(g, [[15, 1], [16, 1]], acc.s, y);
    } else if (o === 'cardigan') {
      // Áo khoác len mỏng mở cúc, áo trong
      R(g, 13, y, 6, 10, inner.b);
      for (let j = 0; j < 10; j++) P(g, 18, y + j, inner.s);
      R(g, 14, y, 4, 1, Sk.s);
      for (let j = 1; j < 10; j++) { P(g, 12, y + j, top.s); P(g, 19, y + j, top.s); }
      pts(g, [[12, 3], [12, 6]], '#FFFFFF', y);
      for (let x = 10; x <= 21; x++) if (x < 13 || x > 18) P(g, x, y + 9, x % 2 ? top.s : top.b);
    } else if (o === 'sailor') {
      // Đồng phục thủy thủ: cổ lá sen to, nơ ngực
      R(g, 10, y, 12, 2, acc.b);
      R(g, 10, y + 1, 3, 1, '#FFFFFF'); R(g, 19, y + 1, 3, 1, '#FFFFFF');
      S(g, y, [[14, 17], [15, 16]], Sk.b);
      pts(g, [[14, 2], [17, 2], [14, 3], [17, 3]], inner.b, y);
      pts(g, [[15, 2], [16, 2]], inner.s, y);
    } else if (o === 'offshoulder') {
      // Áo trễ vai: lộ vai, viền bèo
      S(g, y, [[11, 20]], Sk.b); R(g, 10, y + 1, 12, 1, Sk.b);
      P(g, 21, y, Sk.s); P(g, 21, y + 1, Sk.s);
      R(g, 8, y + 1, 2, 1, Sk.b); R(g, 22, y + 1, 2, 1, Sk.b); P(g, 23, y + 1, Sk.s);
      for (let x = 8; x <= 23; x++) P(g, x, y + 2, x % 2 ? top.l : top.b);
    } else if (o === 'vest') {
      // Gi-lê len khoác ngoài sơ mi
      S(g, y, [[13, 18], [14, 17], [15, 16]], inner.b);
      pts(g, [[12, 0], [13, 0], [18, 0], [19, 0]], '#FFFFFF', y);
      pts(g, [[15, 1], [16, 1]], acc.s, y); pts(g, [[15, 2], [16, 2]], acc.b, y);
      pts(g, [[12, 4], [11, 5], [13, 5], [12, 6], [19, 4], [18, 5], [20, 5], [19, 6]], top.s, y);
      for (let x = 10; x <= 21; x++) P(g, x, y + 9, x % 2 ? top.s : top.b);
    } else if (o === 'polo') {
      R(g, 14, y, 4, 1, Sk.b);
      pts(g, [[12, 0], [13, 0], [13, 1], [18, 0], [19, 0], [18, 1]], top.l === top.b ? '#FFFFFF' : top.l, y);
      for (let j = 1; j <= 3; j++) P(g, 15, y + j, top.s);
      pts(g, [[16, 1], [16, 3]], '#FFFFFF', y);
      P(g, 19, y + 3, acc.b);
    } else if (o === 'denim') {
      // Áo khoác jean: cổ bẻ, hai túi ngực nắp cài
      R(g, 14, y, 4, 10, inner.b);
      for (let j = 0; j < 10; j++) { P(g, 17, y + j, inner.s); P(g, 13, y + j, top.s); P(g, 18, y + j, top.s); }
      pts(g, [[11, 0], [12, 0], [12, 1], [19, 0], [20, 0], [19, 1]], top.l, y);
      pts(g, [[11, 3], [12, 3], [19, 3], [20, 3]], top.s, y);
      pts(g, [[12, 4], [19, 4]], GOLD, y);
    } else if (o === 'overall') {
      R(g, 14, y, 4, 1, Sk.s);
      R(g, 12, y + 3, 8, 7, bot.b);
      for (let j = 3; j <= 9; j++) P(g, 19, y + j, bot.s);
      R(g, 10, y + 8, 12, 2, bot.b);
      for (let j = 0; j <= 2; j++) { P(g, 12, y + j, bot.b); P(g, 19, y + j, bot.b); }
      pts(g, [[12, 3], [19, 3]], GOLD, y);
      R(g, 14, y + 5, 4, 1, bot.s);
    } else if (o === 'suit' || o === 'blazer') {
      // Áo vest: ve chữ V, sơ mi trắng; nam thắt cà vạt, nữ cài ghim
      S(g, y, [[14, 17], [14, 17], [15, 16], [15, 16], [15, 16]], '#FFFFFF');
      pts(g, [[13, 0], [13, 1], [14, 2], [14, 3], [14, 4], [18, 0], [18, 1], [17, 2], [17, 3], [17, 4]], top.l, y);
      pts(g, [[12, 1], [12, 2], [19, 1], [19, 2]], top.s, y);
      if (o === 'suit') {
        pts(g, [[15, 1], [16, 1]], acc.s, y);
        for (let j = 2; j <= 5; j++) { P(g, 15, y + j, acc.b); P(g, 16, y + j, acc.s); }
        P(g, 12, y + 3, '#FFFFFF');
      } else P(g, 12, y + 3, GOLD);
      for (let j = 5; j <= 9; j++) P(g, 16, y + j, top.s);
      pts(g, [[15, 6], [15, 8]], top.s, y);
      R(g, 18, y + 7, 3, 1, top.s);
    } else if (o === 'turtleneck') {
      // Áo len cổ lọ (cổ vẽ sau đầu), sọc gân dọc
      R(g, 12, y, 8, 1, top.s);
      [12, 15, 18].forEach((x) => { for (let j = 2; j <= 8; j++) P(g, x, y + j, top.s); });
    } else if (o === 'sweatshirt') {
      R(g, 13, y, 6, 1, top.s);
      for (let x = 10; x <= 21; x++) P(g, x, y + 9, x % 2 ? top.s : top.b);
      R(g, 14, y + 3, 4, 1, acc.b); pts(g, [[14, 4], [16, 4], [17, 4]], acc.b, y);
      P(g, 14, y + 3, '#FFFFFF');
    } else if (o === 'jersey') {
      // Áo thi đấu: cổ tim, sọc hông, số áo
      S(g, y, [[14, 17], [15, 16]], Sk.b);
      pts(g, [[13, 0], [18, 0], [14, 1], [17, 1], [15, 2], [16, 2]], acc.b, y);
      for (let j = 1; j <= 9; j++) { P(g, 10, y + j, acc.b); P(g, 21, y + j, acc.s); }
      pts(g, [[14, 4], [15, 4], [16, 4], [17, 4], [17, 5], [16, 6], [16, 7], [15, 8]], '#FFFFFF', y);
    } else if (o === 'coat') {
      // Áo măng tô dài quá đùi, thắt đai
      S(g, y, [[14, 17], [15, 16]], inner.b);
      pts(g, [[13, 0], [13, 1], [14, 2], [18, 0], [18, 1], [17, 2]], top.l, y);
      pts(g, [[12, 0], [11, 1], [19, 0], [20, 1]], top.l, y);
      for (let j = 3; j <= 9; j++) P(g, 16, y + j, top.s);
      pts(g, [[14, 3], [14, 5], [18, 3], [18, 5]], top.s, y);
      R(g, 10, y + 6, 12, 1, top.s); pts(g, [[16, 6]], GOLD, y);
      const y0 = y + 10, rows = 38 - y0;
      R(g, 10, y0, 12, rows, top.b);
      for (let j = 0; j < rows; j++) { P(g, 21, y0 + j, top.s); P(g, 16, y0 + j, top.s); }
      R(g, 10, 37, 12, 1, top.s);
      P(g, 11, y0, top.l);
    } else if (o === 'aodai') {
      // Áo dài: cổ cao (vẽ sau đầu), nẹp chéo, tà trước dài, xẻ tà hai bên
      pts(g, [[17, 0], [18, 1], [19, 1], [20, 2]], top.s, y);
      pts(g, [[18, 0], [19, 2]], GOLD, y);
      pts(g, [[13, 4], [12, 5], [14, 5], [13, 6]], acc.b, y); P(g, 13, y + 5, GOLD);
      R(g, 10, y + 8, 1, 2, bot.b); R(g, 21, y + 8, 1, 2, bot.b);
      const y0 = y + 10, end = 41;
      R(g, 12, y0, 8, end - y0, top.b);
      for (let j = y0; j < end; j++) { P(g, 19, j, top.s); }
      R(g, 12, end - 1, 8, 1, top.s);
      P(g, 13, y0 + 1, top.l);
    }

    if (ap.bottomType === 'skirt') drawSkirt(g, bot); // áo sơ vin trong váy
  }

  /* Cổ áo che cổ (vẽ sau phần đầu) */
  function drawCollar(g, ap, oy) {
    const top = CLOTH[ap.top] || CLOTH[0];
    if (ap.outfit === 'turtleneck') {
      R(g, 13, 22 + oy, 6, 2, top.b); P(g, 18, 22 + oy, top.s); P(g, 18, 23 + oy, top.s);
      R(g, 13, 22 + oy, 6, 1, top.l === top.b ? top.b : top.l);
    } else if (ap.outfit === 'aodai') {
      R(g, 14, 22 + oy, 4, 2, top.b); P(g, 17, 22 + oy, top.s); P(g, 17, 23 + oy, top.s);
    }
  }

  function drawHead(g, Sk, oy) {
    S(g, 8 + oy, [[11, 20], [10, 21], [9, 22], [9, 22], [9, 22], [9, 22], [9, 22], [9, 22], [9, 22], [9, 22], [9, 22], [9, 22], [10, 21], [11, 20]], Sk.b);
    for (let y = 10; y <= 19; y++) P(g, 22, y + oy, Sk.s);
    P(g, 21, 20 + oy, Sk.s);
    R(g, 16, 21 + oy, 5, 1, Sk.s);
    pts(g, [[8, 14], [8, 15]], Sk.b, oy);
    pts(g, [[23, 14], [23, 15]], Sk.s, oy);
    // cổ
    R(g, 14, 22 + oy, 4, 2, Sk.s);
  }

  function drawFace(g, ap, expr, blink, oy, Sk, Hc) {
    const E = EYE_DARK, Eb = EYES[ap.eye] || EYES[0];
    const M = '#9A4A4A', T = '#E8707E', B = '#FF9FB0';
    const shape = ap.eyeShape || 'round';
    // x = pixel trái của mắt, out = cột góc ngoài (mắt trái: x-1, mắt phải: x+2)
    const eyeOpen = (x, out) => {
      if (shape === 'sharp') {
        P(g, x, 14 + oy, E); P(g, x + 1, 14 + oy, E); P(g, out, 14 + oy, E);
        P(g, x, 15 + oy, '#FFFFFF'); P(g, x + 1, 15 + oy, E);
      } else {
        if (shape === 'big') { P(g, x, 13 + oy, E); P(g, x + 1, 13 + oy, E); }
        P(g, x, 14 + oy, '#FFFFFF'); P(g, x + 1, 14 + oy, E);
        P(g, x, 15 + oy, E); P(g, x + 1, 15 + oy, E);
        if (shape === 'droopy') P(g, out, 16 + oy, E);
      }
      P(g, x, 16 + oy, Eb); P(g, x + 1, 16 + oy, Eb);
    };
    const eyeJoy = (x) => { pts(g, [[x - 1, 15], [x, 14], [x + 1, 14], [x + 2, 15]], E, oy); };
    const eyeTired = (x) => {
      P(g, x, 14 + oy, Sk.s); P(g, x + 1, 14 + oy, Sk.s);
      P(g, x, 15 + oy, E); P(g, x + 1, 15 + oy, E);
      P(g, x, 16 + oy, Eb); P(g, x + 1, 16 + oy, Eb);
      P(g, x, 17 + oy, Sk.s); P(g, x + 1, 17 + oy, Sk.s);
    };

    // Lông mày
    if (expr === 'sad') pts(g, [[11, 13], [12, 12], [19, 12], [20, 13]], Hc.s, oy);
    else if (expr !== 'joy') {
      if (ap.brow === 'thick') pts(g, [[10, 12], [11, 12], [12, 12], [19, 12], [20, 12], [21, 12]], Hc.s, oy);
      else if (ap.brow === 'arched') pts(g, [[10, 13], [11, 12], [12, 12], [19, 12], [20, 12], [21, 13]], Hc.s, oy);
      else pts(g, [[11, 12], [12, 12], [19, 12], [20, 12]], Hc.s, oy);
    }

    // Nốt ruồi / tàn nhang
    if (ap.mark === 'freckles') pts(g, [[10, 17], [12, 17], [19, 17], [21, 17]], Sk.s, oy);
    else if (ap.mark === 'mole') P(g, 21, 17 + oy, '#5A3A3A');

    // Mắt
    if (blink && expr !== 'joy') pts(g, [[11, 16], [12, 16], [19, 16], [20, 16], [10, 15], [21, 15]], E, oy);
    else if (expr === 'joy') { eyeJoy(11); eyeJoy(19); }
    else if (expr === 'tired') { eyeTired(11); eyeTired(19); }
    else { eyeOpen(11, 10); eyeOpen(19, 21); }

    // Má hồng
    if (expr !== 'tired') {
      pts(g, [[10, 18], [11, 18], [20, 18], [21, 18]], B, oy);
      if (expr === 'happy' || expr === 'joy') pts(g, [[9, 18], [22, 18]], B, oy);
    }

    // Miệng
    if (expr === 'happy' || expr === 'joy') {
      pts(g, [[14, 19], [17, 19], [15, 20], [16, 20]], M, oy);
      pts(g, [[15, 19], [16, 19]], T, oy);
    } else if (expr === 'sad') {
      pts(g, [[15, 19], [16, 19], [14, 20], [17, 20]], M, oy);
      pts(g, [[12, 17], [12, 18]], '#8CCBF5', oy);
    } else if (expr === 'tired') {
      pts(g, [[14, 19], [15, 19], [16, 19], [17, 19]], '#A87474', oy);
    } else if (ap.mouth === 'smile') {
      pts(g, [[14, 19], [15, 20], [16, 20], [17, 19]], M, oy);
    } else if (ap.mouth === 'lips') {
      pts(g, [[15, 19], [16, 19]], '#D8667A', oy);
      pts(g, [[15, 20], [16, 20]], '#F0A0AC', oy);
    } else {
      pts(g, [[15, 19], [16, 19]], M, oy);
    }
  }

  function drawBraid(g, Hc, acc, oy) {
    const path = []; // ngang mặt thì nằm ngoài gò má, qua vai mới vắt vào thân áo
    for (let y = 16; y <= 31; y++) path.push([y, y < 22 ? 5 : y < 24 ? 6 : 7]);
    path.forEach(([y, x0], i) => {
      const cols = i % 2 ? [Hc.b, Hc.s, Hc.b] : [Hc.l, Hc.b, Hc.s];
      cols.forEach((c, k) => P(g, x0 + k, y + oy, c));
      if (y >= 24) { P(g, x0 - 1, y + oy, OUT); P(g, x0 + 3, y + oy, OUT); }
    });
    R(g, 7, 32 + oy, 3, 1, acc.b);
    R(g, 7, 33 + oy, 3, 1, Hc.b); P(g, 8, 34 + oy, Hc.s);
    pts(g, [[6, 32], [10, 32], [6, 33], [10, 33], [7, 34], [9, 34], [8, 35]], OUT, oy);
  }

  /* Hai bím thấp thả trước vai */
  function drawLowTails(g, Hc, acc, oy) {
    const rows = [];
    for (let y = 16; y <= 20; y++) rows.push([y, 6, 8]);
    for (let y = 21; y <= 27; y++) rows.push([y, 7, 9]);
    rows.push([28, 8, 9], [29, 8, 8]);
    [false, true].forEach((mirror) => {
      const X = (x) => (mirror ? 31 - x : x);
      rows.forEach(([y, x0, x1]) => {
        for (let x = x0; x <= x1; x++) P(g, X(x), y + oy, Hc.b);
        P(g, X(x0), y + oy, y < 24 ? Hc.l : Hc.b);
        P(g, X(x1), y + oy, Hc.s);
        if (y >= 22) P(g, X(x1 + 1), y + oy, OUT);
      });
      for (let x = 6; x <= 8; x++) P(g, X(x), 20 + oy, acc.b);
      P(g, X(8), 30 + oy, OUT); P(g, X(9), 29 + oy, OUT);
    });
  }

  function drawHairFront(g, ap, Hc, oy, frame) {
    const def = styleOf(ap);
    const f = def.front;
    const hat = ap.accessory === 'cap' || ap.accessory === 'beanie';
    const fg = grid(); // vẽ riêng để nhuộm highlight chỉ phần mái

    // Đỉnh đầu (hoặc mũ)
    if (ap.accessory === 'cap') {
      const c = CLOTH[ap.accent];
      S(g, 3 + oy, [[11, 20], [9, 22], [9, 22], [8, 23], [8, 23]], c.b);
      R(g, 10, 4 + oy, 3, 1, c.l);
      R(g, 8, 8 + oy, 19, 1, c.s);
      P(g, 15, 5 + oy, '#FFFFFF'); P(g, 16, 5 + oy, '#FFFFFF');
    } else if (ap.accessory === 'beanie') {
      const c = CLOTH[ap.accent];
      S(g, 1 + oy, [[12, 19], [10, 21], [9, 22], [8, 23], [8, 23], [8, 23]], c.b);
      R(g, 8, 7 + oy, 16, 2, c.s);
      for (let x = 9; x <= 22; x += 2) { P(g, x, 7 + oy, c.b); P(g, x, 8 + oy, c.b); }
      R(g, 11, 2 + oy, 3, 1, c.l);
      pts(g, [[15, 0], [16, 0]], c.l, oy);
    } else if (f === 'buzz') {
      S(fg, 5 + oy, [[11, 20], [9, 22], [8, 23]], Hc.b);
      pts(fg, [[12, 6], [16, 5], [19, 6], [10, 7], [14, 7], [21, 7]], Hc.s, oy);
      pts(fg, [[12, 5], [13, 5]], Hc.l, oy);
    } else if (f === 'curly') {
      // Xoăn ngắn: hai lọn lớn trên đỉnh, viền tròn đều
      S(fg, 2 + oy, [[11, 14]], Hc.b); S(fg, 2 + oy, [[17, 20]], Hc.b);
      S(fg, 3 + oy, [[9, 22], [8, 23], [7, 24], [7, 24], [7, 24]], Hc.b);
      pts(fg, [[11, 3], [12, 3], [17, 3], [18, 3], [9, 5], [10, 5]], Hc.l, oy);
      pts(fg, [[14, 4], [15, 4], [20, 4], [21, 4], [12, 6], [13, 6], [19, 6]], Hc.s, oy);
    } else if (f === 'slick') {
      S(fg, 3 + oy, [[10, 21], [9, 22], [8, 23], [8, 23], [8, 23]], Hc.b);
      pts(fg, [[11, 4], [12, 4], [13, 5], [17, 4], [18, 4], [19, 5]], Hc.l, oy);
      pts(fg, [[14, 6], [15, 6], [20, 6], [21, 6]], Hc.s, oy);
    } else if (f === 'parted') {
      S(fg, 3 + oy, [[13, 21]], Hc.b);
      S(fg, 4 + oy, [[11, 22], [9, 22], [8, 23], [8, 23]], Hc.b);
      pts(fg, [[12, 4], [12, 5], [12, 6], [12, 7]], Hc.s, oy);
      pts(fg, [[15, 4], [16, 4], [17, 4], [10, 6]], Hc.l, oy);
    } else if (f === 'quiff') {
      // Tóc vuốt dựng phía trước (pompadour), hai bên ngắn gọn
      S(fg, 1 + oy, [[13, 18], [11, 20], [10, 21], [9, 22], [8, 23], [8, 23], [8, 23]], Hc.b);
      pts(fg, [[13, 2], [14, 2], [12, 3], [13, 3], [11, 4]], Hc.l, oy);
      pts(fg, [[19, 2], [20, 3], [17, 4], [21, 5], [15, 6]], Hc.s, oy);
    } else if (f === 'fluffy') {
      // Tóc bồng xù nhẹ, phồng đều quanh đầu
      S(fg, 2 + oy, [[12, 19], [10, 21], [8, 23], [7, 24], [7, 24], [7, 24]], Hc.b);
      pts(fg, [[11, 1], [15, 1], [16, 1], [20, 1]], Hc.b, oy);
      pts(fg, [[12, 3], [13, 3], [10, 4], [11, 4], [9, 5]], Hc.l, oy);
      pts(fg, [[17, 3], [21, 4], [14, 5], [19, 6], [22, 6]], Hc.s, oy);
    } else {
      S(fg, 4 + oy, [[11, 20], [9, 22], [8, 23], [8, 23]], Hc.b);
      if (f === 'crew') pts(fg, [[12, 5], [15, 5], [18, 5], [21, 6], [10, 6]], Hc.s, oy);
      if (f === 'longpart') pts(fg, [[15, 4], [15, 5], [15, 6], [15, 7]], Hc.s, oy);
      if (f === 'undercut') for (let y = 6; y <= 7; y++) { P(fg, 8, y + oy, Hc.s); P(fg, 23, y + oy, Hc.s); }
      if (def.spiky) {
        pts(fg, [[10, 2], [14, 2], [20, 2], [10, 3], [11, 3], [14, 3], [15, 3], [19, 3], [20, 3], [7, 6], [24, 6]], Hc.b, oy);
        pts(fg, [[13, 3], [18, 3]], Hc.b, oy);
      }
      S(fg, 5 + oy, [[11, 14], [10, 12]], Hc.l);
      if (f === 'curtain') pts(fg, [[15, 5], [15, 6], [16, 7]], Hc.s, oy);
      if (f === 'twoblock') pts(fg, [[8, 6], [8, 7], [23, 6], [23, 7]], Hc.s, oy);
      if (f === 'pulled') pts(fg, [[11, 6], [14, 5], [17, 5], [20, 6]], Hc.s, oy);
      if (f === 'messy') pts(fg, [[9, 3], [10, 3], [13, 2], [14, 3], [18, 2], [19, 3], [22, 3], [23, 4], [7, 5], [24, 6]], Hc.b, oy);
    }

    // Mái trước
    const top8 = hat ? null : [8, 23];
    if (f === 'side') {
      S(fg, 8 + oy, [top8, [8, 23], [8, 13], [8, 10]], Hc.b);
      S(fg, 10 + oy, [[15, 23]], Hc.b);
      pts(fg, [[13, 11], [17, 11], [18, 11], [21, 11], [22, 11], [23, 11]], Hc.b, oy);
      const lockEnd = def.lock || 15;
      for (let y = 12; y <= lockEnd; y++) { P(fg, 8, y + oy, Hc.b); P(fg, 9, y + oy, Hc.s); P(fg, 22, y + oy, Hc.s); P(fg, 23, y + oy, Hc.b); }
      if (lockEnd >= 22) { P(fg, 9, lockEnd + oy, Hc.b); P(fg, 22, lockEnd + oy, Hc.b); }
      pts(fg, [[12, 9], [19, 9], [12, 10], [20, 10]], Hc.s, oy);
      if (!hat) pts(fg, [[11, 8], [12, 8]], Hc.l, oy);
    } else if (f === 'blunt') {
      S(fg, 8 + oy, [top8, [8, 23], [8, 23], [8, 23]], Hc.b);
      pts(fg, [[12, 10], [15, 10], [18, 10], [21, 10]], Hc.s, oy);
      if (!hat) pts(fg, [[10, 9], [11, 9], [12, 9]], Hc.l, oy);
      for (let y = 12; y <= def.lock; y++) {
        P(fg, 8, y + oy, Hc.b); P(fg, 9, y + oy, Hc.b); P(fg, 10, y + oy, Hc.s);
        P(fg, 21, y + oy, Hc.s); P(fg, 22, y + oy, Hc.b); P(fg, 23, y + oy, Hc.b);
      }
    } else if (f === 'sweep') {
      S(fg, 8 + oy, [top8, [8, 23], [8, 18], [8, 14], [8, 10], [8, 9]], Hc.b);
      pts(fg, [[22, 10], [23, 10], [23, 11], [23, 12], [23, 13]], Hc.b, oy);
      pts(fg, [[19, 9], [17, 10], [14, 10], [13, 11], [10, 12]], Hc.s, oy);
      pts(fg, [[11, 9], [12, 9]], Hc.l, oy);
      if (!hat) pts(fg, [[10, 8], [11, 8], [12, 8]], Hc.l, oy);
    } else if (f === 'curtain') {
      const rows = [[14, 17], [13, 18], [12, 19], [11, 20], [10, 21], [9, 22]];
      rows.forEach(([l, r], j) => {
        if (j === 0 && hat) return;
        S(fg, 8 + j + oy, [[8, l]], Hc.b); S(fg, 8 + j + oy, [[r, 23]], Hc.b);
        if (j < 4) { P(fg, l, 8 + j + oy, Hc.s); P(fg, r, 8 + j + oy, Hc.s); }
      });
      pts(fg, [[9, 9], [10, 9], [21, 9]], Hc.l, oy);
    } else if (f === 'curly') {
      // Mái xoăn: 4 lọn tròn đều nhau, mỗi lọn sáng bên trái, tối bên phải
      S(fg, 8 + oy, [hat ? null : [7, 24], [7, 24]], Hc.b);
      [[7, 10], [12, 15], [17, 20], [22, 24]].forEach((sp) => S(fg, 10 + oy, [sp], Hc.b));
      [[8, 9], [13, 14], [18, 19], [23, 24]].forEach((sp) => S(fg, 11 + oy, [sp], Hc.b));
      S(fg, 12 + oy, [[7, 9], [7, 9], [7, 9], [8, 9]], Hc.b);
      S(fg, 12 + oy, [[22, 24], [22, 24], [22, 24], [22, 23]], Hc.b);
      pts(fg, [[9, 8], [13, 9], [18, 9], [7, 12]], Hc.l, oy);
      pts(fg, [[10, 10], [15, 10], [20, 10], [11, 9], [16, 9], [21, 9], [24, 13], [9, 14]], Hc.s, oy);
    } else if (f === 'pixie') {
      S(fg, 8 + oy, [top8, [8, 23], [8, 16], [8, 13], [8, 10]], Hc.b);
      pts(fg, [[20, 10], [21, 10], [22, 10], [23, 10], [22, 11], [23, 11], [22, 12], [23, 12]], Hc.b, oy);
      for (let y = 13; y <= 16; y++) { P(fg, 8, y + oy, Hc.b); P(fg, 9, y + oy, Hc.s); P(fg, 22, y + oy, Hc.s); P(fg, 23, y + oy, Hc.b); }
      pts(fg, [[17, 9], [14, 10], [11, 11]], Hc.s, oy);
      pts(fg, [[11, 9], [12, 9]], Hc.l, oy);
      if (!hat) pts(fg, [[10, 8], [11, 8]], Hc.l, oy);
    } else if (f === 'mushroom') {
      S(fg, 8 + oy, [top8, [8, 23], [8, 23], [8, 23]], Hc.b);
      S(fg, 12 + oy, [[8, 9], [8, 9], [8, 9], [8, 8]], Hc.b);
      S(fg, 12 + oy, [[22, 23], [22, 23], [22, 23], [23, 23]], Hc.b);
      pts(fg, [[11, 11], [14, 11], [17, 11], [20, 11], [9, 13], [22, 13]], Hc.s, oy);
      pts(fg, [[10, 9], [11, 9], [12, 9], [13, 9]], Hc.l, oy);
    } else if (f === 'twoblock') {
      S(fg, 8 + oy, [hat ? null : [9, 22], [9, 20], [10, 18], [11, 15]], Hc.b);
      for (let y = 8; y <= 12; y++) { P(fg, 8, y + oy, Hc.s); P(fg, 23, y + oy, Hc.s); }
      pts(fg, [[16, 9], [13, 10], [17, 10], [12, 11]], Hc.s, oy);
      pts(fg, [[12, 9], [13, 9]], Hc.l, oy);
      if (!hat) pts(fg, [[11, 8], [12, 8]], Hc.l, oy);
    } else if (f === 'slick' || f === 'pulled') {
      S(fg, 8 + oy, [top8], Hc.b);
      for (let y = 9; y <= 12; y++) { P(fg, 8, y + oy, Hc.b); P(fg, 23, y + oy, Hc.b); }
      if (f === 'slick') pts(fg, [[11, 9], [12, 9], [13, 9], [12, 10]], Hc.b, oy);
      else pts(fg, [[10, 9], [10, 10], [11, 11], [21, 9], [21, 10]], Hc.b, oy);
    } else if (f === 'messy') {
      S(fg, 8 + oy, [top8, [8, 23]], Hc.b);
      S(fg, 10 + oy, [[8, 10]], Hc.b); S(fg, 10 + oy, [[12, 15]], Hc.b); S(fg, 10 + oy, [[18, 23]], Hc.b);
      pts(fg, [[8, 11], [9, 11], [13, 11], [14, 11], [19, 11], [20, 11], [23, 11], [8, 12], [8, 13], [23, 12], [23, 13], [7, 10], [7, 11], [24, 10], [24, 11]], Hc.b, oy);
      pts(fg, [[11, 9], [16, 9], [21, 9], [14, 10]], Hc.s, oy);
      if (!hat) pts(fg, [[10, 8], [11, 8]], Hc.l, oy);
    } else if (f === 'parted') {
      S(fg, 8 + oy, [[8, 12], [8, 11], [8, 10]], Hc.b);
      S(fg, 8 + oy, [hat ? null : [13, 23], [14, 23], [17, 23], [20, 23], [22, 23]], Hc.b);
      for (let y = 11; y <= 13; y++) P(fg, 8, y + oy, Hc.b);
      P(fg, 23, 13 + oy, Hc.b);
      pts(fg, [[16, 9], [19, 10], [21, 11], [10, 9]], Hc.s, oy);
      if (!hat) pts(fg, [[14, 8], [15, 8]], Hc.l, oy);
    } else if (f === 'buzz') {
      S(fg, 8 + oy, [top8], Hc.b);
      for (let y = 9; y <= 11; y++) { P(fg, 8, y + oy, Hc.b); P(fg, 23, y + oy, Hc.b); }
    } else if (f === 'comma') {
      // Mái dấu phẩy: rẽ một bên, đuôi mái cong vào trong
      S(fg, 8 + oy, [top8, [8, 23], [8, 18], [8, 14]], Hc.b);
      pts(fg, [[8, 12], [8, 13], [23, 10], [23, 11], [23, 12]], Hc.b, oy);
      pts(fg, [[19, 10], [20, 10], [21, 11], [20, 11]], Hc.b, oy); // lọn cong
      pts(fg, [[21, 12]], Hc.s, oy);
      pts(fg, [[16, 9], [13, 10], [11, 11], [20, 9]], Hc.s, oy);
      if (!hat) pts(fg, [[10, 8], [11, 8]], Hc.l, oy);
    } else if (f === 'crew') {
      // Cắt cua: mái rất ngắn, lởm chởm trên trán
      S(fg, 8 + oy, [top8], Hc.b);
      pts(fg, [[9, 9], [10, 9], [12, 9], [13, 9], [15, 9], [17, 9], [18, 9], [20, 9], [22, 9], [23, 9], [8, 9], [8, 10], [8, 11], [23, 10], [23, 11]], Hc.b, oy);
      pts(fg, [[11, 9], [16, 9], [21, 9]], Hc.s, oy);
    } else if (f === 'undercut') {
      // Undercut: hai bên cạo sát, phần trên dài vuốt lệch
      S(fg, 8 + oy, [top8, [9, 21], [11, 18], [13, 15]], Hc.b);
      for (let y = 8; y <= 12; y++) { P(fg, 8, y + oy, Hc.s); P(fg, 23, y + oy, Hc.s); }
      pts(fg, [[12, 9], [16, 9], [14, 10]], Hc.s, oy);
      if (!hat) pts(fg, [[11, 8], [12, 8], [13, 8]], Hc.l, oy);
    } else if (f === 'quiff') {
      S(fg, 8 + oy, [top8], Hc.b);
      for (let y = 9; y <= 11; y++) { P(fg, 8, y + oy, Hc.b); P(fg, 23, y + oy, Hc.b); }
      pts(fg, [[9, 9], [22, 9]], Hc.s, oy);
    } else if (f === 'fringe') {
      // Mái ngố ngắn kiểu nam, ngang lông mày
      S(fg, 8 + oy, [top8, [8, 23], [8, 23]], Hc.b);
      pts(fg, [[9, 11], [10, 11], [13, 11], [16, 11], [17, 11], [20, 11], [22, 11], [8, 11], [8, 12], [8, 13], [23, 11], [23, 12], [23, 13]], Hc.b, oy);
      pts(fg, [[11, 10], [14, 10], [18, 10], [21, 10]], Hc.s, oy);
      if (!hat) pts(fg, [[10, 8], [11, 8], [12, 8]], Hc.l, oy);
    } else if (f === 'fluffy') {
      S(fg, 8 + oy, [hat ? null : [7, 24], [7, 24], [7, 23]], Hc.b);
      pts(fg, [[8, 11], [10, 11], [11, 11], [14, 11], [15, 11], [19, 11], [22, 11], [23, 11], [7, 11], [7, 12], [7, 13], [8, 12], [8, 13], [24, 11], [24, 12], [23, 12], [23, 13]], Hc.b, oy);
      pts(fg, [[12, 10], [16, 10], [20, 10], [9, 9]], Hc.s, oy);
      pts(fg, [[10, 9], [11, 9]], Hc.l, oy);
    } else if (f === 'longpart') {
      // Rẽ ngôi giữa, hai mái dài ôm mặt
      S(fg, 8 + oy, [hat ? null : [8, 15], [8, 13], [8, 11], [8, 10]], Hc.b);
      S(fg, 8 + oy, [hat ? null : [16, 23], [18, 23], [20, 23], [21, 23]], Hc.b);
      const lockEnd = def.lock || 20;
      for (let y = 12; y <= lockEnd; y++) { P(fg, 8, y + oy, Hc.b); P(fg, 9, y + oy, Hc.s); P(fg, 22, y + oy, Hc.s); P(fg, 23, y + oy, Hc.b); }
      pts(fg, [[12, 9], [19, 9], [10, 10], [21, 10]], Hc.s, oy);
      if (!hat) pts(fg, [[11, 8], [12, 8], [18, 8], [19, 8]], Hc.l, oy);
    } else { // short
      S(fg, 8 + oy, [top8, [8, 23]], Hc.b);
      S(fg, 10 + oy, [[8, 12]], Hc.b); S(fg, 10 + oy, [[15, 17]], Hc.b); S(fg, 10 + oy, [[20, 23]], Hc.b);
      pts(fg, [[8, 11], [9, 11], [11, 11], [16, 11], [22, 11], [23, 11], [8, 12], [8, 13], [23, 12], [23, 13]], Hc.b, oy);
      pts(fg, [[13, 8], [18, 8], [12, 10], [17, 10], [9, 10]], Hc.s, oy);
      if (!hat) pts(fg, [[10, 8], [11, 8]], Hc.l, oy);
    }

    // Một lọn tóc nhuộm màu khác
    if (ap.streak != null && ap.streak !== ap.hair && HAIR[ap.streak]) {
      const lock = { '11,8': 1, '12,8': 1, '12,9': 1, '13,9': 1, '12,10': 1, '13,10': 1, '11,11': 1, '10,9': 1 };
      recolor(fg, Hc, HAIR[ap.streak], (x, y) => lock[`${x},${y - oy}`]);
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (fg[y][x]) g[y][x] = fg[y][x];

    if (def.braid) drawBraid(g, Hc, CLOTH[ap.accent], oy);
    if (def.lowtails) drawLowTails(g, Hc, CLOTH[ap.accent], oy);
  }

  function drawAccessory(g, ap, oy, expr) {
    const def = styleOf(ap);
    const acc = CLOTH[ap.accent] || CLOTH[8];
    const earsHidden = { side: 1, blunt: 1, curly: 1, mushroom: 1, pixie: 1, longpart: 1, fluffy: 1 }[def.front] || def.back === 'shoulder';
    const a = ap.accessory;
    if (a === 'clip') {
      pts(g, [[21, 8], [20, 9], [21, 9], [22, 9], [21, 10]], '#FFE48A', oy);
      P(g, 21, 9 + oy, '#FFC93D');
    } else if (a === 'ribbon') {
      pts(g, [[20, 5], [20, 6], [20, 7], [21, 6], [23, 6], [24, 5], [24, 6], [24, 7]], acc.b, oy);
      P(g, 22, 6 + oy, acc.s); P(g, 20, 5 + oy, acc.l); P(g, 24, 5 + oy, acc.l);
    } else if (a === 'headband') {
      R(g, 8, 7 + oy, 16, 1, acc.b); R(g, 9, 7 + oy, 3, 1, acc.l);
    } else if (a === 'hairpin') {
      pts(g, [[9, 8], [10, 8], [11, 8]], GOLD, oy); P(g, 11, 8 + oy, GOLD_S);
      pts(g, [[10, 9], [11, 9], [12, 9]], GOLD, oy); P(g, 12, 9 + oy, GOLD_S);
    } else if (a === 'earring' && !earsHidden) { // bản lưu cũ
      P(g, 8, 16 + oy, GOLD);
    }
    const e = ap.extra;
    if (e === 'earring' && !earsHidden) { P(g, 8, 16 + oy, GOLD); P(g, 23, 16 + oy, GOLD); }
    else if (e === 'bandaid') { pts(g, [[19, 18], [20, 18], [21, 18]], '#F3D2A8', oy); P(g, 20, 18 + oy, '#E2B88A'); }
    else if (e === 'necklace') { pts(g, [[13, 24], [14, 25], [17, 25], [18, 24]], GOLD, oy); pts(g, [[15, 26], [16, 26]], GOLD_S, oy); }
    else if (e === 'headphones') {
      [10, 19].forEach((x) => { R(g, x, 22 + oy, 3, 2, '#3A363F'); P(g, x + 1, 22 + oy, acc.b); });
    }
    if (expr === 'tired') pts(g, [[24, 9], [23, 10], [24, 10], [24, 11]], '#8CCBF5', oy);
  }

  function outline(g) {
    const out = grid();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (g[y][x]) { out[y][x] = g[y][x]; continue; }
      if ((y > 0 && g[y - 1][x]) || (y < H - 1 && g[y + 1][x]) || (x > 0 && g[y][x - 1]) || (x < W - 1 && g[y][x + 1])) out[y][x] = OUT;
    }
    return out;
  }

  /* ---------- TÓC MỀM: chuyển màu mượt giữa các lọn, bóng sáng cong trên đỉnh đầu, viền cùng tông tóc ----------
     mask[y][x] = true ở những ô là tóc; dy = độ lệch đầu so với tư thế đứng */
  const rgbOf = new Map();
  const rgb = (h) => { let v = rgbOf.get(h); if (!v) { const n = parseInt(h.slice(1, 7), 16); v = [(n >> 16) & 255, (n >> 8) & 255, n & 255]; rgbOf.set(h, v); } return v; };
  const hexOf = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const blend = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const LIGHT = [255, 246, 232], DARK = [43, 24, 44], OUT_RGB = [43, 29, 29];
  const at = (m, x, y) => y >= 0 && y < H && x >= 0 && x < W && m[y][x];
  function softHair(g, mask, dy = 0, own = 2.6) { // own: càng lớn càng giữ rõ vân tóc (bím tết, xoắn)
    // lấp răng cưa một điểm ở mép tóc
    const add = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!g[y][x]) {
      const n = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].filter(([a, b]) => at(mask, a, b));
      if (n.length >= 3) add.push([x, y, g[n[0][1]][n[0][0]]]);
    }
    add.forEach(([x, y, c]) => { g[y][x] = c; mask[y][x] = true; });
    const src = g.map((r) => r.slice());
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!mask[y][x]) continue;
      const me = rgb(src[y][x]); let sum = me.map((v) => v * own), w = own;
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
        if ((!i && !j) || !at(mask, x + i, y + j)) continue;
        const c = rgb(src[y + j][x + i]), d = Math.abs(c[0] - me[0]) + Math.abs(c[1] - me[1]) + Math.abs(c[2] - me[2]);
        const k = (i && j ? 0.5 : j ? 1.25 : 0.9) * (d < 190 ? 1 : 0.12); // màu nhuộm khác hẳn nhau thì vẫn tách bạch
        sum = sum.map((v, q) => v + c[q] * k); w += k;
      }
      let c = sum.map((v) => v / w);
      const Y = y - dy, dx = x - 14.2;
      if (Y < 13) { const yc = 5.6 + (dx * dx) / 26, k = Math.exp(-(((Y - yc) / 1.25) ** 2)) * Math.max(0, 1 - Math.abs(dx) / 9.5) * (0.82 + 0.18 * Math.sin(x * 2.2)); c = blend(c, LIGHT, 0.34 * k); }
      if (Y > 9) { const k = 0.085 * Math.sin(x * 2.05 + Math.sin(Y * 0.33) * 1.3); c = blend(c, k > 0 ? LIGHT : DARK, Math.abs(k)); }
      if (!at(mask, x + 1, y) && !g[y][x + 1]) c = blend(c, DARK, 0.13); else if (!at(mask, x - 1, y) && !g[y][x - 1]) c = blend(c, LIGHT, 0.07);
      if (!at(mask, x, y - 1)) c = blend(c, LIGHT, 0.06);
      g[y][x] = hexOf(c);
    }
  }
  /* Viền quanh tóc: cùng tông tóc thay vì nâu đen, góc gãy có điểm mờ để mép tóc tròn hơn */
  function softEdge(o, g, mask) {
    const edge = grid();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const inner = g[y][x] === OUT && !mask[y][x];
      if (!o[y][x] || (g[y][x] && !inner)) continue;
      const nb = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]], hair = nb.filter(([a, b]) => at(mask, a, b));
      if (!hair.length) continue;
      const other = nb.some(([a, b]) => at(g, a, b) && !at(mask, a, b) && g[b][a] !== OUT);
      const c = hair.map(([a, b]) => rgb(g[b][a])).reduce((q, v) => q.map((t, i) => t + v[i] / hair.length), [0, 0, 0]);
      o[y][x] = edge[y][x] = hexOf(blend(blend(c, DARK, 0.5), OUT_RGB, other || inner ? 0.45 : 0.12));
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (o[y][x]) continue;
      const h = at(edge, x - 1, y) || at(edge, x + 1, y), v = at(edge, x, y - 1) || at(edge, x, y + 1);
      if (h && v) { const c = rgb(h); o[y][x] = `rgba(${c[0]},${c[1]},${c[2]},0.4)`; }
    }
  }
  /* Ô nào đổi sau khi vẽ tóc thì là tóc (trừ bóng da) */
  const hairDiff = (before, after, skin) => after.map((r, y) => r.map((c, x) => (c && c !== before[y][x] && c !== skin.b && c !== skin.s && c !== skin.l && c[0] === '#' ? c : null)));

  function renderProcedural(ctx, ap, expr, frame, blink) {
    const Sk = SKIN[ap.skin] || SKIN[0];
    const Hc = HAIR[ap.hair] || HAIR[0];
    const oy = frame >= 2 ? 1 : 0;
    const g = grid();
    drawHairBack(g, ap, Hc, oy, frame);
    const back = g.map((r) => r.slice());
    drawLegs(g, ap, Sk);
    drawTorso(g, ap, Sk, oy);
    drawHead(g, Sk, oy);
    drawCollar(g, ap, oy);
    drawFace(g, ap, expr, blink, oy, Sk, Hc);
    const bare = g.map((r) => r.slice());
    drawHairFront(g, ap, Hc, oy, frame);
    const front = hairDiff(bare, g, Sk);
    drawAccessory(g, ap, oy, expr);
    const mask = g.map((r, y) => r.map((c, x) => !!c && (front[y][x] === c || (back[y][x] === c && bare[y][x] === c))));
    softHair(g, mask, oy);
    const o = outline(g);
    softEdge(o, g, mask);
    // Bóng đổ phẳng dưới chân
    S(o, 44, [[9, 22], [11, 20]], null);
    for (let x = 9; x <= 22; x++) if (!o[44][x]) o[44][x] = SHADOW;
    for (let x = 11; x <= 20; x++) if (!o[45][x]) o[45][x] = SHADOW;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const c = o[y][x];
      if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  /* Ghép từ Aseprite nếu có */
  function renderAseprite(ctx, ap, expr, frame, blink) {
    const A = G.Aseprite;
    if (!A) return false;
    const M = A.manifest;
    const fw = M.frameWidth || W, fh = M.frameHeight || H;
    const exprKey = blink ? 'blink' : expr === 'joy' ? 'happy' : expr;
    const row = A.expressionRow(exprKey);
    const col = frame % (M.idleFrames || 4);
    const preset = A.presetImage(ap.preset);
    if (preset) {
      ctx.drawImage(preset, col * fw, row * fh, fw, fh, 0, 0, W, H);
      return true;
    }
    if (ap.layers) {
      const order = ['body', 'outfit', 'hair', 'face'];
      const imgs = order.map((k) => A.layerImage(k, ap.layers[k]));
      if (imgs.every(Boolean)) {
        imgs.forEach((img, i) => {
          const r = order[i] === 'face' ? row : 0; // chỉ lớp mặt đổi theo biểu cảm
          ctx.drawImage(img, col * fw, r * fh, fw, fh, 0, 0, W, H);
        });
        return true;
      }
    }
    return false;
  }

  /* Phần vẽ dùng chung cho js/sprites/lookRenderer.js (các món thêm vẽ theo đúng nét này) */
  G.SpriteKit = { W, H, SKIN, HAIR, CLOTH, SHOES, EYES, EYE_DARK, SHADOW, GOLD, GOLD_S, STYLE, grid, outline, softHair, softEdge, hairDiff, drawHead, drawFace, drawHairBack, drawHairFront, drawAccessory, drawLegs, drawTorso, drawCollar };

  const cache = new Map();
  function frameCanvas(ap, expr = 'normal', frame = 0, blink = false, pose = '') {
    const key = JSON.stringify(ap) + '|' + expr + '|' + frame + '|' + (blink ? 1 : 0) + '|' + pose;
    let c = cache.get(key);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    if (G.LookSprite && G.LookSprite.wants(ap, expr, pose)) G.LookSprite.render(ctx, ap, expr, frame, blink, pose);
    else if (!renderAseprite(ctx, ap, expr, frame, blink)) renderProcedural(ctx, ap, expr, frame, blink);
    if (cache.size > 600) cache.clear();
    cache.set(key, c);
    return c;
  }

  function drawTo(canvas, ap, expr, frame, blink) {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(frameCanvas(ap, expr, frame, blink), 0, 0, W, H, 0, 0, canvas.width, canvas.height);
  }

  /* Ảnh đại diện: cắt phần đầu-vai */
  function drawAvatar(canvas, ap, expr = 'normal') {
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(frameCanvas(ap, expr, 0, false), 2, 0, 28, 28, 0, 0, canvas.width, canvas.height);
  }

  function expressionFor(a) {
    if (!a) return 'normal';
    if (a.mood < 30) return 'sad';
    if (a.stats.stamina <= 30) return 'tired';
    if (a.mood >= 70) return 'happy';
    return 'normal';
  }

  /* Sửa ngoại hình bản lưu cũ: nam không để tóc dài / kiểu tóc nữ */
  const MALE_SWAP = { mullet: 'short', wolf: 'curtain', halflong: 'curtain', manbun: 'slick', pixie: 'comma' };
  function fixAppearance(ap, gender) {
    if (!ap || gender !== 'Nam' || STYLES_M.includes(ap.hairStyle)) return ap;
    ap.hairStyle = MALE_SWAP[ap.hairStyle] || U.pick(STYLES_M);
    ap.tips = null;
    return ap;
  }

  G.Sprites = { W, H, randomAppearance, fixAppearance, frameCanvas, drawTo, drawAvatar, expressionFor, PALETTE: { SKIN, HAIR, CLOTH }, STYLES: { STYLE, STYLES_F, STYLES_M, OUTFITS_F, OUTFITS_M } };

  /* ---------- Hoạt ảnh thở (idle) + chớp mắt ---------- */
  const live = new Set();
  let tick = 0;
  G.Anim = {
    /* getter() trả về { ap, expr } */
    register(canvas, getter) {
      const entry = { canvas, getter, phase: U.ri(0, 3), blinkAt: Date.now() + U.ri(1500, 5000), blinkUntil: 0 };
      live.add(entry);
      const s = getter();
      drawTo(canvas, s.ap, s.expr, entry.phase, false);
      return entry;
    },
    step() {
      tick++;
      const now = Date.now();
      live.forEach((e) => {
        if (!e.canvas.isConnected) { live.delete(e); return; }
        if (now > e.blinkAt) { e.blinkUntil = now + 160; e.blinkAt = now + U.ri(2500, 6000); }
        const s = e.getter();
        if (!s) return;
        const f = (tick + e.phase) % 4;
        drawTo(e.canvas, s.ap, s.expr, f, now < e.blinkUntil);
      });
    },
    start() {
      if (this._t) return;
      this._t = setInterval(() => this.step(), 280);
    },
  };
})();
