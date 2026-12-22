/* Hiển thị tranh pixel cho nét: mỗi điểm ảnh gốc được nhân thành một ô vuông n×n đúng nguyên hình, không thêm bớt nét.
   Nhờ vậy khi giao diện phóng ở tỉ lệ lẻ (2,3 lần, 2,7 lần…) các ô pixel vẫn to đều nhau và cạnh vẫn sắc.
   G.Crisp.show(dich, nguon, n)            – đưa tranh nhỏ (nguon) lên khung hiển thị (dich), to gấp n
   G.Crisp.crop(dich, nguon, x, y, w, h)   – như trên nhưng chỉ lấy một phần tranh
   G.Crisp.stage(canvas, w, h, n)          – khung động: trả về ngữ cảnh w×h để vẽ, vẽ xong mỗi khung hình thì gọi ctx.flush() */
(function () {
  const G = (window.G = window.G || {});
  const Cr = (G.Crisp = {});
  Cr.buffer = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').imageSmoothingEnabled = false; return c; };

  /* Khung hiển thị nhỏ hơn tranh đã nhân thì thu đều, lớn hơn thì giữ nguyên ô vuông */
  const fit = (c) => { const w = c.getBoundingClientRect().width; if (w > 1) c.style.imageRendering = (w * (window.devicePixelRatio || 1)) / c.width < 0.99 ? 'auto' : 'pixelated'; };
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver((es) => es.forEach((e) => fit(e.target))) : null;
  const seen = new WeakSet();
  const watch = (c) => { if (ro && !seen.has(c)) { seen.add(c); ro.observe(c); } return c; };

  Cr.crop = function (dst, src, x = 0, y = 0, w = src.width, h = src.height, n = 4) {
    if (dst.width !== w * n || dst.height !== h * n) { dst.width = w * n; dst.height = h * n; }
    const ctx = dst.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, dst.width, dst.height);
    ctx.drawImage(src, x, y, w, h, 0, 0, dst.width, dst.height);
    return watch(dst);
  };
  Cr.show = (dst, src, n = 4) => Cr.crop(dst, src, 0, 0, src.width, src.height, n);
  Cr.up = (src, n = 4) => Cr.show(document.createElement('canvas'), src, n);
  Cr.stage = function (canvas, w, h, n = 4) {
    const art = Cr.buffer(w, h), ctx = art.getContext('2d');
    ctx.flush = () => Cr.show(canvas, art, n);
    canvas.width = w * n; canvas.height = h * n;
    watch(canvas);
    return ctx;
  };
})();
