// Mức 3 "THỬ THÁCH" cho các chủ đề nâng cao lớp 1 + dạng bài SỐ CHẴN / SỐ LẺ.
// - Số lớn hơn: chủ yếu số có hai chữ số trong phạm vi 100.
// - Vẫn giữ nguyên tắc lớp 1: mọi phép cộng trừ KHÔNG nhớ (trừ dạng quy luật dãy số).
// - Dạng "điền số lớn nhất / bé nhất / có bao nhiêu số" được GIẢI BẰNG CÁCH THỬ mọi số 0..100,
//   nên đáp án luôn đúng kể cả khi thêm điều kiện chẵn, lẻ.
(function () {
  const { R, pick, shuffle } = App.util;
  const { expr, choiceFrom, arith, choice } = App.gen.helpers;
  const { nc, nb, near, twoNames, side, sign, SIGNS, svgWrap, ST, fanSVG, segmentsSVG, stripSVG } = App.gen.adv;
  const G = App.gen.G;

  const PAR = { 'chẵn': (x) => x % 2 === 0, 'lẻ': (x) => x % 2 === 1 };
  const parityHint = (level) =>
    level < 3 ? '<br><small class="hint-line">Số chẵn: 0, 2, 4, 6, 8, 10, 12, … &nbsp;·&nbsp; Số lẻ: 1, 3, 5, 7, 9, 11, …</small>' : '';
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const sameDigits = (x) => x >= 10 && x % 10 === Math.floor(x / 10) % 10;

  function attempt(fn, tries = 600) {
    for (let i = 0; i < tries; i++) {
      const q = fn();
      if (q) return q;
    }
    throw new Error('Không sinh được câu hỏi');
  }

  // ---------- Bộ giải: thử mọi số ----------
  // Tính một vế trái → phải. NaN nếu ra số âm, hoặc có nhớ khi strict = true.
  function evalSide(s, strict) {
    const tk = s.trim().split(/\s+/);
    let v = Number(tk[0]);
    for (let i = 1; i < tk.length; i += 2) {
      const b = Number(tk[i + 1]);
      if (tk[i] === '+') {
        if (strict && !nc(v, b)) return NaN;
        v += b;
      } else {
        if (v < b || (strict && !nb(v, b))) return NaN;
        v -= b;
      }
    }
    return v;
  }
  // Mệnh đề "A < B", "A > B", "A < B < C" đúng khi thay x vào mọi ô "?"
  function holds(text, x, strict) {
    const parts = text.split('?').join(String(x)).split(/\s([<>])\s/);
    const vals = [];
    for (let i = 0; i < parts.length; i += 2) {
      const v = evalSide(parts[i], strict);
      if (Number.isNaN(v)) return false;
      vals.push(v);
    }
    for (let i = 1; i < parts.length; i += 2) {
      const a = vals[(i - 1) / 2], b = vals[(i + 1) / 2];
      if (parts[i] === '<' ? !(a < b) : !(a > b)) return false;
    }
    return true;
  }
  // Mọi vế tính được (không ra số âm) khi thay x
  const defined = (text, x) => x >= 0 && text.split('?').join(String(x)).split(/\s[<>]\s/).every((s) => !Number.isNaN(evalSide(s, false)));
  const solve = (text) => range(0, 100).filter((x) => holds(text, x, false));
  // Các vế không có ô trống phải là phép tính không nhớ, kết quả ≤ 100
  const fixedSidesOk = (text) =>
    text.split(/\s[<>]\s/).every((s) => s.includes('?') || (!Number.isNaN(evalSide(s, true)) && evalSide(s, true) <= 100));

  // ---------- Số có hai chữ số, phép tính không nhớ (chọn theo từng chữ số) ----------
  function smartChain(n, { min = 10, max = 99 } = {}) {
    return attempt(() => {
      let cur = R(min, max);
      const nums = [cur], ops = [];
      for (let i = 1; i < n; i++) {
        const t = Math.floor(cur / 10), u = cur % 10;
        const plus = cur < 50 ? Math.random() < 0.65 : Math.random() < 0.35;
        let b;
        if (plus) {
          if (t >= 9 && u >= 9) return null;
          b = R(0, 9 - t) * 10 + R(0, 9 - u);
          if (b < 1 || cur + b > 99) return null;
        } else {
          b = R(0, t) * 10 + R(0, u);
          if (b < 1) return null;
        }
        cur = plus ? cur + b : cur - b;
        nums.push(b);
        ops.push(plus ? '+' : '-');
      }
      return { nums, ops, result: cur };
    });
  }
  const chainText = (nums, ops, blank = -1) => nums.map((x, i) => (i ? ` ${ops[i - 1]} ` : '') + (i === blank ? '?' : x)).join('');

  // ================= ĐIỀN SỐ SO SÁNH (viết lại, có chẵn / lẻ) =================
  function fillQuestion(level) {
    const max = level === 1 ? pick([10, 20]) : level === 2 ? pick([20, 100, 100]) : 100;
    const lo = level === 3 ? 10 : 0;
    const n = () => R(lo, max);
    const op = () => pick(['<', '>']);
    const par = Math.random() < (level === 1 ? 0.3 : 0.4) ? pick(['chẵn', 'lẻ']) : '';
    const forms = [
      () => `${n()} + ? ${op()} ${n()}`,
      () => `? + ${n()} ${op()} ${n()}`,
      () => `${n()} - ? ${op()} ${n()}`,
      () => `? - ${n()} ${op()} ${n()}`,
      () => `${n()} < ? < ${n()}`,
    ];
    if (level >= 2) {
      forms.push(
        () => `${n()} + ? ${op()} ${n()} + ${n()}`,
        () => `${n()} - ? ${op()} ${n()} - ${n()}`,
        () => `? + ? ${op()} ${n()}`,
        () => `${n()} < ? + ${n()} < ${n()}`,
        () => `${n()} < ? - ${n()} < ${n()}`,
      );
    }
    if (level === 3) {
      forms.push(
        () => `${n()} + ? - ${n()} ${op()} ${n()}`,
        () => `? - ${n()} + ${n()} ${op()} ${n()}`,
        () => `${n()} + ${n()} < ? < ${n()} - ${n()}`,
        () => `${n()} - ${n()} < ? + ${n()} < ${n()}`,
      );
    }
    return attempt(() => {
      const text = pick(forms)();
      if (!fixedSidesOk(text)) return null;
      const all = solve(text);
      if (!all.length) return null;
      const sat = par ? all.filter(PAR[par]) : all;
      if (!sat.length) return null;
      const double = (text.match(/[<>]/g) || []).length === 2;
      // Chỉ hỏi khi chính dấu so sánh quyết định giới hạn (số kế tiếp vẫn tính được nhưng sai)
      const hi = all[all.length - 1] + 1, lo = all[0] - 1;
      const boundHi = hi <= 100 && defined(text, hi);
      const boundLo = lo >= 0 && defined(text, lo);
      const kinds = [];
      if (boundHi) kinds.push('max');
      if (boundLo) kinds.push('min');
      if (double && boundHi && boundLo && sat.length <= 12) kinds.push('count', 'count');
      if (!kinds.length) return null;
      const kind = pick(kinds);
      const ans = kind === 'max' ? sat[sat.length - 1] : kind === 'min' ? sat[0] : sat.length;
      // Khi điền đáp án, mọi phép tính phải không nhớ
      if (kind === 'count' ? !sat.every((x) => holds(text, x, true)) : !holds(text, ans, true)) return null;
      const pw = par ? ` <b>${par}</b>` : '';
      const twoBlanks = text.split('?').length > 2 ? 'Hai ô trống điền <b>cùng một số</b>. ' : '';
      const prompt = (kind === 'count'
        ? `Có bao nhiêu số${pw} điền được vào ô trống?`
        : `${twoBlanks}Tìm số${pw} <b>${kind === 'max' ? 'lớn nhất' : 'bé nhất'}</b> điền vào ô trống:`) + (par ? parityHint(level) : '');
      const opts = kind === 'count' ? near(ans, [all.length]) : choiceFrom(ans, [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10, ans - 10], 4, () => R(Math.max(0, ans - 6), ans + 6));
      return arith(prompt, ans, { visual: expr(text), options: opts, inputChance: 0.35 });
    });
  }

  function compareQuestion(level) {
    if (level < 3) {
      const max = level === 1 ? 10 : pick([20, 100]);
      const tens = max === 100 && Math.random() < 0.4;
      const want = Math.random() < 0.3;
      return attempt(() => {
        const [lt, lv] = side(max, tens), [rt, rv] = side(max, tens);
        if (want && lv !== rv) return null;
        return choice('Chọn dấu thích hợp (&gt;, &lt;, =):', sign(lv, rv), SIGNS, expr(`${lt} ? ${rt}`));
      });
    }
    const L = smartChain(R(2, 3));
    let Rr = smartChain(2);
    if (Math.random() < 0.3) {
      // Dựng vế phải bằng vế trái: r = x + y, tách theo từng chữ số nên không nhớ
      const r = L.result, x = R(0, Math.floor(r / 10)) * 10 + R(0, r % 10);
      Rr = { nums: [x, r - x], ops: ['+'], result: r };
    }
    return attempt(() => {
      return choice('Chọn dấu thích hợp (&gt;, &lt;, =):', sign(L.result, Rr.result), SIGNS, expr(`${chainText(L.nums, L.ops)} ? ${chainText(Rr.nums, Rr.ops)}`));
    });
  }

  G.ineq = (level) => (Math.random() < 0.2 ? compareQuestion(level) : fillQuestion(level));

  // ================= THỬ THÁCH VỀ SỐ: CHẴN / LẺ =================
  const FACTS = [
    ['lớn nhất có một chữ số', (x) => x < 10, 'max'],
    ['bé nhất có hai chữ số', (x) => x >= 10, 'min'],
    ['lớn nhất có hai chữ số', (x) => x >= 10, 'max'],
    ['lớn nhất có hai chữ số khác nhau', (x) => x >= 10 && !sameDigits(x), 'max'],
    ['bé nhất có hai chữ số khác nhau', (x) => x >= 10 && !sameDigits(x), 'min'],
    ['lớn nhất có hai chữ số giống nhau', sameDigits, 'max'],
    ['bé nhất có hai chữ số giống nhau', sameDigits, 'min'],
  ];

  function parityDigits(level) {
    const par = pick(['chẵn', 'lẻ']);
    const p = PAR[par];
    const hint = parityHint(level);
    const v = R(1, level === 1 ? 4 : 6);
    const numOpts = (ans) => choiceFrom(ans, [ans + 1, ans - 1, ans + 2, ans - 2, ans + 10], 4, () => R(Math.max(0, ans - 5), ans + 5));

    if (v === 1) {
      return attempt(() => {
        const [d, f, agg] = pick(FACTS);
        const c = range(0, 99).filter((x) => f(x) && p(x));
        if (!c.length) return null;
        const ans = agg === 'max' ? c[c.length - 1] : c[0];
        return choice(`Số <b>${par}</b> ${d} là:${hint}`, ans, numOpts(ans));
      });
    }
    if (v === 2) {
      const n = R(level === 1 ? 5 : 11, level === 1 ? 20 : 95);
      const rel = pick([['lớn nhất bé hơn', (x) => x < n, 'max'], ['bé nhất lớn hơn', (x) => x > n, 'min'], ['liền sau', (x) => x > n, 'min'], ['liền trước', (x) => x < n, 'max']]);
      const c = range(0, 100).filter((x) => rel[1](x) && p(x));
      const ans = rel[2] === 'max' ? c[c.length - 1] : c[0];
      const text = rel[0].startsWith('liền') ? `Số <b>${par}</b> ${rel[0]} số <b>${n}</b> là:` : `Số <b>${par}</b> ${rel[0]} <b>${n}</b> là:`;
      return arith(text + hint, ans, { options: numOpts(ans), inputChance: 0.3 });
    }
    if (v === 3) {
      const a = R(level === 1 ? 0 : 10, level === 1 ? 10 : 70);
      const b = R(a + 4, Math.min(100, a + (level === 1 ? 10 : 25)));
      const cnt = range(a, b).filter(p).length;
      return arith(`Từ <b>${a}</b> đến <b>${b}</b> có bao nhiêu số <b>${par}</b>? (kể cả ${a} và ${b})${hint}`, cnt, { options: near(cnt, [b - a + 1]), inputChance: 0.3 });
    }
    if (v === 4) {
      return attempt(() => {
        const ds = new Set();
        while (ds.size < 3) ds.add(R(0, 9));
        const digits = [...ds];
        const all = [];
        for (const x of digits) for (const y of digits) if (x !== y && x > 0) all.push(x * 10 + y);
        const c = all.filter(p).sort((a, b) => a - b);
        if (!c.length) return null;
        const big = Math.random() < 0.5;
        const ans = big ? c[c.length - 1] : c[0];
        return choice(`Từ ba chữ số <b>${digits.join(', ')}</b>, lập số <b>${par}</b> có hai chữ số khác nhau <b>${big ? 'lớn nhất' : 'bé nhất'}</b>:${hint}`, ans, choiceFrom(ans, shuffle(all), 4, () => R(10, 99)));
      });
    }
    if (v === 5) {
      const t = R(1, 9);
      const qs = [
        [`Có bao nhiêu số <b>${par}</b> có một chữ số?`, range(0, 9).filter(p).length],
        [`Có bao nhiêu số <b>${par}</b> có hai chữ số mà chữ số hàng chục là <b>${t}</b>?`, range(t * 10, t * 10 + 9).filter(p).length],
        [`Có bao nhiêu số <b>${par}</b> có hai chữ số giống nhau?`, range(10, 99).filter((x) => sameDigits(x) && p(x)).length],
      ];
      if (level >= 2) qs.push([`Có bao nhiêu số <b>${par}</b> có hai chữ số?`, range(10, 99).filter(p).length]);
      const [text, ans] = pick(qs);
      return arith(text + hint, ans, { options: near(ans, [ans * 2, 10, 9]), inputChance: 0.3 });
    }
    // v === 6: tổng hai chữ số + chẵn lẻ
    return attempt(() => {
      const s = R(3, level === 3 ? 15 : 9);
      const c = range(10, 99).filter((x) => Math.floor(x / 10) + (x % 10) === s && p(x));
      if (!c.length) return null;
      const big = Math.random() < 0.5;
      const ans = big ? c[c.length - 1] : c[0];
      return choice(`Số <b>${par}</b> có hai chữ số <b>${big ? 'lớn nhất' : 'bé nhất'}</b> mà tổng hai chữ số bằng <b>${s}</b> là:${hint}`, ans, choiceFrom(ans, [ans + 1, ans - 1, ans + 9, ans - 9, ans + 2], 4, () => R(10, 99)));
    });
  }

  function digits3() {
    const v = R(1, 4);
    if (v === 1) {
      const s = R(2, 17);
      const cnt = range(10, 99).filter((x) => Math.floor(x / 10) + (x % 10) === s).length;
      return arith(`Có bao nhiêu số có hai chữ số mà tổng hai chữ số bằng <b>${s}</b>?`, cnt, { options: near(cnt, [s, s + 1]), inputChance: 0.3 });
    }
    if (v === 2) {
      const d = R(1, 8);
      const c = range(10, 99).filter((x) => Math.floor(x / 10) - (x % 10) === d);
      const big = Math.random() < 0.5;
      const ans = big ? c[c.length - 1] : c[0];
      return choice(`Số <b>${big ? 'lớn nhất' : 'bé nhất'}</b> có hai chữ số mà chữ số hàng chục <b>hơn</b> chữ số hàng đơn vị <b>${d}</b> đơn vị là:`, ans,
        choiceFrom(ans, [ans + 1, ans - 1, ans + 10, ans - 10, (ans % 10) * 10 + Math.floor(ans / 10)], 4, () => R(10, 99)));
    }
    if (v === 3) {
      const d = R(1, 8);
      const cnt = range(10, 99).filter((x) => Math.abs(Math.floor(x / 10) - (x % 10)) === d).length;
      return arith(`Có bao nhiêu số có hai chữ số mà hai chữ số hơn kém nhau <b>${d}</b> đơn vị?`, cnt, { options: near(cnt, [cnt * 2, 10 - d]), inputChance: 0.2 });
    }
    // v === 4: số lớn nhất / bé nhất thỏa nhiều điều kiện
    return attempt(() => {
      const a = R(20, 70), b = a + R(10, 25);
      const t = R(1, 9);
      const c = range(a + 1, b - 1).filter((x) => x % 10 === t % 10);
      if (!c.length) return null;
      const big = Math.random() < 0.5;
      const ans = big ? c[c.length - 1] : c[0];
      return arith(`Tìm số <b>${big ? 'lớn nhất' : 'bé nhất'}</b> có chữ số hàng đơn vị là <b>${t % 10}</b>, lớn hơn <b>${a}</b> và bé hơn <b>${b}</b>.`, ans,
        { options: choiceFrom(ans, [ans + 10, ans - 10, ans + 1, ans - 1], 4, () => R(a, b)), inputChance: 0.3 });
    });
  }

  const oldDigits = G.digits;
  G.digits = (level) => {
    const r = Math.random();
    if (r < (level === 1 ? 0.3 : 0.4)) return parityDigits(level);
    if (level === 3 && r < 0.75) return digits3();
    return oldDigits(Math.min(level, 2));
  };

  // ================= QUY LUẬT DÃY SỐ =================
  function pattern3(level) {
    const v = R(1, level === 2 ? 2 : 5);
    if (v === 1) {
      // Dãy số chẵn / số lẻ: số thứ k
      const par = pick(['chẵn', 'lẻ']);
      const k = R(level === 2 ? 6 : 10, level === 2 ? 12 : 40);
      const ans = par === 'chẵn' ? 2 * k : 2 * k - 1;
      const head = par === 'chẵn' ? '2, 4, 6, 8' : '1, 3, 5, 7';
      return arith(`Dãy các số <b>${par}</b>: ${head}, … Số thứ <b>${k}</b> của dãy là:`, ans, { options: choiceFrom(ans, [ans + 1, ans - 1, ans + 2, ans - 2, k], 4) });
    }
    if (v === 2) {
      // Dãy chẵn / lẻ có bao nhiêu số
      const par = pick(['chẵn', 'lẻ']);
      let a = R(1, 50), b = a + R(10, 40);
      if (PAR[par](a) === false) a++;
      if (PAR[par](b) === false) b--;
      if (b > 100) return pattern3(level);
      const cnt = (b - a) / 2 + 1;
      return arith(`Dãy các số <b>${par}</b> ${a}, ${a + 2}, ${a + 4}, …, ${b} có tất cả bao nhiêu số?`, cnt, { options: near(cnt, [b - a, (b - a) / 2]) });
    }
    if (v === 3) {
      // Bước nhảy lớn, tăng hoặc giảm, ô trống bất kỳ
      return attempt(() => {
        const d = pick([11, 12, 15, 20, 21, 25]);
        const down = Math.random() < 0.5;
        const len = 5;
        const span = d * (len - 1);
        if (span > 100) return null;
        const start = down ? R(span, 100) : R(0, 100 - span);
        const terms = range(0, len - 1).map((i) => (down ? start - i * d : start + i * d));
        const blank = R(1, len - 1);
        const ans = terms[blank];
        return arith('Điền số còn thiếu vào dãy số:', ans, { visual: expr(terms.map((t, i) => (i === blank ? '?' : t)).join(',  ')), options: choiceFrom(ans, [ans + 1, ans - 1, ans + 10, ans - 10, ans + d], 4) });
      });
    }
    if (v === 4) {
      // Xen kẽ: +a, -b
      return attempt(() => {
        const a = R(3, 9), b = R(1, a - 1), s = R(5, 30);
        const terms = [s];
        for (let i = 1; i < 7; i++) terms.push(i % 2 ? terms[i - 1] + a : terms[i - 1] - b);
        if (terms[6] > 100) return null;
        return arith('Tìm số tiếp theo của dãy số:', terms[6], { visual: expr(`${terms.slice(0, 6).join(',  ')},  ?`), options: choiceFrom(terms[6], [terms[6] - a - b, terms[5] - b, terms[6] + 1, terms[6] - 1], 4) });
      });
    }
    // v === 5: khoảng cách tăng 2, 4, 6, ... hoặc 1, 3, 5, ...
    return attempt(() => {
      const s = R(1, 20), d0 = R(1, 3);
      const terms = [s];
      for (let i = 0; i < 6; i++) terms.push(terms[i] + d0 + 2 * i);
      if (terms[6] > 100) return null;
      const blank = pick([3, 4, 5, 6]);
      const ans = terms[blank];
      const shown = terms.slice(0, Math.max(blank + 1, 6));
      return arith('Điền số còn thiếu vào dãy số:', ans, { visual: expr(shown.map((t, i) => (i === blank ? '?' : t)).join(',  ')), options: near(ans, [ans + 2, ans - 2]) });
    });
  }
  const oldPattern = G.pattern;
  G.pattern = (level) => {
    if (level === 3) return Math.random() < 0.75 ? pattern3(3) : oldPattern(2);
    if (level === 2 && Math.random() < 0.3) return pattern3(2);
    return oldPattern(level);
  };

  // ================= TÍNH NHẨM NHIỀU SỐ =================
  const oldChain = G.chain3;
  G.chain3 = (level) => {
    if (level < 3) return oldChain(level);
    const c = smartChain(pick([3, 4, 4, 5]));
    return arith('Tính:', c.result, { visual: expr(`${chainText(c.nums, c.ops)} = ?`), options: choiceFrom(c.result, [c.result + 10, c.result - 10, c.result + 1, c.result - 1], 4) });
  };

  // ================= TÌM SỐ, ĐIỀN DẤU =================
  const oldMissing = G.missing;
  G.missing = (level) => {
    if (level < 3) return oldMissing(level);
    const v = R(1, 4);
    if (v === 1) {
      const c = smartChain(pick([2, 3, 3, 4]));
      const blank = R(0, c.nums.length - 1);
      const ans = c.nums[blank];
      return arith('Điền số thích hợp vào ô trống:', ans, { visual: expr(`${chainText(c.nums, c.ops, blank)} = ${c.result}`), options: choiceFrom(ans, [ans + 10, ans - 10, ans + 1, ans - 1, c.result], 4) });
    }
    if (v === 2) {
      // Hai dấu, chỉ một cách đúng
      return attempt(() => {
        const c = smartChain(3);
        const combos = [['+', '+'], ['+', '-'], ['-', '+'], ['-', '-']];
        const ok = combos.filter(([o1, o2]) => {
          let x = o1 === '+' ? c.nums[0] + c.nums[1] : c.nums[0] - c.nums[1];
          x = o2 === '+' ? x + c.nums[2] : x - c.nums[2];
          return x === c.result;
        });
        if (ok.length !== 1) return null;
        const lbl = (o) => `${o[0]} và ${o[1]}`;
        return choice('Điền dấu <b>+</b> hoặc <b>-</b> vào các ô trống (theo thứ tự):', lbl(c.ops), combos.map(lbl), expr(`${c.nums[0]} ? ${c.nums[1]} ? ${c.nums[2]} = ${c.result}`));
      }, 300);
    }
    if (v === 3) {
      // Hai vế: A + B = C - ?  hoặc  A - B = ? - C ...
      return attempt(() => {
        const L = smartChain(2), r = L.result;
        if (Math.random() < 0.5) {
          const c = R(r, 99), ans = c - r;
          if (!nb(c, r) || !nb(c, ans) || ans < 1) return null;
          return arith('Điền số thích hợp vào ô trống:', ans, { visual: expr(`${chainText(L.nums, L.ops)} = ${c} - ?`), options: near(ans, [r, ans + 10]) });
        }
        const c = R(1, 99 - r), ans = r + c;
        if (!nc(r, c) || ans > 99) return null;
        return arith('Điền số thích hợp vào ô trống:', ans, { visual: expr(`${chainText(L.nums, L.ops)} = ? - ${c}`), options: near(ans, [r, ans - 10]) });
      });
    }
    // v === 4: các ô trống cùng một số tròn chục / có hai chữ số
    const k = pick([2, 3]);
    const x = k === 2 ? pick([R(10, 44), R(1, 4) * 10 + R(0, 4)]) : R(10, 33);
    if (!nc(x, x) || (k === 3 && !nc(2 * x, x))) return G.missing(3);
    return arith('Các ô trống điền <b>cùng một số</b>. Số đó là:', x, { visual: expr(`${Array(k).fill('?').join(' + ')} = ${x * k}`), options: near(x, [x * k, x + 10]), inputChance: 0.4 });
  };

  // ================= ĐẾM HÌNH =================
  function gridSVG(rows, cols) {
    const c = 60;
    let s = `<rect x="10" y="10" width="${cols * c}" height="${rows * c}" ${ST} fill="#fff3e0"/>`;
    for (let i = 1; i < cols; i++) s += `<line x1="${10 + i * c}" y1="10" x2="${10 + i * c}" y2="${10 + rows * c}" ${ST}/>`;
    for (let j = 1; j < rows; j++) s += `<line x1="10" y1="${10 + j * c}" x2="${10 + cols * c}" y2="${10 + j * c}" ${ST}/>`;
    return svgWrap(cols * c + 20, rows * c + 20, s);
  }
  const C2 = (n) => (n * (n - 1)) / 2;
  const oldShapes = G.countShapes;
  G.countShapes = (level) => {
    if (level < 3) return oldShapes(level);
    const v = R(1, 6);
    let svg, ans, what;
    if (v === 1) { const k = 3; svg = fanSVG(k, false); ans = ((k + 1) * (k + 2)) / 2; what = 'hình tam giác'; }
    else if (v === 2) { const k = R(2, 3); svg = fanSVG(k, true); ans = (k + 1) * (k + 2); what = 'hình tam giác'; }
    else if (v === 3) { const k = R(4, 5); svg = stripSVG(k); ans = (k * (k + 1)) / 2; what = 'hình chữ nhật'; }
    else if (v === 4) { const n = R(5, 6); svg = segmentsSVG(n); ans = C2(n); what = 'đoạn thẳng'; }
    else if (v === 5) { svg = gridSVG(2, 3); ans = C2(3) * C2(4); what = 'hình chữ nhật (kể cả hình vuông)'; }
    else { svg = gridSVG(2, 3); ans = 6 + 2; what = 'hình vuông'; }
    return arith(`Hình bên có bao nhiêu <b>${what}</b>?`, ans, {
      visual: `<div class="figure-wrap">${svg}</div>`, options: choiceFrom(ans, [ans + 1, ans - 1, ans + 2, ans - 2, ans + 4], 4), inputChance: 0.2,
    });
  };

  // ================= TOÁN ĐỐ =================
  function word3() {
    const [n1, n2] = twoNames();
    const tpl = [
      () => { const c = smartChain(2); return c.ops[0] === '+'
        ? [`Thư viện có ${c.nums[0]} quyển truyện, mua thêm ${c.nums[1]} quyển. Hỏi thư viện có tất cả bao nhiêu quyển truyện?`, c.result, 'quyển']
        : [`Cửa hàng có ${c.nums[0]} quả bóng, đã bán ${c.nums[1]} quả. Hỏi cửa hàng còn lại bao nhiêu quả bóng?`, c.result, 'quả']; },
      () => { const c = smartChain(3); const o = c.ops;
        if (o[0] !== '-' || o[1] !== '-') return null;
        return [`Một quyển sách có ${c.nums[0]} trang. ${n1} đã đọc ${c.nums[1]} trang, hôm nay đọc thêm ${c.nums[2]} trang. Hỏi còn bao nhiêu trang chưa đọc?`, c.result, 'trang']; },
      () => { const c = smartChain(3); const o = c.ops;
        if (o[0] !== '+' || o[1] !== '-') return null;
        return [`Trên xe buýt có ${c.nums[0]} người. Đến bến, có ${c.nums[1]} người lên và ${c.nums[2]} người xuống. Hỏi trên xe còn bao nhiêu người?`, c.result, 'người']; },
      () => { const n = R(15, 45); const ans = range(0, n - 1).filter(PAR['chẵn']).pop();
        return [`Số học sinh lớp 1A là số chẵn lớn nhất bé hơn ${n}. Hỏi lớp 1A có bao nhiêu học sinh?`, ans, 'học sinh']; },
      () => { const a = R(5, 45) * 2; return [`${n1} nghĩ một số lẻ. Số đó lớn hơn ${a} và bé hơn ${a + 3}. Hỏi ${n1} nghĩ số nào?`, a + 1, '']; },
      () => { const x = R(2, 15), y = x + R(2, 15); return [`Các bạn xếp hàng. ${n1} đứng thứ ${x}, ${n2} đứng thứ ${y} tính từ đầu hàng. Hỏi giữa ${n1} và ${n2} có bao nhiêu bạn?`, y - x - 1, 'bạn']; },
      () => { const x = R(5, 20), y = R(5, 20); return !nc(x, y) ? null : [`${n1} đứng thứ ${x} tính từ đầu hàng và thứ ${y} tính từ cuối hàng. Hỏi hàng có bao nhiêu bạn?`, x + y - 1, 'bạn']; },
      () => { const a = R(2, 4) * 10 + R(0, 4), b = R(1, 4) * 10 + R(0, 4); return nc(a, b) && nc(a, a + b)
        ? [`${n1} có ${a} nhãn vở. ${n2} có nhiều hơn ${n1} ${b} nhãn vở. Hỏi cả hai bạn có bao nhiêu nhãn vở?`, a + a + b, 'nhãn vở'] : null; },
      () => { const g = R(2, 5), c = R(1, 3); return [`Trong sân có ${g} con gà và ${c} con chó. Hỏi có tất cả bao nhiêu cái chân? (gà có 2 chân, chó có 4 chân)`, g * 2 + c * 4, 'cái chân']; },
      () => { const w = R(1, 2), d = R(1, 6); return [`Bố đi công tác ${w} tuần lễ và ${d} ngày. Hỏi bố đi công tác tất cả bao nhiêu ngày?`, w * 7 + d, 'ngày']; },
    ];
    const [text, ans, unit] = attempt(() => pick(tpl)());
    const q = arith(text, ans, { unit, inputChance: 0.5, options: near(ans, [ans + 10]) });
    q.long = true;
    return q;
  }
  const oldWord = G.wordAdv;
  G.wordAdv = (level) => (level === 3 ? (Math.random() < 0.6 ? word3() : oldWord(2)) : oldWord(level));

  App.gen.challenge = { solve, holds, evalSide };
})();
