# Ươm Mầm Ngôi Sao – Phiên bản 6

Game mô phỏng quản lý công ty giải trí phong cách **pixel art**, giao diện dọc kiểu game mobile.
Viết bằng HTML + Tailwind CSS + JavaScript thuần, không cần server, tự lưu tiến trình bằng LocalStorage.

## Chạy thử

- Mở thẳng `index.html` bằng trình duyệt (chạy được cả `file://`), hoặc
- chạy server tĩnh bất kỳ, ví dụ: `python3 -m http.server` rồi vào `http://localhost:8000`.

## Đưa lên GitHub Pages

1. Đẩy toàn bộ thư mục này lên một repo GitHub (thư mục `node_modules/` đã được bỏ qua).
2. Vào **Settings → Pages**, chọn *Deploy from a branch*, nhánh `main`, thư mục `/ (root)`.
3. File `css/style.css` đã được build sẵn nên không cần bước build nào trên GitHub.

## Sửa giao diện (Tailwind)

```bash
npm install
npm run build:css     # build một lần
npm run watch:css     # tự build khi sửa
```

Nguồn CSS nằm ở `src/input.css`. Tailwind quét class trong `index.html` và `js/**/*.js`.

## Cấu trúc thư mục

```
index.html
css/style.css                 ← CSS đã build (Tailwind + thành phần pixel)
src/input.css                 ← nguồn CSS
js/
  core/utils.js               ← random, định dạng tiền, ngày giờ
  core/state.js               ← trạng thái game, lưu/tải LocalStorage
  data/gameData.js            ← dữ liệu: tài năng, hoạt động, phòng, thoại
  data/awardData.js           ← 4 lễ trao giải mới, chu kỳ, điều kiện xét giải và độ khó của cả 10 lễ
  data/lookData.js            ← danh mục tủ đồ (id lưu trong bản lưu, tên tiếng Việt, cách vẽ)
  data/sceneData.js           ← danh mục phông nền
  data/nameData.js            ← tên và quê quán (Việt Nam, Hàn, Nhật, Thái, Trung, Mỹ)
  data/v5Data.js              ← số liệu bản 5: áp lực, kỳ nghỉ, xu hướng, thể loại nhạc, nền tảng nghe nhạc, lớp A–F, quán cà phê, stylist, nhãn hàng quốc tế
  data/slotData.js, v6*.js    ← bản 6: khung giờ từng buổi, tạm ngưng và du học, ra ở riêng, công ty con, tuyển sinh toàn cầu, thế hệ F2
  systems/v6*.js, ui/v6*.js   ← hệ thống và màn hình của bản 6; ui/slotUI.js là bảng xếp lịch theo buổi
  data/v5Messages.js          ← tin nhắn mới của thực tập sinh, nghệ sĩ, quản lý
  sprites/aseprite.js         ← nạp PNG Aseprite theo manifest
  sprites/crisp.js            ← nhân nguyên từng ô pixel để phóng to vẫn sắc và đều
  sprites/characterRenderer.js← nhân vật chibi pixel 32×48 (dự phòng) + hoạt ảnh thở/chớp mắt
  sprites/lookRenderer.js     ← tóc, quần áo, phụ kiện, dáng, biểu cảm trong tủ đồ (cùng nét 32×48)
  sprites/backdropRenderer.js ← 145 phông nền chụp ảnh 224×126
  sprites/photoRenderer.js    ← 25 đội hình và ghép ảnh chụp
  sprites/roomRenderer.js     ← 8 phòng công ty 288×192 (có Phòng Tạo Hình, quán cà phê); phòng CEO, phòng nghỉ đổi theo cấp công ty, phòng tập đổi theo cấp thiết bị
  sprites/streetRenderer.js   ← con phố có xe và người qua lại, mặt tiền trụ sở 10 cấp
  sprites/buildingRenderer.js ← bản đồ công ty: tầng hầm nhìn từ trên xuống, từ cấp 3 là mặt cắt dọc
  sprites/pixelIcons.js       ← bộ icon pixel 16×16 vẽ tay thay emoji
  sprites/awardRenderer.js    ← cúp, sân khấu, biển tên riêng cho 10 lễ trao giải
  sprites/cupRenderer.js      ← cúp riêng cho từng hạng mục của 10 lễ
  sprites/icons.js            ← icon ứng dụng 12×12 + hình nền điện thoại
  systems/artists.js          ← tạo nghệ sĩ, tập luyện, sức khỏe, thân thiết, ra mắt
  systems/schedule.js         ← lịch trình theo ngày
  systems/time.js             ← đồng hồ 07:00–22:00, tổng kết ngày, chi phí cuối tháng
  systems/facility.js         ← sức chứa phòng, nâng cấp phòng tập, điều kiện lên cấp công ty
  systems/finance.js          ← ngân hàng: vay, trả nợ, tiết kiệm, rút
  systems/v5life.js           ← áp lực, kỳ nghỉ, kỷ niệm debut, giải nghệ
  systems/v5music.js          ← xu hướng năm, thể loại, Debut/Comeback, nhạc số, hợp tác khác công ty, goods
  systems/v5eval.js           ← đánh giá thực tập sinh theo quý
  systems/v5biz.js            ← quán cà phê, stylist, nhãn hàng quốc tế, Phòng Truyền thống
  ui/*.js                     ← màn hình: khởi tạo, thư ký (mở đầu + hướng dẫn), văn phòng, lên lịch, hồ sơ, hợp đồng, tổng kết, điện thoại
  main.js                     ← khởi động
assets/aseprite/              ← nơi thả sprite Aseprite (xem README trong thư mục)
tools/sprite-exporter.html    ← xuất sprite sheet mẫu đúng quy cách để vẽ lại trong Aseprite
```

