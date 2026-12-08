// Trang phụ huynh: thống kê kết quả học và cài đặt hồ sơ.
(function () {
  const { R, esc, daysAgo, starsText } = App.util;
  const S = App.storage;
  const GATE_KEY = 'bevuihoctoan.parentOK';

  function gate(el, onPass) {
    const a = R(6, 9), b = R(6, 9);
    el.innerHTML = `
      <div class="card gate pop-in">
        <h1>👨‍👩‍👧 Góc phụ huynh</h1>
        <p>Để vào trang này, phụ huynh vui lòng trả lời:</p>
        <div class="big-expr">${a} × ${b} = ?</div>
        <form class="gate-form">
          <input type="number" inputmode="numeric" class="gate-input" autofocus aria-label="Đáp án">
          <button class="btn btn-green" type="submit">Vào</button>
        </form>
        <p class="gate-msg"></p>
        <a class="btn" href="#/home">⬅ Quay lại</a>
      </div>`;
    el.querySelector('.gate-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (Number(el.querySelector('.gate-input').value) === a * b) {
        sessionStorage.setItem(GATE_KEY, '1');
        onPass();
      } else {
        el.querySelector('.gate-msg').textContent = 'Chưa đúng, vui lòng thử lại.';
      }
    });
  }

  function minutesChart(p) {
    const days = Array.from({ length: 7 }, (_, i) => daysAgo(6 - i));
    const mins = days.map((d) => Math.round(p.history.filter((h) => h.date === d).reduce((a, h) => a + (h.durationSec || 0), 0) / 60));
    const max = Math.max(10, ...mins);
    const W = 420, H = 180, bw = 40, gap = (W - 7 * bw) / 8;
    const wd = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H + 40}" role="img" aria-label="Số phút học 7 ngày gần nhất">`;
    s += `<line x1="0" y1="${H}" x2="${W}" y2="${H}" stroke="#ccc"/>`;
    days.forEach((d, i) => {
      const h = (mins[i] / max) * (H - 24);
      const x = gap + i * (bw + gap);
      s += `<rect x="${x}" y="${H - h}" width="${bw}" height="${h}" rx="6" fill="${i === 6 ? '#ff7043' : '#42a5f5'}"><title>${mins[i]} phút</title></rect>`;
      s += `<text x="${x + bw / 2}" y="${H - h - 6}" text-anchor="middle" font-size="13" fill="#333">${mins[i]}</text>`;
      s += `<text x="${x + bw / 2}" y="${H + 18}" text-anchor="middle" font-size="13" fill="#666">${wd[new Date(d + 'T00:00').getDay()]}</text>`;
      s += `<text x="${x + bw / 2}" y="${H + 34}" text-anchor="middle" font-size="11" fill="#999">${d.slice(8)}/${d.slice(5, 7)}</text>`;
    });
    return s + '</svg>';
  }

  function topicRows(p, grade) {
    return App.TOPICS.filter((t) => t.grade === grade).map((t) => {
      const st = S.topicStats(p, t.id);
      const pct = st.accuracy === null ? null : Math.round(st.accuracy * 100);
      const color = pct === null ? '#ddd' : pct >= 80 ? '#66bb6a' : pct >= 60 ? '#ffca28' : '#ef5350';
      return `<div class="trow">
        <span class="tname">${t.icon} ${t.title}</span>
        <span class="tbar"><i style="width:${pct || 0}%;background:${color}"></i></span>
        <span class="tval">${pct === null ? 'Chưa học' : `${pct}% · ${st.sessions} lượt · mức ${S.topicLevel(p, t.id)}`}</span>
      </div>`;
    }).join('');
  }

  function dashboard(el, id) {
    const profiles = S.profiles();
    if (!profiles.length) {
      el.innerHTML = '<div class="card"><h1>Chưa có hồ sơ nào</h1><a class="btn btn-green" href="#/profiles">Tạo hồ sơ</a></div>';
      return;
    }
    const p = S.get(id) || S.current() || profiles[0];
    const prac = p.history.filter((h) => h.kind === 'practice');
    const correct = prac.reduce((a, h) => a + h.correct, 0);
    const total = prac.reduce((a, h) => a + h.total, 0);
    const weak = App.TOPICS.map((t) => ({ t, st: S.topicStats(p, t.id) })).filter((x) => x.st.sessions && x.st.accuracy < 0.7);
    const recent = p.history.slice(-10).reverse();
    const nameOf = (h) => (h.kind === 'practice' ? (App.topicById(h.topicId) || {}).title : h.kind === 'exam' ? '📝 ' + (App.examById(h.examId) || {}).title + ` (lớp ${h.grade})` : '🎮 ' + (App.gameById(h.gameId) || {}).title);
    const exams = p.history.filter((h) => h.kind === 'exam').slice(-8).reverse();

    el.innerHTML = `
      <div class="parent">
        <div class="topbar">
          <a class="btn btn-icon" href="#/home" title="Về trang chủ">🏠</a>
          <h1>Góc phụ huynh</h1>
        </div>
        <div class="profile-tabs">
          ${profiles.map((q) => `<a class="chip ${q.id === p.id ? 'active' : ''}" href="#/parent/${q.id}">${q.avatar} ${esc(q.name)}</a>`).join('')}
        </div>
        <div class="stat-row">
          <div class="stat card"><b>${p.stars}</b><span>⭐ Tổng sao</span></div>
          <div class="stat card"><b>${prac.length}</b><span>📚 Lượt luyện tập</span></div>
          <div class="stat card"><b>${total ? Math.round((correct / total) * 100) + '%' : '–'}</b><span>✅ Tỉ lệ đúng</span></div>
          <div class="stat card"><b>${S.streak(p)}</b><span>🔥 Ngày liên tiếp</span></div>
          <div class="stat card"><b>${p.badges.length}/${App.rewards.BADGES.length}</b><span>🏅 Huy hiệu</span></div>
        </div>
        <div class="card"><h2>Thời gian học 7 ngày qua (phút)</h2>${minutesChart(p)}</div>
        <div class="card">
          <h2>Cần luyện thêm</h2>
          ${weak.length ? `<ul class="weak">${weak.map((x) => `<li><a href="#/practice/${x.t.id}">${x.t.icon} ${x.t.title}</a> — đúng ${Math.round(x.st.accuracy * 100)}%</li>`).join('')}</ul>` : '<p class="muted">Chưa có chủ đề nào dưới 70%. Tuyệt vời! 👏</p>'}
        </div>
        <div class="card"><h2>📝 Thi thử toán quốc tế</h2>
          ${exams.length ? `<table class="recent"><tr><th>Ngày</th><th>Đề</th><th>Điểm</th><th>Đúng</th><th>Thời gian</th></tr>
            ${exams.map((h) => `<tr><td>${h.date.slice(8)}/${h.date.slice(5, 7)}</td><td>${esc(nameOf(h))}</td><td><b>${h.score}/${h.max}</b> (${Math.round((h.score / h.max) * 100)}%)</td><td>${h.correct}/${h.total}</td><td>${Math.round(h.durationSec / 60)} phút</td></tr>`).join('')}</table>`
            : '<p class="muted">Bé chưa làm đề thi thử nào. Vào trang chủ → mục "Thi thử" để bắt đầu.</p>'}
        </div>
        <div class="card"><h2>Kết quả theo chủ đề — Lớp 1</h2>${topicRows(p, 1)}</div>
        <div class="card"><h2>Kết quả theo chủ đề — Lớp 2</h2>${topicRows(p, 2)}</div>
        <div class="card">
          <h2>Hoạt động gần đây</h2>
          ${recent.length ? `<table class="recent"><tr><th>Ngày</th><th>Hoạt động</th><th>Kết quả</th><th>Sao</th></tr>
            ${recent.map((h) => `<tr><td>${h.date.slice(8)}/${h.date.slice(5, 7)}</td><td>${esc(nameOf(h) || '')}</td>
              <td>${h.kind === 'practice' ? `${h.correct}/${h.total}` : h.kind === 'exam' ? `${h.score}/${h.max} điểm` : h.gameId === 'balloon' ? `${h.score} bóng` : h.gameId === 'match' ? `${h.score} lượt` : `${h.score} giây`}</td>
              <td class="stars-txt">${starsText(h.stars)}</td></tr>`).join('')}</table>` : '<p class="muted">Chưa có hoạt động nào.</p>'}
        </div>
        <div class="card settings">
          <h2>Cài đặt cho bé ${esc(p.name)}</h2>
          <label>Lớp: <select class="set-grade"><option value="1" ${p.grade === 1 ? 'selected' : ''}>Lớp 1</option><option value="2" ${p.grade === 2 ? 'selected' : ''}>Lớp 2</option></select></label>
          <label>Mục tiêu mỗi ngày: <select class="set-goal">${[1, 2, 3, 4, 5, 6, 8, 10].map((n) => `<option ${p.dailyGoal === n ? 'selected' : ''}>${n}</option>`).join('')}</select> lượt luyện tập</label>
          <label>Độ khó: <select class="set-diff">${[['auto', 'Tự động (theo kết quả của bé)'], ['1', 'Mức 1 – Cơ bản'], ['2', 'Mức 2 – Nâng cao'], ['3', 'Mức 3 – Thử thách (số đến 100)']].map(([v, l]) => `<option value="${v}" ${String(p.difficulty || 'auto') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          <label>Số câu mỗi lượt: <select class="set-per">${[10, 15, 20].map((n) => `<option ${(p.perSession || 10) === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
          <div class="row-buttons">
            <button class="btn btn-orange do-reset">Xóa tiến độ học</button>
            <button class="btn btn-red do-delete">Xóa hồ sơ</button>
          </div>
        </div>
      </div>`;

    el.querySelector('.set-grade').addEventListener('change', (e) => { p.grade = Number(e.target.value); S.save(); });
    el.querySelector('.set-diff').addEventListener('change', (e) => { p.difficulty = e.target.value; S.save(); dashboard(el, p.id); });
    el.querySelector('.set-per').addEventListener('change', (e) => { p.perSession = Number(e.target.value); S.save(); });
    el.querySelector('.set-goal').addEventListener('change', (e) => { p.dailyGoal = Number(e.target.value); S.save(); });
    el.querySelector('.do-reset').addEventListener('click', () => {
      if (confirm(`Xóa toàn bộ sao, huy hiệu và lịch sử học của ${p.name}?`)) { S.resetProgress(p.id); dashboard(el, p.id); }
    });
    el.querySelector('.do-delete').addEventListener('click', () => {
      if (confirm(`Xóa hẳn hồ sơ của ${p.name}? Không thể hoàn tác.`)) { S.remove(p.id); App.router.go(S.profiles().length ? 'parent' : 'profiles'); }
    });
  }

  App.screens = App.screens || {};
  App.screens.parent = function ({ id }, el) {
    const show = () => dashboard(el, id);
    if (sessionStorage.getItem(GATE_KEY)) show();
    else gate(el, show);
  };
})();
