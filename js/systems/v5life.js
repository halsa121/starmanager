/* V5 – Đời sống nghệ sĩ: áp lực tinh thần, kỳ nghỉ dưỡng, tin đồn từ 7 tim, kỷ niệm ngày debut, giải nghệ.
   a.stress 0–100 · a.workStreak: số ngày làm liền · a.burn: số ngày kiệt quệ liền
   s.vacations = [{ id, artistIds, key, start, end, cost }] */
(function () {
  const G = window.G, U = G.U, D = G.D;
  const A = () => G.Artists;
  const F = () => G.Fans;
  const Sc = () => G.Schedule;
  const fill = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => (o[k] !== undefined ? o[k] : m));

  /* ======================= ÁP LỰC TINH THẦN ======================= */
  const St = (G.Stress = {});
  St.of = (a) => Math.round(a.stress ?? D.STRESS_START);
  St.level = (a) => D.STRESS_LEVELS.find((x) => St.of(a) < x.max);
  /* Cộng/trừ áp lực. cap: việc này không đẩy áp lực vượt quá mức đó */
  St.add = function (a, n, cap = 100) {
    const cur = a.stress ?? D.STRESS_START;
    a.stress = n > 0 ? Math.max(cur, Math.min(cap, cur + n)) : Math.max(0, cur + n);
  };
  St.trainK = (a) => 1 - Math.max(0, (a.stress || 0) - 50) / 125;
  /* Chất lượng làm việc của một đội hình khi có người quá áp lực (0,75–1) */
  St.workK = function (ids) {
    const ms = ids.map((x) => (typeof x === 'string' ? A().byId(x) : x)).filter(Boolean);
    if (!ms.length) return 1;
    return U.clamp(1 - ms.reduce((t, a) => t + Math.max(0, (a.stress || 0) - 55), 0) / ms.length / 180, 0.75, 1);
  };
  St.nightly = function (a) {
    const s = G.state;
    if (a.hospital || a.recovery) { St.add(a, -1.5); a.workStreak = 0; return; } // không tập, không làm theo thời khóa biểu
    if (a.leave) { St.add(a, -(a.leave.type === 'school' ? 1.2 : 1.8)); a.workStreak = 0; a.burn = 0; return; } // đang tạm nghỉ dài hạn
    // Cộng dồn theo từng buổi: bốn buổi ban ngày bằng một ngày đủ, buổi tối tính thêm
    const items = Sc().day(a.id, s.day), keys = items.map((x) => (x ? x.activity : null));
    if (keys.includes('vacation')) { a.workStreak = 0; a.burn = 0; return; } // kỳ nghỉ tính riêng
    let up = 0, down = 0, cap = 0, busy = 0;
    keys.forEach((key, i) => {
      const act = key && D.ACTIVITIES[key];
      if (!act) { down += i === D.EVENING ? D.STRESS_FREE_NIGHT : D.STRESS_FREE; return; }
      const [n, c] = D.STRESS_ACT[key] || (act.work ? [2, 75] : act.restore ? D.STRESS_ACT.rest : D.STRESS_TRAIN);
      if (n <= 0) { down -= n / 4; return; }
      if (i < D.EVENING && key !== 'school') busy++; // giờ học ở trường không tính là kín lịch
      up += n / 4 * (i === D.EVENING ? 1.6 : 1) * (act.work ? 1.25 : 1); cap = Math.max(cap, c);
    });
    if (busy >= 4) up += keys[D.EVENING] && !D.ACTIVITIES[keys[D.EVENING]].lock ? D.STRESS_PACKED_NIGHT : D.STRESS_PACKED;
    // Tối được ở nhà, sáng được gặp bạn cùng lớp: tinh thần hồi lại dần
    const eve = keys[D.EVENING];
    if (a.mood < 60 && (!eve || eve === 'selfstudy') && U.chance(0.6)) a.mood++;
    if (a.mood < 60 && keys.includes('school') && U.chance(0.4)) a.mood++;
    if (busy >= 4) a.stats.stamina = U.clamp(a.stats.stamina - D.PACKED_DRAIN, 0, 100); // cả ngày không có lúc nghỉ
    a.workStreak = busy >= 3 ? (a.workStreak || 0) + 1 : 0;
    const mgr = G.Company.managerOf(a);
    if (up) St.add(a, up * (mgr ? (mgr.retired ? 0.7 : 0.85) : 1), Math.min(100, cap + (busy >= 4 ? 8 : 0)));
    if (down) St.add(a, -down);
    if (a.workStreak > D.STRESS_STREAK) St.add(a, Math.min(2.5, (a.workStreak - D.STRESS_STREAK) * 0.25), 82);
    if (G.Drama && G.Drama.serious(a)) St.add(a, 2.2);
    if (a.mood < 30) St.add(a, 1, 85);
    if (a.stats.stamina < 25) St.add(a, 1, 85);
    const close = A().hearts(a.closeness.ceo);
    St.add(a, -(D.STRESS_RELIEF + (close >= 5 ? 0.3 : 0) + (a.mood > 75 ? 0.3 : 0) + (G.Legacy && G.Legacy.head() ? 0.4 : 0)));
    if (a.stress >= 68 && U.chance(0.14)) A().diary(a, U.pick(D.DIARY_STRESS.high)); else if (a.stress < 12 && U.chance(0.02)) A().diary(a, U.pick(D.DIARY_STRESS.calm));
    // Kiệt quệ nhiều ngày liền: trưởng phòng báo để Chủ tịch quyết định
    a.burn = a.stress >= D.STRESS_BURN ? (a.burn || 0) + 1 : 0;
    if (a.burn >= D.STRESS_BURN_DAYS && !(a.burnCool > s.day)) {
      a.burnCool = s.day + 30;
      s.eventQueue.push({ type: 'burnout', artistId: a.id, critical: true });
    }
  };
  /* Xử lý kiệt quệ: gặp chuyên gia tâm lý hoặc động viên cố tiếp */
  St.counsel = function (a) {
    if (!G.canAfford(D.COUNSEL_FEE)) return { ok: false, msg: 'Không đủ tiền mời chuyên gia tâm lý.' };
    G.spend(D.COUNSEL_FEE, `Chuyên gia tâm lý – ${A().name(a)}`);
    St.add(a, -35); a.burn = 0;
    a.mood = U.clamp(a.mood + 8, 0, 100);
    A().addCloseness(a, 'ceo', 10);
    A().diary(a, 'Nói chuyện với chuyên gia hai tiếng. Hóa ra khóc ra được thì nhẹ hơn nhiều.');
    G.autosave();
    return { ok: true, msg: `${A().name(a)} đã được gặp chuyên gia tâm lý. Áp lực giảm mạnh.` };
  };
  St.push = function (a) {
    A().addCloseness(a, 'ceo', -25);
    a.mood = U.clamp(a.mood - 15, 0, 100);
    a.burn = 0;
    A().diary(a, 'Được bảo là cố thêm chút nữa. Chút nữa là bao lâu nhỉ?');
    if (U.chance(0.35)) { a.stats.stamina = Math.min(a.stats.stamina, 5); A().hospitalize(a); return { msg: `${A().name(a)} gắng quá sức và phải nhập viện.` }; }
    // Nghệ sĩ còn hợp đồng: bất mãn cộng thêm, dễ đòi chấm dứt hợp đồng
    a.burnPushed = (a.burnPushed || 0) + 1;
    return { msg: `${A().name(a)} cố làm tiếp, nhưng buồn thấy rõ.` };
  };

  /* ======================= KỲ NGHỈ DƯỠNG ======================= */
  const Va = (G.Vacation = {});
  Va.list = () => (G.state.vacations = G.state.vacations || []);
  Va.byId = (id) => Va.list().find((v) => v.id === id);
  /* Kỳ nghỉ đang diễn ra hoặc sắp tới của một người */
  Va.of = (a) => Va.list().find((v) => v.artistIds.includes(a.id) && v.end >= G.state.day) || null;
  Va.now = (a) => Va.list().find((v) => v.artistIds.includes(a.id) && v.start <= G.state.day && v.end >= G.state.day) || null;
  Va.can = function (a) {
    const s = G.state;
    if (!A().available(a)) return 'Đang nằm viện hoặc hồi phục';
    if (G.ProjectGroup && G.ProjectGroup.away(a)) return 'Đang hoạt động cùng nhóm dự án';
    if (Va.of(a)) return 'Đã có kỳ nghỉ rồi';
    if (a.lastVacation != null && s.day - a.lastVacation < D.VACATION_GAP) return `Vừa đi nghỉ, ${D.VACATION_GAP - (s.day - a.lastVacation)} ngày nữa mới xếp tiếp được`;
    return null;
  };
  /* Đặt kỳ nghỉ từ ngày sớm nhất còn trống kể từ from */
  Va.book = function (ids, key, from) {
    const s = G.state, v = D.VACATIONS[key];
    const ms = ids.map((id) => A().byId(id)).filter(Boolean);
    if (!v || !ms.length) return { ok: false, msg: 'Chọn người đi nghỉ trước nhé.' };
    const no = ms.map((a) => [a, Va.can(a)]).find(([, w]) => w);
    if (no) return { ok: false, msg: `${A().name(no[0])}: ${no[1].charAt(0).toLowerCase() + no[1].slice(1)}.` };
    const cost = v.cost * ms.length;
    if (!G.canAfford(cost)) return { ok: false, msg: `Cần ${U.money(cost)}.` };
    const start = Sc().firstFree(ids, v.days, Math.max(from ?? s.day + 1, s.day + (s.minute > D.DAY_START + 60 ? 1 : 0)), false);
    if (start === null) return { ok: false, msg: 'Lịch kín quá, chưa tìm được mấy ngày trống liền nhau.' };
    G.spend(cost, `Kỳ nghỉ ${v.name.toLowerCase()} – ${ms.map((a) => A().name(a)).join(', ')}`);
    const id = U.uid('vac_');
    const t = { id, artistIds: ids.slice(), key, start, end: start + v.days - 1, cost };
    Va.list().push(t);
    ids.forEach((x) => Sc().addWork(x, 'vacation', t.start, t.end, id));
    ms.forEach((a) => { a.mood = U.clamp(a.mood + 5, 0, 100); A().diary(a, `Chủ tịch cho đi nghỉ: ${v.name.toLowerCase()} ngày ${U.fmtDM(t.start)}. Đếm ngược từng ngày!`); });
    G.autosave();
    return { ok: true, trip: t, msg: `Đã xếp kỳ nghỉ ${v.name.toLowerCase()} ${U.fmtDM(t.start)}–${U.fmtDM(t.end)}.` };
  };
  Va.cancel = function (id) {
    const s = G.state, t = Va.byId(id);
    if (!t || t.start <= s.day) return { ok: false, msg: 'Chuyến đi đã bắt đầu, không hủy được nữa.' };
    Sc().removeWork(id, s.day);
    s.vacations = Va.list().filter((x) => x !== t);
    G.addIncome(t.cost * 0.7, 'Hoàn tiền đặt kỳ nghỉ');
    t.artistIds.map((x) => A().byId(x)).filter(Boolean).forEach((a) => { a.mood = U.clamp(a.mood - 8, 0, 100); St.add(a, 4); A().diary(a, 'Kỳ nghỉ bị hủy. Va li xếp rồi lại dỡ ra…'); });
    G.autosave();
    return { ok: true, msg: 'Đã hủy kỳ nghỉ, được hoàn 70%.' };
  };
  /* Có việc dài ngày chen vào (vào nhóm dự án, nằm viện): rút người này khỏi các kỳ nghỉ bị trùng, hoàn lại phần tiền của họ */
  Va.drop = function (a, from, to = Infinity) {
    const s = G.state;
    Va.list().filter((t) => t.artistIds.includes(a.id) && t.end >= from && t.start < to).forEach((t) => {
      s.schedules = s.schedules.filter((e) => !(e.artistId === a.id && e.workId === t.id && e.start > s.day));
      s.schedules.forEach((e) => { if (e.artistId === a.id && e.workId === t.id && e.end >= from) e.end = Math.max(e.start, from - 1); });
      if (t.start > s.day) {
        G.addIncome(Math.round(t.cost / t.artistIds.length), 'Hoàn tiền đặt kỳ nghỉ');
        t.cost -= Math.round(t.cost / t.artistIds.length);
        t.artistIds = t.artistIds.filter((x) => x !== a.id);
      }
    });
    s.vacations = Va.list().filter((t) => t.artistIds.length);
  };
  Va.session = function (a) { a.today.activity = 'vacation'; a.stats.stamina = U.clamp(a.stats.stamina + 7, 0, 100); };
  Va.nightly = function () {
    const s = G.state;
    Va.list().filter((t) => t.start <= s.day && t.end >= s.day).forEach((t) => {
      const v = D.VACATIONS[t.key], ms = t.artistIds.map((id) => A().byId(id)).filter((a) => a && !a.hospital);
      ms.forEach((a) => {
        if ((Sc().on(a.id, s.day) || {}).workId !== t.id) return; // có việc khác chen vào: hôm nay coi như không được nghỉ
        St.add(a, -v.stress / v.days);
        a.mood = U.clamp(a.mood + v.mood / v.days, 0, 100);
        A().diary(a, fill(U.pick(v.diary.filter((x) => !(a.diary || []).some((d) => d.text === x)).concat(v.diary[0])), { home: a.hometown || 'quê' }));
        const pub = a.status === 'debuted' || a.publicized;
        if (pub && U.chance(1.1 / v.days) && !t.posted) {
          t.posted = true;
          G.Social.post(a, 'daily', fill(U.pick(v.post), { home: a.hometown || 'quê' }), { auto: true });
        }
        if (s.day === t.end) {
          a.lastVacation = s.day;
          A().addCloseness(a, 'ceo', 14);
          if (G.Inbox.send) G.Inbox.send(a, 'vacthanks', { trip: v.name.toLowerCase() });
        }
      });
      // Đi chung thì thân nhau hơn
      if (ms.length > 1) for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) A().addCloseness(ms[i], ms[j].id, 8);
    });
    s.vacations = Va.list().filter((t) => t.end >= s.day - 30);
  };

  /* ======================= TIN ĐỒN HẸN HÒ (TỪ 7 TIM) ======================= */
  function rumors() {
    const s = G.state;
    if (s.rumorCool > s.day) return;
    const pub = (a) => a.rival ? G.Rivals.isPublic(a) : a.status === 'debuted' || a.publicized;
    const pairs = [];
    s.artists.filter(pub).forEach((a) => Object.keys(a.closeness).forEach((id) => {
      if (id === 'ceo' || a.closeness[id] < D.HEART_CRUSH) return;
      const b = G.Drama.any(id);
      if (!b || !pub(b) || (!b.rival && b.id < a.id) || !A().canLove(a, b) || G.Drama.bond(a, b) === 'dislike' || G.Couple.known(a, b)) return;
      pairs.push([a, b]);
    }));
    if (!pairs.length || !U.chance(Math.min(0.02, pairs.length * 0.004))) return;
    const [a, b] = U.pick(pairs);
    s.rumorCool = s.day + 45;
    const text = fill(U.pick(D.RUMOR_TPL), { a: A().name(a), b: A().name(b) });
    G.Media.post('hongbien', text, a, { force: true });
    G.Social.news({ title: `Rộ tin ${A().name(a)} và ${A().name(b)} hẹn hò`, body: 'Cả hai phía đều chưa lên tiếng. Fan chia làm hai phe tranh luận.', heat: 48, tag: 'Tin đồn', ref: F().ref(a) });
    St.add(a, 5, 85); if (!b.rival) St.add(b, 5, 85);
    A().diary(a, `Trên mạng đồn mình với ${A().name(b)}. Đọc mà nóng cả tai.`);
  }

  /* ======================= KỶ NIỆM NGÀY DEBUT ======================= */
  const An = (G.Anniversary = {});
  const debutOf = (e) => (e.debutDay != null ? e.debutDay : e.contract && e.contract.no ? e.contract.startDay : null);
  An.years = function (e, day = G.state.day) {
    const dd = debutOf(e);
    if (dd == null || e.status !== 'debuted') return 0;
    const x = U.dateParts(dd), t = U.dateParts(day);
    const last = x.m === 2 && x.d === 29 && t.m === 2 && t.d === 28 && U.dateParts(day + 1).d === 1; // ngày 29/2: năm thường mừng vào 28/2
    return (x.d === t.d && x.m === t.m) || last ? t.y - x.y : 0;
  };
  An.next = function (e) { // ngày kỷ niệm sắp tới (để hiện ở hồ sơ)
    const dd = debutOf(e);
    if (dd == null) return null;
    for (let d = G.state.day; d < G.state.day + 367; d++) if (An.years(e, d) > 0) return d;
    return null;
  };
  An.morning = function () {
    const s = G.state;
    const push = (e) => { const n = An.years(e); if (n > 0 && e.annivY !== n && !s.eventQueue.some((x) => x.type === 'anniversary' && x.refId === e.id)) s.eventQueue.push({ type: 'anniversary', refId: e.id, n, critical: true }); };
    s.groups.forEach(push);
    // Ra mắt cùng ngày với nhóm thì mừng chung với nhóm
    s.artists.forEach((a) => { const g = a.groupId && G.Company.group(a.groupId); if (!(g && g.status === 'debuted' && Math.abs((g.debutDay ?? -99) - (debutOf(a) ?? 99)) <= 1)) push(a); });
  };
  An.cost = (e, key) => Math.round(D.ANNIV[key].cost * (F().isGroup(e) ? 1.4 : 1) / 1e6) * 1e6;
  An.celebrate = function (e, key, n) {
    const s = G.state, k = D.ANNIV[key];
    const cost = An.cost(e, key);
    if (!G.canAfford(cost)) return { ok: false, msg: `Cần ${U.money(cost)}.` };
    G.spend(cost, `${k.name} – ${F().name(e)}`);
    e.annivY = n;
    const name = F().name(e), out = [];
    const loyal = (v) => { if (e.fandom) { e.fandom.loyalty = U.clamp(e.fandom.loyalty + v, 0, 100); out.push(`Fandom gắn bó +${v}`); } };
    if (key === 'live') { loyal(6); out.push(`+${F().gain(e, 120 + e.fans * 0.008, 0.35).toLocaleString('vi-VN')} fan`); }
    else if (key === 'song') {
      loyal(4);
      const up = Math.round(Math.min(e.fanCasual, 150 + e.fanCasual * 0.05));
      F().add(e, -up, up, 0);
      e.reputation = U.clamp(e.reputation + 4, 0, 100);
      out.push(`${up.toLocaleString('vi-VN')} fan trở thành fan cứng`, 'Danh tiếng +4');
    } else {
      loyal(11);
      e.reputation = U.clamp(e.reputation + 1, 0, 100);
      const ents = F().isGroup(e) ? [e, ...F().members(e)] : [e];
      ents.forEach((x) => { x.fansiteShield = s.day + 180; });
      (s.fansites || []).filter((f) => ents.some((x) => x.id === f.owner.id) && f.status !== 'active').forEach((f) => { f.status = 'active'; out.push(`Trạm "${f.name}" mở cửa trở lại`); });
      out.push('Fansite yên tâm hoạt động trong 6 tháng tới');
      F().gain(e, 200 + e.fans * 0.01, 0.4);
      ents.forEach((x) => G.Media.fansitePhoto(x, fill(U.pick(D.ANNIV_POST.expo), { name: F().name(x), n })));
    }
    const text = fill(U.pick(D.ANNIV_POST[key]), { name, n });
    G.Media.post('fandom247', text, e, { force: true, pool: 'fandom', k: key === 'expo' ? 1.6 : 1 });
    G.Social.news({ title: `${name} kỷ niệm ${n} năm ra mắt`, body: `${s.ceo.companyName} tổ chức ${k.name.toLowerCase()} để cảm ơn người hâm mộ.`, heat: 34 + Math.min(30, e.fans / 8000), tag: 'Fandom', ref: F().ref(e) });
    F().members(e).forEach((m) => { m.mood = U.clamp(m.mood + 12, 0, 100); St.add(m, -8); A().addCloseness(m, 'ceo', 8); A().diary(m, `Tròn ${n} năm ngày ra mắt. ${key === 'live' ? 'Livestream mà cứ rưng rưng.' : key === 'song' ? 'Hát bài tặng fan, tới đoạn cuối thì lạc giọng.' : 'Đi giữa phòng triển lãm toàn ảnh mình, thấy như lật lại cuốn nhật ký.'}`); });
    F().markActive(e);
    G.autosave();
    return { ok: true, msg: `${k.name}: ${out.join(' · ')}.` };
  };
  An.skip = function (e, n) {
    e.annivY = n;
    if (e.fandom) e.fandom.loyalty = U.clamp(e.fandom.loyalty - 3, 5, 100);
    F().members(e).forEach((m) => { m.mood = U.clamp(m.mood - 5, 0, 100); A().diary(m, `Hôm nay tròn ${n} năm ra mắt mà công ty không làm gì. Tự mua cái bánh nhỏ ăn một mình.`); });
    G.autosave();
  };

  /* ======================= GIẢI NGHỆ & NHÂN SỰ KỲ CỰU ======================= */
  const Lg = (G.Legacy = {});
  Lg.staff = () => G.state.staff.filter((x) => x.retired);
  Lg.head = () => G.state.staff.find((x) => x.role === 'head') || null;
  Lg.writers = () => G.state.staff.filter((x) => x.role === 'songwriter');
  Lg.mentors = () => G.state.staff.filter((x) => x.role === 'trainer' && x.retired);
  Lg.years = (a) => { const d = debutOf(a); return d == null ? 0 : (G.state.day - d) / 365; };
  Lg.married = (a) => { const p = G.Drama.partnerOf(a); return !!(p && G.Drama.bond(a, p) === 'married'); };
  /* Điểm di sản 0–100: sự nghiệp càng rực rỡ thì khi làm nhân sự càng giỏi */
  Lg.score = function (a) {
    const best = Math.max(...D.SKILL_KEYS.map((k) => a.stats[k]));
    return Math.round(U.clamp(best * 0.45 + a.reputation * 0.25 + Math.log10((a.fans || 0) + 10) * 4 + Math.min(12, (a.trophies || []).length * 3) + Math.min(6, Lg.years(a)), 5, 100));
  };
  /* Lý do khiến nghệ sĩ muốn giải nghệ (null: chưa nghĩ tới) */
  Lg.reason = function (a) {
    if (a.status !== 'debuted' || !a.contract || (G.ProjectGroup && G.ProjectGroup.away(a))) return null;
    const age = A().age(a);
    if (age >= D.RETIRE_AGE) return 'age';
    if (Lg.married(a) && age >= 26) return 'married';
    if (age >= 26 && (a.stress || 0) >= 75) return 'tired';
    if (age >= 28 && Lg.years(a) >= 7) return 'long';
    return null;
  };
  Lg.monthly = function () {
    const s = G.state;
    s.artists.forEach((a) => {
      const r = Lg.reason(a);
      if (!r || a.retireAsk > s.day || s.eventQueue.some((x) => x.type === 'retire')) return;
      const p = { age: 0.03 + (A().age(a) - D.RETIRE_AGE) * 0.012, married: 0.018, tired: 0.03, long: 0.02 }[r];
      if (!U.chance(p)) return;
      a.retireAsk = s.day + 240;
      s.eventQueue.push({ type: 'retire', artistId: a.id, why: r, critical: true });
    });
  };
  Lg.keep = function (a) { // thuyết phục ở lại hoạt động
    a.retireAsk = G.state.day + 240;
    const p = U.clamp(0.3 + A().hearts(a.closeness.ceo) * 0.05 + (a.mood - 50) / 250 - (a.stress || 0) / 300, 0.1, 0.9);
    if (U.chance(p)) {
      a.mood = U.clamp(a.mood + 4, 0, 100);
      A().diary(a, 'Chủ tịch giữ mình lại. Thôi thì… thêm một mùa nữa vậy.');
      return { ok: true, msg: `${A().name(a)} đồng ý ở lại sân khấu thêm một thời gian.` };
    }
    return { ok: false, msg: `${A().name(a)} đã quyết rồi, xin Chủ tịch hiểu cho.` };
  };
  Lg.roleOk = (role) => !(role === 'head' && Lg.head());
  /* Giải nghệ. role: trainer | manager | songwriter | head; null là chia tay hẳn */
  Lg.retire = function (a, role) {
    const s = G.state;
    const name = A().name(a), score = Lg.score(a), k = score / 100;
    const rec = { id: a.id, name, realName: a.realName, gender: a.gender, day: s.day, career: G.Career.role(a), debutDay: G.Career.debutDay(a), years: Math.max(0, Math.round(Lg.years(a) * 10) / 10), rep: a.reputation, fans: a.fans, trophies: (a.trophies || []).slice(), score, role: role || null, appearance: JSON.parse(JSON.stringify(a.appearance)) };
    if (Lg.married(a)) rec.married = A().name(G.Drama.partnerOf(a));
    const stat = D.TRAINER_STATS.slice().sort((x, y) => a.stats[y] - a.stats[x])[0];
    G.Social.news({ title: `${name} chính thức giải nghệ${rec.years >= 1 ? ` sau ${Math.round(rec.years)} năm sự nghiệp` : ''}`, body: role ? `${name} sẽ ở lại ${s.ceo.companyName} trong vai trò ${D.LEGACY_ROLES[role].name.toLowerCase()}.` : 'Người hâm mộ gửi lời tạm biệt và cảm ơn những sân khấu đã qua.', heat: 58 + Math.min(35, a.fans / 6000), tag: 'Tin nóng', ref: F().ref(a), force: true });
    G.Media.post('fandom247', `💞 Cảm ơn ${name} vì tất cả. ${role ? `Từ nay là ${D.LEGACY_ROLES[role].name.toLowerCase()} của ${s.ceo.companyName} rồi đó!` : 'Chúc bạn bình yên ở chặng đường mới.'}`, null, { force: true, pool: 'fandom' });
    A().diary(a, role ? `Hôm nay cất micro. Từ mai mình là ${D.LEGACY_ROLES[role].name.toLowerCase()} của công ty.` : 'Hôm nay cất micro. Cảm ơn Chủ tịch, cảm ơn sân khấu.');
    s.alumni = (s.alumni || []).concat(rec);
    G.Drama.release(a, 'retire');
    s.exArtists = s.exArtists.filter((x) => x.id !== a.id); // đã giải nghệ thì không công ty nào ký lại nữa
    if (role) {
      const st = { id: 'st_' + a.id, name, gender: a.gender, title: D.LEGACY_ROLES[role].name, appearance: rec.appearance, role, retired: true, legacy: score, hiredDay: s.day, salary: Math.round(D.LEGACY_SALARY[role] * (0.75 + k * 0.5) / 1e5) * 1e5 };
      if (role === 'trainer') Object.assign(st, { stat, tier: 3, boost: Math.round((0.45 + k * 0.45) * 100) / 100 });
      if (role === 'manager') Object.assign(st, { skill: Math.min(1, 0.6 + k * 0.45), assign: { artists: [], groupId: null } });
      if (role === 'songwriter') st.write = Math.round(U.clamp((a.stats.vocal + a.stats.improv) / 2 * 0.55 + score * 0.45 + 8, 40, 97));
      s.staff.push(st);
    }
    s.prestige = U.clamp((s.prestige ?? 50) + 3, 0, 100);
    G.autosave();
    return { ok: true, msg: role ? `${name} ở lại công ty làm ${D.LEGACY_ROLES[role].name.toLowerCase()}!` : `${name} đã giải nghệ. Cả công ty ra tiễn.` };
  };

  /* ======================= NỐI VÀO NHỊP NGÀY ======================= */
  const v4m = G.V4.morning, v4e = G.V4.evening, v4mo = G.V4.monthly;
  G.V5 = { mornings: [], evenings: [], monthlies: [] }; // các file v5* khác đăng ký thêm vào đây
  G.V4.morning = function () { v4m(); G.V5.mornings.forEach((f) => f()); };
  G.V4.evening = function () { v4e(); G.V5.evenings.forEach((f) => f()); };
  G.V4.monthly = function () { v4mo(); G.V5.monthlies.forEach((f) => f()); };
  G.V5.mornings.push(An.morning);
  G.V5.evenings.push(() => { G.state.artists.slice().forEach(St.nightly); Va.nightly(); rumors(); });
  G.V5.monthlies.push(Lg.monthly);
  G.V5.evenings.push(() => G.Inbox.staffDaily());
  // Thực tập sinh theo kế hoạch dinh dưỡng tăng cân khỏe mạnh: khoe với Chủ tịch
  G.V5.monthlies.push(() => G.state.artists.forEach((a) => {
    const b = A().bmi(a);
    if (a.status === 'trainee' && b >= 18.3 && b <= 22 && ((a.growth && a.growth.nutrition) || U.chance(0.12)) && U.chance(0.4)) G.Inbox.send(a, 'v5weight', { kg: (U.ri(3, 11) / 10).toFixed(1).replace('.', ',') });
  }));
})();
