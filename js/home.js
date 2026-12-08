// Trang giới thiệu: liệt kê chủ đề theo lớp (lấy từ App.TOPICS) và cho thử một câu hỏi.
(function () {
  const { esc } = App.util;
  const topics = App.TOPICS.filter((t) => !/-mix$/.test(t.id));
  document.getElementById('st-topics').textContent = topics.length;

  // ----- Nội dung theo lớp -----
  for (const box of document.querySelectorAll('.grade')) {
    const g = +box.dataset.grade;
    box.querySelector('.groups').innerHTML = App.TOPIC_GROUPS.map((grp) => {
      const list = topics.filter((t) => t.grade === g && t.group === grp.id);
      if (!list.length) return '';
      return `<div class="grp"><h4>${esc(grp.title)}</h4><div class="chips">${list
        .map((t) => `<a class="chip" style="--c:${t.color}" href="app.html#/topic/${t.id}" title="${esc(t.desc)}">${t.icon} ${esc(t.title)}</a>`)
        .join('')}</div></div>`;
    }).join('');
  }

  // ----- Thử một câu -----
  const sel = document.getElementById('demo-topic'), lvSel = document.getElementById('demo-level'), box = document.getElementById('demo-q');
  sel.innerHTML = [1, 2].map((g) => `<optgroup label="Lớp ${g}">${topics.filter((t) => t.grade === g)
    .map((t) => `<option value="${t.id}">${t.icon} ${esc(t.title)}</option>`).join('')}</optgroup>`).join('');
  sel.value = 'g1-n-logic';

  function show() {
    const t = App.topicById(sel.value);
    const q = t.gen(+lvSel.value);
    const unit = q.unit ? ` <span class="muted">${esc(q.unit)}</span>` : '';
    box.innerHTML = `
      <div class="demo-tag">${t.icon} ${esc(t.title)} · ${esc(App.LEVEL_NAMES[lvSel.value])}</div>
      <div class="demo-prompt">${q.prompt}</div>
      ${q.visual ? `<div class="visual">${q.visual}</div>` : ''}
      ${q.type === 'choice'
        ? `<div class="demo-opts">${q.options.map((o) => `<button class="opt" data-v="${esc(o)}">${esc(o)}${unit}</button>`).join('')}</div>`
        : `<form class="demo-input"><input inputmode="numeric" autocomplete="off" placeholder="Nhập đáp án" aria-label="Đáp án">${unit}<button class="btn small">Kiểm tra</button></form>`}
      <div class="demo-fb" aria-live="polite"></div>`;
    const fb = box.querySelector('.demo-fb');
    const judge = (v, el) => {
      const ok = String(v).trim() === q.answer;
      fb.className = 'demo-fb ' + (ok ? 'ok' : 'no');
      fb.innerHTML = ok ? '🎉 Đúng rồi! Giỏi quá!' : `🤔 Chưa đúng. Đáp án là <b>${esc(q.answer)}</b>${unit}.`;
      if (el) el.classList.add(ok ? 'right' : 'wrong');
      box.querySelectorAll('.opt').forEach((b) => { b.disabled = true; if (b.dataset.v === q.answer) b.classList.add('right'); });
    };
    box.querySelectorAll('.opt').forEach((b) => b.addEventListener('click', () => judge(b.dataset.v, b)));
    const f = box.querySelector('.demo-input');
    if (f) f.addEventListener('submit', (e) => { e.preventDefault(); const v = f.querySelector('input').value; if (v.trim()) judge(v); });
  }
  sel.addEventListener('change', show);
  lvSel.addEventListener('change', show);
  document.getElementById('demo-new').addEventListener('click', show);
  show();
})();
