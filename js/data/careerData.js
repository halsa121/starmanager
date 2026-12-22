/* Hướng hoạt động: ca sĩ, diễn viên, đa năng. Câu thoại riêng cho người theo diễn xuất
   và tên các nhóm nhạc của công ty khác (dùng ở js/systems/career.js) */
(function () {
  const D = (window.G = window.G || {}).D;
  D.CAREERS = {
    singer: { name: 'Ca sĩ', icon: '🎤' },
    actor: { name: 'Diễn viên', icon: '🎬' },
    all: { name: 'Ca sĩ & diễn viên', icon: '🌟' },
  };
  /* Câu chỉ hợp với người đi hát / chỉ hợp với người đi diễn. Người đa năng nói được cả hai */
  D.SING_WORDS = /[Cc]a sĩ|[Bb]ài hát|nghe bài của mình|cả bài hát|[Aa]lbum|\bMV\b|(^|[^\p{L}])[Hh]át(?!\p{L})|(^|[^\p{L}])[Nn]hảy(?!\p{L}|m)|[Ss]ân khấu|[Mm]icro(?!\p{L})|cầm mic|nốt cao|[Mm]ột nốt|[Vv]ũ đạo|điệp khúc|[Ll]ightstick|giai điệu/u;
  D.ACT_WORDS = /[Dd]iễn viên|[Vv]ai (diễn|đầu|chính|phụ)|đóng phim|[Kk]ịch bản|[Pp]him trường|thử vai|ống kính máy quay|[Đđ]ạo diễn/u;

  D.ACTOR_LINES = {
    greet: ['Em chào sếp! Em vừa đọc xong một kịch bản hay lắm.', 'Sếp ơi, hôm qua em mơ thấy mình đứng giữa phim trường luôn á.'],
    happy: ['Hôm nay em khóc đúng lúc thầy hô diễn luôn sếp ơi, không cần nhỏ mắt!', 'Thầy khen ánh mắt em biết nói đó sếp!', 'Em vừa thuộc hết ba trang thoại, vui quá trời.'],
    normal: ['Em đang tập khóc sếp ạ, sếp đừng lo nha.', 'Em đang nghĩ xem nhân vật này bình thường ăn sáng món gì.', 'Đoạn thoại này em đọc mười kiểu rồi mà vẫn chưa ưng.'],
    talk: ['Hồi nhỏ em hay đứng trước gương đóng luôn ba vai một lúc đó sếp.', 'Em thích ngồi quán nước nhìn người ta đi qua, học được nhiều kiểu người lắm.', 'Không làm diễn viên chắc em đi bán {like} quá sếp ơi.', 'Em muốn một ngày khán giả gọi em bằng tên nhân vật.'],
    debut: ['Từ hôm nay em là diễn viên thật sự rồi, cảm ơn sếp vì tất cả!', 'Vai đầu tiên dù chỉ có một câu thoại, em cũng sẽ diễn hết mình sếp ạ.', 'Em sẽ giữ tờ hợp đồng này cạnh kịch bản đầu tiên của em.', 'Sếp chờ em trên màn ảnh nha, em không làm sếp thất vọng đâu!'],
    candidate: ['Em đã chuẩn bị một đoạn độc thoại để diễn cho sếp xem đó ạ.', 'Ước mơ của em là được đứng trước ống kính máy quay, sếp ạ.', 'Em xem phim xong là về diễn lại hết các vai cho cả nhà coi.', 'Em khóc trong mười giây được luôn, sếp muốn xem thử không ạ?'],
  };
  D.SINGER_LINES = {
    debut: ['Từ hôm nay em được gọi là ca sĩ rồi sếp ơi, nghe lạ mà thích quá!', 'Bài hát đầu tiên của em, sếp phải là người nghe trước nha!'],
  };
  D.ALL_LINES = {
    debut: ['Hát em cũng muốn, diễn em cũng mê. Sếp cho em làm cả hai là em vui nhất rồi!', 'Em sẽ cố để lên sân khấu hay lên phim đều xứng đáng với sếp.'],
    candidate: ['Em hát được mà diễn cũng được, sếp cứ thử em cả hai đi ạ!'],
  };
  D.ACTOR_DIARY = {
    debuted: ['Cô bán nước hỏi "con đóng phim gì mà cô thấy quen quen". Mình vui cả buổi.', 'Có người gọi mình bằng tên nhân vật ở ngoài chợ. Quay lại cười mà run run.', 'Kịch bản mới dày gần hai trăm trang. Tô màu lời thoại của mình xong hết nửa cây bút.', 'Xem lại cảnh mình đóng, thấy tay để thừa thãi quá. Lần sau sửa.'],
    trainee: ['Tập khóc trước gương, cuối cùng lại thành cười.', 'Đọc kịch bản cũ mượn của thầy, diễn thử luôn vai bà ngoại.', 'Đi xe buýt chỉ để nhìn người ta. Mỗi người là một vai diễn.', 'Tự viết tiểu sử cho một nhân vật không có thật. Viết xong thấy thương người ta ghê.'],
  };
  D.ACTOR_POSTS = {
    publicize: ['Mình là {name}. Ước mơ của mình là được kể thật nhiều câu chuyện trên màn ảnh. Mọi người đồng hành cùng mình nhé! 🎬'],
    daily: ['Hôm nay ngồi đọc kịch bản ở quán quen, đọc tới đoạn buồn quá phải gọi thêm {like} 🥲', 'Tập một câu thoại hai mươi lần, giờ nói chuyện với ai cũng bằng giọng nhân vật 🎬'],
    thanks: ['Cảm ơn mọi người đã thương nhân vật của mình. Mình sẽ chọn vai diễn thật kỹ để không phụ lòng ai 🎬'],
  };
  /* Tin ra mắt riêng cho diễn viên */
  D.ACTOR_NEWS = {
    debut: [
      ['Diễn viên mới {name} chính thức ra mắt dưới mái nhà {company}', 'Gương mặt {age} tuổi quê {hometown} được đánh giá mạnh nhất ở {forte}.'],
      ['{company} giới thiệu diễn viên trẻ {name}', 'Nhiều đoàn phim được cho là đã để mắt tới tân binh {age} tuổi này.'],
    ],
    rivalDebut: [
      ['{agency} giới thiệu diễn viên trẻ {name}', 'Gương mặt {age} tuổi được kỳ vọng sẽ sớm có vai diễn đầu tay.'],
    ],
  };

  /* ================= NHÓM NHẠC CỦA CÔNG TY KHÁC ================= */
  D.RIVAL_GROUP_NAMES = ['Mưa Rào', 'Lá Bàng', 'Cầu Vồng Đêm', 'Giấy Gió', 'Sóng Ngầm', 'Hẻm 27', 'Đèn Lồng', 'Tháng Chạp', 'Kẹo Dừa', 'Cánh Cam', 'Vành Trăng', 'Nắng Hanh', 'Phố Cũ', 'Trạm Dừng', 'Mắt Bão', 'Muối Biển', 'Hoa Giấy', 'Đường Ray', 'Diều Giấy', 'Vệt Nắng', 'Lửa Trại', 'Gác Xép', 'Sương Mai', 'Chuồn Kim', 'Bến Đợi', 'Hạt Dẻ', 'Mèo Mun', 'Ngõ Nhỏ', 'Pha Lê Xanh', 'Mùa Gặt', 'Ánh Kim', 'Tiếng Vọng', 'Nốt Trầm', 'Rừng Thông', 'Bánh Quế', 'Lồng Đèn Cá', 'Trăng Khuyết', 'Bão Giấy', 'Kim Ngân Hoa', 'Đồi Chè'];
  D.RIVAL_GROUP_NEWS = {
    debut: [
      ['Nhóm {gender} {name} của {agency} chính thức ra mắt', 'Đội hình {n} thành viên: {members}.'],
      ['{agency} tung nhóm {gender} mới mang tên {name}', '{n} thành viên cùng chào sân với sân khấu đầu tiên: {members}.'],
    ],
    end: [
      ['Nhóm {name} của {agency} dừng hoạt động', 'Các thành viên còn lại sẽ tiếp tục con đường riêng.'],
    ],
  };
})();
