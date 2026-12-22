/* V6: người yêu ngoài ngành (s.outsiders) và các vụ vi phạm pháp luật có kết luận (sc.probe, sc.verdict) */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;
  const A = () => G.Artists, F = () => G.Fans, Dr = () => G.Drama;
  const fill = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m);

  /* ======================= NGƯỜI NGOÀI NGÀNH =======================
     Dùng chung cấu trúc với nghệ sĩ công ty khác (rival: true) để mọi chỗ hiểu "không phải người của mình",
     thêm outside: true và job. Không nằm trong s.rivalArtists nên không ra nhạc, không dự giải. */
  const Ou = (G.Outsiders = {});
  Ou.list = () => (G.state.outsiders = G.state.outsiders || []);
  Ou.byId = (id) => Ou.list().find((x) => x.id === id) || null;
  Ou.make = function (a) {
    const s = G.state;
    const o = A().generate(s.day, { vnOnly: a.nationality === 'Việt Nam' });
    for (let i = 0; i < 30 && o.gender === a.gender; i++) Object.assign(o, A().generate(s.day, { vnOnly: a.nationality === 'Việt Nam' }));
    o.dob.y = U.dateParts(s.day).y - Math.max(22, A().age(a) + U.ri(-3, 5));
    Object.assign(o, { rival: true, outside: true, status: 'outside', job: U.pick(D.OUTSIDE_JOBS), agencyId: null, languages: a.languages.slice(), closeness: {}, bonds: {}, family: {}, diary: [], fans: 0, fanCore: 0, fanCasual: 0, anti: 0, account: false, publicized: false });
    return o;
  };
  /* Cách báo chí gọi: giữ kín tên người ngoài ngành */
  Ou.alias = function (o, a) {
    if (!o) return null;
    if (!o.outside) return A().name(o);
    return a && Dr().bond(a, o) === 'married' ? 'người bạn đời ngoài ngành' : `một ${o.job} ngoài ngành`;
  };
  Ou.of = (a) => Ou.list().find((o) => a.closeness[o.id] !== undefined && !(a.family && a.family[o.id] === 'exspouse')) || null;
  Ou.drop = function (a, o) {
    Dr().setBond(a, o, null);
    delete a.closeness[o.id];
    if (a.meetWhy) delete a.meetWhy[o.id];
    G.state.outsiders = Ou.list().filter((x) => x !== o);
  };
  Ou.meet = function (a) {
    const o = Ou.make(a);
    Ou.list().push(o);
    a.closeness[o.id] = U.ri(180, 320); o.closeness[a.id] = a.closeness[o.id];
    G.Acq.set(a, o, U.pick(D.OUTSIDE_WHY));
    A().diary(a, fill(U.pick(D.OUTSIDE_DIARY.meet), { other: A().name(o), job: o.job }));
    return o;
  };
  Ou.daily = function () {
    const s = G.state;
    s.artists.forEach((a) => {
      const o = Ou.of(a);
      if (!o) {
        if (a.status === 'debuted' && !a.hospital && A().age(a) >= 20 && !Dr().partnerOf(a) && !(a.datingBan > s.day) && U.chance(D.OUTSIDE_MEET)) Ou.meet(a);
        return;
      }
      const bond = Dr().bond(a, o);
      if (bond === 'married' || (s.weddings || []).some((w) => !w.done && w.a === a.id)) return;
      // Đã có người yêu khác, hoặc duyên không tới thì thôi liên lạc
      const rivalLove = Dr().partnerOf(a) && Dr().partnerOf(a) !== o;
      if (rivalLove || U.chance(bond === 'dating' ? 0.0015 : 0.004)) {
        A().diary(a, fill(U.pick(D.OUTSIDE_DIARY.part), { other: A().name(o) }));
        if (bond) a.mood = U.clamp(a.mood - 10, 0, 100);
        Ou.drop(a, o);
        return;
      }
      if (U.chance(a.stress > 65 ? 0.2 : 0.4)) A().addCloseness(a, o.id, U.ri(5, 12));
    });
    // Không còn ai liên quan thì xóa khỏi bản lưu
    const known = [...s.artists, ...(s.rivalArtists || []), ...(s.exArtists || [])];
    s.outsiders = Ou.list().filter((o) => known.some((a) => a.closeness && a.closeness[o.id] !== undefined));
  };
  /* Tra người theo id: thêm người ngoài ngành */
  const rivalOf = G.Rivals.artist;
  G.Rivals.artist = (id) => rivalOf(id) || (G.state && G.state.outsiders ? Ou.byId(id) : null);
  G.Rivals.where = (o) => (o.outside ? `${o.job}, ngoài ngành` : (G.Rivals.of(o) || { name: 'Tự do' }).name);

  /* ======================= VỤ VIỆC CÓ KẾT LUẬN ======================= */
  const Ca = (G.Cases = {});
  Ca.open = (a) => G.state.scandals.find((x) => x.probe && !x.verdict && x.ref.id === a.id) || null;
  Ca.daily = function () {
    const s = G.state;
    s.scandals.filter((x) => x.probe && !x.verdict && s.day >= x.probe).forEach((sc) => {
      const a = A().byId(sc.ref.id);
      if (!a) { sc.verdict = 'gone'; return; }
      Ca.close(sc, a);
    });
  };
  Ca.close = function (sc, a) {
    const s = G.state, T = D.SCANDALS[sc.type];
    const o = { name: A().name(a), case: T.name.toLowerCase(), company: s.ceo.companyName };
    sc.verdict = sc.truth ? 'guilty' : 'clear';
    const [title, body] = U.pick(D.CASE_NEWS[sc.verdict]);
    G.Social.news({ title: fill(title, o), body: fill(body, o), heat: 88, tag: 'Scandal', ref: sc.ref, force: true });
    if (sc.truth) {
      sc.fine = Math.round(U.rf(...T.legal.fine) / 1e6) * 1e6;
      sc.ban = U.ri(...T.legal.ban);
      G.spend(sc.fine, `Nộp phạt – ${o.name}`);
      const lost = Math.round(a.fanCasual * 0.05), core = Math.round(a.fanCore * 0.03);
      F().add(a, -lost, -core, Math.round((lost + core) * 0.3));
      a.reputation = U.clamp(a.reputation - 6, 0, 100);
      a.mood = U.clamp(a.mood - 15, 0, 100);
      sc.lost = lost + core;
      A().diary(a, `Có kết luận rồi. Mình sai thật. Không biết phải nhìn mọi người thế nào nữa.`);
    } else {
      // Được minh oan: người đi rồi quay lại, danh tiếng hồi phục
      sc.resolved = true;
      sc.back = Math.round((sc.loss.casual + sc.loss.core) * 0.9);
      F().add(a, Math.round(sc.back * 0.8), Math.round(sc.back * 0.2), -Math.round(sc.loss.anti * 0.6));
      a.reputation = U.clamp(a.reputation + sc.loss.rep + 2, 0, 100);
      a.mood = U.clamp(a.mood + 20, 0, 100);
      A().diary(a, 'Được minh oan rồi! Mấy tuần qua dài như mấy năm. Cảm ơn những người vẫn tin mình.');
    }
    s.eventQueue.push({ type: 'verdict', artistId: a.id, scandalId: sc.id, critical: true });
  };
  /* Tạm ngừng hoạt động: dùng chung cơ chế với thời gian hồi phục (chặn lịch, rút khỏi việc đang làm) */
  Ca.suspend = function (a, days) {
    const s = G.state;
    a.recovery = { start: s.day, until: s.day + days, label: 'thời gian tạm ngừng hoạt động', ban: true };
    A().standDown(a, a.recovery.until);
  };
  Ca.decide = function (sc, a, key) {
    const s = G.state, name = A().name(a);
    sc.choice = key;
    const lines = [];
    if (key === 'stop') {
      sc.resolved = true;
      Ca.suspend(a, sc.ban);
      a.reputation = U.clamp(a.reputation + 3, 0, 100);
      F().add(a, 0, 0, -Math.round((a.anti || 0) * 0.1));
      G.Social.news({ title: `${name} tạm ngừng hoạt động để nhìn lại bản thân`, body: `${s.ceo.companyName} xin lỗi khán giả và hủy các lịch trình sắp tới.`, heat: 60, tag: 'Scandal', ref: sc.ref, force: true });
      lines.push(`🙏 ${name} ngừng hoạt động tới ${U.fmtDate(a.recovery.until)}.`, 'Dư luận dịu dần, danh tiếng +3.');
    } else if (key === 'keep') {
      const lost = Math.round(a.fanCasual * 0.08);
      F().add(a, -lost, -Math.round(a.fanCore * 0.04), Math.round(lost * 0.5));
      a.reputation = U.clamp(a.reputation - 8, 0, 100);
      s.prestige = U.clamp((s.prestige ?? 50) - 6, 0, 100);
      sc.resolved = false; sc.until = s.day + 60; // còn vướng tin xấu: đối tác lớn từ chối
      G.Social.news({ title: `${s.ceo.companyName} bị chỉ trích vì vẫn để ${name} hoạt động`, body: 'Nhiều khán giả kêu gọi ngừng ủng hộ các chương trình có mặt nghệ sĩ này.', heat: 80, tag: 'Scandal', ref: sc.ref, force: true });
      lines.push(`⚠️ Thêm ${lost.toLocaleString('vi-VN')} fan rời đi, danh tiếng −8.`, 'Uy tín công ty −6. Đối tác lớn từ chối hợp tác trong 60 ngày.');
    } else {
      sc.resolved = true;
      s.prestige = U.clamp((s.prestige ?? 50) + 3, 0, 100);
      Dr().release(a, 'terminate');
      lines.push(`📜 ${s.ceo.companyName} chấm dứt hợp đồng với ${name}.`, 'Khán giả đánh giá cao cách xử lý dứt khoát. Uy tín công ty +3.');
    }
    G.autosave();
    return lines;
  };

  /* Hệ quả ngay khi vụ việc nổ ra */
  Ca.after = function (sc, e) {
    const s = G.state, T = D.SCANDALS[sc.type];
    if (T.legal && !F().isGroup(e)) sc.probe = s.day + U.ri(...D.CASE_DAYS);
    const love = !F().isGroup(e) && Dr().partnerOf(e);
    if (love && ['affair', 'cheat', 'marriedlover'].includes(sc.type)) {
      // Bị phản bội thật thì rạn nứt nặng (dưới 2 tim là ly hôn), tin đồn sai cũng làm nhau buồn
      const d = sc.truth ? U.ri(450, 820) : U.ri(40, 120);
      e.closeness[love.id] = Math.max(0, (e.closeness[love.id] || 0) - d); love.closeness[e.id] = e.closeness[love.id];
      if (!love.rival) { love.mood = U.clamp(love.mood - (sc.truth ? 25 : 10), 0, 100); A().diary(love, sc.truth ? `Đọc tin về ${A().name(e)} mà chết lặng. Mình đã tin người ta tới vậy.` : `Báo viết linh tinh về ${A().name(e)}. Mình tin, nhưng vẫn thấy tủi.`); }
      if (sc.truth && Dr().bond(e, love) === 'dating') {
        Dr().setBond(e, love, null);
        A().diary(e, `${G.Outsiders.alias(love, e) && A().name(love)} nói lời chia tay. Mình không có gì để biện minh.`);
      }
    }
    if (sc.type === 'secretchild' && sc.truth) {
      e.kid = { gender: U.chance(0.5) ? 'bé gái' : 'bé trai', age: U.ri(1, Math.max(1, Math.min(8, A().age(e) - 20))), day: s.day };
      A().diary(e, `Chuyện con mình bị đưa lên báo. Mình không xấu hổ vì con, chỉ sợ con bị làm phiền.`);
    }
  };

  /* Nối vào vòng lặp ngày */
  const ev = G.V4.evening;
  G.V4.evening = function () { ev(); Ou.daily(); Ca.daily(); };
})();
