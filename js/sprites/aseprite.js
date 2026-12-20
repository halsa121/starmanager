/* Bộ nạp tài nguyên Aseprite (PNG sprite sheet / layer rời).
   Nếu file chưa có hoặc tải lỗi, game tự dùng hình pixel vẽ bằng canvas. */
(function () {
  const G = (window.G = window.G || {});
  const BASE = 'assets/aseprite/';
  const M = window.ASEPRITE_MANIFEST || { presets: {}, layers: {}, rooms: {} };

  const images = {}; // path -> HTMLImageElement (đã tải xong)

  function loadImage(path) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => { images[path] = img; resolve(img); };
      img.onerror = () => { console.info('[Aseprite] Không tìm thấy, dùng hình dự phòng:', path); resolve(null); };
      img.src = BASE + path;
    });
  }

  G.Aseprite = {
    manifest: M,
    /* Tải toàn bộ file đã khai báo. Gọi một lần khi khởi động. */
    async preload() {
      const paths = [];
      Object.values(M.presets || {}).forEach((p) => paths.push(p));
      Object.values(M.layers || {}).forEach((group) => Object.values(group || {}).forEach((p) => paths.push(p)));
      Object.values(M.rooms || {}).forEach((p) => paths.push(p));
      if (M.wallpaper) paths.push(M.wallpaper);
      await Promise.all(paths.map(loadImage));
    },
    get(path) { return path ? images[path] || null : null; },
    presetImage(key) { return key && M.presets ? this.get(M.presets[key]) : null; },
    layerImage(group, key) { return key && M.layers && M.layers[group] ? this.get(M.layers[group][key]) : null; },
    roomImage(key) { return M.rooms ? this.get(M.rooms[key]) : null; },
    wallpaperImage() { return this.get(M.wallpaper); },
    expressionRow(expr) {
      const list = M.expressions || ['normal', 'happy', 'tired', 'sad', 'blink'];
      const i = list.indexOf(expr);
      return i < 0 ? 0 : i;
    },
  };
})();
