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
    if (D.SESSION_HOURS.includes(h)) {
      G.Company.resetTrainerUse();
      artists.forEach((a) => G.Artists.session(a, G.Schedule.todayActivity(a)));
      // Tập chung một phòng thì thân nhau hơn
      for (let i = 0; i < artists.length; i++) for (let j = i + 1; j < artists.length; j++) {
        const a = artists[i], b = artists[j];
        if (G.Artists.available(a) && G.Artists.available(b) && G.Schedule.todayActivity(a) && G.Schedule.todayActivity(a) === G.Schedule.todayActivity(b)) {
          G.Artists.addCloseness(a, b.id, 1);
        }
      }
    }
    if (h === 12) {
      const ok = artists.filter(G.Artists.available);
      for (let i = 0; i < ok.length; i++) for (let j = i + 1; j < ok.length; j++) G.Artists.addCloseness(ok[i], ok[j].id, 2);
    }
    if (h === 20) {
      const ok = artists.filter(G.Artists.available);
      if (ok.length >= 2 && U.chance(0.35)) {
        const [a, b] = U.pickN(ok, 2);
        const txt = U.pick(D.PAIR_EVENTS).replace('{a}', G.Artists.name(a)).replace('{b}', G.Artists.name(b));
        G.Artists.diary(a, txt); G.Artists.diary(b, txt);
        G.Artists.addCloseness(a, b.id, U.ri(4, 8));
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
    s.groups.forEach((g) => {
      G.Fans.daily(g);
      if (g.status === 'debuted') G.addIncome(G.Fans.revenue(g) * G.Works.share(g.members), `Doanh thu fan – nhóm ${g.name}`);
      if (g.fandom) G.Fans.fandomDaily(g);
      if (!g.fandom && G.Fans.canFandom(g) && !s.seen['fd_' + g.id]) { s.seen['fd_' + g.id] = true; s.eventQueue.push({ type: 'fandomReady', ref: { type: 'group', id: g.id } }); }
    });
    G.Company.dormNight();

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
    s.artists.forEach((a) => G.Artists.morning(a));
    G.Company.refreshPool();
    G.Works.morning();
    G.Company.managerMorning();
    // Báo sáng: luôn hiện đầu tiên lúc 07:00
    if (s.lastPressDay !== s.day) { s.lastPressDay = s.day; s.eventQueue.unshift({ type: 'press' }); }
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

  T.setSpeed = function (v) {
    G.state.speed = v;
    G.autosave();
  };
})();
