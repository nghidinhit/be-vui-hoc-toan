// NÂNG CAO KIỂU PHIẾU CUỐI TUẦN (theo các dạng bài thường gặp ở phiếu nâng cao lớp 1 của
// các trường chất lượng cao như Tiểu học I-sắc Niu-tơn). Mọi câu hỏi là câu MỚI do máy sinh
// theo dạng bài; đáp án luôn được TÍNH hoặc thử mọi khả năng — không chép đề của trường.
// Độ khó d = 1..4: lớp 1 dùng d = mức (1..3), lớp 2 dùng d = mức + 1 (2..4).
(function () {
  const { R, pick, shuffle, esc } = App.util;
  const { choiceFrom, arith, choice, NAMES } = App.gen.helpers;
  const { retry, near } = App.gen.adv;

  const long = (q) => ((q.long = true), q);
  const num = (prompt, ans, o = {}) => long(arith(prompt, ans, { options: near(ans, o.extra || []), inputChance: 0.5, ...o }));
  const names = (k) => shuffle(NAMES).slice(0, k);
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  const rep = (e, n) => Array(n).fill(e).join('');
  const svg = (w, h, body, maxW = w) => `<div class="figure-wrap"><svg class="figure" viewBox="0 0 ${w} ${h}" width="${maxW}" style="max-width:100%">${body}</svg></div>`;
  function variant(d, table) {
    const ok = [];
    for (const [ds, f, w = 1] of table) if (ds.includes(d)) for (let i = 0; i < w; i++) ok.push(f);
    return pick(ok)(d);
  }
  function perms(arr) {
    if (arr.length <= 1) return [arr];
    return arr.flatMap((x, i) => perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [x, ...p]));
  }
  // Chọn dần các gợi ý (đúng với lời giải) cho tới khi chỉ còn đúng 1 cách sắp xếp thỏa mãn
  function uniqueClues(sol, pool) {
    const all = perms(range(0, sol.length - 1));
    const chosen = [];
    let alive = all;
    for (const c of shuffle(pool)) {
      const next = alive.filter(c.test);
      if (next.length < alive.length) { chosen.push(c); alive = next; }
      if (alive.length === 1) break;
    }
    if (alive.length !== 1) return null;
    // bỏ gợi ý thừa
    for (let i = chosen.length - 1; i >= 0; i--) {
      const rest = chosen.filter((_, j) => j !== i);
      if (all.filter((p) => rest.every((c) => c.test(p))).length === 1) chosen.splice(i, 1);
    }
    return chosen;
  }

  // ======================= 1. SUY LUẬN LOGIC =======================
  const THEMES = [
    { verb: 'đội mũ màu', items: ['vàng', 'đỏ', 'trắng', 'xanh'], ask: 'đội mũ màu gì' },
    { verb: 'ăn quả', items: ['táo', 'cam', 'xoài', 'lê'], ask: 'ăn quả gì' },
    { verb: 'nuôi chú chó tên', items: ['Vàng', 'Phốc', 'Đậu', 'Mực'], ask: 'nuôi chú chó tên gì' },
    { verb: 'mua bánh', items: ['kem', 'quế', 'bao', 'mì'], ask: 'mua bánh gì' },
    { verb: 'chọn môn', items: ['bơi', 'cờ vua', 'vẽ', 'múa'], ask: 'chọn môn gì' },
  ];
  // Mỗi bạn có một món khác nhau; gợi ý dạng "không"
  function assign(d) {
    return retry(() => {
      const k = d <= 2 ? 3 : 4;
      const th = pick(THEMES);
      const items = th.items.slice(0, k);
      const ppl = names(k);
      const sol = shuffle(range(0, k - 1)); // sol[người] = món
      const pool = [];
      for (let p = 0; p < k; p++) for (let i = 0; i < k; i++) if (sol[p] !== i) pool.push({ p, i, test: (x) => x[p] !== i });
      const cl = uniqueClues(sol, pool);
      if (!cl || (d >= 2 && cl.length < k - 1)) return null;
      const by = {};
      for (const c of cl) (by[c.p] = by[c.p] || []).push(items[c.i]);
      const txt = Object.entries(by).map(([p, its]) => `${ppl[p]} không ${th.verb} ${its.length > 1 ? its.slice(0, -1).join(', ') + ' và cũng không ' + th.verb + ' ' + its[its.length - 1] : its[0]}.`);
      const who = R(0, k - 1);
      return long(choice(`${ppl.join(', ')} mỗi bạn ${th.verb.split(' ')[0]} một thứ khác nhau trong: <b>${items.join(', ')}</b>. ${shuffle(txt).join(' ')}<br>Hỏi <b>${ppl[who]}</b> ${th.ask}?`, items[sol[who]], shuffle([...items])));
    });
  }
  // Thứ tự về đích / xếp hàng với gợi ý "không về nhất", "về trước"
  const ANIMALS = ['mèo', 'chó', 'thỏ', 'rùa', 'sóc'];
  function race(d) {
    return retry(() => {
      const k = d <= 2 ? 3 : 4;
      const who = shuffle(ANIMALS).slice(0, k).map((a) => 'con ' + a);
      const sol = shuffle(range(0, k - 1)); // sol[i] = vị trí về đích của con i (0 = nhất)
      const pool = [];
      for (let i = 0; i < k; i++) {
        if (sol[i] !== 0) pool.push({ t: `${who[i]} không về đích đầu tiên`, test: (x) => x[i] !== 0 });
        if (sol[i] !== k - 1) pool.push({ t: `${who[i]} không về đích cuối cùng`, test: (x) => x[i] !== k - 1 });
        for (let j = 0; j < k; j++) if (i !== j && sol[i] < sol[j] && d >= 2) pool.push({ t: `${who[i]} về trước ${who[j]}`, test: (x) => x[i] < x[j] });
      }
      const cl = uniqueClues(sol, pool);
      if (!cl) return null;
      const asks = [[0, 'về đích <b>đầu tiên</b>'], [k - 1, 'chạy <b>chậm nhất</b>']];
      if (k > 3 || d >= 2) asks.push([1, 'về đích <b>thứ hai</b>']);
      const [pos, word] = pick(asks);
      const ans = who[sol.indexOf(pos)];
      const cap = (s) => s[0].toUpperCase() + s.slice(1);
      return long(choice(`${cap(who.join(', '))} thi chạy, không có hai con nào về đích cùng lúc. ${cl.map((c) => cap(c.t) + '.').join(' ')}<br>Hỏi con nào ${word}?`, ans, shuffle([...who])));
    });
  }
  // So sánh kích thước → sắp xếp từ lớn đến bé
  function sizeOrder(d) {
    return retry(() => {
      const k = d <= 1 ? 3 : 4;
      const cols = shuffle(['đỏ', 'xanh', 'vàng', 'tím', 'hồng']).slice(0, k);
      const sol = shuffle(range(0, k - 1)); // sol[i] = hạng của quả i (0 = to nhất)
      const pool = [];
      for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) if (sol[i] < sol[j])
        pool.push({ t: Math.random() < 0.5 ? `quả màu ${cols[i]} lớn hơn quả màu ${cols[j]}` : `quả màu ${cols[j]} nhỏ hơn quả màu ${cols[i]}`, test: (x) => x[i] < x[j] });
      const cl = uniqueClues(sol, pool);
      if (!cl) return null;
      const order = (s) => range(0, k - 1).map((r) => cols[s.indexOf(r)]).join(', ');
      const ans = order(sol);
      const others = shuffle(perms(range(0, k - 1))).map(order).filter((o) => o !== ans).slice(0, 3);
      return long(choice(`Có ${k} quả bóng màu ${cols.join(', ')}, to nhỏ khác nhau. Biết rằng: ${cl.map((c) => c.t).join('; ')}.<br>Xếp các quả bóng <b>từ lớn đến bé</b>:`, ans, shuffle([ans, ...others])));
    });
  }
  // Bảng 3×3: mỗi hàng, mỗi cột không có hai hình giống nhau
  const SHAPES = ['🔵', '🟩', '🔺', '⭐'];
  function latin(d) {
    const k = d <= 2 ? 3 : 4;
    const sym = shuffle(SHAPES).slice(0, k);
    const rows = shuffle(range(0, k - 1)), cols = shuffle(range(0, k - 1));
    const g = rows.map((r) => cols.map((c) => sym[(r + c) % k]));
    const qr = R(0, k - 1), qc = R(0, k - 1);
    // ẩn thêm vài ô nhưng vẫn giữ đủ các ô khác trên hàng của ô hỏi → lời giải duy nhất
    const hidden = new Set();
    for (const i of shuffle(range(0, k * k - 1))) if (hidden.size < d && Math.floor(i / k) !== qr && !(i % k === qc)) hidden.add(i);
    const cells = g.flat().map((x, i) => (i === qr * k + qc ? '<div class="ms q">?</div>' : hidden.has(i) ? '<div class="ms"></div>' : `<div class="ms">${x}</div>`));
    return long(choice(`Các hình được xếp vào bảng sao cho trên mỗi hàng và mỗi cột <b>không có hai hình nào giống nhau</b>. Hình nào ở ô dấu ?`, g[qr][qc], shuffle([...sym]),
      `<div class="magic" style="grid-template-columns:repeat(${k},62px)">${cells.join('')}</div>`));
  }
  // Đoán số (tuổi) từ các điều kiện về chữ số
  function digitGuess(d) {
    return retry(() => {
      const lo = d <= 2 ? 10 : 20, hi = d <= 2 ? 49 : 99;
      const t = R(lo, hi);
      const [a, b] = [Math.floor(t / 10), t % 10];
      const conds = [
        [t % 2 ? 'là số lẻ' : 'là số chẵn', (x) => x % 2 === t % 2],
        [`có tổng hai chữ số bằng ${a + b}`, (x) => Math.floor(x / 10) + (x % 10) === a + b],
        a < b ? ['có chữ số hàng chục bé hơn chữ số hàng đơn vị', (x) => Math.floor(x / 10) < x % 10] : a > b ? ['có chữ số hàng chục lớn hơn chữ số hàng đơn vị', (x) => Math.floor(x / 10) > x % 10] : null,
        a !== b ? null : ['có hai chữ số giống nhau', (x) => Math.floor(x / 10) === x % 10],
        [`có hiệu hai chữ số bằng ${Math.abs(a - b)}`, (x) => Math.abs(Math.floor(x / 10) - (x % 10)) === Math.abs(a - b)],
        t < 30 ? ['bé hơn 30', (x) => x < 30] : t > 50 ? ['lớn hơn 50', (x) => x > 50] : null,
      ].filter(Boolean);
      const chosen = [];
      let alive = range(10, 99); // xét mọi số có hai chữ số để đáp án luôn duy nhất
      for (const c of shuffle(conds)) {
        const nx = alive.filter(c[1]);
        if (nx.length < alive.length) { chosen.push(c); alive = nx; }
        if (alive.length === 1) break;
      }
      if (alive.length !== 1 || chosen.length < (d >= 3 ? 3 : 2)) return null;
      const who = pick([['cô giáo', 'Tuổi của cô', 'tuổi'], ['bác bảo vệ', 'Tuổi của bác', 'tuổi'], ['số nhà của Lan', 'Số nhà', '']]);
      return num(`${who[1]} là một số có hai chữ số, ${chosen.map((c) => c[0]).join(', ')}. Hỏi ${who[0] === 'số nhà của Lan' ? 'số nhà của Lan là bao nhiêu' : who[0] + ' bao nhiêu tuổi'}?`, t, { extra: [t + 10, t - 9, Number(String(t).split('').reverse().join(''))] });
    });
  }
  const LOGIC = (d) => variant(d, [
    [[1, 2, 3, 4], assign, 3],
    [[1, 2, 3, 4], race, 2],
    [[1, 2, 3, 4], sizeOrder, 2],
    [[1, 2, 3, 4], latin, 2],
    [[1, 2, 3, 4], digitGuess, 2],
  ]);

  // ======================= 2. XẾP HÀNG, VỊ TRÍ, QUY LUẬT =======================
  function rowBetween(d) {
    const [a, b] = names(2);
    const n = R(10, 12 + d * 4);
    const x = R(2, Math.floor(n / 2)), y = R(2, n - x - 2);
    return num(`Có <b>${n}</b> bạn đứng thành một hàng ngang. ${a} đứng thứ <b>${x}</b> tính từ bên trái, ${b} đứng thứ <b>${y}</b> tính từ bên phải. Hỏi có bao nhiêu bạn đứng giữa ${a} và ${b}?`, n - x - y, { extra: [n - x - y + 1, n - x - y + 2] });
  }
  function rowTotal(d) {
    const [a, b] = names(2);
    const v = pick(d === 1 ? [1] : d === 2 ? [1, 2] : [1, 2, 3]);
    if (v === 1) {
      const x = R(3, 9), y = R(3, 9), k = R(2, 6);
      return num(`Hàng ghế đầu đã ngồi kín chỗ. ${a} ngồi ghế thứ <b>${x}</b> tính từ trái sang, ${b} ngồi ghế thứ <b>${y}</b> tính từ phải sang (${a} ở bên trái ${b}). Giữa hai bạn có <b>${k}</b> bạn khác. Hỏi hàng ghế có bao nhiêu ghế?`, x + y + k, { extra: [x + y + k - 1, x + y + k + 2] });
    }
    if (v === 2) {
      const x = R(5, 12), y = R(4, 10);
      return num(`Các bạn xếp hàng dọc. ${a} đứng thứ <b>${x}</b> tính từ đầu hàng. ${b} đứng <b>ngay phía trước</b> ${a} và đứng thứ <b>${y}</b> tính từ cuối hàng. Hỏi hàng có bao nhiêu bạn?`, x - 1 + y - 1, { extra: [x + y - 1, x + y] });
    }
    const k = R(5, 14);
    return num(`Lớp 1A xếp một hàng dọc. ${a} đứng ở <b>chính giữa</b> hàng. ${b} đứng <b>ngay phía sau</b> ${a} và đứng thứ <b>${k}</b> tính từ cuối hàng lên. Hỏi lớp 1A có bao nhiêu bạn?`, 2 * k + 1, { extra: [2 * k - 1, 2 * k, 2 * k + 3] });
  }
  function posts(d) {
    const n = R(6, 8 + 2 * d), m = R(1, d >= 3 ? 3 : 2);
    const i = R(1, 3), j = R(i + 3, n);
    const ord = (x) => (x === 1 ? 'thứ nhất' : x === 4 ? 'thứ tư' : 'thứ ' + x);
    return num(`Dọc con đường có <b>${n}</b> cột đèn. Giữa hai cột đèn cạnh nhau có <b>${m}</b> cây xanh. Hỏi từ cột đèn ${ord(i)} đến cột đèn ${ord(j)} có bao nhiêu cây xanh?`, (j - i) * m, { extra: [(j - i + 1) * m, (j - i - 1) * m] });
  }
  const CYCLE = ['🍎', '🍌', '🍇', '🍓', '🍊', '🍐'];
  function cyclePos(d) {
    const k = R(3, d >= 2 ? 5 : 4);
    const cyc = shuffle(CYCLE).slice(0, k);
    const shown = cyc.concat(cyc, cyc.slice(0, 2));
    const N = R(k * 3 + 1, d === 1 ? 20 : d === 2 ? 30 : 50);
    if (d >= 3 && Math.random() < 0.5) {
      const e = pick(cyc);
      const cnt = range(1, N).filter((p) => cyc[(p - 1) % k] === e).length;
      return num(`Các quả được xếp lặp lại theo quy luật: ${shown.join(' ')} … Trong <b>${N}</b> quả đầu tiên có bao nhiêu quả ${e}?`, cnt, { extra: [Math.floor(N / k), cnt + 1] });
    }
    return long(choice(`Các quả được xếp lặp lại theo quy luật: ${shown.join(' ')} … Hỏi quả thứ <b>${N}</b> là quả gì?`, cyc[(N - 1) % k], [...cyc]));
  }
  // k ô liền nhau có tổng bằng S → dãy lặp lại theo chu kì k
  function windowSum(d) {
    const k = d <= 2 ? 3 : 4;
    const vals = range(1, k).map(() => R(0, 6));
    const S = vals.reduce((a, b) => a + b, 0);
    const L = k * 3 + 1;
    const cells = range(0, L - 1).map((i) => vals[i % k]);
    const qi = R(k, L - 1);
    const shown = new Set();
    // mỗi phần dư (trừ phần dư của ô hỏi) hiện đúng 1 ô
    for (let r = 0; r < k; r++) if (r !== qi % k) shown.add(pick(range(0, L - 1).filter((i) => i % k === r && i !== qi)));
    const html = cells.map((x, i) => (i === qi ? '<div class="sc q">?</div>' : shown.has(i) ? `<div class="sc">${x}</div>` : '<div class="sc"></div>')).join('');
    return num(`Điền số vào các ô sao cho cộng <b>${k}</b> số ở ${k} ô liền nhau bất kì đều được <b>${S}</b>. Số ở ô dấu ? là số nào?`, vals[qi % k], { visual: `<div class="strip-cells">${html}</div>` });
  }
  function birdFence(d) {
    const f = R(2, d >= 3 ? 5 : 4), b = 1, D = R(f + 3, 8 + 3 * d), sec = d >= 3 ? R(1, 2) : 1;
    let pos = 0, t = 0;
    for (;;) {
      let done = false;
      for (let s = 0; s < f; s++) { pos++; t++; if (pos === D) { done = true; break; } }
      if (done) break;
      pos -= b; t++;
    }
    return num(`Một chú chim nhảy trên hàng rào có <b>${D + 1}</b> cái cọc, từ cọc đầu tiên đến cọc cuối cùng. Mỗi lần nhảy sang một cọc bên cạnh mất <b>${sec}</b> giây. Chú cứ nhảy lên phía trước <b>${f}</b> lần thì lại nhảy lùi lại 1 lần. Hỏi chú chim mất bao nhiêu giây để đến cọc cuối cùng?`, t * sec, { extra: [D * sec, (t - 1) * sec, (t + 1) * sec] });
  }
  const QUEUE = (d) => variant(d, [
    [[1, 2, 3, 4], rowBetween, 2],
    [[1, 2, 3, 4], rowTotal, 3],
    [[1, 2, 3, 4], posts, 2],
    [[1, 2, 3, 4], cyclePos, 2],
    [[1, 2, 3, 4], windowSum, 2],
    [[2, 3, 4], birdFence, 2],
  ]);

  // ======================= 3. CÂN THĂNG BẰNG & ĐỔI CHÁC =======================
  const bal = (l, r) => `<div class="nt-bal"><span>${l}</span><b>⚖️</b><span>${r}</span></div>`;
  const FRU = ['🍍', '🍉', '🍐', '🍎', '🍊', '🍑', '🍓', '🍒'];
  function chainBalance(d) {
    return retry(() => {
      const steps = d <= 2 ? 2 : 3;
      const fr = shuffle(FRU).slice(0, steps + 1); // fr[0] nặng nhất ... fr[steps] = 1 đơn vị
      const ratio = range(1, steps).map(() => R(2, 3)); // fr[i] = ratio[i] * fr[i+1]
      const val = [];
      val[steps] = 1;
      for (let i = steps - 1; i >= 0; i--) val[i] = ratio[i] * val[i + 1];
      const lines = [];
      for (let i = 0; i < steps; i++) {
        const c = d >= 2 && Math.random() < 0.5 ? 2 : 1;
        lines.push(bal(rep(fr[i], c), rep(fr[i + 1], c * ratio[i])));
      }
      const q = d === 1 ? 1 : R(1, 2);
      const ans = q * val[0];
      if (ans > 30) return null;
      return num(`Mỗi chiếc cân dưới đây đều thăng bằng (các quả cùng loại nặng bằng nhau). Cần bao nhiêu quả ${fr[steps]} để cân được <b>${rep(fr[0], q)}</b>?`, ans, { visual: `<div class="nt-bals">${lines.join('')}${bal(rep(fr[0], q), '? ' + fr[steps])}</div>`, extra: [ans + ratio[0], val[1] * q] });
    });
  }
  function twoScales(d) {
    const [a, b] = names(2);
    const x = R(2, 4 + 2 * d), diff = R(1, 3 + d), S = 2 * x + diff;
    const askA = Math.random() < 0.5;
    return num(`Cân thứ nhất: ${a} và ${b} cùng đặt lên một đĩa cân, đĩa bên kia đặt quả cân <b>${S} kg</b> thì cân thăng bằng.<br>Cân thứ hai: ${a} đặt cùng quả cân <b>${diff} kg</b> ở một đĩa, ${b} ở đĩa bên kia thì cân thăng bằng.<br>Hỏi <b>${askA ? a : b}</b> nặng bao nhiêu ki-lô-gam?`, askA ? x : x + diff, { unit: 'kg', extra: [askA ? x + diff : x, S - diff] });
  }
  const EXCH = [['điểm 10', '🌹 bông hồng'], ['bông hồng', '🌷 bông tulip'], ['bông tulip', '🌻 bông hướng dương'], ['bông hướng dương', '🌼 bông cúc']];
  function exchange(d) {
    const steps = d <= 1 ? 2 : 3;
    const rates = range(1, steps).map(() => R(2, d >= 3 ? 4 : 3));
    const k = R(1, d >= 2 ? 3 : 2);
    const ans = rates.reduce((p, r) => p * r, k);
    const short = (s) => s.split(' ').slice(1).join(' ');
    const lines = rates.map((r, i) => `1 ${i === 0 ? EXCH[0][0] : short(EXCH[i - 1][1])} đổi được ${r} ${EXCH[i][1]}`);
    return num(`Ở lớp, các bạn dùng điểm tốt để đổi quà: ${lines.join('; ')}.<br>Minh có <b>${k} ${EXCH[0][0]}</b>. Hỏi Minh đổi được tất cả bao nhiêu ${short(EXCH[steps - 1][1])}?`, ans, { extra: [rates.reduce((a, b) => a + b, 0) * k, ans / k, ans + rates[steps - 1]] });
  }
  function equalize(d) {
    const [a, b] = names(2);
    const m = R(2, 4 + 2 * d), small = R(2, 5 + 3 * d), big = small + 2 * m;
    const it = pick(['quả táo', 'cái kẹo', 'viên bi', 'quyển truyện']);
    if (d >= 3 && Math.random() < 0.5) {
      return num(`${a} có ${big} ${it}, ${b} có ${small} ${it}. Sau khi ${a} cho ${b} một số ${it} thì ${b} có nhiều hơn ${a} <b>2</b> ${it}. Hỏi ${a} đã cho ${b} bao nhiêu ${it}?`, m + 1, { extra: [m, big - small, m + 2] });
    }
    return num(`${a} có <b>${big}</b> ${it}, ${b} có <b>${small}</b> ${it}. Hỏi ${a} cần cho ${b} bao nhiêu ${it} để hai bạn có số ${it} bằng nhau?`, m, { extra: [2 * m, m + 1, big - small] });
  }
  function shapeSub(d) {
    // ○ = a☆, △ = b☆ ; cho ○ + △ = (a+b)☆ và △ = b☆ → hỏi số ☆ của nhóm hình
    const a = R(1, 3), b = R(1, 3);
    const nc = R(1, d >= 2 ? 3 : 2), nt = d >= 3 ? R(0, 2) : 0;
    const ans = nc * a + nt * b;
    if (ans === 0) return equalize(d);
    const vis = `<div class="nt-bals">${bal('🔵🔺', rep('⭐', a + b))}${bal('🔺', rep('⭐', b))}${bal(rep('🔵', nc) + rep('🔺', nt), '? ⭐')}</div>`;
    return num('Các chiếc cân đều thăng bằng (các hình giống nhau nặng bằng nhau). Cần bao nhiêu ⭐ ở chiếc cân cuối?', ans, { visual: vis, extra: [nc * (a + b), ans + 1] });
  }
  const BAL = (d) => variant(d, [
    [[1, 2, 3, 4], chainBalance, 3],
    [[1, 2, 3, 4], twoScales, 2],
    [[1, 2, 3, 4], exchange, 2],
    [[1, 2, 3, 4], equalize, 2],
    [[1, 2, 3, 4], shapeSub, 2],
  ]);

  // ======================= 4. ĐẾM HÌNH & ĐẾM CÁCH =======================
  // Hình bậc thang (các cột cao khác nhau) — đếm tất cả hình vuông
  function stairSquares(d) {
    return retry(() => {
      const w = R(3, d <= 1 ? 4 : 5);
      const h = range(1, w).map(() => R(1, d <= 1 ? 2 : 3));
      const H = Math.max(...h);
      const filled = (c, r) => c >= 0 && c < w && r < h[c];
      let cnt = 0;
      for (let s = 1; s <= H; s++) for (let c = 0; c + s <= w; c++) for (let r = 0; r + s <= H; r++) {
        let ok = true;
        for (let i = 0; i < s && ok; i++) for (let j = 0; j < s && ok; j++) if (!filled(c + i, r + j)) ok = false;
        if (ok) cnt++;
      }
      const cells = h.reduce((a, b) => a + b, 0);
      if (cnt === cells && d >= 2) return null; // cần có hình vuông to
      const u = 40;
      let body = '';
      for (let c = 0; c < w; c++) for (let r = 0; r < h[c]; r++) body += `<rect x="${5 + c * u}" y="${5 + (H - 1 - r) * u}" width="${u}" height="${u}" fill="#fff8e1" stroke="#333" stroke-width="2"/>`;
      return num('Hình bên có tất cả bao nhiêu hình vuông?', cnt, { visual: svg(w * u + 10, H * u + 10, body, Math.min(260, w * 52)), extra: [cells, cnt + 1] });
    });
  }
  function mixColors(d) {
    const n = R(3, d >= 3 ? 6 : 5);
    const cols = ['đỏ', 'vàng', 'xanh', 'trắng', 'tím', 'đen'].slice(0, n);
    const ans = (n * (n - 1)) / 2;
    return num(`Bé có <b>${n}</b> lọ màu: ${cols.join(', ')}. Mỗi lần bé trộn <b>hai</b> màu khác nhau thì được một màu mới. Hỏi bé pha được nhiều nhất bao nhiêu màu mới?`, ans, { extra: [n, n * (n - 1), ans - 1] });
  }
  function outfitsNot(d) {
    return retry(() => {
      const C = ['xanh', 'đỏ', 'đen', 'trắng', 'vàng'];
      const ns = R(2, d >= 2 ? 4 : 3), np = R(2, 3);
      const sh = shuffle(C).slice(0, ns), pa = shuffle(C).slice(0, np);
      const same = sh.filter((c) => pa.includes(c)).length;
      if (same === 0) return null;
      const ans = ns * np - same;
      return num(`Nam có ${ns} cái áo màu ${sh.join(', ')} và ${np} cái quần màu ${pa.join(', ')}. Hỏi Nam có bao nhiêu cách chọn 1 áo và 1 quần sao cho <b>áo và quần không cùng màu</b>?`, ans, { extra: [ns * np, ns + np, ans - 1] });
    });
  }
  function digitsZero(d) {
    return retry(() => {
      const k = d <= 1 ? 3 : 4;
      const ds = shuffle(range(1, 9)).slice(0, k - 1).concat(0);
      const distinct = d >= 2 || Math.random() < 0.5;
      let list = [];
      for (const a of ds) for (const b of ds) if (a !== 0 && (!distinct || a !== b)) list.push(10 * a + b);
      list = [...new Set(list)];
      return num(`Từ các chữ số ${shuffle(ds).join(', ')} có thể lập được bao nhiêu số có hai chữ số${distinct ? ' <b>khác nhau</b> (hai chữ số trong một số khác nhau)' : ' (các chữ số có thể lặp lại)'}?`, list.length, { extra: [k * (k - 1), k * k, list.length + 1] });
    });
  }
  function unitDigit(d) {
    const u = R(0, 9);
    const v = d <= 1 ? 1 : pick([1, 2, 3]);
    if (v === 1) return num(`Có bao nhiêu số có hai chữ số mà chữ số hàng đơn vị là <b>${u}</b>?`, 9, { extra: [10, 8] });
    if (v === 2) return num(`Có bao nhiêu số có hai chữ số mà chữ số hàng chục là <b>${R(1, 9)}</b>?`, 10, { extra: [9, 11] });
    const s = R(2, 12);
    const cnt = range(10, 99).filter((x) => Math.floor(x / 10) + (x % 10) === s).length;
    return num(`Có bao nhiêu số có hai chữ số mà tổng hai chữ số bằng <b>${s}</b>?`, cnt, { extra: [s, cnt + 1, cnt - 1] });
  }
  const COUNT = (d) => variant(d, [
    [[1, 2, 3, 4], stairSquares, 3],
    [[1, 2, 3, 4], mixColors, 2],
    [[1, 2, 3, 4], outfitsNot, 2],
    [[1, 2, 3, 4], digitsZero, 2],
    [[1, 2, 3, 4], unitDigit, 2],
  ]);

  // ======================= 5. TOÁN THỰC TẾ =======================
  function schoolAge(d) {
    const [a, b] = names(2);
    const gy = R(1, 2), go = R(gy + 2, 5); // lớp của em, của anh
    const ay = gy + 5, ao = go + 5;
    const v = pick(d === 1 ? [1, 2] : d === 2 ? [1, 2, 3, 4] : [2, 3, 4, 5]);
    const intro = `${a} vào lớp Một lúc 6 tuổi và năm nay học lớp ${gy}. Anh ${b} cũng vào lớp Một lúc 6 tuổi và năm nay học lớp ${go}. Mỗi năm hai anh em đều được lên lớp.`;
    if (v === 1) return num(`${intro}<br>Hỏi năm nay anh ${b} bao nhiêu tuổi?`, ao, { extra: [go, ao + 1, ao - 1] });
    if (v === 2) { const n = R(2, 5); return num(`${intro}<br>Hỏi ${n} năm nữa ${a} bao nhiêu tuổi?`, ay + n, { extra: [ao + n, ay + n + 1] }); }
    if (v === 3) return num(`${intro}<br>Khi anh ${b} bằng tuổi ${a} hiện nay thì ${a} bao nhiêu tuổi?`, ay - (ao - ay), { extra: [ay, ao - ay, ay + 1] });
    if (v === 4) { const n = R(1, 4); return num(`${intro}<br>Hỏi ${n} năm nữa tổng số tuổi của hai anh em là bao nhiêu?`, ay + ao + 2 * n, { extra: [ay + ao + n, ay + ao] }); }
    const n = R(2, 6);
    return num(`${intro}<br>Hỏi bao nhiêu năm nữa thì tổng số tuổi của hai anh em bằng <b>${ay + ao + 2 * n}</b>?`, n, { extra: [2 * n, n + 1] });
  }
  function watering(d) {
    const nb = R(3, 6), nf = R(3, 6), W = R(4, nb * 2 + nf - 2);
    const f = Math.min(nf, W), ans = f + Math.min(nb, Math.floor((W - f) / 2));
    return num(`Có ${nb} chậu cây 🪴 và ${nf} chậu hoa 🌸. Mỗi chậu cây cần <b>2</b> cốc nước, mỗi chậu hoa cần <b>1</b> cốc nước. Với <b>${W}</b> cốc nước, bạn tưới được <b>nhiều nhất</b> bao nhiêu chậu?`, ans, { visual: `<div class="emoji-row">${rep('🪴', nb)} ${rep('🌸', nf)}</div>`, extra: [Math.floor(W / 2), W, ans - 1] });
  }
  function rabbit(d) {
    const a = R(1, 3), b = R(a + 1, 5), days = 7, x = R(1, 6);
    return num(`Mỗi ngày chú thỏ ăn hoặc <b>${a}</b> cái bắp cải, hoặc <b>${b}</b> củ cà rốt. Tuần trước (7 ngày) thỏ ăn tất cả <b>${a * x}</b> cái bắp cải. Hỏi tuần trước thỏ ăn bao nhiêu củ cà rốt?`, (days - x) * b, { extra: [x * b, (days - x) * a, days * b] });
  }
  function pyramid(d) {
    return retry(() => {
      const k = d <= 1 ? 3 : 4;
      const bottom = range(1, k).map(() => R(0, d <= 1 ? 4 : 6));
      const rows = [bottom];
      while (rows[0].length > 1) rows.unshift(rows[0].slice(1).map((x, i) => x + rows[0][i]));
      const top = rows[0][0];
      if (top > (d <= 2 ? 30 : 60)) return null;
      const askTop = d <= 1 || Math.random() < 0.4;
      const hi = askTop ? -1 : R(0, k - 1);
      const html = rows.map((r, ri) => `<div class="pyr-row">${r.map((x, ci) => {
        if (ri === 0) return `<div class="sc${askTop ? ' q' : ''}">${askTop ? '?' : x}</div>`;
        if (ri === rows.length - 1) return ci === hi ? '<div class="sc q">?</div>' : `<div class="sc">${x}</div>`;
        return '<div class="sc"></div>';
      }).join('')}</div>`).join('');
      return num('Trong tháp số, mỗi ô bằng <b>tổng hai ô ngay bên dưới</b>. Số ở ô dấu ? là số nào?', askTop ? top : bottom[hi], { visual: `<div class="pyr">${html}</div>`, extra: askTop ? [bottom.reduce((a, b) => a + b, 0)] : [] });
    });
  }
  function fruitEq(d) {
    const [A, B, C] = shuffle(['🍎', '🍌', '🍐', '🍓', '🍊']).slice(0, 3);
    const a = R(1, 5), b = R(1, 4), c = R(1, 5);
    const na = 2, nb = R(2, 3);
    const lines = [`${A} + ${A} = ${na * a}`, `${Array(nb).fill(B).join(' + ')} = ${nb * b}`, `${A} + ${C} + ${C} = ${a + 2 * c}`];
    const q = d >= 3 ? [`${B} + ${C} + ${C} + ${A}`, b + 2 * c + a] : [`${B} + ${A} + ${C}`, a + b + c];
    return num('Hình giống nhau là số giống nhau. Tìm số ở dấu ?', q[1], { visual: `<div class="eq-lines">${lines.concat(q[0] + ' = ?').map((s) => `<div>${s}</div>`).join('')}</div>`, extra: [q[1] + 1, a + b + c + c] });
  }
  const LIFE = (d) => variant(d, [
    [[1, 2, 3, 4], schoolAge, 3],
    [[1, 2, 3, 4], watering, 2],
    [[1, 2, 3, 4], rabbit, 2],
    [[1, 2, 3, 4], pyramid, 2],
    [[1, 2, 3, 4], fruitEq, 2],
  ]);

  App.gen.newton = {
    AREAS: [
      { key: 'logic', title: 'Suy luận logic', icon: '🕵️', gen: LOGIC, desc: 'Ai có gì, ai về nhất, bảng hình, đoán tuổi' },
      { key: 'queue', title: 'Xếp hàng & quy luật', icon: '🚶', gen: QUEUE, desc: 'Vị trí trong hàng, cột đèn, dãy lặp lại' },
      { key: 'bal', title: 'Cân & đổi quà', icon: '⚖️', gen: BAL, desc: 'Cân bắc cầu, đổi điểm 10, chia đều' },
      { key: 'count', title: 'Đếm hình & đếm cách', icon: '🔺', gen: COUNT, desc: 'Hình vuông, pha màu, chọn đồ, lập số' },
      { key: 'life', title: 'Toán thực tế', icon: '🌱', gen: LIFE, desc: 'Tuổi theo lớp học, tưới cây, tháp số' },
    ],
  };
})();
