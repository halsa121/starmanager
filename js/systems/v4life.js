/* V4 – Đời sống nghệ sĩ: quan hệ gia đình & hôn nhân, xin cưới (10 tim giữ 30 ngày), ly hôn,
   kế hoạch tăng chiều cao cho người dưới 18 tuổi, trò chuyện bạn cùng phòng, sự kiện ngẫu nhiên. */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;
  const A = () => G.Artists;
  const F = () => G.Fans;
  const Dr = () => G.Drama;

  /* ===================================================================
     GIA ĐÌNH
     a.family = { [id]: 'sibling' | 'parent' | 'child' | 'cousin' | 'spouse' | 'exspouse' }
     'parent' nghĩa là người kia là cha/mẹ của a; 'child' nghĩa là người kia là con của a.
     =================================================================== */
  const Fa = (G.Family = {});
  const MIRROR = { sibling: 'sibling', parent: 'child', child: 'parent', cousin: 'cousin', spouse: 'spouse', exspouse: 'exspouse' };
  const any = (id) => A().byId(id) || (G.Rivals && G.Rivals.artist(id)) || null;

  Fa.tag = (a, b) => (a && b && a.family ? a.family[b.id] || null : null);
  Fa.set = function (a, b, tag) {
    a.family = a.family || {}; b.family = b.family || {};
    if (tag) { a.family[b.id] = tag; b.family[a.id] = MIRROR[tag]; } else { delete a.family[b.id]; delete b.family[a.id]; }
  };
  /* Cùng huyết thống: không thể hẹn hò */
  Fa.blood = (a, b) => ['sibling', 'parent', 'child', 'cousin'].includes(Fa.tag(a, b));
  /* Nhãn hiển thị theo góc nhìn của a: "Anh ruột", "Mẹ", "Em họ", "Vợ", ... */
  Fa.label = function (a, b) {
    const t = Fa.tag(a, b);
    if (!t) return '';
    const older = A().age(b) > A().age(a) || (A().age(b) === A().age(a) && (b.dob.m < a.dob.m || (b.dob.m === a.dob.m && b.dob.d < a.dob.d)));
    const male = b.gender === 'Nam';
    if (t === 'sibling') return older ? (male ? 'Anh ruột' : 'Chị ruột') : 'Em ruột';
    if (t === 'cousin') return older ? (male ? 'Anh họ' : 'Chị họ') : 'Em họ';
    if (t === 'parent') return male ? 'Bố (cha con)' : 'Mẹ (mẹ con)';
    if (t === 'child') return `${male ? 'Con trai' : 'Con gái'} (${a.gender === 'Nam' ? 'cha con' : 'mẹ con'})`;
    if (t === 'spouse') return male ? 'Chồng (vợ chồng)' : 'Vợ (vợ chồng)';
    if (t === 'exspouse') return male ? 'Chồng cũ' : 'Vợ cũ';
    return D.FAMILY_TAGS[t].name;
  };
  Fa.icon = (a, b) => { const t = Fa.tag(a, b); return t ? D.FAMILY_TAGS[t].icon : ''; };
  /* Danh sách người thân còn tồn tại trong game */
  Fa.list = function (a) {
    return Object.keys(a.family || {}).map((id) => ({ o: any(id), tag: a.family[id] })).filter((x) => x.o);
  };
  const vn = (a) => a.nationality === 'Việt Nam';
  const surname = (a) => String(a.realName).split(' ')[0];
  const setSurname = (a, s) => { const p = String(a.realName).split(' '); p[0] = s; a.realName = p.join(' '); };

  /* Người mới (ứng viên / nghệ sĩ đối thủ) có thể là người thân của ai đó đã có trong game */
  /* Không phải ai cũng có người thân trong nghề: giới hạn tỷ lệ chung, mỗi người tối đa 1 mối quan hệ */
  const hasFam = (o) => Object.keys(o.family || {}).length > 0;
  Fa.room = function () {
    const s = G.state;
    const all = [...s.artists, ...(s.rivalArtists || [])];
    if (all.length < 6) return false;
    return all.filter(hasFam).length / all.length < (D.FAMILY_MAX_SHARE || 0.15);
  };
  Fa.maybeTie = function (a, p) {
    const s = G.state;
    if (!s || !a || hasFam(a) || !U.chance(p) || !Fa.room()) return null;
    const pool = [...s.artists, ...(s.rivalArtists || [])].filter((o) => o.id !== a.id && !hasFam(o));
    if (!pool.length) return null;
    const o = U.pick(pool);
    const ageA = A().age(a), ageO = A().age(o);
    const opts = [];
    if (Math.abs(ageA - ageO) <= 12 && a.nationality === o.nationality) opts.push('sibling', 'sibling');
    opts.push('cousin');
    if (ageO >= 36 && ageO - ageA >= 18 && a.nationality === o.nationality) opts.push('parent');
    if (ageA >= 24 && ageO >= 24 && !Fa.list(o).some((x) => x.tag === 'spouse') && !Dr().partnerOf(o)) opts.push('exspouse');
    const tag = U.pick(opts);
    if (tag === 'exspouse' && a.gender === o.gender) return null;
    Fa.set(a, o, tag);
    if ((tag === 'sibling' || tag === 'parent') && vn(a) && vn(o)) setSurname(a, surname(o));
    const pts = { sibling: U.ri(360, 580), parent: U.ri(430, 620), cousin: U.ri(150, 420), exspouse: U.ri(40, 160) }[tag];
    a.closeness[o.id] = pts; o.closeness[a.id] = pts;
    return { o, tag };
  };
  /* Một ngôi sao gạo cội của công ty đối thủ là cha/mẹ của nghệ sĩ a */
  Fa.veteranParent = function (child) {
    const s = G.state;
    if (!G.Rivals || !s.rivals.length) return null;
    const ag = U.pick(s.rivals);
    const p = G.Rivals.makeArtist(ag, true);
    const age = A().age(child) + U.ri(22, 30);
    p.dob.y = U.dateParts(s.day).y - age;
    p.reputation = U.ri(55, 90);
    ['acting', 'vocal'].forEach((k) => { p.stats[k] = U.clamp(p.stats[k] + U.ri(15, 30), 0, 98); });
    A().talentTop(p, true);
    if (vn(child) && vn(p)) setSurname(child, surname(p));
    p.nationality = child.nationality;
    p.veteran = true;
    p.debutDay = s.day - U.ri(12, 20) * 365 - U.ri(0, 364);
    s.rivalArtists.push(p);
    Fa.set(child, p, 'parent');
    child.closeness[p.id] = U.ri(450, 640); p.closeness[child.id] = child.closeness[p.id];
    return p;
  };
  /* Khi người thân lần đầu xuất hiện trước công chúng (ra mắt / công khai) thì lên báo */
  Fa.reveal = function (a) {
    if (!a || a.familyRevealed) return;
    const fam = Fa.list(a).filter(({ o }) => o.status === 'debuted' || o.publicized);
    if (!fam.length) return;
    a.familyRevealed = true;
    const { o, tag } = fam[0];
    const pool = D.FAMILY_NEWS[tag === 'child' ? 'parent' : tag];
    if (!pool) return;
    const [t, b] = U.pick(pool);
    const [x, y] = tag === 'child' ? [a, o] : tag === 'parent' ? [o, a] : [a, o];
    const fill = (str) => str.replace(/\{a\}/g, A().name(x)).replace(/\{b\}/g, A().name(y));
    G.Social.news({ title: fill(t), body: fill(b), heat: 45 + Math.min(30, (o.fans + a.fans) / 4000), tag: 'Gia đình', ref: F().ref(a.rival ? o : a), force: true });
  };

  /* Bọc các hàm tạo người mới để gắn quan hệ gia đình */
  Fa.install = function () {
    if (Fa.installed) return;
    Fa.installed = true;
    const Co = G.Company, Rv = G.Rivals;
    const tieAll = (list) => (list || []).forEach((a) => {
      if (a.family && Object.keys(a.family).length) return;
      if (U.chance(D.FAMILY_SPAWN.veteranParent || 0.015) && A().age(a) <= 20 && G.state.rivals.length && Fa.room()) { Fa.veteranParent(a); return; }
      Fa.maybeTie(a, D.FAMILY_SPAWN.candidate);
    });
    const rp = Co.refreshPool;
    Co.refreshPool = function (force) {
      const before = G.state.recruit;
      rp.call(Co, force);
      const r = G.state.recruit;
      if (r && r !== before) { tieAll(r.trainees); tieAll(r.artists); }
    };
    const pr = Co.payRefresh;
    Co.payRefresh = function () {
      const out = pr.call(Co);
      if (out.ok) tieAll(G.state.recruit.trainees);
      return out;
    };
    const mk = Rv.makeArtist;
    Rv.makeArtist = function (ag, debuted) {
      const a = mk.call(Rv, ag, debuted);
      if (G.state && !Rv.makingVeteran) Fa.maybeTie(a, D.FAMILY_SPAWN.rival);
      return a;
    };
  };

  /* ===================================================================
     HÔN NHÂN: hẹn hò + 10 tim giữ liên tục 30 ngày → xin cưới giám đốc
     =================================================================== */
  const Mr = (G.Marriage = {});
  Mr.married = (a, b) => Fa.tag(a, b) === 'spouse';
  Mr.spouseOf = (a) => { const x = Fa.list(a).find((y) => y.tag === 'spouse'); return x ? x.o : null; };
  Mr.ofAge = (a) => A().age(a) >= (D.MARRIAGE_AGE[a.gender] || 20);

  /* Mỗi tối: theo dõi số ngày giữ 10 tim với người yêu */
  Mr.daily = function () {
    const s = G.state;
    s.artists.forEach((a) => {
      const p = Dr().partnerOf(a);
      if (!p || Mr.married(a, p)) { a.loveSince = null; return; }
      if (p.rival || a.id < p.id || !s.artists.includes(p)) Mr.wobble(a, p); // mỗi đôi xét một lần
      const pts = a.closeness[p.id] || 0;
      if (pts < D.HEART_SOUL) { a.loveSince = null; return; }
      if (!a.loveSince || a.loveSince.id !== p.id) a.loveSince = { id: p.id, day: s.day };
      const held = s.day - a.loveSince.day;
      if (held < D.MARRIAGE_DAYS || a.askedMarry === p.id || (a.marryCooldown || 0) > s.day) return;
      if (!Mr.ofAge(a) || !Mr.ofAge(p) || a.datingBan > s.day) return;
      if (s.eventQueue.some((e) => e.type === 'marriage')) return;
      // Hai người cùng công ty: chỉ một người đứng ra xin phép
      if (!p.rival && s.eventQueue.some((e) => e.type === 'marriage' && e.artistId === p.id)) return;
      a.askedMarry = p.id;
      if (!p.rival) p.askedMarry = a.id;
      s.eventQueue.push({ type: 'marriage', artistId: a.id, otherId: p.id, critical: true });
    });
    // Đám cưới tới ngày
    (s.weddings || []).forEach((w) => {
      if (w.done || w.day > s.day) return;
      w.done = true;
      Mr.wed(w);
    });
    Mr.marriedDaily();
  };

  /* 10 tim rất khó giữ: bận rộn, mệt mỏi là dễ giận nhau và tụt tim, phải vun lại từ đầu */
  Mr.wobble = function (a, p) {
    const s = G.state;
    if ((a.closeness[p.id] || 0) < D.HEART_SOUL || a.askedMarry === p.id || (s.weddings || []).some((w) => !w.done && (w.a === a.id || w.b === a.id))) return;
    const rough = (x) => (x.rival ? 0 : (x.stress > 60 ? 0.04 : x.stress < 25 ? -0.02 : 0) + (x.mood < 45 ? 0.04 : x.mood > 80 ? -0.02 : 0));
    if (!U.chance(D.SOUL_SLIP + rough(a) + rough(p))) return;
    a.closeness[p.id] = D.HEART_SOUL - U.ri(10, 120); p.closeness[a.id] = a.closeness[p.id];
    [a, p].forEach((x) => { if (!x.rival && U.chance(0.6)) A().diary(x, U.pick(D.SOUL_DIARY).replace(/\{other\}/g, A().name(x === a ? p : a))); });
  };

  /* Giám đốc đồng ý: chọn ngày cưới (sau daysLater ngày) */
  Mr.approve = function (a, b, daysLater) {
    const s = G.state;
    s.weddings = s.weddings || [];
    // Ngày cưới trùng lịch làm việc thì dời sang ngày trống gần nhất (đang ở nhóm dự án thì được nghỉ hôm đó)
    const own = [a, b].filter((x) => !x.rival);
    const busy = (d) => own.some((x) => s.schedules.some((e) => e.artistId === x.id && e.workId && !['filming', 'cinetour', 'projectgroup'].includes(e.activity) && e.start <= d && e.end >= d));
    let day = s.day + daysLater;
    for (let d = day; d < day + 90; d++) if (!busy(d)) { day = d; break; }
    s.weddings.push({ id: U.uid('wd'), a: a.id, b: b.id, day, done: false });
    G.spend(D.WEDDING_COST, `Mừng cưới & truyền thông – ${A().name(a)}`);
    A().addCloseness(a, 'ceo', 60);
    a.mood = U.clamp(a.mood + 20, 0, 100);
    A().diary(a, `Sếp đồng ý cho em cưới ${A().name(b)}! Ngày cưới: ${U.fmtDate(day)}.`);
    own.forEach((x) => { G.Schedule.projectDayOff(x.id, day); G.Schedule.addWork(x.id, 'wedding', day, day, 'wedding_' + a.id); });
    if (!b.rival) { b.mood = U.clamp(b.mood + 15, 0, 100); A().addCloseness(b, 'ceo', 40); A().diary(b, `Sắp cưới ${A().name(a)} rồi, hồi hộp quá!`); }
    G.autosave();
    return day;
  };
  Mr.wed = function (w) {
    const s = G.state;
    const a = any(w.a), b = any(w.b);
    if (!a || !b) return;
    Dr().setBond(a, b, 'married');
    Fa.set(a, b, 'spouse');
    a.closeness[b.id] = Math.max(a.closeness[b.id] || 0, 940); b.closeness[a.id] = a.closeness[b.id];
    a.marriedDay = s.day; b.marriedDay = s.day;
    [a, b].forEach((x) => { if (!x.rival) { x.mood = U.clamp(x.mood + 25, 0, 100); A().diary(x, `Hôm nay em chính thức về chung nhà với ${A().name(x === a ? b : a)}. Hạnh phúc quá!`); } });
    const [t, body] = U.pick(b.outside ? D.MARRIAGE_NEWS.outside : D.MARRIAGE_NEWS.wedding);
    const fill = (x) => x.replace(/\{a\}/g, A().name(a)).replace(/\{b\}/g, G.Outsiders.alias(b, a)).replace(/\{company\}/g, s.ceo.companyName);
    G.Social.news({ title: fill(t), body: fill(body), heat: 70 + Math.min(25, (a.fans + b.fans) / 5000), tag: 'Gia đình', ref: F().ref(a), force: true });
    // Phản ứng của fan: idol trẻ có fandom cuồng nhiệt dễ mất fan, diễn viên thì ít ảnh hưởng hơn
    [a, b].forEach((x) => {
      if (x.rival) return;
      const idol = x.career !== 'actor' && A().age(x) < 27;
      const lose = Math.round(x.fanCasual * (idol ? U.rf(0.03, 0.08) : U.rf(0, 0.02)));
      const coreLose = idol && x.fandom && x.fandom.loyalty < 60 ? Math.round(x.fanCore * U.rf(0.02, 0.06)) : 0;
      F().add(x, -lose, -coreLose, Math.round((lose + coreLose) * 0.25));
      F().gain(x, Math.round(x.fans * (idol ? 0.01 : 0.03)), 0.05);
      if (x.fandom) x.fandom.loyalty = U.clamp(x.fandom.loyalty + (idol ? -4 : 2), 5, 100);
      x.reputation = U.clamp(x.reputation + (idol ? 0 : 2), 0, 100);
      x.marriageBacklash = idol ? s.day : null;
    });
    if (G.Media) G.Media.onWedding(a, b);
    G.UI && G.UI.toast(`💍 ${A().name(a)} và ${A().name(b)} đã chính thức kết hôn!`, 'ok');
  };
  /* Giám đốc phản đối */
  Mr.oppose = function (a, b) {
    const s = G.state;
    const lines = [];
    A().addCloseness(a, 'ceo', -90);
    a.mood = U.clamp(a.mood - 25, 0, 100);
    a.marryCooldown = s.day + 90;
    a.askedMarry = null;
    A().diary(a, `Sếp không đồng ý chuyện em cưới ${A().name(b)}. Em không biết phải làm sao nữa…`);
    lines.push(`💔 ${A().name(a)} giảm mạnh độ thân với bạn, tâm trạng −25.`);
    const r = Math.random();
    if (r < 0.3) {
      Dr().setBond(a, b, null);
      a.closeness[b.id] = Math.min(a.closeness[b.id] || 0, 400); b.closeness[a.id] = a.closeness[b.id];
      a.datingBan = s.day + 120;
      A().diary(a, `Em và ${A().name(b)} chia tay rồi.`);
      lines.push(`💔 Áp lực quá lớn, ${A().name(a)} và ${A().name(b)} đã chia tay.`);
    } else if (r < 0.48 && a.status === 'debuted') {
      Dr().scandal(a, 'dating', { other: G.Outsiders.alias(b, a), otherId: b.id, sev: 2 });
      const [t, body] = U.pick(D.MARRIAGE_NEWS.oppose);
      G.Social.news({ title: t.replace(/\{a\}/g, A().name(a)).replace(/\{company\}/g, s.ceo.companyName), body, heat: 75, tag: 'Scandal', ref: F().ref(a), force: true });
      lines.push('📰 Chuyện tình bị lộ ra ngoài, báo chí đưa tin rầm rộ.');
    } else if (r < 0.72 && a.status === 'debuted' && a.contract) {
      s.eventQueue.push({ type: 'terminate', artistId: a.id, reasons: ['dating'], critical: true });
      lines.push(`📜 ${A().name(a)} đòi chấm dứt hợp đồng trước hạn.`);
    } else {
      lines.push(`🙏 ${A().name(a)} tạm chấp nhận nhưng vẫn rất buồn.`);
    }
    G.autosave();
    return lines;
  };
  /* Vợ chồng: lâu lâu giận nhau; nếu sụt dưới 2 tim thì ly hôn */
  Mr.marriedDaily = function () {
    const s = G.state;
    s.artists.forEach((a) => {
      const b = Mr.spouseOf(a);
      if (!b || (b.id < a.id && !b.rival && s.artists.includes(b))) return; // mỗi cặp xét một lần
      if (U.chance(0.004 + (a.mood < 30 ? 0.01 : 0))) {
        const d = U.ri(30, 90);
        a.closeness[b.id] = Math.max(0, (a.closeness[b.id] || 0) - d); b.closeness[a.id] = a.closeness[b.id];
        A().diary(a, `Cãi nhau to với ${A().name(b)}. Về nhà không ai nói với ai câu nào.`);
      } else if (U.chance(0.05)) {
        a.closeness[b.id] = Math.min(D.HEART_CAP, (a.closeness[b.id] || 0) + U.ri(4, 12)); b.closeness[a.id] = a.closeness[b.id];
      }
      if ((a.closeness[b.id] || 0) < 200 || Dr().bond(a, b) === 'dislike') Mr.divorce(a, b);
    });
  };
  Mr.divorce = function (a, b) {
    const s = G.state;
    Dr().setBond(a, b, null);
    Fa.set(a, b, 'exspouse');
    [a, b].forEach((x) => { if (!x.rival) { x.mood = U.clamp(x.mood - 20, 0, 100); A().diary(x, `Em và ${A().name(x === a ? b : a)} đã ly hôn. Mọi thứ khép lại rồi.`); x.datingBan = s.day + 60; } });
    const [t, body] = U.pick(D.MARRIAGE_NEWS.divorce);
    const fill = (x) => x.replace(/\{a\}/g, A().name(a)).replace(/\{b\}/g, b.outside ? 'người bạn đời ngoài ngành' : A().name(b));
    G.Social.news({ title: fill(t), body: fill(body), heat: 72, tag: 'Gia đình', ref: F().ref(a), force: true });
    if (G.Media) G.Media.post('hongbien', `💔 ${fill(t)}. Ai còn tin vào tình yêu nữa không?`, a);
    G.UI && G.UI.toast(`💔 ${A().name(a)} và ${A().name(b)} đã ly hôn.`, 'warn');
  };

  /* ===================================================================
     CHIỀU CAO (chỉ người dưới 18 tuổi)
     a.growth = { nutrition: bool, sleep: bool, sessions: số buổi thể thao trong tháng, log: [] }
     =================================================================== */
  const Hg = (G.Height = {});
  Hg.eligible = (a) => A().age(a) < 18;
  Hg.plan = (a) => (a.growth = a.growth || { nutrition: false, sleep: false, sessions: 0, total: 0 });
  Hg.toggle = function (a, key, on) {
    if (!Hg.eligible(a)) return { ok: false, msg: 'Chỉ áp dụng cho người dưới 18 tuổi.' };
    const g = Hg.plan(a);
    if (key === 'nutrition' || key === 'sleep') g[key] = !!on;
    A().diary(a, on ? `Bắt đầu ${D.HEIGHT_PLANS[key].name.toLowerCase()}.` : `Dừng ${D.HEIGHT_PLANS[key].name.toLowerCase()}.`);
    G.autosave();
    return { ok: true };
  };
  /* Nội quy ngủ sớm: không được xếp lịch đêm */
  Hg.noNight = (a) => !!(a && a.growth && a.growth.sleep && Hg.eligible(a));
  /* Một buổi thể thao trên Lịch */
  Hg.session = function (a) { Hg.plan(a).sessions++; };
  /* Hồi thể lực thêm mỗi sáng */
  Hg.recoveryBonus = (a) => (a.growth && Hg.eligible(a) ? (a.growth.nutrition ? 2 : 0) + (a.growth.sleep ? 3 : 0) : 0);
  /* Cuối tháng: thu phí dinh dưỡng, tính chiều cao tăng thêm */
  Hg.monthly = function () {
    const s = G.state;
    s.artists.forEach((a) => {
      const g = a.growth;
      if (!Hg.eligible(a)) {
        if (g && (g.nutrition || g.sleep)) { g.nutrition = false; g.sleep = false; A().diary(a, 'Đã đủ 18 tuổi, kết thúc kế hoạch tăng chiều cao.'); }
        if (g) g.sessions = 0;
        return;
      }
      const age = A().age(a);
      // Tăng trưởng tự nhiên: con gái chậm lại sau 15, con trai sau 17
      const late = a.gender === 'Nữ' ? age >= 15 : age >= 17;
      let cm = U.rf(0.05, late ? 0.15 : 0.35);
      const parts = [];
      if (g && g.sleep) { cm *= 1.4; cm += 0.05; parts.push('ngủ sớm'); }
      if (g && g.nutrition) {
        G.spend(D.HEIGHT_PLANS.nutrition.cost, `Dinh dưỡng tăng chiều cao – ${A().name(a)}`);
        cm += U.rf(...D.HEIGHT_PLANS.nutrition.gain); parts.push('dinh dưỡng');
      }
      if (g && g.sessions > 0) {
        const k = U.clamp(g.sessions / D.HEIGHT_SPORT_FULL, 0, 1);
        const [lo, hi] = D.HEIGHT_PLANS.sports.gain;
        cm += (lo + (hi - lo) * U.rf(0, 1)) * k; parts.push(`${g.sessions} buổi thể thao`);
      }
      const max = D.HEIGHT_MAX[a.gender] || 190;
      if (a.height >= max) cm = Math.min(cm, 0.05);
      cm = Math.round(cm * 10) / 10;
      if (g) g.sessions = 0;
      if (cm <= 0) return;
      if (g && parts.length && cm >= 0.3 && G.Inbox.send && U.chance(0.6)) G.Inbox.send(a, 'v5grow', { cm: String(cm).replace('.', ',') });
      const before = a.height;
      a.height = Math.round((a.height + cm) * 10) / 10;
      // Cân nặng tăng nhẹ theo chiều cao để BMI (ẩn) được tính lại tự nhiên
      a.weight = Math.round((a.weight + cm * 0.35) * 10) / 10;
      if (g) g.total = Math.round(((g.total || 0) + cm) * 10) / 10;
      if (parts.length || cm >= 0.3) A().diary(a, `Đo chiều cao cuối tháng: ${String(before).replace('.', ',')} → ${String(a.height).replace('.', ',')} cm (+${String(cm).replace('.', ',')} cm${parts.length ? ` nhờ ${parts.join(', ')}` : ''}).`);
    });
  };

  /* ===================================================================
     BẠN CÙNG PHÒNG: lâu lâu có một cuộc trò chuyện đời thường
     =================================================================== */
  const Rm = (G.Roommate = {});
  Rm.pairs = function () {
    const out = [];
    G.Company.rooms().forEach((r) => {
      const ms = r.members.map((id) => A().byId(id)).filter((x) => x && A().available(x));
      for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) out.push([ms[i], ms[j]]);
    });
    return out;
  };
  /* Chọn kiểu hội thoại theo quan hệ, ngôn ngữ, thể lực/tâm trạng, chuyện gần đây */
  Rm.build = function (a, b) {
    const R = D.ROOMMATE;
    const pts = a.closeness[b.id] || 0;
    const tag = Fa.tag(a, b);
    let kind, lines, mood = 0, close = U.ri(...D.DORM_BOND.talk);
    if (!Dr().commonLang(a, b)) { kind = 'barrier'; lines = U.pick(R.barrier); close = U.ri(...D.DORM_BOND.talkHard); }
    else if (Dr().bond(a, b) === 'dislike') { kind = 'tense'; lines = U.pick(R.tense); close = U.chance(0.5) ? -U.ri(2, 6) : U.ri(...D.DORM_BOND.talkHard); mood = -2; }
    else if (tag === 'sibling' || tag === 'cousin') { kind = 'sibling'; lines = U.pick(R.sibling); }
    else if (a.stats.stamina < 30 || b.stats.stamina < 30 || a.mood < 30 || b.mood < 30) { kind = 'tired'; lines = U.pick(R.tired); mood = 3; }
    else {
      kind = 'friends';
      // Nhắc lại chuyện vừa xảy ra (nhật ký gần đây)
      const m = G.Memo && (G.Memo.last(a, 14) || G.Memo.last(b, 14));
      if (m && R.memo[m.t] && U.chance(0.6)) {
        const v = G.Memo.vars(m);
        lines = R.memo[m.t].map(([w, t]) => [w, t.replace(/\{title\}/g, v.title || 'dự án mới').replace(/\{partner\}/g, v.partner || 'nhãn hàng').replace(/\{city\}/g, v.city || 'nước ngoài')]);
        kind = 'memo';
      } else lines = U.pick(R.friends).slice();
      if (pts >= 400 && U.chance(0.5)) mood = 4;
      // Thêm một câu đúng "chất" MBTI
      const grp = D.MBTI_GROUP(a.mbti);
      if (R.mbti[grp] && U.chance(0.6)) lines = lines.concat([['a', U.pick(R.mbti[grp])], ['b', U.pick(['Ừ ha, nghe hay đó.', 'Đúng là cậu luôn!', 'Để mai tính nha, giờ buồn ngủ quá.', 'Được, mình theo cậu.'])]]);
    }
    const nameA = A().name(a), nameB = A().name(b);
    return { kind, a: a.id, b: b.id, lines: lines.map(([w, t]) => ({ who: w, text: t.replace(/\{a\}/g, nameA).replace(/\{b\}/g, nameB) })), close, mood };
  };
  Rm.apply = function (conv) {
    const a = A().byId(conv.a), b = A().byId(conv.b);
    if (!a || !b) return;
    A().addCloseness(a, b.id, conv.close);
    a.mood = U.clamp(a.mood + conv.mood, 0, 100); b.mood = U.clamp(b.mood + conv.mood, 0, 100);
    const txt = conv.kind === 'tense' ? `Ở chung phòng với ${A().name(b)} vẫn còn ngượng.` : conv.kind === 'barrier' ? `Tối nay nói chuyện với ${A().name(b)} toàn bằng tay chân với ứng dụng dịch, mà vui.` : `Tối nay tâm sự với ${A().name(b)} tới khuya.`;
    A().diary(a, txt);
    A().diary(b, txt.replace(A().name(b), A().name(a)));
  };
  Rm.daily = function () {
    const s = G.state;
    if (s.day - (s.lastRoommateDay ?? -99) < 9 || !U.chance(0.2)) return; // chuyện phòng ngủ chỉ thỉnh thoảng mới hiện lên
    const pairs = Rm.pairs();
    if (!pairs.length) return;
    const [a, b] = U.pick(pairs);
    s.lastRoommateDay = s.day;
    s.eventQueue.push({ type: 'roommate', conv: Rm.build(a, b) });
  };

  /* ===================================================================
     SỰ KIỆN NGẪU NHIÊN (2–3 lựa chọn)
     Mỗi sự kiện: { key, cat, need(ctx) → ctx | null, text(ctx), choices: [{ label, desc, fx(ctx) → lines }] }
     =================================================================== */
  const Ev = (G.RandomEv = {});
  const pub = (a) => a.status === 'debuted' || a.publicized;
  const avail = () => G.state.artists.filter((a) => A().available(a));
  /* Hôm nay và ngày mai chưa vướng công việc nào (để nhận việc gấp) */
  const idle = (a) => !G.Schedule.workDays(a.id, G.state.day, G.state.day + 1);
  const nm = (a) => A().name(a);
  const money = (n) => U.money(n);
  const gainFans = (a, n, core = 0.12) => F().gain(a, n, core);
  const rivalSenior = () => {
    const s = G.state;
    const pool = (s.rivalArtists || []).filter((r) => G.Rivals.isPublic(r) && r.reputation >= 25).sort((x, y) => y.fans - x.fans);
    return pool.length ? U.pick(pool.slice(0, 5)) : null;
  };

  Ev.LIB = [
    /* ---------- Viral & may mắn ---------- */
    {
      key: 'leak', cat: 'Viral', icon: '📹',
      need: () => { const c = avail().filter(pub); return c.length ? { a: U.pick(c) } : null; },
      text: (c) => `Một đoạn clip ${nm(c.a)} tập nhảy trong phòng tập bị ai đó quay lén rồi đăng lên Phở bò. Chỉ sau một buổi sáng đã có hơn trăm nghìn lượt xem, ai cũng khen chăm và có nghề.`,
      choices: [
        { label: '🎬 Đăng bản đầy đủ chính thức', desc: 'Tận dụng độ hot · fan tăng mạnh, danh tiếng +2', fx: (c) => { const g = gainFans(c.a, 1200 + c.a.stats.dance * 40, 0.15); c.a.reputation = U.clamp(c.a.reputation + 2, 0, 100); G.Social.news({ title: `Clip tập nhảy của ${nm(c.a)} gây sốt, công ty tung luôn bản đầy đủ`, body: 'Cư dân mạng khen ngợi sự chăm chỉ và kỹ năng vững vàng.', heat: 48, tag: 'Tin nóng', ref: F().ref(c.a) }); return [`💗 +${g.toLocaleString('vi-VN')} fan`, '⭐ Danh tiếng +2']; } },
        { label: '🤫 Để fan tự lan truyền', desc: 'Không tốn gì · fan tăng vừa phải', fx: (c) => { const g = gainFans(c.a, 600 + c.a.stats.dance * 15); return [`💗 +${g.toLocaleString('vi-VN')} fan`]; } },
        { label: '🛑 Yêu cầu gỡ clip', desc: 'Giữ hình ảnh chỉn chu · nghệ sĩ hơi tiếc', fx: (c) => { c.a.mood = U.clamp(c.a.mood - 3, 0, 100); A().addCloseness(c.a, 'ceo', 3); return ['🛑 Clip đã được gỡ.', '😕 Tâm trạng −3, nhưng bạn ấy hiểu công ty muốn bảo vệ mình.']; } },
      ],
    },
    {
      key: 'senior', cat: 'May mắn', icon: '🤝',
      need: () => { const c = avail().filter(pub); const r = rivalSenior(); return c.length && r ? { a: U.pick(c), r } : null; },
      text: (c) => `Ở hậu trường một chương trình, ${nm(c.a)} nhanh tay đỡ giúp tiền bối ${nm(c.r)} khi bị vướng dây micro trước giờ lên sân khấu. Tiền bối cảm ơn rối rít và hỏi tên bạn ấy.`,
      choices: [
        { label: '📱 Mạnh dạn xin số làm quen', desc: 'Thân ngay 2 tim với tiền bối', fx: (c) => { c.a.closeness[c.r.id] = Math.max(c.a.closeness[c.r.id] || 0, 100 + U.ri(0, 40)); c.r.closeness[c.a.id] = c.a.closeness[c.r.id]; c.a.mood = U.clamp(c.a.mood + 8, 0, 100); A().diary(c.a, `Được tiền bối ${nm(c.r)} cho số điện thoại! Mơ cũng không dám nghĩ.`); return [`💗 ${nm(c.a)} và ${nm(c.r)} giờ đã 2 tim (Hơi thân).`, '😊 Tâm trạng +8']; } },
        { label: '🙇 Chỉ cúi chào lễ phép', desc: 'Được khen ngoan · danh tiếng +1', fx: (c) => { c.a.closeness[c.r.id] = Math.max(c.a.closeness[c.r.id] || 0, 40); c.r.closeness[c.a.id] = c.a.closeness[c.r.id]; c.a.reputation = U.clamp(c.a.reputation + 1, 0, 100); return [`🙇 ${nm(c.r)} khen ${nm(c.a)} lễ phép.`, '⭐ Danh tiếng +1']; } },
      ],
    },
    {
      key: 'street', cat: 'May mắn', icon: '🎯',
      need: () => { const c = avail().filter((a) => !G.Works.forArtist(a.id).length); return c.length ? { a: U.pick(c), pay: U.ri(4, 14) * 1e6 } : null; },
      text: (c) => `Đang đi mua trà sữa, ${nm(c.a)} bị một đạo diễn casting chặn lại xin số. Đoàn phim cần gấp một gương mặt mới cho vai khách mời, quay một ngày, thù lao khoảng ${money(c.pay)}.`,
      choices: [
        { label: '🎬 Nhận lời đi thử vai', desc: 'Diễn xuất càng cao càng dễ đậu', fx: (c) => { const ok = U.chance(U.clamp(0.35 + c.a.stats.acting / 150 + c.a.stats.visual / 300, 0.3, 0.9)); if (!ok) { c.a.stats.acting = Math.min(100, c.a.stats.acting + 1); return ['😅 Lần này chưa đậu, nhưng có thêm kinh nghiệm (Diễn xuất +1).']; } G.addIncome(Math.round(c.pay * W_share(c.a)), `Vai khách mời bất ngờ – ${nm(c.a)}`); const g = gainFans(c.a, 300 + c.a.stats.visual * 6); c.a.stats.acting = Math.min(100, c.a.stats.acting + 1); A().diary(c.a, 'Được mời đóng vai khách mời ngay trên phố! Một ngày quay mệt mà vui.'); return [`🎬 Đậu vai! Thù lao ${money(c.pay)}`, `💗 +${g.toLocaleString('vi-VN')} fan`, '📈 Diễn xuất +1']; } },
        { label: '🙅 Từ chối lịch sự', desc: 'Tập trung lịch tập hiện tại', fx: () => ['Đã cảm ơn đoàn phim và từ chối.'] },
      ],
    },
    {
      key: 'letter', cat: 'Viral', icon: '💌',
      need: () => { const c = avail().filter((a) => a.status === 'debuted'); return c.length ? { a: U.pick(c) } : null; },
      text: (c) => `Một bé fan tiểu học gửi thư tay nắn nót cho ${nm(c.a)}, trong thư vẽ cả chibi của bạn ấy. Ảnh lá thư đang được chia sẻ khắp Phở bò.`,
      choices: [
        { label: '✍️ Viết thư hồi âm', desc: 'Fandom gắn bó hơn · tâm trạng +6', fx: (c) => { if (c.a.fandom) c.a.fandom.loyalty = U.clamp(c.a.fandom.loyalty + 4, 0, 100); c.a.mood = U.clamp(c.a.mood + 6, 0, 100); const g = gainFans(c.a, 300, 0.3); return [`💗 +${g.toLocaleString('vi-VN')} fan`, c.a.fandom ? '🤝 Độ trung thành fandom +4' : '🤝 Người hâm mộ rất xúc động', '😊 Tâm trạng +6']; } },
        { label: '📸 Chụp ảnh cảm ơn đăng lên', desc: 'Lan tỏa rộng hơn', fx: (c) => { const g = gainFans(c.a, 700); return [`💗 +${g.toLocaleString('vi-VN')} fan`]; } },
      ],
    },
    /* ---------- Đời thường & ký túc xá ---------- */
    {
      key: 'snack', cat: 'Ký túc xá', icon: '🍜',
      need: () => { const c = avail(); return c.length >= 1 ? { ms: U.pickN(c, Math.min(c.length, U.ri(1, 3))) } : null; },
      text: (c) => `11 giờ đêm, quản lý ký túc xá bắt gặp ${c.ms.map(nm).join(', ')} đang lén nấu mì cay và gọi gà rán. Bằng chứng còn nóng hổi trên bàn.`,
      choices: [
        { label: '📏 Phạt nhẹ cho nhớ', desc: 'Tâm trạng −5 · thân với bạn −3', fx: (c) => { c.ms.forEach((a) => { a.mood = U.clamp(a.mood - 5, 0, 100); A().addCloseness(a, 'ceo', -3); }); return ['📏 Cả nhóm bị phạt dọn phòng tập một tuần.', '😕 Tâm trạng −5']; } },
        { label: '🙈 Cho qua lần này', desc: 'Tâm trạng +5 · cân nặng tăng chút', fx: (c) => { c.ms.forEach((a) => { a.mood = U.clamp(a.mood + 5, 0, 100); a.weight = Math.round((a.weight + 0.6) * 10) / 10; }); return ['😋 Mọi người vui vẻ ăn hết.', '⚖️ Cân nặng +0,6 kg']; } },
        { label: '🍗 Ngồi ăn chung luôn', desc: 'Thân với bạn hơn · cân nặng tăng ít', fx: (c) => { c.ms.forEach((a) => { A().addCloseness(a, 'ceo', 10); a.mood = U.clamp(a.mood + 8, 0, 100); a.weight = Math.round((a.weight + 0.4) * 10) / 10; }); for (let i = 0; i < c.ms.length; i++) for (let j = i + 1; j < c.ms.length; j++) A().addCloseness(c.ms[i], c.ms[j].id, 6); G.spend(300000, 'Gà rán ăn khuya'); return ['🍗 Bữa khuya đáng nhớ nhất tháng!', '💗 Thân với bạn hơn', '😊 Tâm trạng +8']; } },
      ],
    },
    {
      key: 'ac', cat: 'Công ty', icon: '🥵',
      need: () => { const c = avail().filter((a) => { const x = G.Schedule.at(a.id, G.state.day, 2); return x && !x.lock && D.ACTIVITIES[x.activity].room && !D.ACTIVITIES[x.activity].work; }); return c.length ? { ms: c } : null; },
      text: () => 'Điều hòa phòng tập hỏng giữa trưa, nhiệt độ trong phòng lên tới 36 độ. Mọi người mồ hôi nhễ nhại, có bạn đã hoa mắt.',
      choices: [
        { label: '🔧 Gọi thợ sửa gấp', desc: 'Tốn 8.000.000₫ · mọi thứ bình thường', fx: () => { G.spend(8000000, 'Sửa điều hòa phòng tập'); return ['🔧 Thợ tới trong 30 phút, phòng mát lại rồi.']; } },
        { label: '🛋️ Cho nghỉ tập hôm nay', desc: 'Thể lực +10 · không tiến bộ hôm nay', fx: (c) => { c.ms.forEach((a) => { a.stats.stamina = U.clamp(a.stats.stamina + 10, 0, 100); a.mood = U.clamp(a.mood + 4, 0, 100); a.skipTrainDay = G.state.day; }); return ['🛋️ Cả phòng được nghỉ, ai cũng vui.', '💪 Thể lực +10']; } },
        { label: '💦 Ráng tập tiếp', desc: 'Thể lực −10 · dễ kiệt sức', fx: (c) => { c.ms.forEach((a) => { a.stats.stamina = U.clamp(a.stats.stamina - 10, 0, 100); a.mood = U.clamp(a.mood - 4, 0, 100); A().checkStamina(a); }); return ['💦 Mọi người cắn răng tập tiếp.', '😓 Thể lực −10']; } },
      ],
    },
    {
      key: 'cold', cat: 'Sức khỏe', icon: '🤧',
      need: () => { const c = avail().filter((a) => G.Works.forArtist(a.id).length); return c.length ? { a: U.pick(c) } : null; },
      text: (c) => `${nm(c.a)} bị cảm nhẹ, sổ mũi và hơi sốt ngay trước lịch quay sắp tới.`,
      choices: [
        { label: '🏥 Đưa đi khám ngay', desc: 'Tốn 1.500.000₫ · thể lực +10', fx: (c) => { G.spend(1500000, `Khám bệnh – ${nm(c.a)}`); c.a.stats.stamina = U.clamp(c.a.stats.stamina + 10, 0, 100); A().addCloseness(c.a, 'ceo', 5); return ['🏥 Bác sĩ kê thuốc, nghỉ một đêm là đỡ.', '💪 Thể lực +10']; } },
        { label: '💊 Uống thuốc rồi đi làm', desc: 'Thể lực −12 · có rủi ro', fx: (c) => { c.a.stats.stamina = U.clamp(c.a.stats.stamina - 12, 0, 100); c.a.mood = U.clamp(c.a.mood - 5, 0, 100); A().checkStamina(c.a); return ['💊 Vẫn đi làm nhưng mệt rõ.', '😓 Thể lực −12']; } },
        { label: '📞 Xin đoàn phim dời lịch', desc: 'Danh tiếng −1 · bạn ấy cảm kích', fx: (c) => { c.a.reputation = U.clamp(c.a.reputation - 1, 0, 100); c.a.stats.stamina = U.clamp(c.a.stats.stamina + 15, 0, 100); A().addCloseness(c.a, 'ceo', 10); return ['📞 Đoàn phim đồng ý nhưng hơi phiền lòng.', '⭐ Danh tiếng −1', '💗 Thân với bạn hơn']; } },
      ],
    },
    {
      key: 'blackout', cat: 'Ký túc xá', icon: '🕯️',
      need: () => { const p = Rm.pairs(); return p.length ? { pair: U.pick(p) } : null; },
      text: (c) => `Ký túc xá mất điện cả tối. ${nm(c.pair[0])} và ${nm(c.pair[1])} thắp nến ngồi kể chuyện ma, cười tới tận khuya.`,
      choices: [
        { label: '🔦 Gửi thêm đèn pin & đồ ăn', desc: 'Tốn 500.000₫ · thân nhau hơn', fx: (c) => { G.spend(500000, 'Đồ dùng khi mất điện'); A().addCloseness(c.pair[0], c.pair[1].id, 6); c.pair.forEach((a) => { a.mood = U.clamp(a.mood + 5, 0, 100); }); return ['🕯️ Một buổi tối đáng nhớ.', '💗 Hai bạn thân nhau hơn']; } },
        { label: '😴 Nhắc đi ngủ sớm', desc: 'Thể lực +5', fx: (c) => { c.pair.forEach((a) => { a.stats.stamina = U.clamp(a.stats.stamina + 5, 0, 100); }); A().addCloseness(c.pair[0], c.pair[1].id, 2); return ['😴 Ngủ sớm một hôm cũng tốt.', '💪 Thể lực +5']; } },
      ],
    },
    {
      key: 'bday', cat: 'Ký túc xá', icon: '🎂',
      need: () => { const s = G.state; const t = U.dateParts(s.day); const c = s.artists.filter((a) => a.dob.d === t.d && a.dob.m === t.m); return c.length ? { a: c[0] } : null; },
      text: (c) => `Hôm nay là sinh nhật ${nm(c.a)}! Cả ký túc xá đang lén chuẩn bị bánh kem bất ngờ.`,
      choices: [
        { label: '🎉 Tổ chức tiệc nhỏ', desc: 'Tốn 2.000.000₫ · mọi người vui vẻ', fx: (c) => { G.spend(2000000, `Tiệc sinh nhật – ${nm(c.a)}`); G.state.artists.forEach((o) => { o.mood = U.clamp(o.mood + 4, 0, 100); if (o.id !== c.a.id) A().addCloseness(c.a, o.id, 6); }); A().addCloseness(c.a, 'ceo', 15); A().diary(c.a, 'Sinh nhật năm nay được mọi người tổ chức bất ngờ, cảm động muốn khóc!'); return ['🎂 Bữa tiệc ấm áp!', '💗 Mọi người thân nhau hơn']; } },
        { label: '📱 Đăng lời chúc lên Phở bò', desc: 'Fan vào chúc mừng', fx: (c) => { if (pub(c.a)) { const g = gainFans(c.a, 250, 0.3); return [`💗 +${g.toLocaleString('vi-VN')} fan vào chúc mừng`]; } return ['📱 Lời chúc được nhiều người thả tim.']; } },
      ],
    },
    /* ---------- Cơ hội bất ngờ ---------- */
    {
      key: 'replaceShow', cat: 'Cơ hội', icon: '🎤',
      need: () => { const c = avail().filter((a) => a.status === 'debuted' && a.stats.stamina >= 40 && idle(a)); return c.length ? { a: U.pick(c), show: U.pick(D.LAST_MINUTE_SHOWS), pay: U.ri(4, 12) * 10e6 } : null; },
      text: (c) => `Ban tổ chức "${c.show}" gọi gấp: nghệ sĩ chính vừa hủy diễn vì ốm, họ muốn ${nm(c.a)} lên thay ngay tối nay. Cát-xê ${money(c.pay)}, nhưng phải chạy lịch rất căng.`,
      choices: [
        { label: '🔥 Nhận ngay', desc: 'Tiền & fan nhiều · thể lực −25', fx: (c) => { G.addIncome(Math.round(c.pay * W_share(c.a)), `Diễn thay phút chót – ${c.show}`); c.a.stats.stamina = U.clamp(c.a.stats.stamina - 25, 0, 100); const g = gainFans(c.a, 1500 + c.a.stats.vocal * 25); c.a.reputation = U.clamp(c.a.reputation + 2, 0, 100); A().checkStamina(c.a); G.Social.news({ title: `${nm(c.a)} lên thay phút chót ở "${c.show}", khán giả bất ngờ`, body: 'Màn trình diễn không có thời gian tập dượt nhưng vẫn rất chắc chắn.', heat: 44, tag: 'Biểu diễn', ref: F().ref(c.a) }); return [`💰 Cát-xê ${money(c.pay)}`, `💗 +${g.toLocaleString('vi-VN')} fan`, '⭐ Danh tiếng +2', '😓 Thể lực −25']; } },
        { label: '🙅 Từ chối', desc: 'Giữ sức cho lịch đã có', fx: () => ['Ban tổ chức tìm người khác.'] },
      ],
    },
    {
      key: 'replaceAd', cat: 'Cơ hội', icon: '📺',
      need: () => { const c = avail().filter((a) => pub(a) && a.stats.visual >= 45 && a.stats.stamina >= 30 && idle(a)); return c.length ? { a: U.pick(c), brand: U.pick(D.LAST_MINUTE_ADS), pay: U.ri(3, 9) * 10e6 } : null; },
      text: (c) => `Nhãn hàng ${c.brand} bị người mẫu hủy hợp đồng sát giờ quay quảng cáo. Họ thấy ảnh ${nm(c.a)} và hỏi có thể quay ngay ngày mai không, thù lao ${money(c.pay)}.`,
      choices: [
        { label: '📸 Nhận lời', desc: 'Thù lao cao · thể lực −15', fx: (c) => { G.addIncome(Math.round(c.pay * W_share(c.a)), `Quảng cáo thay thế – ${c.brand}`); c.a.stats.stamina = U.clamp(c.a.stats.stamina - 15, 0, 100); const g = gainFans(c.a, 500 + c.a.stats.visual * 10); A().checkStamina(c.a); G.Memo.add(c.a, 'job', { partner: c.brand }); return [`💰 Thù lao ${money(c.pay)}`, `💗 +${g.toLocaleString('vi-VN')} fan`, '😓 Thể lực −15']; } },
        { label: '🙅 Thôi để lần khác', desc: 'Không ảnh hưởng gì', fx: () => ['Đã từ chối khéo.'] },
      ],
    },
    {
      key: 'sponsor', cat: 'Cơ hội', icon: '🎚️',
      need: () => { const c = G.state.artists.filter(pub); return c.length ? { brand: U.pick(D.SPONSORS), a: U.pick(c) } : null; },
      text: (c) => `Thương hiệu thiết bị ${c.brand} muốn tặng công ty một bộ micro và loa kiểm âm, đổi lại ${nm(c.a)} đăng một bài cảm ơn trên Phở bò.`,
      choices: [
        { label: '🤝 Đồng ý', desc: 'Album tiếp theo chất lượng +4', fx: (c) => { G.state.studioGear = (G.state.studioGear || 0) + 4; if (G.Media) G.Media.post('anhsao', `📰 ${c.brand} đồng hành cùng ${G.state.ceo.companyName}, tặng thiết bị phòng thu cho các nghệ sĩ trẻ`, c.a); A().diary(c.a, `Đăng bài cảm ơn ${c.brand} đã tặng thiết bị phòng thu.`); return ['🎚️ Phòng thu có thiết bị mới!', '💿 Album sắp làm sẽ có chất lượng +4']; } },
        { label: '🙅 Từ chối', desc: 'Không muốn quảng cáo lộ liễu', fx: () => ['Đã từ chối khéo.'] },
      ],
    },
    {
      key: 'radio', cat: 'Cơ hội', icon: '📻',
      need: () => { const c = avail().filter((a) => a.status === 'debuted'); return c.length ? { a: U.pick(c) } : null; },
      text: (c) => `Một đài phát thanh nổi tiếng mời ${nm(c.a)} lên chương trình trò chuyện đêm khuya, phát trực tiếp lúc 23 giờ.`,
      choices: [
        { label: '🎙️ Nhận lời', desc: 'Danh tiếng +2 · thể lực −6', fx: (c) => { if (G.Height.noNight(c.a)) { c.a.reputation = U.clamp(c.a.reputation + 1, 0, 100); return ['🌙 Bạn ấy đang theo nội quy ngủ sớm nên đài đổi sang ghi âm trước.', '⭐ Danh tiếng +1']; } c.a.reputation = U.clamp(c.a.reputation + 2, 0, 100); c.a.stats.stamina = U.clamp(c.a.stats.stamina - 6, 0, 100); const g = gainFans(c.a, 300 + c.a.stats.improv * 6); return [`💗 +${g.toLocaleString('vi-VN')} fan`, '⭐ Danh tiếng +2', '😓 Thể lực −6']; } },
        { label: '😴 Để bạn ấy nghỉ', desc: 'Thể lực được giữ', fx: () => ['Đã hẹn đài dịp khác.'] },
      ],
    },
  ];
  function W_share(a) { return G.Works.share([a.id]); }

  Ev.daily = function () {
    const s = G.state;
    if (s.day - (s.lastRandomEv ?? -99) < D.RANDOM_EVENT_GAP || !U.chance(D.RANDOM_EVENT_CHANCE) || !s.artists.length) return;
    const recent = s.randomEvRecent || [];
    const pool = U.shuffle(Ev.LIB.filter((e) => !recent.includes(e.key)));
    for (const ev of pool) {
      const ctx = ev.need();
      if (!ctx) continue;
      s.lastRandomEv = s.day;
      s.randomEvRecent = [ev.key].concat(recent).slice(0, 9);
      const ids = {};
      Object.entries(ctx).forEach(([k, v]) => { ids[k] = Array.isArray(v) ? v.map((x) => (x && x.id ? x.id : x)) : v && v.id ? v.id : v; });
      s.eventQueue.push({ type: 'randomEv', key: ev.key, ctx: ids });
      return;
    }
  };
  /* Dựng lại ngữ cảnh từ id đã lưu (bản lưu có thể được nạp lại giữa chừng) */
  Ev.revive = function (ev) {
    const def = Ev.LIB.find((x) => x.key === ev.key);
    if (!def) return null;
    const ctx = {};
    for (const [k, v] of Object.entries(ev.ctx || {})) {
      if (Array.isArray(v)) { ctx[k] = v.map((id) => any(id)).filter(Boolean); if (!ctx[k].length) return null; }
      else if (typeof v === 'string' && /^(a|rv|f2)_/.test(v)) { ctx[k] = any(v); if (!ctx[k]) return null; }
      else ctx[k] = v;
    }
    return { def, ctx };
  };
})();

