/* V6 – Khui cặp đôi đầu năm: sáng 01/01 báo tung một cặp bí mật (7–10 tim).
   s.couples = [{ a, b, day, state: 'rumor' | 'open' | 'deny' }] : các cặp đã từng lên báo */
(function () {
  const G = window.G, U = G.U, D = G.D;
  const A = () => G.Artists, F = () => G.Fans, Dr = () => G.Drama;
  const fill = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => o[k] ?? m);
  const pub = (a) => (a.rival ? G.Rivals.isPublic(a) : a.status === 'debuted' || a.publicized);
  const Cp = (G.Couple = {});
  Cp.list = () => (G.state.couples = G.state.couples || []);
  Cp.rec = (a, b) => Cp.list().find((c) => (c.a === a.id && c.b === b.id) || (c.a === b.id && c.b === a.id)) || null;
  /* Đã công khai: công ty xác nhận, hoặc từng bị lộ tin hẹn hò với chính người này */
  Cp.known = function (a, b) {
    const r = Cp.rec(a, b);
    if (r && r.state === 'open') return true;
    return G.state.scandals.some((x) => x.type === 'dating' && ((x.ref.id === a.id && x.otherId === b.id) || (x.ref.id === b.id && x.otherId === a.id)));
  };
  /* Người đang nghỉ dài hạn vẫn có thể bị chụp; người dưới 18, người nhà, vợ chồng (cũ) thì không bao giờ */
  Cp.eligible = function (a, b) {
    if (!a || !b || a === b || a.outside || b.outside || !pub(a) || !pub(b)) return false;
    if (A().age(a) < 18 || A().age(b) < 18 || G.Family.tag(a, b)) return false;
    const bond = Dr().bond(a, b);
    if (bond === 'married' || bond === 'dislike' || !A().canLove(a, b)) return false;
    if ((a.closeness[b.id] || 0) < D.HEART_CRUSH) return false; // từ 7 tim
    const r = Cp.rec(a, b);
    if (r && r.state === 'open') return false;
    return !Cp.known(a, b);
  };
  Cp.pairs = function () {
    const s = G.state, out = [], seen = new Set();
    s.artists.concat(s.rivalArtists || []).forEach((a) => Object.keys(a.closeness || {}).forEach((id) => {
      if (id === 'ceo') return;
      const key = [a.id, id].sort().join('|');
      if (seen.has(key)) return;
      seen.add(key);
      const b = Dr().any(id);
      if (Cp.eligible(a, b)) out.push([a, b]);
    }));
    return out;
  };
  /* Giữa tháng 12, đôi khi hai nghệ sĩ của hai công ty khác lặng lẽ yêu nhau: để có năm báo khui người ngoài */
  Cp.seed = function () {
    const s = G.state;
    const pool = (s.rivalArtists || []).filter((r) => pub(r) && A().age(r) >= 20 && r.fans > 3000 && !Dr().partnerOf(r));
    if (pool.length < 2 || !U.chance(0.45)) return;
    const a = U.pick(pool), b = U.pick(pool.filter((x) => x.gender !== a.gender && x.agencyId !== a.agencyId && !G.Family.tag(a, x)));
    if (!b) return;
    a.closeness[b.id] = U.ri(820, 960); b.closeness[a.id] = a.closeness[b.id];
    Dr().setBond(a, b, 'dating');
  };
  /* Sáng 01/01 */
  Cp.reveal = function (force) {
    const s = G.state, t = U.dateParts(s.day);
    if (!force && (t.d !== 1 || t.m !== 1)) return null;
    if (s.coupleYear === t.y) return null; // mỗi năm một lần, tải lại trang cũng không lặp
    s.coupleYear = t.y;
    const list = Cp.pairs(), acc = U.pick(['hongbien', 'demkhuya']);
    if (!list.length) {
      if (s.artists.concat(s.rivalArtists || []).filter(pub).length >= 3) G.Media.post(acc, U.pick(D.COUPLE_NONE), null, { force: true, pool: 'blind' });
      return null;
    }
    // Đang yêu bí mật thì dễ bị chụp hơn hẳn; càng nổi tiếng càng đáng khui
    const w = ([a, b]) => (Dr().bond(a, b) === 'dating' ? 5 : (a.closeness[b.id] || 0) >= D.HEART_DATING ? 3 : 1) * (1 + Math.min(3, ((a.fans || 0) + (b.fans || 0)) / 60000));
    let r = Math.random() * list.reduce((q, p) => q + w(p), 0);
    let [a, b] = list.find((p) => (r -= w(p)) < 0) || list[0];
    if (a.rival && !b.rival) [a, b] = [b, a];
    const o = { a: A().name(a), b: A().name(b), company: s.ceo.companyName };
    const [title, body] = U.pick(D.COUPLE_NEWS).map((x) => fill(x, o));
    const rec = Cp.rec(a, b);
    if (rec) Object.assign(rec, { day: s.day, state: 'rumor' }); else Cp.list().push({ a: a.id, b: b.id, day: s.day, state: 'rumor' });
    G.Social.news({ title, body, heat: 98, tag: 'Tin đồn', ref: a.rival ? { type: 'rival', id: a.id } : F().ref(a), force: true });
    G.Media.post(acc, fill(D.COUPLE_POST, o), a, { force: true, k: 3, pool: 'blind' });
    const mine = [a, b].filter((x) => !x.rival);
    if (!mine.length) { Cp.rec(a, b).state = 'open'; return { a, b, mine }; }
    mine.forEach((x) => { G.Stress.add(x, 10, 95); A().diary(x, `Sáng mùng một mở điện thoại, thấy tên mình với ${A().name(x === a ? b : a)} ở khắp nơi.`); });
    s.eventQueue.unshift({ type: 'newyearCouple', artistId: mine[0].id, otherId: (mine[0] === a ? b : a).id, title, critical: true });
    return { a, b, mine };
  };
  /* Nghệ sĩ muốn công khai hay giữ kín: tính cách, MBTI và số tim với người kia */
  Cp.wish = function (a, b) {
    const has = (...k) => a.personality.some((p) => k.includes(p));
    const h = A().hearts(a.closeness[b.id] || 0), idol = a.career !== 'actor' && A().age(a) < 26;
    let v = (h - 8) * 1.2 + (Dr().bond(a, b) === 'dating' ? 1 : -0.8) - (idol ? 0.8 : 0);
    v += (a.mbti[0] === 'E' ? 0.6 : -0.6) + (a.mbti[2] === 'F' ? 0.5 : -0.1) + (a.mbti[3] === 'J' ? 0.2 : -0.2);
    v += (has('Thẳng thắn', 'Tình cảm', 'Hoạt bát') ? 0.9 : 0) - (has('Nhút nhát', 'Trầm tính', 'Cầu toàn', 'Tham vọng', 'Điềm đạm') ? 0.9 : 0);
    const open = v >= 0;
    // Câu trả lời theo nét rõ nhất của MBTI: người thiên lý trí nói lý, người thiên cảm xúc nói tình
    const strong = (a.id.charCodeAt(a.id.length - 1) % 2) ? a.mbti[2] : a.mbti[0];
    return { open, text: fill(D.COUPLE_TALK[open ? 'open' : 'hide'][strong], { other: A().name(b) }) };
  };
  /* key: confirm | deny · wish: ý của nghệ sĩ nếu Chủ tịch đã hỏi */
  Cp.decide = function (a, b, key, wish) {
    const s = G.state, rec = Cp.rec(a, b) || (Cp.list().push({ a: a.id, b: b.id, day: s.day }), Cp.rec(a, b));
    const mine = [a, b].filter((x) => !x.rival), lines = [];
    const o = { a: A().name(a), b: A().name(b), company: s.ceo.companyName };
    const [title, body] = D.COUPLE_RESULT[key].map((x) => fill(x, o));
    G.Social.news({ title, body, heat: 86, tag: 'Tin nóng', ref: F().ref(a), force: true });
    if (key === 'confirm') {
      rec.state = 'open'; rec.day = s.day;
      if (Dr().bond(a, b) !== 'dating') Dr().setBond(a, b, 'dating');
      mine.forEach((x) => {
        const loyal = F().loyalty(x), idol = x.career !== 'actor';
        const gone = Math.round((x.fanCasual || 0) * (idol ? U.rf(0.05, 0.09) : U.rf(0.01, 0.03))), core = loyal < 50 ? Math.round((x.fanCore || 0) * 0.03) : 0;
        F().add(x, -gone, -core, Math.round(gone * 0.1));
        if (x.fandom) x.fandom.loyalty = U.clamp(x.fandom.loyalty + (loyal >= 60 ? 1 : -3), 5, 100);
        x.reputation = U.clamp(x.reputation + 1, 0, 100);
        G.Stress.add(x, -6); x.mood = U.clamp(x.mood + 8, 0, 100);
        A().diary(x, `Công ty nói thật thay cho mình. Từ nay đi ăn với ${A().name(x === a ? b : a)} không cần đội mũ sụp nữa.`);
        lines.push(`💬 ${A().name(x)}: ${(gone + core).toLocaleString('vi-VN')} fan rời đi, phần lớn fan lâu năm chúc mừng.`);
      });
      lines.push('📰 Báo hết chuyện để đoán, tin lắng xuống rất nhanh.', '💞 Hai bạn từ nay công khai hẹn hò.');
    } else {
      rec.state = 'deny'; rec.day = s.day; rec.until = s.day + 150;
      mine.forEach((x) => {
        const gone = Math.round((x.fanCasual || 0) * 0.01);
        F().add(x, -gone, 0, 0);
        A().addCloseness(x, 'ceo', wish && !wish.open ? 0 : -14); x.mood = U.clamp(x.mood - (wish && !wish.open ? 2 : 9), 0, 100);
        A().diary(x, `"Chỉ là đồng nghiệp". Đọc bốn chữ đó về ${A().name(x === a ? b : a)} mà nghẹn.`);
      });
      if (!(wish && !wish.open)) { a.closeness[b.id] = Math.max(0, (a.closeness[b.id] || 0) - 40); b.closeness[a.id] = a.closeness[b.id]; }
      lines.push('🙅 Đa số fan tạm tin, gần như không ai rời đi.', '📸 Phóng viên vẫn bám theo: lỡ có thêm ảnh thì phản ứng sẽ dữ dội hơn nhiều.');
    }
    if (wish) {
      if (wish.open === (key === 'confirm')) { A().addCloseness(a, 'ceo', 45); G.Stress.add(a, -16); a.mood = U.clamp(a.mood + 10, 0, 100); A().diary(a, 'Chủ tịch hỏi mình muốn gì trước, rồi làm đúng như vậy.'); lines.push(`💗 ${A().name(a)} rất cảm kích vì được lắng nghe. Áp lực giảm mạnh.`); }
      else { A().addCloseness(a, 'ceo', -30); G.Stress.add(a, 10, 98); a.mood = U.clamp(a.mood - 10, 0, 100); A().diary(a, 'Hỏi ý mình rồi làm ngược lại. Thà đừng hỏi.'); lines.push(`💔 ${A().name(a)} buồn vì đã nói ra mà không được nghe.`); }
    }
    G.autosave();
    return lines;
  };
  /* Phủ nhận rồi mà lộ thêm ảnh */
  Cp.daily = function () {
    const s = G.state;
    const t = U.dateParts(s.day);
    if (t.d === 15 && t.m === 12) Cp.seed();
    Cp.list().filter((c) => c.state === 'deny' && c.until > s.day).forEach((c) => {
      const a = Dr().any(c.a), b = Dr().any(c.b);
      if (!a || !b || Dr().bond(a, b) === 'married') { c.until = 0; return; }
      if ((a.closeness[b.id] || 0) < D.HEART_CRUSH || !U.chance(0.0035)) return;
      Cp.leak(a.rival ? b : a, a.rival ? a : b, c);
    });
  };
  Cp.leak = function (a, b, c) {
    const s = G.state;
    c.state = 'open'; c.until = 0;
    const [title, body] = D.COUPLE_RESULT.leak.map((x) => fill(x, { a: A().name(a), b: A().name(b) }));
    G.Social.news({ title, body, heat: 95, tag: 'Scandal', ref: F().ref(a), force: true });
    [a, b].filter((x) => !x.rival).forEach((x) => { F().add(x, -Math.round((x.fanCasual || 0) * 0.1), -Math.round((x.fanCore || 0) * 0.03), Math.round((x.fanCasual || 0) * 0.02)); });
    s.prestige = U.clamp((s.prestige ?? 50) - 5, 0, 100);
    return Dr().scandal(a, 'dating', { other: A().name(b), otherId: b.id, sev: 2, truth: true });
  };

  G.V5.mornings.push(() => Cp.reveal());
  G.V5.evenings.push(Cp.daily);
})();
