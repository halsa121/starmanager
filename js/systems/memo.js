/* Trí nhớ sự kiện của nghệ sĩ/nhóm: ghi lại việc vừa xảy ra để các hành động sau là hệ quả của nó.
   – Bình luận bài đăng nhắc lại sự kiện gần đây (chúc mừng, hỏi chuyện vắng mặt…)
   – Bài đăng có thể kể tiếp (hậu trường việc vừa làm, cảm ơn sau sản phẩm, xin lỗi sau khi vắng mặt)
   – Nhãn hàng dè dặt hơn với nghệ sĩ vừa bỏ lịch, ưu ái người đã hợp tác tốt
   Mỗi mục: { t: loại, day, ...dữ liệu, echo: số lần đã được nhắc, done: đã xử lý (xin lỗi rồi) } */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;

  const Mm = (G.Memo = {});
  const KEEP = 14;
  const BAD = ['absent', 'fired', 'scandal', 'flop'];

  Mm.add = function (e, t, data = {}) {
    if (!e) return null;
    e.memo = e.memo || [];
    const m = Object.assign({ t, day: G.state.day, echo: 0 }, data);
    e.memo.unshift(m);
    if (e.memo.length > KEEP) e.memo.length = KEEP;
    return m;
  };
  /* Các sự kiện trong `days` ngày gần nhất (lọc theo loại nếu có) */
  Mm.recent = function (e, days, types) {
    if (!e || !e.memo) return [];
    const s = G.state;
    const ts = types ? [].concat(types) : null;
    return e.memo.filter((m) => s.day - m.day <= days && (!ts || ts.includes(m.t)));
  };
  Mm.last = (e, days, types) => Mm.recent(e, days, types)[0] || null;
  Mm.isBad = (m) => BAD.includes(m.t);
  /* Chuyện không hay chưa được xin lỗi */
  Mm.unapologized = (e) => Mm.recent(e, 30, BAD).find((m) => !m.done) || null;

  /* Một bình luận nhắc lại sự kiện gần đây (mỗi sự kiện được nhắc tối đa 3 lần) */
  Mm.echo = function (e, types) {
    const cands = Mm.recent(e, 21, types).filter((m) => (m.echo || 0) < 3 && !m.done && D.ECHO_CMT[m.t]);
    if (!cands.length) return null;
    const m = cands[0];
    const pool = D.ECHO_CMT[m.t];
    const i = U.pick(Object.keys(pool));
    m.echo = (m.echo || 0) + 1;
    return { m, i, t: U.pick(pool[i]) };
  };
  /* Điền dữ liệu của sự kiện vào câu */
  Mm.vars = (m) => (m ? { title: m.title || '', partner: m.partner || '', deal: m.deal || '', what: m.what || 'lịch trình', city: m.city || '' } : {});
})();
