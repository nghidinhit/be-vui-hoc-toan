// Ba trò chơi toán: bắn bóng bay, lật thẻ ghép cặp, đua xe tính nhẩm.
(function () {
  const { R, pick, shuffle, esc } = App.util;

  function recordGame(p, gameId, { score, stars, durationSec, better }) {
    const g = p.games[gameId] || (p.games[gameId] = { plays: 0, best: null });
    g.plays++;
    const isBest = g.best === null || better(score, g.best);
    if (isBest) g.best = score;
    App.storage.addSession(p, { kind: 'game', gameId, score, stars, durationSec });
    return isBest;
  }

  function finish(el, p, gameId, data, lines) {
    const isBest = recordGame(p, gameId, data);
    const fresh = App.rewards.check(p);
    App.rewards.resultScreen(el, {
      title: data.stars >= 3 ? 'Siêu đỉnh! 🏆' : data.stars === 2 ? 'Giỏi lắm! 🎉' : 'Hoàn thành! 👍',
      stars: data.stars,
      lines: [...lines, `Nhận được <b>+${data.stars} ⭐</b>`, isBest ? '🥇 <b>Kỷ lục mới!</b>' : ''].filter(Boolean),
      fresh,
      againHash: 'game/' + gameId,
    });
  }

  function wrongNear(ans) {
    let v;
    do v = ans + pick([-3, -2, -1, 1, 2, 3, 10, -10]); while (v < 0 || v === ans);
    return v;
  }

  function header(title, stats) {
    return `<div class="topbar game-top">
      <a class="btn btn-icon" href="#/home" title="Thoát">✖</a>
      <h2>${title}</h2>
      <div class="game-stats">${stats}</div>
    </div>`;
  }

  // ---------- 1. Bắn bóng bay ----------
  function balloon(el, p) {
    const DURATION = 60;
    el.innerHTML = `
      ${header('🎈 Bắn bóng bay', '⏱ <b class="g-time">60</b> &nbsp; 🎯 <b class="g-score">0</b>')}
      <div class="g-problem card"></div>
      <div class="balloon-field"></div>`;
    const field = el.querySelector('.balloon-field');
    const probEl = el.querySelector('.g-problem');
    const colors = ['#ef5350', '#42a5f5', '#66bb6a', '#ffca28', '#ab47bc', '#ff7043', '#26c6da', '#ec407a'];
    let cur, score = 0, left = DURATION, running = true, raf = 0, last = performance.now(), sinceSpawn = 1;
    const balloons = [];
    const speedBase = p.grade === 1 ? 55 : 70;

    function newProblem() {
      cur = App.gen.quick(p.grade);
      probEl.innerHTML = `${esc(cur.text)} = <span class="blank">?</span>`;
    }

    function spawn() {
      const fw = field.clientWidth, fh = field.clientHeight;
      const hasAns = balloons.some((b) => b.value === cur.answer);
      const value = !hasAns || Math.random() < 0.3 ? cur.answer : wrongNear(cur.answer);
      const b = { value, x: R(0, Math.max(0, fw - 84)), y: fh + 10, speed: speedBase + R(0, 35), el: document.createElement('button') };
      b.el.className = 'balloon';
      b.el.style.background = pick(colors);
      b.el.textContent = value;
      b.el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!running || b.popped) return;
        if (b.value === cur.answer) {
          b.popped = true;
          score++;
          el.querySelector('.g-score').textContent = score;
          b.el.classList.add('pop');
          setTimeout(() => remove(b), 300);
          newProblem();
        } else {
          b.el.classList.remove('shake');
          void b.el.offsetWidth;
          b.el.classList.add('shake');
        }
      });
      field.appendChild(b.el);
      balloons.push(b);
    }

    function remove(b) {
      b.el.remove();
      const i = balloons.indexOf(b);
      if (i >= 0) balloons.splice(i, 1);
    }

    function loop(t) {
      if (!running) return;
      const dt = Math.min((t - last) / 1000, 0.1);
      last = t;
      sinceSpawn += dt;
      if (sinceSpawn > 0.9) { sinceSpawn = 0; spawn(); }
      for (const b of balloons.slice()) {
        if (b.popped) continue;
        b.y -= b.speed * dt;
        b.el.style.transform = `translate(${b.x}px, ${b.y}px)`;
        if (b.y < -130) remove(b);
      }
      raf = requestAnimationFrame(loop);
    }

    const timer = setInterval(() => {
      left--;
      el.querySelector('.g-time').textContent = left;
      if (left <= 0) end();
    }, 1000);

    function end() {
      stop();
      const stars = score >= 15 ? 3 : score >= 10 ? 2 : score >= 5 ? 1 : 0;
      finish(el, p, 'balloon', { score, stars, durationSec: DURATION, better: (a, b) => a > b },
        [`Bé bắn trúng <b>${score}</b> quả bóng`]);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(raf);
      clearInterval(timer);
    }

    newProblem();
    raf = requestAnimationFrame(loop);
    return stop;
  }

  // ---------- 2. Lật thẻ ghép cặp ----------
  function match(el, p) {
    const PAIRS = 6;
    const items = [];
    const answers = new Set(), texts = new Set();
    let guard = 0;
    while (items.length < PAIRS && guard++ < 500) {
      const q = App.gen.quick(p.grade);
      if (answers.has(q.answer) || texts.has(q.text)) continue;
      answers.add(q.answer); texts.add(q.text);
      items.push(q);
    }
    const cards = shuffle(items.flatMap((q, i) => [{ pair: i, text: q.text, kind: 'expr' }, { pair: i, text: String(q.answer), kind: 'num' }]));
    const t0 = Date.now();
    let open = [], moves = 0, matched = 0, lock = false, timeout = 0;

    el.innerHTML = `
      ${header('🃏 Lật thẻ ghép cặp', '👆 <b class="g-moves">0</b> lượt')}
      <p class="hint">Lật 2 thẻ: một phép tính và kết quả của nó.</p>
      <div class="match-grid">
        ${cards.map((c, i) => `<button class="mcard ${c.kind}" data-i="${i}"><span class="back">?</span><span class="front">${esc(c.text)}</span></button>`).join('')}
      </div>`;
    const btns = [...el.querySelectorAll('.mcard')];
    btns.forEach((b) => b.addEventListener('click', () => flip(Number(b.dataset.i))));

    function flip(i) {
      const b = btns[i];
      if (lock || b.classList.contains('open') || b.classList.contains('done')) return;
      b.classList.add('open');
      open.push(i);
      if (open.length < 2) return;
      moves++;
      el.querySelector('.g-moves').textContent = moves;
      const [a, c] = open;
      open = [];
      if (cards[a].pair === cards[c].pair && cards[a].kind !== cards[c].kind) {
        btns[a].classList.add('done');
        btns[c].classList.add('done');
        matched++;
        if (matched === PAIRS) timeout = setTimeout(end, 600);
      } else {
        lock = true;
        timeout = setTimeout(() => {
          btns[a].classList.remove('open');
          btns[c].classList.remove('open');
          lock = false;
        }, 900);
      }
    }

    function end() {
      const durationSec = Math.round((Date.now() - t0) / 1000);
      const stars = moves <= 9 ? 3 : moves <= 13 ? 2 : 1;
      finish(el, p, 'match', { score: moves, stars, durationSec, better: (x, y) => x < y },
        [`Bé ghép xong sau <b>${moves}</b> lượt lật (${durationSec} giây)`]);
    }

    return () => clearTimeout(timeout);
  }

  // ---------- 3. Đua xe tính nhẩm ----------
  function race(el, p) {
    const GOAL = 10;
    const t0 = Date.now();
    let pos = 0, cur = null, done = false, aborted = false;
    el.innerHTML = `
      ${header('🏎️ Đua xe tính nhẩm', '⏱ <b class="g-time">0</b> giây')}
      <div class="track card">
        <div class="lane"><span class="car">🏎️</span><span class="flag">🏁</span></div>
        <div class="track-progress">${Array.from({ length: GOAL }, () => '<i></i>').join('')}</div>
      </div>
      <div class="card race-q">
        <div class="big-expr g-q"></div>
        <div class="answers choices race-choices"></div>
      </div>`;
    const car = el.querySelector('.car');
    const timer = setInterval(() => {
      el.querySelector('.g-time').textContent = Math.round((Date.now() - t0) / 1000);
    }, 500);

    function next() {
      cur = App.gen.quick(p.grade);
      const opts = new Set([cur.answer]);
      while (opts.size < 3) opts.add(wrongNear(cur.answer));
      el.querySelector('.g-q').innerHTML = `${esc(cur.text)} = <span class="blank">?</span>`;
      const box = el.querySelector('.race-choices');
      box.innerHTML = shuffle([...opts]).map((o) => `<button class="btn btn-choice" data-v="${o}">${o}</button>`).join('');
      box.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => answer(b)));
    }

    function answer(b) {
      if (done) return;
      if (Number(b.dataset.v) === cur.answer) {
        pos++;
        car.style.left = `calc(${(pos / GOAL) * 100}% - ${(pos / GOAL) * 56}px)`;
        el.querySelectorAll('.track-progress i')[pos - 1].classList.add('on');
        if (pos >= GOAL) return end();
        next();
      } else {
        b.disabled = true;
        b.classList.add('wrong');
        car.classList.remove('shake');
        void car.offsetWidth;
        car.classList.add('shake');
      }
    }

    function end() {
      done = true;
      clearInterval(timer);
      const durationSec = Math.round((Date.now() - t0) / 1000);
      const stars = durationSec <= 45 ? 3 : durationSec <= 80 ? 2 : 1;
      setTimeout(() => {
        if (aborted) return;
        finish(el, p, 'race', { score: durationSec, stars, durationSec, better: (x, y) => x < y },
          [`Bé về đích sau <b>${durationSec}</b> giây`]);
      }, 700);
    }

    next();
    return () => { done = true; aborted = true; clearInterval(timer); };
  }

  const GAMES = { balloon, match, race };

  App.screens = App.screens || {};
  App.screens.game = function ({ id }, el) {
    const p = App.storage.current();
    if (!p) return App.router.go('profiles');
    if (!GAMES[id]) return App.router.go('home');
    el.className = 'game-screen';
    return GAMES[id](el, p);
  };
})();
