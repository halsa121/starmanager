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
  function box(x, y, w, h, col, line = tone(col, -0.5)) {
    r(x + 1, y, w - 2, h, line); r(x, y + 1, w, h - 2, line); r(x + 1, y + 1, w - 2, h - 2, col); r(x + 2, y + 1, w - 4, 1, tone(col, 0.45));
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
  const car = (col, taxi) => sprite(46, 22, 2, (f) => {
    const l = tone(col, -0.5);
    r(12, 1, 20, 1, l); r(10, 2, 24, 8, l); r(8, 5, 28, 5, l); r(12, 2, 20, 8, tone(col, 0.12)); r(10, 5, 24, 4, tone(col, 0.12));
    r(13, 4, 8, 6, GLASS); r(23, 4, 8, 6, GLASS); r(14, 4, 2, 5, '#F2FBFF'); r(24, 4, 2, 5, '#F2FBFF');
    box(1, 9, 44, 9, col, l); r(2, 15, 42, 2, tone(col, -0.2)); r(21, 10, 1, 7, tone(col, -0.25));
    r(43, 11, 2, 3, '#FFF1B0'); r(1, 11, 2, 3, '#F0808C'); if (taxi) { box(17, -1, 11, 4, '#FFF8E0', '#8A6A3A'); r(3, 12, 38, 1, '#5FB878'); }
    wheel(11, 17, f); wheel(35, 17, f);
  });
  const van = (col) => sprite(54, 28, 2, (f) => {
    const l = tone(col, -0.5); box(1, 2, 50, 22, col, l); r(40, 2, 10, 5, tone(col, 0.1)); r(38, 5, 11, 8, GLASS); r(39, 5, 3, 7, '#F2FBFF'); [6, 17, 28].forEach((x) => { r(x, 6, 8, 6, GLASS); r(x + 1, 6, 2, 5, '#F2FBFF'); });
    r(2, 17, 48, 2, tone(col, -0.22)); r(36, 4, 1, 18, tone(col, -0.25)); r(49, 15, 2, 3, '#FFF1B0'); r(1, 15, 2, 3, '#F0808C'); wheel(12, 23, f); wheel(41, 23, f);
  });
  const bus = (col) => sprite(92, 36, 2, (f) => {
    const l = tone(col, -0.5); box(1, 1, 90, 30, col, l); r(3, 3, 86, 2, tone(col, 0.5)); for (let x = 6; x < 76; x += 14) { r(x, 7, 11, 9, GLASS); r(x + 1, 7, 3, 8, '#F2FBFF'); if ((x / 14 | 0) % 2 === 0) { blob(x + 6, 13, 2, 2, '#F2CDB0'); r(x + 4, 10, 5, 2, '#5A463C'); } }
    r(78, 6, 11, 13, GLASS); r(79, 6, 3, 12, '#F2FBFF'); r(2, 20, 88, 3, '#FFF6E0'); r(2, 23, 88, 2, tone(col, -0.2)); r(62, 7, 1, 22, tone(col, -0.3)); r(89, 23, 2, 3, '#FFF1B0'); r(1, 23, 2, 3, '#F0808C'); wheel(18, 30, f, 5); wheel(70, 30, f, 5);
  });
  /* Xe máy: áo, mũ bảo hiểm, có khi chở thêm người hoặc thùng hàng */
  const moto = (col, shirt, helm, extra) => sprite(32, 30, 2, (f) => {
    wheel(6, 25, f); wheel(25, 25, f);
    r(5, 17, 16, 5, tone(col, -0.45)); r(6, 18, 14, 3, col); r(20, 14, 3, 9, tone(col, -0.45)); r(21, 12, 5, 2, '#4A4456'); r(24, 14, 2, 3, '#FFF1B0'); r(4, 15, 12, 3, '#4A4456');
    r(12, 16, 7, 3, '#5F6F96'); r(17, 18, 3, 5, '#5F6F96'); r(17, 22, 4, 2, '#4A4456');
    r(10, 7, 8, 10, tone(shirt, -0.45)); r(11, 8, 6, 9, shirt); r(16, 9, 7, 3, shirt); r(22, 10, 2, 2, '#F2CDB0');
    blob(15, 4, 4, 4, tone(helm, -0.45)); blob(15, 3, 3, 3, helm); r(15, 4, 4, 3, '#F2CDB0'); r(17, 4, 1, 1, '#3E3038');
    if (extra === 'box') { box(-1, 6, 11, 11, '#5FB878'); r(2, 9, 5, 1, '#FFFFFF'); }
    if (extra === 'pal') { r(4, 9, 6, 8, tone('#F7A3C2', -0.4)); r(5, 10, 5, 7, '#F7A3C2'); blob(7, 6, 3, 3, '#9C86E0'); r(7, 6, 3, 3, '#F2CDB0'); }
  });
  /* Xe đạp bán hoa */
  const flower = sprite(34, 30, 2, (f) => {
    wheel(7, 25, f); wheel(27, 25, f); r(8, 20, 18, 1, '#6E9AC8'); r(16, 14, 1, 10, '#6E9AC8'); r(25, 12, 1, 12, '#6E9AC8'); r(22, 12, 5, 1, '#4A4456');
    box(-1, 12, 14, 8, '#D9A87C'); [['#F08A92', 1], ['#FFE48A', 4], ['#F7A3C2', 7], ['#C5B2F2', 10]].forEach(([q, x], i) => { blob(x, 10 - (i % 2) * 2, 2, 2, q); r(x, 12, 1, 1, '#5DAE79'); });
    r(14, 10, 6, 8, '#6FA88A'); r(18, 11, 6, 2, '#6FA88A'); r(16, 18, 3, 6, '#4A4456'); r(15, 5, 6, 5, '#F2CDB0'); r(19, 7, 1, 1, '#3E3038'); r(11, 5, 13, 1, '#C9A86A'); r(13, 3, 9, 2, '#EBD29A'); r(15, 1, 5, 2, '#EBD29A');
  });
  /* Người đi bộ 12×24, 4 khung bước chân */
  const SKIN = ['#FBDCC2', '#F2C9A6', '#E0AE86', '#C48C66'];
  const walker = (o) => sprite(16, 26, 4, (f) => {
    const bob = f % 2 ? 0 : 1, y = 1 + bob, sk = SKIN[o.skin], ln = '#4A3A40';
    const leg = [[-1, 2], [0, 0], [2, -1], [0, 0]][f];
    if (o.dress) { r(5, y + 17, 2, 5 - bob, sk); r(8, y + 17, 2, 5 - bob, sk); r(5 + leg[0], 24, 3, 1, ln); r(8 + leg[1], 24, 3, 1, ln); r(3, y + 12, 9, 6, tone(o.top, -0.35)); r(4, y + 11, 7, 6, o.top); }
    else { r(5 + leg[0] / 2, y + 16, 3, 7 - bob, o.pants); r(8 + leg[1] / 2, y + 16, 3, 7 - bob, tone(o.pants, -0.15)); r(5 + leg[0], 24, 3, 1, ln); r(8 + leg[1], 24, 3, 1, ln); }
    r(4, y + 9, 7, 8, tone(o.top, -0.35)); r(5, y + 9, 5, 7, o.top); r(6 + leg[1], y + 10, 2, 5, tone(o.top, -0.2)); r(6 + leg[1], y + 15, 2, 1, sk);
    r(3, y + 1, 9, 8, o.hair); r(4, y, 7, 1, o.hair); r(6, y + 3, 6, 5, sk); r(9, y + 5, 1, 2, '#3E3038'); r(10, y + 7, 1, 1, '#E58F8F'); r(5, y + 1, 7, 2, o.hair);
    if (o.long) r(2, y + 4, 4, 9, o.hair);
    if (o.hat) { r(1, y + 1, 13, 1, '#C9A86A'); r(3, y - 1, 9, 2, '#EBD29A'); }
    if (o.bag) { r(2, y + 10, 3, 5, o.bag); r(3, y + 9, 1, 1, tone(o.bag, -0.3)); }
    if (o.umb) { r(12, y - 1, 1, 14, '#8B7A88'); }
    if (o.shop) { r(11, y + 14, 4, 5, o.shop); r(12, y + 13, 2, 1, tone(o.shop, -0.3)); }
  });
  const dogWalk = sprite(16, 11, 4, (f) => { const k = f % 2; r(3, 4, 9, 4, '#D9A06C'); r(11, 1, 4, 5, '#D9A06C'); r(11, 0, 2, 2, '#A8744E'); r(14, 3, 1, 1, '#3E3038'); r(1, 2 + k, 2, 2, '#D9A06C'); r(4 - k, 8, 1, 3, '#B9835A'); r(6 + k, 8, 1, 3, '#B9835A'); r(9 - k, 8, 1, 3, '#B9835A'); r(11 + k, 8, 1, 3, '#B9835A'); r(11, 5, 3, 1, '#E5505A'); });

  let ART = null;
  function art() {
    if (ART) return ART;
    ART = {
      cars: [car('#F29AA2'), car('#8FC0EC'), car('#FFFDF6'), car('#FFD35C', true), car('#B7E0C4', true), van('#E8E2F4'), van('#5F6A8A'), bus('#F6A95C'), bus('#7DB7E8')],
      bikes: [moto('#E5505A', '#8FB4E4', '#FFD35C'), moto('#5F86BF', '#FFFFFF', '#E5505A', 'pal'), moto('#4A4456', '#5FB878', '#5FB878', 'box'), moto('#F7A3C2', '#F9C9D8', '#FFFFFF'), moto('#7ED6A5', '#C5B2F2', '#5F86BF'), flower],
      folk: [
        walker({ skin: 0, hair: '#3E3038', top: '#F08A92', pants: '#5F6F96', long: true, bag: '#C98F66' }), walker({ skin: 1, hair: '#5A463C', top: '#8FB4E4', pants: '#4A4456' }), walker({ skin: 2, hair: '#3E3038', top: '#9ADBB2', pants: '#7A6A5A', hat: true, shop: '#F2B79B' }),
        walker({ skin: 0, hair: '#8A5A3C', top: '#C5B2F2', pants: '#4A4456', dress: true, long: true }), walker({ skin: 3, hair: '#2F2830', top: '#FFD98A', pants: '#5F86BF', bag: '#E5505A' }), walker({ skin: 1, hair: '#C9C4D0', top: '#D9A87C', pants: '#6E687E' }),
        walker({ skin: 0, hair: '#3E3038', top: '#FFFFFF', pants: '#3E4A78', bag: '#5F86BF' }), walker({ skin: 1, hair: '#6F4A38', top: '#F7A3C2', pants: '#4A4456', dress: true, shop: '#A9D6FF' }), walker({ skin: 2, hair: '#2F2830', top: '#6FA8E8', pants: '#8A8494' }),
      ],
    };
    return ART;
  }

  /* ---------------- Nền đường ---------------- */
  function road(y0, night) {
    // vỉa hè lát gạch, bó vỉa, hai làn xe, vạch kẻ
    r(0, y0, W, 15, night ? '#8F88A6' : '#E6DBCD'); r(0, y0, W, 1, night ? '#7A7394' : '#CFC1B0');
    for (let j = 0; j < 3; j++) for (let x = (j % 2) * 6; x < W; x += 12) r(x, y0 + 1 + j * 4, 1, 4, night ? '#827B9B' : '#D9CCBC');
    r(0, y0 + 14, W, 2, night ? '#6E6888' : '#C4B7A8'); r(0, y0 + 16, W, STRIP_H - 16, night ? '#524D6B' : '#8B8698'); r(0, y0 + 16, W, 2, night ? '#474260' : '#7A7588');
    for (let x = 4; x < W; x += 26) r(x, y0 + 35, 14, 2, night ? '#B9B08A' : '#FFF1C0');
    r(0, y0 + STRIP_H - 3, W, 3, night ? '#6E6888' : '#C4B7A8'); r(0, y0 + STRIP_H - 3, W, 1, night ? '#8F88A6' : '#E6DBCD');
    for (let i = 0; i < 30; i++) r((i * 67) % W, y0 + 20 + (i * 29) % 34, 2, 1, night ? '#5C5776' : '#9590A2');
  }
  function furniture(y0, night) {
    // cột đèn, cây, thùng rác, biển bến xe
    [58, 294].forEach((x) => { r(x, y0 - 34, 2, 44, '#6E687E'); r(x - 6, y0 - 35, 9, 2, '#6E687E'); r(x - 8, y0 - 34, 5, 3, night ? '#FFF1A8' : '#FFFBE0'); });
    [22, 330].forEach((x) => { r(x, y0 - 12, 3, 20, '#9B7550'); blob(x + 1, y0 - 19, 10, 9, night ? '#4E8468' : '#6FC08A'); blob(x - 2, y0 - 22, 6, 5, night ? '#5F9A78' : '#8ED6A2'); box(x - 4, y0 + 6, 11, 4, '#E8B59A'); });
    box(268, y0 - 3, 8, 11, '#7FBF9A'); r(270, y0, 4, 1, '#FFFFFF');
    r(86, y0 - 16, 1, 25, '#8B7A88'); box(81, y0 - 20, 11, 8, '#6FA8E8'); r(84, y0 - 17, 5, 2, '#FFFFFF');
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
    box(x, y, L.w, h, L.wall, tone(L.roof, -0.35));
    r(x - 2, y - 2, L.w + 4, 4, tone(L.roof, -0.25)); r(x - 2, y - 2, L.w + 4, 1, tone(L.roof, 0.35)); r(x + 1, y + 2, L.w - 2, 1, tone(L.wall, -0.2));
    const step = L.glass ? 11 : 14, n = Math.floor((L.w - 10) / step), off = Math.round((L.w - n * step + (step - (L.glass ? 9 : 9))) / 2);
    for (let j = 0; j < L.fl - 1; j++) {
      const wy = y + 6 + j * L.fh;
      if (j) r(x + 1, wy - 4, L.w - 2, 1, tone(L.wall, -0.14));
      for (let i = 0; i < n; i++) {
        const wx = x + off + i * step, col = lit(i + j * n);
        if (L.glass) { r(wx - 1, wy - 1, 11, L.fh - 4, tone(L.roof, -0.1)); r(wx, wy, 9, L.fh - 6, col); r(wx + 1, wy, 2, L.fh - 6, tone(col, 0.6)); }
        else { box(wx, wy, 9, L.fh - 9, col, tone(L.wall, -0.42)); r(wx + 4, wy + 1, 1, L.fh - 11, tone(L.wall, -0.3)); if (lvl <= 2 && (i + j) % 3 === 0) { r(wx - 1, wy + 7, 11, 3, '#9A8E88'); r(wx + 1, wy + 5, 7, 2, ['#F08A92', '#8FB4E4', '#FFE48A'][(i + j) % 3]); } else if (lvl <= 4) { r(wx - 1, wy + L.fh - 9, 11, 2, tone(L.roof, 0.1)); if ((i + j) % 2) blob(wx + 4, wy + L.fh - 11, 3, 2, '#7CCB95'); } }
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
      const dw = lvl >= 5 ? 22 : 13; box(cx - dw / 2, ground - L.fh + 4, dw, L.fh - 4, night ? '#FFE9A8' : '#BFE3F4', '#6B5A52'); r(cx, ground - L.fh + 5, 1, L.fh - 6, '#6B5A52');
      if (lvl >= 3) [[x + 5, cx - dw / 2 - 5], [cx + dw / 2 + 5, x + L.w - 5]].forEach(([a, b]) => { if (b - a > 8) { box(a, gy + 4, b - a, L.fh - 8, night ? '#FFE48A' : '#DDF1FA', tone(L.roof, -0.3)); r(a + 2, gy + 5, 2, L.fh - 10, '#FFFFFF'); if (L.stage) star((a + b) / 2, gy + 8, 1, '#F0808C'); } });
      for (let k = 0; k < dw + 10; k += 4) r(cx - dw / 2 - 5 + k, ground - L.fh + 1, 4, 4, (k / 4) % 2 ? '#FFFFFF' : L.roof);
      if (lvl >= 7) { r(cx - 16, ground - 1, 32, 1, '#E5505A'); [-18, 17].forEach((q) => { r(cx + q, ground - 7, 1, 7, '#D9A42E'); r(cx + q - 1, ground - 8, 3, 2, '#F6D36A'); }); }
    }
    return { x, y, w: L.w, h, sign: { x: cx - Math.max(68, Math.min(80, L.w / 2 + 6)), y: lvl <= 2 ? gy - 17 : y - (L.star ? 0 : 15), w: Math.max(68, Math.min(80, L.w / 2 + 6)) * 2, h: 14 } };
  }
  function neighbours(cx, ground, lvl, night) {
    const cols = night ? ['#7C75A0', '#8A7FA8', '#6F6A96', '#7F78A6'] : ['#F1DCD0', '#DCE6F2', '#E6DFF3', '#DDEEE2'];
    [[0, 44, 58], [40, 34, 82], [70, 40, 46], [246, 38, 52], [280, 36, 88], [312, 44, 62]].forEach(([x, w, h], i) => {
      const y = ground - h; r(x, y, w, h, cols[i % 4]); r(x, y, w, 2, tone(cols[i % 4], -0.14)); r(x + w - 1, y, 1, h, tone(cols[i % 4], -0.1));
      for (let j = y + 7; j < ground - 16; j += 12) for (let k = x + 5; k < x + w - 7; k += 10) r(k, j, 5, 6, night ? ((k + j) % 3 ? '#5C5684' : '#FFE9A8') : tone(cols[i % 4], (k + j) % 4 ? 0.55 : -0.1));
    });
  }
  function sky(h, night) {
    const cs = night ? ['#4A4672', '#5B5688', '#75699A', '#927BA5'] : ['#BFE3FF', '#CDE9FF', '#DDF1FF', '#FBE9E4'];
    cs.forEach((q, i) => { const y0 = Math.round(i * h / 4); r(0, y0, W, h / 4 + 1, q); if (i) for (let k = 0; k < W; k += 4) r(k, y0 - 1, 2, 1, q); });
    if (night) { for (let i = 0; i < 30; i++) r((i * 61 + 9) % W, (i * 23 + 4) % 60, 1, 1, '#FFF1B8'); blob(318, 20, 9, 9, '#FFF1B8'); blob(314, 17, 8, 8, '#4A4672'); }
    else [[22, 20], [288, 14], [318, 34]].forEach(([x, y]) => { blob(x, y, 7, 3, '#FFFFFF'); blob(x + 8, y - 2, 7, 4, '#FFFFFF'); blob(x + 17, y, 7, 3, '#FFFFFF'); });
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
        r(x + 3, y + 25, 10, 1, 'rgba(60,40,60,.18)');
        c.drawImage(p.s[p.dir][f], x, y);
        if (p.dog) { const dx = p.dir === 'left' ? -20 : 20; r(p.dir === 'left' ? x - 6 : x + 12, y + 17, 10, 1, '#E5505A'); c.drawImage(dogWalk[p.dir][f], x + dx, y + 15); }
      });
      lanes.forEach((l) => l.list.forEach((m) => {
        const x = Math.round(m.x), y = y0 + l.y + (l.set === 'bikes' ? 8 : 18) - m.s.h;
        r(x + 3, y + m.s.h - 1, m.s.w - 6, 2, 'rgba(40,30,60,.22)');
        if (night) { c.fillStyle = 'rgba(255,240,170,.3)'; const hx = l.dir === 'left' ? x - 16 : x + m.s.w - 1; c.beginPath(); if (l.dir === 'left') { c.moveTo(x + 1, y + m.s.h - 9); c.lineTo(hx, y + m.s.h - 12); c.lineTo(hx, y + m.s.h); } else { c.moveTo(hx, y + m.s.h - 9); c.lineTo(hx + 16, y + m.s.h - 12); c.lineTo(hx + 16, y + m.s.h); } c.fill(); }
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
