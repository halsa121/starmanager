/* Khởi động game */
(function () {
  const G = (window.G = window.G || {});

  G.main = {
    async boot() {
      try { await G.Aseprite.preload(); } catch (e) { console.warn(e); }
      G.Anim.start();
      G.Time.start();
      G.Setup.showTitle();
      document.addEventListener('keydown', (e) => {
        // Phím cách: tạm dừng / chạy tiếp
        if (e.code !== 'Space' || !G.state || G.UI.isBlocked() || !document.getElementById('roomCanvas')) return;
        if (/INPUT|SELECT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)) return;
        e.preventDefault();
        G._lastSpeed = G.state.speed || G._lastSpeed || 1;
        G.Time.setSpeed(G.state.speed ? 0 : G._lastSpeed);
        G.Office.updateClock();
      });
    },

    continueGame() {
      G.state = G.load();
      if (!G.state) {
        G.UI.toast('Không đọc được bản lưu, hãy bắt đầu ván mới.', 'warn');
        G.Setup.showTitle();
        return;
      }
      G.Office.show();
      if (G.state.dayEnded) G.UI.showSummary();
      else G.UI.flushEvents();
    },
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => G.main.boot());
  else G.main.boot();
})();
