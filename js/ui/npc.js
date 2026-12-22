/* NPC phòng ban: Trưởng phòng Nhân sự (app Tuyển dụng) và Trưởng phòng Quản lý nghệ sĩ (báo lời mời công việc).
   Dùng chung khung hội thoại pixel với thư ký. */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U;

  const N = (G.NPC = {});
  const DEFS = {
    hr: { title: 'Trưởng phòng Nhân sự', short: 'TP Nhân sự', bg: 'bg-lav', names: { Nam: ['Khôi', 'Thịnh', 'Bảo'], Nữ: ['Vân', 'Hoa', 'Diễm'] }, outfit: { Nam: 'shirt', Nữ: 'cardigan' }, gender: 'Nữ' },
    dept: { title: 'Trưởng phòng Quản lý nghệ sĩ', short: 'TP Quản lý NS', bg: 'bg-sky2', names: { Nam: ['Quang', 'Định', 'Tâm'], Nữ: ['Loan', 'Thảo', 'Uyên'] }, outfit: { Nam: 'vest', Nữ: 'blouse' }, gender: 'Nam' },
    trainee: { title: 'Trưởng phòng Quản lý thực tập sinh', short: 'TP Thực tập sinh', bg: 'bg-mint', names: { Nam: ['Hiếu', 'Long', 'Phát'], Nữ: ['Trinh', 'Mai', 'Ngọc'] }, outfit: { Nam: 'polo', Nữ: 'sweater' }, gender: 'Nữ', hair: ['ponytail', 'bob', 'halfup'] },
  };

  function create(key) {
    const d = DEFS[key];
    const gender = d.gender;
    const ap = G.Sprites.randomAppearance(gender);
    Object.assign(ap, {
      outfit: d.outfit[gender], bottomType: gender === 'Nữ' ? 'skirt' : 'pants', bottom: U.pick([5, 6, 10, 15]),
      accessory: 'none', extra: key === 'dept' ? 'none' : U.pick(['none', 'earring']), shoeType: 'sneaker', tips: null, streak: null,
      hairStyle: d.hair ? U.pick(d.hair) : gender === 'Nữ' ? U.pick(['bob', 'topbun', 'halfup']) : U.pick(['parted', 'slick', 'sweep', 'short']),
    });
    if (key === 'dept') ap.top = U.pick([5, 6, 15]);
    return { name: U.pick(d.names[gender]), appearance: ap };
  }

  N.get = function (key) {
    const s = G.state;
    if (!s.npcs[key]) { s.npcs[key] = create(key); G.autosave(); }
    const n = s.npcs[key];
    const d = DEFS[key];
    return { name: n.name, tag: `TP. ${n.name}`, title: `${d.title} ${n.name}`, appearance: n.appearance, bg: d.bg };
  };

  /* Hội thoại với NPC. opts giống Secretary.dialog */
  N.dialog = function (key, opts) {
    const npc = N.get(key);
    return G.Secretary.dialog(Object.assign({ title: `${{ hr: '🧑‍💼', trainee: '🌱' }[key] || '📋'} ${U.esc(npc.title)}`, npc, headClass: npc.bg }, opts));
  };

  /* Chân dung NPC nhỏ (dùng trong đầu app) */
  N.portrait = function (key, size = 56) {
    const npc = N.get(key);
    const box = U.el(`<div class="relative flex shrink-0 items-end justify-center overflow-hidden rounded-xl border-[3px] border-ink ${npc.bg}" style="width:${size}px;height:${Math.round(size * 1.25)}px"></div>`);
    const c = document.createElement('canvas');
    c.width = 32; c.height = 48;
    c.style.width = Math.round(size * 0.95) + 'px'; c.style.height = Math.round(size * 1.42) + 'px';
    c.style.marginBottom = -Math.round(size * 0.2) + 'px';
    box.appendChild(c);
    G.Anim.register(c, () => ({ ap: npc.appearance, expr: 'happy' }));
    return box;
  };
})();
