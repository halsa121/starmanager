/* Ảnh chụp: phông nền + đội hình + dáng + biểu cảm + trang phục, vẽ trên khung 224×126.
   Ảnh lưu gọn: { s: phông, f: đội hình, o: dịp (daily|stage|gala), z: cận cảnh, m: [[id, dáng, biểu cảm]] } */
(function () {
  const G = window.G, D = G.D, L = D.LOOK;
  const Pt = (G.Photo = { W: 224, H: 126 });
  const CX = 112;
  Pt.MAX = 13;

  /* ---------- ĐỘI HÌNH: mỗi hàm trả về vị trí chân { x, y, p: dáng, f: lật, b: bục } ---------- */
  const row = (n, y, gap, cx = CX, extra) => { // từ giữa tỏa ra hai bên
    const xs = Array.from({ length: n }, (_, i) => cx + (i - (n - 1) / 2) * gap);
    return xs.map((x, i) => ({ i, d: Math.abs(x - cx), x: Math.round(x), y: typeof y === 'function' ? y(x, i) : y })).sort((a, b) => a.d - b.d || a.i - b.i).map((o) => Object.assign({ x: o.x, y: o.y }, typeof extra === 'function' ? extra(o) : extra));
  };
  const gapOf = (n, max = 26, w = 190) => (n > 1 ? Math.min(max, w / (n - 1)) : 0);
  /* chia n người vào các hàng theo tỉ lệ (hàng đầu là hàng trước) */
  const split = (n, w) => { const s = w.reduce((a, b) => a + b, 0), c = w.map((k) => Math.floor((n * k) / s)); let left = n - c.reduce((a, b) => a + b, 0); for (let i = 0; left > 0; i = (i + 1) % w.length) { c[i]++; left--; } return c; };
  const rows = (cs, ys, gap, fn) => cs.flatMap((k, j) => (k ? row(k, ys[j], gapOf(k, gap), CX, fn && fn(j, k)) : []));
  const F = {
    'Single straight line': (n) => row(n, 116, gapOf(n, 27)),
    'V-formation': (n) => row(n, (x) => 119 - Math.min(20, Math.abs(x - CX) * 0.24), gapOf(n, 27)),
    'Inverted V-formation': (n) => row(n, (x) => 99 + Math.min(20, Math.abs(x - CX) * 0.24), gapOf(n, 27)),
    'Diamond formation': (n) => { if (n < 4) return F['Triangle formation'](n); const out = [{ x: CX, y: 120 }, { x: CX, y: 96 }]; const m = n - 2, a = Math.ceil(m / 2), b = m - a; const side = (k, sg) => { for (let i = 0; i < k; i++) { const t = (i + 1) / (k + 1); out.push({ x: Math.round(CX + sg * 74 * (1 - Math.abs(t * 2 - 1) * 0.72)), y: Math.round(118 - t * 21) }); } }; side(a, -1); side(b, 1); return out; },
    'Triangle formation': (n) => { const out = []; let k = 1, y = 121; const st = n < 7 ? 14 : 11; while (out.length < n) { const c = Math.min(k, n - out.length); out.push(...row(c, y, gapOf(c, 42))); k++; y -= st; } return out; },
    'Pyramid tiered formation': (n) => { const c = n < 3 ? [n] : n < 7 ? split(n, [3, 2]) : split(n, [4, 3, 2]); return rows(c, [120, 102, 85], 28, (j) => (j ? { b: j * 13 } : null)); },
    'Two staggered rows': (n) => { const a = Math.ceil(n / 2), g = gapOf(a, 34, 176); return [...row(a, 119, g), ...row(n - a, 101, g || 34)]; },
    'Three staggered rows': (n) => { const c = split(n, [1, 1, 1]), g = c[0] < 2 ? 40 : gapOf(c[0], 50, 168); return [...row(c[0], 121, g, CX - (c[0] === c[1] ? g / 4 : 0)), ...row(c[1], 106, g, CX + (c[0] === c[1] ? g / 4 : 0)), ...row(c[2], 92, g, CX - (c[1] === c[2] ? g / 4 : 0))]; },
    'Diagonal line': (n) => Array.from({ length: n }, (_, i) => { const t = n > 1 ? i / (n - 1) : 0.5, w = Math.min(170, (n - 1) * 27); return { x: Math.round(CX - w / 2 + t * w), y: Math.round(97 + t * 23) }; }),
    'Semicircle arc': (n) => Array.from({ length: n }, (_, i) => { const t = n > 1 ? (i / (n - 1)) * Math.PI : Math.PI / 2, w = Math.min(84, 26 + n * 8); return { x: Math.round(CX - Math.cos(t) * w), y: Math.round(119 - Math.sin(t) * 22) }; }).sort((a, b) => Math.abs(a.x - CX) - Math.abs(b.x - CX)),
    'Full circle formation': (n) => { if (n < 4) return F['Semicircle arc'](n); return Array.from({ length: n }, (_, i) => { const t = Math.PI / 2 + (i / n) * Math.PI * 2, w = Math.min(82, 30 + n * 6); return { x: Math.round(CX + Math.cos(t) * w), y: Math.round(107 + Math.sin(t) * 14) }; }); },
    'Center spotlight formation': (n) => { const out = [{ x: CX, y: 121, sp: 1 }], m = n - 1, a = Math.ceil(m / 2); const side = (k, sg) => { for (let i = 0; i < k; i++) out.push({ x: Math.round(CX + sg * (34 + i * Math.min(24, 62 / Math.max(1, k - 1)))), y: 104 - (i % 2) * 5 }); }; side(a, -1); side(m - a, 1); return out; },
    'Split dual units': (n) => { const a = Math.ceil(n / 2), one = (k, cx) => { const f = Math.ceil(k / 2), g = gapOf(f, 24, 72); return [...row(f, 119, g, cx), ...row(k - f, 103, g || 24, cx + (f === k - f ? g / 2 || 12 : 0))]; }; return n < 2 ? row(n, 116, 0) : [...one(a, 58), ...one(n - a, 166)]; },
    'Pair symmetry': (n) => { const out = n % 2 ? [{ x: CX, y: 120 }] : []; const base = n % 2 ? 32 : 14, m = n >> 1, g = m > 1 ? Math.min(30, (92 - base) / (m - 1)) : 0; for (let i = 0; i < m; i++) { const dx = Math.round(base + i * g), y = 118 - (i % 2) * 12; out.push({ x: CX - dx, y, p: 'One hand on hip' }, { x: CX + dx, y, p: 'One hand on hip', f: 1 }); } return out; },
    'Clustered huddle': (n) => { const c = n < 4 ? [n] : n < 7 ? split(n, [3, 2]) : split(n, [4, 4, 3]); return [120, 107, 96].flatMap((y, j) => (c[j] ? row(c[j], y, 19, CX + (j % 2 && c[j] === c[0] ? 9 : 0)) : [])); },
    'Back-to-back duo': (n) => { const m = Math.ceil(n / 2), g = gapOf(m, 60, 172), out = []; row(m, 0, g).forEach((o, i) => { const y = 119 - (i % 2) * 12; if (i * 2 + 1 < n) out.push({ x: o.x - 9, y, p: 'Arms crossed' }, { x: o.x + 9, y, p: 'Arms crossed', f: 1 }); else out.push({ x: o.x, y, p: 'Arms crossed' }); }); return out; },
    'Seated front standing back': (n) => { const a = Math.ceil(n / 2), g = gapOf(a, 36, 176); return n < 2 ? row(n, 118, 0, CX, { p: 'Sitting on chair' }) : [...row(a, 121, g, CX, { p: 'Sitting on chair' }), ...row(n - a, 102, g || 36)]; },
    'Elevated stairs layout': (n) => { const c = n < 3 ? [Math.ceil(n / 2), Math.floor(n / 2)] : split(n, [1, 1, 1]); const g = Math.min(44, 150 / Math.max(1, c[0] - 0.5)); return c.flatMap((k, j) => (k ? row(k, [121, 105, 89][j], g, CX + (c[0] === c[1] || (j && c[j] === c[j - 1]) ? (j % 2 ? g / 4 : -g / 4) : 0), { st: j }) : [])); },
    'Asymmetric editorial spread': (n) => [[86, 121, 'Sitting cross-legged'], [130, 114, 'Hands in pockets'], [48, 108, 'Leaning against wall'], [170, 121, 'Crouching streetwear pose'], [104, 100, 'Touching hair gently'], [194, 103, 'Arms crossed'], [22, 120, 'One hand on hip'], [152, 98, 'Hand resting on chin'], [72, 98, 'Looking over shoulder'], [208, 119, 'Hands on hips'], [30, 99, 'Three-quarter standing pose'], [120, 122, 'lounge'], [178, 97, 'Front standing pose']].slice(0, n).map(([x, y, p]) => ({ x, y, p })),
    'Walking side-by-side': (n) => row(n, (x, i) => 118 - (i % 2) * 4, gapOf(n, 27), CX, { p: 'Dynamic walking pose' }),
    'Runway stride formation': (n) => Array.from({ length: n }, (_, i) => ({ x: CX + (i ? (i % 2 ? -1 : 1) * Math.min(84, 14 + i * 7) : 0), y: Math.max(92, 121 - i * 4), p: 'runway' })),
    'Casual lounging group': (n) => { const ps = ['lounge', 'Sitting cross-legged', 'Sitting on chair', 'Hand resting on chin', 'Leaning against wall']; const a = Math.ceil(n * 0.6), g = gapOf(a, 36, 176); let i = 0; return [...row(a, 121, g), ...row(n - a, 103, g || 36)].map((o) => Object.assign(o, { p: ps[i++ % (i > a ? 5 : 3)] })); },
    'Dynamic action spread': (n) => { const ps = ['Mid-jump energetic pose', 'Dancing pose', 'armswide', 'Pointing at camera', 'Reaching hand toward camera']; const a = Math.ceil(n / 2), g = gapOf(a, 44, 178); return [...row(a, 119, g), ...row(n - a, 101, g || 44, CX + (a === n - a ? g / 2 : 0))].map((o, i) => Object.assign(o, { p: ps[i % 5], f: i % 2 })); },
    'Over-the-shoulder group glance': (n) => { const a = n < 5 ? n : Math.ceil(n / 2), g = gapOf(a, 30, 180); return [...row(a, 119, g), ...row(n - a, 102, g, CX + (a === n - a ? g / 2 : 0))].map((o, i) => Object.assign(o, { p: i % 3 === 2 ? 'Back-to-camera glance' : 'Looking over shoulder', f: o.x > CX ? 1 : 0 })); },
    'Heart-shaped group pose': (n) => { if (n < 4) return row(n, 118, 24, CX, { p: 'Hand heart' }); return Array.from({ length: n }, (_, i) => { const t = Math.PI + (i / n) * Math.PI * 2, hx = 16 * Math.sin(t) ** 3, hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t), w = Math.min(4.6, 2.2 + n * 0.25); return { x: Math.round(CX + hx * w), y: Math.round(103 - hy * 1.05), p: i % 2 ? 'Cheek heart' : 'Hand heart', heart: 1 }; }); },
  };
  Pt.FORMATIONS = Object.keys(F);
  Pt.layout = function (id, n) {
    const f = F[id] || F['Two staggered rows'];
    return f(Math.max(1, Math.min(Pt.MAX, n))).slice(0, n).map((o) => Object.assign(o, { x: Math.max(13, Math.min(211, o.x)), y: Math.max(84, Math.min(122, Math.round(o.y))) }));
  };

  /* ---------- VẼ ---------- */
  const person = (id) => G.Artists.anyById(id) || ((G.state && G.state.exArtists) || []).concat((G.state && G.state.alumni) || []).find((x) => x.id === id);
  /* Chốt ảnh: ghi lại tóc và trang phục lúc chụp (ph.a) để sau này đổi đồ thì ảnh cũ vẫn giữ nguyên */
  Pt.freeze = (ph) => { ph.a = {}; Pt.people(ph).forEach(({ a }) => { ph.a[a.id] = G.Style.clean(G.Style.dressed(a, ph.o || 'daily').look); }); return ph; };
  Pt.thaw = (ph) => { delete ph.a; return ph; };
  Pt.people = (ph) => (ph.m || []).map((r) => ({ a: person(r[0]), pose: r[1] || '', expr: r[2] || '' })).filter((x) => x.a && x.a.appearance);
  function shadow(ctx, x, y, w) { ctx.fillStyle = 'rgba(46,32,56,.2)'; ctx.fillRect(x - w, y - 1, w * 2, 2); ctx.fillRect(x - w + 2, y - 2, w * 2 - 4, 4); }
  function block(ctx, x, y, w, h) { ctx.fillStyle = '#B9A6CC'; ctx.fillRect(x + 1, y, w - 2, h + 2); ctx.fillRect(x, y + 1, w, h); ctx.fillStyle = '#EFE4F6'; ctx.fillRect(x + 1, y + 1, w - 2, 5); ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x + 2, y + 1, w - 4, 1); ctx.fillStyle = '#D6C6E4'; ctx.fillRect(x + 1, y + 6, w - 2, h - 5); }
  function heartMark(ctx) { ctx.fillStyle = 'rgba(255,143,177,.55)'; ['.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'].forEach((s, j) => [...s].forEach((ch, i) => { if (ch === '#') ctx.fillRect(CX - 13 + i * 3, 22 + j * 3, 3, 3); })); }
  let zoom = null;
  Pt.CLOSE = 4; // cận cảnh chụp được tối đa 4 người
  /* ph: ảnh · t: thời gian (khung) cho hiệu ứng động, bỏ trống = ảnh tĩnh · opt.dress: { id: đồ đang thử } */
  Pt.draw = function (ctx, ph, t, opt = {}) {
    const B = G.Backdrop, id = B.has(ph.s) ? ph.s : B.list[0], T = t === undefined ? 40 : t;
    ctx.imageSmoothingEnabled = false;
    B.draw(ctx, id);
    const who = Pt.people(ph), pos = Pt.layout(ph.f, who.length);
    if (pos.some((o) => o.st !== undefined)) { const m = Math.max(...pos.map((o) => o.st)); for (let j = m; j > 0; j--) { const y = 121 - j * 16; block(ctx, 20 + j * 7, y - 3, 184 - j * 14, 17); } }
    pos.filter((o) => o.b).sort((a, b) => a.y - b.y).forEach((o) => block(ctx, o.x - 14, o.y - 3, 28, 121 - o.y - (o.b > 13 ? 14 : 0)));
    if (pos[0] && pos[0].sp) { ctx.fillStyle = 'rgba(255,248,206,.2)'; ctx.beginPath(); ctx.moveTo(CX - 5, 0); ctx.lineTo(CX + 5, 0); ctx.lineTo(CX + 26, 122); ctx.lineTo(CX - 26, 122); ctx.closePath(); ctx.fill(); }
    if (pos.length && pos.every((o) => o.heart)) heartMark(ctx);
    B.fx(ctx, id, T);
    pos.map((o, i) => ({ o, w: who[i], i })).sort((a, b) => a.o.y - b.o.y || b.i - a.i).forEach(({ o, w, i }) => {
      const kept = ph.a && ph.a[w.a.id];
      const ap = kept ? Object.assign({}, w.a.appearance, { g: w.a.gender, look: kept }) : G.Style.dressed(w.a, ph.o || 'daily', opt.dress && opt.dress[w.a.id]);
      const pose = w.pose || o.p || '', ex = w.expr || opt.expr || 'happy';
      const fr = t === undefined || pose ? 0 : Math.floor(t / 14 + i) % 4, blink = t !== undefined && (t + i * 37) % 170 < 5;
      const img = G.Sprites.frameCanvas(ap, ex, fr, blink, pose);
      shadow(ctx, o.x, o.y, 9);
      const x = o.x - 16, y = o.y - 46;
      if (o.f && !w.pose) { ctx.save(); ctx.translate(o.x + 16, y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0); ctx.restore(); } else ctx.drawImage(img, x, y);
      if (opt.focus === w.a.id) { ctx.fillStyle = '#FFD166'; ctx.fillRect(o.x - 3, y - 5, 7, 2); ctx.fillRect(o.x - 2, y - 3, 5, 1); ctx.fillRect(o.x - 1, y - 2, 3, 1); }
    });
    B.front(ctx, id, T);
    if (ph.z && who.length <= Pt.CLOSE) { // cận cảnh: phóng đúng 2 lần nên điểm ảnh vẫn nét
      zoom = zoom || Object.assign(document.createElement('canvas'), { width: 112, height: 63 });
      const z = zoom.getContext('2d'); z.imageSmoothingEnabled = false;
      z.drawImage(ctx.canvas, 56, 61, 112, 63, 0, 0, 112, 63); ctx.drawImage(zoom, 0, 0, 224, 126);
    }
  };
  Pt.paint = (c, ph, t, opt) => { Pt.draw(c._art, ph, t, opt); c._art.flush(); };
  Pt.canvas = function (ph, cls = 'pixelated block w-full', n = 4) {
    const c = document.createElement('canvas'); c.className = cls; c._art = G.Crisp.stage(c, Pt.W, Pt.H, n);
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', Pt.caption(ph));
    return c;
  };
  Pt.caption = (ph) => `Ảnh chụp tại ${L.name('scene', ph.s) || 'studio'}`;

  /* ---------- Ảnh tự động ---------- */
  const SC = {
    daily: ['Cozy sunlit bedroom', 'Aesthetic sunlit bakery', 'Rooftop infinity pool', 'Train station platform sunset', 'Vintage vinyl cafe', 'City skyline sunset rooftop', 'Night convenience store glow', 'Golden hour basketball court', 'Autumn maple leaf park', 'Cherry blossom riverside', 'Golden hour sandy beach', 'Hoi An yellow lantern street', 'Parisian cafe balcony', 'Quiet vintage library', 'Night amusement park ferris wheel', 'Sunlit green forest meadow', 'Golden sunflower field', 'Dance practice mirror room', 'VIP artist waiting lounge', 'Window sunlight shadow wall'],
    publicize: ['Solid pastel studio backdrop', 'Dance practice mirror room', 'Pure white seamless studio', 'Dreamy cloud sky studio', 'Pastel balloon aesthetic studio'],
    teaser: ['Gradient sunset studio backdrop', 'Neon LED frame studio', 'Floating cloud castle', 'Enchanted glowing crystal forest', 'Giant glowing moon backdrop', 'Prism rainbow light studio', 'Flooded shallow water mirror', 'Dreamy pastel carousel'],
    promo: ['Music show LED stage', 'Debut showcase media stage', 'Open-air music festival stage', 'Pop-up album exhibition gallery', 'Live streaming studio corner', 'Radio broadcast live booth'],
    thanks: ['Colorful fanmeeting stage', 'Fan sign event long table', 'Cozy acoustic live stage', 'Floral arch studio set', 'Packed stadium concert stage'],
    apology: ['Press conference media backdrop', 'Minimalist concrete studio'],
    fansite: ['Airport departure lounge', 'Outdoor busking street stage', 'Music show LED stage', 'Fan sign event long table', 'Colorful fanmeeting stage'],
    gossip: ['Underground parking garage', 'Night convenience store glow', 'Rainy city crosswalk night', 'Seoul neon night street'],
    award: ['Red carpet press wall', 'Grand award ceremony stage', 'Film festival grand staircase'],
  };
  const SMILE = ['Gentle smile', 'Bright happy smile', 'Big laughing grin', 'Playful wink', 'Excited cheering', 'Sweet innocent look', 'Proud expression'];
  const POSES = ['', '', 'Peace sign near face', 'Finger heart', 'Waving hello', 'One hand on hip', 'Hands in pockets', 'Tilting head cutely', 'Cheek heart', 'Double peace sign', 'Hand resting on chin'];
  const BY_N = (n) => (n < 2 ? ['Single straight line'] : n < 4 ? ['Single straight line', 'V-formation', 'Clustered huddle', 'Walking side-by-side'] : ['Two staggered rows', 'V-formation', 'Triangle formation', 'Seated front standing back', 'Semicircle arc', 'Clustered huddle', 'Diamond formation']);
  /* Ảnh cho bài đăng chưa có ảnh chụp riêng: cùng một bài luôn ra cùng một ảnh */
  Pt.auto = function (p, members) {
    const r = G.Style.rng('ph' + p.id), pk = (a) => a[Math.floor(r() * a.length) % a.length];
    const sad = p.type === 'gossip' || p.type === 'apology';
    const ms = members.slice(0, 9);
    const scenes = (SC[p.type] || SC.daily).filter((x) => G.Backdrop.has(x));
    return { s: pk(scenes), f: pk(BY_N(ms.length)), z: ms.length < 3 && r() < 0.6 ? 1 : 0, o: ['promo', 'thanks'].includes(p.type) ? 'stage' : 'now', m: ms.map((a) => [a.id, sad ? '' : pk(POSES), sad ? pk(['Melancholic sad look', 'Focused serious']) : pk(SMILE)]) };
  };
  Pt.random = function (people, occ) {
    const pk = G.U.pick, n = people.length;
    const o = occ || 'daily';
    const g = o === 'stage' ? ['Sân khấu', 'Studio & tạp chí', 'Kỳ ảo & concept MV'] : o === 'gala' ? ['Sự kiện & hậu trường', 'Studio & tạp chí'] : null;
    const scenes = L.scene.filter((x) => !g || g.includes(x.g));
    return { s: pk(scenes).id, f: n < 2 ? 'Single straight line' : pk(Pt.FORMATIONS), o, m: people.map((a) => [a.id, Math.random() < 0.55 && n > 2 ? '' : pk(L.pose).id, pk(L.expr.filter((e) => !/sad|tear|surpris|sleepy/i.test(e.id) && G.Style.kindOk('expr', e.id, G.Style.minor(a)))).id]) };
  };
})();
