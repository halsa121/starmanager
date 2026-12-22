/* Các lễ trao giải: chu kỳ tổ chức, điều kiện vào vòng xét, điều kiện từng hạng mục, độ mạnh của đối thủ.
   Danh sách 6 lễ đầu tiên nằm trong v4Data.js; file này thêm 4 lễ mới và luật chung. */
(function () {
  const G = (window.G = window.G || {});
  const D = G.D;
  const members = (e) => (e.members ? e.members.map((id) => G.Artists.byId(id)).filter(Boolean) : [e]);
  const avg = (e, k) => { const ms = members(e); return ms.reduce((t, m) => t + m.stats[k], 0) / Math.max(1, ms.length); };
  const fan = (n) => ({ text: `Từ ${n >= 1e6 ? `${String(n / 1e6).replace('.', ',')} triệu` : n.toLocaleString('vi-VN')} fan`, ok: (e) => e.fans >= n });
  const rep = (n) => ({ text: `Danh tiếng từ ${n}`, ok: (e) => e.reputation >= n });
  const stat = (k, name, n) => ({ text: `${name} từ ${n}`, ok: (e) => avg(e, k) >= n });
  const CLEAN = { text: 'Không vướng scandal chưa giải quyết', ok: (e, x) => !x.scandal };

  D.AWARD_KIND = {
    music: { icon: '🎵', name: 'Âm nhạc' }, film: { icon: '🎬', name: 'Điện ảnh' }, rookie: { icon: '🌱', name: 'Tân binh' },
    tv: { icon: '📺', name: 'Truyền hình' }, world: { icon: '🌏', name: 'Quốc tế' }, era: { icon: '👑', name: 'Thành tựu' },
  };
  D.AWARD_RANK = ['', 'Phổ thông', 'Uy tín', 'Danh giá', 'Tầm quốc tế', 'Đỉnh cao'];

  /* ---------- 4 lễ mới, từ thường đến danh giá ---------- */
  D.AWARDS.push(
    {
      key: 'lotus', kind: 'rookie', name: 'Giải Búp Sen', short: 'Búp Sen', day: 8, color: '#8FD9B6', prestige: 1, fee: 8000000,
      desc: 'Sân chơi đầu tiên của người mới: ca sĩ, diễn viên và nhóm nhạc vừa ra mắt.',
      cats: [
        { key: 'newsinger', name: 'Tân binh ca hát', by: 'newSinger' },
        { key: 'newactor', name: 'Tân binh màn ảnh', by: 'newActor', film: true },
        { key: 'newgroup', name: 'Nhóm nhạc tân binh', by: 'newGroup' },
        { key: 'newlove', name: 'Tân binh được yêu mến nhất', by: 'newLove' },
      ],
    },
    {
      key: 'bee', kind: 'tv', name: 'Giải Ong Vàng', short: 'Ong Vàng', day: 15, color: '#FFB347', prestige: 2, fee: 15000000, popular: true,
      desc: 'Tôn vinh gương mặt truyền hình thực tế, show sống còn và livestream.',
      cats: [
        { key: 'tvstar', name: 'Ngôi sao giải trí của năm', by: 'tvStar' },
        { key: 'wit', name: 'Duyên dáng trước ống kính', by: 'wit' },
        { key: 'live', name: 'Livestream được yêu thích nhất', by: 'liveBest' },
        { key: 'survivor', name: 'Thí sinh show sống còn nổi bật', by: 'survivor' },
      ],
    },
    {
      key: 'globe', kind: 'world', name: 'Giải Quả Cầu Pha Lê', short: 'Quả Cầu Pha Lê', day: 30, color: '#BDEBFF', prestige: 4, fee: 45000000,
      desc: 'Hội đồng quốc tế chọn những nghệ sĩ Việt vươn ra thế giới.',
      cats: [
        { key: 'intlalbum', name: 'Album vươn tầm quốc tế', by: 'intlAlbum' },
        { key: 'intltour', name: 'Tour quốc tế ấn tượng', by: 'intlTour' },
        { key: 'asia', name: 'Gương mặt châu Á', by: 'asia' },
        { key: 'intlfilm', name: 'Phim Việt ra thế giới', by: 'intlFilm', film: true },
        { key: 'globe', name: 'Quả Cầu danh dự (Daesang)', by: 'globeGrand', grand: true },
      ],
    },
    {
      key: 'phoenix', kind: 'era', name: 'Giải Phượng Hoàng Lửa', short: 'Phượng Hoàng Lửa', day: 30, color: '#FF8A3D', prestige: 5, fee: 60000000,
      desc: 'Vinh danh cả chặng đường 4 năm. Giải thưởng cao quý nhất của làng giải trí.',
      cats: [
        { key: 'eravoice', name: 'Giọng ca thời đại', by: 'eraVoice' },
        { key: 'eraactor', name: 'Diễn viên thời đại', by: 'eraActor', film: true },
        { key: 'eragroup', name: 'Nhóm nhạc thời đại', by: 'eraGroup' },
        { key: 'erafandom', name: 'Fandom thời đại', by: 'eraFandom' },
        { key: 'era', name: 'Nghệ sĩ của thời đại (Daesang)', by: 'eraGrand', grand: true },
      ],
    },
  );

  /* ---------- Chu kỳ: tổ chức khi (năm - from) chia hết cho every; mỗi năm đúng 3 lễ ----------
     2026 Giai Điệu Hồng, Ong Vàng, Màn Ảnh Đỏ · 2027 Búp Sen, Cây Tre Vàng, Làn Sóng Trẻ
     2028 Ong Vàng, Rắn Xanh, Phượng Hoàng Lửa · 2029 Búp Sen, Ngôi Sao Âm Nhạc, Quả Cầu Pha Lê
     span: số năm sản phẩm được xét (Phượng Hoàng Lửa xét cả chặng 4 năm) */
  const CYCLE = {
    bee: [2, 2026], lotus: [2, 2027],
    melody: [4, 2026], redscreen: [4, 2026], youth: [4, 2027], kite: [4, 2027],
    dragon: [4, 2028], phoenix: [4, 2028], star: [4, 2029], globe: [4, 2029],
  };
  D.AWARDS.forEach((d) => {
    [d.every, d.from] = CYCLE[d.key];
    d.span = d.key === 'phoenix' ? 4 : 2;
    d.cycle = `${d.every} năm một lần, năm ${d.from % 2 ? 'lẻ' : 'chẵn'}`;
  });

  /* ---------- Điều kiện vào vòng xét của từng lễ: đủ TẤT CẢ mới được xét đề cử ----------
     x: số liệu trong kỳ, xem Aw.ctx trong v4media.js */
  const GATE = {
    lotus: [{ text: 'Ra mắt trong kỳ xét giải', ok: (e, x) => x.debutIn }, { text: 'Có album, phim, sân khấu hoặc chương trình đã phát hành', ok: (e, x) => x.albums + x.acts + x.stages + x.tv > 0 }, fan(8000), rep(20)],
    redscreen: [{ text: 'Có phim ra mắt trong kỳ', ok: (e, x) => x.acts > 0 }, stat('acting', 'Diễn xuất', 50), fan(25000)],
    youth: [{ text: 'Có album hoặc từ 4 sân khấu trong kỳ', ok: (e, x) => x.albums > 0 || x.stages >= 4 }, fan(40000), rep(35)],
    melody: [{ text: 'Có album từ 65/100 trong kỳ', ok: (e, x) => x.albumQ >= 65 }, stat('vocal', 'Thanh nhạc', 70), rep(45)],
    kite: [{ text: 'Có phim truyền hình lên sóng trong kỳ', ok: (e, x) => x.dramaQ > 0 }, stat('acting', 'Diễn xuất', 56), CLEAN],
    bee: [{ text: 'Từ 4 tập truyền hình, 6 buổi livestream hoặc từng thi show sống còn', ok: (e, x) => x.tv >= 4 || x.live >= 6 || x.survBest < 999 }, stat('improv', 'Ứng biến', 58), fan(15000)],
    star: [{ text: 'Có album từ 72/100 trong kỳ', ok: (e, x) => x.albumQ >= 72 }, fan(120000), rep(55), CLEAN],
    dragon: [{ text: 'Có phim điện ảnh từ 60/100 trong kỳ', ok: (e, x) => x.filmQ >= 60 }, stat('acting', 'Diễn xuất', 74), rep(60), CLEAN],
    globe: [{ text: 'Giỏi một ngoại ngữ hoặc từng lưu diễn nước ngoài trong kỳ', ok: (e, x) => x.foreign || x.intl > 0 }, fan(600000), rep(80), CLEAN],
    phoenix: [{ text: 'Đã ra mắt từ 2 năm trở lên', ok: (e, x) => x.active >= 730 }, { text: 'Có từ 2 cúp ở các lễ khác', ok: (e, x) => x.cups >= 2 }, fan(1500000), rep(88), CLEAN],
  };
  D.AWARDS.forEach((d) => { d.gate = GATE[d.key]; });

  /* ---------- Điều kiện riêng của từng hạng mục (sau khi đã qua vòng xét) ---------- */
  D.AWARD_REQ = {
    albumQ: { text: 'Album chất lượng từ 82/100', ok: (e, x) => x.albumQ >= 82 },
    vocal: { text: 'Thanh nhạc từ 80 và album từ 72/100', ok: (e, x) => avg(e, 'vocal') >= 80 && x.albumQ >= 72 },
    writer: { text: 'Tự sáng tác, album từ 75/100', ok: (e, x) => x.selfQ >= 75 },
    dance: { text: 'Vũ đạo từ 82 và album từ 70/100', ok: (e, x) => avg(e, 'dance') >= 82 && x.albumQ >= 70 },
    concert: { text: 'Từ 5 đêm concert/tour trong kỳ, từ 200.000 fan', ok: (e, x) => x.tours >= 5 && e.fans >= 200000 },
    sales: { text: 'Tổng đĩa + lượt nghe quy đổi từ 160.000', ok: (e, x) => x.sales >= 160000 },
    streams: { text: 'Từ 14 triệu lượt nghe trong kỳ', ok: (e, x) => x.streams >= 14e6 },
    fans: { text: 'Từ 250.000 fan, danh tiếng từ 65', ok: (e) => e.fans >= 250000 && e.reputation >= 65 },
    groupBest: { text: 'Nhóm nhạc từ 150.000 fan, danh tiếng từ 60, album từ 72/100', ok: (e, x) => !!e.members && e.fans >= 150000 && e.reputation >= 60 && x.albumQ >= 72 },
    viral: { text: 'Lên xu hướng từ 8 lần trong kỳ, từ 60.000 fan', ok: (e, x) => x.viral >= 8 && e.fans >= 60000 },
    fandom: { text: 'Có fandom gắn bó từ 75, từ 120.000 fan', ok: (e) => e.fandom && e.fandom.loyalty >= 75 && e.fans >= 120000 },
    clean: { text: 'Danh tiếng từ 75, từ 150.000 fan, antifan dưới 3%', ok: (e, x) => e.reputation >= 75 && e.fans >= 150000 && x.antiRate < 0.03 },
    rookie: { text: 'Ra mắt trong kỳ xét giải', ok: (e, x) => x.debutIn },
    stage: { text: 'Từ 20 sân khấu/đêm diễn trong kỳ, Vũ đạo từ 75', ok: (e, x) => x.stages >= 20 && avg(e, 'dance') >= 75 },
    versatile: { text: 'Trong kỳ có cả album từ 70/100 và phim từ 60/100', ok: (e, x) => x.albumQ >= 70 && x.actQ >= 60 },
    allround: { text: 'Từ 800.000 fan, danh tiếng từ 85, album từ 85/100', ok: (e, x) => e.fans >= 800000 && e.reputation >= 85 && x.albumQ >= 85 },
    dramaQ: { text: 'Phim truyền hình chất lượng từ 70/100', ok: (e, x) => x.dramaQ >= 70 },
    tvActor: { text: 'Diễn xuất từ 78, phim truyền hình từ 60/100', ok: (e, x) => e.stats.acting >= 78 && x.dramaQ >= 60 },
    tvSupport: { text: 'Vai phụ phim truyền hình, Diễn xuất từ 70', ok: (e) => e.stats.acting >= 70 },
    rising: { text: 'Tới 25 tuổi, Diễn xuất từ 62, từ 20.000 fan', ok: (e) => e.stats.acting >= 62 && e.fans >= 20000 },
    child: { text: 'Dưới 18 tuổi, Diễn xuất từ 58, phim từ 60/100', ok: (e, x) => e.stats.acting >= 58 && x.actQ >= 60 },
    box: { text: 'Phim điện ảnh từ 65 tỷ doanh thu', ok: (e, x) => x.box >= 65 },
    actorFans: { text: 'Từ 180.000 fan, danh tiếng từ 60', ok: (e) => e.fans >= 180000 && e.reputation >= 60 },
    newFace: { text: 'Phim điện ảnh đầu tay từ 62/100, Diễn xuất từ 62', ok: (e, x) => e.stats.acting >= 62 && x.filmQ >= 62 },
    screenVisual: { text: 'Ngoại hình từ 85, phim từ 60/100', ok: (e, x) => e.stats.visual >= 85 && x.actQ >= 60 },
    filmQ: { text: 'Phim điện ảnh chất lượng từ 75/100', ok: (e, x) => x.filmQ >= 75 },
    leadActing: { text: 'Vai chính, Diễn xuất từ 84', ok: (e) => e.stats.acting >= 84 },
    subActing: { text: 'Vai phụ, Diễn xuất từ 76', ok: (e) => e.stats.acting >= 76 },
    dedication: { text: 'Từ 6 dự án phim trong sự nghiệp, Diễn xuất từ 78', ok: (e, x) => x.films >= 6 && e.stats.acting >= 78 },
    filmGrand: { text: 'Diễn xuất từ 88, danh tiếng từ 85, phim từ 75/100', ok: (e, x) => e.stats.acting >= 88 && e.reputation >= 85 && x.actQ >= 75 },
    // Búp Sen
    newSinger: { text: 'Có album hoặc từ 3 sân khấu, Thanh nhạc từ 60', ok: (e, x) => (x.albums > 0 || x.stages >= 3) && avg(e, 'vocal') >= 60 },
    newActor: { text: 'Có phim trong kỳ, Diễn xuất từ 58', ok: (e, x) => x.acts > 0 && e.stats.acting >= 58 },
    newGroup: { text: 'Nhóm nhạc từ 30.000 fan, từ 4 sân khấu', ok: (e, x) => !!e.members && e.fans >= 30000 && x.stages >= 4 },
    newLove: { text: 'Đã có fandom, từ 40.000 fan', ok: (e) => !!e.fandom && e.fans >= 40000 },
    // Ong Vàng
    tvStar: { text: 'Từ 12 tập truyền hình trong kỳ, danh tiếng từ 50', ok: (e, x) => x.tv >= 12 && e.reputation >= 50 },
    wit: { text: 'Ứng biến từ 80, từ 5 tập được khen', ok: (e, x) => avg(e, 'improv') >= 80 && x.tvGood >= 5 },
    liveBest: { text: 'Từ 12 buổi livestream trong kỳ, fandom gắn bó từ 65', ok: (e, x) => x.live >= 12 && e.fandom && e.fandom.loyalty >= 65 },
    survivor: { text: 'Từng vào top 10 một show sống còn trong kỳ', ok: (e, x) => x.survBest <= 10 },
    // Quả Cầu Pha Lê
    intlAlbum: { text: 'Album từ 85/100 và 25 triệu lượt nghe trong kỳ', ok: (e, x) => x.albumQ >= 85 && x.streams >= 25e6 },
    intlTour: { text: 'Từ 6 đêm diễn ở nước ngoài trong kỳ', ok: (e, x) => x.intl >= 6 },
    asia: { text: 'Từ 1 triệu fan, Ngoại hình từ 82', ok: (e) => e.fans >= 1e6 && avg(e, 'visual') >= 82 },
    intlFilm: { text: 'Phim điện ảnh từ 76/100, Diễn xuất từ 85', ok: (e, x) => x.filmQ >= 76 && e.stats.acting >= 85 },
    globeGrand: { text: 'Từ 1,5 triệu fan, danh tiếng từ 90, album từ 88 hoặc phim điện ảnh từ 80', ok: (e, x) => e.fans >= 1.5e6 && e.reputation >= 90 && (x.albumQ >= 88 || x.filmQ >= 80) },
    // Phượng Hoàng Lửa
    eraVoice: { text: 'Thanh nhạc từ 90, từ 3 album đạt 75/100 trong kỳ', ok: (e, x) => avg(e, 'vocal') >= 90 && x.goodAlbums >= 3 },
    eraActor: { text: 'Diễn xuất từ 90, từ 8 dự án phim', ok: (e, x) => !e.members && e.stats.acting >= 90 && x.films >= 8 },
    eraGroup: { text: 'Nhóm nhạc từ 2 triệu fan, từ 3 album trong kỳ', ok: (e, x) => !!e.members && e.fans >= 2e6 && x.albums >= 3 },
    eraFandom: { text: 'Fandom gắn bó từ 90, từ 400.000 fan cứng', ok: (e) => e.fandom && e.fandom.loyalty >= 90 && e.fanCore >= 400000 },
    eraGrand: { text: 'Từ 3 triệu fan, danh tiếng từ 95, từ 4 cúp', ok: (e, x) => e.fans >= 3e6 && e.reputation >= 95 && x.cups >= 4 },
  };

  /* Điểm của một ứng viên hàng đầu ở từng tiêu chí (mỗi tiêu chí có thang điểm khác nhau).
     Các ngôi sao gạo cội trong ngành lấy điểm quanh mốc này nên hạng mục nào cũng khó như nhau. */
  D.AWARD_BAR = {
    albumQ: 111, vocal: 119, writer: 122, dance: 118, concert: 106, sales: 142, streams: 143, fans: 133, viral: 200, fandom: 119, clean: 110,
    rookie: 128, stage: 232, versatile: 96, allround: 186, groupBest: 140,
    dramaQ: 110, tvActor: 120, tvSupport: 114, rising: 102, child: 114, box: 102, actorFans: 133, newFace: 116, screenVisual: 116,
    filmQ: 114, leadActing: 121, subActing: 117, dedication: 100, filmGrand: 150,
    newSinger: 108, newActor: 95, newGroup: 118, newLove: 111, tvStar: 96, wit: 104, liveBest: 93, survivor: 108,
    intlAlbum: 122, intlTour: 92, asia: 123, intlFilm: 104, globeGrand: 141, eraVoice: 108, eraActor: 101, eraGroup: 113, eraFandom: 118, eraGrand: 117,
  };
  D.AWARD_RULES = {
    rivals: 5,                 // số ngôi sao gạo cội tranh mỗi hạng mục
    spread: [0.89, 1.06],      // điểm của họ so với mốc AWARD_BAR
    prestige: [0, -0.005, 0.045, 0.085, 0.12, 0.15], // theo hạng 1–5: lễ phổ thông vừa sức hơn, lễ càng danh giá đối thủ càng mạnh
    grand: 0.05,               // giải lớn nhất đêm
    maxMine: 2,                // mỗi hạng mục nhiều nhất 2 đề cử cùng công ty
    present: { jury: 1.03, vote: 1.08 }, absent: { jury: 0.88, vote: 0.72 },
    again: 0.85,               // đã có giải trong đêm thì khó nhận thêm
  };
})();
