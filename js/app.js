// Khởi động: chọn hồ sơ, trang chủ, bộ sưu tập huy hiệu.
(function () {
  const { esc, starsText } = App.util;
  const S = App.storage;
  const AVATARS = ['🐱', '🐶', '🐰', '🦊', '🐼', '🐯', '🦁', '🐸', '🐵', '🐧', '🦄', '🐨'];

  function profiles(params, el) {
    const list = S.profiles();
    let avatar = AVATARS[0], grade = 1;
    el.innerHTML = `
      <div class="welcome">
        <div class="logo">🧮</div>
        <h1 class="title">Bé Vui Học Toán</h1>
        <p class="subtitle">Toán lớp 1 và lớp 2 — vừa học vừa chơi!</p>
        ${list.length ? `<h2>Ai đang học nào?</h2>
          <div class="profile-list">${list.map((p) => `
            <button class="profile-card card" data-id="${p.id}">
              <span class="avatar">${p.avatar}</span><b>${esc(p.name)}</b><small>Lớp ${p.grade} · ⭐ ${p.stars}</small>
            </button>`).join('')}</div>` : ''}
        <details class="card new-profile" ${list.length ? '' : 'open'}>
          <summary>➕ Thêm bé mới</summary>
          <form class="profile-form">
            <label>Tên của bé
              <input name="name" maxlength="20" required placeholder="Ví dụ: Bông" autocomplete="off">
            </label>
            <div class="label">Chọn bạn đồng hành</div>
            <div class="avatar-pick">${AVATARS.map((a, i) => `<button type="button" class="av ${i ? '' : 'sel'}" data-a="${a}">${a}</button>`).join('')}</div>
            <div class="label">Bé học lớp mấy?</div>
            <div class="grade-pick">
              <button type="button" class="btn gp sel" data-g="1">Lớp 1</button>
              <button type="button" class="btn gp" data-g="2">Lớp 2</button>
            </div>
            <button class="btn btn-big btn-green" type="submit">Bắt đầu học 🚀</button>
          </form>
        </details>
        <a class="parent-link" href="#/parent">👨‍👩‍👧 Góc phụ huynh</a>
      </div>`;

    el.querySelectorAll('.profile-card').forEach((b) => b.addEventListener('click', () => { S.select(b.dataset.id); App.router.go('home'); }));
    el.querySelectorAll('.av').forEach((b) => b.addEventListener('click', () => {
      el.querySelectorAll('.av').forEach((x) => x.classList.remove('sel'));
      b.classList.add('sel');
      avatar = b.dataset.a;
    }));
    el.querySelectorAll('.gp').forEach((b) => b.addEventListener('click', () => {
      el.querySelectorAll('.gp').forEach((x) => x.classList.remove('sel'));
      b.classList.add('sel');
      grade = Number(b.dataset.g);
    }));
    el.querySelector('.profile-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = e.target.name.value.trim();
      if (!name) return;
      S.create({ name, avatar, grade });
      App.router.go('home');
    });
  }

  function home(params, el) {
    const p = S.current();
    if (!p) return App.router.go('profiles');
    const done = S.todayPractice(p);
    const pct = Math.min(100, (done / p.dailyGoal) * 100);
    const topics = App.TOPICS.filter((t) => t.grade === p.grade);
    const bestTxt = (g) => {
      const b = S.gameBest(p, g.id);
      if (b === null) return 'Chưa chơi';
      return g.id === 'balloon' ? `Kỷ lục: ${b} bóng` : g.id === 'match' ? `Kỷ lục: ${b} lượt` : `Kỷ lục: ${b} giây`;
    };

    el.innerHTML = `
      <header class="home-head">
        <a class="who" href="#/profiles" title="Đổi người học"><span class="avatar">${p.avatar}</span><b>${esc(p.name)}</b></a>
        <div class="pills">
          <span class="pill">⭐ ${p.stars}</span>
          <span class="pill">🔥 ${S.streak(p)}</span>
          <a class="pill" href="#/badges">🏅 ${p.badges.length}</a>
          <a class="pill" href="#/parent" title="Góc phụ huynh">👨‍👩‍👧</a>
        </div>
      </header>

      <div class="card goal">
        <div>🎯 Mục tiêu hôm nay: <b>${done}/${p.dailyGoal}</b> lượt ${done >= p.dailyGoal ? '— Hoàn thành! 🎉' : ''}</div>
        <div class="progress"><div style="width:${pct}%"></div></div>
      </div>

      <div class="grade-tabs">
        <button class="tab ${p.grade === 1 ? 'active' : ''}" data-g="1">Lớp 1</button>
        <button class="tab ${p.grade === 2 ? 'active' : ''}" data-g="2">Lớp 2</button>
      </div>

      ${App.TOPIC_GROUPS.map((g) => {
        const list = topics.filter((t) => t.group === g.id);
        if (!list.length) return '';
        return `<h2 class="section">${g.title}</h2>
      <div class="topic-grid">
        ${list.map((t) => {
          const st = S.topicStats(p, t.id);
          return `<a class="topic-card" href="#/topic/${t.id}" style="--c:${t.color}">
            <span class="t-icon">${t.icon}</span>
            <b>${t.title}</b>
            <small>${t.desc}</small>
            <span class="t-stars">${starsText(st.bestStars)}</span>
          </a>`;
        }).join('')}
      </div>`;
      }).join('')}

      <h2 class="section">📝 Thi thử toán quốc tế</h2>
      <div class="topic-grid exams">${App.examCardsHTML(p)}</div>

      <h2 class="section">🎮 Trò chơi</h2>
      <div class="topic-grid games">
        ${App.GAMES.map((g) => `<a class="topic-card" href="#/game/${g.id}" style="--c:${g.color}">
          <span class="t-icon">${g.icon}</span><b>${g.title}</b><small>${g.desc}</small><span class="t-best">${bestTxt(g)}</span>
        </a>`).join('')}
      </div>`;

    el.querySelectorAll('.grade-tabs .tab').forEach((b) => b.addEventListener('click', () => {
      p.grade = Number(b.dataset.g);
      S.save();
      home(params, el);
    }));
  }

  function badges(params, el) {
    const p = S.current();
    if (!p) return App.router.go('profiles');
    el.innerHTML = `
      <div class="topbar"><a class="btn btn-icon" href="#/home">⬅</a><h1>Bộ sưu tập huy hiệu</h1></div>
      <p class="hint">Bé đã có <b>${p.badges.length}/${App.rewards.BADGES.length}</b> huy hiệu. Cố lên nhé!</p>
      <div class="badge-grid">${App.rewards.BADGES.map((b) => App.rewards.badgeHTML(b, p.badges.includes(b.id))).join('')}</div>`;
  }

  // Chọn mức độ khó cho một chủ đề
  function topic({ id }, el) {
    const p = S.current();
    if (!p) return App.router.go('profiles');
    const t = App.topicById(id);
    if (!t) return App.router.go('home');
    const rec = S.topicLevel(p, id);
    const sessions = S.topicSessions(p, id);
    const sample = (l) => {
      try {
        const q = t.gen(l);
        const m = (q.visual || '').match(/<div class="big-expr">(.*?)<\/div>/);
        const txt = m ? m[1].replace(/<span class="blank">\?<\/span>/g, '?').replace(/<[^>]+>/g, '') : q.prompt.replace(/<br>.*$/, '').replace(/<[^>]+>/g, '');
        return txt.length > 70 ? txt.slice(0, 68) + '…' : txt;
      } catch (e) { return ''; }
    };
    el.innerHTML = `
      <div class="topbar"><a class="btn btn-icon" href="#/home" title="Quay lại">⬅</a><h1>${t.icon} ${esc(t.title)}</h1></div>
      <p class="hint">${esc(t.desc)} — chọn mức độ cho bé nhé!</p>
      <div class="level-list">
        ${[1, 2, 3].slice(0, t.maxLevel).map((l) => {
          const done = sessions.filter((h) => (h.level || 1) === l);
          const best = done.reduce((a, h) => Math.max(a, h.stars || 0), 0);
          return `<a class="level-card card ${l === rec ? 'rec' : ''}" href="#/practice/${t.id}/${l}" style="--c:${t.color}">
            <span class="lv-num">${l}</span>
            <span class="lv-body">
              <b>${App.LEVEL_NAMES[l]}</b>${l === rec ? ' <span class="rec-tag">✨ Gợi ý cho bé</span>' : ''}
              <small>${App.LEVEL_DESC[l]}</small>
              <span class="lv-sample">Ví dụ: ${sample(l)}</span>
            </span>
            <span class="lv-stars">${starsText(best)}<small>${done.length ? done.length + ' lượt' : 'Chưa làm'}</small></span>
          </a>`;
        }).join('')}
      </div>`;
  }

  const r = App.router;
  r.add('topic/:id', topic);
  r.add('exams', App.screens.exams);
  r.add('exam/:id', App.screens.exam);
  r.add('practice/:id/:lv', App.screens.practice);
  r.add('home', home);
  r.add('profiles', profiles);
  r.add('badges', badges);
  r.add('practice/:id', App.screens.practice);
  r.add('game/:id', App.screens.game);
  r.add('parent', App.screens.parent);
  r.add('parent/:id', App.screens.parent);

  r.resolve();
})();
