/* V3: quan hệ nhiều chiều (thân / hẹn hò / ghét), rào cản ngôn ngữ, scandal & xử lý khủng hoảng,
   sự kiện nhân sự (hợp đồng sắp hết hạn, đánh giá thực tập sinh, xin nghỉ, đòi chấm dứt hợp đồng),
   cho thôi việc, dự án tiền ra mắt, lưu danh sách dự án của nghệ sĩ. */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;
  const A = () => G.Artists;
  const F = () => G.Fans;

  const Dr = (G.Drama = {});

  /* ================= NGÔN NGỮ ================= */
  /* "Tiếng Anh (khá)" → { 'Tiếng Anh': 1 } theo thang D.LANG_ORDER */
  Dr.langs = function (a) {
    const out = {};
    (a.languages || []).forEach((str) => {
      const m = /^(.+?)\s*\((.+)\)$/.exec(str);
      if (!m) return;
      const lv = D.LANG_ORDER.indexOf(m[2].trim());
      if (lv >= 0) out[m[1].trim()] = Math.max(out[m[1].trim()] ?? -1, lv);
    });
    return out;
  };
  /* Chung ít nhất một ngôn ngữ ở mức "khá" trở lên */
  Dr.commonLang = function (a, b) {
    const la = Dr.langs(a), lb = Dr.langs(b);
    return Object.keys(la).find((k) => la[k] >= 1 && (lb[k] ?? -1) >= 1) || null;
  };
  Dr.setLang = function (a, lang, lv) {
    const label = `${lang} (${D.LANG_ORDER[lv]})`;
    const i = a.languages.findIndex((x) => x.startsWith(lang + ' ('));
    if (i >= 0) a.languages[i] = label; else a.languages.push(label);
  };
  /* Một buổi học ngoại ngữ: đủ số buổi thì lên một bậc */
  Dr.langSession = function (a, lang) {
    a.langProgress = a.langProgress || {};
    a.langProgress[lang] = (a.langProgress[lang] || 0) + 1;
    if (a.langProgress[lang] < D.LANG_CLASS_SESSIONS) return;
    a.langProgress[lang] = 0;
    const cur = Dr.langs(a)[lang] ?? -1;
    if (cur >= 2) return;
    Dr.setLang(a, lang, cur + 1);
    A().diary(a, `Hoàn thành khóa ${lang.toLowerCase()}! Giờ đã nói được ở mức ${D.LANG_ORDER[cur + 1]}.`);
    G.UI && G.UI.toast(`🗣️ ${A().name(a)} lên trình ${lang} (${D.LANG_ORDER[cur + 1]})!`, 'ok');
  };

  /* ================= QUAN HỆ ================= */
  Dr.any = (id) => A().byId(id) || (G.Rivals && G.Rivals.artist(id));
  Dr.bond = (a, b) => (a.bonds ? a.bonds[b.id] : null) || null;
  Dr.setBond = function (a, b, v) {
    a.bonds = a.bonds || {}; b.bonds = b.bonds || {};
    if (v) { a.bonds[b.id] = v; b.bonds[a.id] = v; } else { delete a.bonds[b.id]; delete b.bonds[a.id]; }
  };
  Dr.partnerOf = (a) => { const id = Object.keys(a.bonds || {}).find((k) => a.bonds[k] === 'dating' || a.bonds[k] === 'married'); return id ? Dr.any(id) : null; };
  const CLASH = ['Nóng tính', 'Thẳng thắn', 'Cầu toàn', 'Tham vọng'];
  const EASY = ['Hơi lười', 'Tinh nghịch', 'Mơ mộng', 'Hài hước'];
  Dr.clash = (a, b) => (a.personality.some((p) => CLASH.includes(p)) && b.personality.some((p) => EASY.includes(p) || CLASH.includes(p))) || (a.mbti[2] !== b.mbti[2] && a.mbti[3] !== b.mbti[3]);
  Dr.maybeDislike = function (a, b, p) {
    if (Dr.bond(a, b) || (a.closeness[b.id] || 0) > 220 || !Dr.clash(a, b) || !U.chance(p)) return false;
    Dr.setBond(a, b, 'dislike');
    a.closeness[b.id] = Math.max(0, (a.closeness[b.id] || 0) - 40); b.closeness[a.id] = a.closeness[b.id];
    A().diary(a, `Không ưa nổi ${A().name(b)}. Nói chuyện là thấy khó chịu.`);
    return true;
  };

  /* ================= SCANDAL ================= */
  const fillT = (t, o) => t.replace(/\{name\}/g, o.name || '').replace(/\{other\}/g, o.other || 'một người giấu tên').replace(/\{agency\}/g, o.agency || 'đối thủ').replace(/\{work\}/g, o.work || 'sản phẩm mới').replace(/\{third\}/g, o.third || 'một người bạn').replace(/\{company\}/g, G.state.ceo.companyName);
  Dr.active = (e) => G.state.scandals.filter((x) => x.ref.id === e.id && !x.resolved);
  Dr.serious = (a) => G.state.scandals.some((x) => !x.resolved && x.sev >= 2 && (x.ref.id === a.id || (x.members || []).includes(a.id)));
  Dr.defense = (e) => (e.fandom ? U.clamp((e.fandom.loyalty - 35) / 100, 0, 0.55) : 0);

  /* Chọn câu chưa xuất hiện gần đây để không lặp lại */
  const fresh = (list, o, key) => {
    const seen = new Set(G.state.scandals.slice(0, 15).map((x) => x[key]));
    const all = list.map((t) => fillT(t, o));
    return U.pick(all.filter((t) => !seen.has(t))) || U.pick(all);
  };

  /* Tạo scandal cho nghệ sĩ hoặc nhóm. o: { other, agency, work, sev, truth } */
  Dr.scandal = function (e, type, o = {}) {
    const s = G.state;
    const T = D.SCANDALS[type];
    if (!e || !T || Dr.active(e).some((x) => x.type === type)) return null;
    const name = F().name(e);
    let truth = o.truth ?? T.truth;
    if (truth === null) truth = type === 'surgery' ? !!(F().members(e).some((m) => m.hadSurgery)) : U.chance(0.5);
    if (typeof truth === 'number') truth = U.chance(truth);
    const sev = U.clamp(o.sev || T.sev, 1, 3);
    const txt = { name, other: o.other, agency: o.agency, work: o.work, third: o.third };
    const sc = {
      id: U.uid('sc'), type, ref: F().ref(e), members: F().members(e).map((m) => m.id), sev, truth, day: s.day,
      title: fresh(G.Career.only(e, T.titles), txt, 'title'), body: fresh(G.Career.only(e, T.bodies), txt, 'body'),
      resolved: false, until: s.day + 12 * sev, response: null, other: o.other || null, otherId: o.otherId || null, agency: o.agency || null,
    };
    // Thiệt hại ban đầu: fan thường & fan trung thành thấp rời đi, một phần quay sang anti; fandom mạnh thì đỡ đòn
    const def = Dr.defense(e);
    const antiRatio = e.anti / (e.fans + e.anti + 1);
    const leave = Math.round(e.fanCasual * 0.02 * sev * (1 + antiRatio) * (1 - def));
    const coreLeave = F().loyalty(e) < 40 ? Math.round(e.fanCore * 0.01 * sev) : 0;
    const toAnti = Math.round((leave + coreLeave) * 0.35) + 10 * sev;
    F().add(e, -leave, -coreLeave, toAnti);
    const repLoss = Math.max(1, Math.round(sev * 3 * (1 - def * 0.6)));
    e.reputation = U.clamp(e.reputation - repLoss, 0, 100);
    if (e.fandom) e.fandom.loyalty = U.clamp(e.fandom.loyalty + (e.fandom.loyalty >= 60 ? 1 : -3), 5, 100);
    sc.loss = { casual: leave, core: coreLeave, anti: toAnti, rep: repLoss };
    F().members(e).forEach((m) => { m.mood = U.clamp(m.mood - 8 * sev, 0, 100); A().diary(m, U.pick(D.SCANDAL_DIARY[T.cat]).replace('{title}', () => sc.title)); });
    s.scandals.unshift(sc);
    G.Cases.after(sc, e); // vụ vi phạm: hẹn ngày có kết luận; chuyện phản bội: rạn nứt tình cảm
    if (G.Memo) G.Memo.add(e, 'scandal', { what: 'ồn ào vừa qua', title: sc.title });
    if (s.scandals.length > 40) s.scandals.length = 40;
    // Tin nóng nhất báo sáng + trang Hóng Biến
    G.Social.news({ title: sc.title, body: sc.body, heat: 92 + sev * 2, tag: 'Scandal', ref: sc.ref, force: true });
    Dr.gossipPost(U.pick(D.HONGBIEN.scandal).replace('{title}', () => sc.title), e, (T.cmts || []).map((c) => fillT(c, txt)));
    s.eventQueue.push({ type: 'scandal', scandalId: sc.id, critical: true });
    return sc;
  };

  /* Trang Hóng Biến đăng bài, bình luận chia phe: fandom trung thành bênh vực */
  Dr.gossipPost = function (text, e, own = []) {
    const s = G.state;
    const reach = e ? e.fans + e.anti * 3 + 3000 : 4000;
    const likes = Math.round(reach * U.rf(0.05, 0.12));
    const cmts = [];
    if (e) {
      const loyal = F().loyalty(e);
      const nDef = e.fandom ? (loyal >= 60 ? 3 : loyal >= 40 ? 2 : 1) : 0;
      U.pickN(D.DEFEND_COMMENTS, nDef).forEach((c) => cmts.push(G.Comments.make(G.Social.fill(c, e), `${e.fandom ? e.fandom.name.toLowerCase().replace(/\s+/g, '_') : 'fan'}_${U.ri(100, 999)}`, { def: true })));
      own.forEach((c) => cmts.push(G.Comments.make(c, `hong_chuyen${U.ri(10, 99)}`)));
      U.pickN(D.ATTACK_COMMENTS, 4 - Math.min(3, nDef) - (own.length ? 1 : 0)).forEach((c) => cmts.push(G.Comments.make(c, `nguoi_qua_duong${U.ri(10, 99)}`, { atk: true })));
      G.Comments.threads(e, cmts);
    }
    s.posts.unshift({ id: U.uid('p'), ref: { type: 'page', id: 'hongbien' }, type: 'gossip', text, day: s.day, minute: s.minute, target: { likes, shares: Math.round(likes * 0.2), comments: Math.round(likes * 0.15) }, speed: 3, cmts: U.shuffle(cmts), about: e ? F().ref(e) : null });
    if (s.posts.length > 120) s.posts.length = 120;
  };
  Dr.fansitePost = function (a, film) {
    const s = G.state;
    const likes = Math.round((a.fanCore * 0.6 + a.fanCasual * 0.03) * U.rf(0.8, 1.3) + 30);
    s.posts.unshift({ id: U.uid('p'), ref: { type: 'page', id: 'fansite' }, type: 'fansite', text: U.pick(D.FANSITE.preview).replace(/\{name\}/g, A().name(a)).replace(/\{film\}/g, film), day: s.day, minute: s.minute, target: { likes, shares: Math.round(likes * 0.15), comments: Math.round(likes * 0.05) }, speed: 2, cmts: U.pickN(D.COMMENTS.mid, 2).map((c) => G.Comments.make(G.Social.fill(c, a))), about: { type: 'artist', id: a.id } });
    if (s.posts.length > 120) s.posts.length = 120;
  };

  /* ---- Nguyên do của từng vụ: [loại, trọng số, thông tin thêm]. Chỉ kể ra những vụ hợp hoàn cảnh hiện tại ---- */
  Dr.causes = function (a) {
    const s = G.state, out = [];
    const add = (when, type, w, o) => { if (when) out.push([type, w, o || {}]); };
    const has = (...ps) => a.personality.some((p) => ps.includes(p));
    const age = A().age(a), g = a.groupId && G.Company.group(a.groupId);
    const wk = G.Schedule.workOn(a.id, s.day), act = wk ? wk.activity : G.Schedule.todayActivity(a), work = !!wk;
    const stage = act === 'perform' || act === 'tour';
    const mine = s.works.filter((w) => w.artistIds.includes(a.id) && w.status !== 'cancelled');
    const album = mine.find((w) => w.kind === 'album' && w.sales && s.day - w.sales.start <= 45);
    const next = mine.find((w) => w.status === 'active' && (w.kind === 'album' || w.kind === 'acting' && w.film));
    const film = mine.find((w) => w.kind === 'acting' && w.film && w.status === 'done' && s.day - w.end <= 45);
    const shoot = mine.find((w) => w.kind === 'acting' && w.film && w.status === 'active');
    const ad = mine.find((w) => w.kind === 'job' && w.partnerId && w.status === 'done' && s.day - w.end <= 30);
    const cup = (a.trophies || []).some((t) => t.day !== undefined && s.day - t.day <= 30);
    const peers = (s.rivalArtists || []).filter((r) => G.Rivals.isPublic(r) && r.gender === a.gender);
    const other = peers.length ? A().name(U.pick(peers)) : null;
    const ag = s.rivals && s.rivals.length ? U.pick(s.rivals).name : null;
    const song = album && G.Songs.lead(album);
    // Người liên quan: bạn cùng công ty, người mình không ưa, bạn diễn, tiền bối, người có thể dính tin đồn tình cảm
    const nm = (x) => (x ? A().name(x) : null), one = (l) => (l.length ? U.pick(l) : null);
    const mates = s.artists.filter((x) => x !== a && x.status === 'debuted');
    const pub = (s.rivalArtists || []).filter((r) => G.Rivals.isPublic(r));
    const foe = one([...mates, ...pub].filter((x) => Dr.bond(a, x) === 'dislike'));
    const costar = nm(one(pub)); // bạn diễn: người của công ty khác
    const peer = nm(foe || one([...mates, ...pub]));
    const elder = nm(one(pub.filter((r) => A().age(r) >= age + 4))), young = nm(one(s.artists.filter((x) => x !== a && A().age(x) < age && (x.joinDay || 0) > (a.joinDay || 0))));
    const lover = Dr.partnerOf(a), wed = lover && Dr.bond(a, lover) === 'married';
    const crush = age >= 18 && !lover ? U.shuffle(pub.filter((r) => A().canLove(a, r) && Math.abs(A().age(r) - age) <= 8)).map(nm) : [];
    const real = mine.find((w) => w.kind === 'reality' && w.show && s.day - w.end <= 30);
    const surv = mine.find((w) => w.kind === 'survival' && w.show && w.status === 'done' && s.day - w.end <= 60);
    const gig = mine.find((w) => (w.kind === 'show' || w.kind === 'tour') && w.start <= s.day && s.day - w.end <= 20);
    const absent = G.Memo && G.Memo.recent(a, 30, ['absent']).length;
    const own = album && g && album.ref.id === g.id && g.status === 'debuted' ? g : a; // album của nhóm thì cả nhóm bị réo tên
    // Tình cảm: chỉ người đủ 18 tuổi
    if (lover) {
      const seen = s.scandals.some((x) => x.type === 'dating' && x.ref.id === a.id), o = { other: G.Outsiders.alias(lover, a) };
      const third = one(pub.filter((r) => r !== lover && A().age(r) >= 20)), three = Object.assign({ third: nm(third) }, o);
      add(wed && third, 'affair', 1.2, three);
      add(!wed && seen && third, 'cheat', 1, three);
      add(wed, 'spouse', 2, o);
      add(!wed && seen, 'breakup', 2, o);
      add(!wed && seen, 'hidelove', 1.5, o);
      add(!wed && age >= 22, 'secretwed', seen ? 1.5 : 0.5, o);
    }
    const set = film || shoot;
    add(crush.length && set, 'costarlove', 4, { other: crush[0], work: set && set.film });
    add(crush.length && (album || next), 'fakecouple', 1.6, { other: crush[0] });
    add(crush.length, 'flirt', 1.2, { other: crush[0] });
    add(crush.length && a.fans > 10000, 'thirdwheel', 0.8, { other: crush[0] });
    add(crush.length > 1 && a.fans > 10000, 'triangle', 0.8, { other: crush[0], third: crush[1] });
    add(age >= 20 && !wed, 'exlover', 0.9);
    add(age >= 22 && !lover && a.fans > 10000, 'marriedlover', 0.6);
    add(age >= 23 && !a.kid && a.fans > 8000, 'secretchild', 0.6);
    add(age >= 20 && a.kid && s.day - a.kid.day > 30, 'support', 0.8);
    // Vi phạm pháp luật: hiếm, chỉ người đủ 18 tuổi, mỗi lúc một vụ
    if (age >= 18 && !G.Cases.open(a)) {
      add(true, 'drunk', has('Hoạt bát', 'Nóng tính', 'Tinh nghịch') || a.stress > 60 ? 1.6 : 0.9);
      add(age >= 20, 'harass', 0.7);
      add(a.fans > 20000, 'tax', 1);
      add(true, 'gamble', 0.7);
      add(true, 'assault', has('Nóng tính') ? 2 : 0.6);
      add(true, 'hitrun', 0.6);
      add(a.fans > 15000, 'fraud', ad ? 1.6 : 0.6);
      add(age >= 20, 'substance', 0.5);
      add(a.account, 'defame', has('Thẳng thắn', 'Nóng tính') ? 1.6 : 0.8);
      add(album || gig, 'copyright', 1.4);
    }
    add(age >= 18 && !lover, 'ideal', has('Thẳng thắn', 'Tự tin') ? 1.6 : 0.8);
    // Đồng nghiệp
    add(peer, 'coldpeer', foe ? 4 : has('Trầm tính', 'Nhút nhát') ? 1.6 : 0.8, { other: peer, truth: foe ? true : undefined });
    add(costar && set, 'costar', has('Cầu toàn', 'Nóng tính') ? 3 : 1.5, { other: costar, work: set && set.film });
    add(costar && set, 'billing', has('Tham vọng') ? 3 : 1.2, { other: costar, work: set && set.film });
    add(peer && (album || next), 'stealidea', 1.2, { other: peer });
    add(peer, 'backtalk', foe ? 3 : 0.8, { other: peer });
    add(elder, 'senior', has('Nhút nhát', 'Mơ mộng') ? 1.8 : 1, { other: elder });
    add(young, 'junior', has('Nóng tính', 'Tham vọng') ? 1.6 : 0.8, { other: young });
    add(mates.length, 'debt', 0.7, { other: nm(one(mates)) });
    add(peer && a.fans > 8000, 'seat', 1, { other: peer });
    add(peer, 'snubparty', foe ? 2 : 0.9, { other: peer });
    add(work, 'manager', a.stress > 60 || a.mood < 45 ? 2 : 0.8);
    add(stage || album, 'dancer', 1.3);
    add(other, 'compare', has('Tự tin', 'Tham vọng', 'Thẳng thắn') ? 1.8 : 0.7, { other });
    // Sự nghiệp
    add(s.day - (a.lastWorkDay ?? s.day) > 45, 'flop', 5);
    add(a.fans > 25000, 'fee', 1);
    add(absent, 'cancelshow', 6);
    add(a.stress > 65, 'overwork', 3);
    add(a.contract && a.contract.companyShare >= 0.6, 'split', 0.9);
    add(album && album.self, 'ghostwriter', 3, { work: song });
    add(album && (a.albumN || 0) > 1, 'newstyle', 1.6, { e: own, work: song });
    add(shoot && a.career !== 'actor', 'leavemusic', 1.4, { work: shoot && shoot.film });
    add(real, 'scripted', 3, { work: real && real.show });
    add(surv, 'rigged', 4, { work: surv && surv.show });
    add(gig, 'emptyseat', 1.6);
    add(act === 'tour', 'wrongcity', 4);
    add(ad, 'brandclash', 1.8, { work: ad && (G.Works.partner(ad.partnerId) || {}).name });
    // Thái độ
    add(cup, 'nothanks', 4);
    add(true, 'interview', a.mood < 50 || has('Trầm tính', 'Thẳng thắn', 'Nóng tính') ? 1.8 : 0.6);
    add(a.stress > 45 || has('Hơi lười'), 'sleepy', 1.8);
    add(true, 'onphone', 0.9);
    add(peer, 'eyeroll', has('Thẳng thắn', 'Nóng tính') ? 1.6 : 0.7, { other: peer });
    add(a.fandom, 'giftbin', 1);
    add(a.fandom, 'fanfavor', 1);
    add(a.fans > 25000, 'ego', has('Tự tin', 'Cầu toàn', 'Tham vọng') ? 1.8 : 0.8);
    add(age >= 20, 'smoke', 0.6);
    add(a.account, 'complain', has('Tình cảm', 'Hơi lười') ? 1.6 : 0.8);
    add(true, 'kidfrown', 0.7);
    add(true, 'noseat', 0.7);
    // Âm nhạc, sân khấu
    add(stage || album, 'lipsync', stage ? 3 : 1, { truth: a.stats.vocal < 50 ? 0.7 : 0.15 });
    add(stage, 'forget', a.stats.improv < 50 ? 4 : 1.5);
    add(stage || work, 'costume', stage ? 2 : 0.6);
    add(album, 'plagiar', 2.5, { e: own, work: song });
    add(album && (album.chartBest || 99) <= 15, 'fakestream', 2.5, { e: own, work: song });
    add(album, 'lyrics', 2, { e: own, work: song });
    add(album && D.ALBUM_TYPES[album.type].price, 'price', 2, { e: own });
    add(other, 'copycat', album ? 1.6 : 0.8, { other });
    add(cup, 'award', 5);
    // Phim ảnh, công việc
    add(film, 'badact', a.stats.acting < 55 ? 5 : 1, film && { work: film.film });
    add(shoot, 'role', 2, shoot && { work: shoot.film });
    add(ad, 'badad', 2.5, ad && { work: (G.Works.partner(ad.partnerId) || {}).name });
    add(work, 'late', has('Hơi lười', 'Mơ mộng') ? 4 : a.stress > 60 ? 2.5 : 1);
    add(work, 'staff', has('Nóng tính', 'Cầu toàn') ? 3 : a.mood < 45 ? 2 : 0.5);
    add(next, 'spoil', has('Hoạt bát', 'Tinh nghịch', 'Hài hước') ? 2.5 : 1, next && { work: next.kind === 'album' ? next.name : next.film });
    // Mạng xã hội
    add(a.account, 'oldpost', 1.2);
    add(a.account && other, 'like', 1.6, { other });
    add(a.account, 'altacc', 0.8);
    add(a.account, 'swear', has('Nóng tính', 'Thẳng thắn', 'Tinh nghịch') || a.likes.includes('chơi game') ? 2 : 0.7);
    add(a.account, 'editphoto', 1.4);
    add(a.fandom && other, 'fanwar', 2, { other });
    add(a.account, 'wipe', 0.9);
    add(a.account, 'ghostpost', 0.9);
    add(a.account && a.fans > 10000, 'complainfan', a.stress > 50 ? 2 : 0.8);
    // Đời thường
    add(a.fans > 10000, 'relative', 0.9);
    add(a.fans > 25000 && a.account, 'luxury', 1.2);
    add(album || next, 'fortune', 1.2);
    add(age >= 18, 'latenight', has('Hoạt bát', 'Tinh nghịch') ? 1.6 : 0.8);
    add(true, 'realage', 0.6);
    add(true, 'height', 0.8);
    add(gig || shoot || real, 'homestay', 1.3);
    add(a.fans > 5000, 'fakebrand', 1);
    add(true, 'classmate', 0.7);
    add(G.Company.roomOf(a) !== undefined, 'neighbor', has('Hoạt bát', 'Tinh nghịch', 'Chăm chỉ') ? 2 : 1);
    add(age >= 18, 'traffic', has('Nóng tính', 'Mơ mộng') ? 1.6 : 0.8);
    add(true, 'litter', 0.8);
    add(a.fans > 10000, 'queue', 1.1);
    add(true, 'food', 1);
    add(a.fans > 20000, 'charity', 0.9);
    add(true, 'pet', 0.6);
    add(a.fans > 15000, 'nepo', 1);
    add(age < 22, 'grades', 1.2);
    add(a.contract && a.contract.endDay - s.day < 200, 'leave', 2.5, { agency: ag });
    add(a.fans > 40000, 'crowd', 1.5);
    // Chuyện của nhóm: vụ việc tính cho cả nhóm
    const ms = g && g.status === 'debuted' ? F().members(g) : [];
    if (ms.length > 1) {
      const least = ms.slice().sort((x, y) => x.fans - y.fans)[0];
      const top = ms.slice().sort((x, y) => y.fans - x.fans)[0], any = A().name(U.pick(ms));
      add(true, 'favor', 1.6, { e: g, other: A().name(least) });
      add(true, 'center', 1.3, { e: g, other: A().name(top) });
      add(true, 'leaderrow', 1, { e: g, other: any });
      add(ms.length > 2, 'groupchat', 0.9, { e: g, other: A().name(least) });
      add(ms.length > 2 && s.works.some((w) => w.status === 'active' && w.artistIds.length === 1 && w.artistIds[0] === top.id), 'solofirst', 2.5, { e: g, other: A().name(top) });
      add(stage || album, 'matching', 1.5, { e: g, other: any });
      add(s.day - (g.lastWorkDay || 0) > 45, 'disband', 2.5, { e: g });
    }
    return out;
  };
  Dr.had = (e, type) => G.state.scandals.some((x) => x.type === type && x.ref.id === e.id && G.state.day - x.day < (D.SCANDALS[type].legal ? 3 : 1) * D.SCANDAL_REPEAT);
  /* Mỗi tối: có thể nảy ra một vụ ồn ào hợp hoàn cảnh của nghệ sĩ. Trả về scandal hoặc null */
  Dr.brew = function (a) {
    const s = G.state;
    const last = s.scandals[0];
    if (last && s.day - last.day < D.SCANDAL_GAP || a.recovery && a.recovery.ban) return null;
    const recent = new Set(s.scandals.slice(0, 5).map((x) => x.type));
    const list = Dr.causes(a).filter(([type, , o]) => {
      const e = o.e || a;
      return !recent.has(type) && !Dr.had(e, type);
    });
    // Chọn mảng trước (mảng vừa có tin thì hiếm hơn), rồi mới chọn vụ trong mảng đó
    const catOf = (x) => D.SCANDALS[x[0] || x.type].cat;
    const lately = s.scandals.slice(0, 3).map(catOf);
    const draw = (arr, w) => { let r = Math.random() * arr.reduce((t, x) => t + w(x), 0); return arr.find((x) => (r -= w(x)) < 0); };
    const cat = draw([...new Set(list.map(catOf))], (c) => D.SCANDAL_CATS[c].w * (lately.includes(c) ? 0.35 : 1));
    const hit = cat && draw(list.filter((x) => catOf(x) === cat), (x) => x[1]);
    return hit ? Dr.scandal(hit[2].e || a, hit[0], hit[2]) : null;
  };

  Dr.prCost = (sc, opt) => (opt.perSev ? opt.cost * sc.sev : opt.cost);
  Dr.prChance = function (sc, opt) {
    const e = F().entity(sc.ref);
    if (!e) return 0;
    const ms = F().members(e);
    const improv = ms.reduce((t, m) => t + m.stats.improv, 0) / Math.max(1, ms.length);
    const owned = G.Company.owns(G.state.officeLevel) ? D.OWNED_CREDIBILITY : 0;
    return U.clamp(opt.eff[sc.truth ? 0 : 1] + owned + Dr.defense(e) * 0.2 + (improv - 40) / 400 - (sc.sev - 1) * 0.08, 0.05, 0.95);
  };

  /* Xử lý khủng hoảng: trả về { ok, msg, lines } */
  Dr.respond = function (sc, key) {
    const s = G.state;
    const opt = D.PR_OPTIONS.find((x) => x.key === key);
    const e = F().entity(sc.ref);
    if (!opt || !e) return { ok: false, msg: 'Không còn hiệu lực.' };
    const cost = Dr.prCost(sc, opt);
    if (cost && !G.canAfford(cost)) return { ok: false, msg: `Cần ${U.money(cost)}.` };
    if (cost) G.spend(cost, `${opt.name} – ${F().name(e)}`);
    let ok = U.chance(Dr.prChance(sc, opt));
    let exposed = false;
    if (key === 'buypr' && ok && U.chance(0.15)) { ok = false; exposed = true; }
    sc.response = key;
    const name = F().name(e);
    const lines = [];
    if (ok) {
      const back = Math.round(sc.loss.casual * (key === 'silent' ? 0.3 : 0.6));
      F().add(e, back, Math.round(sc.loss.core * 0.5), -Math.round(sc.loss.anti * 0.4));
      const rep = Math.round(sc.loss.rep * (key === 'silent' ? 0.4 : 0.7));
      e.reputation = U.clamp(e.reputation + rep, 0, 100);
      sc.resolved = true;
      lines.push(`✅ Dư luận lắng xuống. ${back.toLocaleString('vi-VN')} fan quay lại, danh tiếng +${rep}.`);
      F().members(e).forEach((m) => { m.mood = U.clamp(m.mood + 6, 0, 100); });
      G.Social.news({ title: fillT(U.pick(D.PR_RESULT.ok), { name }), body: `${opt.name} được dư luận đón nhận.`, heat: 40, tag: 'Scandal', ref: sc.ref, force: true });
      Dr.gossipPost(U.pick(D.HONGBIEN.resolved).replace(/\{name\}/g, name).replace(/\{company\}/g, s.ceo.companyName), null);
    } else {
      const extra = Math.round(e.fanCasual * 0.01 * sc.sev);
      F().add(e, -extra, 0, Math.round(extra * 0.5));
      const rep = sc.sev * (exposed ? 3 : 2);
      e.reputation = U.clamp(e.reputation - rep, 0, 100);
      sc.until = s.day + (key === 'silent' ? 18 : 12) * sc.sev;
      lines.push(exposed ? `💥 Bài PR bị lật tẩy! Danh tiếng −${rep}.` : `❌ Không hiệu quả. Thêm ${extra.toLocaleString('vi-VN')} fan rời đi, danh tiếng −${rep}.`);
      lines.push(`⏳ Tin đồn còn kéo dài khoảng ${sc.until - s.day} ngày.`);
      G.Social.news({ title: exposed ? `Lộ chuyện ${s.ceo.companyName} mua bài PR cho ${name}` : fillT(U.pick(D.PR_RESULT.fail), { name }), body: 'Cư dân mạng tiếp tục đào sâu vụ việc.', heat: 70, tag: 'Scandal', ref: sc.ref, force: true });
    }
    if (cost) lines.push(`💸 Chi phí: ${U.money(cost)}`);
    G.autosave();
    return { ok, msg: ok ? 'Khủng hoảng đã được kiểm soát.' : 'Khủng hoảng chưa được giải quyết.', lines };
  };

  /* ================= MỖI NGÀY ================= */
  Dr.morning = function () {
    const s = G.state;
    s.artists.slice().forEach((a) => {
      if (!s.artists.includes(a)) return;
      // HR: báo trước 3 tháng khi hợp đồng sắp hết
      if (a.status === 'debuted' && a.contract && !a.contract.noticed && a.contract.endDay - s.day <= D.CONTRACT_NOTICE_DAYS && a.contract.endDay > s.day) {
        a.contract.noticed = true;
        s.eventQueue.push({ type: 'contractNotice', artistId: a.id, critical: true });
      }
      if (a.status !== 'trainee' || a.contract || a.leave) return;
      // Đánh giá tiến độ định kỳ: xem js/systems/v5eval.js
      // Chờ ra mắt quá lâu: xin nghỉ
      if (G.ProjectGroup.away(a) || G.Works.forArtist(a.id).some((w) => w.kind === 'survival')) return; // đang được lên sóng, chưa nghĩ tới chuyện nghỉ
      const waited = s.day - a.joinDay;
      if (waited >= D.TRAINEE_PATIENCE_DAYS && s.day - (a.quitCheck || 0) >= 30 && !(a.promiseUntil > s.day)) {
        a.quitCheck = s.day;
        const hearts = A().hearts(a.closeness.ceo);
        const p = 0.3 + (a.mood < 40 ? 0.2 : 0) + (waited - D.TRAINEE_PATIENCE_DAYS) / 900 - (hearts >= 5 ? 0.15 : 0) - (a.publicized ? 0.05 : 0) + (a.stress >= 80 ? 0.15 : 0) - (a.grade && a.grade.cls === 'A' ? 0.1 : 0);
        if (U.chance(U.clamp(p, 0.05, 0.85))) s.eventQueue.push({ type: 'quitRequest', artistId: a.id, months: Math.round(waited / 30), critical: true });
      }
    });
  };

  Dr.evening = function () {
    const s = G.state;
    const all = s.artists;
    all.forEach((a) => {
      if (a.leave) return; // đang nghỉ dài hạn: không đi làm, không gây chuyện
      if (a.today && a.today.worked) a.workDays = (a.workDays || 0) + 1;
      // Đi làm bên ngoài: gặp gỡ nghệ sĩ công ty khác
      const act = (G.Schedule.workOn(a.id, s.day) || {}).activity;
      if (act && D.ACTIVITIES[act].work && act !== 'record' && !a.hospital && G.Rivals) G.Rivals.meet(a, act === 'filming' || act === 'presscon' || act === 'audition' ? 0.3 : 0.18, act);
      // Tài khoản cá nhân: tự đăng bài, fan tăng nhanh hơn, dễ lỡ lời
      if (a.account && (a.publicized || a.status === 'debuted') && !a.hospital) {
        if (!G.Social.postedToday(a) && U.chance(0.25)) G.Social.post(a, a.status === 'debuted' && U.chance(0.2) ? 'thanks' : 'daily', '', { auto: true });
        const slip = a.stats.improv < 40 ? 0.0016 : a.stats.improv < 60 ? 0.0009 : 0.0004;
        if (U.chance(slip) && !Dr.had(a, 'slip')) Dr.scandal(a, 'slip');
      }
      // Tin đồn dao kéo / thái độ
      if (a.status === 'debuted' || a.publicized) {
        if (a.hadSurgery && U.chance(0.006)) Dr.scandal(a, 'surgery');
        else if (a.stats.visual >= 75 && U.chance(0.0008)) Dr.scandal(a, 'surgery');
        if (a.status === 'debuted' && a.mood < 30 && U.chance(0.002)) Dr.scandal(a, 'attitude');
        // Các vụ khác nảy sinh theo hoàn cảnh: vừa ra album, vừa đóng phim, tính cách, chỗ ở…
        if (a.status === 'debuted' && !a.hospital && U.chance(D.SCANDAL_DAILY * (a.account ? 1 : 0.6) * (a.fans < 5000 ? 0.6 : a.fans > 100000 ? 1.25 : 1))) Dr.brew(a);
      }
    });
    // Quan hệ trong nội bộ & với nghệ sĩ công ty khác
    for (let i = 0; i < all.length; i++) {
      for (let j = i + 1; j < all.length; j++) pairDaily(all[i], all[j]);
      Object.keys(all[i].closeness).forEach((id) => { const r = G.Rivals && G.Rivals.artist(id); if (r) pairDaily(all[i], r); });
    }
    // Scandal hết hạn thì tự lắng xuống
    s.scandals.forEach((sc) => { if (!sc.resolved && s.day >= sc.until) { sc.resolved = true; sc.faded = true; } });
  };

  function pairDaily(a, b) {
    const s = G.state;
    const pts = a.closeness[b.id] || 0;
    const bond = Dr.bond(a, b);
    const adults = A().age(a) >= 18 && A().age(b) >= 18;
    // Bắt đầu hẹn hò khi đã 9 tim (cả hai từ 18 tuổi, chưa có người yêu, không bị cấm)
    if (!bond && pts >= D.HEART_DATING && adults && A().canLove(a, b) && !(a.datingBan > s.day) && !(b.datingBan > s.day) && U.chance(0.05)) {
      Dr.setBond(a, b, 'dating');
      A().diary(a, `Chính thức hẹn hò với ${A().name(b)}. Bí mật nha!`);
      if (!b.rival) A().diary(b, `Chính thức hẹn hò với ${A().name(a)}. Bí mật nha!`);
      return;
    }
    if (bond === 'dating') {
      [a, b].forEach((x, k) => {
        const y = k ? a : b;
        if (x.rival) return;
        // Trưởng phòng thực tập sinh phát hiện
        if (x.status === 'trainee' && !x.contract && !x.caughtWith && U.chance(0.05)) {
          x.caughtWith = y.id;
          s.eventQueue.push({ type: 'dating', artistId: x.id, otherId: y.id, critical: true });
        }
        // Nghệ sĩ đã ra mắt: có thể bị chụp lén
        if (x.status === 'debuted' && U.chance((x.account ? 0.008 : 0.005) * (x.warned ? 0.6 : 1) * (Dr.had(x, 'dating') ? 0.5 : 1))) {
          // Tin hẹn hò đã lộ rồi thì lần sau là chuyện khác: chia tay, giấu fan, cưới bí mật
          const kind = Dr.had(x, 'dating') || G.Couple.known(x, y) ? U.pick(['breakup', 'hidelove', 'secretwed'].filter((k) => !Dr.had(x, k) && (k !== 'secretwed' || A().age(x) >= 22))) : 'dating';
          if (kind) Dr.scandal(x, kind, { other: G.Outsiders.alias(y, x), otherId: y.id });
        }
      });
      return;
    }
    if (bond === 'dislike') {
      // Bất hòa trong nhóm hoặc chung phòng ký túc xá có thể bị lộ
      const sameGroup = a.groupId && a.groupId === b.groupId;
      const roommates = !a.rival && !b.rival && G.Company.roomOf(a) !== undefined && G.Company.roomOf(a) === G.Company.roomOf(b);
      if ((sameGroup || roommates) && (a.status === 'debuted' || b.status === 'debuted') && U.chance(0.004)) {
        const g = sameGroup ? G.Company.group(a.groupId) : null;
        Dr.scandal(g && g.status === 'debuted' ? g : a.status === 'debuted' ? a : b, 'discord', { other: A().name(a.status === 'debuted' ? b : a) });
      }
      // Lâu dần có thể làm lành
      if (pts > 260 && U.chance(0.02)) { Dr.setBond(a, b, null); if (!a.rival) A().diary(a, `Đã làm lành với ${A().name(b)}.`); }
    }
  }

  /* ================= MỨC HÀI LÒNG & CUỐI THÁNG ================= */
  Dr.satisfaction = function (a) {
    const s = G.state;
    const reasons = [];
    let v = 70;
    if (a.mood < 60) { v -= (60 - a.mood) * 0.5; if (a.mood < 35) reasons.push('mood'); }
    const wd = a.workDays || 0;
    if (wd > 24 || a.stats.stamina < 25) { v -= 20; reasons.push('overwork'); }
    if (a.status === 'debuted' && wd === 0 && !a.leave) { v -= 10; reasons.push('idle'); }
    if (s.officeLevel >= D.MANAGER_MIN_LEVEL && G.Facility.isArtist(a) && !G.Company.managerOf(a)) { v -= 12; reasons.push('nomanager'); }
    if (a.datingBan > s.day) { v -= 18; reasons.push('dating'); }
    if (a.contract && a.contract.companyShare > 0.7) { v -= 8; reasons.push('pay'); }
    v += (A().hearts(a.closeness.ceo) - 1) * 2.8;
    if (a.stress > 60) { v -= (a.stress - 60) * 0.6; if (a.stress >= 75) reasons.push('stress'); }
    if (a.burnPushed) v -= Math.min(20, a.burnPushed * 7); // từng bị ép làm tiếp lúc kiệt quệ
    v += Math.round(G.Facility.tier() * 2) + (G.Company.owns(s.officeLevel) ? 8 : 0);
    if (a.calmUntil > s.day) v += 20;
    return { value: Math.round(U.clamp(v, 0, 100)), reasons };
  };
  Dr.monthly = function () {
    const s = G.state;
    s.artists.forEach((a) => {
      if (a.status === 'debuted' && a.contract && !a.contract.noRenew && !a.leave) {
        const sat = Dr.satisfaction(a);
        a.satisfaction = sat.value;
        if (sat.value < 30 && sat.reasons.length && U.chance(0.55) && !s.eventQueue.some((e) => e.type === 'terminate' && e.artistId === a.id)) {
          s.eventQueue.push({ type: 'terminate', artistId: a.id, reasons: sat.reasons, critical: true });
        }
      }
      a.workDays = 0;
    });
  };

  /* Thuyết phục ở lại: thân với CEO, MBTI, uy tín công ty & trụ sở */
  Dr.persuadeChance = function (a) {
    const s = G.state;
    const grp = D.MBTI_GROUP(a.mbti);
    const mb = { NF: 0.1, SJ: 0.06, SP: 0, NT: -0.05 }[grp];
    return U.clamp(0.15 + A().hearts(a.closeness.ceo) * 0.042 + G.Facility.tier() * 0.03 + (G.Company.owns(s.officeLevel) ? 0.1 : 0) + mb + (a.mood - 50) / 400, 0.05, 0.9);
  };
  Dr.compensation = function (a) {
    const s = G.state;
    const days = a.contract ? Math.max(0, a.contract.endDay - s.day) : 0;
    const monthly = F().revenue(a) * 30 * (a.contract ? a.contract.companyShare : 0.6);
    return Math.round(Math.max(50000000, days / 30 * monthly * 0.35) / 1e6) * 1e6;
  };

  /* ================= RỜI CÔNG TY ================= */
  /* reason: fire | dismiss | quit | terminate | expire */
  Dr.release = function (a, reason) {
    const s = G.state;
    const name = A().name(a);
    // Rút khỏi mọi công việc (không trừ danh tiếng như khi bệnh)
    G.Works.active().forEach((w) => {
      if (!w.artistIds.includes(a.id)) return;
      w.artistIds = w.artistIds.filter((id) => id !== a.id);
      if (w.kind === 'survival' && G.Broadcast.survivalLeave(w, a)) return;
      const postPhase = w.kind === 'acting' && w.phase && w.phase !== 'filming';
      if (!postPhase && (!w.artistIds.length || w.ref.id === a.id)) w.status = 'cancelled';
    });
    s.schedules = s.schedules.filter((e) => e.artistId !== a.id);
    const g = G.Company.groupOf(a);
    G.Company.leave(a);
    if (g && g.members.length < 2) G.Company.disband(g);
    s.staff.forEach((st) => { if (st.assign && st.assign.artists) st.assign.artists = st.assign.artists.filter((id) => id !== a.id); });
    s.artists = s.artists.filter((x) => x.id !== a.id);
    // Vợ chồng vẫn là vợ chồng dù một người đổi công ty; các mối quan hệ khác khép lại
    s.artists.forEach((o) => { if (o.bonds && o.bonds[a.id] !== 'married') { delete o.bonds[a.id]; if (a.bonds) delete a.bonds[o.id]; } });
    // Đám cưới chưa diễn ra thì hoãn vô thời hạn
    (s.weddings || []).filter((w) => !w.done && (w.a === a.id || w.b === a.id)).forEach((w) => { w.done = true; G.Schedule.removeWork('wedding_' + w.a, s.day); });
    s.eventQueue = s.eventQueue.filter((e) => e.artistId !== a.id);
    a.leave = null; a.home = null; a.label = null;
    if (s.evalReport && reason === 'school') s.evalReport.rows = s.evalReport.rows.filter((r) => r.id !== a.id);
    a.wasDebuted = a.status === 'debuted';
    a.leftDay = s.day;
    a.prevAgency = s.ceo.companyName;
    a.contract = null;
    a.status = a.wasDebuted ? 'debuted' : 'trainee';
    a.fandom = a.fandom || null;
    s.exArtists.push(a);
    const why = { fire: 'bị cho thôi việc', dismiss: 'không vượt qua đợt đánh giá', quit: 'xin nghỉ vì chờ ra mắt quá lâu', terminate: 'chấm dứt hợp đồng trước hạn', school: 'trở lại trường học theo nguyện vọng của gia đình', expire: 'hết hạn hợp đồng và không gia hạn', retire: 'giải nghệ' }[reason] || 'rời công ty';
    A().diary(a, `Rời ${s.ceo.companyName} (${why}).`);
    if (reason !== 'retire' && (a.wasDebuted || a.publicized)) G.Social.news({ title: `${name} chính thức rời ${s.ceo.companyName}`, body: `Nghệ sĩ ${why}. Fan bày tỏ tiếc nuối.`, heat: 30 + Math.min(40, a.fans / 1500), tag: 'Tin nóng', force: a.wasDebuted });
    G.autosave();
  };
  Dr.fire = function (a) {
    const sev = a.status === 'debuted' && a.contract ? D.ALLOWANCE * D.FIRE_SEVERANCE_MONTHS : 0;
    if (sev) G.spend(sev, `Bồi thường cho thôi việc – ${A().name(a)}`);
    s_closeAllWith(a);
    Dr.release(a, 'fire');
    return sev;
  };
  function s_closeAllWith(a) { G.state.artists.forEach((o) => { if (o.id !== a.id) { o.mood = U.clamp(o.mood - 3, 0, 100); } }); }

  /* ================= DỰ ÁN TIỀN RA MẮT ================= */
  Dr.canPredebut = function (a) {
    if (a.status !== 'trainee' || a.contract) return { ok: false, why: 'Chỉ dành cho thực tập sinh' };
    if (!a.publicized) return { ok: false, why: 'Cần công khai trên Phở bò trước' };
    if (!A().available(a)) return { ok: false, why: 'Đang không khả dụng' };
    if (G.Works.forArtist(a.id).some((w) => w.kind === 'predebut')) return { ok: false, why: 'Đang có dự án' };
    return { ok: true };
  };
  Dr.predebut = function (a, key) {
    const s = G.state;
    const p = D.PREDEBUT.find((x) => x.key === key);
    const chk = Dr.canPredebut(a);
    if (!chk.ok) return { ok: false, msg: chk.why };
    if (!G.canAfford(p.cost)) return { ok: false, msg: `Cần ${U.money(p.cost)}.` };
    const plan = G.Schedule.findPlan([a.id], [{ act: 'predebut', days: p.days }], s.day + 1), start = plan ? plan.start : null;
    if (start === null) return { ok: false, msg: 'Lịch quá kín.' };
    G.spend(p.cost, `${p.name} – ${A().name(a)}`);
    const w = G.Works.create({ kind: 'predebut', type: key, title: p.name, ref: { type: 'artist', id: a.id }, artistIds: [a.id], start, end: start + p.days - 1 });
    G.Schedule.addWork(a.id, 'predebut', w.start, w.end, w.id, plan.slots[0]);
    A().diary(a, `Được giao dự án tiền ra mắt: ${p.name.toLowerCase()}.`);
    G.autosave();
    return { ok: true, msg: `${A().name(a)} bắt đầu "${p.name}" từ ${U.fmtDM(start)}, ${G.Schedule.timeText(plan.slots[0])} mỗi ngày.` };
  };
  Dr.completePredebut = function (w) {
    const a = A().byId(w.artistIds[0]);
    const p = D.PREDEBUT.find((x) => x.key === w.type);
    if (!a || !p) return null;
    const g = F().gain(a, U.ri(p.fans[0], p.fans[1]) * (0.6 + a.stats[p.stat] / 100), 0.15);
    a.stats[p.stat] = Math.min(100, a.stats[p.stat] + U.ri(1, 2));
    a.mood = U.clamp(a.mood + 8, 0, 100);
    a.promiseUntil = Math.max(a.promiseUntil || 0, G.state.day + 30); // có việc làm thì bớt nản
    A().diary(a, `Xong ${p.name.toLowerCase()}! Có thêm ${g.toLocaleString('vi-VN')} người theo dõi.`);
    G.Social.news({ title: `Thực tập sinh ${A().name(a)} gây chú ý với ${p.name.toLowerCase()}`, body: 'Gương mặt chưa ra mắt nhưng đã có lượng fan nhỏ.', heat: 16, tag: 'Tân binh', ref: w.ref, rookie: true });
    return [`💗 +${g.toLocaleString('vi-VN')} fan`, `📈 ${D.STATS[p.stat].name} tăng`, '😊 Tâm trạng +8'];
  };

  /* ================= DANH SÁCH DỰ ÁN ================= */
  const KIND_LABEL = { job: 'Nhãn hàng / Tạp chí', show: 'Biểu diễn', predebut: 'Tiền ra mắt' };
  Dr.projectType = function (w) {
    if (w.kind === 'album') return D.ALBUM_TYPES[w.type] ? D.ALBUM_TYPES[w.type].name + (w.mvs ? ' + MV' : '') : 'Âm nhạc';
    if (w.kind === 'acting') return { cameo: 'Cameo', drama: 'Phim truyền hình', film: 'Phim điện ảnh' }[w.actType] || 'Phim';
    if (w.kind === 'job') { const p = G.Works.partner(w.partnerId); return p && p.district === 'press' ? 'Phỏng vấn / Tạp chí' : 'Quảng cáo nhãn hàng'; }
    if (w.kind === 'show') return D.SHOW_TYPES[w.type] ? D.SHOW_TYPES[w.type].name : 'Biểu diễn';
    return KIND_LABEL[w.kind] || 'Dự án';
  };
  Dr.archive = function (w, result) {
    const ids = new Set(w.artistIds);
    const e = F().entity(w.ref);
    if (e && F().isGroup(e)) e.members.forEach((id) => ids.add(id));
    const rec = { wid: w.id, title: w.title, type: Dr.projectType(w), role: w.role || null, start: w.start, release: w.releaseDay ?? w.end, result: result || '', group: e && F().isGroup(e) ? e.name : null };
    ids.forEach((id) => {
      const a = A().byId(id);
      if (!a) return;
      a.projects = (a.projects || []).filter((x) => x.wid !== w.id);
      a.projects.push(rec);
      if (a.projects.length > 50) a.projects.splice(0, a.projects.length - 50);
    });
    if (e && F().isGroup(e)) { e.projects = (e.projects || []).filter((x) => x.wid !== w.id); e.projects.push(rec); if (e.projects.length > 50) e.projects.shift(); }
  };
})();
