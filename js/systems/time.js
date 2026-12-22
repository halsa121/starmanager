/* Đồng hồ trong game: 07:00 → 22:00, tổng kết cuối ngày, chi phí cuối tháng */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;

  const T = (G.Time = { acc: 0, last: 0, running: false });

  T.isHalted = () => !G.state || G.state.dayEnded || G.state.speed === 0 || (G.UI && G.UI.isBlocked());

  T.start = function () {
    if (T.running) return;
    T.running = true;
    T.last = performance.now();
    const loop = (now) => {
      const dt = Math.min(1000, now - T.last);
      T.last = now;
      if (!T.isHalted()) {
        T.acc += dt * G.state.speed;
        let guard = 0;
        while (T.acc >= D.MS_PER_MINUTE && !G.state.dayEnded && guard++ < 120) {
          T.acc -= D.MS_PER_MINUTE;
          T.tickMinute();
        }
      } else {
        T.acc = 0;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  };

  T.tickMinute = function (silent) {
    const s = G.state;
    s.minute++;
    if (s.minute % 60 === 0) T.onHour(s.minute / 60, silent);
    if (s.minute >= D.DAY_END) {
      T.endDay();
      return;
    }
    if (!silent && G.Office) G.Office.updateClock();
  };

  T.onHour = function (h, silent) {
    const s = G.state;
    const artists = s.artists;
    // Hết một buổi (08–10, 10–12, 14–16, 16–18) hoặc hết buổi tối (19–22): tính kết quả của buổi đó
    const slot = D.SLOTS.findIndex((x) => x.to === h);
    if (slot >= 0) {
      G.Company.resetTrainerUse();
      G.Schedule.force = slot;
      const doing = new Map();
      artists.slice().forEach((a) => { const x = G.Schedule.at(a.id, s.day, slot); doing.set(a.id, x ? x.activity : null); G.Artists.session(a, x ? x.activity : null, x, slot); });
      G.Schedule.force = null;
      // Tập chung một phòng thì thân nhau hơn
      for (let i = 0; i < artists.length; i++) for (let j = i + 1; j < artists.length; j++) {
        const a = artists[i], b = artists[j];
        const act = doing.get(a.id);
        if (act && act === doing.get(b.id) && !D.ACTIVITIES[act].lock && G.Artists.available(a) && G.Artists.available(b)) {
          G.Artists.dailyBond(a, b, D.DAILY_BOND.train);
        }
      }
    }
    if (h === D.LUNCH[0] + 1) { // giờ ăn trưa: ai cũng có cơm, lấy lại chút sức
      const ok = artists.filter(G.Artists.available);
      ok.forEach((a) => { a.stats.stamina = U.clamp(a.stats.stamina + D.LUNCH_STAMINA, 0, 100); });
      for (let i = 0; i < ok.length; i++) for (let j = i + 1; j < ok.length; j++) G.Artists.dailyBond(ok[i], ok[j], D.DAILY_BOND.lunch);
    }
    if (h === 20) {
      const ok = artists.filter(G.Artists.available);
      if (ok.length >= 2 && U.chance(0.35)) {
        const [a, b] = U.pickN(ok, 2);
        const txt = U.pick(D.PAIR_EVENTS).replace(/\{a\}/g, () => G.Artists.name(a)).replace(/\{b\}/g, () => G.Artists.name(b));
        G.Artists.diary(a, txt); G.Artists.diary(b, txt);
        G.Artists.dailyBond(a, b, U.ri(...D.DAILY_BOND.event));
      }
    }
    if (!silent && G.Office) G.Office.refresh();
    G.autosave();
  };

  T.endDay = function () {
    const s = G.state;
    if (s.dayEnded) return;
    s.minute = D.DAY_END;
    s.dayEnded = true;
    s.artists.forEach((a) => G.Artists.evening(a));
    G.Works.evening();
    G.Facility.tally();
    s.groups.forEach((g) => {
      G.Fans.daily(g);
      if (g.fandom) G.Fans.fandomDaily(g);
      if (!g.fandom && G.Fans.canFandom(g) && !s.seen['fd_' + g.id]) { s.seen['fd_' + g.id] = true; s.eventQueue.push({ type: 'fandomReady', ref: { type: 'group', id: g.id } }); }
    });
    G.Company.dormNight();
    if (G.Rivals) G.Rivals.daily();
    if (G.Drama) G.Drama.evening();
    if (G.V4) G.V4.evening();

    // Cuối tháng: thuê văn phòng, lương, trợ cấp, lãi
    const lastDayOfMonth = U.monthOf(s.day + 1) !== U.monthOf(s.day);
    const monthly = [];
    if (lastDayOfMonth) {
      const office = G.office();
      const dorm = G.Company.dorm();
      const items = [
        [G.Company.owns(office.level) ? `${office.name} (đã sở hữu, không mất tiền thuê)` : 'Tiền thuê ' + office.name.toLowerCase(), G.Company.rent()],
        [`Lương nhân viên (${s.staff.length} người)`, s.staff.reduce((t, x) => t + (x.salary || 0), 0)],
        [`Trợ cấp sinh hoạt (${s.artists.length} người)`, s.artists.length * D.ALLOWANCE],
        [`Vận hành ${dorm.name.toLowerCase()}`, dorm.upkeep],
      ];
      if (s.bank.loan > 0) items.push(['Lãi vay ngân hàng (1,2%)', Math.round(s.bank.loan * D.LOAN_RATE)]);
      items.forEach(([label, amt]) => {
        if (!amt) return;
        G.spend(amt, label);
        monthly.push({ label, amount: amt });
      });
      if (G.Rivals) G.Rivals.monthly();
      if (G.Drama) G.Drama.monthly();
      if (G.V4) G.V4.monthly();
      if (s.bank.savings > 0) {
        const interest = Math.round(s.bank.savings * D.SAVING_RATE);
        s.bank.savings += interest;
        s.ledger.income.push({ label: 'Lãi tiết kiệm (0,5%) – cộng vào sổ', amount: interest, noCash: true });
        G.Bank.log(`Lãi tiết kiệm tháng`, interest);
      }
    }

    const income = s.ledger.income.slice();
    const expense = s.ledger.expense.slice();
    s.lastSummary = {
      day: s.day,
      income,
      expense,
      totalIncome: income.reduce((t, x) => t + x.amount, 0),
      totalExpense: expense.reduce((t, x) => t + x.amount, 0),
      balance: s.money,
      monthly,
    };
    G.save();
    if (T.monthSkip) return; // đang tua cả tháng: không mở bảng tổng kết từng ngày
    if (G.Office) G.Office.refresh();
    if (G.UI) G.UI.showSummary();
  };

  T.startNewDay = function () {
    const s = G.state;
    s.day++;
    s.minute = D.DAY_START;
    s.dayEnded = false;
    s.lastSummary = null;
    s.ledger = { income: [], expense: [] };
    s.warnedToday = {};
    G.Schedule.prune();
    s.artists.slice().forEach((a) => G.Artists.morning(a));
    G.Schedule.morning();
    G.Company.refreshPool();
    G.Works.morning();
    G.Company.managerMorning();
    G.Facility.tally();
    if (G.Drama) G.Drama.morning();
    if (G.V4) G.V4.morning();
    // Báo tháng: phát hành sáng ngày 1 mỗi tháng, tổng hợp tin nóng của tháng trước
    if (s.lastPressDay !== s.day && G.Social.isIssueDay(s.day)) { s.lastPressDay = s.day; s.eventQueue.unshift({ type: 'press' }); }
    T.acc = 0;
    G.save();
    if (G.Office) G.Office.refresh();
    if (G.UI) G.UI.flushEvents();
  };

  /* Tua nhanh tới 22:00 */
  T.skipDay = function () {
    const s = G.state;
    if (s.dayEnded) { G.UI.showSummary(); return; }
    let guard = 0;
    T.skipping = true;
    try {
      while (!s.dayEnded && guard++ < 2000) T.tickMinute(true);
    } finally {
      T.skipping = false;
    }
  };

  /* Qua buổi: tua hết buổi đang diễn ra, dừng ở đầu buổi kế tiếp (10:00, 14:00, 16:00, 19:00); hết buổi tối thì tổng kết ngày */
  T.nextStop = (minute) => D.SLOTS.slice(1).map((x) => x.from * 60).find((m) => m > minute) || D.DAY_END;
  T.skipSlot = function () {
    const s = G.state;
    if (s.dayEnded) { G.UI.showSummary(); return; }
    if (G.UI.isBlocked()) return;
    const stop = T.nextStop(s.minute);
    T.skipping = true;
    try {
      while (!s.dayEnded && s.minute < stop) T.tickMinute(true);
    } finally {
      T.skipping = false;
    }
    T.acc = 0;
    if (s.dayEnded) return; // bảng tổng kết đã mở
    G.Office.refresh();
    G.Office.updateClock();
    G.UI.flushEvents(); // chuyện xảy ra trong buổi vừa qua
  };

  /* Qua tháng: tua 30 ngày, tự dừng khi có sự kiện quan trọng */
  const CRITICAL = ['hospital', 'contractNotice', 'contractEnd', 'scandal', 'terminate', 'quitRequest', 'dating', 'traineeEval', 'weight', 'castingOffer', 'schedReminder', 'cineTourInvite', 'marriage', 'verdict', 'awardShow', 'awardNoms'];
  T.isCritical = function (ev) {
    if (ev.critical || CRITICAL.includes(ev.type)) return true;
    if (ev.type === 'invite') { const p = G.Works.partner(ev.partnerId); return !!(p && p.tier >= 3); }
    return false;
  };
  T.skipMonth = function () {
    const s = G.state;
    if (G.UI.isBlocked()) return null;
    const report = { from: s.day, money: s.money, income: 0, expense: 0, days: 0, done: [], declined: [], stopped: null, news: [] };
    T.skipping = true;
    T.monthSkip = true;
    // Sự kiện còn tồn trong hàng đợi thì xử lý trước
    try {
      for (let i = 0; i < 30; i++) {
        if (s.dayEnded) T.startNewDay();
        let guard = 0;
        while (!s.dayEnded && guard++ < 2000) T.tickMinute(true);
        report.income += s.lastSummary ? s.lastSummary.totalIncome : 0;
        report.expense += s.lastSummary ? s.lastSummary.totalExpense : 0;
        report.days++;
        T.startNewDay();
        // Gom sự kiện: báo sáng bỏ qua, kết quả công việc ghi vào báo cáo, lời mời nhỏ tự từ chối
        const keep = [];
        s.eventQueue.forEach((ev) => {
          if (ev.type === 'press' || ev.type === 'roommate' || ev.type === 'randomEv') return;
          if (ev.type === 'criticism') { const a = G.Artists.byId(ev.artistId); if (a) report.done.push({ title: `📢 Fan ${G.Artists.name(a)} chỉ trích công ty`, lines: [G.D.CRITIC_REASON[ev.kind] || 'Fan không hài lòng.'] }); return; }
          if (ev.type === 'workDone') { const w = G.Works.byId(ev.workId); report.done.push({ title: [ev.title, w && w.title].filter(Boolean).join(': ') || 'Công việc', lines: ev.lines }); return; }
          if (ev.type === 'note') { report.done.push({ title: ev.title, lines: ev.lines }); return; }
          if (ev.type === 'famDone') { const e = G.Family6.byId(ev.id); if (e) report.done.push({ title: G.D.FAM[e.type].icon + ' ' + e.title, lines: e.lines }); return; }
          if (ev.type === 'globalReady') { report.done.push({ title: '🌐 Đoàn tuyển sinh đã về', lines: ['Danh sách trúng tuyển nằm trong app Tuyển dụng.'] }); return; }
          if (ev.type === 'survivalRank') { report.done.push({ title: `⚔️ Tuần ${ev.week} · ${ev.round}`, lines: ev.rows.map((r) => `${r.name}: hạng ${r.rank}/${ev.field}${r.out ? ' · dừng chân' : ''}`) }); return; }
          if (ev.type === 'support') { report.done.push({ title: '💝 ' + ev.name, lines: [ev.effect] }); return; }
          if (ev.type === 'invite' && !T.isCritical(ev)) { G.Works.declineInvite(ev); const p = G.Works.partner(ev.partnerId); report.declined.push(p ? p.name : 'Đối tác'); return; }
          keep.push(ev);
        });
        s.eventQueue = keep;
        const crit = keep.find((ev) => T.isCritical(ev));
        if (crit) { report.stopped = crit.type; break; }
      }
    } finally {
      T.skipping = false;
      T.monthSkip = false;
    }
    report.to = s.day;
    report.news = s.news.filter((n) => n.day > report.from).sort((a, b) => b.heat - a.heat).slice(0, 5);
    s.lastPressDay = s.day; // không bật báo sáng ngay sau khi tua
    G.save();
    if (G.Office) G.Office.refresh();
    return report;
  };

  T.setSpeed = function (v) {
    G.state.speed = v;
    G.autosave();
  };
})();
