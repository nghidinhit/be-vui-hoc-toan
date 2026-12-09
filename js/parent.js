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

  const STATUS = {
    master: { label: 'Thành thạo', icon: '🏆', color: '#2e7d32', bg: '#e8f5e9' },
    good: { label: 'Tốt', icon: '🟢', color: '#43a047', bg: '#f1f8e9' },
    ok: { label: 'Khá', icon: '🟡', color: '#f9a825', bg: '#fffde7' },
    weak: { label: 'Cần luyện', icon: '🔴', color: '#e53935', bg: '#ffebee' },
    start: { label: 'Mới làm quen', icon: '🌱', color: '#1e88e5', bg: '#e3f2fd' },
    new: { label: 'Chưa học', icon: '⚪', color: '#90a4ae', bg: '#f5f5f5' },
  };
  const ddmm = (d) => (d ? `${d.slice(8)}/${d.slice(5, 7)}` : '–');
  const score10 = (x) => (x === null || x === undefined ? '–' : (Math.round(x * 100) / 10).toLocaleString('vi-VN'));
  const daysSince = (d) => Math.round((new Date(App.util.today() + 'T00:00') - new Date(d + 'T00:00')) / 864e5);
  const pctColor = (x) => (x === null ? '#ddd' : x >= 0.85 ? '#66bb6a' : x >= 0.65 ? '#ffca28' : '#ef5350');

  function spark(scores) {
    if (!scores.length) return '';
    const W = 220, H = 60, n = scores.length, step = n > 1 ? (W - 16) / (n - 1) : 0;
    const pts = scores.map((v, i) => [8 + i * step, H - 6 - (v / 100) * (H - 12)]);
    let s = `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-label="Điểm các lượt gần đây">`;
    s += `<line x1="0" x2="${W}" y1="${H - 6 - 0.8 * (H - 12)}" y2="${H - 6 - 0.8 * (H - 12)}" stroke="#c8e6c9" stroke-dasharray="4 4"/>`;
    if (n > 1) s += `<polyline fill="none" stroke="#42a5f5" stroke-width="2.5" points="${pts.map((p) => p.join(',')).join(' ')}"/>`;
    pts.forEach(([x, y], i) => { s += `<circle cx="${x}" cy="${y}" r="4" fill="${pctColor(scores[i] / 100)}"><title>${scores[i] / 10} điểm</title></circle>`; });
    return s + '</svg>';
  }

  // Biểu đồ 8 tuần: cột = số lượt luyện tập, chấm = điểm trung bình tuần
  function weeksChart(p) {
    const weeks = Array.from({ length: 8 }, (_, i) => {
      const from = daysAgo(7 * (7 - i) + 6), to = daysAgo(7 * (7 - i));
      const hs = p.history.filter((h) => h.kind === 'practice' && h.date >= from && h.date <= to);
      const c = hs.reduce((a, h) => a + h.correct, 0), t = hs.reduce((a, h) => a + h.total, 0);
      return { from, n: hs.length, acc: t ? c / t : null };
    });
    const W = 480, H = 170, bw = 34, gap = (W - 8 * bw) / 9;
    const maxN = Math.max(5, ...weeks.map((w) => w.n));
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H + 36}" role="img" aria-label="Tiến bộ 8 tuần">`;
    s += `<line x1="0" y1="${H}" x2="${W}" y2="${H}" stroke="#ccc"/>`;
    const pts = [];
    weeks.forEach((w, i) => {
      const x = gap + i * (bw + gap), h = (w.n / maxN) * (H - 30);
      s += `<rect x="${x}" y="${H - h}" width="${bw}" height="${h}" rx="6" fill="#bbdefb"><title>${w.n} lượt</title></rect>`;
      if (w.n) s += `<text x="${x + bw / 2}" y="${H - 4}" text-anchor="middle" font-size="11" fill="#1565c0">${w.n}</text>`;
      s += `<text x="${x + bw / 2}" y="${H + 18}" text-anchor="middle" font-size="11" fill="#666">${ddmm(w.from)}</text>`;
      if (w.acc !== null) pts.push([x + bw / 2, H - 8 - w.acc * (H - 30), w.acc]);
    });
    if (pts.length > 1) s += `<polyline fill="none" stroke="#ff7043" stroke-width="3" points="${pts.map((q) => q[0] + ',' + q[1]).join(' ')}"/>`;
    pts.forEach(([x, y, a]) => {
      s += `<circle cx="${x}" cy="${y}" r="5" fill="#ff7043"/><text x="${x}" y="${y - 9}" text-anchor="middle" font-size="12" font-weight="700" fill="#e64a19">${score10(a)}</text>`;
    });
    return s + `<text x="${W}" y="${H + 34}" text-anchor="end" font-size="11" fill="#999">Cột xanh: số lượt · Đường cam: điểm TB (thang 10)</text></svg>`;
  }

  function mistakeList(ms, max) {
    if (!ms.length) return '<p class="muted">Chưa ghi nhận câu sai nào (chỉ lưu từ phiên bản này trở đi).</p>';
    return `<ul class="mistakes">${ms.slice(0, max).map((m) => `<li>
      <div class="mq">${esc(m.q)}${m.v ? ' <span class="muted">(có hình)</span>' : ''}</div>
      <div class="ma"><span class="bad">Bé trả lời: ${esc(m.g)}</span> · <span class="good">Đáp án: ${esc(m.a)}</span>${m.topic ? ` · <span class="muted">${m.topic}</span>` : ''} · <span class="muted">${ddmm(m.date)}</span></div>
    </li>`).join('')}</ul>`;
  }

  function topicRow(p, t, r) {
    const st = STATUS[r.status];
    const pct = r.recent === null ? null : Math.round(r.recent * 100);
    const trend = r.trend > 0 ? '<span class="up" title="Đang tiến bộ">↗</span>' : r.trend < 0 ? '<span class="down" title="Đang giảm">↘</span>' : '';
    const meta = r.sessions
      ? `${score10(r.recent)} điểm ${trend} · ${r.sessions} lượt · mức ${r.level}/${t.maxLevel} · ${ddmm(r.last)}`
      : 'Chưa học';
    return `<details class="trow-d">
      <summary class="trow">
        <span class="tname">${t.icon} ${t.title}</span>
        <span class="status" style="color:${st.color};background:${st.bg}">${st.icon} ${st.label}</span>
        <span class="tbar"><i style="width:${pct || 0}%;background:${pctColor(r.recent)}"></i></span>
        <span class="tval">${meta}</span>
      </summary>
      <div class="tdetail">
        ${r.sessions ? `
          <div class="tdetail-top">
            <div>
              <div class="muted">Điểm ${r.scores.length} lượt gần nhất (thang 10)</div>
              ${spark(r.scores)}
            </div>
            <ul class="facts">
              <li>Tổng: đúng <b>${r.correct}/${r.total}</b> câu (${Math.round(all(r) * 100)}%)</li>
              <li>5 lượt gần nhất: <b>${score10(r.recent)}</b> điểm</li>
              <li>Mức cao nhất đã đạt ≥ 8 điểm: <b>${r.maxLevelDone || 'chưa có'}</b></li>
              <li>Lần cuối: ${ddmm(r.last)}${daysSince(r.last) > 0 ? ` (${daysSince(r.last)} ngày trước)` : ' (hôm nay)'}</li>
            </ul>
          </div>
          <h4>Câu bé làm sai gần đây</h4>
          ${mistakeList(r.mistakes, 6)}` : `<p class="muted">${esc(t.desc)}</p>`}
        <a class="btn btn-green btn-sm" href="#/topic/${t.id}">Mở chủ đề này</a>
      </div>
    </details>`;
  }
  const all = (r) => (r.total ? r.correct / r.total : 0);

  function topicMap(p, reports, grade) {
    return App.TOPIC_GROUPS.map((g) => {
      const ts = App.TOPICS.filter((t) => t.grade === grade && t.group === g.id);
      if (!ts.length) return '';
      const done = ts.filter((t) => reports[t.id].sessions);
      const c = done.reduce((a, t) => a + reports[t.id].correct, 0), tot = done.reduce((a, t) => a + reports[t.id].total, 0);
      return `<div class="group-block">
        <div class="group-head">
          <h3>${g.title}</h3>
          <span class="muted">Đã học ${done.length}/${ts.length} chủ đề${tot ? ` · điểm TB ${score10(c / tot)}` : ''}</span>
          <span class="tbar group-bar"><i style="width:${(done.length / ts.length) * 100}%;background:#42a5f5"></i></span>
        </div>
        ${ts.map((t) => topicRow(p, t, reports[t.id])).join('')}
      </div>`;
    }).join('');
  }

  // Nhận xét tự động cho phụ huynh
  function summary(p, reports, grade) {
    const ts = App.TOPICS.filter((t) => t.grade === grade && t.group !== 'Tổng hợp');
    const by = (k) => ts.filter((t) => reports[t.id].status === k);
    const good = [...by('master'), ...by('good')].sort((a, b) => reports[b.id].recent - reports[a.id].recent);
    const weak = by('weak').sort((a, b) => reports[a.id].recent - reports[b.id].recent);
    const ok = by('ok');
    const notYet = by('new');
    const stale = good.filter((t) => daysSince(reports[t.id].last) >= 14);
    const link = (t) => `<a href="#/topic/${t.id}">${t.icon} ${t.title}</a>`;
    const wk = (from, to) => {
      const hs = p.history.filter((h) => h.kind === 'practice' && h.date >= from && h.date <= to);
      const c = hs.reduce((a, h) => a + h.correct, 0), t = hs.reduce((a, h) => a + h.total, 0);
      return { n: hs.length, acc: t ? c / t : null };
    };
    const w0 = wk(daysAgo(6), daysAgo(0)), w1 = wk(daysAgo(13), daysAgo(7));
    const items = [];
    if (w0.n) {
      let line = `Tuần này bé luyện <b>${w0.n}</b> lượt, điểm trung bình <b>${score10(w0.acc)}</b>`;
      if (w1.n && w1.acc !== null) {
        const d = w0.acc - w1.acc;
        line += d >= 0.05 ? `, <span class="good">tiến bộ hơn tuần trước (${score10(w1.acc)})</span> 👏` : d <= -0.05 ? `, <span class="bad">thấp hơn tuần trước (${score10(w1.acc)})</span>` : `, tương đương tuần trước (${score10(w1.acc)})`;
      }
      items.push(['📅', line + '.']);
    } else items.push(['📅', 'Tuần này bé chưa luyện tập lượt nào.']);
    if (good.length) items.push(['💪', `<b>Đã tốt (${good.length}):</b> ${good.slice(0, 6).map(link).join(', ')}${good.length > 6 ? '…' : ''}`]);
    if (ok.length) items.push(['👍', `<b>Khá, cần luyện thêm chút (${ok.length}):</b> ${ok.map(link).join(', ')}`]);
    if (weak.length) items.push(['⚠️', `<b>Còn yếu (${weak.length}):</b> ${weak.map((t) => `${link(t)} (${score10(reports[t.id].recent)})`).join(', ')}. Nên cho bé luyện lại ở mức dễ hơn và xem các câu sai bên dưới.`]);
    if (stale.length) items.push(['🔄', `<b>Lâu chưa ôn (≥ 2 tuần):</b> ${stale.map(link).join(', ')}`]);
    if (notYet.length) items.push(['🧭', `<b>Chưa học (${notYet.length}/${ts.length}):</b> gợi ý bắt đầu với ${notYet.slice(0, 3).map(link).join(', ')}`]);
    return `<ul class="summary">${items.map(([i, t]) => `<li><span>${i}</span><div>${t}</div></li>`).join('')}</ul>`;
  }

  function dashboard(el, id, gradeSel) {
    const profiles = S.profiles();
    if (!profiles.length) {
      el.innerHTML = '<div class="card"><h1>Chưa có hồ sơ nào</h1><a class="btn btn-green" href="#/profiles">Tạo hồ sơ</a></div>';
      return;
    }
    const p = S.get(id) || S.current() || profiles[0];
    const grade = gradeSel || p.grade || 1;
    const reports = {};
    App.TOPICS.forEach((t) => { reports[t.id] = S.topicReport(p, t.id); });
    const gTopics = App.TOPICS.filter((t) => t.grade === grade);
    const prac = p.history.filter((h) => h.kind === 'practice');
    const gPrac = prac.filter((h) => (App.topicById(h.topicId) || {}).grade === grade);
    const correct = gPrac.reduce((a, h) => a + h.correct, 0);
    const total = gPrac.reduce((a, h) => a + h.total, 0);
    const learned = gTopics.filter((t) => reports[t.id].sessions).length;
    const goodN = gTopics.filter((t) => ['good', 'master'].includes(reports[t.id].status)).length;
    const recent = p.history.slice(-10).reverse();
    const nameOf = (h) => (h.kind === 'practice' ? (App.topicById(h.topicId) || {}).title : h.kind === 'exam' ? '📝 ' + (App.examById(h.examId) || {}).title + ` (lớp ${h.grade})` : '🎮 ' + (App.gameById(h.gameId) || {}).title);
    const exams = p.history.filter((h) => h.kind === 'exam').slice(-8).reverse();
    const allMistakes = gPrac.slice().reverse().flatMap((h) => (h.mistakes || []).map((m) => ({ ...m, date: h.date, topic: (App.topicById(h.topicId) || {}).title })));
    const totalMin = Math.round(p.history.reduce((a, h) => a + (h.durationSec || 0), 0) / 60);

    el.innerHTML = `
      <div class="parent">
        <div class="topbar">
          <a class="btn btn-icon" href="#/home" title="Về trang chủ">🏠</a>
          <h1>Góc phụ huynh</h1>
        </div>
        <div class="profile-tabs">
          ${profiles.map((q) => `<a class="chip ${q.id === p.id ? 'active' : ''}" href="#/parent/${q.id}">${q.avatar} ${esc(q.name)}</a>`).join('')}
        </div>
        <div class="profile-tabs grade-tabs">
          ${[1, 2].map((g) => `<button class="chip ${g === grade ? 'active' : ''}" data-g="${g}">Lớp ${g}</button>`).join('')}
        </div>
        <div class="stat-row">
          <div class="stat card"><b>${learned}/${gTopics.length}</b><span>📚 Chủ đề đã học</span></div>
          <div class="stat card"><b>${goodN}</b><span>🏆 Chủ đề đã tốt</span></div>
          <div class="stat card"><b>${total ? score10(correct / total) : '–'}</b><span>✅ Điểm TB (thang 10)</span></div>
          <div class="stat card"><b>${gPrac.length}</b><span>📝 Lượt luyện tập</span></div>
          <div class="stat card"><b>${S.streak(p)}</b><span>🔥 Ngày liên tiếp</span></div>
          <div class="stat card"><b>${totalMin}</b><span>⏱️ Tổng phút học</span></div>
          <div class="stat card"><b>${p.stars}</b><span>⭐ Tổng sao</span></div>
          <div class="stat card"><b>${p.badges.length}/${App.rewards.BADGES.length}</b><span>🏅 Huy hiệu</span></div>
        </div>
        <div class="progress-all card">
          <div><b>Tiến độ lớp ${grade}:</b> đã học ${learned}/${gTopics.length} chủ đề (${Math.round((learned / gTopics.length) * 100)}%), trong đó ${goodN} chủ đề đạt mức tốt.</div>
          <div class="stack">
            ${['master', 'good', 'ok', 'weak', 'start', 'new'].map((k) => {
              const n = gTopics.filter((t) => reports[t.id].status === k).length;
              return n ? `<i style="flex:${n};background:${STATUS[k].color}" title="${STATUS[k].label}: ${n}"></i>` : '';
            }).join('')}
          </div>
          <div class="legend">${['master', 'good', 'ok', 'weak', 'start', 'new'].map((k) => `<span>${STATUS[k].icon} ${STATUS[k].label}: <b>${gTopics.filter((t) => reports[t.id].status === k).length}</b></span>`).join('')}</div>
        </div>
        <div class="card"><h2>📋 Nhận xét</h2>${summary(p, reports, grade)}
          <p class="muted small">Cách đánh giá: dựa trên 5 lượt gần nhất của mỗi chủ đề. Tốt ≥ 8,5 điểm · Khá 6,5–8,5 · Cần luyện &lt; 6,5. Thành thạo = tốt và đã đạt ≥ 8 điểm ở mức 3. Chủ đề làm chưa đủ 15 câu được tính là "mới làm quen".</p>
        </div>
        <div class="card"><h2>📈 Tiến bộ 8 tuần gần nhất</h2>${weeksChart(p)}</div>
        <div class="card"><h2>⏱️ Thời gian học 7 ngày qua (phút)</h2>${minutesChart(p)}</div>
        <div class="card"><h2>🗺️ Bản đồ chủ đề — Lớp ${grade}</h2>
          <p class="muted small">Bấm vào từng chủ đề để xem điểm từng lượt và các câu bé làm sai.</p>
          ${topicMap(p, reports, grade)}
        </div>
        <div class="card"><h2>❌ Câu bé làm sai gần đây — Lớp ${grade}</h2>${mistakeList(allMistakes, 12)}</div>
        <div class="card"><h2>📝 Thi thử toán quốc tế</h2>
          ${exams.length ? `<table class="recent"><tr><th>Ngày</th><th>Đề</th><th>Điểm</th><th>Đúng</th><th>Thời gian</th></tr>
            ${exams.map((h) => `<tr><td>${ddmm(h.date)}</td><td>${esc(nameOf(h))}</td><td><b>${h.score}/${h.max}</b> (${Math.round((h.score / h.max) * 100)}%)</td><td>${h.correct}/${h.total}</td><td>${Math.round(h.durationSec / 60)} phút</td></tr>`).join('')}</table>`
            : '<p class="muted">Bé chưa làm đề thi thử nào. Vào trang chủ → mục "Thi thử" để bắt đầu.</p>'}
        </div>
        <div class="card">
          <h2>🕘 Hoạt động gần đây</h2>
          ${recent.length ? `<table class="recent"><tr><th>Ngày</th><th>Hoạt động</th><th>Kết quả</th><th>Sao</th></tr>
            ${recent.map((h) => `<tr><td>${ddmm(h.date)}</td><td>${esc(nameOf(h) || '')}${h.kind === 'practice' && h.level ? ` <span class="muted">· mức ${h.level}</span>` : ''}</td>
              <td>${h.kind === 'practice' ? `${h.correct}/${h.total} (${score10(h.correct / h.total)} điểm)` : h.kind === 'exam' ? `${h.score}/${h.max} điểm` : h.gameId === 'balloon' ? `${h.score} bóng` : h.gameId === 'match' ? `${h.score} lượt` : `${h.score} giây`}</td>
              <td class="stars-txt">${starsText(h.stars)}</td></tr>`).join('')}</table>` : '<p class="muted">Chưa có hoạt động nào.</p>'}
        </div>
        <div class="card settings">
          <h2>⚙️ Cài đặt cho bé ${esc(p.name)}</h2>
          <label>Lớp: <select class="set-grade"><option value="1" ${p.grade === 1 ? 'selected' : ''}>Lớp 1</option><option value="2" ${p.grade === 2 ? 'selected' : ''}>Lớp 2</option></select></label>
          <label>Mục tiêu mỗi ngày: <select class="set-goal">${[1, 2, 3, 4, 5, 6, 8, 10].map((n) => `<option ${p.dailyGoal === n ? 'selected' : ''}>${n}</option>`).join('')}</select> lượt luyện tập</label>
          <label>Độ khó: <select class="set-diff">${[['auto', 'Tự động (theo kết quả của bé)'], ['1', 'Mức 1 – Cơ bản'], ['2', 'Mức 2 – Nâng cao'], ['3', 'Mức 3 – Thử thách (số đến 100)']].map(([v, l]) => `<option value="${v}" ${String(p.difficulty || 'auto') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
          <label>Số câu mỗi lượt: <select class="set-per">${[10, 15, 20].map((n) => `<option ${(p.perSession || 10) === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
          <h3>💾 Sao lưu / chuyển sang máy khác</h3>
          <p class="muted small">Tiến độ được lưu trong trình duyệt của máy này. Tải file sao lưu rồi mở trên máy khác (điện thoại, máy tính bảng) để xem hoặc học tiếp.</p>
          <div class="row-buttons">
            <button class="btn do-export">⬇️ Tải file sao lưu</button>
            <label class="btn do-import-l">⬆️ Nhập file sao lưu<input type="file" accept=".json,application/json" class="do-import" hidden></label>
          </div>
          <div class="row-buttons">
            <button class="btn btn-orange do-reset">Xóa tiến độ học</button>
            <button class="btn btn-red do-delete">Xóa hồ sơ</button>
          </div>
        </div>
      </div>`;

    el.querySelectorAll('.grade-tabs button').forEach((b) => b.addEventListener('click', () => dashboard(el, p.id, Number(b.dataset.g))));
    el.querySelector('.set-grade').addEventListener('change', (e) => { p.grade = Number(e.target.value); S.save(); dashboard(el, p.id, p.grade); });
    el.querySelector('.set-diff').addEventListener('change', (e) => { p.difficulty = e.target.value; S.save(); dashboard(el, p.id, grade); });
    el.querySelector('.set-per').addEventListener('change', (e) => { p.perSession = Number(e.target.value); S.save(); });
    el.querySelector('.set-goal').addEventListener('change', (e) => { p.dailyGoal = Number(e.target.value); S.save(); });
    el.querySelector('.do-export').addEventListener('click', () => {
      const blob = new Blob([S.exportData()], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `be-vui-hoc-toan-${App.util.today()}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    el.querySelector('.do-import').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      file.text().then((txt) => {
        const r = S.importData(txt);
        if (!r.ok) return alert('File không hợp lệ: ' + r.error);
        alert(`Đã nhập ${r.added} hồ sơ mới, cập nhật ${r.updated} hồ sơ.`);
        dashboard(el, p.id, grade);
      });
    });
    el.querySelector('.do-reset').addEventListener('click', () => {
      if (confirm(`Xóa toàn bộ sao, huy hiệu và lịch sử học của ${p.name}?`)) { S.resetProgress(p.id); dashboard(el, p.id, grade); }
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
