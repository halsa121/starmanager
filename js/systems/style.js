/* Tạo hình nghệ sĩ: tủ đồ, phối đồ tự động, trang phục sân khấu và thảm đỏ.
   - a.appearance.look : tóc + đồ thường ngày
   - a.looks.stage / a.looks.gala : đồ người chơi tự chọn cho sân khấu / thảm đỏ (không có thì công ty tự phối) */
(function () {
  const G = window.G, D = G.D, L = D.LOOK;
  const St = (G.Style = {});
  const HAIR_KEYS = ['hair', 'bangs', 'hc', 'hc2', 'dye', 'tie'];
  const CLOTH_KEYS = ['set', 'top', 'topC', 'topC2', 'topP', 'jacket', 'jacC', 'jacC2', 'jacP', 'bottom', 'botC', 'botC2', 'botP', 'shoes', 'shoesC', 'acc'];
  St.OCCASIONS = [['daily', '👕', 'Thường ngày'], ['stage', '🎤', 'Sân khấu'], ['gala', '🏆', 'Thảm đỏ']];

  /* Món chỉ dành cho nghệ sĩ từ 18 tuổi */
  const ADULT = {
    top: ['Tube top', 'Bandeau top', 'Halter top', 'Off-the-shoulder top', 'One-shoulder top', 'Cold-shoulder top', 'Corset top', 'Bustier top', 'Bralette top', 'Backless top', 'Cutout top', 'Mesh top', 'Camisole', 'Crop top', 'Lace top', 'Cowl neck top'],
    bottom: ['Mini skirt', 'Micro mini skirt', 'Slit skirt', 'Satin slip skirt', 'Pencil skirt', 'Bodycon dress', 'Slip dress', 'Mini dress', 'Cocktail dress', 'Off-shoulder dress', 'Halter dress', 'Strapless dress', 'One-shoulder dress', 'Dolphin shorts', 'Leather pants'],
    formal: ['Satin slip gown', 'Off-the-shoulder gown', 'Strapless gown', 'One-shoulder gown', 'Halter neck gown', 'Backless evening gown', 'High-slit evening gown', 'Sheath evening dress', 'Cocktail dress', 'Little black dress', 'Tuxedo dress', 'Wedding dress', 'Princess bridal gown', 'Mermaid bridal gown', 'Lace bridal gown', 'Minimalist satin wedding dress', 'Tea-length wedding dress'],
    trad: ['Japanese Uchikake', 'Chinese Xiuhefu'],
    stage: ['Steampunk brass corset set', 'Jazz cabaret fringe outfit', 'Gothic lace dark outfit'],
    shoes: ['Thigh-high boots', 'Stiletto heels', 'Platform heels'],
    acc: ['Bridal veil', 'Evening clutch'],
    pattern: ['Sheer mesh'],
    expr: ['Flirty gaze'],
  };
  const WEDDING = /wedding|bridal|Uchikake|Xiuhefu/i;
  const adult = {};
  Object.keys(ADULT).forEach((k) => (adult[k] = new Set(ADULT[k])));
  St.kindOk = (kind, id, minor) => !(minor && adult[kind] && adult[kind].has(id));
  St.minor = (a) => !!(a && a.dob && G.Artists.age(a) < 18);
  /* Danh mục của từng loại món theo giới tính và độ tuổi */
  St.items = function (kind, gender, minor) {
    const c = L.cats(gender), cat = c[kind] || kind;
    return (L[cat] || []).filter((x) => St.kindOk(kind, x.id, minor));
  };

  /* ---------- Ngẫu nhiên có hạt giống: cùng một người luôn ra cùng một bộ ---------- */
  St.rng = function (seed) {
    let h = 2166136261;
    const s = String(seed);
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  };
  const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];

  const SOFT = ['Pure white', 'Ivory', 'Cream', 'Beige', 'Light gray', 'Pastel pink', 'Baby blue', 'Lavender', 'Mint green', 'Butter yellow', 'Peach', 'Lilac', 'Sky blue', 'Coral'];
  const DEEP = ['Charcoal gray', 'Jet black', 'Navy blue', 'Burgundy', 'Forest green', 'Camel brown', 'Olive green', 'Teal', 'Plum', 'Royal blue'];
  const GALA = ['Crimson red', 'Navy blue', 'Jet black', 'Emerald green', 'Metallic gold', 'Pastel pink', 'Ivory', 'Royal blue', 'Lavender', 'Metallic silver', 'Wine red', 'Rose gold', 'Sky blue', 'Deep purple'];
  const PRINTS = ['Vertical stripes', 'Horizontal stripes', 'Plaid', 'Gingham', 'Polka dot', 'Floral print', 'Argyle', 'Star print', 'Heart print', 'Checkerboard'];
  const NATURAL = ['Natural black', 'Soft black', 'Blue black', 'Espresso black', 'Dark brown', 'Chocolate brown', 'Mocha brown', 'Chestnut brown', 'Ash brown', 'Milk tea brown', 'Honey brown', 'Auburn', 'Rose brown'];
  const FASHION = ['Platinum blonde', 'Ash blonde', 'Honey blonde', 'Strawberry blonde', 'Copper red', 'Cherry red', 'Pastel pink', 'Cotton candy pink', 'Rose gold', 'Lavender', 'Pastel purple', 'Denim blue', 'Pastel blue', 'Mint green', 'Ash gray', 'Silver gray', 'Apricot'];
  const RARE_HAIR = /afro|dread|cornrow|box braid|knotless|boho|senegalese|beehive|mohawk|sponge|induction|burr|flat top|hollywood|jellyfish|octopus|spiky bun|hairpin updo|french twist|chignon/i;
  const ODD_SHOES = /flip-flop|slides|clog|thigh|stiletto|platform heels|fisherman/i;
  const DYES = ['Ombre', 'Sombre', 'Highlights', 'Balayage', 'Money piece', 'Dip-dye tips', 'Peekaboo highlights', 'Underdye', 'Two-tone hair', 'Split-dye'];

  St.randomHair = function (gender, r = Math.random) {
    const list = L[L.cats(gender).hair].filter((x) => r() < 0.06 || !RARE_HAIR.test(x.id));
    const out = { hair: pick(r, list).id, hc: pick(r, r() < 0.72 ? NATURAL : FASHION) };
    if (gender === 'Nữ' && r() < 0.6) out.bangs = pick(r, L.bangs.slice(0, 11)).id;
    if (r() < 0.16) { out.dye = pick(r, DYES); out.hc2 = pick(r, FASHION); }
    out.tie = pick(r, ['Crimson red', 'Pastel pink', 'Baby blue', 'Jet black', 'Butter yellow']);
    return out;
  };
  St.randomClothes = function (gender, minor, r = Math.random) {
    const it = (k) => St.items(k, gender, minor);
    const o = {};
    const bottom = pick(r, it('bottom').filter((x) => !/gown|cheongsam|cocktail/i.test(x.id)));
    o.bottom = bottom.id;
    const tops = it('top').filter((x) => !/bodysuit|sweater vest|corset|bralette|bandeau|tube|bustier/i.test(x.id));
    o.top = pick(r, tops).id;
    o.topC = pick(r, r() < 0.68 ? SOFT : DEEP);
    if (r() < 0.22) { o.topP = pick(r, PRINTS); o.topC2 = pick(r, SOFT.includes(o.topC) ? DEEP : SOFT); }
    if (!/jean|denim|khaki|cargo/i.test(o.bottom) && r() < 0.55) o.botC = pick(r, SOFT.includes(o.topC) ? DEEP : SOFT);
    if (r() < 0.3) { const j = pick(r, it('jacket').filter((x) => !/tuxedo|kimono/i.test(x.id))); o.jacket = j.id; if (r() < 0.5 && !/denim|leather|varsity/i.test(j.id)) o.jacC = pick(r, r() < 0.5 ? SOFT : DEEP); }
    o.shoes = pick(r, it('shoes').filter((x) => !ODD_SHOES.test(x.id) && (gender === 'Nữ' || !/heel|flat|mary|mule|knee|strappy|espadrille/i.test(x.id)))).id;
    const acc = it('acc').filter((x) => x.g !== 'Lễ phục' && (gender === 'Nữ' || !/ribbon|scrunchie|headband|hairpin|hoop|drop ear|cat-eye|sun hat|bangle/i.test(x.id)));
    o.acc = [];
    if (r() < 0.45) o.acc.push(pick(r, acc).id);
    if (r() < 0.12) o.acc.push(pick(r, acc).id);
    return o;
  };

  /* Người mới trong thế giới: một phần để kiểu cũ, một phần dùng tủ đồ mới */
  St.freshen = function (ap, gender, age, rate = 0.55) {
    if (!ap) return ap;
    const minor = age < 18;
    const hair = Math.random() < rate, wear = Math.random() < rate;
    if (!hair && !wear) return ap;
    const look = { g: gender };
    if (hair) Object.assign(look, St.randomHair(gender));
    if (wear) Object.assign(look, St.randomClothes(gender, minor), { wear: 1 });
    ap.look = look;
    return ap;
  };

  /* ---------- Trang phục theo dịp ---------- */
  const seedOf = (a) => a.groupId || a.id;
  St.autoStage = function (a) {
    const minor = St.minor(a), r = St.rng('st' + seedOf(a));
    const pool = St.items('stage', a.gender, minor).filter((x) => a.gender === 'Nữ' || !/tulle|ribbon|ballet|cheerleader|sailor|tennis|princess|cabaret|corset/i.test(x.id));
    // Cả nhóm chung một chủ đề: chọn trong danh sách an toàn cho mọi thành viên
    const own = a.groupId && G.Company && G.state && G.Company.group(a.groupId);
    const safe = own && own.members.some((id) => St.minor(G.Artists.byId(id))) ? pool.filter((x) => St.kindOk('stage', x.id, true)) : pool;
    return { set: { k: 'stage', id: pick(r, safe).id } };
  };
  St.autoGala = function (a) {
    const minor = St.minor(a), year = G.state ? G.U.dayToDate(G.state.day).getUTCFullYear() : 0;
    const r = St.rng('ga' + a.id + year);
    if (r() < 0.12 && a.nationality === 'Việt Nam') return { set: { k: 'trad', id: a.gender === 'Nữ' ? 'Vietnamese Ao Dai' : "Vietnamese Men's Ao Dai" } };
    const it = pick(r, St.items('formal', a.gender, minor).filter((x) => !WEDDING.test(x.id)));
    const set = { k: 'formal', id: it.id };
    if (a.gender === 'Nữ' && !/black|velvet|sequin|lace|pantsuit|court/i.test(it.id)) set.c = pick(r, GALA);
    const acc = [];
    if (a.gender === 'Nữ') { if (r() < 0.5) acc.push(pick(r, ['Pearl drop earrings', 'Diamond choker', 'Pearl necklace'])); if (r() < 0.12) acc.push('Tiara'); } else if (r() < 0.4) acc.push(pick(r, ['Lapel brooch', 'Pocket square', 'Corsage']));
    return { set, acc };
  };
  const only = (o, keys) => { const x = {}; keys.forEach((k) => { if (o && o[k] !== undefined && o[k] !== null) x[k] = o[k]; }); return x; };
  St.hairOf = (look) => only(look, HAIR_KEYS);
  St.clothesOf = (look) => only(look, CLOTH_KEYS);
  /* Ngoại hình của a trong một dịp. dress: đồ đang thử (chưa lưu) */
  St.dressed = function (a, occ = 'daily', dress) {
    const ap = a.appearance;
    if (occ === 'now') occ = a.lookNow === 'stage' && a.looks && a.looks.stage ? 'stage' : 'daily'; // tạo hình mới nhất của nghệ sĩ (ảnh và bài đăng trên Phở bò)
    if ((occ === 'daily' && !dress) || St.isTrainee(a)) return ap;
    const base = ap.look || {};
    const cl = dress || (a.looks && a.looks[occ]) || (occ === 'stage' ? St.autoStage(a) : St.autoGala(a));
    return Object.assign({}, ap, { g: a.gender, look: Object.assign({ g: a.gender, wear: 1 }, St.hairOf(base), St.clothesOf(cl)) });
  };

  /* ---------- Thực tập sinh: chỉ mặc đồ tập và để tóc đen. Ra mắt thì trả lại đồ và màu tóc riêng (a.kit) ---------- */
  St.BLACKS = ['Jet black', 'Natural black', 'Soft black', 'Blue black', 'Charcoal black', 'Espresso black'];
  /* Nghệ sĩ tự do và người đang chờ gia hạn hợp đồng cũng mang trạng thái trainee nhưng không phải thực tập sinh */
  St.isTrainee = (a) => a.status === 'trainee' && !a.contract && !a.signFee && !a.debutDay;
  St.autoTrain = (a) => ({ set: { k: 'train', id: pick(St.rng('tr' + a.id), L.train).id } });
  const wearClothes = (a, clothes) => { // thay đồ, giữ nguyên tóc
    const look = Object.assign({ g: a.gender }, St.hairOf(a.appearance.look), clothes ? Object.assign({ wear: 1 }, clothes) : null);
    if (look.hair || look.wear) a.appearance.look = look; else delete a.appearance.look;
  };
  const fitsMinor = (c) => (!c.set || St.kindOk(c.set.k, c.set.id, true)) && ['top', 'jacket', 'bottom', 'shoes'].every((k) => !c[k] || St.kindOk(k, c[k], true)) && ['topP', 'jacP', 'botP'].every((k) => !c[k] || St.kindOk('pattern', c[k], true)) && (c.acc || []).every((x) => St.kindOk('acc', x.id || x, true));
  const isTrain = (look) => !!(look && look.set && look.set.k === 'train');
  St.sync = function (a) {
    if (!a || !a.appearance || !a.gender) return a;
    const ap = a.appearance;
    if (St.isTrainee(a)) {
      const look = ap.look || {}, k = (a.kit = a.kit || { own: null });
      if (!isTrain(look)) { if (look.wear) k.own = St.clothesOf(look); wearClothes(a, St.autoTrain(a)); } else wearClothes(a, { set: look.set });
      const lk = ap.look; // luôn có vì đang mặc đồ tập
      if (!k.dye) k.dye = { ap: [ap.hair, ap.tips, ap.streak], look: only(lk, ['hc', 'hc2', 'dye']) };
      ap.hair = 0; ap.tips = null; ap.streak = null;
      delete lk.hc2; delete lk.dye;
      if (!lk.hair) delete lk.hc; else if (!St.BLACKS.includes(lk.hc)) lk.hc = pick(St.rng('hc' + a.id), St.BLACKS);
    } else if (a.kit) {
      const k = a.kit;
      if (isTrain(ap.look)) wearClothes(a, k.own);
      if (k.dye) {
        [ap.hair, ap.tips, ap.streak] = k.dye.ap;
        if (ap.look && ap.look.hair) Object.assign(ap.look, k.dye.look);
      }
      delete a.kit;
    }
    // Tuổi có thể được chỉnh sau khi phối đồ, nên luôn kiểm tra lại ở bước cuối
    if (St.minor(a) && ap.look && ap.look.wear && !fitsMinor(St.clothesOf(ap.look))) wearClothes(a, St.randomClothes(a.gender, true));
    return a;
  };

  /* Bỏ các khóa rỗng để bản lưu gọn */
  St.clean = function (look) {
    const o = {};
    Object.keys(look || {}).forEach((k) => { const v = look[k]; if (v === undefined || v === null || v === '' || v === 0 || (Array.isArray(v) && !v.length)) return; o[k] = v; });
    return o;
  };
  St.save = function (a, draft) {
    const day = St.clean(draft.daily);
    const same = (x, y) => JSON.stringify(x || null) === JSON.stringify(y || null);
    const oldDay = St.clothesOf(a.appearance.look), oldStage = a.looks && a.looks.stage;
    if (day.hair || day.wear) a.appearance.look = Object.assign(day, { g: a.gender }); else delete a.appearance.look;
    St.sync(a);
    const looks = {};
    ['stage', 'gala'].forEach((k) => { if (draft[k]) looks[k] = St.clean(draft[k]); });
    if (Object.keys(looks).length) a.looks = looks; else delete a.looks;
    // Vừa đổi đồ nào thì Phở bò lấy theo đồ đó
    if (looks.stage && !same(looks.stage, oldStage)) a.lookNow = 'stage';
    else if (!looks.stage || !same(St.clothesOf(a.appearance.look), oldDay)) a.lookNow = 'daily';
  };
  /* Cả nhóm mặc cùng một bộ. Món nào thành viên không mặc được thì bỏ qua người đó. */
  St.matchGroup = function (a, occ, clothes) {
    const g = G.Company.groupOf(a);
    if (!g) return { n: 0, skip: 0 };
    let n = 0, skip = 0;
    g.members.map((id) => G.Artists.byId(id)).filter((x) => x && x !== a).forEach((x) => {
      const minor = St.minor(x), c = St.clothesOf(clothes);
      const sameG = x.gender === a.gender;
      const fits = c.set ? (c.set.k === 'stage' || c.set.k === 'train' || sameG) && St.kindOk(c.set.k, c.set.id, minor) : sameG && ['top', 'jacket', 'bottom'].every((k) => !c[k] || St.kindOk(k, c[k], minor));
      const notTrain = St.isTrainee(x) && !(occ === 'daily' && isTrain(c)); // thực tập sinh chỉ mặc đồ tập
      if (!fits || notTrain || (c.shoes && !St.kindOk('shoes', c.shoes, minor))) { skip++; return; }
      const copy = JSON.parse(JSON.stringify(c));
      if (occ === 'daily') x.appearance.look = Object.assign({ g: x.gender, wear: 1 }, St.hairOf(x.appearance.look), copy);
      else (x.looks = x.looks || {})[occ] = copy;
      n++;
    });
    return { n, skip };
  };
})();
