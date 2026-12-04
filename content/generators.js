/* Question generators — new numbers every time, answers computed by DS.kit.
   make(rng) returns a question object (see src/views/quiz.js). */
(function () {
  const K = DS.kit;
  const P = R => K.fmtPairs(K.sortPairs(R));
  const tf = b => (b ? 'T' : 'F');
  const sortN = S => S.slice().sort((a, b) => a - b);
  const uniqOptions = (correct, distract) => {
    const seen = new Set([correct]); const out = [correct];
    distract.forEach(d => { if (!seen.has(d)) { seen.add(d); out.push(d); } });
    return out;
  };
  const shuffleWithAnswer = (r, opts) => {
    const order = r.shuffle(opts.map((_, i) => i));
    return { options: order.map(i => opts[i]), answer: order.indexOf(0) };
  };
  const randSet = (r, from, to, min, max) => sortN(r.shuffle(K.range(from, to)).slice(0, r.int(min, max)));
  const randRel = (r, A, p) => { const R = []; A.forEach(a => A.forEach(b => { if (r.chance(p)) R.push([a, b]); })); return R; };

  /* ---------- logic ---------- */
  function randFormula(r, vars, depth) {
    if (depth <= 0 || r.chance(0.18)) { const v = r.pick(vars); return r.chance(0.3) ? '¬' + v : v; }
    const op = r.pick(['∧', '∨', '→', '→', '↔', '∨', '∧']);
    const a = randFormula(r, vars, depth - 1), b = randFormula(r, vars, depth - 1);
    const s = '(' + a + ' ' + op + ' ' + b + ')';
    return r.chance(0.15) ? '¬' + s : s;
  }
  DS.add.generator({
    id: 'classify', sec: 'ch1.equiv', title: 'Tautology, contradiction or contingency?',
    make(r) {
      const want = r.pick(['tautology', 'contradiction', 'contingency']);
      const vars = r.chance(0.6) ? ['p', 'q'] : ['p', 'q', 'r'];
      let f = null, c = null;
      for (let t = 0; t < 400; t++) {
        const cand = K.show(randFormula(r, vars, r.int(2, 3)));
        const cc = K.classify(cand);
        if (cc.vars.length < 2) continue;
        f = cand; c = cc;
        if (cc.kind === want) break;
      }
      const opts = ['tautology', 'contradiction', 'contingency'];
      const tbl = K.truthTable(c.vars, K.subformulas(f).slice(-3));
      const w = c.kind === 'contingency' ? ' It is T at ' + c.vars.map(v => v + ' = ' + tf(c.witnessTrue[v])).join(', ') + ' and F at ' + c.vars.map(v => v + ' = ' + tf(c.witnessFalse[v])).join(', ') + '.' : '';
      return { type: 'mcq', q: 'Is $' + f + '$ a tautology, a contradiction, or a contingency?', options: opts, answer: opts.indexOf(c.kind),
        explain: 'The last column has ' + c.trueRows + ' T and ' + c.falseRows + ' F.' + w, explainViz: { tbl } };
    }
  });

  const TRUE_PAIRS = [['¬(X ∧ Y)', '¬X ∨ ¬Y', 'De Morgan'], ['¬(X ∨ Y)', '¬X ∧ ¬Y', 'De Morgan'], ['X → Y', '¬Y → ¬X', 'contrapositive'], ['X → Y', '¬X ∨ Y', 'implication law'],
    ['¬(X → Y)', 'X ∧ ¬Y', 'negated implication'], ['X ∨ (X ∧ Y)', 'X', 'absorption'], ['(X → Y) ∧ (X → Z)', 'X → (Y ∧ Z)', 'distributive + implication'],
    ['X → (Y → Z)', '(X ∧ Y) → Z', 'exportation'], ['X ↔ Y', '(X → Y) ∧ (Y → X)', 'biconditional'], ['(X → Z) ∧ (Y → Z)', '(X ∨ Y) → Z', 'Rosen table 7'],
    ['X ∧ (Y ∨ Z)', '(X ∧ Y) ∨ (X ∧ Z)', 'distributive']];
  const FALSE_PAIRS = [['X → Y', 'Y → X', 'converse'], ['X → Y', '¬X → ¬Y', 'inverse'], ['¬(X ∧ Y)', '¬X ∧ ¬Y', 'wrong De Morgan'], ['X → (Y → Z)', '(X → Y) → Z', '→ is not associative'],
    ['(X → Z) ∨ (Y → Z)', '(X ∨ Y) → Z', ''], ['¬(X → Y)', '¬X → ¬Y', ''], ['X ∨ (Y ∧ Z)', '(X ∨ Y) ∧ Z', 'wrong distribution'], ['X ↔ Y', 'X → Y', '']];
  DS.add.generator({
    id: 'equiv', sec: 'ch1.equiv', title: 'Equivalent or not?',
    make(r) {
      const pool = r.chance(0.5) ? TRUE_PAIRS : FALSE_PAIRS;
      const [a, b, law] = r.pick(pool);
      const vs = r.shuffle(['p', 'q', 'r']);
      const sub = s => s.replace(/[XYZ]/g, m => vs['XYZ'.indexOf(m)]);
      const L = sub(a), Rr = sub(b);
      const res = K.equivalent(L, Rr);
      const tbl = K.truthTable(res.vars, [L, Rr], { key: [res.vars.length, res.vars.length + 1] });
      return { type: 'tf', q: '$' + K.show(L) + ' ≡ ' + K.show(Rr) + '$', answer: res.equivalent,
        explain: res.equivalent ? 'Equivalent' + (law ? ' — ' + law + '.' : '.') : 'Not equivalent' + (law ? ' (' + law + ')' : '') + ': at ' + res.vars.map(v => v + ' = ' + tf(res.counter[v])).join(', ') + ' the left side is ' + tf(res.left) + ' and the right side is ' + tf(res.right) + '.',
        explainViz: { tbl } };
    }
  });

  const SENT = [['it rains', 'the grass is wet', 'it does not rain', 'the grass is not wet'], ['you study', 'you pass', 'you do not study', 'you do not pass'],
    ['n is even', 'n² is even', 'n is odd', 'n² is odd'], ['it is sunny', 'we go to the beach', 'it is not sunny', 'we do not go to the beach'], ['the light is red', 'the cars stop', 'the light is not red', 'the cars do not stop']];
  DS.add.generator({
    id: 'cci', sec: 'ch1.prop', title: 'Converse, inverse or contrapositive?',
    make(r) {
      const [p, q, np, nq] = r.pick(SENT);
      const kinds = { converse: 'If ' + q + ', then ' + p + '.', inverse: 'If ' + np + ', then ' + nq + '.', contrapositive: 'If ' + nq + ', then ' + np + '.' };
      const ask = r.pick(Object.keys(kinds));
      const opts = uniqOptions(kinds[ask], Object.keys(kinds).filter(k => k !== ask).map(k => kinds[k]).concat(['If ' + p + ', then ' + nq + '.']));
      const sh = shuffleWithAnswer(r, opts);
      return { type: 'mcq', q: 'What is the **' + ask + '** of “If ' + p + ', then ' + q + '.”?', options: sh.options, answer: sh.answer,
        explain: 'Converse $q → p$, inverse $¬p → ¬q$, contrapositive $¬q → ¬p$.' };
    }
  });

  const RULES = [['Modus ponens', ['X', 'X → Y'], 'Y'], ['Modus tollens', ['¬Y', 'X → Y'], '¬X'], ['Hypothetical syllogism', ['X → Y', 'Y → Z'], 'X → Z'], ['Disjunctive syllogism', ['X ∨ Y', '¬X'], 'Y'],
    ['Addition', ['X'], 'X ∨ Y'], ['Simplification', ['X ∧ Y'], 'X'], ['Conjunction', ['X', 'Y'], 'X ∧ Y'], ['Resolution', ['X ∨ Y', '¬X ∨ Z'], 'Y ∨ Z']];
  DS.add.generator({
    id: 'rule', sec: 'ch1.infer', title: 'Name the rule of inference',
    make(r) {
      const [name, prem, concl] = r.pick(RULES);
      const vs = r.shuffle(['p', 'q', 'r', 's']);
      const sub = s => s.replace(/[XYZ]/g, m => vs['XYZ'.indexOf(m)]);
      const opts = uniqOptions(name, r.shuffle(RULES.map(x => x[0]).filter(n => n !== name)).slice(0, 3));
      const sh = shuffleWithAnswer(r, opts);
      return { type: 'mcq', q: 'Which rule is this?   $' + prem.map(sub).join(',   ') + '   ∴   ' + sub(concl) + '$', options: sh.options, answer: sh.answer,
        explain: name + ': $' + prem.join(', ') + ' ∴ ' + concl + '$.' };
    }
  });

  DS.add.generator({
    id: 'pred-eval', sec: 'ch1.pred', title: 'Truth value of a quantified statement',
    make(r) {
      const dom = randSet(r, -4, 6, 3, 5);
      const preds = [['x > ' + r.int(-2, 3), x => x > 0], ['x is even', x => x % 2 === 0], ['x^2 > ' + r.int(1, 10), null], ['x < ' + r.int(-1, 4), null]];
      const [txt] = r.pick(preds);
      const f = x => (txt.indexOf('even') >= 0 ? x % 2 === 0 : txt.indexOf('x^2') === 0 ? x * x > +txt.split('> ')[1] : txt.indexOf('>') > 0 ? x > +txt.split('> ')[1] : x < +txt.split('< ')[1]);
      const q = r.pick(['∀', '∃']);
      const val = q === '∀' ? dom.every(f) : dom.some(f);
      const yes = dom.filter(f), no = dom.filter(x => !f(x));
      return { type: 'tf', q: 'Domain $' + K.fmtSet(dom) + '$, $P(x)$: “$' + txt + '$”. Is $' + q + 'x P(x)$ true?', answer: val,
        explain: q === '∀' ? (val ? 'Every element satisfies $P$.' : 'Counterexample: $x = ' + K.fmtEl(no[0]) + '$.') : (val ? 'Witness: $x = ' + K.fmtEl(yes[0]) + '$.' : 'No element satisfies $P$.') };
    }
  });

  /* ---------- sets ---------- */
  DS.add.generator({
    id: 'setops', sec: 'ch2.setops', title: 'Compute a set operation',
    make(r) {
      const A = randSet(r, 0, 9, 3, 5), B = randSet(r, 0, 9, 3, 5);
      const ops = ['A ∪ B', 'A ∩ B', 'A − B', 'B − A', 'A ⊕ B'];
      const e = r.pick(ops);
      const res = sortN(K.setExpr(e, { A, B }));
      return { type: 'input', norm: 'set', pad: 'set', q: '$A = ' + K.fmtSet(A) + '$,  $B = ' + K.fmtSet(B) + '$.  Find $' + e + '$.', answer: K.fmtSet(res).replace('∅', '{}'), answerShow: K.fmtSet(res),
        hint: 'Write {} or ∅ for the empty set.', explain: '$' + e + ' = ' + K.fmtSet(res) + '$', explainViz: { venn: { sets: ['A', 'B'], expr: e, items: { A, B } } } };
    }
  });
  DS.add.generator({
    id: 'power', sec: 'ch2.sets', title: 'Power sets and Cartesian products',
    make(r) {
      const kind = r.pick(['power', 'cart', 'member']);
      if (kind === 'power') { const n = r.int(2, 6); return { type: 'input', norm: 'num', q: '$|S| = ' + n + '$. How many elements does $P(S)$ have?', answer: String(Math.pow(2, n)), explain: '$|P(S)| = 2^' + n + ' = ' + Math.pow(2, n) + '$.' }; }
      if (kind === 'cart') { const a = r.int(2, 5), b = r.int(2, 5), c = r.int(1, 3); return { type: 'input', norm: 'num', q: '$|A| = ' + a + '$, $|B| = ' + b + '$, $|C| = ' + c + '$. Find $|A × B × C|$.', answer: String(a * b * c), explain: '$' + a + ' · ' + b + ' · ' + c + ' = ' + a * b * c + '$.' }; }
      const S = randSet(r, 1, 6, 2, 3);
      const cand = r.pick([[], S.slice(0, 1), S, [S[0], 9], [S]]);
      const isElem = cand.length !== 1 || !Array.isArray(cand[0]) ? K.subset(cand, S) : false;
      const shown = cand.length === 1 && Array.isArray(cand[0]) ? '{' + K.fmtSet(S) + '}' : K.fmtSet(cand, { braces: false });
      return { type: 'tf', q: 'Is $' + shown + ' ∈ P(' + K.fmtSet(S) + ')$?', answer: isElem, explain: 'Elements of $P(S)$ are exactly the **subsets** of $S$. ' + (isElem ? 'This one is a subset.' : 'This one is not a subset of $S$.') };
    }
  });

  /* ---------- functions ---------- */
  const lin = r => { const a = r.pick([-3, -2, 2, 3, 4, 1]), b = r.int(-5, 6); return (a === 1 ? '' : a === -1 ? '−' : String(a).replace('-', '−')) + 'x' + (b ? (b > 0 ? ' + ' + b : ' − ' + -b) : ''); };
  const quad = r => { const a = r.pick([1, 2, 3]), c = r.int(-4, 5); return (a === 1 ? '' : a) + 'x^2' + (c ? (c > 0 ? ' + ' + c : ' − ' + -c) : ''); };
  DS.add.generator({
    id: 'compose', sec: 'ch2.func', title: 'Evaluate (f∘g)(a)',
    make(r) {
      const f = r.chance(0.5) ? quad(r) : lin(r), g = lin(r);
      const x = r.int(-2, 3);
      const which = r.pick(['fg', 'gf']);
      const inner = which === 'fg' ? g : f, outer = which === 'fg' ? f : g;
      const iv = K.evalArith(inner, x), ov = K.evalArith(outer, iv);
      const name = which === 'fg' ? '(f ∘ g)' : '(g ∘ f)';
      return { type: 'input', norm: 'num', pad: 'num', q: '$f(x) = ' + f + '$,  $g(x) = ' + g + '$.  Find $' + name + '(' + K.fmtNum(x) + ')$.', answer: K.fmtNum(ov).replace('−', '-'), answerShow: K.fmtNum(ov),
        explain: '$' + (which === 'fg' ? 'g' : 'f') + '(' + K.fmtNum(x) + ') = ' + K.fmtNum(iv) + '$, then $' + (which === 'fg' ? 'f' : 'g') + '(' + K.fmtNum(iv) + ') = ' + K.fmtNum(ov) + '$. Inside first!' };
    }
  });
  DS.add.generator({
    id: 'inverse', sec: 'ch2.func', title: 'Find the inverse of ax + b',
    make(r) {
      const a = r.pick([2, 3, 4, 5, -2, -3]), b = r.pick([1, 2, 3, 4, 5, 7, -1, -3]);
      const A = String(a).replace('-', '−'), Bs = b > 0 ? ' + ' + b : ' − ' + -b, Bm = b > 0 ? ' − ' + b : ' + ' + -b, Bp = b > 0 ? ' + ' + b : ' − ' + -b;
      const correct = '(x' + Bm + ')/' + A;
      const opts = uniqOptions(correct, ['(x' + Bp + ')/' + A, A + 'x' + Bm, '1/(' + A + 'x' + Bs + ')']);
      const sh = shuffleWithAnswer(r, opts.map(o => '$f^{−1}(x) = ' + o + '$'));
      return { type: 'mcq', q: 'Find the inverse of $f(x) = ' + A + 'x' + Bs + '$.', options: sh.options, answer: sh.answer,
        explain: '$y = ' + A + 'x' + Bs + '$ ⇒ $x = (y' + Bm + ')/' + A + '$.' };
    }
  });

  /* ---------- sequences & sums ---------- */
  DS.add.generator({
    id: 'seq', sec: 'ch2.seq', title: 'Next term of a progression',
    make(r) {
      if (r.chance(0.5)) {
        const a = r.int(-5, 9), d = r.pick([-4, -3, -2, 2, 3, 4, 5, 7]);
        const t = K.range(0, 4).map(n => a + n * d);
        return { type: 'input', norm: 'num', q: 'Next term: $' + t.map(K.fmtNum).join(', ') + ', …$', answer: String(a + 5 * d), explain: 'Arithmetic, $d = ' + K.fmtNum(d) + '$: $a_n = ' + K.fmtNum(a) + ' + ' + K.fmtNum(d) + 'n$.' };
      }
      const a = r.pick([1, 2, 3, -1, 5]), q = r.pick([2, 3, -2, -3]);
      const t = K.range(0, 3).map(n => a * Math.pow(q, n));
      return { type: 'input', norm: 'num', q: 'Next term: $' + t.map(K.fmtNum).join(', ') + ', …$', answer: String(a * Math.pow(q, 4)), explain: 'Geometric, $r = ' + K.fmtNum(q) + '$: $a_n = ' + K.fmtNum(a) + ' · (' + K.fmtNum(q) + ')^n$.' };
    }
  });
  DS.add.generator({
    id: 'sum', sec: 'ch2.seq', title: 'Evaluate a summation',
    make(r) {
      const m = r.int(0, 2), n = m + r.int(2, 4), a = r.int(1, 4), b = r.int(-3, 3);
      const terms = K.range(m, n).map(k => a * k + b);
      const term = (a === 1 ? '' : a) + 'k' + (b ? (b > 0 ? ' + ' + b : ' − ' + -b) : '');
      return { type: 'input', norm: 'num', q: 'Evaluate $∑_{k=' + m + '}^{' + n + '} (' + term + ')$.', answer: String(terms.reduce((x, y) => x + y, 0)),
        explain: '$' + terms.map(K.fmtNum).join(' + ') + ' = ' + terms.reduce((x, y) => x + y, 0) + '$.' };
    }
  });

  /* ---------- matrices ---------- */
  const randM = (r, m, n, lo, hi) => Array.from({ length: m }, () => Array.from({ length: n }, () => r.int(lo, hi)));
  DS.add.generator({
    id: 'matmul', sec: 'ch2.mat', title: 'One entry of a matrix product',
    make(r) {
      const A = randM(r, 2, r.int(2, 3), -2, 4), B = randM(r, A[0].length, 2, -2, 4);
      const i = r.int(0, 1), j = r.int(0, 1), C = K.mul(A, B);
      return { type: 'input', norm: 'num', q: 'Find the entry $c_{' + (i + 1) + (j + 1) + '}$ of $AB$.', viz: { mx: [{ m: A, label: 'A', eq: false }, '·', { m: B, label: 'B', eq: false }] },
        answer: String(C[i][j]), explain: 'Row ' + (i + 1) + ' of $A$ times column ' + (j + 1) + ' of $B$: $' + K.mulTerms(A, B, i, j) + ' = ' + K.fmtNum(C[i][j]) + '$.',
        explainViz: { mx: [{ m: A, hl: [[i, null]] }, '·', { m: B, hl: [[null, j]] }, '=', { m: C, hl: [[i, j]] }] } };
    }
  });
  DS.add.generator({
    id: 'boolprod', sec: 'ch2.mat', title: 'Boolean product, join or meet',
    make(r) {
      const n = r.int(2, 3);
      let A, B, tries = 0;
      do { A = randM(r, n, n, 0, 1); B = randM(r, n, n, 0, 1); tries++; } while (tries < 30 && (K.sameMatrix(K.boolProd(A, B), K.meet(A, B)) || K.sameMatrix(K.boolProd(A, B), K.join(A, B))));
      const op = r.pick(['⊙', '⊙', '∨', '∧']);
      const res = op === '⊙' ? K.boolProd(A, B) : op === '∨' ? K.join(A, B) : K.meet(A, B);
      const cands = [K.boolProd(A, B), K.join(A, B), K.meet(A, B), K.boolProd(B, A)];
      const key = M => JSON.stringify(M);
      const opts = uniqOptions(key(res), cands.map(key));
      const sh = shuffleWithAnswer(r, opts);
      return { type: 'mcq', q: 'Find $A ' + op + ' B$.', viz: { mx: [{ m: A, label: 'A', eq: false }, '   ', { m: B, label: 'B', eq: false }] },
        options: sh.options.map(s => 'MX' + s), answer: sh.answer, matrixOptions: true,
        explain: op === '⊙' ? 'Boolean product: row × column, with ∧ for × and ∨ for +.' : op === '∨' ? 'Join: entry by entry, 1 if either is 1.' : 'Meet: entry by entry, 1 only if both are 1.' };
    }
  });

  /* ---------- relations ---------- */
  DS.add.generator({
    id: 'relprop', sec: 'ch3.rel', title: 'Does R have this property?',
    make(r) {
      const A = r.chance(0.5) ? [1, 2, 3] : [1, 2, 3, 4];
      const R = randRel(r, A, r.pick([0.3, 0.4, 0.5]));
      if (r.chance(0.3)) A.forEach(a => { if (!K.inRel(R, a, a)) R.push([a, a]); });
      const prop = r.pick(['reflexive', 'symmetric', 'antisymmetric', 'transitive', 'irreflexive']);
      const pr = K.props(A, R);
      const line = DS.relLines(A, R, [prop])[0];
      return { type: 'tf', q: 'On $A = ' + K.fmtSet(A) + '$, is $R = ' + P(R) + '$ **' + prop + '**?', viz: { graph: { nodes: A, edges: R } },
        answer: pr[prop].ok, explain: '$' + line.replace(/^[✓✗] /, '') + '$' };
    }
  });
  DS.add.generator({
    id: 'relcompose', sec: 'ch3.comb', title: 'Compute S ∘ R',
    make(r) {
      const A = [1, 2, 3];
      let R, S, C;
      do { R = randRel(r, A, 0.35); S = randRel(r, A, 0.35); C = K.compose(R, S); } while (!C.length || R.length < 2 || S.length < 2);
      const why = K.composeWhy(R, S).why.map(([a, b, c]) => '(' + a + ',' + b + ')∈R, (' + b + ',' + c + ')∈S');
      return { type: 'input', norm: 'set', pad: 'set', q: '$R = ' + P(R) + '$,  $S = ' + P(S) + '$ on ${1, 2, 3}$.' + ' Find $S ∘ R$.', answer: P(C), hint: 'Write pairs like (1,2), (2,3) — order does not matter.',
        explain: 'Chains: $' + why.join(';  ') + '$.' };
    }
  });
  DS.add.generator({
    id: 'relmatrix', sec: 'ch3.rep', title: 'Read pairs from a zero–one matrix',
    make(r) {
      const A = [1, 2, 3];
      let R; do { R = randRel(r, A, 0.45); } while (R.length < 2);
      const M = K.matrixOf(A, A, R);
      return { type: 'input', norm: 'set', pad: 'set', q: 'List the ordered pairs of the relation on ${1, 2, 3}$ with this matrix (rows and columns in increasing order).', viz: { mx: [{ m: M, label: 'M_R', rows: A, cols: A }] },
        answer: P(R), hint: 'Write pairs like (1,2), (2,3).', explain: 'Each 1 in row $i$, column $j$ gives the pair $(i, j)$: $' + P(R) + '$.' };
    }
  });
  DS.add.generator({
    id: 'closure', sec: 'ch3.clos', title: 'Find a closure',
    make(r) {
      const A = [1, 2, 3];
      const kind = r.pick(['reflexive', 'symmetric', 'transitive']);
      let R, C; do {
        R = randRel(r, A, 0.3);
        C = kind === 'reflexive' ? K.reflexiveClosure(A, R) : kind === 'symmetric' ? K.symmetricClosure(R) : K.transitiveClosure(A, R);
      } while (R.length < 2 || C.length === R.length);
      const added = K.relDiff(C, R);
      return { type: 'input', norm: 'set', pad: 'set', q: 'Find the **' + kind + ' closure** of $R = ' + P(R) + '$ on ${1, 2, 3}$.', viz: { graph: { nodes: A, edges: R } },
        answer: P(C), hint: 'Write all pairs of the closure, e.g. (1,1), (1,2).', explain: 'Add $' + P(added) + '$.', explainViz: { graph: { nodes: A, edges: R, add: added } } };
    }
  });
})();
