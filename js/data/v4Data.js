/* V4: lễ trao giải cuối năm, quan hệ gia đình & hôn nhân, trò chuyện bạn cùng phòng, lưu diễn quốc tế,
   tăng chiều cao cho trẻ vị thành niên, sự kiện ngẫu nhiên, tài khoản báo chí & fansite trên Phở bò,
   truyền hình thực tế, show sống còn, livestream. Toàn bộ chữ trong game viết sẵn bằng tiếng Việt. */
(function () {
  const G = (window.G = window.G || {});
  const D = G.D;

  /* ================= HOẠT ĐỘNG MỚI TRÊN LỊCH ================= */
  Object.assign(D.ACTIVITIES, {
    growth: { name: 'Thể thao tăng chiều cao', short: 'Thể thao', stat: null, room: null, drain: 3, fee: 80000, color: '#B6E8F0', icon: '↑', growth: true, minor: true },
    reality: { name: 'Quay truyền hình thực tế', short: 'Thực tế', stat: 'improv', room: null, drain: 5, color: '#FFD6A5', icon: '📺', work: true },
    survival: { name: 'Ghi hình show sống còn', short: 'Sống còn', stat: 'dance', room: null, drain: 6, color: '#FFB5B5', icon: '⚔', work: true },
    tour: { name: 'Lưu diễn', short: 'Lưu diễn', stat: 'vocal', room: null, drain: 7, color: '#FFC3E1', icon: '✈', work: true },
    award: { name: 'Dự lễ trao giải', short: 'Lễ trao giải', stat: 'visual', room: null, drain: 4, color: '#FFE48A', icon: '🏆', work: true },
    wedding: { name: 'Tổ chức đám cưới', short: 'Đám cưới', stat: null, room: null, drain: 2, color: '#FFE6EF', icon: '💍', work: true },
  });
  D.ACTIVITY_KEYS.splice(D.ACTIVITY_KEYS.indexOf('rest'), 0, 'growth');
  D.SLOT_LABEL = D.SLOT_LABEL || {};
  Object.assign(D.SLOT_LABEL, { reality: 'Quay thực tế', survival: 'Ghi hình sống còn', tour: 'Lưu diễn', award: 'Lễ trao giải', wedding: 'Đám cưới' });

  /* ================= 1. LỄ TRAO GIẢI CUỐI NĂM ================= */
  D.AWARD_NOM_DAY = { m: 11, d: 24 }; // công bố đề cử tuần cuối tháng 11
  /* Khóa (key) giữ nguyên từ bản đầu để bản lưu cũ còn đọc được: melody = Giai Điệu Hồng, kite = Cây Tre Vàng, dragon = Rắn Xanh */
  D.AWARDS = [
    {
      key: 'melody', kind: 'music', name: 'Giải Giai Điệu Hồng', short: 'Giai Điệu Hồng', day: 11, color: '#FF9DB0', prestige: 2, fee: 18000000,
      desc: 'Hội đồng chuyên môn chấm: giọng hát, sáng tác và chất lượng album.',
      cats: [
        { key: 'album', name: 'Album của năm', by: 'albumQ' },
        { key: 'vocal', name: 'Giọng ca xuất sắc', by: 'vocal' },
        { key: 'writer', name: 'Ca sĩ – nhạc sĩ', by: 'writer' },
        { key: 'dance', name: 'Vũ đạo của năm', by: 'dance' },
        { key: 'concert', name: 'Đêm nhạc của năm', by: 'concert' },
      ],
    },
    {
      key: 'youth', kind: 'music', name: 'Giải Làn Sóng Trẻ', short: 'Làn Sóng Trẻ', day: 18, color: '#7ED6F0', prestige: 1, fee: 12000000, popular: true,
      desc: 'Do khán giả bình chọn: lượng fan, doanh số album và độ phủ sóng trên Phở bò.',
      cats: [
        { key: 'fav', name: 'Nghệ sĩ được yêu thích nhất', by: 'fans' },
        { key: 'sales', name: 'Album bán chạy nhất', by: 'sales' },
        { key: 'viral', name: 'Hiện tượng Phở bò', by: 'viral' },
        { key: 'fandom', name: 'Fandom của năm', by: 'fandom' },
        { key: 'clean', name: 'Nghệ sĩ được lòng công chúng', by: 'clean' },
      ],
    },
    {
      key: 'star', kind: 'music', name: 'Giải Ngôi Sao Âm Nhạc', short: 'Ngôi Sao Âm Nhạc', day: 27, color: '#B79CFF', prestige: 3, fee: 30000000,
      desc: 'Lễ trao giải danh giá nhất năm, kết hợp chuyên môn và độ phổ biến. Có giải Daesang.',
      cats: [
        { key: 'rookie', name: 'Tân binh của năm', by: 'rookie' },
        { key: 'song', name: 'Bài hát của năm', by: 'streams' },
        { key: 'stage', name: 'Sân khấu xuất sắc', by: 'stage' },
        { key: 'versatile', name: 'Nghệ sĩ đa năng', by: 'versatile' },
        { key: 'daesang', name: 'Nghệ sĩ của năm (Daesang)', by: 'allround', grand: true },
      ],
    },
    {
      key: 'kite', kind: 'film', name: 'Giải Cây Tre Vàng', short: 'Cây Tre Vàng', day: 13, color: '#F2C84B', prestige: 2, fee: 15000000,
      desc: 'Tôn vinh phim truyền hình, diễn viên triển vọng và diễn viên nhí.',
      cats: [
        { key: 'drama', name: 'Phim truyền hình xuất sắc', by: 'dramaQ' },
        { key: 'tvactor', name: 'Diễn viên truyền hình xuất sắc', by: 'tvActor' },
        { key: 'tvsupport', name: 'Diễn viên phụ truyền hình', by: 'tvSupport' },
        { key: 'rising', name: 'Diễn viên triển vọng', by: 'rising' },
        { key: 'child', name: 'Diễn viên nhí xuất sắc', by: 'child' },
      ],
    },
    {
      key: 'redscreen', kind: 'film', name: 'Giải Màn Ảnh Đỏ', short: 'Màn Ảnh Đỏ', day: 20, color: '#E8505B', prestige: 1, fee: 12000000, popular: true,
      desc: 'Giải của khán giả: phim ăn khách, điện ảnh thương mại và độ nổi tiếng.',
      cats: [
        { key: 'box', name: 'Phim ăn khách nhất', by: 'box' },
        { key: 'favactor', name: 'Diễn viên được yêu thích nhất', by: 'actorFans' },
        { key: 'newface', name: 'Gương mặt điện ảnh mới', by: 'newFace' },
        { key: 'look', name: 'Gương mặt ăn ảnh nhất', by: 'screenVisual' },
      ],
    },
    {
      key: 'dragon', kind: 'film', name: 'Giải Điện Ảnh Rắn Xanh', short: 'Rắn Xanh', day: 29, color: '#5FB865', prestige: 3, fee: 30000000,
      desc: 'Giải điện ảnh danh giá nhất: chất lượng phim và tài diễn xuất.',
      cats: [
        { key: 'film', name: 'Phim điện ảnh hay nhất', by: 'filmQ' },
        { key: 'lead', name: 'Diễn viên chính xuất sắc', by: 'leadActing' },
        { key: 'support', name: 'Diễn viên phụ xuất sắc', by: 'subActing' },
        { key: 'devotion', name: 'Cống hiến cho điện ảnh', by: 'dedication' },
        { key: 'grand', name: 'Giải thưởng lớn (Daesang)', by: 'filmGrand', grand: true },
      ],
    },
  ];
  D.AWARD_FILLERS = {
    music: ['Hoàng Thiên Ca', 'Mây Lam', 'Rapper Đen Đá', 'Lily Trần', 'Nhóm Ngân Hà', 'Bảo Khang', 'Thùy Anh', 'Ban nhạc Gió Mùa', 'Hải Đăng', 'Ngọc Thảo'],
    film: ['Trần Quốc Vinh', 'Lê Hồng Nhung', 'Phạm Gia Bảo', 'Vũ Minh Thư', 'Nguyễn Thiên Ân', 'Đỗ Khánh Linh', 'Hoàng Nam Phong', 'Mai Phương Uyên', 'bé Su Su', 'bé Bin'],
    album: ['Mùa Hè Rực Rỡ', 'Thành Phố Không Ngủ', 'Gửi Em Ở Cuối Sông', 'Ký Ức Xanh', 'Nắng Tháng Ba', 'Đêm Sài Gòn', 'Hơi Thở Mùa Đông', 'Một Vòng Trái Đất'],
    song: ['Chạm Khẽ', 'Đi Qua Mùa Mưa', 'Lời Chưa Nói', 'Bay Lên', 'Thanh Xuân Ơi', 'Anh Đợi Em', 'Đèn Neon', 'Về Nhà Thôi'],
  };
  D.AWARD_NEWS = {
    noms: [
      ['Công bố đề cử 6 lễ trao giải cuối năm: {top} góp mặt ở nhiều hạng mục', 'Danh sách đề cử Giai Điệu Hồng, Làn Sóng Trẻ, Ngôi Sao Âm Nhạc, Cây Tre Vàng, Màn Ảnh Đỏ và Rắn Xanh chính thức lộ diện.'],
      ['Mùa giải thưởng chính thức bắt đầu, {top} là cái tên được nhắc nhiều nhất', 'Sáu lễ trao giải lớn sẽ lần lượt diễn ra trong tháng 12.'],
      ['Đề cử cuối năm gây bão: {top} cạnh tranh gay gắt với các đàn anh đàn chị', 'Fan các nhà đã bắt đầu "chạy vote" ngay sau khi danh sách được công bố.'],
    ],
    win: [
      ['{name} thắng "{cat}" tại {award}', 'Khoảnh khắc nhận giải khiến khán giả có mặt vỡ òa.'],
      ['{award}: {name} xuất sắc giành "{cat}"', 'Đây là cột mốc đáng nhớ trong sự nghiệp của {name}.'],
      ['Gọi tên {name}! "{cat}" của {award} đã có chủ', 'Bài phát biểu nhận giải được chia sẻ rầm rộ trên Phở bò.'],
    ],
    grand: [
      ['{name} giành Daesang tại {award}: đỉnh cao của một năm rực rỡ', 'Giải thưởng lớn nhất đêm nay chính thức thuộc về {name}.'],
      ['Daesang gọi tên {name}! {award} khép lại trong nước mắt hạnh phúc', '{name} cảm ơn {company} và người hâm mộ đã luôn đồng hành.'],
    ],
    carpet: [
      ['Thảm đỏ {award}: {name} hút mọi ống kính', 'Bộ trang phục của {name} được bình chọn đẹp nhất đêm nay.'],
      ['{name} khoe visual "đỉnh nóc" trên thảm đỏ {award}', 'Ảnh thảm đỏ của {name} lan truyền khắp Phở bò chỉ sau vài phút.'],
    ],
  };
  D.AWARD_SPEECH = [
    'Em cảm ơn {company}, cảm ơn sếp đã tin em ngay từ ngày đầu. Giải này là của {fandom} nữa!',
    'Thật sự em không nghĩ mình được gọi tên... Cảm ơn mọi người rất nhiều, em sẽ cố gắng hơn nữa.',
    'Cảm ơn đội ngũ đã thức trắng bao đêm cùng em. Và {fandom} ơi, mình làm được rồi!',
    'Em xin gửi giải thưởng này tới gia đình và sếp. Năm sau em hứa sẽ trở lại với sản phẩm tốt hơn.',
  ];

  /* ================= 2 & 5. GIA ĐÌNH & HÔN NHÂN ================= */
  D.FAMILY_TAGS = {
    sibling: { name: 'Anh/Chị/Em ruột', icon: '👫' },
    parent: { name: 'Cha/Mẹ', icon: '👪' },   // người kia là cha/mẹ của mình
    child: { name: 'Con', icon: '👪' },       // người kia là con của mình
    cousin: { name: 'Anh/Chị/Em họ', icon: '🧑‍🤝‍🧑' },
    spouse: { name: 'Vợ chồng', icon: '💍' },
    exspouse: { name: 'Vợ chồng cũ', icon: '💔' },
  };
  D.FAMILY_SPAWN = { candidate: 0.03, rival: 0.02, veteranParent: 0.015 }; // xác suất người mới có quan hệ gia đình với người đã có
  D.FAMILY_MAX_SHARE = 0.15; // tối đa ~15% người trong làng giải trí có người thân cùng nghề; mỗi người tối đa 1 mối quan hệ
  D.FAMILY_NEWS = {
    sibling: [['Thì ra {a} và {b} là anh chị em ruột!', 'Cư dân mạng phát hiện hai người có chung bố mẹ, nhan sắc đúng là "di truyền".'], ['Nhà có hai ngôi sao: {a} và {b} là anh chị em một nhà', 'Fan đào lại ảnh hồi nhỏ của hai người, dễ thương hết nấc.']],
    parent: [['{b} là con của {a}: "hổ phụ sinh hổ tử"', 'Thông tin khiến cả showbiz bất ngờ, {b} trước giờ chưa từng nhắc tới.'], ['Lộ diện quý tử nhà {a}: {b} theo nghiệp gia đình', 'Nhiều người nhận xét {b} giống {a} như đúc.']],
    cousin: [['{a} và {b} hóa ra là anh chị em họ', 'Hai người từng xuất hiện chung trong ảnh đám giỗ của gia đình.']],
    exspouse: [['{a} và {b} từng là vợ chồng?', 'Một tấm ảnh cưới cũ bất ngờ được đào lại khiến Phở bò dậy sóng.']],
  };
  D.FAMILY_TALK = {
    sibling: ['Hôm nay {other} lại lấy áo của em mặc mà không hỏi! Mai em lấy lại cả tủ luôn.', 'Ở nhà thì cãi nhau suốt nhưng thấy {other} được khen là em vui lắm.', 'Mẹ vừa gọi hỏi hai đứa có ăn uống đầy đủ không. Em báo cáo hộ {other} luôn rồi.'],
    parent: ['Bố/mẹ em ({other}) dặn đi làm phải lễ phép với mọi người. Em nhớ mà!', 'Người ta cứ so em với {other} hoài, em muốn được biết đến bằng tên của mình.'],
    child: ['Con nhà em ({other}) dạo này chăm tập lắm, nhìn mà thương.', 'Làm cha mẹ trong nghề này lo lắm sếp ạ, mong {other} được đối xử tử tế.'],
    cousin: ['Tết này em với {other} được về quê ăn Tết chung, vui ghê.', 'Hồi nhỏ em với {other} hay trốn ngủ trưa đi bắt chuồn chuồn đó.'],
    spouse: ['Về nhà có người chờ cơm, thấy mệt mấy cũng hết sếp ạ.', 'Hôm nay {other} nấu canh chua, em ăn ba bát luôn.'],
    exspouse: ['Gặp {other} ở hậu trường hơi ngại, nhưng tụi em vẫn chào nhau đàng hoàng.', 'Chuyện cũ qua rồi, em chỉ mong {other} sống tốt.'],
  };
  D.MARRIAGE_AGE = { Nam: 20, Nữ: 18 };
  D.MARRIAGE_DAYS = 30; // giữ 6 tim liên tục 30 ngày thì xin cưới
  D.WEDDING_COST = 80000000; // công ty mừng cưới & lo truyền thông
  D.MARRIAGE_TEXT = {
    ask: [
      'Sếp ơi... em có chuyện quan trọng muốn thưa. Em với {other} quen nhau cũng lâu rồi, tụi em muốn tiến tới hôn nhân. Mong sếp cho phép ạ.',
      'Sếp, em nghĩ kỹ rồi. Em muốn cưới {other}. Em biết sẽ có nhiều ý kiến, nhưng em mong được sếp ủng hộ.',
      'Em xin phép sếp một chuyện... Em và {other} định làm đám cưới. Em hứa công việc vẫn sẽ chu toàn như trước.',
    ],
    approve: ['Em cảm ơn sếp nhiều lắm! Em sẽ báo tin vui cho {other} ngay!', 'Thật hả sếp? Em... em vui quá. Cảm ơn sếp đã thương tụi em.'],
    oppose: ['Em hiểu rồi... Nhưng em vẫn buồn lắm sếp ạ.', 'Sếp nói vậy thì em biết làm sao bây giờ...'],
  };
  D.MARRIAGE_NEWS = {
    wedding: [['{a} và {b} chính thức về chung một nhà', 'Đám cưới diễn ra ấm cúng với sự chúc phúc của gia đình, đồng nghiệp và {company}.'], ['Tin vui showbiz: {a} kết hôn cùng {b}', 'Cặp đôi gửi lời cảm ơn người hâm mộ đã luôn ủng hộ chặng đường của hai người.']],
    divorce: [['{a} và {b} xác nhận đường ai nấy đi', 'Hai bên cho biết sẽ giữ mối quan hệ tôn trọng và mong mọi người không suy đoán.'], ['Cuộc hôn nhân của {a} và {b} chính thức khép lại', 'Thông tin khiến nhiều người hâm mộ tiếc nuối.']],
    oppose: [['Rộ tin {company} ngăn cản chuyện kết hôn của {a}', 'Phía công ty chưa lên tiếng, fan chia làm hai phe tranh cãi gay gắt.']],
  };

  /* ================= 3. TRÒ CHUYỆN BẠN CÙNG PHÒNG ================= */
  D.ROOMMATE = {
    sibling: [
      [['a', 'Ai ăn hết hộp bánh của em để trong tủ lạnh vậy?'], ['b', 'Ủa có tên em trên hộp đâu mà.'], ['a', 'Hồi nhỏ đã vậy giờ vẫn vậy!'], ['b', 'Thôi mai anh/chị mua bù, đừng méc mẹ nha.']],
      [['a', 'Tắt đèn đi, mai còn dậy sớm.'], ['b', 'Năm phút nữa thôi, đang coi dở.'], ['a', 'Lần nào cũng "năm phút" rồi coi tới khuya.'], ['b', 'Được rồi được rồi, tắt nè!']],
      [['b', 'Mẹ nhắn hỏi sao dạo này không gọi về.'], ['a', 'Bận quá... mai mình gọi chung nha.'], ['b', 'Ừ, để mẹ đỡ lo.']],
    ],
    friends: [
      [['a', 'Hôm nay tập mệt ghê, chân run luôn rồi.'], ['b', 'Nằm xuống đi, để mình bóp vai cho.'], ['a', 'Có cậu ở đây đỡ hẳn.'], ['b', 'Mai mình cố tiếp nha!']],
      [['b', 'Cậu có thấy dạo này mình hát bị chênh không?'], ['a', 'Có chút thôi, chắc tại mệt. Ngủ sớm là ổn.'], ['b', 'Nói thật nha, đừng an ủi suông.'], ['a', 'Thật mà. Mai tập chung với mình.']],
      [['a', 'Nói nhỏ nè, mình hơi áp lực vụ đánh giá tháng này.'], ['b', 'Ai cũng vậy hết. Mình ôn lại phần nhảy chung đi.'], ['a', 'Ừ, có bạn đồng hành vẫn đỡ hơn.']],
    ],
    tense: [
      [['a', '...'], ['b', 'Đồ của cậu để lấn sang bàn mình rồi đó.'], ['a', 'Ờ. Dọn liền.'], ['b', '(thở dài)']],
      [['b', 'Cậu bật nhạc nhỏ xíu được không?'], ['a', 'Mình đeo tai nghe rồi mà.'], ['b', 'Vẫn nghe thấy.'], ['a', 'Thôi được rồi.']],
    ],
    barrier: [
      [['a', 'Ăn... cơm... chưa?'], ['b', '(cười, giơ ngón cái) Ok, ok!'], ['a', 'Ăn rồi hả? Hay chưa?'], ['b', '(lấy điện thoại ra dịch) "Tôi đói bụng"'], ['a', 'À, vậy đi ăn mì nha!']],
      [['b', '(chỉ vào máy lạnh, làm điệu bộ run cập cập)'], ['a', 'Lạnh hả? Để mình tăng lên.'], ['b', 'Cảm... ơn!'], ['a', 'Nói tiếng Việt giỏi ghê đó!']],
    ],
    tired: [
      [['a', 'Mình hết pin rồi...'], ['b', 'Mình cũng vậy. Tắt đèn ngủ sớm đi.'], ['a', 'Ừ, chúc ngủ ngon.']],
      [['b', 'Lịch tuần này dày quá, mình mệt muốn khóc.'], ['a', 'Ráng chút nữa thôi, mình nói với quản lý xin nghỉ nửa ngày cho cậu.'], ['b', 'Cảm ơn nha...']],
    ],
    memo: {
      job: [['a', 'Hôm trước đi chụp cho {partner} vui không?'], ['b', 'Vui lắm, mà đứng tạo dáng mỏi muốn rụng chân.']],
      film: [['a', 'Phim "{title}" lên sóng rồi đó, mình coi tập đầu rồi!'], ['b', 'Thật hả? Diễn có kỳ không?'], ['a', 'Đỉnh luôn, mình nổi da gà.']],
      show: [['b', 'Hôm diễn {title} biển lightstick đẹp ghê ha.'], ['a', 'Ừ, mình vẫn còn nhớ cảm giác đó.']],
      scandal: [['a', 'Mấy bài báo kia đừng đọc nữa.'], ['b', 'Khó mà không đọc...'], ['a', 'Có mình ở đây. Qua hết thôi.']],
      absent: [['b', 'Vụ vắng mặt hôm trước, mình còn áy náy quá.'], ['a', 'Lần sau mình nhắc nhau xếp lịch kỹ hơn là được.']],
      release: [['a', '"{title}" ra rồi! Mình nghe lặp lại cả buổi.'], ['b', 'Nghe kỹ đoạn bridge nha, mình thu lại tới 20 lần đó.']],
      debut: [['b', 'Cuối cùng cũng ra mắt rồi... như mơ vậy.'], ['a', 'Từ giờ mình phải cố gấp đôi nha.']],
      tour: [['a', 'Đi lưu diễn về mà vẫn còn lệch múi giờ.'], ['b', 'Kể mình nghe ở {city} có gì vui đi!']],
    },
    mbti: {
      NF: ['Tối nay trăng đẹp ghê, tự nhiên muốn viết nhạc.', 'Mình mong sau này fan nhớ tới tụi mình như một kỷ niệm đẹp.'],
      NT: ['Mình vừa lên kế hoạch tập luyện ba tháng tới, cậu xem thử không?', 'Mình nghĩ màn chuyển đội hình ở điệp khúc có thể tối ưu hơn.'],
      SJ: ['Mai 6 giờ dậy nha, mình đặt báo thức rồi.', 'Mình dọn tủ đồ rồi, cậu xếp phần của cậu nữa nha.'],
      SP: ['Cuối tuần trốn đi ăn lẩu không?', 'Nãy mình nghĩ ra một điệu nhảy mới, coi nè!'],
    },
  };

  /* ================= 4. CONCERT LỚN & LƯU DIỄN THẾ GIỚI ================= */
  D.TOURS = {
    domestic: {
      name: 'Tour toàn quốc', region: 'Việt Nam', icon: '🇻🇳', cost: [300e6, 800e6], revenue: [600e6, 2e9], fans: 20000, rep: 0, prep: 7, gap: 3,
      stops: [['Hà Nội', 'Tiếng Việt'], ['TP. Hồ Chí Minh', 'Tiếng Việt'], ['Đà Nẵng', 'Tiếng Việt'], ['Hải Phòng', 'Tiếng Việt'], ['Cần Thơ', 'Tiếng Việt'], ['Nha Trang', 'Tiếng Việt']], n: 4,
    },
    sea: {
      name: 'Tour Đông Nam Á', region: 'Đông Nam Á', icon: '🌏', cost: [800e6, 1.5e9], revenue: [1.5e9, 3.5e9], fans: 50000, rep: 50, prep: 10, gap: 3,
      stops: [['Bangkok', 'Tiếng Thái'], ['Singapore', 'Tiếng Anh'], ['Kuala Lumpur', 'Tiếng Anh'], ['Manila', 'Tiếng Anh'], ['Jakarta', 'Tiếng Anh'], ['TP. Hồ Chí Minh', 'Tiếng Việt']], n: 5,
    },
    eastasia: {
      name: 'Tour Đông Á (Arena / Dome)', region: 'Đông Á', icon: '🏟️', cost: [1.5e9, 4e9], revenue: [3.5e9, 10e9], fans: 120000, rep: 65, prep: 12, gap: 3,
      stops: [['Seoul', 'Tiếng Hàn'], ['Tokyo', 'Tiếng Nhật'], ['Osaka', 'Tiếng Nhật'], ['Thượng Hải', 'Tiếng Trung'], ['Đài Bắc', 'Tiếng Trung'], ['Hồng Kông', 'Tiếng Trung'], ['Hà Nội', 'Tiếng Việt']], n: 6,
    },
    west: {
      name: 'World Tour Âu – Mỹ (Arena / Stadium)', region: 'Âu – Mỹ', icon: '🌍', cost: [3e9, 7e9], revenue: [7e9, 18e9], fans: 250000, rep: 80, prep: 14, gap: 4,
      stops: [['Los Angeles', 'Tiếng Anh'], ['New York', 'Tiếng Anh'], ['Toronto', 'Tiếng Anh'], ['London', 'Tiếng Anh'], ['Paris', 'Tiếng Pháp'], ['Berlin', 'Tiếng Anh'], ['Sydney', 'Tiếng Anh'], ['TP. Hồ Chí Minh', 'Tiếng Việt']], n: 7,
    },
  };
  D.TOUR_KEYS = ['domestic', 'sea', 'eastasia', 'west'];
  D.TOUR_SCALE = [
    { key: 'lean', name: 'Tiết kiệm', costK: 0, revK: 0.85, rep: 1, desc: 'Sân khấu gọn, chi phí thấp nhất.' },
    { key: 'std', name: 'Tiêu chuẩn', costK: 0.5, revK: 1, rep: 2, desc: 'Cân bằng giữa chi phí và trải nghiệm.' },
    { key: 'grand', name: 'Hoành tráng', costK: 1, revK: 1.15, rep: 4, desc: 'Màn hình LED khổng lồ, pháo hoa, vũ công đông đảo.' },
  ];
  D.TOUR_LANG_BONUS = 0.2;
  D.TOUR_NEWS = {
    announce: [['{name} công bố {tour} với {n} điểm diễn', 'Vé đợt đầu dự kiến mở bán trong tuần tới, fan quốc tế đã "săn" sẵn.'], ['Chính thức: {name} khởi động {tour}', 'Lịch trình trải dài {region}, hứa hẹn sân khấu hoành tráng chưa từng có.']],
    stop: [['{name} cháy vé tại {city}: {sold}% ghế được lấp đầy', 'Khán giả {city} hát theo từng câu, kể cả những bài không phải hit.'], ['Đêm diễn {city} của {name} khép lại trong tiếng hò reo', 'Ca khúc encore khiến cả khán phòng đứng dậy vỗ tay.']],
    lang: ['{name} gây bất ngờ khi chào khán giả {city} bằng {lang} cực chuẩn', 'Khán giả {city} xúc động vì {name} nói {lang} trôi chảy'],
    done: [['{name} khép lại {tour} thành công rực rỡ', 'Tổng cộng {sold} khán giả đã tới xem, doanh thu vượt kỳ vọng.']],
    support: ['Fan quốc tế của {name} gom tiền thuê màn hình quảng cáo chúc mừng tại {city}', 'Fandom {fandom} tặng xe cà phê cho ê-kíp tour ở {city}', 'Fan {city} chuẩn bị biển lightstick và khẩu hiệu bằng tiếng Việt chào đón {name}'],
  };

  /* ================= 6. TĂNG CHIỀU CAO (DƯỚI 18 TUỔI) ================= */
  D.HEIGHT_PLANS = {
    nutrition: { name: 'Chế độ dinh dưỡng tăng chiều cao', icon: '🥛', cost: 3000000, gain: [0.3, 0.5], desc: '3.000.000₫/tháng · +0,3 đến +0,5 cm mỗi tháng · thể lực hồi tốt hơn một chút' },
    sports: { name: 'Lịch thể thao (bơi, bóng rổ, giãn cơ)', icon: '🏀', gain: [0.4, 0.8], desc: 'Xếp hoạt động "Thể thao tăng chiều cao" trên Lịch · +0,4 đến +0,8 cm mỗi tháng tùy số buổi · hao chút thể lực' },
    sleep: { name: 'Nội quy ngủ sớm (trước 22:00)', icon: '🌙', desc: 'Không nhận lịch đêm (livestream, quay khuya) · hồi phục tốt hơn · tăng trưởng tự nhiên nhanh hơn' },
  };
  D.HEIGHT_SPORT_FULL = 8;  // số buổi/tháng để đạt hiệu quả tối đa
  D.HEIGHT_MAX = { Nam: 192, Nữ: 178 };

  /* ================= 8. TÀI KHOẢN BÁO CHÍ TRÊN PHỞ BÒ ================= */
  D.MEDIA = [
    { id: 'kenhsao', name: 'Kênh Sao 24h', icon: '⚡', color: '#FF7A59', tag: 'Tin nhanh' },
    { id: 'hongbien', name: 'Hóng Biến Showbiz', icon: '🍿', color: '#2F2F3A', tag: 'Tin đồn' },
    { id: 'gocnhin', name: 'Góc Nhìn Điện Ảnh & Nhạc Việt', icon: '🎞️', color: '#6B5B95', tag: 'Phê bình' },
    { id: 'demkhuya', name: 'Trạm Tin Đêm Khuya', icon: '🌙', color: '#1F2A44', tag: 'Ẩn ý' },
    { id: 'anhsao', name: 'Báo Điện Tử Ánh Sao', icon: '📰', color: '#3D7EAA', tag: 'Báo chính thống' },
    { id: 'thamdo', name: 'Thảm Đỏ & Thời Trang', icon: '👗', color: '#C2185B', tag: 'Thời trang' },
    { id: 'bxh', name: 'Bảng Xếp Hạng & Doanh Số', icon: '📊', color: '#2F8F5B', tag: 'Số liệu' },
    { id: 'hautruong', name: 'Hậu Trường & Thực Tập Sinh', icon: '🎒', color: '#E0A526', tag: 'Hậu trường' },
    { id: 'fandom247', name: 'Cộng Đồng Fandom 24/7', icon: '💞', color: '#F06292', tag: 'Fandom' },
    { id: 'quocte', name: 'Sóng Giải Trí Quốc Tế', icon: '🌐', color: '#00838F', tag: 'Quốc tế' },
  ];
  D.MEDIA_DAILY_MAX = 7;
  /* Tin thường (theo nhãn báo) được chuyển sang tài khoản phù hợp */
  D.MEDIA_ROUTE = {
    'Scandal': ['hongbien', 'kenhsao'], 'Tin nóng': ['kenhsao', 'anhsao'], 'Âm nhạc': ['bxh', 'gocnhin', 'anhsao'], 'Điện ảnh': ['gocnhin', 'bxh', 'anhsao'],
    'Biểu diễn': ['bxh', 'kenhsao'], 'Tân binh': ['hautruong', 'anhsao'], 'Sức khỏe': ['kenhsao'], 'Thị trường': ['anhsao'], 'Giải thưởng': ['anhsao', 'thamdo', 'kenhsao'],
    'Lưu diễn': ['quocte', 'bxh'], 'Truyền hình': ['kenhsao', 'hautruong'], 'Gia đình': ['anhsao', 'hongbien'], 'Fandom': ['fandom247'],
  };
  D.MEDIA_TPL = {
    kenhsao: ['⚡ NÓNG: {title}', '⚡ Vừa xong: {title}', '📌 Tin nhanh: {title}', '⚡ {title}. Cập nhật liên tục!'],
    hongbien: ['🍿 {title}. Hóng thêm nha cả nhà!', '👀 Có biến: {title}', '😱 {title}. Mọi người nghĩ sao?'],
    gocnhin: ['🎞️ Góc nhìn: {title}. Theo chúng tôi, đây là bước đi đáng chú ý.', '✍️ Nhận xét nhanh: {title}', '🎧 {title}. Điểm cộng là sự chỉn chu, điểm trừ là còn an toàn.'],
    anhsao: ['📰 {title}', '📰 Chính thức: {title}', '📰 {title}. Thông tin do phía công ty xác nhận.'],
    thamdo: ['👗 {title}', '📸 Khoảnh khắc thời trang: {title}', '👠 {title}. Phong cách lên hương thấy rõ!'],
    bxh: ['📊 {title}', '📈 Số liệu: {title}', '📊 Cập nhật bảng xếp hạng: {title}'],
    hautruong: ['🎒 {title}', '🎒 Chuyện hậu trường: {title}', '🌱 Gương mặt mới: {title}'],
    fandom247: ['💞 {title}', '💞 Fandom hôm nay: {title}', '🤝 {title}. Văn hóa fan đẹp quá!'],
    quocte: ['🌐 {title}', '✈️ {title}', '🌐 Tin quốc tế: {title}'],
    demkhuya: ['🌙 {title}', '🌙 Chỉ nói vậy thôi: {title}'],
  };
  D.BLIND_ITEMS = [
    '🌙 Một {gender} {role} có tên bắt đầu bằng chữ "{initial}" dạo này hay rời ký túc xá rất muộn. Ai hiểu thì hiểu.',
    '🌙 Nghe nói ở công ty {agencyInitial}... có hai người hay đi ăn riêng sau giờ tập. Chỉ nói vậy thôi.',
    '🌙 Một {role} đang lên đột nhiên bỏ theo dõi người cùng nhóm. Có chuyện gì đây?',
    '🌙 Một {gender} {role} họ {surname} sắp có tin vui. Chưa nói được nhiều đâu.',
    '🌙 Hậu trường một chương trình tuần trước căng thẳng lắm, có người bỏ về giữa chừng.',
    '🌙 Ai đó sắp được mời đóng chính một phim điện ảnh lớn. Đoán thử xem?',
  ];
  D.MEDIA_EXTRA = {
    review: {
      album: ['🎧 Review "{title}" của {name}: {verdict}', '🎞️ Nghe kỹ "{title}": {verdict}'],
      film: ['🎬 Review "{title}": diễn xuất của {name} {verdict}', '🎞️ Xem xong "{title}": {verdict}'],
      good: ['chỉn chu và có cá tính rõ ràng', 'vượt kỳ vọng, đáng nghe lại nhiều lần', 'tròn vai, có nhiều khoảnh khắc chạm tới cảm xúc'],
      mid: ['dễ nghe nhưng chưa có gì đột phá', 'ổn, nhưng vẫn còn an toàn', 'có tiến bộ, cần thêm một cú hích'],
      bad: ['khá thất vọng so với kỳ vọng', 'nhạt và thiếu điểm nhấn', 'còn gượng, cần trau dồi thêm'],
    },
    predict: ['🔮 Dự đoán {award}: "{cat}" nhiều khả năng gọi tên {name}', '🔮 Theo Góc Nhìn, {name} đang dẫn đầu cuộc đua "{cat}" tại {award}'],
    fanRank: ['💞 BXH sức mạnh fandom tháng này: 1. {a} · 2. {b} · 3. {c}', '💞 Top fandom hoạt động mạnh nhất tháng: {a}, {b}, {c}'],
    visual: ['📸 {name} hôm nay đi làm mà như đi thảm đỏ', '👗 Outfit sân bay của {name} được hỏi link liên tục'],
    trainee: ['🎒 Thực tập sinh {name} của {company} được khen vì luyện tập chăm chỉ', '🌱 Gương mặt chưa ra mắt {name} đang được chú ý vì visual sáng'],
    dorm: ['🎒 Nghe nói ký túc xá {company} tối nào cũng rộn ràng tiếng cười', '🏠 Hé lộ: {a} và {b} ở chung phòng, thân như anh em ruột'],
    global: ['🌐 Fan quốc tế khen {name} nói {lang} dễ thương', '🌐 Clip {name} giao lưu bằng {lang} gây sốt ở nước ngoài'],
  };

  /* ================= 9. FANSITE & TÀI KHOẢN FAN LỚN ================= */
  D.FANSITE_NAMES = ['Dear {name}', 'Trạm ảnh {name}', '{name} in Bloom', 'Focus on {name}', 'Sweet {name}', '{name} Daily', 'Ánh dương của {name}', '{name} Archive', 'Chỉ là {name} thôi', 'Moonlight {name}'];
  D.BIGFAN_NAMES = ['{name} Việt Nam Fanclub', 'Hội người thương {name}', '{name} Updates', 'Cộng đồng yêu {name}'];
  D.FANSITE_MIN_FANS = 10000;
  D.FANSITE_LEVELS = [10000, 40000, 120000, 300000, 700000]; // mỗi mốc thêm một trạm (tối đa 5)
  /* Điều kiện để fan lập fansite: đã ra mắt, có fandom, fan cứng đủ đông, fandom gắn bó, đang hoạt động đều */
  D.FANSITE_REQ = { core: 2500, loyalty: 45, rep: 25, activeDays: 45, chance: 0.05 };
  D.FANSITE_TPL = {
    preview: ['📸 Preview {date} · {sched}: {name} hôm nay đẹp quá trời 🥹', '📸 {date} {sched}. Preview trước, HD lên sau nha!', '📸 [Preview] {date} · {name} tại {sched}'],
    hd: ['🖼️ [HD] {date} · {sched}. Lưu thoải mái, nhớ ghi nguồn nha!', '🖼️ HD {date}: {name} {sched}. Ảnh này phải in ra treo tường!', '🖼️ [HD] {name} · {sched} · {date}'],
    legend: ['🔥 ẢNH HUYỀN THOẠI: {name} tại {sched} ({date}). Một khung hình là đủ!', '🔥 Bức ảnh này của {name} sẽ đi vào lịch sử fandom ({date})'],
    support: ['💐 Trạm mở dự án ủng hộ {name}: {project}. Ai muốn góp xem link ở bio nha!', '💐 Dự án {project} cho {name} đã đủ tiền! Cảm ơn mọi người ❤️'],
    rest: ['⏸️ Trạm xin tạm nghỉ một thời gian. Mong {name} vượt qua chuyện này.', '⏸️ Tạm ngưng cập nhật. Cảm ơn mọi người đã đồng hành.'],
    close: ['🚪 Trạm chính thức đóng cửa. Cảm ơn {name} vì những năm tháng đẹp.', '🚪 Đóng trạm. Không còn đủ niềm tin để tiếp tục nữa.'],
    reopen: ['🌤️ Trạm hoạt động trở lại! Nhớ {name} quá trời.'],
  };
  D.FANSITE_PROJECTS = ['xe cà phê cho đoàn phim', 'màn hình LED chúc mừng ở ga tàu điện', 'bảng quảng cáo sinh nhật ở trung tâm thương mại', 'quyên góp xây trường mang tên {name}', 'trồng rừng mang tên {name}', 'phát quà cho fan tại concert'];
  /* Chỉ trích công ty khi nghệ sĩ bị bỏ bê / đối xử không tốt */
  D.NEGLECT_DAYS = 75;
  D.CRITIC_REASON = {
    neglect: 'Nghệ sĩ quá lâu không có lịch trình, sản phẩm hay quảng bá.',
    overwork: 'Nghệ sĩ nhập viện nhiều lần vì làm việc quá sức.',
    dorm: 'Nghệ sĩ chưa được xếp phòng ký túc xá tử tế.',
    scandal: 'Công ty im lặng quá lâu trước tin đồn về nghệ sĩ.',
  };
  D.CRITICISM = {
    neglect: [
      '📢 #GiảiCứu{tag} {name} đã {days} ngày không có lịch trình. {company} định để nghệ sĩ "đóng băng" tới bao giờ?',
      '📢 Chúng tôi yêu cầu {company} công bố kế hoạch comeback cho {name}. Fan đã chờ quá lâu rồi!',
      '📢 #{tag}XứngĐángHơn Không quảng bá, không lịch trình, không sản phẩm. {company} có còn quan tâm {name} không?',
    ],
    overwork: [
      '📢 #BảoVệ{tag} {name} nhập viện {n} lần gần đây vì kiệt sức. {company} làm ơn sắp lịch cho người!',
      '📢 Lịch trình dày đặc khiến {name} gầy rộc. Fan yêu cầu {company} cho nghệ sĩ nghỉ ngơi ngay!',
    ],
    dorm: ['📢 Ký túc xá của {company} chật chội, {name} phải ở chung phòng quá đông. Nghệ sĩ cũng cần chỗ ở tử tế!'],
    scandal: ['📢 {company} im lặng quá lâu trước tin đồn về {name}. Fan cần một lời giải thích chính thức!', '📢 #{tag}CầnLờiGiảiThích {company} định để {name} một mình chịu trận sao?'],
    resolved: ['🤍 Cảm ơn {company} đã lắng nghe. Fan sẽ tiếp tục đồng hành cùng {name}!', '🤍 Thấy {name} có lịch trình trở lại rồi, nhẹ cả người.'],
  };

  /* Bình luận dưới bài của tài khoản báo chí / fansite */
  D.MEDIA_CMT = {
    news: ['Nhanh thật sự', 'Hóng thêm chi tiết nha ad', 'Tin này chuẩn không vậy?', 'Ủa mới hôm qua còn chưa nghe gì', 'Lưu lại đọc sau', 'Ad làm việc chăm ghê', 'Cuối cùng cũng có tin chính thức'],
    praise: ['Xứng đáng lắm luôn!', '{name} đỉnh thật sự', 'Tự hào quá trời', 'Đi một chặng đường dài rồi mới tới đây', 'Mong {name} giữ phong độ', 'Khóc thật chứ không đùa'],
    review: ['Đồng ý với bài review này', 'Mình thấy chấm hơi khắt khe', 'Nghe xong mới thấy đúng là vậy', 'Review công tâm, cảm ơn ad', 'Mình lại thích bài số 3 hơn'],
    blind: ['Đoán là ai rồi đó 👀', 'Chữ cái đầu này thì chỉ có một người thôi', 'Ad nói rõ hơn đi mà', 'Lại thả thính rồi', 'Đừng đoán bừa ảnh hưởng người ta nha'],
    fansite: ['Ảnh đẹp quá trạm ơi', 'Cảm ơn trạm đã vất vả', 'Xin phép lưu ảnh ạ 🥹', 'Góc này đỉnh thật', 'Trạm lên ảnh nhanh ghê', 'Visual này là thật hả trời'],
    legend: ['Ảnh này phải đóng khung', 'Một tấm ảnh nói thay ngàn lời', 'Lưu về làm hình nền liền', 'Trạm ơi in poster bán đi'],
    critic: ['Đồng ý! Công ty phải có trách nhiệm', 'Thương {name} quá', 'Ký tên ủng hộ', 'Mong công ty đọc được', 'Đã chia sẻ, mọi người cùng lên tiếng nha', 'Không thể im lặng mãi được'],
    criticDefend: ['Chắc công ty đang có kế hoạch, bình tĩnh chút', 'Đừng nóng quá mọi người ơi', 'Chờ thêm chút nữa xem sao'],
    fandom: ['Fandom mình giỏi quá', 'Góp một phần nhỏ nè', 'Văn hóa fan đẹp như vầy mới đáng tự hào', 'Đã chuyển khoản góp quỹ ạ'],
    global: ['Proud of you!', 'Fan nước ngoài cũng thương {name} lắm', 'Tự hào ghê', 'Đi xa rồi nhớ giữ sức nha'],
  };

  /* ================= 10. THỰC TẾ, SỐNG CÒN, LIVESTREAM ================= */
  D.REALITY_SHOWS = [
    { name: 'Lên Đường Thôi Nào', genre: 'du lịch' },
    { name: 'Đuổi Bắt Bảng Tên', genre: 'vận động' },
    { name: 'Nhà Mình Có Khách', genre: 'gia đình' },
    { name: 'Bếp Sao Đỏ Lửa', genre: 'nấu ăn' },
    { name: 'Một Ngày Làm Nông Dân', genre: 'trải nghiệm' },
    { name: 'Đố Vui Có Thưởng Sao', genre: 'trò chơi' },
    { name: 'Một Tuần Làm Lính', genre: 'thử thách' },
    { name: 'Ký Túc Xá Mở Cửa', genre: 'đời thường' },
  ];
  D.REALITY = {
    guest: { name: 'Khách mời (1–2 ngày)', days: [1, 2], pay: [8e6, 35e6], fans: 900, rep: 2, minFans: 0 },
    fixed: { name: 'Khách mời cố định', weeks: [8, 12], perEp: [12e6, 40e6], fans: 350, rep: 1, minFans: 3000 },
  };
  D.REALITY_MOMENTS = {
    good: ['{name} chọc cả đoàn cười nghiêng ngả với màn ứng biến bất ngờ', '{name} gây sốt vì tính cách "đời thật" dễ thương', 'Clip {name} lanh trí cứu cả đội trong {show} được chia sẻ chóng mặt'],
    mid: ['{name} xuất hiện ổn trong {show}, chưa có nhiều điểm nhấn', '{name} khá rụt rè ở tập mới của {show}'],
    bad: ['{name} bị chê "đơ" trong {show}, nói chuyện ngập ngừng', 'Khán giả {show} cho rằng {name} chưa hòa nhập được với dàn khách mời'],
  };
  D.SURVIVAL_SHOWS = {
    trainee: { name: 'Ngôi Sao Tương Lai', weeks: 10, desc: 'Thực tập sinh từ nhiều công ty tranh tài, top cuối được ra mắt nhóm dự án.', fee: 0, field: 30 },
    idol: { name: 'Đấu Trường Sân Khấu', weeks: 6, desc: 'Ca sĩ và nhóm nhạc đã ra mắt thi đấu theo vòng, khán giả bình chọn.', fee: 0, field: 12 },
  };
  D.SURVIVAL_ROUNDS = {
    trainee: ['Vòng đánh giá đầu vào', 'Vòng đối đầu nhóm', 'Vòng vị trí: Hát', 'Vòng vị trí: Nhảy', 'Vòng concept', 'Vòng sáng tác', 'Vòng loại trừ thứ nhất', 'Vòng bán kết', 'Vòng loại trừ thứ hai', 'Đêm chung kết'],
    idol: ['Vòng chào sân', 'Vòng hát lại hit của tiền bối', 'Vòng kết hợp', 'Vòng sân khấu đặc biệt', 'Vòng bán kết', 'Đêm chung kết'],
  };
  D.SURVIVAL_TEXT = {
    rank: ['Bảng xếp hạng tuần {week} "{show}": {name} đứng hạng {rank}', '"{show}" tuần {week}: {name} {move} lên hạng {rank}'],
    winTrainee: ['{name} giành hạng {rank} chung cuộc "{show}", chính thức góp mặt trong nhóm dự án', 'Hạng {rank} gọi tên {name}! Nhóm dự án của "{show}" chính thức lộ diện'],
    topTrainee: ['{name} dừng chân ở hạng {rank} "{show}" nhưng đã có lượng fan khổng lồ', 'Dù không vào nhóm dự án, {name} vẫn là "át chủ bài" debut của {company}'],
    winIdol: ['{name} vô địch "{show}"! Sự nghiệp bước sang trang mới', 'Ngôi vương "{show}" thuộc về {name}'],
    lowIdol: ['{name} bị loại sớm ở "{show}", fan tranh cãi về kết quả', 'Màn trình diễn hụt hơi của {name} ở "{show}" bị chỉ trích'],
  };
  D.PROJECT_GROUP_DAYS = 120; // nhóm dự án hoạt động ~4 tháng
  D.LIVESTREAM = {
    hours: [1, 2], drain: [2, 4],
    funny: ['{name} livestream quên tắt filter tai mèo suốt một tiếng', 'Livestream của {name} bị mèo nhà hàng xóm "chiếm sóng"', '{name} vừa nấu mì vừa hát, khán giả cười xỉu', '{name} đọc bình luận rồi trả lời bằng giọng miền Tây cực duyên'],
    slip: ['{name} lỡ miệng tiết lộ ngày comeback khi đang livestream', '{name} lỡ lời than mệt về lịch trình trên livestream, fan lo lắng', 'Câu nói đùa của {name} trên livestream bị cắt ghép gây hiểu lầm'],
    normal: ['{name} livestream trò chuyện cùng fan hơn một tiếng', 'Buổi livestream ấm áp của {name} kết thúc với hàng nghìn lời chúc ngủ ngon'],
  };

  /* ================= 7. SỰ KIỆN NGẪU NHIÊN ================= */
  D.RANDOM_EVENT_GAP = 6; // ít nhất 6 ngày mới có sự kiện tiếp theo
  D.RANDOM_EVENT_CHANCE = 0.16;
  D.SENIOR_STARS = ['Hoàng Thiên Ca', 'Mây Lam', 'Lê Hồng Nhung', 'Trần Quốc Vinh', 'Thùy Anh', 'Hải Đăng'];
  D.LAST_MINUTE_SHOWS = ['Gala Âm Nhạc Cuối Tuần', 'Đại nhạc hội Mùa Hè Xanh', 'Lễ hội Ánh Sáng Phố Biển', 'Chương trình truyền hình trực tiếp "Đêm Sao"'];
  D.LAST_MINUTE_ADS = ['nước tăng lực Sức Bật', 'mì ly Vị Ngon', 'trà sữa Mây Hồng', 'điện thoại Tia Chớp X'];
  D.SPONSORS = ['Âm Thanh Việt Pro', 'Studio Gear Sài Gòn', 'Micro Hoàng Gia', 'Loa Kiểm Âm Đông Á'];
})();

