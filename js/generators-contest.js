// TOÁN TƯ DUY & LUYỆN THI QUỐC TẾ (Kangaroo, TIMO, HKIMO, SASMO) cho lớp 1, lớp 2.
// Chia theo 5 mảng như đề TIMO / HKIMO: Tư duy logic, Số học, Lý thuyết số, Hình học, Tổ hợp.
// Cũng gồm các dạng hay gặp trong đề khảo sát của các trường như Archimedes, Ngôi Sao:
// tìm số bằng cách tính ngược, tuổi, điền số vào hình chữ thập, so sánh biểu thức nhiều số.
// Câu hỏi là câu MỚI do máy sinh theo dạng bài; đáp án luôn được TÍNH (hoặc thử mọi khả năng), không chép từ đề.
// Độ khó d = 1..4: lớp 1 dùng d = mức (1..3), lớp 2 dùng d = mức + 1 (2..4).
(function () {
  const { R, pick, shuffle, esc } = App.util;
  const { choiceFrom, arith, choice, NAMES, DAYS } = App.gen.helpers;
  const { retry, near } = App.gen.adv;

  const long = (q) => ((q.long = true), q);
  const num = (prompt, ans, o = {}) => long(arith(prompt, ans, { options: near(ans, o.extra || []), inputChance: 0.5, ...o }));
  const names = (k) => shuffle(NAMES).slice(0, k);
  const lines = (arr) => `<div class="eq-lines">${arr.map((s) => `<div>${esc(s)}</div>`).join('')}</div>`;
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const digitsOf = (n) => String(n).split('').map(Number);
  const choose2 = (n) => (n * (n - 1)) / 2;
  const svg = (w, h, body, maxW = w) => `<div class="figure-wrap"><svg class="figure" viewBox="0 0 ${w} ${h}" width="${maxW}" style="max-width:100%">${body}</svg></div>`;
  function variant(d, table) {
    const ok = [];
    for (const [ds, f, w = 1] of table) if (ds.includes(d)) for (let i = 0; i < w; i++) ok.push(f);
    return pick(ok)(d);
  }

  // ======================= 1. TƯ DUY LOGIC =======================
  const ATTR = [
    ['cao hơn', 'cao nhất', 'thấp nhất'],
    ['nặng hơn', 'nặng nhất', 'nhẹ nhất'],
    ['chạy nhanh hơn', 'chạy nhanh nhất', 'chạy chậm nhất'],
    ['có nhiều kẹo hơn', 'có nhiều kẹo nhất', 'có ít kẹo nhất'],
  ];
  function ranking(d) {
    const k = d <= 2 ? 3 : 4;
    const order = names(k); // order[0] đứng đầu (cao nhất...)
    const [more, most, least] = pick(ATTR);
    const clues = shuffle(range(0, k - 2).map((i) => `${order[i]} ${more} ${order[i + 1]}.`));
    const asks = [['nhất', 0, most], ['bét', k - 1, least]];
    if (d >= 3) asks.push(['nhì', 1, null]);
    const [, idx, word] = pick(asks);
    const prompt = word ? `Ai <b>${word}</b>?` : `Ai đứng <b>thứ hai</b> nếu xếp từ bạn ${most} đến bạn ${least}?`;
    return long(choice(`${clues.join(' ')}<br>${prompt}`, order[idx], shuffle([...order])));
  }
  function between(d) {
    const [a, b, c] = names(3);
    const k = R(1, d + 2);
    const ans = 3 * k + 3;
    return num(`Ba bạn đi câu cá. ${b} câu được nhiều hơn ${a} nhưng ít hơn ${c}. ${a} nói: "Tớ câu được ít nhất ${k} con." ${c} nói: "Tớ câu được không quá ${k + 2} con." Hỏi cả ba bạn câu được bao nhiêu con cá?`, ans, { extra: [k + 1, 3 * k, ans + 3] });
  }
  function queue(d) {
    const who = pick(NAMES);
    const v = d === 1 ? 1 : R(1, d >= 3 ? 3 : 2);
    if (v === 1) {
      const a = R(2, 4 + d * 2), b = R(2, 4 + d * 2);
      return num(`Các bạn xếp thành một hàng dọc. ${who} đứng thứ <b>${a}</b> tính từ đầu hàng và thứ <b>${b}</b> tính từ cuối hàng. Hỏi hàng có bao nhiêu bạn?`, a + b - 1, { extra: [a + b, a + b - 2] });
    }
    if (v === 2) {
      const n = R(8, 10 + d * 4), a = R(2, n - 1);
      return num(`Hàng có <b>${n}</b> bạn. ${who} đứng thứ <b>${a}</b> tính từ đầu hàng. Hỏi ${who} đứng thứ mấy tính từ cuối hàng?`, n - a + 1, { extra: [n - a, n - a + 2] });
    }
    const [x, y] = names(2);
    const a = R(2, 6), k = R(2, 6);
    return num(`${x} đứng thứ <b>${a}</b> tính từ đầu hàng. Giữa ${x} và ${y} có <b>${k}</b> bạn, ${y} đứng sau ${x}. Hỏi ${y} đứng thứ mấy tính từ đầu hàng?`, a + k + 1, { extra: [a + k, a + k + 2] });
  }
  function age(d) {
    const [x, y] = names(2);
    if (d === 1) {
      const a = R(5, 9), n = R(1, 5);
      return Math.random() < 0.5
        ? num(`Năm nay ${x} ${a} tuổi. Hỏi ${n} năm nữa ${x} bao nhiêu tuổi?`, a + n)
        : num(`Năm nay ${x} ${a + n} tuổi. Hỏi ${n} năm trước ${x} bao nhiêu tuổi?`, a);
    }
    if (d === 2) {
      const b = R(2, 5), c = R(5, 12);
      return num(`${x} hơn ${y} ${b} tuổi. Khi ${y} ${c} tuổi thì ${x} bao nhiêu tuổi?`, c + b, { extra: [c, c - b] });
    }
    if (d === 3) {
      const a = R(6, 12), b = R(2, 5), n = R(2, 6);
      const ans = a + (a - b) + 2 * n;
      return num(`Năm nay ${x} ${a} tuổi, em ${x} kém ${x} ${b} tuổi. Hỏi ${n} năm nữa tổng số tuổi của hai anh em là bao nhiêu?`, ans, { extra: [ans - n, ans - 2 * n] });
    }
    return retry(() => {
      const yb = R(3, 12), b = R(2, 8), s = yb * 2 + b;
      return num(`Tổng số tuổi của hai anh em là <b>${s}</b>. Anh hơn em <b>${b}</b> tuổi. Hỏi anh bao nhiêu tuổi?`, yb + b, { extra: [yb, s - b] });
    });
  }
  function backwards(d) {
    const who = pick(NAMES);
    if (d === 1) {
      return retry(() => {
        const x = R(1, 9), a = R(1, 9 - x || 1), b = R(1, x + a);
        const c = x + a - b;
        if (x + a > 10 || c < 0) return null;
        return num(`Lấy một số cộng với <b>${a}</b> rồi trừ đi <b>${b}</b> thì được <b>${c}</b>. Số đó là bao nhiêu?`, x, { extra: [c + a + b, c] });
      });
    }
    if (d === 2) {
      const x = R(10, 40), a = R(2, 9), b = R(5, 20);
      return num(`${who} có một số viên bi. ${who} cho bạn ${a} viên, sau đó được mẹ cho thêm ${b} viên thì có tất cả ${x - a + b} viên. Hỏi lúc đầu ${who} có bao nhiêu viên bi?`, x, { extra: [x - a + b - b - a, x + 2 * a] });
    }
    if (d === 3) {
      const x = R(2, 10), a = R(1, 20);
      return num(`Lấy một số nhân với <b>2</b> rồi cộng thêm <b>${a}</b> thì được <b>${2 * x + a}</b>. Tìm số đó.`, x, { extra: [2 * x, 2 * x + 1, x + 1] });
    }
    const left = R(3, 15), give = R(1, 5), x = (left + give) * 2;
    return num(`${who} cho em một nửa số nhãn vở, rồi cho bạn thêm ${give} cái thì còn lại ${left} cái. Hỏi lúc đầu ${who} có bao nhiêu nhãn vở?`, x, { extra: [left + give, (left - give) * 2, x + 2] });
  }
  function weekday(d) {
    const t = R(0, 6), n = d === 1 ? R(1, 6) : d === 2 ? R(7, 14) : R(10, 30);
    const back = d >= 3 && Math.random() < 0.4;
    const ans = DAYS[(((t + (back ? -n : n)) % 7) + 7) % 7];
    return long(choice(`Hôm nay là <b>${DAYS[t]}</b>. Hỏi <b>${n} ngày ${back ? 'trước' : 'nữa'}</b> là thứ mấy?`, ans, choiceFrom(ans, DAYS, 4)));
  }
  function worstCase() {
    const a = R(3, 8), b = R(3, 8);
    const [c1, c2] = shuffle(['đỏ', 'xanh', 'vàng']).slice(0, 2);
    const v = R(1, 3);
    if (v === 1) return num(`Trong hộp có ${a} viên bi ${c1} và ${b} viên bi ${c2}. Không nhìn vào hộp, phải lấy ra ít nhất bao nhiêu viên bi để chắc chắn có <b>1 viên bi ${c1}</b>?`, b + 1, { extra: [b, a + 1, 2] });
    if (v === 2) return num(`Trong hộp có ${a} viên bi ${c1} và ${b} viên bi ${c2}. Không nhìn vào hộp, phải lấy ra ít nhất bao nhiêu viên bi để chắc chắn có <b>2 viên cùng màu</b>?`, 3, { extra: [2, 4, a + 1] });
    return num(`Trong hộp có ${a} viên bi ${c1} và ${b} viên bi ${c2}. Không nhìn vào hộp, phải lấy ra ít nhất bao nhiêu viên bi để chắc chắn có <b>đủ cả hai màu</b>?`, Math.max(a, b) + 1, { extra: [Math.min(a, b) + 1, 2, a + b] });
  }
  function oddOne(d) {
    const v = d === 1 ? 1 : R(1, 3);
    let same, diff, why;
    if (v === 1) {
      const even = Math.random() < 0.5;
      const pool = range(1, d === 1 ? 20 : 99);
      same = shuffle(pool.filter((x) => x % 2 === (even ? 0 : 1))).slice(0, 3);
      diff = pick(pool.filter((x) => x % 2 === (even ? 1 : 0)));
      why = `các số còn lại đều là số ${even ? 'chẵn' : 'lẻ'}`;
    } else if (v === 2) {
      same = shuffle(range(1, 9)).slice(0, 3).map((t) => t * 10);
      diff = pick(range(11, 99).filter((x) => x % 10 && x % 2 === 0));
      why = 'các số còn lại đều là số tròn chục';
    } else {
      const s = R(5, 9);
      const pool = range(10, 99).filter((x) => Math.floor(x / 10) + (x % 10) === s);
      same = shuffle(pool).slice(0, 3);
      diff = pick(range(10, 99).filter((x) => Math.floor(x / 10) + (x % 10) !== s && x % 2 === same[0] % 2));
      why = `các số còn lại có tổng hai chữ số bằng ${s}`;
    }
    return choice('Số nào <b>khác</b> các số còn lại?', diff, shuffle([...same, diff]).map(String));
  }
  const LOGIC = (d) => variant(d, [
    [[1, 2, 3, 4], ranking, 2],
    [[2, 3, 4], between],
    [[1, 2, 3, 4], queue, 2],
    [[1, 2, 3, 4], age, 2],
    [[1, 2, 3, 4], backwards, 2],
    [[1, 2, 3, 4], weekday],
    [[3, 4], worstCase],
    [[1, 2, 3], oddOne],
  ]);

  // ======================= 2. SỐ HỌC =======================
  const FRUITS = ['🍎', '🍌', '🍇', '🍓', '🍐', '🍒'];
  function symbols(d) {
    return retry(() => {
      const [p, q, r] = shuffle(FRUITS).slice(0, 3);
      const max = d === 1 ? 5 : d === 2 ? 9 : 20;
      const a = R(1, max), b = R(1, max), c = R(1, max);
      if (d === 1) {
        if (a + b > 10) return null;
        return num('Mỗi hình biểu thị một số. Hình ' + q + ' là số mấy?', b, { visual: lines([`${p} + ${p} = ${2 * a}`, `${p} + ${q} = ${a + b}`]) });
      }
      if (d === 2) {
        if (a + b > 20 || b + c > 20) return null;
        return num('Mỗi hình biểu thị một số. Hình ' + r + ' là số mấy?', c, { visual: lines([`${p} + ${p} = ${2 * a}`, `${p} + ${q} = ${a + b}`, `${q} + ${r} = ${b + c}`]) });
      }
      if (d === 3) {
        if (3 * a > 30 || a + b > 30 || b + c > 30) return null;
        return num(`Mỗi hình biểu thị một số. Tính ${r} + ${p}.`, c + a, { visual: lines([`${p} + ${p} + ${p} = ${3 * a}`, `${p} + ${q} = ${a + b}`, `${q} + ${r} = ${b + c}`]), extra: [c, a, b + c] });
      }
      if (a + b + c > 50 || a + c > 30) return null;
      return num(`Mỗi hình biểu thị một số. Hình ${q} là số mấy?`, b, { visual: lines([`${p} + ${q} + ${r} = ${a + b + c}`, `${p} + ${r} = ${a + c}`]), extra: [a + c, a + b + c - a] });
    });
  }
  function balance(d) {
    const [big, mid, small] = pick([['🐘', '🦁', '🦆'], ['🐊', '🐶', '🐥'], ['🐻', '🐱', '🐭']]);
    const k1 = d <= 2 ? 2 : R(2, 3), k2 = d === 1 ? 2 : R(2, d >= 3 ? 5 : 3);
    const vis = lines([`1 ${big} nặng bằng ${k1} ${mid}`, `1 ${mid} nặng bằng ${k2} ${small}`]);
    if (d >= 4 && Math.random() < 0.5) {
      const n = R(2, 3);
      return num(`Hỏi <b>${n} ${big}</b> nặng bằng bao nhiêu ${small}?`, n * k1 * k2, { visual: vis, extra: [n * k1, n * (k1 + k2)] });
    }
    return num(`Hỏi 1 ${big} nặng bằng bao nhiêu ${small}?`, k1 * k2, { visual: vis, extra: [k1 + k2, k1 * k2 + 1] });
  }
  function seq(d) {
    let s, ans;
    const v = d === 1 ? R(1, 2) : d === 2 ? R(1, 3) : R(2, 5);
    if (v === 1) {
      const st = R(1, 9), step = pick(d === 1 ? [1, 2, 10] : [2, 3, 4, 5, 10]);
      s = range(0, 4).map((i) => st + i * step);
      ans = st + 5 * step;
    } else if (v === 2) {
      const step = pick([2, 3, 5]), st = R(5 * step + 1, 45);
      s = range(0, 4).map((i) => st - i * step);
      ans = st - 5 * step;
    } else if (v === 3) {
      const st = R(1, 10), u = R(2, 5), w = R(1, u - 1);
      s = [st];
      for (let i = 1; i < 6; i++) s.push(s[i - 1] + (i % 2 ? u : -w));
      ans = s.pop();
    } else if (v === 4) {
      const st = R(1, 5), g = R(1, 2);
      s = [st];
      for (let i = 1; i < 6; i++) s.push(s[i - 1] + g * i);
      ans = s.pop();
    } else {
      const st = pick([1, 2, 3]);
      s = range(0, 4).map((i) => st * 2 ** i);
      ans = st * 32;
    }
    return num('Tìm số tiếp theo của dãy số:', ans, { visual: `<div class="big-expr">${s.join(', ')}, ?</div>`.replace('?', '<span class="blank">?</span>') });
  }
  function quickSum(d) {
    if (d === 1) {
      return retry(() => {
        const a = R(1, 9), b = R(1, 9), c = 10 - a, e = 10 - b;
        if (a + c + b + e !== 20) return null;
        const terms = shuffle([a, b, c, e]);
        return num('Tính nhanh:', 20, { visual: `<div class="big-expr">${terms.join(' + ')} = <span class="blank">?</span></div>`, extra: [19, 21, 18] });
      });
    }
    if (d === 2) {
      const n = pick([5, 6, 7, 8, 9, 10]);
      const ans = (n * (n + 1)) / 2;
      return num('Tính nhanh:', ans, { visual: `<div class="big-expr">${range(1, n).join(' + ')} = <span class="blank">?</span></div>`, extra: [ans - n, ans + 1] });
    }
    if (d === 3) {
      const n = pick([6, 8, 10]);
      const terms = range(1, n).reverse().map((x, i) => (i ? (i % 2 ? ' - ' : ' + ') : '') + x).join('');
      return num('Tính nhanh:', n / 2, { visual: `<div class="big-expr">${terms} = <span class="blank">?</span></div>`, extra: [n, 0, n / 2 + 1] });
    }
    const a = R(11, 20), n = 5;
    const ans = range(a, a + n - 1).reduce((x, y) => x + y, 0);
    return num('Tính nhanh:', ans, { visual: `<div class="big-expr">${range(a, a + n - 1).join(' + ')} = <span class="blank">?</span></div>`, extra: [ans + 10, ans - 10] });
  }
  // Hình chữ thập: hàng ngang 3 ô, cột dọc 3 ô, chung ô giữa
  function crossHTML(cells) {
    // cells: [left, center, right, top, bottom]
    const c = (v) => `<div class="cx-cell ${v === '?' ? 'q' : ''}">${v === '' ? '' : v}</div>`;
    return `<div class="cross">
      <div></div>${c(cells[3])}<div></div>
      ${c(cells[0])}${c(cells[1])}${c(cells[2])}
      <div></div>${c(cells[4])}<div></div></div>`;
  }
  function cross(d) {
    if (d <= 2 || Math.random() < 0.4) {
      const a = d <= 2 ? 1 : R(1, 4);
      const nums = range(a, a + 4);
      const c = pick([nums[0], nums[2], nums[4]]);
      const S = (nums.reduce((x, y) => x + y, 0) + c) / 2;
      return long(arith(`Điền các số ${nums.join(', ')} vào hình chữ thập (mỗi số một lần) sao cho tổng ba số hàng ngang và tổng ba số cột dọc đều bằng <b>${S}</b>. Số ở <b>ô giữa</b> là số nào?`, c,
        { visual: crossHTML(['', '?', '', '', '']), options: nums.map(String), inputChance: 0.3 }));
    }
    const S = R(12, 30), cen = R(2, 9), l = R(1, S - cen - 1), t = R(1, S - cen - 1);
    const r = S - cen - l, b = S - cen - t;
    const askRow = Math.random() < 0.5;
    const cells = askRow ? [l, cen, '?', t, b] : [l, cen, r, t, '?'];
    return num(`Tổng ba số hàng ngang bằng tổng ba số cột dọc. Số ở ô có dấu ? là số nào?`, askRow ? r : b, { visual: crossHTML(cells), extra: [askRow ? b : r] });
  }
  function carrots() {
    const a = pick([10, 5, 2]), b = pick([2, 3]), k = R(1, 6);
    const ans = (7 - k) * a;
    return num(`Mỗi ngày, thỏ ăn hoặc <b>${a} củ cà rốt</b>, hoặc <b>${b} bắp cải</b> (không ăn cả hai). Tuần trước thỏ ăn ${k * b} bắp cải. Hỏi tuần trước thỏ ăn bao nhiêu củ cà rốt?`, ans, { extra: [7 * a, k * a, ans + a] });
  }
  const ARITH = (d) => variant(d, [
    [[1, 2, 3, 4], symbols, 2],
    [[1, 2, 3, 4], balance],
    [[1, 2, 3, 4], seq, 2],
    [[1, 2, 3, 4], quickSum],
    [[1, 2, 3, 4], cross],
    [[3, 4], carrots],
  ]);

  // ======================= 3. LÝ THUYẾT SỐ =======================
  function digitSet(d) {
    const D = d === 1 ? shuffle([1, 2, 3, 4, 5]).slice(0, 2).sort() : shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3).sort();
    const distinct = d >= 4 && Math.random() < 0.5;
    let lo = 10, hi = 99, rangeTxt = 'có hai chữ số';
    if (d >= 3 && Math.random() < 0.6) {
      lo = R(10, 40); hi = R(lo + 10, 99);
      rangeTxt = `lớn hơn ${lo} và bé hơn hoặc bằng ${hi}`;
    }
    const ok = range(lo === 10 ? 10 : lo + 1, hi).filter((x) => digitsOf(x).every((g) => D.includes(g)) && (!distinct || new Set(digitsOf(x)).size === digitsOf(x).length));
    return num(`Có bao nhiêu số ${rangeTxt} mà chỉ viết bằng các chữ số <b>${D.join(', ')}</b>${distinct ? ' (các chữ số khác nhau)' : ' (được viết lặp lại)'}?`, ok.length, { extra: [ok.length + 2, D.length] });
  }
  function digitCount(d) {
    const n = d <= 2 ? R(10, 25) : R(15, 60);
    if (d <= 3 || Math.random() < 0.5) {
      const ans = range(1, n).reduce((s, x) => s + String(x).length, 0);
      return num(`Viết các số từ <b>1</b> đến <b>${n}</b> thì phải viết tất cả bao nhiêu chữ số?`, ans, { extra: [n, ans - 9, 2 * n] });
    }
    const dg = R(1, 5);
    const ans = range(1, n).reduce((s, x) => s + digitsOf(x).filter((g) => g === dg).length, 0);
    return num(`Viết các số từ <b>1</b> đến <b>${n}</b>, chữ số <b>${dg}</b> được viết bao nhiêu lần?`, ans, { extra: [ans - 1, ans + 2] });
  }
  function digitSum(d) {
    const k = d === 1 ? R(2, 5) : R(3, 15);
    const ok = range(10, 99).filter((x) => Math.floor(x / 10) + (x % 10) === k);
    if (d >= 3 && Math.random() < 0.5) {
      const big = Math.random() < 0.5;
      const ans = big ? Math.max(...ok) : Math.min(...ok);
      return num(`Tìm số <b>${big ? 'lớn nhất' : 'bé nhất'}</b> có hai chữ số mà tổng hai chữ số bằng <b>${k}</b>.`, ans, { extra: [big ? Math.min(...ok) : Math.max(...ok), ans + 9] });
    }
    return num(`Có bao nhiêu số có hai chữ số mà tổng hai chữ số bằng <b>${k}</b>?`, ok.length, { extra: [ok.length + 1, k] });
  }
  function maxSum(d) {
    return retry(() => {
      const D = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
      const big = Math.random() < 0.5;
      let best = big ? -1 : 1e9;
      for (const p of perms(D)) {
        const s = p[0] * 10 + p[1] + p[2] * 10 + p[3];
        best = big ? Math.max(best, s) : Math.min(best, s);
      }
      if (best > 100 && d < 4) return null;
      return num(`Dùng bốn chữ số <b>${D.join(', ')}</b> (mỗi chữ số dùng một lần) để viết hai số có hai chữ số. Tổng <b>${big ? 'lớn nhất' : 'bé nhất'}</b> của hai số đó là bao nhiêu?`, best, { extra: [best + 9, best - 9] });
    });
  }
  function perms(a) {
    if (a.length <= 1) return [a];
    return a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]));
  }
  function parity(d) {
    if (d <= 2) {
      const a = R(10, 70), b = a + R(5, 20), even = Math.random() < 0.5;
      const ans = range(a, b).filter((x) => x % 2 === (even ? 0 : 1)).length;
      return num(`Từ <b>${a}</b> đến <b>${b}</b> có bao nhiêu số <b>${even ? 'chẵn' : 'lẻ'}</b>?`, ans, { extra: [ans + 1, ans - 1, b - a] });
    }
    const odd = R(1, 6), ev = R(1, 6);
    const ans = odd % 2 === 0 ? 'Số chẵn' : 'Số lẻ';
    return long(choice(`Cộng <b>${odd} số lẻ</b> và <b>${ev} số chẵn</b> với nhau thì được số chẵn hay số lẻ?`, ans, ['Số chẵn', 'Số lẻ', 'Không biết được']));
  }
  function consecutive(d) {
    const m = R(5, d >= 4 ? 30 : 20), evenStep = d >= 4 && Math.random() < 0.5;
    const st = evenStep ? m * 2 : m, step = evenStep ? 2 : 1;
    const s = st + (st + step) + (st + 2 * step);
    const askBig = Math.random() < 0.5;
    const ans = askBig ? st + 2 * step : st;
    return num(`Ba số <b>${evenStep ? 'chẵn ' : ''}liên tiếp</b> có tổng bằng <b>${s}</b>. Số <b>${askBig ? 'lớn nhất' : 'bé nhất'}</b> là bao nhiêu?`, ans, { extra: [st + step, askBig ? st : st + 2 * step] });
  }
  function share(d) {
    const k = pick([2, 5]), n = R(2, 10);
    if (d <= 2) return num(`Có ${k * n} cái kẹo chia đều cho ${k} bạn. Hỏi mỗi bạn được mấy cái kẹo?`, n);
    const a = R(1, k - 1);
    return num(`${pick(NAMES)} có một số kẹo. Nếu chia đều cho ${k} bạn thì mỗi bạn được ${n} cái và còn thừa ${a} cái. Hỏi ${'có'} bao nhiêu cái kẹo?`, k * n + a, { extra: [k * n, k * n + a + 1] });
  }
  const NUMTH = (d) => variant(d, [
    [[1, 2, 3, 4], digitSet, 2],
    [[2, 3, 4], digitCount, 2],
    [[1, 2, 3, 4], digitSum],
    [[3, 4], maxSum],
    [[1, 2, 3, 4], parity],
    [[3, 4], consecutive],
    [[2, 3, 4], share],
  ]);

  // ======================= 4. HÌNH HỌC =======================
  function gridCells(n, cells, opt = {}) {
    const c = 34, pad = 4, W = n * c + pad * 2;
    let s = '';
    if (opt.outline) s += `<rect x="${pad}" y="${pad}" width="${n * c}" height="${n * c}" fill="none" stroke="#bbb" stroke-dasharray="5 4"/>`;
    for (const [r, col, fill] of cells) s += `<rect x="${pad + col * c}" y="${pad + r * c}" width="${c}" height="${c}" fill="${fill || '#fff'}" stroke="#333" stroke-width="2"/>`;
    return svg(W, W, s, W * 1.3);
  }
  function missingCells(d) {
    const n = d === 1 ? 3 : d === 2 ? 4 : 5;
    const all = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) all.push([r, c]);
    // giữ hàng dưới cùng và cột bên phải để thấy được kích thước hình vuông
    const keep = all.filter(([r, c]) => r === n - 1 || c === n - 1);
    const others = shuffle(all.filter(([r, c]) => r !== n - 1 && c !== n - 1));
    const lost = R(2, Math.min(others.length - 1, d + 4));
    const shown = keep.concat(others.slice(lost));
    return num(`Một hình vuông được ghép từ <b>${n * n}</b> ô vuông nhỏ, nhưng một số ô bị mất. Hỏi mất bao nhiêu ô?`, lost, { visual: gridCells(n, shown, { outline: d <= 2 }), extra: [shown.length, lost + 2] });
  }
  function greyWhite(d) {
    const n = d <= 2 ? 4 : 5;
    const cells = [];
    let g = 0;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      const grey = Math.random() < 0.55;
      if (grey) g++;
      cells.push([r, c, grey ? '#9e9e9e' : '#fff']);
    }
    const w = n * n - g;
    if (g === w) return greyWhite(d);
    if (d === 1) return num('Có bao nhiêu ô màu <b>xám</b>?', g, { visual: gridCells(n, cells) });
    const [more, less, mn, ln] = g > w ? ['xám', 'trắng', g, w] : ['trắng', 'xám', w, g];
    return num(`Số ô ${more} nhiều hơn số ô ${less} bao nhiêu ô?`, mn - ln, { visual: gridCells(n, cells), extra: [mn, ln] });
  }
  function matchSVG(k) {
    const c = 40, p = 6;
    let s = '';
    const stick = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#a1887f" stroke-width="5" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="4" fill="#e53935"/>`;
    for (let i = 0; i < k; i++) {
      const x = p + i * c;
      s += stick(x + 4, p, x + c - 4, p) + stick(x + 4, p + c, x + c - 4, p + c);
    }
    for (let i = 0; i <= k; i++) s += stick(p + i * c, p + 4, p + i * c, p + c - 4);
    return svg(k * c + p * 2, c + p * 2, s, (k * c + p * 2) * 1.2);
  }
  function matches(d) {
    if (d <= 2) {
      const k = R(2, 3);
      return num(`Bạn dùng que diêm xếp ${k} ô vuông thành một hàng như hình. Hỏi dùng bao nhiêu que diêm?`, 3 * k + 1, { visual: matchSVG(k), extra: [4 * k, 3 * k] });
    }
    const k = R(5, 10);
    if (Math.random() < 0.5) return num(`Xếp que diêm thành một hàng ô vuông như hình (3 ô cần 10 que). Hỏi xếp <b>${k} ô vuông</b> thành một hàng cần bao nhiêu que diêm?`, 3 * k + 1, { visual: matchSVG(3), extra: [4 * k, 3 * k, 10 * k / 3 | 0] });
    return num(`Xếp que diêm thành một hàng ô vuông như hình. Có <b>${3 * k + 1}</b> que diêm thì xếp được bao nhiêu ô vuông?`, k, { visual: matchSVG(2), extra: [k + 1, Math.floor((3 * k + 1) / 4)] });
  }
  function countSquares(d) {
    if (d <= 2) {
      const k = R(2, 4);
      const cells = range(0, k - 1).map((c) => [0, c]);
      return num(`Hình dưới đây có tất cả bao nhiêu <b>hình chữ nhật</b>? (kể cả hình vuông)`, (k * (k + 1)) / 2, { visual: gridCells(k, cells).replace(/viewBox="0 0 (\d+) \d+"/, (m, w) => `viewBox="0 0 ${w} 42"`), extra: [k, k + 1] });
    }
    const n = d === 3 ? 2 : 3;
    const cells = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) cells.push([r, c]);
    const ans = n === 2 ? 5 : 14;
    return num('Hình dưới đây có tất cả bao nhiêu <b>hình vuông</b>?', ans, { visual: gridCells(n, cells), extra: [n * n, n * n + 1, ans + 1] });
  }
  function stairs(d) {
    const k = d <= 2 ? R(3, 4) : R(4, 7);
    const c = 26, p = 4;
    let s = '';
    for (let col = 0; col < k; col++) for (let h = 0; h <= col; h++) s += `<rect x="${p + col * c}" y="${p + (k - 1 - h) * c}" width="${c}" height="${c}" fill="#ffcc80" stroke="#e65100" stroke-width="2"/>`;
    const ans = (k * (k + 1)) / 2;
    if (d >= 3 && Math.random() < 0.5) {
      const m = k + 2;
      return num(`Xếp các khối lập phương thành bậc thang như hình (bậc thứ nhất 1 khối, bậc thứ hai 2 khối, …). Xếp bậc thang <b>${m} bậc</b> thì cần bao nhiêu khối?`, (m * (m + 1)) / 2, { visual: svg(k * c + 2 * p, k * c + 2 * p, s), extra: [m * 2, (m * (m + 1)) / 2 - m] });
    }
    return num('Bậc thang dưới đây được xếp từ bao nhiêu khối lập phương?', ans, { visual: svg(k * c + 2 * p, k * c + 2 * p, s), extra: [k * 2, ans - 1] });
  }
  const ARROW = { R: ['→', 0, 1], L: ['←', 0, -1], U: ['↑', -1, 0], D: ['↓', 1, 0] };
  const BUGS = ['🐞', '🦋', '🐝', '🐌', '🐸', '🐛'];
  function antPath(d) {
    return retry(() => {
      const n = 6, steps = d + 1;
      let r = n - 1, c = 0;
      const moves = [];
      let prev = '';
      for (let i = 0; i < steps; i++) {
        const dir = pick(Object.keys(ARROW).filter((k) => k !== prev && !(prev && ARROW[k][1] === -ARROW[prev][1] && ARROW[k][2] === -ARROW[prev][2])));
        const len = R(1, 3);
        const nr = r + ARROW[dir][1] * len, nc = c + ARROW[dir][2] * len;
        if (nr < 0 || nr >= n || nc < 0 || nc >= n) return null;
        r = nr; c = nc; prev = dir;
        moves.push(`${ARROW[dir][0]} ${len}`);
      }
      if (r === n - 1 && c === 0) return null;
      const bugs = shuffle(BUGS).slice(0, 4);
      const spots = [[r, c]];
      while (spots.length < 4) {
        const s = [R(0, n - 1), R(0, n - 1)];
        if (!spots.some(([a, b]) => Math.abs(a - s[0]) + Math.abs(b - s[1]) < 2) && !(s[0] === n - 1 && s[1] === 0)) spots.push(s);
      }
      const cs = 40, p = 4;
      let s = '';
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s += `<rect x="${p + j * cs}" y="${p + i * cs}" width="${cs}" height="${cs}" fill="${(i + j) % 2 ? '#eceff1' : '#fff'}" stroke="#90a4ae"/>`;
      s += `<text x="${p + cs / 2}" y="${p + (n - 1) * cs + 29}" font-size="26" text-anchor="middle">🐜</text>`;
      spots.forEach(([a, b], i) => { s += `<text x="${p + b * cs + cs / 2}" y="${p + a * cs + 29}" font-size="26" text-anchor="middle">${bugs[i]}</text>`; });
      return long(choice(`Kiến 🐜 đi theo các mũi tên, mỗi số là số ô phải đi: <b>${moves.join(' , ')}</b>. Kiến gặp bạn nào?`, bugs[0], shuffle([...bugs]), svg(n * cs + 2 * p, n * cs + 2 * p, s, 280)));
    });
  }
  function segments(d) {
    const n = d <= 2 ? R(3, 4) : R(4, 6);
    return num(`Trên một đường thẳng có <b>${n}</b> điểm. Cứ hai điểm ta được một đoạn thẳng. Hỏi có tất cả bao nhiêu đoạn thẳng?`, choose2(n), { extra: [n - 1, n, choose2(n) + 1] });
  }
  const GEO = (d) => variant(d, [
    [[1, 2, 3, 4], missingCells, 2],
    [[1, 2, 3, 4], greyWhite],
    [[1, 2, 3, 4], matches],
    [[1, 2, 3, 4], countSquares],
    [[1, 2, 3, 4], stairs],
    [[1, 2, 3, 4], antPath, 2],
    [[2, 3, 4], segments],
  ]);

  // ======================= 5. TỔ HỢP =======================
  function outfits(d) {
    const a = d === 1 ? 2 : R(2, 4), b = d === 1 ? R(2, 3) : R(2, 3);
    if (d >= 4 && Math.random() < 0.5) {
      const c = 2;
      return num(`${pick(NAMES)} có ${a} cái áo, ${b} cái quần và ${c} cái mũ. Mỗi bộ gồm 1 áo, 1 quần và 1 mũ. Hỏi có bao nhiêu cách chọn một bộ?`, a * b * c, { extra: [a + b + c, a * b] });
    }
    return num(`${pick(NAMES)} có ${a} cái áo khác nhau và ${b} cái quần khác nhau. Mỗi bộ gồm 1 áo và 1 quần. Hỏi có bao nhiêu cách chọn một bộ?`, a * b, { visual: `<div class="eq-lines"><div>${'👕'.repeat(a)}</div><div>${'👖'.repeat(b)}</div></div>`, extra: [a + b, a * b + 1] });
  }
  function handshake(d) {
    const n = d <= 2 ? R(3, 4) : R(4, 6);
    return Math.random() < 0.5
      ? num(`Có <b>${n}</b> bạn gặp nhau, mỗi bạn bắt tay mỗi bạn khác đúng một lần. Hỏi có tất cả bao nhiêu cái bắt tay?`, choose2(n), { extra: [n * (n - 1), n, choose2(n) + 1] })
      : num(`Có <b>${n}</b> đội bóng, mỗi đội đá với mỗi đội khác đúng một trận. Hỏi có tất cả bao nhiêu trận đấu?`, choose2(n), { extra: [n * (n - 1), n, choose2(n) - 1] });
  }
  function formNumbers(d) {
    const withZero = d >= 3 && Math.random() < 0.5;
    const D = shuffle(withZero ? [0, ...shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2)] : shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 3));
    const three = d >= 4 && Math.random() < 0.5;
    const set = new Set();
    for (const p of perms(D)) {
      const ds = three ? p : p.slice(0, 2);
      if (ds[0] !== 0) set.add(Number(ds.join('')));
    }
    return num(`Từ ba chữ số <b>${D.join(', ')}</b> lập được bao nhiêu số có <b>${three ? 'ba' : 'hai'} chữ số khác nhau</b>?`, set.size, { extra: [set.size + 3, 9, 3] });
  }
  function gridPathSVG(m, n) {
    const c = 40, p = 16;
    let s = '';
    for (let i = 0; i <= n; i++) s += `<line x1="${p}" y1="${p + i * c}" x2="${p + m * c}" y2="${p + i * c}" stroke="#555" stroke-width="3"/>`;
    for (let j = 0; j <= m; j++) s += `<line x1="${p + j * c}" y1="${p}" x2="${p + j * c}" y2="${p + n * c}" stroke="#555" stroke-width="3"/>`;
    s += `<circle cx="${p}" cy="${p + n * c}" r="9" fill="#43a047"/><text x="${p}" y="${p + n * c + 5}" font-size="12" fill="#fff" text-anchor="middle" font-weight="800">A</text>`;
    s += `<circle cx="${p + m * c}" cy="${p}" r="9" fill="#e53935"/><text x="${p + m * c}" y="${p + 5}" font-size="12" fill="#fff" text-anchor="middle" font-weight="800">B</text>`;
    return svg(m * c + 2 * p, n * c + 2 * p, s, (m * c + 2 * p) * 1.4);
  }
  function paths(d) {
    const [m, n] = d === 1 ? [2, 1] : d === 2 ? [2, 2] : d === 3 ? pick([[3, 2], [3, 1]]) : pick([[3, 3], [4, 2]]);
    const f = (a, b) => (a === 0 || b === 0 ? 1 : f(a - 1, b) + f(a, b - 1));
    return num('Đi theo các đường kẻ từ A đến B, mỗi bước chỉ được đi <b>sang phải</b> hoặc <b>lên trên</b>. Có bao nhiêu đường đi khác nhau?', f(m, n), { visual: gridPathSVG(m, n), extra: [m + n, m * n, f(m, n) + 2] });
  }
  function coins(d) {
    const vals = d <= 2 ? [1, 2] : [1, 2, 5];
    const n = d <= 2 ? R(3, 6) : R(6, 10);
    let ways = 0;
    for (let c5 = 0; c5 * 5 <= n; c5++) if (vals.includes(5) || c5 === 0) for (let c2 = 0; c5 * 5 + c2 * 2 <= n; c2++) ways++;
    return num(`Có rất nhiều tờ tiền loại ${vals.map((v) => `${v} nghìn`).join(', ')}. Có bao nhiêu cách lấy ra đúng <b>${n} nghìn đồng</b>?`, ways, { extra: [ways + 1, ways - 1, n] });
  }
  function distribute(d) {
    const k = d <= 2 ? R(4, 7) : R(5, 9);
    if (d <= 2) return num(`Chia <b>${k}</b> viên bi cho hai bạn ${names(2).join(' và ')}, mỗi bạn ít nhất 1 viên. Có bao nhiêu cách chia?`, k - 1, { extra: [k, k + 1, Math.floor(k / 2)] });
    let w = 0;
    for (let a = 1; a < k; a++) for (let b = 1; a + b < k; b++) w++;
    return num(`Chia <b>${k}</b> viên bi cho ba bạn, mỗi bạn ít nhất 1 viên. Có bao nhiêu cách chia?`, w, { extra: [k - 1, 3 * k, w + 2] });
  }
  const LOSHU = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
  function magic(d) {
    let g = LOSHU.map((r) => [...r]);
    for (let i = R(0, 3); i > 0; i--) g = g[0].map((_, j) => g.map((r) => r[j]).reverse()); // xoay
    if (Math.random() < 0.5) g = g.map((r) => [...r].reverse());
    const add = d >= 3 ? R(1, 5) : 0;
    g = g.map((r) => r.map((x) => x + add));
    const S = 15 + 3 * add;
    const [qr, qc] = [R(0, 2), R(0, 2)];
    const hidden = new Set([qr * 3 + qc]);
    const extra = d === 1 ? 0 : d === 2 ? 2 : 3;
    // ẩn thêm ô nhưng giữ nguyên các ô còn lại trong hàng của ô hỏi
    for (const k of shuffle(range(0, 8))) if (hidden.size <= extra && Math.floor(k / 3) !== qr) hidden.add(k);
    const cells = g.flat().map((x, k) => (k === qr * 3 + qc ? '<div class="ms q">?</div>' : hidden.has(k) ? '<div class="ms"></div>' : `<div class="ms">${x}</div>`));
    return num(`Trong ô vuông kì diệu, tổng các số trên mỗi hàng, mỗi cột và mỗi đường chéo đều bằng <b>${S}</b>. Số ở ô dấu ? là số nào?`, g[qr][qc], { visual: `<div class="magic">${cells.join('')}</div>` });
  }
  const COMB = (d) => variant(d, [
    [[1, 2, 3, 4], outfits],
    [[1, 2, 3, 4], handshake],
    [[2, 3, 4], formNumbers],
    [[1, 2, 3, 4], paths, 2],
    [[1, 2, 3, 4], coins],
    [[1, 2, 3, 4], distribute],
    [[1, 2, 3, 4], magic, 2],
  ]);

  App.gen.contest = {
    AREAS: [
      { key: 'logic', title: 'Tư duy logic', icon: '🧠', gen: LOGIC, desc: 'Xếp hạng, xếp hàng, tuổi, tính ngược' },
      { key: 'arith', title: 'Số học', icon: '🍎', gen: ARITH, desc: 'Hình thay số, cân thăng bằng, dãy số, tính nhanh' },
      { key: 'numth', title: 'Lý thuyết số', icon: '🔢', gen: NUMTH, desc: 'Chữ số, chẵn lẻ, số liên tiếp' },
      { key: 'geo', title: 'Hình học', icon: '📐', gen: GEO, desc: 'Ô vuông, que diêm, bậc thang, đường đi' },
      { key: 'comb', title: 'Tổ hợp', icon: '🎲', gen: COMB, desc: 'Chọn đồ, bắt tay, đường đi, ô vuông kì diệu' },
    ],
  };
})();
