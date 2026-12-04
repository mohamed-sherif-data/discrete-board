/* ============================================================
   DS.board — the full-screen step player ("Solutions Board").
   The newest step is the largest; older steps shrink and fade.
   Steps:  { why, expr | lines | text | warn | tbl+row | mx | graph | venn | map,
             note?, ar?, ref?, end? }
   ============================================================ */
(function (root) {
  'use strict';
  const DS = root.DS = root.DS || {};
  const { h, icon, router, fmtTime } = DS.ui;
  const F = DS.fmt, V = DS.viz, C = DS.content, store = DS.store;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const S = { p: null, n: 0, playing: false, timer: 0, hudTimer: 0, el: null, back: '#/problems', lastTbl: null, keyHandler: null };
  const speed = () => parseFloat(store.get().speed) || 0.75;

  /* ---------- timing ---------- */
  function dwell(st) {
    if (st.tbl) return st.row === 'all' ? 3200 : 1500;
    if (st.graph || st.venn || st.map || st.mx) return 4200;
    if (st.warn) return 6500;
    const len = F.plain((st.expr || '') + (st.text || '') + (st.lines || []).join(' ') + (st.why || '') + (st.note || '')).length;
    return clamp(1500 + len * 26, 1900, 6500);
  }
  const totalMs = p => p.steps.reduce((a, s) => a + dwell(s), 0);
  const shownMs = () => S.p.steps.slice(0, S.n).reduce((a, s) => a + dwell(s), 0);

  /* line numbers for numbered (argument) problems */
  function lineNumbers(p) {
    const out = []; let k = 0;
    p.steps.forEach((st, i) => { out[i] = (p.numbered && !st.warn && st.n !== false && !(st.tbl && i > 0 && p.steps[i - 1].tbl === st.tbl)) ? (st.n || ++k) : null; });
    return out;
  }

  /* ---------- one step block ---------- */
  function whyHTML(st, ln) {
    let s = '';
    if (ln) s += '<span class="ln">' + ln + '</span>';
    s += '<span>' + F.rich(st.why || '') + '</span>';
    if (st.ref) s += '<span class="ref">(' + F.esc(st.ref) + ')</span>';
    return s;
  }
  function buildStep(i, instant) {
    const p = S.p, st = p.steps[i];
    if (!st) return;
    const stepsEl = S.el.querySelector('.b-steps');
    const prev = stepsEl.lastElementChild;

    /* consecutive table rows share one table */
    if (st.tbl && prev && S.lastTbl === st.tbl) {
      revealRows(prev, st);
      prev.dataset.i = i;
      prev.querySelector('.why').innerHTML = whyHTML(st, null);
      setAr(prev, st);
      return;
    }
    S.lastTbl = st.tbl || null;

    const lines = lineNumbers(p);
    const plainLen = F.plain(st.expr || '').length;
    const cls = 'step' + (st.end ? ' end' : '') + (st.warn ? ' warn' : '') + (plainLen > 52 ? ' xlong' : plainLen > 30 ? ' long' : '');
    const b = h('div', { class: cls, dataset: { i } });
    let html = '<div class="why">' + whyHTML(st, lines[i]) + '</div>';
    if (st.expr != null) html += '<div class="expr">' + F.math(st.expr) + '</div>';
    if (st.lines) html += '<div class="lines' + (st.lines.some(F.isProse) ? ' prose-lines' : '') + '">' + st.lines.map(l => '<div>' + F.auto(l) + '</div>').join('') + '</div>';
    if (st.text != null) html += '<div class="text">' + F.rich(st.text) + '</div>';
    if (st.warn != null) html += '<div class="text">' + F.rich(st.warn) + '</div>';
    if (st.tbl) html += V.table(st.tbl, 0, { allRows: true });
    if (st.mx) html += V.matrices(st.mx);
    if (st.graph) html += V.graph(st.graph);
    if (st.venn) html += V.venn(st.venn);
    if (st.map) html += V.map(st.map);
    if (st.note) html += '<span class="note">' + F.auto(st.note) + '</span>';
    html += '<span class="ar-line"></span>';
    b.innerHTML = html;
    setAr(b, st);
    if (st.tbl) revealRows(b, st);
    stepsEl.appendChild(b);
    if (instant) b.classList.add('instant', 'in');
    else requestAnimationFrame(() => requestAnimationFrame(() => b.classList.add('in')));
  }
  function setAr(block, st) {
    const a = block.querySelector('.ar-line');
    if (a) { a.textContent = st.ar || ''; a.hidden = !st.ar; }
  }
  function revealRows(block, st) {
    const trs = block.querySelectorAll('tbody tr');
    const upto = st.row === 'all' ? trs.length - 1 : st.row;
    trs.forEach((tr, k) => { if (k <= upto) requestAnimationFrame(() => tr.classList.add('in')); });
    (st.mark || []).forEach(k => trs[k] && trs[k].classList.add('mark'));
  }

  function paintDist() {
    const last = S.n - 1;
    S.el.querySelectorAll('.b-steps > .step').forEach(el => { el.dataset.dist = clamp(last - Number(el.dataset.i), 0, 3); });
  }

  function focusActive(instant) {
    const wrap = S.el, act = wrap.querySelector('.step[data-dist="0"]');
    if (!act) return;
    if (wrap.scrollHeight <= wrap.clientHeight + 2) return;
    const wr = wrap.getBoundingClientRect(), r = act.getBoundingClientRect();
    const head = wrap.querySelector('.b-prob').getBoundingClientRect();
    const top = head.bottom + 14, bottom = wr.top + wr.height - 90;
    let delta;
    if (instant) {
      if (r.top >= top && r.bottom <= bottom) return;
      delta = (r.height > bottom - top || r.top < top) ? r.top - top : Math.min(r.bottom - bottom, r.top - top);
    } else {
      const target = Math.max(wr.top + wr.height * (r.height > wr.height * .5 ? .1 : .34), top);
      delta = r.top - target;
      if (Math.abs(delta) < 4) return;
    }
    wrap.scrollTo({ top: wrap.scrollTop + delta, behavior: instant ? 'auto' : 'smooth' });
  }

  /* ---------- render to step n (0 = statement only) ---------- */
  function renderTo(n, instant) {
    const p = S.p;
    n = clamp(n, 0, p.steps.length);
    const stepsEl = S.el.querySelector('.b-steps');
    if (n < S.n) {
      stepsEl.innerHTML = ''; S.lastTbl = null; S.n = 0;
      for (let i = 0; i < n; i++) buildStep(i, true);
    } else {
      for (let i = S.n; i < n; i++) buildStep(i, instant);
    }
    S.n = n;
    paintDist(); paint();
    requestAnimationFrame(() => focusActive(instant));
    if (!instant) setTimeout(() => { if (!S.playing && S.el) focusActive(false); }, 650);
    if (n > 0) store.markSeen(p.id, n, p.steps.length);
    history.replaceState(null, '', '#/solve/' + p.id + (n > 1 ? '/' + (n >= p.steps.length ? 'all' : n) : ''));
    const st = p.steps[n - 1];
    const live = S.el.querySelector('.b-live');
    live.textContent = st ? 'Step ' + n + ' of ' + p.steps.length + ': ' + (st.why || '') + '. ' + F.plain(st.expr || st.text || st.warn || (st.lines || []).join('; ')) : '';
  }

  function paint() {
    const p = S.p, el = S.el, total = p.steps.length;
    el.querySelector('.pbtn').innerHTML = icon(S.playing ? 'pause' : 'play', true);
    el.querySelector('.pbtn').setAttribute('aria-label', S.playing ? 'Pause (space)' : 'Play (space)');
    el.querySelector('.b-cur').textContent = S.n;
    el.querySelector('.b-tot').textContent = total;
    el.querySelector('.b-prev-step').disabled = S.n <= 0;
    el.querySelector('.b-next-step').disabled = S.n >= total;
    el.querySelector('.b-time').textContent = fmtTime(shownMs()) + ' / ' + fmtTime(totalMs(p));
    el.querySelector('.b-tl__fill').style.width = (shownMs() / (totalMs(p) || 1) * 100) + '%';
    document.querySelector('.b-progress').style.width = (S.n / total * 100) + '%';
    const tl = el.querySelector('.b-tl'); tl.setAttribute('aria-valuenow', S.n); tl.setAttribute('aria-valuemax', total);
    el.querySelector('.b-speed').value = String(store.get().speed);
    el.querySelector('.b-start').hidden = S.n > 0;
    el.querySelector('.b-end').classList.toggle('in', S.n >= total);
    el.querySelector('.b-end').hidden = S.n < total;
  }

  /* ---------- playback ---------- */
  function schedule() {
    clearTimeout(S.timer);
    if (!S.playing) return;
    const base = S.n >= 1 ? dwell(S.p.steps[S.n - 1]) : 700;
    S.timer = setTimeout(tick, base / speed());
  }
  function tick() {
    if (!S.playing || !S.el) return;
    if (S.n >= S.p.steps.length) { pause(); return; }
    renderTo(S.n + 1, false);
    if (S.n >= S.p.steps.length) pause(); else schedule();
  }
  function play() {
    if (S.playing) return;
    if (S.n >= S.p.steps.length) renderTo(0, true);
    S.playing = true;
    if (S.n === 0) { renderTo(1, false); }
    paint(); bumpHUD(); schedule();
  }
  function pause() { S.playing = false; clearTimeout(S.timer); if (S.el) { paint(); showHUD(); } }
  const toggle = () => (S.playing ? pause() : play());
  function move(d) {
    if (S.playing) pause();
    const n = S.n + d;
    if (n < 0 || n > S.p.steps.length) return;
    renderTo(n, false);
  }

  function showHUD() { if (!S.el) return; S.el.querySelector('.b-hud').classList.remove('idle'); S.el.querySelector('.b-top').classList.remove('idle'); clearTimeout(S.hudTimer); }
  function bumpHUD() {
    showHUD();
    S.hudTimer = setTimeout(() => { if (S.playing && S.el) { S.el.querySelector('.b-hud').classList.add('idle'); S.el.querySelector('.b-top').classList.add('idle'); } }, 2200);
  }

  /* ---------- neighbours for N / P ---------- */
  function neighbour(d) {
    const list = C.problems, i = list.indexOf(S.p);
    return list[i + d] || null;
  }

  /* ---------- open / close ---------- */
  function open(id, step) {
    const p = C.byId[id];
    if (!p) { router.go('/problems', true); DS.ui.toast('Problem not found: ' + id); return; }
    if (S.el && S.p === p) {           /* same problem: just seek */
      if (step != null) renderTo(step, true);
      return;
    }
    close(true);
    S.p = p; S.n = 0; S.lastTbl = null; S.playing = false;
    const sec = C.sections[p.sec] || {}, ch = DS.q.chapterOf(p.sec) || {};
    const idx = C.problems.indexOf(p) + 1;
    document.body.classList.add('board-open');
    document.body.classList.toggle('show-ar', store.get().ar !== false);

    const root = h('div#board-root', { role: 'dialog', 'aria-label': 'Solution board' });
    root.innerHTML =
      '<div class="b-top">' +
      '<a class="icon-btn" href="' + S.back + '" aria-label="Close (Esc)" title="Close (Esc)">' + icon('close') + '</a>' +
      '<button class="icon-btn b-pp" aria-label="Previous problem (P)" title="Previous problem (P)">' + icon('prev') + '</button>' +
      '<button class="icon-btn b-np" aria-label="Next problem (N)" title="Next problem (N)">' + icon('next') + '</button>' +
      '<span class="sp"></span>' +
      '<button class="icon-btn b-ar' + (store.get().ar !== false ? ' on' : '') + '" aria-label="Arabic notes (A)" title="Arabic notes (A)"><b>ع</b></button>' +
      '<button class="icon-btn b-theme" aria-label="Theme (T)" title="Theme (T)">' + icon('moon') + '</button>' +
      '<button class="icon-btn b-full" aria-label="Fullscreen (F)" title="Fullscreen (F)">' + icon('full') + '</button>' +
      '</div>' +
      '<div class="b-board">' +
      '<header class="b-prob">' +
      '<p class="b-label"><span>' + String(idx).padStart(2, '0') + ' · ' + F.esc(sec.title || '') + '</span>' +
      (p.src ? '<span class="pill pill--exam">' + F.esc(p.src) + '</span>' : '') + '</p>' +
      '<div class="b-q rich">' + F.rich(p.statement) + '</div>' +
      (p.given ? '<div class="b-ctx">' + [].concat(p.given).map(g => '<div>' + F.auto(g) + '</div>').join('') + '</div>' : '') +
      (p.ar ? '<div class="b-arq ar">' + F.esc(p.ar) + '</div>' : '') +
      '</header>' +
      '<div class="b-steps"></div>' +
      '<div class="b-start"><div>Try it on paper first — then press <kbd>Space</kbd> or ▶ to reveal the solution step by step.</div><div class="ar">حاول تحلها بنفسك الأول، وبعدين اضغط ▶</div></div>' +
      '<div class="b-end" hidden>' +
      '<a class="btn btn--ghost btn--sm" href="' + S.back + '">' + icon('list') + ' All problems</a>' +
      '<a class="btn btn--ghost btn--sm" href="#/practice?sec=' + encodeURIComponent(p.sec) + '">' + icon('practice') + ' Practice this topic</a>' +
      '<button class="btn btn--sm b-next-prob">Next problem ' + icon('next') + '</button>' +
      '</div>' +
      '</div>' +
      '<div class="b-hud">' +
      '<button class="pbtn" aria-label="Play (space)"></button>' +
      '<button class="sbtn b-prev-step" aria-label="Previous step (←)">' + icon('prev') + '</button>' +
      '<button class="sbtn b-next-step" aria-label="Next step (→)">' + icon('next') + '</button>' +
      '<div class="b-tl" role="slider" tabindex="0" aria-label="Timeline" aria-valuemin="0"><div class="b-tl__track"><div class="b-tl__fill"></div></div></div>' +
      '<span class="b-counter"><b class="b-cur">0</b> / <span class="b-tot">0</span></span>' +
      '<span class="b-time">0:00 / 0:00</span>' +
      '<select class="b-speed" aria-label="Playback speed">' + [0.5, 0.75, 1, 1.5, 2].map(v => '<option value="' + v + '">' + v + '×</option>').join('') + '</select>' +
      '</div>' +
      '<div class="b-live sr-only" aria-live="polite"></div>';
    document.body.appendChild(h('div.b-progress'));
    document.body.appendChild(root);
    S.el = root;

    /* wiring */
    const q = s => root.querySelector(s);
    q('.pbtn').addEventListener('click', e => { e.stopPropagation(); toggle(); });
    q('.b-prev-step').addEventListener('click', e => { e.stopPropagation(); move(-1); });
    q('.b-next-step').addEventListener('click', e => { e.stopPropagation(); move(1); });
    q('.b-pp').addEventListener('click', e => { e.stopPropagation(); goNeighbour(-1); });
    q('.b-np').addEventListener('click', e => { e.stopPropagation(); goNeighbour(1); });
    q('.b-next-prob').addEventListener('click', e => { e.stopPropagation(); goNeighbour(1); });
    q('.b-ar').addEventListener('click', e => { e.stopPropagation(); toggleAr(); });
    q('.b-theme').addEventListener('click', e => { e.stopPropagation(); DS.app.toggleTheme(); });
    q('.b-full').addEventListener('click', e => { e.stopPropagation(); fullscreen(); });
    q('.b-speed').addEventListener('change', e => { store.set('speed', parseFloat(e.target.value) || 1); if (S.playing) schedule(); });
    q('.b-speed').addEventListener('click', e => e.stopPropagation());
    q('.b-tl').addEventListener('click', e => {
      e.stopPropagation();
      const r = q('.b-tl').getBoundingClientRect(); if (!r.width) return;
      const x = clamp((e.clientX - r.left) / r.width, 0, .99999), total = totalMs(S.p) || 1;
      let acc = 0;
      for (let i = 0; i < S.p.steps.length; i++) { acc += dwell(S.p.steps[i]); if (x < acc / total) { if (S.playing) pause(); renderTo(i + 1, true); return; } }
    });
    root.addEventListener('click', e => {
      if (e.target.closest('a,button,select,input,.b-hud,.b-top')) return;
      if (String(window.getSelection())) return;
      toggle();
    });
    root.addEventListener('scroll', () => { q('.b-prob').classList.toggle('is-stuck', root.scrollTop > 16); }, { passive: true });
    root.addEventListener('pointermove', bumpHUD);

    S.keyHandler = e => {
      if (!S.el) return;
      const tag = (e.target.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      switch (e.key) {
        case ' ': case 'k': case 'K': e.preventDefault(); toggle(); break;
        case 'ArrowRight': case 'ArrowDown': e.preventDefault(); move(1); break;
        case 'ArrowLeft': case 'ArrowUp': e.preventDefault(); move(-1); break;
        case 'Home': e.preventDefault(); pause(); renderTo(0, true); break;
        case 'End': e.preventDefault(); pause(); renderTo(S.p.steps.length, true); break;
        case 'n': case 'N': e.preventDefault(); goNeighbour(1); break;
        case 'p': case 'P': e.preventDefault(); goNeighbour(-1); break;
        case 'a': case 'A': e.preventDefault(); toggleAr(); break;
        case 't': case 'T': e.preventDefault(); DS.app.toggleTheme(); break;
        case 'f': case 'F': e.preventDefault(); fullscreen(); break;
        case 'Escape':
          if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
          else location.hash = S.back.slice(1);
          break;
        default: return;
      }
      bumpHUD();
    };
    document.addEventListener('keydown', S.keyHandler);

    store.setLast('/solve/' + p.id, p.title || F.plain(p.statement));
    const start = step == null ? (store.get().tryFirst ? 0 : 1) : step;
    renderTo(start, true);
    showHUD();
    if (step == null && !store.get().tryFirst) setTimeout(() => { if (S.p === p && S.el) play(); }, 900);
    root.focus && root.setAttribute('tabindex', '-1');
    root.focus({ preventScroll: true });
  }

  function goNeighbour(d) {
    const nb = neighbour(d);
    if (!nb) { DS.ui.toast(d > 0 ? 'This is the last problem' : 'This is the first problem'); return; }
    location.hash = '/solve/' + nb.id;
  }
  function toggleAr() {
    const v = !(store.get().ar !== false);
    store.set('ar', v);
    document.body.classList.toggle('show-ar', v);
    if (S.el) S.el.querySelector('.b-ar').classList.toggle('on', v);
    DS.ui.toast(v ? 'Arabic notes on · الشرح العربي ظاهر' : 'Arabic notes off');
  }
  function fullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {});
    else document.exitFullscreen().catch(() => {});
  }

  function close(keepBody) {
    if (!S.el) return;
    pause();
    document.removeEventListener('keydown', S.keyHandler);
    S.el.remove(); S.el = null; S.p = null;
    const pr = document.querySelector('.b-progress'); if (pr) pr.remove();
    if (!keepBody) document.body.classList.remove('board-open');
  }

  DS.board = {
    open, close,
    isOpen: () => !!S.el,
    setBack(hash) { if (hash && hash.indexOf('#/solve') !== 0) S.back = hash; },
    dwell, totalMs
  };
})(typeof window !== 'undefined' ? window : globalThis);
