/* ============================================================
   Tools — calculators that show their work.
   ============================================================ */
(function (root) {
  'use strict';
  const DS = root.DS;
  const { h } = DS.ui;
  const F = DS.fmt, V = DS.viz, K = DS.kit;
  const P = DS.pages = DS.pages || {};

  /* ---------- input parsing ---------- */
  const atom = s => { s = s.trim().replace(/[−–]/g, '-'); return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : s; };
  function parseList(s) {
    s = String(s).trim();
    if (s[0] === '{' && s[s.length - 1] === '}') s = s.slice(1, -1);
    if (!s.trim()) return [];
    return K.uniq(s.split(',').map(atom).filter(x => x !== ''));
  }
  function parsePairs(s) {
    const out = [];
    const re = /\(\s*([^,()]+?)\s*,\s*([^,()]+?)\s*\)/g;
    let m;
    while ((m = re.exec(s))) out.push([atom(m[1]), atom(m[2])]);
    return K.uniq(out);
  }
  function parseMatrix(s) {
    const rows = String(s).trim().split(/\s*[;\n]\s*/).filter(Boolean).map(r => r.replace(/[[\]]/g, '').trim().split(/[\s,]+/).map(x => Number(x.replace(/[−–]/g, '-'))));
    if (!rows.length) throw new Error('Enter at least one row');
    if (rows.some(r => r.length !== rows[0].length)) throw new Error('Every row needs the same number of entries');
    if (rows.some(r => r.some(isNaN))) throw new Error('Entries must be numbers');
    return rows;
  }
  DS.parse = { list: parseList, pairs: parsePairs, matrix: parseMatrix };

  const field = (label, value, opts) => {
    opts = opts || {};
    const w = h('div', { style: { flex: opts.flex || '1 1 16rem' } });
    w.appendChild(h('label.lbl', { text: label }));
    const inp = h(opts.area ? 'textarea.input' + (opts.math === false ? '' : '.math') : 'input.input' + (opts.math === false ? '' : '.math'), { value: opts.area ? null : value, spellcheck: 'false', autocomplete: 'off', rows: opts.rows || null });
    if (opts.area) inp.value = value;
    w.appendChild(inp);
    return { w, inp };
  };
  const examples = (list, onPick) => {
    const e = h('div.examples');
    list.forEach(x => e.appendChild(h('button', { type: 'button', text: typeof x === 'string' ? x : x.label, onclick: () => onPick(x) })));
    return e;
  };
  const err = e => h('p.err', { text: '⚠ ' + (e && e.message ? e.message : e) });
  const pairsMath = (R, A) => F.math(K.fmtPairs(A ? K.sortPairs(R, A) : R));

  /* ================= tools ================= */
  const TOOLS = [
    {
      id: 'truth', title: 'Truth table & classifier', blurb: 'Type any proposition — get its full truth table and whether it is a tautology, contradiction or contingency.',
      render(box) {
        const f = field('Proposition (use ¬ ∧ ∨ → ↔ ⊕ or ~ & | -> <->)', '(p ∧ ¬q) → (r ∨ q)');
        const opt = h('label.row', { style: { gap: '.35rem', fontSize: '.88rem' } }); const cb = h('input', { type: 'checkbox' }); cb.checked = true; opt.appendChild(cb); opt.appendChild(h('span', { text: 'Show sub-formula columns' }));
        const out = h('div.tool-out.tt-out');
        box.append(h('div.row', f.w), pad(f.inp, 'logic'), examples(['(p ∧ q) → p', '(p → q) → (p ∧ q)', '(¬p ∧ q) ∧ (p ∨ ¬q)', 'p → (q → r)', '(p ∨ ¬q) ∧ (q ∨ ¬r) ∧ (r ∨ ¬p)', '[(p ∨ q) → r] ⊕ (¬p ∨ ¬q)'], x => { f.inp.value = x; go(); }), opt, out);
        function go() {
          out.innerHTML = '';
          try {
            const src = f.inp.value;
            const cols = cb.checked ? K.subformulas(src) : [K.show(src)];
            const tbl = K.truthTable(null, cols.length ? cols : [src]);
            const c = K.classify(src);
            const word = { tautology: 'a tautology (always T)', contradiction: 'a contradiction (always F)', contingency: 'a contingency (sometimes T, sometimes F)' }[c.kind];
            out.append(h('div.verdict-line', { html: F.math(K.show(src)) + ' &nbsp;is <b>' + word + '</b>' }));
            out.append(h('div', { html: V.table(tbl) }));
            out.append(h('p.muted', { html: c.trueRows + ' of ' + (c.trueRows + c.falseRows) + ' rows are T. ' + (c.satisfiable ? 'Satisfiable — e.g. ' + F.math(c.vars.map(v => v + ' = ' + (c.witnessTrue[v] ? 'T' : 'F')).join(', ')) + '.' : 'Unsatisfiable — no assignment makes it true.') }));
          } catch (e) { out.append(err(e)); }
        }
        f.inp.addEventListener('input', go); cb.addEventListener('change', go); go();
      }
    },
    {
      id: 'equiv', title: 'Equivalence checker', blurb: 'Are two propositions logically equivalent? If not, see the row that breaks it.',
      render(box) {
        const a = field('Left side', '(p → q) ∧ (p → r)'), b = field('Right side', 'p → (q ∧ r)');
        const out = h('div.tool-out.tt-out');
        box.append(h('div.row', a.w, b.w), pad(a.inp, 'logic', b.inp), examples([
          { label: '¬(p → q) ≡ p ∧ ¬q', a: '¬(p → q)', b: 'p ∧ ¬q' },
          { label: 'p → (q → r) ≡ (p ∧ q) → r', a: 'p → (q → r)', b: '(p ∧ q) → r' },
          { label: 'p → (q → r) ≡? (p → q) → r', a: 'p → (q → r)', b: '(p → q) → r' },
          { label: '((¬p ∧ a) → q) ≡ (¬q → p ∨ ¬a)', a: '(¬p ∧ a) → q', b: '¬q → (p ∨ ¬a)' }
        ], x => { a.inp.value = x.a; b.inp.value = x.b; go(); }), out);
        function go() {
          out.innerHTML = '';
          try {
            const r = K.equivalent(a.inp.value, b.inp.value);
            const tbl = K.truthTable(r.vars, [a.inp.value, b.inp.value], { key: [r.vars.length, r.vars.length + 1] });
            let mark = [];
            if (!r.equivalent) mark = tbl.envs.map((env, i) => (r.vars.every(v => env[v] === r.counter[v]) ? i : -1)).filter(i => i >= 0);
            out.append(h('div', { class: 'note-box ' + (r.equivalent ? 'note-box--ok' : 'note-box--bad'), html: r.equivalent
              ? '<b>Equivalent ✓</b> — the two columns agree in all ' + tbl.rows.length + ' rows.'
              : '<b>Not equivalent ✗</b> — at ' + F.math(r.vars.map(v => v + ' = ' + (r.counter[v] ? 'T' : 'F')).join(', ')) + ' the left side is ' + (r.left ? 'T' : 'F') + ' but the right side is ' + (r.right ? 'T' : 'F') + ' (highlighted row).' }));
            out.append(h('div', { html: V.table(tbl, null, { mark }) }));
          } catch (e) { out.append(err(e)); }
        }
        a.inp.addEventListener('input', go); b.inp.addEventListener('input', go); go();
      }
    },
    {
      id: 'sets', title: 'Sets & Venn diagrams', blurb: 'Union, intersection, difference, complement, power set and Cartesian product — with a shaded Venn diagram.',
      render(box) {
        const A = field('A', '1, 2, 3, 4, 7', { flex: '1 1 10rem' }), B = field('B', '0, 3, 5, 7, 9', { flex: '1 1 10rem' }), Cc = field('C (optional)', '1, 2', { flex: '1 1 10rem' }), U = field('U (optional, for complements)', '0, 1, 2, 3, 4, 5, 6, 7, 8, 9', { flex: '1 1 14rem' });
        const e = field('Expression (∪ ∩ − ⊕, complement ~A or A\')', 'A ∩ (B ∪ C)');
        const out = h('div.tool-out');
        box.append(h('div.row', A.w, B.w, Cc.w, U.w), h('div.row', { style: { marginTop: '.6rem' } }, e.w), pad(e.inp, 'set'), examples(['A ∪ B', 'A ∩ B', 'A − B', 'B − A', 'A ⊕ B', '~A', '~(A ∪ B)', 'A ∩ (B ∪ C)', '(A ∩ B) ∪ (A ∩ C)'], x => { e.inp.value = x; go(); }), out);
        function go() {
          out.innerHTML = '';
          try {
            const sets = { A: parseList(A.inp.value), B: parseList(B.inp.value), C: parseList(Cc.inp.value) };
            const uni = U.inp.value.trim() ? parseList(U.inp.value) : null;
            const used = K.vars(e.inp.value, 'set');
            used.forEach(n => { if (!sets[n]) throw new Error('Unknown set ' + n + ' — use A, B, C'); });
            const universe = uni || K.uniq(sets.A.concat(sets.B, sets.C));
            if (!uni && /~|'/.test(e.inp.value)) out.append(h('p.note-box.note-box--warn', { text: 'No U given — complements are taken relative to A ∪ B ∪ C.' }));
            const res = DS.make.sorted(K.setExpr(e.inp.value, sets, universe));
            out.append(h('div.verdict-line', { html: F.math(K.show(e.inp.value, 'set')) + ' = ' + F.math(K.fmtSet(res)) + ' &nbsp;<span class="muted" style="font-family:var(--font-body);font-size:.9rem">(' + res.length + ' element' + (res.length === 1 ? '' : 's') + ')</span>' }));
            const names = sets.C.length || used.indexOf('C') >= 0 ? ['A', 'B', 'C'] : ['A', 'B'];
            const items = {}; names.forEach(n => { items[n] = sets[n]; });
            out.append(h('div.viz-row', { html: V.venn({ sets: names, expr: e.inp.value, items }) }));
            const facts = ['|A| = ' + sets.A.length, '|B| = ' + sets.B.length];
            if (sets.A.length <= 5) facts.push('P(A) = ' + K.fmtSet(K.powerSet(DS.make.sorted(sets.A))) + ', |P(A)| = 2^' + sets.A.length + ' = ' + Math.pow(2, sets.A.length));
            if (sets.A.length * sets.B.length <= 30) facts.push('A × B = ' + K.fmtPairs(K.cartesian(sets.A, sets.B)));
            facts.push(K.subset(sets.A, sets.B) ? 'A ⊆ B' : 'A ⊄ B', K.inter(sets.A, sets.B).length ? 'A, B not disjoint' : 'A ∩ B = ∅ (disjoint)');
            out.append(h('div.check-list', { html: facts.map(x => '<div>' + F.math(x) + '</div>').join('') }));
          } catch (er) { out.append(err(er)); }
        }
        [A, B, Cc, U, e].forEach(x => x.inp.addEventListener('input', go)); go();
      }
    },
    {
      id: 'relations', title: 'Relation analyzer', blurb: 'Enter a relation on a set: get its matrix, digraph, properties with counter-examples, closures and powers.',
      render(box) {
        const A = field('Set A', '1, 2, 3, 4', { flex: '1 1 10rem' });
        const R = field('Relation R — ordered pairs', '(1,1), (1,2), (2,1), (2,2), (3,4), (4,1), (4,4)', { flex: '3 1 22rem' });
        const S = field('Optional S (for S ∘ R)', '', { flex: '3 1 22rem' });
        const nIn = field('Power n (Rⁿ)', '2', { flex: '0 1 7rem' });
        const out = h('div.tool-out');
        box.append(h('div.row', A.w, R.w), h('div.row', { style: { marginTop: '.6rem' } }, S.w, nIn.w), examples([
          { label: 'Rosen R1 on {1,2,3,4}', a: '1, 2, 3, 4', r: '(1,1), (1,2), (2,1), (2,2), (3,4), (4,1), (4,4)' },
          { label: 'divides on {1,2,3,4}', a: '1, 2, 3, 4', r: '(1,1),(1,2),(1,3),(1,4),(2,2),(2,4),(3,3),(4,4)' },
          { label: 'Revision Q15', a: '1, 2, 3, 4, 5', r: '(1,1),(1,2),(1,3),(2,3),(2,4),(3,1),(3,4),(3,5),(4,2),(4,5),(5,1),(5,2),(5,4)' },
          { label: 'Revision Q14 (S∘R)', a: '1, 2, 3, 4', r: '(1,2), (1,3), (2,3), (2,4), (3,1)', s: '(2,1), (3,1), (3,2), (4,2)' },
          { label: 'mod 3 on {1..6}', a: '1, 2, 3, 4, 5, 6', r: K.fmtPairs(K.rel(K.range(1, 6), (a, b) => (a - b) % 3 === 0)).slice(1, -1) }
        ], x => { A.inp.value = x.a; R.inp.value = x.r; S.inp.value = x.s || ''; go(); }), out);
        function go() {
          out.innerHTML = '';
          try {
            const set = parseList(A.inp.value), rel = parsePairs(R.inp.value);
            const bad = rel.filter(p => !K.has(set, p[0]) || !K.has(set, p[1]));
            if (bad.length) throw new Error('Pair ' + K.fmtTuple(bad[0]) + ' uses an element that is not in A');
            const M = K.matrixOf(set, set, rel);
            out.append(h('div.viz-row', { html: '<div class="mxrow" style="font-size:1.1rem">' + V.matrix({ m: M, label: 'M_R', rows: set, cols: set }) + '</div>' + V.graph({ nodes: set, edges: rel }) }));
            const pr = K.props(set, rel);
            const line = (ok, name, why) => '<div class="' + (ok ? 'ok' : 'bad') + '">' + (ok ? '✓ ' : '✗ ') + name + (why ? ' — <span style="color:var(--ink-2)">' + why + '</span>' : '') + '</div>';
            const items = [
              line(pr.reflexive.ok, 'Reflexive', pr.reflexive.ok ? 'every (a, a) is in R' : F.math(K.fmtTuple(pr.reflexive.missing[0])) + ' ∉ R'),
              line(pr.irreflexive.ok, 'Irreflexive', pr.irreflexive.ok ? 'no (a, a) in R' : F.math(K.fmtTuple(pr.irreflexive.present[0])) + ' ∈ R'),
              line(pr.symmetric.ok, 'Symmetric', pr.symmetric.ok ? '' : F.math(K.fmtTuple(pr.symmetric.witness)) + ' ∈ R but ' + F.math(K.fmtTuple([pr.symmetric.witness[1], pr.symmetric.witness[0]])) + ' ∉ R'),
              line(pr.antisymmetric.ok, 'Antisymmetric', pr.antisymmetric.ok ? '' : 'both ' + F.math(K.fmtTuple(pr.antisymmetric.witness)) + ' and ' + F.math(K.fmtTuple([pr.antisymmetric.witness[1], pr.antisymmetric.witness[0]])) + ' are in R'),
              line(pr.transitive.ok, 'Transitive', pr.transitive.ok ? 'all ' + pr.transitive.checks.length + ' chains (a,b),(b,c) close' : F.math(K.fmtTuple(pr.transitive.witness.ab) + ', ' + K.fmtTuple(pr.transitive.witness.bc)) + ' ∈ R but ' + F.math(K.fmtTuple(pr.transitive.witness.ac)) + ' ∉ R'),
              line(pr.equivalence, 'Equivalence relation', pr.equivalence ? 'classes: ' + F.math(K.classes(set, rel).map(c => K.fmtSet(c)).join(', ')) : 'needs reflexive + symmetric + transitive')
            ];
            out.append(h('div.check-list', { html: items.join('') }));
            const rc = K.reflexiveClosure(set, rel), sc = K.symmetricClosure(rel), tc = K.transitiveClosure(set, rel);
            const closures = h('div.grid.grid--3');
            [['Reflexive closure', rc], ['Symmetric closure', sc], ['Transitive closure R*', tc]].forEach(([t, C2]) => {
              const added = K.relDiff(C2, rel);
              closures.appendChild(h('div.card', { style: { padding: '.8rem' }, html: '<b>' + t + '</b><div class="muted" style="font-size:.82rem">adds ' + (added.length ? F.math(K.fmtPairs(K.sortPairs(added, set))) : 'nothing') + '</div>' + V.graph({ nodes: set, edges: rel, add: added }) }));
            });
            out.append(closures);
            const n = Math.max(1, Math.min(8, parseInt(nIn.inp.value, 10) || 2));
            out.append(h('div', { html: '<b>R' + (n > 1 ? '<sup>' + n + '</sup>' : '') + '</b> = ' + pairsMath(K.power(rel, n), set) }));
            if (S.inp.value.trim()) {
              const s2 = parsePairs(S.inp.value), cw = K.composeWhy(rel, s2);
              out.append(h('div', { html: '<b>S ∘ R</b> = ' + pairsMath(cw.pairs, set) + '<div class="check-list" style="font-size:.92rem;margin-top:.4rem">' + cw.why.map(([a, b, c]) => '<div>' + F.math('(' + a + ', ' + b + ') ∈ R, (' + b + ', ' + c + ') ∈ S ⇒ (' + a + ', ' + c + ') ∈ S ∘ R') + '</div>').join('') + '</div>' }));
            }
          } catch (er) { out.append(err(er)); }
        }
        [A, R, S, nIn].forEach(x => x.inp.addEventListener('input', go)); go();
      }
    },
    {
      id: 'matrices', title: 'Matrix calculator', blurb: 'Sum, product (with every entry written out), transpose, powers, and the zero–one operations join, meet and Boolean product.',
      render(box) {
        const A = field('Matrix A (rows separated by ; )', '1 1; 0 1', { flex: '1 1 14rem' }), B = field('Matrix B', '0 1; 1 0', { flex: '1 1 14rem' });
        const ops = h('div.chips', { style: { marginTop: '.6rem' } });
        let op = 'bool';
        [['add', 'A + B'], ['mul', 'AB'], ['t', 'Aᵗ'], ['pow', 'A^n'], ['join', 'A ∨ B'], ['meet', 'A ∧ B'], ['bool', 'A ⊙ B'], ['bpow', 'A^[n]']].forEach(([id, t]) => {
          ops.appendChild(h('button.chip', { type: 'button', 'aria-pressed': id === op ? 'true' : 'false', html: F.math(t), onclick: e => { op = id; ops.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); go(); } }));
        });
        const nIn = field('n', '2', { flex: '0 1 5rem' });
        const out = h('div.tool-out');
        box.append(h('div.row', A.w, B.w, nIn.w), ops, out);
        function go() {
          out.innerHTML = '';
          try {
            const a = parseMatrix(A.inp.value);
            const needB = ['add', 'mul', 'join', 'meet', 'bool'].indexOf(op) >= 0;
            const b = needB ? parseMatrix(B.inp.value) : null;
            const n = Math.max(1, Math.min(10, parseInt(nIn.inp.value, 10) || 2));
            const zeroOne = m => m.every(r => r.every(v => v === 0 || v === 1));
            if (['join', 'meet', 'bool', 'bpow'].indexOf(op) >= 0 && (!zeroOne(a) || (b && !zeroOne(b)))) throw new Error('Join, meet and Boolean product need zero–one matrices');
            if (['add', 'join', 'meet'].indexOf(op) >= 0 && (a.length !== b.length || a[0].length !== b[0].length)) throw new Error('A and B must have the same size');
            let parts, detail = '';
            if (op === 'add') parts = [V.matrix({ m: a, label: 'A', eq: false }), '+', V.matrix({ m: b, label: 'B', eq: false }), '=', V.matrix({ m: K.add(a, b) })];
            if (op === 'join') parts = [V.matrix({ m: a, label: 'A', eq: false }), '∨', V.matrix({ m: b, label: 'B', eq: false }), '=', V.matrix({ m: K.join(a, b) })];
            if (op === 'meet') parts = [V.matrix({ m: a, label: 'A', eq: false }), '∧', V.matrix({ m: b, label: 'B', eq: false }), '=', V.matrix({ m: K.meet(a, b) })];
            if (op === 't') parts = [V.matrix({ m: a, label: 'A', eq: false }), '→', V.matrix({ m: K.transpose(a), label: 'A^t' })];
            if (op === 'mul' || op === 'bool') {
              if (a[0].length !== b.length) throw new Error('Columns of A (' + a[0].length + ') must equal rows of B (' + b.length + ')');
              const Cm = op === 'mul' ? K.mul(a, b) : K.boolProd(a, b);
              parts = [V.matrix({ m: a, label: 'A', eq: false }), op === 'mul' ? '·' : '⊙', V.matrix({ m: b, label: 'B', eq: false }), '=', V.matrix({ m: Cm })];
              detail = '<div class="check-list" style="font-size:.95rem">' + Cm.map((r, i) => r.map((v, j) => '<div>' + F.math('c_{' + (i + 1) + (j + 1) + '} = ' + (op === 'mul' ? K.mulTerms(a, b, i, j) : K.boolTerms(a, b, i, j)) + ' = ' + v) + '</div>').join('')).join('') + '</div>';
            }
            if (op === 'pow' || op === 'bpow') {
              if (a.length !== a[0].length) throw new Error('Powers need a square matrix');
              parts = [V.matrix({ m: op === 'pow' ? K.matPower(a, n) : K.boolPower(a, n), label: op === 'pow' ? 'A^' + n : 'A^{[' + n + ']}' })];
            }
            out.append(h('div.mxrow', { style: { fontSize: '1.15rem' }, html: parts.map(p => (p.length < 3 ? '<span class="mxop">' + F.math(p) + '</span>' : p)).join('') }));
            if (detail) out.append(h('div', { html: detail }));
            if (op === 't' && a.length === a[0].length) out.append(h('p', { html: K.isSymmetric(a) ? 'A = Aᵗ, so A is <b>symmetric</b>.' : 'A ≠ Aᵗ, so A is <b>not symmetric</b>.' }));
          } catch (er) { out.append(err(er)); }
        }
        [A, B, nIn].forEach(x => x.inp.addEventListener('input', go)); go();
      }
    },
    {
      id: 'functions', title: 'Functions: f∘g, values, images', blurb: 'Compose two functions symbolically, evaluate (f∘g)(x) step by step, and check one-to-one / onto on a finite set.',
      render(box) {
        const f = field('f(x)', 'x^3 − 3x', { flex: '1 1 12rem' }), g = field('g(x)', 'x + 2', { flex: '1 1 12rem' }), x = field('x =', '1', { flex: '0 1 6rem' });
        const S = field('Finite domain S (optional, for f(S))', '−2, −1, 0, 1, 2, 3', { flex: '1 1 16rem' });
        const out = h('div.tool-out');
        box.append(h('div.row', f.w, g.w, x.w), h('div.row', { style: { marginTop: '.6rem' } }, S.w), examples([
          { label: 'Mid 2025: x³ − 3x, x + 2', f: 'x^3 - 3x', g: 'x + 2', x: '1' },
          { label: 'Mid 2023: 3x² − 1, 5 + 2x', f: '3x^2 - 1', g: '5 + 2x', x: '3' },
          { label: 'x² + 1, x + 2', f: 'x^2 + 1', g: 'x + 2', x: '1' },
          { label: '⌊x²/3⌋ on S', f: 'floor(x^2/3)', g: 'x', x: '2' }
        ], v => { f.inp.value = v.f; g.inp.value = v.g; x.inp.value = v.x; go(); }), out);
        function go() {
          out.innerHTML = '';
          try {
            const fx = f.inp.value, gx = g.inp.value, xv = x.inp.value.trim();
            const fog = K.composePoly(fx, gx), gof = K.composePoly(gx, fx);
            const lines = [];
            if (fog) lines.push('(f ∘ g)(x) = f(g(x)) = ' + fog);
            if (gof) lines.push('(g ∘ f)(x) = g(f(x)) = ' + gof);
            if (xv) {
              const gv = K.evalArith(gx, xv), fv = K.evalArith(fx, xv);
              lines.push('g(' + xv + ') = ' + K.fmtNum(gv) + ',  so (f ∘ g)(' + xv + ') = f(' + K.fmtNum(gv) + ') = ' + K.fmtNum(K.evalArith(fx, gv)));
              lines.push('f(' + xv + ') = ' + K.fmtNum(fv) + ',  so (g ∘ f)(' + xv + ') = g(' + K.fmtNum(fv) + ') = ' + K.fmtNum(K.evalArith(gx, fv)));
            }
            out.append(h('div.check-list', { style: { fontSize: '1.08rem' }, html: lines.map(l => '<div>' + F.math(l) + '</div>').join('') }));
            if (S.inp.value.trim()) {
              const dom = parseList(S.inp.value).map(v => (typeof v === 'number' ? v : NaN)).filter(v => !isNaN(v));
              const pairs = dom.map(v => [v, K.evalArith(fx, v)]);
              const img = K.uniq(pairs.map(p => K.fmtNum(p[1])));
              const inj = img.length === pairs.length;
              out.append(h('div', { html: '<div class="check-list">' + pairs.map(p => '<div>' + F.math('f(' + K.fmtNum(p[0]) + ') = ' + K.fmtNum(p[1])) + '</div>').join('') + '</div>' +
                '<p style="margin-top:.5rem">' + F.math('f(S) = {' + img.join(', ') + '}') + ' · on this S, f is ' + (inj ? '<b>one-to-one</b>' : '<b>not one-to-one</b> (two inputs share an output)') + '.</p>' }));
            }
          } catch (er) { out.append(err(er)); }
        }
        [f, g, x, S].forEach(v => v.inp.addEventListener('input', go)); go();
      }
    }
  ];

  /* symbol buttons under an input */
  const PADS = { logic: ['¬', '∧', '∨', '→', '↔', '⊕', '(', ')', 'p', 'q', 'r'], set: ['∪', '∩', '−', '⊕', '~', '(', ')', 'A', 'B', 'C'] };
  function pad(inp, kind, inp2) {
    let target = inp;
    if (inp2) inp2.addEventListener('focus', () => { target = inp2; });
    inp.addEventListener('focus', () => { target = inp; });
    const p = h('div.sym-pad');
    PADS[kind].forEach(s => p.appendChild(h('button', { type: 'button', text: s, onclick: () => {
      const a = target.selectionStart != null ? target.selectionStart : target.value.length, b = target.selectionEnd != null ? target.selectionEnd : a;
      target.value = target.value.slice(0, a) + s + target.value.slice(b);
      target.focus(); target.setSelectionRange(a + s.length, a + s.length);
      target.dispatchEvent(new Event('input'));
    } })));
    return p;
  }

  P.tools = function (wrap, params) {
    const cur = TOOLS.find(t => t.id === params.tool) || TOOLS[0];
    wrap.appendChild(h('div.page-head', { html: '<div><div class="eyebrow">Tools</div><h1>' + F.esc(cur.title) + '</h1></div><p class="ar">اكتب سؤالك وشوف الحل فورًا — مفيد عشان تراجع إجابتك.</p>' }));
    const tabs = h('div.tool-tabs');
    TOOLS.forEach(t => tabs.appendChild(h('a.chip', { href: '#/tools/' + t.id, 'aria-pressed': t === cur ? 'true' : 'false', text: t.title, style: { textDecoration: 'none' } })));
    wrap.appendChild(tabs);
    const box = h('div.card');
    box.appendChild(h('p.muted', { style: { marginBottom: '.8rem', fontSize: '.92rem' }, text: cur.blurb }));
    wrap.appendChild(box);
    cur.render(box);
  };

  DS.tools = { list: TOOLS };
})(window);
