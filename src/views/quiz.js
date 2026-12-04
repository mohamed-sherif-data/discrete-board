/* ============================================================
   DS.quiz — one question card, shared by Practice and Exam.
   Question shape:
     { id, sec, type: 'mcq' | 'tf' | 'input',
       q, options?, answer, explain?, solution?, src?, viz?,
       accept?: [...], norm?: 'set' | 'num' | 'text' | 'expr' }
   ============================================================ */
(function (root) {
  'use strict';
  const DS = root.DS = root.DS || {};
  const { h, icon } = DS.ui;
  const F = DS.fmt, V = DS.viz, K = DS.kit;

  /* ---------- answer normalisation ---------- */
  const basic = s => String(s == null ? '' : s).trim()
    .replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/[×·]/g, '*')
    .replace(/∅|\{\}/g, '{}').toLowerCase();
  function splitTop(s) {
    const out = []; let depth = 0, cur = '';
    for (const c of s) {
      if ('({['.indexOf(c) >= 0) depth++;
      if (')}]'.indexOf(c) >= 0) depth--;
      if (c === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += c;
    }
    if (cur !== '') out.push(cur);
    return out;
  }
  function setKey(s) {
    s = basic(s);
    if (s === '{}' || s === '') return '{}';
    if (s[0] === '{' && s[s.length - 1] === '}') s = s.slice(1, -1);
    return '{' + K.uniq(splitTop(s).map(x => (x[0] === '{' ? setKey(x) : x))).sort().join(',') + '}';
  }
  function numKey(s) {
    s = basic(s);
    const m = /^(-?\d+)\/(\d+)$/.exec(s);
    if (m) return String(+m[1] / +m[2]);
    const v = Number(s);
    return isNaN(v) ? s : String(v);
  }
  function exprKey(s) {
    try { return 'ok:' + K.show(String(s).replace(/->/g, '→')); } catch (e) { return basic(s); }
  }
  function isCorrect(q, given) {
    if (q.type === 'mcq') return given === q.answer;
    if (q.type === 'tf') return given === q.answer;
    if (given == null || String(given).trim() === '') return false;
    if (q.check) return !!q.check(given);
    const accepted = [q.answer].concat(q.accept || []);
    const keyFn = q.norm === 'set' ? setKey : q.norm === 'num' ? numKey : q.norm === 'expr' ? null : basic;
    if (q.norm === 'expr') {
      return accepted.some(a => { try { return K.equivalent(String(given).replace(/->/g, '→'), a).equivalent; } catch (e) { return false; } });
    }
    return accepted.some(a => keyFn(a) === keyFn(given));
  }

  const SYMS = {
    logic: ['¬', '∧', '∨', '→', '↔', '⊕', '(', ')'],
    pred: ['∀', '∃', '¬', '∧', '∨', '→', '(', ')', '∈', '≠'],
    set: ['{', '}', '∅', '∪', '∩', '−', '(', ')', ','],
    num: ['−', '/', '√', '^']
  };

  /* render a question into `host`.
     opts: { mode: 'practice' | 'exam', given, revealed, onAnswer(correct, given), onChange(given), number, total } */
  function render(host, q, opts) {
    opts = opts || {};
    host.innerHTML = '';
    let given = opts.given != null ? opts.given : null;
    let revealed = !!opts.revealed;
    const sec = DS.content.sections[q.sec] || {};

    const card = h('div.card.q-card');
    const meta = h('div.q-meta', { html: '<span>' + (opts.number ? '<b>Q' + opts.number + '</b>' + (opts.total ? ' of ' + opts.total : '') + ' · ' : '') + F.esc(sec.title || '') + '</span>' +
      '<span class="row" style="gap:.3rem">' + (q.src ? '<span class="pill pill--exam">' + F.esc(q.src) + '</span>' : '') + (q.gen ? '<span class="pill pill--accent" title="Generated question — new numbers every time">' + icon('bolt') + ' generated</span>' : '') + '</span>' });
    card.appendChild(meta);
    card.appendChild(h('div.q-text.rich', { html: F.rich(q.q) }));
    if (q.viz) card.appendChild(h('div.q-viz', { html: V.any(q.viz) }));

    let body;
    if (q.type === 'mcq' || q.type === 'tf') {
      const options = q.type === 'tf' ? ['True', 'False'] : q.options;
      const values = q.type === 'tf' ? [true, false] : options.map((_, i) => i);
      body = h('div.q-opts', { role: 'group', 'aria-label': 'Answer options' });
      options.forEach((o, i) => {
        const optHtml = String(o).slice(0, 2) === 'MX' ? '<span class="mxrow" style="justify-content:flex-start;font-size:1.05rem">' + V.matrix({ m: JSON.parse(String(o).slice(2)) }) + '</span>' : '<span class="rich">' + F.rich(String(o)) + '</span>';
        const b = h('button.q-opt', { type: 'button', 'aria-pressed': given === values[i] ? 'true' : 'false', html: '<span class="q-opt__k">' + (q.type === 'tf' ? (i ? 'F' : 'T') : 'ABCDEFG'[i]) + '</span>' + optHtml });
        b.addEventListener('click', () => {
          if (revealed) return;
          given = values[i];
          body.querySelectorAll('.q-opt').forEach((x, k) => x.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
          if (opts.onChange) opts.onChange(given);
          if (opts.mode !== 'exam') check();
        });
        body.appendChild(b);
      });
    } else {
      body = h('div', { style: { marginTop: '1rem' } });
      const inp = h('input.input' + (q.norm === 'set' || q.norm === 'expr' || q.norm === 'num' ? '.math' : ''), { type: 'text', value: given || '', placeholder: q.placeholder || 'Your answer', 'aria-label': 'Your answer', autocomplete: 'off', spellcheck: 'false' });
      inp.addEventListener('input', () => { given = inp.value; if (opts.onChange) opts.onChange(given); });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter' && opts.mode !== 'exam') { e.preventDefault(); check(); } });
      body.appendChild(inp);
      const pad = SYMS[q.pad || (q.norm === 'set' ? 'set' : q.norm === 'expr' ? 'logic' : q.norm === 'num' ? 'num' : '')];
      if (pad) {
        const sp = h('div.sym-pad');
        pad.forEach(sym => sp.appendChild(h('button', { type: 'button', text: sym, onclick: () => { insert(inp, sym); given = inp.value; if (opts.onChange) opts.onChange(given); } })));
        body.appendChild(sp);
      }
      if (q.hint) body.appendChild(h('div.kbd-hint', { style: { marginTop: '.35rem' }, html: F.rich(q.hint) }));
    }
    card.appendChild(body);
    const fb = h('div.q-feedback');
    card.appendChild(fb);
    const actions = h('div.q-actions');
    card.appendChild(actions);
    host.appendChild(card);

    function insert(inp, sym) {
      const s = inp.selectionStart || inp.value.length, e = inp.selectionEnd || s;
      inp.value = inp.value.slice(0, s) + sym + inp.value.slice(e);
      inp.focus(); inp.setSelectionRange(s + sym.length, s + sym.length);
    }

    function showFeedback(correct) {
      revealed = true;
      if (q.type === 'mcq' || q.type === 'tf') {
        const values = q.type === 'tf' ? [true, false] : q.options.map((_, i) => i);
        body.querySelectorAll('.q-opt').forEach((b, i) => {
          b.disabled = true;
          if (values[i] === q.answer) b.classList.add('is-right');
          else if (values[i] === given) b.classList.add('is-wrong');
        });
      } else {
        const inp = body.querySelector('input'); if (inp) inp.disabled = true;
      }
      let html = '<div class="note-box ' + (correct ? 'note-box--ok' : 'note-box--bad') + '"><div class="verdict">' + (correct ? '✓ Correct' : (given == null || given === '' ? 'Not answered' : '✗ Not quite')) + '</div>';
      if (q.type === 'input') html += '<div>Answer: <span class="m">' + F.math(q.answerShow || q.answer) + '</span></div>';
      if (q.explain) html += '<div class="rich" style="margin-top:.35rem">' + F.rich(q.explain) + '</div>';
      if (q.explainViz) html += '<div class="q-viz">' + V.any(q.explainViz) + '</div>';
      if (q.ar) html += '<div class="ar" style="margin-top:.4rem;color:var(--ink-muted)">' + F.esc(q.ar) + '</div>';
      if (q.solution) html += '<div style="margin-top:.5rem"><a href="#/solve/' + q.solution + '">' + icon('board') + ' See the full step-by-step solution</a></div>';
      fb.innerHTML = html + '</div>';
    }
    function check() {
      if (revealed) return;
      if (q.type === 'input' && (given == null || String(given).trim() === '')) { DS.ui.toast('Type an answer first'); return; }
      const correct = isCorrect(q, given);
      showFeedback(correct);
      if (opts.onAnswer) opts.onAnswer(correct, given);
      if (opts.afterCheck) opts.afterCheck(correct);
    }
    if (revealed) showFeedback(isCorrect(q, given));
    return { card, actions, check, getGiven: () => given, isRevealed: () => revealed };
  }

  DS.quiz = { render, isCorrect, setKey, numKey };
})(typeof window !== 'undefined' ? window : globalThis);
