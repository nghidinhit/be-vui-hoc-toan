// Sinh câu hỏi ngẫu nhiên theo chủ đề.
// Mỗi câu hỏi: { type: 'choice'|'input', prompt, visual?, answer: string, options?: string[], unit? }
(function () {
  const { R, pick, shuffle, fmt } = App.util;

  const OBJECTS = [
    ['🍎', 'quả táo'], ['🍊', 'quả cam'], ['🍓', 'quả dâu'], ['🐟', 'con cá'], ['⭐', 'ngôi sao'],
    ['🎈', 'quả bóng bay'], ['🐥', 'chú gà con'], ['🌸', 'bông hoa'], ['🍌', 'quả chuối'], ['🚗', 'chiếc ô tô'],
  ];
  const DAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const NAMES = ['An', 'Bình', 'Mai', 'Lan', 'Nam', 'Hoa', 'Minh', 'Hà', 'Khôi', 'Linh'];

  // ---------- Hình minh họa ----------
  function emojiGroup(n, e, crossed = 0) {
    let s = '<div class="emoji-group">';
    for (let i = 0; i < n; i++) s += `<span class="${i >= n - crossed ? 'crossed' : ''}">${e}</span>`;
    return s + '</div>';
  }

  // Biểu thức lớn; mỗi dấu ? thành một ô trống
  function expr(text) {
    return `<div class="big-expr">${App.util.esc(text).split('?').join('<span class="blank">?</span>')}</div>`;
  }

  function clockSVG(h, m) {
    let s = '<svg class="clock" viewBox="-110 -110 220 220" role="img" aria-label="đồng hồ">';
    s += '<circle r="104" fill="#ff7043"/><circle r="96" fill="#fff"/>';
    for (let i = 0; i < 60; i++) {
      const big = i % 5 === 0;
      s += `<line x1="0" y1="${big ? -84 : -89}" x2="0" y2="-94" stroke="#555" stroke-width="${big ? 3 : 1}" transform="rotate(${i * 6})"/>`;
    }
    for (let i = 1; i <= 12; i++) {
      const a = (i * 30 * Math.PI) / 180;
      s += `<text x="${(70 * Math.sin(a)).toFixed(1)}" y="${(-70 * Math.cos(a) + 8).toFixed(1)}" text-anchor="middle" font-size="22" font-weight="700" fill="#333">${i}</text>`;
    }
    const ha = ((h % 12) + m / 60) * 30;
    s += `<line x1="0" y1="8" x2="0" y2="-48" stroke="#1e3a8a" stroke-width="8" stroke-linecap="round" transform="rotate(${ha})"/>`;
    s += `<line x1="0" y1="10" x2="0" y2="-76" stroke="#e53935" stroke-width="5" stroke-linecap="round" transform="rotate(${m * 6})"/>`;
    s += '<circle r="7" fill="#333"/></svg>';
    return s;
  }

  const SHAPES = { square: 'Hình vuông', circle: 'Hình tròn', triangle: 'Hình tam giác', rect: 'Hình chữ nhật' };
  const COLORS = ['#ef5350', '#42a5f5', '#66bb6a', '#ffca28', '#ab47bc', '#ff7043', '#26c6da'];

  function shapeSVG(type, color, size = 110) {
    const body = {
      square: '<rect x="15" y="15" width="70" height="70" rx="3"/>',
      circle: '<circle cx="50" cy="50" r="38"/>',
      triangle: '<polygon points="50,12 90,86 10,86"/>',
      rect: '<rect x="4" y="27" width="92" height="46" rx="3"/>',
    }[type];
    return `<svg class="shape" width="${size}" height="${size}" viewBox="0 0 100 100"><g fill="${color}" stroke="#333" stroke-width="3">${body}</g></svg>`;
  }

  function rulerSVG(len) {
    const k = 28, x0 = 20, n = 12;
    const w = x0 * 2 + n * k;
    const end = x0 + len * k;
    let s = `<svg class="ruler" viewBox="0 0 ${w} 100" role="img" aria-label="thước kẻ">`;
    // bút chì
    s += `<rect x="${x0}" y="12" width="${Math.max(len * k - 18, 4)}" height="22" fill="#ffca28" stroke="#333" stroke-width="2"/>`;
    s += `<polygon points="${end - 18},12 ${end},23 ${end - 18},34" fill="#f5deb3" stroke="#333" stroke-width="2"/>`;
    s += `<rect x="${x0 - 6}" y="12" width="8" height="22" fill="#ef9a9a" stroke="#333" stroke-width="2"/>`;
    // thước
    s += `<rect x="4" y="44" width="${w - 8}" height="50" rx="4" fill="#bbdefb" stroke="#1565c0" stroke-width="2"/>`;
    for (let i = 0; i <= n * 2; i++) {
      const x = x0 + (i * k) / 2;
      const big = i % 2 === 0;
      s += `<line x1="${x}" y1="44" x2="${x}" y2="${big ? 62 : 54}" stroke="#0d47a1" stroke-width="2"/>`;
      if (big) s += `<text x="${x}" y="84" text-anchor="middle" font-size="16" fill="#0d47a1">${i / 2}</text>`;
    }
    return s + '</svg>';
  }

  function noteHTML(v) {
    return `<div class="note n${v}"><b>${fmt(v)}</b><small>đồng</small></div>`;
  }

  // ---------- Đáp án ----------
  function numOptions(ans, n = 4, min = 0, max = ans + 10) {
    const set = new Set([ans]);
    const spread = Math.max(3, Math.round(Math.abs(ans) * 0.15));
    let t = 0;
    while (set.size < n && t++ < 300) {
      const v = ans + R(-spread, spread);
      if (v >= min && v <= max) set.add(v);
    }
    for (let v = min; set.size < n && v <= max + n; v++) set.add(v);
    return shuffle([...set]).map(String);
  }

  // Lấy đáp án đúng + các phương án nhiễu (bỏ trùng), bổ sung cho đủ n
  function choiceFrom(ans, distractors, n = 4, filler) {
    const set = new Set([String(ans)]);
    for (const d of shuffle(distractors)) {
      if (set.size >= n) break;
      if (d !== undefined && d !== null && d !== false && !/^-\d/.test(String(d))) set.add(String(d));
    }
    let t = 0;
    while (filler && set.size < n && t++ < 100) set.add(String(filler()));
    return shuffle([...set]);
  }

  function arith(prompt, ans, o = {}) {
    const q = { prompt, visual: o.visual || '', answer: String(ans), unit: o.unit || '' };
    const inputChance = o.inputChance === undefined ? 0.5 : o.inputChance;
    if (Math.random() < inputChance) return { ...q, type: 'input' };
    return { ...q, type: 'choice', options: o.options || numOptions(ans, 4, o.min || 0, o.max === undefined ? ans + 10 : o.max) };
  }

  function choice(prompt, ans, options, visual = '', unit = '') {
    return { type: 'choice', prompt, visual, answer: String(ans), options, unit };
  }

  // ================= LỚP 1 =================
  const G = {};

  G.count = (level) => {
    const n = level === 1 ? R(1, 10) : R(8, 20);
    const [e, name] = pick(OBJECTS);
    return arith(`Có bao nhiêu ${name}?`, n, {
      visual: emojiGroup(n, e), min: 0, max: n + 5, inputChance: level === 1 ? 0.2 : 0.4,
    });
  };

  G.compare = (level) => {
    const max = level === 1 ? 10 : 100;
    if (Math.random() < 0.7) {
      const a = R(0, max);
      const b = Math.random() < 0.2 ? a : R(0, max);
      const ans = a > b ? '>' : a < b ? '<' : '=';
      return choice('Chọn dấu thích hợp (&gt;, &lt;, =):', ans, ['<', '=', '>'], expr(`${a} ? ${b}`));
    }
    const nums = new Set();
    while (nums.size < 3) nums.add(R(0, max));
    const arr = [...nums];
    const big = Math.random() < 0.5;
    const ans = big ? Math.max(...arr) : Math.min(...arr);
    return choice(big ? 'Số nào lớn nhất?' : 'Số nào bé nhất?', ans, shuffle(arr.map(String)));
  };

  G.add10 = (level) => {
    const max = level === 1 ? 6 : 10;
    const [e] = pick(OBJECTS);
    const plus = Math.random() < 0.5;
    if (plus) {
      const a = R(1, max - 1), b = R(0, max - a);
      if (level === 2 && Math.random() < 0.3) return arith('Điền số thích hợp:', b, { visual: expr(`${a} + ? = ${a + b}`), max: 10 });
      const visual = (level === 1 ? `<div class="emoji-sum">${emojiGroup(a, e)}<b>+</b>${emojiGroup(b, e)}</div>` : '') + expr(`${a} + ${b} = ?`);
      return arith('Tính:', a + b, { visual, max: 10 });
    }
    const a = R(1, max), b = R(0, a);
    if (level === 2 && Math.random() < 0.3) return arith('Điền số thích hợp:', b, { visual: expr(`${a} - ? = ${a - b}`), max: 10 });
    const visual = (level === 1 ? emojiGroup(a, e, b) : '') + expr(`${a} - ${b} = ?`);
    return arith('Tính:', a - b, { visual, max: 10 });
  };

  // Cộng trừ phạm vi 100 không nhớ
  G.add100 = (level) => {
    const plus = Math.random() < 0.5;
    let a, b;
    if (level === 1) {
      if (plus) {
        if (Math.random() < 0.5) { a = R(1, 8) * 10; b = R(1, 9 - a / 10) * 10; }
        else { a = R(1, 9) * 10; b = R(1, 9); }
      } else if (Math.random() < 0.5) { a = R(2, 9) * 10; b = R(1, a / 10 - 1) * 10; }
      else { const t = R(1, 9), u = R(1, 9); a = t * 10 + u; b = u; }
    } else if (plus) {
      const t1 = R(1, 8), t2 = R(1, 9 - t1), u1 = R(0, 9), u2 = R(0, 9 - u1);
      a = t1 * 10 + u1; b = t2 * 10 + u2;
    } else {
      const t1 = R(2, 9), t2 = R(1, t1), u1 = R(0, 9), u2 = R(0, u1);
      a = t1 * 10 + u1; b = t2 * 10 + u2;
    }
    const ans = plus ? a + b : a - b;
    return arith('Tính:', ans, { visual: expr(`${a} ${plus ? '+' : '-'} ${b} = ?`), max: 100 });
  };

  G.place = (level) => {
    const v = R(1, 3);
    const maxN = level === 1 ? 50 : 99;
    if (v === 1) {
      const n = R(11, maxN), t = Math.floor(n / 10), u = n % 10;
      const lbl = (a, b) => `${a} chục ${b} đơn vị`;
      return choice(`Số <b>${n}</b> gồm mấy chục và mấy đơn vị?`, lbl(t, u),
        choiceFrom(lbl(t, u), [u > 0 && u !== t ? lbl(u, t) : null, lbl(t, (u + 1) % 10), lbl(t + 1, u), u > 0 ? lbl(t, u - 1) : lbl(t - 1, u)], 4)
      );
    }
    if (v === 2) {
      const t = R(1, Math.floor(maxN / 10)), u = R(0, 9);
      return arith(`Số gồm <b>${t} chục</b> và <b>${u} đơn vị</b> là:`, t * 10 + u, {
        options: choiceFrom(t * 10 + u, [u * 10 + t, t * 10 + u + 1, (t + 1) * 10 + u, t + u], 4, () => R(10, 99)),
      });
    }
    const after = Math.random() < 0.5;
    const n = after ? R(0, maxN) : R(1, maxN);
    return arith(`Số liền ${after ? 'sau' : 'trước'} của <b>${n}</b> là:`, after ? n + 1 : n - 1, {
      options: choiceFrom(after ? n + 1 : n - 1, [n, after ? n - 1 : n + 1, after ? n + 2 : Math.max(n - 2, 0), n + 10], 4, () => R(0, 100)),
    });
  };

  G.shapes = (level) => {
    const types = Object.keys(SHAPES);
    if (level === 1 || Math.random() < 0.4) {
      const t = pick(types);
      return choice('Đây là hình gì?', SHAPES[t], shuffle(Object.values(SHAPES)), `<div class="shape-row">${shapeSVG(t, pick(COLORS), 150)}</div>`);
    }
    const target = pick(types);
    const k = R(6, 9);
    const list = [];
    for (let i = 0; i < k; i++) list.push(Math.random() < 0.35 ? target : pick(types));
    const ans = list.filter((t) => t === target).length;
    const visual = `<div class="shape-row">${list.map((t) => shapeSVG(t, pick(COLORS), 64)).join('')}</div>`;
    return arith(`Có bao nhiêu <b>${SHAPES[target].toLowerCase()}</b>?`, ans, { visual, max: 9, inputChance: 0.3 });
  };

  G.measure = (level) => {
    if (level === 1 || Math.random() < 0.4) {
      const len = R(2, 12);
      return arith('Bút chì dài mấy xăng-ti-mét?', len, { visual: `<div class="ruler-wrap">${rulerSVG(len)}</div>`, unit: 'cm', min: 1, max: 15, inputChance: 0.3 });
    }
    const plus = Math.random() < 0.5;
    const a = R(10, 19), b = plus ? R(1, 9 - (a % 10)) : R(1, a % 10);
    if (plus && 9 - (a % 10) < 1) return G.measure(1);
    if (!plus && a % 10 < 1) return G.measure(1);
    return arith('Tính:', plus ? a + b : a - b, { visual: expr(`${a} cm ${plus ? '+' : '-'} ${b} cm = ? cm`), unit: 'cm', max: 30 });
  };

  G.time1 = () => {
    const v = Math.random();
    if (v < 0.5) {
      const h = R(1, 12);
      const opts = choiceFrom(`${h} giờ`, [`${(h % 12) + 1} giờ`, `${((h + 10) % 12) + 1} giờ`, `${((h + 5) % 12) + 1} giờ`, `${((h + 2) % 12) + 1} giờ`], 4);
      return choice('Đồng hồ chỉ mấy giờ?', `${h} giờ`, opts, `<div class="clock-wrap">${clockSVG(h, 0)}</div>`);
    }
    if (v < 0.6) return arith('Một tuần lễ có mấy ngày?', 7, { inputChance: 0, max: 12, min: 3 });
    const d = R(0, 6);
    const next = Math.random() < 0.5;
    const ans = DAYS[(d + (next ? 1 : 6)) % 7];
    const opts = choiceFrom(ans, [DAYS[d], DAYS[(d + (next ? 6 : 1)) % 7], DAYS[(d + 2) % 7], DAYS[(d + 3) % 7]], 4);
    return choice(`Hôm nay là <b>${DAYS[d]}</b>. ${next ? 'Ngày mai' : 'Hôm qua'} là thứ mấy?`, ans, opts);
  };

  // ================= LỚP 2 =================

  // Cộng trừ có nhớ phạm vi 20
  G.add20 = (level) => {
    const plus = Math.random() < 0.5;
    let a, b, ans, text;
    if (plus) {
      a = R(2, 9); b = R(Math.max(2, 11 - a), 9); ans = a + b;
    } else {
      a = R(11, 18); b = R(a - 10 + 1, 9); ans = a - b;
    }
    const op = plus ? '+' : '-';
    if (level === 2 && Math.random() < 0.35) {
      text = `${a} ${op} ? = ${ans}`;
      return arith('Điền số thích hợp:', b, { visual: expr(text), max: 20 });
    }
    return arith('Tính:', ans, { visual: expr(`${a} ${op} ${b} = ?`), max: 20 });
  };

  // Cộng trừ có nhớ phạm vi 100
  G.add100c = (level) => {
    const plus = Math.random() < 0.5;
    let a, b;
    if (plus) {
      const u1 = R(1, 9), u2 = R(10 - u1, 9);
      const t1 = R(1, 7), t2 = level === 1 ? 0 : R(1, 8 - t1);
      a = t1 * 10 + u1; b = t2 * 10 + u2;
    } else {
      const u1 = R(0, 8), u2 = R(u1 + 1, 9), t1 = R(2, 9);
      const t2 = level === 1 ? 0 : R(1, t1 - 1);
      a = t1 * 10 + u1; b = t2 * 10 + u2;
    }
    const ans = plus ? a + b : a - b;
    return arith('Tính:', ans, { visual: expr(`${a} ${plus ? '+' : '-'} ${b} = ?`), max: 100 });
  };

  G.num1000 = (level) => {
    const v = R(1, level === 1 ? 4 : 5);
    if (v === 1) {
      const h = R(1, 9), t = R(0, 9), u = R(0, 9), n = h * 100 + t * 10 + u;
      return arith(`Số gồm <b>${h} trăm, ${t} chục, ${u} đơn vị</b> là:`, n, {
        options: choiceFrom(n, [h * 100 + u * 10 + t, u > 0 ? u * 100 + t * 10 + h : null, n + 10, n + 100, h * 100 + t + u], 4, () => R(100, 999)),
      });
    }
    if (v === 2) {
      const a = R(100, 999);
      let b;
      if (level === 2) b = Math.floor(a / 100) * 100 + R(0, 99);
      else b = Math.random() < 0.15 ? a : R(100, 999);
      const ans = a > b ? '>' : a < b ? '<' : '=';
      return choice('Chọn dấu thích hợp (&gt;, &lt;, =):', ans, ['<', '=', '>'], expr(`${a} ? ${b}`));
    }
    if (v === 3) {
      const n = R(100, 999);
      const pos = pick([['trăm', Math.floor(n / 100)], ['chục', Math.floor(n / 10) % 10], ['đơn vị', n % 10]]);
      return choice(`Trong số <b>${n}</b>, chữ số hàng <b>${pos[0]}</b> là:`, pos[1],
        choiceFrom(pos[1], String(n).split('').map(Number), 3, () => R(0, 9)));
    }
    if (v === 4) {
      const after = Math.random() < 0.5;
      const n = after ? pick([R(100, 998), R(1, 9) * 100 - 1, R(10, 99) * 10 - 1]) : R(101, 999);
      const ans = after ? n + 1 : n - 1;
      return arith(`Số liền ${after ? 'sau' : 'trước'} của <b>${n}</b> là:`, ans, {
        options: choiceFrom(ans, [n, after ? n - 1 : n + 1, ans + 10, ans - 10], 4, () => R(100, 999)),
      });
    }
    const plus = Math.random() < 0.5;
    let a, b;
    if (plus) { a = R(1, 8) * 100; b = R(1, 9 - a / 100) * 100; }
    else { a = R(2, 9) * 100; b = R(1, a / 100 - 1) * 100; }
    const ans = plus ? a + b : a - b;
    return arith('Tính:', ans, { visual: expr(`${a} ${plus ? '+' : '-'} ${b} = ?`), options: choiceFrom(ans, [ans + 100, ans - 100, ans + 10, ans / 10], 4) });
  };

  G.mul = (level) => {
    const k = pick([2, 5]);
    const b = R(1, 10);
    const div = level === 2 && Math.random() < 0.5;
    if (div) {
      const visual = expr(`${k * b} : ${k} = ?`);
      return arith('Tính:', b, { visual, max: 12, min: 0 });
    }
    if (level === 2 && Math.random() < 0.3) return arith('Điền số thích hợp:', b, { visual: expr(`${k} × ? = ${k * b}`), max: 12 });
    const [e] = pick(OBJECTS);
    let groups = '';
    if (b <= 6) {
      groups = '<div class="groups">';
      for (let i = 0; i < b; i++) groups += emojiGroup(k, e);
      groups += '</div>';
    }
    return arith(b <= 6 ? `Có ${b} nhóm, mỗi nhóm ${k} ${e}. Tính:` : 'Tính:', k * b, {
      visual: groups + expr(`${k} × ${b} = ?`), max: 55,
      options: choiceFrom(k * b, [k * (b + 1), k * (b - 1) || k + b, k + b, k * b + 1], 4),
    });
  };

  G.units = (level) => {
    const v = R(1, 3);
    if (v === 1) {
      const facts = [['1 dm', 'cm', 10], ['1 m', 'dm', 10], ['1 m', 'cm', 100], ['1 km', 'm', 1000]];
      const [left, unit, ans] = pick(facts);
      return choice('Điền số thích hợp:', ans, ['1', '10', '100', '1000'], expr(`${left} = ? ${unit}`), unit);
    }
    if (v === 2) {
      const n = R(2, 9);
      const [from, to] = pick([['dm', 'cm'], ['m', 'dm']]);
      return arith('Điền số thích hợp:', n * 10, { visual: expr(`${n} ${from} = ? ${to}`), unit: to, options: choiceFrom(n * 10, [n, n * 100, n + 10, n * 10 + 1], 4) });
    }
    const unit = pick(['kg', 'l', 'cm', 'm', 'km']);
    const plus = Math.random() < 0.5;
    const max = level === 1 ? 20 : 100;
    const a = R(5, max - 2), b = plus ? R(1, max - a) : R(1, a - 1);
    const ans = plus ? a + b : a - b;
    return arith('Tính:', ans, { visual: expr(`${a} ${unit} ${plus ? '+' : '-'} ${b} ${unit} = ? ${unit}`), unit, max: max + 10 });
  };

  G.time2 = (level) => {
    const v = Math.random();
    const label = (h, m) => (m === 0 ? `${h} giờ` : `${h} giờ ${m} phút`);
    if (v < 0.45) {
      const h = R(1, 12), m = pick(level === 1 ? [0, 30] : [0, 15, 30]);
      const nh = (h % 12) + 1;
      const opts = choiceFrom(label(h, m), [label(nh, m), label(h, (m + 15) % 45 || 30), label(nh, 0), label(((h + 4) % 12) + 1, m), label(h, m === 30 ? 15 : 30)], 4);
      return choice('Đồng hồ chỉ mấy giờ?', label(h, m), opts, `<div class="clock-wrap">${clockSVG(h, m)}</div>`);
    }
    if (v < 0.6) {
      const facts = [['Một ngày có bao nhiêu giờ?', 24], ['Một giờ có bao nhiêu phút?', 60], ['Một tuần có mấy ngày?', 7], ['Một năm có mấy tháng?', 12]];
      const [p, ans] = pick(facts);
      return choice(p, ans, choiceFrom(ans, [24, 60, 7, 12, 30, 10], 4));
    }
    if (v < 0.8) {
      const h = R(1, 11);
      if (Math.random() < 0.5) return choice(`${h} giờ chiều còn gọi là mấy giờ?`, `${h + 12} giờ`, choiceFrom(`${h + 12} giờ`, [`${h + 10} giờ`, `${h + 2} giờ`, `${h} giờ`, `${h + 11} giờ`], 4));
      return choice(`${h + 12} giờ còn gọi là mấy giờ chiều?`, `${h} giờ chiều`, choiceFrom(`${h} giờ chiều`, [`${(h % 11) + 1} giờ chiều`, `${((h + 1) % 11) + 1} giờ chiều`, `${((h + 4) % 11) + 1} giờ chiều`], 4));
    }
    const d = R(0, 6), date = R(1, 20), add = pick([1, 7, 2]);
    const ans = DAYS[(d + add) % 7];
    return choice(`Ngày ${date} là <b>${DAYS[d]}</b>. Hỏi ngày ${date + add} là thứ mấy?`, ans,
      choiceFrom(ans, [DAYS[d], DAYS[(d + 1) % 7], DAYS[(d + 2) % 7], DAYS[(d + 6) % 7]], 4));
  };

  G.money = (level) => {
    if (level === 2 && Math.random() < 0.5) {
      const have = pick([500, 1000]);
      const price = R(1, have / 100 - 1) * 100;
      const item = pick(['bút chì', 'quyển vở', 'cục tẩy', 'cái thước']);
      const ans = have - price;
      return arith(`Em có ${fmt(have)} đồng, mua một ${item} giá ${fmt(price)} đồng. Em còn lại bao nhiêu tiền?`, ans, {
        visual: `<div class="notes">${noteHTML(have)}</div>`, unit: 'đồng', options: choiceFrom(ans, [price, ans + 100, ans - 100 || 900, have], 4),
      });
    }
    const notes = [];
    let sum = 0;
    const count = level === 1 ? 2 : R(2, 4);
    while (notes.length < count) {
      const n = pick([100, 200, 500]);
      if (sum + n > 1000) break;
      notes.push(n);
      sum += n;
    }
    if (notes.length < 2) return G.money(level);
    return arith('Có tất cả bao nhiêu tiền?', sum, {
      visual: `<div class="notes">${notes.map(noteHTML).join('')}</div>`, unit: 'đồng',
      options: choiceFrom(sum, [sum + 100, sum - 100, sum + 200, sum + 500], 4).filter(Boolean),
    });
  };

  G.word = (level) => {
    const n1 = pick(NAMES);
    let n2 = pick(NAMES);
    while (n2 === n1) n2 = pick(NAMES);
    const max = level === 1 ? 50 : 100;
    const tpl = [
      () => {
        const obj = pick(['viên bi', 'quyển vở', 'cái kẹo', 'bông hoa', 'nhãn vở']);
        const a = R(5, max - 10), b = R(2, Math.min(30, max - a));
        return [`${n1} có ${a} ${obj}, ${n2} cho ${n1} thêm ${b} ${obj}. Hỏi ${n1} có tất cả bao nhiêu ${obj}?`, a + b, obj];
      },
      () => {
        const a = R(10, max), b = R(2, a - 1);
        return [`Trên cành có ${a} con chim, sau đó ${b} con bay đi. Hỏi trên cành còn lại bao nhiêu con chim?`, a - b, 'con chim'];
      },
      () => {
        const k = pick([2, 5]), n = R(2, 10);
        return [`Mỗi hộp có ${k} cái bánh. Hỏi ${n} hộp như thế có bao nhiêu cái bánh?`, k * n, 'cái bánh'];
      },
      () => {
        const k = pick([2, 5]), n = R(2, 10);
        return [`Có ${k * n} quả cam chia đều vào ${k} đĩa. Hỏi mỗi đĩa có mấy quả cam?`, n, 'quả cam'];
      },
      () => {
        const a = R(10, 20), b = R(2, 9);
        return [`Lớp 2A có ${a} bạn nam. Số bạn nữ nhiều hơn số bạn nam ${b} bạn. Hỏi lớp 2A có bao nhiêu bạn nữ?`, a + b, 'bạn'];
      },
      () => {
        const a = R(20, max), b = R(5, a - 5);
        return [`Thùng thứ nhất có ${a} lít nước, thùng thứ hai ít hơn thùng thứ nhất ${b} lít. Hỏi thùng thứ hai có bao nhiêu lít nước?`, a - b, 'lít'];
      },
    ];
    const [text, ans, unit] = pick(tpl)();
    const q = arith(text, ans, { unit, inputChance: 0.6, max: 110 });
    q.long = true;
    return q;
  };

  // Phép tính nhanh cho trò chơi: { text, answer:number }
  function quick(grade) {
    if (grade === 1) {
      const max = Math.random() < 0.7 ? 10 : 20;
      if (Math.random() < 0.5) {
        const a = R(0, max), b = R(0, max - a);
        return { text: `${a} + ${b}`, answer: a + b };
      }
      const a = R(1, max), b = R(0, a);
      return { text: `${a} - ${b}`, answer: a - b };
    }
    const v = R(1, 4);
    if (v === 1) { const a = R(2, 9), b = R(Math.max(2, 11 - a), 9); return { text: `${a} + ${b}`, answer: a + b }; }
    if (v === 2) { const a = R(11, 18), b = R(a - 9, 9); return { text: `${a} - ${b}`, answer: a - b }; }
    const k = pick([2, 5]), b = R(1, 10);
    if (v === 3) return { text: `${k} × ${b}`, answer: k * b };
    return { text: `${k * b} : ${k}`, answer: b };
  }

  App.gen = {
    G, quick, clockSVG, shapeSVG, rulerSVG, numOptions,
    helpers: { emojiGroup, expr, choiceFrom, arith, choice, numOptions, clockSVG, OBJECTS, DAYS, NAMES },
  };
})();
