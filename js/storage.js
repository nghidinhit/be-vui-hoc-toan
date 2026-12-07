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
