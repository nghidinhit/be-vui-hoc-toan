// Tiện ích dùng chung. Mọi module gắn vào window.App để chạy được cả khi mở file:// trực tiếp.
window.App = window.App || {};

App.util = {
  R(a, b) {
    return Math.floor(Math.random() * (b - a + 1)) + a;
  },
  pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  },
  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  },
  // Ngày theo giờ địa phương dạng YYYY-MM-DD
  today(d = new Date()) {
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  },
  daysAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return App.util.today(d);
  },
  fmt(n) {
    return Number(n).toLocaleString('vi-VN');
  },
  starsText(n, max = 3) {
    let s = '';
    for (let i = 0; i < max; i++) s += i < n ? '★' : '☆';
    return s;
  },
};
