// Màn hình luyện tập: 10 câu mỗi lượt.
(function () {
  const { esc, pick } = App.util;
  const PRAISE = ['Giỏi quá! 🎉', 'Tuyệt vời! 🌟', 'Chính xác! 👏', 'Bé làm đúng rồi! 😄', 'Xuất sắc! 🏅', 'Đúng rồi! 💪'];

  App.screens = App.screens || {};
  App.screens.practice = function ({ id, lv }, el) {
    const p = App.storage.current();
    if (!p) return App.router.go('profiles');
    const topic = App.topicById(id);
    if (!topic) return App.router.go('home');

    const TOTAL = p.perSession || 10;
    // Bé chọn mức (#/practice/id/2) hoặc tự động theo kết quả các lượt trước
    const chosen = Math.max(0, Math.min(Number(lv) || 0, topic.maxLevel));
    const level = chosen || App.storage.topicLevel(p, id);
    const seen = new Set();
    const t0 = Date.now();
    let idx = 0, correct = 0, attempts = 0, locked = false, typed = '', q = null, timer = null, firstWrong = null;
    const mistakes = [];

    function newQuestion() {
      // Trộn ~25% câu ở mức thấp hơn để bé không nản
      for (let i = 0; i < 8; i++) {
        const lv = !chosen && level > 1 && Math.random() < 0.25 ? level - 1 : level;
        try {
          q = topic.gen(lv);
        } catch (e) {
          // Rất hiếm: hàm sinh không tìm được câu phù hợp → thử lại ở mức dễ hơn
          console.warn(e);
          q = topic.gen(Math.max(1, lv - 1));
        }
        const key = q.prompt + q.visual.replace(/fill="[^"]*"/g, '');
        if (!seen.has(key)) { seen.add(key); break; }
      }
      attempts = 0; locked = false; typed = ''; firstWrong = null;
      render();
    }

    function label(v) {
      return esc(v) + (q.unit ? ` <small>${esc(q.unit)}</small>` : '');
    }

    function render() {
      el.innerHTML = `
        <div class="practice">
          <div class="topbar">
            <a class="btn btn-icon" href="#/topic/${id}" title="Thoát">✖</a>
            <div class="progress"><div style="width:${(idx / TOTAL) * 100}%"></div></div>
            <span class="qcount">${idx + 1}/${TOTAL}</span>
          </div>
          <div class="card question pop-in">
            <div class="topic-tag" style="background:${topic.color}">${topic.icon} ${topic.title} · ${App.LEVEL_NAMES[level]}</div>
            <div class="prompt ${q.long ? 'long' : ''}">${q.prompt}</div>
            ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
            <div class="answers"></div>
            <div class="feedback" aria-live="polite"></div>
          </div>
        </div>`;
      const box = el.querySelector('.answers');
      if (q.type === 'choice') {
        box.className = 'answers choices' + (q.options.some((o) => String(o).length > 8) ? ' wide' : '');
        box.innerHTML = q.options.map((o) => `<button class="btn btn-choice" data-v="${esc(o)}">${label(o)}</button>`).join('');
        box.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => submit(b.dataset.v, b)));
      } else {
        box.className = 'answers';
        box.innerHTML = `
          <div class="display"><span class="val">?</span>${q.unit ? `<small>${esc(q.unit)}</small>` : ''}</div>
          <div class="numpad">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button class="btn" data-k="${n}">${n}</button>`).join('')}
            <button class="btn btn-orange" data-k="del">⌫</button>
            <button class="btn" data-k="0">0</button>
            <button class="btn btn-green" data-k="ok">✔</button>
          </div>`;
        box.querySelectorAll('.numpad button').forEach((b) => b.addEventListener('click', () => key(b.dataset.k)));
      }
    }

    function updateDisplay() {
      const v = el.querySelector('.display .val');
      if (v) v.textContent = typed || '?';
    }

    function key(k) {
      if (locked || q.type !== 'input') return;
      if (k === 'del') typed = typed.slice(0, -1);
      else if (k === 'ok') { if (typed) submit(typed); return; }
      else if (typed.length < 5) typed = (typed === '0' ? '' : typed) + k;
      updateDisplay();
    }

    function feedback(html, cls) {
      const f = el.querySelector('.feedback');
      f.className = 'feedback show ' + cls;
      f.innerHTML = html;
    }

    function submit(v, btn) {
      if (locked) return;
      const ok = String(v) === q.answer;
      const card = el.querySelector('.question');
      if (ok) {
        if (attempts === 0) correct++;
        locked = true;
        if (btn) btn.classList.add('right');
        else el.querySelector('.display').classList.add('right');
        feedback(pick(PRAISE), 'good');
        timer = setTimeout(advance, 1100);
        return;
      }
      attempts++;
      if (attempts === 1) {
        firstWrong = String(v);
        // Ghi lại câu sai để phụ huynh xem (chỉ lưu chữ, không lưu hình)
        const tmp = document.createElement('div');
        tmp.innerHTML = q.prompt;
        mistakes.push({ q: tmp.textContent.replace(/\s+/g, ' ').trim().slice(0, 220), a: q.answer + (q.unit ? ' ' + q.unit : ''), g: firstWrong, v: q.visual ? 1 : 0, lv: level });
      }
      card.classList.remove('shake');
      void card.offsetWidth;
      card.classList.add('shake');
      if (btn) { btn.classList.add('wrong'); btn.disabled = true; }
      if (attempts < 2) {
        feedback('Chưa đúng rồi, bé thử lại nhé! 💪', 'bad');
        typed = '';
        updateDisplay();
        return;
      }
      locked = true;
      if (q.type === 'choice') {
        el.querySelectorAll('.btn-choice').forEach((b) => { if (b.dataset.v === q.answer) b.classList.add('right'); });
      } else {
        el.querySelector('.display .val').textContent = q.answer;
        el.querySelector('.display').classList.add('reveal');
      }
      feedback(`Đáp án đúng là <b>${label(q.answer)}</b>. Lần sau bé sẽ làm được! 🌈<br><button class="btn btn-green next-btn">Tiếp tục ➜</button>`, 'bad');
      el.querySelector('.next-btn').addEventListener('click', advance);
    }

    function advance() {
      clearTimeout(timer);
      idx++;
      if (idx >= TOTAL) finish();
      else newQuestion();
    }

    function finish() {
      const stars = App.rewards.starsFor(correct, TOTAL);
      App.storage.addSession(p, {
        kind: 'practice', topicId: id, level, correct, total: TOTAL, stars, mistakes: mistakes.slice(0, 15), durationSec: Math.round((Date.now() - t0) / 1000),
      });
      const fresh = App.rewards.check(p);
      const titles = ['Cố gắng thêm nhé! 💪', 'Khá lắm! 👍', 'Giỏi lắm! 🎉', 'Xuất sắc! 🏆'];
      App.rewards.resultScreen(el, {
        title: titles[stars],
        stars,
        lines: [`Bé làm đúng ngay <b>${correct}/${TOTAL}</b> câu`, stars ? `Nhận được <b>+${stars} ⭐</b>` : `Đúng từ ${Math.ceil(TOTAL / 2)} câu để nhận sao nhé!`],
        fresh,
        againHash: 'practice/' + id + (chosen ? '/' + chosen : ''),
      });
    }

    function onKey(e) {
      if (e.key === 'Enter') e.preventDefault();
      if (locked) {
        if (e.key === 'Enter') { const n = el.querySelector('.next-btn'); if (n) n.click(); }
        return;
      }
      if (!q) return;
      if (q.type === 'input') {
        if (/^[0-9]$/.test(e.key)) key(e.key);
        else if (e.key === 'Backspace') key('del');
        else if (e.key === 'Enter') key('ok');
      } else if (/^[1-4]$/.test(e.key)) {
        const b = el.querySelectorAll('.btn-choice')[Number(e.key) - 1];
        if (b && !b.disabled) b.click();
      }
    }

    document.addEventListener('keydown', onKey);
    newQuestion();
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKey);
    };
  };
})();
