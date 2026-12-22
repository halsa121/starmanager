/* V6 – Tuyển sinh toàn cầu, sự kiện đại gia đình công ty, con của nghệ sĩ (thế hệ F2) */
(function () {
  const G = window.G, U = G.U, D = G.D;
  const A = () => G.Artists, F = () => G.Fans, Sc = () => G.Schedule, Co = () => G.Company;
  const fill = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m);
  const pub = (a) => a.status === 'debuted' || a.publicized;
  const vn = (n) => Math.round(n).toLocaleString('vi-VN');

  /* ======================= TUYỂN SINH TOÀN CẦU =======================
     s.globalAud = { land, start, ready, cost, pool: [ứng viên] | null, until } */
  const Gl = (G.Global = {});
  Gl.land = (k) => D.GLOBAL_LANDS.find((x) => x.key === k);
  Gl.now = () => G.state.globalAud || null;
  Gl.open = () => G.state.officeLevel >= D.GLOBAL_LEVEL;
  Gl.why = function () {
    const s = G.state, g = Gl.now();
    if (!Gl.open()) return `Mở khi công ty đạt cấp ${D.GLOBAL_LEVEL}`;
    if (g && !g.pool) return `Đoàn đang ở ${Gl.land(g.land).city}, về ngày ${U.fmtDM(g.ready)}`;
    if (g && g.pool && g.pool.length && s.day < g.until) return 'Đang có danh sách trúng tuyển chưa chốt';
    if (s.globalCool > s.day) return `Đoàn cần nghỉ, ${s.globalCool - s.day} ngày nữa đi tiếp được`;
    return null;
  };
  Gl.start = function (key) {
    const s = G.state, l = Gl.land(key), no = Gl.why();
    if (no) return { ok: false, msg: no + '.' };
    if (!G.canAfford(l.cost)) return { ok: false, msg: `Cần ${U.money(l.cost)}.` };
    G.spend(l.cost, `Tuyển sinh toàn cầu – ${l.city}`);
    s.globalAud = { land: key, start: s.day, ready: s.day + D.GLOBAL_DAYS, cost: l.cost, pool: null };
    s.globalCool = s.day + D.GLOBAL_GAP;
    G.Media.post('quocte', `🌐 ${s.ceo.companyName} mở vòng tuyển sinh tại ${l.city}, ${l.nation}. Hồ sơ nhận từ hôm nay.`, null, { pool: 'global' });
    G.autosave();
    return { ok: true, msg: `Đoàn tuyển sinh lên đường sang ${l.city}. Kết quả có ngày ${U.fmtDate(s.day + D.GLOBAL_DAYS)}.` };
  };
  /* Một bạn trúng tuyển: năng khiếu tốt hơn, nói tiếng mẹ đẻ, tiếng Việt còn yếu */
  Gl.make = function (l) {
    const a = A().generate(G.state.day, { nation: l.nation, talent: 0.35 });
    ['vocal', 'dance', 'improv', 'acting', 'visual'].forEach((k) => { a.stats[k] = U.clamp(a.stats[k] + (l.top.includes(k) ? U.ri(9, 17) : U.ri(2, 8)), 0, 78); });
    A().talentTop(a, true);
    a.languages = a.languages.filter((x) => !x.startsWith('Tiếng Việt'));
    if (U.chance(0.5)) a.languages.push('Tiếng Việt (cơ bản)');
    a.globalFrom = l.key;
    a.career = G.Career.pick(a);
    return a;
  };
  Gl.morning = function () {
    const s = G.state, g = Gl.now();
    if (!g) return;
    if (!g.pool && s.day >= g.ready) {
      const l = Gl.land(g.land);
      g.pool = Array.from({ length: U.ri(3, 4) }, () => Gl.make(l));
      g.until = s.day + D.GLOBAL_KEEP;
      s.eventQueue.push({ type: 'globalReady', land: g.land });
    } else if (g.pool && (!g.pool.length || s.day >= g.until)) s.globalAud = null;
  };
  Gl.sign = function (a) {
    const s = G.state, g = Gl.now();
    if (!g || !g.pool || !g.pool.includes(a)) return { ok: false, msg: 'Hồ sơ này không còn hiệu lực.' };
    if (!Co().hasRoom('trainee')) return { ok: false, msg: `Trụ sở chỉ nhận tối đa ${Co().capacity('trainee')} thực tập sinh.` };
    if (!G.canAfford(D.GLOBAL_FEE)) return { ok: false, msg: `Cần ${U.money(D.GLOBAL_FEE)}.` };
    G.spend(D.GLOBAL_FEE, `Đưa ${a.realName} về Việt Nam`);
    g.pool = g.pool.filter((x) => x !== a);
    A().recruit(a);
    // Chưa nói được tiếng Việt thì thời khóa biểu có sẵn một buổi học tiếng
    if ((G.Drama.langs(a)['Tiếng Việt'] ?? -1) < 1 && a.plan && D.LANG_CLASS_CHOICES.includes('Tiếng Việt')) { a.plan.lang = 'Tiếng Việt'; a.plan.wk[3] = 'langclass'; }
    A().diary(a, `Đáp máy bay xuống Việt Nam. Nóng! Mà ai cũng cười với mình.`);
    G.autosave();
    return { ok: true, msg: `${a.realName} đã ký làm thực tập sinh!` };
  };

  /* ======================= SỰ KIỆN CHUNG (hội thao, concert, quảng bá) =======================
     s.famEvents = [{ id, type, title, ids, day, end, slots, done }] */
  const Fm = (G.Family6 = {});
  Fm.list = () => (G.state.famEvents = G.state.famEvents || []);
  Fm.byId = (id) => (G.state.famEvents || []).find((x) => x.id === id) || null;
  Fm.push = function (ev) { const e = Object.assign({ id: U.uid('fam_'), done: false }, ev); Fm.list().push(e); return e; };
  /* Người có thể tham gia: không nằm viện, không nghỉ dài hạn, không ở nhóm dự án hay show sống còn */
  Fm.people = () => G.state.artists.filter((a) => A().available(a) && !G.ProjectGroup.away(a) && !G.Works.forArtist(a.id).some((w) => w.kind === 'survival' && w.type !== 'idol'));
  Fm.year = () => Fm.list().find((x) => (x.type === 'concert' || x.type === 'sports') && U.dateParts(x.day).y === U.dateParts(G.state.day).y) || null;
  Fm.why = function () {
    const y = Fm.year();
    if (y) return y.done ? 'Năm nay đã tổ chức rồi, hẹn sang năm' : `Đã hẹn ngày ${U.fmtDM(y.day)}`;
    if (Fm.list().some((x) => !x.done && x.type !== 'promo')) return 'Đang có một sự kiện chờ diễn ra';
    if (Fm.people().length < D.FAM_MIN) return `Cần ít nhất ${D.FAM_MIN} người đang hoạt động (hiện ${Fm.people().length})`;
    return null;
  };
  /* Chọn ngày cuối tuần đông đủ nhất trong hai tháng tới (cùng năm) */
  Fm.pick = function (key) {
    const s = G.state, f = D.FAM[key], ms = Fm.people(), y = U.dateParts(s.day).y, slots = D.SLOT_SETS[D.WORK_TIME[f.act]][0];
    let best = null;
    for (let d = s.day + f.wait; d < s.day + 63; d++) {
      if (!Sc().isWeekend(d) || U.dateParts(d).y !== y) continue;
      const ok = ms.filter((a) => d >= Sc().backDay(a.id) && !Sc().clashes(a.id, slots, d, d).length);
      if (ok.length >= D.FAM_MIN && (!best || ok.length > best.ids.length)) best = { day: d, ids: ok.map((a) => a.id), slots: slots.slice() };
    }
    return best;
  };
  Fm.sold = function (ids) {
    const s = G.state, ms = ids.map((id) => A().byId(id)).filter(Boolean), gs = s.groups.filter((g) => g.status === 'debuted' && g.members.some((id) => ids.includes(id)));
    const core = ms.reduce((t, a) => t + a.fanCore, 0) + gs.reduce((t, g) => t + g.fanCore * 0.6, 0), cas = ms.reduce((t, a) => t + a.fanCasual, 0) + gs.reduce((t, g) => t + g.fanCasual * 0.4, 0);
    return Math.round(Math.min(30000, 120 + core * 0.3 + cas * 0.016));
  };
  Fm.book = function (key) {
    const s = G.state, f = D.FAM[key], no = Fm.why();
    if (no) return { ok: false, msg: no + '.' };
    if (!G.canAfford(f.cost)) return { ok: false, msg: `Cần ${U.money(f.cost)}.` };
    const p = Fm.pick(key);
    if (!p) return { ok: false, msg: 'Chưa tìm được cuối tuần nào đủ năm người rảnh trong năm nay.' };
    if (key === 'concert' && !p.ids.some((id) => A().byId(id).status === 'debuted')) return { ok: false, msg: 'Concert cần ít nhất một nghệ sĩ đã ra mắt.' };
    G.spend(f.cost, f.name);
    const ev = Fm.push({ type: key, title: `${f.name} ${s.ceo.companyName}`, ids: p.ids, day: p.day, end: p.day, slots: p.slots, cost: f.cost });
    p.ids.forEach((id) => { Sc().clearTraining(id, p.day, p.day, p.slots); Sc().addWork(id, f.act, p.day, p.day, ev.id, p.slots); });
    p.ids.forEach((id) => A().diary(A().byId(id), key === 'concert' ? `Cả công ty sẽ đứng chung một sân khấu ngày ${U.fmtDM(p.day)}!` : `Chủ tịch mở hội thao ngày ${U.fmtDM(p.day)}. Phải tập kéo co gấp.`));
    if (key === 'concert') G.Social.news({ title: `${s.ceo.companyName} công bố concert đại gia đình`, body: `${p.ids.length} nghệ sĩ và thực tập sinh cùng góp mặt ngày ${U.fmtDate(p.day)}.`, heat: 48, tag: 'Âm nhạc', force: true });
    G.autosave();
    return { ok: true, ev, msg: `Đã chốt ${U.fmtDate(p.day)}, ${Sc().timeText(p.slots)}, ${p.ids.length} người tham gia.` };
  };
  Fm.evening = function () {
    const s = G.state;
    Fm.list().filter((e) => !e.done && s.day >= e.end).forEach((e) => {
      e.done = true;
      if (e.type === 'promo') { const lines = G.Label.promoDone(e); if (lines) G.note(`🤝 ${e.title}`, lines); return; }
      const ms = e.ids.map((id) => A().byId(id)).filter((a) => a && A().available(a) && !G.ProjectGroup.away(a));
      if (ms.length < 2) { G.note(`😶 ${e.title}`, ['Gần như không ai tới được, sự kiện phải hủy.']); return; }
      const lines = e.type === 'concert' ? Fm.concert(e, ms) : Fm.sports(e, ms);
      e.lines = lines; e.came = ms.map((a) => a.id);
      s.eventQueue.push({ type: 'famDone', id: e.id });
    });
    s.famEvents = Fm.list().filter((e) => !e.done || s.day - e.end < 400);
  };
  const posts = function (e, ms, key, n) {
    const s = G.state, stars = ms.filter(pub), names = () => { const p = U.pickN(stars.length > 1 ? stars : ms, 2); return { a: A().name(p[0]), b: A().name(p[1] || p[0]), company: s.ceo.companyName }; };
    let k = 0;
    U.shuffle(stars.slice()).slice(0, 6).forEach((x) => { if (k < n && G.Media.fansitePhoto(x, fill(U.pick(D.FAM_POST[key]), names()))) k++; });
    for (; k < Math.min(2, n); k++) G.Media.post(key === 'concert' ? 'fandom247' : 'hautruong', fill(D.FAM_POST[key][k % D.FAM_POST[key].length], names()), stars[0] || null, { force: true, k: 1.4, pool: 'praise' });
  };
  Fm.concert = function (e, ms) {
    const s = G.state, stars = ms.filter(pub), total = stars.reduce((t, a) => t + a.fans, 0);
    const skill = ms.reduce((t, a) => t + (a.stats.vocal + a.stats.dance) / 2, 0) / ms.length, q = U.clamp((skill / 55) * U.rf(0.9, 1.15) * G.Stress.workK(ms), 0.6, 1.4);
    const sold = Math.round(Fm.sold(ms.map((a) => a.id)) * Math.min(1.1, q)), rev = Math.round(sold * D.FAM.concert.ticket * 0.75 / 1e5) * 1e5;
    G.addIncome(rev, `Vé và goods – ${e.title}`);
    let fans = 0;
    // Fan của người này làm quen với người khác trong công ty
    stars.forEach((a) => { fans += F().gain(a, Math.min(20000, (total - a.fans) * 0.012) * q + 150 + (a.status === 'debuted' ? 250 : 0), 0.16); if (a.status === 'debuted') { a.reputation = U.clamp(a.reputation + (q > 1.05 ? 2 : 1), 0, 100); F().markActive(a); } });
    s.groups.filter((g) => g.status === 'debuted' && g.members.some((id) => e.ids.includes(id))).forEach((g) => { fans += F().gain(g, Math.min(16000, total * 0.01) * q, 0.16); F().markActive(g); });
    ms.forEach((a) => { a.mood = U.clamp(a.mood + 12, 0, 100); A().diary(a, U.pick(D.FAM_DIARY.concert)); G.Memo.add(a, 'show', { title: 'concert đại gia đình', what: 'concert đại gia đình', concert: true }); });
    for (let i = 0; i < ms.length; i++) { const o = U.pick(ms.filter((x) => x !== ms[i])); A().addCloseness(ms[i], o.id, 8); }
    s.prestige = U.clamp((s.prestige ?? 50) + 4, 0, 100);
    posts(e, ms, 'concert', 4);
    G.Social.news({ title: `${e.title} lấp đầy ${vn(sold)} chỗ`, body: `${ms.length} nghệ sĩ và thực tập sinh khép lại đêm diễn bằng một bài hát chung.`, heat: 60 + Math.min(20, sold / 1500), tag: 'Âm nhạc', force: true });
    return [`🎟️ ${vn(sold)} khán giả, doanh thu ${U.money(rev)}`, `💗 Các fandom làm quen với nhau: thêm ${vn(fans)} fan`, '⭐ Danh tiếng nghệ sĩ tăng, uy tín công ty +4'];
  };
  Fm.sports = function (e, ms) {
    const s = G.state, teams = [], pool = U.shuffle(ms.slice()), size = ms.length >= 12 ? 5 : ms.length >= 8 ? 4 : 3;
    while (pool.length) teams.push(pool.splice(0, pool.length < size * 2 && pool.length > size ? Math.ceil(pool.length / 2) : size));
    // Cùng đội thì thân nhau hơn hẳn, khác đội cũng cười chung một trận
    teams.forEach((t) => { for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) { A().addCloseness(t[i], t[j].id, 16); if (G.Drama.bond(t[i], t[j]) === 'dislike' && U.chance(0.3)) { G.Drama.setBond(t[i], t[j], null); A().diary(t[i], `Cùng đội kéo co với ${A().name(t[j])}. Tự nhiên hết giận.`); } } });
    ms.forEach((a, i) => { G.Stress.add(a, -16); a.mood = U.clamp(a.mood + 14, 0, 100); A().addCloseness(a, 'ceo', 8); A().addCloseness(a, ms[(i + 1) % ms.length].id, 5); const mate = U.pick(ms.filter((x) => x !== a)); A().diary(a, fill(U.pick(D.FAM_DIARY.sports), { other: A().name(mate) })); });
    const win = U.pick(teams), star = U.pick(win);
    star.stats.stamina = 100; A().diary(star, 'Được bầu là vận động viên của năm. Phần thưởng: một thùng mì.');
    posts(e, ms, 'sports', 3);
    s.prestige = U.clamp((s.prestige ?? 50) + 1, 0, 100);
    return [`🏅 Đội ${win.map((a) => A().name(a)).join(', ')} vô địch`, '😌 Áp lực của mọi người giảm mạnh, tâm trạng lên cao', '💞 Đồng nghiệp thân nhau hơn', `🏆 Vận động viên của năm: ${A().name(star)}`];
  };

  /* ======================= CON CỦA NGHỆ SĨ (F2) =======================
     s.f2 = [{ id, name, gender, due, born, parents: [thông tin cha mẹ], state: 'due'|'home'|'in'|'other', ask }]
     id của bé cũng là id khi bé vào nghề, nên không bao giờ có hai người trùng nhau. */
  const F2 = (G.F2 = {});
  F2.list = () => (G.state && G.state.f2) || [];
  F2.byId = (id) => F2.list().find((x) => x.id === id) || null;
  F2.of = (a) => F2.list().filter((k) => k.parents.some((p) => p.id === a.id));
  F2.age = (k, day = G.state.day) => (k.born == null || day < k.born ? 0 : U.ageOn(k.dob, day));
  const card = (o) => ({ id: o.id, realName: o.realName, stageName: o.stageName || '', gender: o.gender, dob: o.dob, nationality: o.nationality, hometown: o.hometown, appearance: o.appearance });
  /* Cha mẹ đã rời ngành hoặc chuyển sang làm nhân viên: dựng lại từ thông tin đã lưu để nhãn gia đình không mất */
  const kin = new Map();
  F2.kin = function (id) {
    const s = G.state;
    if (!s || !s.f2) return null;
    const p = F2.list().flatMap((k) => k.parents).find((x) => x.id === id);
    if (!p) return null;
    const key = s.createdAt + '|' + id;
    if (!kin.has(key)) kin.set(key, Object.assign({ rival: true, outside: true, kin: true, status: 'outside', closeness: {}, bonds: {}, family: {}, personality: [], likes: [], dislikes: [], languages: ['Tiếng Việt (bản ngữ)'], talents: [], stats: { vocal: 0, dance: 0, acting: 0, improv: 0, visual: 0, stamina: 0 }, mbti: 'ISFJ', diary: [], fans: 0, fanCore: 0, fanCasual: 0, anti: 0, reputation: 0 }, p));
    const o = kin.get(key), st = s.staff.find((x) => x.id === 'st_' + id);
    o.job = st ? `${st.title.toLowerCase()} của công ty` : 'nghệ sĩ đã giải nghệ';
    F2.list().filter((k) => k.parents.some((x) => x.id === id)).forEach((k) => { o.family[k.id] = 'child'; });
    return o;
  };
  const rivalOf = G.Rivals.artist;
  G.Rivals.artist = (id) => rivalOf(id) || (A().byId(id) ? null : F2.kin(id));
  const whereOf = G.Rivals.where;
  G.Rivals.where = (o) => (o.kin ? o.job : whereOf(o));

  F2.why = function (a, b) {
    const s = G.state;
    if (G.Family.tag(a, b) !== 'spouse' || G.Drama.bond(a, b) !== 'married' || a.gender === b.gender) return 'no';
    const mom = a.gender === 'Nữ' ? a : b, dad = mom === a ? b : a;
    if (A().age(mom) < 22 || A().age(mom) > 42 || A().age(dad) > 55) return 'age';
    if (s.day - (a.marriedDay ?? b.marriedDay ?? s.day) < D.F2_WAIT) return 'new';
    if ((a.closeness[b.id] || 0) < 500) return 'cold';
    const kids = F2.of(a);
    if (kids.length >= D.F2_MAX || kids.some((k) => k.state === 'due' || s.day - k.born < D.F2_GAP)) return 'kids';
    if ([a, b].some((x) => !x.rival && G.Leave.why(x))) return 'busy';
    return null;
  };
  F2.monthly = function () {
    const s = G.state;
    if (s.eventQueue.some((e) => e.type === 'babyNews')) return;
    for (const a of s.artists) {
      const b = G.Marriage.spouseOf(a);
      if (!b || (!b.rival && b.id < a.id) || F2.why(a, b) || !U.chance(D.F2_CHANCE)) continue;
      F2.expect(a, b);
      return;
    }
  };
  /* Tin vui: tạo hồ sơ bé ngay, báo Chủ tịch để chọn thời gian nghỉ */
  F2.expect = function (a, b) {
    const s = G.state;
    s.f2 = F2.list();
    const mom = a.gender === 'Nữ' ? a : b, dad = mom === a ? b : a, own = !mom.rival ? mom : dad;
    const n = F2.of(a).length, id = 'f2_' + [a.id, b.id].sort().join('_').replace(/[^\w]/g, '') + '_' + (n + 1);
    if (F2.byId(id)) return null;
    const gender = U.chance(0.5) ? 'Nữ' : 'Nam', vnKid = dad.nationality === 'Việt Nam';
    const nm = A().makeName(gender, vnKid || mom.nationality === 'Việt Nam', dad.nationality);
    const parts = nm.realName.split(' ');
    if (vnKid) parts[0] = String(dad.realName).split(' ')[0]; else if (mom.nationality === 'Việt Nam') parts[0] = String(mom.realName).split(' ')[0];
    const kid = { id, name: parts.join(' '), gender, nation: nm.nationality, town: own.hometown, due: s.day + D.F2_DUE, born: null, dob: null, parents: [card(mom), card(dad)], state: 'due', ask: 0 };
    s.f2.push(kid);
    s.eventQueue.push({ type: 'babyNews', artistId: own.id, otherId: (own === a ? b : a).id, kid: id, critical: true });
    return kid;
  };
  const pair = (k) => ({ a: A().name(k.parents[0]), b: A().name(k.parents[1]), kid: k.name, company: G.state.ceo.companyName, sex: k.gender === 'Nữ' ? 'bé gái' : 'bé trai', age: F2.age(k) });
  F2.announce = function (own, kid, months) {
    const s = G.state, more = F2.list().filter((k) => k.parents.some((p) => p.id === own.id)).length > 1;
    G.Leave.start(own, 'parental', months, { quiet: true });
    const other = G.Drama.any(kid.parents.find((p) => p.id !== own.id).id), o = pair(kid);
    if (other && other.outside) { const i = kid.parents[0].id === own.id ? 'b' : 'a'; o[i] = 'người bạn đời ngoài ngành'; }
    const [t, b] = U.pick(more ? D.F2_NEWS.more : D.F2_NEWS.due).map((x) => fill(x, o));
    G.Social.news({ title: t, body: b, heat: 78, tag: 'Gia đình', ref: F().ref(own), force: true });
    G.Media.post('fandom247', `💞 ${t}! Cả fandom rủ nhau gấp hạc giấy chúc mẹ tròn con vuông.`, own, { force: true, pool: 'fandom' });
    A().addCloseness(own, 'ceo', 40); own.mood = U.clamp(own.mood + 20, 0, 100);
    if (other && !other.rival) { other.mood = U.clamp(other.mood + 18, 0, 100); A().diary(other, 'Mình sắp có con! Đi mua tạp dề, rồi mua luôn cái nôi, rồi mua luôn đôi giày bé bằng ngón tay.'); }
    G.autosave();
    return [`🍼 ${A().name(own)} ${G.Leave.word(own, 'parental')} tới ${U.fmtDate(own.leave.until)}, mọi lịch đã được dời.`, `👶 Bé dự kiến chào đời khoảng ${U.fmtDate(kid.due)}.`, '📰 Tin vui lên trang nhất, fan gửi lời chúc khắp Phở bò.'];
  };
  F2.daily = function () {
    const s = G.state;
    F2.list().forEach((k) => {
      if (k.state === 'due' && s.day >= k.due) {
        k.state = 'home'; k.born = s.day;
        const t = U.dateParts(s.day);
        k.dob = { d: Math.min(28, t.d), m: t.m, y: t.y };
        const o = pair(k), ps = k.parents.map((p) => A().byId(p.id)).filter(Boolean);
        const out = k.parents.findIndex((p) => { const x = G.Drama.any(p.id); return x && x.outside && !x.kin; });
        if (out >= 0) o[out ? 'b' : 'a'] = 'người bạn đời ngoài ngành';
        const [h, b] = U.pick(D.F2_NEWS.born).map((x) => fill(x, o));
        G.Social.news({ title: h, body: b, heat: 74, tag: 'Gia đình', ref: ps[0] ? F().ref(ps[0]) : null, force: true });
        ps.forEach((p) => { p.mood = 100; G.Stress.add(p, -10); A().diary(p, `${o.sex === 'bé gái' ? 'Con gái' : 'Con trai'} mình chào đời. ${k.name}. Bàn tay bé bằng một ngón tay mình.`); });
        G.note('👶 Bé đã chào đời', [h, `Tên bé: ${k.name}.`], ps[0] ? { artistId: ps[0].id } : {});
        return;
      }
      if (k.state !== 'home') return;
      const t = U.dateParts(s.day);
      if (k.dob.d !== t.d || k.dob.m !== t.m || k.born === s.day) return;
      // Sinh nhật bé
      const age = F2.age(k), ps = k.parents.map((p) => A().byId(p.id)).filter(Boolean);
      if (ps[0]) A().diary(ps[0], `${k.name} tròn ${age} tuổi. ${age < 5 ? 'Con thổi nến mà nước miếng nhiều hơn gió.' : 'Con xin điều ước rồi không chịu kể cho ai.'}`);
      if (age >= 19) { k.state = 'other'; return; } // lớn lên chọn nghề khác
      if (age >= D.F2_ACTOR_AGE && !(k.ask > s.day) && U.chance(age >= D.F2_TRAINEE_AGE ? 0.6 : 0.4)) s.eventQueue.push({ type: 'f2Ask', kid: k.id, critical: true });
    });
  };
  /* Người nói chuyện với Chủ tịch: cha hoặc mẹ (kể cả khi đã giải nghệ, ly hôn) */
  F2.speaker = (k) => { const p = k.parents.map((x) => A().byId(x.id)).find(Boolean) || G.Drama.any(k.parents[0].id) || k.parents[0]; return p; };
  /* Ngoại hình của bé: giống cha mẹ, tạo một lần rồi giữ nguyên */
  F2.looks = function (k) {
    if (k.look) return k.look;
    const [m, d] = k.parents.map((p) => p.appearance || {});
    k.look = Object.assign(G.Sprites.randomAppearance(k.gender), { hair: 0, tips: null, streak: null, accessory: 'none' });
    const skin = U.pick([m.skin, d.skin].filter((x) => x !== undefined));
    if (skin !== undefined) k.look.skin = skin;
    return k.look;
  };
  /* Bé vào nghề. role: 'actor' (diễn viên nhí) | 'trainee' */
  F2.enter = function (k, role) {
    const s = G.state;
    if (k.state === 'in' || A().byId(k.id)) return { ok: false, msg: 'Bé đã ở trong công ty rồi.' };
    if (!Co().hasRoom('trainee')) return { ok: false, msg: `Trụ sở chỉ nhận tối đa ${Co().capacity('trainee')} thực tập sinh.` };
    const age = F2.age(k), a = A().generate(s.day, { nation: k.nation, vnOnly: k.nation === 'Việt Nam', gender: k.gender, age });
    a.id = k.id; a.realName = k.name; a.gender = k.gender; a.dob = Object.assign({}, k.dob); a.nationality = k.nation; a.hometown = k.town || a.hometown; a.f2 = true;
    const live = k.parents.map((p) => G.Drama.any(p.id) || F2.kin(p.id)).filter(Boolean);
    // Giống cha mẹ: màu da, màu tóc, và chút năng khiếu
    a.appearance = JSON.parse(JSON.stringify(F2.looks(k))); delete a.kit;
    if (age < 13) { a.height = Math.round((k.gender === 'Nữ' ? 77 : 78) + age * 6.1 + U.ri(-3, 4)); a.weight = Math.round(U.rf(15.2, 17.2) * (a.height / 100) ** 2 * 10) / 10; }
    live.forEach((p) => { if (p.kin) return; const best = ['vocal', 'dance', 'acting', 'improv'].sort((x, y) => p.stats[y] - p.stats[x])[0]; a.stats[best] = U.clamp(a.stats[best] + U.ri(5, 11), 0, 70); });
    if (role === 'actor') { a.stats.acting = U.clamp(a.stats.acting + 6, 0, 70); a.career = 'actor'; } else a.career = G.Career.pick(a);
    A().talentTop(a, true);
    const langs = new Set(live.filter((p) => !p.kin).flatMap((p) => p.languages.filter((l) => /bản ngữ/.test(l))).map((l) => l.replace(/\s*\(.+/, '')));
    a.languages = ['Tiếng Việt (bản ngữ)'].concat([...langs].filter((l) => l !== 'Tiếng Việt').map((l) => `${l} (khá)`));
    A().recruit(a);
    live.forEach((p) => {
      G.Family.set(a, p, 'parent');
      a.closeness[p.id] = Math.max(a.closeness[p.id] || 0, U.ri(720, 880)); p.closeness[a.id] = a.closeness[p.id];
    });
    F2.list().filter((x) => x !== k && x.state === 'in' && x.parents.some((p) => k.parents.some((q) => q.id === p.id))).forEach((x) => { const o = A().byId(x.id); if (o) G.Family.set(a, o, 'sibling'); });
    k.state = 'in';
    // Con nhà nòi: được chú ý ngay
    a.publicized = true; a.familyRevealed = true;
    F().gain(a, 900 + live.reduce((t, p) => t + (p.fans || 0), 0) * 0.012, 0.1);
    a.reputation = U.clamp((a.reputation || 0) + 6, 0, 100);
    const o = pair(k), [h, b] = U.pick(D.F2_NEWS.debut).map((x) => fill(x, o));
    G.Social.news({ title: h, body: b, heat: 76, tag: 'Gia đình', ref: F().ref(a), force: true });
    G.Media.post('hautruong', `🎒 ${k.name}, ${age} tuổi, ${role === 'actor' ? 'diễn viên nhí' : 'thực tập sinh'} mới của ${s.ceo.companyName}: "Con thích đứng trên sân khấu hơn đứng dưới xem ạ!"`, a, { force: true, k: 1.5, pool: 'praise' });
    A().diary(a, 'Ngày đầu tới công ty. Ai cũng nói mình giống bố mẹ. Mình muốn có ngày họ nói mình giống mình.');
    G.autosave();
    return { ok: true, artist: a, msg: `${k.name} đã vào công ty!` };
  };

  G.V5.mornings.push(Gl.morning);
  G.V5.evenings.push(() => { Fm.evening(); F2.daily(); });
  G.V5.monthlies.push(F2.monthly);
})();
