/* Hướng hoạt động và thông tin ra mắt của mọi nghệ sĩ, nhóm nhạc của công ty khác (s.rivalGroups).
   Ca.role(a): "Ca sĩ", "Diễn viên", "Thành viên X"… · Ca.debutText(a): ngày debut · Ca.only(a, list): chỉ giữ câu hợp nghề */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;
  const A = () => G.Artists;
  const Ca = (G.Career = {});
  const fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m);
  const avg = (a, ...k) => k.reduce((t, x) => t + a.stats[x], 0) / k.length;

  /* ---------- Chọn hướng theo năng lực, có chút sở thích riêng ---------- */
  Ca.pick = function (a) {
    const t = a.talents || [];
    const sing = avg(a, 'vocal', 'dance') + (t.some((x) => ['pitch', 'stage', 'musical'].includes(x)) ? 12 : 0);
    const act = avg(a, 'acting', 'improv') + (t.some((x) => ['method', 'camera'].includes(x)) ? 12 : 0);
    const lean = U.clamp((act - sing) / 40, -0.35, 0.35); // giỏi diễn thì nghiêng về diễn viên
    const r = Math.random();
    if (r < 0.2) return 'all';
    return r < 0.2 + 0.8 * (0.46 + lean) ? 'actor' : 'singer';
  };
  /* Ngày debut trong quá khứ cho người đã ra mắt trước khi vào game */
  Ca.pastDebut = function (a, day = G.state ? G.state.day : 0) {
    const most = Math.max(20, U.ageOn(a.dob, day) * 365 - 15 * 365);
    return day - U.ri(Math.min(20, most), Math.min(most, 240 + (a.reputation || 0) * 45));
  };
  /* Bản lưu cũ: mọi thực tập sinh và nghệ sĩ công ty khác đều bị ghi là ca sĩ, chọn lại một lần theo năng lực */
  Ca.migrate = function (a, day) {
    const free = !!a.signFee || !!a.contract;
    if (!a.career || (!a.careerV && !free && !a.wasDebuted && (a.rival || a.status === 'trainee'))) a.career = a.stats ? Ca.pick(a) : 'singer';
    a.careerV = 1;
    if (a.groupId && a.career === 'actor') a.career = 'all';
    if (a.debutDay == null && !a.outside && (a.status === 'debuted' || a.signFee || a.wasDebuted)) a.debutDay = a.contract && a.contract.no && !a.prevAgency ? a.contract.startDay : Ca.pastDebut(a, day);
    return a;
  };

  /* ---------- Nhãn hiển thị ---------- */
  Ca.name = (a) => (D.CAREERS[a.career] || D.CAREERS.singer).name;
  Ca.icon = (a) => (Ca.team(a) ? '👥' : (D.CAREERS[a.career] || D.CAREERS.singer).icon);
  /* Nhóm nhạc người này đang hoạt động cùng: nhóm dự án, nhóm của công ty, hoặc nhóm ở công ty khác */
  Ca.team = function (a) {
    if (!G.state || a.outside) return null;
    if (a.rival) return Ca.groupOf(a);
    const pg = G.ProjectGroup && G.ProjectGroup.away(a) ? G.ProjectGroup.of(a) || a.projectGroup : null;
    if (pg) return { name: pg.name, debutDay: pg.debutDay ?? pg.start, project: true };
    const g = a.groupId && G.Company.group(a.groupId);
    return g && g.status === 'debuted' ? g : null;
  };
  Ca.isPro = (a) => a.status === 'debuted' || !!a.signFee || !!a.wasDebuted;
  Ca.role = function (a) {
    if (a.outside) return `${a.job}, ngoài ngành`;
    const g = Ca.team(a);
    if (g) return `Thành viên ${g.name}${a.career === 'singer' ? '' : ' · Diễn viên'}`;
    return Ca.isPro(a) ? Ca.name(a) : `Hướng ${Ca.name(a).toLowerCase()}`;
  };
  /* Bản ngắn cho thẻ nhỏ: chỉ tên nhóm. Thực tập sinh chưa ra mắt thì để trống: hướng hoạt động chỉ xem trong hồ sơ */
  Ca.short = (a) => { const g = Ca.team(a); if (!g && !Ca.isPro(a)) return ''; return `${Ca.icon(a)} ${g ? g.name : Ca.role(a)}`; };
  Ca.debutDay = (a) => (a.debutDay != null ? a.debutDay : a.contract && a.contract.no ? a.contract.startDay : null);
  Ca.debutText = function (a) {
    const g = Ca.team(a), d = Ca.isPro(a) ? Ca.debutDay(a) : g ? g.debutDay : null;
    return d == null ? 'Chưa debut' : `Debut ${U.fmtDate(d)}`;
  };
  Ca.line = (a) => (a.outside ? Ca.role(a) : !Ca.isPro(a) && !Ca.team(a) ? 'Thực tập sinh' : `${Ca.icon(a)} ${Ca.role(a)} · ${Ca.debutText(a)}`);
  /* Dòng "Ngày debut" ở hồ sơ */
  Ca.debutRow = function (a) {
    const s = G.state, g = Ca.team(a), d = Ca.isPro(a) ? Ca.debutDay(a) : null, out = [];
    if (d != null) out.push(`<b>${U.fmtDate(d)}</b> <span class="text-ink/50">(${s.day > d ? `đã ${U.duration(s.day - d)}` : 'hôm nay'})</span>`);
    if (g && g.debutDay != null && g.debutDay !== d) out.push(`<span class="block">Cùng ${U.esc(g.name)}: <b>${U.fmtDate(g.debutDay)}</b></span>`);
    return out.join('') || '<span class="text-ink/50">Chưa debut</span>';
  };

  /* ---------- Câu chữ hợp nghề ---------- */
  Ca.kind = function (e) {
    if (!e || !e.career || e.kind || (e.groupId && !e.rival) || e.career === 'all') return 'all';
    return Ca.team(e) ? 'all' : e.career;
  };
  Ca.fits = function (e, text) {
    const k = Ca.kind(e);
    return k === 'all' || !(k === 'actor' ? D.SING_WORDS : D.ACT_WORDS).test(text);
  };
  /* Lọc danh sách câu (chuỗi hoặc cặp [tiêu đề, nội dung]); lọc hết thì giữ nguyên */
  Ca.only = function (e, list) {
    if (!list || Ca.kind(e) === 'all') return list;
    const ok = list.filter((x) => Ca.fits(e, Array.isArray(x) ? x.join(' ') : typeof x === 'string' ? x : x.t || ''));
    return ok.length ? ok : list;
  };
  /* Câu thoại: bỏ câu không hợp nghề, thêm câu riêng của nghề */
  Ca.lines = function (a, kind, pool) {
    const own = a.career === 'actor' ? D.ACTOR_LINES : a.career === 'all' ? D.ALL_LINES : D.SINGER_LINES;
    const add = own[kind] || [];
    if (kind === 'debut' && add.length && U.chance(0.6)) return add;
    const ok = pool.filter((x) => Ca.fits(a, x)); // nhóm câu theo tính cách có thể toàn chuyện hát: quay về câu chung
    return (ok.length ? ok : Ca.only(a, D.LINES[kind] || D.LINES.normal)).concat(add);
  };

  /* ======================= NHÓM NHẠC CỦA CÔNG TY KHÁC =======================
     s.rivalGroups: [{ id, name, agencyId, gender, members: [id], debutDay }] · nghệ sĩ có rgroup = id nhóm */
  Ca.groups = () => (G.state.rivalGroups = G.state.rivalGroups || []);
  Ca.groupOf = (r) => (r.rgroup && G.state.rivalGroups ? G.state.rivalGroups.find((g) => g.id === r.rgroup) || null : null);
  Ca.agencyGroups = (ag) => Ca.groups().filter((g) => g.agencyId === ag.id);
  Ca.members = (g) => g.members.map((id) => G.Rivals.artist(id)).filter(Boolean);
  function newName() {
    const s = G.state, used = new Set([...Ca.groups(), ...s.groups, ...(s.projectGroups || [])].map((g) => g.name.toLowerCase()));
    return U.pick(D.RIVAL_GROUP_NAMES.filter((n) => !used.has(n.toLowerCase()))) || null;
  }
  /* Những ca sĩ chưa có nhóm của công ty này, cùng giới tính, tuổi không lệch quá */
  function pool(ag, gender) {
    return G.Rivals.publicRoster(ag).filter((r) => r.gender === gender && !r.rgroup && !r.veteran && r.career !== 'actor' && A().age(r) <= 28);
  }
  Ca.form = function (ag, gender, news) {
    const s = G.state, ms = U.shuffle(pool(ag, gender)), name = newName();
    if (ms.length < 2 || !name) return null;
    const pick = ms.slice(0, U.ri(2, Math.min(7, ms.length)));
    // Lập từ trước: cả nhóm ra mắt cùng ngày. Lập mới: ra mắt hôm nay, ngày debut riêng của từng người giữ nguyên
    const day = news ? s.day : Math.max(...pick.map((r) => r.debutDay ?? s.day - 30));
    const g = { id: U.uid('rg'), name, agencyId: ag.id, gender, members: pick.map((r) => r.id), debutDay: day };
    pick.forEach((r) => { r.rgroup = g.id; if (!news) r.debutDay = day; });
    Ca.groups().push(g);
    if (news) {
      const o = { name, agency: ag.name, gender: gender === 'Nữ' ? 'nữ' : 'nam', n: pick.length, members: pick.map((r) => A().name(r)).join(', ') };
      const [t, b] = U.pick(D.RIVAL_GROUP_NEWS.debut);
      G.Social.news({ title: fill(t, o), body: fill(b, o), heat: 24 + G.Rivals.tier(ag) * 5, tag: 'Tân binh' });
      pick.forEach((r) => G.Fans.gain(r, U.ri(200, 700) * G.Rivals.tier(ag), 0.12));
    }
    return g;
  };
  /* Lập sẵn nhóm cho một công ty vừa xuất hiện hoặc bản lưu cũ */
  Ca.seed = function (ag) {
    ['Nữ', 'Nam'].forEach((x) => { const n = pool(ag, x).length; if (n >= 2 && U.chance(n >= 3 ? 0.85 : 0.6)) Ca.form(ag, x, false); });
  };
  /* Dọn thành viên đã rời công ty; còn một người thì nhóm dừng hoạt động */
  Ca.tidy = function (quiet) {
    const s = G.state;
    s.rivalGroups = Ca.groups().filter((g) => {
      g.members = g.members.filter((id) => { const r = s.rivalArtists.find((x) => x.id === id); return r && r.agencyId === g.agencyId && r.rgroup === g.id; });
      const ag = G.Rivals.byId(g.agencyId);
      if (g.members.length >= 2 && ag) return true;
      Ca.members(g).forEach((r) => { r.rgroup = null; });
      if (!quiet && ag) { const [t, b] = U.pick(D.RIVAL_GROUP_NEWS.end), o = { name: g.name, agency: ag.name }; G.Social.news({ title: fill(t, o), body: fill(b, o), heat: 30, tag: 'Tin nóng' }); }
      return false;
    });
    s.rivalArtists.forEach((r) => { if (r.rgroup && !Ca.groupOf(r)) r.rgroup = null; });
  };
  Ca.setup = function (s) {
    const prev = G.state;
    G.state = s;
    if (!s.rivalGroups) { s.rivalGroups = []; (s.rivals || []).forEach(Ca.seed); }
    // Bản lưu cũ: bài đang trên bảng xếp hạng của người giờ là diễn viên thì gỡ xuống
    s.chartSongs = (s.chartSongs || []).filter((x) => { const r = G.Rivals.artist(x.id); return r && r.career !== 'actor'; });
    Ca.tidy(true);
    G.state = prev || s;
  };
  Ca.monthly = function () {
    Ca.tidy();
    G.state.rivals.forEach((ag) => {
      const x = U.pick(['Nữ', 'Nam']), free = pool(ag, x);
      if (free.length >= 2 && U.chance(0.12 + free.length * 0.05)) Ca.form(ag, x, true);
      // Thành viên mới bổ sung vào nhóm ít người
      else { const g = Ca.agencyGroups(ag).find((y) => y.members.length < 4 && pool(ag, y.gender).length); if (g && U.chance(0.08)) { const r = U.pick(pool(ag, g.gender)); r.rgroup = g.id; g.members.push(r.id); } }
    });
  };

  const create = G.Rivals.create;
  G.Rivals.create = function (...x) { const ag = create.apply(this, x); if (G.state.rivalGroups) Ca.seed(ag); return ag; };
  const monthly = G.Rivals.monthly;
  G.Rivals.monthly = function () { monthly.apply(this, arguments); Ca.monthly(); };
})();