## Luật chơi chính

| Hạng mục | Giá trị |
|---|---|
| Vốn ban đầu | 100.000.000 ₫ |
| Trụ sở cấp 1 | Tầng hầm ẩm thấp, 8.000.000 ₫/tháng, tối đa 2 nghệ sĩ và 4 thực tập sinh |
| Trụ sở cấp 2 → 3 | Cấp 2 vẫn là tầng hầm (đã sửa sang), từ cấp 3 mới lên mặt đất |
| Trụ sở cấp 10 | Tối đa 15 nghệ sĩ và 30 thực tập sinh, mỗi môn 3 phòng tập |
| Phòng | Mỗi phòng tập 5 người, phòng nghỉ 15 người; phòng tập nâng tới cấp 10 (+2,5% cơ hội lên điểm mỗi cấp) |
| Thời gian | 07:00 → 22:00, x1 = 0,6 giây thật mỗi phút; có Dừng, x1, x2, x4, x8, Qua ngày |
| Lịch tập | 08:00–18:00, 4 buổi (9h, 11h, 14h, 16h), nghỉ trưa 12h |
| Mỗi buổi tập | Chỉ số +1 tối đa, +2 nếu có tài năng phù hợp |
| Tài năng | Khoảng 15% ứng viên có, tối đa một; kỹ năng có tài năng luôn cao nhất |
| Lớp thực tập sinh | Theo trung bình cộng 5 chỉ số: A từ 90, B từ 75, C từ 60, D từ 45, còn lại F |
| Phí đào tạo | 40.000–60.000 ₫/buổi tùy môn, tính cả khi chưa có huấn luyện viên; nghỉ ngơi miễn phí |
| Hồi thể lực | +25 mỗi sáng (trừ người nằm viện) |
| Thể lực ≤ 20 | Cảnh báo đỏ |
| Thể lực ≤ 5 | Nhập viện 30 ngày, 10.000.000 ₫, hủy toàn bộ lịch |
| Cuối tháng | Tiền thuê + lương nhân viên + trợ cấp 1.500.000 ₫/người + lãi vay |
| Ngân hàng | Vay 1,2%/tháng (hạn mức 300 triệu), tiết kiệm 0,5%/tháng |
| Ra mắt | Thực tập ít nhất 30 ngày; hợp đồng tối thiểu 1 năm, ký tay trên canvas, chi phí 20.000.000 ₫ |
| Nhan sắc | Chăm sóc da và niềng răng cho mọi tuổi; bọc sứ, filler/Botox, phẫu thuật từ 18 tuổi (có thời gian hồi phục) |

## Có gì ở bản 6

- **Xếp lịch theo buổi**: 4 buổi ban ngày (08:00–18:00), nghỉ trưa 12:00–14:00 và buổi tối 19:00–22:00. Trùng giờ thì báo rõ trùng với việc nào.
- **Dưới 18 tuổi**: đi học sáng ngày thường, về sớm buổi tối; tròn 18 tuổi tự mở khóa.
- **Thu mua công ty đối thủ** từ cấp 8, biến thành công ty con có doanh thu riêng, chuyển người và hợp tác qua lại.
- **Tạm ngưng hoạt động, du học, phụ huynh xin cho con nghỉ để học, xin ra ở riêng** và các rủi ro khi sống một mình.
- **Cặp đôi đầu năm mới 01/01**: xác nhận, phủ nhận hoặc hỏi ý nghệ sĩ.
- **Tuyển sinh toàn cầu, concert gia đình, ngày hội thể thao, thế hệ F2.**
- **13 sự kiện ngẫu nhiên mới**; ít lời thoại hơn trên màn hình chính.
- Bản lưu của bản 5 tự chuyển sang bản 6.

## Có gì ở bản 5

- **Xu hướng năm và 8 thể loại nhạc**: làm đúng xu hướng được cộng 20–30% doanh thu và dễ được đề cử.
- **Debut và Comeback**: album đầu tiên chỉ chọn EP, Mini Album hoặc Digital Album; có ba nền tảng nghe nhạc số, ảnh teaser và tạo hình cho từng giai đoạn.
- **Thang 10 tim** cho mọi mối quan hệ; bản lưu cũ tự chuyển.
- **Áp lực tinh thần và kỳ nghỉ**, kỷ niệm ngày debut.
- **Đánh giá thực tập sinh A–F** cuối mỗi quý (hoặc mỗi tháng).
- **Goods cuối năm, quán cà phê, stylist và Phòng Tạo Hình, nhãn hàng nước ngoài** (chỉ qua lời mời).
- **Giải nghệ và ở lại làm nhân sự, Phòng Truyền thống, hợp tác với công ty khác.**

BMI được tính ngầm (không hiển thị). Khi BMI nằm trong khoảng 23,0–24,9, game bật sự kiện bắt buộc chọn phương án giảm cân.

Phím tắt: **Phím cách** để dừng hoặc chạy tiếp thời gian trên màn hình văn phòng.

## Font chữ

- **Shantell Sans**: chữ thường.
- **Playwrite Deutschland Grundschrift**: toàn bộ văn bản hợp đồng, tên trong hợp đồng in đậm.
- **Pinyon Script**: chữ ký trong hợp đồng.
- **IBM Plex Mono**: nội dung app Tin nhắn.
- Các font này của Google Fonts, giấy phép OFL, nhúng sẵn phần chữ Latinh + tiếng Việt ở `assets/fonts/`.
- **VT323** (Google Fonts): tiêu đề, đồng hồ, con số.
