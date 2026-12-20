/*
 * DANH SÁCH TÀI NGUYÊN ASEPRITE
 * --------------------------------------------------------------
 * Game chỉ tải những file được khai báo ở đây (không khai báo = dùng
 * hình pixel vẽ sẵn bằng canvas). Xem assets/aseprite/README.md.
 *
 * Quy cách sprite sheet nhân vật (xuất từ Aseprite: File > Export Sprite Sheet,
 * Layout "By Rows", không padding):
 *   - Mỗi ô (frame) rộng frameWidth x cao frameHeight pixel (mặc định 32 x 48).
 *   - Cột = khung hình idle (thở) 0..3.
 *   - Hàng = biểu cảm theo thứ tự trong `expressions`.
 */
window.ASEPRITE_MANIFEST = {
  frameWidth: 32,
  frameHeight: 48,
  idleFrames: 4,
  expressions: ['normal', 'happy', 'tired', 'sad', 'blink'],

  /* Nhân vật vẽ trọn bộ. Gán cho nhân vật bằng appearance.preset = '<khóa>'.
     Ví dụ:
     presets: {
       linh_idol: 'characters/presets/linh_idol.png',
     },
  */
  presets: {},

  /* Bộ phận rời (cùng quy cách lưới như trên), ghép theo thứ tự:
     body -> outfit -> hair -> face. Gán bằng appearance.layers = { body:'b1', outfit:'o1', hair:'h1', face:'f1' }.
     Ví dụ:
     layers: {
       body:   { b1: 'characters/layers/body/body_light.png' },
       outfit: { o1: 'characters/layers/outfit/hoodie_peach.png' },
       hair:   { h1: 'characters/layers/hair/bob_brown.png' },
       face:   { f1: 'characters/layers/face/face_default.png' },
     },
  */
  layers: { body: {}, outfit: {}, hair: {}, face: {} },

  /* Ảnh nền phòng, kích thước khuyến nghị 192 x 128 px.
     Khóa: ceo, vocal, dance, acting, improv, lounge.
     Ví dụ: rooms: { ceo: 'rooms/basement_ceo.png' }
  */
  rooms: {},

  /* Hình nền điện thoại 90 x 180 px (tuỳ chọn) */
  wallpaper: null,
};
