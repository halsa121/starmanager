/* Các món tạo hình (tóc, màu nhuộm, trang phục, phụ kiện, biểu cảm, tư thế) vẽ theo đúng nét nhân vật 32×48:
   cùng khuôn mặt, dáng người, ba tông màu và viền đậm của characterRenderer.js.
   Thông số từng món nằm ở js/data/lookData.js. Phần nào nghệ sĩ chưa đổi thì vẫn vẽ bằng nét gốc. */
(function () {
  const G = window.G, L = G.D.LOOK, SK = G.SpriteKit;
  const { W, H, SKIN, HAIR, CLOTH, EYES, EYE_DARK, SHADOW, GOLD, GOLD_S } = SK;
  const LS = (G.LookSprite = {});
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y = 0) => { let n = (x * 374761393 + y * 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

  /* ---------- Màu ---------- */
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const hx = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return hx(p.map((v, i) => v + (q[i] - v) * t)); };
  const lum = (h) => { const c = rgb(h); return (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) / 255; };
  const ramps = {};
  function ramp(h) {
    if (ramps[h]) return ramps[h];
    const k = lum(h), c = rgb(h);
    const l = k > 0.93 ? '#FFFFFF' : mix(h, '#FFFFFF', k < 0.25 ? 0.24 : 0.42);
    const s = k < 0.25 ? mix(h, '#120C18', 0.42) : k > 0.88 ? mix(h, '#8E7F94', 0.34) : hx([c[0] * 0.76, c[1] * 0.68, c[2] * 0.76]);
    return (ramps[h] = { l, b: h, s, hex: h, k });
  }
  const FX = { rainbow: ['#FF7F92', '#FFB06A', '#FFE06B', '#8FDD94', '#7EC4F5', '#B39AF0'], holo: ['#C6E8FA', '#DCCBFA', '#F9CFE8', '#CBF3E0'], oil: ['#332C4C', '#4C3880', '#285C70', '#71386E'], opal: ['#F3ECF3', '#DDEDF1', '#F6DFE9', '#E3E3F7'], galaxy: ['#2A2558', '#43307F', '#64409A', '#2F4794'], sunset: ['#6F4DA4', '#C0609C', '#F47F8C', '#FFA670', '#FFD583'] };
  const cols = {};
  function color(id) {
    if (cols[id]) return cols[id];
    const it = id && id[0] === '#' ? { spec: id } : L.get('color', id) || L.get('hairColor', id) || { spec: '#C9C0C8' };
    const [h, ...r] = it.spec.split(' ');
    const fx = (r.join(' ').match(/fx=(\w+)/) || [])[1];
    const R = ramp(h), f = fx && FX[fx].map(ramp);
    return (cols[id] = { hex: h, r: R, metal: r.includes('metal'), at: f ? (x, y) => f[mod(Math.floor((x + y * 1.4) / 3), f.length)] : () => R });
  }
  LS.color = color;
  const un = (s) => (s ? L.un(s) : '');

  /* ---------- Nét vẽ ---------- */
  let g = null;
  const P = (x, y, c) => { if (c && x >= 0 && x < W && y >= 0 && y < H) g[y][x] = c; };
  const pts = (list, c) => list.forEach(([x, y]) => P(x, y, c));
  const both = (list, c) => list.forEach(([x, y]) => { P(x, y, c); P(31 - x, y, c); });
  const has = (x, y) => g[y] && g[y][x];
  /* Vải: K.px(x,y,tông) */
  const R = (K, x, y, w, h, t = 'b') => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, K.px ? K.px(x + i, y + j, t) : K); };
  const S = (K, y0, spans, t = 'b') => spans.forEach((sp, j) => { if (sp) for (let x = sp[0]; x <= sp[1]; x++) P(x, y0 + j, K.px ? K.px(x, y0 + j, t) : K); });
  const line = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) P(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c); };
  const solid = (C) => ({ C1: C, C2: C, px: (x, y, t) => C.at(x, y)[t], l: C.r.l, b: C.r.b, s: C.r.s });
  const bowAt = (x, y, C, big) => { const r = C.r || C; if (big) { pts([[x - 3, y - 1], [x - 2, y - 1], [x - 3, y], [x - 2, y], [x - 3, y + 1], [x + 3, y - 1], [x + 2, y - 1], [x + 3, y], [x + 2, y], [x + 3, y + 1], [x - 1, y], [x + 1, y]], r.b); pts([[x - 3, y - 1], [x + 2, y - 1]], r.l); P(x, y, r.s); } else { pts([[x - 1, y], [x - 1, y + 1], [x + 2, y], [x + 2, y + 1]], r.b); pts([[x, y], [x + 1, y]], r.s); } };

  /* ---------- 35 họa tiết vải, cỡ nhỏ cho thân 12 điểm ảnh ---------- */
  function pat(name, C1, C2) {
    const A = C1.at, sec = C2 || color(C1.r.k > 0.6 ? mix(C1.hex, '#5B4A86', 0.5) : mix(C1.hex, '#FFFFFF', 0.72)), B = sec.at;
    const mid = color(mix(C1.hex, sec.hex, 0.5)).at, two = (f) => (x, y) => (f(x, y) ? B : A)(x, y);
    const W1 = ramp('#FFFFFF'), dotty = (gx, gy) => (x, y) => { const r = Math.floor(y / gy); return mod(y, gy) === 1 && mod(x + (r % 2 ? gx >> 1 : 0), gx) === 1; };
    switch (name) {
      case 'Vertical stripes': return two((x) => mod(x, 3) === 0);
      case 'Horizontal stripes': return two((x, y) => mod(y, 3) === 0);
      case 'Pinstripe': return two((x) => mod(x, 4) === 0);
      case 'Plaid': return (x, y) => { const a = mod(x, 4) === 0, b = mod(y, 3) === 0; return (a && b ? B : a || b ? mid : A)(x, y); };
      case 'Tartan': return (x, y) => { if (mod(x, 6) === 1 || mod(y, 6) === 1) return ramp('#F6E7C8'); const a = mod(x, 3) === 0, b = mod(y, 3) === 0; return (a && b ? B : a || b ? mid : A)(x, y); };
      case 'Gingham': return (x, y) => { const a = mod(x, 2), b = mod(y, 2); return (a && b ? B : a || b ? mid : A)(x, y); };
      case 'Houndstooth': return two((x, y) => ['1100', '1110', '0011', '1011'][mod(y, 4)][mod(x, 4)] === '1');
      case 'Argyle': return (x, y) => (Math.abs(mod(x, 6) - 3) + Math.abs(mod(y, 6) - 3) < 3 ? B(x, y) : mod(x + y, 6) === 0 ? W1 : A(x, y));
      case 'Polka dot': return two(dotty(4, 2));
      case 'Floral print': { const f = ['#FF8FA8', '#FFFFFF', '#FFB347', '#A78BE8'].map(ramp), d = dotty(5, 3); return (x, y) => (d(x, y) ? f[Math.floor(hash(x, y) * 4)] : d(x + 1, y) || d(x, y + 1) ? (C2 ? B(x, y) : ramp('#FFE07A')) : A(x, y)); }
      case 'Tropical print': { const d = dotty(4, 3); return (x, y) => (d(x, y) ? ramp(hash(x, y) < 0.5 ? '#FF8FA8' : '#FFD36B') : d(x + 1, y - 1) ? ramp('#7FDD9A') : d(x + 1, y) ? B(x, y) : A(x, y)); }
      case 'Paisley': { const d = dotty(5, 4); return (x, y) => (d(x, y) || d(x + 1, y - 1) ? B(x, y) : d(x, y - 1) ? ramp('#E9BE5A') : A(x, y)); }
      case 'Leopard print': return (x, y) => { const h = hash(x, y); return h < 0.24 ? ramp('#5A3827') : h < 0.42 ? ramp('#B9793F') : A(x, y); };
      case 'Zebra print': return (x, y) => (mod(y + Math.round(Math.sin(x / 1.6) * 1.3), 3) === 0 ? (C2 ? B(x, y) : ramp('#35313B')) : A(x, y));
      case 'Cow print': return (x, y) => (Math.sin(x / 1.5 + 1) + Math.sin(y / 1.7) > 0.95 ? (C2 ? B(x, y) : ramp('#35313B')) : A(x, y));
      case 'Camouflage': { const p = ['#7E8A56', '#56663F', '#A69A6B', '#4A4336'].map(ramp); return (x, y) => p[Math.floor(hash(x >> 1, y >> 1) * 4)]; }
      case 'Tie-dye': { const p = ['#FF9EC0', '#FFD978', '#8EDDC4', '#8FBFF7', '#C3A5F2'].map(ramp); return (x, y) => p[mod(Math.floor(Math.hypot(x - 15.5, y - 29) / 1.7), 5)]; }
      case 'Ombre gradient': return (x, y) => (y < 28 ? A : y < 34 ? mid : B)(x, y);
      case 'Color block': return (x, y) => (y < 28 ? A : x < 16 ? B : mid)(x, y);
      case 'Checkerboard': return two((x, y) => ((x >> 1) + (y >> 1)) % 2 === 0);
      case 'Graphic print': return (x, y) => (Math.hypot(x - 15.5, y - 29) < 2.6 ? B : A)(x, y);
      case 'Typography print': return two((x, y) => mod(y, 3) === 1 && mod(x, 4) !== 0 && hash(x, y) < 0.8);
      case 'Geometric print': return (x, y) => { const u = mod(x, 4) + mod(y, 4); return (u < 2 ? B : u > 4 ? mid : A)(x, y); };
      case 'Star print': return (x, y) => { const d = dotty(6, 4); return d(x, y) || d(x + 1, y) || d(x - 1, y) || d(x, y + 1) ? B(x, y) : A(x, y); };
      case 'Heart print': return (x, y) => { const d = dotty(6, 4); return d(x - 1, y) || d(x + 1, y) || d(x, y - 1) ? B(x, y) : A(x, y); };
      case 'Lace pattern': { const w = color(mix(C1.hex, '#E9B9AE', 0.42)).at; return (x, y) => ((mod(x + y, 3) === 0 ? w : A)(x, y)); }
      case 'Embroidered': { const d = dotty(5, 3); return (x, y) => (d(x, y) || d(x + 1, y - 1) ? (C2 ? B(x, y) : ramp('#E7BC55')) : d(x - 1, y) ? ramp('#D8596A') : A(x, y)); }
      case 'Sequined': return Object.assign((x, y) => A(x, y), { tex: (x, y) => (hash(x, y) > 0.62 ? 'l' : hash(x, y) < 0.22 ? 's' : 0) });
      case 'Metallic sheen': return Object.assign((x, y) => A(x, y), { tex: (x, y) => (mod(x + y, 6) < 2 ? 'l' : 0) });
      case 'Denim wash': return Object.assign((x, y) => A(x, y), { tex: (x, y) => (hash(x, y) < 0.12 ? 'l' : 0) });
      case 'Quilted': return Object.assign((x, y) => A(x, y), { tex: (x, y) => (mod(x + y, 4) === 0 || mod(x - y, 4) === 0 ? 's' : 0) });
      case 'Ribbed knit': return Object.assign((x, y) => A(x, y), { tex: (x) => (mod(x, 2) ? 's' : 0) });
      case 'Cable knit': return Object.assign((x, y) => A(x, y), { tex: cable });
      case 'Sheer mesh': { const w = color(mix(C1.hex, '#F3CDB8', 0.55)).at; return (x, y) => ((mod(x + y, 2) ? A : w)(x, y)); }
      default: return A;
    }
  }
  function cable(x, y) { const u = mod(x, 4); return u === 0 && mod(y, 4) < 2 ? 's' : u === 1 && mod(y, 4) >= 2 ? 's' : u === 3 && mod(y, 2) ? 'l' : 0; }

  function cloth(p, C1, C2, pt) {
    const d = p.d; let at = pat(pt || un(p.pt) || 'Solid color', C1, C2); const tex = at.tex;
    if (d.sheer || d.mesh || d.lace) { const a = at, w = color(mix(C1.hex, '#F5CDB6', d.lace ? 0.35 : 0.5)).at; at = (x, y) => ((d.lace ? mod(x + y, 3) === 0 : mod(x + y, 2)) ? w : a)(x, y); }
    if (d.brocade) { const a = at, c = (C2 || color('Metallic gold')).at; at = (x, y) => (mod(y, 3) === 1 && mod(x + (mod(y, 6) === 1 ? 2 : 0), 4) === 1 ? c : a)(x, y); }
    const tone = (x, y, t) => {
      if (t !== 'b') return t;
      if (tex) { const q = tex(x, y); if (q) return q; }
      if (C1.metal) return mod(x + y, 7) < 2 ? 'l' : t;
      if (d.rib) return mod(x, 3) === 0 ? 's' : t;
      if (d.cable) return cable(x, y) || t;
      if (d.knit) return mod(y, 2) === 0 && mod(x + (y >> 1), 3) === 0 ? 's' : t;
      if (d.fleece) return hash(x, y) < 0.22 ? 'l' : hash(x, y) > 0.86 ? 's' : t;
      if (d.puffy) return mod(y, 3) === 0 ? 's' : mod(y, 3) === 1 && mod(x, 5) < 2 ? 'l' : t;
      if (d.sheen) return mod(x - y, 8) === 0 ? 'l' : t;
      if (d.velvet) return hash(x, y) < 0.13 ? 's' : t;
      if (d.glit) return hash(x, y) > 0.9 ? 'l' : t;
      if (d.cord) return mod(x, 2) ? 's' : t;
      return t;
    };
    const c2 = C2 || color(C1.r.k > 0.55 ? mix(C1.hex, '#4A3550', 0.45) : mix(C1.hex, '#FFFFFF', 0.7));
    return { C1, C2: c2, px: (x, y, t) => at(x, y)[tone(x, y, t)], l: C1.r.l, b: C1.r.b, s: C1.r.s };
  }

  /* ---------- 47 kiểu nhuộm ---------- */
  function dye(name, C1, C2, bot) {
    const a = C1.at, b = C2.at, h1 = C1.hex, h2 = C2.hex, c = (h) => color(h).at;
    const mid = c(mix(h1, h2, 0.5)), light = c(mix(h1, '#FFF6E8', 0.5)), dark = c(mix(h1, '#2A1E2A', 0.6)), mdk = c(mix(h1, '#2A1E2A', 0.32));
    const T = (x, y) => (y - 4) / Math.max(9, bot - 4) + (mod(x, 2) ? 0.05 : -0.03);
    const z = (p, q, u, v, w) => (x, y) => { const t = T(x, y); return (t < p ? u : t < q ? v : w)(x, y); };
    const col = (f, u = b) => (x, y, part) => (f(x, y, part) ? u : a)(x, y);
    const dx = (x) => Math.abs(x - 15.5);
    const fx = (k) => { const f = FX[k].map(ramp); return (x, y) => f[mod(Math.floor((x + y * 1.4) / 3), f.length)]; };
    switch (name) {
      case 'Ombre': return z(0.45, 0.6, a, mid, b);
      case 'Sombre': return z(0.5, 0.75, a, c(mix(h1, h2, 0.3)), mid);
      case 'Reverse ombre': return z(0.4, 0.55, b, mid, a);
      case 'Color melt': { const q = [a, c(mix(h1, h2, 0.33)), c(mix(h1, h2, 0.67)), b]; return (x, y) => q[Math.max(0, Math.min(3, Math.floor(T(x, y) * 4.2)))](x, y); }
      case 'Root shadow': return z(0.16, 0.16, dark, dark, a);
      case 'Root smudge': return z(0.1, 0.24, dark, mdk, a);
      case 'Root melt': return z(0.14, 0.5, dark, mdk, a);
      case 'Ghost roots': return z(0.16, 0.2, light, mid, a);
      case 'Dip-dye tips': return (x, y) => ((y - 4) / (bot - 4) > 0.74 ? b : a)(x, y);
      case 'Frosted tips': return col((x, y, p) => (p === 'bang' ? y > 9 && mod(x, 2) : p === 'cap' ? y < 6 && mod(x, 2) : T(x, y) > 0.84));
      case 'Highlights': return col((x, y) => mod(x, 4) === 0 && y > 4);
      case 'Lowlights': return col((x, y) => mod(x, 4) === 1 && y > 5, dark);
      case 'Babylights': return col((x) => mod(x, 3) === 0, light);
      case 'Ribbon highlights': return col((x, y) => mod(x + ((y >> 2) % 2), 5) === 0);
      case 'Chunky highlights': return col((x) => mod(x, 5) < 2);
      case 'Balayage': return (x, y) => { const t = T(x, y) - 0.3; return (hash(x, 7) < t * 1.8 ? b : t > 0 && hash(x, 5) < 0.4 ? mid : a)(x, y); };
      case 'Foilayage': return (x, y) => { const t = T(x, y); return (t > 0.12 && mod(x, 4) === 0 ? b : t > 0.65 ? (mod(x, 2) ? b : mid) : a)(x, y); };
      case 'Airtouch': return (x, y) => (hash(x, y >> 1) < (T(x, y) - 0.2) * 1.3 ? light : a)(x, y);
      case 'Teasylights': return col((x, y) => mod(x, 3) !== 0 && T(x, y) > 0.3 + hash(x) * 0.4);
      case 'Flamboyage': return col((x, y) => T(x, y) > 0.15 && mod(x + (y >> 1), 6) < 2);
      case 'Tortoiseshell': { const p = ['#5A3522', '#C98A45', '#8A5230', '#E3B36A'].map(c); return (x, y) => p[Math.floor(hash(x >> 1, y >> 2) * 4)](x, y); }
      case 'Calico hair': { const p = ['#F4EDE4', '#E08A3C', '#F4EDE4', '#3A2E34'].map(c); return (x, y) => p[Math.floor((Math.sin(x / 2) + Math.sin(y / 3 + 2) + 2) / 1.01) % 4](x, y); }
      case 'Money piece': return col((x, y, p) => (p === 'lock' || ((p === 'bang' || p === 'cap') && y > 6)) && dx(x) > 5 && dx(x) < 8);
      case 'Peekaboo highlights': return col((x, y, p) => (p === 'back' ? mod(x, 3) !== 0 && y > 13 : p === 'up' && mod(x, 2)) || (p === 'lock' && y > 15 && mod(x, 2)));
      case 'Earloop color': return col((x, y, p) => p !== 'bang' && dx(x) > 5.6 && y > 10 && y < 19);
      case 'Bangs dye': return col((x, y, p) => p === 'bang' && dx(x) < 6.6);
      case 'Underdye': return col((x, y, p) => (p === 'back' && y > 12) || (p === 'up' && T(x, y) > 0.4) || (p === 'lock' && y > 15));
      case 'Two-tone hair': return (x, y) => (y > 11 ? b : a)(x, y);
      case 'Split-dye': return (x, y) => (x > 15 ? b : a)(x, y);
      case 'Color blocking': { const q = c(mix(h2, '#FFFFFF', 0.45)); return (x, y) => [a, b, q][mod(Math.floor(x / 5) + Math.floor(y / 6) * 2, 3)](x, y); }
      case 'Skunk stripe': return col((x, y, p) => (p === 'up' ? mod(x, 3) === 0 : x > 17 && x < 20 && p !== 'back') || (p === 'back' && (x === 7 || x === 8)) || (p === 'lock' && x < 9));
      case 'Halo color': return col((x, y, p) => (p === 'cap' || p === 'bang' ? y > 6 && y < 9 : y > 16 && y < 19));
      case 'Rainbow hair': return fx('rainbow');
      case 'Hidden rainbow': { const f = FX.rainbow.map(ramp); return (x, y, p) => (p === 'back' || p === 'up' || (p === 'lock' && y > 14) ? f[mod(x, 6)] : a(x, y)); }
      case 'Holographic hair': return fx('holo');
      case 'Opal hair': return fx('opal');
      case 'Oil slick hair': return fx('oil');
      case 'Galaxy hair': { const f = fx('galaxy'), w = ramp('#FFFFFF'); return (x, y) => (hash(x, y) > 0.95 ? w : f(x, y)); }
      case 'Sunset hair': { const f = FX.sunset.map(ramp); return (x, y) => f[Math.max(0, Math.min(4, Math.floor(T(x, y) * 5.2)))]; }
      case 'Tie-dye hair': return pat('Tie-dye', C1, C2);
      case 'Sand art hair': { const p = ['#F6C28B', '#EE8F74', '#D8708C', '#8E74B8', '#6FB3C4', '#F3DDA4'].map(ramp); return (x, y) => p[mod(Math.floor((y + ((x >> 1) % 2)) / 2), 6)]; }
      case 'Raccoon tails': return col((x, y, p) => p !== 'bang' && y > 12 && mod(y, 4) < 2);
      case 'Leopard print hair': return pat('Leopard print', C1, C2);
      case 'Checkerboard hair': return (x, y) => ((x >> 1) + (y >> 1)) % 2 ? b(x, y) : a(x, y);
      case 'Pixel hair': return (x, y) => { const v = hash(x >> 1, y >> 1); return (v < 0.45 ? a : v < 0.75 ? b : v < 0.9 ? mid : light)(x, y); };
      case 'Stencil hair': { const s = pat('Star print', C1, C2), h = pat('Heart print', C1, C2); return (x, y) => ((y >> 2) % 2 ? s : h)(x, y); }
      default: return a;
    }
  }
  const ONE = new Set('Solid color,Root shadow,Root smudge,Root melt,Ghost roots,Lowlights,Babylights,Airtouch,Tortoiseshell,Calico hair,Rainbow hair,Hidden rainbow,Holographic hair,Opal hair,Oil slick hair,Galaxy hair,Sunset hair,Tie-dye hair,Sand art hair'.split(','));
  LS.dyeNeedsSecond = (k) => !ONE.has(k);

  /* ---------- Mái: hàng cuối có tóc ở cột x (trán bắt đầu từ hàng 8, mắt ở hàng 14) ---------- */
  const ad = (x) => Math.abs(x - 15.5);
  const BANG = {
    'Wispy bangs': (x) => (ad(x) > 6 ? 11 : [11, 9, 9, 10, 9][mod(x, 5)]),
    'Blunt bangs': () => 11,
    'Full straight bangs': (x) => (ad(x) > 5.6 ? 13 : 12),
    'Curtain bangs': (x) => (ad(x) < 1 ? 7 : Math.min(13, Math.round(7.4 + (ad(x) - 0.5) * 0.85))),
    'Side-swept bangs': (x) => (x > 19 ? 8 + (x - 19) : 8 + Math.round((19 - x) * 0.4)),
    'Choppy bangs': (x) => [10, 12, 9, 11, 10, 9, 12][mod(x, 7)],
    'Curly bangs': (x) => [10, 11, 11, 10, 9][mod(x, 5)],
    'Arch bangs': (x) => Math.round(9.6 + (ad(x) / 7.5) ** 2 * 3),
    'Bottleneck bangs': (x) => (ad(x) < 2 ? 11 : Math.min(13, Math.round(8.4 + (ad(x) - 2) * 0.75))),
    'Center part': (x) => (ad(x) < 1 ? 7 : Math.min(12, Math.round(7.6 + Math.max(0, ad(x) - 2.5) * 0.75))),
    'Side part': (x) => (x > 18 ? 8 + Math.round((x - 18) * 0.7) : x > 16 ? 7 : 8 + Math.round((16 - x) * 0.34)),
    'Slicked back': (x) => (ad(x) > 6 ? 10 : 8),
  };
  const PART = { 'Curtain bangs': 15, 'Center part': 15, 'Side part': 17, 'Side-swept bangs': 19 };
  const MB = {
    line: (x) => (ad(x) > 6 ? 9 : 8), up: (x) => (mod(x, 2) ? 9 : 8), caesar: () => 10, crop: (x) => [10, 9, 10, 11][mod(x, 4)],
    side: (x) => (x > 18 ? 8 : 8 + Math.round((18 - x) * 0.25)), slick: (x) => (ad(x) > 6 ? 10 : ad(x) > 4 ? 9 : 8), pomp: (x) => (ad(x) > 6 ? 9 : 8), quiff: (x) => (ad(x) > 6 ? 10 : 8),
    comb: (x) => (x > 20 ? 8 : 9 + Math.round((20 - x) * 0.12)), fringe: (x) => [11, 10, 11, 11, 10][mod(x, 5)], comma: (x) => (x > 18 ? 8 + Math.min(4, x - 18) : x < 10 ? 12 : 8 + Math.round((18 - x) * 0.42)),
    curtain: (x) => (ad(x) < 1 ? 7 : Math.min(13, Math.round(7.4 + (ad(x) - 0.5) * 0.85))), dandy: (x) => (x > 17 ? 8 : 8 + Math.round((17 - x) * 0.5)), as: (x) => (ad(x) < 1 ? 7 : 8 + Math.round(ad(x) * 0.5) + (mod(x, 3) === 0 ? 1 : 0)),
    leaf: (x) => (x > 17 ? Math.min(13, 8 + (x - 17)) : Math.min(13, 8 + Math.round((17 - x) * 0.55))), guile: (x) => (x > 17 ? 8 + Math.round((x - 17) * 0.5) : x > 10 ? 9 + Math.round((17 - x) * 0.2) : 12),
    choppy: (x) => [10, 11, 9, 11, 10][mod(x, 5)], swept: (x) => 9 + Math.round((23 - x) * 0.2) - (mod(x, 3) === 0 ? 1 : 0), bowl: () => 12, curly: (x) => [10, 11, 11, 10, 9][mod(x, 5)],
  };

  /* ---------- TÓC NỮ ---------- */
  const endOf = (v) => Math.round(20 + (v - 47) * 0.3);
  function hairBackF(p, C, sway) {
    const c = (x, y, t, part = 'back') => C(x, y, part)[t];
    const b = p.b, E = endOf(p.L || 47), w = p.w || 0, tip = p.tip;
    if (b && b !== 'none') {
      const top = b === 'afro' ? 2 : 7;
      for (let y = top; y <= E + 3; y++) {
        let xl = y < 10 ? 7 : p.L > 53 ? 6 : 7;
        const k = y - 10;
        if (b === 'wave' && y > 10) xl -= Math.round((1 - Math.cos((k * Math.PI * 2) / (w > 2 ? 9 : p.per && p.per < 10 ? 6 : 8))) * (w > 2 ? 1 : 0.62));
        if (b === 'curl' && y > 9) { const n = p.per && p.per < 7 ? 5 : 7; xl -= Math.round((1 - Math.cos((k * Math.PI * 2) / n)) * (n < 6 ? 0.8 : 1.05)); }
        if (b === 'crimp' && y > 10) xl -= (y % 4 < 2 ? 1 : 0) + (w > 3 && y > 16 ? 1 : 0);
        if (b === 'coil' && y > 9) xl -= 1 + (y % 5 < 3 ? 1 : 0);
        if (b === 'layer') xl -= y > 14 && y < 20 ? 1 : y > 24 ? -1 : 0;
        if (b === 'butter') xl -= y > 17 && y < 23 ? 1 + (y > 19 ? 1 : 0) : y > E - 3 ? 1 : 0;
        if (b === 'octo' || b === 'jelly') xl -= y > 11 && y < 20 ? 1 : 0;
        if (b === 'afro') xl = Math.round(15.5 - 11.5 * Math.sqrt(Math.max(0, 1 - ((y - 11) / 10) ** 2))) - (y % 4 === 1 ? 1 : 0);
        if (b === 'strands') xl = 6;
        if (tip === 'flip' && y > E - 2) xl -= y - (E - 2) + 0;
        if (tip === 'c' && y >= E) xl += 1;
        const d = y > 29 ? sway : 0;
        for (let x = xl; x <= 31 - xl; x++) {
          const q = Math.abs(x - 15.5) / 10;
          let lim = E;
          if (b === 'afro') lim = 21; else if (tip === 'aline') lim = E - 1 + Math.round(q * 2); else if (tip === 'inv') lim = E - 2 + Math.round(q * q * 3); else if (tip === 'asym') lim = E + (x < 12 ? 2 : -1); else if (tip === 'v') lim = E + 2 - Math.round(q * 6); else if (tip === 'u') lim = E + 1 - Math.round(q * q * 4); else if (tip === 'choppy') lim = E - [0, 2, 1, 2][mod(x, 4)]; else if (tip === 'thin') lim = E - [0, 3, 1, 4][mod(x, 4)]; else if (tip !== 'blunt') lim = E - (q < 0.6 ? 1 : 0);
          if (y > lim) continue;
          if ((b === 'octo' || b === 'jelly') && y > 20 && mod(x, 4) > 1) continue;
          if (b === 'strands') { if (y > 12 && mod(x, p.sw > 2 ? 3 : 2) === 0) continue; if (y > E - Math.floor(hash(x) * 4)) continue; }
          let t = x === xl || x === 31 - xl ? 's' : x === xl + 1 && y > 10 && y < 23 ? 'l' : 'b';
          if (b === 'strands' && t === 'b' && mod(y + (p.twist ? x : 0), p.dread ? 3 : 2) === 0) t = 's';
          if ((b === 'afro' || b === 'coil') && t === 'b') t = ['b', 'l', 'b', 's'][mod(x + y * 2, 4)];
          if (b === 'curl' && t === 'b' && mod(k, 6) === 3 && ad(x) > 6) t = 'l';
          if (p.gloss && t === 'b' && y > 24 && mod(x, 5) === 2) t = 'l';
          P(x + (x < 16 ? d : -d), y, c(x, y, t));
        }
      }
    }
    const up = p.up, U = (x, y, t = 'b') => P(x, y, c(x, y, t, 'up')), tie = p._tie;
    const tail = (x0, y0, len, o = {}) => { // đuôi tóc bên phải; o.m = lật sang trái
      const X = (x) => (o.m ? 31 - x : x), n = Math.max(6, Math.round(len * 0.42));
      for (let i = 0; i < n; i++) {
        const y = y0 + i, k = i / n; let a = 0, w2 = o.thin ? 2 : i === 0 ? 2 : k < 0.72 ? 4 : k < 0.9 ? 3 : k < 0.97 ? 2 : 1;
        if (o.bubble) { const u = mod(i, 6); if (u === 5) { P(X(x0 + 1), y, tie.b); P(X(x0 + 2), y, tie.b); continue; } w2 = u === 0 || u === 4 ? 3 : 4; a = u === 0 || u === 4 ? 0 : -0; }
        if (o.wavy) a += (i >> 1) % 2;
        const d = i > n * 0.45 ? sway * (o.m ? -1 : 1) * (o.m ? -1 : 1) : 0;
        for (let j = 0; j < w2; j++) U(X(x0 + a + j + d + (k > 0.72 && !o.bubble ? 1 : 0)), y, j === 0 ? (k < 0.6 ? 'l' : 'b') : j === w2 - 1 ? 's' : 'b');
      }
    };
    if (up === 'pony' && p.y < 20) { S({ px: (x, y, t) => c(x, y, t, 'up') }, 3, [[20, 24], [21, 26], [22, 27], [23, 27]]); tail(24, 7, p.len, p); pts([[21, 5], [22, 5], [21, 6], [22, 6]], tie.b); } else if (up === 'pony' && p.y < 36) { tail(24, 11, p.len, p); pts([[24, 11], [24, 12]], tie.b); }
    if (up === 'twin' && p.y < 30) [false, true].forEach((m) => { tail(24, 9, p.len, Object.assign({ m }, p)); const X = (x) => (m ? 31 - x : x); P(X(24), 9, tie.b); P(X(24), 10, tie.b); P(X(25), 9, tie.s); });
    if (up === 'bun' || up === 'pinup') { const big = p.r > 6 || up === 'pinup'; const o = up === 'pinup' ? 2 : 0; S({ px: (x, y, t) => c(x, y, t, 'up') }, 1, big ? [[13 + o, 18 + o], [12 + o, 19 + o], [12 + o, 19 + o], [12 + o, 19 + o]] : [[14, 17], [13, 18], [13, 18], [14, 17]]); U(14 + o, 2, 'l'); U(15 + o, 2, 'l'); U(17 + o, 3, 's'); U(18 + o, 3, 's'); if (p.messy) { U(11, 1); U(20, 1); U(16, 0); U(12, 0); U(20, 3, 's'); } if (p.spiky) [[12, 0], [10, 1], [15, 0], [18, 0], [21, 1]].forEach(([x, y]) => U(x, y)); if (p.braid) for (let x = 12; x <= 19; x++) U(x, 2 + (x % 2), x % 2 ? 'l' : 's'); if (p.band) R(tie.b, 13, 4, 6, 1); if (up === 'pinup') { line(12, 0, 23, 5, GOLD); pts([[11, 0], [12, 0]], '#E5505A'); } }
    if (up === 'buns' && p.y < 30) [9, 22].forEach((x) => { S({ px: (a, y, t) => c(a, y, t, 'up') }, p.r > 6 ? 1 : 2, [[x - 1, x + 1], [x - 2, x + 2], [x - 2, x + 2], [x - 2, x + 2], [x - 1, x + 1]]); U(x - 1, 3, 'l'); U(x + 1, 5, 's'); U(x + 2, 4, 's'); });
    if (up === 'buns' && p.y > 30) [6, 25].forEach((x) => { S({ px: (a, y, t) => c(a, y, t, 'up') }, 17, [[x - 1, x + 1], [x - 2, x + 2], [x - 2, x + 2], [x - 1, x + 1]]); U(x - 1, 18, 'l'); U(x + 1, 19, 's'); });
    if (up === 'lowbun') { S({ px: (a, y, t) => c(a, y, t, 'up') }, 16, p.r > 8 ? [[22, 25], [21, 27], [21, 27], [21, 27], [22, 26]] : [[23, 25], [22, 26], [22, 26], [22, 26], [23, 25]]); U(23, 17, 'l'); U(24, 17, 'l'); U(26, 18, 's'); U(25, 19, 's'); if (p.swirl) { U(24, 19, 's'); U(23, 18, 's'); } }
    if (up === 'beehive') { S({ px: (a, y, t) => c(a, y, t, 'up') }, 0, [[13, 18], [11, 20], [10, 21], [9, 22], [9, 22]]); R({ px: (a, y) => c(a, y, 's', 'up') }, 11, 2, 9, 1); U(12, 1, 'l'); U(13, 1, 'l'); }
    if (up === 'claw') { [[12, 1], [14, 0], [16, 1], [18, 0], [20, 1]].forEach(([x, y]) => { U(x, y); U(x, y + 1); U(x, y + 2); U(x + 1, y + 2, 's'); }); }
    if (up === 'twist') { S({ px: (a, y, t) => c(a, y, t, 'up') }, 5, [[22, 24], [23, 25], [23, 26], [23, 26], [23, 26], [23, 26], [23, 25], [23, 25], [23, 24]]); for (let y = 6; y < 13; y += 2) U(24, y, 's'); }
  }
  /* Bím tết và tóc buộc thấp: ngang mặt thì nằm hẳn ngoài gò má, qua vai mới vắt vào thân áo (sg = -1 bên trái, 1 bên phải) */
  const outside = (sg, y, n) => { const k = y < 22 ? 0 : y < 24 ? 1 : 2; return sg < 0 ? 8 - n + k : 24 - k; };
  function braid(sg, y0, n, C, tie, o = {}) { // bím 3 cột mắt xích so le như nét gốc
    const wide = o.fish || o.fat ? 4 : 3, X = (y) => outside(sg, y, wide);
    for (let i = 0; i < n; i++) {
      const y = y0 + i, x = X(y), cc = (dx, t) => (o.ribbon && i % 3 === 1 ? tie[t] : C(x + dx, y, 'up')[t]);
      const row = o.fish ? (i % 2 ? ['s', 'b', 'l', 's'] : ['b', 'l', 's', 'b']) : o.fat ? (i % 2 ? ['b', 's', 'b', 's'] : ['l', 'b', 's', 'b']) : i % 2 ? ['b', 's', 'b'] : ['l', 'b', 's'];
      row.forEach((t, k) => P(x + k, y, cc(k, t)));
      if (o.edge !== false && y > 21) { P(x - 1, y, '#2B1D1D'); P(x + row.length, y, '#2B1D1D'); }
    }
    const x = X(y0 + n); R(tie.b, x, y0 + n, 3, 1); P(x + 1, y0 + n + 1, C(x + 1, y0 + n + 1, 'up').s);
    if (o.edge !== false) pts([[x - 1, y0 + n], [x + 3, y0 + n], [x, y0 + n + 1], [x + 2, y0 + n + 1]], '#2B1D1D');
  }
  function hairFrontF(p, C, bangs, hat) {
    const c = (x, y, t, part) => C(x, y, part)[t], bf = BANG[bangs] || BANG['Wispy bangs'], free = !p.b || p.b === 'none', up = p.up, tie = p._tie;
    const CAP = p.b === 'afro' ? [[9, 22], [8, 23], [7, 24], [7, 24]] : [[11, 20], [9, 22], [8, 23], [8, 23]];
    const curlB = p.b === 'curl' || p.b === 'coil' || p.b === 'afro', pt = PART[bangs];
    if (!hat) CAP.forEach(([a, b], j) => { for (let x = a; x <= b; x++) P(x, 4 + j, c(x, 4 + j, 'b', 'cap')); });
    for (let x = 8; x <= 23; x++) for (let y = 8; y <= bf(x); y++) P(x, y, c(x, y, 'b', 'bang'));
    // bóng sáng, đường rẽ, sợi tối ở chân mái
    if (!hat) { [[11, 5], [12, 5], [13, 5], [14, 5], [10, 6], [11, 6], [12, 6]].forEach(([x, y]) => P(x, y, c(x, y, 'l', 'cap'))); if (p.gloss) [[16, 6], [17, 6], [18, 6], [13, 7]].forEach(([x, y]) => P(x, y, c(x, y, 'l', 'cap'))); if (pt) for (let y = 4; y < 8; y++) P(pt, y, c(pt, y, 's', 'cap')); }
    for (let x = 9; x <= 22; x++) { const y = bf(x); if (y >= 9 && mod(x, 3) === 0) P(x, y - 1, c(x, y - 1, 's', 'bang')); if (pt && y > 8 && ad(x) < 7 && bf(x + (x < pt ? 1 : -1)) < y) P(x, y, c(x, y, 's', 'bang')); }
    if (curlB && !hat) [[9, 5], [15, 4], [20, 5], [12, 7], [18, 7], [22, 7]].forEach(([x, y]) => { P(x, y, c(x, y, 's', 'cap')); P(x + 1, y, c(x + 1, y, 'l', 'cap')); });
    if (p.rows) for (let x = 10; x <= 21; x += 2) for (let y = 4; y < 9; y++) P(x, y, c(x, y, y % 2 ? 's' : 'b', 'cap'));
    // hai bên má
    const E = endOf(p.L || 47); let end = free ? (p.side ? 13 : p.gloss || p.crownbr ? 13 : 15) : p.b === 'mul' ? 17 : p.b === 'afro' ? 15 : p.L < 56 ? Math.min(E - 1, 20) : Math.min(24, E - 2);
    if (p.hime) end = 18;
    for (let y = 8; y <= end; y++) { const wv = !free && p.b === 'wave' && y > 13 && (y >> 2) % 2; P(8, y, c(8, y, 'b', 'lock')); P(23, y, c(23, y, 'b', 'lock')); if ((y > 11 && !p.crownbr && !/braid/.test(up || '')) || !free) { P(9, y, c(9, y, wv ? 'b' : 's', 'lock')); P(22, y, c(22, y, wv ? 'b' : 's', 'lock')); } if (p.hime || (p.b === 'butter' && y < 16)) { P(10, y, c(10, y, 's', 'lock')); P(9, y, c(9, y, 'b', 'lock')); P(21, y, c(21, y, 's', 'lock')); P(22, y, c(22, y, 'b', 'lock')); } }
    if (!free && end >= 22) { P(9, end, c(9, end, 'b', 'lock')); P(22, end, c(22, end, 'b', 'lock')); }
    if (p.tip === 'asym') for (let y = end; y < end + 3; y++) { P(8, y, c(8, y, 'b', 'lock')); P(9, y, c(9, y, 's', 'lock')); }
    // tết, buộc, nơ
    if (p.crownbr) [[7, 24], [8, 23]].forEach(([a, b], k) => { for (let y = 7 - k * 2; y < 17; y++) { P(a, y, c(a, y, (y + k) % 2 ? 'l' : 's', 'cap')); P(b, y, c(b, y, (y + k) % 2 ? 'l' : 's', 'cap')); } });
    if (up === 'band') {
      const arc = p.style === 'crown' ? [[8, 8], [9, 6], [10, 5], [11, 4], [12, 4], [13, 3], [14, 3], [15, 3]] : p.style === 'milk' ? [[7, 12], [7, 10], [8, 8], [8, 6], [9, 5], [10, 4], [11, 3], [12, 3], [13, 2], [14, 2], [15, 2]] : [[8, 9], [9, 9], [10, 8], [11, 8], [12, 8], [13, 8], [14, 8], [15, 8]];
      arc.forEach(([x, y], i) => { [x, 31 - x].forEach((X) => { P(X, y, c(X, y, i % 2 ? 'l' : 's', 'up')); P(X, y + 1, c(X, y + 1, i % 2 ? 's' : 'b', 'up')); }); });
      if (p.style === 'fall') [10, 13, 18, 21].forEach((x) => { P(x, 10, c(x, 10, 's', 'up')); });
    }
    if (up === 'tie') { both([[9, 8], [10, 7], [11, 6]], c(10, 7, 's', 'cap')); pts([[15, 4], [16, 4]], tie.b); }
    if (up === 'bow' && !hat) bowAt(16, 3, tie, true);
    if (up === 'claw') { R('#B98A58', 12, 3, 8, 1); pts([[12, 4], [14, 4], [17, 4], [19, 4]], '#8A6A40'); }
    // phần rủ trước vai
    if (up === 'braid1') braid(1, 16, 15, C, tie, { fat: p.fat });
    if (up === 'braidside') braid(-1, 16, 16, C, tie, { fish: p.fish });
    if (up === 'braid2') [-1, 1].forEach((sg) => braid(sg, 16, p.fat ? 15 : 14, C, tie, { ribbon: p.ribbon, fat: p.fat }));
    if (up === 'twin' && p.y >= 30) [false, true].forEach((m) => { const X = (x) => (m ? 31 - x : x), n = 13; for (let i = 0; i < n; i++) { const y = 17 + i, u = mod(i, 5), x0 = outside(-1, y, 3); if (p.bubble && u === 4) { P(X(x0 + 1), y, tie.b); continue; } const w2 = i > n - 2 ? 1 : i > n - 4 ? 2 : 3; for (let j = 0; j < w2; j++) { const x = X(x0 + j); P(x, y, c(x, y, j === 0 ? 'l' : j === 2 ? 's' : 'b', 'up')); } if (y > 21) P(X(x0 + w2), y, '#2B1D1D'); } for (let j = 5; j <= 7; j++) P(X(j), 17, tie.b); });
    if ((up === 'pony' && p.y >= 36) || up === 'sidepony') { const y0 = up === 'sidepony' ? 13 : 19, n = up === 'sidepony' ? 15 : 12; for (let i = 0; i < n; i++) { const y = y0 + i, x0 = up === 'sidepony' ? 23 : y < 22 ? 23 : 22, w2 = i > n - 2 ? 1 : i > n - 4 ? 2 : i === 0 ? 2 : 4 - (up === 'pony' ? 1 : 0); for (let j = 0; j < w2; j++) P(x0 + j, y, c(x0 + j, y, j === 0 ? 'l' : j === w2 - 1 ? 's' : 'b', 'up')); if (y > 22) P(x0 - 1, y, '#2B1D1D'); } R(tie.b, 23, y0, up === 'sidepony' ? 3 : 2, 1); }
  }

  /* ---------- TÓC NAM ---------- */
  function hairM(p, C, hat, layer, C1, Sk) {
    const c = (x, y, t, part) => C(x, y, part)[t];
    if (layer === 'back') {
      if (p.b === 'mul') { const E = p.long ? 25 : 23; for (let y = 16; y <= E; y++) for (let x = 9; x <= 22; x++) { if (y > E - 1 && mod(x, 3) === 0) continue; P(x, y, c(x, y, x === 9 || x === 22 ? 's' : 'b', 'back')); } if (p.long) both([[8, 20], [8, 21], [8, 22]], c(8, 20, 'b', 'back')); }
      if (p.b === 'nape') { for (let y = 16; y < 22; y++) for (let x = 9; x <= 22; x++) P(x, y, c(x, y, x < 11 || x > 20 ? 's' : 'b', 'back')); }
      if (p.b === 'strands') for (let y = 8; y < 24; y++) for (let x = 6; x <= 25; x++) if (mod(x, 3)) P(x, y, c(x, y, y % 2 ? 'b' : 's', 'back'));
      return;
    }
    const v = p.v || 0, f = p.f || 0, gt = p.g, bf = MB[gt] || MB.line, top = Math.max(0, 5 - Math.round(v * 0.55)), wide = p.wide ? 1 : 0;
    const shave = ramp(mix(C1.hex, Sk.b, 0.52));
    if (!hat) {
      if (f >= 3 || p.hawk) { const k = p.hawk ? 1 : 0; for (let y = 5; y < 8; y++) { const a = (y === 5 ? 11 : y === 6 ? 9 : 8) + k; for (let x = a; x <= 31 - a; x++) P(x, y, shave.b); } }
      for (let y = top; y < 8; y++) {
        let w = p.flat ? 7.5 : Math.min(7.5, 3.6 + (y - top) * 1.9 + (v > 4 ? 0.9 : 0)) + wide;
        if (p.hawk) w = p.hawk < 4 ? 2 + (y - top > 1 ? 0.6 : 0) : Math.min(6, 1.6 + (y - top) * 1.2);
        if (f >= 4 && !p.hawk) w = Math.min(w, 6.5);
        const o = gt === 'quiff' ? (y < 4 ? -1 : 0) : gt === 'comb' || gt === 'dandy' ? (y < 4 ? -1 : 0) : 0;
        for (let x = Math.ceil(15.5 - w + o); x <= Math.floor(15.5 + w + o); x++) {
          let t = 'b';
          if (p.stub) t = mod(x + y, 2) ? 'b' : hash(x, y) < 0.4 ? 'l' : 's';
          else if (p.coil) t = ['b', y % 2 ? 'b' : 'l', 'b', 's'][mod(x + y * 2, 4)];
          else if (p.curl || p.wave) t = mod(x + (y % 2) * 2, 5) === 0 ? 's' : mod(x + (y % 2) * 2, 5) === 2 && y < 6 ? 'l' : 'b';
          else if (p.tw) t = mod(x, 2) ? 'b' : 's'; else if (p.rows || p.br || p.dread) t = mod(x, 2) === 0 ? (y % 2 ? 's' : 'b') : 'b';
          else if (y - top === 1 && x > 10 && x < 15) t = 'l'; else if ((gt === 'pomp' || gt === 'slick' || gt === 'quiff') && mod(x, 4) === 1 && y > top + 1) t = 's';
          P(x, y, c(x, y, t, 'cap'));
        }
      }
      if (p.spike) [9, 12, 15, 18, 21].forEach((x) => { P(x, top - 1 + (x === 9 || x === 21 ? 1 : 0), c(x, 4, 'b', 'cap')); P(x + 1, top, c(x + 1, 4, 'b', 'cap')); P(x, top - 2, c(x, 4, 'b', 'cap')); P(x, top + 1, c(x, 4, 's', 'cap')); });
      if (p.messy && v > 2) [[10, 3], [13, 2], [14, 2], [18, 2], [21, 3], [23, 5]].forEach(([x, y]) => P(x, Math.min(y, Math.max(1, top)), c(x, y, 'b', 'cap')));
      if (p.curl || p.coil) [[8, 4], [23, 4], [7, 6], [24, 6], [11, top], [16, top], [20, top]].forEach(([x, y]) => { if (f < 3 || y < 6) P(x, y, c(x, y, 'b', 'cap')); });
      const pt = { side: 18, comma: 18, curtain: 15, dandy: 17, leaf: 17, guile: 17, as: 15, comb: 21 }[gt]; if (pt) for (let y = Math.max(top + 1, 4); y < 8; y++) P(pt, y, p.cut ? shave.l : c(pt, y, 's', 'cap'));
      if (p.gap) for (let x = 9; x < 23; x++) P(x, 8, shave.b);
    }
    if (!p.hawk) for (let x = 8; x <= 23; x++) for (let y = 8; y <= bf(x); y++) { if (f >= 3 && (x === 8 || x === 23)) continue; const last = y === bf(x); P(x, y, c(x, y, p.stub ? (mod(x + y, 2) ? 'b' : 's') : last && mod(x, 3) === 0 && y > 8 ? 's' : p.curl && mod(x, 5) === 1 ? 'l' : 'b', 'bang')); }
    // mai tóc hai bên: fade đổi dần sang màu da
    const low = gt === 'bowl' ? 13 : gt === 'curtain' || gt === 'leaf' ? 14 : p.wide && f < 2 ? 14 : 13;
    for (let y = 8; y <= low; y++) { const k = f ? y - (11 - f) - (p.drop ? 1 : 0) : -9; const col = (x) => (k < 0 ? c(x, y, f && k === -1 ? 's' : 'b', 'cap') : f === 5 && k > 1 ? null : k > 3 ? null : shave[k < 1 ? 's' : 'b']); if (p.temple && y > 9 && y < 12) continue; if (p.burst && y > 11) continue; P(8, y, col(8)); P(23, y, col(23)); if ((gt === 'curtain' || gt === 'leaf') && y > 10) { P(9, y, c(9, y, 's', 'lock')); P(22, y, c(22, y, 's', 'lock')); } }
    if (p.wide && f < 2) both([[7, 7], [7, 8], [7, 9], [7, 10], [7, 11]], c(7, 8, 'b', 'cap'));
    if (p.b === 'mul') both([[8, 14], [8, 15], [8, 16]], c(8, 14, 'b', 'lock'));
    if (p.br) { [9, 12, 19, 22].forEach((x) => { for (let y = 8; y < (x === 9 || x === 22 ? 17 : 12); y++) P(x, y, c(x, y, y % 2 ? 'b' : 's', 'lock')); }); }
    if (p.dread) [8, 10, 12, 14, 17, 19, 21, 23].forEach((x) => { for (let y = 8; y < 11 + (ad(x) > 6 ? 2 : 0); y++) P(x, y, c(x, y, y % 2 ? 'b' : 's', 'bang')); });
  }

  /* ---------- ĐỌC BỘ ĐỒ ---------- */
  const st1 = (v) => L.parse(v.replace(/_(?=[A-Za-z]\w?=)/g, ' ').replace(/_(nowaist|mini|sash|cape|men)(?=[ _]|$)/g, ' $1'));
  const part = (p, o = {}) => ({ p, K: cloth(p, color(o.c || un(p.c) || 'Pure white'), o.c2 ? color(o.c2) : p.c2 ? color(un(p.c2)) : null, o.pt || '') });
  const outfitCache = new Map();
  LS.outfit = function (look, male) {
    const key = (male ? 'm' : 'f') + JSON.stringify([look.set, look.top, look.topC, look.topC2, look.topP, look.jacket, look.jacC, look.jacC2, look.jacP, look.bottom, look.botC, look.botC2, look.botP, look.shoes, look.shoesC, look.acc]);
    let o = outfitCache.get(key); if (!o) { if (outfitCache.size > 300) outfitCache.clear(); o = outfit(look, male); outfitCache.set(key, o); } return o;
  };
  function outfit(look, male) {
    const cat = L.cats(male ? 'Nam' : 'Nữ'), o = { acc: [], extra: [] }, S0 = look.set;
    const shoe = (id, c) => { const it = L.get('shoes', id); if (it) o.shoes = part(it.p, { c }); };
    const addAcc = (name) => { const n = un(name), it = L.get('acc', n); if (it) o.acc.push({ p: it.p, C: color(un(it.p.c)), id: n }); else o.extra.push(name); };
    if (S0 && (S0.k === 'stage' || S0.k === 'train')) {
      const it = L.get(S0.k, S0.id); if (!it) return outfit(Object.assign({}, look, { set: null }), male);
      const q = {}; it.spec.split(' ').forEach((t) => { const i = t.indexOf('='); if (i > 0) q[t.slice(0, i)] = t.slice(i + 1); });
      const hb = male && q.M === 'hb';
      if (q.k && (!male || hb)) { const p = st1('k=' + q.k); if (male) p.men = 1; o.one = part(p); } else {
        o.top = part(st1((male && q.TM) || q.T)); if (q.J) o.jacket = part(st1(q.J));
        if (male) { const [id, c] = q.M.split(','), b = L.get('bottomM', un(id)) || L.get('bottomF', un(id)); o.bottom = part(/jeans/i.test(id) ? b.p : Object.assign({}, b.p, { pt: '' }), { c: un(c) }); } else if (q.B !== 'dress') { const [, id, pt, c, c2] = q.B.split(','), b = L.get('bottomF', un(id)); o.bottom = part(Object.assign({}, b.p, { pt: pt || '' }), { c: un(c), c2: c2 ? un(c2) : '' }); }
      }
      const s = (male && q.SM) || q.S; if (s) shoe(un(s));
      ((male && q.AM) || q.A || '').split(',').filter((x) => x && !(male && /Ribbon_bow|Tiara|Opera_gloves|Hoop|flowercrown/.test(x))).forEach(addAcc);
      if (q.P) o.extra.push(q.P); if (q.L && !male) o.extra.push(q.L); if (q.W) o.wings = q.W; if (q.CAPE) o.cape = [color('Jet black'), color(un(q.CAPE))];
    } else if (S0) {
      const it = L.get(S0.k === 'formal' ? cat.formal : cat.trad, S0.id); if (!it) return outfit(Object.assign({}, look, { set: null }), male);
      o.one = part(it.p, S0); (it.p.a || '').split(',').filter(Boolean).forEach(addAcc);
    } else {
      const t = L.get(cat.top, look.top) || L.get(cat.top, male ? 'Crew neck T-shirt' : 'T-shirt'); o.top = part(t.p, { c: look.topC, c2: look.topC2, pt: look.topP });
      const b = L.get(cat.bottom, look.bottom) || L.get(cat.bottom, 'Straight-leg jeans'), q = part(b.p, { c: look.botC, c2: look.botC2, pt: look.botP });
      if (/^(dress|jump|romp)$/.test(b.p.k)) { o.one = q; o.top = null; } else o.bottom = q;
      const j = look.jacket && L.get(cat.jacket, look.jacket); if (j) o.jacket = part(j.p, { c: look.jacC, c2: look.jacC2, pt: look.jacP });
    }
    if (o.one && o.one.p.k === 'suit') {
      const p = o.one.p, C1 = o.one.K.C1, C2 = p.c2 || (S0 && S0.c2) ? o.one.K.C2 : null, own = S0 && S0.c, j = st1(p.j); j.sl = p.sl || 'long'; j.nk = j.nk || 'lapel'; j.pt = p.pt || '';
      o.jacket = { p: j, K: cloth(j, C1, C2, S0 && S0.pt) }; o.top = part(st1('sl=long_nk=shirt_c=Pure_white')); if (!male) o.top = part(st1('sl=0_nk=v_c=Pure_white'));
      if (p.stole) o.stole = color(un(p.stole)); if (p.vest) o.vest = own ? C1 : color(un(p.vest)); if (p.sash) o.sash = o.one.K.C2; if (p.cape) o.cape = [C1, o.one.K.C2];
      o.bottom = { p: { k: 'pants', P: p.P || '6,5.5,5.5', d: { crease: 1 } }, K: cloth({ d: {} }, p.pc && !own ? color(un(p.pc)) : C1, C2, p.pt2 ? un(p.pt2) : p.pt === 'Pinstripe' && !p.pc ? 'Pinstripe' : 'Solid color') };
      if (/^bow/.test(p.n)) o.neck = ['bow', color(p.n === 'bowW' ? 'Pure white' : 'Jet black')]; else if (p.n === 'tie' || p.n === 'ascot') o.neck = [p.n, color(un(p.nc))];
      o.one = null; o.suit = 1; o.shoes = part(L.get('shoes', male ? 'Oxford shoes' : 'Stiletto heels').p, { c: male ? 'Jet black' : 'Metallic silver' });
    }
    if (o.one && o.one.p.k === 'kilt') { const p = o.one.p, j = st1('ln=waist_d=btn1_sl=long_nk=lapel'); o.jacket = { p: j, K: cloth(j, o.one.K.C1, null, '') }; o.top = part(st1('sl=long_nk=shirt_c=Pure_white')); o.bottom = part({ k: 'skirt', L: 93, F: 13, d: { pleat: 1 } }, { c: un(p.pc), c2: un(p.c2), pt: 'Tartan' }); o.neck = ['tie', color(un(p.nc))]; o.socks = 1; o.sporran = 1; o.one = null; }
    if (o.one && o.one.p.cape) o.cape = [o.one.K.C1, o.one.K.C2];
    if (!o.shoes) { const it = S0 ? L.get('shoes', !male && (S0.k === 'formal' || o.one.p.L > 100) ? 'Stiletto heels' : 'Loafers') : L.get('shoes', look.shoes) || L.get('shoes', 'Low-top sneakers'); o.shoes = part(it.p, { c: S0 ? (S0.k === 'trad' ? (male ? 'Jet black' : 'Ivory') : 'Metallic silver') : look.shoesC }); }
    (look.acc || []).forEach((a) => { const it = L.get('acc', a.id || a); if (it) { o.acc = o.acc.filter((x) => x.p.z !== it.p.z || (it.p.z === 'wrist' && x.p.k !== it.p.k)); o.acc.push({ p: it.p, C: color(a.c || un(it.p.c)), id: it.id }); } });
    return o;
  }

  /* ---------- TƯ THẾ ----------
     tay: danh sách điểm (góc trên-trái khối 2×2) từ vai xuống bàn tay; h = dáng tay, o = đè lên đầu, f = trước thân */
  const AL = [[8, 25], [8, 32]], AR = [[22, 25], [22, 32]];
  const m2 = (a) => a.map(([x, y]) => [30 - x, y]);
  const POSE = {
    'Front standing pose': {},
    'Three-quarter standing pose': { turn: 1, l: [[9, 25], [9, 32]], r: [[22, 25], [23, 32]], legs: [[0, 0], [1, 0]] },
    'Hands on hips': { l: [[8, 25], [5, 28], [8, 32]], r: [[22, 25], [25, 28], [22, 32]] },
    'One hand on hip': { r: [[22, 25], [25, 28], [22, 32]], legs: [[0, 0], [1, 0]] },
    'Arms crossed': { l: [[8, 25], [8, 29], [17, 29]], r: [[22, 25], [22, 31], [13, 31]], f: 1 },
    'Hands in pockets': { l: [[8, 25], [7, 29], [9, 32]], r: [[22, 25], [23, 29], [21, 32]], h: 'hide' },
    'Peace sign near face': { r: [[22, 25], [24, 28], [25, 21]], hr: 'v', or: 1 },
    'Double peace sign': { l: [[8, 25], [6, 28], [5, 21]], r: [[22, 25], [24, 28], [25, 21]], hl: 'v', hr: 'v', ol: 1, or: 1 },
    'Finger heart': { r: [[22, 25], [23, 29], [24, 23]], hr: 'fh', or: 1 },
    'Hand heart': { l: [[8, 25], [9, 30], [12, 28]], r: [[22, 25], [21, 30], [18, 28]], f: 1, mid: 'heart' },
    'Cheek heart': { l: [[8, 25], [5, 25], [7, 19]], r: [[22, 25], [25, 25], [23, 19]], ol: 1, or: 1, mid: 'cheek' },
    'Hand resting on chin': { l: [[8, 25], [8, 30], [18, 30]], r: [[22, 25], [21, 29], [18, 21]], f: 1, or: 1 },
    'Touching hair gently': { r: [[22, 25], [26, 21], [23, 11]], or: 1, tilt: 1 },
    'Waving hello': { r: [[22, 25], [25, 23], [27, 16]], hr: 'open', or: 1 },
    'Pointing at camera': { r: [[22, 25], [22, 29], [19, 27]], hr: 'point', f: 1 },
    'Looking over shoulder': { back: 1, side: 1, r: [[22, 25], [25, 28], [22, 32]] },
    'Tilting head cutely': { tilt: 2, l: [[8, 25], [8, 29], [13, 31]], r: [[22, 25], [22, 29], [17, 31]], f: 1 },
    'Dynamic walking pose': { turn: 1, l: [[8, 25], [8, 28], [11, 31]], r: [[22, 25], [24, 28], [25, 31]], legs: [[-1, 0], [2, -1]] },
    'Mid-jump energetic pose': { dy: -4, l: [[8, 25], [5, 20], [4, 13]], r: [[22, 25], [25, 20], [26, 13]], hl: 'open', hr: 'open', ol: 1, or: 1, legs: [[-2, -2], [2, -1]] },
    'Dancing pose': { tilt: -1, l: [[8, 25], [5, 26], [2, 23]], r: [[22, 25], [25, 20], [24, 10]], hl: 'open', hr: 'open', or: 1, legs: [[0, 0], [2, -1]] },
    'Holding microphone': { r: [[22, 25], [22, 29], [18, 23]], hr: 'mic', or: 1, f: 1 },
    'Singing passionately': { tilt: -1, l: [[8, 25], [5, 25], [2, 20]], hl: 'open', r: [[22, 25], [22, 28], [18, 23]], hr: 'mic', or: 1, legs: [[-1, 0], [1, 0]], expr: 'sing' },
    'Leaning against wall': { lean: 1, l: [[8, 25], [8, 29], [17, 29]], r: [[22, 25], [22, 31], [13, 31]], f: 1, legs: [[1, 0], [-3, 0]] },
    'Sitting on chair': { dy: 4, sit: 'chair', l: [[8, 25], [8, 29], [10, 32]], r: [[22, 25], [22, 29], [20, 32]], f: 1 },
    'Sitting cross-legged': { dy: 7, sit: 'floor', l: [[8, 25], [7, 29], [8, 32]], r: [[22, 25], [23, 29], [22, 32]], f: 1 },
    'Crouching streetwear pose': { dy: 5, sit: 'squat', l: [[8, 25], [7, 29], [11, 31]], r: [[22, 25], [23, 29], [19, 31]], f: 1 },
    'Reaching hand toward camera': { r: [[22, 25], [22, 28], [20, 26]], hr: 'big', f: 1, tilt: 1 },
    'Back-to-camera glance': { back: 1, side: -1 },
    lounge: { dy: 7, sit: 'side', l: [[8, 25], [6, 29], [5, 32]], r: [[22, 25], [22, 29], [18, 31]], f: 1 },
    runway: { l: [[8, 25], [8, 29], [9, 32]], r: [[22, 25], [23, 29], [23, 32]], legs: [[2, 0], [-1, -1]] },
    armswide: { l: [[8, 25], [5, 24], [2, 19]], r: [[22, 25], [25, 24], [28, 19]], hl: 'open', hr: 'open', legs: [[-1, 0], [1, 0]] },
  };
  LS.POSE = POSE;
  const pathOf = (q) => { const out = []; for (let i = 1; i < q.length; i++) { const [x0, y0] = q[i - 1], [x1, y1] = q[i], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let k = i === 1 ? 0 : 1; k <= n; k++) out.push([Math.round(x0 + ((x1 - x0) * k) / n), Math.round(y0 + ((y1 - y0) * k) / n)]); } return out; };

  function drawArm(q, right, Sk, fit, hand, front, gl) {
    const path = pathOf(q), n = path.length, raised = q[q.length - 1][1] < 24;
    const st = ([x, y], K, t0, w = 2) => { for (let j = 0; j < 2; j++) for (let i = 0; i < w; i++) { const X = right ? x + i : x + 1 - i; P(X, y + j, K.px ? K.px(X, y + j, right && i === w - 1 ? 's' : t0 || 'b') : right && i === 1 ? Sk.s : Sk.b); } };
    // viền tách tay khỏi thân khi tay đặt trước người
    if (front || raised) path.forEach(([x, y]) => { for (let j = -1; j < 3; j++) for (let i = -1; i < 3; i++) { if ((j === -1 || j === 2) && (i === -1 || i === 2)) continue; const X = x + i, Y = y + j; if (has(X, Y) && !(Y < 27 && ((X > 9 && X < 22) || raised === false))) P(X, Y, '#2B1D1D'); } });
    path.forEach((a) => st(a, Sk));
    const E = path[n - 1];
    fit.sl.forEach(({ p, K, over }) => {
      const len = { 0: 0, cap: 2, short: 3, elbow: 4, tq: 6, long: n > 8 ? n - 2 : 7 }[p.sl === undefined ? 0 : p.sl]; if (!len) return;
      const sv = p.sv, d = p.d, C2 = K.C2, m = Math.min(n - 1, Math.round((len * n) / 8 - 0.4));
      const w0 = p.ft === 'over' || sv === 'puff' || over === 2 ? 3 : 2;
      for (let i = 0; i < m; i++) { if (sv === 'cold' && i > 0 && i < 3) continue; let w = w0; if ((sv === 'bell' || sv === 'wide') && i > m * 0.5) w = 3; if (sv === 'bell' && i > m - 2) w = 4; if (sv === 'lan') w = i === m - 1 ? 2 : i > 1 ? 4 : 3; if (sv === 'wide' && i > m * 0.6) w = 5; if (sv === 'bat') w = i < 3 ? 4 : 2; st(path[i], d.raglan ? { px: (x, y, t) => C2.at(x, y)[t] } : K, i === 0 && !over ? 'l' : 'b', w); }
      const e = path[Math.max(0, m - 1)], cuff = (c, k = 1) => { for (let i = 0; i < 2; i++) for (let j = 0; j < k; j++) P(right ? e[0] + i : e[0] + 1 - i, e[1] + 1 - j, c); };
      if (sv === 'furi' || sv === 'wide') { const yb = Math.min(41, Math.max(e[1], q[0][1]) + (sv === 'furi' ? 9 : 5)); for (let y = e[1]; y <= yb; y++) for (let i = 0; i < (sv === 'furi' ? 4 : 5); i++) { const X = right ? e[0] + i : e[0] + 1 - i; P(X, y, K.px(X, y, y === yb || i === 3 + (sv === 'wide') ? 's' : 'b')); } }
      if (d.cuff || (p.sl === 'long' && /hood|crew|turtle|mock|rib/.test(p.nk))) cuff(d.trim ? C2.r.b : K.s);
      if (d.ringer || (d.trim && p.sl === 'short')) cuff(C2.r.b);
      if (d.satlap || (over && /lapel|shawl|peak/.test(p.nk) && p.sl === 'long' && !d.belt)) { const z = path[Math.min(n - 1, m)]; P(right ? z[0] : z[0] + 1, z[1] + 1, '#FFFFFF'); P(right ? z[0] + 1 : z[0], z[1] + 1, '#FFFFFF'); }
      if (d.stripe || d.racing || d.neon) for (let i = 0; i < m; i++) P(right ? path[i][0] + 1 : path[i][0], path[i][1], C2.r.b);
      if (d.epaug) { const a = path[0]; R(GOLD, right ? 21 : 7, a[1] - 1 + 1, 4, 1); pts(right ? [[22, a[1] + 1], [24, a[1] + 1]] : [[7, a[1] + 1], [9, a[1] + 1]], GOLD_S); }
      if (d.epau && !d.epaug) P(right ? 22 : 9, path[0][1], K.l);
      if (d.patch && right) P(path[2][0], path[2][1], '#FFE28A');
      if (d.armor) R(C2.r.l, right ? 22 : 7, path[0][1], 3, 2);
      if (d.feathershoulder) pts(right ? [[24, 25], [25, 24], [24, 27], [23, 24]] : [[7, 25], [6, 24], [7, 27], [8, 24]], K.b);
    });
    if (gl) { const k = gl.p.k === 'opera' ? Math.floor(n * 0.45) : n - 2; for (let i = k; i < n; i++) st(path[i], solid(gl.C)); }
    const [hx0, hy] = E, s = right ? 1 : -1, hc = gl ? gl.C.r.b : Sk.b;
    if (hand === 'hide') { const [X, Y] = E; P(X, Y + 1, null); fit.sl.length && R(fit.bot || Sk.b, X, Y, 2, 2); }
    if (hand === 'v') { pts([[hx0 - (right ? 0 : 1), hy - 1], [hx0 + (right ? 2 : 1), hy - 1], [hx0 - (right ? 0 : 1), hy - 2], [hx0 + (right ? 2 : 1), hy - 2]], hc); }
    if (hand === 'open') { pts([[hx0 - 1, hy], [hx0 + 2, hy], [hx0, hy - 1], [hx0 + 1, hy - 1], [hx0 - 1, hy - 1], [hx0 + 2, hy - 1]], hc); }
    if (hand === 'fh') { pts([[hx0, hy - 1], [hx0 + 1, hy - 1]], hc); pts([[hx0 - 1, hy - 5], [hx0 + 1, hy - 5], [hx0 - 1, hy - 4], [hx0, hy - 4], [hx0 + 1, hy - 4], [hx0, hy - 3]], '#F2557F'); }
    if (hand === 'point') { R(hc, hx0 - 1, hy - 1, 4, 4); pts([[hx0 + 2, hy + 1], [hx0 + 2, hy + 2], [hx0, hy + 2]], Sk.s); R('#FFF1E6', hx0, hy, 2, 2); }
    if (hand === 'big') { R(hc, hx0 - 2, hy - 1, 6, 5); [-2, 0, 2].forEach((i) => R(hc, hx0 + i, hy - 3, 1, 2)); P(hx0 + 3, hy - 2, hc); R(hc, hx0 - 3, hy + 1, 1, 2); pts([[hx0 + 3, hy + 2], [hx0 + 3, hy + 3], [hx0 + 1, hy + 1], [hx0 - 1, hy + 1]], Sk.s); }
    if (hand === 'mic') { R('#35313B', hx0 - 1, hy - 1, 1, 4); R('#8C869A', hx0 - 2, hy - 3, 3, 2); P(hx0 - 2, hy - 3, '#E8E4EE'); }
    void s;
  }

  /* ---------- CHÂN, GIÀY ---------- */
  function shoesDraw(p, K, dx, dy, Sk, right) {
    const X = (right ? 17 : 10) + dx, y = 42 + dy, k = p.k, W1 = '#FFFFFF', lx = (right ? 17 : 12) + dx;
    const base = () => { R(K, X, y, 5, 2); R(K, X + 1, y, 2, 1, 'l'); R(K, X, y + 1, 5, 1, 's'); };
    const legR = (n) => { R(K, lx - (n > 5 ? 0 : right ? 0 : 1), y - n, 4 - (n > 5 ? 1 : 0), n); for (let i = 1; i <= n; i++) P(lx + 2, y - i, K.s); P(lx, y - n, K.l); };
    const skinFoot = () => { R(Sk.b, X + 1, y, 4, 2); };
    if (k === 'snk') { if (p.sh) legR(p.sh > 4 ? 2 : 1); base(); R(p.run ? '#FFB23F' : W1, X - (p.sole > 2 ? (right ? 0 : 1) : 0), y + 1, 5 + (p.sole > 2 ? 1 : 0), 1); if (p.sole > 2) R(K.s, X, y, 5, 1), R(K, X + 1, y - 1, 3, 1); if (p.canvas) P(right ? X + 4 : X, y, W1); P(X + 2, y, W1); if (p.wide) R(W1, X + 1, y, 3, 1); if (p.run) P(X + 3, y, '#FFFFFF'); }
    if (k === 'slip') { base(); if (p.chk) [0, 2, 4].forEach((i) => P(X + i, y, W1)); if (p.boat) P(X + 2, y, W1); R(p.rope ? '#D9B77E' : W1, X, y + 1, 5, 1); }
    if (k === 'dress') { base(); if (p.lace) P(X + 2, y, p.dots ? K.l : K.s); if (p.strap) R(K.l, X + 1, y, 3, 1); if (p.monk) P(right ? X + 3 : X + 1, y, GOLD); if (p.dots) { P(X + 1, y + 1, K.l); P(X + 3, y + 1, K.l); } if (p.open) P(X + 3, y, K.s); R('#2A2028', X, y + 1, 5, 1); if (p.dots) P(X + 2, y + 1, K.b); }
    if (k === 'flat') { skinFoot(); R(K, X, y + 1, 5, 1); P(X + (right ? 4 : 0), y, K.b); P(X + (right ? 0 : 4), y, K.b); if (p.bow) P(X + 2, y + 1, K.l); if (p.mj) { R(K.b, X + 1, y, 3, 1); P(X + 2, y, GOLD); } }
    if (k === 'mule') { skinFoot(); R(K, X, y + 1, 5, 1); R(K, right ? X + 2 : X, y, 3, 1); }
    if (k === 'boot') { legR(p.sh > 24 ? 8 : p.sh > 14 ? 6 : p.sh > 10 ? 4 : 3); base(); if (p.lace) for (let i = 1; i < 5; i++) P(lx + 1, y - i + (i % 2 ? 0 : 0), i % 2 ? '#D8D2DE' : K.b); if (p.elastic) P(lx, y - 1, K.l); if (p.heel) P(right ? X : X + 4, y + 1, '#1F1A22'); }
    if (k === 'heel') { R(Sk.b, X + 1, y - 1, 3, 1); R(K, X + (right ? 1 : 0), y, 4, 1); P(X + (right ? 4 : 0), y + 1, K.b); P(X + (right ? 3 : 1), y + 1, K.b); P(X + (right ? 1 : 3), y + 1, K.s); if (p.block || p.wedge) P(X + (right ? 2 : 2), y + 1, p.wedge ? K.b : null); if (p.wedge || p.plat) R(K.s, X, y + 1, 5, 1); if (p.plat) R(K.l, X + 1, y, 2, 1); if (p.heel < 3) P(X + 2, y, Sk.b); }
    if (k === 'sandal') { skinFoot(); R(K.b, X + 1, y, 3, 1); if (p.cage) pts([[X + 2, y - 1], [X + 2, y]], K.s); if (p.straps) { P(X + 2, y, Sk.b); R(K.b, lx, y - 1, 3, 1); } R(p.cage ? '#8A5A36' : K.s, X, y + 1, 5, 1); }
    if (k === 'slide') { skinFoot(); R(K.b, X + 1, y, 3, 1); P(X + 2, y, K.l); R(K.s, X, y + 1, 5, 1); }
    if (k === 'flip') { skinFoot(); pts([[X + 1, y], [X + 3, y]], K.b); P(X + 2, y, Sk.b); R(K.s, X, y + 1, 5, 1); }
    if (k === 'clog') { skinFoot(); R(K, right ? X + 1 : X, y, 4, 1); P(X + 2, y, GOLD); R('#8A5A36', X, y + 1, 5, 1); }
  }

  const spanShade = (K, y0, spans, fold) => { S(K, y0, spans); spans.forEach(([a, b], j) => { const y = y0 + j; P(b, y, K.px(b, y, 's')); if (fold && j > 0) { const w = b - a; fold.forEach((t, i) => { const x = Math.round(a + w * t); P(x, y, K.px(x, y, i === 0 && j < spans.length * 0.6 ? 'l' : 's')); }); } }); };
  /* Chân váy / phần váy của đầm */
  function skirt(p, K, o = {}) {
    const d = p.d, s = p.s, y0 = o.y0 || 32, E = o.end || Math.max(35, Math.min(43, Math.round(36 + (p.L - 84) * 0.25))), n = E - y0 + 1;
    const F = 5.5 + Math.max(0, p.F - 9) * 0.34, spans = [];
    for (let j = 0; j < n; j++) {
      const t = n > 1 ? j / (n - 1) : 1; let h = 5.5;
      if (s === 'pencil') h = j === 0 ? 5.5 : 6; else if (s === 'mer' || s === 'trum') { const k = s === 'mer' ? 0.62 : 0.45; h = t < k ? 5.6 : 5.5 + ((t - k) / (1 - k)) * (F - 5); } else if (s === 'ball') h = t < 0.75 ? 5.5 + Math.min(1, t * 2) * (F - 4.8) : F - 1.6; else if (s === 'tulip') h = 5.6 + Math.sin(Math.min(1, t * 1.3) * 2.4) * 1.8; else h = 5.5 + (F - 5.5) * (F > 9 ? Math.pow(t, 0.62) : Math.min(1, t * 1.5));
      if (y0 < 32 && y0 + j < 33) h = Math.max(5.2, Math.min(h, 6 + j * 0.8)); h = Math.round(h * 2) / 2;
      spans.push([Math.ceil(15.5 - h), Math.floor(15.5 + h)]);
    }
    const wide = F > 7.6;
    const fold = d.pleat || d.accor ? null : p.L > 96 && wide ? [0.22, 0.44, 0.66, 0.86] : d.box ? [0.3, 0.7] : wide || d.drape || s === 'wavy' ? [0.2, 0.5, 0.8] : null;
    spanShade(K, y0, spans, fold);
    const at = (j) => spans[Math.max(0, Math.min(n - 1, j))];
    const cutPx = (x, y) => { if (has(x, y)) g[y][x] = null; };
    if (d.pleat || d.accor) spans.forEach(([a, b], j) => { if (j) for (let x = a + 1; x < b; x++) if (mod(x, d.accor ? 2 : 3) === 0) P(x, y0 + j, K.px(x, y0 + j, 's')); });
    if (s === 'asym') for (let j = n - 4; j < n; j++) for (let x = at(j)[0]; x <= at(j)[1]; x++) if (x < at(j)[0] + (j - (n - 4)) * 4) cutPx(x, y0 + j);
    if (s === 'hilo' || (d.slit && !o.back)) for (let j = Math.floor(n * 0.45); j < n; j++) { const q = j - Math.floor(n * 0.45), w = s === 'hilo' ? 1 + q * 0.8 : 1 + q * 0.3, c0 = s === 'hilo' ? 15.5 : 18.5; for (let x = Math.ceil(c0 - w); x <= c0 + w; x++) { const y = y0 + j; if (y > 41) continue; const leg = (x >= 12 && x <= 14) || (x >= 17 && x <= 19); P(x, y, leg ? (x === 14 || x === 19 ? o.Sk.s : o.Sk.b) : s === 'hilo' ? K.s : '#2B1D1D'); } }
    if (s === 'tulip') cutPx(15, E), cutPx(16, E);
    const yE = E, [a, b] = at(n - 1);
    if (d.tier || d.layered) for (let j = 2; j < n; j += n > 8 ? 3 : 2) for (let x = at(j)[0]; x <= at(j)[1]; x++) P(x, y0 + j, K.px(x, y0 + j, x % 2 ? 's' : 'l'));
    if (d.ruf) for (let k = 0; k < 2; k++) for (let x = a; x <= b; x++) if (yE - k * 2 > y0) P(x, yE - k * 2, K.px(x, yE, x % 2 ? 'l' : 's'));
    if (d.tulle) spans.forEach(([p0, p1], j) => { if (j > 1) for (let x = p0; x <= p1; x++) if (hash(x, j) < 0.16) P(x, y0 + j, K.l); });
    if (d.tulle || F > 10) for (let x = a; x <= b; x++) P(x, yE, x % 2 ? K.l : K.s);
    else if (!d.slit && s !== 'hilo' && s !== 'asym' && !d.ruf) for (let x = a; x <= b; x++) P(x, yE, K.px(x, yE, 's'));
    if (d.hemline) for (let x = a; x <= b; x++) P(x, yE, K.C2.r.b);
    if (d.lacehem) for (let x = a; x <= b; x++) P(x, yE, x % 2 ? '#FFFFFF' : K.b);
    if (d.fray) for (let x = a; x <= b; x += 2) P(x, yE, '#EAF3FB');
    if (d.wrap || d.bias) line(17, y0 + 1, 14, yE, K.s);
    if (d.stitch) { P(15, y0 + 1, '#F2C98A'); both([[10, y0 + 2], [11, y0 + 2]], '#F2C98A'); }
    if (d.btn) for (let y = y0 + 2; y < yE; y += 2) P(16, y, '#F2C98A');
    if (d.cargo) both([[9, y0 + 3], [10, y0 + 3], [9, y0 + 4], [10, y0 + 4]], K.s);
    if (d.fringe) spans.forEach(([p0, p1], j) => { for (let x = p0; x <= p1; x++) P(x, y0 + j, j % 3 === 0 ? K.C2.r.l : x % 2 ? K.C2.r.b : K.b); });
    if (d.feather) spans.forEach(([p0, p1], j) => { for (let x = p0; x <= p1; x++) if (mod(x + j, 3) === 0) P(x, y0 + j, K.l); });
    if (d.panel && !o.back) for (let j = 0; j < n; j++) { const w = 1 + Math.round((j / n) * 3); R(K.C2.r.b, 16 - w, y0 + j, w * 2, 1); if (j % 3 === 2) R(K.C2.r.s, 16 - w, y0 + j, w * 2, 1); }
    if (d.under) both([[11, yE + 1], [12, yE + 1], [13, yE + 1]], K.s);
    if (!o.dress) { R(d.belt ? '#CFCBD6' : K.s, 10, y0, 12, 1); R(K, 10, y0 + 1, 3, 1, 'l'); }
    if (d.tie && !o.back) bowAt(11, y0 + 1, K);
    if (d.sash) { R(K.C2.r.b, 10, y0 - 1, 12, 1); if (!o.back) bowAt(17, y0 - 1, K.C2); }
    if (d.belt && o.dress) { R('#8A5A36', 10, y0 - 1, 12, 1); P(15, y0 - 1, GOLD); P(16, y0 - 1, GOLD); }
    return spans;
  }

  function pants(p, K, legs, Sk) {
    const d = p.d, short = /^(shorts|romp|overs)$/.test(p.k), P0 = String(p.P).split(',').map(Number), hi = p.hi || /^(jump|romp|over|overs)$/.test(p.k);
    const end = short ? Math.max(35, Math.min(39, Math.round(36 + (p.L - 85) * 0.3))) : p.L ? Math.min(41, Math.round(41 - (110 - p.L) * 0.28)) : 41;
    const wd = P0.map((v) => Math.max(3, Math.min(6, Math.round(v * 0.62 + 0.4))));
    R(K, 10, hi ? 32 : 33, 12, 3); R(K, 10, hi ? 32 : 33, 12, 1, 's');
    [0, 1].forEach((i) => {
      const [dx, dy] = legs[i], n = end - 35 + 1;
      for (let j = 0; j < n; j++) {
        const y = 35 + j, t = n > 1 ? j / (short ? 99 : 6) : 0, w = short ? Math.max(5, wd[0] + (P0[0] > 7 ? 1 : 0)) : t < 0.5 ? wd[0] : t < 0.8 ? wd[1] : wd[2], sx = Math.round((dx * j) / 6);
        const x0 = i ? 17 + (w > 5 ? -1 : 0) + (w < 4 ? 0 : 0) : 14 - w + 1 + (w > 5 ? 1 : 0);
        if (y + (j > 3 ? dy : 0) > 41) continue;
        for (let k = 0; k < w; k++) { const x = x0 + k + sx, Y = y + (j > 3 ? dy : 0); let q = k === w - 1 ? 's' : 'b'; if (d.crease && k === (w >> 1) && j > 0) q = 'l'; if (d.drape && mod(k, 3) === 1) q = 's'; if (d.stack && j > 4 && j % 2) q = 's'; if (d.cinch && j > 5) q = k % 2 ? 's' : 'b'; P(x, Y, K.px(x, Y, q)); }
        const xo = i ? x0 + w - 1 + sx : x0 + sx;
        if (d.track || (d.trim && short)) P(xo, y + (j > 3 ? dy : 0), K.C2.r.b);
        if (d.cargo && (short ? j > 0 && j < 3 : j > 1 && j < 5)) { P(xo + (i ? 1 : -1), y, K.s); P(xo, y, j === (short ? 1 : 2) ? K.l : K.s); }
        if (d.rip && j === 3) { P(x0 + 1 + sx, y, Sk.b); P(x0 + 2 + sx, y, '#FFFFFF'); }
        if (j === n - 1) { if (d.roll) R(mix(K.b, '#FFFFFF', 0.5), x0 + sx, y + dy, w, 1); if (d.cuff || d.hemband) R(K.s, x0 + sx, y + dy, w, 1); if (d.fray) for (let k = 0; k < w; k += 2) P(x0 + k + sx, y, '#EAF3FB'); if (short && !d.fray && !d.trim) R(K, x0 + sx, y, w, 1, 's'); }
        if (j === 1 && !d.crease && !d.cord) P(x0 + 1 + sx, y + 1, K.px(x0 + 1, y + 1, 'l'));
      }
    });
    const y0 = hi ? 32 : 34;
    if (d.belt) { R('#6E4633', 10, y0, 12, 1); P(15, y0, GOLD); P(16, y0, GOLD); }
    if (d.draw) pts([[15, y0 + 1], [16, y0 + 1], [15, y0 + 2]], '#FFFFFF'); if (d.tie || d.paper) { for (let x = 10; x < 22; x += 2) P(x, y0, K.l); bowAt(15, y0, K); }
    if (d.stitch) { both([[11, 35], [12, 35]], '#F2C98A'); P(15, 34, '#F2C98A'); } if (d.btn2) both([[13, y0 + 1], [13, y0 + 3]], '#7A5A48'); if (d.pl2) both([[12, y0 + 1], [12, y0 + 2], [12, y0 + 3]], K.s);
    if (d.vband) R(K.l, 10, y0, 12, 1);
  }

  /* ---------- THÂN ÁO ---------- */
  const ROWS = { bra: 7, crop: 7, waist: 8, hip: 10, tunic: 13, body: 10, long: 15 };
  function skinTorso(Sk, end = 32) { S(Sk.b, 24, [[11, 20]]); R(Sk.b, 10, 25, 12, end - 24); for (let y = 25; y <= end; y++) P(21, y, Sk.s); }
  function topDraw(p, K, Sk, o = {}) {
    const d = p.d, nk = p.nk || 'crew', y = 24, n = o.rows || ROWS[p.ln] || 10, slim = p.ft === 'slim', over = p.ft === 'over', bk = o.back;
    const sk = (l) => pts(l.map(([x, j]) => [x, y + j]), Sk.b), c = (l, t) => l.forEach(([x, j]) => P(x, y + j, K.px(x, y + j, t))), c2 = (l, t = 'b') => pts(l.map(([x, j]) => [x, y + j]), K.C2.r[t]);
    const L0 = over ? 9 : 10, bare = /^(cami|tube|sweet|hal|off|one|rac)$/.test(nk);
    for (let j = 0; j < n; j++) {
      let a = j === 0 ? 11 : L0, b = 31 - a; if (over && j < 2) { a = j ? 10 : 11; b = 31 - a; } if (slim && j > 3 && j < 8) { a = 11; b = 20; } if (j > 9) { const w = Math.min(3, (j - 8) >> 1); a -= w > 1 ? 1 : 0; b += w > 1 ? 1 : 0; } if (d.baby && j > 5) { a -= 1; b += 1; }
      if (d.asym && j > n - 4) a = 11 + (j - (n - 4)) * 3;
      for (let x = a; x <= b; x++) P(x, y + j, K.px(x, y + j, x === b || (j === n - 1 && !d.pep) ? 's' : 'b'));
    }
    if (!bare) c([[11, 1], [12, 1], [13, 1]], 'l');
    if ((p.sl === 'long' || p.sl === 'tq') && !o.noSplit) for (let j = 1; j < Math.min(n, 10); j++) if (!(slim && j > 3 && j < 8)) P(L0, y + j, K.s);
    // cổ áo
    const neck = {
      crew: () => { R(Sk.s, 14, y, 4, 1); if (d.ringer || d.trim) c2([[13, 0], [18, 0], [14, 1], [15, 1], [16, 1], [17, 1]]); },
      scoop: () => { sk([[13, 0], [14, 0], [15, 0], [16, 0], [17, 0], [18, 0], [14, 1], [15, 1], [16, 1], [17, 1]]); c([[13, 1], [18, 1], [14, 2], [17, 2]], 's'); },
      v: () => { sk([[14, 0], [15, 0], [16, 0], [17, 0], [15, 1], [16, 1]]); (d.trim ? c2 : (l) => c(l, 's'))([[13, 0], [14, 1], [15, 2], [16, 2], [17, 1], [18, 0]]); },
      dv: () => { const w = d.inner ? K.C2.r : Sk; [[13, 18], [13, 18], [14, 17], [14, 17], [15, 16]].forEach(([a, b], j) => R(w.b, a, y + j, b - a + 1, 1)); R(Sk.s, 14, y, 4, 1); c([[12, 1], [13, 2], [13, 3], [14, 4], [15, 5], [19, 1], [18, 2], [18, 3], [17, 4]], 's'); },
      sq: () => { S(Sk.b, y, [[13, 18], [13, 18]]); c([[13, 2], [14, 2], [15, 2], [16, 2], [17, 2], [18, 2]], 'l'); },
      boat: () => { R(Sk.b, 12, y, 8, 1); c([[13, 1], [15, 1], [17, 1], [19, 1]], 's'); },
      cowl: () => { sk([[14, 0], [15, 0], [16, 0], [17, 0], [15, 1], [16, 1]]); c([[13, 1], [14, 2], [17, 2], [18, 1], [15, 3], [16, 3]], 's'); c([[13, 2], [18, 2], [14, 3], [17, 3], [15, 4], [16, 4]], 'l'); },
      cami: () => { S(Sk.b, y, [[11, 20], [10, 21]]); P(21, y + 1, Sk.s); c([[12, 0], [12, 1], [19, 0], [19, 1]], 'b'); c([[11, 2], [12, 2], [13, 2]], 'l'); sk([[10, 2], [21, 2]]); },
      rac: () => { sk([[14, 0], [15, 0], [16, 0], [17, 0], [11, 0], [20, 0], [10, 1], [21, 1], [10, 2], [21, 2]]); },
      tube: () => { S(Sk.b, y, [[11, 20], [10, 21]]); sk([[10, 2], [21, 2]]); P(21, y + 1, Sk.s); c([[11, 2], [12, 2], [13, 2]], 'l'); },
      sweet: () => { S(Sk.b, y, [[11, 20], [10, 21]]); sk([[15, 2], [16, 2], [10, 2], [21, 2]]); P(21, y + 1, Sk.s); c([[12, 2], [13, 2]], 'l'); },
      hal: () => { sk([[11, 0], [12, 0], [13, 0], [18, 0], [19, 0], [20, 0], [10, 1], [11, 1], [12, 1], [19, 1], [20, 1], [21, 1], [10, 2], [11, 2], [20, 2], [21, 2], [10, 3], [21, 3]]); },
      off: () => { S(Sk.b, y, [[11, 20], [10, 21]]); P(21, y + 1, Sk.s); for (let x = 8; x <= 23; x++) P(x, y + 2, x % 2 ? K.l : K.b); if (d.ruftop) for (let x = 8; x <= 23; x++) P(x, y + 3, x % 2 ? K.b : K.s); },
      one: () => { for (let j = 0; j < 4; j++) for (let x = 10; x <= 21; x++) if (x > 13 + j * 3 && !(j === 0 && (x < 11 || x > 20))) P(x, y + j, x === 21 ? Sk.s : Sk.b); },
      shirt: () => { c([[12, 0], [13, 0], [13, 1], [14, 1], [17, 1], [18, 1], [18, 0], [19, 0]], 'l'); R(Sk.s, 14, y, 4, 1); c([[14, 2], [17, 2]], 's'); },
      polo: () => { R(Sk.b, 14, y, 4, 1); (K.C1.r.k > 0.8 || d.trim || d.hemline ? c2 : (l) => c(l, 'l'))([[12, 0], [13, 0], [13, 1], [18, 0], [19, 0], [18, 1]]); c([[15, 1], [15, 2], [15, 3]], 's'); pts([[16, y + 1], [16, y + 3]], '#FFFFFF'); },
      henley: () => { R(Sk.s, 14, y, 4, 1); c([[15, 1], [15, 2], [15, 3], [15, 4]], 's'); pts([[16, y + 1], [16, y + 3]], '#FFFFFF'); },
      cuban: () => { sk([[14, 0], [15, 0], [16, 0], [17, 0], [15, 1], [16, 1]]); c([[11, 0], [12, 0], [13, 0], [12, 1], [13, 1], [14, 2], [20, 0], [19, 0], [18, 0], [19, 1], [18, 1], [17, 2]], 'l'); },
      collar: () => { R(Sk.s, 14, y, 4, 1); c([[11, 0], [12, 0], [12, 1], [13, 1], [19, 0], [20, 0], [19, 1], [18, 1]], 'l'); },
      lapel: () => { S('#FFFFFF', y, [[14, 17], [14, 17], [15, 16], [15, 16]]); const q = d.satlap ? K.C2.r : K; pts([[12, y], [13, y], [13, y + 1], [14, y + 2], [14, y + 3], [19, y], [18, y], [18, y + 1], [17, y + 2], [17, y + 3]], q.l); },
      hood: () => { S(K.s, y, [[11, 20], [12, 19]]); pts([[14, y + 2], [14, y + 3], [17, y + 2], [17, y + 3]], K.C1.r.k > 0.85 ? '#B9A9B4' : '#FFFFFF'); },
      sailor: () => { R(K.C2.r.b, 10, y, 12, 2); R('#FFFFFF', 10, y + 1, 3, 1); R('#FFFFFF', 19, y + 1, 3, 1); S(Sk.b, y, [[14, 17], [15, 16]]); pts([[14, y + 2], [17, y + 2], [14, y + 3], [17, y + 3]], '#E5505A'); pts([[15, y + 2], [16, y + 2]], '#B0323E'); },
      cross: () => { sk([[14, 0], [15, 0], [16, 0], [17, 0], [15, 1], [16, 1]]); const w = p.cc || K.C2.r; pts([[18, y], [17, y + 1], [16, y + 2], [15, y + 3], [14, y + 4], [13, y + 5]], w.b); pts([[19, y], [18, y + 1], [17, y + 2], [16, y + 3], [15, y + 4], [14, y + 5]], w.s); pts([[13, y], [14, y + 1], [15, y + 2]], w.b); },
    }[nk]; if (neck && !bk) neck(); if (bk && nk === 'hood') S(K.s, y, [[11, 20], [12, 19], [13, 18]]);
    if (bk) { if (d.openback) S(Sk.b, y + 1, [[13, 18], [13, 18], [14, 17], [14, 17], [15, 16]]); return; }
    // chi tiết
    const inner = () => { R(K.C2.r.b, 14, y + 1, 4, 1); };
    const vline = (x, a, b, t = 's') => { for (let j = a; j < b; j++) P(x, y + j, K.px(x, y + j, t)); };
    if (d.inner && nk === 'v') inner();
    if (d.inner && p.sl === 0) both([[12, 24], [13, 24]], '#FFFFFF');
    if (d.btn) { vline(16, nk === 'dv' ? 5 : 2, n - 1); for (let j = nk === 'dv' ? 6 : 3; j < n - 1; j += 2) P(15, y + j, K.C1.r.k > 0.6 ? K.s : '#F3E6D2'); }
    if (d.zip) { vline(16, 1, n); for (let j = 1; j < n; j++) P(15, y + j, '#DAD6E0'); }
    if (d.half) { for (let j = 0; j < 4; j++) P(16, y + j, '#DAD6E0'); vline(15, 0, 4); }
    if (d.kanga) { c([[12, 6], [13, 6], [14, 6], [17, 6], [18, 6], [19, 6], [12, 7], [19, 7]], 's'); }
    if (d.pkt || d.pkt4) { c([[18, 3], [19, 3]], 's'); if (d.pkt4) { c([[12, 3], [13, 3], [11, 7], [12, 7], [19, 7], [20, 7]], 's'); } }
    if (d.cuff || d.knit || d.cable) for (let x = L0; x <= 31 - L0; x++) if (has(x, y + n - 1)) P(x, y + n - 1, x % 2 ? K.s : d.trim ? K.C2.r.b : K.b);
    if (d.gfx) { R(['#FF8FA8', '#FFD36B', '#8FC7F7'][Math.floor(hash(K.b.charCodeAt(2), K.b.charCodeAt(4)) * 3)], 14, y + 3, 4, 4); pts([[14, y + 3], [16, y + 4], [15, y + 5]], '#FFFFFF'); }
    if (d.heart) pts([[14, y + 3], [17, y + 3], [14, y + 4], [15, y + 4], [16, y + 4], [17, y + 4], [15, y + 5], [16, y + 5]], '#F2557F');
    if (d.star) pts([[15, y + 2], [16, y + 2], [14, y + 3], [15, y + 3], [16, y + 3], [17, y + 3], [14, y + 4], [17, y + 4]], K.C2.r.l);
    if (d.letter) c2([[14, 3], [15, 3], [16, 3], [14, 4], [15, 5], [16, 5], [14, 6], [15, 6]]);
    if (d.splash) [[12, 2, '#FF4FA8'], [17, 3, '#35C8E0'], [14, 5, '#FFE03A'], [18, 7, '#7CF04E'], [12, 7, '#A78BE8'], [15, 8, '#FF9A3C'], [9, 3, '#35C8E0'], [22, 2, '#FF4FA8']].forEach(([x, j, q]) => { P(x, y + j, q); P(x + 1, y + j, q); P(x, y + j + 1, q); });
    if (d.wrap) { line(18, y + 1, 12, y + 7, K.s); if (n > 7) bowAt(11, y + 7, K); }
    if (d.smock) [3, 5].forEach((j) => { for (let x = 11; x <= 20; x += 2) P(x, y + j, K.s); });
    if (d.corset || d.overcorset) { const q = d.overcorset ? K.C2.r : K; if (d.overcorset) { R(q.b, 10, y + 3, 12, n - 3); for (let j = 3; j < n; j++) P(21, y + j, q.s); } for (let j = 3; j < n - 1; j++) { P(15 + (j % 2), y + j, d.overcorset ? GOLD : K.C2.r.l); P(12, y + j, q.s); P(19, y + j, q.s); } }
    if (d.cups) c([[13, 4], [14, 4], [17, 4], [18, 4], [15, 3], [16, 3]], 's');
    if (d.gear) pts([[18, y + 1], [19, y + 1], [18, y + 2], [19, y + 2]], GOLD);
    if (d.ruffront || (d.ruf && o.dress)) for (let j = 1; j < 6; j++) { P(15, y + j, j % 2 ? '#FFFFFF' : K.s); P(16, y + j, j % 2 ? K.s : '#FFFFFF'); if (j % 2) { P(14, y + j, K.l); P(17, y + j, K.s); } }
    if (d.bow) { bowAt(15, y + 1, K.C2); } if (d.bows) [1, 4, 7].forEach((j) => bowAt(15, y + j, K.C2)); if (d.bowfront) [2, 5].forEach((j) => bowAt(15, y + j, K.C2)); if (d.knot) bowAt(15, y + 4, K);
    if (d.tie) c([[15, 2], [16, 2], [15, 3], [16, 4]], 's');
    if (d.ntie) { pts([[15, y + 1], [16, y + 1]], K.C2.r.s); for (let j = 2; j <= 5; j++) { P(15, y + j, K.C2.r.b); P(16, y + j, K.C2.r.s); } }
    if (d.pep) { S(K, y + 7, [[10, 21], [9, 22], [8, 23]]); for (let x = 9; x <= 22; x += 3) P(x, y + 9, K.s); R(K.s, 11, y + 7, 10, 1); }
    if (d.lacehem) for (let x = 10; x <= 21; x++) if (has(x, y + n - 1)) P(x, y + n - 1, x % 2 ? '#FFFFFF' : K.b);
    if (d.cut) { sk([[11, 5], [11, 6], [20, 5], [20, 6]]); c([[12, 5], [12, 6], [19, 5], [19, 6]], 's'); }
    if (d.keyhole) { sk([[15, 2], [16, 2], [15, 3], [16, 3]]); }
    if (d.block) { R(K.C2.r.b, 10, y + 1, 12, 3); R(K.C2.r.b, 11, y, 3, 1); R(K.C2.r.b, 18, y, 3, 1); }
    if (d.sash) R(K.C2.r.b, 10, y + 6, 12, 2);
    if (d.sashdiag) for (let i = 0; i < 9; i++) { P(11 + i, y + i, '#E5505A'); P(12 + i, y + i, '#B0323E'); }
    if (d.belt) { R(K.s, 10, y + 7, 12, 1); P(15, y + 7, GOLD); P(16, y + 7, GOLD); }
    if (d.db) [[14, 3], [18, 3], [14, 6], [18, 6]].forEach(([x, j]) => P(x, y + j, GOLD));
    if (d.trim && d.epaug) R(GOLD, 10, y + n - 1, 12, 1);
    if (d.neon) { line(11, y + 2, 13, y + 6, K.C2.r.l); line(20, y + 2, 18, y + 6, K.C2.r.l); R(K.C2.r.l, 13, y + 6, 6, 1); }
    if (d.panelline) { c([[13, 2], [13, 3], [13, 4], [18, 2], [18, 3], [18, 4]], 's'); R(K.l, 11, y + 5, 10, 1); }
    if (d.armor) { S(K.C2.r.b, y + 1, [[11, 20], [11, 20], [12, 19], [13, 18]]); R(K.C2.r.l, 12, y + 1, 3, 1); pts([[15, y + 2], [16, y + 2]], '#6FF0FF'); }
    if (d.stitch) for (let x = 11; x < 21; x += 2) P(x, y + n - 2, '#F2C98A');
    if (d.frog) { pts([[16, y + 1], [17, y + 1], [18, y + 2], [19, y + 3], [20, y + 4]], K.C2.r.b); }
    if (d.brooch) { P(15, y + 1, '#4F6FDB'); P(16, y + 1, '#8FA9F5'); }
    if (d.fringe) for (let j = 3; j < n; j++) for (let x = 11; x <= 20; x++) P(x, y + j, j % 3 === 0 ? K.C2.r.l : x % 2 ? K.C2.r.b : K.b);
    if (d.feather || d.feathershoulder) for (let x = 10; x <= 21; x += 2) P(x, y + 1, K.l);
    if (d.rhine) for (let j = 1; j < n; j++) for (let x = 10; x <= 21; x++) if (mod(x + j * 2, 5) === 0) P(x, y + j, '#FFFFFF');
    if (d.lotus) lotus([[13, y + 4]], K);
  }
  const lotus = (l, K) => l.forEach(([x, y]) => { const c = K.C1.r.k > 0.75 ? '#F2A0BC' : '#FFE2A8'; pts([[x, y - 1], [x - 1, y], [x + 1, y], [x, y + 1]], c); P(x, y, GOLD); });
  /* Cổ cao vẽ sau phần đầu */
  function collarHigh(nk, K) {
    if (nk === 'turtle' || nk === 'high') { R(K, 13, 22, 6, 2); P(18, 22, K.s); P(18, 23, K.s); R(K, 13, 22, 5, 1, 'l'); } else if (nk === 'mock' || nk === 'mand' || nk === 'mandhi') { const a = nk === 'mandhi' ? 13 : 14, w = nk === 'mandhi' ? 6 : 4; R(K, a, nk === 'mandhi' ? 22 : 23, w, nk === 'mandhi' ? 2 : 1); P(a + w - 1, 23, K.s); if (nk !== 'mock') { P(15, 23, K.s); P(16, 23, K.s); } }
  }

  /* ---------- ÁO KHOÁC ---------- */
  function jacketDraw(p, K, o = {}) {
    const d = p.d, nk = p.nk, y = 24, n = ROWS[p.ln] || 10, lap = /lapel|shawl|peak/.test(nk), closed = d.close || d.db || d.belt, over = p.ft === 'over' ? 1 : 0;
    const c = (l, t) => l.forEach(([x, j]) => P(x, y + j, K.px(x, y + j, t)));
    const gap = (j) => (o.back ? 0 : lap ? (j < 5 ? [2, 2, 1.5, 1.5, 1][j] : d.btn1 || closed ? (j > 9 ? 0.5 : 0) : d.btn0 ? 2 : j > 7 ? 1 : 0.5) : closed ? 0 : d.btn0 ? 3 : 2);
    for (let j = 0; j < n; j++) { let a = j === 0 ? 11 : 10 - over; if (p.ln === 'long' && j > 9) a = 9; for (let x = a; x <= 31 - a; x++) { const q = Math.abs(x - 15.5); if (q < gap(j)) continue; P(x, y + j, K.px(x, y + j, x === 31 - a || j === n - 1 || (gap(j) && q < gap(j) + 1 && !lap) ? 's' : 'b')); } }
    c([[11, 1], [12, 1]], 'l'); for (let j = 1; j < Math.min(n, 10); j++) if (p.sl) P(10 - over, y + j, K.s);
    if (o.back) return;
    if (lap) { const q = d.satlap ? K.C2.r : K, a = d.satlap ? q.b : q.l; both([[13, y], [13, y + 1], [13, y + 2], [14, y + 2], [14, y + 3], [14, y + 4]], a); if (nk === 'peak') both([[12, y + 2], [11, y + 1]], a); if (nk === 'shawl') both([[12, y], [13, y + 3]], a); else both([[12, y + 1]], K.s); for (let j = 5; j < n; j++) if (!d.btn0) P(16, y + j, K.s); if (d.btn1) P(15, y + 6, K.C1.r.k > 0.5 ? '#6B5560' : '#F0D9A0'); if (d.pkt2) c([[11, 7], [12, 7], [19, 7], [20, 7]], 's'); if (d.satlap || o.suit) P(19, y + 3, '#FFFFFF'); }
    if (d.db) [[14, 5], [17, 5], [14, 7], [17, 7], ...(lap ? [] : [[14, 2], [17, 2]])].forEach(([x, j]) => P(x, y + j, '#F0CE78'));
    if (nk === 'collar' || nk === 'shirt') c([[11, 0], [12, 0], [12, 1], [19, 0], [20, 0], [19, 1]], 'l'); if (nk === 'rib') both([[12, y], [13, y]], d.trim ? K.C2.r.b : K.s); if (nk === 'high') both([[12, 23], [13, 23], [12, 22], [11, 24]], K.b);
    if (nk === 'hood') { both([[11, 24], [12, 24], [12, 23], [11, 23], [13, 25]], K.s); both([[13, y + 3]], '#FFFFFF'); }
    if (d.zip && !lap) both([[13, y + 2], [13, y + 4], [13, y + 6], [13, y + 8]], '#DAD6E0');
    if (d.trim && !closed) { for (let j = 1; j < n; j++) both([[13, y + j]], K.C2.r.b); R(K.C2.r.b, 10, y + n - 1, 3, 1); R(K.C2.r.b, 19, y + n - 1, 3, 1); }
    if (d.cuff) both([[10, y + n - 1], [12, y + n - 1]], K.s);
    if (d.pkt4 || d.pkt3 || d.pkt) { c([[19, 3], [20, 3]], 's'); if (!d.pkt3) c([[11, 3], [12, 3]], 's'); if (d.pkt4 && n > 8) c([[11, 7], [12, 7], [19, 7], [20, 7]], 's'); if (d.stitch) both([[12, y + 4]], GOLD); }
    if (d.btn && closed) for (let j = 2; j < n - 1; j += 2) P(16, y + j, K.C1.r.k > 0.6 ? '#C99A3E' : '#F0CE78');
    if (d.close) for (let j = 1; j < n; j++) if (!has(16, y + j) || j % 2) P(16, y + j, K.s);
    if (d.biker) { pts([[13, y + 5], [13, y + 6], [14, y + 7], [14, y + 8], [18, y + 4], [18, y + 5], [19, y + 7], [20, y + 6]], '#DAD6E0'); }
    if (d.stud) both([[11, y + 1], [11, y + 3], [12, y + 5]], '#E8E4EE'); if (d.patch) { pts([[19, y + 3], [20, y + 3], [19, y + 4], [20, y + 5]], K.C2.r.b); } if (d.strap) { line(10, y + 2, 13, y + 8, '#7A7488'); line(21, y + 2, 18, y + 8, '#7A7488'); both([[11, y + 5]], '#F0A23A'); }
    if (d.racing) { R(K.C2.r.b, 10, y + 4, 3, 1); R(K.C2.r.b, 19, y + 4, 3, 1); } if (d.block) { R(K.C2.r.b, 10, y + 4, 4, 2); R(K.C2.r.b, 18, y + 4, 4, 2); } if (d.stripe) both([[11, y + 1], [11, y + 2]], K.C2.r.b); if (d.neon) for (let j = 1; j < n; j++) both([[13, y + j]], K.C2.r.l);
    if (d.rhine) for (let j = 1; j < n; j++) for (let x = 10; x <= 21; x++) if (mod(x + j * 2, 5) === 0 && Math.abs(x - 15.5) > gap(j)) P(x, y + j, '#FFFFFF');
    if (d.furhood) both([[12, 23], [11, 24], [12, 24], [13, 25], [11, 23]], '#E9D9BE'); if (d.lacehem) for (let x = 10; x <= 21; x++) if (Math.abs(x - 15.5) > 2) P(x, y + n - 1, x % 2 ? '#FFFFFF' : K.b); if (d.frog) [2, 4, 6].forEach((j) => { R(K.C2.r.b, 14, y + j, 4, 1); });
    if (d.epau) both([[11, y], [10, y + 1]], K.l); if (d.belt) { R(nk[0] === 'm' ? GOLD : K.s, 10, y + 7, 12, 1); P(15, y + 7, GOLD_S); P(16, y + 7, GOLD_S); }
    if (d.trim && closed) for (let j = 1; j < n; j++) P(16, y + j, K.C2.r.b);
    if (d.tail) both([[9, 34], [10, 34], [9, 35], [10, 35], [9, 36], [10, 36], [9, 37]], K.b);
  }

  /* ---------- ĐỒ TRUYỀN THỐNG ---------- */
  const T = {
    aodai(p, K, legs, Sk, lay) {
      const w = solid(K.C2), men = p.men;
      if (lay === 'low') { pants({ k: 'pants', P: '8,8,8', d: {}, hi: 1 }, w, legs, Sk); return; }
      const e = p.mini ? 37 : men ? 39 : 41, a = men ? 10 : 12; S(K, 32, Array.from({ length: e - 31 }, (_, j) => (j < 2 ? [10, 21] : [a, 31 - a]))); for (let y = 32; y <= e; y++) P(31 - (y < 34 ? 10 : a), y, K.s); R(K.s, a, e, 32 - a * 2, 1); P(a + 1, 35, K.l);
      topDraw(Object.assign({}, p, { nk: 'mand', d: Object.assign({}, p.d, { lotus: 0, roundel: 0 }) }), K, Sk); pts([[17, 24], [18, 25], [19, 25], [20, 26]], K.s); pts([[18, 24], [19, 26]], GOLD);
      if (p.d.nguthan) pts([[20, 28], [20, 30], [20, 32]], GOLD); if (p.d.lotus) lotus([[13, 29], [17, 37]], K); if (p.d.roundel) [[13, 28], [18, 31], [13, 36], [18, 38]].forEach(([x, y]) => { pts([[x, y - 1], [x - 1, y], [x + 1, y], [x, y + 1]], GOLD); P(x, y, K.C2.r.l); });
      if (p.d.glit) pts([[12, 26], [19, 30], [14, 34], [18, 35]], '#FFFFFF');
    },
    robe(p, K, legs, Sk, lay) {
      if (lay === 'low') { if (p.L < 110) pants({ k: 'pants', P: '7,7,7', d: {}, hi: 1 }, solid(color('Pure white')), legs, Sk); return; }
      const e = p.L < 110 ? 40 : 43, F = ['#E5505A', '#F0C04C', '#4FAE84', '#FFFFFF'];
      spanShade(K, 32, Array.from({ length: e - 31 }, (_, j) => (j < 3 ? [9, 22] : [8, 23]))); topDraw(Object.assign({}, p, { ln: 0, d: Object.assign({}, p.d, { sash: 0 }), cc: K.C2.r }), K, Sk, { rows: 10 }); for (let y = 33; y <= e; y++) P(16, y, K.s); R(K.s, 8, e, 16, 1);
      if (p.d.band) { for (let x = 8; x <= 23; x++) { P(x, e - 1, F[(x >> 1) % 4]); P(x, e, GOLD); } for (let j = 0; j < 9; j++) both([[13, 24 + j]], F[(j >> 1) % 4]); R(GOLD, 13, 32, 6, 1); R('#F4EFEC', 14, 24, 4, 8); for (let j = 1; j < 8; j++) P(16, 24 + j, '#CFC5C6'); [[11, 28], [20, 28], [11, 36], [20, 36]].forEach(([x, y]) => { pts([[x, y - 1], [x - 1, y], [x + 1, y], [x, y + 1]], GOLD); P(x, y, '#D9414F'); }); }
      if (p.d.sash) { R(K.C2.r.b, 10, 30, 12, 2); pts([[14, 32], [14, 33], [14, 34], [14, 35], [15, 32], [15, 33], [15, 34], [15, 35], [15, 36]], K.C2.r.b); }
      if (p.d.skirtgold) { R(GOLD, 9, 33, 14, 1); [36, 39].forEach((y) => { for (let x = 9; x < 23; x += 3) { P(x, y, GOLD); P(x + 1, y + 1, GOLD); } }); R(GOLD, 8, e - 1, 16, 1); }
    },
    hanbok(p, K, legs, Sk, lay) {
      const C2 = solid(K.C2), rb = p.mini ? ramp('#F0C04C') : ramp('#D9414F');
      if (p.men) { if (lay === 'low') { pants({ k: 'pants', P: '8,8,6', d: { cuff: 1 }, hi: 1 }, solid(color('Ivory')), legs, Sk); return; } topDraw({ nk: 'cross', sl: 'long', d: {}, ln: 'hip', ft: 'over', cc: ramp('#FFFFFF') }, K, Sk, { rows: 11 }); R(C2, 10, 25, 3, 8); R(C2, 19, 25, 3, 8); for (let y = 25; y < 33; y++) { P(12, y, C2.s); P(21, y, C2.s); } bowAt(15, 28, K); return; }
      if (lay === 'low') { spanShade(C2, 30, p.mini ? [[11, 20], [10, 21], [9, 22], [8, 23], [7, 24], [7, 24], [7, 24], [7, 24]] : [[11, 20], [10, 21], [9, 22], [8, 23], [7, 24], [7, 24], [6, 25], [6, 25], [6, 25], [5, 26], [5, 26], [5, 26], [5, 26]], [0.22, 0.44, 0.66, 0.86]); const e = p.mini ? 37 : 42; for (let x = p.mini ? 7 : 5; x <= (p.mini ? 24 : 26); x++) P(x, e, x % 4 < 2 ? GOLD : C2.s); return; }
      topDraw({ nk: 'cross', sl: 'long', d: {}, cc: ramp('#FFFFFF') }, K, Sk, { rows: 6 }); R(rb.b, 16, 28, 4, 1); R(rb.b, 14, 28, 2, 2); for (let y = 30; y <= (p.mini ? 34 : 36); y++) { P(16, y, rb.b); if (y < 35) P(18, y, rb.s); }
    },
    kimono(p, K, legs, Sk, lay) {
      if (lay === 'low') { if (p.hakama) { const h = cloth({ d: {} }, K.C2, color(mix(K.C2.hex, '#4A4458', 0.4)), 'Vertical stripes'); spanShade(h, 32, Array.from({ length: 11 }, (_, j) => (j < 2 ? [10, 21] : j < 7 ? [9, 22] : [8, 23]))); for (let y = 35; y < 43; y++) { P(12, y, h.s); P(19, y, h.s); } } else { spanShade(K, 32, Array.from({ length: p.open ? 12 : 11 }, (_, j) => (p.open ? (j < 2 ? [9, 22] : j < 7 ? [8, 23] : [7, 24]) : [10, 21]))); line(17, 33, 14, 42, K.s); if (p.open) R(K.C2.r.b, 7, 43, 18, 1); } return; }
      topDraw({ nk: 'cross', sl: 'long', d: {}, cc: ramp('#FFFFFF') }, K, Sk, { rows: 9 });
      if (p.hakama) { both([[12, 27]], '#FFFFFF'); R(K.C2.r.s, 10, 31, 12, 1); bowAt(15, 31, ramp('#FFFFFF')); } else { const o = p.open ? ramp('#E0B34A') : K.C2.r; R(o.b, 10, 29, 12, 4); R(o.l, 10, 29, 12, 1); R(o.s, 10, 32, 12, 1); R('#D0364A', 10, 30, 12, 1); P(15, 30, '#FFFFFF'); }
    },
    hanfu(p, K, legs, Sk, lay) {
      const C2 = solid(K.C2); if (lay === 'low') { spanShade(C2, 31, [[10, 21], [10, 21], [9, 22], [9, 22], [8, 23], [8, 23], [8, 23], [7, 24], [7, 24], [7, 24], [7, 24], [6, 25], [6, 25]], [0.25, 0.5, 0.78]); return; }
      topDraw({ nk: 'cross', sl: 'long', d: {}, cc: K.C2.r }, K, Sk, { rows: 7 }); R(K.s, 10, 30, 12, 2); R(K.b, 10, 30, 12, 1); bowAt(15, 30, ramp('#D9414F')); for (let y = 32; y < 39; y++) { P(15, y, '#D9414F'); if (y < 38) P(17, y, '#9C2A3A'); }
    },
    sabai(p, K, legs, Sk, lay) {
      const w = ramp(mix(K.b, '#FFFFFF', 0.4)); if (lay === 'low') { spanShade(cloth({ d: { brocade: 1 } }, K.C1, color('Metallic gold')), 32, Array.from({ length: 11 }, () => [10, 21])); R(GOLD, 10, 41, 12, 1); R(GOLD_S, 10, 42, 12, 1); for (let y = 33; y < 41; y++) { P(15, y, K.s); P(16, y, K.l); } return; }
      topDraw({ nk: 'one', sl: 0, d: {} }, solid(color(w.hex)), Sk, { rows: 8 }); R(GOLD, 10, 31, 12, 1); R(GOLD_S, 10, 32, 12, 1); pts([[14, 24], [15, 25], [16, 25], [17, 24]], GOLD); R(w.b, 8, 25, 2, 12); for (let y = 25; y < 37; y++) P(8, y, w.s); R(GOLD, 8, 37, 2, 1);
    },
    saree(p, K, legs, Sk, lay) {
      const g2 = K.C2.r; if (lay === 'low') { spanShade(K, 32, [[10, 21], [9, 22], [9, 22], [9, 22], [8, 23], [8, 23], [8, 23], [8, 23], [8, 23], [8, 23], [7, 24], [7, 24]], [0.3, 0.45, 0.6]); R(g2.b, 8, 42, 16, 1); return; }
      topDraw({ nk: 'sq', sl: 'short', d: {} }, solid(K.C2), Sk, { rows: 7 }); R(Sk.b, 11, 31, 10, 1); for (let i = 0; i < 9; i++) { for (let k = 0; k < 5; k++) { const x = 9 + i + k; if (x <= 21) P(x, 24 + i, K.px(x, 24 + i, k === 4 ? 's' : 'b')); } P(Math.min(21, 14 + i), 24 + i, g2.b); } R(K, 7, 26, 2, 13); for (let y = 26; y < 39; y++) P(8, y, K.s); R(g2.b, 7, 38, 2, 1);
    },
  };

  /* ---------- PHỤ KIỆN ---------- */
  function accBody(p, C, Sk, o) {
    const r = C.r, z = p.z, k = p.k, y = 24, hR = o.hR, hL = o.hL, bk = o.back;
    if (z === 'neck' && !bk) {
      if (k === 'bow') { pts([[13, y], [14, y], [17, y], [18, y], [13, y + 1], [18, y + 1]], r.b); pts([[15, y], [16, y]], r.s); } if (k === 'tie') { pts([[15, y], [16, y]], r.s); for (let j = 1; j <= 5; j++) { P(15, y + j, r.b); P(16, y + j, r.s); } } if (k === 'ascot') { R(r.b, 14, y - 1, 4, 3); pts([[14, y - 1], [15, y]], r.l); pts([[15, y + 2], [16, y + 2], [17, y + 1]], r.s); }
      if (k === 'diamond') { pts([[14, 23], [16, 23], [15, 24], [17, 24]], '#FFFFFF'); pts([[15, 23], [17, 23], [14, 24], [16, 24]], '#7CC8F2'); } if (k === 'pearls') pts([[13, y], [14, y + 1], [15, y + 2], [16, y + 2], [17, y + 1], [18, y]], '#FFFDF6'), pts([[14, y], [17, y]], '#E9DCD2'); if (k === 'pendant') { pts([[13, y], [14, y + 1], [17, y + 1], [18, y]], r.b); pts([[15, y + 2], [16, y + 2]], r.l); P(15, y + 3, r.s); }
      if (k === 'chain') { pts([[13, y], [14, y + 2], [16, y + 3], [17, y + 1]], r.l); pts([[13, y + 1], [15, y + 3], [17, y + 2], [18, y]], r.s); } if (k === 'choker') R(r.b, 14, 23, 4, 1); if (k === 'silk') { R(r.b, 13, 23, 6, 1); pts([[17, y], [18, y], [18, y + 1], [19, y + 1], [18, y + 2]], r.b); P(14, 23, r.l); P(17, y, r.s); }
    }
    if (z === 'neck' && k === 'scarf') { R(r.b, 12, 21, 8, 4); R(r.l, 12, 21, 8, 1); for (let x = 13; x < 20; x += 2) P(x, 23, r.s); if (!bk) { R(r.b, 17, 25, 3, 5); P(19, 26, r.s); P(19, 28, r.s); R(r.l, 17, 27, 3, 1); pts([[17, 30], [19, 30]], r.s); } }
    if (z === 'chest' && !bk) { if (k === 'square') pts([[18, y + 3], [19, y + 3], [19, y + 2]], r.b); if (k === 'brooch') { pts([[18, y + 2], [19, y + 2], [18, y + 3]], r.b); P(19, y + 3, '#D9414F'); } if (k === 'corsage') { pts([[18, y + 2], [19, y + 2], [18, y + 3], [19, y + 3]], r.b); P(18, y + 2, r.l); P(20, y + 4, '#6FAE62'); P(18, y + 4, '#6FAE62'); } }
    if (z === 'waist') { if (k === 'cummer') { R(r.b, 10, y + 6, 12, 3); R(r.s, 10, y + 7, 12, 1); } if (k === 'belt') { R(r.b, 10, y + 8, 12, 1); pts([[15, y + 8], [16, y + 8]], GOLD); } if (k === 'chainbelt') { for (let x = 10; x <= 21; x++) P(x, y + 8 + (x > 13 && x < 18 ? 1 : 0), x % 2 ? r.l : r.s); pts([[18, y + 9], [18, y + 10], [18, y + 11]], r.l); } }
    if (z === 'wrist') { const yy = -1; if (k === 'cuff') { P(hL[0] + 1, hL[1] + yy, r.l); P(hR[0], hR[1] + yy, r.l); } if (k === 'watch') { R(r.b, hL[0], hL[1] + yy, 2, 1); P(hL[0], hL[1] + yy, '#EAF6FF'); } if (k === 'bracelet') { P(hR[0], hR[1] + yy, r.l); P(hR[0] + 1, hR[1] + yy, r.b); } if (k === 'bangle') { R(r.b, hR[0], hR[1] + yy, 2, 1); P(hR[0] + 2, hR[1] + yy, r.s); } if (k === 'ring') { P(hL[0], hL[1] + 1, '#FFFFFF'); } }
    if (z === 'shoulder') { if (k === 'fur') { if (bk) R(r.b, 9, 24, 14, 3); else { S(r.b, 24, [[8, 12], [7, 12], [7, 11], [7, 10], [7, 10]]); S(r.b, 24, [[19, 23], [19, 24], [20, 24], [21, 24], [21, 24]]); for (let j = 0; j < 5; j++) both([[8 + (j % 2), 24 + j]], j % 2 ? r.l : r.s); } } else { if (bk) R(r.b, 9, 24, 14, 5); both([[8, 25], [9, 25], [10, 24], [11, 24], [7, 26], [8, 26], [9, 26], [7, 27], [8, 27], [7, 28], [8, 28], [7, 29], [8, 29], [7, 30], [8, 31], [7, 31]], r.b); both([[9, 26], [8, 28], [8, 30]], r.l); } }
    if (z === 'bag') {
      const X = Math.min(24, hR[0]), Y = hR[1];
      if (k === 'backpack') { if (bk) { R(r.b, 11, 26, 10, 8); R(r.s, 11, 33, 10, 1); R(r.s, 13, 29, 6, 3); R(r.l, 12, 26, 4, 1); } else both([[11, 24], [11, 25], [11, 26], [11, 27], [11, 28]], r.b), both([[7, 27], [7, 28], [7, 29], [7, 30]], r.s); }
      if (k === 'tote') { pts([[X, Y + 2], [X + 2, Y + 2]], r.s); R(r.b, X - 1, Y + 3, 5, 5); R(r.s, X - 1, Y + 7, 5, 1); pts([[X, Y + 5], [X + 2, Y + 5], [X + 1, Y + 6]], '#F2788A'); }
      if (k === 'cross' || k === 'messenger') { for (let i = 0; i < 10; i++) P(11 + i, 24 + i, r.s); const w = k === 'messenger' ? 6 : 4; R(r.b, 19, 33, w, 4); R(r.l, 19, 33, w, 1); P(19 + (w >> 1), 35, GOLD); }
      if (k === 'shoulder') { line(20, 24, 22, 29, r.s); R(r.b, 20, 29, 6, 4); R(r.l, 20, 29, 6, 1); P(23, 31, GOLD); }
      if (k === 'clutch') { R(r.b, X - 2, Y, 5, 3); R(r.l, X - 2, Y, 5, 1); P(X, Y + 1, p.sparkle ? '#FFFFFF' : GOLD); P(X + 1, Y + 2, Sk.b); }
      if (k === 'fanny') { for (let i = 0; i < 9; i++) P(12 + i, 25 + (i >> 1), r.s); R(r.b, 13, 27, 6, 3); R(r.l, 13, 27, 6, 1); }
      if (k === 'duffel') { pts([[X - 1, Y + 2], [X + 2, Y + 2]], r.s); R(r.b, X - 3, Y + 3, 8, 4); R(r.l, X - 3, Y + 3, 8, 1); R(r.s, X - 3, Y + 6, 8, 1); }
    }
  }
  function accHead(p, C, o) {
    const r = C.r, z = p.z, k = p.k, bk = o.back;
    if (z === 'eye' && !bk) {
      const c = r.b, dk = '#2E2833', q = o.turn || 0; const F = (l, x0) => l.map(([x, y]) => [x + x0 + q, y]);
      const ring = [[1, 13], [2, 13], [0, 14], [3, 14], [0, 15], [3, 15], [1, 17], [2, 17], [0, 16], [3, 16]], L0 = 10, R0 = 18;
      if (k === 'round' || k === 'rimless') { pts(F(ring, L0), k === 'round' ? c : '#C9D6E6'); pts(F(ring, R0), k === 'round' ? c : '#C9D6E6'); } if (k === 'rect') [L0, R0].forEach((x) => { R(c, x + q, 13, 4, 1); R(c, x + q, 17, 4, 1); pts([[x + q, 14], [x + q, 15], [x + q, 16], [x + 3 + q, 14], [x + 3 + q, 15], [x + 3 + q, 16]], c); });
      if (k === 'cat') { pts(F(ring, L0), c); pts(F(ring, R0), c); pts([[9 + q, 12], [10 + q, 13], [22 + q, 12], [21 + q, 13]], c); } if (k === 'avi' || k === 'way') { [L0, R0].forEach((x) => { S(dk, 14, [[x + q, x + 3 + q], [x + q, x + 3 + q], [x + 1 + q, x + 2 + q]]); P(x + 1 + q, 14, '#9B8FB0'); if (k === 'avi') R(c, x + q, 13, 4, 1); else R(dk, x + q, 13, 4, 1); }); }
      R(k === 'way' ? dk : k === 'rimless' ? '#C9D6E6' : c, 14 + q, 14, 4, 1); P(9, 14, c); P(22, 14, c);
    }
    if (z === 'ear' && !bk) { if (k === 'stud') both([[8, 16]], '#FFFFFF'); if (k === 'hoop') both([[7, 16], [7, 17], [8, 18], [6, 17]], r.b); if (k === 'drop' || k === 'pearl') { both([[7, 16]], GOLD); both([[7, 17], [7, 18]], r.b); both([[7, 17]], k === 'pearl' ? '#FFFFFF' : r.l); } }
    if (z === 'hair') { if (k === 'bow') { pts([[19, 5], [19, 6], [19, 7], [20, 6], [22, 6], [23, 5], [23, 6], [23, 7]], r.b); P(21, 6, r.s); P(19, 5, r.l); P(23, 5, r.l); } if (k === 'pin') { pts([[19, 8], [20, 8], [21, 8]], r.b); P(21, 8, r.s); pts([[19, 10], [20, 10], [21, 10]], r.b); } if (k === 'scrunchie') pts([[21, 4], [22, 4], [21, 5], [22, 5], [23, 5], [22, 6]], r.b), P(22, 5, r.s), P(21, 4, r.l); }
    if (z === 'band') { R(r.b, 8, 7, 16, 1); R(r.l, 9, 7, 3, 1); P(23, 7, r.s); }
    if (z !== 'head') return;
    if (k === 'tiara') { pts([[11, 5], [12, 4], [13, 5], [14, 4], [15, 3], [16, 3], [17, 4], [18, 5], [19, 4], [20, 5]], r.b); R(r.s, 11, 6, 10, 1); pts([[15, 4], [16, 4]], '#8FD8FF'); pts([[12, 5], [19, 5], [15, 2], [16, 2]], '#FFFFFF'); }
    if (k === 'cap') { S(r.b, 3, [[11, 20], [9, 22], [9, 22], [8, 23], [8, 23]]); R(r.l, 10, 4, 3, 1); if (!bk) { R(r.s, 8, 8, 19, 1); pts([[15, 5], [16, 5]], '#FFFFFF'); } }
    if (k === 'visor') { R(r.b, 8, 6, 16, 2); R(r.l, 9, 6, 4, 1); if (!bk) { R(r.b, 7, 8, 18, 1); R(r.s, 8, 9, 16, 1); } }
    if (k === 'newsboy') { S(r.b, 1, [[11, 20], [8, 23], [6, 25], [6, 25], [7, 24]]); R(r.l, 9, 2, 4, 1); [11, 20].forEach((x) => line(15, 1, x, 5, r.s)); R(r.s, 8, 6, 16, 2); if (!bk) R(r.s, 9, 8, 14, 1); }
    if (k === 'bucket') { S(r.b, 2, [[11, 20], [9, 22], [9, 22], [9, 22]]); R(r.l, 10, 3, 3, 1); S(r.b, 6, [[8, 23], [7, 24], [5, 26]]); R(r.s, 5, 9, 22, 1); R(r.s, 8, 6, 16, 1); }
    if (k === 'beanie') { S(r.b, 1, [[12, 19], [10, 21], [9, 22], [8, 23], [8, 23], [8, 23]]); R(r.s, 8, 7, 16, 2); for (let x = 9; x <= 22; x += 2) { P(x, 7, r.b); P(x, 8, r.b); } R(r.l, 11, 2, 3, 1); }
    if (k === 'beret') { S(r.b, 1, [[12, 21], [8, 24], [6, 25], [6, 25], [8, 23]]); R(r.l, 9, 2, 4, 1); R(r.s, 8, 6, 16, 1); P(17, 0, r.s); P(25, 4, r.s); }
    if (k === 'fedora') { S(r.b, 0, [[11, 20], [10, 21], [10, 21], [10, 21]]); pts([[15, 0], [16, 0]], r.s); R(r.l, 11, 1, 3, 1); R('#2A2028', 10, 4, 12, 1); S(r.b, 5, [[6, 25], [4, 27]]); R(r.s, 6, 7, 20, 1); }
    if (k === 'straw') { S(r.b, 1, [[12, 19], [10, 21], [9, 22], [9, 22]]); R('#D9414F', 9, 5, 14, 1); S(r.b, 6, [[4, 27], [2, 29]]); for (let x = 3; x <= 28; x += 2) P(x, 7, r.s); for (let x = 10; x <= 21; x += 3) P(x, 3, r.s); R(r.s, 5, 8, 22, 1); R(r.l, 11, 2, 3, 1); }
    if (k === 'veil') { R('#FFFFFF', 10, 5, 12, 1); [[10, 5], [13, 4], [16, 4], [19, 4], [21, 5]].forEach(([x, y]) => { P(x, y, '#FBB3C8'); P(x + 1, y, '#FFDCE6'); }); }
  }
  function extraHead(e, bk) {
    if (e === 'khandong') { const c = ramp('#35457C'); S(c.b, 1, [[11, 20], [8, 23], [6, 25], [6, 25], [7, 24], [8, 23]]); [[9, 2], [13, 3], [17, 4]].forEach(([x, y]) => R(c.l, x, y, 5, 1)); R(c.s, 9, 7, 14, 1); }
    if (e === 'flowercrown') [[9, 6], [12, 5], [15, 4], [18, 5], [21, 6]].forEach(([x, y], i) => { const c = ['#FF9DB8', '#FFF1C9', '#C6B3EA'][i % 3]; pts([[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]], c); P(x, y, '#F9B93A'); });
    if (bk) return;
    if (e === 'mask') { S('#2E2833', 13, [[9, 22], [9, 22], [9, 22], [10, 21]]); pts([[11, 14], [12, 14], [19, 14], [20, 14], [11, 15], [12, 15], [19, 15], [20, 15]], '#FFFFFF'); pts([[12, 14], [12, 15], [20, 14], [20, 15]], EYE_DARK); R(GOLD, 9, 13, 14, 1); }
    if (e === 'facemask') { S('#35313B', 17, [[9, 22], [9, 22], [9, 22], [10, 21], [11, 20]]); R('#5D5866', 10, 18, 8, 1); }
    if (e === 'visor') { R('#35D8C2', 9, 13, 14, 4); R('#B6FFF3', 10, 13, 5, 1); R('#1F9C8C', 9, 16, 14, 1); }
    if (e === 'goggles') { R('#6E4633', 8, 6, 16, 2); [10, 17].forEach((x) => { R(GOLD, x, 5, 5, 4); R('#7FD0E0', x + 1, 6, 3, 2); P(x + 1, 6, '#FFFFFF'); }); }
  }
  function backExtras(fit, bk) {
    if (fit.wings === 'fairy') { [['#CFEFFF', [[4, 7], [3, 7], [2, 8], [2, 8], [3, 8], [5, 9]], 19], ['#E6D3FF', [[4, 8], [3, 8], [3, 7], [4, 6]], 27]].forEach(([c, sp, y]) => { sp.forEach(([a, b], j) => { for (let x = a; x <= b; x++) both([[x, y + j]], (x + j) % 3 ? c : '#FFFFFF'); }); }); } else if (fit.wings) { const c = ramp(fit.wings === 'black' ? '#35313B' : '#FAF8F6'); [[6, 9], [3, 9], [2, 9], [1, 8], [1, 8], [2, 8], [2, 7], [3, 7], [3, 6], [4, 6]].forEach(([a, b], j) => { for (let x = a; x <= b; x++) both([[x, 20 + j]], (x + j) % 3 === 0 ? c.s : j < 2 ? c.l : c.b); }); }
    if (fit.cape) { const c = (bk ? fit.cape[0] : fit.cape[1]).r; for (let y = 24; y < 42; y++) { const a = Math.max(5, 9 - ((y - 24) >> 2)); for (let x = a; x <= 31 - a; x++) P(x, y, x === a || x === 31 - a ? fit.cape[0].r.b : x % 4 === 0 ? c.s : c.b); } }
  }

  /* ---------- BIỂU CẢM ---------- */
  const EX = {}; L.expr.forEach((x) => (EX[x.id] = L.get('expr', x.id).p)); EX.sing = L.parse('e=arc m=laugh');
  function faceNew(ap, ex, blink, Sk, Hc) {
    const E = EYE_DARK, Eb = EYES[ap.eye] || EYES[0], M = '#9A4A4A', Tg = '#E8707E', W1 = '#FFFFFF'; let e = ex.e; if (blink && e !== 'arc') e = 'closed';
    const st = ap.eyeShape || 'round';
    [11, 19].forEach((x, i) => {
      const out = i ? x + 2 : x - 1, dn = (l, c) => pts(l.map(([a, b]) => [x + a, b]), c); let k = e; if (k === 'wink') k = i ? 'arc' : 'open'; if (k === 'open') k = st === 'sharp' ? 'sharp' : st === 'big' ? 'big' : 'open';
      if (k === 'arc') dn([[-1, 15], [0, 14], [1, 14], [2, 15]], E); else if (k === 'closed') dn([[-1, 15], [0, 16], [1, 16], [2, 15]], E);
      else if (k === 'half') { dn([[-1 + i, 14], [0, 14], [1, 14], [1 + i, 14]], E); dn([[0, 15]], W1); dn([[1, 15]], E); dn([[0, 16], [1, 16]], Eb); } else if (k === 'sharp') { dn([[0, 14], [1, 14]], E); P(out, 13, E); P(out, 14, E); dn([[0, 15]], W1); dn([[1, 15]], E); dn([[0, 16], [1, 16]], Eb); } else if (k === 'wide') { dn([[-1 + i, 13], [0, 13], [1, 13], [1 + i, 13]], E); dn([[0, 14], [1, 14], [0, 15], [1, 15], [0, 16], [1, 16]], W1); dn([[i ? 0 : 1, 15]], E); dn([[i ? 1 : 0, 14]], W1); P(out, 14, W1); P(out, 15, W1); dn([[0, 17], [1, 17]], Sk.s); } else if (k === 'down') { dn([[-1 + i, 15], [0, 15], [1, 15], [1 + i, 15]], E); dn([[0, 16], [1, 16]], Eb); dn([[0, 14], [1, 14]], Sk.s); } else if (k === 'sleepy') { dn([[0, 14], [1, 14]], Sk.s); dn([[0, 15], [1, 15], [i ? 2 : -1, 15]], E); dn([[0, 16], [1, 16]], Eb); } else if (k === 'star') { dn([[0, 13], [1, 13], [-1, 14], [2, 14], [-1, 15], [2, 15], [0, 16], [1, 16]], E); dn([[0, 14], [1, 15]], W1); dn([[1, 14], [0, 15]], '#FFD34D'); } else { if (k === 'big') { dn([[0, 13], [1, 13]], E); } dn([[0, 14]], W1); dn([[1, 14], [0, 15], [1, 15]], E); dn([[0, 16], [1, 16]], Eb); if (k === 'big') P(out, 14, E); }
    });
    const br = ex.br, bc = Hc.s, yb = e === 'star' || e === 'wide' || e === 'big' ? 11 : 12;
    if (br === 'sad') pts([[11, yb + 1], [12, yb], [19, yb], [20, yb + 1]], bc); else if (br === 'angry') pts([[10, yb - 1 + 0], [11, yb], [12, yb + 1 > 13 ? 13 : yb], [19, yb], [20, yb], [21, yb - 1]], bc); else if (br === 'up') pts([[10, 12], [11, 11], [12, 11], [19, 11], [20, 11], [21, 12]], bc); else if (yb === 12) pts([[11, 12], [12, 12], [19, 12], [20, 12]], bc);
    if (ap.mark === 'freckles') pts([[10, 17], [12, 17], [19, 17], [21, 17]], Sk.s); else if (ap.mark === 'mole') P(21, 17, '#5A3A3A');
    const B = '#FF9FB0'; pts([[10, 18], [11, 18], [20, 18], [21, 18]], B); if (/blush/.test(ex.x || '')) pts([[9, 18], [22, 18]], B); if (ex.x === 'blush2') { pts([[9, 17], [10, 17], [11, 17], [12, 17], [19, 17], [20, 17], [21, 17], [22, 17], [12, 18], [19, 18]], '#FF8FA3'); }
    const mo = { smile: [[[14, 19], [15, 20], [16, 20], [17, 19]]], grin: [[[14, 19], [17, 19], [15, 20], [16, 20]], [[15, 19], [16, 19]]], laugh: [[[13, 18], [18, 18], [14, 19], [17, 19], [15, 20], [16, 20], [14, 18], [17, 18]], [[15, 19], [16, 19]], [[15, 18], [16, 18]]], smirk: [[[14, 20], [15, 20], [16, 19], [17, 19]]], wavy: [[[14, 20], [15, 19], [16, 20], [17, 19]]], small: [[[15, 19], [16, 19]]], flat: [[[14, 19], [15, 19], [16, 19], [17, 19]]], pout: [[[15, 19], [16, 19]], [[15, 20], [16, 20]]], tongue: [[[13, 18], [18, 18], [14, 19], [15, 19], [16, 19], [17, 19]], [[15, 20], [16, 20], [16, 21], [15, 21]]], o: [[[15, 19], [16, 19], [15, 20], [16, 20]], []], frown: [[[15, 19], [16, 19], [14, 20], [17, 20]]], catgrin: [[[13, 18], [14, 19], [15, 18], [16, 18], [17, 19], [18, 18]], [[15, 19], [16, 19]]], kiss: [[[16, 18], [17, 19], [16, 20]]] }[ex.m] || [[[15, 19], [16, 19]]];
    pts(mo[0], ex.m === 'flat' ? '#A87474' : M); if (mo[1]) pts(mo[1], Tg); if (mo[2]) pts(mo[2], W1); if (ex.m === 'tongue') P(15, 20, '#FF9FB0');
    if (ex.x === 'tear') both([[10, 17], [10, 18], [10, 19]], '#8CCBF5'), both([[10, 17]], '#D5EEFF');
  }
  function faceExtra(ex) { if (ex.x === 'heart') { pts([[25, 14], [27, 14], [24, 15], [25, 15], [26, 15], [27, 15], [28, 15], [25, 16], [26, 16], [27, 16], [26, 17]], '#F2557F'); } if (ex.x === 'spark') both([[5, 7], [4, 8], [6, 8], [5, 9], [5, 8]], '#FFD765'); }

  /* ---------- GHÉP ---------- */
  /* Tóc dùng tông sáng và tối gần màu gốc hơn vải để các lọn chuyển êm */
  const silk = new Map();
  const silky = (r) => { let v = silk.get(r); if (!v) { v = Object.assign({}, r, { l: mix(r.b, r.l, 0.55), s: mix(r.b, r.s, 0.8) }); silk.set(r, v); } return v; };
  LS.wants = (ap, expr, pose) => !!((ap.look && (ap.look.hair || ap.look.wear)) || EX[expr] || (pose && POSE[pose]));
  LS.render = function (ctx, ap, expr, frame, blink, pose) {
    const look = ap.look || {}, male = ap.g ? ap.g === 'Nam' : !!(look.g === 'Nam' || G.Sprites.STYLES.STYLES_M.includes(ap.hairStyle)), ps = POSE[pose] || {}, bk = !!ps.back;
    const Sk = SKIN[ap.skin] || SKIN[0], oy = frame >= 2 && !ps.sit ? 1 : 0, sway = frame === 1 || frame === 2 ? 1 : 0;
    const lay = () => SK.grid(), low = lay(), up = lay(), arms = lay(), head = lay(), behind = lay(), over = lay();
    const legs = ps.legs || [[0, 0], [0, 0]], fit = look.wear ? LS.outfit(look, male) : null;
    const lq = ps.l || AL, rq = ps.r || AR, hL = lq[lq.length - 1], hR = rq[rq.length - 1];
    // --- tóc ---
    let hairIt = look.hair && L.get(male ? 'hairM' : 'hairF', look.hair), Hc, C1, C, hp;
    if (hairIt) { C1 = color(look.hc || 'Natural black'); const C2 = color(look.hc2 || (C1.r.k > 0.5 ? 'Cotton candy pink' : 'Honey blonde')); hp = Object.assign({}, hairIt.p); hp._tie = color(look.tie || 'Crimson red').r; const bot = hp.b && hp.b !== 'none' && hp.L ? endOf(hp.L) : hp.up && hp.len ? Math.min(32, 10 + hp.len * 0.42) : 16; const C0 = dye(look.dye || 'Solid color', C1, C2, bot); C = (x, y, q) => silky(C0(x, y, q)); Hc = C1.r; } else Hc = HAIR[ap.hair] || HAIR[0];
    const hatFit = fit && fit.acc.find((a) => a.p.z === 'head' && !/tiara|veil/.test(a.p.k)), oldHat = ap.accessory === 'cap' || ap.accessory === 'beanie';
    const hatOn = !!hatFit, bangs = look.bangs || (hp && hp.bg ? un(hp.bg) : 'Wispy bangs'), oldAp = fit || hairIt ? Object.assign({}, ap, { accessory: fit || hairIt ? 'none' : ap.accessory }) : ap;
    void oldHat;
    // --- phía sau ---
    g = behind; if (fit) backExtras(fit, bk);
    const veil = fit && fit.acc.find((a) => a.p.k === 'veil'); if (veil) for (let y = 5; y < 43; y++) { const w = Math.min(12, 7 + (y - 5) * 0.35); for (let x = Math.ceil(15.5 - w); x <= 15.5 + w; x++) P(x, y, (x + y) % 4 === 0 ? '#FFFFFF' : '#EFE9F6'); }
    const hb = lay(); g = hb; if (hairIt) { if (male) hairM(hp, C, hatOn, 'back', C1, Sk); else hairBackF(hp, C, sway); } else SK.drawHairBack(hb, oldAp, Hc, 0, frame);
    // --- chân + trang phục ---
    g = low; const sl = []; let K0 = null;
    const bare = (h = 36) => [0, 1].forEach((i) => { const x = i ? 17 : 12, [dx, dy] = legs[i]; for (let y = h; y < 42; y++) { const s = Math.round((dx * (y - 35)) / 6); for (let k = 0; k < 3; k++) P(x + k + s, y + (y > 38 ? dy : 0), k === 2 ? Sk.s : Sk.b); } });
    if (!fit) { if (!ps.sit) { const t = lay(); SK.drawLegs(t, ap, Sk); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (t[y][x]) { const i = x < 16 ? 0 : 1, [dx, dy] = legs[i]; P(x + Math.round((dx * Math.max(0, y - 35)) / 7), y + (y > 38 ? dy : 0), t[y][x]); } } const t2 = lay(); SK.drawTorso(t2, ap, Sk, 0); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (t2[y][x] && !(y >= 25 && y <= 33 && (x < 10 || x > 21) && (ps.l || ps.r || bk)) && !(ps.sit && y > 33)) (y > 33 ? low : up)[y][x] = t2[y][x]; } else {
      const one = fit.one, ok = one && one.p.k, b = fit.bottom, bt = b && b.p, sock = fit.socks;
      if (!ps.sit) { bare(); if (sock) both([[12, 39], [13, 39], [14, 39], [12, 40], [13, 40], [14, 40], [12, 41], [13, 41], [14, 41]], '#F4EFEC'); if (fit.extra.includes('warmer')) both([[11, 38], [12, 38], [13, 38], [14, 38], [11, 39], [12, 39], [13, 39], [14, 39], [11, 40], [12, 40], [13, 40], [14, 40]], '#D7D3DC'), both([[12, 39], [14, 39], [11, 40], [13, 40]], '#A9A3B2'); }
      const boots = () => [0, 1].forEach((i) => shoesDraw(fit.shoes.p, fit.shoes.K, legs[i][0], legs[i][1], Sk, i === 1));
      if (!ps.sit) boots();
      g = up; skinTorso(Sk, one ? (ok === 'dress' ? 29 : 30) : bt && (bt.k === 'skirt' || bt.hi || /^over/.test(bt.k)) ? 31 : 32); g = low; const o = { Sk, back: bk };
      const topP = fit.top && fit.top.p; const sk = bt && bt.k === 'skirt', overall = bt && /^over/.test(bt.k);
      if (ok === 'dress') {
        const p = one.p, K = one.K; K0 = K; sl.push({ p, K }); const w = p.w || 69, y0 = p.nowaist ? 32 : w < 66 ? 30 : w > 74 ? 34 : 31;
        g = low; if (!ps.sit) skirt(p, K, Object.assign({ dress: 1, y0 }, o));
        g = up; if (p.nk === 'pina') { const q = part(st1('sl=long_nk=shirt_c=Pure_white')); sl[0] = q; topDraw(q.p, q.K, Sk, { rows: 8, back: bk }); both([[12, 24], [12, 25], [12, 26]], K.b); R(K, 12, 27, 8, 4); for (let y = 27; y < 31; y++) P(19, y, K.s); both([[12, 27]], GOLD); } else topDraw(Object.assign({}, p, { ft: p.ft || (p.nowaist ? '' : 'slim'), d: Object.assign({}, p.d, { belt: 0, sash: 0, tie: 0, lacehem: 0, asym: 0, wrap: 0 }) }), K, Sk, { rows: y0 - 24 + (p.nowaist ? 1 : 0), back: bk, dress: 1 });
        if (!p.nowaist && p.nk !== 'pina' && !p.d.sash && !p.d.belt) R(K.s, 11, y0 - 1, 10, 1);
        if (p.d.sash || p.d.belt) { R(p.d.sash ? K.C2.r.b : '#8A5A36', 11, y0 - 1, 10, 1); if (!bk) { if (p.d.sash) bowAt(17, y0 - 1, K.C2); else pts([[15, y0 - 1], [16, y0 - 1]], GOLD); } }
        if (p.d.wrap && !bk) { line(18, 25, 12, 30, K.s); bowAt(11, 30, K); }
      } else if (ok === 'jump' || ok === 'romp') {
        const p = one.p, K = one.K; K0 = K; sl.push({ p, K }); if (!ps.sit) { pants(p, K, legs, Sk); boots(); } g = up; topDraw(Object.assign({}, p, { ft: 'slim', d: {} }), K, Sk, { rows: 9, back: bk }); const c = p.d.sash ? K.C2.r : ramp(mix(K.b, '#3A2A30', 0.45)); R(c.b, 11, 31, 10, 1); if (!bk) bowAt(16, 31, c);
      } else if (ok && T[ok]) { const K = one.K; K0 = ok === 'hanbok' && !one.p.men ? solid(K.C2) : K; if (ok === 'sabai') sl.push({ p: { sl: 0, d: {} }, K }); else if (ok === 'saree') sl.push({ p: { sl: 'short', d: {} }, K: solid(K.C2) }); else sl.push({ p: Object.assign({}, one.p, { sv: ok === 'hanbok' ? 'bell' : one.p.sv, d: Object.assign({}, one.p.d) }), K, over: 0 }); if (!ps.sit) { T[ok](one.p, K, legs, Sk, 'low'); if (ok === 'aodai' || one.p.men || (ok === 'robe' && one.p.L < 110)) boots(); } g = up; T[ok](one.p, K, legs, Sk, 'up'); if (ps.sit) for (let y = 34; y < H; y++) for (let x = 0; x < W; x++) up[y][x] = null; } else {
        const K = b.K; K0 = K; if (fit.top) sl.push(fit.top);
        const tuck = topP && (sk || bt.hi || topP.ln === 'body') && topP.ft !== 'over' && (!topP.ln || topP.ln === 'body') && !topP.d.pep && !topP.d.asym;
        const dt = () => { g = up; topDraw(topP, fit.top.K, Sk, { rows: tuck ? 8 : 0, back: bk }); };
        const db = () => { if (ps.sit) return; g = low; if (sk) skirt(bt, K, o); else { pants(bt, K, legs, Sk); if (!(fit.shoes.p.k === 'boot' && fit.shoes.p.sh > 10 && String(bt.P).split(',')[2] <= 5)) boots(); else boots(); } };
        db(); dt(); if (overall) { g = up; R(K, 12, 27, 8, 6); for (let y = 27; y < 33; y++) P(19, y, K.s); R(K, 10, 32, 12, 2); both([[12, 24], [12, 25], [12, 26]], K.b); both([[12, 27]], GOLD); if (!bk) R(K.s, 14, 29, 4, 1); }
      }
      if (fit.vest) { g = up; const V = fit.vest.r; both([[11, 25], [12, 25], [12, 26], [13, 26], [13, 27], [13, 28], [14, 28], [14, 29]], V.b); S(V.b, 29, [[11, 20], [10, 21], [10, 21], [10, 21]]); pts([[15, 29], [15, 31]], '#F0D9A0'); }
      g = up; if (fit.neck && !bk) accBody({ z: 'neck', k: fit.neck[0] }, fit.neck[1], Sk, { hL, hR });
      if (fit.jacket) { jacketDraw(fit.jacket.p, fit.jacket.K, { back: bk, suit: fit.suit }); sl.push(Object.assign({ over: fit.jacket.p.ft === 'over' || fit.jacket.p.d.puffy ? 2 : 1 }, fit.jacket)); if (fit.neck && fit.neck[0] === 'bow' && !bk) accBody({ z: 'neck', k: 'bow' }, fit.neck[1], Sk, { hL, hR }); if (ps.sit) for (let y = 34; y < H; y++) up[y] = up[y].map(() => null); }
      if (fit.sash && !bk) for (let i = 0; i < 9; i++) { P(11 + i, 24 + i, fit.sash.r.b); P(12 + i, 24 + i, fit.sash.r.s); } if (fit.stole && !bk) { R(fit.stole.r.b, 18, 24, 2, 13); for (let y = 26; y < 37; y += 3) P(18, y, fit.stole.r.l); } if (fit.sporran && !bk) { R('#B98A58', 14, 35, 4, 2); pts([[14, 37], [17, 37]], '#6E4633'); } if (fit.cape && !bk) { both([[9, 24], [10, 24], [11, 24], [9, 25], [10, 25]], fit.cape[0].r.b); pts([[14, 24], [17, 24]], GOLD); }
    }
    // --- ngồi ---
    if (ps.sit) {
      g = low; const oldC = CLOTH[ap.bottom] || CLOTH[9], K = K0 || { px: (x, y, t) => oldC[t], l: oldC.l, b: oldC.b, s: oldC.s }; const pantsOn = fit ? (fit.bottom ? fit.bottom.p.k === 'pants' || fit.bottom.p.k === 'over' : fit.one && /jump|aodai/.test(fit.one.p.k)) || (fit.one && fit.one.p.L > 100) : ap.bottomType === 'pants'; const shin = pantsOn ? K : { px: (x, y, t) => (t === 's' ? Sk.s : Sk.b) };
      const shoe = (x, y, r) => { const q = fit ? fit.shoes.K : { b: SK.SHOES[ap.shoes].b, s: SK.SHOES[ap.shoes].s, l: SK.SHOES[ap.shoes].l }; R(q.b, x, y, 4, 2); R(q.s, x, y + 1, 4, 1); P(x + (r ? 1 : 2), y, q.l); };
      if (ps.sit === 'chair') { R('#C99A6B', 7, 35, 18, 2); R('#8A6142', 7, 36, 18, 1); both([[8, 37], [8, 38], [8, 39]], '#8A6142'); R(K, 10, 33, 5, 3); R(K, 17, 33, 5, 3); R(K, 10, 35, 5, 1, 's'); R(K, 17, 35, 5, 1, 's'); R(K, 15, 33, 2, 1, 's'); R(shin, 11, 36, 3, 2); R(shin, 18, 36, 3, 2); P(13, 36, shin.px(13, 36, 's')); P(20, 36, shin.px(20, 36, 's')); shoe(10, 38); shoe(18, 38, 1); }
      if (ps.sit === 'floor') { S(K, 33, [[9, 22], [6, 25], [5, 26], [6, 25]]); R(K, 6, 36, 20, 1, 's'); line(15, 34, 8, 35, K.s); line(16, 34, 23, 35, K.s); P(7, 34, K.l); if (!pantsOn) { R(Sk.b, 8, 35, 4, 1); R(Sk.b, 20, 35, 4, 1); } shoe(12, 35); shoe(17, 35, 1); }
      if (ps.sit === 'squat') { S(K, 32, [[8, 23], [7, 24], [7, 24], [8, 23]]); R('#2B1D1D', 15, 34, 2, 3); P(8, 33, K.l); P(18, 33, K.l); both([[13, 33], [14, 34]], K.s); R(shin, 8, 36, 4, 1); R(shin, 20, 36, 4, 1); shoe(8, 37); shoe(20, 37, 1); }
      if (ps.sit === 'side') { S(K, 33, [[9, 22], [9, 24], [9, 26], [10, 26]]); R(K, 10, 36, 16, 1, 's'); line(16, 34, 24, 35, K.s); R(shin, 24, 35, 3, 1); shoe(25, 35, 1); }
    }
    // --- tay ---
    const F0 = { sl: [], bot: K0 && K0.s }; if (fit) F0.sl = sl; const gl = fit && fit.acc.find((a) => a.p.z === 'hand'); const useOldArms = !fit && !ps.l && !ps.r && !bk;
    if (!fit) { const c = CLOTH[ap.top] || CLOTH[0], long = /hoodie|jacket|idol|sweater|plaid|uniform|varsity|cardigan|vest|denim|aodai|turtleneck|blazer|sweatshirt|suit|coat/.test(ap.outfit); const inn = /varsity|vest|pinafore/.test(ap.outfit) ? CLOTH[ap.inner] : c; F0.sl = ap.outfit === 'tank' ? [] : [{ p: { sl: long ? 'long' : 'short', d: {} }, K: { px: (x, y, t) => inn[t], l: inn.l, b: inn.b, s: inn.s, C2: { r: inn } } }]; F0.bot = (CLOTH[ap.bottom] || CLOTH[9]).s; }
    const A = (q, right, ov) => { const h = ps.h || (right ? ps.hr : ps.hl), fr = ps.f && q !== AL && q !== AR; g = ov ? over : up; if (ov) { drawArm(q, right, Sk, F0, h, false, gl); } else drawArm(q, right, Sk, F0, h, fr, gl); };
    if (!useOldArms) { if (!ps.ol) A(lq, false); if (!ps.or) A(rq, true); }
    if (fit) { g = up; fit.acc.filter((a) => !/^(head|band|hair|eye|ear|hand)$/.test(a.p.z)).forEach((a) => accBody(a.p, a.C, Sk, { hL, hR, back: bk })); if (fit.extra.includes('pompom')) [hL, hR].forEach(([x, y]) => { for (let j = -1; j < 4; j++) for (let i = -2; i < 4; i++) if (Math.abs(i - 0.5) + Math.abs(j - 1) < 4) P(x + i, y + j, (i + j) % 2 ? '#E5505A' : '#FFFFFF'); }); }
    if (ps.mid === 'heart') { g = up; pts([[13, 26], [14, 25], [17, 25], [18, 26], [12, 27], [19, 27], [13, 29], [18, 29], [14, 30], [17, 30], [15, 31], [16, 31]], Sk.b); pts([[14, 26], [15, 27], [16, 27], [17, 26], [13, 27], [13, 28], [18, 27], [18, 28], [14, 29], [17, 29], [15, 30], [16, 30]], Sk.s); R('#F2557F', 14, 27, 4, 2); pts([[15, 29], [16, 29]], '#F2557F'); }
    // --- đầu ---
    g = head; const ex = EX[expr] || (ps.expr ? EX[ps.expr] : null);
    SK.drawHead(head, Sk, 0);
    if (fit) { const c = fit.jacket && /turtle|mandhi|mand/.test(fit.jacket.p.nk) && fit.jacket.p.d.close ? fit.jacket : fit.top || fit.one; if (c && !bk) collarHigh(c.p.k === 'aodai' ? 'mandhi' : c.p.nk, c.K); } else SK.drawCollar(head, ap, 0);
    if (!bk) { const f = lay(); g = f; if (ex) faceNew(ap, ex, blink, Sk, Hc); else SK.drawFace(f, ap, expr, blink, 0, Sk, Hc); g = head; const t = ps.turn || 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (f[y][x]) P(x + t, y, f[y][x]); }
    const bareHead = head.map((r) => r.slice());
    g = head; if (hairIt) { if (male) hairM(hp, C, hatOn, 'front', C1, Sk); else hairFrontF(hp, C, bangs, hatOn); } else SK.drawHairFront(head, oldAp, Hc, 0, frame);
    if (bk) { // quay lưng: gáy phủ tóc, chừa nửa mặt phía ngoái lại
      const cc = (x, y, t) => (C ? C(x, y, 'back')[t] : Hc[t]), s = ps.side; const end = male ? 18 : 20;
      for (let y = 8; y <= end; y++) for (let x = 8; x <= 23; x++) { const q = (x - 15.5) * s; if (q > 1.5 && y > 11 && q < 7) continue; P(x, y, cc(x, y, mod(x, 4) === 0 && y > 9 ? 's' : 'b')); }
      const X = s > 0 ? 19 : 11; pts([[X, 14]], '#FFFFFF'); pts([[X + 1, 14], [X, 15], [X + 1, 15]], EYE_DARK); pts([[X, 16], [X + 1, 16]], EYES[ap.eye]); pts([[X, 12], [X + 1, 12]], Hc.s); pts([[X + s, 18], [X + s * 2, 18]], '#FF9FB0'); P(s > 0 ? 18 : 13, 19, '#9A4A4A');
      if (!male || (hp && hp.b)) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (hb[y][x] && y > end - 1) head[y][x] = hb[y][x];
    }
    const frontHair = SK.hairDiff(bareHead, head, Sk), hm = lay();
    if (fit) { ['ear', 'eye', 'band', 'hair', 'head'].forEach((z) => fit.acc.filter((a) => a.p.z === z).forEach((a) => accHead(a.p, a.C, { back: bk, turn: ps.turn }))); fit.extra.forEach((e) => extraHead(e, bk)); } else if (!bk) SK.drawAccessory(head, hairIt ? oldAp : ap, 0, expr);
    if (ps.mid === 'cheek') { g = over; pts([[4, 13], [6, 13], [4, 14], [5, 14], [6, 14], [5, 15], [25, 13], [27, 13], [25, 14], [26, 14], [27, 14], [26, 15]], '#F2557F'); }
    if (!useOldArms) { if (ps.ol) A(lq, false, true); if (ps.or) A(rq, true, true); }
    if (ex && !bk) { g = over; faceExtra(ex); }
    // --- ghép lớp ---
    const woven = hp && (/braid|band/.test(hp.up || '') || hp.b === 'strands' || hp.b === 'coil' || hp.b === 'afro' || hp.rows || hp.br || hp.dread || hp.tw || hp.crownbr || hp.braid || hp.coil);
    const tieC = hp && [hp._tie.l, hp._tie.b, hp._tie.s, GOLD, '#E5505A', '#2B1D1D'];
    const out = lay(), dy = ps.dy || 0, tilt = ps.tilt || 0, lean = ps.lean || 0;
    const put = (src, o2, isHead) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = src[y][x]; if (!c) continue; const X = x + (isHead && y < 21 ? Math.round((tilt * (21 - y)) / 16) : 0) + (lean && y < 34 ? Math.round((lean * (34 - y)) / 12) : 0), Y = y + dy + o2; if (X >= 0 && X < W && Y >= 0 && Y < H) { out[Y][X] = c; hm[Y][X] = !(tieC && tieC.includes(c)) && (src === hb ? c[0] === '#' : src === head && frontHair[y][x] === c); } } };
    if (!bk) { put(behind, oy); put(hb, oy, true); } put(low, 0); put(up, oy); if (bk) put(behind, oy); put(head, oy, true); put(over, oy); void arms;
    SK.softHair(out, hm, dy + oy, woven ? (hp.b === 'strands' || hp.rows ? 40 : 11) : 2.6);
    const o = SK.outline(out);
    SK.softEdge(o, out, hm);
    if (ex && !bk && ex.x === 'zzz') { g = o; pts([[25, 8], [26, 8], [27, 8], [26, 9], [25, 10], [26, 10], [27, 10]], '#7E9BE0'); pts([[28, 2], [29, 2], [30, 2], [31, 2], [30, 3], [29, 4], [28, 5], [29, 5], [30, 5], [31, 5]], '#5F7FD0'); }
    const wS = ps.dy < 0 ? [11, 20] : [9, 22]; for (let x = wS[0]; x <= wS[1]; x++) if (!o[44][x]) o[44][x] = SHADOW; for (let x = wS[0] + 2; x <= wS[1] - 2; x++) if (!o[45][x]) o[45][x] = SHADOW;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (o[y][x]) { ctx.fillStyle = o[y][x]; ctx.fillRect(x, y, 1, 1); }
  };
})();
