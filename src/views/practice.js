/* ============================================================
   Practice (question bank + generators) and Mock exams.
   ============================================================ */
(function (root) {
  'use strict';
  const DS = root.DS;
  const { h, icon, pct, fmtTime } = DS.ui;
  const F = DS.fmt, C = DS.content, K = DS.kit, store = DS.store;
  const P = DS.pages = DS.pages || {};

  const seed = () => (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
  const shuffle = (arr, r) => (r || K.rng(seed())).shuffle(arr);

  function generate(g, s) {
    const r = K.rng(s);
    const q = g.make(r, s);
    q.id = 'gen:' + g.id + ':' + s;
    q.sec = q.sec || g.sec;
    q.gen = g.id;
    return q;
  }
  DS.generate = generate;

  /* build a list of n questions from sections */
  function buildSet(secs, n, sources) {
    const r = K.rng(seed());
    const inSec = x => !secs || secs.indexOf(x.sec) >= 0;
    let bank = sources.bank ? shuffle(C.questions.filter(inSec), r) : [];
    const gens = sources.gen ? C.generators.filter(inSec) : [];
    const out = [];
    /* interleave: roughly half bank, half generated when both */
    const wantBank = gens.length ? Math.min(bank.length, Math.ceil(n * (sources.gen ? 0.5 : 1))) : Math.min(bank.length, n);
    bank = bank.slice(0, wantBank);
    const genOrder = shuffle(gens, r);
    let gi = 0;
    while (out.length < n && (bank.length || genOrder.length)) {
      const useBank = bank.length && (!genOrder.length || r.chance(bank.length / (n - out.length)));
      if (useBank) out.push(bank.shift());
      else if (genOrder.length) { out.push(generate(genOrder[gi % genOrder.length], r.int(1, 2 ** 30))); gi++; }
      else break;
    }
    return out;
  }
  DS.buildSet = buildSet;

  /* ================= PRACTICE ================= */
  P.practice = function (wrap, params, query) {
    const preset = query.get('sec');
    const quick = query.get('quick') === '1';
    const weak = query.get('weak') === '1';
    wrap.appendChild(h('div.page-head', { html: '<div><div class="eyebrow">Practice</div><h1>Question bank</h1></div><p class="ar">أسئلة من الامتحانات والشيتات، وأسئلة بتتولد بأرقام جديدة كل مرة. التصحيح فوري ومعاه الشرح.</p>' }));

    if (quick || preset || weak) {
      let secs = preset ? [preset] : null;
      if (weak) { const w = P.weakTopics(4).map(x => x.s); secs = w.length ? w : null; }
      run(wrap, secs, quick ? 10 : 12, { bank: true, gen: true }, quick ? 'Quick quiz' : weak ? 'Weak spots' : DS.q.sectionTitle(preset));
      return;
    }

    const chosen = new Set();
    const sources = { bank: true, gen: true };
    let count = 10;
    const card = h('div.card');
    card.appendChild(h('h2', { text: 'Build a practice set', style: { marginBottom: '.6rem' } }));
    C.chapters.forEach(ch => {
      card.appendChild(h('div.eyebrow', { style: { margin: '.9rem 0 .4rem' }, text: 'Chapter ' + ch.n + ' · ' + ch.title }));
      const chips = h('div.chips');
      ch.sections.forEach(s => {
        const nb = DS.q.questionsIn(s.id).length, ng = C.generators.filter(g => g.sec === s.id).length;
        if (!nb && !ng) return;
        const acc = store.accuracy(s.id);
        const b = h('button.chip', { type: 'button', 'aria-pressed': 'false', html: F.esc(s.title) + ' <span class="faint" style="font-weight:500">' + (nb ? nb : '') + (ng ? (nb ? '+' : '') + '∞' : '') + (acc != null ? ' · ' + pct(acc) + '%' : '') + '</span>' });
        b.addEventListener('click', () => { if (chosen.has(s.id)) chosen.delete(s.id); else chosen.add(s.id); b.setAttribute('aria-pressed', chosen.has(s.id) ? 'true' : 'false'); });
        chips.appendChild(b);
      });
      card.appendChild(chips);
    });
    const opts = h('div.row', { style: { marginTop: '1.2rem', gap: '1.2rem' } });
    const mk = (label, key) => { const l = h('label.row', { style: { gap: '.35rem', fontSize: '.9rem' } }); const c = h('input', { type: 'checkbox' }); c.checked = sources[key]; c.addEventListener('change', () => { sources[key] = c.checked; }); l.appendChild(c); l.appendChild(h('span', { html: label })); return l; };
    opts.appendChild(mk('Questions from exams &amp; sheets', 'bank'));
    opts.appendChild(mk('Generated questions ' + icon('bolt'), 'gen'));
    const sel = h('select.input', { style: { width: 'auto' }, 'aria-label': 'Number of questions' });
    [5, 10, 20, 40].forEach(n => sel.appendChild(h('option', { value: n, text: n + ' questions', selected: n === count })));
    sel.addEventListener('change', () => { count = +sel.value; });
    opts.appendChild(sel);
    card.appendChild(opts);
    const go = h('div.row', { style: { marginTop: '1.2rem' } });
    go.appendChild(h('button.btn', { type: 'button', html: icon('play', true) + ' Start', onclick: () => {
      if (!sources.bank && !sources.gen) { DS.ui.toast('Pick at least one source'); return; }
      wrap.innerHTML = '';
      run(wrap, chosen.size ? Array.from(chosen) : null, count, sources, chosen.size ? Array.from(chosen).map(DS.q.sectionTitle).join(' · ') : 'All topics');
    } }));
    go.appendChild(h('span.muted', { style: { fontSize: '.85rem' }, text: 'No topic selected = everything.' }));
    go.appendChild(h('a.btn.btn--ghost', { href: '#/practice?weak=1', style: { marginLeft: 'auto' }, html: 'Weak spots only' }));
    card.appendChild(go);
    wrap.appendChild(card);

    wrap.appendChild(h('div.group-h', { html: '<h2>Question generators</h2><span class="muted">new numbers every time</span>' }));
    wrap.appendChild(h('div.list', { html: C.generators.map(g => '<a class="list-row" href="#/practice?sec=' + g.sec + '"><span class="list-row__i">' + icon('bolt') + '</span><span class="list-row__t"><b>' + F.esc(g.title) + '</b><span>' + F.esc(DS.q.sectionTitle(g.sec)) + '</span></span></a>').join('') }));
  };

  function run(wrap, secs, n, sources, title) {
    const list = buildSet(secs, n, sources);
    if (!list.length) { wrap.appendChild(h('div.empty', { html: 'No questions for this selection yet. <a href="#/practice">Back</a>' })); return; }
    const results = [];
    let i = 0;
    const head = h('div.row', { style: { marginBottom: '.8rem' } });
    head.appendChild(h('a.btn.btn--ghost.btn--sm', { href: '#/practice', html: icon('prev') + ' Practice' }));
    head.appendChild(h('b', { text: title, style: { marginLeft: '.4rem' } }));
    wrap.appendChild(head);
    const prog = h('div.q-progress', { style: { maxWidth: '760px', marginInline: 'auto' } });
    wrap.appendChild(prog);
    const host = h('div');
    wrap.appendChild(host);

    function drawProg() {
      prog.innerHTML = list.map((_, k) => '<i class="' + (results[k] === true ? 'ok' : results[k] === false ? 'bad' : k === i ? 'cur' : '') + '"></i>').join('');
    }
    function show() {
      drawProg();
      const q = list[i];
      const api = DS.quiz.render(host, q, {
        mode: 'practice', number: i + 1, total: list.length,
        onAnswer: ok => { results[i] = ok; store.answer(q.sec, q.id, ok); drawProg(); nextBtn.disabled = false; nextBtn.focus(); }
      });
      const checkBtn = h('button.btn.btn--ghost', { type: 'button', text: 'Check', onclick: () => api.check() });
      const skip = h('button.btn.btn--ghost', { type: 'button', text: 'Show answer', onclick: () => { if (!api.isRevealed()) { results[i] = false; store.answer(q.sec, q.id, false); api.check(); } } });
      const nextBtn = h('button.btn', { type: 'button', html: (i < list.length - 1 ? 'Next ' : 'Finish ') + icon('next'), onclick: () => { if (i < list.length - 1) { i++; show(); window.scrollTo({ top: 0, behavior: 'smooth' }); } else finish(); } });
      nextBtn.disabled = true;
      const left = h('div.row');
      if (q.type === 'input') left.appendChild(checkBtn);
      left.appendChild(skip);
      api.actions.appendChild(left);
      api.actions.appendChild(nextBtn);
    }
    function finish() {
      const ok = results.filter(Boolean).length;
      host.innerHTML = '';
      prog.innerHTML = '';
      const bySec = {};
      list.forEach((q, k) => { const b = bySec[q.sec] = bySec[q.sec] || { a: 0, c: 0 }; b.a++; if (results[k]) b.c++; });
      const card = h('div.card.q-card', { html:
        '<div class="eyebrow">Done</div><div class="score-big">' + ok + '<span class="faint" style="font-size:.5em"> / ' + list.length + '</span></div>' +
        '<p class="muted">' + pct(ok / list.length) + '% correct</p><hr class="sep">' +
        Object.keys(bySec).map(s => '<div class="row" style="justify-content:space-between"><a href="#/learn/' + s + '">' + F.esc(DS.q.sectionTitle(s)) + '</a><span class="pill ' + (bySec[s].c === bySec[s].a ? 'pill--ok' : bySec[s].c ? '' : 'pill--bad') + '">' + bySec[s].c + '/' + bySec[s].a + '</span></div>').join('') });
      const row = h('div.row', { style: { marginTop: '1.2rem' } });
      row.appendChild(h('button.btn', { type: 'button', html: icon('restart') + ' New set', onclick: () => { wrap.innerHTML = ''; run(wrap, secs, n, sources, title); } }));
      row.appendChild(h('a.btn.btn--ghost', { href: '#/practice', text: 'Change topics' }));
      card.appendChild(row);
      host.appendChild(card);
    }
    show();
  }

  /* ================= EXAMS ================= */
  function pickWritten(secs, r) {
    const pool = C.problems.filter(p => p.written && (!secs || secs.indexOf(p.sec) >= 0));
    return pool.length ? r.pick(pool) : null;
  }
  function newRun(tpl) {
    const r = K.rng(seed());
    const items = [];
    const usedW = new Set();
    tpl.parts.forEach(part => {
      if (part.kind === 'written') {
        for (let k = 0; k < (part.n || 1); k++) {
          let p = null;
          for (let t = 0; t < 12 && (!p || usedW.has(p.id)); t++) p = pickWritten(part.secs, r);
          if (p && !usedW.has(p.id)) { usedW.add(p.id); items.push({ kind: 'written', pid: p.id, marks: part.marks, label: part.label, self: null }); }
        }
      } else {
        const qs = buildSet(part.secs, part.n, { bank: part.kind !== 'gen', gen: part.kind !== 'bank' });
        qs.forEach(q => items.push({ kind: 'auto', q, marks: part.marks, label: part.label, given: null, flag: false }));
      }
    });
    return { tpl: tpl.id, items, start: Date.now(), end: Date.now() + tpl.minutes * 60000, cur: 0, status: 'running' };
  }
  const saveRun = run => store.set('run', run);
  const scoreOf = run => {
    let s = 0, max = 0; const bySec = {};
    run.items.forEach(it => {
      max += it.marks;
      const sec = it.kind === 'auto' ? it.q.sec : (C.byId[it.pid] || {}).sec;
      const b = bySec[sec] = bySec[sec] || { s: 0, m: 0 }; b.m += it.marks;
      let got = 0;
      if (it.kind === 'auto') got = DS.quiz.isCorrect(it.q, it.given) ? it.marks : 0;
      else got = (it.self || 0) * it.marks;
      s += got; b.s += got;
    });
    return { score: s, max, bySec };
  };

  P.examIndex = function (wrap) {
    const run = store.get().run;
    wrap.appendChild(h('div.page-head', { html: '<div><div class="eyebrow">Mock exam</div><h1>Sit a practice exam</h1></div><p class="ar">امتحان بتايمر على نفس شكل امتحانات د. رحاب. الأسئلة الاختيارية بتتصحح لوحدها، والأسئلة المكتوبة بتحلها على ورقة وتقارنها بنموذج الإجابة.</p>' }));
    if (run && run.status) {
      const tpl = C.exams.find(t => t.id === run.tpl) || {};
      wrap.appendChild(h('div.note-box', { style: { marginBottom: '1rem' }, html: '<div class="row" style="justify-content:space-between"><span>' + (run.status === 'running' ? 'You have an exam in progress: ' : 'Your last exam is waiting for review: ') + '<b>' + F.esc(tpl.title || '') + '</b></span><a class="btn btn--sm" href="#/exam/' + run.tpl + '">' + (run.status === 'running' ? 'Resume' : 'Review') + '</a></div>' }));
    }
    const grid = h('div.grid.grid--2');
    C.exams.forEach(t => {
      const marks = t.parts.reduce((a, p) => a + p.marks * (p.n || 1), 0);
      const best = store.get().exams.filter(e => e.tpl === t.id).reduce((b, e) => Math.max(b, e.score / e.max), -1);
      grid.appendChild(h('div.card', { html:
        '<div class="eyebrow">' + t.minutes + ' min · ' + marks + ' marks</div><h3>' + F.esc(t.title) + '</h3>' +
        '<p class="muted" style="font-size:.9rem">' + F.esc(t.blurb) + '</p>' + (t.ar ? '<p class="ar muted" style="font-size:.9rem">' + F.esc(t.ar) + '</p>' : '') +
        '<ul style="font-size:.86rem;color:var(--ink-2);margin:.5rem 0 1rem 1.1rem">' + t.parts.map(p => '<li>' + F.esc(p.label) + ' — ' + (p.n || 1) + ' × ' + p.marks + '</li>').join('') + '</ul>' +
        '<div class="row"><a class="btn" href="#/exam/' + t.id + '?new=1">' + icon('play', true) + ' Start</a>' + (best >= 0 ? '<span class="pill">best ' + pct(best) + '%</span>' : '') + '</div>' }));
    });
    wrap.appendChild(grid);
  };

  let tick = 0;
  P.examRun = function (wrap, params, query) {
    clearInterval(tick);
    const tpl = C.exams.find(t => t.id === params.tpl);
    if (!tpl) { wrap.appendChild(h('div.empty', { text: 'Exam not found.' })); return; }
    let run = store.get().run;
    if (!run || run.tpl !== tpl.id || query.get('new') === '1' && run.status !== 'running') {
      run = newRun(tpl); saveRun(run);
      history.replaceState(null, '', '#/exam/' + tpl.id);
    }
    if (run.status === 'review') return review(wrap, tpl, run);

    const top = h('div.exam-top');
    top.appendChild(h('b', { text: tpl.title }));
    const timer = h('span.timer', { role: 'timer', 'aria-label': 'Time left' });
    top.appendChild(timer);
    const qnav = h('div.qnav');
    top.appendChild(qnav);
    top.appendChild(h('button.btn.btn--sm', { type: 'button', style: { marginLeft: 'auto' }, text: 'Submit', onclick: () => { if (confirm('Submit the exam now?')) submit(); } }));
    wrap.appendChild(top);
    const host = h('div');
    wrap.appendChild(host);

    function drawNav() {
      qnav.innerHTML = '';
      run.items.forEach((it, k) => {
        const answered = it.kind === 'auto' ? it.given != null && it.given !== '' : it.seen;
        qnav.appendChild(h('button', { type: 'button', class: (k === run.cur ? 'cur ' : '') + (answered ? 'answered ' : '') + (it.flag ? 'flag' : ''), text: k + 1, 'aria-label': 'Question ' + (k + 1), onclick: () => { run.cur = k; saveRun(run); show(); } }));
      });
    }
    function show() {
      drawNav();
      const it = run.items[run.cur];
      host.innerHTML = '';
      const label = h('div.eyebrow', { style: { maxWidth: '760px', margin: '0 auto .5rem' }, text: it.label + ' · ' + it.marks + (it.marks === 1 ? ' mark' : ' marks') });
      host.appendChild(label);
      let actions;
      if (it.kind === 'auto') {
        const api = DS.quiz.render(host.appendChild(h('div')), it.q, { mode: 'exam', given: it.given, number: run.cur + 1, total: run.items.length, onChange: g => { it.given = g; saveRun(run); drawNav(); } });
        actions = api.actions;
      } else {
        const p = C.byId[it.pid];
        it.seen = true; saveRun(run);
        const card = h('div.card.q-card', { html:
          '<div class="q-meta"><span><b>Q' + (run.cur + 1) + '</b> of ' + run.items.length + ' · ' + F.esc(DS.q.sectionTitle(p.sec)) + '</span>' + (p.src ? '<span class="pill pill--exam">' + F.esc(p.src) + '</span>' : '') + '</div>' +
          '<div class="q-text rich">' + F.rich(p.statement) + '</div>' +
          (p.given ? '<div class="display" style="font-size:1.1rem">' + [].concat(p.given).map(g => '<div>' + F.auto(g) + '</div>').join('') + '</div>' : '') +
          '<div class="written-box" style="margin-top:1rem">✍️ Written question — solve it on paper. After you submit, you will compare your work with the model solution and grade yourself. <div class="ar" style="margin-top:.3rem">حلها على ورقة، وبعد التسليم هتقارن بنموذج الإجابة.</div></div>' });
        card.appendChild(actions = h('div.q-actions'));
        host.appendChild(card);
      }
      const flagBtn = h('button.btn.btn--ghost.btn--sm', { type: 'button', html: icon('flag') + (it.flag ? ' Unflag' : ' Flag'), onclick: () => { it.flag = !it.flag; saveRun(run); show(); } });
      const nav = h('div.row');
      nav.appendChild(h('button.btn.btn--ghost.btn--sm', { type: 'button', html: icon('prev') + ' Prev', disabled: run.cur === 0, onclick: () => { run.cur--; saveRun(run); show(); } }));
      nav.appendChild(h('button.btn.btn--sm', { type: 'button', html: 'Next ' + icon('next'), disabled: run.cur === run.items.length - 1, onclick: () => { run.cur++; saveRun(run); show(); } }));
      actions.appendChild(flagBtn);
      actions.appendChild(nav);
    }
    function drawTimer() {
      const left = run.end - Date.now();
      timer.textContent = fmtTime(left);
      timer.classList.toggle('low', left < 5 * 60000);
      if (left <= 0) { DS.ui.toast('Time is up'); submit(); }
    }
    function submit() {
      clearInterval(tick);
      run.status = 'review';
      run.cur = 0;
      const sc = scoreOf(run);
      run.recordIndex = store.get().exams.length;
      store.addExam({ tpl: tpl.id, t: Date.now(), score: sc.score, max: sc.max, bySec: sc.bySec, minutes: Math.round((Date.now() - run.start) / 60000) });
      run.items.forEach(it => { if (it.kind === 'auto') store.answer(it.q.sec, it.q.id, DS.quiz.isCorrect(it.q, it.given)); });
      saveRun(run);
      wrap.innerHTML = '';
      review(wrap, tpl, run);
    }
    drawTimer();
    tick = setInterval(() => { if (!document.contains(timer)) { clearInterval(tick); return; } drawTimer(); }, 1000);
    show();
  };

  function review(wrap, tpl, run) {
    const head = h('div');
    wrap.appendChild(head);
    function drawHead() {
      const sc = scoreOf(run);
      const rec = store.get().exams[run.recordIndex];
      if (rec) { rec.score = sc.score; rec.bySec = sc.bySec; store.save(); }
      const pending = run.items.filter(it => it.kind === 'written' && it.self == null).length;
      head.innerHTML = '<div class="page-head"><div><div class="eyebrow">Results · ' + F.esc(tpl.title) + '</div><h1>' + (Math.round(sc.score * 10) / 10) + ' / ' + sc.max + ' <span class="faint" style="font-size:.6em">(' + pct(sc.score / sc.max) + '%)</span></h1></div>' +
        '<div class="row"><a class="btn btn--ghost" href="#/exam">All exams</a><a class="btn" href="#/exam/' + tpl.id + '?new=1">' + icon('restart') + ' New attempt</a></div></div>' +
        (pending ? '<div class="note-box note-box--warn" style="margin-bottom:1rem">' + pending + ' written question' + (pending > 1 ? 's are' : ' is') + ' waiting for your self-grade below — open the model solution and be honest.</div>' : '') +
        '<div class="grid grid--3" style="margin-bottom:1.4rem">' + Object.keys(sc.bySec).map(s => '<div class="card" style="padding:.8rem 1rem"><div class="row" style="justify-content:space-between"><a href="#/learn/' + s + '" style="font-weight:650">' + F.esc(DS.q.sectionTitle(s)) + '</a><span class="faint">' + (Math.round(sc.bySec[s].s * 10) / 10) + '/' + sc.bySec[s].m + '</span></div>' + DS.ui.bar(sc.bySec[s].s / sc.bySec[s].m, sc.bySec[s].s / sc.bySec[s].m >= .7 ? 'bar--ok' : 'bar--ochre') + '</div>').join('') + '</div>';
    }
    drawHead();
    run.items.forEach((it, k) => {
      const box = h('div', { style: { marginBottom: '1.2rem' } });
      box.appendChild(h('div.eyebrow', { style: { maxWidth: '760px', margin: '0 auto .4rem' }, text: 'Q' + (k + 1) + ' · ' + it.label + ' · ' + it.marks + ' mark' + (it.marks === 1 ? '' : 's') }));
      if (it.kind === 'auto') {
        DS.quiz.render(box.appendChild(h('div')), it.q, { mode: 'exam', given: it.given, revealed: true, number: k + 1, total: run.items.length });
      } else {
        const p = C.byId[it.pid];
        const card = h('div.card.q-card', { html: '<div class="q-text rich">' + F.rich(p.statement) + '</div>' + (p.given ? '<div class="display" style="font-size:1.05rem">' + [].concat(p.given).map(g => '<div>' + F.auto(g) + '</div>').join('') + '</div>' : '') +
          '<div class="row" style="margin-top:.8rem"><a class="btn btn--soft" href="#/solve/' + p.id + '/all">' + icon('board') + ' Model solution</a><a class="btn btn--ghost" href="#/solve/' + p.id + '">Watch it step by step</a></div>' });
        const sg = h('div.selfgrade');
        [[0, 'Missed it'], [0.5, 'Partly right'], [1, 'Fully right']].forEach(([v, t]) => {
          sg.appendChild(h('button.chip', { type: 'button', 'aria-pressed': it.self === v ? 'true' : 'false', text: t + ' (' + (v * it.marks) + ')', onclick: () => { it.self = v; saveRun(run); sg.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', 'false')); sg.children[[0, 0.5, 1].indexOf(v)].setAttribute('aria-pressed', 'true'); drawHead(); } }));
        });
        card.appendChild(h('div', { style: { marginTop: '.8rem', fontSize: '.85rem', fontWeight: 700, color: 'var(--ink-muted)' }, text: 'Grade yourself:' }));
        card.appendChild(sg);
        box.appendChild(card);
      }
      wrap.appendChild(box);
    });
  }
})(window);
