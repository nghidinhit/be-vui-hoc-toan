// THI THỬ theo cấu trúc các cuộc thi toán quốc tế (đề do máy sinh theo dạng bài, không phải đề thật).
// - Kiểu Kangaroo: 24 câu trắc nghiệm 5 lựa chọn, 3 phần 3 / 4 / 5 điểm.
// - Kiểu TIMO / HKIMO: 25 câu, 5 mảng × 5 câu, 4 điểm mỗi câu, điền đáp án.
// - Đề mini: 10 câu trộn, làm nhanh.
(function () {
  const { esc, shuffle, pick, R, starsText } = App.util;
  const { choiceFrom } = App.gen.helpers;
  const LETTERS = 'ABCDE';

  App.EXAMS = [
    { id: 'kangaroo', icon: '🦘', color: '#ff7043', title: 'Thi thử kiểu Kangaroo', desc: '24 câu trắc nghiệm, 5 đáp án A–E · 60 phút', minutes: 60 },
    { id: 'timo', icon: '🏅', color: '#5c6bc0', title: 'Thi thử kiểu TIMO / HKIMO', desc: '25 câu, 5 mảng, điền đáp án · 60 phút', minutes: 60 },
    { id: 'mini', icon: '⏱️', color: '#26a69a', title: 'Đề mini', desc: '10 câu trộn các dạng · 15 phút', minutes: 15 },
  ];
  App.examById = (id) => App.EXAMS.find((e) => e.id === id) || null;

  const isNum = (s) => /^\d+$/.test(String(s));

  // Đổi câu hỏi sang trắc nghiệm n lựa chọn (nếu được)
  function toChoice(q, n) {
    if (!isNum(q.answer)) return q.type === 'choice' ? q : null;
    const a = Number(q.answer);
    const base = (q.options || []).filter(isNum).map(Number);
    const opts = choiceFrom(a, [...base, a + 1, a - 1, a + 2, a - 2, a + 10, a - 10, a + 3], n, () => R(Math.max(0, a - 6), a + 6));
    return { ...q, type: 'choice', options: opts.sort((x, y) => Number(x) - Number(y)) };
  }
  function toInput(q) {
    return isNum(q.answer) ? { ...q, type: 'input' } : q;
  }

  function contestTopics(grade) {
    return App.TOPICS.filter((t) => t.grade === grade && t.group === 'Thi quốc tế');
  }
  function extraTopics(grade) {
    return App.TOPICS.filter((t) => t.grade === grade && (t.group === 'Nâng cao' || (grade === 2 && t.group === 'Cơ bản')));
  }

  function makeOne(topic, level, conv, seen) {
    for (let i = 0; i < 20; i++) {
      let q;
      try { q = topic.gen(level); } catch (e) { continue; }
      q = conv(q);
      if (!q) continue;
      const key = q.prompt + (q.visual || '').replace(/fill="[^"]*"/g, '');
      if (seen.has(key)) continue;
      seen.add(key);
      return { q, topic };
    }
    return null;
  }

  function buildExam(kind, grade) {
    const seen = new Set();
    const ct = contestTopics(grade), ex = extraTopics(grade);
    const items = [];
    const add = (topic, level, conv, pts) => {
      const it = makeOne(topic, level, conv, seen);
      if (it) items.push({ ...it, pts, level });
      return !!it;
    };
    if (kind === 'kangaroo') {
      // Câu không phải số (vd "Ai cao nhất?") giữ nguyên 3–4 lựa chọn; tối đa 3 câu như vậy mỗi đề
      let few = 0;
      const conv = (q) => {
        const c = toChoice(q, 5);
        if (c && c.options.length < 5) return few < 3 ? c : null;
        return c;
      };
      for (const [level, pts] of [[1, 3], [2, 4], [3, 5]]) {
        let k = 0;
        while (k < 8) {
          const topic = Math.random() < 0.7 ? pick(ct) : pick(ex);
          if (add(topic, level, conv, pts)) {
            k++;
            if (items[items.length - 1].q.options.length < 5) few++;
          }
        }
      }
    } else if (kind === 'timo') {
      for (const topic of ct) for (const level of [1, 1, 2, 2, 3]) {
        while (!add(topic, level, toInput, 4));
      }
    } else {
      const lv = [1, 1, 2, 2, 2, 2, 3, 3, 3, 3];
      for (const level of lv) {
        while (!add(Math.random() < 0.6 ? pick(ct) : pick(ex), level, (q) => q, 10));
      }
      return shuffle(items).sort((a, b) => a.level - b.level);
    }
    return items;
  }

  function strip(html) {
    return String(html || '').replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  // ---------- Danh sách đề ----------
  function list(params, el) {
    const p = App.storage.current();
    if (!p) return App.router.go('profiles');
    el.innerHTML = `
      <div class="topbar"><a class="btn btn-icon" href="#/home">⬅</a><h1>📝 Thi thử toán quốc tế</h1></div>
      <p class="hint">Đề do máy tạo theo dạng bài và cấu trúc của các cuộc thi (Kangaroo, TIMO, HKIMO, SASMO) cho <b>lớp ${p.grade}</b>. Mỗi lần làm là một đề mới.</p>
      <div class="topic-grid">${App.EXAMS.map((e) => examCard(p, e)).join('')}</div>`;
  }
  function examCard(p, e) {
    const done = p.history.filter((h) => h.kind === 'exam' && h.examId === e.id && h.grade === p.grade);
    const best = done.reduce((a, h) => Math.max(a, Math.round((h.score / h.max) * 100)), -1);
    return `<a class="topic-card" href="#/exam/${e.id}" style="--c:${e.color}">
      <span class="t-icon">${e.icon}</span><b>${e.title}</b><small>${e.desc}</small>
      <span class="t-best">${best >= 0 ? `Tốt nhất: ${best}%` : 'Chưa làm'}</span></a>`;
  }

  // ---------- Làm bài ----------
  function exam({ id }, el) {
    const p = App.storage.current();
    if (!p) return App.router.go('profiles');
    const E = App.examById(id);
    if (!E) return App.router.go('exams');
    let items = null, cur = 0, timer = null, endAt = 0, t0 = 0, finished = false;

    const rules = {
      kangaroo: ['24 câu trắc nghiệm, mỗi câu có 5 đáp án A, B, C, D, E.', '8 câu đầu 3 điểm, 8 câu giữa 4 điểm, 8 câu cuối 5 điểm (khó dần).', 'Không bị trừ điểm khi sai, cứ chọn đáp án bé thấy đúng nhất.'],
      timo: ['25 câu chia 5 mảng: Tư duy logic, Số học, Lý thuyết số, Hình học, Tổ hợp.', 'Mỗi mảng 5 câu từ dễ đến khó, mỗi câu 4 điểm.', 'Bé điền số vào ô đáp án (giống vòng quốc gia).'],
      mini: ['10 câu trộn nhiều dạng, từ dễ đến khó, mỗi câu 10 điểm.', 'Làm nhanh trong 15 phút.'],
    }[id];

    el.innerHTML = `
      <div class="topbar"><a class="btn btn-icon" href="#/exams">⬅</a><h1>${E.icon} ${E.title}</h1></div>
      <div class="card exam-intro pop-in">
        <h2>Lớp ${p.grade} · ${E.minutes} phút</h2>
        <ul>${rules.map((r) => `<li>${r}</li>`).join('')}<li>Bấm số câu ở thanh trên để chuyển câu. Làm xong bấm <b>Nộp bài</b>.</li></ul>
        <button class="btn btn-big btn-green start-btn">Bắt đầu làm bài 🚀</button>
      </div>`;
    el.querySelector('.start-btn').addEventListener('click', start);

    function start() {
      items = buildExam(id, p.grade).map((it) => ({ ...it, ans: '' }));
      t0 = Date.now();
      endAt = t0 + E.minutes * 60000;
      timer = setInterval(tick, 1000);
      render();
    }
    function tick() {
      const left = Math.max(0, endAt - Date.now());
      const t = el.querySelector('.exam-timer');
      if (t) {
        t.textContent = `⏰ ${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`;
        t.classList.toggle('low', left < 60000);
      }
      if (!left) finish();
    }

    function render() {
      const it = items[cur], q = it.q;
      const area = it.topic.group === 'Thi quốc tế' ? it.topic.title : 'Nâng cao';
      el.innerHTML = `
        <div class="exam">
          <div class="topbar">
            <button class="btn btn-icon quit-btn" title="Thoát">✖</button>
            <span class="exam-timer">⏰</span>
            <button class="btn btn-green submit-btn">📤 Nộp bài</button>
          </div>
          <div class="exam-nav">${items.map((x, i) => `<button class="${i === cur ? 'cur' : ''} ${x.ans !== '' ? 'done' : ''}" data-i="${i}">${i + 1}</button>`).join('')}</div>
          <div class="card question">
            <div class="topic-tag" style="background:${it.topic.color}">Câu ${cur + 1}/${items.length} · ${esc(area)} · ${it.pts} điểm</div>
            <div class="prompt ${q.long ? 'long' : ''}">${q.prompt}</div>
            ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
            <div class="answers"></div>
            <div class="row-buttons exam-move">
              <button class="btn prev-btn" ${cur ? '' : 'disabled'}>⬅ Câu trước</button>
              <button class="btn btn-green next-q" ${cur < items.length - 1 ? '' : 'disabled'}>Câu sau ➜</button>
            </div>
          </div>
        </div>`;
      tick();
      const box = el.querySelector('.answers');
      if (q.type === 'choice') {
        box.className = 'answers choices' + (q.options.length > 4 ? ' five' : '') + (q.options.some((o) => String(o).length > 8) ? ' wide' : '');
        box.innerHTML = q.options.map((o, i) => `<button class="btn btn-choice ${it.ans === String(o) ? 'sel' : ''}" data-v="${esc(o)}"><span class="lt">${LETTERS[i]}</span> ${esc(o)}${q.unit ? ` <small>${esc(q.unit)}</small>` : ''}</button>`).join('');
        box.querySelectorAll('.btn-choice').forEach((b) => b.addEventListener('click', () => {
          it.ans = b.dataset.v;
          box.querySelectorAll('.btn-choice').forEach((x) => x.classList.toggle('sel', x === b));
          el.querySelector(`.exam-nav [data-i="${cur}"]`).classList.add('done');
        }));
      } else {
        box.innerHTML = `
          <div class="display"><span class="val">${esc(it.ans || '?')}</span>${q.unit ? `<small>${esc(q.unit)}</small>` : ''}</div>
          <div class="numpad">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button class="btn" data-k="${n}">${n}</button>`).join('')}
            <button class="btn btn-orange" data-k="del">⌫</button><button class="btn" data-k="0">0</button><button class="btn btn-green" data-k="ok">✔</button>
          </div>`;
        box.querySelectorAll('.numpad button').forEach((b) => b.addEventListener('click', () => key(b.dataset.k)));
      }
      el.querySelector('.exam-nav').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) go(Number(b.dataset.i)); });
      el.querySelector('.prev-btn').addEventListener('click', () => go(cur - 1));
      el.querySelector('.next-q').addEventListener('click', () => go(cur + 1));
      el.querySelector('.submit-btn').addEventListener('click', () => {
        const left = items.filter((x) => x.ans === '').length;
        if (!left || confirm(`Bé còn ${left} câu chưa làm. Nộp bài luôn nhé?`)) finish();
      });
      el.querySelector('.quit-btn').addEventListener('click', () => { if (confirm('Thoát khỏi bài thi? Bài làm sẽ không được lưu.')) App.router.go('exams'); });
    }
    function go(i) {
      if (i >= 0 && i < items.length) { cur = i; render(); window.scrollTo(0, 0); }
    }
    function key(k) {
      const it = items[cur];
      if (k === 'ok') { if (cur < items.length - 1) go(cur + 1); return; }
      if (k === 'del') it.ans = it.ans.slice(0, -1);
      else if (it.ans.length < 5) it.ans = (it.ans === '0' ? '' : it.ans) + k;
      el.querySelector('.display .val').textContent = it.ans || '?';
      el.querySelector(`.exam-nav [data-i="${cur}"]`).classList.toggle('done', it.ans !== '');
    }

    function finish() {
      if (finished) return;
      finished = true;
      clearInterval(timer);
      let score = 0, correct = 0, max = 0;
      const byArea = {};
      for (const it of items) {
        const ok = it.ans === it.q.answer;
        max += it.pts;
        if (ok) { score += it.pts; correct++; }
        const a = it.topic.group === 'Thi quốc tế' ? it.topic.title : 'Nâng cao';
        byArea[a] = byArea[a] || [0, 0];
        byArea[a][1]++;
        if (ok) byArea[a][0]++;
      }
      const stars = App.rewards.starsFor(score, max);
      App.storage.addSession(p, { kind: 'exam', examId: id, grade: p.grade, score, max, correct, total: items.length, stars, durationSec: Math.round((Date.now() - t0) / 1000) });
      const fresh = App.rewards.check(p);
      const pct = Math.round((score / max) * 100);
      const review = items.map((it, i) => {
        const ok = it.ans === it.q.answer;
        return `<details class="rv ${ok ? 'ok' : 'no'}"><summary><b>Câu ${i + 1}</b> ${ok ? '✔' : '✘'} · Đáp án: <b>${esc(it.q.answer)}</b>${ok ? '' : ` · Bé ${it.ans === '' ? 'bỏ trống' : 'chọn: ' + esc(it.ans)}`}</summary>
          <div class="prompt long">${it.q.prompt}</div>${it.q.visual ? `<div class="visual">${it.q.visual}</div>` : ''}</details>`;
      }).join('');
      const areaRows = Object.entries(byArea).map(([a, [c, t]]) => `<tr><td>${esc(a)}</td><td>${c}/${t}</td><td><div class="bar"><div style="width:${(c / t) * 100}%"></div></div></td></tr>`).join('');
      App.rewards.resultScreen(el, {
        title: pct >= 90 ? 'Xuất sắc! 🏆' : pct >= 70 ? 'Giỏi lắm! 🎉' : pct >= 50 ? 'Khá lắm! 👍' : 'Cố gắng thêm nhé! 💪',
        stars,
        lines: [`Điểm: <b>${score}/${max}</b> (${pct}%)`, `Đúng <b>${correct}/${items.length}</b> câu`],
        fresh,
        againHash: 'exam/' + id,
        extra: `<table class="area-table">${areaRows}</table><h2>Xem lại bài làm</h2><div class="review">${review}</div>`,
      });
    }
    return () => clearInterval(timer);
  }

  App.screens = App.screens || {};
  App.screens.exams = list;
  App.screens.exam = exam;
  App.buildExam = buildExam;
  App.examCardsHTML = (p) => App.EXAMS.map((e) => examCard(p, e)).join('');
})();
