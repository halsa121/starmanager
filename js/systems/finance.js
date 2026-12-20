/* Ngân hàng: vay (1,2%/tháng), trả nợ, gửi tiết kiệm (0,5%/tháng), rút */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;

  const B = (G.Bank = {});

  B.log = function (label, amount) {
    const s = G.state;
    s.bank.history.unshift({ day: s.day, minute: s.minute, label, amount });
    if (s.bank.history.length > 60) s.bank.history.length = 60;
  };

  const bad = (msg) => ({ ok: false, msg });

  B.borrow = function (amt) {
    const s = G.state;
    amt = Math.round(amt);
    if (!(amt > 0)) return bad('Nhập số tiền muốn vay.');
    if (s.bank.loan + amt > D.LOAN_LIMIT) return bad(`Hạn mức vay tối đa ${U.money(D.LOAN_LIMIT)}. Còn vay được ${U.money(D.LOAN_LIMIT - s.bank.loan)}.`);
    s.bank.loan += amt;
    s.money += amt;
    B.log('Giải ngân khoản vay', amt);
    G.save();
    return { ok: true, msg: `Đã nhận ${U.money(amt)} tiền vay.` };
  };

  B.repay = function (amt) {
    const s = G.state;
    amt = Math.round(Math.min(amt, s.bank.loan));
    if (s.bank.loan <= 0) return bad('Bạn không có khoản nợ nào.');
    if (!(amt > 0)) return bad('Nhập số tiền muốn trả.');
    if (s.money < amt) return bad('Số dư không đủ để trả khoản này.');
    s.bank.loan -= amt;
    s.money -= amt;
    B.log('Trả nợ vay', -amt);
    G.save();
    return { ok: true, msg: `Đã trả ${U.money(amt)}. Dư nợ còn ${U.money(s.bank.loan)}.` };
  };

  B.deposit = function (amt) {
    const s = G.state;
    amt = Math.round(amt);
    if (!(amt > 0)) return bad('Nhập số tiền muốn gửi.');
    if (s.money < amt) return bad('Số dư không đủ.');
    s.money -= amt;
    s.bank.savings += amt;
    B.log('Gửi tiết kiệm', -amt);
    G.save();
    return { ok: true, msg: `Đã gửi ${U.money(amt)} vào sổ tiết kiệm.` };
  };

  B.withdraw = function (amt) {
    const s = G.state;
    amt = Math.round(Math.min(amt, s.bank.savings));
    if (s.bank.savings <= 0) return bad('Sổ tiết kiệm đang trống.');
    if (!(amt > 0)) return bad('Nhập số tiền muốn rút.');
    s.bank.savings -= amt;
    s.money += amt;
    B.log('Rút tiết kiệm', amt);
    G.save();
    return { ok: true, msg: `Đã rút ${U.money(amt)} về tài khoản.` };
  };
})();
