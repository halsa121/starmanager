/* Lịch trình: mỗi mục = { id, artistId, activity, start, end } (ngày tính theo chỉ số ngày) */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;

  const Sc = (G.Schedule = {});

  Sc.forArtist = (id) => G.state.schedules.filter((e) => e.artistId === id).sort((a, b) => a.start - b.start);
  Sc.on = (id, day) => G.state.schedules.find((e) => e.artistId === id && e.start <= day && e.end >= day) || null;
  Sc.todayActivity = (a) => {
    const e = Sc.on(a.id, G.state.day);
    return e ? e.activity : null;
  };

  /* Cắt bỏ phần trùng với khoảng [start, end] của nghệ sĩ */
  function clearRange(artistId, start, end) {
    const out = [];
    G.state.schedules.forEach((e) => {
      if (e.artistId !== artistId || e.end < start || e.start > end) { out.push(e); return; }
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
    clearRange(artistId, start, end);
    s.schedules.push({ id: U.uid('s'), artistId, activity, start, end });
    G.autosave();
    return { ok: true, msg: `Đã xếp ${D.ACTIVITIES[activity].name.toLowerCase()} cho ${G.Artists.name(a)}.` };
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

  /* Hủy toàn bộ lịch từ hôm nay trở đi (nhập viện, hồi phục) */
  Sc.cancelAll = function (artistId) {
    const s = G.state;
    s.schedules = s.schedules.filter((e) => {
      if (e.artistId !== artistId || e.end < s.day) return true;
      if (e.start < s.day) { e.end = s.day - 1; return true; }
      return false;
    });
  };

  /* Dọn lịch sử quá cũ cho bản lưu gọn */
  Sc.prune = function () {
    const s = G.state;
    s.schedules = s.schedules.filter((e) => e.end >= s.day - 60);
  };

  /* Phòng nghệ sĩ đang ở theo giờ */
  Sc.roomOf = function (a) {
    const s = G.state;
    if (a.hospital) return null;
    const h = Math.floor(s.minute / 60);
    if (a.recovery) return 'lounge';
    const act = Sc.todayActivity(a);
    if (act && h >= D.WORK_START && h < D.WORK_END && !(h === 12)) return D.ACTIVITIES[act].room;
    return 'lounge';
  };
})();
