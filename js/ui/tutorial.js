/* Hướng dẫn chơi do thư ký trình bày: hiện khi bắt đầu game mới, xem lại được trong Cài đặt
   hoặc khi bấm vào thư ký ở Phòng CEO */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;

  function steps() {
    const fee = U.moneyShort(D.ACTIVITIES.improv.fee) + '–' + U.moneyShort(D.ACTIVITIES.vocal.fee);
    const office = G.state ? G.office() : D.OFFICES[0];
    return [
      {
        title: 'Thời gian trôi từng phút', expr: 'happy',
        text: 'Mỗi ngày chạy từ <b>07:00</b> đến <b>22:00</b>. Sếp chỉnh tốc độ bằng các nút <b>Dừng / x1 / x2 / x4 / x8</b>, bấm <b>⏩ Buổi</b> để qua buổi kế tiếp, hoặc <b>⏭ Ngày</b> để tua tới tối. Đúng 22:00 em sẽ gửi bảng tổng kết thu chi.',
        tip: 'Trên máy tính, bấm phím cách (Space) để dừng hoặc chạy tiếp.',
      },
      {
        title: 'Lên lịch tập', expr: 'normal',
        text: 'Bấm <b>Lên lịch nghệ sĩ</b>, chọn người, môn tập và số ngày. Mỗi phòng tập đủ chỗ cho <b>5 người</b>. Ban ngày có 4 buổi: <b>08–10, 10–12, 14–16, 16–18</b>. Mỗi bạn có sẵn thời khóa biểu, việc nào chen vào thì chỉ thay đúng buổi đó. Mỗi buổi tăng tối đa <b>+1</b> chỉ số, <b>+2</b> nếu hợp tài năng.',
        tip: `Mỗi buổi tập tốn phí đào tạo ${fee} (điện nước, phòng, dụng cụ), kể cả khi mình chưa có huấn luyện viên. Nghỉ ngơi thì miễn phí.`,
      },
      {
        title: 'Giữ sức cho các bạn', expr: 'tired',
        text: 'Tập luyện trừ thể lực, sáng hôm sau hồi <b>+25</b>. Thể lực <b>dưới 20</b> là em báo động đỏ. Tụt <b>dưới 5</b> là ngất xỉu, phải nằm viện 30 ngày và tốn 10 triệu đó sếp.',
        tip: 'Xen kẽ vài ngày "Nghỉ ngơi" để các bạn hồi sức.',
      },
      {
        title: 'Hồ sơ và thân thiết', expr: 'joy',
        text: 'Chạm vào nhân vật để mở hồ sơ: chỉ số, nhật ký, các mối quan hệ. Mỗi ngày sếp có thể <b>trò chuyện</b> và <b>tặng quà</b> để tăng tim thân thiết. Mục <b>Nhan sắc</b> giúp tăng ngoại hình.',
      },
      {
        title: 'Tiền bạc cuối tháng', expr: 'normal',
        text: `Ngày cuối tháng em sẽ trả tiền thuê ${U.esc(office.name.toLowerCase())} (${U.moneyShort(office.rent)}), trợ cấp ${U.moneyShort(D.ALLOWANCE)}/người và lương nhân viên. Thiếu tiền thì vay ở app <b>Ngân hàng</b> (lãi 1,2%/tháng), dư thì gửi tiết kiệm (0,5%/tháng).`,
      },
      {
        title: 'Ra mắt nghệ sĩ', expr: 'happy',
        text: `Thực tập sinh phải tập ít nhất <b>${D.MIN_TRAINING_DAYS} ngày</b> mới được ra mắt. Đủ ngày rồi thì bấm <b>Ra mắt</b> trong hồ sơ và ký hợp đồng (tối thiểu 1 năm, phí ${U.moneyShort(D.DEBUT_COST)}). Nghệ sĩ đã ra mắt có fan và mang về doanh thu mỗi ngày.`,
      },
      {
        title: 'Công khai & fan', expr: 'happy',
        text: 'Thực tập sinh chỉ bắt đầu có fan sau khi sếp đăng bài <b>Công khai thực tập sinh</b> trên app <b>Phở bò</b>. Fan tăng chậm thôi: lúc mới, bài đăng có khi chẳng ai thả tim. Fan chia làm <b>fan thường</b>, <b>fan cứng</b> và <b>antifan</b>.',
        tip: `Đạt ${D.FANDOM_MIN_FANS.toLocaleString('vi-VN')} fan là đặt tên fandom, chọn màu lightstick để bán merch được rồi.`,
      },
      {
        title: 'Ra ngoài kiếm việc', expr: 'normal',
        text: 'Nút <b>Di chuyển</b> cho sếp chọn <b>Công ty</b> (bấm phòng nào là vào phòng đó) hoặc <b>Ra ngoài</b> tới Phố Báo Chí, Đại lộ Thời Trang, Khu Thương Mại để gặp nhãn hàng. Càng nhiều <b>sao</b> thì yêu cầu càng cao. Nhãn hàng lớn sẽ tự gửi thư mời, khi đó Trưởng phòng Quản lý nghệ sĩ báo cáo cho sếp.',
        tip: 'Ngày 1 mỗi tháng có Báo tháng tổng hợp tin nóng của tháng trước. Bấm 📰 để đọc lại.',
      },
      {
        title: 'Điện thoại của sếp', expr: 'joy',
        text: 'Nút <b>📱</b> mở điện thoại: <b>Âm nhạc</b> (nhóm, thu âm, sân khấu), <b>Phim & Show</b> (diễn xuất, truyền hình, giải thưởng), <b>Phở bò</b> (mạng xã hội, fandom, báo), <b>Nhà đất</b> (trụ sở, ký túc xá), <b>Công ty</b> (thành viên, tuyển dụng, thực tập sinh, đối thủ), cùng Tin nhắn, Cửa hàng, Lịch và Ngân hàng.',
        tip: 'Cần gì cứ ghé Phòng CEO bấm vào em, hoặc mở ⚙ Cài đặt để nghe lại hướng dẫn nha.',
      },
    ];
  }

  G.Tutorial = {
    open(onDone) {
      return G.Secretary.dialog({
        title: '📖 Hướng dẫn chơi',
        steps: steps(),
        finalLabel: 'Bắt đầu thôi!',
        onDone: () => {
          if (G.state) { G.state.tutorialSeen = true; G.autosave(); }
          onDone && onDone();
        },
      });
    },
  };
})();
