/* Trạng thái game + lưu/tải LocalStorage */
(function () {
  const G = (window.G = window.G || {});
  const D = G.D;
  const SAVE_KEY = 'uomMamNgoiSao.save.v1';

  G.state = null;

  G.newState = function (ceo, artists) {
    const s = {
      version: 1,
      createdAt: Date.now(),
      ceo: { lastName: ceo.lastName.trim(), firstName: ceo.firstName.trim(), companyName: ceo.companyName.trim() },
      money: D.START_MONEY,
      day: 0,
      minute: D.DAY_START,
      speed: 1,
      officeLevel: 1,
      staff: [], // V1 chưa tuyển nhân viên; giữ chỗ cho lương nhân viên
      artists: [],
      schedules: [],
      bank: { loan: 0, savings: 0, account: String(Math.floor(1e9 + Math.random() * 9e9)), history: [] },
      ledger: { income: [], expense: [] },
      dayEnded: false,
      lastSummary: null,
      currentRoom: 'ceo',
      eventQueue: [],
      contractNo: 0,
      warnedToday: {},
    };
    artists.forEach((a) => G.Artists.recruit(a, s));
    return s;
  };

  G.office = () => D.OFFICES.find((o) => o.level === G.state.officeLevel) || D.OFFICES[0];
  G.ceoFullName = () => `${G.state.ceo.lastName} ${G.state.ceo.firstName}`.trim();
  G.ceoFirst = () => G.state.ceo.firstName;

  G.save = function () {
    if (!G.state) return false;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(G.state));
      return true;
    } catch (e) {
      console.warn('Không lưu được tiến trình', e);
      return false;
    }
  };

  G.load = function () {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s || s.version !== 1 || !s.ceo) return null;
      // Bổ sung trường còn thiếu cho bản lưu cũ
      s.eventQueue = s.eventQueue || [];
      s.warnedToday = s.warnedToday || {};
      s.ledger = s.ledger || { income: [], expense: [] };
      s.bank.history = s.bank.history || [];
      // Kính râm đã bỏ khỏi tạo hình
      (s.artists || []).forEach((a) => { if (a.appearance && a.appearance.accessory === 'glasses') a.appearance.accessory = 'none'; });
      return s;
    } catch (e) {
      console.warn('Bản lưu bị lỗi', e);
      return null;
    }
  };

  G.hasSave = () => { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } };
  G.clearSave = () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* không có bộ nhớ */ } };

  G.autosave = G.U.debounce(() => G.save(), 400);
  window.addEventListener('beforeunload', () => G.save());
  document.addEventListener('visibilitychange', () => { if (document.hidden) G.save(); });

  /* ---- Tiền ---- */
  G.addIncome = function (amount, label) {
    amount = Math.round(amount);
    if (amount <= 0) return;
    G.state.money += amount;
    G.state.ledger.income.push({ label, amount });
  };
  /* merge = true: cộng dồn vào dòng chi cùng tên trong ngày (vd. phí đào tạo từng buổi) */
  G.spend = function (amount, label, merge) {
    amount = Math.round(amount);
    G.state.money -= amount;
    const list = G.state.ledger.expense;
    const row = merge && list.find((x) => x.label === label && x.merged);
    if (row) { row.amount += amount; row.count = (row.count || 1) + 1; }
    else list.push(merge ? { label, amount, merged: true, count: 1 } : { label, amount });
  };
  G.canAfford = (amount) => G.state.money >= amount;
})();
