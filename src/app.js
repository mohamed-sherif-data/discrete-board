/* ============================================================
   DS.app — shell: app bar, tab bar, theme, routes.
   ============================================================ */
(function (root) {
  'use strict';
  const DS = root.DS;
  const { h, icon, router, $ } = DS.ui;
  const store = DS.store;

  const NAV = [
    { id: 'home', path: '/', label: 'Home', icon: 'home' },
    { id: 'learn', path: '/learn', label: 'Learn', icon: 'learn' },
    { id: 'problems', path: '/problems', label: 'Solutions', icon: 'board' },
    { id: 'practice', path: '/practice', label: 'Practice', icon: 'practice' },
    { id: 'exam', path: '/exam', label: 'Exam', icon: 'exam' },
    { id: 'tools', path: '/tools', label: 'Tools', icon: 'tools' },
    { id: 'progress', path: '/progress', label: 'Progress', icon: 'progress' }
  ];

  function applyTheme() {
    const t = store.get().theme;
    if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
    const dark = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    const meta = $('meta[name="theme-color"]'); if (meta) meta.content = dark ? '#0d1413' : '#0f5c58';
    document.querySelectorAll('.theme-btn').forEach(b => { b.innerHTML = icon(dark ? 'sun' : 'moon'); });
  }
  function toggleTheme() {
    const cur = store.get().theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    store.set('theme', cur === 'dark' ? 'light' : 'dark');
    applyTheme();
  }

  function shell() {
    const nav = NAV.map(n => '<a href="#' + n.path + '" data-nav="' + n.id + '">' + icon(n.icon) + '<span>' + n.label + '</span></a>').join('');
    document.body.prepend(
      h('header.appbar', { html:
        '<div class="appbar__in">' +
        '<a class="brand" href="#/" aria-label="Discrete Board home"><span class="brand__mark">∴</span><span class="brand__t"><b>Discrete Board</b><span>CS201 · FCI Minia</span></span></a>' +
        '<nav class="topnav" aria-label="Main">' + nav + '</nav>' +
        '<button class="icon-btn theme-btn" type="button" aria-label="Toggle theme (T)" title="Theme (T)"></button>' +
        '</div>' }),
    );
    document.body.appendChild(h('nav.tabbar', { 'aria-label': 'Main', html: NAV.filter(n => n.id !== 'progress').map(n => '<a href="#' + n.path + '" data-nav="' + n.id + '">' + icon(n.icon) + '<span>' + n.label + '</span></a>').join('') }));
    document.querySelectorAll('.theme-btn').forEach(b => b.addEventListener('click', toggleTheme));
  }

  const main = () => $('main');
  function page(navId, render, title) {
    return (params, query, path) => {
      DS.board.close();
      document.querySelectorAll('[data-nav]').forEach(a => { if (a.dataset.nav === navId) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      const m = main();
      m.innerHTML = '';
      const wrap = h('div.wrap');
      m.appendChild(wrap);
      document.title = (title ? title + ' · ' : '') + 'Discrete Board';
      render(wrap, params, query, path);
      window.scrollTo(0, 0);
      DS.board.setBack('#' + path + (query.toString() ? '?' + query : ''));
    };
  }

  function boot() {
    shell();
    applyTheme();
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
    if (store.get().ar !== false) document.body.classList.add('show-ar');

    const P = DS.pages;
    router.on('/', page('home', P.home));
    router.on('/learn', page('learn', P.learnIndex, 'Learn'));
    router.on('/learn/:sec', page('learn', P.lesson, 'Lesson'));
    router.on('/problems', page('problems', P.problems, 'Solutions'));
    router.on('/practice', page('practice', P.practice, 'Practice'));
    router.on('/exam', page('exam', P.examIndex, 'Mock exam'));
    router.on('/exam/:tpl', page('exam', P.examRun, 'Mock exam'));
    router.on('/tools', page('tools', P.tools, 'Tools'));
    router.on('/tools/:tool', page('tools', P.tools, 'Tools'));
    router.on('/progress', page('progress', P.progress, 'Progress'));
    router.on('/solve/:id', p => DS.board.open(p.id, null));
    router.on('/solve/:id/:step', p => {
      const prob = DS.content.byId[p.id];
      const st = p.step === 'all' ? (prob ? prob.steps.length : 1) : parseInt(p.step, 10);
      DS.board.open(p.id, isNaN(st) ? null : st);
    });

    document.addEventListener('keydown', e => {
      if (DS.board.isOpen()) return;
      const tag = (e.target.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 't' || e.key === 'T') toggleTheme();
    });

    router.resolve();
  }

  DS.app = { boot, toggleTheme, applyTheme, NAV };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window);
