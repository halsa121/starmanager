/* Lịch trình: mỗi mục = { id, artistId, activity, start, end } (ngày tính theo chỉ số ngày) */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;

  const Sc = (G.Schedule = {});

  Sc.forArtist = (id) => G.state.schedules.filter((e) => e.artistId === id).sort((a, b) => a.start - b.start);
  /* Lịch trong ngày: lịch công việc được ưu tiên hơn lịch tập; quay phim nhường cho việc khác;
     ngày dự lễ trao giải thì lễ được ưu tiên nhất */
  const rank = (e) => (!e.workId ? 0 : e.activity === 'filming' || e.activity === 'cinetour' ? 1 : e.activity === 'award' ? 3 : 2);
  /* Hai việc ngang hàng trùng ngày: việc ngắn hơn được ưu tiên (đúng như lời nhắc lúc xếp lịch) */
  const beats = (e, b) => rank(e) > rank(b) || (rank(e) === rank(b) && e.workId && e.end - e.start < b.end - b.start);
  Sc.on = (id, day) => {
    let best = null;
    G.state.schedules.forEach((e) => { if (e.artistId === id && e.start <= day && e.end >= day && (!best || beats(e, best))) best = e; });
    return best;
  };
  Sc.isWork = (e) => !!(e && e.workId);
  Sc.todayActivity = (a) => {
    const e = Sc.on(a.id, G.state.day);
    return e ? e.activity : null;
  };

  /* Cắt bỏ phần trùng với khoảng [start, end] của nghệ sĩ (chỉ lịch tập, lịch công việc giữ nguyên) */
  function clearRange(artistId, start, end) {
    const out = [];
    G.state.schedules.forEach((e) => {
      if (e.artistId !== artistId || e.end < start || e.start > end || e.workId) { out.push(e); return; }
      if (e.start < start) out.push({ ...e, id: U.uid('s'), end: start - 1 });
      if (e.end > end) out.push({ ...e, id: U.uid('s'), start: end + 1 });
    });
    G.state.schedules = out;
  }

  /* Thêm lịch; trả về { ok, msg } */
  Sc.add = function (artistId, activity, start, end) {
    const s = G.state;
    const a = G.Artists.byId(artistId);
    if (!a) return { ok: false, msg: 'Không tìm thấy nghệ sĩ.' };
    if (!D.ACTIVITIES[activity]) return { ok: false, msg: 'Hoạt động không hợp lệ.' };
    if (start < s.day) return { ok: false, msg: 'Không thể xếp lịch cho ngày đã qua.' };
    if (end < start) return { ok: false, msg: 'Ngày kết thúc phải sau ngày bắt đầu.' };
    if (end - start > 365) return { ok: false, msg: 'Mỗi lịch tối đa 1 năm.' };
    const blockUntil = a.hospital ? a.hospital.until : a.recovery ? a.recovery.until : null;
    if (blockUntil !== null && start < blockUntil) {
      return { ok: false, msg: `${G.Artists.name(a)} ${a.hospital ? 'đang nằm viện' : 'đang hồi phục'} tới ${U.fmtDate(blockUntil)}.` };
    }
    if (D.ACTIVITIES[activity].work) return { ok: false, msg: 'Lịch công việc được xếp từ ứng dụng tương ứng.' };
    if (D.ACTIVITIES[activity].minor && G.Artists.age(a) >= 18) return { ok: false, msg: `${G.Artists.name(a)} đã đủ 18 tuổi, không còn áp dụng kế hoạch tăng chiều cao.` };
    // Mỗi phòng tập chỉ đủ 5 người: ngày nào kín chỗ thì bỏ qua ngày đó
    const room = D.ACTIVITIES[activity].room;
    const parts = [];
    let full = 0;
    if (room && G.Facility.isPractice(room)) {
      for (let d = start; d <= end; d++) {
        if (G.Facility.freeOn(room, d, artistId) <= 0) { full++; continue; }
        const p = parts[parts.length - 1];
        if (p && p[1] === d - 1) p[1] = d; else parts.push([d, d]);
      }
      if (!parts.length) return { ok: false, full: true, msg: `${D.ROOMS[room].name} đã đủ ${G.Facility.cap(room)} người ${start === end ? `ngày ${U.fmtDM(start)}` : `từ ${U.fmtDM(start)} đến ${U.fmtDM(end)}`}. Đổi ngày hoặc chọn phòng khác nhé.` };
    } else parts.push([start, end]);
    parts.forEach(([x, y]) => {
      clearRange(artistId, x, y);
      s.schedules.push({ id: U.uid('s'), artistId, activity, start: x, end: y });
    });
    const busy = Sc.workDays(artistId, start, end);
    G.autosave();
    if (full) return { ok: true, partial: full, msg: `Đã xếp ${D.ACTIVITIES[activity].name.toLowerCase()} cho ${G.Artists.name(a)}, trừ ${full} ngày phòng đã kín chỗ.` };
    if (busy) return { ok: true, msg: `Đã xếp ${D.ACTIVITIES[activity].name.toLowerCase()} cho ${G.Artists.name(a)} (${busy} ngày bận công việc sẽ đi làm thay vì tập).` };
    return { ok: true, msg: `Đã xếp ${D.ACTIVITIES[activity].name.toLowerCase()} cho ${G.Artists.name(a)}.` };
  };

  /* Lớp ngoại ngữ ~2 tháng (xếp từ app Lịch) */
  Sc.addLang = function (artistId, lang, start) {
    const r = Sc.add(artistId, 'langclass', start, start + D.LANG_CLASS_DAYS - 1);
    if (!r.ok) return r;
    const e = G.state.schedules.filter((x) => x.artistId === artistId && x.activity === 'langclass' && x.start === start).pop();
    if (e) e.lang = lang;
    const a = G.Artists.byId(artistId);
    return { ok: true, msg: `Đã xếp khóa ${lang.toLowerCase()} 2 tháng cho ${G.Artists.name(a)}.` };
  };

  /* Lịch công việc: không xóa lịch tập mà chồng lên (ưu tiên hiển thị) */
  Sc.addWork = function (artistId, activity, start, end, workId) {
    if (end < start) return;
    G.state.schedules.push({ id: U.uid('s'), artistId, activity, start, end, workId });
  };
  /* Nhóm dự án cho nghỉ một ngày (đám cưới): tách lịch dài thành hai đoạn quanh ngày đó */
  Sc.projectDayOff = function (artistId, day) {
    const s = G.state;
    s.schedules.filter((e) => e.artistId === artistId && e.activity === 'projectgroup' && e.start <= day && e.end >= day).forEach((e) => {
      const end = e.end;
      if (e.start < day) e.end = day - 1; else s.schedules = s.schedules.filter((x) => x !== e);
      Sc.addWork(artistId, 'projectgroup', day + 1, end, e.workId);
    });
  };
  /* Số ngày trong khoảng đã có lịch công việc (bỏ qua quay phim nếu softFilm) */
  Sc.workDays = function (artistId, start, end, softFilm) {
    const soft = (act) => softFilm && (act === 'filming' || act === 'cinetour');
    // Lịch công việc đã xếp + lịch đã nhận nhưng chưa xếp (vẫn tính là bận)
    const spans = G.state.schedules.filter((e) => e.artistId === artistId && e.workId && !soft(e.activity) && e.end >= start && e.start <= end);
    if (G.Works && G.Works.pending) G.Works.pending(artistId).forEach(({ sl }) => { if (!soft(sl.act) && sl.end >= start && sl.start <= end) spans.push(sl); });
    let n = 0;
    for (let d = start; d <= end; d++) if (spans.some((e) => e.start <= d && e.end >= d)) n++;
    return n;
  };
  /* Ngày xuất viện / hồi phục xong (-1: đang khỏe) */
  const backDay = (id) => { const a = G.Artists.byId(id); return a && a.hospital ? a.hospital.until : a && a.recovery ? a.recovery.until : -1; };
  /* Ngày rảnh đầu tiên (từ ngày from) có đủ len ngày liền không vướng công việc cho cả nhóm người */
  Sc.firstFree = function (ids, len, from, softFilm = true) {
    const s = G.state;
    for (let d = Math.max(from, s.day); d < s.day + 400; d++) {
      const blocked = ids.some((id) => {
        return !G.Artists.byId(id) || d < backDay(id) || Sc.workDays(id, d, d + len - 1, softFilm) > 0;
      });
      if (!blocked) return d;
    }
    return null;
  };
  /* Ngày bắt đầu sớm nhất để mọi buổi lẻ (cách ngày đầu offsets ngày) đều không trùng việc khác */
  Sc.firstFreeDays = function (ids, offsets, from) {
    const s = G.state;
    for (let d = Math.max(from, s.day); d < s.day + 400; d++) {
      if (offsets.every((o) => ids.every((id) => d + o >= backDay(id) && !Sc.workDays(id, d + o, d + o, true)))) return d;
    }
    return null;
  };
  Sc.removeWork = function (workId, fromDay) {
    const s = G.state;
    s.schedules = s.schedules.filter((e) => {
      if (e.workId !== workId) return true;
      if (e.end < fromDay) return true;
      if (e.start < fromDay) { e.end = fromDay - 1; return true; }
      return false;
    });
  };

  /* Hủy một lịch: phần đã qua giữ lại làm lịch sử */
  Sc.cancel = function (id) {
    const s = G.state;
    const e = s.schedules.find((x) => x.id === id);
    if (!e) return;
    if (e.start >= s.day) s.schedules = s.schedules.filter((x) => x.id !== id);
    else e.end = s.day - 1;
    G.autosave();
  };

  /* Hủy lịch từ hôm nay tới trước ngày `until` (nhập viện, hồi phục). Phần sau ngày trở lại vẫn giữ */
  Sc.cancelAll = function (artistId, until = Infinity) {
    const s = G.state;
    const out = [];
    s.schedules.forEach((e) => {
      if (e.artistId !== artistId || e.end < s.day || e.start >= until) { out.push(e); return; }
      if (e.start < s.day) out.push({ ...e, id: U.uid('s'), end: s.day - 1 });
      if (e.end >= until) out.push({ ...e, id: U.uid('s'), start: until });
    });
    s.schedules = out;
  };

  /* Dọn lịch sử quá cũ cho bản lưu gọn */
  Sc.prune = function () {
    const s = G.state;
    s.schedules = s.schedules.filter((e) => e.end >= s.day - 60);
  };

  /* Phòng nghệ sĩ đang ở theo giờ ('dorm' = ở ký túc xá vì phòng nghỉ đã kín) */
  Sc.roomOf = function (a) {
    const p = a.hospital ? null : G.Facility.placeOf(a);
    return p ? p.room : null;
  };
  /* Đang làm việc bên ngoài: nếu là việc của đối tác thì đứng ở khu phố đó */
  Sc.outsideOf = function (a) {
    const e = Sc.on(a.id, G.state.day);
    const w = e && e.workId && G.Works && G.Works.byId(e.workId);
    if (w && w.kind === 'job') { const p = D.PARTNERS.find((x) => x.id === w.partnerId); if (p && !p.foreign) return 'out_' + p.district; }
    return 'outside';
  };
})();
