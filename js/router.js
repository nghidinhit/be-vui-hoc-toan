// Router đơn giản dựa trên hash: #/practice/g1-add10
(function () {
  const routes = [];
  let cleanup = null;

  App.router = {
    add(pattern, render) {
      routes.push({ parts: pattern.split('/'), render });
    },
    go(path) {
      if (location.hash === '#/' + path) this.resolve();
      else location.hash = '#/' + path;
    },
    resolve() {
      const path = location.hash.replace(/^#\/?/, '') || 'home';
      const segs = path.split('/');
      let match = null;
      for (const r of routes) {
        if (r.parts.length !== segs.length) continue;
        const params = {};
        const ok = r.parts.every((p, i) => {
          if (p.startsWith(':')) {
            params[p.slice(1)] = decodeURIComponent(segs[i]);
            return true;
          }
          return p === segs[i];
        });
        if (ok) {
          match = { r, params };
          break;
        }
      }
      if (typeof cleanup === 'function') cleanup();
      cleanup = null;
      const el = document.getElementById('app');
      el.innerHTML = '';
      el.className = '';
      window.scrollTo(0, 0);
      if (!match) return this.go('home');
      cleanup = match.r.render(match.params, el) || null;
    },
  };

  window.addEventListener('hashchange', () => App.router.resolve());
})();