/* ===================================================================
   ĐỘ KHÓ: điều kiện nhận việc, thử vai, đề cử & giải thưởng
   =================================================================== */
(function () {
  const D = window.G.D;
  D.HARD = {
    maxPendingJobs: 2,        // mỗi nghệ sĩ tối đa 2 hợp đồng đối tác chưa hoàn thành
    debutTier: 2,             // đối tác cấp 2 trở lên chỉ làm việc với nghệ sĩ đã ra mắt
    scandalTier: 2,           // đang dính scandal: đối tác cấp 2 trở lên từ chối
    lowMood: 25,              // tâm trạng quá tệ thì không đi đàm phán được
    auditionBase: 0.16,       // tỷ lệ đậu thử vai cơ bản (trước kia 0,3)
    casting: {                // điều kiện tối thiểu để được gọi thử vai
      cameo: { fans: 500, rep: 5, acting: 15 },
      sub: { fans: 3000, rep: 15, acting: 30 },
      lead: { fans: 15000, rep: 35, acting: 50 },
      child: { fans: 1000, rep: 5, acting: 20 },
      film: { fans: 8000, rep: 30 },  // cộng thêm khi là phim điện ảnh
    },
  };
  // Đối tác khó tính hơn: yêu cầu fan gấp đôi, danh tiếng và chỉ số cao hơn theo cấp
  (D.PARTNERS || []).forEach((p) => {
    if (p.hardened) return;
    p.hardened = true;
    p.req.fans = Math.round(p.req.fans * (1.6 + p.tier * 0.35) / 100) * 100;
    p.req.rep = Math.min(95, p.req.rep + p.tier * 4);
    Object.keys(p.req.stat).forEach((k) => (p.req.stat[k] = Math.min(95, p.req.stat[k] + p.tier * 3)));
  });
  (D.NEGOTIATE || []).forEach((n) => { n.chance = { low: 0.85, std: 0.6, high: 0.28 }[n.key] ?? n.chance; });
  D.INVITE_CHANCE = 0.025;
  if (D.REALITY) {
    Object.assign(D.REALITY.guest, { minFans: 3000, minRep: 15, minImprov: 25, gap: 14 });
    Object.assign(D.REALITY.fixed, { minFans: 25000, minRep: 40, minImprov: 45 });
  }
  // Số lời mời show thực tế mỗi tuần theo lượng fan
  D.REALITY_OFFERS = [{ fans: 3000, n: [0, 0] }, { fans: 10000, n: [0, 1] }, { fans: 40000, n: [0, 2] }, { fans: 150000, n: [1, 2] }, { fans: Infinity, n: [1, 3] }];
  D.SURVIVAL_REQ = { trainee: { days: 60, skill: 35 }, idol: { fans: 8000, rep: 20 } };
  // Tour khó hơn: thêm yêu cầu album, phải đi tour cấp thấp trước, nghỉ giữa hai tour, thể lực
  if (D.TOURS) {
    Object.assign(D.TOURS.domestic, { fans: 35000, rep: 35, albums: 1 });
    Object.assign(D.TOURS.sea, { fans: 90000, rep: 55, albums: 2 });
    Object.assign(D.TOURS.eastasia, { fans: 200000, rep: 70, albums: 3 });
    Object.assign(D.TOURS.west, { fans: 400000, rep: 85, albums: 4 });
  }
  D.TOUR_REST = 120;
  D.TOUR_MIN_STAMINA = 60;

  /* Điều kiện để nghệ sĩ công ty được xét đề cử (ngoài việc phải có tác phẩm trong năm)
     e: nghệ sĩ/nhóm; x: số liệu trong năm { albumQ, sales, streams, viral, stages, actQ, box, debutIn } */
  const avg = (e, k) => { const ms = e.members ? e.members.map((id) => window.G.Artists.byId(id)).filter(Boolean) : [e]; return ms.reduce((t, m) => t + m.stats[k], 0) / Math.max(1, ms.length); };
  D.AWARD_REQ = {
    albumQ: { text: 'Album chất lượng từ 82/100', ok: (e, x) => x.albumQ >= 82 },
    vocal: { text: 'Thanh nhạc trung bình từ 80 và album từ 72/100', ok: (e, x) => avg(e, 'vocal') >= 80 && x.albumQ >= 72 },
    writer: { text: 'Tự sáng tác, album từ 75/100', ok: (e, x) => x.selfQ >= 75 },
    dance: { text: 'Vũ đạo trung bình từ 82 và album từ 70/100', ok: (e, x) => avg(e, 'dance') >= 82 && x.albumQ >= 70 },
    concert: { text: 'Từ 3 đêm concert/tour trong năm, từ 200.000 fan', ok: (e, x) => x.tours >= 3 && e.fans >= 200000 },
    sales: { text: 'Tổng đĩa + lượt nghe quy đổi từ 100.000', ok: (e, x) => x.sales >= 100000 },
    streams: { text: 'Từ 8 triệu lượt nghe trong năm', ok: (e, x) => x.streams >= 8e6 },
    fans: { text: 'Từ 250.000 fan, danh tiếng từ 65', ok: (e) => e.fans >= 250000 && e.reputation >= 65 },
    viral: { text: 'Lên xu hướng từ 5 lần, từ 60.000 fan', ok: (e, x) => x.viral >= 5 && e.fans >= 60000 },
    fandom: { text: 'Có fandom gắn bó từ 75, từ 120.000 fan', ok: (e) => e.fandom && e.fandom.loyalty >= 75 && e.fans >= 120000 },
    clean: { text: 'Danh tiếng từ 75, từ 150.000 fan, antifan dưới 3%', ok: (e, x) => e.reputation >= 75 && e.fans >= 150000 && x.antiRate < 0.03 },
    rookie: { text: 'Ra mắt trong năm, từ 40.000 fan, danh tiếng từ 30', ok: (e, x) => x.debutIn && e.fans >= 40000 && e.reputation >= 30 },
    stage: { text: 'Từ 12 sân khấu/đêm diễn, Vũ đạo từ 75', ok: (e, x) => x.stages >= 12 && avg(e, 'dance') >= 75 },
    versatile: { text: 'Trong năm có cả album từ 70/100 và phim chất lượng từ 60', ok: (e, x) => x.albumQ >= 70 && x.actQ >= 60 },
    allround: { text: 'Từ 800.000 fan, danh tiếng từ 85, album từ 85/100', ok: (e, x) => e.fans >= 800000 && e.reputation >= 85 && x.albumQ >= 85 },
    dramaQ: { text: 'Phim truyền hình chất lượng từ 70', ok: (e, x) => x.dramaQ >= 70 },
    tvActor: { text: 'Diễn xuất từ 78, phim truyền hình từ 60', ok: (e, x) => e.stats.acting >= 78 && x.dramaQ >= 60 },
    tvSupport: { text: 'Vai phụ phim truyền hình, Diễn xuất từ 70', ok: (e) => e.stats.acting >= 70 },
    rising: { text: 'Tới 25 tuổi, Diễn xuất từ 62, từ 20.000 fan', ok: (e) => e.stats.acting >= 62 && e.fans >= 20000 },
    child: { text: 'Dưới 18 tuổi, Diễn xuất từ 58, phim chất lượng từ 60', ok: (e, x) => e.stats.acting >= 58 && x.actQ >= 60 },
    box: { text: 'Phim điện ảnh từ 65 tỷ doanh thu', ok: (e, x) => x.box >= 65 },
    actorFans: { text: 'Từ 180.000 fan, danh tiếng từ 60', ok: (e) => e.fans >= 180000 && e.reputation >= 60 },
    newFace: { text: 'Phim điện ảnh đầu tay từ 62, Diễn xuất từ 62', ok: (e, x) => e.stats.acting >= 62 && x.filmQ >= 62 },
    screenVisual: { text: 'Ngoại hình từ 85, phim chất lượng từ 60', ok: (e, x) => e.stats.visual >= 85 && x.actQ >= 60 },
    filmQ: { text: 'Phim điện ảnh chất lượng từ 75', ok: (e, x) => x.filmQ >= 75 },
    leadActing: { text: 'Vai chính, Diễn xuất từ 84', ok: (e) => e.stats.acting >= 84 },
    subActing: { text: 'Vai phụ, Diễn xuất từ 76', ok: (e) => e.stats.acting >= 76 },
    dedication: { text: 'Từ 6 dự án phim trong sự nghiệp, Diễn xuất từ 78', ok: (e, x) => x.films >= 6 && e.stats.acting >= 78 },
    filmGrand: { text: 'Diễn xuất từ 88, danh tiếng từ 85, phim từ 75', ok: (e, x) => e.stats.acting >= 88 && e.reputation >= 85 && x.actQ >= 75 },
  };
  /* Điểm của một ứng viên hàng đầu ở từng tiêu chí (mỗi tiêu chí có thang điểm khác nhau).
     Các ngôi sao gạo cội trong ngành lấy điểm quanh mốc này nên hạng mục nào cũng khó như nhau. */
  D.AWARD_BAR = {
    albumQ: 108, vocal: 116, writer: 118, dance: 116, concert: 98, sales: 139, streams: 136, fans: 133, viral: 200, fandom: 119, clean: 110,
    rookie: 122, stage: 225, versatile: 94, allround: 186, groupBest: 134,
    dramaQ: 110, tvActor: 120, tvSupport: 114, rising: 102, child: 114, box: 102, actorFans: 133, newFace: 116, screenVisual: 116,
    filmQ: 114, leadActing: 121, subActing: 117, dedication: 100, filmGrand: 150,
  };
  D.AWARD_RULES = {
    rivals: 5,                 // số ngôi sao gạo cội tranh mỗi hạng mục
    spread: [0.88, 1.05],      // điểm của họ so với mốc AWARD_BAR
    prestige: 0.025,           // lễ càng danh giá đối thủ càng mạnh
    grand: 0.05,               // giải lớn nhất đêm
    maxMine: 2,                // mỗi hạng mục nhiều nhất 2 đề cử cùng công ty
    present: { jury: 1.03, vote: 1.08 }, absent: { jury: 0.88, vote: 0.72 },
    again: 0.85,               // đã có giải trong đêm thì khó nhận thêm
  };
})();
