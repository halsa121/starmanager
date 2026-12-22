/* Sổ tay Chủ tịch (nút ⓘ ở góc trái): gom mọi hướng dẫn và điều kiện của game vào một chỗ.
   Mở từ góc trái màn hình văn phòng hoặc góc trái của từng ứng dụng điện thoại (mở đúng mục của app đó). */
(function () {
  const G = window.G, U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;
  const F = () => G.Fans;
  const Gd = (G.Guide = {});
  const fm = (n) => F().fmt(n);
  const li = (arr) => `<ul class="space-y-1">${arr.map((x) => `<li class="flex gap-1.5"><span class="shrink-0">•</span><span>${x}</span></li>`).join('')}</ul>`;
  const box = (title, html) => `<div class="rounded-xl border-2 border-ink bg-white p-2.5"><p class="mb-1 text-[13px] font-extrabold">${title}</p><div class="space-y-1 text-[12px] font-semibold leading-snug">${html}</div></div>`;
  const table = (head, rows) => `<div class="overflow-x-auto"><table class="w-full text-left text-[11px] font-bold"><thead><tr class="border-b-2 border-ink/30">${head.map((h) => `<th class="py-1 pr-2">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr class="border-b border-dashed border-ink/15">${r.map((c) => `<td class="py-1 pr-2 align-top">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const ok = (miss) => (miss.length ? `<span class="text-rose">${miss.map(U.esc).join(' · ')}</span>` : '<span class="text-[#2F8F5B]">Đủ điều kiện</span>');
  const debutedEnts = () => G.state ? [...G.state.groups.filter((g) => g.status === 'debuted'), ...G.state.artists.filter((a) => a.status === 'debuted')] : [];

  Gd.SECTIONS = [
    { key: 'start', icon: '🏢', title: 'Cơ bản', body: () => [
      box('⏰ Thời gian', li(['Ban ngày có 4 buổi: 08:00–10:00, 10:00–12:00, 14:00–16:00, 16:00–18:00, nghỉ trưa 12:00–14:00. Buổi tối 19:00–22:00 thường để nghỉ.', 'Nút tốc độ chỉnh nhịp thời gian. "⏭ Ngày" tua tới cuối ngày, "⏩ Buổi" tua hết buổi đang diễn ra rồi dừng ở đầu buổi kế tiếp, tiện đổi lịch giữa ngày.', 'Tiến trình tự động lưu trên trình duyệt này, mỗi giờ trong game và khi bạn thao tác.', 'Mỗi sáng nghệ sĩ hồi một phần thể lực. Thể lực quá thấp dễ nhập viện.'])),
      box('💗 Nghệ sĩ', li(['Tâm trạng ảnh hưởng hiệu quả luyện tập và độ hài lòng với công ty.', 'Độ thân thiết đo bằng tim: thang 10 tim. 1–2 Quen biết · 3–4 Hơi thân · 5–6 Thân thiết · 7–8 Rất thân hoặc Cảm nắng · 9 Tri âm hoặc Hẹn hò · 10 Tri kỷ.', 'Đồng nghiệp thân nhau dần nhờ ăn trưa, tập cùng môn và ở chung phòng. Tim tăng chậm, từ 5 tim càng chậm hơn; đôi đang yêu thì nhanh hơn.', `Trò chuyện và tặng quà (${U.money(D.GIFT_COST)}) mỗi ngày một lần để thân hơn với nghệ sĩ.`, 'Không có việc lâu ngày, nghệ sĩ sẽ bất mãn và fan bắt đầu trách công ty.'])),
      box('👗 Tóc, trang phục & đồ tập', li(['Vào hồ sơ nghệ sĩ, mở Nhan sắc rồi chọn Tóc và trang phục để đổi kiểu tóc, màu tóc, quần áo, giày và phụ kiện. Đổi bao nhiêu lần cũng không tốn tiền.', 'Thực tập sinh chỉ để tóc đen và mặc đồ tập, chọn được kiểu tóc và bộ đồ tập. Khi ra mắt, bạn ấy trở lại màu tóc và trang phục riêng.', 'Nghệ sĩ đã ra mắt có thêm bộ Thảm đỏ để mặc ở lễ trao giải. Chưa chọn thì công ty tự phối.', 'Vài kiểu trưởng thành chỉ hiện với nghệ sĩ từ 18 tuổi.'])),
      box('🏆 Danh hiệu', li(Object.keys(D.MAX_TITLES).map((k) => `<b>${D.MAX_TITLES[k]}</b>: ${D.titleHow(k)}.`))),
      box('💰 Tiền', li(['Thu nhập từ việc đối tác, cát-xê phim, album, vé concert, tour và show truyền hình.', 'Chi phí: lương nhân viên, thuê trụ sở, ký túc xá, sản xuất album, dàn dựng tour.', 'App Ngân hàng ghi lại mọi khoản thu chi.'])),
      box('🏢 Trụ sở', li([`Công ty có ${D.OFFICE_MAX} cấp, lên từng cấp một. Muốn lên cấp phải đủ nghệ sĩ ra mắt, fan, cấp phòng tập, danh tiếng, giải thưởng… (xem trong app Nhà đất).`, 'Nghệ sĩ đã ký hợp đồng và thực tập sinh có số chỗ riêng.'])
        + table(['Cấp', 'Trụ sở', 'Nghệ sĩ', 'Thực tập sinh', 'Phòng mỗi môn'], D.OFFICES.map((o) => [o.level, o.name, o.capacity, o.trainees, o.sets]))),
      box('🔧 Phòng tập & phòng nghỉ', li([`Mỗi phòng tập được ${D.ROOM_CAP} người. Phòng nghỉ đủ ${D.LOUNGE_CAP} người, ai không còn chỗ thì về ký túc xá nghỉ, hồi ít thể lực hơn.`, `Phòng tập có ${D.ROOM_MAX} cấp, mỗi cấp thêm một thiết bị và dễ lên điểm hơn ${String(D.ROOM_BONUS * 100).replace('.', ',')}%. Cấp phòng chỉ được hơn cấp công ty ${D.ROOM_AHEAD} bậc.`, 'Huấn luyện viên đứng lớp ngay trong phòng tập, bấm vào để xem thông tin.'])),
    ].join('') },
    { key: 'v6', icon: '🌏', title: 'Mới ở bản 6', body: () => [
      box('🗓️ Lịch theo buổi', li(['Mỗi việc chỉ chiếm đúng số buổi của nó, các buổi còn lại vẫn tập hoặc nhận việc khác. Phỏng vấn, chụp tạp chí, thu âm, thử vai: 1 buổi. Quay MV, quay phim, show truyền hình, fansign: 2 buổi. Concert, tour, lễ trao giải: cả ngày và tối.', 'Mỗi người có một thời khóa biểu tập mặc định, sửa trong hồ sơ, mục Thời khóa biểu. Có công việc chen vào thì chỉ buổi đó thay đổi.', 'Hai việc trùng giờ thì không xếp được, ô trùng sẽ mờ đi và ghi rõ trùng với việc gì.', 'Kín cả 4 buổi thì mệt nhanh và áp lực tăng. Chừa một, hai buổi trống giúp hồi sức.'])),
      box('🎒 Dưới 18 tuổi', li(['Sáng thứ Hai tới thứ Sáu đi học văn hóa, buổi tối tự học và nghỉ. Cuối tuần tập được cả 4 buổi.', 'Buổi tối chỉ đi được lễ trao giải, concert đại gia đình và sân khấu âm nhạc cuối tuần. Đi khuya nhiều thì mệt, dễ bị dư luận chê và phụ huynh sẽ tới gặp Chủ tịch.', 'Đúng ngày tròn 18 tuổi, mọi khóa giờ tự mở.', 'Đánh giá quý có tính tới việc các bạn vừa học vừa tập.'])),
      box('🌿 Tạm ngưng & du học', li(['Nghệ sĩ quá áp lực, vừa qua scandal hoặc muốn đi học có thể xin nghỉ 6 tháng tới 1 năm. Cũng có thể tự đề nghị trong hồ sơ.', 'Fan trung thành sẽ đợi, fan qua đường vơi dần. Du học thì lên kỹ năng và ngoại ngữ. Hợp đồng được cộng thêm đúng thời gian nghỉ.', 'Phụ huynh của các bạn dưới 18 tuổi có thể xin cho con nghỉ tạm để học (được miễn đánh giá, giữ nguyên lớp) hoặc cho rời công ty.'])),
      box('🏡 Ra ở riêng', li([`Đã ra mắt ít nhất ${D.HOME_DAYS} ngày và danh tiếng từ ${D.HOME_REP} thì có thể xin ra ở riêng. Áp lực giảm mỗi ngày và thân hơn với Chủ tịch.`, `Ở riêng dễ bị phóng viên rình, người lạ đột nhập hoặc hàng xóm phàn nàn. Vệ sĩ ${U.moneyShort(D.GUARD_FEE)}/tháng giúp giảm một nửa.`])),
      box('💣 Cặp đôi đầu năm', li(['Sáng 01/01 báo có thể khui một cặp bí mật từ 7 tim trở lên. Xác nhận thì mất ít fan qua đường nhưng yên chuyện. Phủ nhận thì giữ được fan lúc đó, lộ thêm ảnh sẽ nặng hơn nhiều.', 'Hỏi ý nghệ sĩ trước rồi làm đúng như bạn ấy muốn thì bạn ấy rất quý Chủ tịch.'])),
      box('🏢 Thu mua & công ty con', li([`Từ cấp ${D.MA_LEVEL}, mua lại được công ty cấp 1–${D.MA_TARGET} đang gặp khó (app Công ty, thẻ Đối thủ, mục Công ty con). Cấp 8, 9, 10 quản được 1, 2, 3 công ty con.`, 'Nghệ sĩ, thực tập sinh, nhóm nhạc và kho nhạc về với bạn, giữ nguyên quan hệ và fan. Người của công ty con có chỗ ở, phòng tập riêng, không tính vào số chỗ trụ sở.', 'Cuối mỗi tháng công ty con chuyển lợi nhuận một lần. Chuyển người qua lại và quảng bá chung được.'])),
      box('🌐 Tuyển sinh toàn cầu', li([`Từ cấp ${D.GLOBAL_LEVEL}, mở trong app Công ty, thẻ Tuyển dụng, mục Toàn cầu. Đoàn đi ${D.GLOBAL_DAYS} ngày, danh sách trúng tuyển giữ ${D.GLOBAL_KEEP} ngày.`, 'Các bạn giỏi hơn mặt bằng chung nhưng ít biết tiếng Việt: chưa chung ngôn ngữ thì chỉ thân tới 2 tim, bài thi nhóm cũng bị nhắc.'])),
      box('🎪 Đại gia đình công ty', li([`Mỗi năm một lần, từ ${D.FAM_MIN} người đang hoạt động: concert chung (doanh thu lớn, fandom giao lưu) hoặc hội thao (áp lực giảm, thân nhau hơn). Mở trong app Lịch.`])),
      box('🍼 Con của nghệ sĩ', li(['Vợ chồng cưới lâu có thể có em bé. Nghệ sĩ nghỉ thai sản (bố thì nghỉ chăm con) 3 hoặc 6 tháng, mọi lịch đều khóa và fan không trách công ty.', `Bé lớn lên theo năm. Từ ${D.F2_ACTOR_AGE} tuổi có thể xin làm diễn viên nhí, từ ${D.F2_TRAINEE_AGE} tuổi có thể làm thực tập sinh.`])),
    ].join('') },
    { key: 'v5', icon: '✨', title: 'Mới ở bản 5', body: () => [
      box('📰 Xu hướng năm & thể loại nhạc', li([`Đầu tháng 1, Báo giải trí công bố xu hướng nhạc, phim và concept của năm. Làm đúng xu hướng được +${Math.round(D.TREND_BONUS[0] * 100)}% đến +${Math.round(D.TREND_BONUS[1] * 100)}% doanh thu và dễ được đề cử hơn.`, 'Mỗi album chọn một trong 8 thể loại. Con số cạnh thể loại là độ hợp với đội hình: giọng hát tốt hợp Ballad, R&B; vũ đạo tốt hợp Pop, EDM.', 'Album đầu tiên là Debut (EP, Mini Album hoặc Digital Album). Từ album sau là Comeback và mở thêm Full Album.'])),
      box('🎧 Nhạc số', li(['Digital Album rẻ hơn, chỉ có lượt nghe, không bán đĩa. Các loại khác vừa bán đĩa vừa có lượt nghe.', `Ba nền tảng ${D.PLATFORMS.map((p) => p.name).join(', ')} trả tiền theo lượt nghe, mỗi nơi chuộng một kiểu nhạc. Xem ở app Âm nhạc, thẻ Nhạc số.`, `Mốc ${D.STREAM_MILES.slice(0, 4).map(fm).join(', ')}… lượt nghe được đăng lên Phở bò và giúp khi xét giải.`])),
      box('📸 Tạo hình & ảnh teaser', li(['Khi chuẩn bị album, đổi tóc và trang phục cho nghệ sĩ rồi chụp ảnh concept. Ảnh và avatar trên Phở bò đổi theo tạo hình mới nhất.', 'Chụp xong thì đăng ảnh teaser ở Phở bò, mục Bật mí dự án, để có thêm lượt đặt trước.'])),
      box('🏖️ Áp lực & kỳ nghỉ', li(['Áp lực (0–100) tăng khi lịch dày, đi tour liền nhau, dính scandal hoặc bị điểm kém. Áp lực cao làm tập và diễn kém đi, dễ đòi chấm dứt hợp đồng.', `Cho đi nghỉ trong app Lịch hoặc hồ sơ nghệ sĩ. Hai kỳ nghỉ của một người cách nhau ít nhất ${D.VACATION_GAP} ngày.`])),
      box('📋 Đánh giá thực tập sinh', li(['Cuối tháng 3, 6, 9, 12 (hoặc mỗi tháng, chỉnh ở app Công ty, thẻ Thực tập) các bạn được xếp lớp theo trung bình cộng của 5 chỉ số: thanh nhạc, vũ đạo, diễn xuất, ứng biến, ngoại hình.', ...D.CLASSES.map((c) => `<b>Lớp ${c}</b>: ${D.CLASS_INFO[c].name}, ${D.CLASS_INFO[c].min ? `trung bình từ ${D.CLASS_INFO[c].min}` : `trung bình dưới ${D.CLASS_INFO.D.min}`}.`), 'Hai kỳ liền ở lớp F, hoặc cả kỳ không tiến bộ, thì hai phòng ban xin Chủ tịch quyết định.', 'Đang ở nhóm T11, show sống còn hoặc nằm viện thì được miễn và giữ lớp cũ.'])),
      box('🎂 Kỷ niệm debut & goods', li(['Đúng ngày debut mỗi năm có thể livestream, ra fan song hoặc mở triển lãm ảnh cùng fansite.', `Tháng 11 và 12 mở bán Season's Greetings và photocard ở Phở bò, thẻ Goods. Ngoại hình và độ gắn bó của fandom quyết định doanh số.`])),
      box('👗 Stylist & Phòng Tạo Hình', li([`Trước họp báo phim, thảm đỏ, ra sân bay và sự kiện quốc tế, chọn phong cách cho nghệ sĩ. Thuê ngoài ${U.moneyShort(D.STYLIST_FREE.fee)} mỗi người.`, `Từ cấp ${D.STYLE_ROOM_LEVEL} có Phòng Tạo Hình và tuyển được stylist cố định, chỉ còn tốn tiền thuê đồ và mở thêm bảng phối cho album.`])),
      box('☕ Quán cà phê & nhãn hàng nước ngoài', li([`Từ cấp ${D.CAFE_MIN_LEVEL}, mua đứt tòa nhà thì mở được quán cà phê tầng trệt (app Nhà đất).`, 'Nhãn hàng nước ngoài không có trên bản đồ, chỉ gửi thư mời qua Trưởng phòng Quản lý nghệ sĩ khi nghệ sĩ đủ danh tiếng, đủ fan hoặc nói được tiếng nước đó.'])),
      box('🤝 Hợp tác khác công ty', li(['Thân từ 5 tim, là người nhà, đang hẹn hò hoặc vợ chồng thì mời được song ca, quay chung MV hay đại nhạc hội. Bấm Hợp tác ở tab Quan hệ.', 'Thành công thì cả hai bên thêm fan và hai công ty thân nhau hơn.'])),
      box('🎓 Giải nghệ & Phòng Truyền thống', li(['Nghệ sĩ lớn tuổi, đã kết hôn hoặc quá mệt có thể xin giải nghệ. Mời ở lại làm huấn luyện viên, quản lý, nhạc sĩ hoặc trưởng phòng.', `Phòng Truyền thống (trong Phòng CEO) giữ cúp, đĩa từ ${D.PLAQUES[0].copies.toLocaleString('vi-VN')} bản, mốc lượt nghe và kỷ lục lưu diễn.`])),
    ].join('') },
    { key: 'calendar', icon: '📅', title: 'Lịch', body: () => [
      box('📅 Xếp lịch', li(['Vuốt ngang để xem các ngày. Chạm vào ô trống để thêm lịch cho nghệ sĩ ngày đó, chạm vào thanh lịch để xem chi tiết hoặc hủy.', 'Mỗi hàng chia theo buổi: thanh nằm cao hay thấp là buổi sáng, chiều hay tối. Chạm vào một ngày để xem và sửa từng buổi.', 'Thanh mảnh viền đứt là lịch công việc (quay phim, quảng cáo...). Thanh mờ "⏳ chưa xếp" là việc đã nhận nhưng chưa đưa vào lịch.', 'Ngày làm việc do đối tác / đoàn phim định sẵn. Chưa xếp vào Lịch thì tới ngày nghệ sĩ sẽ vắng mặt và bị phạt.', '📡 là lịch livestream buổi tối.'])),
      box('📚 Lớp ngoại ngữ', li([`Mỗi lớp kéo dài khoảng 2 tháng. Cần ${D.LANG_CLASS_SESSIONS} buổi để lên một bậc.`, 'Không chung ngôn ngữ thì hai người chỉ thân tối đa 2 tim. Nói được tiếng nơi diễn tour được cộng 20% vé.'])),
    ].join('') },
    { key: 'partners', icon: '🤝', title: 'Đối tác & việc', body: () => {
      const H = D.HARD || {};
      const rows = [1, 2, 3, 4].map((t) => { const ps = D.PARTNERS.filter((p) => p.tier === t); const f = ps.map((p) => p.req.fans); const r = ps.map((p) => p.req.rep); return [`Cấp ${t}`, `${fm(Math.min(...f))}–${fm(Math.max(...f))}`, `${Math.min(...r)}–${Math.max(...r)}`, t >= (H.debutTier || 9) ? 'Đã ra mắt' : 'Đã công khai']; });
      return [
        box('📋 Điều kiện nhận việc', li(['Mỗi đối tác yêu cầu fan, danh tiếng và chỉ số riêng (xem khi chạm vào đối tác ngoài bản đồ).', `Đối tác cấp ${H.debutTier} trở lên chỉ làm việc với nghệ sĩ đã ra mắt; đang dính scandal sẽ bị từ chối.`, `Mỗi nghệ sĩ giữ tối đa ${H.maxPendingJobs} hợp đồng chưa hoàn thành.`, `Tâm trạng dưới ${H.lowMood} thì không đi đàm phán được.`, 'Đối tác cấp 4 chỉ làm việc qua lời mời.'])),
        box('📊 Yêu cầu theo cấp đối tác', table(['Cấp', 'Fan', 'Danh tiếng', 'Trạng thái'], rows)),
        box('💬 Đàm phán', li([...D.NEGOTIATE.map((n) => `${n.label}: giá ×${String(n.mult).replace('.', ',')}, cơ hội khoảng ${Math.round(n.chance * 100)}% (danh tiếng, fan, ứng biến và uy tín cộng thêm).`), `Bị từ chối thì ${D.PARTNER_COOLDOWN} ngày sau mới gặp lại được.`, 'Bỏ lịch làm việc khiến các nhãn hàng ngại hợp tác một thời gian; xin lỗi công khai giúp đỡ hơn.'])),
      ].join('');
    } },
    { key: 'acting', icon: '🎭', title: 'Diễn xuất', body: () => {
      const C = D.HARD.casting;
      return [
        box('🎬 Điều kiện được gọi thử vai', table(['Vai', 'Fan', 'Danh tiếng', 'Diễn xuất'], [['Khách mời', fm(C.cameo.fans), C.cameo.rep, C.cameo.acting], ['Vai phụ', fm(C.sub.fans), C.sub.rep, C.sub.acting], ['Vai chính', fm(C.lead.fans), C.lead.rep, C.lead.acting], ['Diễn viên nhí', fm(C.child.fans), C.child.rep, C.child.acting]]) + `<p class="text-[11px]">Phim điện ảnh cần thêm ${fm(C.film.fans)} fan và ${C.film.rep} danh tiếng.</p>`),
        box('🎭 Thử vai & quay phim', li(['Buổi thử vai mất 1 buổi (2 giờ), có thể đỗ hoặc trượt. Diễn xuất, danh tiếng, ngoại hình và định hướng diễn viên giúp dễ đỗ hơn. Đỗ rồi vẫn có quyền từ chối.', 'Diễn viên nhí (dưới 18) và diễn viên trưởng thành có vai riêng.', `Phim truyền hình: ${D.EPISODES_PER_MONTH} tập = 1 tháng quay. Điện ảnh: 3 tháng đến 3 năm, kèm cine tour sau khi ra rạp.`, `Nhận vai xong phải xếp lịch quay vào app Lịch, vắng ${D.FILM_ABSENT_LIMIT} buổi là bị thay vai.`, `Quay 2–3 phim cùng một thời điểm (lịch quay trùng nhau hơn ${D.FILM_OVERLAP_OK} ngày): danh tiếng −${D.MULTI_FILM_REP} và bị chê "chạy show". Nhận nhiều phim cùng lúc mà lịch quay lệch nhau, hoặc chỉ trùng tối đa ${D.FILM_OVERLAP_OK} ngày, thì không sao.`, 'Đóng máy xong phim vào hậu kỳ (cameo 1–2 tháng, phim bộ 2–6 tháng, điện ảnh 3–12 tháng), có họp báo rồi mới lên sóng. Kết quả và fan mới chỉ đến khi phim phát sóng.'])),
      ].join('');
    } },
    { key: 'music', icon: '🎵', title: 'Âm nhạc & nhóm', body: () => [
      box('👥 Nhóm nhạc', li([`Nhóm nhạc nam hoặc nữ từ ${D.GROUP_MIN} đến ${D.GROUP_MAX} thành viên.`, 'Nhóm từ 5 người trở lên lập được unit (tối đa một nửa số thành viên). Nhóm 2–4 người không lập unit.', 'Chạm vào thành viên để xem hồ sơ đầy đủ.'])),
      box('📸 Tạo hình album & ảnh bìa', li(['Trong app Âm nhạc, thẻ Thu âm, mục Tạo hình và ảnh bìa: chạm vào từng người để chọn đồ sân khấu, có thể cho cả nhóm mặc đồng bộ.', `Bấm Chụp ảnh bìa để chọn phông nền, đội hình, dáng và nét mặt (tối đa ${G.Photo.MAX} người). Album đang sản xuất vẫn chụp lại được.`, 'Ảnh bìa hiện khi phát hành và đi kèm bài hé lộ, bài quảng bá trên Phở bò.'])),
      box('💿 Album', li(['Chất lượng album phụ thuộc bài hát, phối khí, phần thể hiện, MV và thiết bị phòng thu.', 'Album từ 78/100 được cộng danh tiếng; dưới 35/100 bị chê và có thêm antifan.', 'Doanh số đĩa và lượt nghe được công bố mỗi tuần sau khi phát hành.', 'Micro phòng thu ở Cửa hàng hoặc nhà tài trợ giúp album kế tiếp hay hơn.'])),
    ].join('') },
    { key: 'stage', icon: '🎤', title: 'Sân khấu & tour', body: () => {
      const ents = debutedEnts();
      return [
        box('🎤 Sân khấu', li(['Fan cứng và độ gắn bó của fandom quyết định tỷ lệ bán vé. Có fandom thì bán thêm lightstick tại sân khấu.'])),
        box('🌍 Điều kiện tour', table(['Tour', 'Fan', 'DT', 'Album'], D.TOUR_KEYS.map((k) => { const t = D.TOURS[k]; return [`${t.icon} ${t.name}`, fm(t.fans), t.rep, t.albums || 0]; })) + li([`Phải hoàn thành tour cấp thấp hơn trước khi đi tour cấp cao.`, `Hai tour cách nhau ít nhất ${D.TOUR_REST} ngày; thể lực trung bình từ ${D.TOUR_MIN_STAMINA}; không dính scandal.`, `Thành viên nói được tiếng nơi diễn (mức khá trở lên): +${Math.round(D.TOUR_LANG_BONUS * 100)}% vé và fan quốc tế ở điểm đó. Đêm diễn hao thể lực nặng.`, 'Ba mức đầu tư: Tiết kiệm, Tiêu chuẩn, Hoành tráng. Đầu tư càng lớn thì vé và danh tiếng càng tốt, nhưng dễ lỗ nếu fan chưa đủ.'])),
        ents.length ? box('📋 Nghệ sĩ của bạn', table(['Nghệ sĩ', 'Tour kế tiếp'], ents.map((e) => { const k = D.TOUR_KEYS.find((x) => G.Tours.reqMiss(e, x).length) || null; return [U.esc(F().name(e)), k ? `${D.TOURS[k].name}: ${ok(G.Tours.reqMiss(e, k))}` : '<span class="text-[#2F8F5B]">Đi được mọi tour</span>']; }))) : '',
      ].join('');
    } },
    { key: 'broadcast', icon: '📺', title: 'Truyền hình', body: () => {
      const R = D.REALITY, SR = D.SURVIVAL_REQ;
      return [
        box('📺 Show thực tế', li([`Khách mời (1–2 ngày): từ ${fm(R.guest.minFans)} fan, danh tiếng ${R.guest.minRep}, ứng biến ${R.guest.minImprov}; hai lần làm khách mời cách nhau ${R.guest.gap} ngày.`, `Khách mời cố định (quay mỗi tuần một ngày): đã ra mắt, từ ${fm(R.fixed.minFans)} fan, danh tiếng ${R.fixed.minRep}, ứng biến ${R.fixed.minImprov}.`, `Nhà đài chỉ mời người đủ tiếng: dưới ${fm(D.REALITY_OFFERS[0].fans)} fan sẽ không có lời mời nào, càng nổi càng nhiều lời mời. Lời mời đổi mỗi tuần.`, 'Đang dính scandal thì nhà đài không mời.', 'Ứng biến tốt thì được khen và có thêm fan thường, kém thì dễ bị chê.'])),
        box('⚔️ Show sống còn', li([`Bản thực tập sinh: tập ít nhất ${SR.trainee.days} ngày, Hát + Nhảy trung bình từ ${SR.trainee.skill}; tối đa 3 người, ở trại suốt mùa (72 thí sinh).`, `7 vòng thi: ${G.D.SURVIVAL_PLAN.trainee.map((r) => r.name + (r.cut ? ` (còn ${r.cut})` : '')).join(' → ')}.`, 'Mỗi tuần: thứ 1–4 tập luyện, thứ 5–6 ghi hình sân khấu, ngày cuối chờ công bố thứ hạng. Xem vòng thi, việc đang làm và hạng tạm thời trong hồ sơ, lịch và mục Truyền hình.', `Bản ca sĩ / nhóm: từ ${fm(SR.idol.fans)} fan, danh tiếng ${SR.idol.rep}; mỗi mùa gửi một nghệ sĩ hoặc một nhóm, ghi hình 2 ngày mỗi tuần.`, 'Xếp hạng mỗi tuần theo kỹ năng, ngoại hình, ứng biến và lượng fan; bị loại sớm dễ bị chê.'])),
        box('🌟 Nhóm dự án T11', li(['Top 11 chung cuộc của show thực tập sinh ra mắt nhóm dự án T11, hoạt động 6 tháng. Các mùa sau lần lượt là T11 - 2, T11 - 3…', 'Thành viên của công ty vắng mặt suốt thời gian này: không xếp lịch được, không vào phòng tập, hiện nhãn "Đang hoạt động nhóm dự án T11 – còn X tháng".', 'Mỗi tuần fan, danh tiếng và độ gắn bó fandom tăng đều; công ty được chia lợi nhuận lịch trình.', `Nhóm phát hành 1–2 album/EP, công ty nhận ${Math.round(G.D.PROJECT_GROUP.share * 100)}% doanh thu cho mỗi thành viên của mình.`, 'Nhóm và album được xét đề cử Tân binh, Nhóm nhạc xuất sắc, Album/Bài hát của năm.', 'Hết 6 tháng nhóm tan rã, thành viên trở về với toàn bộ fan, danh tiếng, nhật ký và giải thưởng.'])),
        box('📡 Livestream', li(['Livestream vào buổi tối 20:00, dài 1–2 giờ, ít hao sức, không đụng tới bốn buổi ban ngày. Người dưới 18 tuổi livestream vào buổi chiều.', 'Tăng fan cứng và độ gắn bó của fandom. Ứng biến cao dễ có khoảnh khắc lan truyền; ứng biến quá thấp đôi khi lỡ lời.', 'Người đang theo nội quy ngủ sớm không livestream được.'])),
      ].join('');
    } },
    { key: 'awards', icon: '🏆', title: 'Giải thưởng', body: () => [
      box('📅 Mùa giải', li([`Có ${D.AWARDS.length} giải xoay vòng, mỗi năm chỉ tổ chức 3 lễ trong tháng 12. Đề cử công bố ngày ${D.AWARD_NOM_DAY.d}/${D.AWARD_NOM_DAY.m}.`, 'Các giải xét sản phẩm trong 2 năm gần nhất. Riêng Phượng Hoàng Lửa xét cả chặng 4 năm.', `Mỗi giải có điều kiện riêng tùy là giải âm nhạc, điện ảnh hay truyền hình. Phải đủ hết mới được xét, sau đó còn phải vượt ${D.AWARD_RULES.rivals} ngôi sao gạo cội để vào top 5 đề cử. Mỗi hạng mục nhiều nhất ${D.AWARD_RULES.maxMine} đề cử cùng công ty.`, 'Lễ càng danh giá thì đối thủ càng mạnh. Ai đã nhận một giải trong đêm sẽ khó nhận thêm giải nữa ở cùng lễ.', 'Người dự lễ trả phí làm tóc, trang điểm, trang phục và mất 10 thể lực. Vắng mặt thì rất khó thắng, nhất là ở giải bình chọn.'])),
      ...D.AWARDS.slice().sort((a, b) => a.prestige - b.prestige).map((d) => box(`${G.AwardArt.label(d.name)} · ${d.cycle}`, `<p class="text-[11px] text-ink/60">${D.AWARD_KIND[d.kind].icon} ${D.AWARD_KIND[d.kind].name} · ${D.AWARD_RANK[d.prestige]} · ngày ${d.day}/12 · phí dự lễ ${U.moneyShort(d.fee)}/người. ${U.esc(d.desc)}</p><p><b>Điều kiện xét:</b> ${d.gate.map((g) => U.esc(g.text)).join('; ')}.</p>` + li(d.cats.map((c) => `${c.grand ? '👑 ' : ''}<b>${U.esc(c.name)}</b>: ${U.esc(G.Awards.reqText(c.by))}`)) + (G.state ? `<button class="btn btn-sm w-full" data-award="${d.key}">👥 Ai trong công ty đã đủ điều kiện?</button>` : ''))),
    ].join('') },
    { key: 'fans', icon: '💖', title: 'Fan & fansite', body: () => {
      const R = D.FANSITE_REQ;
      const s = G.state;
      const ents = s ? [...s.artists.filter((a) => a.status === 'debuted' || a.publicized), ...s.groups.filter((g) => g.status === 'debuted')] : [];
      return [
        box('💖 Fan', li(['Fan tăng chậm theo danh tiếng, độ chăm chỉ và tương tác. Fan cứng mua album, vé concert và lightstick. Antifan làm chậm mọi thứ.', 'Fandom được lập khi đủ fan; độ gắn bó tăng nhờ livestream, quà cảm ơn và sản phẩm đều đặn.'])),
        box('📸 Điều kiện lập fansite', li(['Đã ra mắt và có fandom.', `Trạm đầu tiên cần ${fm(D.FANSITE_LEVELS[0])} fan và ${fm(R.core)} fan cứng; mỗi trạm sau cần mốc fan cao hơn (${D.FANSITE_LEVELS.slice(1).map(fm).join(', ')}) và thêm ${fm(R.core)} fan cứng.`, `Fandom gắn bó từ ${R.loyalty}, danh tiếng từ ${R.rep}, có hoạt động trong ${R.activeDays} ngày gần đây, không dính scandal.`, 'Đủ điều kiện rồi fan vẫn cần thời gian để lập trạm. Fansite tạm nghỉ hoặc đóng cửa khi có scandal hoặc đám cưới gây tranh cãi.'])
          + (ents.length ? table(['Nghệ sĩ', 'Trạm tiếp theo'], ents.map((e) => [U.esc(F().name(e)), ok(G.Media.fansiteMiss(e))])) : '')),
        box('📢 Fan chỉ trích công ty', li([`Nghệ sĩ ${D.NEGLECT_DAYS} ngày không có việc, nhập viện nhiều lần vì quá sức, không có phòng ký túc xá hoặc công ty im lặng trước scandal: fan sẽ lên tiếng.`, 'Uy tín công ty giảm khiến đối tác khó đồng ý hơn. Sửa nguyên nhân thì fan dịu lại.'])),
      ].join('');
    } },
    { key: 'pho', icon: '📱', title: 'Phở bò & báo', body: () => [
      box('📱 Phở bò', li(['Chỉ sau khi đăng bài "Công khai thực tập sinh", bạn ấy mới bắt đầu có fan và nhận được việc.', 'Mỗi nghệ sĩ/nhóm có 1 bài mỗi ngày. Lúc chưa nổi, bài đăng có thể không có lượt thích nào.', 'Bình luận tiêu cực: trả lời khéo thì được khen, nói gắt dễ thành lùm xùm. Bỏ qua cũng là một lựa chọn.', 'Tuần đầu ra nhạc và lúc phim đang chiếu có thể đăng bài quảng bá sản phẩm.', 'Tab "Báo & fansite" gom tin của 10 trang báo và các fansite.'])),
      box('📰 Báo tháng', li(['Báo phát hành mỗi tháng một số vào ngày 1, tổng hợp tin nổi bật tháng trước.'])),
    ].join('') },
    { key: 'people', icon: '🧑‍💼', title: 'Nhân sự & ký túc xá', body: () => [
      box('✦ Tài năng', li([`Tài năng bẩm sinh rất hiếm: khoảng ${Math.round(D.TALENT_CHANCE * 100)}% ứng viên có, mỗi người tối đa một.`, 'Có tài năng ở kỹ năng nào thì kỹ năng đó luôn cao nhất trong các kỹ năng của người đó, và mỗi buổi tập có lúc tăng tới +2.'])),
      box('🎭 Hướng hoạt động', li(['Mỗi người có hướng riêng: ca sĩ, diễn viên hoặc cả hai, nghiêng theo năng lực và tài năng. Với thực tập sinh, hướng này chỉ hiện trong hồ sơ. Lời thoại, nhật ký, bài đăng cũng theo hướng đó.', 'Khi ký hợp đồng ra mắt, công ty có thể đổi hướng. Diễn viên được xếp vào nhóm nhạc sẽ thành ca sĩ & diễn viên.', 'Công ty khác cũng có nhóm nhạc, xem trong app Đối thủ.'])),
      box('🌱 Thực tập sinh', li([`Tuổi tối thiểu ${D.MIN_TRAINEE_AGE}. Chờ ra mắt quá ${Math.round(D.TRAINEE_PATIENCE_DAYS / 30)} tháng, thực tập sinh có thể xin rời công ty.`, 'Quản lý tự cho nghỉ khi thể lực thấp, tự xếp lịch tập cho ngày trống và giảm hao sức khi đi làm.'])),
      box('🏠 Ký túc xá', li(['Chọn một người rồi chạm vào phòng để chuyển. Phòng chỉ xếp cùng giới tính.', 'Ở chung lâu sẽ thân nhau hơn một chút, tăng khá chậm; thỉnh thoảng có cuộc trò chuyện tối ở phòng.', `Không có phòng: mỗi sáng hồi ít hơn ${D.NO_DORM_PENALTY} thể lực và fan có thể trách công ty.`])),
    ].join('') },
    { key: 'life', icon: '👨‍👩‍👧', title: 'Gia đình & đời sống', body: () => [
      box('👨‍👩‍👧 Người thân', li([`Không phải ai cũng có người thân trong nghề: chỉ khoảng ${Math.round(D.FAMILY_MAX_SHARE * 100)}% người trong làng giải trí, mỗi người tối đa một mối quan hệ.`, 'Nhãn gia đình hiện cạnh tim ở tab Quan hệ. Người thân có thể về thăm nhà cùng nhau (2 triệu, mỗi tháng một lần).'])),
      box('💍 Hôn nhân', li([`Hai người yêu nhau giữ 10 tim liên tục ${D.MARRIAGE_DAYS} ngày sẽ xin phép cưới (nam từ ${D.MARRIAGE_AGE.Nam}, nữ từ ${D.MARRIAGE_AGE['Nữ']} tuổi).`, 'Giữ được 10 tim rất hiếm: hai người dễ giận nhau và tụt tim, nhất là khi áp lực cao hoặc tâm trạng kém. Cho nghỉ ngơi đủ thì dễ giữ hơn.', 'Nghệ sĩ từ 20 tuổi có thể yêu và cưới người ngoài ngành. Báo chí giữ kín tên người đó.', `Đồng ý: công ty lo đám cưới ${U.money(D.WEDDING_COST)}, fan idol có thể hụt hẫng. Phản đối: buồn, có thể chia tay, bị lộ hoặc đòi chấm dứt hợp đồng.`])),
      box('🚨 Vi phạm pháp luật', li(['Các vụ như say rượu lái xe, quấy rối, trốn thuế, cờ bạc… rất hiếm và chỉ xảy ra với người từ 18 tuổi. Sau 2–5 tuần sẽ có kết luận chính thức.', 'Nếu có vi phạm: nộp phạt và chọn tạm ngừng hoạt động, vẫn cho hoạt động (mất nhiều fan, giảm uy tín) hoặc chấm dứt hợp đồng.', 'Nếu được minh oan: phần lớn fan và danh tiếng quay lại.'])),
      box('📏 Chiều cao (dưới 18 tuổi)', li([...['nutrition', 'sports', 'sleep'].map((k) => `${D.HEIGHT_PLANS[k].icon} ${D.HEIGHT_PLANS[k].name}: ${D.HEIGHT_PLANS[k].desc}`), 'Ba kế hoạch dùng chung được. Chiều cao đo vào cuối tháng; đủ 18 tuổi thì tự khóa.'])),
      box('🤝 Nghệ sĩ công ty khác', li(['Nghệ sĩ của bạn quen người ngoài khi đi làm chung, đóng chung phim, quay chung show, bình luận qua lại trên Phở bò, hoặc vì là người thân, đồng hương, bạn học, đồng nghiệp cũ. Lý do hiện ở tab Quan hệ.', 'Thực tập sinh của công ty khác không công khai, chỉ biết khi họ ra mắt.'])),
    ].join('') },
    { key: 'message', icon: '💬', title: 'Tin nhắn', body: () => box('💬 Tin nhắn', li(['Nghệ sĩ nhắn cho bạn khi mệt, buồn, nhớ nhà, có chuyện với bạn cùng phòng, sắp đi làm hay chỉ muốn hỏi thăm. Càng thân càng hay nhắn.', 'Cách trả lời ảnh hưởng tâm trạng, thể lực và độ thân thiết. Có lựa chọn tốn tiền nhưng hiệu quả hơn.', 'Mỗi ngày được chủ động nhắn hỏi thăm mỗi người một lần.'])) },
    { key: 'shop', icon: '🛍️', title: 'Cửa hàng', body: () => box('🛍️ Cửa hàng', li(['Hàng mua xong dùng ngay. Số lượng mỗi món làm mới vào đầu mỗi tuần.', 'Đồ luyện tập tăng chỉ số +2, mỗi người dùng một lần mỗi tháng.', 'Quà tặng làm nghệ sĩ vui và thân với bạn hơn. Gói quà cảm ơn fan tăng độ gắn bó của fandom.', 'Đồ cho công ty: micro phòng thu (album kế tiếp hay hơn), máy lọc không khí (mọi người vui hơn, uy tín công ty tăng).'])) },
  ];
  /* App điện thoại → mục sổ tay */
  Gd.APP_MAP = { calendar: 'calendar', bank: 'start', company: 'start', home: 'start', acting: 'acting', group: 'music', studio: 'music', stage: 'stage', broadcast: 'broadcast', awards: 'awards', fandom: 'fans', digital: 'v5', goods: 'v5', pho: 'pho', press: 'pho', recruit: 'people', trainee: 'people', dorm: 'people', estate: 'people', rivals: 'life', message: 'message', shop: 'shop' };

  Gd.open = function (key, notes) {
    let cur = Gd.SECTIONS.some((x) => x.key === key) ? key : 'start';
    const first = cur;
    const body = U.el(`<div class="space-y-2"><div class="tab-strip -mx-1 flex gap-1 overflow-x-auto pb-1" data-tabs role="tablist"></div><div class="text-cols space-y-2" data-body></div></div>`);
    const m = UI.modal({ title: 'ⓘ Sổ tay Chủ tịch', body, headClass: 'bg-sky2', className: 'modal-duo' });
    const render = () => {
      body.querySelector('[data-tabs]').innerHTML = Gd.SECTIONS.map((x) => `<button class="chip-select shrink-0 px-2 py-0.5 text-[11px]" role="tab" data-k="${x.key}" aria-pressed="${x.key === cur}">${x.icon} ${x.title}</button>`).join('');
      body.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { cur = b.dataset.k; render(); }));
      const sec = Gd.SECTIONS.find((x) => x.key === cur);
      body.querySelector('[data-body]').innerHTML = (notes && notes.length && cur === first ? `<div class="rounded-xl border-2 border-ink bg-butter p-2.5"><p class="mb-1 text-[13px] font-extrabold">📍 Ở màn hình này</p>${UI.noteList(notes)}</div>` : '') + sec.body();
      body.querySelectorAll('[data-award]').forEach((b) => (b.onclick = () => G.V4UI.awardInfo(b.dataset.award)));
      const act = body.querySelector(`[data-k="${cur}"]`);
      if (act) act.scrollIntoView({ block: 'nearest', inline: 'center' });
      m.body.scrollTop = 0;
    };
    render();
    return m;
  };
  Gd.button = (key, cls = '', root = null) => {
    const b = U.el(`<button class="icon-btn h-8 w-8 shrink-0 bg-sky2 font-serif text-[15px] font-extrabold italic ${cls}" aria-label="Sổ tay: hướng dẫn và điều kiện" title="Hướng dẫn & điều kiện">i</button>`);
    b.onclick = (e) => { e.stopPropagation(); Gd.open(key, root ? UI.notes(root) : null); };
    return b;
  };
})();
