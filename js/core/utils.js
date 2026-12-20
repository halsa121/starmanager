/* Tiện ích chung: random, định dạng tiền, ngày giờ */
(function () {
  const G = (window.G = window.G || {});
  const U = (G.U = {});

  U.ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  U.rf = (a, b) => a + Math.random() * (b - a);
  U.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  U.chance = (p) => Math.random() < p;
  U.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  U.shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  U.pickN = (arr, n) => U.shuffle(arr).slice(0, n);

  /* Random có hạt giống (dùng cho hình nền cố định) */
  U.seeded = (seed) => {
    let s = seed >>> 0 || 1;
    return () => {
      s ^= s << 13; s >>>= 0;
      s ^= s >> 17;
      s ^= s << 5; s >>>= 0;
      return (s % 100000) / 100000;
    };
  };

  U.esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---- Tiền tệ ---- */
  U.money = (n) => {
    const v = Math.round(n);
    const s = Math.abs(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (v < 0 ? '-' : '') + s + ' ₫';
  };
  U.moneyShort = (n) => {
    const a = Math.abs(n), sign = n < 0 ? '-' : '';
    if (a >= 1e9) return sign + (a / 1e9).toFixed(2).replace(/\.?0+$/, '').replace('.', ',') + ' tỷ';
    if (a >= 1e6) return sign + (a / 1e6).toFixed(1).replace(/\.0$/, '').replace('.', ',') + ' tr';
    if (a >= 1e3) return sign + Math.round(a / 1e3) + 'k';
    return sign + a + '₫';
  };

  /* ---- Ngày tháng: ngày 0 = 01/01/2026 ---- */
  const START = Date.UTC(2026, 0, 1);
  const DAY_MS = 86400000;
  U.dayToDate = (d) => new Date(START + d * DAY_MS);
  U.dateToDay = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - START) / DAY_MS);
  const p2 = (n) => String(n).padStart(2, '0');
  U.p2 = p2;
  U.fmtDate = (d) => {
    const t = U.dayToDate(d);
    return `${p2(t.getUTCDate())}/${p2(t.getUTCMonth() + 1)}/${t.getUTCFullYear()}`;
  };
  U.fmtDM = (d) => {
    const t = U.dayToDate(d);
    return `${p2(t.getUTCDate())}/${p2(t.getUTCMonth() + 1)}`;
  };
  U.isoOf = (d) => {
    const t = U.dayToDate(d);
    return `${t.getUTCFullYear()}-${p2(t.getUTCMonth() + 1)}-${p2(t.getUTCDate())}`;
  };
  U.dayFromIso = (iso) => {
    const [y, m, d] = String(iso).split('-').map(Number);
    if (!y || !m || !d) return null;
    return U.dateToDay(y, m, d);
  };
  U.WEEKDAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  U.WEEKDAYS_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  U.weekday = (d) => U.WEEKDAYS[U.dayToDate(d).getUTCDay()];
  U.weekdayShort = (d) => U.WEEKDAYS_SHORT[U.dayToDate(d).getUTCDay()];
  U.monthOf = (d) => U.dayToDate(d).getUTCMonth();
  U.dateParts = (d) => {
    const t = U.dayToDate(d);
    return { d: t.getUTCDate(), m: t.getUTCMonth() + 1, y: t.getUTCFullYear() };
  };
  U.fmtTime = (min) => `${p2(Math.floor(min / 60))}:${p2(min % 60)}`;

  /* Tuổi tính theo ngày trong game */
  U.ageOn = (dob, day) => {
    const t = U.dateParts(day);
    let age = t.y - dob.y;
    if (t.m < dob.m || (t.m === dob.m && t.d < dob.d)) age--;
    return age;
  };

  /* "1 năm 2 tháng 5 ngày" */
  U.duration = (days) => {
    days = Math.max(0, Math.round(days));
    if (days === 0) return 'Mới bắt đầu';
    const y = Math.floor(days / 365);
    const rest = days - y * 365;
    const m = Math.floor(rest / 30);
    const dd = rest - m * 30;
    const parts = [];
    if (y) parts.push(`${y} năm`);
    if (m) parts.push(`${m} tháng`);
    if (dd || !parts.length) parts.push(`${dd} ngày`);
    return parts.join(' ');
  };

  U.uid = (prefix = 'id') => `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

  U.debounce = (fn, ms) => {
    let t;
    return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
  };

  U.el = (html) => {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  };
})();
