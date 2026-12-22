/* Giao diện V3: sự kiện nhân sự & khủng hoảng, báo cáo "Qua tháng", thoại chung phòng tập,
   ứng dụng Đối thủ (các công ty giải trí khác) và Thực tập sinh (Trưởng phòng QL thực tập sinh). */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;
  const F = () => G.Fans;
  const Dr = () => G.Drama;
  const Ph = G.Phone;
  const Apps = (G.Apps = G.Apps || {});

  const fillT = (t, o) => t.replace(/\{(\w+)\}/g, (m, k) => (o[k] !== undefined ? o[k] : m));
  const pct = (p) => `${Math.round(p * 100)}%`;

  function pairAvatars(a, b) {
    const box = U.el('<div class="flex items-center justify-center gap-3 rounded-xl border-[3px] border-ink bg-[#FFE6EE] p-2"></div>');
    [a, b].forEach((x, i) => {
      if (!x) return;
      const cell = U.el(`<div class="flex flex-col items-center"><span data-av></span><span class="mt-0.5 max-w-[90px] truncate text-[11px] font-extrabold">${U.esc(A().name(x))}</span></div>`);
      cell.querySelector('[data-av]').replaceWith(UI.avatar(x.appearance, 48, i ? 'happy' : 'joy', 'rounded-md bg-cream'));
      box.appendChild(cell);
      if (!i) box.appendChild(U.el('<span class="text-xl">💕</span>'));
    });
    return box;
  }
  function resultModal(title, lines, head, done) {
    const body = U.el(`<div><ul class="space-y-1">${lines.map((l) => `<li class="rounded-lg border-2 border-ink/70 bg-white px-2 py-1 text-xs font-bold">${l}</li>`).join('')}</ul>
      <button class="btn btn-peach mt-3 w-full" data-close>Đã hiểu</button></div>`);
    UI.modal({ title, body, headClass: head || 'bg-cream', onClose: done });
  }

  /* ================= DANH SÁCH DỰ ÁN (hồ sơ nghệ sĩ & nhóm) ================= */
  Apps.projectsHtml = function (e) {
    const s = G.state;
    const isG = F().isGroup(e);
    const active = s.works.filter((w) => w.status === 'active' && w.kind !== 'audition' && (w.ref.id === e.id || (!isG && w.artistIds.includes(e.id)) || (!isG && e.groupId && w.ref.id === e.groupId)));
    const seen = new Set(active.map((w) => w.id));
    const done = (e.projects || []).filter((p) => !seen.has(p.wid)).slice().reverse();
    if (!active.length && !done.length) return '<p class="py-6 text-center text-sm font-semibold text-ink/60">Chưa có dự án nào.<span class="note">Nhận việc ở app Âm nhạc, app Phim & Show hoặc ra ngoài gặp đối tác.</span></p>';
    const card = (title, type, role, status, cls, when, result) => `<div class="rounded-lg border-2 border-ink/70 bg-white px-2 py-1.5">
      <div class="flex items-start justify-between gap-2"><p class="min-w-0 text-[12px] font-extrabold leading-tight">${U.esc(title)}</p><span class="chip ${cls} shrink-0">${U.esc(status)}</span></div>
      <p class="text-[10px] font-bold text-ink/60">${U.esc(type)}${role ? ` · ${U.esc(role)}` : ''}</p>
      ${when ? `<p class="text-[10px] font-bold">${when}</p>` : ''}${result ? `<p class="text-[10px] font-bold text-[#2F8F5B]">${U.esc(result)}</p>` : ''}</div>`;
    const rows = active.sort((x, y) => (x.releaseDay ?? x.end) - (y.releaseDay ?? y.end)).map((w) => {
      const type = Dr().projectType(w);
      if (w.kind === 'acting') {
        const ph = w.phase || 'filming';
        const verb = w.actType === 'film' ? 'Ra rạp' : 'Lên sóng';
        const when = ph === 'filming' ? `🎬 Quay ${U.fmtDM(w.start)}–${U.fmtDM(w.filmEnd ?? w.end)} · ${verb} sau hậu kỳ` : ph === 'post' ? `📅 ${verb} dự kiến ${U.fmtDate(w.releaseDay)}${w.pressDay ? ` · 🎙 Họp báo ${U.fmtDM(w.pressDay)}${w.barred ? ' (bị gạch tên)' : ''}` : ''}` : `✈️ Cine tour tới ${U.fmtDM(w.end)}`;
        return card(w.film ? `"${w.film}"` : w.title, type, w.role, G.Works.phaseLabel(w), ph === 'filming' ? 'bg-peach' : ph === 'post' ? 'bg-lav' : 'bg-mint', when, w.result ? w.result.metric : '');
      }
      const st = w.kind === 'album' ? (s.day < (w.recEnd ?? w.end) ? 'Đang thu âm' : 'Đang quay MV') : w.kind === 'show' ? (s.day < (w.perfStart ?? w.start) ? 'Đang tập dượt' : 'Đang diễn') : s.day < w.start ? 'Sắp thực hiện' : 'Đang thực hiện';
      const when = w.kind === 'album' ? `📅 Phát hành ${U.fmtDate(w.end)}` : w.kind === 'show' ? `📅 Biểu diễn ${U.fmtDate(w.perfStart ?? w.start)}` : `📅 ${U.fmtDM(w.start)}–${U.fmtDM(w.end)}`;
      return card(w.title, type, w.role, st, 'bg-peach', when, '');
    });
    done.forEach((p) => rows.push(card(p.title, p.type, p.role, 'Đã phát hành', 'bg-mint', `📅 ${U.fmtDate(p.release)}${p.group ? ` · cùng nhóm ${U.esc(p.group)}` : ''}`, p.result)));
    return `<div class="space-y-1.5">${rows.join('')}</div>`;
  };

  /* ================= SỰ KIỆN NHÂN SỰ ================= */
  UI.EVENTS.contractNotice = function (ev, done, a) {
    if (!a.contract || a.status !== 'debuted') { done(); return; }
    const sat = Dr().satisfaction(a);
    const bonus = Math.round(Math.max(10000000, a.fans * 400 + a.reputation * 500000) / 1e6) * 1e6;
    const detail = `<div class="rounded-xl border-[3px] border-ink bg-white p-2">${UI.infoGrid([
      ['Hết hạn', U.fmtDate(a.contract.endDay), 'bg-butter'],
      ['Mức hài lòng', `${sat.value}/100`, sat.value < 40 ? 'bg-[#FFE6E8]' : 'bg-mint'],
      ['Fan', F().fmt(a.fans), 'bg-lav'],
      ['Phí gia hạn', U.moneyShort(bonus), 'bg-white'],
    ])}${sat.value < 40 ? `<p class="mt-2 text-[11px] font-bold text-rose">⚠️ ${U.esc(A().name(a))} đang không hài lòng (${sat.reasons.map((r) => D.DISSATISFY[r]).join(', ') || 'tinh thần chưa tốt'}). Có thể sẽ từ chối gia hạn.</p>` : ''}</div>`;
    const renew = (years) => {
      if (!G.canAfford(bonus)) { UI.toast(`Cần ${U.money(bonus)} để gia hạn.`, 'warn'); G.state.eventQueue.unshift(ev); done(); return; }
      if (sat.value < 40 && !U.chance(Dr().persuadeChance(a) + 0.15)) {
        a.contract.noRenew = true;
        resultModal('📜 Không gia hạn được', [`${U.esc(A().name(a))} từ chối ký tiếp: "${U.esc(U.pick(D.ARTIST_PLEA.terminate))}"`, `Hợp đồng kết thúc ngày ${U.fmtDate(a.contract.endDay)}, sau đó bạn ấy sẽ rời công ty.`], 'bg-[#FFE6E8]', done);
        return;
      }
      G.spend(bonus, `Phí gia hạn hợp đồng – ${A().name(a)}`);
      a.contract.endDay += years * 365;
      a.contract.years += years;
      a.contract.noticed = false;
      a.mood = U.clamp(a.mood + 10, 0, 100);
      a.calmUntil = G.state.day + 90;
      A().addCloseness(a, 'ceo', 25);
      A().diary(a, `Gia hạn hợp đồng thêm ${years} năm. Hạn mới: ${U.fmtDate(a.contract.endDay)}.`);
      UI.toast(`📜 Đã gia hạn ${A().name(a)} thêm ${years} năm.`, 'ok');
      done();
    };
    G.NPC.dialog('hr', {
      closable: false,
      finalLabel: '📜 Gia hạn 2 năm',
      finalClass: 'btn-mint',
      extraButtons: [
        { label: 'Gia hạn 1 năm', cls: 'flex-1 btn-sky', onClick: () => renew(1) },
        { label: '✕ Không gia hạn', cls: 'flex-1 btn-rose', onClick: () => { a.contract.noRenew = true; A().diary(a, 'Công ty quyết định không gia hạn hợp đồng.'); a.mood = U.clamp(a.mood - 10, 0, 100); UI.toast(`${A().name(a)} sẽ rời công ty khi hết hạn.`); done(); } },
      ],
      steps: [{ text: fillT(U.pick(D.NPC_TEXT.contractNotice), { name: U.esc(A().name(a)), date: U.fmtDate(a.contract.endDay) }), detail, expr: 'normal' }],
      onDone: (ok) => { if (ok) renew(2); else done(); },
    });
  };

  UI.EVENTS.dating = function (ev, done, a) {
    const b = Dr().any(ev.otherId);
    if (!b || Dr().bond(a, b) !== 'dating') { a.caughtWith = null; done(); return; }
    const where = b.rival ? ` (${U.esc((G.Rivals.of(b) || {}).name || 'công ty khác')})` : '';
    const m = G.NPC.dialog('trainee', {
      closable: false,
      finalLabel: '🗣️ Nhắc nhở',
      finalClass: 'btn-sky',
      extraButtons: [
        { label: '💔 Bắt chia tay', cls: 'flex-1 btn-rose', onClick: () => {
          Dr().setBond(a, b, null);
          [a, b].forEach((x) => { x.closeness[x === a ? b.id : a.id] = Math.min(x.closeness[x === a ? b.id : a.id] || 0, 399); });
          a.mood = U.clamp(a.mood - 20, 0, 100);
          a.datingBan = G.state.day + 180;
          A().addCloseness(a, 'ceo', -25);
          A().diary(a, `Công ty bắt chia tay ${A().name(b)}. Khóc cả đêm…`);
          if (!b.rival) { b.mood = U.clamp(b.mood - 15, 0, 100); b.datingBan = G.state.day + 180; }
          UI.toast('Hai bạn đã phải chia tay. Tâm trạng đi xuống nhiều.', 'warn');
          done();
        } },
        { label: '🙈 Làm ngơ', cls: 'flex-1', onClick: () => { A().addCloseness(a, 'ceo', 6); a.overlooked = true; UI.toast('Bạn quyết định làm ngơ chuyện này.'); done(); } },
      ],
      steps: [{ text: fillT(U.pick(D.NPC_TEXT.dating), { name: U.esc(A().name(a)), other: U.esc(A().name(b)) + where }), detail: '<div data-pair></div><p class="note mt-2 text-[11px] font-bold text-ink/60">Nhắc nhở: giữ kín, ít rủi ro bị lộ hơn · Bắt chia tay: tâm trạng giảm mạnh, dễ bất mãn · Làm ngơ: bạn ấy quý bạn hơn nhưng dễ bị chụp lén khi ra mắt.</p>', expr: 'normal' }],
      onDone: (ok) => {
        if (!ok) { done(); return; }
        a.warned = true;
        a.mood = U.clamp(a.mood - 5, 0, 100);
        A().diary(a, `Bị nhắc nhở chuyện hẹn hò với ${A().name(b)}. Phải kín đáo hơn.`);
        UI.toast('Đã nhắc nhở. Hai bạn hứa sẽ kín đáo.');
        done();
      },
    });
    const slot = m.body.querySelector('[data-pair]');
    if (slot) slot.replaceWith(pairAvatars(a, b));
  };

  UI.EVENTS.quitRequest = function (ev, done, a) {
    if (a.status !== 'trainee' || a.contract) { done(); return; }
    const chance = Dr().persuadeChance(a);
    G.NPC.dialog('trainee', {
      closable: false,
      finalLabel: `🙏 Thuyết phục ở lại (~${pct(chance)})`,
      finalClass: 'btn-mint',
      extraButtons: [{ label: '👋 Để bạn ấy đi', cls: 'flex-1 btn-rose', onClick: () => { const line = U.pick(D.ARTIST_PLEA.leave); Dr().release(a, 'quit'); G.Office.refresh(); resultModal('👋 Chia tay', [`${U.esc(A().name(a))}: "${U.esc(line)}"`, 'Bạn ấy đã rời công ty và có thể ký với công ty khác.'], 'bg-cream', done); } }],
      steps: [
        { text: fillT(U.pick(D.NPC_TEXT.quit), { name: U.esc(A().name(a)), months: ev.months || 8 }), expr: 'normal' },
        { text: `<b>${U.esc(A().name(a))}</b>: "${U.esc(U.pick(D.ARTIST_PLEA.quit))}"`, tip: `Khả năng thuyết phục dựa trên độ thân với sếp, tính cách ${a.mbti} và uy tín công ty.`, expr: 'normal' },
      ],
      onDone: (ok) => {
        if (!ok) { done(); return; }
        if (U.chance(chance)) {
          a.promiseUntil = G.state.day + 75;
          a.mood = U.clamp(a.mood + 12, 0, 100);
          A().addCloseness(a, 'ceo', 15);
          A().diary(a, `Sếp hứa sẽ sớm cho mình ra mắt. Mình sẽ đợi thêm.`);
          resultModal('🙏 Thuyết phục thành công', [`${U.esc(A().name(a))}: "${U.esc(U.pick(D.ARTIST_PLEA.stay))}"`, 'Hãy cho bạn ấy ra mắt hoặc tham gia dự án trong khoảng 2 tháng tới.'], 'bg-mint', done);
        } else {
          const line = U.pick(D.ARTIST_PLEA.leave);
          Dr().release(a, 'quit');
          G.Office.refresh();
          resultModal('👋 Không giữ được', [`${U.esc(A().name(a))}: "${U.esc(line)}"`, 'Bạn ấy đã rời công ty.'], 'bg-[#FFE6E8]', done);
        }
      },
    });
  };

  UI.EVENTS.terminate = function (ev, done, a) {
    if (a.status !== 'debuted' || !a.contract) { done(); return; }
    const chance = Dr().persuadeChance(a);
    const comp = Dr().compensation(a);
    const reasons = (ev.reasons || []).map((r) => D.DISSATISFY[r]).filter(Boolean).join(', ') || 'không còn hứng thú';
    const detail = `<div class="rounded-xl border-[3px] border-ink bg-white p-2">${UI.infoGrid([
      ['Hợp đồng còn', U.duration(Math.max(0, a.contract.endDay - G.state.day)), 'bg-white'],
      ['Thuyết phục', `~${pct(chance)}`, 'bg-mint'],
      ['Tiền bồi thường', U.moneyShort(comp), 'bg-butter'],
      ['Thân với bạn', `${A().hearts(a.closeness.ceo)} tim`, 'bg-[#FFE6EE]'],
    ])}<p class="note mt-2 text-[11px] font-bold text-ink/60">Thuyết phục thất bại: bạn ấy vẫn đi và chỉ trả 30% tiền bồi thường. Uy tín công ty, trụ sở sở hữu riêng và MBTI ảnh hưởng tới kết quả.</p></div>`;
    const leave = (ratio, title, head) => {
      const money = Math.round(comp * ratio);
      if (money) G.addIncome(money, `Bồi thường vi phạm hợp đồng – ${A().name(a)}`);
      const line = U.pick(D.ARTIST_PLEA.leave);
      const name = A().name(a);
      Dr().release(a, 'terminate');
      G.Office.refresh();
      resultModal(title, [`${U.esc(name)}: "${U.esc(line)}"`, money ? `💰 Công ty nhận ${U.money(money)} tiền bồi thường.` : 'Không nhận được bồi thường.'], head, done);
    };
    G.NPC.dialog('dept', {
      closable: false,
      finalLabel: `🙏 Thuyết phục (~${pct(chance)})`,
      finalClass: 'btn-mint',
      extraButtons: [{ label: `💰 Đòi bồi thường (${U.moneyShort(comp)})`, cls: 'flex-1 btn-butter', onClick: () => leave(1, '📜 Chấm dứt hợp đồng', 'bg-butter') }],
      steps: [
        { text: fillT(U.pick(D.NPC_TEXT.terminate), { name: U.esc(A().name(a)), reasons }), detail, expr: 'normal' },
        { text: `<b>${U.esc(A().name(a))}</b>: "${U.esc(U.pick(D.ARTIST_PLEA.terminate))}"`, expr: 'normal' },
      ],
      onDone: (ok) => {
        if (!ok) { done(); return; }
        if (U.chance(chance)) {
          a.calmUntil = G.state.day + 120;
          a.datingBan = 0;
          a.mood = U.clamp(a.mood + 18, 0, 100);
          A().addCloseness(a, 'ceo', 20);
          A().diary(a, `Nói chuyện thẳng thắn với sếp. Mình sẽ ở lại.`);
          resultModal('🤝 Giữ chân thành công', [`${U.esc(A().name(a))}: "${U.esc(U.pick(D.ARTIST_PLEA.stay))}"`, 'Mức hài lòng được cải thiện. Hãy giảm tải công việc và quan tâm bạn ấy nhiều hơn.'], 'bg-mint', done);
        } else leave(0.3, '💔 Thuyết phục thất bại', 'bg-[#FFE6E8]');
      },
    });
  };

  /* ================= KHỦNG HOẢNG TRUYỀN THÔNG ================= */
  UI.EVENTS.scandal = function (ev, done) {
    const s = G.state;
    const sc = s.scandals.find((x) => x.id === ev.scandalId);
    const e = sc && F().entity(sc.ref);
    if (!sc || !e || sc.response) { done(); return; }
    const T = D.SCANDALS[sc.type];
    const def = Dr().defense(e);
    const owned = G.Company.owns(s.officeLevel);
    const body = U.el(`<div class="space-y-2">
      <div class="contract-paper rounded-md border-2 border-[#C9B89A] p-2">
        <p class="text-[10px] font-extrabold uppercase text-rose">🔥 ${D.SCANDAL_CATS[T.cat].name} · ${U.esc(T.name)} · Mức độ ${'!'.repeat(sc.sev)}</p>
        <p class="text-sm font-extrabold leading-snug">${U.esc(sc.title)}</p>
        <p class="text-[11px] font-semibold text-ink/70">${U.esc(sc.body)}</p>
        ${sc.probe && !sc.verdict ? '<p class="mt-1 text-[11px] font-extrabold text-rose">🚨 Cơ quan chức năng đang xác minh.</p>' : ''}
      </div>
      <div class="flex items-center gap-2"><span data-av></span><div class="text-[11px] font-bold leading-snug">
        <p>📉 Danh tiếng −${sc.loss.rep} · ${sc.loss.casual.toLocaleString('vi-VN')} fan rời đi · Antifan +${sc.loss.anti.toLocaleString('vi-VN')}</p>
        <p>${e.fandom ? `🛡️ Fandom ${U.esc(e.fandom.name)} (trung thành ${Math.round(e.fandom.loyalty)}) đang bênh vực, giảm ${pct(def)} thiệt hại.` : '🛡️ Chưa có fandom đứng ra bênh vực.'}</p>
        <p class="note">${owned ? 'Trụ sở thuộc sở hữu công ty: báo chí tin lời công ty hơn.' : 'Đang thuê trụ sở: mua đứt tòa nhà sẽ tăng uy tín khi xử lý khủng hoảng.'}</p>
      </div></div>
      <h4 class="section-title">Chọn cách xử lý</h4>
      <div class="space-y-1.5" data-opts></div>
    </div>`);
    const av = F().isGroup(e) ? Apps.entAvatar(e, 44) : UI.avatar(e.appearance, 44, 'sad', 'rounded-md bg-cream shrink-0');
    body.querySelector('[data-av]').replaceWith(av);
    const m = UI.modal({ title: '🚨 Khủng hoảng truyền thông', body, closable: false, headClass: 'bg-[#FFD9DC]', onClose: () => {} });
    const wrap = body.querySelector('[data-opts]');
    D.PR_OPTIONS.forEach((opt) => {
      const cost = Dr().prCost(sc, opt);
      const can = !cost || G.canAfford(cost);
      const p = Dr().prChance(sc, opt);
      const b = U.el(`<button class="btn w-full flex-col items-start text-left ${can ? 'bg-white' : ''}" ${can ? '' : 'disabled'}>
        <span class="text-sm font-extrabold">${opt.icon} ${opt.name}${cost ? ` · ${U.moneyShort(cost)}` : ''}</span>
        <span class="text-[11px] font-bold text-ink/60"><span class="note" data-h="${opt.name}">${opt.desc}</span>Thành công ~${pct(p)}.${can ? '' : ' Không đủ tiền.'}</span></button>`);
      b.onclick = () => {
        const r = Dr().respond(sc, opt.key);
        if (!r.lines) { UI.toast(r.msg, 'warn'); return; }
        m.close();
        resultModal(r.ok ? '✅ Đã kiểm soát khủng hoảng' : '⚠️ Khủng hoảng chưa lắng', r.lines.map(U.esc), r.ok ? 'bg-mint' : 'bg-[#FFE6E8]', () => { G.Office.refresh(); done(); });
      };
      wrap.appendChild(b);
    });
  };

  UI.EVENTS.pressBarred = function (ev, done, a) {
    const w = G.Works.byId(ev.workId);
    G.NPC.dialog('dept', {
      finalLabel: 'Đã hiểu',
      steps: [{ text: `Sếp ơi, em vừa nhận tin từ đoàn phim <b>"${U.esc(w ? w.film || w.title : '')}"</b>: vì <b>${U.esc(A().name(a))}</b> đang vướng scandal chưa giải quyết, họ quyết định không cho bạn ấy dự họp báo ra mắt để bảo vệ hình ảnh dự án.`, tip: 'Danh tiếng giảm, Hóng Biến Showbiz đang bàn tán, và lượng fan mới khi phim lên sóng sẽ giảm. Hãy xử lý scandal sớm cho những dự án sau.', expr: 'normal' }],
      onDone: () => done(),
    });
  };

  /* ================= QUA THÁNG ================= */
  const STOP_LABEL = { hospital: 'có nghệ sĩ nhập viện', contractNotice: 'hợp đồng sắp hết hạn', contractEnd: 'hợp đồng đã hết hạn', scandal: 'có scandal', terminate: 'nghệ sĩ đòi chấm dứt hợp đồng', quitRequest: 'thực tập sinh xin nghỉ', dating: 'phát hiện thực tập sinh hẹn hò', traineeEval: 'cần quyết định về thực tập sinh', evalReport: 'có kết quả đánh giá thực tập sinh', burnout: 'có nghệ sĩ kiệt quệ', anniversary: 'tới ngày kỷ niệm debut', retire: 'có nghệ sĩ xin giải nghệ', weight: 'yêu cầu giảm cân', castingOffer: 'có kết quả thử vai', invite: 'có lời mời lớn', schedReminder: 'có lịch đã nhận chưa xếp vào Lịch', cineTourInvite: 'có lời mời cine tour', leaveAsk: 'có nghệ sĩ xin tạm ngưng', parentVisit: 'phụ huynh tới gặp', moveOut: 'có nghệ sĩ xin ra ở riêng', homeRisk: 'nghệ sĩ gặp chuyện ở nhà riêng', newyearCouple: 'nghệ sĩ bị khui hẹn hò', babyNews: 'có tin vui em bé', f2Ask: 'con của nghệ sĩ muốn vào nghề' };
  UI.skipMonth = function () {
    const r = G.Time.skipMonth();
    if (!r) return;
    const s = G.state;
    const diff = s.money - r.money;
    const body = U.el(`<div class="space-y-2">
      <p class="text-xs font-bold text-ink/70">${U.fmtDate(r.from)} → ${U.fmtDate(r.to)} · ${r.days} ngày</p>
      ${r.stopped ? `<p class="rounded-lg border-2 border-rose bg-[#FFE6E8] px-2 py-1 text-xs font-bold text-rose">⏸ Tạm dừng sớm vì ${STOP_LABEL[r.stopped] || 'có sự kiện quan trọng'}.</p>` : ''}
      <div class="grid grid-cols-3 gap-1.5">
        <div class="px-card-flat bg-mint p-1.5"><p class="text-[9px] font-extrabold uppercase text-ink/60">Thu</p><p class="text-xs font-extrabold tabular-nums">+${U.moneyShort(r.income)}</p></div>
        <div class="px-card-flat bg-peach p-1.5"><p class="text-[9px] font-extrabold uppercase text-ink/60">Chi</p><p class="text-xs font-extrabold tabular-nums">−${U.moneyShort(r.expense)}</p></div>
        <div class="px-card-flat ${diff >= 0 ? 'bg-butter' : 'bg-[#FFE6E8]'} p-1.5"><p class="text-[9px] font-extrabold uppercase text-ink/60">Chênh lệch</p><p class="text-xs font-extrabold tabular-nums">${diff >= 0 ? '+' : '−'}${U.moneyShort(Math.abs(diff))}</p></div>
      </div>
      <p class="text-xs font-extrabold">Số dư: ${U.money(s.money)}</p>
      ${r.done.length ? `<h4 class="section-title">Kết quả trong thời gian qua</h4><div class="space-y-1">${r.done.slice(0, 10).map((d) => `<div class="rounded-lg border-2 border-ink/70 bg-white px-2 py-1"><p class="text-[11px] font-extrabold">${U.esc(d.title)}</p>${(d.lines || []).slice(0, 3).map((l) => `<p class="text-[10px] font-bold text-ink/70">${U.esc(l)}</p>`).join('')}</div>`).join('')}${r.done.length > 10 ? `<p class="text-[10px] font-bold text-ink/50">…và ${r.done.length - 10} việc khác</p>` : ''}</div>` : '<p class="text-xs font-semibold text-ink/60">Không có công việc nào hoàn thành.</p>'}
      ${r.declined.length ? `<p class="text-[11px] font-bold text-ink/60">✉️ Đã tự từ chối ${r.declined.length} lời mời nhỏ: ${U.esc([...new Set(r.declined)].join(', '))}.</p>` : ''}
      ${r.news.length ? `<h4 class="section-title">Tin nổi bật</h4><div class="space-y-1">${r.news.map((n) => `<p class="rounded-lg border-2 border-dashed border-ink/30 bg-cream px-2 py-1 text-[11px] font-bold">📰 ${U.esc(n.title)}</p>`).join('')}</div>` : ''}
      <button class="btn btn-peach w-full" data-close>Tiếp tục</button>
    </div>`);
    UI.modal({ title: '⏩ Báo cáo qua tháng', body, headClass: 'bg-lav', onClose: () => { G.Office.refresh(); setTimeout(UI.flushEvents, 80); } });
  };

  /* ================= THOẠI CHUNG PHÒNG TẬP ================= */
  const RT = (G.RoomTalk = { bubbles: {} });
  const TALK_ROOMS = ['vocal', 'dance', 'acting', 'improv', 'lounge'];
  RT.exchange = function (a, b, room) {
    const lang = Dr().commonLang(a, b);
    const bond = Dr().bond(a, b);
    const pts = a.closeness[b.id] || 0;
    let pool, kind = 'room';
    if (!lang) { pool = D.TALK_BARRIER; kind = 'barrier'; }
    else if (bond === 'dating' && U.chance(0.6)) { pool = D.TALK_DATING; kind = 'dating'; }
    else if (bond === 'dislike') { pool = D.TALK_DISLIKE; kind = 'dislike'; }
    else if ((a.stats.stamina < 30 || b.stats.stamina < 30) && U.chance(0.6)) { pool = D.TALK_TIRED; kind = 'tired'; }
    else if (pts >= 400 && U.chance(0.35)) { pool = D.TALK_CLOSE; kind = 'close'; }
    else if (a.mbti[0] === 'I' && b.mbti[0] === 'I' && pts < 120 && U.chance(0.5)) { pool = D.TALK_SHY; kind = 'shy'; }
    else pool = D.ROOM_TALK[room] || D.ROOM_TALK.lounge;
    const o = { a: A().name(a), b: A().name(b), like: U.pick(a.likes) };
    let [l1, l2] = U.pick(pool).map((t) => fillT(t, o));
    if (kind === 'room' && a.mood < 30) l1 = '(thở dài) ' + l1;
    if (kind === 'room' && b.personality.includes('Hài hước') && U.chance(0.3)) l2 += ' 😂';
    return { lines: [l1, l2], kind };
  };
  /* Màn hình chính yên tĩnh: chỉ có vài câu trong giờ nghỉ trưa, hoặc khi Chủ tịch ghé vào phòng */
  let lastVisit = 0;
  RT.visit = function () {
    const now = performance.now();
    if (now - lastVisit < 40000 || !U.chance(0.3)) return;
    lastVisit = now;
    setTimeout(() => { try { RT.tick(true); } catch (e) { console.warn(e); } }, 700);
  };
  RT.tick = function (visit) {
    const s = G.state;
    if (!s || !document.getElementById('roomSprites') || G.UI.isBlocked() || s.speed === 0 || s.dayEnded) return;
    const room = s.currentRoom;
    if (!TALK_ROOMS.includes(room)) return;
    if (!visit) {
      if (s.minute < 12 * 60 || s.minute >= 14 * 60 || s.lunchTalk === s.day) return;
      if (!U.chance(0.4)) return;
    }
    const here = G.Facility.inRoom(room, s.roomNo || 0).filter((a) => A().available(a));
    if (here.length < 2) return;
    if (!visit) s.lunchTalk = s.day; // mỗi trưa nhiều nhất một cuộc trò chuyện
    const [a, b] = U.pickN(here, 2);
    const ex = RT.exchange(a, b, room);
    const now = performance.now();
    RT.bubbles = {};
    RT.bubbles[a.id] = { text: ex.lines[0], from: now, until: now + 2700 };
    RT.bubbles[b.id] = { text: ex.lines[1], from: now + 2700, until: now + 5900 };
    s.roomChats.unshift({ day: s.day, minute: s.minute, room, a: a.id, b: b.id, lines: ex.lines, kind: ex.kind });
    if (s.roomChats.length > 30) s.roomChats.length = 30;
    // Chút tác dụng: thân thêm, đôi khi ghi nhật ký
    if (ex.kind !== 'dislike' && U.chance(0.35)) A().addCloseness(a, b.id, U.ri(1, 3));
    if (U.chance(0.08)) {
      const txt = ex.kind === 'barrier' ? `Cố nói chuyện với ${A().name(b)} bằng tay chân, buồn cười ghê.` : `Ở ${D.ROOMS[room].name.toLowerCase()}, ${A().name(b)} nói: "${ex.lines[1]}"`;
      A().diary(a, txt);
    }
    RT.render();
    setTimeout(RT.render, 2720);
    setTimeout(RT.render, 5950);
  };
  RT.render = function () {
    const host = document.getElementById('roomSprites');
    if (!host) return;
    host.querySelectorAll('.talk-bubble').forEach((x) => x.remove());
    const now = performance.now();
    Object.entries(RT.bubbles).forEach(([id, bb]) => {
      if (now < bb.from - 40 || now > bb.until) return;
      const slot = host.querySelector(`[data-aid="${id}"]`);
      if (!slot) return;
      slot.appendChild(U.el(`<span class="talk-bubble" role="status">${U.esc(bb.text)}</span>`));
    });
    const btn = document.getElementById('btnRoomChat');
    if (btn) btn.classList.toggle('hidden', !G.state.roomChats.some((c) => c.room === G.state.currentRoom));
  };
  RT.openLog = function () {
    const s = G.state;
    const list = s.roomChats.filter((c) => c.room === s.currentRoom).slice(0, 12);
    const body = U.el(`<div class="space-y-2">${list.length ? '' : '<p class="text-xs font-semibold text-ink/60">Chưa có cuộc trò chuyện nào ở phòng này.</p>'}</div>`);
    list.forEach((c) => {
      const a = A().byId(c.a), b = A().byId(c.b);
      if (!a || !b) return;
      const card = U.el(`<div class="px-card-flat bg-white p-2"><p class="mb-1 text-[10px] font-bold text-ink/50">${U.fmtDM(c.day)} · ${U.fmtTime(c.minute)}${c.kind === 'barrier' ? ' · 🌐 Khác ngôn ngữ' : c.kind === 'dislike' ? ' · 😤 Không ưa nhau' : c.kind === 'dating' ? ' · 💕' : ''}</p></div>`);
      [[a, c.lines[0]], [b, c.lines[1]]].forEach(([x, t]) => {
        const row = U.el(`<div class="mt-1 flex items-start gap-2"><span data-av></span><p class="speech flex-1 py-1 text-[12px]"><b>${U.esc(A().name(x))}:</b> ${U.esc(t)}</p></div>`);
        row.querySelector('[data-av]').replaceWith(UI.avatar(x.appearance, 30, A().expression(x), 'rounded bg-cream shrink-0'));
        card.appendChild(row);
      });
      body.appendChild(card);
    });
    UI.modal({ title: `💬 Trò chuyện ở ${D.ROOMS[s.currentRoom] ? D.ROOMS[s.currentRoom].name : 'phòng'}`, body });
  };
  setInterval(() => { try { RT.tick(); } catch (e) { console.warn(e); } }, 6500);

  /* ================= APP: ĐỐI THỦ ================= */
  function openAgency(ag) {
    const s = G.state;
    const roster = G.Rivals.publicRoster(ag).sort((x, y) => y.fans - x.fans);
    const body = U.el(`<div class="space-y-2">
      <div class="px-card-flat p-2" style="background:${ag.color}33"><p class="text-sm font-extrabold">${U.esc(ag.name)}</p>
        <p class="text-[11px] font-bold text-ink/70">Cấp ${ag.level} · ${roster.length} nghệ sĩ · ${F().fmt(G.Rivals.fans(ag))} fan · Thành lập ${U.fmtDate(ag.founded)}</p>
        <p class="text-[11px] font-bold text-ink/70">📱 Tài khoản Phở bò công ty: ${F().fmt(ag.followers)} người theo dõi</p></div>
      ${G.Career.agencyGroups(ag).length ? `<h4 class="section-title">Nhóm nhạc</h4><div class="col-grid space-y-1.5">${G.Career.agencyGroups(ag).map((g) => `<div class="px-card-flat bg-white p-2"><p class="text-[13px] font-extrabold">👥 ${U.esc(g.name)} <span class="text-[11px] font-bold text-ink/60">· nhóm ${g.gender === 'Nữ' ? 'nữ' : 'nam'} ${g.members.length} người · Debut ${U.fmtDate(g.debutDay)}</span></p><p class="text-[11px] font-semibold text-ink/70">${G.Career.members(g).map((x) => U.esc(A().name(x))).join(', ')}</p></div>`).join('')}</div><h4 class="section-title">Nghệ sĩ</h4>` : ''}
      <div class="col-grid space-y-1.5" data-l></div>
      </div>`);
    const l = body.querySelector('[data-l]');
    roster.forEach((r) => {
      const knows = s.artists.filter((a) => a.closeness[r.id] !== undefined);
      const rel = knows.map((a) => { const bd = Dr().bond(a, r); return `${A().name(a)} ${bd === 'dating' ? '💕' : bd === 'dislike' ? '😤' : `${A().hearts(a.closeness[r.id])}♥`}`; }).join(' · ');
      const row = U.el(`<button class="px-card-flat flex w-full items-center gap-2 bg-white p-1.5 text-left"><span data-av></span><span class="block min-w-0 flex-1">
        <span class="block truncate text-xs font-extrabold">${U.esc(A().name(r))} ${r.account ? '<span title="Có tài khoản Phở bò riêng">📱</span>' : ''} ${r.prevAgency === s.ceo.companyName ? '<span class="chip bg-butter">Cựu nghệ sĩ của bạn</span>' : ''}</span>
        <span class="block text-[11px] font-extrabold">${U.esc(G.Career.line(r))}</span>
        <span class="block text-[10px] font-bold text-ink/60">${A().age(r)} tuổi · ${U.esc(r.nationality)} · ${F().fmt(r.fans)} fan · Danh tiếng ${r.reputation}</span>
        ${rel ? `<span class="block text-[10px] font-bold text-[#7C5CFF]">Quen biết: ${U.esc(rel)}</span>` : ''}</span><span class="text-ink/40">›</span></button>`);
      row.querySelector('[data-av]').replaceWith(UI.avatar(r.appearance, 34, 'happy', 'rounded-md bg-cream shrink-0'));
      row.onclick = () => G.Profile.openRival(r);
      l.appendChild(row);
    });
    if (!roster.length) l.innerHTML = '<p class="text-xs font-semibold text-ink/60">Công ty chưa có nghệ sĩ nào ra mắt.</p>';
    UI.modal({ title: `🏢 ${U.esc(ag.name)}`, body, sheet: true });
  }

  /* Hồ sơ nghệ sĩ công ty khác: chỉ xem, thông tin công khai */
  const RIVAL_HELLO = [
    'Chào bạn, rất vui được gặp!',
    'Mọi người nhớ ủng hộ sản phẩm mới của mình nha.',
    'Dạo này lịch hơi kín nhưng vẫn ổn ạ.',
    'Cảm ơn mọi người đã luôn ở bên mình.',
    'Hôm nay trời đẹp ghê, làm việc cũng có động lực hơn.',
  ];
  G.Profile.openRival = function (r) {
    const s = G.state;
    if (!r) return;
    if (r.outside) { G.V6UI.outsider(r); return; }
    const ag = G.Rivals.of(r);
    if (!G.Rivals.isPublic(r) && r.prevAgency !== s.ceo.companyName) { UI.toast('Thông tin thực tập sinh của công ty khác không được công khai.', 'warn'); return; }
    const posts = s.posts.filter((p) => p.ref.type === 'rival' && p.ref.id === r.id).slice(0, 3);
    const speech = posts.length ? posts[0].text : U.pick(RIVAL_HELLO);
    const row = (label, value) => `<div class="flex gap-2 border-b border-dashed border-ink/20 py-1.5 text-[13px]"><span class="w-[92px] shrink-0 font-bold text-ink/60">${label}</span><span class="min-w-0 flex-1 font-semibold">${value}</span></div>`;
    const dob = `${U.p2(r.dob.d)}/${U.p2(r.dob.m)}/${r.dob.y}`;
    const talents = (r.talents || []).length ? r.talents.map((t) => `<span class="chip bg-lav" title="${U.esc(D.TALENTS[t].desc)}">✦ ${D.TALENTS[t].name}</span>`).join(' ') : '<span class="text-ink/50">Không có</span>';
    const knows = s.artists.filter((a) => a.closeness[r.id] !== undefined).sort((x, y) => y.closeness[r.id] - x.closeness[r.id]);
    const relHtml = knows.length ? knows.map((a) => {
      const pts = a.closeness[r.id];
      const bd = Dr().bond(a, r);
      return `<div class="px-card-flat flex items-center gap-2 bg-white p-1.5"><span data-avatar="${a.id}" data-size="32" class="rounded-md bg-cream"></span><div class="min-w-0 flex-1">
        <p class="truncate text-xs font-extrabold">${U.esc(A().name(a))}</p>
        <div class="flex flex-wrap items-center gap-1">${UI.hearts(pts, true)}<span class="text-[11px] font-bold text-ink/70">${bd === 'married' ? 'Vợ chồng 💍' : bd === 'dating' ? 'Đang hẹn hò 💕' : bd === 'dislike' ? 'Không ưa nhau 😤' : A().heartLabel(A().hearts(pts), a, r)}</span>${G.V4UI ? G.V4UI.familyChip(a, r) : ''}</div>
        ${G.Acq ? `<p class="text-[10px] font-bold text-ink/55">🤝 ${U.esc(G.Acq.reason(a, r))}</p>` : ''}
        ${Dr().commonLang(a, r) ? '' : '<p class="text-[10px] font-bold text-[#5F86BF]">🌐 Không chung ngôn ngữ</p>'}</div>${a.status === 'debuted' && G.Collab.close(a, r) ? `<button class="btn btn-sm btn-lav shrink-0 px-2 text-[11px]" data-collab="${a.id}">🤝 Hợp tác</button>` : ''}</div>`;
    }).join('') : '<p class="text-xs font-semibold text-ink/60">Chưa có nghệ sĩ nào của bạn quen người này.<span class="note">Đi làm ở ngoài nhiều sẽ dễ gặp nhau hơn.</span></p>';
    const postHtml = posts.length ? posts.map((p) => `<div class="rounded-lg border-2 border-ink/60 bg-white px-2 py-1.5"><p class="text-[10px] font-bold text-ink/50">${U.fmtDM(p.day)} · ❤️ ${F().fmt(G.Social.live(p).likes)}</p><p class="text-[12px] font-semibold">${U.esc(p.text)}</p></div>`).join('') : `<p class="text-xs font-semibold text-ink/60">${r.account ? 'Chưa đăng bài nào gần đây.' : 'Không dùng tài khoản Phở bò riêng.'}</p>`;
    const scandal = (s.scandals || []).find((x) => x.ref && x.ref.id === r.id && !x.resolved);
    const skills = `<h4 class="section-title mb-2">Năng lực (theo đánh giá bên ngoài)</h4><div class="space-y-1.5">${['vocal', 'dance', 'improv', 'acting', 'visual'].map((k) => UI.statBar(k, r.stats[k])).join('')}</div>`;
    const body = U.el(`<div class="duo"><div class="duo-l">
      <div class="relative border-b-[3px] border-ink px-3 pb-3 pt-3" style="background:repeating-linear-gradient(45deg,${ag ? ag.color : '#E6EEF8'}33 0 8px,#FFFFFF 8px 16px)">
        <div class="flex items-end gap-3">
          <div class="relative shrink-0 rounded-xl border-[3px] border-ink bg-cream" style="width:136px;height:200px;box-shadow:0 4px 0 #3B2B2B">
            <div class="absolute inset-x-0 bottom-0 h-10 rounded-b-lg bg-[#E3E9F2]"></div>
            <div class="absolute left-1/2 top-1 -translate-x-1/2" data-bigsprite></div>
          </div>
          <div class="min-w-0 flex-1 pb-1">
            <div class="speech mb-3 text-[13px]">${U.esc(speech)}</div>
            <p class="truncate text-lg font-extrabold leading-tight">${U.esc(A().name(r))}</p>
            ${r.stageName ? `<p class="truncate text-[11px] font-bold text-ink/60">Tên thật: ${U.esc(r.realName)}</p>` : ''}
            <div class="mt-1 flex flex-wrap gap-1">
              <span class="chip bg-butter">${G.Career.icon(r)} ${U.esc(G.Career.role(r))}</span>
              <span class="chip bg-white">📅 ${G.Career.debutText(r)}</span>
              ${ag ? `<span class="chip" style="background:${ag.color}55">🏢 ${U.esc(ag.name)}</span>` : '<span class="chip bg-white">Tự do</span>'}
              ${r.account ? '<span class="chip bg-sky2">📱 Phở bò</span>' : ''}
              ${r.prevAgency === s.ceo.companyName ? '<span class="chip bg-peach">Cựu nghệ sĩ của bạn</span>' : ''}
            </div>
          </div>
        </div>
      </div>
      <div class="duo-only px-4 py-3">${skills}</div>
      </div><div class="duo-r px-4 py-3">
        ${scandal ? `<div class="mb-2 rounded-lg border-2 border-ink bg-[#FFF0F1] px-2 py-1.5 text-xs font-bold">🚨 Đang dính lùm xùm trên mạng</div>` : ''}
        ${ag ? row('Công ty', `${U.esc(ag.name)} · cấp ${ag.level}`) : ''}
        ${row('Nghề', `<b>${G.Career.icon(r)} ${U.esc(G.Career.role(r))}</b>`)}
        ${row('Ngày debut', G.Career.debutRow(r))}
        ${G.Career.groupOf(r) ? row('Cùng nhóm', G.Career.members(G.Career.groupOf(r)).filter((x) => x !== r).map((x) => U.esc(A().name(x))).join(', ')) : ''}
        ${row('Tuổi', `${A().age(r)} tuổi · ${r.gender} · ${dob}`)}
        ${G.V4UI ? G.V4UI.familyRow(r, row) : ''}
        ${row('Quốc tịch', `${U.esc(r.nationality)} · ${U.esc(r.hometown)}`)}
        ${row('Chiều cao', `${r.height} cm`)}
        ${row('Tính cách', r.personality.join(', '))}
        ${row('MBTI', r.mbti)}
        ${row('Tài năng', `<span class="flex flex-wrap gap-1">${talents}</span>`)}
        ${row('Ngôn ngữ', r.languages.join(', '))}
        ${row('Danh tiếng', `<span class="flex items-center gap-2"><span class="stat-bar"><span style="width:${r.reputation}%;background:#FFB38A"></span></span><b class="tabular-nums">${r.reputation}</b></span>`)}
        ${row('Fan', `<b class="tabular-nums">${r.fans.toLocaleString('vi-VN')}</b> người hâm mộ`)}
        <div class="duo-hide mt-4">${skills}</div>
        <h4 class="section-title mb-2 mt-4">Quen biết nghệ sĩ của bạn</h4>
        <div class="space-y-1.5">${relHtml}</div>
        <h4 class="section-title mb-2 mt-4">Bài đăng gần đây</h4>
        <div class="space-y-1.5">${postHtml}</div>
      </div></div>`);
    body.querySelectorAll('[data-collab]').forEach((b) => (b.onclick = () => G.V5UI.collab(A().byId(b.dataset.collab), r)));
    UI.modal({ title: 'Hồ sơ nghệ sĩ công ty khác', body, className: 'modal-duo', bodyClass: 'flex-1 overflow-y-auto' });
    const c = document.createElement('canvas');
    c.width = 32; c.height = 48;
    c.style.width = '128px'; c.style.height = '192px';
    body.querySelector('[data-bigsprite]').appendChild(c);
    G.Anim.register(c, () => ({ ap: r.appearance, expr: scandal ? 'sad' : 'happy' }));
    UI.hydrateAvatars(body, (id) => A().byId(id));
  };

  Ph.register('rivals', {
    label: 'Đối thủ', icon: 'rivals', bg: 'bg-[#E6EEF8]', title: 'Các công ty giải trí',
    render(el) {
      const s = G.state;
      const rows = G.Rivals.ranking();
      el.innerHTML = `<p class="mx-3 mt-3 text-[11px] font-bold text-ink/60">${s.rivals.length}/${D.RIVAL_MAX} công ty đối thủ<span class="note">Công ty đối thủ mới sẽ xuất hiện dần theo thời gian; mỗi công ty có thể lên hoặc xuống cấp tùy thành tích.</span></p>
        <h4 class="section-title mx-3 mb-1 mt-3">Bảng xếp hạng theo tổng fan</h4><div class="mx-3 space-y-1.5" data-l></div>
        ${s.exArtists.length ? `<h4 class="section-title mx-3 mb-1 mt-3">Cựu nghệ sĩ đang tự do</h4><div class="mx-3 space-y-1">${s.exArtists.slice(-6).reverse().map((x) => `<p class="rounded-lg border-2 border-ink/60 bg-white px-2 py-1 text-[11px] font-bold">${U.esc(A().name(x))} · rời ${U.fmtDM(x.leftDay)} · ${F().fmt(x.fans)} fan<span class="block text-ink/60">${U.esc(G.Career.line(x))}</span></p>`).join('')}</div>` : ''}`;
      const l = el.querySelector('[data-l]');
      rows.forEach((r, i) => {
        const b = U.el(`<button class="px-card-flat flex w-full items-center gap-2 p-2 text-left ${r.mine ? 'bg-butter' : 'bg-white'}">
          <span class="font-pixel w-6 text-center text-[22px] leading-none">${i + 1}</span>
          <span class="h-8 w-2 shrink-0 rounded border-2 border-ink" style="background:${r.color}"></span>
          <span class="min-w-0 flex-1"><span class="block truncate text-xs font-extrabold">${U.esc(r.name)}${r.mine ? ' (bạn)' : ''}</span>
          <span class="block text-[10px] font-bold text-ink/60">Cấp ${r.level} · ${r.mine ? `${r.count}/${r.cap}` : r.count} nghệ sĩ · ${F().fmt(r.fans)} fan</span></span>${r.mine ? '' : '<span class="text-ink/40">›</span>'}</button>`);
        if (!r.mine) b.onclick = () => openAgency(G.Rivals.byId(r.id));
        l.appendChild(b);
      });
    },
  });

  /* ================= APP: THỰC TẬP SINH ================= */
  function pickProject(a) {
    const body = U.el('<div class="space-y-1.5"></div>');
    const m = UI.modal({ title: `🌱 Dự án tiền ra mắt – ${U.esc(A().name(a))}`, body });
    D.PREDEBUT.forEach((p) => {
      const can = G.canAfford(p.cost);
      const b = U.el(`<button class="btn w-full flex-col items-start text-left ${can ? 'bg-white' : ''}" ${can ? '' : 'disabled'}>
        <span class="text-sm font-extrabold">${U.esc(p.name)} · ${U.moneyShort(p.cost)}</span>
        <span class="text-[11px] font-bold text-ink/60"><span class="note" data-h="${p.name}">${U.esc(p.desc)}</span>${p.days} ngày · +${p.fans[0]}–${p.fans[1]} fan · ${D.STATS[p.stat].name} tăng nhẹ</span></button>`);
      b.onclick = () => { const r = Dr().predebut(a, p.key); UI.toast((r.ok ? '🌱 ' : '') + r.msg, r.ok ? 'ok' : 'warn'); if (r.ok) { m.close(); Ph.refresh(); G.Office.refresh(); } };
      body.appendChild(b);
    });
  }
  Ph.register('trainee', {
    label: 'Thực tập sinh', icon: 'trainee', bg: 'bg-mint', title: 'Quản lý thực tập sinh',
    badge: () => G.state.artists.filter((a) => a.status === 'trainee' && !a.contract && G.state.day - a.joinDay >= D.TRAINEE_PATIENCE_DAYS - 30).length,
    render(el) {
      const s = G.state;
      const npc = G.NPC.get('trainee');
      const list = s.artists.filter((a) => a.status === 'trainee' && !a.contract);
      el.innerHTML = `<div class="mx-3 mt-3 flex items-end gap-2"><div data-portrait></div><div class="speech min-w-0 flex-1 text-[12px] font-semibold">Chào sếp! Em lo chuyện thực tập sinh, hiện có ${G.state.artists.filter((a) => a.status !== 'debuted').length} bạn đang luyện tập ạ.<span class="note">${U.esc(D.NPC_TEXT.predebut[0].replace(/^Chào sếp! Em lo/, 'Trưởng phòng lo'))}</span></div></div>
        <p class="mx-3 mt-3 text-[10px] font-bold text-ink/50">${U.esc(npc.title)}<span class="note">Thực tập quá ${Math.round(D.TRAINEE_PATIENCE_DAYS / 30)} tháng chưa ra mắt dễ nản và xin nghỉ.</span></p>
        <div class="mx-3 mt-2 rounded-xl border-[3px] border-ink bg-white p-2"><div class="flex items-center justify-between gap-2"><p class="text-[13px] font-extrabold">📋 Đánh giá A–F</p><p class="text-[11px] font-bold text-ink/60">Kỳ tới ${U.fmtDate(G.Eval.nextDay())}</p></div>
          <div class="mt-1.5 grid grid-cols-2 gap-1"><button class="chip-select text-[12px]" data-cad="quarter" aria-pressed="${G.Eval.cadence() === 'quarter'}">Mỗi quý</button><button class="chip-select text-[12px]" data-cad="month" aria-pressed="${G.Eval.cadence() === 'month'}">Mỗi tháng</button></div>
          ${s.evalReport ? `<button class="btn btn-sm btn-mint mt-1.5 w-full" data-rep>Xem báo cáo ${U.esc(s.evalReport.period)}</button>` : ''}</div>
        <div class="mx-3 mt-2 space-y-2" data-l></div>`;
      el.querySelectorAll('[data-cad]').forEach((b) => (b.onclick = () => { G.Eval.setCadence(b.dataset.cad); Ph.refresh(); }));
      const rb = el.querySelector('[data-rep]');
      if (rb) rb.onclick = () => G.V5UI.evalReport(s.evalReport, () => Ph.refresh());
      el.querySelector('[data-portrait]').replaceWith(G.NPC.portrait('trainee', 56));
      const l = el.querySelector('[data-l]');
      if (!list.length) l.innerHTML = '<p class="text-xs font-semibold text-ink/60">Hiện chưa có thực tập sinh nào.</p>';
      list.forEach((a) => {
        const days = s.day - a.joinDay;
        const growth = G.Eval.delta(a).total;
        const patience = U.clamp(1 - Math.max(0, days - 120) / (D.TRAINEE_PATIENCE_DAYS + 60), 0, 1);
        const partner = Dr().partnerOf(a);
        const chk = Dr().canPredebut(a);
        const busy = G.Works.forArtist(a.id).find((w) => w.kind === 'predebut');
        const card = U.el(`<div class="px-card-flat bg-white p-2">
          <div class="flex items-center gap-2"><span data-av></span><div class="min-w-0 flex-1">
            <p class="truncate text-xs font-extrabold">${G.Eval.badge(a)} ${U.esc(A().name(a))} ${a.lineup ? '<span class="chip bg-butter">★ Dự bị</span>' : ''} ${a.publicized ? '<span class="chip bg-mint">Đã công khai</span>' : ''} ${partner && a.caughtWith ? '<span class="chip bg-[#FFE6EE]">💕 Đang hẹn hò</span>' : ''}</p>
            <p class="text-[10px] font-bold text-ink/60">Thực tập ${days > 0 ? U.duration(days) : 'mới vào'} · Trung bình ${G.Eval.fmt(G.Eval.score(a))} · Kỳ này +${growth} điểm · ${A().canDebut(a).ok ? 'Đủ điều kiện ra mắt' : A().canDebut(a).left ? `Còn ${A().canDebut(a).left} ngày mới được ra mắt` : 'Chờ trụ sở có chỗ để ra mắt'}</p>
            <div class="mt-1 flex items-center gap-1 text-[10px] font-bold"><span>Kiên nhẫn</span><span class="stat-bar h-2 flex-1"><span style="width:${Math.round(patience * 100)}%;background:${patience < 0.35 ? '#E8505B' : '#7ED6A5'}"></span></span></div>
          </div></div>
          <div class="mt-1.5 grid grid-cols-2 gap-1.5"><button class="btn btn-sm" data-p>Hồ sơ</button><button class="btn btn-sm ${chk.ok ? 'btn-mint' : ''}" data-x ${chk.ok ? '' : 'aria-disabled="true"'}>${busy ? '⏳ ' + U.esc(busy.title) : '🌱 Dự án tiền ra mắt'}</button></div>
          ${!chk.ok && !busy ? `<p class="mt-1 text-[10px] font-bold text-ink/50">${U.esc(chk.why)}</p>` : ''}</div>`);
        card.querySelector('[data-av]').replaceWith(UI.avatar(a.appearance, 38, A().expression(a), 'rounded-md bg-cream shrink-0'));
        card.querySelector('[data-p]').onclick = () => G.Profile.open(a);
        card.querySelector('[data-x]').onclick = () => (chk.ok ? pickProject(a) : UI.toast(busy ? 'Đang làm dự án.' : chk.why, 'warn'));
        l.appendChild(card);
      });
    },
  });
})();
