/* AI viết bình luận (tùy chọn).
   Chỉ hoạt động khi game chạy trong Claude (artifact có khả năng "sample").
   Ở GitHub Pages / Vercel không có AI: game dùng kho bình luận có sẵn, không ảnh hưởng gì. */
(function () {
  const G = (window.G = window.G || {});
  const U = G.U;
  const F = () => G.Fans;
  const A = () => G.Artists;

  const AI = (G.AI = { sample: null, available: false, cooldown: 0 });

  let tries = 0;
  AI.init = function () {
    const c = window.claude;
    if (!c || typeof c.use !== 'function') { if (++tries < 4) setTimeout(AI.init, 1500); return; }
    if (AI.started) return;
    AI.started = true;
    Promise.resolve(c.use('sample')).then((s) => {
      if (s) { AI.sample = s; AI.available = true; }
    }).catch(() => {});
  };
  AI.enabled = () => AI.available && !!G.state && G.state.aiComments !== false && Date.now() > AI.cooldown;

  function fail(err) {
    const code = err && err.code;
    if (code === 'not_granted') AI.available = false;
    else AI.cooldown = Date.now() + (code === 'rate_limited' ? 180000 : 30000);
  }
  async function ask(prompt) {
    if (!AI.enabled()) return null;
    try { return await AI.sample.json(prompt, { modelTier: 'default' }); } catch (e) { fail(e); return null; }
  }
  const clean = (x, n) => String(x == null ? '' : x).replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  const cleanHandle = (h) => clean(h, 24).toLowerCase().replace(/\s+/g, '_').replace(/[^\p{L}\p{N}_.]/gu, '') || G.Comments.randomHandle();

  /* Mô tả người đăng (chỉ dữ liệu trong game) */
  function who(e) {
    const ms = F().members(e);
    const g = F().isGroup(e);
    const m = ms[0] || e;
    return {
      ten: F().name(e),
      la: g ? `nhóm nhạc ${ms.length} thành viên` : m.status === 'debuted' ? 'nghệ sĩ đã ra mắt' : 'thực tập sinh',
      gioi_tinh: g ? undefined : m.gender,
      tuoi: g ? undefined : A().age(m),
      tinh_cach: g ? undefined : (m.personality || []).join(', '),
      quoc_tich: g ? undefined : m.nationality,
      cong_ty: G.state.ceo.companyName,
      so_fan: e.fans || 0,
      ten_fandom: e.fandom ? e.fandom.name : undefined,
      dang_dinh_lum_xum: G.Drama && G.Drama.active(e).length ? true : undefined,
    };
  }
  const RULES = 'Viết tiếng Việt đời thường, tự nhiên như người Việt thật bình luận trên mạng (được dùng chút teencode và emoji vừa phải). '
    + 'Không tục tĩu, không xúc phạm ngoại hình nặng nề, không nhắc chính trị, tôn giáo, người nổi tiếng có thật hay sự kiện có thật. '
    + 'Đây là thế giới trong game, mạng xã hội tên là "Phở bò".';

  /* Viết lại bình luận cho bài vừa đăng */
  AI.postComments = async function (p, e) {
    if (!p || !e || !AI.enabled()) return false;
    const old = G.Comments.norm(p);
    const keep = old.filter((c) => c.peer);
    const n = Math.max(2, Math.min(5, old.length - keep.length || 3));
    const anti = old.filter((c) => c.anti).length;
    const tier = e.fans > 50000 ? 'rất nổi tiếng, fan cuồng nhiệt' : e.fans > 3000 ? 'khá nổi tiếng, có fan quen' : 'còn ít người biết, phần lớn là người lạ tò mò';
    const v = await ask(`Bạn viết bình luận cho một game mô phỏng quản lý công ty giải trí. ${RULES}
Hãy viết ${n} bình luận dưới bài đăng bên dưới. Bình luận phải phản ứng ĐÚNG nội dung bài (món ăn thì nói về món ăn, tập luyện thì nói về tập luyện…), mỗi cái một giọng khác nhau, tối đa 90 ký tự.
Mức độ nổi tiếng của người đăng: ${tier}.${e.fandom ? ` Fan gọi nhau là "${e.fandom.name}".` : ''}
${anti ? `Trong đó có ${anti} bình luận chê bai nhẹ của antifan (anti: true).` : 'Không có bình luận chê bai.'}
Tên tài khoản kiểu Việt viết thường nối bằng dấu gạch dưới, ví dụ: tra_sua_it_da, meo_map99.
Người đăng: ${JSON.stringify(who(e))}
Bài đăng: ${JSON.stringify(p.text)}
Chỉ trả về JSON dạng {"comments":[{"handle":"...","text":"...","anti":false}]}`);
    const list = v && Array.isArray(v.comments) ? v.comments : null;
    if (!list || !list.length) return false;
    const made = list.slice(0, n + 1).map((c) => ({ t: clean(c && c.text, 120), h: cleanHandle(c && c.handle), anti: !!(c && c.anti) }))
      .filter((c) => c.t).map((c) => G.Comments.make(c.t, c.h, { anti: c.anti || undefined, ai: true }));
    if (!made.length) return false;
    G.Comments.threads(e, made);
    p.cmts = [...keep, ...made];
    G.autosave();
    return true;
  };

  /* Gợi ý câu trả lời theo giọng của nghệ sĩ */
  AI.suggestReply = async function (p, c, tone) {
    const e = G.Comments.owner(p);
    if (!e) return null;
    const T = G.D.REPLY_TONES[tone];
    const v = await ask(`Bạn đóng vai ${F().name(e)} trong một game mô phỏng quản lý công ty giải trí. ${RULES}
Hãy viết MỘT câu trả lời bình luận, giọng "${T ? T.name.replace(/^\S+\s/, '') : 'thân thiện'}", hợp tính cách nhân vật, tối đa 110 ký tự.
Nhân vật: ${JSON.stringify(who(e))}
Bài đăng của nhân vật: ${JSON.stringify(p.text)}
Bình luận cần trả lời (của ${JSON.stringify(c.h)}): ${JSON.stringify(c.t)}
Chỉ trả về JSON dạng {"reply":"..."}`);
    const r = v && clean(v.reply, 140);
    return r || null;
  };

  /* Người bình luận (và có thể một fan khác) phản ứng với câu trả lời */
  AI.reactToReply = async function (p, c, reply, tone, good) {
    const e = G.Comments.owner(p);
    if (!e || !c) return false;
    const v = await ask(`Trong một game mô phỏng quản lý công ty giải trí, ${F().name(e)} vừa trả lời một bình luận trên mạng xã hội. ${RULES}
Viết 1–2 bình luận phản hồi tiếp theo trong chuỗi: cái đầu của chính người đã bình luận (${JSON.stringify(c.h)}), cái thứ hai (nếu có) của một người khác. Tối đa 90 ký tự mỗi cái.
Phản ứng phải ${good ? 'tích cực, hợp với câu trả lời' : 'hơi hụt hẫng hoặc không phục (vì câu trả lời không được lòng người đọc)'}.
Người đăng: ${JSON.stringify(who(e))}
Bài đăng: ${JSON.stringify(p.text)}
Bình luận gốc: ${JSON.stringify(c.t)}${c.anti || c.atk ? ' (bình luận chê bai)' : ''}
Câu trả lời của ${F().name(e)}: ${JSON.stringify(reply)}
Chỉ trả về JSON dạng {"replies":[{"handle":"...","text":"..."}]}`);
    const list = v && Array.isArray(v.replies) ? v.replies : null;
    if (!list || !list.length) return false;
    const at = c.r.findIndex((x) => x.owner);
    if (at < 0) return false;
    const made = list.slice(0, 2).map((r, i) => ({ h: i === 0 ? c.h : cleanHandle(r && r.handle), t: clean(r && r.text, 120), ai: true })).filter((r) => r.t);
    if (!made.length) return false;
    c.r = [...c.r.slice(0, at + 1), ...made];
    G.autosave();
    return true;
  };

  AI.init();
})();
