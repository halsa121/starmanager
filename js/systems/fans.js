/* Fan & fandom: fan thường, fan cứng, antifan; tăng chậm và thực tế.
   "Thực thể" (entity) có fan là nghệ sĩ hoặc nhóm nhạc: cùng các trường
   fanCasual, fanCore, anti, fans, reputation, fandom. */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;

  const F = (G.Fans = {});

  F.sync = (e) => { e.fanCasual = Math.max(0, Math.round(e.fanCasual || 0)); e.fanCore = Math.max(0, Math.round(e.fanCore || 0)); e.anti = Math.max(0, Math.round(e.anti || 0)); e.fans = e.fanCasual + e.fanCore; return e; };

  /* Cộng/trừ fan. Số âm làm giảm. */
  F.add = function (e, casual = 0, core = 0, anti = 0) {
    e.fanCasual = (e.fanCasual || 0) + casual;
    e.fanCore = (e.fanCore || 0) + core;
    e.anti = (e.anti || 0) + anti;
    F.sync(e);
  };
  /* Cộng fan "mới" theo tỷ lệ 88% fan thường, 12% fan cứng */
  F.gain = (e, n, coreRate = 0.12) => { n = Math.max(0, Math.round(n * G.D.FAN_GAIN_MULT)); const core = Math.round(n * coreRate); F.add(e, n - core, core, 0); return n; };

  F.loyalty = (e) => (e.fandom ? e.fandom.loyalty : 25);
  F.isGroup = (e) => !!e.members;
  /* Thành viên đang hoạt động: bỏ qua người tạm nghỉ dài hạn, để cả nhóm không phải dừng theo */
  F.active = (e) => { const ms = F.members(e), on = ms.filter((m) => !m.leave); return on.length ? on : ms; };
  F.members = (e) => (F.isGroup(e) ? e.members.map((id) => G.Artists.byId(id)).filter(Boolean) : [e]);
  F.name = (e) => (F.isGroup(e) || e.kind ? e.name : G.Artists.name(e));
  const PAGES = { hongbien: () => ({ id: 'hongbien', kind: 'page', name: G.D.HONGBIEN.name, color: '#2F2F3A', icon: '🍿' }), fansite: () => ({ id: 'fansite', kind: 'page', name: G.D.FANSITE.name, color: '#B79CF0', icon: '📸' }) };
  F.entity = (ref) => {
    if (!ref) return null;
    if (ref.type === 'group') return G.Company.group(ref.id);
    if (ref.type === 'rival') return G.Rivals ? G.Rivals.artist(ref.id) : null;
    if (ref.type === 'agency') return (G.Rivals && G.Rivals.byId(ref.id)) || (G.state.labels || []).find((x) => x.id === ref.id || x.from === ref.id) || null;
    if (ref.type === 'page') return PAGES[ref.id] ? PAGES[ref.id]() : G.Media ? G.Media.page(ref.id) : null;
    return G.Artists.byId(ref.id);
  };
  F.ref = (e) => ({ type: F.isGroup(e) ? 'group' : 'artist', id: e.id });

  /* Mức công khai: chỉ người đã ra mắt hoặc đã công khai mới có fan */
  F.exposure = (e) => (e.status === 'debuted' ? 1 : e.publicized ? 0.35 : 0);

  function skillOf(e) {
    const ms = F.members(e);
    if (!ms.length) return { skill: 0, visual: 0, cam: 1 };
    const avg = (k) => ms.reduce((t, m) => t + m.stats[k], 0) / ms.length;
    return {
      skill: (avg('vocal') + avg('dance') + avg('acting') + avg('improv')) / 4,
      visual: avg('visual'),
      cam: ms.some((m) => m.talents.includes('camera')) ? 1.3 : 1,
    };
  }

  /* Tăng trưởng mỗi tối. worked: hôm nay có hoạt động công khai */
  F.daily = function (e) {
    const s = G.state;
    F.sync(e);
    const pub = F.exposure(e);
    if (!pub) return 0;
    const { skill, visual, cam } = skillOf(e);
    const loyal = F.loyalty(e);
    const idle = s.day - (e.lastWorkDay ?? -999);
    const worked = idle <= 0;
    const groupBoost = F.isGroup(e) ? 1 + Math.min(1.5, e.members.length * 0.12) : 1;
    const own = F.members(e).some((m) => m.account) ? 1.25 : 1; // tài khoản cá nhân: fan lên nhanh hơn
    let base = (1.2 + e.reputation * 0.35 + visual * 0.05 + skill * 0.04) * pub * cam * groupBoost * own * G.D.FAN_RATE;
    if (worked) base *= 1.8;
    const antiRatio = e.anti / (e.fans + e.anti + 1);
    const wom = e.fanCasual * 0.0012 * G.D.FAN_RATE * (1 - antiRatio) * (worked ? 1.5 : 1); // truyền miệng
    let casual = Math.round((base + wom) * U.rf(0.5, 1.3) * (1 - antiRatio * 0.8));
    if (e.hospital) casual = Math.round(casual * 0.3);
    // Lâu không hoạt động: fan thường rời đi
    if (idle > 12) casual -= Math.round(e.fanCasual * Math.min(0.01, (idle - 12) * 0.0006));
    // Fan thường chuyển thành fan cứng (chậm)
    const conv = Math.round(e.fanCasual * 0.0007 * (0.5 + loyal / 80) * (worked ? 1.4 : 1));
    F.add(e, casual - conv, conv, -Math.ceil(e.anti * 0.01));
    // Fan cứng cũng nhạt dần nếu bỏ bê quá lâu
    if (idle > 30 && e.fanCore > 0) F.add(e, 0, -Math.round(e.fanCore * 0.002), 0);
    if (U.chance(0.05 + (worked ? 0.05 : 0)) && e.reputation < 100 && e.fans > 200) e.reputation = U.clamp(e.reputation + 1, 0, 100);
    return casual;
  };

  /* Doanh thu hằng ngày từ fan (quảng cáo, lượt nghe, quà tặng) */
  F.revenue = (e) => Math.round(e.fanCasual * 35 + e.fanCore * 180);

  /* Đánh dấu thực thể vừa có hoạt động công khai hôm nay */
  F.markActive = function (e, day = G.state.day) {
    e.lastWorkDay = day;
    if (F.isGroup(e)) F.members(e).forEach((m) => { m.lastWorkDay = day; });
  };

  /* ---------- Fandom ---------- */
  F.canFandom = (e) => !e.fandom && e.fans >= D.FANDOM_MIN_FANS && F.exposure(e) === 1;
  F.createFandom = function (e, { name, color, stick }) {
    const s = G.state;
    if (!F.canFandom(e)) return { ok: false, msg: `Cần ít nhất ${D.FANDOM_MIN_FANS.toLocaleString('vi-VN')} fan và đã ra mắt.` };
    name = String(name || '').trim().slice(0, 18);
    if (name.length < 2) return { ok: false, msg: 'Tên fandom cần ít nhất 2 ký tự.' };
    if (!G.canAfford(D.FANDOM_COST)) return { ok: false, msg: `Cần ${U.money(D.FANDOM_COST)} để sản xuất lightstick mẫu.` };
    G.spend(D.FANDOM_COST, `Ra mắt fandom – ${F.name(e)}`);
    e.fandom = { name, color, stick, loyalty: 45, createdDay: s.day, merch: 0, projects: 0 };
    F.add(e, -Math.round(e.fanCasual * 0.05), Math.round(e.fanCasual * 0.05), 0);
    G.Social.news({ title: `${F.name(e)} công bố tên fandom chính thức "${name}"`, body: `Màu chính thức ${D.FANDOM_COLORS.find((c) => c.key === color).name.toLowerCase()}, lightstick hình ${D.LIGHTSTICKS.find((x) => x.key === stick).name.toLowerCase()}. Fan đồng loạt đổi ảnh đại diện.`, heat: 55 + Math.min(30, e.fans / 2000), tag: 'Fandom' });
    return { ok: true, msg: `Fandom "${name}" đã ra đời!` };
  };

  const SUPPORT = [
    { key: 'coffee', name: 'Xe cà phê tiếp sức', needWork: true },
    { key: 'billboard', name: 'Biển quảng cáo mừng sinh nhật', birthday: true },
    { key: 'streaming', name: 'Chiến dịch nghe nhạc tập thể' },
    { key: 'charity', name: 'Quyên góp từ thiện mang tên thần tượng' },
    { key: 'snack', name: 'Gửi quà ăn vặt tới công ty' },
  ];

  function isBirthday(e, day) {
    if (F.isGroup(e)) return day - e.createdDay > 0 && (day - e.createdDay) % 365 === 0; // kỷ niệm thành lập
    const p = U.dateParts(day);
    return e.dob.d === p.d && e.dob.m === p.m;
  }

  /* Fandom mỗi ngày: độ trung thành, tiền lightstick & merch, dự án ủng hộ */
  F.fandomDaily = function (e) {
    const s = G.state;
    const fd = e.fandom;
    if (!fd) return;
    const idle = s.day - (e.lastWorkDay ?? -999);
    fd.loyalty = U.clamp(fd.loyalty + (idle <= 2 ? 0.35 : idle > 10 ? -0.25 : 0) - (e.anti > e.fans * 0.2 ? 0.3 : 0), 5, 100);
    // Lightstick & merch: công ty sản xuất và hưởng trọn
    const merch = Math.round(e.fanCore * (fd.loyalty / 100) * U.rf(10, 16) * 10);
    if (merch > 0) { G.addIncome(merch, `Lightstick & merch – ${fd.name}`); fd.merch += merch; }
    // Dự án ủng hộ
    if (e.fanCore < 150) return;
    const bday = isBirthday(e, s.day);
    const working = F.members(e).some((m) => { return !!G.Schedule.workOn(m.id, s.day); });
    let pick = null;
    if (bday && fd.loyalty >= 25) pick = SUPPORT[1];
    else if (U.chance(0.015 + fd.loyalty / 2500)) {
      const pool = SUPPORT.filter((x) => !x.birthday && (!x.needWork || working));
      pick = U.pick(pool);
    }
    if (pick) F.support(e, pick, bday);
  };

  F.support = function (e, p, bday) {
    const fd = e.fandom;
    const ms = F.members(e);
    const n = F.name(e);
    fd.projects++;
    let effect = '';
    if (p.key === 'coffee') {
      ms.forEach((m) => { if (!m.hospital) { m.stats.stamina = U.clamp(m.stats.stamina + 10, 0, 100); m.mood = U.clamp(m.mood + 8, 0, 100); G.Artists.diary(m, `${fd.name} gửi xe cà phê tới tận nơi làm việc. Cảm động quá!`); } });
      effect = 'Thể lực +10, tâm trạng +8 cho cả đoàn.';
    } else if (p.key === 'billboard') {
      e.reputation = U.clamp(e.reputation + 2, 0, 100);
      const g = F.gain(e, e.fanCore * 0.12 + 50, 0.05);
      ms.forEach((m) => { m.mood = U.clamp(m.mood + 12, 0, 100); G.Artists.diary(m, `${bday && !F.isGroup(e) ? 'Sinh nhật' : 'Kỷ niệm'} năm nay có cả biển quảng cáo khổng lồ do ${fd.name} thuê!`); });
      effect = `Danh tiếng +2, thêm ${g.toLocaleString('vi-VN')} fan thường.`;
    } else if (p.key === 'streaming') {
      fd.loyalty = U.clamp(fd.loyalty + 3, 0, 100);
      const rev = Math.round(e.fanCore * 220);
      G.addIncome(rev, `Lượt nghe tăng đột biến – ${n}`);
      effect = `Doanh thu lượt nghe +${U.moneyShort(rev)}.`;
    } else if (p.key === 'charity') {
      e.reputation = U.clamp(e.reputation + 1, 0, 100);
      F.add(e, 0, 0, -Math.round(e.anti * 0.1));
      effect = 'Danh tiếng +1, antifan giảm.';
    } else {
      ms.forEach((m) => { m.mood = U.clamp(m.mood + 5, 0, 100); });
      effect = 'Tâm trạng +5.';
    }
    G.Social.news({ title: `${fd.name} tổ chức "${p.name.toLowerCase()}" cho ${n}`, body: `Dự án ủng hộ do fandom tự góp tiền thực hiện. ${effect}`, heat: 30 + Math.min(35, e.fanCore / 300) + (p.key === 'billboard' ? 15 : 0), tag: 'Fandom', ref: F.ref(e) });
    G.state.eventQueue.push({ type: 'support', ref: F.ref(e), name: p.name, effect });
  };

  /* Sức mạnh fandom (0–100) để hiển thị */
  F.power = (e) => (e.fandom ? Math.round(U.clamp(Math.log10(e.fanCore + 10) * 18 * (0.4 + e.fandom.loyalty / 100), 0, 100)) : 0);

  F.fmt = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1).replace('.0', '').replace('.', ',') + ' tr' : n >= 1e4 ? (n / 1e3).toFixed(1).replace('.0', '').replace('.', ',') + 'k' : Math.round(n).toLocaleString('vi-VN'));
})();
