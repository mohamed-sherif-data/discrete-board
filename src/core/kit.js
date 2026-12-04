/* ============================================================
   DS.kit — the math library.
   Everything the platform shows as an "answer" is computed here,
   never typed by hand: truth tables, set operations, relation
   properties, closures, compositions, Boolean matrix products,
   polynomial composition.  Pure functions, no DOM.
   ============================================================ */
(function (root) {
  'use strict';
  const DS = root.DS = root.DS || {};
  const K = DS.kit = {};

  /* ---------------------------------------------------------- *
   *  1. Expression parser (propositional logic + set algebra)
   * ---------------------------------------------------------- *
   *  Logic   : ¬ ~ !   ∧ & ^   ∨ | v   ⊕   → ->   ↔ <-> ⇔   T F 1 0
   *  Sets    : ∪ U+   ∩   − - \   ⊕ Δ   complement: ~A  A'  ~(…)  Aᶜ
   *  Precedence (high→low):  not · and · or/xor/diff · → · ↔
   *  → is right-associative, the rest left-associative.
   */
  const LOGIC_OPS = {
    '¬': 'not', '~': 'not', '!': 'not',
    '∧': 'and', '&': 'and', '^': 'and',
    '∨': 'or', '|': 'or',
    '⊕': 'xor',
    '→': 'imp', '⇒': 'imp',
    '↔': 'iff', '⇔': 'iff', '≡': 'iff'
  };
  const SET_OPS = {
    '~': 'not', '¬': 'not',
    '∩': 'and', '&': 'and',
    '∪': 'or', '+': 'or', '|': 'or',
    '−': 'diff', '-': 'diff', '\\': 'diff',
    '⊕': 'xor', 'Δ': 'xor'
  };

  function tokenize(src, mode) {
    const ops = mode === 'set' ? SET_OPS : LOGIC_OPS;
    const out = [];
    let i = 0;
    const s = String(src);
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      if (mode !== 'set') {
        if (s.startsWith('<->', i)) { out.push({ t: 'op', v: 'iff' }); i += 3; continue; }
        if (s.startsWith('->', i)) { out.push({ t: 'op', v: 'imp' }); i += 2; continue; }
      }
      if (c === '(' || c === '[' || c === '{') { out.push({ t: '(' }); i++; continue; }
      if (c === ')' || c === ']' || c === '}') { out.push({ t: ')' }); i++; continue; }
      if (c === "'" || c === 'ᶜ' || c === '̅') { out.push({ t: 'post' }); i++; continue; }
      if (ops[c]) { out.push({ t: 'op', v: ops[c] }); i++; continue; }
      const m = /^[A-Za-z][A-Za-z0-9_]*/.exec(s.slice(i));
      if (m) {
        const w = m[0];
        if (mode !== 'set' && (w === 'T' || w === 'F')) out.push({ t: 'const', v: w === 'T' });
        else if (mode !== 'set' && w === 'v') out.push({ t: 'op', v: 'or' });
        else if (mode === 'set' && w === 'U' && false) out.push({ t: 'op', v: 'or' });
        else out.push({ t: 'var', v: w });
        i += w.length; continue;
      }
      if (mode !== 'set' && (c === '1' || c === '0')) { out.push({ t: 'const', v: c === '1' }); i++; continue; }
      if (mode === 'set' && c === '∅') { out.push({ t: 'const', v: false }); i++; continue; }
      throw new Error('Unexpected symbol “' + c + '”');
    }
    return out;
  }

  function parse(src, mode) {
    const toks = tokenize(src, mode);
    let k = 0;
    const peek = () => toks[k];
    const isOp = (v) => toks[k] && toks[k].t === 'op' && toks[k].v === v;

    function primary() {
      const t = toks[k];
      if (!t) throw new Error('Expression ends too early');
      let node;
      if (t.t === 'op' && t.v === 'not') { k++; node = { op: 'not', a: primary() }; }
      else if (t.t === '(') {
        k++; node = iff();
        if (!toks[k] || toks[k].t !== ')') throw new Error('Missing “)”');
        k++;
      }
      else if (t.t === 'var') { k++; node = { op: 'var', name: t.v }; }
      else if (t.t === 'const') { k++; node = { op: 'const', v: t.v }; }
      else throw new Error('Unexpected “' + (t.v || t.t) + '”');
      while (toks[k] && toks[k].t === 'post') { k++; node = { op: 'not', a: node }; }
      return node;
    }
    function and() {
      let a = primary();
      while (isOp('and')) { k++; a = { op: 'and', a, b: primary() }; }
      return a;
    }
    function or() {
      let a = and();
      while (isOp('or') || isOp('xor') || isOp('diff')) { const op = toks[k].v; k++; a = { op, a, b: and() }; }
      return a;
    }
    function imp() {
      const a = or();
      if (isOp('imp')) { k++; return { op: 'imp', a, b: imp() }; }
      return a;
    }
    function iff() {
      let a = imp();
      while (isOp('iff')) { k++; a = { op: 'iff', a, b: imp() }; }
      return a;
    }
    const ast = iff();
    if (k < toks.length) throw new Error('Unexpected “' + (peek().v || peek().t) + '”');
    return ast;
  }

  function evaluate(ast, env) {
    switch (ast.op) {
      case 'var':
        if (!(ast.name in env)) throw new Error('Unknown variable ' + ast.name);
        return !!env[ast.name];
      case 'const': return ast.v;
      case 'not': return !evaluate(ast.a, env);
      case 'and': return evaluate(ast.a, env) && evaluate(ast.b, env);
      case 'or': return evaluate(ast.a, env) || evaluate(ast.b, env);
      case 'xor': return evaluate(ast.a, env) !== evaluate(ast.b, env);
      case 'diff': return evaluate(ast.a, env) && !evaluate(ast.b, env);
      case 'imp': return !evaluate(ast.a, env) || evaluate(ast.b, env);
      case 'iff': return evaluate(ast.a, env) === evaluate(ast.b, env);
    }
    throw new Error('Bad node');
  }

  function varsOf(ast, acc) {
    acc = acc || [];
    if (ast.op === 'var') { if (acc.indexOf(ast.name) < 0) acc.push(ast.name); }
    else { if (ast.a) varsOf(ast.a, acc); if (ast.b) varsOf(ast.b, acc); }
    return acc;
  }
  const sortVars = vs => vs.slice().sort((x, y) => x.localeCompare(y));

  /* pretty printer with minimal parentheses */
  const PREC = { iff: 1, imp: 2, or: 3, xor: 3, diff: 3, and: 4, not: 5, var: 6, const: 6 };
  const SYM = {
    logic: { and: '∧', or: '∨', xor: '⊕', imp: '→', iff: '↔', diff: '−' },
    set: { and: '∩', or: '∪', xor: '⊕', diff: '−', imp: '→', iff: '↔' }
  };
  /* Textbook style: a binary child of a different binary operator is
     always parenthesised — (p ∧ q) ∨ r, never p ∧ q ∨ r. */
  const ASSOC = { and: 1, or: 1, xor: 1, iff: 1 };
  function show(ast, mode, parentOp, side) {
    mode = mode || 'logic';
    const sym = SYM[mode === 'set' ? 'set' : 'logic'];
    if (ast.op === 'var') return ast.name;
    if (ast.op === 'const') return mode === 'set' ? (ast.v ? 'U' : '∅') : (ast.v ? 'T' : 'F');
    if (ast.op === 'not') {
      if (mode === 'set') {
        const inner = show(ast.a, mode, null);
        return ast.a.op === 'var' ? '~' + inner : '~{' + inner + '}';
      }
      return '¬' + show(ast.a, mode, 'not');
    }
    const s = show(ast.a, mode, ast.op, 'l') + ' ' + sym[ast.op] + ' ' + show(ast.b, mode, ast.op, 'r');
    let need = false;
    if (parentOp === 'not') need = true;
    else if (parentOp && parentOp !== ast.op) need = true;
    else if (parentOp === ast.op && !ASSOC[ast.op]) need = (ast.op === 'imp' ? side === 'l' : side === 'r');
    return need ? '(' + s + ')' : s;
  }

  K.parse = (src, mode) => parse(src, mode);
  K.show = (astOrSrc, mode) => show(typeof astOrSrc === 'string' ? parse(astOrSrc, mode) : astOrSrc, mode);
  K.vars = (src, mode) => sortVars(varsOf(typeof src === 'string' ? parse(src, mode) : src));
  K.evalAt = (src, env, mode) => evaluate(typeof src === 'string' ? parse(src, mode) : src, env);

  /* all distinct compound sub-formulas, innermost first */
  K.subformulas = function (src, mode) {
    const ast = typeof src === 'string' ? parse(src, mode) : src;
    const out = [];
    (function walk(n) {
      if (n.a) walk(n.a);
      if (n.b) walk(n.b);
      if (n.op !== 'var' && n.op !== 'const') {
        const s = show(n, mode);
        if (out.indexOf(s) < 0) out.push(s);
      }
    })(ast);
    return out;
  };

  /* assignments in textbook order: first row all T (1) */
  function assignments(vars) {
    const n = vars.length, rows = [];
    for (let m = 0; m < (1 << n); m++) {
      const env = {};
      vars.forEach((v, i) => { env[v] = !((m >> (n - 1 - i)) & 1); });
      rows.push(env);
    }
    return rows;
  }
  K.assignments = assignments;

  /* truth table: { head, rows (strings), env[], raw (booleans), vars, cols } */
  K.truthTable = function (vars, cols, opts) {
    opts = opts || {};
    const mode = opts.mode || 'logic';
    const T = opts.bits || mode === 'set' ? '1' : 'T';
    const F = opts.bits || mode === 'set' ? '0' : 'F';
    const asts = cols.map(c => parse(c, mode));
    if (!vars) vars = sortVars(asts.reduce((acc, a) => varsOf(a, acc), []));
    const envs = assignments(vars);
    const raw = envs.map(env => vars.map(v => env[v]).concat(asts.map(a => evaluate(a, env))));
    return {
      kind: 'truth', mode, vars, cols,
      head: vars.concat(cols.map(c => show(parse(c, mode), mode))),
      raw, envs,
      rows: raw.map(r => r.map(b => (b ? T : F))),
      key: opts.key != null ? opts.key : [vars.length + cols.length - 1]
    };
  };

  K.classify = function (src, mode) {
    const ast = parse(src, mode);
    const vars = sortVars(varsOf(ast));
    let t = 0, f = 0, firstT = null, firstF = null;
    assignments(vars).forEach(env => {
      if (evaluate(ast, env)) { t++; if (!firstT) firstT = env; } else { f++; if (!firstF) firstF = env; }
    });
    return {
      kind: f === 0 ? 'tautology' : t === 0 ? 'contradiction' : 'contingency',
      satisfiable: t > 0, trueRows: t, falseRows: f, vars, witnessTrue: firstT, witnessFalse: firstF
    };
  };

  K.equivalent = function (a, b, mode) {
    const A = parse(a, mode), B = parse(b, mode);
    const vars = sortVars(varsOf(B, varsOf(A)));
    for (const env of assignments(vars)) {
      const x = evaluate(A, env), y = evaluate(B, env);
      if (x !== y) return { equivalent: false, vars, counter: env, left: x, right: y };
    }
    return { equivalent: true, vars };
  };

  /* ---------------------------------------------------------- *
   *  2. Concrete sets
   * ---------------------------------------------------------- */
  const key = x => (Array.isArray(x) ? 'L' + JSON.stringify(x.map(key)) : typeof x + ':' + String(x));
  K.key = key;
  K.uniq = arr => { const seen = new Set(), out = []; arr.forEach(x => { const k = key(x); if (!seen.has(k)) { seen.add(k); out.push(x); } }); return out; };
  K.has = (arr, x) => arr.some(y => key(y) === key(x));
  K.union = (A, B) => K.uniq(A.concat(B));
  K.inter = (A, B) => A.filter(x => K.has(B, x));
  K.diff = (A, B) => A.filter(x => !K.has(B, x));
  K.sym = (A, B) => K.union(K.diff(A, B), K.diff(B, A));
  K.subset = (A, B) => A.every(x => K.has(B, x));
  K.sameSet = (A, B) => K.subset(A, B) && K.subset(B, A);

  K.powerSet = function (S) {
    const out = [];
    const n = S.length;
    for (let size = 0; size <= n; size++) {
      (function pick(start, cur) {
        if (cur.length === size) { out.push(cur.slice()); return; }
        for (let i = start; i < n; i++) { cur.push(S[i]); pick(i + 1, cur); cur.pop(); }
      })(0, []);
    }
    return out;
  };
  K.cartesian = function () {
    const sets = Array.prototype.slice.call(arguments);
    return sets.reduce((acc, S) => {
      const out = [];
      acc.forEach(t => S.forEach(x => out.push(t.concat([x]))));
      return out;
    }, [[]]);
  };

  /* evaluate a set expression over named concrete sets: K.setExpr('A ∩ (B ∪ C)', {A,B,C}, U) */
  K.setExpr = function (src, sets, U) {
    const ast = parse(src, 'set');
    const names = varsOf(ast);
    const universe = U || K.uniq([].concat.apply([], names.map(n => sets[n] || [])));
    return universe.filter(x => {
      const env = {};
      names.forEach(n => { env[n] = K.has(sets[n] || [], x); });
      return evaluate(ast, env);
    });
  };

  /* Venn regions: code string like '101' = in A, not in B, in C */
  K.vennRegions = function (src, names) {
    const ast = parse(src, 'set');
    names = names || sortVars(varsOf(ast));
    const out = {};
    assignments(names).forEach(env => {
      const code = names.map(n => (env[n] ? '1' : '0')).join('');
      out[code] = evaluate(ast, env);
    });
    return out;
  };

  /* ---------------------------------------------------------- *
   *  3. Formatting values as math strings (read by DS.fmt)
   * ---------------------------------------------------------- */
  const num = x => (typeof x === 'number' && x < 0 ? '−' + Math.abs(x) : String(x));
  K.fmtEl = function fmtEl(x) {
    if (Array.isArray(x)) return x.length ? '{' + x.map(fmtEl).join(', ') + '}' : '∅';
    if (x && typeof x === 'object' && x.tuple) return '(' + x.tuple.map(fmtEl).join(', ') + ')';
    if (x instanceof Frac) return x.toString();
    return num(x);
  };
  K.fmtSet = (S, opts) => {
    opts = opts || {};
    if (!S.length) return opts.braces ? '{ }' : '∅';
    return '{' + S.map(K.fmtEl).join(', ') + '}';
  };
  K.fmtTuple = t => '(' + t.map(K.fmtEl).join(', ') + ')';
  K.fmtPairs = R => (R.length ? '{' + R.map(K.fmtTuple).join(', ') + '}' : '∅');

  /* ---------------------------------------------------------- *
   *  4. Relations  (R = array of [a, b])
   * ---------------------------------------------------------- */
  const pk = (a, b) => key(a) + '|' + key(b);
  const indexer = A => { const m = new Map(); A.forEach((x, i) => m.set(key(x), i)); return x => (m.has(key(x)) ? m.get(key(x)) : 1e9); };

  K.sortPairs = function (R, A, B) {
    const ia = A ? indexer(A) : null, ib = B ? indexer(B || A) : (A ? indexer(A) : null);
    const cmp = (x, y, idx) => {
      if (idx) return idx(x) - idx(y);
      if (typeof x === 'number' && typeof y === 'number') return x - y;
      return String(x).localeCompare(String(y));
    };
    return R.slice().sort((p, q) => cmp(p[0], q[0], ia) || cmp(p[1], q[1], ib));
  };
  K.rel = function (A, B, pred) {
    if (typeof B === 'function') { pred = B; B = A; }
    const R = [];
    A.forEach(a => B.forEach(b => { if (pred(a, b)) R.push([a, b]); }));
    return R;
  };
  K.inRel = (R, a, b) => R.some(p => pk(p[0], p[1]) === pk(a, b));
  K.relUnion = (R, S) => K.uniq(R.concat(S));
  K.relInter = (R, S) => R.filter(p => K.inRel(S, p[0], p[1]));
  K.relDiff = (R, S) => R.filter(p => !K.inRel(S, p[0], p[1]));
  K.relSym = (R, S) => K.relUnion(K.relDiff(R, S), K.relDiff(S, R));
  K.inverse = R => R.map(p => [p[1], p[0]]);

  /* S ∘ R : first R then S.  Also returns the witnesses (a,b,c). */
  K.composeWhy = function (R, S) {
    const out = [], why = [];
    R.forEach(([a, b]) => S.forEach(([b2, c]) => {
      if (key(b) === key(b2)) {
        why.push([a, b, c]);
        if (!K.inRel(out, a, c)) out.push([a, c]);
      }
    }));
    return { pairs: out, why };
  };
  K.compose = (R, S) => K.composeWhy(R, S).pairs;
  K.power = function (R, n) { let P = R; for (let i = 1; i < n; i++) P = K.compose(P, R); return P; };

  K.props = function (A, R) {
    const r = {};
    const missingDiag = A.filter(a => !K.inRel(R, a, a));
    const presentDiag = A.filter(a => K.inRel(R, a, a));
    r.reflexive = { ok: missingDiag.length === 0, missing: missingDiag.map(a => [a, a]) };
    r.irreflexive = { ok: presentDiag.length === 0, present: presentDiag.map(a => [a, a]) };
    const asym = R.filter(([a, b]) => !K.inRel(R, b, a));
    r.symmetric = { ok: asym.length === 0, witness: asym[0] || null, missing: asym.map(([a, b]) => [b, a]) };
    const both = R.filter(([a, b]) => key(a) !== key(b) && K.inRel(R, b, a));
    r.antisymmetric = { ok: both.length === 0, witness: both[0] || null };
    const fails = [];
    const checks = [];
    R.forEach(([a, b]) => R.forEach(([b2, c]) => {
      if (key(b) === key(b2)) {
        const ok = K.inRel(R, a, c);
        checks.push({ ab: [a, b], bc: [b2, c], ac: [a, c], ok });
        if (!ok) fails.push({ ab: [a, b], bc: [b2, c], ac: [a, c] });
      }
    }));
    r.transitive = { ok: fails.length === 0, witness: fails[0] || null, fails, checks };
    r.equivalence = r.reflexive.ok && r.symmetric.ok && r.transitive.ok;
    r.partialOrder = r.reflexive.ok && r.antisymmetric.ok && r.transitive.ok;
    return r;
  };

  K.reflexiveClosure = (A, R) => K.relUnion(R, A.map(a => [a, a]));
  K.symmetricClosure = R => K.relUnion(R, K.inverse(R));
  K.transitiveClosure = function (A, R) {
    const M = K.matrixOf(A, A, R);
    return K.fromMatrix(A, A, K.warshall(M));
  };
  /* steps of transitive closure by matrices: M, M^[2] … M^[n], join */
  K.closureByPowers = function (M) {
    const n = M.length, powers = [M];
    for (let i = 2; i <= n; i++) powers.push(K.boolProd(powers[powers.length - 1], M));
    const star = powers.reduce((acc, P) => K.join(acc, P));
    return { powers, star };
  };

  K.classes = function (A, R) {
    const out = [], seen = new Set();
    A.forEach(a => {
      if (seen.has(key(a))) return;
      const cls = A.filter(b => K.inRel(R, a, b));
      cls.forEach(b => seen.add(key(b)));
      out.push(cls);
    });
    return out;
  };

  K.matrixOf = (A, B, R) => A.map(a => B.map(b => (K.inRel(R, a, b) ? 1 : 0)));
  K.fromMatrix = function (A, B, M) {
    const R = [];
    M.forEach((row, i) => row.forEach((v, j) => { if (v) R.push([A[i], B[j]]); }));
    return R;
  };

  /* ---------------------------------------------------------- *
   *  5. Matrices
   * ---------------------------------------------------------- */
  const dims = M => [M.length, M[0] ? M[0].length : 0];
  K.dims = dims;
  K.transpose = M => (M[0] || []).map((_, j) => M.map(r => r[j]));
  K.add = (A, B) => A.map((r, i) => r.map((v, j) => v + B[i][j]));
  K.mul = function (A, B) {
    const [m, k] = dims(A), [k2, n] = dims(B);
    if (k !== k2) throw new Error('columns of the first ≠ rows of the second');
    const C = [];
    for (let i = 0; i < m; i++) { C.push([]); for (let j = 0; j < n; j++) { let s = 0; for (let t = 0; t < k; t++) s += A[i][t] * B[t][j]; C[i].push(s); } }
    return C;
  };
  /* c_ij written out, e.g. "1·2 + 1·1" */
  const par = v => (v < 0 ? '(' + num(v) + ')' : num(v));
  K.mulTerms = (A, B, i, j) => A[i].map((v, t) => par(v) + '·' + par(B[t][j])).join(' + ');
  K.join = (A, B) => A.map((r, i) => r.map((v, j) => (v || B[i][j] ? 1 : 0)));
  K.meet = (A, B) => A.map((r, i) => r.map((v, j) => (v && B[i][j] ? 1 : 0)));
  K.boolProd = function (A, B) {
    const [m, k] = dims(A), [k2, n] = dims(B);
    if (k !== k2) throw new Error('columns of the first ≠ rows of the second');
    const C = [];
    for (let i = 0; i < m; i++) { C.push([]); for (let j = 0; j < n; j++) { let s = 0; for (let t = 0; t < k; t++) if (A[i][t] && B[t][j]) s = 1; C[i].push(s); } }
    return C;
  };
  K.boolTerms = (A, B, i, j) => '(' + A[i].map((v, t) => v + ' ∧ ' + B[t][j]).join(') ∨ (') + ')';
  K.boolPower = function (M, n) { let P = M; for (let i = 1; i < n; i++) P = K.boolProd(P, M); return P; };
  K.matPower = function (M, n) { let P = M; for (let i = 1; i < n; i++) P = K.mul(P, M); return P; };
  K.identity = n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
  K.isSymmetric = M => M.every((r, i) => r.every((v, j) => v === M[j][i]));
  K.sameMatrix = (A, B) => A.length === B.length && A.every((r, i) => r.length === B[i].length && r.every((v, j) => v === B[i][j]));
  K.warshall = function (M) {
    const n = M.length, W = M.map(r => r.slice());
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (W[i][k] && W[k][j]) W[i][j] = 1;
    return W;
  };

  /* ---------------------------------------------------------- *
   *  6. Exact arithmetic: fractions + polynomials in x
   * ---------------------------------------------------------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; }
  function Frac(n, d) {
    if (!(this instanceof Frac)) return new Frac(n, d);
    d = d == null ? 1 : d;
    if (d === 0) throw new Error('Division by zero');
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    this.n = n / g; this.d = d / g;
  }
  Frac.prototype.add = function (o) { return Frac(this.n * o.d + o.n * this.d, this.d * o.d); };
  Frac.prototype.sub = function (o) { return Frac(this.n * o.d - o.n * this.d, this.d * o.d); };
  Frac.prototype.mul = function (o) { return Frac(this.n * o.n, this.d * o.d); };
  Frac.prototype.div = function (o) { return Frac(this.n * o.d, this.d * o.n); };
  Frac.prototype.neg = function () { return Frac(-this.n, this.d); };
  Frac.prototype.isZero = function () { return this.n === 0; };
  Frac.prototype.isInt = function () { return this.d === 1; };
  Frac.prototype.valueOf = function () { return this.n / this.d; };
  Frac.prototype.toString = function () { return (this.n < 0 ? '−' : '') + Math.abs(this.n) + (this.d === 1 ? '' : '/' + this.d); };
  K.Frac = Frac;

  /* polynomial = array of Frac coefficients, index = power */
  const P = {
    trim(p) { while (p.length > 1 && p[p.length - 1].isZero()) p.pop(); return p; },
    c(v) { return [v instanceof Frac ? v : Frac(v)]; },
    x() { return [Frac(0), Frac(1)]; },
    add(a, b) { const n = Math.max(a.length, b.length), r = []; for (let i = 0; i < n; i++) r.push((a[i] || Frac(0)).add(b[i] || Frac(0))); return P.trim(r); },
    neg(a) { return a.map(c => c.neg()); },
    mul(a, b) {
      const r = Array.from({ length: a.length + b.length - 1 }, () => Frac(0));
      a.forEach((x, i) => b.forEach((y, j) => { r[i + j] = r[i + j].add(x.mul(y)); }));
      return P.trim(r);
    },
    pow(a, n) { let r = P.c(1); for (let i = 0; i < n; i++) r = P.mul(r, a); return r; },
    isConst(a) { return a.length === 1; },
    compose(f, g) { /* f(g(x)) */ let r = P.c(0); for (let i = f.length - 1; i >= 0; i--) r = P.add(P.mul(r, g), [f[i]]); return r; },
    evalAt(p, x) { let r = Frac(0); for (let i = p.length - 1; i >= 0; i--) r = r.mul(x).add(p[i]); return r; },
    show(p, v) {
      v = v || 'x';
      const parts = [];
      for (let i = p.length - 1; i >= 0; i--) {
        const c = p[i];
        if (c.isZero()) continue;
        const neg = c.n < 0, a = Frac(Math.abs(c.n), c.d);
        let coef = a.toString();
        if (i > 0 && a.n === 1 && a.d === 1) coef = '';
        else if (i > 0 && a.d !== 1) coef = '(' + coef + ')';
        const term = coef + (i === 0 ? '' : i === 1 ? v : v + '^' + i);
        parts.push({ neg, term: term || '1' });
      }
      if (!parts.length) return '0';
      return parts.map((t, i) => (i === 0 ? (t.neg ? '−' : '') + t.term : (t.neg ? ' − ' : ' + ') + t.term)).join('');
    }
  };
  K.poly = P;

  /* arithmetic expression in x → AST.  Supports + − * / ^, (), unary −,
     implicit multiplication (2x, 3(x+1), (x+1)(x−1)), sqrt cbrt floor ceil abs, √ ∛ ⌊ ⌋ ⌈ ⌉ */
  function tokArith(s) {
    s = String(s).replace(/[−–]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/²/g, '^2').replace(/³/g, '^3');
    const out = []; let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/\s/.test(c)) { i++; continue; }
      const m = /^\d+(\.\d+)?/.exec(s.slice(i));
      if (m) { out.push({ t: 'num', v: m[0] }); i += m[0].length; continue; }
      const w = /^[A-Za-z]+/.exec(s.slice(i));
      if (w) {
        const word = w[0].toLowerCase();
        if (['sqrt', 'cbrt', 'floor', 'ceil', 'abs'].indexOf(word) >= 0) out.push({ t: 'fn', v: word });
        else for (const ch of w[0]) out.push({ t: 'var', v: ch });
        i += w[0].length; continue;
      }
      if (c === '√') { out.push({ t: 'fn', v: 'sqrt' }); i++; continue; }
      if (c === '∛') { out.push({ t: 'fn', v: 'cbrt' }); i++; continue; }
      if (c === '⌊') { out.push({ t: 'fn', v: 'floor' }, { t: '(' }); i++; continue; }
      if (c === '⌈') { out.push({ t: 'fn', v: 'ceil' }, { t: '(' }); i++; continue; }
      if (c === '⌋' || c === '⌉') { out.push({ t: ')' }); i++; continue; }
      if ('+-*/^'.indexOf(c) >= 0) { out.push({ t: 'op', v: c }); i++; continue; }
      if (c === '(' || c === '[') { out.push({ t: '(' }); i++; continue; }
      if (c === ')' || c === ']') { out.push({ t: ')' }); i++; continue; }
      throw new Error('Unexpected symbol “' + c + '”');
    }
    return out;
  }
  function parseArith(src) {
    const t = tokArith(src); let k = 0;
    const startsPrimary = x => x && (x.t === 'num' || x.t === 'var' || x.t === 'fn' || x.t === '(');
    function prim() {
      const x = t[k];
      if (!x) throw new Error('Expression ends too early');
      if (x.t === 'num') { k++; return { op: 'num', v: x.v }; }
      if (x.t === 'var') { k++; return { op: 'var', v: x.v }; }
      if (x.t === 'fn') { k++; return { op: 'fn', f: x.v, a: power() }; }
      if (x.t === '(') { k++; const e = sum(); if (!t[k] || t[k].t !== ')') throw new Error('Missing “)”'); k++; return e; }
      throw new Error('Unexpected “' + (x.v || x.t) + '”');
    }
    function power() {
      const b = prim();
      if (t[k] && t[k].t === 'op' && t[k].v === '^') { k++; return { op: '^', a: b, b: unary() }; }
      return b;
    }
    function unary() {
      if (t[k] && t[k].t === 'op' && t[k].v === '-') { k++; return { op: 'neg', a: unary() }; }
      if (t[k] && t[k].t === 'op' && t[k].v === '+') { k++; return unary(); }
      return power();
    }
    function prod() {
      let a = unary();
      for (;;) {
        if (t[k] && t[k].t === 'op' && (t[k].v === '*' || t[k].v === '/')) { const op = t[k].v; k++; a = { op, a, b: unary() }; }
        else if (startsPrimary(t[k])) a = { op: '*', a, b: power() };
        else return a;
      }
    }
    function sum() {
      let a = prod();
      while (t[k] && t[k].t === 'op' && (t[k].v === '+' || t[k].v === '-')) { const op = t[k].v; k++; a = { op, a, b: prod() }; }
      return a;
    }
    const e = sum();
    if (k < t.length) throw new Error('Unexpected “' + (t[k].v || t[k].t) + '”');
    return e;
  }
  K.parseArith = parseArith;

  function toFrac(str) {
    if (str.indexOf('.') < 0) return Frac(parseInt(str, 10));
    const [i, f] = str.split('.');
    const d = Math.pow(10, f.length);
    return Frac(parseInt(i + f, 10), d);
  }
  /* exact evaluation where possible; returns Frac or number */
  function evalArith(ast, x) {
    const isF = v => v instanceof Frac;
    const toNum = v => (isF(v) ? v.n / v.d : v);
    switch (ast.op) {
      case 'num': return toFrac(ast.v);
      case 'var': if (x == null) throw new Error('No value for ' + ast.v); return x;
      case 'neg': { const a = evalArith(ast.a, x); return isF(a) ? a.neg() : -a; }
      case '+': case '-': case '*': case '/': {
        const a = evalArith(ast.a, x), b = evalArith(ast.b, x);
        if (isF(a) && isF(b)) return ast.op === '+' ? a.add(b) : ast.op === '-' ? a.sub(b) : ast.op === '*' ? a.mul(b) : a.div(b);
        const p = toNum(a), q = toNum(b);
        return ast.op === '+' ? p + q : ast.op === '-' ? p - q : ast.op === '*' ? p * q : p / q;
      }
      case '^': {
        const a = evalArith(ast.a, x), b = evalArith(ast.b, x);
        if (isF(a) && isF(b) && b.isInt() && Math.abs(b.n) <= 64) {
          let r = Frac(1); for (let i = 0; i < Math.abs(b.n); i++) r = r.mul(a);
          return b.n < 0 ? Frac(1).div(r) : r;
        }
        return Math.pow(toNum(a), toNum(b));
      }
      case 'fn': {
        const a = evalArith(ast.a, x);
        const v = toNum(a);
        if (ast.f === 'abs') return isF(a) ? Frac(Math.abs(a.n), a.d) : Math.abs(v);
        if (ast.f === 'floor') return Frac(Math.floor(v));
        if (ast.f === 'ceil') return Frac(Math.ceil(v));
        if (ast.f === 'sqrt') { const r = Math.sqrt(v); if (isF(a) && Number.isInteger(Math.sqrt(a.n)) && Number.isInteger(Math.sqrt(a.d))) return Frac(Math.sqrt(a.n), Math.sqrt(a.d)); return r; }
        if (ast.f === 'cbrt') { const r = Math.cbrt(v); const ri = Math.round(r); if (isF(a) && a.isInt() && ri * ri * ri === a.n) return Frac(ri); return r; }
      }
    }
    throw new Error('Bad expression');
  }
  K.evalArith = (src, x) => evalArith(typeof src === 'string' ? parseArith(src) : src, x == null ? null : (x instanceof Frac ? x : toFrac(String(x).replace('−', '-'))));
  K.fmtNum = v => (v instanceof Frac ? v.toString() : (Math.round(v * 1e6) / 1e6).toString().replace('-', '−'));

  /* AST → polynomial, or null when not a polynomial (sqrt, /x, …) */
  function toPoly(ast) {
    switch (ast.op) {
      case 'num': return P.c(toFrac(ast.v));
      case 'var': return P.x();
      case 'neg': { const a = toPoly(ast.a); return a && P.neg(a); }
      case '+': case '-': { const a = toPoly(ast.a), b = toPoly(ast.b); return a && b && (ast.op === '+' ? P.add(a, b) : P.add(a, P.neg(b))); }
      case '*': { const a = toPoly(ast.a), b = toPoly(ast.b); return a && b && P.mul(a, b); }
      case '/': { const a = toPoly(ast.a), b = toPoly(ast.b); if (!a || !b || !P.isConst(b) || b[0].isZero()) return null; return a.map(c => c.div(b[0])); }
      case '^': { const a = toPoly(ast.a), b = toPoly(ast.b); if (!a || !b || !P.isConst(b) || !b[0].isInt() || b[0].n < 0 || b[0].n > 12) return null; return P.pow(a, b[0].n); }
    }
    return null;
  }
  K.toPoly = src => toPoly(typeof src === 'string' ? parseArith(src) : src);
  K.showPoly = (p, v) => P.show(p, v);
  /* (f∘g)(x) symbolically when both are polynomials */
  K.composePoly = function (f, g) {
    const pf = K.toPoly(f), pg = K.toPoly(g);
    if (!pf || !pg) return null;
    return P.show(P.compose(pf, pg));
  };

  /* ---------------------------------------------------------- *
   *  7. Small helpers for content + generators
   * ---------------------------------------------------------- */
  K.range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };
  K.bits = (s) => String(s).replace(/\s+/g, '').split('').map(Number);
  K.bitOp = (a, b, op) => a.map((x, i) => (op === 'or' ? x | b[i] : op === 'and' ? x & b[i] : x ^ b[i]));
  K.groupBits = (arr, sizes) => { const s = arr.join(''); if (!sizes) return s; let out = [], i = 0; sizes.forEach(n => { out.push(s.slice(i, i + n)); i += n; }); return out.join(' '); };

  /* seeded RNG so a generated question can be reproduced from its seed */
  K.rng = function (seed) {
    let s = (seed >>> 0) || 1;
    const next = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
    return {
      next,
      int: (a, b) => a + Math.floor(next() * (b - a + 1)),
      pick: arr => arr[Math.floor(next() * arr.length)],
      shuffle: arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
      chance: p => next() < p
    };
  };
})(typeof window !== 'undefined' ? window : globalThis);
