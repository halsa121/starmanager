/* Đặt tên bài hát, album: chọn theo thể loại, tránh trùng với những tên đã dùng trong bản lưu */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;
  const Sg = (G.Songs = {});

  /* Tên ghép: tránh lặp lại phần sau đã dùng ("Gửi Con Phố Cũ" rồi thì thôi "Chuyện Của Con Phố Cũ") */
  const pairs = (used) => {
    const names = [...used];
    const obj = D.SONG_PAIRS.obj.filter((o) => !names.some((t) => t.endsWith(' ' + o)));
    return D.SONG_PAIRS.pre.flatMap((p) => (obj.length ? obj : D.SONG_PAIRS.obj).map((o) => `${p} ${o}`));
  };
  /* Tên đã có trong bản lưu: album, bài trong album, bài của đối thủ, album của nhóm dự án */
  Sg.used = function () {
    const s = G.state, out = new Set();
    s.works.forEach((w) => { if (w.name) out.add(w.name); (w.songs || []).forEach((x) => out.add(x)); });
    (s.chartSongs || []).forEach((x) => out.add(x.title));
    (s.projectGroups || []).forEach((p) => (p.plan || []).forEach((x) => out.add(x.title)));
    return out;
  };
  /* Lấy một tên chưa dùng; mọi tên đều đã dùng thì đành lặp lại */
  function take(list, used) {
    const free = list.filter((t) => !used.has(t));
    const t = U.pick(free.length ? free : list);
    used.add(t);
    return t;
  }
  Sg.song = function (genre, used = Sg.used()) {
    const pool = D.SONGS[genre] || D.SONGS[U.pick(D.GENRE_KEYS)];
    // Hết tên riêng của thể loại thì dùng tên ghép
    return take(U.chance(0.2) || pool.every((t) => used.has(t)) ? pairs(used) : pool, used);
  };
  Sg.album = (used = Sg.used()) => take(D.ALBUM_TITLES, used);
  Sg.duet = (used = Sg.used()) => take(D.DUET_SONGS, used);
  Sg.project = (used = Sg.used()) => take(D.PROJECT_GROUP_ALBUMS, used);
  /* Tên gợi ý cho sản phẩm: loại một bài thì đặt tên bài hát, còn lại đặt tên album */
  Sg.product = function (type, genre, used = Sg.used()) {
    if (type === 'ost') return take(D.OST_SONGS, used);
    if (type === 'collab' || type === 'feat') return U.chance(0.5) ? Sg.duet(used) : Sg.song(genre, used);
    return D.ALBUM_ERA.includes(type) ? Sg.album(used) : Sg.song(genre, used);
  };
  /* Danh sách bài của một sản phẩm: các bài chủ đề đứng đầu */
  Sg.tracks = function (type, genre, title, titles) {
    const t = D.ALBUM_TYPES[type];
    if (t.tracks[1] <= 1) return [title];
    const used = Sg.used(); used.add(title);
    const out = U.chance(0.3) ? [title] : []; // bài chủ đề trùng tên album
    const n = Math.max(U.ri(t.tracks[0], t.tracks[1]), titles);
    while (out.length < n) out.push(Sg.song(out.length < titles || U.chance(0.7) ? genre : null, used));
    return out;
  };
  /* Bài nổi bật nhất của một sản phẩm (bản lưu cũ chưa có danh sách bài thì dùng tên sản phẩm) */
  Sg.lead = (w) => (w.songs && w.songs[0]) || w.name || w.title;
  /* Tác phẩm của nghệ sĩ công ty khác trong năm: cùng một người, cùng một năm thì luôn cùng tên */
  Sg.ofRival = function (r, y, album) {
    const now = !album && (G.state.chartSongs || []).find((x) => x.id === r.id);
    if (now) return now.title;
    const list = album ? D.ALBUM_TITLES : D.GENRE_KEYS.flatMap((k) => D.SONGS[k]);
    let h = y * 131 + (album ? 7 : 0);
    for (const c of String(r.id)) h = (h * 33 + c.charCodeAt(0)) % 1000003;
    const mine = new Set(G.state.works.flatMap((w) => [w.name, ...(w.songs || [])]));
    let i = Math.floor(U.seeded(h)() * list.length);
    for (let n = 0; n < list.length && mine.has(list[i]); n++) i = (i + 1) % list.length; // không trùng tên với sản phẩm của công ty mình
    return list[i];
  };
})();
