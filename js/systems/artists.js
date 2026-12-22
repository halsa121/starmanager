/* Nghệ sĩ: tạo ngẫu nhiên, chỉ số, tập luyện, sức khỏe, quan hệ */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;

  /* nation: buộc theo một quốc tịch */
  function makeName(gender, vnOnly, nation) {
    const land = nation && D.FOREIGN.find((x) => x.nationality === nation);
    if (!land && (vnOnly || Math.random() < 0.78)) {
      const female = gender === 'Nữ';
      const last = U.pick(D.VN_LAST);
      const first = U.pick(female ? D.VN_FIRST_F : D.VN_FIRST_M);
      let mid = U.pick(female ? D.VN_MID_F : D.VN_MID_M);
      for (let i = 0; i < 5 && mid === first; i++) mid = U.pick(female ? D.VN_MID_F : D.VN_MID_M);
      return { realName: `${last} ${mid} ${first}`, nationality: 'Việt Nam', hometown: U.pick(D.VN_HOMETOWNS), native: 'Tiếng Việt' };
    }
    const f = land || U.pick(D.FOREIGN);
    return {
      realName: U.pick(gender === 'Nữ' ? f.female : f.male),
      nationality: f.nationality,
      hometown: U.pick(f.towns),
      native: f.native,
    };
  }

  function makeLanguages(native, foreign) {
    const langs = [`${native} (bản ngữ)`];
    if (foreign) langs.push(`Tiếng Việt (${U.pick(['cơ bản', 'khá'])})`);
    const extra = U.pickN(D.EXTRA_LANGS.filter((l) => l !== native), U.pick([0, 1, 1, 2]));
    extra.forEach((l) => { if (!langs.some((x) => x.startsWith(l))) langs.push(`${l} (${U.pick(D.LANG_LEVELS)})`); });
    return langs;
  }

  /* Có tài năng ở kỹ năng nào thì kỹ năng đó luôn cao nhất trong các kỹ năng của người đó.
     fresh: lúc mới tạo thì cao hơn hẳn, về sau chỉ giữ cho không bị kỹ năng khác vượt mặt */
  function talentTop(a, fresh) {
    const own = [...new Set((a.talents || []).flatMap((t) => D.TALENTS[t].stats))].filter((k) => k !== 'stamina');
    if (!own.length) return;
    const rest = Math.max(...D.SKILL_KEYS.filter((k) => k !== 'stamina' && !own.includes(k)).map((k) => a.stats[k]));
    own.forEach((k) => { if (a.stats[k] <= rest) a.stats[k] = Math.min(100, rest + (fresh ? U.ri(3, 9) : 1)); });
  }

  /* Tạo một ứng viên mới (tuổi 13–23) */
  /* opts.vnOnly: chỉ người Việt, chỉ biết tiếng Việt (lứa thực tập sinh đầu tiên) · nation, gender, age, talent: định sẵn (tuyển sinh toàn cầu, con của nghệ sĩ) */
  function generate(day = 0, opts = {}) {
    const gender = opts.gender || (Math.random() < 0.55 ? 'Nữ' : 'Nam');
    const nm = makeName(gender, opts.vnOnly, opts.nation);
    const age = opts.age ?? U.ri(D.MIN_TRAINEE_AGE, 23);
    const t = U.dateParts(day);
    // Ngày sinh sao cho đủ `age` tuổi vào ngày hiện tại
    const birthMonth = U.ri(1, 12), birthDay = U.ri(1, 28);
    let y = t.y - age;
    if (birthMonth > t.m || (birthMonth === t.m && birthDay > t.d)) y -= 1;
    const height = gender === 'Nữ' ? U.ri(152, 170) : U.ri(164, 186);
    // ~25% rơi vào BMI 23–24.9 để có sự kiện giảm cân
    const bmi = Math.random() < 0.25 ? U.rf(23.1, 24.6) : U.rf(17.6, 22.6);
    const weight = Math.round(bmi * (height / 100) ** 2 * 10) / 10;
    const talents = U.chance(opts.talent ?? D.TALENT_CHANCE) ? [U.pick(Object.keys(D.TALENTS))] : [];
    const base = () => U.ri(...D.START_SKILL);
    const stats = { stamina: U.ri(70, 100), vocal: base(), dance: base(), improv: base(), acting: base(), visual: U.ri(...D.START_VISUAL) };
    if (talents.includes('iron')) stats.stamina = 100;
    talentTop({ talents, stats }, true);
    const likes = U.pickN(D.LIKES, U.ri(1, 2));
    const dislikes = U.pickN(D.DISLIKES, U.ri(1, 2));

    return {
      id: U.uid('a'),
      realName: nm.realName,
      stageName: '',
      gender,
      dob: { d: birthDay, m: birthMonth, y },
      nationality: nm.nationality,
      hometown: nm.hometown,
      height,
      weight,
      personality: U.pickN(D.PERSONALITIES, U.ri(1, 2)),
      likes,
      dislikes,
      mbti: U.pick(D.MBTI),
      talents,
      languages: opts.vnOnly ? ['Tiếng Việt (bản ngữ)'] : makeLanguages(nm.native, nm.nationality !== 'Việt Nam'),
      reputation: U.ri(0, 8),
      fans: U.ri(0, 40),
      stats,
      mood: U.ri(55, 80),
      status: 'trainee',
      joinDay: day,
      contract: null,
      hospital: null, // { start, until }
      recovery: null, // { start, until, label }
      braces: null,   // { until }
      closeness: { ceo: U.ri(5, 40) },
      diary: [],
      appearance: G.Style.freshen(G.Sprites.randomAppearance(gender), gender, age),
      today: { gains: {}, sessions: 0 },
      lastTalkDay: -1,
      lastGiftDay: -1,
      weightCooldown: 0,
      titles: [],
      bonds: {},
      projects: [],
      account: false,
    };
  }
  function generateV2(day, opts) { return G.Style.sync(G.migrateArtist(generate(day, opts))); }

  const A = (G.Artists = {});
  A.generate = generateV2;
  A.talentTop = talentTop;
  A.makeName = makeName;
  A.generateMany = (n, day, opts) => Array.from({ length: n }, () => generateV2(day, opts));

  A.recruit = function (a, s = G.state) {
    a.joinDay = s.day;
    s.artists.forEach((o) => {
      const v = U.ri(10, 35);
      a.closeness[o.id] = v;
      o.closeness[a.id] = v;
    });
    G.migrateArtist(a);
    s.artists.push(a);
    if (!a.plan) a.plan = G.Schedule.makePlan(a, s);
    if (G.Company) G.Company.autoDorm(a, s);
    A.diary(a, `Ngày đầu tiên vào công ty ${s.ceo.companyName}. Hồi hộp quá!`, s);
  };

  A.byId = (id) => G.state.artists.find((a) => a.id === id);
  A.name = (a) => (a.stageName && a.stageName.trim()) || a.realName;
  A.age = (a, day = G.state ? G.state.day : 0) => U.ageOn(a.dob, day);
  A.bmi = (a) => a.weight / (a.height / 100) ** 2; // không hiển thị trên giao diện
  A.hearts = (pts) => U.clamp(1 + Math.floor((pts || 0) / 100), 1, D.HEART_MAX);
  /* Hai người có thể nảy sinh tình cảm: đều đủ 18 tuổi, không phải người nhà, chưa có người yêu khác */
  A.canLove = (a, b) => {
    if (!a || !b || A.age(a) < 18 || A.age(b) < 18 || (G.Family && G.Family.blood(a, b))) return false;
    // Đã có người yêu khác, hoặc đã kết hôn (kể cả khi vợ/chồng đã rời ngành)
    const taken = (x, y) => Object.keys(x.bonds || {}).some((k) => k !== y.id && (x.bonds[k] === 'married' || (x.bonds[k] === 'dating' && G.Drama && G.Drama.any(k))));
    return !taken(a, b) && !taken(b, a);
  };
  /* Nhãn theo số tim. Truyền thêm hai người (a, b) để biết là bạn bè, cảm nắng hay người yêu; bỏ trống b là với Chủ tịch */
  A.heartLabel = (h, a, b) => {
    if (a && b) {
      const bond = G.Drama && G.Drama.bond(a, b);
      if (h >= 9 && bond === 'dating') return h >= 10 ? 'Tri kỷ · Người yêu' : 'Hẹn hò';
      if (h >= 7 && h <= 8 && A.canLove(a, b)) return 'Rất thân / Cảm nắng';
    }
    return D.HEART_LABELS[h];
  };
  A.isHospital = (a) => !!a.hospital;
  A.isRecovering = (a) => !!a.recovery;
  A.available = (a) => !a.hospital && !a.recovery && !a.leave;
  A.expression = (a) => (a.hospital ? 'sad' : G.Sprites.expressionFor(a));

  A.diary = function (a, text, s = G.state) {
    a.diary.push({ day: s ? s.day : 0, text });
    if (a.diary.length > D.DIARY_KEEP) a.diary.splice(0, a.diary.length - D.DIARY_KEEP);
  };

  /* Chọn một câu nhật ký hợp hoàn cảnh: gom các nhóm câu đang đúng, bốc theo trọng số, né câu đã viết gần đây */
  A.diaryLine = function (a, actKey) {
    const s = G.state, X = D.DIARY, t = U.dateParts(s.day);
    const any = (id) => (G.Drama && G.Drama.any(id)) || A.byId(id);
    const nameOf = (x) => (x ? A.name(x) : '');
    const others = s.artists.filter((o) => o.id !== a.id);
    const friend = others.filter((o) => (a.closeness[o.id] || 0) >= 200 && (a.bonds || {})[o.id] !== 'dislike').sort((x, y) => a.closeness[y.id] - a.closeness[x.id])[0];
    const mate = U.pick(G.Company.roommates(a).concat(null).filter(Boolean));
    const foeId = Object.keys(a.bonds || {}).find((k) => a.bonds[k] === 'dislike');
    const foe = foeId && any(foeId);
    const love = G.Drama && G.Drama.partnerOf(a);
    const n = s.day - (a.joinDay || 0) + 1;
    const ceoHearts = A.hearts(a.closeness.ceo);
    const pools = [];
    const add = (w, list) => { if (list && list.length) pools.push([w, list]); };
    const fit = (list) => G.Career.only(a, list), actor = a.career === 'actor';
    if (a.hospital) add(1, X.hospital);
    else {
      if (a.dob.d === t.d && a.dob.m === t.m) add(60, X.birthday);
      add(18, X.dates[`${t.d}/${t.m}`] && fit(X.dates[`${t.d}/${t.m}`]));
      add(14, actKey && X.act[actKey]);
      a.personality.forEach((p) => add(5, fit(X.persona[p])));
      if (a.stats.stamina < 30) add(9, X.tired);
      add(a.mood < 35 ? 9 : 4, fit(a.mood >= 75 ? X.happy : a.mood < 35 ? X.sad : X.calm));
      add(4, fit(a.status === 'debuted' ? X.debuted : X.trainee).concat(actor ? D.ACTOR_DIARY[a.status === 'debuted' ? 'debuted' : 'trainee'] : []));
      if (a.publicized || a.status === 'debuted') add(a.fans > 500 ? 3 : 0, X.known); else add(2, X.hidden);
      if (n <= 14) add(5, X.early); else if (n >= 365) add(2, X.veteran);
      if (friend) add(5, X.friend);
      if (mate) add(4, X.mate);
      if (foe) add(2, X.foe);
      if (love) add(4, X.love);
      add(3, ceoHearts >= 5 ? X.ceoNear : ceoHearts <= 1 ? X.ceoFar : null);
      add(4, X.like); add(2, X.dislike);
      if (a.hometown) add(2, X.home);
      add(4, X.season[t.m]);
      add(9, fit(D.DIARY_FLAVOR));
      if (s.officeLevel <= D.BASEMENT_MAX) add(2, D.BASEMENT_DIARY);
    }
    const vars = { company: s.ceo.companyName, like: U.pick(a.likes), dislike: U.pick(a.dislikes), friend: nameOf(friend), mate: nameOf(mate), foe: nameOf(foe), love: nameOf(love), home: a.hometown, n: n.toLocaleString('vi-VN') };
    const used = new Set(a.diary.map((e) => e.text));
    const total = pools.reduce((q, [w]) => q + w, 0);
    let text = '';
    for (let i = 0; i < 12; i++) {
      let r = Math.random() * total;
      const pool = (pools.find(([w]) => (r -= w) < 0) || pools[0])[1];
      text = U.pick(pool).replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m);
      if (!used.has(text)) return text;
    }
    return null; // câu nào cũng vừa viết rồi thì thôi, khỏi lặp
  };

  A.line = function (a, kind) {
    let pool = D.LINES[kind] || D.LINES.normal;
    // Thoại theo MBTI & tính cách khi trò chuyện bình thường
    if ((kind === 'talk' || kind === 'normal' || kind === 'happy') && D.MBTI_TALK && U.chance(0.35)) {
      const persona = a.personality.map((p) => D.PERSONA_TALK[p]).filter(Boolean);
      pool = persona.length && U.chance(0.4) ? U.pick(persona) : D.MBTI_TALK[D.MBTI_GROUP(a.mbti)];
    }
    pool = G.Career.lines(a, kind, pool);
    if (kind === 'normal' && G.state && G.state.officeLevel <= D.BASEMENT_MAX && U.chance(0.12)) pool = D.BASEMENT_LINES;
    return U.pick(pool)
      .replace(/\{like\}/g, U.pick(a.likes))
      .replace(/\{dislike\}/g, U.pick(a.dislikes));
  };
  A.moodLine = function (a) {
    if (a.hospital) return A.line(a, 'hospital');
    if (a.recovery) return A.line(a, 'recovering');
    const e = A.expression(a);
    if (e === 'tired') return A.line(a, 'tired');
    if (e === 'sad') return A.line(a, 'sad');
    if (e === 'happy') return A.line(a, U.chance(0.4) ? 'greet' : 'happy');
    return A.line(a, U.chance(0.4) ? 'greet' : 'normal');
  };

  /* ---- Thân thiết ---- */
  A.anyById = (id) => A.byId(id) || (G.Rivals ? G.Rivals.artist(id) : null);
  A.addCloseness = function (a, key, amount) {
    const before = A.hearts(a.closeness[key]);
    const b = key !== 'ceo' ? A.anyById(key) : null;
    // Rào cản ngôn ngữ: không chung ngôn ngữ thì tối đa 2 tim
    const max = b && G.Drama && !G.Drama.commonLang(a, b) ? D.BARRIER_MAX_PTS : D.HEART_CAP;
    if (key !== 'ceo' && amount > 0) amount *= 1.5; // thang 10 tim dài hơn nên bạn bè thân nhau nhanh hơn một chút
    const cur = a.closeness[key] || 0;
    amount = Math.floor(amount + Math.random()); // làm tròn ngẫu nhiên để điểm lẻ không bị cộng dồn sai
    a.closeness[key] = amount >= 0 ? Math.min(cur + amount, Math.max(max, cur)) : Math.max(0, cur + amount);
    const after = A.hearts(a.closeness[key]);
    if (b) b.closeness[a.id] = a.closeness[key];
    if (after > before && !a.rival) {
      const who = key === 'ceo' ? 'Chủ tịch' : A.name(b || { realName: '?' });
      A.diary(a, `Đã thân với ${who} hơn rồi: ${after} tim (${b ? A.heartLabel(after, a, b) : A.heartLabel(after)}).`);
      if (key === 'ceo') G.UI && G.UI.toast(`💗 ${A.name(a)} giờ đã ${after} tim với bạn: ${A.heartLabel(after)}`);
    }
  };

  /* Thân nhau qua sinh hoạt hằng ngày: chậm, từ 5 tim càng chậm; đôi đang yêu thì vẫn quấn quýt như trước */
  A.dailyBond = function (a, b, amount) {
    const K = D.DAILY_BOND, bond = G.Drama && G.Drama.bond(a, b);
    const k = bond === 'dating' || bond === 'married' ? K.love : (a.closeness[b.id] || 0) >= 400 ? K.close : 1;
    A.addCloseness(a, b.id, amount * k);
  };

  /* ---- Một buổi tập / nghỉ ---- */
  /* item: chi tiết lịch của buổi (Schedule.at) · slot: buổi thứ mấy (4 là buổi tối) */
  A.session = function (a, actKey, item, slot = 0) {
    if (!A.available(a)) return;
    const act = actKey ? D.ACTIVITIES[actKey] : null;
    const night = slot === D.EVENING;
    a.today.log = a.today.log || [];
    a.today.log[slot] = actKey || null;
    const iron = a.talents.includes('iron');
    if (actKey === 'live') return; // livestream tính riêng lúc cuối ngày
    if (night && !act) return; // buổi tối ở nhà: nghỉ ngơi, tính lúc cuối ngày
    if (actKey === 'school' || actKey === 'selfstudy') { // giờ học văn hóa, tự học buổi tối
      a.stats.stamina = U.clamp(a.stats.stamina - act.drain, 0, 100);
      if (actKey === 'school') a.today.school = (a.today.school || 0) + 1;
      return;
    }
    if (!act) { // buổi trống: nghỉ nhẹ ở phòng nghỉ
      a.stats.stamina = U.clamp(a.stats.stamina + D.FREE_STAMINA, 0, 100);
      a.mood = U.clamp(a.mood + (U.chance(0.4) ? 1 : 0), 0, 100);
      return;
    }
    // Phòng tập đã đủ 5 người (chỉ gặp ở bản lưu cũ hoặc sau khi về trụ sở nhỏ hơn): ngồi chờ
    if (act.room && G.Facility.isPractice(act.room) && !G.Facility.hasSpot(a)) { a.stats.stamina = U.clamp(a.stats.stamina + 2, 0, 100); return; }
    if (act.vacation) { if (G.Vacation) G.Vacation.session(a); return; } // đang đi nghỉ
    a.today.sessions++;
    a.today.activity = actKey;
    if (act.work) { // Đi làm: hao thể lực, không mất phí đào tạo, vẫn có chút kinh nghiệm
      const mgr = G.Company && G.Company.managerOf(a);
      const drain = Math.max(1, Math.round(act.drain * (iron ? 0.6 : 1) * (mgr ? 0.8 : 1) * (1 - A.fit(a) / 300)));
      a.stats.stamina = U.clamp(a.stats.stamina - drain, 0, 100);
      a.lastWorkDay = G.state.day;
      a.today.worked = true;
      const k = act.stat, c0 = a.stats[k];
      if (c0 < 100 && U.chance(U.clamp(0.15 - c0 / 700, 0.02, 0.15))) { a.stats[k] = c0 + 1; a.today.gains[k] = (a.today.gains[k] || 0) + 1; }
      if (night && G.Schedule.isMinor(a)) A.curfew(a, actKey);
      A.checkStamina(a);
      return;
    }
    if (act.lang) { // Lớp ngoại ngữ
      if (act.fee) G.spend(act.fee, `Học phí ngoại ngữ – ${A.name(a)}`, true);
      a.stats.stamina = U.clamp(a.stats.stamina - act.drain, 0, 100);
      const lang = item && item.e ? item.e.lang : a.plan && a.plan.lang;
      if (lang && G.Drama) G.Drama.langSession(a, lang);
      return;
    }
    if (act.fitness) { // Rèn thể lực: sức bền tốt lên thì làm gì cũng đỡ mệt
      G.spend(act.fee, `Phí đào tạo – ${A.name(a)}`, true);
      a.stats.stamina = U.clamp(a.stats.stamina - Math.round(act.drain * (night ? D.OVERTIME_K : 1)), 0, 100);
      a.fit = Math.min(100, A.fit(a) + 0.5);
      if (A.bmi(a) > 21.5) a.weight = Math.round((a.weight - 0.05) * 100) / 100;
      return;
    }
    if (act.growth) { // Thể thao tăng chiều cao: bơi, bóng rổ, giãn cơ
      if (act.fee) G.spend(act.fee, `Thể thao tăng chiều cao – ${A.name(a)}`, true);
      a.stats.stamina = U.clamp(a.stats.stamina - act.drain, 0, 100);
      if (G.Height) G.Height.session(a);
      A.checkStamina(a);
      return;
    }
    if (a.skipTrainDay === G.state.day && !act.work) { a.stats.stamina = U.clamp(a.stats.stamina + 2, 0, 100); return; } // được nghỉ tập hôm nay
    if (act.restore) {
      a.stats.stamina = U.clamp(a.stats.stamina + (G.Facility.restsAtHome(a) ? D.REST_HOME : act.restore) + (iron ? 2 : 0), 0, 100);
      a.mood = U.clamp(a.mood + 3, 0, 100);
      return;
    }
    // Tập luyện: luôn mất phí đào tạo, kể cả khi chưa thuê huấn luyện viên
    if (act.fee) G.spend(act.fee, `Phí đào tạo – ${A.name(a)}`, true);
    const drain = Math.max(1, Math.round(act.drain * (iron ? 0.6 : 1) * (night ? D.OVERTIME_K : 1) * (1 - A.fit(a) / 300)));
    a.stats.stamina = U.clamp(a.stats.stamina - drain, 0, 100);
    a.mood = U.clamp(a.mood - (U.chance(0.5) ? 1 : 0) - (night ? 1 : 0), 0, 100);
    const key = act.stat;
    const cur = a.stats[key];
    if (cur < 100) {
      let p = U.clamp(D.TRAIN_RATE * (0.62 - cur / 170), 0.03, 0.62); // càng giỏi càng khó lên
      if (a.stats.stamina < 30) p *= 0.5;
      if (a.mood < 30) p *= 0.7;
      if (G.Stress) p *= G.Stress.trainK(a); // áp lực cao thì tập không vào
      const coach = G.Company && G.Company.trainerBoost(key);
      p = Math.min(0.85, p * (1 + (coach ? coach.boost : 0) + G.Facility.bonus(act.room))); // thiết bị chỉ hỗ trợ thêm một chút
      if (U.chance(p)) {
        const talent = a.talents.some((t) => D.TALENTS[t].stats.includes(key));
        const gain = talent && U.chance(0.3) ? 2 : 1; // tối đa +1, có tài năng phù hợp đôi khi +2
        a.stats[key] = Math.min(100, cur + gain);
        a.today.gains[key] = (a.today.gains[key] || 0) + (a.stats[key] - cur);
        talentTop(a);
        A.checkTitles(a);
      }
    }
    A.checkStamina(a);
  };

  /* Sức bền 0–100, có được nhờ các buổi rèn thể lực */
  A.fit = (a) => a.fit || 0;
  /* Người dưới 18 tuổi đi làm qua giờ nghỉ tối: mệt, áp lực, dễ bị dư luận chỉ trích, bố mẹ thêm lo */
  A.curfew = function (a, actKey) {
    const s = G.state;
    if (a.today.late) return;
    a.today.late = true;
    a.curfewLog = (a.curfewLog || []).filter((d) => s.day - d < 120).concat(s.day);
    if (actKey === 'projectgroup' || actKey === 'survival') return; // nơi đó có người giám hộ riêng
    if (G.Stress) G.Stress.add(a, D.CURFEW_STRESS * (G.Company.managerOf(a) ? 0.75 : 1), 95);
    if (U.chance(0.6)) A.diary(a, U.pick(D.CURFEW_DIARY));
    if (U.chance(0.35) && G.Inbox && G.Inbox.send) G.Inbox.send(a, 'curfew');
    if ((a.status === 'debuted' || a.publicized) && !(s.curfewPost > s.day) && U.chance(D.CURFEW_GOSSIP)) {
      s.curfewPost = s.day + 30;
      const t = U.pick(D.CURFEW_POST).replace(/\{name\}/g, () => A.name(a)).replace(/\{age\}/g, A.age(a)).replace(/\{company\}/g, () => s.ceo.companyName);
      if (G.Media) G.Media.post('hongbien', t, a, { force: true });
      s.prestige = U.clamp((s.prestige ?? 50) - 2, 0, 100);
      G.Fans.add(a, -Math.round((a.fanCasual || 0) * 0.004), 0, U.ri(3, 12));
    }
  };

  /* Danh hiệu: kiểm tra sau buổi tập và mỗi sáng, nên điểm tăng từ sự kiện, quà hay chăm sóc nhan sắc cũng được tính */
  A.checkTitles = function (a) {
    talentTop(a);
    const full = (k) => a.stats[k] >= 100;
    Object.keys(D.MAX_TITLES).forEach((k) => {
      if (a.titles.includes(k)) return;
      if (!(k === 'all' ? D.SKILL_KEYS.every(full) : k === 'stamina' ? (a.fullDays || 0) >= D.FULL_STAMINA_DAYS : full(k))) return;
      a.titles.push(k);
      A.diary(a, `${D.titleHow(k)}! Mở khóa danh hiệu "${D.MAX_TITLES[k]}".`);
      G.UI && G.UI.toast(`🏆 ${A.name(a)} mở khóa danh hiệu "${D.MAX_TITLES[k]}"!`);
    });
  };

  A.checkStamina = function (a) {
    const st = a.stats.stamina;
    if (st <= 5 && !a.hospital) {
      A.hospitalize(a);
    } else if (st <= 20 && !G.state.warnedToday[a.id]) {
      G.state.warnedToday[a.id] = true;
      G.UI && G.UI.toast(`⚠️ ${A.name(a)} sắp kiệt sức (thể lực ${st}). Cho nghỉ ngơi ngay!`, 'warn');
    }
  };

  /* Nghỉ tới ngày `until`: rút khỏi mọi lịch trong thời gian đó, các lịch sau ngày trở lại vẫn giữ */
  A.standDown = function (a, until, planned) {
    if (G.Vacation) G.Vacation.drop(a, G.state.day, until);
    G.Schedule.cancelAll(a.id, until);
    if (G.Works) G.Works.dropArtist(a, until, planned);
  };

  A.hospitalize = function (a) {
    const s = G.state;
    a.hospital = { start: s.day, until: s.day + D.HOSPITAL_DAYS };
    a.mood = U.clamp(a.mood - 10, 0, 100);
    G.spend(D.HOSPITAL_FEE, `Viện phí – ${A.name(a)}`);
    A.standDown(a, a.hospital.until);
    A.diary(a, `Kiệt sức và ngất xỉu khi đang tập. Phải nhập viện ${D.HOSPITAL_DAYS} ngày.`);
    s.eventQueue.push({ type: 'hospital', artistId: a.id });
    if (G.UI && G.UI.flushEvents) G.UI.flushEvents();
  };

  /* ---- Sáng mỗi ngày ---- */
  A.morning = function (a) {
    const s = G.state;
    a.today = { gains: {}, sessions: 0, log: [] };
    if (a.hospital) {
      if (s.day >= a.hospital.until) {
        a.hospital = null;
        a.stats.stamina = 60;
        a.mood = U.clamp(a.mood + 10, 0, 100);
        A.diary(a, 'Được xuất viện rồi! Lần này sẽ biết giữ sức hơn.');
        G.UI && G.UI.toast(`🏥 ${A.name(a)} đã xuất viện.`);
      } else return;
    }
    a.stats.stamina = U.clamp(a.stats.stamina + (G.Company ? G.Company.recovery(a) : 25) + (G.Height ? G.Height.recoveryBonus(a) : 0), 0, 100);
    if (a.recovery && s.day >= a.recovery.until) {
      A.diary(a, a.recovery.ban ? 'Hết thời gian tạm ngừng hoạt động. Bước ra sân khấu lại mà chân vẫn run.' : `Đã hồi phục sau ${a.recovery.label}.`);
      a.recovery = null;
    }
    if (a.braces && s.day >= a.braces.until) {
      a.braces = null;
      const g = D.TREATMENTS.braces.visual[0];
      a.stats.visual = Math.min(100, a.stats.visual + g);
      talentTop(a);
      A.diary(a, `Tháo niềng răng rồi! Nụ cười đều tăm tắp (Ngoại hình +${g}).`);
    }
    a.fullDays = a.stats.stamina >= 100 ? (a.fullDays || 0) + 1 : 0;
    A.checkTitles(a);
    // Cân nặng dao động nhẹ
    a.weight = Math.round((a.weight + U.rf(-0.12, 0.16)) * 10) / 10;
    // Kiểm tra BMI ngầm: 23.0–24.9 → bắt buộc chọn phương án giảm cân
    const bmi = A.bmi(a);
    if (bmi >= 23.0 && bmi < 25.0 && !G.Schedule.isMinor(a) && s.day >= (a.weightCooldown || 0) && !s.eventQueue.some((e) => e.type === 'weight' && e.artistId === a.id)) {
      s.eventQueue.push({ type: 'weight', artistId: a.id });
    }
    // Hợp đồng hết hạn: đã chọn không gia hạn thì rời công ty
    if (a.status === 'debuted' && a.contract && s.day >= a.contract.endDay && a.contract.noRenew && G.Drama) {
      G.Drama.release(a, 'expire');
      return;
    }
    if (a.status === 'debuted' && a.contract && s.day >= a.contract.endDay) {
      a.status = 'trainee';
      A.diary(a, 'Hợp đồng nghệ sĩ đã hết hạn. Đang chờ công ty gia hạn.');
      s.eventQueue.push({ type: 'contractEnd', artistId: a.id });
    }
  };

  /* ---- Cuối ngày: fan, doanh thu, nhật ký ---- */
  A.evening = function (a) {
    const s = G.state;
    const gains = Object.entries(a.today.gains).filter(([, v]) => v > 0);
    const hospitalToday = a.hospital && a.hospital.start === s.day;
    if (a.today.sessions > 0 && a.today.activity && !hospitalToday) {
      // Gộp các buổi trong ngày: "Tập thanh nhạc 2 buổi, Chụp ảnh nội trang 1 buổi: Thanh nhạc +1."
      const cnt = new Map();
      (a.today.log || []).forEach((k) => { if (k && !D.ACTIVITIES[k].lock && !D.ACTIVITIES[k].vacation) cnt.set(k, (cnt.get(k) || 0) + 1); });
      const keys = cnt.size ? [...cnt.keys()] : [a.today.activity], learn = keys.some((k) => D.ACTIVITIES[k].fee && !D.ACTIVITIES[k].fitness);
      const txt = gains.length ? `: ${gains.map(([k, v]) => `${D.STATS[k].name} +${v}`).join(', ')}` : learn ? ': chưa thấy tiến bộ gì' : '';
      A.diary(a, keys.every((k) => D.ACTIVITIES[k].restore) ? ((cnt.get('rest') || 4) >= 4 ? 'Được nghỉ ngơi cả ngày, nạp lại năng lượng.' : 'Hôm nay được nghỉ ngơi, nạp lại năng lượng.') : `${keys.map((k) => `${D.ACTIVITIES[k].name} ${cnt.get(k) || a.today.sessions} buổi`).join(', ')}${txt}.`);
    }
    // Vài dòng tâm sự: ngày có tập thì thỉnh thoảng viết thêm, ngày rảnh hay ngày đặc biệt thì dễ viết hơn
    const td = U.dateParts(s.day);
    const special = D.DIARY.dates[`${td.d}/${td.m}`] || (a.dob.d === td.d && a.dob.m === td.m);
    if (!hospitalToday && U.chance(special ? 0.9 : a.today.sessions > 0 ? 0.4 : 0.45)) {
      const line = A.diaryLine(a, a.today.sessions > 0 ? a.today.activity : null);
      if (line) A.diary(a, line);
    }
    // Fan tăng chậm: chỉ khi đã công khai hoặc ra mắt
    G.Fans.daily(a);
    // Không còn "doanh thu fan" mỗi tối: chưa bán merch thì fan chưa đem lại tiền trực tiếp
    if (a.fandom) G.Fans.fandomDaily(a);
    if (!a.fandom && G.Fans.canFandom(a) && !G.state.seen['fd_' + a.id]) {
      G.state.seen['fd_' + a.id] = true;
      G.state.eventQueue.push({ type: 'fandomReady', ref: { type: 'artist', id: a.id } });
    }
  };

  /* ---- Chăm sóc nhan sắc ---- */
  A.canTreat = function (a, key) {
    const t = D.TREATMENTS[key];
    if (A.age(a) < t.minAge) return { ok: false, why: `Chỉ dành cho từ ${t.minAge} tuổi` };
    if (a.hospital) return { ok: false, why: 'Đang nằm viện' };
    if (a.recovery) return { ok: false, why: a.recovery.ban ? 'Đang tạm ngừng hoạt động' : 'Đang hồi phục' };
    if (key === 'braces' && a.braces) return { ok: false, why: 'Đang đeo niềng' };
    if (!G.canAfford(t.cost)) return { ok: false, why: 'Không đủ tiền' };
    return { ok: true };
  };
  A.treat = function (a, key) {
    const t = D.TREATMENTS[key];
    const s = G.state;
    G.spend(t.cost, `${t.name} – ${A.name(a)}`);
    a.mood = U.clamp(a.mood + t.mood, 0, 100);
    if (key === 'braces') {
      a.braces = { until: s.day + t.wearDays };
      A.diary(a, `Bắt đầu đeo niềng răng, ${t.wearDays} ngày nữa mới tháo.`);
      return 'Đã gắn niềng. Tháo niềng xong ngoại hình sẽ tăng.';
    }
    const gain = U.ri(t.visual[0], t.visual[1]);
    a.stats.visual = Math.min(100, a.stats.visual + gain);
    talentTop(a);
    if (t.downtime > 0) {
      a.hadSurgery = true;
      a.recovery = { start: s.day, until: s.day + t.downtime, label: t.name.toLowerCase() };
      A.standDown(a, a.recovery.until);
      A.diary(a, `Làm ${t.name.toLowerCase()} (Ngoại hình +${gain}). Phải nghỉ hồi phục ${t.downtime} ngày.`);
      return `Ngoại hình +${gain}. Cần ${t.downtime} ngày hồi phục, lịch tập đã được hủy.`;
    }
    A.diary(a, `Đi ${t.name.toLowerCase()}, thấy mình xinh hơn hẳn (Ngoại hình +${gain}).`);
    return `Ngoại hình +${gain}.`;
  };

  /* ---- Ra mắt ---- */
  /* Ra mắt lần đầu cần thực tập đủ D.MIN_TRAINING_DAYS ngày; gia hạn hợp đồng thì không cần */
  A.trainingDays = (a, day = G.state.day) => Math.max(0, day - a.joinDay);
  A.canDebut = function (a, day = G.state.day) {
    if (a.contract) return { ok: true, left: 0 };
    const busy = !G.state ? '' : a.hospital ? 'Đang nằm viện' : G.ProjectGroup && G.ProjectGroup.away(a) ? 'Đang hoạt động cùng nhóm dự án' : G.Works.forArtist(a.id).some((w) => w.kind === 'survival') ? 'Đang tham gia show sống còn' : '';
    if (busy) return { ok: false, left: 0, busy, why: `${busy}, xong rồi mới ký hợp đồng ra mắt được.` };
    const left = Math.max(0, D.MIN_TRAINING_DAYS - A.trainingDays(a, day));
    const full = !!G.state && !G.Company.hasRoom('artist'); // trụ sở đã đủ số nghệ sĩ
    const why = left ? `Cần thực tập đủ ${D.MIN_TRAINING_DAYS} ngày (còn ${left} ngày) mới được ra mắt.` : full ? `Trụ sở cấp ${G.state.officeLevel} chỉ đủ chỗ cho ${G.Company.capacity('artist')} nghệ sĩ. Lên cấp công ty để ra mắt thêm người.` : '';
    return { ok: !left && !full, left, full, why };
  };

  A.debut = function (a, opts) {
    const s = G.state;
    const renew = !!a.contract; // đã từng có hợp đồng (hết hạn) → gia hạn
    if (!opts.force && !A.canDebut(a).ok) return 0;
    s.contractNo++;
    if (opts.stageName) a.stageName = opts.stageName.trim();
    if (opts.career) a.career = opts.career;
    a.status = 'debuted';
    G.Style.sync(a);
    a.publicized = true;
    a.lastWorkDay = s.day;
    a.contract = {
      no: s.contractNo,
      startDay: s.day,
      endDay: s.day + opts.years * 365,
      years: opts.years,
      companyShare: opts.companyShare,
      signature: opts.signature,
    };
    if (opts.noBoost) {
      A.addCloseness(a, 'ceo', 20);
      A.diary(a, `Ký hợp đồng ${opts.years} năm với ${s.ceo.companyName}. Một khởi đầu mới!`);
      return 0;
    }
    if (renew) {
      a.mood = U.clamp(a.mood + 10, 0, 100);
      A.addCloseness(a, 'ceo', 20);
      A.diary(a, `Gia hạn hợp đồng thêm ${opts.years} năm với ${s.ceo.companyName}. Tiếp tục cố gắng thôi!`);
      return 0;
    }
    const skill = (a.stats.vocal + a.stats.dance + a.stats.acting + a.stats.improv + a.stats.visual) / 5;
    const boost = Math.round((300 + skill * 20 * (a.talents.includes('camera') ? 1.3 : 1)) * (a.fans > 200 ? 1.3 : 1) * (a.debutHype || 1));
    a.debutDay = s.day;
    if (a.groupId && a.career === 'actor') a.career = 'all';
    G.Fans.gain(a, boost, 0.1);
    G.Memo.add(a, 'debut');
    if (G.Family) G.Family.reveal(a);
    G.Social.newsT('debut', a, {}, { heat: 22 + skill / 4, tag: 'Tân binh', ref: { type: 'artist', id: a.id } });
    a.reputation = U.clamp(a.reputation + 10, 0, 100);
    a.mood = U.clamp(a.mood + 20 + (opts.companyShare <= 0.5 ? 8 : 0), 0, 100);
    G.spend(D.DEBUT_COST, `Chi phí ra mắt – ${A.name(a)}`);
    A.addCloseness(a, 'ceo', 40);
    A.diary(a, `Chính thức ra mắt với nghệ danh "${A.name(a)}"! Hợp đồng ${opts.years} năm. Có thêm ${boost.toLocaleString('vi-VN')} fan.`);
    return boost;
  };

  /* ---- Sự kiện giảm cân ---- */
  A.WEIGHT_OPTIONS = [
    { key: 'strict', label: 'Ăn kiêng nghiêm ngặt', desc: 'Giảm 3 kg · Tâm trạng -15 · Thể lực -10', cost: 0, kg: 3, mood: -15, stamina: -10, cooldown: 30 },
    { key: 'pt', label: 'Thuê PT tập gym', desc: 'Giảm 2,5 kg · Tâm trạng -3 · Thể lực -5', cost: 6000000, kg: 2.5, mood: -3, stamina: -5, cooldown: 30 },
    { key: 'gentle', label: 'Ăn uống lành mạnh, giảm từ từ', desc: 'Giảm 1 kg · Tâm trạng +2', cost: 0, kg: 1, mood: 2, stamina: 0, cooldown: 14 },
  ];
  A.applyWeightPlan = function (a, opt) {
    const s = G.state;
    if (opt.cost) G.spend(opt.cost, `Thuê PT – ${A.name(a)}`);
    a.weight = Math.round((a.weight - opt.kg) * 10) / 10;
    a.mood = U.clamp(a.mood + opt.mood, 0, 100);
    a.stats.stamina = U.clamp(a.stats.stamina + opt.stamina, 0, 100);
    a.weightCooldown = s.day + opt.cooldown;
    A.diary(a, `Công ty yêu cầu giảm cân. Phương án: ${opt.label.toLowerCase()}.`);
    A.checkStamina(a);
  };
})();
