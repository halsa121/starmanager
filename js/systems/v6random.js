/* V6 – Thêm sự kiện ngẫu nhiên (nối vào thư viện G.RandomEv.LIB) */
(function () {
  const G = window.G, U = G.U;
  const A = () => G.Artists, F = () => G.Fans, Sc = () => G.Schedule;
  const nm = (a) => A().name(a);
  const pub = (a) => a.status === 'debuted' || a.publicized;
  const avail = () => G.state.artists.filter((a) => A().available(a) && !G.ProjectGroup.away(a));
  const vn = (n) => Math.round(n).toLocaleString('vi-VN');
  const mood = (a, n) => { a.mood = U.clamp(a.mood + n, 0, 100); };
  const sta = (a, n) => { a.stats.stamina = U.clamp(a.stats.stamina + n, 0, 100); A().checkStamina(a); };
  const rep = (a, n) => { a.reputation = U.clamp(a.reputation + n, 0, 100); };
  const prestige = (n) => { const s = G.state; s.prestige = U.clamp((s.prestige ?? 50) + n, 0, 100); };
  const fans = (a, n, core = 0.12) => `💗 +${vn(F().gain(a, n, core))} fan`;
  const up = (a, k, n) => { a.stats[k] = Math.min(100, a.stats[k] + n); A().talentTop(a); };
  const loyal = (a, n) => { if (a.fandom) a.fandom.loyalty = U.clamp(a.fandom.loyalty + n, 0, 100); };
  const one = (list, more) => (list.length ? Object.assign({ a: U.pick(list) }, more) : null);
  const works = (kind, days) => G.state.works.filter((w) => w.status === 'active' && w.kind === kind && w.start <= G.state.day + days && w.end >= G.state.day);

  G.RandomEv.LIB.push(
    {
      key: 'fancam', cat: 'Viral', icon: '🎥',
      need: () => one(avail().filter((a) => a.status === 'debuted' && a.career !== 'actor')),
      text: (c) => `Một fancam dài 38 giây quay ${nm(c.a)} hất tóc đúng nhịp trống bỗng leo lên nhóm video được xem nhiều nhất. Người ta cắt ghép, chế nhạc, nhảy theo khắp Phở bò.`,
      choices: [
        { label: '🔁 Đăng lại và mời mọi người nhảy theo', desc: 'Fan tăng rất nhanh', fx: (c) => { G.Media.post('fandom247', `🔥 Thử thách "hất tóc 38 giây" của ${nm(c.a)} đang phủ kín bảng tin!`, c.a, { force: true, k: 1.6, pool: 'praise' }); return [fans(c.a, 1800 + c.a.stats.dance * 35, 0.1), '🔥 Hàng nghìn người quay video nhảy theo.']; } },
        { label: '🎬 Tung bản quay chính diện sắc nét', desc: 'Tốn 3 triệu · giữ được nhiều fan lâu dài', fx: (c) => { G.spend(3000000, `Hậu kỳ video – ${nm(c.a)}`); rep(c.a, 2); loyal(c.a, 2); return [fans(c.a, 1000 + c.a.stats.dance * 20, 0.35), '⭐ Danh tiếng +2']; } },
        { label: '😌 Cứ để tự nhiên', desc: 'Không làm gì thêm', fx: (c) => [fans(c.a, 800)] },
      ],
    },
    {
      key: 'micfail', cat: 'Sự cố', icon: '🎙️',
      need: () => { const w = works('show', 4)[0] || works('tour', 4)[0]; const a = w && avail().find((x) => (w.artistIds || []).includes(x.id)); return a ? { a } : one(avail().filter((x) => x.status === 'debuted' && x.career !== 'actor')); },
      text: (c) => `Còn mười phút nữa ${nm(c.a)} lên sân khấu trực tiếp thì micro và tai nghe cùng tắt ngóm. Kỹ thuật viên mồ hôi đầm đìa, khán giả đã bắt đầu gọi tên.`,
      choices: [
        { label: '🔌 Thuê gấp bộ dự phòng', desc: 'Tốn 12 triệu · buổi diễn trọn vẹn', fx: (c) => { G.spend(12000000, 'Thuê thiết bị âm thanh gấp'); mood(c.a, 4); return ['🔌 Bộ mới tới sau tám phút, không ai ngoài kia hay biết.', fans(c.a, 300)]; } },
        { label: '🎤 Hát chay không micro', desc: 'Thanh nhạc cao thì thành huyền thoại', fx: (c) => { if (U.chance(U.clamp(c.a.stats.vocal / 100 + 0.1, 0.2, 0.92))) { rep(c.a, 4); return ['🎤 Cả khán phòng im phăng phắc rồi vỡ òa.', fans(c.a, 1500 + c.a.stats.vocal * 30, 0.25), '⭐ Danh tiếng +4']; } mood(c.a, -10); G.Stress.add(c.a, 6, 90); return ['😣 Giọng không tới được hàng ghế cuối, bạn ấy bật khóc trong cánh gà.', '😕 Tâm trạng −10']; } },
        { label: '⏳ Xin lùi giờ, ra giao lưu trước', desc: 'Dựa vào khả năng ứng biến', fx: (c) => { if (c.a.stats.improv >= 45 || U.chance(0.4)) { loyal(c.a, 3); return ['😂 Hai mươi phút kể chuyện mà khán giả cười không ngớt.', '💞 Fandom gắn bó hơn']; } rep(c.a, -1); return ['😶 Hết chuyện để nói sau ba phút. Danh tiếng −1']; } },
      ],
    },
    {
      key: 'charity', cat: 'Lời mời', icon: '🎗️',
      need: () => { const c = avail().filter(pub); return c.length ? { ms: U.pickN(c, Math.min(c.length, 3)) } : null; },
      text: (c) => `Một mái ấm nhỏ ở ngoại thành gửi thư mời ${c.ms.map(nm).join(', ')} tới hát cho các em nhỏ nghe vào cuối tuần. Thư viết tay, không có thù lao, chỉ có một câu: "Các em biết hết lời bài hát của anh chị rồi ạ".`,
      choices: [
        { label: '🎁 Đi, và mang theo quà', desc: 'Tốn 10 triệu · uy tín công ty tăng nhiều', fx: (c) => { G.spend(10000000, 'Quà tặng mái ấm'); prestige(4); c.ms.forEach((a) => { rep(a, 2); mood(a, 8); G.Stress.add(a, -6); A().diary(a, 'Các em hát theo từng chữ. Mình là người được tặng quà mới đúng.'); }); G.Media.post('anhsao', `📰 Nghệ sĩ ${G.state.ceo.companyName} lặng lẽ tới thăm mái ấm, chỉ được biết nhờ ảnh của các cô bảo mẫu.`, c.ms[0], { force: true, pool: 'praise' }); return ['🎗️ Uy tín công ty +4, danh tiếng mỗi người +2', '😊 Ai về cũng nhẹ lòng']; } },
        { label: '🎵 Đi hát, không cần rình rang', desc: 'Thể lực −6 · thấy lòng ấm hơn', fx: (c) => { prestige(2); c.ms.forEach((a) => { sta(a, -6); mood(a, 6); G.Stress.add(a, -5); }); return ['🎵 Một buổi chiều đáng nhớ.', '🏢 Uy tín công ty +2']; } },
        { label: '💌 Gửi tiền ủng hộ', desc: 'Tốn 20 triệu · không ảnh hưởng lịch', fx: () => { G.spend(20000000, 'Ủng hộ mái ấm'); prestige(2); return ['💌 Mái ấm gửi lại một tấm tranh vẽ cả công ty.', '🏢 Uy tín công ty +2']; } },
      ],
    },
    {
      key: 'poach', cat: 'Công ty khác', icon: '🕶️',
      need: () => { const c = avail().filter((a) => a.status === 'debuted' && a.contract && !a.label), ag = U.pick(G.state.rivals.filter((x) => x.level >= Math.min(5, G.state.officeLevel - 2)).concat([null])); return c.length && ag ? { a: U.pick(c), agency: ag.name } : null; },
      text: (c) => `${nm(c.a)} đưa cho Chủ tịch xem một tấm danh thiếp. Người của ${c.agency} chờ ở quán cà phê đối diện suốt chiều, hứa phòng tập riêng và phần chia cao hơn hẳn. "Em chưa trả lời họ đâu ạ."`,
      choices: [
        { label: '💰 Tăng phần chia cho bạn ấy', desc: 'Phần của công ty giảm 3% · chắc chắn ở lại', fx: (c) => { c.a.contract.companyShare = Math.max(0.4, Math.round((c.a.contract.companyShare - 0.03) * 100) / 100); A().addCloseness(c.a, 'ceo', 18); mood(c.a, 10); return ['📜 Phụ lục hợp đồng ký ngay trong buổi tối.', '💗 Bạn ấy thấy mình được trân trọng']; } },
        { label: '💬 Hỏi xem bạn ấy thực sự muốn gì', desc: 'Càng thân càng dễ giữ lòng', fx: (c) => { if (U.chance(U.clamp(0.35 + (c.a.closeness.ceo || 0) / 700, 0.35, 0.95))) { A().addCloseness(c.a, 'ceo', 25); G.Stress.add(c.a, -6); return ['💬 Hai người ngồi nói chuyện tới khuya.', '🗑️ Tấm danh thiếp nằm trong thùng rác sáng hôm sau.']; } A().addCloseness(c.a, 'ceo', -8); mood(c.a, -8); return ['😕 Bạn ấy gật đầu, nhưng mắt vẫn nhìn sang quán cà phê bên kia đường.']; } },
        { label: '📜 Nhắc lại điều khoản hợp đồng', desc: 'Giữ được người, mất chút tình', fx: (c) => { A().addCloseness(c.a, 'ceo', -14); G.Stress.add(c.a, 5, 90); return ['📜 Đúng luật, và im lặng.', '💔 Bạn ấy xa cách hơn một chút']; } },
      ],
    },
    {
      key: 'rainset', cat: 'Phim trường', icon: '🌧️',
      need: () => { const w = works('acting', 0).filter((x) => x.phase === 'filming')[0], a = w && avail().find((x) => w.artistIds.includes(x.id)); return a ? { a, film: w.film || w.title } : null; },
      text: (c) => `Bão rẽ hướng bất ngờ, phim trường "${c.film}" ngập tới mắt cá chân. Đoàn phim tạm nghỉ, ${nm(c.a)} mắc kẹt ở khách sạn cùng cả ê-kíp.`,
      choices: [
        { label: '📖 Mượn hội trường tập thoại với bạn diễn', desc: 'Diễn xuất tăng', fx: (c) => { up(c.a, 'acting', 2); sta(c.a, -4); A().diary(c.a, 'Ngoài trời mưa trắng xóa, trong này tụi mình diễn đi diễn lại một cảnh chia tay. Khóc thật luôn.'); return ['📖 Đạo diễn ngồi xem rồi viết thêm một cảnh.', '🎭 Diễn xuất +2']; } },
        { label: '🛏️ Bảo bạn ấy ngủ bù', desc: 'Thể lực hồi nhiều, áp lực giảm', fx: (c) => { sta(c.a, 25); G.Stress.add(c.a, -8); return ['😴 Mưa rơi, ngủ một mạch mười tiếng.', '💪 Thể lực +25']; } },
        { label: '🍲 Gửi đồ ăn nóng cho cả đoàn', desc: 'Tốn 6 triệu · được lòng ê-kíp', fx: (c) => { G.spend(6000000, `Đồ ăn cho đoàn phim "${c.film}"`); rep(c.a, 3); mood(c.a, 6); return ['🍲 Cả đoàn hô vang tên công ty.', '⭐ Danh tiếng +3']; } },
      ],
    },
    {
      key: 'veteran', cat: 'May mắn', icon: '🎩',
      need: () => { const c = avail(), r = (G.state.rivalArtists || []).filter((x) => G.Rivals.isPublic(x) && A().age(x) >= 24).sort((x, y) => y.reputation - x.reputation).slice(0, 4); return c.length && r.length ? { a: U.pick(c), r: U.pick(r) } : null; },
      text: (c) => `Nghệ sĩ kỳ cựu ${nm(c.r)} đi ngang phòng tập, đứng nhìn ${nm(c.a)} qua ô kính rất lâu rồi gõ cửa: "Rảnh chiều nay không? Chỗ xoay người đó, để mình chỉ cho một mẹo."`,
      choices: [
        { label: '🎤 Xin học giọng hát và cách thở', desc: 'Thanh nhạc tăng', fx: (c) => { up(c.a, 'vocal', 3); A().addCloseness(c.a, c.r.id, 25); return ['🎤 Thanh nhạc +3', '🤝 Quen thêm một người thầy']; } },
        { label: '💃 Xin học động tác', desc: 'Vũ đạo tăng', fx: (c) => { up(c.a, 'dance', 3); sta(c.a, -8); A().addCloseness(c.a, c.r.id, 25); return ['💃 Vũ đạo +3', '😮‍💨 Thể lực −8']; } },
        { label: '☕ Mời uống trà, nghe kể chuyện nghề', desc: 'Áp lực giảm nhiều', fx: (c) => { G.Stress.add(c.a, -14); mood(c.a, 8); A().addCloseness(c.a, c.r.id, 40); A().diary(c.a, `Tiền bối ${nm(c.r)} nói hồi trẻ cũng từng khóc trong nhà vệ sinh đài truyền hình. Nghe xong thấy mình bình thường.`); return ['☕ Hai tiếng trôi qua lúc nào không hay.', '😌 Áp lực giảm nhiều']; } },
      ],
    },
    {
      key: 'ripped', cat: 'Sự cố', icon: '🧵',
      need: () => one(avail().filter((a) => a.status === 'debuted' && (G.Works.forArtist(a.id).length || a.fans > 3000))),
      text: (c) => `Trước giờ chụp hình, tay áo khoác biểu diễn của ${nm(c.a)} toạc một đường dài. Người phụ trách trang phục mặt cắt không còn giọt máu.`,
      choices: [
        { label: '🪡 Khâu tạm bằng chỉ màu nổi bật', desc: 'Biết đâu thành mốt', fx: (c) => { if (U.chance(0.55)) { return ['🧵 Đường khâu cầu vồng thành kiểu áo được tìm mua nhiều nhất tuần.', fans(c.a, 900), (rep(c.a, 2), '⭐ Danh tiếng +2')]; } return ['🧵 Tạm ổn, nếu không nhìn gần.']; } },
        { label: '🛍️ Mua gấp bộ mới', desc: 'Tốn 7 triệu', fx: (c) => { G.spend(7000000, `Trang phục – ${nm(c.a)}`); mood(c.a, 5); return ['🛍️ Bộ mới còn đẹp hơn bộ cũ.', '😊 Tâm trạng +5']; } },
      ],
    },
    {
      key: 'straycat', cat: 'Công ty', icon: '🐈',
      need: () => (G.state.officeCat || !avail().length ? null : { ms: U.pickN(avail(), Math.min(avail().length, 3)) }),
      text: (c) => `Một chú mèo vàng ướt nhẹp chui vào phòng nghỉ trú mưa. ${c.ms.map(nm).join(', ')} đã kịp đặt tên cho nó, và cả ba cặp mắt đang nhìn Chủ tịch.`.replace('cả ba cặp mắt', c.ms.length > 1 ? 'tất cả' : 'cả người lẫn mèo'),
      choices: [
        { label: '🐾 Cho ở lại công ty', desc: 'Tốn 3 triệu · cả công ty bớt căng thẳng', fx: () => { const s = G.state; s.officeCat = s.day; G.spend(3000000, 'Khám và đồ dùng cho mèo'); s.artists.forEach((a) => { mood(a, 5); G.Stress.add(a, -5); }); return ['🐾 Công ty có nhân viên mới, lương trả bằng cá khô.', '😌 Mọi người bớt áp lực']; } },
        { label: '🏠 Tìm nhà cho nó trên Phở bò', desc: 'Uy tín +1', fx: () => { prestige(1); return ['🏠 Một fan nhận nuôi ngay trong đêm, gửi ảnh mỗi ngày.', '🏢 Uy tín công ty +1']; } },
      ],
    },
    {
      key: 'schoolfest', cat: 'Lời mời', icon: '🏫',
      need: () => one(avail().filter((a) => Sc().isMinor(a))),
      text: (c) => `Trường của ${nm(c.a)} sắp có hội diễn. Cô chủ nhiệm ngại ngùng gọi tới: "Lớp bầu em ấy làm đội trưởng, mà em ấy bảo phải hỏi công ty đã".`,
      choices: [
        { label: '🎒 Cứ tham gia cùng các bạn', desc: 'Áp lực giảm mạnh, vui hơn hẳn', fx: (c) => { G.Stress.add(c.a, -16); mood(c.a, 14); A().addCloseness(c.a, 'ceo', 12); A().diary(c.a, 'Lớp mình về nhì! Cả lớp khiêng mình chạy quanh sân trường.'); return ['🎒 Áp lực −16, tâm trạng +14', '💗 Bạn ấy khoe mãi chuyện này với Chủ tịch']; } },
        { label: '📚 Dựng bài giúp, không lên sân khấu', desc: 'Vũ đạo tăng nhẹ', fx: (c) => { up(c.a, 'dance', 1); mood(c.a, 5); return ['📚 Vũ đạo +1, các bạn gọi bạn ấy là thầy nhỏ.']; } },
      ],
    },
    {
      key: 'mistaken', cat: 'Viral', icon: '🙃',
      need: () => one(avail().filter(pub)),
      text: (c) => `Một trang tin đăng nhầm ảnh ${nm(c.a)} vào bài "Mười đầu bếp trẻ triển vọng". Cư dân mạng cười ngất và bắt đầu đặt món.`,
      choices: [
        { label: '🍳 Hùa theo, quay clip nấu ăn', desc: 'Ứng biến càng cao càng vui', fx: (c) => { up(c.a, 'improv', 1); return [fans(c.a, 500 + c.a.stats.improv * 22), '🍳 Món trứng cháy nổi tiếng nhất tuần. Ứng biến +1']; } },
        { label: '📩 Nhắn nhẹ nhờ sửa bài', desc: 'Chuyên nghiệp', fx: (c) => { rep(c.a, 1); return ['📩 Bài được sửa kèm lời xin lỗi. Danh tiếng +1']; } },
      ],
    },
    {
      key: 'foodtruck', cat: 'May mắn', icon: '🚚',
      need: () => { for (const a of U.shuffle(avail().filter(pub))) { const id = Object.keys(a.closeness).find((k) => { const r = G.Rivals.artist(k); return r && !r.outside && a.closeness[k] >= 300; }); if (id) return { a, r: G.Rivals.artist(id) }; } return null; },
      text: (c) => `Một chiếc xe cà phê đậu trước cửa công ty, trên thân xe in hình ${nm(c.a)} hồi mẫu giáo. Người gửi: ${nm(c.r)}.`,
      choices: [
        { label: '☕ Mời cả công ty ra uống', desc: 'Ai cũng vui, hai bạn thân hơn', fx: (c) => { G.state.artists.forEach((x) => mood(x, 4)); A().addCloseness(c.a, c.r.id, 15); return ['☕ Hết sạch trong một tiếng.', `🤝 ${nm(c.a)} và ${nm(c.r)} thân hơn`]; } },
        { label: '📸 Chụp ảnh cảm ơn đăng lên', desc: 'Fan hai bên cùng thích', fx: (c) => { A().addCloseness(c.a, c.r.id, 8); G.Media.post('kenhsao', `⚡ Tình bạn đẹp của showbiz: xe cà phê ${nm(c.r)} gửi tặng ${nm(c.a)}.`, c.a, { force: true, pool: 'praise' }); return [fans(c.a, 700)]; } },
      ],
    },
    {
      key: 'leakroof', cat: 'Công ty', icon: '💧',
      need: () => (G.state.officeLevel <= 6 && avail().length ? {} : null),
      text: () => 'Mưa ba ngày liền, trần phòng tập bắt đầu nhỏ giọt đúng vào giữa tấm gương. Có bạn đã đặt sẵn một dãy xô và gõ thành nhịp.',
      choices: [
        { label: '🔨 Sửa mái ngay', desc: 'Tốn 9 triệu', fx: () => { G.spend(9000000, 'Sửa mái phòng tập'); G.state.artists.forEach((a) => mood(a, 2)); return ['🔨 Khô ráo trước khi trời tối.']; } },
        { label: '🥁 Quay lại dàn trống xô', desc: 'Vui là chính', fx: () => { const p = avail().filter(pub), a = p.length ? U.pick(p) : null; G.state.artists.forEach((x) => G.Stress.add(x, -2)); return a ? ['🥁 Clip "ban nhạc mưa dột" được chia sẻ rầm rộ.', fans(a, 500)] : ['🥁 Cả phòng cười nghiêng ngả, trần thì vẫn dột.']; } },
      ],
    },
    {
      key: 'subway', cat: 'Fan', icon: '🚉',
      need: () => one(avail().filter((a) => a.fandom && a.fans > 8000)),
      text: (c) => `Fandom ${c.a.fandom ? c.a.fandom.name : ''} tự góp tiền thuê bảng quảng cáo ở ga tàu để chúc ${nm(c.a)} luôn khỏe mạnh. Hàng dài người đứng dán giấy nhớ lên đó.`,
      choices: [
        { label: '🧢 Đội mũ, lén tới dán một tờ', desc: 'Fandom gắn bó hơn nhiều', fx: (c) => { loyal(c.a, 6); mood(c.a, 12); G.Media.fansitePhoto(c.a, `😭 Có người đội mũ sụp tới dán tờ giấy "mình đọc hết rồi, cảm ơn nha". Nét chữ đó là của ${nm(c.a)}!`); return ['💞 Độ gắn bó của fandom +6', '😊 Tâm trạng +12']; } },
        { label: '💌 Đăng thư cảm ơn', desc: 'An toàn, ấm áp', fx: (c) => { loyal(c.a, 3); return ['💞 Độ gắn bó của fandom +3', fans(c.a, 300, 0.4)]; } },
      ],
    },
  );
  /* Không mời người dưới 18 tuổi đi làm ban đêm */
  ['radio', 'replaceShow'].forEach((k) => {
    const e = G.RandomEv.LIB.find((x) => x.key === k), old = e.need;
    e.need = () => { const c = old(); return c && c.a && Sc().isMinor(c.a) ? null : c; };
  });
})();
