// Sao, huy hiệu, pháo giấy và màn hình kết quả.
(function () {
  const S = () => App.storage;
  const practice = (p) => p.history.filter((h) => h.kind === 'practice');
  const doneAllTopics = (p, grade) =>
    App.TOPICS.filter((t) => t.grade === grade).every((t) => practice(p).some((h) => h.topicId === t.id));

  const BADGES = [
    { id: 'first', icon: '🎈', title: 'Bước đầu tiên', desc: 'Hoàn thành lượt học đầu tiên', check: (p) => practice(p).length >= 1 },
    { id: 'perfect', icon: '💯', title: 'Hoàn hảo', desc: 'Đúng cả 10/10 câu trong một lượt', check: (p) => practice(p).some((h) => h.correct === h.total) },
    { id: 'stars50', icon: '⭐', title: 'Ngôi sao sáng', desc: 'Thu thập 50 ngôi sao', check: (p) => p.stars >= 50 },
    { id: 'stars200', icon: '🌠', title: 'Dải ngân hà', desc: 'Thu thập 200 ngôi sao', check: (p) => p.stars >= 200 },
    { id: 'super', icon: '🌟', title: 'Siêu sao', desc: 'Đạt 3 sao trong 10 lượt học', check: (p) => practice(p).filter((h) => h.stars === 3).length >= 10 },
    { id: 'streak3', icon: '🔥', title: 'Chăm chỉ', desc: 'Học 3 ngày liên tiếp', check: (p) => S().streak(p) >= 3 },
    { id: 'streak7', icon: '🏆', title: 'Kiên trì', desc: 'Học 7 ngày liên tiếp', check: (p) => S().streak(p) >= 7 },
    { id: 'explorer1', icon: '🧭', title: 'Nhà thám hiểm lớp 1', desc: 'Học đủ mọi chủ đề lớp 1', check: (p) => doneAllTopics(p, 1) },
    { id: 'explorer2', icon: '🚀', title: 'Nhà thám hiểm lớp 2', desc: 'Học đủ mọi chủ đề lớp 2', check: (p) => doneAllTopics(p, 2) },
    { id: 'mulking', icon: '👑', title: 'Vua bảng nhân', desc: 'Đạt 3 sao chủ đề Nhân chia 2 và 5', check: (p) => practice(p).some((h) => h.topicId === 'g2-mul' && h.stars === 3) },
    { id: 'clock', icon: '⏰', title: 'Bạn của đồng hồ', desc: 'Đạt 3 sao chủ đề về giờ', check: (p) => practice(p).some((h) => (h.topicId === 'g1-time' || h.topicId === 'g2-time') && h.stars === 3) },
    { id: 'olympiad', icon: '🦘', title: 'Nhà vô địch nhí', desc: 'Đạt từ 70% điểm trong một đề thi thử', check: (p) => p.history.some((h) => h.kind === 'exam' && h.score >= 0.7 * h.max) },
    { id: 'gamer', icon: '🎮', title: 'Tay chơi giỏi', desc: 'Chơi đủ cả 3 trò chơi', check: (p) => App.GAMES.every((g) => p.games[g.id]) },
  ];

  function starsFor(correct, total) {
    const r = total ? correct / total : 0;
    return r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.5 ? 1 : 0;
  }

  // Trả về danh sách huy hiệu mới đạt được
  function check(p) {
    const fresh = BADGES.filter((b) => !p.badges.includes(b.id) && b.check(p));
    if (fresh.length) {
      fresh.forEach((b) => p.badges.push(b.id));
      S().save();
    }
    return fresh;
  }

  function confetti(duration = 2500) {
    const c = document.createElement('canvas');
    c.className = 'confetti';
    document.body.appendChild(c);
    const ctx = c.getContext('2d');
    const W = (c.width = innerWidth), H = (c.height = innerHeight);
    const colors = ['#ef5350', '#ffca28', '#66bb6a', '#42a5f5', '#ab47bc', '#ff7043'];
    const parts = Array.from({ length: 160 }, () => ({
      x: Math.random() * W, y: -20 - Math.random() * H * 0.5,
      vx: (Math.random() - 0.5) * 4, vy: 2 + Math.random() * 4,
      s: 6 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
      c: colors[Math.floor(Math.random() * colors.length)],
    }));
    const start = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, W, H);
      for (const q of parts) {
        q.x += q.vx; q.y += q.vy; q.r += q.vr; q.vy += 0.04;
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.r);
        ctx.fillStyle = q.c; ctx.fillRect(-q.s / 2, -q.s / 4, q.s, q.s / 2);
        ctx.restore();
      }
      if (t - start < duration) requestAnimationFrame(frame);
      else c.remove();
    })(start);
  }

  function badgeHTML(b, earned = true) {
    return `<div class="badge ${earned ? '' : 'locked'}"><div class="badge-icon">${b.icon}</div><b>${b.title}</b><small>${b.desc}</small></div>`;
  }

  // Màn hình kết quả chung cho luyện tập và trò chơi
  function resultScreen(el, { title, lines = [], stars, fresh = [], againHash, extra = '' }) {
    el.innerHTML = `
      <div class="result card pop-in">
        <h1>${title}</h1>
        <div class="result-stars">${[0, 1, 2].map((i) => `<span class="${i < stars ? 'on' : ''}" style="animation-delay:${i * 0.25}s">★</span>`).join('')}</div>
        ${lines.map((l) => `<p class="result-line">${l}</p>`).join('')}
        ${extra}
        ${fresh.length ? `<h2>Huy hiệu mới!</h2><div class="badge-grid">${fresh.map((b) => badgeHTML(b)).join('')}</div>` : ''}
        <div class="row-buttons">
          <button class="btn btn-big btn-green again-btn">🔁 Làm lại</button>
          <a class="btn btn-big" href="#/home">🏠 Trang chủ</a>
        </div>
      </div>`;
    el.querySelector('.again-btn').addEventListener('click', () => App.router.go(againHash));
    if (stars >= 2 || fresh.length) confetti();
  }

  App.rewards = { BADGES, starsFor, check, confetti, badgeHTML, resultScreen };
})();
