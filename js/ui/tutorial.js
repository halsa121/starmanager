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
        text: 'Mỗi ngày chạy từ <b>07:00</b> đến <b>22:00</b>. {Boss} chỉnh tốc độ bằng các nút <b>Dừng / x1 / x2 / x4 / x8</b>, hoặc bấm <b>⏭ Qua ngày</b> để tua tới tối. Đúng 22:00 em sẽ gửi bảng tổng kết thu chi.',
        tip: 'Trên máy tính, bấm phím cách (Space) để dừng hoặc chạy tiếp.',
      },
      {
        title: 'Lên lịch tập', expr: 'normal',
        text: 'Bấm <b>Lên lịch nghệ sĩ</b>, chọn người, môn tập và số ngày. Mỗi ngày có 4 buổi (9h, 11h, 14h, 16h). Mỗi buổi tăng tối đa <b>+1</b> chỉ số, <b>+2</b> nếu hợp tài năng.',
        tip: `Mỗi buổi tập tốn phí đào tạo ${fee} (điện nước, phòng, dụng cụ), kể cả khi mình chưa có huấn luyện viên. Nghỉ ngơi thì miễn phí.`,
      },
      {
        title: 'Giữ sức cho các bạn', expr: 'tired',
        text: 'Tập luyện trừ thể lực, sáng hôm sau hồi <b>+25</b>. Thể lực <b>dưới 20</b> là em báo động đỏ. Tụt <b>dưới 5</b> là ngất xỉu, phải nằm viện 30 ngày và tốn 10 triệu đó {boss}.',
        tip: 'Xen kẽ vài ngày "Nghỉ ngơi" để các bạn hồi sức.',
      },
      {
        title: 'Hồ sơ và thân thiết', expr: 'joy',
        text: 'Chạm vào nhân vật để mở hồ sơ: chỉ số, nhật ký, các mối quan hệ. Mỗi ngày {boss} có thể <b>trò chuyện</b> và <b>tặng quà</b> để tăng tim thân thiết. Mục <b>Nhan sắc</b> giúp tăng ngoại hình.',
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
        title: 'Điện thoại của {boss}', expr: 'joy',
        text: 'Nút <b>📱</b> mở điện thoại: <b>Lịch</b> để xếp lịch theo dòng thời gian, <b>Ngân hàng</b> để vay và gửi tiền, app <b>công ty</b> để so sánh chỉ số. Nút <b>Di chuyển</b> đưa {boss} qua các phòng.',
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
