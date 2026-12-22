/* V6 – Tạm ngưng hoạt động, du học, phụ huynh xin cho con nghỉ học, ra ở riêng và những rắc rối khi ở riêng.
   a.leave = { type: 'heal'|'abroad'|'school'|'parental', start, until (ngày trở lại), land? }
   a.home = { since, guard: bool, safe: ngày hết an toàn } */
(function () {
  const G = window.G, U = G.U, D = G.D;
  const A = () => G.Artists, F = () => G.Fans, Sc = () => G.Schedule, Co = () => G.Company;
  const fill = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m);
  const pub = (a) => a.status === 'debuted' || a.publicized;
  const vn = (n) => Math.round(n).toLocaleString('vi-VN');
  const mood = (a, n) => { a.mood = U.clamp(a.mood + n, 0, 100); };
  const image = (n) => { const s = G.state; s.prestige = U.clamp((s.prestige ?? 50) + n, 0, 100); };
  /* Thông báo nhỏ: hiện thành hộp thoại, khi tua tháng thì gom vào báo cáo */
  G.note = (title, lines, extra) => G.state.eventQueue.push(Object.assign({ type: 'note', title, lines }, extra));

  /* ======================= NGHỈ DÀI HẠN ======================= */
  const Lv = (G.Leave = {});
  Lv.land = (key) => D.STUDY_LANDS.find((x) => x.key === key) || null;
  /* Tên loại nghỉ: mẹ thì nghỉ thai sản, bố thì nghỉ chăm con */
  Lv.kind = (a, type) => (type === 'parental' && a.gender === 'Nam' ? 'Nghỉ chăm con' : D.LEAVE[type].name);
  Lv.word = (a, type) => { const t = Lv.kind(a, type); return t.charAt(0).toLowerCase() + t.slice(1); };
  Lv.label = function (a) {
    if (!a || !a.leave) return '';
    const t = D.LEAVE[a.leave.type], l = Lv.land(a.leave.land);
    return `${t.icon} ${Lv.kind(a, a.leave.type)}${l ? ` ${l.land}` : ''}`;
  };
  /* Tên không kèm biểu tượng, chữ thường: dùng giữa câu */
  Lv.text = (a) => { const l = Lv.land(a.leave.land); return Lv.word(a, a.leave.type) + (l ? ` ${l.land}` : ''); };
  /* Bé nhỏ nhất đã được bao nhiêu ngày tuổi (-1: chưa chào đời) */
  const babyDays = (a) => { const k = G.F2.of(a).filter((x) => x.state === 'due' || x.born != null).pop(); return k && k.born != null ? G.state.day - k.born : -1; };
  /* Nhật ký hợp hoàn cảnh: trước khi bé chào đời và sau đó khác nhau */
  const pages = (a) => { const t = a.leave.type, B = D.LEAVE_DIARY; return t !== 'parental' ? B[t] : babyDays(a) >= 0 ? B.parentalBorn : B.parental.concat(a.gender === 'Nữ' ? B.parentalMom : []); };
  /* Vì sao chưa cho nghỉ được lúc này (null: được) */
  Lv.why = function (a) {
    const s = G.state;
    if (a.leave) return `Đang ${Lv.text(a)}`;
    if (a.hospital) return 'Đang nằm viện';
    if (G.ProjectGroup.away(a)) return 'Đang hoạt động cùng nhóm dự án';
    if (G.Works.forArtist(a.id).some((w) => w.kind === 'survival')) return 'Đang tham gia show sống còn';
    if ((s.weddings || []).some((w) => !w.done && (w.a === a.id || w.b === a.id))) return 'Sắp tới ngày cưới';
    return null;
  };
  Lv.start = function (a, type, months, opts = {}) {
    const s = G.state, days = Math.round(months * 30.4), name = A().name(a);
    const land = type === 'abroad' ? Lv.land(opts.land) || U.pick(D.STUDY_LANDS) : null;
    a.leave = { type, start: s.day, until: s.day + days, months, land: land ? land.key : null, fans: a.fans };
    a.recovery = null;
    if (a.contract) a.contract.endDay += days; // thời gian nghỉ không tính vào hợp đồng
    A().standDown(a, a.leave.until, true);
    s.eventQueue = s.eventQueue.filter((e) => !(e.artistId === a.id && ['castingOffer', 'invite', 'burnout', 'weight', 'cineTourInvite'].includes(e.type)));
    a.burn = 0; a.workStreak = 0; a.workDays = 0;
    if (land) G.spend(D.LEAVE_TUITION * Math.ceil(months / 6), `Học phí du học ${land.land} – ${name}`);
    if (pub(a) && !opts.quiet && D.LEAVE_NEWS[type]) {
      const o = { name, m: months, company: s.ceo.companyName, land: land && land.land, city: land && land.city, school: land && land.school };
      const [t, b] = U.pick(D.LEAVE_NEWS[type]).map((x) => fill(x, o));
      G.Social.news({ title: t, body: b, heat: 50 + Math.min(25, a.fans / 8000), tag: 'Tin nóng', ref: F().ref(a), force: true });
      if (F().loyalty(a) >= 55) G.Media.fansitePhoto(a, `💛 ${name} nghỉ ${months} tháng. ${U.pick(D.LEAVE_FAN)}`);
    }
    A().diary(a, { heal: `Từ hôm nay nghỉ ${months} tháng. Tắt chuông báo thức.`, abroad: `Bay sang ${land && land.city}. ${months} tháng tới là học sinh.`, school: `Được nghỉ ${months} tháng để học. Cất giày nhảy vào tủ, lấy cặp ra.`, parental: `Bắt đầu ${Lv.word(a, 'parental')} ${months} tháng. Cả công ty ra tiễn tận cửa.` }[type]);
    G.autosave();
    return a.leave;
  };
  /* Một ngày trong thời gian nghỉ (thay cho phần cuối ngày bình thường) */
  Lv.nightly = function (a) {
    const s = G.state, l = a.leave, loyal = F().loyalty(a);
    if (U.chance(0.12)) { const all = pages(a), left = all.filter((x) => !a.diary.some((d) => d.text === x)); if (left.length) A().diary(a, U.pick(left)); }
    if (U.chance(0.09)) mood(a, U.ri(2, 5));
    if (U.chance(0.022) && (l.type !== 'parental' || babyDays(a) >= 30)) G.Inbox.send(a, { abroad: 'abroadhi', school: 'studyhi', parental: 'babyhi' }[l.type] || 'healhi');
    if (l.type === 'abroad') {
      const land = Lv.land(l.land), half = s.day - l.start;
      if (half > 0 && half % 12 === 0) { const k = U.chance(0.6) ? land.stat : U.pick(['vocal', 'dance', 'acting', 'improv']); a.stats[k] = Math.min(100, a.stats[k] + 1); A().talentTop(a); }
      if (half === 90 || half === 270) { const cur = G.Drama.langs(a)[land.lang] ?? -1; if (cur < 2) { G.Drama.setLang(a, land.lang, cur + 1); A().diary(a, `Thi ${land.lang.toLowerCase()} đậu mức ${D.LANG_ORDER[cur + 1]}!`); } }
    }
    if (!pub(a)) return;
    // Fan trung thành thì đợi, fan qua đường vơi dần
    const k = l.type === 'school' || l.type === 'parental' ? 0.5 : 1;
    const gone = Math.round(a.fanCasual * 0.0022 * Math.max(0.2, 1.25 - loyal / 100) * k * U.rf(0.6, 1.4));
    const core = loyal < 55 ? Math.round(a.fanCore * 0.0009 * k) : 0;
    F().add(a, -gone, -core, -Math.ceil((a.anti || 0) * 0.01));
    if (a.fandom) a.fandom.loyalty = U.clamp(a.fandom.loyalty + (loyal >= 60 ? 0.02 : -0.05 * k), 5, 100);
  };
  /* Trở lại: fan đợi được thì đón rất đông */
  Lv.end = function (a, early) {
    const s = G.state, l = a.leave, name = A().name(a), months = Math.max(1, Math.round((s.day - l.start) / 30.4));
    a.leave = null;
    a.leaveCool = s.day + D.LEAVE_GAP; a.leaveBack = s.day;
    if (a.status === 'trainee' && !a.contract) G.Eval.snap(a); // kỳ đánh giá sau tính tiến bộ từ hôm nay
    a.lastWorkDay = Math.max(a.lastWorkDay ?? -999, s.day - 5);
    a.stats.stamina = 100;
    if (early && a.contract) a.contract.endDay -= l.until - s.day;
    if (a.status === 'trainee') a.promiseUntil = Math.max(a.promiseUntil || 0, s.day + 90);
    G.Stress.add(a, l.type === 'heal' ? -40 : -15); mood(a, 15);
    const lines = [];
    if (pub(a)) {
      const loyal = F().loyalty(a), lost = Math.max(0, (l.fans || 0) - a.fans);
      const back = Math.round(lost * U.clamp((loyal - 35) / 80, 0.05, 0.7) + a.fans * (loyal >= 60 ? 0.03 : 0.01));
      F().add(a, Math.round(back * 0.85), Math.round(back * 0.15), 0);
      lines.push(lost ? `💛 Trong ${months} tháng vắng mặt có ${vn(lost)} người thôi theo dõi, ${vn(back)} người quay lại ngay ngày đầu.` : `💛 Fan vẫn ở nguyên đó, thêm ${vn(back)} người mới ghé qua.`);
      if (loyal >= 60) lines.push('🤝 Fandom gắn bó nên gần như không ai bỏ đi.');
      const [t, b] = U.pick(D.LEAVE_NEWS.back).map((x) => fill(x, { name, m: months }));
      G.Social.news({ title: t, body: b, heat: 55 + Math.min(25, a.fans / 8000), tag: 'Tin nóng', ref: F().ref(a), force: true });
      G.Media.fansitePhoto(a, `📸 ${name} đã trở lại! Đợi ${months} tháng để chụp được nụ cười này.`);
    }
    if (l.type === 'abroad') { const land = Lv.land(l.land); lines.push(`🗣️ ${land.lang}: ${D.LANG_ORDER[Math.max(0, G.Drama.langs(a)[land.lang] ?? 0)]}, ${D.STATS[land.stat].name.toLowerCase()} giờ là ${Math.round(a.stats[land.stat])}.`); }
    if (l.type === 'school') { lines.push('🎒 Việc học đã ổn. Thời khóa biểu cũ được áp dụng lại từ hôm nay.'); image(1); }
    A().diary(a, { heal: 'Trở lại phòng tập. Gương vẫn vậy, còn mình thì khác.', abroad: 'Xuống máy bay, mùi nắng quen thuộc. Mình về rồi!', school: 'Thi xong rồi! Chạy tới công ty mà quên cả thay đồng phục.', parental: 'Ngày đầu đi làm lại. Nhớ bé quá, xem hình mười lần rồi.' }[l.type]);
    G.note(`👋 ${name} đã trở lại`, lines.length ? lines : [`${name} khỏe khoắn và sẵn sàng tập lại.`], { artistId: a.id });
    G.autosave();
  };
  /* Chủ tịch gọi về sớm: chỉ khi đã nghỉ được hơn nửa thời gian */
  Lv.recall = function (a) {
    const l = a.leave, s = G.state;
    if (!l || l.type === 'school' || l.type === 'parental') return { ok: false, msg: 'Thời gian này không gọi về sớm được.' };
    if (s.day - l.start < (l.until - l.start) / 2) return { ok: false, msg: 'Mới nghỉ được ít ngày, hãy để bạn ấy nghỉ thêm.' };
    Lv.end(a, true);
    A().addCloseness(a, 'ceo', -15); G.Stress.add(a, 12);
    return { ok: true, msg: `${A().name(a)} đồng ý về sớm, tuy có hơi tiếc.` };
  };
  Lv.morning = function () { const s = G.state; s.artists.filter((a) => a.leave && s.day >= a.leave.until).forEach((a) => Lv.end(a)); };

  /* Nghệ sĩ tự xin nghỉ */
  Lv.daily = function () {
    const s = G.state;
    if (s.leaveCool > s.day || s.eventQueue.some((e) => e.type === 'leaveAsk')) return;
    for (const a of U.shuffle(s.artists.slice())) {
      if (a.status !== 'debuted' || !a.contract || Sc().isMinor(a) || a.leaveCool > s.day || Lv.why(a)) continue;
      const age = A().age(a), keen = a.personality.some((p) => ['Tham vọng', 'Cầu toàn', 'Chăm chỉ'].includes(p));
      let why = null;
      if (a.stress >= 75 && U.chance(a.burnPushed ? 0.035 : 0.015)) why = 'heal';
      else if (G.Drama.serious(a) && U.chance(0.008)) why = 'scandal';
      else if (age <= 32 && s.day - (a.debutDay ?? s.day) >= 300 && U.chance(keen ? 0.001 : 0.0004)) why = 'abroad';
      if (!why) continue;
      s.leaveCool = s.day + 45;
      s.eventQueue.push({ type: 'leaveAsk', artistId: a.id, why, land: why === 'abroad' ? U.pick(D.STUDY_LANDS).key : null, critical: true });
      return;
    }
  };
  Lv.refuse = function (a, why) {
    A().addCloseness(a, 'ceo', why === 'abroad' ? -12 : -25);
    G.Stress.add(a, why === 'abroad' ? 5 : 10, 98); mood(a, -10);
    a.leaveCool = G.state.day + (why === 'abroad' ? D.LEAVE_GAP : 60);
    A().diary(a, 'Chủ tịch nói công ty đang cần mình. Mình gật đầu, rồi về phòng ngồi im rất lâu.');
    G.autosave();
  };

  /* ======================= PHỤ HUYNH ĐẾN CÔNG TY (DƯỚI 18 TUỔI) ======================= */
  const Pa = (G.Parents = {});
  const lateNights = (a) => (a.curfewLog || []).filter((d) => G.state.day - d <= 45).length;
  Pa.chance = function (a) {
    const s = G.state, m = U.dateParts(s.day).m;
    let p = 0.0008 * (a.stress >= 60 ? 3.5 : a.stress >= 45 ? 1.8 : 1) + lateNights(a) * 0.0035;
    if ([4, 5, 11, 12].includes(m)) p *= 1.5; // mùa thi
    return p;
  };
  Pa.daily = function () {
    const s = G.state;
    if (s.parentCool > s.day || s.eventQueue.some((e) => e.type === 'parentVisit')) return;
    const a = U.shuffle(s.artists.filter((x) => Sc().isMinor(x) && s.day - x.joinDay >= 45 && !(x.parentCool > s.day) && !Lv.why(x))).find((x) => U.chance(Pa.chance(x)));
    if (!a) return;
    s.parentCool = s.day + 30; a.parentCool = s.day + 300;
    s.eventQueue.push({ type: 'parentVisit', artistId: a.id, mood: lateNights(a) >= 2 ? 'late' : a.stress >= 50 ? 'stress' : 'normal', critical: true });
  };
  /* Người đến gặp: bố hoặc mẹ (con của nghệ sĩ thì chính là nghệ sĩ đó) */
  Pa.person = function (a) {
    const kin = G.Family.list(a).find((x) => x.tag === 'parent');
    if (kin) return { role: kin.o.gender === 'Nam' ? 'bố' : 'mẹ', name: A().name(kin.o), appearance: kin.o.appearance };
    const mom = U.chance(0.6), ap = G.Sprites.randomAppearance(mom ? 'Nữ' : 'Nam');
    Object.assign(ap, { skin: a.appearance.skin, outfit: mom ? U.pick(['blouse', 'cardigan']) : U.pick(['shirt', 'polo']), hairStyle: mom ? U.pick(['bob', 'topbun']) : U.pick(['short', 'slick']), hair: a.appearance.hair, accessory: 'none', extra: 'none', tips: null, streak: null });
    return { role: mom ? 'mẹ' : 'bố', name: `${mom ? 'Mẹ' : 'Bố'} của ${A().name(a)}`, appearance: ap };
  };
  Pa.grant = function (a, months) {
    const s = G.state;
    Lv.start(a, 'school', months, { quiet: true });
    A().addCloseness(a, 'ceo', 40); mood(a, 20); G.Stress.add(a, -25);
    const lines = [`🎒 ${A().name(a)} nghỉ ${months} tháng để học, trở lại ngày ${U.fmtDate(a.leave.until)}.`, '💗 Bạn ấy thương Chủ tịch hơn nhiều, áp lực giảm mạnh.', '🛏️ Vẫn là người của công ty: chỗ ở và lớp xếp hạng được giữ nguyên.'];
    if (pub(a) || U.chance(0.35)) {
      const [t, b] = U.pick(D.LEAVE_NEWS.school).map((x) => fill(x, { name: pub(a) ? A().name(a) : 'một thực tập sinh', company: s.ceo.companyName }));
      G.Social.news({ title: t, body: b, heat: 44, tag: 'Tin nóng', ref: pub(a) ? F().ref(a) : null, force: true });
      image(3); lines.push('📰 Báo chí khen công ty biết nghĩ cho các bạn nhỏ, uy tín +3.');
    }
    G.autosave();
    return lines;
  };
  Pa.release = function (a) {
    const s = G.state, name = A().name(a), known = pub(a);
    A().addCloseness(a, 'ceo', 20);
    G.Vacation.drop(a, s.day);
    G.Drama.release(a, 'school');
    a.student = true; // về làm học sinh, không công ty nào ký lại
    if (s.evalReport) s.evalReport.rows = s.evalReport.rows.filter((r) => r.id !== a.id);
    image(known ? 2 : 1);
    G.autosave();
    return [`👋 ${name} rời công ty, không bên nào phải đền bù.`, 'Giường, lịch tập và danh sách đánh giá của bạn ấy đã được dọn.', known ? 'Khán giả gửi lời chúc học tốt, uy tín công ty +2.' : 'Gia đình rất cảm kích, uy tín công ty +1.'];
  };

  /* ======================= RA Ở RIÊNG ======================= */
  const Ho = (G.Home = {});
  Ho.miss = function (a) {
    const s = G.state, out = [];
    const minor = Sc().isMinor(a);
    if (a.status !== 'debuted' || !a.contract) out.push('Đã ra mắt');
    if (minor && A().age(a) < 16) out.push('Từ 16 tuổi, có giấy đồng ý của phụ huynh');
    if ((a.reputation || 0) < D.HOME_REP + (minor ? 15 : 0)) out.push(`Danh tiếng ${a.reputation}/${D.HOME_REP + (minor ? 15 : 0)}`);
    if (a.debutDay == null || s.day - a.debutDay < D.HOME_DAYS) out.push(`Hoạt động đủ ${D.HOME_DAYS} ngày để có thu nhập ổn định`);
    return out;
  };
  Ho.can = (a) => !a.home && !a.label && !a.leave && !Ho.miss(a).length;
  Ho.start = function (a) {
    const s = G.state;
    a.home = { since: s.day, guard: false, safe: 0 };
    Co().unassign(a);
    A().addCloseness(a, 'ceo', 35); mood(a, 15); G.Stress.add(a, -10);
    A().diary(a, 'Chủ tịch cho ra ở riêng! Tối nay ngủ trên nệm dưới sàn vì giường chưa tới.');
    G.Inbox.send(a, 'homealone');
    G.autosave();
  };
  Ho.back = function (a) {
    const home = a.home;
    a.home = null;
    if (!Co().autoDorm(a)) { a.home = home; return { ok: false, msg: 'Ký túc xá đã hết giường.' }; }
    A().diary(a, 'Dọn về lại ký túc xá. Ồn hơn, mà ngủ yên hơn.');
    G.autosave();
    return { ok: true, msg: `${A().name(a)} đã dọn về ký túc xá.` };
  };
  Ho.refuse = function (a) {
    A().addCloseness(a, 'ceo', -12); mood(a, -8); G.Stress.add(a, 4, 85);
    a.homeCool = G.state.day + 150;
    A().diary(a, 'Chủ tịch chưa cho ra ở riêng. Thôi, mua cái rèm giường mới vậy.');
    G.autosave();
  };
  Ho.setGuard = function (a, on) {
    if (!a.home) return { ok: false, msg: 'Bạn ấy không ở nhà riêng.' };
    if (on && !G.canAfford(D.GUARD_FEE)) return { ok: false, msg: `Cần ${U.money(D.GUARD_FEE)} mỗi tháng.` };
    if (on && !a.home.guard) { G.spend(D.GUARD_FEE, `Vệ sĩ riêng – ${A().name(a)}`); a.home.paid = U.monthOf(G.state.day); }
    a.home.guard = !!on;
    G.autosave();
    return { ok: true, msg: on ? `Đã thuê vệ sĩ cho ${A().name(a)}.` : `Đã ngừng thuê vệ sĩ cho ${A().name(a)}.` };
  };
  Ho.monthly = function () {
    const s = G.state, m = U.monthOf(s.day);
    s.artists.forEach((a) => {
      if (!a.home) return;
      if (!a.leave) A().addCloseness(a, 'ceo', 5);
      if (a.home.guard && a.home.paid !== m) { a.home.paid = m; G.spend(D.GUARD_FEE, `Vệ sĩ riêng – ${A().name(a)}`); }
    });
  };
  const secretLove = (a) => { const p = G.Drama.partnerOf(a); return p && G.Drama.bond(a, p) === 'dating' && !G.Couple.known(a, p) && !G.Drama.had(a, 'dating') ? p : null; };
  Ho.daily = function () {
    const s = G.state;
    s.artists.slice().forEach((a) => {
      if (!a.home) {
        // Tự xin ra ở riêng
        if (Ho.can(a) && !(a.homeCool > s.day) && !(s.homeCool > s.day) && U.chance(Sc().isMinor(a) ? 0.002 : 0.006) && !s.eventQueue.some((e) => e.type === 'moveOut')) {
          s.homeCool = s.day + 25;
          s.eventQueue.push({ type: 'moveOut', artistId: a.id, critical: true });
        }
        return;
      }
      if (a.leave && a.leave.type === 'abroad' || a.homeDay === s.day) return;
      a.homeDay = s.day; // mỗi ngày chỉ tính một lần
      G.Stress.add(a, -D.HOME_STRESS);
      if (U.chance(0.03)) A().diary(a, U.pick(D.HOME_DIARY.calm));
      if (s.day - a.home.since < 20 || a.homeRisk > s.day || a.leave || a.hospital) return;
      if (!U.chance(D.HOME_RISK * (a.home.guard ? 0.5 : 1) * (a.home.safe > s.day ? 0.5 : 1) * (a.fans > 50000 ? 1.3 : 1))) return;
      Ho.trouble(a);
    });
  };
  /* Một rắc rối xảy ra: hậu quả ban đầu tới ngay, cách xử lý do Chủ tịch chọn */
  Ho.trouble = function (a, force) {
    const s = G.state, love = secretLove(a), calm = a.home.guard || a.home.safe > s.day;
    const w = { paparazzi: 4 + (love ? 4 : 0), sasaeng: (a.fans > 20000 ? 4 : 2) * (calm ? 0.2 : 1), neighbor: a.personality.some((p) => ['Hoạt bát', 'Tinh nghịch', 'Hài hước'].includes(p)) ? 4 : 2.5 };
    let r = Math.random() * Object.values(w).reduce((t, x) => t + x, 0);
    const kind = force || Object.keys(w).find((k) => (r -= w[k]) < 0) || 'neighbor';
    const E = D.HOME_EVENTS[kind], name = A().name(a), other = kind === 'paparazzi' && love ? love : null;
    a.homeRisk = s.day + 60;
    const hit = { paparazzi: [10, -8, 2], sasaeng: [26, -20, 0], neighbor: [7, -6, 4] }[kind];
    G.Stress.add(a, hit[0], 98); mood(a, hit[1]);
    a.reputation = U.clamp(a.reputation - hit[2], 0, 100);
    if (kind === 'neighbor') F().add(a, -Math.round(a.fanCasual * 0.01), 0, Math.round(a.fanCasual * 0.002) + 15);
    A().diary(a, D.HOME_DIARY[kind]);
    G.Media.post(kind === 'sasaeng' ? 'kenhsao' : 'hongbien', fill(E.post, { name }), a, { force: true });
    const ev = { type: 'homeRisk', artistId: a.id, kind, i: U.ri(0, E.text.length - 1), other: other ? other.id : null, rep: hit[2], critical: true };
    s.eventQueue.push(ev);
    return ev;
  };
  /* Các cách xử lý. Trả về { lines, bad } */
  Ho.CHOICES = {
    paparazzi: ['guard', 'legal', 'quiet'], sasaeng: ['guard', 'move', 'legal', 'dorm'], neighbor: ['sorry', 'clear', 'ignore'],
  };
  Ho.choice = {
    guard: { icon: '🛡️', name: 'Thuê vệ sĩ', cost: () => D.GUARD_FEE, desc: 'Trả theo tháng. Rắc rối ít hẳn, bạn ấy yên tâm ra ngoài.' },
    legal: { icon: '📜', name: 'Ra thông báo pháp lý trên Phở bò', cost: () => 8000000, desc: 'Cảnh cáo người xâm phạm đời tư. Có thể hiệu quả, có thể không.' },
    quiet: { icon: '🤐', name: 'Im lặng chờ qua', cost: () => 0, desc: 'Không tốn tiền, nhưng dễ bị đào sâu hơn.' },
    move: { icon: '🚚', name: 'Chuyển sang chung cư có an ninh', cost: () => D.RELOCATE_FEE, desc: 'Một năm yên ổn ở chỗ mới.' },
    dorm: { icon: '🛏️', name: 'Đón về lại ký túc xá', cost: () => 0, desc: 'An toàn nhất, bạn ấy hơi tiếc căn nhà.' },
    sorry: { icon: '🙇', name: 'Xin lỗi và làm cách âm', cost: () => 10000000, desc: 'Gặp hàng xóm nói chuyện đàng hoàng.' },
    clear: { icon: '🧾', name: 'Đưa bằng chứng đính chính', cost: () => 0, desc: 'Đúng thì lấy lại danh tiếng, sai thì mất thêm.' },
    ignore: { icon: '🙉', name: 'Bỏ qua', cost: () => 0, desc: 'Chuyện nhỏ, nhưng có khi thành chuyện lớn.' },
  };
  Ho.resolve = function (a, ev, key) {
    const s = G.state, c = Ho.choice[key], name = A().name(a), lines = [];
    const cost = c.cost(), rep = (n) => { a.reputation = U.clamp(a.reputation + n, 0, 100); };
    if (cost && !G.canAfford(cost)) return { ok: false, msg: `Cần ${U.money(cost)}.` };
    const other = ev.other && G.Drama.any(ev.other);
    const expose = () => { if (other && G.Drama.scandal(a, 'dating', { other: G.Outsiders.alias(other, a), otherId: other.id })) { lines.push(`💥 Chuyện tình với ${G.Outsiders.alias(other, a)} bị lộ hoàn toàn.`); return true; } return false; };
    let bad = false;
    if (key === 'guard') { Ho.setGuard(a, true); G.Stress.add(a, ev.kind === 'sasaeng' ? -18 : -8); A().addCloseness(a, 'ceo', 14); lines.push(`🛡️ Vệ sĩ có mặt trong một giờ, phí ${U.money(D.GUARD_FEE)} mỗi tháng.`, `😌 ${name} thấy yên tâm hơn nhiều.`); }
    if (key === 'move') { G.spend(cost, `Chuyển nhà – ${name}`); a.home.safe = s.day + 365; a.home.since = s.day; G.Stress.add(a, -16); A().addCloseness(a, 'ceo', 16); lines.push(`🚚 ${name} dọn sang chỗ mới ngay trong đêm, có bảo vệ trực suốt ngày.`); }
    if (key === 'dorm') { const r = Ho.back(a); if (!r.ok) return r; G.Stress.add(a, -12); mood(a, -4); lines.push(`🛏️ ${name} về lại ký túc xá. Cả phòng thức đợi.`); }
    if (key === 'legal') {
      G.spend(cost, `Luật sư – ${name}`);
      const ok = U.chance(ev.kind === 'sasaeng' ? 0.6 : 0.68);
      G.Media.post('kenhsao', `📜 ${s.ceo.companyName} ra thông báo: mọi hành vi quay lén, bám theo và xâm phạm chỗ ở của ${name} sẽ bị xử lý theo pháp luật.`, a, { force: true, pool: ok ? 'praise' : 'news' });
      if (ok) { G.Stress.add(a, -10); rep(ev.rep); A().addCloseness(a, 'ceo', 10); lines.push('📜 Bài đăng được chia sẻ rộng, fan cùng nhau báo cáo các tài khoản quấy rối.', '✅ Chuyện lắng xuống.'); if (a.fandom) a.fandom.loyalty = U.clamp(a.fandom.loyalty + 2, 5, 100); }
      else { bad = true; G.Stress.add(a, 5, 98); lines.push('📜 Thông báo đã đăng nhưng người kia dùng tài khoản khác quay lại.'); expose(); }
    }
    if (key === 'quiet') { G.Stress.add(a, 6, 98); rep(-1); bad = true; lines.push('🤐 Công ty không trả lời. Ảnh vẫn được chia sẻ thêm vài ngày.'); if (U.chance(0.75)) expose(); }
    if (key === 'sorry') { G.spend(cost, `Cách âm căn hộ – ${name}`); rep(3); G.Stress.add(a, -4); lines.push('🙇 Hàng xóm vui vẻ nhận lời xin lỗi và cả giỏ trái cây.', '⭐ Danh tiếng +3.'); }
    if (key === 'clear') {
      if (U.chance(0.55)) { rep(ev.rep + 1); G.Stress.add(a, -6); lines.push('🧾 Camera chung cư cho thấy tiếng ồn đến từ tầng trên. Người tố xóa bài.', `⭐ Danh tiếng +${ev.rep + 1}.`); }
      else { bad = true; rep(-3); G.Stress.add(a, 6, 95); lines.push('🧾 Càng giải thích càng bị soi. Danh tiếng −3.'); }
    }
    if (key === 'ignore') { bad = true; rep(-2); lines.push('🙉 Danh tiếng −2.'); if (!Sc().isMinor(a) && U.chance(0.4) && G.Drama.scandal(a, 'latenight')) lines.push('💥 Chuyện bị thổi phồng thành ồn ào lớn trên mạng.'); }
    G.autosave();
    return { ok: true, lines, bad };
  };

  /* ======================= NỐI VÀO NHỊP NGÀY ======================= */
  const am = A().morning;
  A().morning = function (a) { if (a.leave && G.state.day >= a.leave.until) Lv.end(a); return am.call(A(), a); };
  const ae = A().evening;
  A().evening = function (a) { if (a.leave) { Lv.nightly(a); return; } ae.call(A(), a); };
  G.V5.evenings.push(() => { Ho.daily(); Lv.daily(); Pa.daily(); });
  G.V5.monthlies.push(Ho.monthly);
})();
