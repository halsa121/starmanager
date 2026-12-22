/* Lịch trình theo buổi. Mỗi mục = { id, artistId, activity, start, end, slots, workId }
   start, end: chỉ số ngày · slots: các buổi trong ngày (0–3 ban ngày, 4 buổi tối). Mục không có slots (bản lưu cũ) là cả 4 buổi ban ngày.
   Việc và lịch tập nằm chung một ngày nếu khác buổi. Buổi nào không xếp gì thì theo thời khóa biểu mặc định (a.plan). */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D;

  const Sc = (G.Schedule = {});
  const byId = (id) => G.Artists.byId(id);

  /* ================= GIỜ GIẤC ================= */
  /* Buổi đang diễn ra; Sc.force: đang tính cho đúng một buổi (lúc buổi đó kết thúc) */
  Sc.force = null;
  Sc.nowSlot = function (minute = G.state.minute) {
    if (Sc.force !== null) return Sc.force;
    const h = minute / 60;
    const i = D.SLOTS.findIndex((x) => h >= x.from && h < x.to);
    return i < 0 ? null : i;
  };
  /* Buổi này của hôm nay đã qua rồi */
  Sc.gone = (day, slot) => day === G.state.day && G.state.minute >= D.SLOTS[slot].to * 60;
  const hh = (h) => `${U.p2(h)}:00`;
  Sc.slotTime = (i) => `${hh(D.SLOTS[i].from)}–${hh(D.SLOTS[i].to)}`;
  Sc.slotShort = (i) => `${U.p2(D.SLOTS[i].from)}–${U.p2(D.SLOTS[i].to)}`;
  /* [0,1] → "08:00–12:00" · [1,3] → "10:00–12:00, 16:00–18:00" · cả ngày và tối → "08:00–22:00" */
  Sc.timeText = function (slots) {
    const list = (slots || D.DAY_SLOTS).slice().sort((a, b) => a - b), runs = [];
    list.forEach((i) => { const r = runs[runs.length - 1]; if (r && r[1] === i - 1) r[1] = i; else runs.push([i, i]); });
    return runs.map(([a, b]) => `${hh(D.SLOTS[a].from)}–${hh(D.SLOTS[b].to)}`).join(', ');
  };
  Sc.lengthText = function (slots) {
    const list = slots || D.DAY_SLOTS, n = list.filter((i) => i < D.EVENING).length, eve = list.includes(D.EVENING);
    return n >= 4 ? (eve ? 'cả ngày và buổi tối' : 'cả ngày') : [n ? `${n} buổi` : '', eve ? 'buổi tối' : ''].filter(Boolean).join(' và ');
  };
  Sc.isWeekend = (day) => { const w = U.dayToDate(day).getUTCDay(); return w === 0 || w === 6; };

  /* ================= NGƯỜI DƯỚI 18 TUỔI ================= */
  const adultMemo = new Map();
  Sc.adultDay = function (a) { // ngày tròn 18 tuổi
    const k = `${a.dob.y}-${a.dob.m}-${a.dob.d}`;
    if (!adultMemo.has(k)) adultMemo.set(k, U.dateToDay(a.dob.y + 18, a.dob.m, a.dob.d));
    return adultMemo.get(k);
  };
  Sc.isMinor = (a, day = G.state.day) => !!(a && a.dob) && day < Sc.adultDay(a);
  /* Sáng thứ Hai tới thứ Sáu: học văn hóa */
  Sc.isSchool = (a, day, slot) => slot < 2 && Sc.isMinor(a, day) && !Sc.isWeekend(day);
  Sc.schoolName = (a) => (a && a.nationality && a.nationality !== 'Việt Nam' ? 'Học văn hóa (trường quốc tế)' : 'Đi học văn hóa');
  /* Việc này có được đi qua giờ nghỉ tối không */
  Sc.nightOk = (act, day) => D.CURFEW_ANY.includes(act) || (D.CURFEW_WEEKEND.includes(act) && Sc.isWeekend(day));

  /* ================= KHUNG GIỜ CỦA TỪNG LOẠI VIỆC ================= */
  /* kind: tên khung ('one','half',…), danh sách buổi, hoặc hoạt động */
  Sc.options = function (kind) {
    if (Array.isArray(kind)) return Array.isArray(kind[0]) ? kind : [kind];
    return D.SLOT_SETS[kind] || D.SLOT_SETS[D.WORK_TIME[kind]] || D.SLOT_SETS.day;
  };
  const LEGACY_FULL = ['tour', 'overseas', 'award', 'wedding', 'vacation', 'projectgroup', 'survival', 'famconcert'];
  Sc.rawSlots = (e) => e.slots || (LEGACY_FULL.includes(e.activity || e.act) ? D.ALL_SLOTS : D.DAY_SLOTS);
  /* Các buổi thật sự làm trong ngày: bỏ giờ học và giờ nghỉ tối của người dưới 18 tuổi */
  Sc.slotsOn = function (e, day, a) {
    const act = e.activity || e.act, raw = Sc.rawSlots(e);
    a = a || byId(e.artistId);
    if (!a || !Sc.isMinor(a, day) || D.CAMP_ACTS.includes(act)) return raw;
    const we = Sc.isWeekend(day);
    return raw.filter((i) => (i < 2 ? we : i < D.EVENING ? true : Sc.nightOk(act, day)));
  };
  /* Khung giờ này có hợp với người này vào ngày đó không */
  Sc.fits = function (a, act, slots, day) {
    if (!a || !Sc.isMinor(a, day) || D.CAMP_ACTS.includes(act)) return true;
    if (slots.includes(D.EVENING) && !Sc.nightOk(act, day)) return false;
    if (Sc.isWeekend(day)) return true;
    // Việc cả ngày thì ngày thường chỉ làm buổi chiều; việc ngắn phải nằm trọn ngoài giờ học
    return slots.some((i) => i >= 2) && (slots.length >= 4 || !slots.some((i) => i < 2));
  };

  /* ================= TRA CỨU ================= */
  Sc.forArtist = (id) => G.state.schedules.filter((e) => e.artistId === id).sort((a, b) => a.start - b.start || Sc.rawSlots(a)[0] - Sc.rawSlots(b)[0]);
  const softAct = (act) => act === 'filming' || act === 'cinetour';
  /* Lịch công việc được ưu tiên hơn lịch tập; quay phim nhường cho việc khác; ngày dự lễ trao giải thì lễ được ưu tiên nhất */
  const rank = (e) => (!e.workId ? 0 : softAct(e.activity) ? 1 : e.activity === 'award' ? 3 : 2);
  /* Hai việc ngang hàng: việc ngắn hơn được ưu tiên */
  const beats = (e, b) => rank(e) > rank(b) || (rank(e) === rank(b) && e.workId && e.end - e.start < b.end - b.start);
  Sc.entriesOn = (id, day) => G.state.schedules.filter((e) => e.artistId === id && e.start <= day && e.end >= day);
  /* Lịch chính của ngày: việc quan trọng nhất, không có việc thì lịch tập đã xếp */
  Sc.on = function (id, day) {
    let best = null;
    G.state.schedules.forEach((e) => { if (e.artistId === id && e.start <= day && e.end >= day && (!best || beats(e, best))) best = e; });
    return best;
  };
  Sc.isWork = (e) => !!(e && e.workId);
  /* Thời khóa biểu mặc định của một buổi */
  Sc.planOf = function (a, day, slot) {
    const p = a && a.plan;
    if (!p || slot >= D.EVENING) return null;
    const k = (Sc.isWeekend(day) ? p.we : p.wk)[slot] || null;
    return k && D.ACTIVITIES[k] ? k : null;
  };
  /* Buổi này làm gì: { activity, e?, plan?, lock?, live? } hoặc null (trống) */
  Sc.at = function (id, day, slot, list) {
    const a = byId(id);
    if (!a) return null;
    let best = null;
    (list || Sc.entriesOn(id, day)).forEach((e) => { if (Sc.slotsOn(e, day, a).includes(slot) && (!best || beats(e, best))) best = e; });
    if (best && best.workId) return { activity: best.activity, e: best };
    if (Sc.isSchool(a, day, slot)) return { activity: 'school', lock: true };
    const l = (G.state.lives || []).find((x) => x.artistId === id && x.day === day && !x.skipped && (x.slot ?? D.EVENING) === slot);
    if (l) return { activity: 'live', live: l };
    if (slot === D.EVENING) {
      if (best) return { activity: best.activity, e: best };
      return Sc.isMinor(a, day) ? { activity: 'selfstudy', lock: true } : null;
    }
    if (best) return { activity: best.activity, e: best };
    const k = Sc.planOf(a, day, slot);
    return k ? { activity: k, plan: true } : null;
  };
  Sc.day = function (id, day) { const list = Sc.entriesOn(id, day); return D.ALL_SLOTS.map((i) => Sc.at(id, day, i, list)); };
  /* Đang làm gì ngay lúc này (ngoài giờ các buổi: null) */
  Sc.now = function (a) { const i = Sc.nowSlot(); return i === null ? null : Sc.at(a.id, G.state.day, i); };
  Sc.todayActivity = function (a) { const x = Sc.now(a); return x ? x.activity : null; };
  /* Hôm nay có đi làm không, làm việc gì */
  Sc.workOn = function (id, day) { const e = Sc.on(id, day); return e && e.workId ? e : null; };

  /* ================= TRÙNG GIỜ ================= */
  Sc.itemTitle = function (e) {
    const w = e.workId && G.Works && G.Works.byId(e.workId), act = D.ACTIVITIES[e.activity || e.act];
    if (e.live) return 'Livestream';
    if (!w) { const fe = e.workId && G.Family6 && G.Family6.byId(e.workId); return fe ? fe.title : act.name; }
    const t = w.film ? `"${w.film}"` : w.kind === 'job' ? w.dealTitle || w.title : w.title;
    return w.film || w.kind === 'album' ? `${act.short} ${t}` : t;
  };
  /* Mọi việc đã nhận của một người (kể cả chưa xếp vào Lịch và livestream) */
  Sc.busySpans = function (id, exceptWork) {
    const s = G.state;
    const out = s.schedules.filter((e) => e.artistId === id && e.workId && e.workId !== exceptWork && e.end >= s.day)
      .map((e) => ({ act: e.activity, start: e.start, end: e.end, slots: e.slots, workId: e.workId }));
    if (G.Works && G.Works.pending) G.Works.pending(id).forEach(({ w, sl }) => { if (w.id !== exceptWork) out.push({ act: sl.act, start: sl.start, end: sl.end, slots: sl.slots, workId: w.id, pending: true }); });
    (s.lives || []).forEach((l) => { if (l.artistId === id && !l.done && l.day >= s.day) out.push({ act: 'live', start: l.day, end: l.day, slots: [l.slot ?? D.EVENING], live: true }); });
    return out;
  };
  Sc.hits = (a, sp, day, slots) => sp.start <= day && sp.end >= day && Sc.slotsOn(sp, day, a).some((i) => slots.includes(i));
  /* Các việc trùng giờ: [{ title, time, day }] */
  Sc.clashes = function (id, slots, start, end, exceptWork) {
    const a = byId(id), out = [], seen = new Set();
    if (!a) return out;
    const spans = Sc.busySpans(id, exceptWork);
    for (let d = start; d <= end && out.length < 6; d++) spans.forEach((sp) => {
      const k = sp.workId || sp.act + sp.start;
      if (seen.has(k) || !Sc.hits(a, sp, d, slots)) return;
      seen.add(k);
      out.push({ title: Sc.itemTitle(sp), time: Sc.timeText(Sc.slotsOn(sp, d, a)), day: d });
    });
    return out;
  };
  Sc.clashText = (list) => `Trùng giờ với: ${list.map((c) => `${c.title} ${c.time}`).join(', ')}`;

  const locked = (a, day) => { const b = backDay(a.id); return day < b; };
  /* Ngày xuất viện / hồi phục xong / hết kỳ nghỉ dài hạn (-1: đang hoạt động) */
  function backDay(id) {
    const a = byId(id);
    if (!a) return -1;
    if (a.hospital) return a.hospital.until;
    if (a.leave) return a.leave.until;
    return a.recovery ? a.recovery.until : -1;
  }
  Sc.backDay = backDay;

  /* Người dưới 18 tuổi không đi làm buổi tối: việc ngắn vốn diễn ra buổi tối thì dời sang buổi chiều */
  const kindFor = function (people, act, kind, day) {
    const opts = Sc.options(kind || act);
    if (!opts.every((x) => x.includes(D.EVENING)) || D.CURFEW_ANY.includes(act) || D.CURFEW_WEEKEND.includes(act) || !people.some((a) => a && Sc.isMinor(a, day))) return opts;
    return [[3], [2]];
  };

  /* Tìm ngày và giờ cho một chuỗi giai đoạn liền nhau. phases: [{ act, kind, days, okDay? }]
     Trả về { start, slots: [các buổi của từng giai đoạn] } hoặc null. Ưu tiên giờ trống hẳn; phim dài ngày chỉ phải nhường khi không còn cách khác. */
  Sc.findPlan = function (ids, phases, from, opts = {}) {
    const s = G.state;
    const people = ids.map(byId);
    if (people.some((a) => !a)) return null;
    const spans = people.map((a) => Sc.busySpans(a.id, opts.exceptWork));
    const choices = phases.map((p) => { const o = kindFor(people, p.act, p.kind, from); return opts.ordered ? o : U.shuffle(o); });
    const free = (soft, d, act, slots) => people.every((a, i) => !locked(a, d) && Sc.fits(a, act, slots, d) && !spans[i].some((sp) => !(soft && softAct(sp.act)) && Sc.hits(a, sp, d, slots)));
    const scan = (soft, first, last) => {
      for (let d = first; d < last; d++) {
        let at = d;
        const out = [];
        const ok = phases.every((p, k) => {
          const n = p.days || 0;
          if (!n) { out.push(choices[k][0]); return true; }
          const got = choices[k].find((slots) => { for (let x = at; x < at + n; x++) if ((p.okDay && !p.okDay(x)) || !free(soft, x, p.act, slots)) return false; return true; });
          if (!got) return false;
          out.push(got.slice()); at += n;
          return true;
        });
        if (ok) return { start: d, slots: out };
      }
      return null;
    };
    const first = Math.max(from, s.day), far = s.day + 400;
    return scan(false, first, first + 45) || scan(true, first, far);
  };
  /* Khung giờ ít trùng nhất cho một khoảng ngày cố định */
  Sc.bestSlots = function (ids, act, kind, start, end, exceptWork) {
    const people = ids.map(byId).filter(Boolean);
    const step = Math.max(1, Math.floor((end - start) / 40)); // khoảng dài: xem theo mẫu cho nhanh
    let best = null;
    U.shuffle(kindFor(people, act, kind, start)).forEach((slots) => {
      let bad = 0;
      people.forEach((a) => {
        const spans = Sc.busySpans(a.id, exceptWork);
        for (let d = Math.max(start, G.state.day); d <= end; d += step) { if (!Sc.fits(a, act, slots, d)) bad += 3; if (spans.some((sp) => Sc.hits(a, sp, d, slots))) bad++; }
      });
      if (!best || bad < best.bad) best = { slots: slots.slice(), bad };
    });
    return best || { slots: D.DAY_SLOTS.slice(), bad: 0 };
  };

  /* Cắt lịch tập trong các buổi `slots` của khoảng [start, end], phần còn lại giữ nguyên */
  Sc.clearTraining = function (artistId, start, end, slots = D.ALL_SLOTS) {
    const out = [];
    G.state.schedules.forEach((e) => {
      const has = Sc.rawSlots(e);
      if (e.artistId !== artistId || e.end < start || e.start > end || e.workId || !has.some((i) => slots.includes(i))) { out.push(e); return; }
      if (e.start < start) out.push({ ...e, id: U.uid('s'), end: start - 1 });
      const rest = has.filter((i) => !slots.includes(i));
      if (rest.length) out.push({ ...e, id: U.uid('s'), start: Math.max(e.start, start), end: Math.min(e.end, end), slots: rest });
      if (e.end > end) out.push({ ...e, id: U.uid('s'), start: end + 1 });
    });
    G.state.schedules = out;
  };

  /* ================= XẾP LỊCH TẬP ================= */
  /* Thêm lịch tập vào các buổi `slots`; trả về { ok, msg } */
  Sc.add = function (artistId, activity, start, end, slots) {
    const s = G.state;
    const a = byId(artistId);
    if (!a) return { ok: false, msg: 'Không tìm thấy nghệ sĩ.' };
    const act = D.ACTIVITIES[activity], name = G.Artists.name(a);
    if (!act || act.lock) return { ok: false, msg: 'Hoạt động không hợp lệ.' };
    if (start < s.day) return { ok: false, msg: 'Không thể xếp lịch cho ngày đã qua.' };
    if (end < start) return { ok: false, msg: 'Ngày kết thúc phải sau ngày bắt đầu.' };
    if (end - start > 365) return { ok: false, msg: 'Mỗi lịch tối đa 1 năm.' };
    const back = backDay(a.id);
    if (start < back) return { ok: false, msg: `${name} ${a.hospital ? 'đang nằm viện' : a.leave ? `đang ${G.Leave.text(a)}` : 'đang hồi phục'} tới ${U.fmtDate(back)}.` };
    if (act.work) return { ok: false, msg: 'Lịch công việc được xếp từ ứng dụng tương ứng.' };
    if (act.minor && G.Artists.age(a) >= 18) return { ok: false, msg: `${name} đã đủ 18 tuổi, không còn áp dụng kế hoạch tăng chiều cao.` };
    slots = [...new Set(slots && slots.length ? slots : D.DAY_SLOTS)].sort((x, y) => x - y);
    if (slots.includes(D.EVENING)) {
      if (act.restore) slots = slots.filter((i) => i !== D.EVENING); // tối vốn đã được nghỉ
      else if (Sc.isMinor(a, start)) {
        if (slots.length === 1) return { ok: false, msg: `${name} chưa đủ 18 tuổi: buổi tối dành để tự học và nghỉ ngơi, không tập thêm giờ.` };
        slots = slots.filter((i) => i !== D.EVENING);
      } else if (G.Height && G.Height.noNight(a)) slots = slots.filter((i) => i !== D.EVENING);
    }
    if (!slots.length) return { ok: false, msg: 'Chọn ít nhất một buổi.' };
    if (start === end) {
      const left = slots.filter((i) => !Sc.gone(start, i));
      if (!left.length) return { ok: false, past: true, msg: `Hôm nay đã qua ${Sc.timeText(slots)} rồi, chọn buổi sau hoặc ngày mai nhé.` };
      slots = left;
    }
    // Buổi sáng ngày thường của người dưới 18 tuổi là giờ học ở trường
    let open = 0;
    for (let d = start; d <= end && !open; d++) open = slots.filter((i) => !Sc.isSchool(a, d, i)).length;
    if (!open) return { ok: false, school: true, msg: `${name} đi học văn hóa sáng thứ Hai tới thứ Sáu. Chọn buổi chiều hoặc cuối tuần nhé.` };
    // Trùng với công việc: buổi nào bận thì giữ việc, các buổi khác vẫn tập được
    const spans = Sc.busySpans(artistId);
    const busyAt = (d, i) => spans.some((sp) => Sc.hits(a, sp, d, [i]));
    let room = 0, busy = 0, okN = 0;
    const practice = act.room && G.Facility.isPractice(act.room);
    const parts = [];
    for (let d = start; d <= end; d++) {
      const ok = slots.filter((i) => {
        if (Sc.isSchool(a, d, i) || Sc.gone(d, i)) return false;
        if (busyAt(d, i)) { busy++; return false; }
        if (practice && G.Facility.freeOn(act.room, d, artistId, i) <= 0) { room++; return false; }
        return true;
      });
      okN += ok.length;
      if (!ok.length) continue;
      const key = ok.join(), p = parts[parts.length - 1];
      if (p && p.end === d - 1 && p.key === key) p.end = d; else parts.push({ start: d, end: d, slots: ok, key });
    }
    const when = start === end ? `ngày ${U.fmtDM(start)}` : `từ ${U.fmtDM(start)} đến ${U.fmtDM(end)}`;
    if (!okN) {
      if (busy && !room) return { ok: false, clash: true, msg: `${Sc.clashText(Sc.clashes(artistId, slots, start, end))}. Chọn buổi khác nhé.` };
      return { ok: false, full: true, msg: `${D.ROOMS[act.room].name} đã đủ ${G.Facility.cap(act.room)} người ${when}, ${Sc.timeText(slots)}. Đổi buổi hoặc chọn phòng khác nhé.` };
    }
    parts.forEach((p) => {
      Sc.clearTraining(artistId, p.start, p.end, p.slots);
      s.schedules.push({ id: U.uid('s'), artistId, activity, start: p.start, end: p.end, slots: p.slots });
    });
    G.autosave();
    const morning = slots.some((i) => i < 2) && Sc.isMinor(a, start) && [0, 1, 2, 3].some((k) => start + k <= end && !Sc.isWeekend(start + k));
    const what = `Đã xếp ${act.name.toLowerCase()} cho ${name}, ${Sc.timeText(slots)}${morning ? ' (sáng thứ Hai tới thứ Sáu vẫn đi học)' : ''}`;
    if (room) return { ok: true, partial: room, msg: `${what}, trừ ${room} buổi phòng đã kín chỗ.` };
    if (busy) return { ok: true, busy, msg: `${what}, trừ ${busy} buổi đã có công việc.` };
    return { ok: true, msg: `${what}.` };
  };

  /* Lớp ngoại ngữ ~2 tháng (xếp từ app Lịch), mặc định 2 buổi mỗi ngày */
  Sc.addLang = function (artistId, lang, start, slots) {
    const had = new Set(G.state.schedules.map((e) => e.id));
    const r = Sc.add(artistId, 'langclass', start, start + D.LANG_CLASS_DAYS - 1, slots && slots.length ? slots : [2, 3]);
    if (!r.ok) return r;
    G.state.schedules.forEach((x) => { if (!had.has(x.id) && x.artistId === artistId && x.activity === 'langclass') x.lang = lang; });
    return { ok: true, msg: `Đã xếp khóa ${lang.toLowerCase()} 2 tháng cho ${G.Artists.name(byId(artistId))}.` };
  };

  /* ================= LỊCH CÔNG VIỆC ================= */
  /* Không xóa lịch tập, chỉ thay đúng những buổi trùng */
  Sc.addWork = function (artistId, activity, start, end, workId, slots) {
    if (end < start) return;
    const opts = Sc.options(activity);
    if (!slots) slots = opts.length > 1 ? Sc.bestSlots([artistId], activity, null, start, end, workId).slots : opts[0];
    G.state.schedules.push({ id: U.uid('s'), artistId, activity, start, end, slots: slots.slice(), workId });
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
  /* Số ngày trong khoảng đã vướng việc ở các buổi `slots` (bỏ qua quay phim nếu softFilm) */
  Sc.workDays = function (artistId, start, end, softFilm, slots = D.ALL_SLOTS) {
    const a = byId(artistId);
    const spans = Sc.busySpans(artistId).filter((sp) => !(softFilm && softAct(sp.act)) && sp.end >= start && sp.start <= end);
    if (!spans.length) return 0;
    let n = 0;
    for (let d = start; d <= end; d++) if (spans.some((sp) => Sc.hits(a, sp, d, slots))) n++;
    return n;
  };
  /* Ngày rảnh đầu tiên (từ ngày from) có đủ len ngày liền không vướng công việc cho cả nhóm người */
  Sc.firstFree = function (ids, len, from, softFilm = true, slots = D.ALL_SLOTS) {
    const s = G.state;
    const ms = ids.map(byId);
    if (ms.some((a) => !a)) return null;
    const spans = ms.map((a) => Sc.busySpans(a.id).filter((sp) => !(softFilm && softAct(sp.act))));
    for (let d = Math.max(from, s.day); d < s.day + 400; d++) {
      if (ms.every((a, i) => {
        if (locked(a, d)) return false;
        for (let x = d; x < d + len; x++) if (spans[i].some((sp) => Sc.hits(a, sp, x, slots))) return false;
        return true;
      })) return d;
    }
    return null;
  };
  /* Ngày bắt đầu sớm nhất để mọi buổi lẻ (cách ngày đầu offsets ngày) đều trống: { start, slots } */
  Sc.findDays = function (ids, offsets, act, from, kind) {
    const s = G.state, ms = ids.map(byId);
    if (ms.some((a) => !a)) return null;
    const spans = ms.map((a) => Sc.busySpans(a.id).filter((sp) => !softAct(sp.act)));
    const opts = U.shuffle(kindFor(ms, act, kind, from));
    for (let d = Math.max(from, s.day); d < s.day + 400; d++) for (const slots of opts) {
      if (offsets.every((o) => ms.every((a, i) => !locked(a, d + o) && Sc.fits(a, act, slots, d + o) && !spans[i].some((sp) => Sc.hits(a, sp, d + o, slots))))) return { start: d, slots: slots.slice() };
    }
    return null;
  };
  Sc.firstFreeDays = function (ids, offsets, from) { const r = Sc.findDays(ids, offsets, 'survival', from, 'full'); return r ? r.start : null; };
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
  /* Bỏ lịch tập của một buổi trong đúng một ngày */
  Sc.clearSlot = function (artistId, day, slot) { Sc.clearTraining(artistId, day, day, [slot]); G.autosave(); };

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
    s.lives = (s.lives || []).filter((l) => l.artistId !== artistId || l.done || l.day < s.day || l.day >= until);
  };

  /* Dọn lịch sử quá cũ cho bản lưu gọn */
  Sc.prune = function () {
    const s = G.state;
    s.schedules = s.schedules.filter((e) => e.end >= s.day - 60);
  };

  /* ================= THỜI KHÓA BIỂU MẶC ĐỊNH ================= */
  /* a.plan = { wk: [4 buổi ngày thường], we: [4 buổi cuối tuần], lang } */
  const BY_STAT = { vocal: 'vocal', dance: 'dance', acting: 'acting', improv: 'improv', visual: 'posing' };
  Sc.hasPlan = (a) => !!(a.plan && a.plan.wk.concat(a.plan.we).some(Boolean));
  /* Số người đã đặt phòng này trong thời khóa biểu */
  const planCount = (list, except, room, key, i) => list.filter((x) => x !== except && x.plan && x.plan[key][i] && (D.ACTIVITIES[x.plan[key][i]] || {}).room === room).length;
  Sc.makePlan = function (a, s = G.state) {
    const minor = U.ageOn(a.dob, s.day) < 18, pro = a.status === 'debuted';
    const love = a.career === 'actor' ? ['acting', 'improv', 'visual'] : ['vocal', 'dance'];
    const weak = D.TRAINER_STATS.slice().sort((x, y) => a.stats[x] - a.stats[y]);
    const want = [love[0], love[1], weak[0], weak[1], ...D.TRAINER_STATS];
    const cap = D.ROOM_CAP * (D.OFFICES.find((o) => o.level === s.officeLevel) || D.OFFICES[0]).sets;
    const fill = (key, idx, n) => {
      const row = [null, null, null, null], used = [];
      idx.slice(0, n).forEach((i) => {
        const st = want.find((k) => !used.includes(k) && planCount(s.artists, a, D.ACTIVITIES[BY_STAT[k]].room, key, i) < cap);
        if (!st) return;
        used.push(st); row[i] = BY_STAT[st];
      });
      return row;
    };
    // Người lớn: ba buổi tập, một buổi trống. Học sinh: hai buổi chiều, bù thêm buổi sáng cuối tuần. Đã ra mắt: tập nhẹ, chừa chỗ cho lịch trình
    return minor ? { wk: fill('wk', [2, 3], pro ? 1 : 2), we: fill('we', [0, 1, 2], pro ? 1 : 3) } : { wk: fill('wk', pro ? [0, 2] : [0, 1, 2], pro ? 2 : 3), we: [null, null, null, null] };
  };
  Sc.setPlan = function (a, plan) {
    const clean = (row) => D.DAY_SLOTS.map((i) => (row && D.PLAN_KEYS.concat('growth').includes(row[i]) ? row[i] : null));
    a.plan = { wk: clean(plan.wk), we: clean(plan.we), lang: plan.lang || (a.plan && a.plan.lang) || null };
    G.autosave();
    return a.plan;
  };
  /* Bản lưu cũ: ai chưa có thời khóa biểu thì đặt một bản phù hợp */
  /* Bản lưu cũ xếp lịch theo cả ngày: chia mỗi việc vào đúng số buổi của nó, cả nhóm cùng một giờ, tránh trùng việc khác */
  function toSlots(s) {
    const who = Object.fromEntries((s.artists || []).map((a) => [a.id, a])), taken = {}, done = {};
    const clash = (id, slots, x) => (taken[id] || []).some((t) => t.start <= x.end && t.end >= x.start && t.slots.some((i) => slots.includes(i)));
    const kindOf = (id, act) => { // cùng khung giờ như khi nhận việc mới
      const w = (s.works || []).find((x) => x.id === id);
      return !w ? act : act === 'perform' ? D.SHOW_TIME[w.type] || act : G.Works.slotKind(w, act);
    };
    const put = (act, x, ids, key, workId) => {
      if (done[key]) return done[key];
      const minor = ids.some((id) => who[id] && Sc.isMinor(who[id], x.start));
      const opts = Sc.options(kindOf(workId, act)).slice().sort((p, q) => (minor ? p.filter((i) => i < 2 || i === D.EVENING).length - q.filter((i) => i < 2 || i === D.EVENING).length : 0));
      const pick = opts.find((o) => !ids.some((id) => clash(id, o, x))) || opts[0];
      ids.forEach((id) => { (taken[id] = taken[id] || []).push({ start: x.start, end: x.end, slots: pick }); });
      return (done[key] = pick.slice());
    };
    const list = s.schedules || [];
    list.forEach((e) => {
      const act = D.ACTIVITIES[e.activity];
      if (e.slots || !act) return;
      if (e.workId && D.WORK_TIME[e.activity]) {
        const key = `${e.workId}|${e.activity}|${e.start}`;
        e.slots = put(e.activity, e, list.filter((x) => x.workId === e.workId && x.activity === e.activity && x.start === e.start).map((x) => x.artistId), key, e.workId).slice();
      } else if (!e.workId && act.stat && e.end >= s.day && !Sc.isMinor(who[e.artistId] || { dob: { y: 1990, m: 1, d: 1 } }, s.day)) e.slots = [0, 1, 2]; // lịch tập cả ngày: chừa một buổi để thở
    });
    (s.works || []).forEach((w) => (w.slots || []).forEach((sl) => { if (!sl.slots && D.WORK_TIME[sl.act] && sl.start != null) sl.slots = put(sl.act, sl, w.artistIds || [], `${w.id}|${sl.act}|${sl.start}`, w.id).slice(); }));
  }
  Sc.migrate = function (s) {
    (s.artists || []).forEach((a) => { if (!a.plan) a.plan = Sc.makePlan(a, s); });
    if (!s.slotV) toSlots(s);
    s.slotV = 1;
  };
  /* Sáng ngày tròn 18 tuổi: hết giờ học buổi sáng, hết giờ nghỉ tối */
  Sc.morning = function () {
    const s = G.state;
    s.artists.forEach((a) => {
      if (Sc.adultDay(a) !== s.day || a.adultSeen) return;
      a.adultSeen = true;
      if (a.plan) { // thêm buổi sáng vào thời khóa biểu cũ
        const n = Sc.makePlan(a);
        a.plan = { wk: a.plan.wk.map((x, i) => (i < 2 ? x || n.wk[i] : x)), we: a.plan.we, lang: a.plan.lang };
        if (a.plan.wk.every(Boolean)) a.plan.wk[3] = null;
      }
      G.Artists.diary(a, D.ADULT_DIARY);
      a.mood = U.clamp(a.mood + 8, 0, 100);
      if (G.Inbox && G.Inbox.send) G.Inbox.send(a, 'adult18');
      if (G.UI && !G.Time.skipping) G.UI.toast(`🎂 ${G.Artists.name(a)} tròn 18 tuổi! Từ nay tập và làm việc được cả buổi sáng, buổi tối.`, 'ok');
    });
  };

  /* ================= CHỖ ĐỨNG ================= */
  /* Phòng nghệ sĩ đang ở theo giờ ('dorm' = ở ký túc xá vì phòng nghỉ đã kín) */
  Sc.roomOf = function (a) {
    const p = a.hospital ? null : G.Facility.placeOf(a);
    return p ? p.room : null;
  };
  /* Đang làm việc bên ngoài: nếu là việc của đối tác thì đứng ở khu phố đó */
  Sc.outsideOf = function (a) {
    const x = Sc.now(a), e = x && x.e;
    const w = e && e.workId && G.Works && G.Works.byId(e.workId);
    if (w && w.kind === 'job') { const p = D.PARTNERS.find((y) => y.id === w.partnerId); if (p && !p.foreign) return 'out_' + p.district; }
    return 'outside';
  };
})();
