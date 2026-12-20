/* Cân bằng nhịp game: tốc độ tăng chỉ số, tăng fan, doanh số album theo tuần */
(function () {
  const G = (window.G = window.G || {});
  const D = G.D;

  D.TRAIN_RATE = 0.5;     // tập luyện: xác suất lên điểm mỗi buổi chỉ còn một nửa
  D.FAN_RATE = 0.5;       // fan tự tăng mỗi ngày (cả công ty mình lẫn đối thủ) chậm lại một nửa
  D.FAN_GAIN_MULT = 0.6;  // fan nhận được từ công việc, bài đăng, sản phẩm… còn 60%

  /* Album bán theo tuần */
  D.ALBUM_SALE_WEEKS = 8;   // theo dõi doanh số tối đa 8 tuần
  D.ALBUM_STREAM_PRICE = 22; // tiền mỗi lượt nghe (đồng)
})();
