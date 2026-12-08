// Danh mục chủ đề theo chương trình Toán lớp 1, lớp 2 (GDPT 2018).
(function () {
  const G = App.gen.G;
  App.TOPICS = [
    { id: 'g1-count', grade: 1, title: 'Đếm số', desc: 'Đếm đồ vật đến 20', icon: '🔢', color: '#ff8a65', gen: G.count },
    { id: 'g1-compare', grade: 1, title: 'So sánh số', desc: 'Lớn hơn, bé hơn, bằng nhau', icon: '⚖️', color: '#4fc3f7', gen: G.compare },
    { id: 'g1-add10', grade: 1, title: 'Cộng trừ trong 10', desc: 'Phép cộng, trừ phạm vi 10', icon: '➕', color: '#81c784', gen: G.add10 },
    { id: 'g1-add100', grade: 1, title: 'Cộng trừ trong 100', desc: 'Không nhớ, phạm vi 100', icon: '💯', color: '#ba68c8', gen: G.add100 },
    { id: 'g1-place', grade: 1, title: 'Chục và đơn vị', desc: 'Cấu tạo số, liền trước, liền sau', icon: '🧮', color: '#ffb74d', gen: G.place },
    { id: 'g1-shapes', grade: 1, title: 'Hình học', desc: 'Vuông, tròn, tam giác, chữ nhật', icon: '🔺', color: '#f06292', gen: G.shapes },
    { id: 'g1-measure', grade: 1, title: 'Đo độ dài', desc: 'Xăng-ti-mét (cm)', icon: '📏', color: '#4db6ac', gen: G.measure },
    { id: 'g1-time', grade: 1, title: 'Giờ và ngày', desc: 'Xem giờ, ngày trong tuần, tuần sau', icon: '⏰', color: '#9575cd', gen: G.time1 },

    { id: 'g1-ineq', grade: 1, group: 'Nâng cao', maxLevel: 3, title: 'Điền số so sánh', desc: '13 + ? < 17: tìm số lớn nhất, bé nhất', icon: '🔍', color: '#ef5350', gen: G.ineq },
    { id: 'g1-missing', grade: 1, group: 'Nâng cao', maxLevel: 3, title: 'Tìm số, điền dấu', desc: '? + 5 = 9, điền dấu + hoặc -', icon: '❓', color: '#26a69a', gen: G.missing },
    { id: 'g1-chain', grade: 1, group: 'Nâng cao', maxLevel: 3, title: 'Tính nhẩm nhiều số', desc: '3 + 4 - 2, 40 + 30 - 20', icon: '⚡', color: '#ffa726', gen: G.chain3 },
    { id: 'g1-pattern', grade: 1, group: 'Nâng cao', maxLevel: 3, title: 'Quy luật dãy số', desc: 'Tìm số, hình còn thiếu', icon: '🔁', color: '#5c6bc0', gen: G.pattern },
    { id: 'g1-digits', grade: 1, group: 'Nâng cao', maxLevel: 3, title: 'Thử thách về số', desc: 'Số lớn nhất, lập số, đọc số', icon: '🧩', color: '#ec407a', gen: G.digits },
    { id: 'g1-countshapes', grade: 1, group: 'Nâng cao', maxLevel: 3, title: 'Đếm hình', desc: 'Đếm tam giác, đoạn thẳng', icon: '📐', color: '#8d6e63', gen: G.countShapes },
    { id: 'g1-wordadv', grade: 1, group: 'Nâng cao', maxLevel: 3, title: 'Toán đố', desc: 'Nhiều hơn, ít hơn, xếp hàng, tuổi', icon: '📖', color: '#29b6f6', gen: G.wordAdv },

    { id: 'g2-add20', grade: 2, title: 'Cộng trừ có nhớ (20)', desc: 'Qua 10 trong phạm vi 20', icon: '➕', color: '#81c784', gen: G.add20 },
    { id: 'g2-add100', grade: 2, title: 'Cộng trừ có nhớ (100)', desc: 'Có nhớ trong phạm vi 100', icon: '💯', color: '#ba68c8', gen: G.add100c },
    { id: 'g2-num1000', grade: 2, title: 'Số đến 1000', desc: 'Trăm, chục, đơn vị; so sánh', icon: '🔢', color: '#ff8a65', gen: G.num1000 },
    { id: 'g2-mul', grade: 2, title: 'Nhân chia 2 và 5', desc: 'Bảng nhân, bảng chia 2 và 5', icon: '✖️', color: '#4fc3f7', gen: G.mul },
    { id: 'g2-units', grade: 2, title: 'Đơn vị đo', desc: 'kg, lít, cm, dm, m, km', icon: '⚖️', color: '#4db6ac', gen: G.units },
    { id: 'g2-time', grade: 2, title: 'Thời gian', desc: 'Giờ, phút, ngày, tháng', icon: '🕒', color: '#9575cd', gen: G.time2 },
    { id: 'g2-money', grade: 2, title: 'Tiền Việt Nam', desc: 'Đếm và tính tiền', icon: '💵', color: '#aed581', gen: G.money },
    { id: 'g2-word', grade: 2, title: 'Toán có lời văn', desc: 'Giải bài toán đơn giản', icon: '📖', color: '#ffb74d', gen: G.word },
  ];

  // Toán tư duy & luyện thi quốc tế: 5 mảng như đề TIMO / HKIMO; lớp 2 khó hơn lớp 1 một bậc
  const CCOLORS = ['#7e57c2', '#ef6c00', '#00897b', '#3949ab', '#c2185b'];
  for (const grade of [1, 2]) {
    App.gen.contest.AREAS.forEach((a, i) => {
      App.TOPICS.push({
        id: `g${grade}-c-${a.key}`, grade, group: 'Thi quốc tế', maxLevel: 3, title: a.title, desc: a.desc, icon: a.icon, color: CCOLORS[i],
        area: a.key, gen: (level) => a.gen(level + grade - 1),
      });
    });
  }

  // Nâng cao kiểu phiếu cuối tuần (dạng bài phiếu nâng cao của các trường như I-sắc Niu-tơn)
  const NCOLORS = ['#6d4c41', '#00838f', '#558b2f', '#ad1457', '#f57f17', '#5d4037', '#283593', '#00695c', '#c2185b', '#6a1b9a', '#e65100'];
  for (const grade of [1, 2]) {
    App.gen.newton.AREAS.forEach((a, i) => {
      App.TOPICS.push({
        id: `g${grade}-n-${a.key}`, grade, group: 'Phiếu nâng cao', maxLevel: 3, title: a.title, desc: a.desc, icon: a.icon, color: NCOLORS[i],
        gen: (level) => a.gen(level + grade - 1),
      });
    });
  }

  // Ôn tập tổng hợp: trộn câu hỏi của mọi chủ đề trong lớp
  for (const grade of [1, 2]) {
    const gens = App.TOPICS.filter((t) => t.grade === grade).map((t) => (level) => t.gen(Math.min(level, t.maxLevel || 3)));
    App.TOPICS.push({
      id: `g${grade}-mix`, grade, group: 'Tổng hợp', maxLevel: 3, title: `Ôn tập lớp ${grade}`, desc: 'Trộn mọi dạng bài', icon: '🏆', color: '#ffd54f',
      gen: (level) => App.util.pick(gens)(level),
    });
  }
  // Mọi chủ đề có 3 mức; hàm sinh không bao giờ nhận mức vượt quá
  App.TOPICS.forEach((t) => {
    t.group = t.group || 'Cơ bản';
    t.maxLevel = t.maxLevel || 3;
    const gen = t.gen;
    t.gen = (level) => gen(Math.max(1, Math.min(level, t.maxLevel)));
  });
  App.LEVEL_NAMES = { 1: 'Mức 1 · Làm quen', 2: 'Mức 2 · Nâng cao', 3: 'Mức 3 · Thử thách' };
  App.LEVEL_DESC = {
    1: 'Số nhỏ, có hình minh họa — làm quen với dạng bài',
    2: 'Số lớn hơn, thêm nhiều dạng bài mới',
    3: 'Nhiều bước, nhiều dạng khó — dành cho bé giỏi',
  };
  App.TOPIC_GROUPS = [
    { id: 'Cơ bản', title: '📚 Luyện tập cơ bản' },
    { id: 'Nâng cao', title: '🚀 Nâng cao' },
    { id: 'Phiếu nâng cao', title: '🏫 Phiếu nâng cao cuối tuần (dạng bài trường Newton, Archimedes...)' },
    { id: 'Thi quốc tế', title: '🏅 Toán tư duy & luyện thi quốc tế (Kangaroo, TIMO, HKIMO, SASMO)' },
    { id: 'Tổng hợp', title: '🏆 Ôn tập tổng hợp' },
  ];

  App.GAMES = [
    { id: 'balloon', title: 'Bắn bóng bay', desc: 'Chạm bóng có đáp án đúng', icon: '🎈', color: '#ef5350' },
    { id: 'match', title: 'Lật thẻ ghép cặp', desc: 'Ghép phép tính với kết quả', icon: '🃏', color: '#42a5f5' },
    { id: 'race', title: 'Đua xe tính nhẩm', desc: 'Trả lời đúng để về đích', icon: '🏎️', color: '#66bb6a' },
  ];

  App.topicById = (id) => App.TOPICS.find((t) => t.id === id) || null;
  App.gameById = (id) => App.GAMES.find((g) => g.id === id) || null;
})();
