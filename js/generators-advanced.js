// Dạng bài NÂNG CAO cho lớp 1: điền số so sánh, tìm số / điền dấu, tính nhẩm nhiều số,
// quy luật dãy số, thử thách về số, đếm hình, toán đố. Mỗi chủ đề có nhiều dạng con.
// Nguyên tắc lớp 1: cộng trừ trong phạm vi 100 KHÔNG nhớ.
(function () {
  const { R, pick, shuffle } = App.util;
  const { expr, choiceFrom, arith, choice, emojiGroup, clockSVG, OBJECTS, DAYS, NAMES } = App.gen.helpers;
  const G = App.gen.G;

  // ---------- Tiện ích ----------
  // a + b không nhớ (và không vượt 100). Phép cộng trong phạm vi 10 (vd 6 + 4) luôn hợp lệ.
  const nc = (a, b) => a >= 0 && b >= 0 && (a + b <= 10 || (a + b === 100 ? a % 10 === 0 && b % 10 === 0 : a + b < 100 && (a % 10) + (b % 10) <= 9));
  // a - b không nhớ. Phép trừ trong phạm vi 10 (vd 10 - 4) luôn hợp lệ.
  const nb = (a, b) => a >= b && b >= 0 && (a <= 10 || a % 10 >= b % 10);
  // Thử hàm sinh cho đến khi thỏa điều kiện (hàm trả về null nếu không đạt)
  function retry(fn) {
    for (let i = 0; i < 200; i++) {
      const q = fn();
      if (q) return q;
    }
    throw new Error('Không sinh được câu hỏi');
  }
  const near = (ans, extra = []) => choiceFrom(ans, [ans + 1, ans - 1, ans + 2, ans - 2, ...extra], 4, () => R(Math.max(0, ans - 5), ans + 5));
  const twoNames = () => {
    const a = pick(NAMES);
    let b = pick(NAMES);
    while (b === a) b = pick(NAMES);
    return [a, b];
  };
  const SIGNS = ['<', '=', '>'];
  const sign = (x, y) => (x > y ? '>' : x < y ? '<' : '=');

  // Một vế phép tính "a + b" hoặc "a - b" không nhớ trong phạm vi max
  function side(max, tens = false) {
    return retry(() => {
      const k = tens ? 10 : 1;
      const a = R(0, Math.floor(max / k)) * k, b = R(0, Math.floor(max / k)) * k;
      if (Math.random() < 0.5) return nc(a, b) && a + b <= max ? [`${a} + ${b}`, a + b] : null;
      return nb(a, b) ? [`${a} - ${b}`, a - b] : null;
    });
  }

  // (Dạng 1. ĐIỀN SỐ SO SÁNH: G.ineq nằm trong js/generators-challenge.js, giải bằng cách thử mọi số.)

  // ================= 2. TÌM SỐ, ĐIỀN DẤU =================
  // Sinh dãy phép tính trái → phải, mọi bước không nhớ, kết quả trung gian trong [0, max]
  function chain(n, max, tens = false) {
    return retry(() => {
      const k = tens ? 10 : 1;
      const nums = [R(0, Math.floor(max / k)) * k];
      const ops = [];
      let cur = nums[0];
      for (let i = 1; i < n; i++) {
        const plus = Math.random() < 0.5;
        const b = R(plus ? 0 : 1, Math.floor(max / k)) * k;
        if (plus ? !nc(cur, b) || cur + b > max : !nb(cur, b)) return null;
        cur = plus ? cur + b : cur - b;
        nums.push(b);
        ops.push(plus ? '+' : '-');
      }
      return { nums, ops, result: cur };
    });
  }
  const chainText = (nums, ops, blank = -1) => nums.map((x, i) => (i ? ` ${ops[i - 1]} ` : '') + (i === blank ? '?' : x)).join('');

  G.missing = (level) => {
    const max = level === 1 ? 10 : pick([20, 100]);
    const tens = max === 100 && Math.random() < 0.5;
    const v = R(1, 6);
    if (v === 1 || (level === 1 && v === 2)) {
      // Một số chưa biết trong phép tính hai số
      const { nums, ops, result } = chain(2, max, tens);
      const blank = R(0, 1);
      return arith('Điền số thích hợp vào ô trống:', nums[blank], { visual: expr(`${chainText(nums, ops, blank)} = ${result}`), options: near(nums[blank], [result]), inputChance: 0.5 });
    }
    if (v === 2) {
      // Ba số, một số chưa biết
      const { nums, ops, result } = chain(3, max, tens);
      const blank = R(0, 2);
      return arith('Điền số thích hợp vào ô trống:', nums[blank], { visual: expr(`${chainText(nums, ops, blank)} = ${result}`), options: near(nums[blank], [result]), inputChance: 0.5 });
    }
    if (v === 3) {
      // Điền một dấu
      return retry(() => {
        const { nums, ops, result } = chain(2, max, tens);
        if (nums[1] === 0) return null;
        return choice('Điền dấu <b>+</b> hoặc <b>-</b> vào ô trống:', ops[0], ['+', '-'], expr(`${nums[0]} ? ${nums[1]} = ${result}`));
      });
    }
    if (v === 4) {
      // Điền hai dấu (chỉ có một cách đúng)
      return retry(() => {
        const { nums, ops, result } = chain(3, max, tens);
        const combos = [['+', '+'], ['+', '-'], ['-', '+'], ['-', '-']];
        const ok = combos.filter(([o1, o2]) => {
          let x = o1 === '+' ? nums[0] + nums[1] : nums[0] - nums[1];
          x = o2 === '+' ? x + nums[2] : x - nums[2];
          return x === result;
        });
        if (ok.length !== 1) return null;
        const lbl = (c) => `${c[0]} và ${c[1]}`;
        return choice('Điền dấu <b>+</b> hoặc <b>-</b> vào các ô trống (theo thứ tự):', lbl(ops), combos.map(lbl), expr(`${nums[0]} ? ${nums[1]} ? ${nums[2]} = ${result}`));
      });
    }
    if (v === 5) {
      // Hai vế cân bằng: a + b = c + ?  |  a + b = ? - c  |  a - b = c - ?
      return retry(() => {
        const [lt, lv] = side(max, tens);
        const f = R(1, 3);
        if (f === 1) {
          const c = R(0, lv);
          const ans = lv - c;
          if (!nc(c, ans)) return null;
          return arith('Điền số thích hợp vào ô trống:', ans, { visual: expr(`${lt} = ${c} + ?`), options: near(ans, [lv]) });
        }
        if (f === 2) {
          const c = R(1, max - lv);
          const ans = lv + c;
          if (ans > max || !nc(lv, c)) return null;
          return arith('Điền số thích hợp vào ô trống:', ans, { visual: expr(`${lt} = ? - ${c}`), options: near(ans, [lv]) });
        }
        const c = R(lv, max);
        const ans = c - lv;
        if (!nb(c, lv) || !nb(c, ans)) return null;
        return arith('Điền số thích hợp vào ô trống:', ans, { visual: expr(`${lt} = ${c} - ?`), options: near(ans, [lv]) });
      });
    }
    // v === 6: các ô trống cùng một số
    const k = level === 1 ? 2 : pick([2, 3]);
    // Chọn số để phép cộng các số giống nhau vẫn không nhớ
    const x = level === 1 ? R(1, 5) : Math.random() < 0.5 ? R(1, k === 2 ? 5 : 3) : R(1, k === 2 ? 4 : 3) * 10;
    return arith(`Các ô trống điền <b>cùng một số</b>. Số đó là:`, x, { visual: expr(`${Array(k).fill('?').join(' + ')} = ${x * k}`), options: near(x, [x * k]), inputChance: 0.4 });
  };

  // ================= 3. TÍNH NHẨM NHIỀU SỐ =================
  G.chain3 = (level) => {
    const v = level === 1 ? 1 : R(1, 4);
    let c;
    if (v === 1) c = chain(3, 10);
    else if (v === 2) c = chain(4, 10);
    else if (v === 3) c = chain(3, 20);
    else c = chain(3, 100, Math.random() < 0.5);
    const text = chainText(c.nums, c.ops);
    return arith('Tính:', c.result, { visual: expr(`${text} = ?`), options: near(c.result) });
  };

  // ================= 4. QUY LUẬT DÃY SỐ =================
  const PATTERN_EMOJIS = ['🍎', '🍌', '⭐', '🌸', '🐟', '🎈', '🍓', '🔵', '🔺', '🟩'];

  G.pattern = (level) => {
    const v = R(1, level === 1 ? 2 : 5);
    if (v === 1) {
      // Dãy cách đều
      return retry(() => {
        const d = pick(level === 1 ? [1, 2, 5, 10] : [2, 3, 4, 5, 10]);
        const down = level === 2 && Math.random() < 0.4;
        const len = R(5, 6);
        const span = d * (len - 1);
        const start = down ? R(span, Math.min(100, span + 40)) : R(0, Math.max(0, Math.min(100 - span, 40)));
        const terms = Array.from({ length: len }, (_, i) => (down ? start - i * d : start + i * d));
        if (terms.some((t) => t < 0 || t > 100)) return null;
        const blank = level === 1 && Math.random() < 0.6 ? len - 1 : R(1, len - 1);
        const ans = terms[blank];
        const text = terms.map((t, i) => (i === blank ? '?' : t)).join(',  ');
        return arith('Điền số còn thiếu vào dãy số:', ans, { visual: expr(text), options: choiceFrom(ans, [ans + 1, ans - 1, ans + d, ans - d], 4, () => R(0, 100)) });
      });
    }
    if (v === 2) {
      // Hình lặp lại
      const units = level === 1 ? ['AB', 'ABC', 'AAB'] : ['ABC', 'AAB', 'ABB', 'ABCD', 'AABB'];
      const u = pick(units);
      const em = shuffle(PATTERN_EMOJIS).slice(0, 5);
      const letters = [...new Set(u)];
      const map = Object.fromEntries(letters.map((l, i) => [l, em[i]]));
      const len = R(Math.max(6, u.length * 2), u.length * 2 + 3);
      const seq = Array.from({ length: len + 1 }, (_, i) => map[u[i % u.length]]);
      const ans = seq[len];
      const opts = shuffle([...new Set([...letters.map((l) => map[l]), em[letters.length]])]).slice(0, 4);
      if (!opts.includes(ans)) opts[0] = ans;
      return choice('Hình tiếp theo là hình nào?', ans, shuffle(opts),
        `<div class="pattern-row">${seq.slice(0, len).map((e) => `<span>${e}</span>`).join('')}<span class="blank">?</span></div>`);
    }
    if (v === 3) {
      // Khoảng cách tăng dần: +1, +2, +3, ...
      const s = R(0, 10), d0 = R(1, 2);
      const terms = [s];
      for (let i = 0; i < 5; i++) terms.push(terms[i] + d0 + i);
      return arith('Tìm số tiếp theo của dãy số:', terms[5], { visual: expr(`${terms.slice(0, 5).join(',  ')},  ?`), options: near(terms[5], [terms[4] + d0 + 3, terms[4] + 1]) });
    }
    if (v === 4) {
      // Số thứ k của dãy d, 2d, 3d...
      const d = pick([2, 5, 10]), k = R(6, 10);
      return arith(`Dãy số: ${d}, ${2 * d}, ${3 * d}, ${4 * d}, ... Số thứ <b>${k}</b> của dãy là:`, d * k, { options: choiceFrom(d * k, [d * (k - 1), d * (k + 1), d * k + 1, k], 4) });
    }
    // v === 5: dãy có bao nhiêu số
    const d = pick([1, 2, 5, 10]);
    const a = d === 1 ? R(10, 60) : R(0, 4) * d;
    const n = R(6, 12);
    const b = a + d * (n - 1);
    if (b > 100) return G.pattern(level);
    return arith(`Dãy số <b>${a}, ${a + d}, ${a + 2 * d}, ..., ${b}</b> có tất cả bao nhiêu số?`, n, { options: choiceFrom(n, [n - 1, n + 1, (b - a) / d + 2], 4, () => R(3, 15)) });
  };

  // ================= 5. THỬ THÁCH VỀ SỐ =================
  const UNITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
  function readVN(n) {
    if (n < 10) return UNITS[n];
    if (n === 100) return 'một trăm';
    const t = Math.floor(n / 10), u = n % 10;
    const s = t === 1 ? 'mười' : `${UNITS[t]} mươi`;
    if (u === 0) return s;
    if (u === 1) return s + (t === 1 ? ' một' : ' mốt');
    if (u === 4) return s + (t === 1 ? ' bốn' : ' tư');
    if (u === 5) return s + ' lăm';
    return `${s} ${UNITS[u]}`;
  }
  App.gen.readVN = readVN;

  G.digits = (level) => {
    const v = R(1, level === 1 ? 5 : 9);
    if (v === 1) {
      const facts = [
        ['Số lớn nhất có một chữ số là:', 9], ['Số bé nhất có hai chữ số là:', 10], ['Số lớn nhất có hai chữ số là:', 99],
        ['Số bé nhất có hai chữ số giống nhau là:', 11], ['Số lớn nhất có hai chữ số khác nhau là:', 98],
        ['Số tròn chục lớn nhất có hai chữ số là:', 90], ['Số tròn chục bé nhất là:', 10],
        ['Có bao nhiêu số có một chữ số?', 10], ['Có bao nhiêu số tròn chục có hai chữ số?', 9],
        ['Có bao nhiêu số có hai chữ số giống nhau?', 9], ['Số liền sau số lớn nhất có hai chữ số là:', 100],
        ['Số liền trước số bé nhất có hai chữ số là:', 9],
      ];
      const [p, ans] = pick(facts);
      return choice(p, ans, choiceFrom(ans, [ans + 1, ans - 1, 9, 10, 99, 90, 100, 11], 4));
    }
    if (v === 2) {
      // Số tròn chục gần một số
      const n = retry(() => { const x = R(11, 89); return x % 10 ? x : null; });
      const below = Math.random() < 0.5;
      const ans = below ? Math.floor(n / 10) * 10 : Math.ceil(n / 10) * 10;
      return choice(`Số tròn chục <b>${below ? 'lớn nhất bé hơn' : 'bé nhất lớn hơn'} ${n}</b> là:`, ans,
        choiceFrom(ans, [below ? ans + 10 : ans - 10, n - 1, n + 1, below ? ans - 10 : ans + 10], 4));
    }
    if (v === 3) {
      // Đọc / viết số
      const n = R(11, 99);
      if (Math.random() < 0.5) {
        const t = Math.floor(n / 10), u = n % 10;
        const wrong = [readVN(n + 1), u ? readVN(u * 10 + t) : readVN(n - 1)];
        if (u === 5) wrong.push(readVN(n).replace('lăm', 'năm'));
        if (u === 1 && t > 1) wrong.push(readVN(n).replace('mốt', 'một'));
        if (u === 4 && t > 1) wrong.push(readVN(n - 1));
        return choice(`Số <b>${n}</b> đọc là:`, readVN(n), choiceFrom(readVN(n), wrong, 3));
      }
      return arith(`Số <b>“${readVN(n)}”</b> viết là:`, n, { options: choiceFrom(n, [n % 10 ? (n % 10) * 10 + Math.floor(n / 10) : n + 1, n + 10, n - 1], 4, () => R(10, 99)), inputChance: 0.5 });
    }
    if (v === 4) {
      // Lập số từ ba chữ số
      const digits = retry(() => {
        const ds = new Set();
        while (ds.size < 3) ds.add(R(0, 9));
        const a = [...ds];
        return a.filter((x) => x > 0).length >= 2 ? a : null;
      });
      const largest = Math.random() < 0.5;
      const sorted = digits.slice().sort((a, b) => b - a);
      let ans;
      if (largest) ans = sorted[0] * 10 + sorted[1];
      else {
        const asc = digits.slice().sort((a, b) => a - b);
        const t = asc.find((x) => x > 0);
        const u = asc.find((x) => x !== t);
        ans = t * 10 + u;
      }
      const all = [];
      for (const x of digits) for (const y of digits) if (x !== y && x > 0) all.push(x * 10 + y);
      return choice(`Từ ba chữ số <b>${digits.join(', ')}</b>, lập số có hai chữ số khác nhau <b>${largest ? 'lớn nhất' : 'bé nhất'}</b>:`, ans,
        choiceFrom(ans, shuffle(all), 4));
    }
    if (v === 5) {
      // Đếm số trong khoảng
      const a = R(5, 80), b = R(a + 3, Math.min(a + 15, 100));
      return arith(`Từ <b>${a}</b> đến <b>${b}</b> có bao nhiêu số? (kể cả ${a} và ${b})`, b - a + 1, { options: choiceFrom(b - a + 1, [b - a, b - a - 1, b - a + 2], 4), inputChance: 0.3 });
    }
    if (v === 6) {
      // Đếm số có hai chữ số theo điều kiện
      const t = R(1, 9), u = R(0, 9);
      return Math.random() < 0.5
        ? arith(`Có bao nhiêu số có hai chữ số mà chữ số hàng chục là <b>${t}</b>?`, 10, { options: ['8', '9', '10', '11'] })
        : arith(`Có bao nhiêu số có hai chữ số mà chữ số hàng đơn vị là <b>${u}</b>?`, 9, { options: ['8', '9', '10', '11'] });
    }
    if (v === 7) {
      // Tổng hai chữ số
      const s = R(2, 9);
      const largest = Math.random() < 0.5;
      const ans = largest ? s * 10 : 10 + (s - 1);
      return choice(`Số <b>${largest ? 'lớn nhất' : 'bé nhất'}</b> có hai chữ số mà tổng hai chữ số bằng <b>${s}</b> là:`, ans,
        choiceFrom(ans, [largest ? (s - 1) * 10 + 1 : 20 + (s - 2), s * 11 > 99 ? 99 : s, (s - 1) * 10 + 1, 10 + s], 4, () => R(10, 99)));
    }
    if (v === 8) {
      // Đếm số tròn chục trong khoảng
      const a = R(0, 60), b = R(a + 15, 100);
      let cnt = 0;
      for (let x = a + 1; x < b; x++) if (x % 10 === 0 && x > 0) cnt++;
      return arith(`Có bao nhiêu số tròn chục <b>lớn hơn ${a}</b> và <b>bé hơn ${b}</b>?`, cnt, { options: near(cnt), inputChance: 0.3 });
    }
    // v === 9: sắp xếp
    const nums = new Set();
    while (nums.size < 4) nums.add(R(10, 99));
    const arr = [...nums];
    const asc = Math.random() < 0.5;
    const correct = arr.slice().sort((a, b) => (asc ? a - b : b - a));
    const opts = new Set([correct.join(', ')]);
    while (opts.size < 3) opts.add(shuffle(arr).join(', '));
    return choice(`Sắp xếp các số <b>${arr.join(', ')}</b> theo thứ tự từ <b>${asc ? 'bé đến lớn' : 'lớn đến bé'}</b>:`, correct.join(', '), shuffle([...opts]));
  };

  // ================= 6. ĐẾM HÌNH =================
  const svgWrap = (w, h, body) => `<svg class="figure" viewBox="0 0 ${w} ${h}" width="${w * 1.4}" style="max-width:100%">${body}</svg>`;
  const ST = 'stroke="#1e3a8a" stroke-width="3" fill="none" stroke-linecap="round"';

  function fanSVG(k, cut) {
    const A = [110, 12], y = 150, x0 = 12, x1 = 208;
    let s = `<polygon points="${A} ${x0},${y} ${x1},${y}" ${ST} fill="#fff9c4"/>`;
    for (let i = 1; i <= k; i++) s += `<line x1="${A[0]}" y1="${A[1]}" x2="${x0 + ((x1 - x0) * i) / (k + 1)}" y2="${y}" ${ST}/>`;
    if (cut) {
      const cy = 90, t = (cy - A[1]) / (y - A[1]);
      s += `<line x1="${A[0] + (x0 - A[0]) * t}" y1="${cy}" x2="${A[0] + (x1 - A[0]) * t}" y2="${cy}" ${ST}/>`;
    }
    return svgWrap(220, 162, s);
  }
  function segmentsSVG(n) {
    const xs = [20];
    for (let i = 1; i < n; i++) xs.push(xs[i - 1] + R(30, 60));
    const scale = 260 / xs[n - 1];
    let s = `<line x1="20" y1="40" x2="${xs[n - 1] * scale}" y2="40" ${ST}/>`;
    xs.forEach((x, i) => {
      const px = i === 0 ? 20 : x * scale;
      s += `<circle cx="${px}" cy="40" r="5" fill="#e53935"/><text x="${px}" y="70" text-anchor="middle" font-size="18" font-weight="700" fill="#333">${'ABCDEFG'[i]}</text>`;
    });
    return svgWrap(290, 80, s);
  }
  function stripSVG(k) {
    let s = `<rect x="10" y="10" width="260" height="60" ${ST} fill="#e1f5fe"/>`;
    const cuts = [];
    for (let i = 1; i < k; i++) cuts.push(10 + (260 * i) / k + R(-12, 12));
    cuts.forEach((x) => (s += `<line x1="${x}" y1="10" x2="${x}" y2="70" ${ST}/>`));
    return svgWrap(280, 80, s);
  }
  function grid2SVG() {
    return svgWrap(140, 140, `<rect x="10" y="10" width="120" height="120" ${ST} fill="#f3e5f5"/><line x1="70" y1="10" x2="70" y2="130" ${ST}/><line x1="10" y1="70" x2="130" y2="70" ${ST}/>`);
  }
  function rectDiagSVG(both) {
    let s = `<rect x="10" y="10" width="200" height="110" ${ST} fill="#e8f5e9"/><line x1="10" y1="10" x2="210" y2="120" ${ST}/>`;
    if (both) s += `<line x1="210" y1="10" x2="10" y2="120" ${ST}/>`;
    return svgWrap(220, 130, s);
  }

  G.countShapes = (level) => {
    const v = R(1, level === 1 ? 3 : 6);
    let svg, ans, what;
    if (v === 1) {
      const k = level === 1 ? R(1, 2) : R(2, 3);
      svg = fanSVG(k, false); ans = ((k + 1) * (k + 2)) / 2; what = 'hình tam giác';
    } else if (v === 2) {
      const n = level === 1 ? R(3, 4) : R(4, 5);
      svg = segmentsSVG(n); ans = (n * (n - 1)) / 2; what = 'đoạn thẳng';
    } else if (v === 3) {
      const k = level === 1 ? R(2, 3) : R(3, 4);
      svg = stripSVG(k); ans = (k * (k + 1)) / 2; what = 'hình chữ nhật';
    } else if (v === 4) {
      svg = grid2SVG(); ans = 5; what = 'hình vuông';
    } else if (v === 5) {
      const both = Math.random() < 0.6;
      svg = rectDiagSVG(both); ans = both ? 8 : 2; what = 'hình tam giác';
    } else {
      const k = R(1, 2);
      svg = fanSVG(k, true); ans = (k + 1) * (k + 2); what = 'hình tam giác';
    }
    return arith(`Hình bên có bao nhiêu <b>${what}</b>?`, ans, { visual: `<div class="figure-wrap">${svg}</div>`, options: choiceFrom(ans, [ans + 1, ans - 1, ans + 2, ans + 3, ans * 2].filter((x) => x > 0), 4), inputChance: 0.2 });
  };

  // ================= 7. TOÁN ĐỐ =================
  G.wordAdv = (level) => {
    const [n1, n2] = twoNames();
    const max = level === 1 ? 10 : pick([20, 100]);
    const obj = pick(['viên bi', 'quyển vở', 'cái kẹo', 'bông hoa', 'quả bóng', 'cái bút']);
    // Hai số a, b để a + b không nhớ trong phạm vi max
    const pairAdd = () => retry(() => { const a = R(1, max - 1), b = R(1, max - a); return nc(a, b) ? [a, b] : null; });
    const pairSub = () => retry(() => { const a = R(2, max), b = R(1, a - 1); return nb(a, b) ? [a, b] : null; });

    const basic = [
      () => { const [a, b] = pairAdd(); return [`${n1} có ${a} ${obj}, mẹ cho ${n1} thêm ${b} ${obj}. Hỏi ${n1} có tất cả bao nhiêu ${obj}?`, a + b, obj]; },
      () => { const [a, b] = pairSub(); return [`${n1} có ${a} ${obj}, ${n1} cho ${n2} ${b} ${obj}. Hỏi ${n1} còn lại bao nhiêu ${obj}?`, a - b, obj]; },
      () => { const [a, b] = pairAdd(); return [`Trong vườn có ${a} cây cam và ${b} cây bưởi. Hỏi trong vườn có tất cả bao nhiêu cây?`, a + b, 'cây']; },
      () => { const [c, a] = pairSub(); return [`Tổ em có ${c} bạn, trong đó có ${a} bạn nữ. Hỏi tổ em có bao nhiêu bạn nam?`, c - a, 'bạn']; },
      () => { const [a, b] = pairAdd(); return [`${n1} có ${a} ${obj}. ${n2} có nhiều hơn ${n1} ${b} ${obj}. Hỏi ${n2} có bao nhiêu ${obj}?`, a + b, obj]; },
      () => { const [a, b] = pairSub(); return [`${n1} có ${a} ${obj}. ${n2} có ít hơn ${n1} ${b} ${obj}. Hỏi ${n2} có bao nhiêu ${obj}?`, a - b, obj]; },
      () => { const [a, b] = pairSub(); return [`${n1} có ${a} ${obj}, ${n2} có ${b} ${obj}. Hỏi ${n1} có nhiều hơn ${n2} bao nhiêu ${obj}?`, a - b, obj]; },
      () => { const [a, c] = pairSub(); return [`${n1} có ${c} ${obj}. Hỏi ${n1} cần thêm bao nhiêu ${obj} nữa để có ${a} ${obj}?`, a - c, obj]; },
      () => { const [c, a] = pairSub(); return [`Hai bạn ${n1} và ${n2} có tất cả ${c} ${obj}, ${n1} có ${a} ${obj}. Hỏi ${n2} có bao nhiêu ${obj}?`, c - a, obj]; },
      () => { const [a, b] = pairSub(); return [`Một sợi dây dài ${a} cm, cắt đi ${b} cm. Hỏi sợi dây còn lại dài bao nhiêu xăng-ti-mét?`, a - b, 'cm']; },
      () => { const a = R(5, 9), b = R(1, 9 - (a % 10) > 0 ? Math.min(9, 9 - (a % 10)) : 1); return [`Năm nay em ${a} tuổi, anh hơn em ${b} tuổi. Hỏi năm nay anh bao nhiêu tuổi?`, a + b, 'tuổi']; },
      () => { const a = R(5, 8), b = R(1, 9 - a); return [`Năm nay ${n1} ${a} tuổi. Hỏi ${b} năm nữa ${n1} bao nhiêu tuổi?`, a + b, 'tuổi']; },
      () => { const a = R(6, 9), b = R(1, a - 2); return [`Năm nay ${n1} ${a} tuổi. Hỏi ${b} năm trước ${n1} bao nhiêu tuổi?`, a - b, 'tuổi']; },
    ];
    const hard = [
      // Xếp hàng
      () => { const x = R(2, 9), y = R(2, 9); return [`Các bạn xếp thành một hàng dọc. ${n1} đứng thứ ${x} tính từ trên xuống và đứng thứ ${y} tính từ dưới lên. Hỏi hàng có bao nhiêu bạn?`, x + y - 1, 'bạn']; },
      () => { const a = R(8, 19), x = R(2, a - 2); return [`Hàng có ${a} bạn. ${n1} đứng thứ ${x} tính từ đầu hàng. Hỏi sau ${n1} có bao nhiêu bạn?`, a - x, 'bạn']; },
      () => { const a = R(8, 19), x = R(2, a - 2); return [`Hàng có ${a} bạn. ${n1} đứng thứ ${x} tính từ đầu hàng. Hỏi ${n1} đứng thứ mấy tính từ cuối hàng?`, a - x + 1, '']; },
      // Cưa, trồng cây
      () => { const k = R(2, 9); return [`Cưa một khúc gỗ thành ${k} đoạn. Hỏi phải cưa mấy lần?`, k - 1, 'lần']; },
      () => { const k = R(3, 10); return [`Một hàng có ${k} cây. Giữa hai cây cạnh nhau trồng một khóm hoa. Hỏi có bao nhiêu khóm hoa?`, k - 1, 'khóm']; },
      // Đếm chân
      () => { const g = R(1, 3), c = R(1, 2); return [`Nhà ${n1} có ${g} con gà và ${c} con chó. Hỏi có tất cả bao nhiêu cái chân? (gà có 2 chân, chó có 4 chân)`, g * 2 + c * 4, 'cái chân']; },
      // Tuần lễ
      () => { const d = R(1, 6); return [`Bố đi công tác 1 tuần lễ và ${d} ngày. Hỏi bố đi công tác tất cả bao nhiêu ngày?`, 7 + d, 'ngày']; },
      // Tìm số
      () => retry(() => { const x = R(1, 15), a = R(1, 9), b = R(1, 9); const r = x + a - b; return r >= 0 && nc(x, a) && nb(x + a, b) ? [`Tìm một số, biết rằng lấy số đó cộng với ${a} rồi trừ đi ${b} thì được ${r}.`, x, ''] : null; }),
      () => retry(() => { const b = R(1, 9), r = R(1, 10); const x = r + b; return nc(r, b) ? [`Tìm một số, biết rằng lấy số đó trừ đi ${b} thì được ${r}.`, x, ''] : null; }),
      // Số đặc biệt
      () => { const b = R(1, 9); return [`${n1} có số ${obj} bằng số lớn nhất có một chữ số. Mẹ cho ${n1} thêm ${b} ${obj}. Hỏi ${n1} có bao nhiêu ${obj}?`, 9 + b, obj]; },
      () => { const b = R(1, 9); return [`${n1} có số ${obj} bằng số bé nhất có hai chữ số. ${n1} cho bạn ${b} ${obj}. Hỏi ${n1} còn bao nhiêu ${obj}?`, 10 - b, obj]; },
      // Ba bước
      () => retry(() => { const a = R(5, 15), b = R(1, 5), c = R(1, 9); return nc(a, b) && nb(a + b, c) ? [`Đoàn tàu có ${a} toa. Người ta nối thêm ${b} toa, rồi tháo bớt ${c} toa. Hỏi đoàn tàu còn bao nhiêu toa?`, a + b - c, 'toa'] : null; }),
      () => retry(() => { const a = R(3, 9), b = R(1, 9), c = R(1, 9); return nc(a, b) && nc(a + b, c) ? [`Trên xe buýt có ${a} người. Đến bến thứ nhất có ${b} người lên, đến bến thứ hai có ${c} người lên. Hỏi trên xe có bao nhiêu người?`, a + b + c, 'người'] : null; }),
      // Bài toán "bẫy": chỉ hỏi một phần
      () => { const a = R(5, 9), b = R(2, 5), c = R(1, a - 1); return [`Trên bờ có ${a} con vịt, dưới ao có ${b} con vịt. Có ${c} con vịt trên bờ nhảy xuống ao. Hỏi dưới ao bây giờ có bao nhiêu con vịt?`, b + c, 'con vịt']; },
    ];
    const list = level === 1 ? basic : Math.random() < 0.6 ? hard : basic;
    const [text, ans, unit] = pick(list)();
    const q = arith(text, ans, { unit, inputChance: 0.5, options: near(ans) });
    q.long = true;
    return q;
  };

  // ================= Mở rộng chủ đề Giờ và ngày lớp 1 =================
  const baseTime1 = G.time1;
  G.time1 = (level) => {
    const v = R(1, level === 1 ? 4 : 7);
    if (v <= 2) return baseTime1(level);
    if (v === 3) {
      const h = R(1, 12);
      return choice(`Kim ngắn chỉ số <b>${h}</b>, kim dài chỉ số <b>12</b>. Đồng hồ chỉ mấy giờ?`, `${h} giờ`,
        choiceFrom(`${h} giờ`, ['12 giờ', `${(h % 12) + 1} giờ`, `${((h + 10) % 12) + 1} giờ`], 4));
    }
    if (v === 4) {
      const d = R(0, 6), k = R(2, 5);
      const ans = DAYS[(d + k) % 7];
      return choice(`Hôm nay là <b>${DAYS[d]}</b>. Hỏi ${k} ngày nữa là thứ mấy?`, ans, choiceFrom(ans, [DAYS[(d + k + 1) % 7], DAYS[(d + k + 6) % 7], DAYS[d]], 4));
    }
    if (v === 5) {
      const h = R(6, 10), k = R(1, 3);
      return choice(`Bây giờ là <b>${h} giờ</b>. Hỏi ${k} giờ nữa là mấy giờ?`, `${h + k} giờ`, choiceFrom(`${h + k} giờ`, [`${h + k + 1} giờ`, `${h + k - 1} giờ`, `${h} giờ`], 4),
        `<div class="clock-wrap">${clockSVG(h, 0)}</div>`);
    }
    if (v === 6) {
      const d = R(0, 6), date = R(1, 20);
      return arith(`Hôm nay là <b>${DAYS[d]}</b> ngày <b>${date}</b>. Hỏi ${DAYS[d].toLowerCase()} tuần sau là ngày bao nhiêu?`, date + 7, { options: choiceFrom(date + 7, [date + 1, date + 6, date + 8], 4) });
    }
    const d = R(0, 6), date = R(10, 25);
    return arith(`Hôm nay là <b>${DAYS[d]}</b> ngày <b>${date}</b>. Hỏi ${DAYS[d].toLowerCase()} tuần trước là ngày bao nhiêu?`, date - 7, { options: choiceFrom(date - 7, [date - 1, date - 6, date - 8], 4) });
  };

  // Dùng lại trong js/generators-challenge.js
  App.gen.adv = { nc, nb, retry, near, twoNames, side, chain, chainText, svgWrap, ST, fanSVG, segmentsSVG, stripSVG, sign, SIGNS };
})();
