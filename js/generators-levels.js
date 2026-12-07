// Thêm nhiều dạng bài mới và MỨC 3 "Thử thách" cho các chủ đề cơ bản lớp 1 và lớp 2.
// Mỗi chủ đề có một bảng dạng bài; mỗi dạng ghi rõ dùng được ở mức nào (1, 2, 3).
// Lớp 1: cộng trừ KHÔNG nhớ. Lớp 2: cộng trừ CÓ nhớ trong phạm vi 100, bảng nhân chia 2 và 5.
(function () {
  const { R, pick, shuffle, fmt } = App.util;
  const { expr, choiceFrom, arith, choice, emojiGroup, clockSVG, OBJECTS, DAYS, NAMES } = App.gen.helpers;
  const { nc, nb, retry, near, twoNames, side, chain, chainText, sign, SIGNS } = App.gen.adv;
  const { shapeSVG } = App.gen;
  const G = App.gen.G;

  // Chọn ngẫu nhiên một dạng bài dùng được ở mức này. table = [[các mức], hàm, trọng số?]
  function variant(level, table) {
    const ok = [];
    for (const [lv, f, w = 1] of table) if (lv.includes(level)) for (let i = 0; i < w; i++) ok.push(f);
    return pick(ok)(level);
  }
  const long = (q) => ((q.long = true), q);
  const CMP = 'Chọn dấu thích hợp (&gt;, &lt;, =):';

  // Thanh chục (10 ô) và ô đơn vị
  function blocksSVG(t, u) {
    const c = 14, bw = 18, gap = 8;
    let x = 6, s = '';
    for (let i = 0; i < t; i++) {
      s += `<rect x="${x}" y="6" width="${bw}" height="${c * 10}" rx="2" fill="#42a5f5" stroke="#0d47a1" stroke-width="2"/>`;
      for (let k = 1; k < 10; k++) s += `<line x1="${x}" y1="${6 + k * c}" x2="${x + bw}" y2="${6 + k * c}" stroke="#0d47a1" stroke-width="1"/>`;
      x += bw + gap;
    }
    if (u) x += 8;
    for (let k = 0; k < u; k++) {
      const col = Math.floor(k / 5), row = k % 5;
      s += `<rect x="${x + col * (c + 6)}" y="${6 + c * 10 - (row + 1) * (c + 6) + 6}" width="${c}" height="${c}" rx="2" fill="#ffca28" stroke="#e65100" stroke-width="2"/>`;
    }
    const w = x + (u ? Math.ceil(u / 5) * (c + 6) : 0) + 4;
    return `<div class="figure-wrap"><svg class="figure" viewBox="0 0 ${w} ${c * 10 + 12}" width="${Math.round(w * 1.5)}" style="max-width:100%">${s}</svg></div>`;
  }

  // Dãy phép tính hai chữ số không nhớ, tính theo từng hàng
  function dchain(n) {
    return retry(() => {
      let cur = R(10, 99);
      const nums = [cur], ops = [];
      for (let i = 1; i < n; i++) {
        const plus = Math.random() < 0.5;
        const ct = Math.floor(cur / 10), cu = cur % 10;
        const mt = plus ? 9 - ct : ct, mu = plus ? 9 - cu : cu;
        if (mt < 1) return null;
        const b = R(1, mt) * 10 + R(0, mu);
        cur = plus ? cur + b : cur - b;
        nums.push(b);
        ops.push(plus ? '+' : '-');
      }
      return { nums, ops, result: cur };
    });
  }
  // a + b không nhớ, cả hai có hai chữ số
  function pairNC() {
    const t1 = R(1, 8), t2 = R(1, 9 - t1), u1 = R(0, 9), u2 = R(0, 9 - u1);
    return [t1 * 10 + u1, t2 * 10 + u2];
  }
  // a + b có nhớ (hàng đơn vị), tổng ≤ 100
  function pairCarry() {
    return retry(() => {
      const a = R(11, 89), b = R(11, 89);
      return (a % 10) + (b % 10) >= 10 && a + b <= 100 ? [a, b] : null;
    });
  }

  // ======================= LỚP 1 =======================

  // ---------- Đếm số ----------
  const baseCount = G.count;
  function countSeq(level) {
    const step = level === 1 ? pick([1, 1, -1]) : level === 2 ? pick([1, 2, 10, -1]) : pick([2, 5, 10, -2, -5, -10]);
    const max = level === 1 ? 10 : level === 2 && Math.abs(step) < 10 ? 20 : 100;
    const n = 5, span = Math.abs(step) * (n - 1);
    let start = level === 2 && step === 10 ? R(0, (max - span) / 10) * 10 : R(0, max - span);
    if (step < 0) start += span;
    const seq = Array.from({ length: n }, (_, i) => start + i * step);
    const blank = R(1, n - 1);
    const text = seq.map((x, i) => (i === blank ? '?' : x)).join(', ');
    const how = step > 0 ? (step === 1 ? 'đếm thêm 1' : `đếm thêm ${step}`) : step === -1 ? 'đếm lùi 1' : `đếm lùi ${-step}`;
    return arith(`Điền số còn thiếu (${how}):`, seq[blank], { visual: expr(text), options: choiceFrom(seq[blank], [seq[blank] + 1, seq[blank] - 1, seq[blank] + step * 2, seq[blank] - 2 * step], 4) });
  }
  function moreGroup(level) {
    const max = level === 1 ? 8 : 15;
    const a = R(2, max);
    let b = R(2, max);
    if (Math.random() < 0.2) b = a;
    const [[e1, n1], [e2, n2]] = shuffle(OBJECTS).slice(0, 2);
    const more = Math.random() < 0.5;
    const ans = a === b ? 'Bằng nhau' : (a > b) === more ? `Số ${n1}` : `Số ${n2}`;
    return choice(`Số ${n1} hay số ${n2} <b>${more ? 'nhiều hơn' : 'ít hơn'}</b>?`, ans, [`Số ${n1}`, `Số ${n2}`, 'Bằng nhau'],
      `<div class="group-rows">${emojiGroup(a, e1)}${emojiGroup(b, e2)}</div>`);
  }
  function countBlocks(level) {
    const t = R(1, level === 2 ? 5 : 9), u = R(level === 3 ? 1 : 0, 9), n = t * 10 + u;
    return arith('Có tất cả bao nhiêu ô vuông?<br><small class="hint-line">Mỗi thanh xanh có 10 ô.</small>', n, {
      visual: blocksSVG(t, u), options: choiceFrom(n, [u * 10 + t, t + u, n + 1, n - 1, n + 10, n - 10], 4), inputChance: 0.4,
    });
  }
  function countTwo() {
    const [[e1, n1], [e2, n2]] = shuffle(OBJECTS).slice(0, 2);
    const a = R(4, 12);
    let b = R(4, 12);
    while (b === a) b = R(4, 12);
    const list = shuffle([...Array(a).fill(e1), ...Array(b).fill(e2)]);
    const visual = `<div class="emoji-group">${list.map((x) => `<span>${x}</span>`).join('')}</div>`;
    const ask = R(1, 3);
    if (ask === 1) return arith(`Có tất cả bao nhiêu ${n1} và ${n2}?`, a + b, { visual, max: 30 });
    if (ask === 2) return arith(`Có bao nhiêu ${n2}?`, b, { visual, max: 20 });
    const [big, small] = a > b ? [n1, n2] : [n2, n1];
    return arith(`Số ${big} nhiều hơn số ${small} mấy?`, Math.abs(a - b), { visual, max: 12 });
  }
  function countRange() {
    const v = R(1, 3);
    if (v === 1) {
      const a = R(10, 80), b = a + R(4, 19);
      const ans = b - a + 1;
      return arith(`Từ <b>${a}</b> đến <b>${b}</b> có tất cả bao nhiêu số?`, ans, { options: choiceFrom(ans, [ans - 1, ans + 1, ans - 2, ans + 2], 4) });
    }
    if (v === 2) {
      const a = R(1, 60), b = a + R(15, 39);
      const ans = Math.floor(b / 10) - Math.ceil(a / 10) + 1;
      return arith(`Từ <b>${a}</b> đến <b>${b}</b> có bao nhiêu số tròn chục?`, ans, { options: choiceFrom(ans, [ans - 1, ans + 1, ans + 2], 4) });
    }
    const a = R(10, 80), b = a + R(4, 18);
    const ans = b - a - 1;
    return arith(`Có bao nhiêu số lớn hơn <b>${a}</b> và bé hơn <b>${b}</b>?`, ans, { options: choiceFrom(ans, [ans + 1, ans + 2, ans - 1], 4) });
  }
  function countSkip() {
    const s = R(1, 9), step = pick([10, 10, 5, 2]), k = R(4, 7);
    const ans = s + step * (k - 1);
    if (ans > 100) return countSkip();
    const shown = [0, 1, 2].map((i) => s + step * i).join(', ');
    return arith(`Đếm thêm ${step}: <b>${shown}, …</b><br>Số thứ <b>${k}</b> là số nào?`, ans, { options: choiceFrom(ans, [ans + step, ans - step, ans + 1], 4) });
  }
  G.count = (level) => variant(level, [
    [[1, 2], baseCount, 3],
    [[1, 2, 3], countSeq, 2],
    [[1, 2], moreGroup],
    [[2, 3], countBlocks, 2],
    [[3], countTwo, 2],
    [[3], countRange, 2],
    [[3], countSkip],
  ]);

  // ---------- So sánh số ----------
  const baseCompare = G.compare;
  function sortNums(level) {
    let nums;
    if (level === 1) nums = shuffle(Array.from({ length: 11 }, (_, i) => i)).slice(0, 3);
    else if (level === 2) {
      const set = new Set();
      const t = R(1, 8);
      while (set.size < 4) set.add(Math.random() < 0.5 ? t * 10 + R(0, 9) : R(10, 99));
      nums = [...set];
    } else {
      const d = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
      nums = shuffle([[0, 1], [1, 0], [0, 2], [2, 0], [1, 2], [2, 1]].map(([i, j]) => d[i] * 10 + d[j])).slice(0, 5);
    }
    const up = Math.random() < 0.5;
    const ord = [...nums].sort((x, y) => (up ? x - y : y - x));
    const lbl = (a) => a.join(', ');
    const wrong = [lbl([...ord].reverse())];
    for (let i = 0; i + 1 < ord.length; i++) {
      const w = [...ord];
      [w[i], w[i + 1]] = [w[i + 1], w[i]];
      wrong.push(lbl(w));
    }
    return choice(`Sắp xếp các số <b>${lbl(shuffle(nums))}</b> theo thứ tự <b>${up ? 'từ bé đến lớn' : 'từ lớn đến bé'}</b>:`, lbl(ord), choiceFrom(lbl(ord), wrong, 4));
  }
  function compareExpr(level) {
    const max = level === 2 ? pick([10, 100]) : 99;
    const tens = level === 2 && max === 100;
    return retry(() => {
      const [lt, lv] = side(max, tens);
      let rt, rv;
      if (level === 2 && Math.random() < 0.5) {
        rv = tens ? R(0, 10) * 10 : R(0, 10);
        rt = String(rv);
      } else [rt, rv] = side(max, tens);
      if (level === 3 && Math.abs(lv - rv) > 5) return null;
      const sw = Math.random() < 0.5;
      return choice(CMP, sw ? sign(rv, lv) : sign(lv, rv), SIGNS, expr(sw ? `${rt} ? ${lt}` : `${lt} ? ${rt}`));
    });
  }
  function closeCompare() {
    const a = R(12, 98);
    const t = Math.floor(a / 10), u = a % 10;
    const b = Math.random() < 0.12 ? a : pick([u ? u * 10 + t : a + 1, a + pick([-3, -2, -1, 1, 2, 3]), (t + (Math.random() < 0.5 ? 1 : -1)) * 10 + u]);
    if (b < 0 || b > 100) return closeCompare();
    return choice(CMP, sign(a, b), SIGNS, expr(`${a} ? ${b}`));
  }
  function inRange(level) {
    const lo = level === 1 ? R(0, 6) : R(10, 90), hi = lo + R(2, level === 1 ? 3 : 5);
    const ans = R(lo + 1, hi - 1);
    return choice(`Số nào <b>lớn hơn ${lo}</b> và <b>bé hơn ${hi}</b>?`, ans,
      choiceFrom(ans, [lo, hi, hi + R(1, 4), lo - R(1, 4), hi + 10, lo - 10], 4));
  }
  function bigSmall3() {
    const d = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
    const nums = shuffle([...new Set([[0, 1], [1, 0], [0, 2], [2, 0], [1, 2], [2, 1]].map(([i, j]) => d[i] * 10 + d[j]))]).slice(0, 4);
    const big = Math.random() < 0.5;
    const ans = big ? Math.max(...nums) : Math.min(...nums);
    return choice(big ? 'Số nào <b>lớn nhất</b>?' : 'Số nào <b>bé nhất</b>?', ans, nums.map(String));
  }
  function roundNear() {
    const n = R(11, 89);
    const below = Math.random() < 0.5;
    const ans = below ? Math.ceil(n / 10) * 10 - 10 : Math.floor(n / 10) * 10 + 10;
    return arith(`Số tròn chục <b>${below ? 'lớn nhất bé hơn' : 'bé nhất lớn hơn'} ${n}</b> là:`, ans, { options: choiceFrom(ans, [ans + 10, ans - 10, n, below ? n - 1 : n + 1], 4) });
  }
  G.compare = (level) => variant(level, [
    [[1, 2], baseCompare, 3],
    [[1, 2, 3], sortNums, 2],
    [[1, 2, 3], inRange],
    [[2, 3], compareExpr, 2],
    [[3], closeCompare, 2],
    [[3], bigSmall3],
    [[3], roundNear],
  ]);

  // ---------- Cộng trừ trong 10 ----------
  const baseAdd10 = G.add10;
  function bond(level) {
    const n = R(2, level === 1 ? 7 : 10), a = R(0, n);
    const [e] = pick(OBJECTS);
    return arith(`Số <b>${n}</b> gồm <b>${a}</b> và mấy?`, n - a, { visual: (level === 1 ? emojiGroup(n, e) : '') + expr(`${n} = ${a} + ?`), max: 10 });
  }
  function chain10(level) {
    const n = level === 3 ? R(3, 4) : 3;
    const { nums, ops, result } = chain(n, 10);
    if (level === 3 && Math.random() < 0.5) {
      const blank = R(0, n - 1);
      return arith('Điền số thích hợp:', nums[blank], { visual: expr(`${chainText(nums, ops, blank)} = ${result}`), max: 10 });
    }
    return arith('Tính:', result, { visual: expr(`${chainText(nums, ops)} = ?`), max: 10 });
  }
  function word10(level) {
    const [e, name] = pick(OBJECTS);
    const [n1, n2] = twoNames();
    if (level === 3) {
      return retry(() => {
        const a = R(5, 10), b = R(1, 4), c = R(1, 4);
        if (b + c > a) return null;
        return long(arith(`Có ${a} ${name}. ${n1} lấy ${b} ${name}, ${n2} lấy ${c} ${name}. Hỏi còn lại mấy ${name}?`, a - b - c, { visual: emojiGroup(a, e), max: 10 }));
      });
    }
    if (Math.random() < 0.5) {
      const a = R(1, 7), b = R(1, 10 - a);
      return long(arith(`${n1} có ${a} ${name}, ${n2} có ${b} ${name}. Hỏi cả hai bạn có mấy ${name}?`, a + b, { max: 10 }));
    }
    const a = R(3, 10), b = R(1, a - 1);
    return long(arith(`Có ${a} ${name}, cho bạn ${b} ${name}. Hỏi còn lại mấy ${name}?`, a - b, { visual: emojiGroup(a, e, b), max: 10 }));
  }
  function bothSides10() {
    return retry(() => {
      const [rt, rv] = side(10);
      const a = R(0, 10), f = R(1, 3);
      let x, lt;
      if (f === 1) { x = rv - a; lt = `${a} + ?`; }
      else if (f === 2) { x = a - rv; lt = `${a} - ?`; }
      else { x = rv + a; lt = `? - ${a}`; }
      if (x < 0 || x > 10 || /^\d+$/.test(rt)) return null;
      return arith('Điền số thích hợp:', x, { visual: expr(`${lt} = ${rt}`), max: 10 });
    });
  }
  function compare10() {
    const [lt, lv] = side(10), [rt, rv] = side(10);
    return choice(CMP, sign(lv, rv), SIGNS, expr(`${lt} ? ${rt}`));
  }
  G.add10 = (level) => variant(level, [
    [[1, 2], baseAdd10, 3],
    [[1, 2], bond],
    [[2, 3], chain10, 2],
    [[1, 2, 3], word10],
    [[3], bothSides10, 2],
    [[3], compare10],
  ]);

  // ---------- Cộng trừ trong 100 (không nhớ) ----------
  const baseAdd100 = G.add100;
  function missing100(level) {
    const [a, b] = level === 2 && Math.random() < 0.5 ? [R(1, 8) * 10 + R(0, 9), 0] : pairNC();
    const bb = b || R(1, 9 - Math.floor(a / 10)) * 10;
    const s = a + bb;
    const f = R(1, 3);
    if (f === 1) return arith('Điền số thích hợp:', bb, { visual: expr(`${a} + ? = ${s}`), max: 100, options: near(bb, [bb + 10, bb - 10]) });
    if (f === 2) return arith('Điền số thích hợp:', bb, { visual: expr(`${s} - ? = ${a}`), max: 100, options: near(bb, [bb + 10, bb - 10]) });
    return arith('Điền số thích hợp:', s, { visual: expr(`? - ${bb} = ${a}`), max: 100, options: near(s, [s + 10, s - 10]) });
  }
  function chain100(level) {
    const { nums, ops, result } = dchain(level === 3 ? R(3, 4) : 3);
    return arith('Tính:', result, { visual: expr(`${chainText(nums, ops)} = ?`), options: near(result, [result + 10, result - 10]) });
  }
  function word100(level) {
    const [n1, n2] = twoNames();
    const obj = pick(['viên bi', 'quyển truyện', 'cái kẹo', 'bông hoa', 'nhãn vở', 'con tem']);
    if (level === 3) {
      return retry(() => {
        const [a, d] = pairNC();
        const b = a + d;
        if (!nc(a, b)) return null;
        const more = Math.random() < 0.5;
        if (more) return long(arith(`${n1} có ${a} ${obj}. ${n2} có nhiều hơn ${n1} ${d} ${obj}. Hỏi cả hai bạn có bao nhiêu ${obj}?`, a + b, { unit: obj, inputChance: 0.6, max: 100 }));
        // b - d = a; tổng = b + a
        return long(arith(`${n1} có ${b} ${obj}. ${n2} có ít hơn ${n1} ${d} ${obj}. Hỏi cả hai bạn có bao nhiêu ${obj}?`, a + b, { unit: obj, inputChance: 0.6, max: 100 }));
      });
    }
    const [a, b] = pairNC();
    if (Math.random() < 0.5) return long(arith(`${n1} có ${a} ${obj}, ${n2} có ${b} ${obj}. Hỏi cả hai bạn có bao nhiêu ${obj}?`, a + b, { unit: obj, inputChance: 0.6, max: 100 }));
    return long(arith(`${n1} có ${a + b} ${obj}, ${n1} cho ${n2} ${b} ${obj}. Hỏi ${n1} còn lại bao nhiêu ${obj}?`, a, { unit: obj, inputChance: 0.6, max: 100 }));
  }
  G.add100 = (level) => variant(level, [
    [[1, 2], baseAdd100, 3],
    [[3], () => baseAdd100(2), 2],
    [[2, 3], missing100, 2],
    [[2, 3], chain100],
    [[3], chain100],
    [[2, 3], word100],
  ]);

  // ---------- Chục và đơn vị ----------
  const basePlace = G.place;
  const tu = (t, u) => `${t} chục ${u} đơn vị`;
  function placeBlocks(level) {
    const t = R(1, level === 1 ? 5 : 9), u = R(0, 9);
    return choice('Hình bên có mấy chục và mấy đơn vị?', tu(t, u),
      choiceFrom(tu(t, u), [u !== t ? tu(u, t) : null, tu(t, (u + 1) % 10), tu(t + 1, u), tu(t - 1 || t + 2, u)], 4), blocksSVG(t, u));
  }
  function digitAt() {
    const n = R(11, 99);
    const tens = Math.random() < 0.5;
    const ans = tens ? Math.floor(n / 10) : n % 10;
    return choice(`Chữ số hàng <b>${tens ? 'chục' : 'đơn vị'}</b> của số <b>${n}</b> là:`, ans,
      choiceFrom(ans, [tens ? n % 10 : Math.floor(n / 10), ans + 1, ans ? ans - 1 : 2, tens ? ans * 10 : n], 4));
  }
  function expand() {
    const t = R(1, 9), u = R(1, 9), n = t * 10 + u;
    if (Math.random() < 0.5) return arith('Điền số thích hợp:', u, { visual: expr(`${n} = ${t * 10} + ?`), max: 20 });
    return arith('Điền số thích hợp:', t * 10, { visual: expr(`${n} = ? + ${u}`), options: choiceFrom(t * 10, [t, n, t * 10 + 10, u * 10], 4) });
  }
  function between() {
    const n = R(1, 98);
    return arith(`Số ở giữa <b>${n - 1}</b> và <b>${n + 1}</b> là:`, n, { options: choiceFrom(n, [n - 1, n + 1, n + 2, n + 10], 4) });
  }
  function placeTricky() {
    const v = R(1, 7);
    if (v === 1) {
      const t = R(1, 7), u = R(10, 19), ans = t * 10 + u;
      return arith(`Số gồm <b>${t} chục</b> và <b>${u} đơn vị</b> là:`, ans, { options: choiceFrom(ans, [t * 10 + (u % 10), Number(`${t}${u}`), ans + 10, ans - 1], 4) });
    }
    if (v === 2) {
      const n = R(25, 99), t = R(1, Math.floor(n / 10) - 1), ans = n - t * 10;
      return arith(`Số <b>${n}</b> gồm <b>${t} chục</b> và bao nhiêu đơn vị?`, ans, { options: choiceFrom(ans, [n % 10, ans + 10, ans - 10, ans + 1], 4) });
    }
    if (v === 3) {
      const t = R(1, 7), d = R(1, 9 - t), more = Math.random() < 0.5;
      const u = more ? t + d : t - d;
      if (u < 0) return placeTricky();
      return arith(`Số có <b>${t} chục</b>, số đơn vị <b>${more ? 'hơn' : 'kém'}</b> số chục <b>${d}</b>. Số đó là:`, t * 10 + u,
        { options: choiceFrom(t * 10 + u, [u * 10 + t, t * 10 + (more ? Math.max(t - d, 0) : t + d), t * 10 + d], 4) });
    }
    if (v === 4) {
      const n = R(10, 69), k = R(1, 9 - Math.floor(n / 10)), add = Math.random() < 0.5 || n < 20;
      const kk = add ? k : R(1, Math.floor(n / 10));
      const ans = add ? n + kk * 10 : n - kk * 10;
      return arith(`Từ số <b>${n}</b>, ${add ? 'đếm thêm' : 'bớt đi'} <b>${kk} chục</b> thì được số nào?`, ans, { options: choiceFrom(ans, [add ? n + kk : n - kk, ans + 10, ans - 10, ans + 1], 4) });
    }
    if (v === 5) {
      const n = R(11, 98), after = Math.random() < 0.5;
      const ans = after ? Math.floor(n / 10) * 10 + 10 : Math.ceil(n / 10) * 10 - 10;
      return arith(`Số tròn chục liền ${after ? 'sau' : 'trước'} của <b>${n}</b> là:`, ans, { options: choiceFrom(ans, [after ? n + 1 : n - 1, ans + 10, ans - 10, n], 4) });
    }
    if (v === 6) return arith('Số <b>100</b> gồm bao nhiêu chục?', 10, { options: ['1', '10', '100', '0'] });
    const t = R(1, 9), big = Math.random() < 0.5, ans = big ? t * 10 + 9 : t * 10;
    return arith(`Số <b>${big ? 'lớn nhất' : 'bé nhất'}</b> có hai chữ số mà chữ số hàng chục là <b>${t}</b> là:`, ans, { options: choiceFrom(ans, [big ? t * 10 : t * 10 + 9, big ? 90 + t : t, t * 10 + 1, big ? t * 10 + 8 : 10], 4) });
  }
  G.place = (level) => variant(level, [
    [[1, 2], basePlace, 3],
    [[1, 2, 3], placeBlocks],
    [[2, 3], digitAt],
    [[2, 3], expand],
    [[1, 2], between],
    [[3], placeTricky, 4],
  ]);

  // ---------- Hình học ----------
  const baseShapes = G.shapes;
  const SHAPES = { square: 'hình vuông', circle: 'hình tròn', triangle: 'hình tam giác', rect: 'hình chữ nhật' };
  const SIDES = { square: 4, triangle: 3, rect: 4 };
  const COLORS = ['#ef5350', '#42a5f5', '#66bb6a', '#ffca28', '#ab47bc', '#ff7043', '#26c6da'];
  const ANIMALS = ['🐱', '🐶', '🐰', '🦊', '🐼', '🐯', '🐸', '🐵', '🐧', '🐨'];
  function pickShape() {
    const types = shuffle(Object.keys(SHAPES));
    const target = types[0];
    const order = shuffle(types);
    const L = 'ABCD';
    const visual = `<div class="shape-row">${order.map((t, i) => `<div class="shape-lbl">${shapeSVG(t, pick(COLORS), 90)}<b>${L[i]}</b></div>`).join('')}</div>`;
    return choice(`Hình nào là <b>${SHAPES[target]}</b>?`, L[order.indexOf(target)], ['A', 'B', 'C', 'D'], visual);
  }
  function position(level) {
    const row = shuffle(ANIMALS).slice(0, 5);
    const visual = `<div class="lineup-wrap"><div class="emoji-group lineup">${row.map((x) => `<span>${x}</span>`).join('')}</div><div class="hint-line">⬅ Bên trái &nbsp; · &nbsp; Bên phải ➡</div></div>`;
    const v = R(1, level === 3 ? 3 : 2);
    if (v === 1) {
      const i = R(0, 3), right = Math.random() < 0.5;
      const [who, ans] = right ? [row[i], row[i + 1]] : [row[i + 1], row[i]];
      return choice(`Bạn nào đứng ngay bên <b>${right ? 'phải' : 'trái'}</b> của ${who}?`, ans, choiceFrom(ans, row.filter((x) => x !== who), 4), visual);
    }
    const i = R(0, 4), fromRight = v === 3;
    const ans = fromRight ? 5 - i : i + 1;
    return arith(`${row[i]} đứng thứ mấy tính từ <b>${fromRight ? 'phải' : 'trái'}</b> sang?`, ans, { visual, options: ['1', '2', '3', '4', '5'] });
  }
  function sides(level) {
    if (level === 2) {
      const t = pick(Object.keys(SIDES)), what = pick(['cạnh', 'đỉnh']);
      return choice(`${SHAPES[t][0].toUpperCase() + SHAPES[t].slice(1)} có mấy ${what}?`, SIDES[t], ['2', '3', '4', '5'], `<div class="shape-row">${shapeSVG(t, pick(COLORS), 120)}</div>`);
    }
    const a = R(1, 3), b = R(1, 3);
    const visual = `<div class="shape-row">${shuffle([...Array(a).fill('triangle'), ...Array(b).fill('square')]).map((t) => shapeSVG(t, pick(COLORS), 64)).join('')}</div>`;
    const ans = a * 3 + b * 4;
    return arith('Tất cả các hình dưới đây có bao nhiêu <b>cạnh</b>?', ans, { visual, options: choiceFrom(ans, [ans + 1, ans - 1, (a + b) * 4, (a + b) * 3, a + b], 4) });
  }
  function count2types() {
    const types = Object.keys(SHAPES);
    const k = R(8, 12);
    const list = Array.from({ length: k }, () => pick(types));
    const [t1, t2] = shuffle(types);
    const c1 = list.filter((t) => t === t1).length, c2 = list.filter((t) => t === t2).length;
    const visual = `<div class="shape-row">${list.map((t) => shapeSVG(t, pick(COLORS), 56)).join('')}</div>`;
    if (Math.random() < 0.5 || c1 === c2) return arith(`Có tất cả bao nhiêu <b>${SHAPES[t1]}</b> và <b>${SHAPES[t2]}</b>?`, c1 + c2, { visual, max: 14 });
    const [big, small] = c1 > c2 ? [t1, t2] : [t2, t1];
    return arith(`Số ${SHAPES[big]} nhiều hơn số ${SHAPES[small]} mấy hình?`, Math.abs(c1 - c2), { visual, max: 12 });
  }
  G.shapes = (level) => variant(level, [
    [[1, 2], baseShapes, 2],
    [[1, 2], pickShape],
    [[1, 2, 3], position, 2],
    [[2, 3], sides],
    [[3], sides],
    [[3], count2types, 2],
    [[3], () => baseShapes(2)],
  ]);

  // ---------- Đo độ dài ----------
  const baseMeasure = G.measure;
  function pencilsSVG(lens) {
    const k = 22, L = 'ABC';
    let s = '';
    lens.forEach((len, i) => {
      const y = 10 + i * 44, end = 40 + len * k;
      s += `<text x="8" y="${y + 22}" font-size="20" font-weight="800" fill="#333">${L[i]}</text>`;
      s += `<rect x="40" y="${y}" width="${len * k - 18}" height="26" fill="${COLORS[i + 1]}" stroke="#333" stroke-width="2"/>`;
      s += `<polygon points="${end - 18},${y} ${end},${y + 13} ${end - 18},${y + 26}" fill="#f5deb3" stroke="#333" stroke-width="2"/>`;
    });
    const w = 60 + Math.max(...lens) * k;
    return `<div class="figure-wrap"><svg class="figure" viewBox="0 0 ${w} ${lens.length * 44 + 10}" width="${w}" style="max-width:100%">${s}</svg></div>`;
  }
  function longer(level) {
    const n = level === 1 ? 2 : 3;
    const lens = shuffle([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, n);
    const long_ = Math.random() < 0.5;
    const idx = lens.indexOf(long_ ? Math.max(...lens) : Math.min(...lens));
    const word = n === 2 ? (long_ ? 'dài hơn' : 'ngắn hơn') : long_ ? 'dài nhất' : 'ngắn nhất';
    return choice(`Bút chì nào <b>${word}</b>?`, `Bút chì ${'ABC'[idx]}`, ['A', 'B', 'C'].slice(0, n).map((x) => `Bút chì ${x}`), pencilsSVG(lens));
  }
  function segSVG(a, b) {
    const tot = a + b, W = 320, x1 = 20 + (a / tot) * W;
    return `<div class="figure-wrap"><svg class="figure" viewBox="0 0 360 70" width="360" style="max-width:100%">
      <line x1="20" y1="30" x2="${20 + W}" y2="30" stroke="#333" stroke-width="4"/>
      ${[20, x1, 20 + W].map((x) => `<circle cx="${x}" cy="30" r="6" fill="#e53935"/>`).join('')}
      <text x="20" y="62" text-anchor="middle" font-size="18" font-weight="800">A</text><text x="${x1}" y="62" text-anchor="middle" font-size="18" font-weight="800">B</text><text x="${20 + W}" y="62" text-anchor="middle" font-size="18" font-weight="800">C</text>
      <text x="${(20 + x1) / 2}" y="20" text-anchor="middle" font-size="16" fill="#1565c0">${a} cm</text><text x="${(x1 + 20 + W) / 2}" y="20" text-anchor="middle" font-size="16" fill="#1565c0">${b} cm</text>
    </svg></div>`;
  }
  function segSum(level) {
    let a, b;
    if (level === 2) { a = R(2, 9); b = R(1, 10 - a); } else [a, b] = pairNC();
    if (Math.random() < 0.5) return arith('Đoạn thẳng <b>AC</b> dài bao nhiêu xăng-ti-mét?', a + b, { visual: segSVG(a, b), unit: 'cm', options: near(a + b, [a, b]) });
    return arith(`Đoạn thẳng AC dài <b>${a + b} cm</b>, đoạn AB dài <b>${a} cm</b>. Đoạn thẳng <b>BC</b> dài bao nhiêu xăng-ti-mét?`, b, { unit: 'cm', options: near(b, [a, a + b]) });
  }
  function lenWord(level) {
    const [x, y] = level === 2 ? [R(11, 19), 0] : pairNC();
    const obj = pick(['Băng giấy', 'Sợi dây', 'Thanh gỗ', 'Dải ruy băng']);
    if (level === 2) {
      const b = R(1, x % 10);
      return long(arith(`${obj} dài ${x} cm, cắt đi ${b} cm. Hỏi ${obj.toLowerCase()} còn lại dài bao nhiêu xăng-ti-mét?`, x - b, { unit: 'cm', max: 30 }));
    }
    const v = R(1, 3);
    if (v === 1) return long(arith(`${obj} dài ${x + y} cm, cắt đi ${y} cm. Hỏi ${obj.toLowerCase()} còn lại dài bao nhiêu xăng-ti-mét?`, x, { unit: 'cm', inputChance: 0.6, max: 100 }));
    if (v === 2) return long(arith(`Sợi dây đỏ dài ${x} cm. Sợi dây xanh dài hơn sợi dây đỏ ${y} cm. Hỏi sợi dây xanh dài bao nhiêu xăng-ti-mét?`, x + y, { unit: 'cm', inputChance: 0.6, max: 100 }));
    return long(arith(`Thước kẻ của ${pick(NAMES)} dài ${x + y} cm. Bút chì ngắn hơn thước kẻ ${y} cm. Hỏi bút chì dài bao nhiêu xăng-ti-mét?`, x, { unit: 'cm', inputChance: 0.6, max: 100 }));
  }
  function cm100() {
    const [a, b] = pairNC();
    const plus = Math.random() < 0.5;
    const [x, y, ans] = plus ? [a, b, a + b] : [a + b, b, a];
    return arith('Tính:', ans, { visual: expr(`${x} cm ${plus ? '+' : '-'} ${y} cm = ? cm`), unit: 'cm', options: near(ans, [ans + 10, ans - 10]) });
  }
  G.measure = (level) => variant(level, [
    [[1, 2], baseMeasure, 2],
    [[1, 2], longer],
    [[2, 3], segSum],
    [[2, 3], lenWord, 2],
    [[3], cm100, 2],
  ]);

  // ---------- Giờ và ngày ----------
  const baseTime1 = G.time1;
  function time3() {
    const v = R(1, 5);
    if (v === 1) {
      const a = R(6, 9), b = R(a + 2, 11);
      return long(arith(`${pick(NAMES)} đi học lúc <b>${a} giờ</b> sáng, về nhà lúc <b>${b} giờ</b>. Hỏi bạn ở trường mấy giờ?`, b - a, { unit: 'giờ', options: choiceFrom(b - a, [b - a + 1, b - a - 1, b], 4) }));
    }
    if (v === 2) {
      const d = R(0, 6), date = R(1, 15);
      return long(arith(`Hôm nay là <b>${DAYS[d]}</b> ngày <b>${date}</b>. Hỏi ${DAYS[d].toLowerCase()} của <b>hai tuần nữa</b> là ngày bao nhiêu?`, date + 14, { options: choiceFrom(date + 14, [date + 7, date + 2, date + 15, date + 13], 4) }));
    }
    if (v === 3) {
      const d = R(0, 6);
      const ans = DAYS[(d + 2) % 7];
      return choice(`Hôm qua là <b>${DAYS[d]}</b>. Hỏi ngày mai là thứ mấy?`, ans, choiceFrom(ans, [DAYS[(d + 1) % 7], DAYS[(d + 3) % 7], DAYS[d]], 4));
    }
    if (v === 4) {
      const h = R(1, 5), k = R(h, h + 4);
      const ans = h - k + 12;
      return choice(`Đồng hồ đang chỉ <b>${h} giờ</b>. Hỏi <b>${k} giờ trước</b> đồng hồ chỉ mấy giờ?`, `${ans} giờ`,
        choiceFrom(`${ans} giờ`, [`${h + k > 12 ? h + k - 12 : h + k} giờ`, `${ans === 12 ? 1 : ans + 1} giờ`, `${ans === 1 ? 12 : ans - 1} giờ`], 4), `<div class="clock-wrap">${clockSVG(h, 0)}</div>`);
    }
    const d = R(0, 6), date = R(1, 10), add = pick([7, 8, 14, 6]);
    const ans = DAYS[(d + add) % 7];
    return choice(`Ngày <b>${date}</b> là <b>${DAYS[d]}</b>. Hỏi ngày <b>${date + add}</b> cùng tháng là thứ mấy?`, ans, choiceFrom(ans, [DAYS[(d + 1) % 7], DAYS[(d + 6) % 7], DAYS[(d + 2) % 7], DAYS[d]], 4));
  }
  G.time1 = (level) => (level === 3 ? (Math.random() < 0.7 ? time3() : baseTime1(2)) : baseTime1(level));

  // ======================= LỚP 2 =======================

  // ---------- Cộng trừ có nhớ phạm vi 20 ----------
  const baseAdd20 = G.add20;
  const carry20 = () => { const a = R(2, 9), b = R(Math.max(2, 11 - a), 9); return [a, b]; };
  function make10() {
    const a = R(1, 9);
    if (Math.random() < 0.5) return arith('Điền số thích hợp:', 10 - a, { visual: expr(`${a} + ? = 10`), max: 10 });
    const [x, y] = carry20();
    const need = 10 - x;
    return arith('Tách để tính:', y - need, { visual: expr(`${x} + ${y} = ${x} + ${need} + ?`), max: 10 });
  }
  function add20x() {
    const v = R(1, 4);
    if (v === 1) {
      return retry(() => {
        const [a, b] = carry20(), c = R(2, 9), plus = Math.random() < 0.4;
        const r = plus ? a + b + c : a + b - c;
        if (r > 20 || r < 0) return null;
        return arith('Tính:', r, { visual: expr(`${a} + ${b} ${plus ? '+' : '-'} ${c} = ?`), max: 25 });
      });
    }
    if (v === 2) {
      const [a, b] = carry20(), s = a + b, f = R(1, 3);
      if (f === 1) return arith('Điền số thích hợp:', a, { visual: expr(`? + ${b} = ${s}`), max: 20 });
      if (f === 2) return arith('Điền số thích hợp:', b, { visual: expr(`${s} - ? = ${a}`), max: 20 });
      return arith('Điền số thích hợp:', s, { visual: expr(`? - ${b} = ${a}`), max: 25 });
    }
    if (v === 3) {
      const [a, b] = carry20();
      const [c, d] = Math.random() < 0.3 ? [b, a] : carry20();
      return choice(CMP, sign(a + b, c + d), SIGNS, expr(`${a} + ${b} ? ${c} + ${d}`));
    }
    return retry(() => {
      const [a, b] = carry20(), c = R(2, 9), x = a + b - c;
      if (x < 1 || x > 9) return null;
      return arith('Điền số thích hợp:', x, { visual: expr(`${a} + ${b} = ${c} + ?`), max: 12 });
    });
  }
  G.add20 = (level) => variant(level, [
    [[1, 2], baseAdd20, 3],
    [[1, 2], make10],
    [[3], () => baseAdd20(2)],
    [[3], add20x, 4],
  ]);

  // ---------- Cộng trừ có nhớ phạm vi 100 ----------
  const baseAdd100c = G.add100c;
  function add100x() {
    const v = R(1, 4);
    if (v === 1) {
      const [a, b] = pairCarry(), s = a + b, f = R(1, 3);
      if (f === 1) return arith('Điền số thích hợp:', a, { visual: expr(`? + ${b} = ${s}`), options: near(a, [a + 10, a - 10]) });
      if (f === 2) return arith('Điền số thích hợp:', b, { visual: expr(`${s} - ? = ${a}`), options: near(b, [b + 10, b - 10]) });
      return arith('Điền số thích hợp:', s, { visual: expr(`? - ${b} = ${a}`), options: near(s, [s + 10, s - 10]) });
    }
    if (v === 2) {
      return retry(() => {
        const [a, b] = pairCarry(), c = R(11, 59), plus = Math.random() < 0.4;
        const r = plus ? a + b + c : a + b - c;
        if (r > 100 || r < 0) return null;
        return arith('Tính:', r, { visual: expr(`${a} + ${b} ${plus ? '+' : '-'} ${c} = ?`), options: near(r, [r + 10, r - 10]) });
      });
    }
    if (v === 3) {
      const [a, b] = pairCarry();
      const c = R(a + b, 100), d = c - (Math.random() < 0.3 ? a + b : a + b + R(-5, 5));
      if (d < 0 || d > c) return add100x();
      return choice(CMP, sign(a + b, c - d), SIGNS, expr(`${a} + ${b} ? ${c} - ${d}`));
    }
    const [n1, n2] = twoNames();
    const [a, b] = pairCarry();
    return long(arith(`${n1} có ${a} viên bi, ${n2} có nhiều hơn ${n1} ${b} viên bi. Hỏi ${n2} có bao nhiêu viên bi?`, a + b, { unit: 'viên bi', inputChance: 0.6, max: 110 }));
  }
  G.add100c = (level) => variant(level, [
    [[1, 2], baseAdd100c, 3],
    [[2], add100x],
    [[3], () => baseAdd100c(2), 2],
    [[3], add100x, 4],
  ]);

  // ---------- Số đến 1000 ----------
  const baseNum1000 = G.num1000;
  function num3() {
    const v = R(1, 6);
    if (v === 1) {
      const facts = [
        ['Số lớn nhất có ba chữ số là:', 999], ['Số bé nhất có ba chữ số là:', 100],
        ['Số lớn nhất có ba chữ số khác nhau là:', 987], ['Số bé nhất có ba chữ số khác nhau là:', 102],
        ['Số tròn trăm lớn nhất có ba chữ số là:', 900], ['Số tròn chục lớn nhất có ba chữ số là:', 990],
        ['Số liền sau của số lớn nhất có ba chữ số là:', 1000],
      ];
      const [p, ans] = pick(facts);
      return choice(p, ans, choiceFrom(ans, [999, 100, 987, 102, 900, 990, 1000, 123, 998, 101], 4));
    }
    if (v === 2) {
      const d = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3);
      const big = Math.random() < 0.5;
      const perms = [];
      for (const i of [0, 1, 2]) for (const j of [0, 1, 2]) for (const k of [0, 1, 2]) if (i !== j && j !== k && i !== k && d[i] !== 0) perms.push(d[i] * 100 + d[j] * 10 + d[k]);
      const ans = big ? Math.max(...perms) : Math.min(...perms);
      return arith(`Từ ba chữ số <b>${d.join(', ')}</b>, lập số <b>${big ? 'lớn nhất' : 'bé nhất'}</b> có ba chữ số khác nhau:`, ans, { options: choiceFrom(ans, perms.filter((x) => x !== ans), 4) });
    }
    if (v === 3) {
      const plus = Math.random() < 0.5;
      const da = [R(1, 8), R(0, 9), R(0, 9)];
      const db = [R(1, 9 - da[0]), R(0, 9 - da[1]), R(0, 9 - da[2])];
      const a = da[0] * 100 + da[1] * 10 + da[2], b = db[0] * 100 + db[1] * 10 + db[2];
      const [x, y, ans] = plus ? [a, b, a + b] : [a + b, b, a];
      return arith('Tính:', ans, { visual: expr(`${x} ${plus ? '+' : '-'} ${y} = ?`), options: choiceFrom(ans, [ans + 10, ans - 10, ans + 100, ans + 1], 4) });
    }
    if (v === 4) {
      const h = R(1, 9), t = R(0, 9), u = R(1, 9), n = h * 100 + t * 10 + u;
      if (t === 0 || Math.random() < 0.3) return arith('Điền số thích hợp:', t * 10 + u, { visual: expr(`${n} = ${h * 100} + ?`), options: choiceFrom(t * 10 + u, [t + u, u, t * 10, u * 10 + t], 4) });
      return arith('Điền số thích hợp:', u, { visual: expr(`${n} = ${h * 100} + ${t * 10} + ?`), max: 15 });
    }
    if (v === 5) {
      const n = R(101, 989), after = Math.random() < 0.5, hund = Math.random() < 0.5;
      const k = hund ? 100 : 10;
      const ans = after ? Math.floor(n / k) * k + k : Math.ceil(n / k) * k - k;
      return arith(`Số tròn ${hund ? 'trăm' : 'chục'} liền ${after ? 'sau' : 'trước'} của <b>${n}</b> là:`, ans, { options: choiceFrom(ans, [ans + k, ans - k, after ? n + 1 : n - 1], 4) });
    }
    const set = new Set();
    const h = R(1, 9);
    while (set.size < 4) set.add(h * 100 + R(0, 99));
    const nums = [...set], up = Math.random() < 0.5;
    const ord = [...nums].sort((x, y) => (up ? x - y : y - x));
    const lbl = (a) => a.join(', ');
    const wrong = [lbl([...ord].reverse()), ...[0, 1, 2].map((i) => { const w = [...ord]; [w[i], w[i + 1]] = [w[i + 1], w[i]]; return lbl(w); })];
    return choice(`Sắp xếp các số <b>${lbl(shuffle(nums))}</b> theo thứ tự <b>${up ? 'từ bé đến lớn' : 'từ lớn đến bé'}</b>:`, lbl(ord), choiceFrom(lbl(ord), wrong, 4));
  }
  G.num1000 = (level) => variant(level, [
    [[1, 2], baseNum1000, 3],
    [[2], num3],
    [[3], () => baseNum1000(2), 2],
    [[3], num3, 4],
  ]);

  // ---------- Nhân chia 2 và 5 ----------
  const baseMul = G.mul;
  function mul3() {
    const v = R(1, 5);
    const k = pick([2, 5]), b = R(2, 10);
    if (v === 1) {
      return retry(() => {
        const c = R(1, 20), plus = Math.random() < 0.5;
        const r = plus ? k * b + c : k * b - c;
        if (r < 0) return null;
        return arith('Tính:', r, { visual: expr(`${k} × ${b} ${plus ? '+' : '-'} ${c} = ?`), options: near(r, [k * b, k * (b + 1) + (plus ? c : -c)]) });
      });
    }
    if (v === 2) {
      const k2 = k === 2 ? 5 : 2, b2 = R(1, 10);
      const r = k * b + k2 * b2;
      return arith('Tính:', r, { visual: expr(`${k} × ${b} + ${k2} × ${b2} = ?`), options: near(r, [r + k, r - k2]) });
    }
    if (v === 3) {
      if (Math.random() < 0.5) return arith('Điền số thích hợp:', k * b, { visual: expr(`? : ${k} = ${b}`), options: choiceFrom(k * b, [b, k + b, k * (b + 1), k * (b - 1)], 4) });
      return arith('Điền số thích hợp:', b, { visual: expr(`? × ${k} = ${k * b}`), max: 12 });
    }
    if (v === 4) {
      const k2 = pick([2, 5]);
      let b2 = R(1, 10);
      while (k2 === k && b2 === b) b2 = R(1, 10);
      return choice(CMP, sign(k * b, k2 * b2), SIGNS, expr(`${k} × ${b} ? ${k2} × ${b2}`));
    }
    const tpl = [
      [`Mỗi con gà có 2 chân. Hỏi ${b} con gà có bao nhiêu chân?`, 2 * b, 'chân'],
      [`Mỗi bàn tay có 5 ngón. Hỏi ${b} bàn tay có bao nhiêu ngón?`, 5 * b, 'ngón'],
      [`Có ${k * b} cái kẹo chia đều cho ${k} bạn. Hỏi mỗi bạn được mấy cái kẹo?`, b, 'cái kẹo'],
      [`Có ${k * b} quả cam xếp vào các đĩa, mỗi đĩa ${k} quả. Hỏi xếp được mấy đĩa?`, b, 'đĩa'],
    ];
    const [text, ans, unit] = pick(tpl);
    return long(arith(text, ans, { unit, inputChance: 0.6, max: 55 }));
  }
  G.mul = (level) => variant(level, [
    [[1, 2], baseMul, 3],
    [[2], mul3],
    [[3], () => baseMul(2), 2],
    [[3], mul3, 4],
  ]);

  // ---------- Đơn vị đo ----------
  const baseUnits = G.units;
  function units3() {
    const v = R(1, 5);
    if (v === 1) {
      const [big, small] = pick([['dm', 'cm'], ['m', 'dm']]);
      const a = R(1, 9), b = R(1, 9);
      return arith('Điền số thích hợp:', a * 10 + b, { visual: expr(`${a} ${big} ${b} ${small} = ? ${small}`), unit: small, options: choiceFrom(a * 10 + b, [a + b, a * 100 + b, b * 10 + a, a * 10], 4) });
    }
    if (v === 2) {
      const x = R(1, 9) * 5 + R(0, 4);
      return arith('Điền số thích hợp:', 100 - x, { visual: expr(`1 m - ${x} cm = ? cm`), unit: 'cm', options: choiceFrom(100 - x, [x, 100 - x + 1, 100 - x + 10, 100 - x - 10], 4) });
    }
    if (v === 3) {
      const [big, small] = pick([['dm', 'cm'], ['m', 'dm']]);
      const a = R(1, 9), b = R(1, 99);
      const bb = Math.random() < 0.3 ? a * 10 : b;
      return choice(CMP, sign(a * 10, bb), SIGNS, expr(`${a} ${big} ? ${bb} ${small}`));
    }
    if (v === 4) {
      const n = R(1, 9);
      return arith('Điền số thích hợp:', n, { visual: expr(`${n * 10} cm = ? dm`), unit: 'dm', options: choiceFrom(n, [n * 10, n * 100, n + 10], 4) });
    }
    const [a, b] = pairCarry();
    const [what, unit] = pick([['Bao gạo', 'kg'], ['Thùng nước', 'l'], ['Con đường', 'km']]);
    const heavy = unit === 'kg' ? ['nặng', 'nhẹ hơn', 'nặng'] : unit === 'l' ? ['có', 'ít hơn', 'chứa'] : ['dài', 'ngắn hơn', 'dài'];
    return long(arith(`${what} thứ nhất ${heavy[0]} ${a + b} ${unit}. ${what} thứ hai ${heavy[1]} ${what.toLowerCase()} thứ nhất ${b} ${unit}. Hỏi ${what.toLowerCase()} thứ hai ${heavy[2]} bao nhiêu ${unit}?`, a, { unit, inputChance: 0.6, max: 100 }));
  }
  G.units = (level) => variant(level, [
    [[1, 2], baseUnits, 3],
    [[2], units3],
    [[3], () => baseUnits(2)],
    [[3], units3, 4],
  ]);

  // ---------- Thời gian ----------
  const baseTime2 = G.time2;
  const hm = (h, m) => (m === 0 ? `${h} giờ` : `${h} giờ ${m} phút`);
  function time2x() {
    const v = R(1, 4);
    if (v === 1) {
      const h = R(1, 10), m = pick([0, 15, 30]), add = pick([15, 30]);
      let nh = h, nm = m + add;
      if (nm >= 60) { nm -= 60; nh += 1; }
      return choice(`Bây giờ là <b>${hm(h, m)}</b>. Hỏi <b>${add} phút nữa</b> là mấy giờ?`, hm(nh, nm),
        choiceFrom(hm(nh, nm), [hm(h, m + add >= 60 ? m : m + add), hm(nh + 1, nm), hm(h + 1, m), hm(nh, (nm + 15) % 60)], 4), `<div class="clock-wrap">${clockSVG(h, m)}</div>`);
    }
    if (v === 2) {
      const h = R(5, 11), m = pick([0, 30]), k = R(1, 3);
      return choice(`Đồng hồ chỉ <b>${hm(h, m)}</b>. Hỏi <b>${k} giờ trước</b> đó là mấy giờ?`, hm(h - k, m),
        choiceFrom(hm(h - k, m), [hm(h + k, m), hm(h - k, m ? 0 : 30), hm(h - k - 1, m), hm(h - k + 1, m)], 4));
    }
    if (v === 3) {
      const months = [['1', 31], ['3', 31], ['4', 30], ['5', 31], ['6', 30], ['9', 30], ['10', 31], ['11', 30]];
      const [mo, days] = pick(months), d = R(0, 6), k = R(1, 3);
      const ans = DAYS[(d + k) % 7];
      return long(choice(`Tháng ${mo} có ${days} ngày. Ngày ${days} tháng ${mo} là <b>${DAYS[d]}</b>. Hỏi ngày ${k} tháng sau là thứ mấy?`, ans,
        choiceFrom(ans, [DAYS[(d + k + 1) % 7], DAYS[(d + k + 6) % 7], DAYS[d]], 4)));
    }
    const a = R(6, 9), b = a + R(1, 4), half = Math.random() < 0.5;
    const ans = half ? `${b - a} giờ 30 phút` : `${b - a} giờ`;
    return choice(`${pick(NAMES)} bắt đầu đi chơi lúc <b>${a} giờ</b> và về lúc <b>${hm(b, half ? 30 : 0)}</b>. Hỏi bạn đi chơi trong bao lâu?`, ans,
      choiceFrom(ans, [`${b - a + 1} giờ`, `${b - a} giờ 30 phút`, `${b - a} giờ`, `${b} giờ`, `${b - a + 1} giờ 30 phút`], 4));
  }
  G.time2 = (level) => variant(level, [
    [[1, 2], baseTime2, 3],
    [[2], time2x],
    [[3], () => baseTime2(2), 2],
    [[3], time2x, 4],
  ]);

  // ---------- Tiền Việt Nam ----------
  const baseMoney = G.money;
  function money3() {
    const v = R(1, 3);
    if (v === 1) {
      return retry(() => {
        const a = R(1, 6) * 100, b = R(1, 6) * 100;
        if (a + b >= 1000) return null;
        const items = shuffle(['một bút chì', 'một quyển vở', 'một cục tẩy', 'một cái thước', 'một hộp màu']).slice(0, 2);
        const ans = 1000 - a - b;
        return long(arith(`Mẹ mua ${items[0]} giá ${fmt(a)} đồng và ${items[1]} giá ${fmt(b)} đồng. Mẹ đưa cô bán hàng ${fmt(1000)} đồng. Hỏi cô trả lại mẹ bao nhiêu tiền?`, ans, { unit: 'đồng', options: choiceFrom(ans, [a + b, ans + 100, ans - 100, 1000 - a], 4) }));
      });
    }
    if (v === 2) {
      const [note, total] = pick([[200, 1000], [500, 1000], [100, 500], [100, 1000], [200, 600], [100, 700]]);
      const ans = total / note;
      return arith(`Cần bao nhiêu tờ <b>${fmt(note)} đồng</b> để được <b>${fmt(total)} đồng</b>?`, ans, { unit: 'tờ', options: choiceFrom(ans, [ans + 1, ans - 1, ans + 2, ans * 2], 4) });
    }
    return retry(() => {
      const c5 = R(0, 1), c2 = R(1, 3), c1 = R(1, 3);
      const sum = c5 * 500 + c2 * 200 + c1 * 100;
      if (sum > 1000) return null;
      const parts = [c5 ? `${c5} tờ 500 đồng` : '', `${c2} tờ 200 đồng`, `${c1} tờ 100 đồng`].filter(Boolean).join(', ');
      return arith(`Em có ${parts}. Hỏi em có tất cả bao nhiêu tiền?`, sum, { unit: 'đồng', options: choiceFrom(sum, [sum + 100, sum - 100, sum + 200, sum - 200], 4) });
    });
  }
  G.money = (level) => variant(level, [
    [[1, 2], baseMoney, 2],
    [[2], money3],
    [[3], () => baseMoney(2)],
    [[3], money3, 3],
  ]);

  // ---------- Toán có lời văn ----------
  const baseWord = G.word;
  function word2step() {
    const [n1, n2] = twoNames();
    const v = R(1, 6);
    let text, ans, unit;
    if (v === 1) {
      const a = R(15, 40), d = R(5, 19);
      [text, ans, unit] = [`${n1} có ${a} viên bi. ${n2} có nhiều hơn ${n1} ${d} viên bi. Hỏi cả hai bạn có bao nhiêu viên bi?`, a + a + d, 'viên bi'];
    } else if (v === 2) {
      const a = R(30, 60), d = R(8, 25);
      [text, ans, unit] = [`Thùng thứ nhất có ${a} lít nước. Thùng thứ hai ít hơn thùng thứ nhất ${d} lít. Hỏi cả hai thùng có bao nhiêu lít nước?`, a + a - d, 'lít'];
    } else if (v === 3) {
      const k = pick([2, 5]), b = R(4, 10), c = R(1, k * b - 1);
      [text, ans, unit] = [`Mỗi bàn có ${k} bạn ngồi. Lớp có ${b} bàn như thế, hôm nay có ${c} bạn nghỉ học. Hỏi hôm nay lớp có bao nhiêu bạn đi học?`, k * b - c, 'bạn'];
    } else if (v === 4) {
      const a = R(60, 99), b = R(15, 35), c = R(10, a - b - 5);
      [text, ans, unit] = [`Cửa hàng có ${a} kg gạo. Buổi sáng bán được ${b} kg, buổi chiều bán được ${c} kg. Hỏi cửa hàng còn lại bao nhiêu ki-lô-gam gạo?`, a - b - c, 'kg'];
    } else if (v === 5) {
      const a = R(25, 45), c = R(5, 12);
      [text, ans, unit] = [`Năm nay mẹ ${a} tuổi, con ${c} tuổi. Hỏi mẹ hơn con bao nhiêu tuổi?`, a - c, 'tuổi'];
    } else {
      const s = R(40, 99), a = R(15, s - 15);
      [text, ans, unit] = [`Tổng của hai số là ${s}. Số thứ nhất là ${a}. Hỏi số thứ hai là bao nhiêu?`, s - a, ''];
    }
    return long(arith(text, ans, { unit, inputChance: 0.6, max: 200 }));
  }
  G.word = (level) => variant(level, [
    [[1, 2], baseWord, 3],
    [[2], word2step],
    [[3], () => baseWord(2), 2],
    [[3], word2step, 4],
  ]);
})();