/* ===================================================================
   LÝ DO QUEN BIẾT: vì sao nghệ sĩ công ty khác quen nghệ sĩ của bạn
   a.meetWhy[otherId] = chuỗi mô tả (ghi lại khi lần đầu gặp)
   =================================================================== */
(function () {
  const G = window.G, U = G.U, D = G.D;
  const A = () => G.Artists;
  const Aq = (G.Acq = {});
  Aq.set = function (a, o, text) {
    if (!a || !o || !text) return;
    a.meetWhy = a.meetWhy || {};
    if (!a.meetWhy[o.id]) a.meetWhy[o.id] = text;
    if (!o.rival) { o.meetWhy = o.meetWhy || {}; if (!o.meetWhy[a.id]) o.meetWhy[a.id] = text; }
  };
  /* Lý do theo công việc đang làm hôm nay */
  Aq.fromWork = function (a, act) {
    const s = G.state;
    const w = G.Works.forArtist(a.id).find((x) => x.start <= s.day && x.end >= s.day);
    if (w) {
      if (w.kind === 'job') { const p = G.Works.partner(w.partnerId); return p ? `Cùng làm việc cho ${p.name}` : 'Gặp nhau khi đi làm quảng cáo'; }
      if (w.kind === 'acting') return `Đóng chung đoàn phim "${w.film || w.title}"`;
      if (w.kind === 'audition') return `Gặp nhau ở buổi thử vai "${(w.casting && w.casting.title) || 'phim mới'}"`;
      if (w.kind === 'show') return 'Gặp ở hậu trường một sân khấu âm nhạc';
      if (w.kind === 'reality') return `Quay chung show thực tế "${w.show}"`;
      if (w.kind === 'survival') return `Cùng thi "${w.show}"`;
      if (w.kind === 'tour') return 'Diễn chung một lễ hội trong lúc đi tour';
      if (w.kind === 'award') return 'Ngồi cùng bàn ở lễ trao giải cuối năm';
    }
    if (act === 'presscon') return 'Ngồi cạnh nhau ở một buổi họp báo';
    if (act === 'filming') return 'Gặp nhau ở trường quay';
    if (act === 'cinetour') return 'Đi chung chuyến giao lưu khán giả ở rạp';
    return '';
  };
  const hash = (str) => { let h = 0; for (const c of String(str)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  const FALLBACK = [
    'Học chung lớp năng khiếu hồi nhỏ',
    'Từng đi chung một lớp luyện thanh bên ngoài',
    'Quen qua một người bạn chung trong nghề',
    'Từng thi chung một cuộc thi hát cấp trường',
    'Gặp nhau ở một phòng tập nhảy thuê theo giờ',
    'Cùng tham gia một buổi từ thiện năm ngoái',
    'Hay chạm mặt ở đài truyền hình',
    'Từng cùng đi casting quảng cáo hồi chưa nổi',
  ];
  /* Lý do hiển thị: người thân > đã ghi lại > cùng công ty cũ > đồng hương > bạn học > ngẫu nhiên cố định */
  Aq.reason = function (a, o) {
    if (!a || !o) return '';
    if (G.Family && G.Family.tag(a, o)) return `${G.Family.label(a, o)} của ${A().name(a)}`;
    const w = (a.meetWhy && a.meetWhy[o.id]) || (o.meetWhy && o.meetWhy[a.id]);
    if (w) return w;
    const s = G.state;
    const ag = G.Rivals && G.Rivals.of(o);
    if (ag && a.prevAgency === ag.name) return `Từng là thực tập sinh cùng công ty ${ag.name}`;
    if (o.prevAgency && o.prevAgency === s.ceo.companyName) return `Từng là đồng nghiệp ở ${s.ceo.companyName}`;
    if (a.hometown && a.hometown === o.hometown) return `Đồng hương ${a.hometown}, quen nhau từ trước khi vào nghề`;
    const h = hash(a.id + o.id);
    if (a.nationality === o.nationality && Math.abs(A().age(a) - A().age(o)) <= 1 && h % 3 === 0) return 'Bạn học cùng trường cấp ba';
    return FALLBACK[h % FALLBACK.length];
  };
})();
