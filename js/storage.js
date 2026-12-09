// Lưu hồ sơ bé và tiến độ học trong localStorage.
(function () {
  const { today, daysAgo } = App.util;
  const KEY = 'bevuihoctoan.v1';
  const MAX_HISTORY = 3000;
  let db = null;

  function load() {
    try {
      db = JSON.parse(localStorage.getItem(KEY));
    } catch (e) {
      db = null;
    }
    if (!db || !Array.isArray(db.profiles)) db = { profiles: [], currentId: null };
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(db));
    } catch (e) {
      console.warn('Không lưu được tiến độ:', e);
    }
  }

  function blankProgress(p) {
    p.stars = 0;
    p.badges = [];
    p.history = [];
    p.games = {};
  }

  load();

  App.storage = {
    save,
    profiles() {
      return db.profiles;
    },
    get(id) {
      return db.profiles.find((p) => p.id === id) || null;
    },
    current() {
      return this.get(db.currentId);
    },
    select(id) {
      db.currentId = id;
      save();
    },
    create({ name, avatar, grade }) {
      const p = {
        id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        name,
        avatar,
        grade,
        dailyGoal: 3,
        createdAt: Date.now(),
      };
      blankProgress(p);
      db.profiles.push(p);
      db.currentId = p.id;
      save();
      return p;
    },
    remove(id) {
      db.profiles = db.profiles.filter((p) => p.id !== id);
      if (db.currentId === id) db.currentId = db.profiles[0] ? db.profiles[0].id : null;
      save();
    },
    resetProgress(id) {
      const p = this.get(id);
      if (p) {
        blankProgress(p);
        save();
      }
    },

    // rec: {kind:'practice', topicId, correct, total, stars, durationSec} | {kind:'game', gameId, score, stars, durationSec}
    addSession(p, rec) {
      rec.date = today();
      rec.ts = Date.now();
      p.history.push(rec);
      if (p.history.length > MAX_HISTORY) p.history.splice(0, p.history.length - MAX_HISTORY);
      p.stars += rec.stars || 0;
      // Chỉ giữ chi tiết câu sai của 200 lượt luyện tập gần nhất để không đầy bộ nhớ
      let n = 0;
      for (let i = p.history.length - 1; i >= 0; i--) {
        const h = p.history[i];
        if (h.mistakes && ++n > 200) delete h.mistakes;
      }
      save();
    },

    topicSessions(p, topicId) {
      return p.history.filter((h) => h.kind === 'practice' && h.topicId === topicId);
    },
    topicStats(p, topicId) {
      const s = this.topicSessions(p, topicId);
      const correct = s.reduce((a, h) => a + h.correct, 0);
      const total = s.reduce((a, h) => a + h.total, 0);
      return {
        sessions: s.length,
        correct,
        total,
        accuracy: total ? correct / total : null,
        bestStars: s.reduce((a, h) => Math.max(a, h.stars), 0),
      };
    },
    // Độ khó tự động: lên 1 mức khi 2 lượt gần nhất ở mức hiện tại đều đúng >= 80%,
    // xuống 1 mức khi lượt gần nhất đúng dưới 40%. Phụ huynh có thể cố định mức (p.difficulty).
    topicLevel(p, topicId) {
      const t = App.topicById(topicId);
      const maxL = t ? t.maxLevel || 3 : 3;
      if (p.difficulty && p.difficulty !== 'auto') return Math.min(Number(p.difficulty), maxL);
      const s = this.topicSessions(p, topicId);
      if (!s.length) return 1;
      const cur = Math.min(s[s.length - 1].level || 1, maxL);
      const last2 = s.slice(-2);
      if (last2.length === 2 && last2.every((h) => (h.level || 1) === cur && h.correct / h.total >= 0.8)) return Math.min(cur + 1, maxL);
      if (cur > 1 && s[s.length - 1].correct / s[s.length - 1].total < 0.4) return cur - 1;
      return cur;
    },
    // Kết quả gần đây (tối đa 5 lượt cuối) phản ánh trình độ hiện tại tốt hơn kết quả từ đầu
    topicReport(p, topicId) {
      const s = this.topicSessions(p, topicId);
      const all = this.topicStats(p, topicId);
      if (!s.length) return { ...all, status: 'new', recent: null, trend: 0, last: null, scores: [], level: 1, maxLevelDone: 0 };
      const acc = (arr) => arr.reduce((a, h) => a + h.correct, 0) / arr.reduce((a, h) => a + h.total, 0);
      const recent = acc(s.slice(-5));
      let trend = 0;
      if (s.length >= 4) {
        const k = Math.min(3, Math.floor(s.length / 2));
        const d = acc(s.slice(-k)) - acc(s.slice(-2 * k, -k));
        trend = d >= 0.1 ? 1 : d <= -0.1 ? -1 : 0;
      }
      const maxLevelDone = s.reduce((a, h) => Math.max(a, h.correct / h.total >= 0.8 ? h.level || 1 : 0), 0);
      let status;
      if (all.total < 15) status = 'start';
      else if (recent >= 0.85) status = maxLevelDone >= 3 ? 'master' : 'good';
      else if (recent >= 0.65) status = 'ok';
      else status = 'weak';
      return {
        ...all, status, recent, trend, maxLevelDone,
        last: s[s.length - 1].date,
        level: this.topicLevel(p, topicId),
        scores: s.slice(-12).map((h) => Math.round((h.correct / h.total) * 100)),
        mistakes: s.slice().reverse().flatMap((h) => (h.mistakes || []).map((m) => ({ ...m, date: h.date }))),
      };
    },
    exportData() {
      return JSON.stringify({ app: 'bevuihoctoan', version: 1, exportedAt: new Date().toISOString(), data: db });
    },
    // Gộp file sao lưu: hồ sơ trùng id thì gộp lịch sử (bỏ lượt trùng thời điểm), hồ sơ mới thì thêm vào
    importData(txt) {
      let obj;
      try { obj = JSON.parse(txt); } catch (e) { return { ok: false, error: 'không đọc được JSON' }; }
      const data = obj && obj.app === 'bevuihoctoan' ? obj.data : null;
      if (!data || !Array.isArray(data.profiles)) return { ok: false, error: 'không phải file sao lưu của Bé Vui Học Toán' };
      let added = 0, updated = 0;
      for (const q of data.profiles) {
        if (!q || !q.id || !Array.isArray(q.history)) continue;
        const cur = this.get(q.id);
        if (!cur) { db.profiles.push(q); added++; continue; }
        const seen = new Set(cur.history.map((h) => h.ts));
        const extra = q.history.filter((h) => !seen.has(h.ts));
        cur.history = cur.history.concat(extra).sort((a, b) => (a.ts || 0) - (b.ts || 0));
        cur.stars += extra.reduce((a, h) => a + (h.stars || 0), 0);
        cur.badges = Array.from(new Set([...(cur.badges || []), ...(q.badges || [])]));
        for (const [g, v] of Object.entries(q.games || {})) if (!cur.games[g]) cur.games[g] = v;
        updated++;
      }
      if (!db.currentId && db.profiles[0]) db.currentId = db.profiles[0].id;
      save();
      return { ok: true, added, updated };
    },
    streak(p) {
      const days = new Set(p.history.map((h) => h.date));
      let i = days.has(today()) ? 0 : 1;
      let n = 0;
      while (days.has(daysAgo(i))) {
        n++;
        i++;
      }
      return n;
    },
    todayPractice(p) {
      const t = today();
      return p.history.filter((h) => h.kind === 'practice' && h.date === t).length;
    },
    gameBest(p, gameId) {
      return p.games[gameId] ? p.games[gameId].best : null;
    },
  };
})();
