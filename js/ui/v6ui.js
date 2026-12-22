/* V6: kết luận vụ việc vi phạm pháp luật, thẻ người yêu ngoài ngành */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U, D = G.D, UI = G.UI;
  const A = () => G.Artists;
  const li = (l) => `<li class="rounded-lg border-2 border-ink/70 bg-white px-2 py-1 text-xs font-bold">${l}</li>`;
  const result = (title, lines, head, done) => {
    const body = U.el(`<div><ul class="space-y-1">${lines.map((l) => li(U.esc(l))).join('')}</ul><button class="btn btn-peach mt-3 w-full" data-close>Đã hiểu</button></div>`);
    UI.modal({ title, body, headClass: head, onClose: () => { G.Office.refresh(); done(); } });
  };

  UI.EVENTS.verdict = function (ev, done, a) {
    const sc = G.state.scandals.find((x) => x.id === ev.scandalId);
    if (!sc || !a || sc.choice) { done(); return; }
    const name = U.esc(A().name(a)), T = D.SCANDALS[sc.type];
    if (sc.verdict === 'clear') {
      result('📜 Đã có kết luận', [`${A().name(a)} không vi phạm trong vụ "${T.name.toLowerCase()}".`, `💗 ${sc.back.toLocaleString('vi-VN')} fan quay lại, danh tiếng +${sc.loss.rep + 2}.`], 'bg-mint', done);
      return;
    }
    if (!sc.ban) {
      sc.choice = 'fine'; sc.resolved = true;
      result('📜 Đã có kết luận', [`${A().name(a)} có lỗi trong vụ "${T.name.toLowerCase()}".`, `💸 Nộp phạt ${U.money(sc.fine)}. Thêm ${sc.lost.toLocaleString('vi-VN')} fan rời đi, danh tiếng −6.`], 'bg-[#FFE6E8]', done);
      return;
    }
    const body = U.el(`<div class="space-y-2">
      <div class="contract-paper rounded-md border-2 border-[#C9B89A] p-2">
        <p class="text-[10px] font-extrabold uppercase text-rose">${U.esc(T.name)}</p>
        <p class="text-sm font-extrabold leading-snug">Kết luận: ${name} có vi phạm.</p>
        <p class="text-[11px] font-semibold text-ink/70">💸 Nộp phạt ${U.money(sc.fine)} · ${sc.lost.toLocaleString('vi-VN')} fan rời đi · Danh tiếng −6</p>
      </div>
      <h4 class="section-title">Công ty xử lý thế nào?</h4>
      <div class="space-y-1.5" data-opts></div></div>`);
    const m = UI.modal({ title: '📜 Đã có kết luận', body, closable: false, headClass: 'bg-[#FFD9DC]', onClose: () => {} });
    Object.keys(D.CASE_CHOICES).forEach((k) => {
      const c = D.CASE_CHOICES[k];
      const b = U.el(`<button class="btn w-full flex-col items-start bg-white text-left"><span class="text-sm font-extrabold">${c.icon} ${c.name}${k === 'stop' ? ` ${sc.ban} ngày` : ''}</span><span class="note" data-h="${c.name}">${c.desc}</span></button>`);
      b.onclick = () => { const lines = G.Cases.decide(sc, a, k); m.close(); result('📜 Công ty lên tiếng', lines, k === 'keep' ? 'bg-[#FFE6E8]' : 'bg-butter', done); };
      body.querySelector('[data-opts]').appendChild(b);
    });
  };

  /* Thẻ nhỏ của người ngoài ngành */
  G.V6UI = {
    outsider(o) {
      const s = G.state, a = s.artists.find((x) => x.closeness[o.id] !== undefined);
      const body = U.el(`<div class="text-center"><div class="mx-auto w-fit" data-av></div>
        <p class="mt-2 text-base font-extrabold">${U.esc(A().name(o))}</p>
        <p class="text-[12px] font-bold text-ink/60">${A().age(o)} tuổi · ${U.esc(o.job)} · ${U.esc(o.hometown)}</p>
        ${a ? `<p class="mt-2 text-[12px] font-bold">${U.esc(G.Acq.reason(a, o))}</p><div class="mt-1 flex justify-center">${UI.hearts(a.closeness[o.id])}</div>` : ''}
        <button class="btn btn-peach mt-3 w-full" data-close>Đóng</button></div>`);
      body.querySelector('[data-av]').replaceWith(UI.avatar(o.appearance, 72, 'happy', 'mx-auto rounded-md bg-cream'));
      UI.modal({ title: '💞 Người ngoài ngành', body, headClass: 'bg-[#FFE6EF]' });
    },
  };
})();
