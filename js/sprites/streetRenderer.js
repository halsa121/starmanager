/* Con phố dưới trụ sở (pixel art, 1 ô = 1 điểm ảnh): xe cộ và người đi bộ qua lại.
   G.Street.strip(canvas)      – dải vỉa hè + mặt đường đặt dưới mặt cắt tòa nhà
   G.Street.scene(canvas, lvl) – toàn cảnh: trời, nhà hàng xóm, mặt tiền trụ sở và con phố
   Tự dừng khi canvas rời khỏi trang; máy bật "giảm chuyển động" thì chỉ vẽ một khung hình tĩnh. */
(function () {
  const G = (window.G = window.G || {});
  const W = 352, HEAD = 12, STRIP_H = 58, // HEAD: khoảng trong suốt phía trên vỉa hè để người đi bộ không bị cắt đầu
    SCENE_H = 206, GROUND = 148;

  let c; // ngữ cảnh đang vẽ
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function tone(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v, i) => { const t = k < 0 ? [62, 36, 52][i] : [255, 252, 244][i]; return Math.round(v + (t - v) * Math.abs(k)).toString(16).padStart(2, '0'); }).join('');
  }
  function box(x, y, w, h, col, line = tone(col, -0.3), rad = h > 7 && w > 7 ? 2 : 1) {
    for (let i = 0; i < h; i++) { const k = i < rad ? rad - i : i >= h - rad ? i - (h - rad) + 1 : 0; r(x + k, y + i, w - k * 2, 1, line); if (i > 0 && i < h - 1) r(x + k + 1, y + i, w - k * 2 - 2, 1, col); }
    r(x + rad + 1, y + 1, w - rad * 2 - 2, 1, tone(col, 0.45));
  }
  function blob(cx, cy, rx, ry, col) { for (let y = -ry; y <= ry; y++) { const h = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.5)))); r(cx - h, cy + y, h * 2 + 1, 1, col); } }

  /* ---------------- Xe & người: vẽ sẵn 2–4 khung, hướng mặt sang phải ---------------- */
  function sprite(w, h, frames, draw) {
    const make = (flip) => Array.from({ length: frames }, (_, f) => {
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const old = c; c = cv.getContext('2d');
      if (flip) { c.translate(w, 0); c.scale(-1, 1); }
      draw(f); c = old; return cv;
    });
    return { w, h, frames, right: make(false), left: make(true) };
  }
  const wheel = (x, y, f, k = 4) => { blob(x, y, k, k, '#3E3848'); blob(x, y, k - 2, k - 2, '#C9C4D6'); r(x - (f ? 1 : 0), y - (f ? 0 : 1), f ? 3 : 1, f ? 1 : 3, '#8B8498'); };
  const GLASS = '#CDE9F8';
  const disc = (cx, cy, rx, col, ry = rx) => { for (let y = -Math.ceil(ry); y <= ry; y++) { const k = 1 - ((y + 0.5) / ry) ** 2; if (k <= 0) continue; const w = Math.round(rx * Math.sqrt(k)); if (w > 0) r(cx - w, cy + y, w * 2, 1, col); } };
  const glow = (x, y, rad, col) => [1, 0.68, 0.4].forEach((k) => disc(x, y, rad * k, col));
  const span = (y, list, col) => list.forEach(([a, b], j) => r(a, y + j, b - a + 1, 1, col));
  const pane = (x, y, w, h) => { r(x + 1, y, w - 2, h, GLASS); r(x, y + 1, w, h - 1, GLASS); r(x + 1, y + 1, 2, h - 2, '#F2FBFF'); };
  const lamps = (x, y) => { r(x, y, 2, 3, '#FFF1B0'); r(0, y, 2, 3, '#F0909A'); };
  const car = (col, taxi) => sprite(46, 23, 2, (f) => { // dáng cong tròn, viền cùng tông với thân xe
    const l = tone(col, -0.34), hi = tone(col, 0.32);
    span(1, [[17, 28], [14, 31], [12, 33], [11, 34], [10, 35], [9, 36], [8, 37], [8, 38]], l); span(2, [[17, 28], [15, 30], [13, 32], [12, 33], [11, 34], [10, 35], [9, 36]], hi);
    pane(13, 4, 8, 6); pane(23, 4, 9, 6);
    span(9, [[4, 41], [2, 43], [1, 44], [0, 45], [0, 45], [0, 45], [0, 45], [1, 44], [2, 43], [4, 41]], l); span(10, [[4, 41], [2, 43], [1, 44], [1, 44], [1, 44], [1, 44], [2, 43], [4, 41]], col);
    r(5, 10, 35, 1, tone(col, 0.5)); r(3, 15, 40, 2, tone(col, -0.12)); r(22, 11, 1, 5, tone(col, -0.16)); r(25, 12, 3, 1, tone(col, -0.3)); r(39, 15, 4, 1, '#FFFFFF'); lamps(43, 12);
    if (taxi) { box(18, -1, 10, 4, '#FFF8E0', '#C9A56A', 1); r(3, 13, 38, 1, '#7CCB95'); }
    wheel(11, 18, f); wheel(35, 18, f);
  });
  const van = (col) => sprite(54, 29, 2, (f) => {
    const l = tone(col, -0.32); span(1, [[8, 40], [5, 43], [3, 45], [2, 47], [2, 48], [1, 49], [1, 50], [1, 50], [1, 50], [1, 50], [1, 51], [1, 51], [1, 52], [1, 52], [1, 52], [1, 52], [1, 52], [1, 52], [1, 52], [1, 52], [1, 52], [2, 51], [3, 50], [5, 48]], l);
    span(2, [[8, 40], [5, 43], [4, 45], [3, 46], [2, 47], [2, 48], [2, 49], [2, 49], [2, 49], [2, 50], [2, 50], [2, 51], [2, 51], [2, 51], [2, 51], [2, 51], [2, 51], [2, 51], [2, 51], [3, 50], [4, 49], [6, 47]], col);
    r(9, 2, 30, 1, tone(col, 0.55)); pane(38, 6, 9, 8); [6, 17, 28].forEach((x) => pane(x, 6, 8, 7)); r(2, 17, 49, 2, tone(col, -0.12)); r(36, 5, 1, 17, tone(col, -0.16)); r(30, 15, 4, 1, tone(col, -0.3)); lamps(50, 16); wheel(12, 24, f); wheel(41, 24, f);
  });
  const bus = (col) => sprite(92, 37, 2, (f) => {
    box(0, 1, 92, 31, col, tone(col, -0.32), 4); r(5, 3, 82, 2, tone(col, 0.55)); for (let x = 6; x < 76; x += 14) { pane(x, 7, 11, 10); if ((x / 14 | 0) % 2 === 0) { disc(x + 6, 13, 3, '#F6D3BA', 3); disc(x + 6, 11, 3, '#6A5248', 2); r(x + 3, 15, 6, 2, '#F0A0AC'); } }
    pane(77, 6, 12, 14); r(1, 21, 90, 3, '#FFF6E0'); r(1, 24, 90, 1, tone(col, -0.16)); r(62, 7, 1, 22, tone(col, -0.2)); lamps(90, 24); wheel(18, 31, f, 5); wheel(70, 31, f, 5);
  });
  /* Xe máy: áo, mũ bảo hiểm, có khi chở thêm người hoặc thùng hàng */
  const moto = (col, shirt, helm, extra) => sprite(32, 30, 2, (f) => {
    wheel(6, 25, f); wheel(25, 25, f);
    r(6, 16, 14, 7, tone(col, -0.34)); r(4, 17, 17, 5, tone(col, -0.34)); r(5, 18, 15, 3, col); r(7, 17, 9, 1, tone(col, 0.4)); r(20, 14, 3, 9, tone(col, -0.34)); r(21, 12, 5, 2, '#6A6078'); r(24, 14, 2, 3, '#FFF1B0'); r(4, 15, 12, 3, '#6A6078');
    r(12, 16, 7, 3, '#5F6F96'); r(17, 18, 3, 5, '#5F6F96'); r(17, 22, 4, 2, '#6A6078');
    r(11, 7, 6, 1, tone(shirt, -0.3)); r(10, 8, 8, 9, tone(shirt, -0.3)); r(11, 8, 6, 9, shirt); r(11, 8, 2, 4, tone(shirt, 0.35)); r(16, 9, 7, 3, shirt); r(22, 10, 2, 2, '#F2CDB0');
    disc(15, 4, 5, tone(helm, -0.3), 4.6); disc(15, 4, 4, helm, 3.8); r(12, 1, 3, 1, tone(helm, 0.6)); r(15, 3, 5, 5, '#F8DCC4'); r(17, 4, 1, 2, '#4A3A40'); r(18, 6, 1, 1, '#F5A3A8');
    if (extra === 'box') { box(-1, 6, 11, 11, '#5FB878'); r(2, 9, 5, 1, '#FFFFFF'); }
    if (extra === 'pal') { r(4, 9, 6, 8, tone('#F7A3C2', -0.4)); r(5, 10, 5, 7, '#F7A3C2'); blob(7, 6, 3, 3, '#9C86E0'); r(7, 6, 3, 3, '#F2CDB0'); }
  });
  /* Xe đạp bán hoa */
  const flower = sprite(34, 30, 2, (f) => {
    wheel(7, 25, f); wheel(27, 25, f); r(8, 20, 18, 1, '#6E9AC8'); r(16, 14, 1, 10, '#6E9AC8'); r(25, 12, 1, 12, '#6E9AC8'); r(22, 12, 5, 1, '#6A6078');
    box(-1, 12, 14, 8, '#D9A87C'); [['#F08A92', 1], ['#FFE48A', 4], ['#F7A3C2', 7], ['#C5B2F2', 10]].forEach(([q, x], i) => { blob(x, 10 - (i % 2) * 2, 2, 2, q); r(x, 12, 1, 1, '#5DAE79'); });
    r(14, 10, 6, 8, '#6FA88A'); r(18, 11, 6, 2, '#6FA88A'); r(16, 18, 3, 6, '#6A6078'); r(15, 5, 6, 5, '#F2CDB0'); r(19, 7, 1, 1, '#3E3038'); r(11, 5, 13, 1, '#C9A86A'); r(13, 3, 9, 2, '#EBD29A'); r(15, 1, 5, 2, '#EBD29A');
  });
  /* Người đi bộ 12×24, 4 khung bước chân */
  const SKIN = ['#FBDCC2', '#F2C9A6', '#E0AE86', '#C48C66'];
  /* Người nhỏ đầu tròn, tóc mềm, viền cùng tông: đầu rộng 11, thân bo vai */
  const walker = (o) => sprite(17, 27, 4, (f) => {
    const bob = f % 2 ? 0 : 1, y = 1 + bob, sk = SKIN[o.skin], h2 = tone(o.hair, -0.25), hl = tone(o.hair, 0.28), t2 = tone(o.top, -0.24), sh = '#6A5862';
    const leg = [[-1, 2], [0, 0], [2, -1], [0, 0]][f];
    if (o.long) { r(2, y + 4, 4, 9, o.hair); r(1, y + 6, 1, 6, o.hair); r(3, y + 13, 2, 1, h2); }
    if (o.dress) { r(6, y + 18, 2, 5 - bob, sk); r(9, y + 18, 2, 5 - bob, sk); r(6 + leg[0], 24, 3, 1, sh); r(9 + leg[1], 24, 3, 1, sh); span(y + 13, [[5, 11], [4, 12], [4, 12], [3, 13], [3, 13]], o.top); r(3, y + 18, 11, 1, t2); r(12, y + 14, 1, 4, t2); }
    else { r(5 + leg[0] / 2, y + 17, 3, 6 - bob, o.pants); r(9 + leg[1] / 2, y + 17, 3, 6 - bob, tone(o.pants, -0.12)); r(5 + leg[0], 24, 4, 1, sh); r(9 + leg[1], 24, 4, 1, sh); }
    r(6, y + 10, 5, 1, o.top); r(5, y + 11, 7, 6, o.top); r(5, y + 11, 1, 6, t2); r(7, y + 11, 3, 1, tone(o.top, 0.35)); if (!o.dress) r(6, y + 17, 5, 1, t2);
    r(7 + leg[1], y + 12, 2, 4, t2); r(7 + leg[1], y + 16, 2, 1, sk);
    span(y, [[6, 10], [4, 12], [3, 13], [3, 13], [3, 13], [3, 12], [3, 12], [3, 12], [4, 11], [5, 10]], o.hair); r(6, y + 1, 4, 1, hl);
    span(y + 4, [[8, 13], [7, 13], [7, 13], [7, 13], [7, 12], [8, 11]], sk); r(9, y + 4, 3, 1, o.hair); r(12, y + 3, 1, 1, o.hair); r(11, y + 5, 1, 2, '#4A3A40'); r(10, y + 7, 1, 1, '#F5A3A8'); r(12, y + 7, 1, 1, '#F5A3A8'); r(3, y + 8, 2, 1, h2);
    if (o.hat) { r(1, y + 2, 15, 1, '#D9BC7E'); span(y - 1, [[6, 10], [4, 12], [4, 12]], '#F1DCA6'); r(4, y + 1, 9, 1, '#F0A0AC'); }
    if (o.bag) { r(2, y + 12, 4, 5, o.bag); r(2, y + 12, 4, 1, tone(o.bag, 0.35)); r(4, y + 11, 1, 1, tone(o.bag, -0.2)); }
    if (o.shop) { r(12, y + 15, 4, 5, o.shop); r(13, y + 14, 2, 1, tone(o.shop, -0.25)); r(12, y + 15, 4, 1, tone(o.shop, 0.4)); }
  });
  const dogWalk = sprite(16, 11, 4, (f) => { const k = f % 2; r(3, 4, 9, 4, '#D9A06C'); r(11, 1, 4, 5, '#D9A06C'); r(11, 0, 2, 2, '#A8744E'); r(14, 3, 1, 1, '#3E3038'); r(1, 2 + k, 2, 2, '#D9A06C'); r(4 - k, 8, 1, 3, '#B9835A'); r(6 + k, 8, 1, 3, '#B9835A'); r(9 - k, 8, 1, 3, '#B9835A'); r(11 + k, 8, 1, 3, '#B9835A'); r(11, 5, 3, 1, '#E5505A'); });

  let ART = null;
  function art() {
    if (ART) return ART;
    ART = {
      cars: [car('#F29AA2'), car('#8FC0EC'), car('#FFFDF6'), car('#FFD35C', true), car('#B7E0C4', true), van('#E8E2F4'), van('#5F6A8A'), bus('#F6A95C'), bus('#7DB7E8')],
      bikes: [moto('#E5505A', '#8FB4E4', '#FFD35C'), moto('#5F86BF', '#FFFFFF', '#E5505A', 'pal'), moto('#6A6078', '#5FB878', '#5FB878', 'box'), moto('#F7A3C2', '#F9C9D8', '#FFFFFF'), moto('#7ED6A5', '#C5B2F2', '#5F86BF'), flower],
      folk: [
        walker({ skin: 0, hair: '#3E3038', top: '#F08A92', pants: '#5F6F96', long: true, bag: '#C98F66' }), walker({ skin: 1, hair: '#5A463C', top: '#8FB4E4', pants: '#6A6078' }), walker({ skin: 2, hair: '#3E3038', top: '#9ADBB2', pants: '#7A6A5A', hat: true, shop: '#F2B79B' }),
        walker({ skin: 0, hair: '#8A5A3C', top: '#C5B2F2', pants: '#6A6078', dress: true, long: true }), walker({ skin: 3, hair: '#2F2830', top: '#FFD98A', pants: '#5F86BF', bag: '#E5505A' }), walker({ skin: 1, hair: '#C9C4D0', top: '#D9A87C', pants: '#6E687E' }),
        walker({ skin: 0, hair: '#3E3038', top: '#FFFFFF', pants: '#3E4A78', bag: '#5F86BF' }), walker({ skin: 1, hair: '#6F4A38', top: '#F7A3C2', pants: '#6A6078', dress: true, shop: '#A9D6FF' }), walker({ skin: 2, hair: '#2F2830', top: '#6FA8E8', pants: '#8A8494' }),
      ],
    };
    return ART;
  }

  /* ---------------- Nền đường ---------------- */
  function road(y0, night) {
    // vỉa hè lát gạch, bó vỉa bo tròn, hai làn xe, vạch kẻ
    const C = night ? { a: '#9A92B4', b: '#8E86AA', l: '#827B9F', k: '#B4ACC9', e: '#726B92', r1: '#5A5474', r2: '#524D6B', r3: '#4B4664', m: '#CFC59C', d: '#645E80' } : { a: '#F2E8DB', b: '#EADFD0', l: '#DDD0C0', k: '#FBF4EA', e: '#CDBFB0', r1: '#A09BAC', r2: '#9691A3', r3: '#8D889B', m: '#FFF4CE', d: '#A8A3B4' };
    r(0, y0, W, 7, C.a); r(0, y0 + 7, W, 8, C.b); for (let x = 0; x < W; x += 2) r(x + 1, y0 + 6, 1, 1, C.b);
    for (let j = 0; j < 3; j++) { for (let x = (j % 2) * 8; x < W; x += 16) { r(x, y0 + 2 + j * 4, 1, 3, C.l); r(x + 1, y0 + 1 + j * 4, 14, 1, j ? C.l : C.k); } }
    r(0, y0 + 13, W, 1, C.k); r(0, y0 + 14, W, 2, C.e); r(0, y0 + 16, W, 14, C.r1); r(0, y0 + 30, W, 14, C.r2); r(0, y0 + 44, W, STRIP_H - 44, C.r3);
    for (let x = 0; x < W; x += 2) { r(x, y0 + 29, 1, 1, C.r2); r(x, y0 + 43, 1, 1, C.r3); }
    for (let x = 4; x < W; x += 26) { r(x + 1, y0 + 35, 12, 2, C.m); r(x, y0 + 35, 14, 1, C.m); }
    r(0, y0 + STRIP_H - 3, W, 3, C.b); r(0, y0 + STRIP_H - 3, W, 1, C.k);
    for (let i = 0; i < 26; i++) r((i * 67) % W, y0 + 20 + (i * 29) % 34, 3, 1, C.d);
    if (night) [58, 294, 176].forEach((x) => { disc(x, y0 + 9, 34, 'rgba(255,232,160,.12)', 6); disc(x, y0 + 9, 20, 'rgba(255,232,160,.12)', 4); });
  }
  function leafy(x, y, k, night, pink) { // cây tán tròn nhiều lớp
    const g0 = night ? (pink ? '#9A7AA4' : '#5A8A78') : pink ? '#F9BCD0' : '#7CCB95';
    r(x, y - 16 * k, 3, 18 * k, night ? '#7A6480' : '#A88060'); r(x, y - 16 * k, 1, 18 * k, night ? '#8E7894' : '#C29A78');
    disc(x + 1, y - 21 * k, 13 * k, tone(g0, -0.12), 9 * k); disc(x - 4 * k, y - 22 * k, 8 * k, g0, 7 * k); disc(x + 6 * k, y - 24 * k, 8 * k, g0, 6 * k); disc(x - 1 * k, y - 27 * k, 7 * k, tone(g0, 0.25), 4 * k);
    [[-8, -20], [4, -26], [9, -21], [-3, -28], [1, -18]].forEach(([a, b], i) => r(x + a * k, y + b * k, 2, 1, tone(g0, i % 2 ? 0.55 : -0.2)));
    box(x - 5, y, 13, 6, night ? '#A88A9A' : '#F0C4AC');
  }
  const shrub = (x, y, night, dot) => { const g0 = night ? '#5A8A78' : '#8BD3A0'; disc(x, y - 3, 9, tone(g0, -0.1), 4); disc(x - 3, y - 4, 5, g0, 4); disc(x + 4, y - 4, 4, tone(g0, 0.15), 3); if (dot) [[-5, -4], [0, -6], [5, -4]].forEach(([a, b]) => r(x + a, y + b, 2, 2, dot)); };
  function furniture(y0, night) {
    // cột đèn đầu tròn, cây tán mềm, bồn hoa, thùng rác, biển bến xe, ghế đá
    [58, 294].forEach((x) => { const q = night ? '#857CA4' : '#8E88A2'; r(x, y0 - 32, 2, 42, q); r(x - 1, y0 + 8, 4, 2, q); r(x - 5, y0 - 34, 6, 1, q); r(x - 6, y0 - 33, 1, 2, q); if (night) glow(x - 5, y0 - 28, 15, 'rgba(255,238,170,.16)'); disc(x - 5, y0 - 29, 4, night ? '#FFF1A8' : '#FFFBE6', 3.4); });
    leafy(20, y0 + 5, 1, night); leafy(330, y0 + 5, 1, night, true);
    shrub(116, y0 + 7, night, '#FFFFFF'); shrub(236, y0 + 7, night, '#F9A8C0'); box(104, y0 + 6, 24, 4, night ? '#A88A9A' : '#F0C4AC', undefined, 1); box(224, y0 + 6, 24, 4, night ? '#A88A9A' : '#F0C4AC', undefined, 1);
    box(268, y0 - 3, 9, 12, night ? '#7FA294' : '#A4DAB8'); r(270, y0, 5, 1, '#FFFFFF');
    const w = night ? '#8E7688' : '#C99E78'; r(136, y0 + 3, 20, 2, w); r(136, y0, 20, 1, w); r(138, y0 + 5, 2, 4, '#8E88A2'); r(152, y0 + 5, 2, 4, '#8E88A2');
    r(86, y0 - 14, 1, 24, '#A79CB4'); disc(86, y0 - 17, 6, '#7DB4EC', 5.6); r(83, y0 - 18, 7, 3, '#FFFFFF'); r(84, y0 - 15, 1, 1, '#FFFFFF'); r(88, y0 - 15, 1, 1, '#FFFFFF');
  }

  /* ---------------- Mặt tiền trụ sở theo cấp ---------------- */
  const LOOK = [null,
    { w: 128, fl: 3, fh: 17, wall: '#D8C6B2', roof: '#A98A78' }, { w: 128, fl: 3, fh: 17, wall: '#F3E0BE', roof: '#C97B62' }, { w: 60, fl: 4, fh: 21, wall: '#F6C9B4', roof: '#D98F78' },
    { w: 100, fl: 4, fh: 21, wall: '#CFE8D8', roof: '#6FA88A' }, { w: 100, fl: 5, fh: 19, wall: '#F4E3B4', roof: '#D9A24A' }, { w: 112, fl: 6, fh: 17, wall: '#BFE0F2', roof: '#6F9DC4', glass: true },
    { w: 126, fl: 6, fh: 17, wall: '#E3D9F7', roof: '#8E7CC4' }, { w: 142, fl: 6, fh: 17, wall: '#FFD9E2', roof: '#D9748E', stage: true }, { w: 156, fl: 6, fh: 17, wall: '#D6ECE8', roof: '#4FA39A', twin: true },
    { w: 132, fl: 7, fh: 15, wall: '#FFF0C8', roof: '#D9A42E', glass: true, star: true }];
  function star(cx, cy, k, col) { ['....o....', '...ooo...', 'ooooooooo', '.ooooooo.', '..ooooo..', '.ooo.ooo.', '.o.....o.'].forEach((q, j) => [...q].forEach((ch, i) => { if (ch === 'o') r(cx + (i - 4) * k, cy + (j - 3) * k, k, k, col); })); }
  function facade(cx, ground, lvl, night) {
    const L = LOOK[Math.max(1, Math.min(10, lvl))];
    const h = L.fl * L.fh + 6, x = Math.round(cx - L.w / 2), y = ground - h;
    const lit = (i) => (night ? (i * 7 % 5 < 3 ? '#FFE48A' : '#6F6A92') : (i * 7 % 5 < 4 ? '#D4EEFB' : '#EFF9FE'));
    if (L.twin) { box(x + L.w - 34, y - 14, 26, h + 14, tone(L.wall, -0.06)); for (let j = 0; j < 8; j++) for (let i = 0; i < 2; i++) r(x + L.w - 29 + i * 9, y - 8 + j * 12, 6, 7, lit(i + j * 3)); }
    if (L.star) { [[84, 10], [56, 9], [30, 8]].reduce((yy, [w, hh], i) => { box(cx - w / 2, yy - hh, w, hh + 1, tone(L.wall, i % 2 ? -0.05 : 0.2), tone(L.roof, -0.2)); return yy - hh; }, y); star(cx, y - 32, 1, '#F2B92E'); }
    box(x, y, L.w, h, L.wall, tone(L.roof, -0.2), 3);
    box(x - 3, y - 3, L.w + 6, 6, L.roof, tone(L.roof, -0.2), 2); r(x + 2, y + 3, L.w - 4, 1, tone(L.wall, -0.12));
    const step = L.glass ? 11 : 14, n = Math.floor((L.w - 10) / step), off = Math.round((L.w - n * step + (step - (L.glass ? 9 : 9))) / 2);
    for (let j = 0; j < L.fl - 1; j++) {
      const wy = y + 6 + j * L.fh;
      if (j) r(x + 1, wy - 4, L.w - 2, 1, tone(L.wall, -0.14));
      for (let i = 0; i < n; i++) {
        const wx = x + off + i * step, col = lit(i + j * n);
        if (L.glass) { r(wx - 1, wy - 1, 11, L.fh - 4, tone(L.roof, -0.1)); r(wx, wy, 9, L.fh - 6, col); r(wx + 1, wy, 2, L.fh - 6, tone(col, 0.6)); }
        else { box(wx, wy, 9, L.fh - 9, col, tone(L.wall, -0.26), 2); r(wx + 4, wy + 1, 1, L.fh - 11, tone(L.wall, -0.3)); if (lvl <= 2 && (i + j) % 3 === 0) { r(wx - 1, wy + 7, 11, 3, '#9A8E88'); r(wx + 1, wy + 5, 7, 2, ['#F08A92', '#8FB4E4', '#FFE48A'][(i + j) % 3]); } else if (lvl <= 4) { r(wx - 1, wy + L.fh - 9, 11, 2, tone(L.roof, 0.1)); if ((i + j) % 2) blob(wx + 4, wy + L.fh - 11, 3, 2, '#7CCB95'); } }
      }
    }
    // tầng trệt
    const gy = ground - L.fh + 1;
    if (lvl <= 2) {
      r(x + 1, gy, L.w - 2, L.fh - 1, tone(L.wall, -0.1)); [8, 98].forEach((q) => { box(x + q, gy + 2, 20, L.fh - 3, '#A9A4B8'); for (let k = 5; k < L.fh - 3; k += 3) r(x + q + 1, gy + k, 18, 1, '#8B8498'); });
      // lối cầu thang xuống tầng hầm, ô thoáng sát đất sáng đèn
      box(cx - 26, gy - 4, 52, L.fh + 3, '#5E5262'); for (let k = 0; k < 5; k++) r(cx - 20 + k * 3, gy + 3 + k * 3, 40 - k * 6, 2, ['#A89CA8', '#938794', '#7E7280', '#6A5F6D', '#584E5C'][k]);
      r(cx - 26, gy + L.fh - 2, 52, 1, '#3E3440'); r(cx - 14, ground - 3, 28, 2, '#FFD76A');
      [38, 78].forEach((q) => { r(x + q - 11, ground - 5, 9, 4, '#4A4050'); r(x + q - 10, ground - 4, 7, 2, '#FFE48A'); });
      if (lvl === 1) { blob(x + 14, y + 20, 6, 3, tone(L.wall, -0.12)); blob(x + 110, y + 33, 7, 3, tone(L.wall, -0.12)); }
      else { // cấp 2: sơn lại lối vào, thêm chậu cây và đèn
        r(cx - 28, gy - 4, 3, L.fh + 3, '#F0B44C'); r(cx + 25, gy - 4, 3, L.fh + 3, '#F0B44C'); [cx - 34, cx + 33].forEach((q) => { box(q - 3, ground - 5, 7, 5, '#F2B79B'); blob(q, ground - 8, 4, 4, night ? '#4E8468' : '#7CCB95'); }); [cx - 22, cx + 21].forEach((q) => { r(q - 1, gy - 1, 3, 3, '#FFE48A'); if (night) blob(q, gy, 5, 4, 'rgba(255,232,150,.25)'); });
      }
    } else {
      r(x + 1, gy, L.w - 2, L.fh - 1, tone(L.wall, -0.08));
      const dw = lvl >= 5 ? 22 : 13; box(cx - dw / 2, ground - L.fh + 4, dw, L.fh - 4, night ? '#FFE9A8' : '#BFE3F4', tone(L.roof, -0.3)); r(cx, ground - L.fh + 5, 1, L.fh - 6, tone(L.roof, -0.3));
      if (lvl >= 3) [[x + 5, cx - dw / 2 - 5], [cx + dw / 2 + 5, x + L.w - 5]].forEach(([a, b]) => { if (b - a > 8) { box(a, gy + 4, b - a, L.fh - 8, night ? '#FFE48A' : '#DDF1FA', tone(L.roof, -0.3)); r(a + 2, gy + 5, 2, L.fh - 10, '#FFFFFF'); if (L.stage) star((a + b) / 2, gy + 8, 1, '#F0808C'); } });
      for (let k = 0; k < dw + 10; k += 4) r(cx - dw / 2 - 5 + k, ground - L.fh + 1, 4, 4, (k / 4) % 2 ? '#FFFFFF' : L.roof), disc(cx - dw / 2 - 3 + k, ground - L.fh + 5, 2, (k / 4) % 2 ? '#FFFFFF' : L.roof, 1.6);
      if (lvl >= 7) { r(cx - 16, ground - 1, 32, 1, '#E5505A'); [-18, 17].forEach((q) => { r(cx + q, ground - 7, 1, 7, '#D9A42E'); r(cx + q - 1, ground - 8, 3, 2, '#F6D36A'); }); }
    }
    return { x, y, w: L.w, h, sign: { x: cx - Math.max(68, Math.min(80, L.w / 2 + 6)), y: lvl <= 2 ? gy - 17 : y - (L.star ? 0 : 15), w: Math.max(68, Math.min(80, L.w / 2 + 6)) * 2, h: 14 } };
  }
  function neighbours(cx, ground, lvl, night) {
    const cols = night ? ['#8A82AC', '#988CB4', '#7E78A4', '#8E86B2'] : ['#F9E2D4', '#DDE9F6', '#EBE4F8', '#DFF1E4'], roofs = night ? ['#A8829C', '#7E8CBC', '#9A82B8', '#7EA0A4'] : ['#F2B09C', '#A4C4EA', '#C9B4EE', '#A4D6B4'];
    // dãy nhà xa mờ phía sau
    for (let i = 0; i < 13; i++) { const h = 42 + ((i * 37) % 38), q = night ? '#6F6896' : '#D6E8F6'; r(i * 28 - 6, ground - h + 2, 24, h, q); r(i * 28 - 4, ground - h, 20, 2, q); }
    [[-4, 44, 58], [40, 34, 80], [72, 38, 46], [244, 38, 52], [280, 36, 86], [314, 44, 62]].forEach(([x, w, h], i) => {
      const y = ground - h, q = cols[i % 4], f = roofs[i % 4], wn = (a, b) => (night ? ((a * 3 + b) % 5 < 3 ? '#FFE9A8' : tone(q, -0.2)) : '#FAFDFF');
      box(x, y, w, h + 2, q, tone(q, -0.16), 2);
      if (i % 3 === 0) { for (let j = 0; j < 9; j++) { const k = Math.round(((j + 1) / 9) * (w / 2 + 3)); r(x + w / 2 - k, y - 8 + j, k * 2, 1, j ? f : tone(f, 0.3)); } r(x - 3, y + 1, w + 6, 2, tone(f, -0.14)); r(x + w - 12, y - 11, 5, 8, tone(q, -0.1)); r(x + w - 13, y - 12, 7, 2, f); }
      else if (i % 3 === 1) { disc(x + w / 2, y + 2, w / 2 - 1, f, 7); r(x - 1, y + 1, w + 2, 3, tone(f, -0.1)); disc(x + w / 2 - 5, y - 1, 5, tone(f, 0.3), 2); r(x + w / 2, y - 12, 1, 7, '#A79CB4'); disc(x + w / 2, y - 12, 2, '#F9A8B4'); }
      else { box(x - 2, y - 3, w + 4, 6, f, tone(f, -0.16), 2); for (let k = x + 4; k < x + w - 4; k += 9) disc(k + 2, y - 4, 4, night ? '#5A8A78' : '#8BD3A0', 3); }
      for (let j = y + 9; j < ground - 26; j += 13) for (let k = x + 5; k < x + w - 8; k += 11) { const c0 = wn(k, j); r(k + 1, j - 1, 5, 1, tone(q, -0.22)); r(k, j, 7, 8, tone(q, -0.22)); r(k + 1, j, 5, 7, c0); r(k + 3, j, 1, 7, tone(q, -0.1)); if ((k + j) % 3 === 0) { r(k - 1, j + 8, 9, 2, f); r(k, j + 6, 2, 2, '#8BD3A0'); r(k + 4, j + 6, 2, 2, '#F9A8C0'); } }
      // cửa tiệm tầng trệt với mái hiên vỏ sò
      box(x + 3, ground - 17, w - 17, 14, night ? '#FFE9A8' : '#E9F7FC', tone(q, -0.3), 1); r(x + 5, ground - 15, 2, 9, '#FFFFFF'); box(x + w - 12, ground - 17, 9, 17, tone(f, 0.1), tone(f, -0.25), 2); r(x + w - 6, ground - 9, 1, 2, '#FFF1B0');
      for (let k = 0; k < w - 2; k += 5) { const c0 = (k / 5) % 2 ? '#FFFDF6' : f; r(x + 1 + k, ground - 23, Math.min(5, w - 2 - k), 4, c0); disc(x + 3.5 + k, ground - 19, 2.5, c0, 2); }
      if (night) disc(x + w / 2, ground - 8, w * 0.6, 'rgba(255,232,160,.12)', 10);
    });
    [[36, 1], [108, 0], [244, 0], [316, 1]].forEach(([x, d]) => shrub(x, ground + 1, night, d ? '#FFE48A' : '#F9A8C0'));
  }
  const mix = (a, b, t) => { const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map((k) => Math.round(((p >> k) & 255) + (((q >> k) & 255) - ((p >> k) & 255)) * t).toString(16).padStart(2, '0')).join(''); };
  function sky(h, night) {
    const cs = night ? ['#403C68', '#544E84', '#73669C', '#A088B0', '#C8A0B4'] : ['#A9D8FC', '#BFE3FF', '#D6EEFF', '#EFF4FA', '#FDEBE4'], n = 24;
    for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * (cs.length - 1), k = Math.min(cs.length - 2, Math.floor(t)), q = mix(cs[k], cs[k + 1], t - k), y0 = Math.round((i * h) / n); r(0, y0, W, h / n + 1, q); for (let x = i % 2; x < W; x += 2) r(x, y0 - 1, 1, 1, q); }
    const cloud = (x, y, k, q) => { disc(x, y + 1, 14 * k, tone(q, night ? 0.1 : -0.06), 3 * k); disc(x - 6 * k, y, 6 * k, q, 4 * k); disc(x + 2 * k, y - 2 * k, 8 * k, q, 5 * k); disc(x + 9 * k, y, 6 * k, q, 3 * k); r(x - 10 * k, y, 22 * k, 2, q); };
    if (night) { for (let i = 0; i < 34; i++) { const x = (i * 61 + 9) % W, y = (i * 23 + 4) % 66; r(x, y, 1, 1, i % 3 ? '#FFF1B8' : '#FFFFFF'); if (i % 8 === 0) { r(x - 1, y, 3, 1, '#FFF8DC'); r(x, y - 1, 1, 3, '#FFF8DC'); } } glow(306, 22, 20, 'rgba(255,241,184,.12)'); disc(306, 22, 10, '#FFF4C8'); disc(302, 19, 2, '#EFE0AC'); disc(309, 26, 1.6, '#EFE0AC'); cloud(66, 30, 1.1, '#8A7EAE'); cloud(246, 16, 0.9, '#7E74A4'); }
    else { glow(300, 20, 22, 'rgba(255,244,200,.28)'); disc(300, 20, 9, '#FFF1B8'); cloud(34, 22, 1.2, '#FFFFFF'); cloud(104, 12, 0.8, '#FFFFFF'); cloud(250, 34, 1, '#FFFFFF'); cloud(334, 40, 0.9, '#FFFFFF'); }
  }
  const isNight = () => { const m = G.state ? G.state.minute : 600; return m >= 1110 || m < 330; };

  /* ---------------- Chuyển động ---------------- */
  const LANES = [{ y: 17, dir: 'left', v: 30, set: 'cars', gap: [50, 170] }, { y: 36, dir: 'right', v: 38, set: 'cars', gap: [70, 210] }, { y: 47, dir: 'right', v: 26, set: 'bikes', gap: [45, 170] }];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (l) => l[Math.floor(Math.random() * l.length)];
  function traffic() {
    const A = art();
    const lanes = LANES.map((l) => ({ ...l, list: [], next: 0 }));
    const folk = [];
    const step = (dt) => {
      lanes.forEach((l) => {
        l.list.forEach((m) => { m.x += (l.dir === 'left' ? -1 : 1) * l.v * dt; });
        l.list = l.list.filter((m) => (l.dir === 'left' ? m.x > -m.s.w - 2 : m.x < W + 2));
        const last = l.list[l.list.length - 1];
        const room = !last ? 999 : l.dir === 'left' ? W - (last.x + last.s.w) : last.x;
        if (room > l.next) { const s = pick(A[l.set]); l.list.push({ s, x: l.dir === 'left' ? W : -s.w }); l.next = rnd(l.gap[0], l.gap[1]); }
      });
      folk.forEach((p) => { p.x += (p.dir === 'left' ? -1 : 1) * p.v * dt; p.t += dt; });
      for (let i = folk.length - 1; i >= 0; i--) if (folk[i].x < -20 || folk[i].x > W + 6) folk.splice(i, 1);
      if (folk.length < 8 && Math.random() < dt * 0.9) { const dir = Math.random() < 0.5 ? 'left' : 'right'; folk.push({ s: pick(A.folk), dir, x: dir === 'left' ? W : -16, y: rnd(0, 5), v: rnd(8, 15), t: rnd(0, 3), dog: Math.random() < 0.12 }); }
    };
    for (let i = 0; i < 340; i++) step(0.1);
    const draw = (y0, night, t) => {
      folk.slice().sort((a, b) => a.y - b.y).forEach((p) => {
        const f = Math.floor(p.t * p.v / 3.2) % 4, x = Math.round(p.x), y = Math.round(y0 + p.y - 16);
        disc(x + 8, y + 25, 6, 'rgba(80,60,90,.16)', 1.6);
        c.drawImage(p.s[p.dir][f], x, y);
        if (p.dog) { const dx = p.dir === 'left' ? -20 : 20; r(p.dir === 'left' ? x - 6 : x + 12, y + 17, 10, 1, '#E5505A'); c.drawImage(dogWalk[p.dir][f], x + dx, y + 15); }
      });
      lanes.forEach((l) => l.list.forEach((m) => {
        const x = Math.round(m.x), y = y0 + l.y + (l.set === 'bikes' ? 8 : 18) - m.s.h;
        disc(x + m.s.w / 2, y + m.s.h - 1, m.s.w / 2 - 1, 'rgba(60,48,84,.2)', 2);
        if (night) { const d = l.dir === 'left' ? -1 : 1, hx = d < 0 ? x : x + m.s.w; [4, 9, 15].forEach((k, i) => disc(hx + d * k, y + m.s.h - 5, 5 + i * 3, 'rgba(255,240,176,.14)', 2.4 + i * 0.8)); }
        c.drawImage(m.s[l.dir][Math.floor(t * 8) % m.s.frames], x, y);
      }));
    };
    return { step, draw };
  }
  function run(canvas, h, y0, still) {
    canvas.width = W; canvas.height = h;
    const night = isNight();
    const bg = document.createElement('canvas'); bg.width = W; bg.height = h;
    c = bg.getContext('2d'); const info = still(night);
    const cx = canvas.getContext('2d'); cx.imageSmoothingEnabled = false;
    const tr = traffic();
    let t = 0, last = 0, born = performance.now();
    const paint = () => { c = cx; c.clearRect(0, 0, W, h); c.drawImage(bg, 0, 0); tr.draw(y0, night, t); };
    paint();
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return info;
    const loop = (now) => {
      if (!canvas.isConnected && now - born > 1500) return; // đã đóng bản đồ
      if (!last || now - last >= 45) { const dt = last ? Math.min(0.12, (now - last) / 1000) : 0; last = now; if (canvas.isConnected) { t += dt; tr.step(dt); paint(); } }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    return info;
  }

  G.Street = {
    W, HEAD, STRIP_H, SCENE_H, isNight,
    strip: (canvas) => run(canvas, HEAD + STRIP_H, HEAD, (night) => { road(HEAD, night); }),
    scene: (canvas, lvl) => run(canvas, SCENE_H, GROUND, (night) => { sky(GROUND, night); neighbours(W / 2, GROUND, lvl, night); const f = facade(W / 2, GROUND, lvl, night); road(GROUND, night); furniture(GROUND, night); return f; }),
    /* Ảnh nhỏ trong app Nhà đất */
    thumb(canvas, lvl) { canvas.width = 170; canvas.height = 150; c = canvas.getContext('2d'); r(0, 0, 170, 150, '#D4ECFF'); r(0, 140, 170, 10, '#A79CA0'); facade(85, 140, lvl, false); },
  };
})();
