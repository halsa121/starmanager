# Tài nguyên Aseprite

Game chạy ngay mà không cần file nào trong thư mục này: mọi nhân vật, phòng và hình nền điện thoại đều có bản pixel art vẽ bằng canvas để dự phòng. Khi bạn thêm file PNG xuất từ Aseprite và **khai báo trong `manifest.js`**, game sẽ dùng file đó thay cho bản dự phòng.

```
assets/aseprite/
├── manifest.js               ← khai báo file nào được dùng
├── characters/
│   ├── presets/              ← nhân vật vẽ trọn bộ (1 PNG / nhân vật)
│   └── layers/               ← bộ phận rời, ghép theo thứ tự body → outfit → hair → face
│       ├── body/
│       ├── outfit/
│       ├── hair/
│       └── face/
├── rooms/                    ← nền phòng 192×128
└── ui/                       ← để dành cho bản 2
```

## Quy cách sprite sheet nhân vật

- Mỗi ô (frame) **32 × 48 px**, không padding, không viền.
- **Cột** = 4 khung idle (thở): khung 0–1 tư thế thường, khung 2–3 hạ người 1 px.
- **Hàng** = biểu cảm theo thứ tự `normal, happy, tired, sad, blink`.
- Bóng đổ xám dưới chân nằm ở hàng pixel 44–45.
- Xuất từ Aseprite: *File → Export Sprite Sheet*, Layout **By Rows**, mỗi tag biểu cảm là một hàng.

Với layer rời, chỉ lớp `face` cần đủ 5 hàng biểu cảm. Các lớp khác chỉ dùng hàng đầu tiên (4 khung thở).

Cần file mẫu để vẽ đè? Mở `tools/sprite-exporter.html` rồi tải PNG mẫu đúng quy cách.

## Gán cho nhân vật

1. Thêm vào `manifest.js`:
   ```js
   presets: { linh_idol: 'characters/presets/linh_idol.png' },
   ```
2. Gán `appearance.preset = 'linh_idol'` cho nhân vật (ví dụ chạy trong console:
   `G.state.artists[0].appearance.preset = 'linh_idol'; G.save(); location.reload()`).

Layer rời làm tương tự với `appearance.layers = { body: 'b1', outfit: 'o1', hair: 'h1', face: 'f1' }`.

## Nền phòng

Khai báo `rooms: { ceo: 'rooms/basement_ceo.png' }`. Các khóa hợp lệ: `ceo, vocal, dance, acting, improv, lounge`. Kích thước khuyến nghị 192 × 128 px, game tự phóng to và giữ nét pixel (`image-rendering: pixelated`).
