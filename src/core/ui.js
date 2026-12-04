/* ============================================================
   DS.ui — tiny DOM helpers + hash router + icons.
   ============================================================ */
(function (root) {
  'use strict';
  const DS = root.DS = root.DS || {};

  /* h('div.card#id', { onclick, html, ... }, children…) */
  function h(sel, attrs, ...kids) {
    const m = /^([a-z0-9]+)?((?:[.#][\w-]+)*)$/i.exec(sel) || [];
    const el = document.createElement(m[1] || 'div');
    (m[2] || '').replace(/([.#])([\w-]+)/g, (_, t, v) => { if (t === '.') el.classList.add(v); else el.id = v; });
    if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    kids.flat(Infinity).forEach(c => { if (c == null || c === false) return; el.appendChild(c instanceof Node ? c : document.createTextNode(String(c))); });
    return el;
  }
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const frag = html => { const t = document.createElement('template'); t.innerHTML = html; return t.content; };

  const ICON = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    learn: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
    board: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    practice: '<path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9"/>',
    exam: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
    tools: '<path d="M4 4h16v16H4z"/><path d="M8 8h3M8 12h8M8 16h5"/>',
    progress: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    prev: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    play: '<path d="M8 5v14l11-7z"/>',
    pause: '<path d="M7 5h4v14H7zm6 0h4v14h-4z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    flag: '<path d="M5 21V4h11l-1.5 4L16 12H5"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    restart: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    upload: '<path d="M12 21V9M7 14l5-5 5 5M4 3h16"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'
  };
  const icon = (name, filled) => '<svg viewBox="0 0 24 24" aria-hidden="true"' + (filled ? ' style="fill:currentColor;stroke:none"' : '') + '>' + (ICON[name] || '') + '</svg>';

  function toast(msg) {
    const t = h('div.toast', { role: 'status', text: msg });
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2500);
  }

  /* ---------- router ---------- */
  const routes = [];
  const router = {
    on(pattern, handler) { routes.push({ re: new RegExp('^' + pattern.replace(/:(\w+)/g, '([^/?]+)') + '/?$'), keys: (pattern.match(/:(\w+)/g) || []).map(k => k.slice(1)), handler }); },
    parse() {
      let raw = decodeURIComponent((location.hash || '#/').slice(1));
      if (!raw.startsWith('/')) raw = '/solve/' + raw;          // legacy "#id/3" links
      const [path, qs] = raw.split('?');
      return { path, query: new URLSearchParams(qs || '') };
    },
    go(path, replace) {
      const url = '#' + path;
      if (replace) history.replaceState(null, '', url); else location.hash = path;
      if (replace) router.resolve();
    },
    resolve() {
      const { path, query } = router.parse();
      for (const r of routes) {
        const m = r.re.exec(path);
        if (m) { const params = {}; r.keys.forEach((k, i) => { params[k] = m[i + 1]; }); r.handler(params, query, path); return; }
      }
      routes[0].handler({}, query, '/');
    }
  };
  root.addEventListener && root.addEventListener('hashchange', () => router.resolve());

  const pct = x => Math.round((x || 0) * 100);
  const bar = (frac, cls) => '<div class="bar' + (cls ? ' ' + cls : '') + '"><i style="width:' + Math.max(0, Math.min(100, pct(frac))) + '%"></i></div>';
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const fmtTime = ms => { const t = Math.max(0, Math.round(ms / 1000)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  const ago = t => {
    const s = (Date.now() - t) / 1000;
    if (s < 90) return 'just now';
    if (s < 3600) return Math.round(s / 60) + ' min ago';
    if (s < 86400) return Math.round(s / 3600) + ' h ago';
    return Math.round(s / 86400) + ' d ago';
  };

  DS.ui = { h, $, $$, frag, icon, toast, router, pct, bar, plural, fmtTime, ago };
})(typeof window !== 'undefined' ? window : globalThis);
