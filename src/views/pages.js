/* ============================================================
   DS.pages — Home, Learn, Lesson, Solutions list, Progress.
   (Practice + Exam live in practice.js, Tools in tools.js)
   ============================================================ */
(function (root) {
  'use strict';
  const DS = root.DS;
  const { h, icon, bar, pct, plural, ago } = DS.ui;
  const F = DS.fmt, V = DS.viz, C = DS.content, store = DS.store;
  const P = DS.pages = DS.pages || {};

  /* ---------- shared stats ---------- */
  function chapterStats(ch) {
    const secs = ch.sections.map(s => s.id);
    const probs = C.problems.filter(p => secs.indexOf(p.sec) >= 0);
    const done = probs.filter(p => store.isDone(p.id)).length;
    const read = secs.filter(s => store.lessonRead(s)).length;
    let a = 0, c = 0;
    secs.forEach(s => { const x = store.get().practice[s]; if (x) { a += x.a; c += x.c; } });
    return { probs: probs.length, done, read, secs: secs.length, a, c, acc: a ? c / a : null };
  }
  function weakTopics(limit) {
    const pr = store.get().practice;
    return Object.keys(pr).filter(s => pr[s].a >= 3 && C.sections[s])
      .map(s => ({ s, acc: pr[s].c / pr[s].a, a: pr[s].a }))
      .sort((x, y) => x.acc - y.acc).slice(0, limit || 3);
  }
  P.chapterStats = chapterStats;
  P.weakTopics = weakTopics;

  function problemRow(p, i) {
    const s = store.progressOf(p.id);
    const dot = s && s.done ? 'dot dot--done' : s ? 'dot dot--part' : 'dot';
    return '<a class="list-row" href="#/solve/' + p.id + '">' +
      '<span class="list-row__i">' + String(i).padStart(2, '0') + '</span>' +
      '<span class="list-row__t"><b>' + F.esc(p.title || F.plain(p.statement)) + '</b><span class="rich">' + F.rich(p.statement) + '</span></span>' +
      '<span class="list-row__m">' + (p.src ? '<span class="pill pill--exam">' + F.esc(p.src) + '</span>' : '') +
      '<span class="pill">' + plural(p.steps.length, 'step') + '</span><span class="' + dot + '" title="' + (s && s.done ? 'Done' : s ? 'Started' : 'Not started') + '"></span></span></a>';
  }
  P.problemRow = problemRow;

  /* ================= HOME ================= */
  P.home = function (wrap) {
    const st = store.get();
    const allP = C.problems.length, doneP = C.problems.filter(p => store.isDone(p.id)).length;
    let a = 0, c = 0; Object.keys(st.practice).forEach(k => { a += st.practice[k].a; c += st.practice[k].c; });
    const last = st.last;
    const lastExam = st.exams[st.exams.length - 1];
    const weak = weakTopics(3);

    wrap.appendChild(h('section.hero', { html:
      '<div class="card hero__main">' +
      '<div class="eyebrow">CS201 · Discrete Structures · Dr. Rehab Emad</div>' +
      '<h1>Learn it, watch it solved, then prove you can.</h1>' +
      '<p class="lede">Lessons for every section of chapters 1–3, ' + allP + ' solved problems on a step-by-step board, a question bank that never runs out, timed mock exams and calculators that show their work.</p>' +
      '<p class="ar" style="color:var(--ink-muted);margin-top:.4rem">منصة مذاكرة كاملة للمادة: شرح، حلول خطوة بخطوة، تدريب، وامتحانات تجريبية — من غير إنترنت ومن غير تسجيل.</p>' +
      '<div class="hero__formula">¬(p ∧ q) ≡ ¬p ∨ ¬q &nbsp;·&nbsp; S ∘ R &nbsp;·&nbsp; |P(S)| = 2<sup>n</sup></div>' +
      '<div class="row">' +
      (last ? '<a class="btn" href="#' + last.route + '">' + icon('play', true) + ' Continue: ' + F.esc((last.title || '').slice(0, 38)) + '</a>' : '<a class="btn" href="#/learn">' + icon('learn') + ' Start learning</a>') +
      '<a class="btn btn--ghost" href="#/practice?quick=1">' + icon('bolt') + ' Quick quiz</a>' +
      '<a class="btn btn--ghost" href="#/exam">' + icon('exam') + ' Mock exam</a>' +
      '</div></div>' +
      '<div class="card">' +
      '<div class="eyebrow" style="margin-bottom:.6rem">Your progress</div>' +
      '<div class="grid" style="grid-template-columns:1fr 1fr;gap:.9rem">' +
      '<div class="stat"><b>' + doneP + '<span class="faint" style="font-size:1rem">/' + allP + '</span></b><span>solutions watched</span></div>' +
      '<div class="stat"><b>' + (a ? pct(c / a) + '%' : '—') + '</b><span>practice accuracy' + (a ? ' (' + a + ')' : '') + '</span></div>' +
      '<div class="stat"><b>' + Object.keys(st.lessons).length + '<span class="faint" style="font-size:1rem">/' + DS.q.allSections().length + '</span></b><span>lessons read</span></div>' +
      '<div class="stat"><b>' + (lastExam ? pct(lastExam.score / lastExam.max) + '%' : '—') + '</b><span>last mock exam</span></div>' +
      '</div>' +
      (weak.length ? '<div style="margin-top:1rem"><div class="eyebrow" style="margin-bottom:.3rem">Work on these</div>' +
        weak.map(w => '<a class="list-row" style="padding:.35rem 0;border:0" href="#/learn/' + w.s + '"><span class="list-row__t"><b style="font-size:.88rem">' + F.esc(C.sections[w.s].title) + '</b></span><span class="pill pill--bad">' + pct(w.acc) + '%</span></a>').join('') + '</div>'
        : '<p class="muted" style="margin-top:1rem;font-size:.88rem">Answer a few practice questions and your weakest topics will show up here.</p>') +
      (store.available ? '' : '<p class="note-box note-box--warn" style="margin-top:.8rem;font-size:.85rem">This browser blocks storage, so progress will not be saved.</p>') +
      '</div>' }));

    wrap.appendChild(h('div.group-h', { html: '<h2>Chapters</h2><span class="muted ar">فصول المنهج</span>' }));
    const grid = h('div.grid.grid--3');
    C.chapters.forEach(ch => {
      const s = chapterStats(ch);
      grid.appendChild(h('a.card.chapter-card', { href: '#/learn/' + ch.sections[0].id, html:
        '<div class="chapter-card__n">CHAPTER ' + ch.n + '</div><h3>' + F.esc(ch.title) + '</h3>' +
        '<div class="ar muted" style="font-size:.9rem">' + F.esc(ch.ar) + '</div>' +
        '<p class="muted" style="font-size:.88rem;margin:.4rem 0 .7rem">' + F.esc(ch.blurb) + '</p>' +
        '<div class="kv"><span>Lessons</span>' + bar(s.read / s.secs) + '<span class="faint">' + s.read + '/' + s.secs + '</span>' +
        '<span>Solutions</span>' + bar(s.done / (s.probs || 1), 'bar--ok') + '<span class="faint">' + s.done + '/' + s.probs + '</span>' +
        '<span>Practice</span>' + bar(s.acc || 0, 'bar--ochre') + '<span class="faint">' + (s.acc == null ? '—' : pct(s.acc) + '%') + '</span></div>' }));
    });
    wrap.appendChild(grid);

    const examProbs = C.problems.filter(p => p.src);
    wrap.appendChild(h('div.group-h', { html: '<h2>Solved from past exams</h2><a href="#/problems?exam=1" style="margin-left:auto;font-size:.9rem">All ' + examProbs.length + ' →</a>' }));
    wrap.appendChild(h('div.list', { html: examProbs.slice(0, 6).map((p, i) => problemRow(p, C.problems.indexOf(p) + 1)).join('') }));

    wrap.appendChild(h('div.group-h', { html: '<h2>Tools</h2><span class="muted">calculators that show their work</span>' }));
    const tg = h('div.grid.grid--3');
    (DS.tools ? DS.tools.list : []).forEach(t => tg.appendChild(h('a.card', { href: '#/tools/' + t.id, html: '<h3>' + F.esc(t.title) + '</h3><p class="muted" style="font-size:.88rem">' + F.esc(t.blurb) + '</p>' })));
    wrap.appendChild(tg);
    wrap.appendChild(h('p.footer', { html: 'Keyboard: <kbd>T</kbd> theme · on the board <kbd>Space</kbd> play · <kbd>←</kbd><kbd>→</kbd> steps · <kbd>N</kbd>/<kbd>P</kbd> problems · <kbd>A</kbd> Arabic notes · <kbd>F</kbd> fullscreen' }));
  };

  /* ================= LEARN ================= */
  P.learnIndex = function (wrap) {
    wrap.appendChild(h('div.page-head', { html: '<div><div class="eyebrow">Learn</div><h1>Lessons</h1></div><p class="ar">ملخص كل درس: التعريفات والقوانين والأمثلة، وكل مثال بيتحل قدامك على السبورة.</p>' }));
    C.chapters.forEach(ch => {
      wrap.appendChild(h('div.group-h', { html: '<span class="chapter-card__n">CH ' + ch.n + '</span><h2>' + F.esc(ch.title) + '</h2><span class="ar muted">' + F.esc(ch.ar) + '</span>' }));
      wrap.appendChild(h('div.list', { html: ch.sections.map(s => {
        const n = DS.q.problemsIn(s.id).length, qn = DS.q.questionsIn(s.id).length + C.generators.filter(g => g.sec === s.id).length;
        return '<a class="list-row" href="#/learn/' + s.id + '"><span class="list-row__i">' + s.n + '</span>' +
          '<span class="list-row__t"><b>' + F.esc(s.title) + '</b><span class="ar" style="text-align:left">' + F.esc(s.ar || '') + '</span></span>' +
          '<span class="list-row__m">' + (n ? '<span class="pill">' + plural(n, 'solution') + '</span>' : '') + (qn ? '<span class="pill">' + qn + ' practice</span>' : '') +
          '<span class="' + (store.lessonRead(s.id) ? 'dot dot--done' : 'dot') + '"></span></span></a>';
      }).join('') }));
    });
  };

  function renderBlock(b) {
    if (b.h2) return h('h2', { id: b.id || null, html: F.rich(b.h2) });
    if (b.h3) return h('h3', { html: F.rich(b.h3) });
    if (b.p) return h('p.rich', { html: F.rich(b.p) });
    if (b.def) return h('div.def.rich', { html: '<b class="term">' + F.esc(b.def[0]) + '</b>' + F.rich(b.def[1]) });
    if (b.tip) return h('div.tip.rich', { html: '<b class="term">' + F.esc(b.title || 'Exam tip') + ' — </b>' + F.rich(b.tip) });
    if (b.warn) return h('div.note-box.note-box--warn.rich', { html: F.rich(b.warn) });
    if (b.ar) return h('div.ar-note', { text: b.ar });
    if (b.list) return h('ul.rich', { html: b.list.map(x => '<li>' + F.rich(x) + '</li>').join('') });
    if (b.ol) return h('ol.rich', { html: b.ol.map(x => '<li>' + F.rich(x) + '</li>').join('') });
    if (b.math) return h('div.display', { html: [].concat(b.math).map(x => '<div>' + F.math(x) + '</div>').join('') });
    if (b.table) {
      const t = b.table, mcols = t.math || [];
      return h('div.tbl-wrap', { html: '<table class="t"><thead><tr>' + t.head.map(x => '<th>' + F.esc(x) + '</th>').join('') + '</tr></thead><tbody>' +
        t.rows.map(r => '<tr>' + r.map((c, j) => '<td' + (mcols.indexOf(j) >= 0 ? ' class="m"' : ' class="rich"') + '>' + (mcols.indexOf(j) >= 0 ? F.math(c) : F.rich(c)) + '</td>').join('') + '</tr>').join('') + '</tbody></table>' });
    }
    if (b.viz) return h('div.viz-static', { html: V.any(b.viz) });
    if (b.ex) {
      const wrap = h('div.grid', { style: { gap: '.5rem' } });
      [].concat(b.ex).forEach(id => {
        const p = C.byId[id]; if (!p) return;
        wrap.appendChild(h('a.ex-card', { href: '#/solve/' + id, html: '<span class="ex-card__play">' + icon('play', true) + '</span><span class="t"><b>' + F.esc(p.title || 'Worked example') + '</b><span class="rich">' + F.rich(p.statement) + '</span></span>' + (p.src ? '<span class="pill pill--exam">' + F.esc(p.src) + '</span>' : '') }));
      });
      return wrap;
    }
    return h('div');
  }
  P.renderBlock = renderBlock;

  P.lesson = function (wrap, params) {
    const sec = C.sections[params.sec];
    if (!sec) { wrap.appendChild(h('div.empty', { text: 'Lesson not found.' })); return; }
    const ch = DS.q.chapterOf(sec.id);
    const lesson = C.lessons[sec.id];
    store.setLast('/learn/' + sec.id, sec.title);
    document.title = sec.title + ' · Discrete Board';

    const layout = h('div.lesson-layout');
    const toc = h('nav.toc', { 'aria-label': 'Lessons' });
    C.chapters.forEach(c => {
      toc.appendChild(h('h4', { text: 'Ch ' + c.n + ' · ' + c.title }));
      c.sections.forEach(s => toc.appendChild(h('a', { href: '#/learn/' + s.id, 'aria-current': s.id === sec.id ? 'true' : null, html: '<span class="' + (store.lessonRead(s.id) ? 'dot dot--done' : 'dot') + '"></span>' + F.esc(s.title) })));
    });
    const body = h('article.lesson');
    body.appendChild(h('div', { html: '<div class="eyebrow">Chapter ' + ch.n + ' · ' + F.esc(ch.title) + ' · ' + sec.n + '</div><h1>' + F.esc(sec.title) + '</h1>' + (sec.ar ? '<div class="ar muted">' + F.esc(sec.ar) + '</div>' : '') }));
    if (lesson) lesson.blocks.forEach(b => body.appendChild(renderBlock(b)));
    else body.appendChild(h('p.muted', { text: 'Lesson notes coming soon — the solved problems below cover this section.' }));

    const probs = DS.q.problemsIn(sec.id);
    if (probs.length) {
      body.appendChild(h('h2', { text: 'Solved problems' }));
      body.appendChild(h('div.list', { html: probs.map(p => problemRow(p, C.problems.indexOf(p) + 1)).join('') }));
    }
    const all = DS.q.allSections(), i = all.indexOf(sec);
    const nav = h('div.lesson-nav');
    nav.appendChild(h('a.btn.btn--ghost', { href: i > 0 ? '#/learn/' + all[i - 1].id : '#/learn', html: icon('prev') + ' ' + (i > 0 ? F.esc(all[i - 1].title) : 'All lessons') }));
    const mid = h('div.row');
    const doneBtn = h('button.btn.btn--soft', { type: 'button', html: icon('check') + (store.lessonRead(sec.id) ? ' Read ✓' : ' Mark as read') });
    doneBtn.addEventListener('click', () => { store.markLesson(sec.id); doneBtn.innerHTML = icon('check') + ' Read ✓'; DS.ui.toast('Lesson marked as read'); });
    mid.appendChild(doneBtn);
    mid.appendChild(h('a.btn.btn--soft', { href: '#/practice?sec=' + sec.id, html: icon('practice') + ' Practice' }));
    nav.appendChild(mid);
    if (i < all.length - 1) nav.appendChild(h('a.btn', { href: '#/learn/' + all[i + 1].id, html: F.esc(all[i + 1].title) + ' ' + icon('next') }));
    body.appendChild(nav);

    layout.appendChild(toc); layout.appendChild(body);
    wrap.appendChild(layout);

    /* reading to the end counts as read */
    const sentinel = h('div', { style: { height: '1px' } });
    body.appendChild(sentinel);
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting) && !store.lessonRead(sec.id) && document.contains(sentinel)) { store.markLesson(sec.id); doneBtn.innerHTML = icon('check') + ' Read ✓'; io.disconnect(); } });
      setTimeout(() => io.observe(sentinel), 1500);
    }
  };

  /* ================= SOLUTIONS LIST ================= */
  P.problems = function (wrap, params, query) {
    let chap = query.get('ch') || 'all';
    let examOnly = query.get('exam') === '1';
    let term = query.get('q') || '';
    wrap.appendChild(h('div.page-head', { html: '<div><div class="eyebrow">Solutions board</div><h1>Solved problems</h1></div><p class="ar">كل مسألة بتتحل قدامك خطوة بخطوة، وفوق كل خطوة اسم القانون. المسائل اللي عليها شارة جاية من امتحانات حقيقية.</p>' }));

    const controls = h('div.row', { style: { marginBottom: '1rem' } });
    const chips = h('div.chips');
    [{ id: 'all', t: 'All' }].concat(C.chapters.map(c => ({ id: c.id, t: 'Ch ' + c.n + ' · ' + c.title }))).forEach(o => {
      chips.appendChild(h('button.chip', { type: 'button', 'aria-pressed': chap === o.id ? 'true' : 'false', text: o.t, onclick: e => { chap = o.id; chips.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', 'false')); e.target.setAttribute('aria-pressed', 'true'); draw(); } }));
    });
    const exChip = h('button.chip', { type: 'button', 'aria-pressed': examOnly ? 'true' : 'false', html: 'From past exams', onclick: () => { examOnly = !examOnly; exChip.setAttribute('aria-pressed', examOnly ? 'true' : 'false'); draw(); } });
    chips.appendChild(exChip);
    controls.appendChild(chips);
    const search = h('input.input', { type: 'search', placeholder: 'Search problems…', value: term, 'aria-label': 'Search problems', style: { maxWidth: '18rem', marginLeft: 'auto' } });
    search.addEventListener('input', () => { term = search.value; draw(); });
    controls.appendChild(search);
    wrap.appendChild(controls);

    const tf = h('label.row', { style: { fontSize: '.88rem', color: 'var(--ink-muted)', marginBottom: '1rem', gap: '.4rem' } });
    const cb = h('input', { type: 'checkbox' }); cb.checked = !!store.get().tryFirst;
    cb.addEventListener('change', () => store.set('tryFirst', cb.checked));
    tf.appendChild(cb); tf.appendChild(h('span', { html: '<b>Try first</b> — open problems with only the question showing, so you can attempt it before the solution plays. <span class="ar">(حاول الأول)</span>' }));
    wrap.appendChild(tf);

    const out = h('div');
    wrap.appendChild(out);
    function draw() {
      out.innerHTML = '';
      const t = term.trim().toLowerCase();
      let count = 0;
      C.chapters.forEach(ch => {
        if (chap !== 'all' && chap !== ch.id) return;
        ch.sections.forEach(s => {
          const list = DS.q.problemsIn(s.id).filter(p => (!examOnly || p.src) && (!t || (F.plain(p.statement) + ' ' + (p.title || '') + ' ' + (p.src || '')).toLowerCase().indexOf(t) >= 0));
          if (!list.length) return;
          count += list.length;
          out.appendChild(h('div.group-h', { html: '<span class="chapter-card__n">' + s.n + '</span><h2>' + F.esc(s.title) + '</h2><a href="#/learn/' + s.id + '" style="margin-left:auto;font-size:.85rem">Lesson →</a>' }));
          out.appendChild(h('div.list', { html: list.map(p => problemRow(p, C.problems.indexOf(p) + 1)).join('') }));
        });
      });
      if (!count) out.appendChild(h('div.empty', { text: 'No problems match.' }));
    }
    draw();
  };

  /* ================= PROGRESS ================= */
  P.progress = function (wrap) {
    const st = store.get();
    wrap.appendChild(h('div.page-head', { html: '<div><div class="eyebrow">Progress</div><h1>Where you stand</h1></div><p class="ar">تقدمك محفوظ على الجهاز ده بس. استخدم «تصدير» عشان تنقله لجهاز تاني.</p>' }));

    const tbl = h('div.tbl-wrap');
    let rows = '';
    C.chapters.forEach(ch => {
      rows += '<tr><th colspan="4" style="text-transform:none;letter-spacing:0;font-size:.85rem">Chapter ' + ch.n + ' · ' + F.esc(ch.title) + '</th></tr>';
      ch.sections.forEach(s => {
        const probs = DS.q.problemsIn(s.id), done = probs.filter(p => store.isDone(p.id)).length;
        const pr = st.practice[s.id];
        rows += '<tr><td><a href="#/learn/' + s.id + '">' + s.n + ' ' + F.esc(s.title) + '</a></td>' +
          '<td>' + (store.lessonRead(s.id) ? '<span class="pill pill--ok">read</span>' : '<span class="faint">—</span>') + '</td>' +
          '<td>' + (probs.length ? done + '/' + probs.length : '<span class="faint">—</span>') + '</td>' +
          '<td style="min-width:9rem">' + (pr ? '<div class="row" style="gap:.5rem;flex-wrap:nowrap">' + bar(pr.c / pr.a, pr.c / pr.a >= .7 ? 'bar--ok' : 'bar--ochre').replace('class="bar', 'style="flex:1" class="bar') + '<span class="faint" style="font-size:.8rem">' + pr.c + '/' + pr.a + '</span></div>' : '<span class="faint">—</span>') + '</td></tr>';
      });
    });
    tbl.innerHTML = '<table class="t"><thead><tr><th>Section</th><th>Lesson</th><th>Solutions</th><th>Practice</th></tr></thead><tbody>' + rows + '</tbody></table>';
    wrap.appendChild(tbl);

    wrap.appendChild(h('div.group-h', { html: '<h2>Mock exams</h2>' }));
    if (!st.exams.length) wrap.appendChild(h('p.muted', { html: 'No mock exams yet. <a href="#/exam">Take one →</a>' }));
    else wrap.appendChild(h('div.tbl-wrap', { html: '<table class="t"><thead><tr><th>When</th><th>Exam</th><th>Score</th></tr></thead><tbody>' +
      st.exams.slice().reverse().map(e => { const tpl = C.exams.find(x => x.id === e.tpl) || {}; return '<tr><td>' + ago(e.t) + '</td><td>' + F.esc(tpl.title || e.tpl) + '</td><td><b>' + (Math.round(e.score * 10) / 10) + '</b> / ' + e.max + ' <span class="faint">(' + pct(e.score / e.max) + '%)</span></td></tr>'; }).join('') + '</tbody></table>' }));

    wrap.appendChild(h('div.group-h', { html: '<h2>Backup</h2>' }));
    const row = h('div.row');
    row.appendChild(h('button.btn.btn--ghost', { type: 'button', html: icon('download') + ' Export progress', onclick: () => {
      const blob = new Blob([store.exportJSON()], { type: 'application/json' });
      const a = h('a', { href: URL.createObjectURL(blob), download: 'discrete-board-progress.json' });
      document.body.appendChild(a); a.click(); a.remove();
    } }));
    const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true });
    file.addEventListener('change', () => {
      const f = file.files[0]; if (!f) return;
      f.text().then(t => { try { store.importJSON(t); DS.ui.toast('Progress imported'); DS.ui.router.resolve(); } catch (e) { DS.ui.toast(e.message); } });
    });
    row.appendChild(file);
    row.appendChild(h('button.btn.btn--ghost', { type: 'button', html: icon('upload') + ' Import progress', onclick: () => file.click() }));
    row.appendChild(h('button.btn.btn--ghost', { type: 'button', style: { color: 'var(--danger)' }, html: icon('restart') + ' Reset everything', onclick: () => {
      if (confirm('Delete all saved progress on this device?')) { store.reset(); DS.ui.toast('Progress reset'); DS.ui.router.resolve(); }
    } }));
    wrap.appendChild(row);
  };
})(window);
