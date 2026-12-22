/* Emoji pixel: mọi emoji trong giao diện được thay bằng icon pixel vẽ tay (js/sprites/pixelIcons.js),
   nên trên máy nào cũng giống nhau. Emoji chưa có icon riêng thì mới pixel hóa từ phông của máy. Chữ gốc vẫn nằm bên trong (ẩn) nên nội dung văn bản không đổi. */
(function () {
  const G = (window.G = window.G || {});
  const PX = (G.PixelEmoji = {});
  const RE = /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)\p{Emoji_Modifier}?\uFE0F?(?:\u200D(?:\p{Emoji_Presentation}|\p{Extended_Pictographic})\p{Emoji_Modifier}?\uFE0F?)*|[\u{1F1E6}-\u{1F1FF}]{2}|[★☆♥♡✓✔✕✗✦◆✿✎♪♫▶⏸⏭↩◎☐☑⬆⚙☀⚔✈]\uFE0F?/gu;
  const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'OPTION', 'SELECT', 'TITLE', 'CANVAS', 'NOSCRIPT']);
  const N = 16;          // lưới pixel 16×16
  const OUT = [59, 43, 43]; // màu viền (mực nâu của game)
  const cache = new Map();

  /* Vẽ emoji ở cỡ nhỏ rồi "pixel hóa": ngưỡng alpha, giảm màu, thêm viền 1px */
  function render(ch) {
    if (cache.has(ch)) return cache.get(ch);
    let url = null;
    try {
      const c = document.createElement('canvas');
      c.width = N; c.height = N;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.font = `${N - 4}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      x.fillText(ch, N / 2, N / 2 + 1);
      const img = x.getImageData(0, 0, N, N);
      const d = img.data;
      const solid = new Uint8Array(N * N);
      let count = 0, colorful = 0;
      for (let i = 0; i < N * N; i++) {
        const a = d[i * 4 + 3];
        if (a > 96) {
          solid[i] = 1; count++;
          // giảm màu: gom về 8 mức mỗi kênh cho mảng màu phẳng kiểu pixel art
          for (let k = 0; k < 3; k++) { const v = d[i * 4 + k] * 255 / a; d[i * 4 + k] = Math.min(255, Math.round(v / 36) * 36 + 12); }
          d[i * 4 + 3] = 255;
          const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
          if (Math.max(r, g, b) - Math.min(r, g, b) > 40) colorful++;
        } else d[i * 4 + 3] = 0;
      }
      if (count >= 10 && colorful >= 3) {
        // viền mềm: chỉ các ô trống giáp cạnh (không tính góc) với ô đặc
        for (let y = 0; y < N; y++) for (let x0 = 0; x0 < N; x0++) {
          const i = y * N + x0;
          if (solid[i]) continue;
          const nb = (x0 > 0 && solid[i - 1]) || (x0 < N - 1 && solid[i + 1]) || (y > 0 && solid[i - N]) || (y < N - 1 && solid[i + N]);
          if (nb) { d[i * 4] = OUT[0]; d[i * 4 + 1] = OUT[1]; d[i * 4 + 2] = OUT[2]; d[i * 4 + 3] = 230; }
        }
        x.putImageData(img, 0, 0);
        url = G.Crisp.up(c, 12).toDataURL();
      }
    } catch (e) { url = null; }
    cache.set(ch, url);
    return url;
  }
  PX.render = render;

  function wrap(text) {
    RE.lastIndex = 0;
    if (!RE.test(text)) return null;
    RE.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let last = 0, m, any = false;
    while ((m = RE.exec(text))) {
      const icon = G.PixelIcons && G.PixelIcons.get(m[0]);
      const url = icon ? icon.url : render(m[0]);
      if (!url) continue;
      any = true;
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      const s = document.createElement('span');
      if (icon && icon.mono) { // ký hiệu một màu: ăn theo màu chữ
        s.className = 'px-emoji px-mono';
        s.style.webkitMaskImage = s.style.maskImage = `url(${url})`;
      } else {
        s.className = 'px-emoji';
        s.style.backgroundImage = `url(${url})`;
      }
      s.setAttribute('role', 'img');
      s.setAttribute('aria-label', m[0]);
      const t = document.createElement('span');
      t.className = 'px-emoji-t';
      t.textContent = m[0];
      s.appendChild(t);
      frag.appendChild(s);
      last = m.index + m[0].length;
    }
    if (!any) return null;
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    return frag;
  }

  function skip(node) {
    for (let p = node.parentNode; p && p !== document.body; p = p.parentNode) {
      if (p.nodeType !== 1) continue;
      if (SKIP.has(p.tagName) || p.isContentEditable) return true;
      if (p.classList.contains('px-emoji') || p.hasAttribute('data-no-px')) return true;
    }
    return false;
  }
  function fixText(node) {
    if (!node.parentNode || !node.data || skip(node)) return;
    const f = wrap(node.data);
    if (f) node.parentNode.replaceChild(f, node);
  }
  /* Danh sách chọn của trình duyệt không vẽ được hình: bỏ emoji, giữ chữ */
  function cleanOption(o) {
    RE.lastIndex = 0;
    if (!RE.test(o.textContent)) return;
    const v = o.value;
    RE.lastIndex = 0;
    const t = o.textContent.replace(RE, '').replace(/\s+/g, ' ').trim();
    if (!t) return;
    o.textContent = t;
    o.value = v;
  }
  function scan(root) {
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.nodeType === 1) (root.tagName === 'OPTION' ? [root] : root.querySelectorAll('option')).forEach(cleanOption);
    if (root.nodeType !== 1 || SKIP.has(root.tagName) || root.classList.contains('px-emoji')) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const list = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) { RE.lastIndex = 0; if (RE.test(n.data)) list.push(n); }
    list.forEach(fixText);
  }
  PX.scan = scan;

  let pending = new Set(), queued = false;
  function flush() {
    queued = false;
    const nodes = pending; pending = new Set();
    nodes.forEach((n) => { if (n.isConnected) scan(n); });
  }
  PX.start = function () {
    if (PX.on) return;
    PX.on = true;
    scan(document.body);
    new MutationObserver((ms) => {
      ms.forEach((m) => {
        if (m.type === 'characterData') pending.add(m.target);
        else m.addedNodes.forEach((n) => pending.add(n));
      });
      if (!queued && pending.size) { queued = true; Promise.resolve().then(flush); }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', PX.start);
  else PX.start();
})();
