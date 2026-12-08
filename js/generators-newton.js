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
    [[1, 2, 3, 4], (dd) => segments(dd), 2],
    [[1, 2, 3, 4], (dd) => triDots(dd), 1],
    [[1, 2, 3, 4], (dd) => polySides(dd), 1],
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


  // ======================= 6. BƯỚC NHẢY & KHOẢNG CÁCH =======================
  const eqv = (lines) => `<div class="eq-lines">${lines.map((s) => `<div>${s}</div>`).join('')}</div>`;
  const CHASE = [['🐱 Mèo', '🐭 Chuột'], ['🦊 Cáo', '🐰 Thỏ'], ['🐯 Hổ', '🦌 Nai'], ['🐶 Chó', '🐿️ Sóc']];
  function chase(d) {
    const [A, B] = pick(CHASE);
    const b = R(1, d >= 3 ? 3 : 2), a = b + R(1, 2), t = R(2, 2 + d);
    const g = (a - b) * t;
    const intro = `${A} và ${B} cùng nhảy về bên phải trên một dãy ô. ${B} đứng trước ${A} <b>${g}</b> ô. Mỗi lần ${A} nhảy được <b>${a}</b> ô thì ${B} nhảy được <b>${b}</b> ô (hai bạn luôn nhảy cùng lúc).`;
    if (Math.random() < 0.5) return num(`${intro} Hỏi sau mấy lần nhảy thì ${A} bắt kịp ${B}?`, t, { extra: [g, t + 1, a * t] });
    return num(`${intro} Các ô phía trước chỗ ${B} đứng được đánh số 1, 2, 3, … Hỏi ${A} bắt kịp ${B} ở ô số mấy?`, b * t, { extra: [a * t, g, b * t + 1] });
  }
  function stairsMeet(d) {
    const u = R(2, 3), w = R(1, 2), t = R(2, d + 2), N = (u + w) * t;
    return num(`Một cầu thang có <b>${N}</b> bậc, đánh số từ 1 (dưới cùng) đến ${N} (trên cùng). Kangaroo 🦘 đứng ở chân cầu thang, mỗi lần đi lên <b>${u}</b> bậc. Thỏ 🐰 đứng ở bậc số ${N}, mỗi lần đi xuống <b>${w}</b> bậc. Hai bạn đi cùng lúc. Hỏi hai bạn gặp nhau ở bậc số mấy?`, u * t, { extra: [N - w * (t - 1), w * t, u * t + 1] });
  }
  function stones(d) {
    const f = R(2, d >= 3 ? 4 : 3), n = R(f + 4, 8 + 3 * d);
    let pos = 1, jumps = 0;
    for (;;) { pos = Math.min(n, pos + f); jumps++; if (pos === n) break; pos -= 1; jumps++; }
    return num(`Có <b>${n}</b> viên đá xếp thành một hàng qua suối, Tèo đang đứng trên viên đá thứ nhất. Tèo cứ nhảy tiến lên <b>${f}</b> viên thì lại nhảy lùi <b>1</b> viên. Hỏi Tèo phải nhảy tất cả bao nhiêu lần (tính cả những lần lùi) thì đến được viên đá cuối cùng?`, jumps, { extra: [jumps - 1, Math.ceil((n - 1) / f), jumps + 2] });
  }
  function racers(d) {
    return retry(() => {
      const D = R(7, 10 + 3 * d);
      const mk = () => { const f = R(2, 4); return { f, b: R(1, f - 1) }; };
      const A = { n: '🐰 Thỏ', ...mk() }, B = { n: '🐸 Ếch', ...mk() };
      if (A.f === B.f && A.b === B.b) return null;
      const need = ({ f, b }) => { let p = 0, k = 0; for (;;) { p += f; k++; if (p >= D) return k; p -= b; } };
      const ka = need(A), kb = need(B);
      if (ka === kb) return null;
      const intro = `${A.n} và ${B.n} thi xem ai tới chỗ củ cà rốt trước. Củ cà rốt cách vạch xuất phát <b>${D}</b> ô. ${A.n} cứ nhảy tiến <b>${A.f}</b> ô thì lại lùi <b>${A.b}</b> ô. ${B.n} cứ nhảy tiến <b>${B.f}</b> ô thì lại lùi <b>${B.b}</b> ô. Hai bạn nhảy cùng lúc.`;
      if (d <= 2 || Math.random() < 0.5) return long(choice(`${intro} Ai tới (hoặc vượt qua) chỗ củ cà rốt trước?`, ka < kb ? A.n : B.n, [A.n, B.n]));
      const W = ka < kb ? A : B;
      return num(`${intro} Bạn tới trước phải nhảy tiến bao nhiêu lần?`, Math.min(ka, kb), { extra: [Math.max(ka, kb), Math.ceil(D / W.f)] });
    });
  }
  function floors(d) {
    const [a] = names(1);
    const k = R(2, d + 2), m = R(d <= 1 ? 5 : 8, d <= 2 ? 12 : 20);
    return num(`Lớp học của ${a} ở tầng <b>${k}</b>. Cầu thang giữa hai tầng liền nhau có <b>${m}</b> bậc. Hỏi từ tầng 1, ${a} phải leo bao nhiêu bậc để lên đến lớp học?`, (k - 1) * m, { extra: [k * m, m, (k - 2) * m + 1] });
  }
  function restClimb(d) {
    const s = R(1, d >= 3 ? 3 : 2), n = R(3, 3 + d), r = R(1, 3), H = s * n;
    return num(`Chú ếch 🐸 muốn nhảy lên đỉnh một bức tường cao <b>${H}</b> mét. Mỗi lần nhảy mất 1 phút và lên được <b>${s}</b> mét, rồi chú phải nghỉ <b>${r}</b> phút mới nhảy tiếp. Hỏi chú ếch mất ít nhất bao nhiêu phút để lên đến đỉnh tường?`, n + (n - 1) * r, { extra: [n + n * r, n, H] });
  }
  function chimes(d) {
    if (d >= 3 && Math.random() < 0.5) {
      const a = R(2, 5), b = R(a + 2, 10);
      let s = 0; for (let i = a; i <= b; i++) s += i;
      return num(`Một chiếc đồng hồ đánh chuông: 1 giờ đánh 1 tiếng, 2 giờ đánh 2 tiếng, 3 giờ đánh 3 tiếng, … Từ ${a} giờ đến ${b} giờ (tính cả ${a} giờ và ${b} giờ) đồng hồ đánh tất cả bao nhiêu tiếng chuông?`, s, { extra: [b - a + 1, s - a, s + b] });
    }
    const n = R(3, d <= 1 ? 5 : d === 2 ? 7 : 9);
    return num(`Một chiếc đồng hồ đánh chuông: 1 giờ đánh 1 tiếng, 2 giờ đánh 2 tiếng, 3 giờ đánh 3 tiếng, … Hỏi từ 1 giờ đến ${n} giờ (tính cả 1 giờ và ${n} giờ) đồng hồ đánh tất cả bao nhiêu tiếng chuông?`, (n * (n + 1)) / 2, { extra: [n, (n * (n - 1)) / 2, n * n] });
  }
  function trains(d) {
    return retry(() => {
      const N = R(10, 15 + 5 * d), x = R(2, N - 1), y = R(2, N - 1), S = x + y;
      const p = R(Math.max(1, S - N), Math.min(N, S - 1));
      if (p === x) return null;
      return num(`Hai đoàn tàu giống hệt nhau, mỗi đoàn có <b>${N}</b> toa đánh số 1, 2, 3, … tính từ đầu tàu, đang chạy <b>ngược chiều</b> nhau trên hai đường ray cạnh nhau. Khi toa số <b>${x}</b> của đoàn thứ nhất ở đối diện toa số <b>${y}</b> của đoàn thứ hai thì toa số <b>${p}</b> của đoàn thứ nhất ở đối diện toa số mấy của đoàn thứ hai?`, S - p, { extra: [y + (p - x), Math.abs(y - (p - x)), S - p + 1] });
    });
  }
  function spacing(d) {
    const v = pick(d <= 1 ? [1, 2] : [1, 2, 3]);
    if (v === 1) {
      const k = pick([2, 3, 5, 10]), n = R(3, 4 + 2 * d), L = k * n;
      return num(`Người ta trồng cây ở một bên đường dài <b>${L}</b> mét, cứ <b>${k}</b> mét trồng một cây, cả hai đầu đường đều có cây. Hỏi trồng được bao nhiêu cây?`, n + 1, { extra: [n, n - 1, L] });
    }
    if (v === 2) {
      const n = R(3, 3 + d), t = R(2, 5);
      return num(`Bác thợ cưa một khúc gỗ thành <b>${n}</b> đoạn. Mỗi lần cưa mất <b>${t}</b> phút. Hỏi bác cưa xong mất bao nhiêu phút?`, (n - 1) * t, { extra: [n * t, n - 1, (n + 1) * t] });
    }
    const n = R(4, 8 + d), k = R(2, 6);
    return num(`Trên một hàng rào thẳng có <b>${n}</b> cái cọc, hai cọc liền nhau cách nhau <b>${k}</b> mét. Hỏi từ cọc đầu tiên đến cọc cuối cùng dài bao nhiêu mét?`, (n - 1) * k, { extra: [n * k, n + k, (n - 2) * k] });
  }
  const JUMP = (d) => variant(d, [
    [[1, 2, 3, 4], chase, 2],
    [[1, 2, 3, 4], stairsMeet, 2],
    [[1, 2, 3, 4], stones, 2],
    [[1, 2, 3, 4], racers, 2],
    [[1, 2, 3, 4], floors, 2],
    [[2, 3, 4], restClimb, 2],
    [[1, 2, 3, 4], chimes, 2],
    [[2, 3, 4], trains, 2],
    [[1, 2, 3, 4], spacing, 2],
  ]);

  // ======================= 7. TÌM SỐ & BÀI TOÁN NGƯỢC =======================
  const BX = '□';
  function findNum(d) {
    return retry(() => {
      const x = R(0, d <= 1 ? 10 : d === 2 ? 15 : 20);
      const forms = [];
      { const a = R(1, 9), b = R(1, x + a), c = x + a - b; forms.push([[1, 2, 3, 4], `${BX} + ${a} − ${b} = ${c}`, `Nếu lấy số đó cộng với ${a} rồi trừ đi ${b} thì được ${c}`]); }
      if (x >= 2) { const a = R(1, Math.ceil(x / 2)), b = R(0, x - a), c = x - a - b; forms.push([[1, 2, 3, 4], `${BX} − ${a} − ${b} = ${c}`, `Nếu lấy số đó trừ đi ${a} rồi trừ tiếp ${b} thì được ${c}`]); }
      { const a = R(x, x + 9), b = R(1, 9), c = a - x + b; forms.push([[1, 2, 3, 4], `${a} − ${BX} + ${b} = ${c}`, `Nếu lấy ${a} trừ đi số đó rồi cộng với ${b} thì được ${c}`]); }
      forms.push([[2, 3, 4], `${BX} + ${BX} = ${2 * x}`, `Nếu lấy số đó cộng với chính nó thì được ${2 * x}`]);
      if (2 * x >= 1) { const a = R(1, 2 * x), c = 2 * x - a; forms.push([[3, 4], `${BX} + ${BX} − ${a} = ${c}`, `Nếu lấy số đó cộng với chính nó rồi trừ đi ${a} thì được ${c}`]); }
      { const b = R(0, 8), a = 2 * x + b; forms.push([[3, 4], `${a} − ${BX} = ${BX} + ${b}`, `Nếu lấy ${a} trừ đi số đó thì bằng số đó cộng với ${b}`]); }
      { const a = R(2 * x, 2 * x + 9), b = a - x; forms.push([[3, 4], `${a} − ${BX} − ${BX} = ${b} − ${BX}`, `Nếu lấy ${a} trừ đi số đó hai lần liên tiếp thì bằng ${b} trừ đi số đó`]); }
      const ok = forms.filter((f) => f[0].includes(d));
      const f = pick(ok);
      if (d >= 3 && Math.random() < 0.5) return num(`Tìm một số, biết rằng: ${f[2]}.`, x, { extra: [x + 2, x * 2 + 1] });
      return num(`Tìm số thích hợp thay vào ô ${BX} (các ô ${BX} là cùng một số):`, x, { visual: eqv([f[1]]), extra: [x + 2, x * 2 + 1] });
    });
  }
  const STUFF = ['viên bi', 'cái kẹo', 'tấm ảnh', 'quyển vở', 'chiếc nhãn vở'];
  function storyBack(d) {
    return retry(() => {
      const [a, ...others] = names(4);
      const obj = pick(STUFF);
      const steps = d <= 1 ? 1 : d === 2 ? 2 : 3;
      const start = R(4, 12 + 5 * d);
      let cur = start;
      const parts = [];
      for (let i = 0; i < steps; i++) {
        const plus = Math.random() < 0.4;
        const k = R(1, 9);
        if (!plus && k > cur) return null;
        cur += plus ? k : -k;
        parts.push(plus ? `được ${pick(['mẹ', 'bà', 'cô giáo', 'anh'])} cho thêm <b>${k}</b> ${obj}` : `cho ${others[i]} <b>${k}</b> ${obj}`);
      }
      if (cur > 40 || cur === start) return null;
      return num(`${a} có một số ${obj}. ${a} ${parts.join(', sau đó ')} thì ${a} có <b>${cur}</b> ${obj}. Hỏi lúc đầu ${a} có bao nhiêu ${obj}?`, start, { extra: [cur, Math.abs(2 * cur - start), start + 2] });
    });
  }
  function halfBack(d) {
    const [a, b] = names(2);
    const r = R(1, d <= 2 ? 5 : 8);
    if (d <= 2) return num(`Trong đĩa có một số cái kẹo. ${a} lấy đi <b>một nửa</b> số kẹo thì trong đĩa còn lại <b>${r}</b> cái kẹo. Hỏi lúc đầu trong đĩa có bao nhiêu cái kẹo?`, 2 * r, { extra: [r, r + 2, 4 * r] });
    if (Math.random() < 0.5) return num(`Trong đĩa có một số cái kẹo. ${a} lấy đi <b>một nửa</b> số kẹo. Sau đó ${b} lấy đi <b>một nửa</b> số kẹo còn lại. Cuối cùng trong đĩa còn <b>${r}</b> cái kẹo. Hỏi lúc đầu trong đĩa có bao nhiêu cái kẹo?`, 4 * r, { extra: [2 * r, 3 * r, 8 * r] });
    const k = R(1, 4);
    return num(`Trong đĩa có một số cái kẹo. ${a} lấy đi <b>một nửa</b> số kẹo, rồi ${b} lấy thêm <b>${k}</b> cái thì trong đĩa còn <b>${r}</b> cái kẹo. Hỏi lúc đầu trong đĩa có bao nhiêu cái kẹo?`, 2 * (r + k), { extra: [2 * r + k, r + k, 2 * r] });
  }
  function exchange3(d) {
    return retry(() => {
      const pour = Math.random() < 0.3;
      const P = pour ? ['can thứ nhất', 'can thứ hai', 'can thứ ba'] : names(3);
      const unit = pour ? 'lít' : 'viên bi';
      const E = R(5, 12);
      const nT = d <= 2 ? 2 : pour ? 3 : 4;
      const T = [];
      for (let i = 0; i < nT; i++) { const f = R(0, 2); let t = R(0, 2); while (t === f) t = R(0, 2); T.push([f, t, R(1, 6)]); }
      const cur = [E, E, E];
      for (const [f, t, k] of [...T].reverse()) { cur[f] += k; cur[t] -= k; }
      const init = [...cur];
      const fw = [...init];
      for (const [f, t, k] of T) { if (fw[f] < k) return null; fw[f] -= k; fw[t] += k; }
      if (init.some((x) => x < 1) || new Set(init).size < 2) return null;
      const ask = R(0, 2);
      const txt = T.map(([f, t, k]) => (pour ? `rót ${k} lít từ ${P[f]} sang ${P[t]}` : `${P[f]} cho ${P[t]} ${k} viên`)).join(', sau đó ');
      const intro = pour ? `Có ba can đựng nước mắm. Người ta ${txt} thì mỗi can đều chứa đúng <b>${E}</b> lít.` : `${P.join(', ')} mỗi bạn có một số viên bi. ${txt[0].toUpperCase() + txt.slice(1)}. Khi đó mỗi bạn đều có đúng <b>${E}</b> viên bi.`;
      return num(`${intro} Hỏi lúc đầu ${pour ? P[ask] : P[ask]} có bao nhiêu ${unit}?`, init[ask], { extra: [E, init[(ask + 1) % 3], 2 * E - init[ask]] });
    });
  }
  function sumDiff(d) {
    return retry(() => {
      const T = R(8, 10 + 5 * d), k = R(1, 6);
      if ((T - k) % 2 || T - k < 2) return null;
      const A = (T - k) / 2, B = A + k;
      const [x, y] = pick([['bánh dâu', 'bánh sô-cô-la'], ['bông hoa đỏ', 'bông hoa vàng'], ['bạn nam', 'bạn nữ']]);
      const whole = x.startsWith('bánh') ? 'chiếc bánh' : x.startsWith('bông') ? 'bông hoa' : 'bạn';
      const askB = Math.random() < 0.5;
      return num(`Có tất cả <b>${T}</b> ${whole} gồm ${x} và ${y}. Nếu có thêm <b>${k}</b> ${x} thì số ${x} bằng số ${y}. Hỏi có bao nhiêu ${askB ? y : x}?`, askB ? B : A, { extra: [askB ? A : B, T - k, Math.floor(T / 2)] });
    });
  }
  function pairSums(d) {
    return retry(() => {
      const [A, B, C] = pick([['quả bóng', 'ô tô', 'gấu bông'], ['quả lê', 'quả táo', 'quả cam'], ['bút chì', 'bút màu', 'thước kẻ']]);
      const a = R(1, 9), b = R(1, 9), c = R(1, 9);
      if (a + b + c > 20 && d <= 2) return null;
      const which = R(0, 2);
      return num(`Nam có ba loại đồ vật: ${A}, ${B} và ${C}. Biết tổng số ${A} và ${B} là <b>${a + b}</b>, tổng số ${B} và ${C} là <b>${b + c}</b>, tổng số ${A} và ${C} là <b>${a + c}</b>. Hỏi Nam có bao nhiêu ${[A, B, C][which]}?`, [a, b, c][which], { extra: [a + b + c, [a, b, c][(which + 1) % 3]] });
    });
  }
  const REV = (d) => variant(d, [
    [[1, 2, 3, 4], findNum, 3],
    [[1, 2, 3, 4], storyBack, 3],
    [[1, 2, 3, 4], halfBack, 2],
    [[2, 3, 4], exchange3, 2],
    [[2, 3, 4], sumDiff, 2],
    [[2, 3, 4], pairSums, 2],
  ]);

  // ======================= 8. SỐ VÀ CHỮ SỐ =======================
  const tens = (n) => Math.floor(n / 10), units = (n) => n % 10;
  const TWO = range(10, 99);
  function digitExtreme(d) {
    return retry(() => {
      const useSum = Math.random() < 0.6;
      const k = useSum ? R(2, d <= 2 ? 10 : 15) : R(1, 7);
      const f = useSum ? (n) => tens(n) + units(n) : (n) => Math.abs(tens(n) - units(n));
      const pool = TWO.filter((n) => f(n) === k);
      const kinds = d <= 1 ? [['', () => true]] : [['', () => true], ['lẻ ', (n) => n % 2 === 1], ['chẵn ', (n) => n % 2 === 0]];
      const one = () => {
        const [kn, kf] = pick(kinds), big = Math.random() < 0.5, c = pool.filter(kf);
        if (!c.length) return null;
        return { t: `số ${kn}${big ? 'lớn nhất' : 'bé nhất'}`, v: big ? Math.max(...c) : Math.min(...c) };
      };
      const cond = `có hai chữ số mà <b>${useSum ? 'tổng' : 'hiệu'}</b> hai chữ số bằng <b>${k}</b>`;
      if (d <= 2) { const o = one(); return o && num(`Tìm ${o.t} ${cond}.`, o.v, { extra: [pool[0], pool[pool.length - 1], o.v + 9] }); }
      const o1 = one(), o2 = one();
      if (!o1 || !o2 || o1.t === o2.t || o1.v === o2.v) return null;
      const [hi, lo] = o1.v > o2.v ? [o1, o2] : [o2, o1];
      if (Math.random() < 0.5 && hi.v + lo.v <= (d >= 4 ? 200 : 120)) return num(`Tính tổng của ${hi.t} và ${lo.t} ${cond}.`, hi.v + lo.v, { extra: [hi.v - lo.v, hi.v + lo.v + 10] });
      return num(`Tính hiệu của ${hi.t} và ${lo.t} ${cond}.`, hi.v - lo.v, { extra: [hi.v + lo.v, hi.v - lo.v + 10] });
    });
  }
  function formNumbers(d) {
    return retry(() => {
      const kN = d <= 1 ? 3 : d === 2 ? 4 : 5;
      const digs = shuffle(range(0, 9)).slice(0, kN).sort((a, b) => a - b);
      const distinct = d <= 2 ? true : Math.random() < 0.5;
      const all = [];
      for (const a of digs) if (a) for (const b of digs) if (!distinct || a !== b) all.push(10 * a + b);
      const even = all.filter((n) => n % 2 === 0), odd = all.filter((n) => n % 2 === 1);
      const asks = [
        ['bao nhiêu số như vậy?', all.length],
        ['số lớn nhất là số nào?', Math.max(...all)],
        ['số bé nhất là số nào?', Math.min(...all)],
      ];
      if (d >= 2) {
        if (even.length) asks.push(['bao nhiêu số chẵn?', even.length], ['số chẵn lớn nhất là số nào?', Math.max(...even)]);
        if (odd.length) asks.push(['bao nhiêu số lẻ?', odd.length], ['số lẻ bé nhất là số nào?', Math.min(...odd)]);
      }
      if (d >= 3) asks.push(['tổng của số lớn nhất và số bé nhất là bao nhiêu?', Math.max(...all) + Math.min(...all)], ['hiệu của số lớn nhất và số bé nhất là bao nhiêu?', Math.max(...all) - Math.min(...all)]);
      const [q, ans] = pick(asks);
      return num(`Cho các chữ số: <b>${digs.join(', ')}</b>. Lập các số có hai chữ số ${distinct ? '<b>khác nhau</b> (hai chữ số trong mỗi số khác nhau)' : '(các chữ số có thể lặp lại)'} từ các chữ số trên. Trong các số lập được, ${q.startsWith('bao') ? 'có ' + q : q}`, ans, { extra: [all.length, ans + 10, Math.abs(ans - 1)] });
    });
  }
  function deleteDigit(d) {
    return retry(() => {
      const n = R(10, 99), t = tens(n), u = units(n);
      const delTens = Math.random() < 0.5;
      if (delTens && u === 0) return null;
      const left = delTens ? u : t;
      return num(`Nếu xoá đi chữ số <b>${delTens ? t : u}</b> ở hàng ${delTens ? 'chục' : 'đơn vị'} của số <b>${n}</b> thì số đó giảm đi bao nhiêu đơn vị?`, n - left, { extra: [delTens ? t : u, delTens ? t * 10 : u, n - left + 1] });
    });
  }
  const NAMED1 = [['số lớn nhất có một chữ số', 9], ['số bé nhất có một chữ số', 0], ['số lẻ bé nhất có một chữ số', 1], ['số chẵn lớn nhất có một chữ số', 8], ['số lẻ lớn nhất có một chữ số', 9]];
  const NAMED2 = [['số bé nhất có hai chữ số', 10], ['số lớn nhất có hai chữ số', 99], ['số lẻ bé nhất có hai chữ số', 11], ['số chẵn lớn nhất có hai chữ số', 98], ['số tròn chục lớn nhất có hai chữ số', 90], ['số chẵn bé nhất có hai chữ số', 10]];
  function namedNums(d) {
    return retry(() => {
      const pool = d <= 1 ? NAMED1 : NAMED1.concat(NAMED2);
      const v = pick(d <= 1 ? [1, 2] : [1, 2, 3]);
      if (v === 3) {
        const [t, x] = pick(pool), after = Math.random() < 0.5;
        if (!after && x === 0) return null;
        return num(`Tìm số liền ${after ? 'sau' : 'trước'} của ${t}.`, after ? x + 1 : x - 1, { extra: [x, after ? x - 1 : x + 1] });
      }
      const [[t1, a], [t2, b]] = shuffle(pool).slice(0, 2);
      if (a === b) return null;
      const [hi, lo] = a > b ? [[t1, a], [t2, b]] : [[t2, b], [t1, a]];
      if (v === 1 && hi[1] + lo[1] <= (d >= 4 ? 200 : 100)) return num(`Tính tổng của ${hi[0]} và ${lo[0]}.`, hi[1] + lo[1], { extra: [hi[1] - lo[1], hi[1] + lo[1] + 1] });
      return num(`Tính hiệu của ${hi[0]} và ${lo[0]}.`, hi[1] - lo[1], { extra: [hi[1] + lo[1], hi[1] - lo[1] + 1] });
    });
  }
  function bridge(d) {
    return retry(() => {
      const steps = d <= 1 ? 1 : d <= 3 ? 2 : 3;
      const L = ['A', 'B', 'C', 'D'];
      let known = String(R(3, d <= 1 ? 18 : 60)), val = +known;
      const sent = [];
      for (let i = 0; i < steps; i++) {
        const X = L[i], k = R(0, 3);
        const nv = [val + 1, val - 1, val + 1, val - 1][k];
        if (nv < 0) return null;
        sent.push([`${X} là số liền sau của ${known}`, `${X} là số liền trước của ${known}`, `Số liền trước của ${X} là ${known}`, `Số liền sau của ${X} là ${known}`][k]);
        known = X; val = nv;
      }
      return num(`${sent.join('. ')}. Tìm ${known}.`, val, { extra: [val + 2, Math.max(0, val - 2), val + 1] });
    });
  }
  function ineqExtreme(d) {
    return retry(() => {
      const form = R(0, d <= 1 ? 1 : 3);
      let expr, test, bounded = true;
      if (form === 0) { const a = R(1, 10 + 5 * d), b = a + R(2, 9); expr = `${a} + … < ${b}`; test = (x) => a + x < b; }
      else if (form === 1) { const a = R(2, 9), b = R(1, a - 1), c = R(a - b + 2, a - b + 8); expr = `${a} − ${b} < … < ${c}`; test = (x) => a - b < x && x < c; }
      else if (form === 2) { const a = R(5, 15 + 5 * d), b = R(1, 9); expr = `… − ${b} > ${a}`; test = (x) => x - b > a; bounded = false; }
      else { const a = R(10, 20 + 5 * d), b = R(2, a - 3); expr = `${a} − … < ${b}`; test = (x) => x <= a && a - x < b; }
      const sat = range(0, 150).filter(test);
      const par = pick(['', 'lẻ ', 'chẵn ']);
      const s2 = sat.filter((x) => (par === 'lẻ ' ? x % 2 === 1 : par === 'chẵn ' ? x % 2 === 0 : true));
      if (!s2.length) return null;
      const big = form === 0 || (bounded && Math.random() < 0.6);
      const ans = big ? Math.max(...s2) : Math.min(...s2);
      return num(`Tìm số ${par}${big ? 'lớn nhất' : 'bé nhất'} có thể điền vào chỗ chấm:`, ans, { visual: eqv([expr]), extra: [ans + 1, Math.abs(ans - 1), ans + 2] });
    });
  }
  function seqNth(d) {
    return retry(() => {
      const s = R(1, d <= 1 ? 3 : 7), n = R(5, d <= 1 ? 7 : 12);
      if (Math.random() < 0.5) {
        const a = R(2, 6);
        return num(`Hàng ghế thứ nhất có ${a} chỗ ngồi, hàng thứ hai có ${a + s} chỗ, hàng thứ ba có ${a + 2 * s} chỗ, … (mỗi hàng nhiều hơn hàng trước ${s} chỗ). Hỏi hàng ghế thứ <b>${n}</b> có bao nhiêu chỗ ngồi?`, a + (n - 1) * s, { extra: [a + n * s, a + (n - 2) * s, n * s] });
      }
      const a = (n - 1) * s + R(1, 15);
      return num(`Cho dãy số cách đều: <b>${a}, ${a - s}, ${a - 2 * s}, …</b> Số thứ <b>${n}</b> của dãy là số nào?`, a - (n - 1) * s, { extra: [a - n * s, a - (n - 2) * s, a - (n + 1) * s] });
    });
  }
  function countRange(d) {
    if (d >= 3 && Math.random() < 0.5) {
      const X = 2 * R(6, 15) + 1, Y = 2 * R(5, 14);
      return num(`Một khu phố có hai dãy nhà. Các nhà bên trái được đánh số lẻ từ 1 đến ${X}, các nhà bên phải được đánh số chẵn từ 2 đến ${Y}. Hỏi khu phố có tất cả bao nhiêu ngôi nhà?`, (X + 1) / 2 + Y / 2, { extra: [X + Y, Math.floor((X + Y) / 2) + 1, (X + 1) / 2 + Y / 2 + 1] });
    }
    const a = R(0, 1), b = R(10, 20 + 10 * d);
    return num(`Một quyển sổ có các trang được đánh số liên tiếp từ ${a} đến ${b}. Hỏi quyển sổ có bao nhiêu trang?`, b - a + 1, { extra: [b - a, b, b + 1] });
  }
  const DIGIT = (d) => variant(d, [
    [[1, 2, 3, 4], digitExtreme, 3],
    [[1, 2, 3, 4], formNumbers, 3],
    [[2, 3, 4], deleteDigit, 2],
    [[1, 2, 3, 4], namedNums, 2],
    [[1, 2, 3, 4], bridge, 2],
    [[1, 2, 3, 4], ineqExtreme, 2],
    [[1, 2, 3, 4], seqNth, 2],
    [[1, 2, 3, 4], countRange, 1],
  ]);

  // ======================= 9. TÍNH TUỔI =======================
  const BOYS = ['Nam', 'Khôi', 'Tuấn', 'Hùng', 'Minh'], GIRLS = ['Mai', 'Lan', 'Hoa', 'Linh', 'Thu'];
  function ageQ(d) {
    return retry(() => {
      const [a, b, c] = names(3);
      const bro = pick(BOYS.filter((x) => x !== a)), sis = pick(GIRLS.filter((x) => x !== a));
      const v = pick(d <= 1 ? [1, 2, 3] : d === 2 ? [1, 2, 3, 4, 5, 6] : [3, 4, 5, 6, 7, 8, 9]);
      if (v === 1) {
        const x = R(3, 8), y = x + R(2, 6), n = R(2, 9);
        return num(`Năm nay ${a} ${x} tuổi, anh ${bro} ${y} tuổi. Hỏi ${n} năm nữa anh ${bro} hơn ${a} bao nhiêu tuổi?`, y - x, { extra: [y - x + n, n, y + n - x + 1] });
      }
      if (v === 2) {
        const x = R(3, 7), D = R(2, 6), n = R(2, 6);
        return num(`${n} năm nữa ${a} ${x + n} tuổi. Chị của ${a} hơn ${a} ${D} tuổi. Hỏi năm nay chị của ${a} bao nhiêu tuổi?`, x + D, { extra: [x + n + D, x, x + D + 1] });
      }
      if (v === 3) {
        const x = R(4, 8), y = x + R(2, 5), t = y + R(1, 6);
        return num(`Năm nay ${a} ${x} tuổi, chị ${sis} ${y} tuổi. Hỏi khi chị ${sis} ${t} tuổi thì ${a} bao nhiêu tuổi?`, t - (y - x), { extra: [t, t - x, y - x] });
      }
      if (v === 4) {
        const p = R(5, 9), q = p + R(2, 6), F = R(30, 45);
        return num(`Năm nay ${a} ${p} tuổi. Khi ${a} lên ${q} tuổi thì bố ${a} ${F} tuổi. Hỏi năm nay bố ${a} bao nhiêu tuổi?`, F - (q - p), { extra: [F, F + (q - p), F - q] });
      }
      if (v === 5) {
        const n = R(2, 5), x = R(4, 8), D = R(20, 30);
        return num(`${n} năm trước, ${a} ${x} tuổi và ${a} kém mẹ ${D} tuổi. Hỏi năm nay mẹ của ${a} bao nhiêu tuổi?`, x + n + D, { extra: [x + D, x + D - n, D + n] });
      }
      if (v === 6) {
        const x = R(3, 9), y = R(3, 12), n = R(2, 5);
        if (Math.random() < 0.5) return num(`Năm nay ${a} ${x} tuổi, ${b} ${y} tuổi. Hỏi ${n} năm nữa tổng số tuổi của hai bạn là bao nhiêu?`, x + y + 2 * n, { extra: [x + y + n, x + y, x + y + 2 * n + 1] });
        return num(`Năm nay ${a} ${x} tuổi, ${b} ${y} tuổi. Hỏi bao nhiêu năm nữa thì tổng số tuổi của hai bạn là <b>${x + y + 2 * n}</b>?`, n, { extra: [2 * n, n + 1, x + y] });
      }
      if (v === 7) {
        const k = 3, ages = [R(3, 8), R(3, 8), R(3, 8)], S = ages[0] + ages[1] + ages[2], n = R(1, 4);
        return num(`Hiện nay tổng số tuổi của ba bạn ${a}, ${b} và ${c} là <b>${S}</b>. Hỏi bao nhiêu năm nữa thì tổng số tuổi của ba bạn là <b>${S + k * n}</b>?`, n, { extra: [k * n, n + 1, S] });
      }
      if (v === 8) {
        const t = R(3, 7), f = t + R(22, 30), F = f + R(5, 15);
        return num(`Khi ${a} ${t} tuổi thì bố của ${a} ${f} tuổi. Hỏi khi bố của ${a} ${F} tuổi thì ${a} bao nhiêu tuổi?`, F - (f - t), { extra: [F - f, F - t, f - t] });
      }
      const kids = [R(15, 24)];
      kids.push(kids[0] - R(3, 8)); kids.push(kids[1] - R(3, 8));
      const n = R(1, 5), sumK = kids[0] + kids[1] + kids[2], P = sumK + 3 * n;
      if (kids[2] < 1 || P < 40) return null;
      return num(`Năm nay bác Hùng <b>${P}</b> tuổi và có ba người con: ${kids[0]} tuổi, ${kids[1]} tuổi và ${kids[2]} tuổi. Hỏi bao nhiêu năm nữa thì tổng số tuổi của ba người con bằng số tuổi của bác Hùng hiện nay?`, n, { extra: [3 * n, P - sumK, n + 1] });
    });
  }
  const AGE = (d) => ageQ(d);

  // ======================= 10. Ô SỐ KÌ DIỆU =======================
  const TRI_POS = [[110, 22], [200, 178], [20, 178], [155, 100], [110, 178], [65, 100]];
  const TRI_SIDES = [[0, 3, 1], [1, 4, 2], [2, 5, 0]];
  const SQ_POS = [[20, 20], [200, 20], [200, 200], [20, 200], [110, 20], [200, 110], [110, 200], [20, 110]];
  const SQ_SIDES = [[0, 4, 1], [1, 5, 2], [2, 6, 3], [3, 7, 0]];
  function nodeFig(pos, sides, vals, shown, ask, w, h) {
    const lines = sides.map(([p, , q]) => `<line x1="${pos[p][0]}" y1="${pos[p][1]}" x2="${pos[q][0]}" y2="${pos[q][1]}" stroke="#8d6e63" stroke-width="3"/>`).join('');
    const nodes = pos.map(([x, y], i) => {
      const t = i === ask ? '?' : shown.has(i) ? vals[i] : '';
      return `<circle cx="${x}" cy="${y}" r="17" fill="${i === ask ? '#fff3c4' : '#fffde7'}" stroke="#f9a825" stroke-width="3"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-size="20" font-weight="800" fill="${i === ask ? '#e65100' : '#333'}">${t}</text>`;
    }).join('');
    return svg(w, h, lines + nodes, 240);
  }
  // Ẩn bớt ô cho tới khi ô hỏi chỉ còn một giá trị có thể
  function revealUntilUnique(sols, sol, n, ask, minShown) {
    const shown = new Set();
    let alive = sols;
    const uniq = () => new Set(alive.map((p) => p[ask])).size === 1;
    for (const i of shuffle(range(0, n - 1).filter((i) => i !== ask))) {
      if (uniq() && shown.size >= minShown) break;
      shown.add(i);
      alive = alive.filter((p) => p[i] === sol[i]);
    }
    return uniq() ? shown : null;
  }
  function triMagic(d) {
    return retry(() => {
      const base = d <= 1 ? range(1, 6) : d === 2 ? (() => { const s = R(0, 3); return range(s, s + 5); })() : shuffle(range(0, 9)).slice(0, 6).sort((a, b) => a - b);
      const sols = perms(base).filter((p) => TRI_SIDES.every((s) => s.reduce((t, i) => t + p[i], 0) === p[0] + p[3] + p[1]));
      if (!sols.length) return null;
      const sol = pick(sols), S = sol[0] + sol[3] + sol[1];
      const same = sols.filter((p) => p[0] + p[3] + p[1] === S);
      const ask = R(0, 5);
      const shown = revealUntilUnique(same, sol, 6, ask, d <= 1 ? 3 : 1);
      if (!shown) return null;
      return num(`Điền các số <b>${base.join(', ')}</b> vào các ô tròn, mỗi số dùng đúng một lần, sao cho tổng ba số trên mỗi cạnh của hình tam giác đều bằng <b>${S}</b>. Số ở ô dấu ? là số nào?`, sol[ask], { visual: nodeFig(TRI_POS, TRI_SIDES, sol, shown, ask, 220, 200), options: choiceFrom(sol[ask], base.filter((x) => ![...shown].some((i) => sol[i] === x)), 4, () => pick(base)) });
    });
  }
  let SQ_CACHE = null;
  function sqMagic(d) {
    if (!SQ_CACHE) SQ_CACHE = perms(range(1, 8)).filter((p) => SQ_SIDES.every((s) => s.reduce((t, i) => t + p[i], 0) === p[0] + p[4] + p[1]));
    return retry(() => {
      const sol = pick(SQ_CACHE), S = sol[0] + sol[4] + sol[1];
      const same = SQ_CACHE.filter((p) => p[0] + p[4] + p[1] === S);
      const ask = R(0, 7);
      const shown = revealUntilUnique(same, sol, 8, ask, 2);
      if (!shown) return null;
      return num(`Điền các số từ <b>1 đến 8</b> vào các ô tròn, mỗi số dùng đúng một lần, sao cho tổng ba số trên mỗi cạnh của hình vuông đều bằng <b>${S}</b>. Số ở ô dấu ? là số nào?`, sol[ask], { visual: nodeFig(SQ_POS, SQ_SIDES, sol, shown, ask, 220, 220), options: choiceFrom(sol[ask], range(1, 8).filter((x) => ![...shown].some((i) => sol[i] === x)), 4, () => R(1, 8)) });
    });
  }
  const MS3 = [[2, 7, 6], [9, 5, 1], [4, 3, 8]];
  const LINES3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  function gridMagic(d) {
    let g;
    if (d <= 2) { // bảng 3 số cách đều, mỗi hàng/cột/chéo có tổng bằng nhau
      const a = R(0, 4), s = R(1, 3), [x, y, z] = [a, a + s, a + 2 * s];
      g = [[y, z, x], [x, y, z], [z, x, y]];
    } else {
      const k = R(0, d === 3 ? 2 : 5);
      g = MS3.map((r) => r.map((v) => v + k));
    }
    for (let t = R(0, 3); t > 0; t--) g = g[0].map((_, c) => g.map((r) => r[c]).reverse());
    if (Math.random() < 0.5) g = g.map((r) => [...r].reverse());
    const f = g.flat(), S = f[0] + f[1] + f[2];
    const ask = R(0, 8);
    const line = pick(LINES3.filter((l) => l.includes(ask)));
    const shown = new Set(line.filter((i) => i !== ask));
    for (const i of shuffle(range(0, 8))) if (shown.size < 2 + (d <= 2 ? 3 : 2) && i !== ask) shown.add(i);
    const cells = f.map((v, i) => (i === ask ? '<div class="ms q">?</div>' : shown.has(i) ? `<div class="ms">${v}</div>` : '<div class="ms"></div>'));
    return num(`Điền số vào bảng sao cho tổng các số trên mỗi hàng ngang, mỗi cột dọc và mỗi đường chéo đều bằng <b>${S}</b>. Số ở ô dấu ? là số nào?`, f[ask], { visual: `<div class="magic">${cells.join('')}</div>` });
  }
  function crossSum(d) {
    const mk = () => { const o = range(1, 4).map(() => R(1, d <= 1 ? 5 : 9)); return { o, c: o.reduce((a, b) => a + b, 0) }; };
    const ex = [mk(), mk(), mk()];
    const askC = Math.random() < 0.5, ai = R(0, 3);
    const fig = (e, last) => {
      const v = (i) => (last && !askC && i === ai ? '?' : e.o[i]);
      const c = last && askC ? '?' : e.c;
      const cell = (t) => `<div class="ms${t === '?' ? ' q' : ''}">${t}</div>`;
      return `<div class="magic" style="grid-template-columns:repeat(3,46px);grid-auto-rows:46px"><div></div>${cell(v(0))}<div></div>${cell(v(1))}${cell(c)}${cell(v(2))}<div></div>${cell(v(3))}<div></div></div>`;
    };
    const ans = askC ? ex[2].c : ex[2].o[ai];
    return num('Quan sát quy luật của hai hình đầu và tìm số ở ô dấu ? trong hình thứ ba.', ans, { visual: `<div style="display:flex;gap:18px;justify-content:center;flex-wrap:wrap">${ex.map((e, i) => fig(e, i === 2)).join('')}</div>`, extra: [ans + 1, Math.abs(ans - 2)] });
  }
  const VENN2 = { A: [[60, 95]], AB: [[130, 95]], B: [[200, 95]] };
  const VENN3 = { A: [[70, 68]], B: [[210, 68]], C: [[140, 188]], AB: [[140, 52]], AC: [[100, 128]], BC: [[180, 128]], ABC: [[140, 102]] };
  function venn(d) {
    return retry(() => {
      const three = d >= 3;
      const regs = three ? ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC'] : ['A', 'B', 'AB'];
      const pool = shuffle(range(1, three ? 40 : 30));
      const cnt = {};
      for (const r of regs) cnt[r] = r.length === 1 ? R(1, 3) : three ? R(0, 1) : R(1, 3);
      const items = [];
      for (const r of regs) for (let i = 0; i < cnt[r]; i++) items.push({ r, v: pool.pop() });
      const pos = three ? VENN3 : VENN2;
      const txt = regs.map((r) => {
        const its = items.filter((it) => it.r === r);
        const [[x, y]] = pos[r];
        const step = 20, y0 = y - ((its.length - 1) * step) / 2;
        return its.map((it, i) => `<text x="${x}" y="${y0 + i * step + 6}" text-anchor="middle" font-size="16" font-weight="700" fill="#333">${it.v}</text>`).join('');
      }).join('');
      const circ = three
        ? `<circle cx="105" cy="85" r="66" fill="#ef9a9a55" stroke="#c62828" stroke-width="2"/><circle cx="175" cy="85" r="66" fill="#90caf955" stroke="#1565c0" stroke-width="2"/><circle cx="140" cy="148" r="66" fill="#a5d6a755" stroke="#2e7d32" stroke-width="2"/><text x="40" y="30" font-size="20" font-weight="800" fill="#c62828">A</text><text x="232" y="30" font-size="20" font-weight="800" fill="#1565c0">B</text><text x="215" y="210" font-size="20" font-weight="800" fill="#2e7d32">C</text>`
        : `<circle cx="95" cy="95" r="75" fill="#ef9a9a55" stroke="#c62828" stroke-width="2"/><circle cx="165" cy="95" r="75" fill="#90caf955" stroke="#1565c0" stroke-width="2"/><text x="22" y="28" font-size="20" font-weight="800" fill="#c62828">A</text><text x="228" y="28" font-size="20" font-weight="800" fill="#1565c0">B</text>`;
      const fig = svg(280, three ? 225 : 190, circ + txt, 300);
      const count = (pred) => items.filter((it) => pred(it.r)).length;
      const qs = [
        ['Có tất cả bao nhiêu số trong hình?', items.length],
        ['Có bao nhiêu số <b>chỉ</b> nằm trong hình A?', count((r) => r === 'A')],
        ['Có bao nhiêu số nằm trong hình A?', count((r) => r.includes('A'))],
        ['Có bao nhiêu số nằm trong cả hình A và hình B?', count((r) => r.includes('A') && r.includes('B'))],
        ['Có bao nhiêu số nằm trong hình B nhưng không nằm trong hình A?', count((r) => r.includes('B') && !r.includes('A'))],
      ];
      if (three) qs.push(['Có bao nhiêu số nằm trong <b>ít nhất hai</b> hình?', count((r) => r.length >= 2)], ['Có bao nhiêu số nằm trong <b>đúng một</b> hình?', count((r) => r.length === 1)], ['Có bao nhiêu số nằm trong hình C nhưng không nằm trong hình B?', count((r) => r.includes('C') && !r.includes('B'))]);
      const [q, ans] = pick(qs);
      return num(`Quan sát sơ đồ. ${q}`, ans, { visual: fig, extra: [ans + 1, Math.abs(ans - 1), items.length] });
    });
  }
  const MAGIC = (d) => variant(d, [
    [[1, 2, 3, 4], triMagic, 4],
    [[3, 4], sqMagic, 2],
    [[1, 2, 3, 4], gridMagic, 2],
    [[1, 2, 3, 4], crossSum, 2],
    [[1, 2, 3, 4], venn, 3],
  ]);

  // ======================= 11. GIẢ SỬ, NÓI DỐI, SUY LUẬN SỐ =======================
  function liar(d) {
    return retry(() => {
      const P = names(3);
      const L = d <= 1 ? 1 : pick([1, 2]);
      const [what, did] = pick([['chùm chìa khoá', 'đã cầm chùm chìa khoá'], ['chiếc bánh', 'đã ăn chiếc bánh'], ['cái cốc', 'đã làm vỡ cái cốc']]);
      const st = P.map((_, i) => {
        const others = [0, 1, 2].filter((j) => j !== i);
        const X = pick(others);
        return pick([
          { t: 'Con không làm ạ.', f: (c) => c !== i },
          { t: `Bạn ${P[X]} làm đấy ạ.`, f: (c) => c === X },
          { t: `Bạn ${P[X]} không làm đâu ạ.`, f: (c) => c !== X },
        ]);
      });
      const cand = [0, 1, 2].filter((c) => st.filter((s) => !s.f(c)).length === L);
      if (cand.length !== 1) return null;
      const lines = P.map((p, i) => `• ${p} nói: "${st[i].t}"`).join('<br>');
      return long(choice(`Mẹ hỏi ba bạn ai ${did.replace('đã ', '')}. Chỉ có một bạn ${did}.<br>${lines}<br>Biết rằng có <b>${L}</b> bạn nói dối. Hỏi ai ${did}?`, P[cand[0]], [...P]));
    });
  }
  function hypo(d) {
    return retry(() => {
      const [x, y] = names(2);
      const a = R(5, 15), b = R(3, 15), k = R(1, 5);
      const sc = pick([
        [`${x} cho ${y} ${k} viên bi`, a - k, b + k],
        [`${x} có thêm ${k} viên bi nữa`, a + k, b],
        [`${y} cho ${x} ${k} viên bi`, a + k, b - k],
        [`${x} bị mất ${k} viên bi`, a - k, b],
      ]);
      const [txt, A, B] = sc;
      if (A < 0 || B < 0) return null;
      const t1 = Math.random() < 0.5, t2 = Math.random() < 0.5;
      const diff = A - B;
      let s1;
      if (t1) s1 = diff === 0 ? 'Số bi của hai bạn bằng nhau.' : diff > 0 ? `${x} có nhiều hơn ${y} ${diff} viên bi.` : `${y} có nhiều hơn ${x} ${-diff} viên bi.`;
      else {
        const w = Math.abs(diff) + pick([1, 2, 3]);
        s1 = diff >= 0 ? `${x} có nhiều hơn ${y} ${w} viên bi.` : `${y} có nhiều hơn ${x} ${w} viên bi.`;
      }
      const tot = A + B;
      if (tot < 3) return null;
      const s2 = `Tổng số bi của hai bạn là ${t2 ? tot : tot + pick([1, 2, -1, -2])} viên.`;
      const cTxt = t1 && t2 ? 'Cả A và B đều đúng.' : !t1 && !t2 ? 'Cả A và B đều sai.' : pick(['Cả A và B đều đúng.', 'Cả A và B đều sai.']);
      const ans = t1 && t2 ? 'C' : !t1 && !t2 ? 'C' : t1 ? 'A' : 'B';
      return long(choice(`${x} có <b>${a}</b> viên bi, ${y} có <b>${b}</b> viên bi. Nếu ${txt} thì:<br>A. ${s1}<br>B. ${s2}<br>C. ${cTxt}<br>Chọn câu trả lời đúng.`, ans, ['A', 'B', 'C']));
    });
  }
  function balls(d) {
    return retry(() => {
      const k = d <= 1 ? 2 : d === 2 ? 3 : pick([3, 4]);
      const cols = shuffle(['xanh', 'đỏ', 'vàng', 'tím']).slice(0, k);
      const N = R(k * 2 + 1, k === 2 ? 12 : k === 3 ? 13 : 16);
      const extras = [
        { t: '', f: () => true },
        { t: ` Số bi mỗi màu đều là số lẻ.`, f: (v) => v.every((x) => x % 2 === 1) },
        { t: ` Số bi ${cols[k - 1]} nhiều hơn 1.`, f: (v) => v[k - 1] > 1 },
        { t: ` Số bi ${cols[k - 1]} nhiều hơn ${k === 2 ? 3 : 2}.`, f: (v) => v[k - 1] > (k === 2 ? 3 : 2) },
      ];
      const ex = pick(extras);
      const sols = [];
      const rec = (pre, left) => {
        if (pre.length === k) { if (left === 0 && ex.f(pre)) sols.push(pre); return; }
        const max = pre.length ? pre[pre.length - 1] - 1 : left;
        for (let v = 1; v <= Math.min(max, left); v++) rec([...pre, v], left - v);
      };
      rec([], N);
      if (sols.length !== 1) return null;
      const sol = sols[0];
      const chain = cols.slice(0, -1).map((c, i) => `số bi ${c} nhiều hơn số bi ${cols[i + 1]}`).join(', ');
      const ai = R(0, k - 1);
      return num(`Hộp có <b>${N}</b> viên bi gồm ${k} màu: ${shuffle([...cols]).join(', ')}. Biết rằng ${chain}.${ex.t} Hỏi có bao nhiêu viên bi màu ${cols[ai]}?`, sol[ai], { extra: [sol[(ai + 1) % k], sol[ai] + 1, Math.abs(sol[ai] - 2)] });
    });
  }
  function distinctMax(d) {
    return retry(() => {
      const n = d <= 2 ? 3 : pick([3, 4]), m = pick([1, 2]);
      const ppl = names(n);
      const others = range(m, m + n - 2).reduce((a, b) => a + b, 0);
      const mx = R(m + n, m + n + 6), T = others + mx;
      const [obj, verb] = pick([['cái bánh', 'làm'], ['bông hoa', 'gấp'], ['chiếc áo', 'quyên góp']]);
      return num(`${ppl.join(', ')} ${verb} được tất cả <b>${T}</b> ${obj}. Mỗi bạn ${verb} được ít nhất <b>${m}</b> ${obj} và số ${obj} của các bạn đều <b>khác nhau</b>. Hỏi ${ppl[0]} ${verb} được <b>nhiều nhất</b> bao nhiêu ${obj}?`, mx, { extra: [T - m * (n - 1), mx - 1, Math.floor(T / n)] });
    });
  }
  function matches(d) {
    if (d >= 3 && Math.random() < 0.5) {
      const n = R(3, d === 3 ? 5 : 7);
      return num(`Có <b>${n}</b> bạn gặp nhau, mỗi bạn bắt tay mỗi bạn khác đúng một lần. Hỏi có tất cả bao nhiêu cái bắt tay?`, (n * (n - 1)) / 2, { extra: [n * (n - 1), n, n - 1] });
    }
    const n = R(4, 10 + 5 * d);
    return num(`Có <b>${n}</b> võ sĩ thi đấu. Mỗi trận có 2 người đấu, người thua bị loại, người thắng đấu tiếp. Hỏi sau bao nhiêu trận thì chọn ra được nhà vô địch?`, n - 1, { extra: [n, Math.floor(n / 2), n + 1] });
  }
  function familyQ(d) {
    return retry(() => {
      const boy = Math.random() < 0.5;
      const x = pick(boy ? BOYS : GIRLS);
      const s = R(2, 6), total = s + 1;
      const girls = boy ? R(1, s) : R(1, total - 1);
      const sons = total - girls;
      if (sons < (boy ? 1 : 0) || sons === girls) return null;
      return num(`${x} là ${boy ? 'một cậu bé' : 'một cô bé'}. Mẹ của ${x} có <b>${girls}</b> người con gái. ${x} có tất cả <b>${s}</b> anh chị em. Hỏi mẹ của ${x} có bao nhiêu người con trai?`, sons, { extra: [s - girls, total, sons + 1] });
    });
  }
  const THINK = (d) => variant(d, [
    [[1, 2, 3, 4], liar, 3],
    [[2, 3, 4], hypo, 3],
    [[1, 2, 3, 4], balls, 3],
    [[1, 2, 3, 4], distinctMax, 2],
    [[1, 2, 3, 4], matches, 2],
    [[2, 3, 4], familyQ, 2],
  ]);

  // ---- bổ sung cho mục Đếm hình: đoạn thẳng, chấm tam giác, đa giác ----
  function segments(d) {
    const L = 'ABCDEFGHIK';
    if (d >= 2 && Math.random() < 0.5) {
      const p = R(2, 3), q = R(2, d >= 3 ? 4 : 3);
      const pts = [[20, 150]];
      const body = [];
      const lab = [];
      for (let i = 1; i <= p; i++) pts.push([20 + i * 60, 150]);
      for (let i = 1; i <= q; i++) pts.push([20 + i * 42, 150 - i * 34]);
      body.push(`<line x1="20" y1="150" x2="${20 + p * 60}" y2="150" stroke="#333" stroke-width="3"/><line x1="20" y1="150" x2="${20 + q * 42}" y2="${150 - q * 34}" stroke="#333" stroke-width="3"/>`);
      pts.forEach(([x, y], i) => lab.push(`<circle cx="${x}" cy="${y}" r="5" fill="#333"/><text x="${x - 4}" y="${y + (i <= p ? 24 : -10)}" font-size="16" font-weight="700">${L[i]}</text>`));
      const ans = ((p + 1) * p) / 2 + ((q + 1) * q) / 2;
      return num('Hình bên có bao nhiêu đoạn thẳng?', ans, { visual: svg(20 + p * 60 + 30, 180, body.join('') + lab.join(''), 280), extra: [p + q, ans + 1, ((p + q + 1) * (p + q)) / 2] });
    }
    const n = R(3, d <= 1 ? 4 : 6);
    const lab = range(0, n - 1).map((i) => `<circle cx="${20 + i * 55}" cy="30" r="5" fill="#333"/><text x="${16 + i * 55}" y="58" font-size="16" font-weight="700">${L[i]}</text>`).join('');
    return num('Hình bên có bao nhiêu đoạn thẳng?', (n * (n - 1)) / 2, { visual: svg(40 + (n - 1) * 55, 70, `<line x1="20" y1="30" x2="${20 + (n - 1) * 55}" y2="30" stroke="#333" stroke-width="3"/>` + lab, 300), extra: [n - 1, n, (n * (n - 1)) / 2 + 1] });
  }
  function triDots(d) {
    const n = R(3, d <= 1 ? 5 : 7);
    let dots = '';
    for (let r = 0; r < n; r++) for (let c = 0; c <= r; c++) dots += `<circle cx="${130 + (c - r / 2) * 26}" cy="${18 + r * 24}" r="6" fill="#5e35b1"/>`;
    return num('Có bao nhiêu chấm tròn trong hình?', (n * (n + 1)) / 2, { visual: svg(260, 30 + n * 24, dots, 240), extra: [n * n, (n * (n - 1)) / 2, n * 3] });
  }
  const POLY = [['tam giác', 3], ['tứ giác', 4], ['ngũ giác', 5], ['lục giác', 6], ['bát giác', 8]];
  function polySides(d) {
    if (d <= 1) { const [t, n] = pick(POLY.slice(0, 4)); return num(`Hình ${t} có bao nhiêu cạnh?`, n, { extra: [n + 1, n - 1] }); }
    const [[t1, a], [t2, b]] = shuffle(POLY).slice(0, 2), k1 = R(1, 3), k2 = R(1, 2);
    return num(`${k1} hình ${t1} và ${k2} hình ${t2} có tất cả bao nhiêu cạnh?`, k1 * a + k2 * b, { extra: [a + b, k1 * a + b, k1 + k2] });
  }

  App.gen.newton = {
    AREAS: [
      { key: 'logic', title: 'Suy luận logic', icon: '🕵️', gen: LOGIC, desc: 'Ai có gì, ai về nhất, bảng hình, đoán tuổi' },
      { key: 'queue', title: 'Xếp hàng & quy luật', icon: '🚶', gen: QUEUE, desc: 'Vị trí trong hàng, cột đèn, dãy lặp lại' },
      { key: 'bal', title: 'Cân & đổi quà', icon: '⚖️', gen: BAL, desc: 'Cân bắc cầu, đổi điểm 10, chia đều' },
      { key: 'count', title: 'Đếm hình & đếm cách', icon: '🔺', gen: COUNT, desc: 'Hình vuông, pha màu, chọn đồ, lập số' },
      { key: 'life', title: 'Toán thực tế', icon: '🌱', gen: LIFE, desc: 'Tuổi theo lớp học, tưới cây, tháp số' },
      { key: 'jump', title: 'Bước nhảy & khoảng cách', icon: '🦘', gen: JUMP, desc: 'Đuổi bắt, tiến lùi, đồng hồ đánh chuông, hai đoàn tàu' },
      { key: 'rev', title: 'Tìm số & tính ngược', icon: '🔁', gen: REV, desc: 'Tìm □, lấy một nửa, cho qua cho lại, tổng – hiệu' },
      { key: 'digit', title: 'Số và chữ số', icon: '🔢', gen: DIGIT, desc: 'Tổng/hiệu chữ số, lập số, liền trước – liền sau' },
      { key: 'age', title: 'Tính tuổi', icon: '🎂', gen: AGE, desc: 'Hiệu tuổi không đổi, tổng tuổi sau vài năm' },
      { key: 'magic', title: 'Tam giác số & sơ đồ Ven', icon: '🔺', gen: MAGIC, desc: 'Tam giác 3-3-3, hình vuông số, bảng kì diệu, Ven' },
      { key: 'think', title: 'Giả sử & nói dối', icon: '🧩', gen: THINK, desc: 'Ai nói dối, giả sử đúng sai, bi nhiều màu' },
    ],
  };
})();
