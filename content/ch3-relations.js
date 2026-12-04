/* Chapter 3 (Rosen ch. 9) — Relations. Every set of pairs below is computed by DS.kit. */
(function () {
  const M = DS.make, K = DS.kit;
  const P = (R, A) => K.fmtPairs(A ? K.sortPairs(R, A) : R);
  const T = t => K.fmtTuple(t);

  /* property lines with the witness that decides each one */
  function propLines(A, R, which) {
    const pr = K.props(A, R);
    const all = {
      reflexive: pr.reflexive.ok ? '✓ reflexive — every (a, a) ∈ R' : '✗ reflexive — ' + T(pr.reflexive.missing[0]) + ' ∉ R',
      irreflexive: pr.irreflexive.ok ? '✓ irreflexive — no (a, a) ∈ R' : '✗ irreflexive — ' + T(pr.irreflexive.present[0]) + ' ∈ R',
      symmetric: pr.symmetric.ok ? '✓ symmetric' : '✗ symmetric — ' + T(pr.symmetric.witness) + ' ∈ R, ' + T([pr.symmetric.witness[1], pr.symmetric.witness[0]]) + ' ∉ R',
      antisymmetric: pr.antisymmetric.ok ? '✓ antisymmetric' : '✗ antisymmetric — ' + T(pr.antisymmetric.witness) + ' and ' + T([pr.antisymmetric.witness[1], pr.antisymmetric.witness[0]]) + ' ∈ R',
      transitive: pr.transitive.ok ? '✓ transitive' : '✗ transitive — ' + T(pr.transitive.witness.ab) + ', ' + T(pr.transitive.witness.bc) + ' ∈ R but ' + T(pr.transitive.witness.ac) + ' ∉ R'
    };
    return (which || ['reflexive', 'symmetric', 'antisymmetric', 'transitive']).map(k => all[k]);
  }
  DS.relLines = propLines;

  /* ================================================================
     3.1  RELATIONS & PROPERTIES
     ================================================================ */
  DS.add.lesson('ch3.rel', [
    { def: ['Binary relation', 'A relation from $A$ to $B$ is a subset $R ⊆ A × B$. We write $a R b$ when $(a, b) ∈ R$. A relation **on** $A$ is a subset of $A × A$.'] },
    { p: 'Every function $f: A → B$ is a relation (its graph ${(a, f(a))}$), but a relation may link one $a$ to several $b$’s — or to none.' },
    { p: 'Since $|A × A| = n^2$, there are $2^{n^2}$ relations on a set with $n$ elements. The **identity relation** is $I_A = {(a, a) | a ∈ A}$.' },
    { ex: ['rel-divides', 'rel-ex3', 'rel-count'] },
    { h2: 'Properties of a relation on A' },
    { table: { head: ['Property', 'Definition', 'Matrix M_R', 'Digraph'], rows: [
      ['**Reflexive**', '$(a, a) ∈ R$ for **every** $a ∈ A$', 'all 1s on the diagonal', 'a loop at every vertex'],
      ['**Irreflexive**', '$(a, a) ∉ R$ for every $a$', 'all 0s on the diagonal', 'no loops'],
      ['**Symmetric**', '$(a, b) ∈ R → (b, a) ∈ R$', '$M_R = M_R^t$', 'every edge has a return edge'],
      ['**Antisymmetric**', '$(a, b), (b, a) ∈ R → a = b$', 'never 1 at both $(i, j)$ and $(j, i)$, $i ≠ j$', 'no two-way edges between different vertices'],
      ['**Transitive**', '$(a, b), (b, c) ∈ R → (a, c) ∈ R$', '$M_R^{[2]} ≤ M_R$', 'every path of length 2 has a shortcut']
    ] } },
    { tip: 'To **disprove** a property give one counterexample pair (or chain). To check transitivity, go through every pair $(a, b)$ and every pair starting at $b$ — the lecture lists these chains one by one.', title: 'How to answer' },
    { p: 'Symmetric and antisymmetric are **not** opposites: ${(1, 1)}$ is both, ${(1, 2), (2, 1), (1, 3)}$ is neither. The empty relation is irreflexive, symmetric, antisymmetric and transitive; $A × A$ is reflexive, symmetric and transitive.' },
    { ar: 'Reflexive = كل عنصر مرتبط بنفسه. Symmetric = لو (a,b) موجود لازم (b,a). Antisymmetric = مفيش زوج رايح جاي بين عنصرين مختلفين. Transitive = لو a→b و b→c يبقى لازم a→c.' },
    { ex: ['rel-props-rosen', 'rel-props-integers', 'rel-divides-props'] }
  ]);

  const A4 = [1, 2, 3, 4];
  const divides = K.rel(A4, (a, b) => b % a === 0);
  const A3 = [-1, 0, 1, 2];
  const ex3 = [
    ['R_1 = {(a, b) | a < b}', (a, b) => a < b], ['R_2 = {(a, b) | a > b}', (a, b) => a > b], ['R_3 = {(a, b) | a = b}', (a, b) => a === b],
    ['R_4 = {(a, b) | a = −b}', (a, b) => a === -b], ['R_5 = {(a, b) | a = b ∨ a = −b}', (a, b) => a === b || a === -b], ['R_6 = {(a, b) | 0 ≤ a + b ≤ 1}', (a, b) => a + b >= 0 && a + b <= 1]
  ];
  const rosen = {
    R1: [[1, 1], [1, 2], [2, 1], [2, 2], [3, 4], [4, 1], [4, 4]],
    R2: [[1, 1], [1, 2], [2, 1]],
    R3: [[1, 1], [1, 2], [1, 4], [2, 1], [2, 2], [3, 3], [4, 1], [4, 4]],
    R4: [[2, 1], [3, 1], [3, 2], [4, 1], [4, 2], [4, 3]],
    R5: [[1, 1], [1, 2], [1, 3], [1, 4], [2, 2], [2, 3], [2, 4], [3, 3], [3, 4], [4, 4]],
    R6: [[3, 4]]
  };

  DS.add.problems([
    {
      id: 'rel-divides', sec: 'ch3.rel', title: 'The “divides” relation on {1, 2, 3, 4}', src: 'Lecture · Example 2',
      statement: 'Let $A = {1, 2, 3, 4}$. Which ordered pairs are in $R = {(a, b) | a  divides  b}$?',
      steps: [
        { lines: ['1 divides 1, 2, 3, 4', '2 divides 2, 4', '3 divides 3', '4 divides 4'], why: 'Go through each a' },
        { expr: 'R = ' + P(divides, A4), why: 'Collect the pairs', note: '|R| = ' + divides.length },
        { graph: { nodes: A4, edges: divides }, why: 'As a digraph' },
        { mx: [M.M(K.matrixOf(A4, A4, divides), 'M_R', { rows: A4, cols: A4 })], why: 'As a zero–one matrix', end: true }
      ]
    },
    {
      id: 'rel-ex3', sec: 'ch3.rel', title: 'Six relations on {−1, 0, 1, 2}', src: 'Lecture · Example 3',
      statement: 'Let $A = {−1, 0, 1, 2}$. Which ordered pairs are in $R_1$ ($a < b$), $R_2$ ($a > b$), $R_3$ ($a = b$), $R_4$ ($a = −b$), $R_5$ ($a = b$ or $a = −b$), $R_6$ ($0 ≤ a + b ≤ 1$)?',
      steps: ex3.map(([name, pred]) => ({ expr: P(K.rel(A3, pred), A3), why: name.replace(/_(\d)/, '$1') }))
    },
    {
      id: 'rel-count', sec: 'ch3.rel', title: 'How many relations on an n-element set?', src: 'Lecture · Example 4',
      statement: 'How many relations are there on a set with $n$ elements? How many when $n = 3$?',
      steps: [
        { expr: '|A × A| = n · n = n^2', why: 'Count the possible pairs' },
        { text: 'A relation is any subset of $A × A$ — each of the $n^2$ pairs is either in or out.', why: 'A relation = a subset' },
        { expr: '2^{n^2}', why: 'Number of subsets' },
        { expr: 'n = 3:   2^9 = 512', why: 'Example', end: true }
      ]
    },
    {
      id: 'rel-props-rosen', sec: 'ch3.rel', title: 'Properties of six relations on {1, 2, 3, 4}', src: 'Lecture · Examples 1–5',
      statement: 'Decide which of $R_1, …, R_6$ on ${1, 2, 3, 4}$ are reflexive, symmetric, antisymmetric, transitive.',
      given: Object.keys(rosen).map(k => k + ' = ' + P(rosen[k], A4)),
      steps: [].concat.apply([], Object.keys(rosen).map(k => [
        { graph: { nodes: A4, edges: rosen[k] }, why: k },
        { lines: propLines(A4, rosen[k]), why: k + ' — properties' }
      ]))
    },
    {
      id: 'rel-props-integers', sec: 'ch3.rel', title: 'Relations on the integers', src: 'Lecture · Example 4 (Rosen 9.1)',
      statement: 'For the relations on $ℤ$: $R_1$: $a ≤ b$,  $R_2$: $a > b$,  $R_3$: $a = b$,  $R_4$: $a = b + 1$,  $R_5$: $a = b$ or $a = −b$,  $R_6$: $a + b ≤ 3$ — which are reflexive, symmetric, antisymmetric, transitive?',
      steps: [
        { lines: ['R1: a ≤ a ✓', 'R2: a > a ✗', 'R3: a = a ✓', 'R4: a = a + 1 ✗', 'R5: a = a ✓', 'R6: (2, 2): 4 ≤ 3 ✗'], why: 'Reflexive' },
        { lines: ['R3 ✓,  R5 ✓ (a = ±b ⇒ b = ±a),  R6 ✓ (a + b = b + a)', 'R1 ✗ (1, 2),  R2 ✗ (2, 1),  R4 ✗ (2, 1)'], why: 'Symmetric' },
        { lines: ['R1 ✓ (a ≤ b ∧ b ≤ a ⇒ a = b),  R2 ✓ (never both),  R3 ✓,  R4 ✓ (never both)', 'R5 ✗ (1, −1), (−1, 1),  R6 ✗ (1, 2), (2, 1)'], why: 'Antisymmetric' },
        { lines: ['R1 ✓,  R2 ✓,  R3 ✓,  R5 ✓', 'R4 ✗ (3, 2), (2, 1) but (3, 1) ∉ R4', 'R6 ✗ (2, 1), (1, 2) but (2, 2) ∉ R6'], why: 'Transitive', end: true }
      ]
    },
    {
      id: 'rel-divides-props', sec: 'ch3.rel', title: 'Properties of “divides” on ℤ⁺', src: 'Lecture · Examples 2, 5, 6', written: true,
      statement: 'Is the “divides” relation on the positive integers reflexive, symmetric, antisymmetric, transitive?',
      steps: [
        { text: '$a | a$ for every positive integer $a$ → **reflexive**. (On all of $ℤ$ it is not: $0$ does not divide $0$.)', why: 'Reflexive' },
        { text: '$1 | 2$ but $2 ∤ 1$ → **not symmetric**.', why: 'Symmetric' },
        { text: 'If $a | b$ and $b | a$ with $a, b > 0$, then $a ≤ b$ and $b ≤ a$, so $a = b$ → **antisymmetric**.', why: 'Antisymmetric' },
        { expr: 'b = ak,  c = bl  ⇒  c = a(kl)', why: 'Transitive', note: 'so a | c' },
        { text: 'Reflexive, antisymmetric and transitive — “divides” is a **partial order** on $ℤ⁺$.', why: 'Conclusion', end: true }
      ]
    }
  ]);

  /* ================================================================
     3.1b  COMBINING, COMPOSITION, POWERS
     ================================================================ */
  DS.add.lesson('ch3.comb', [
    { p: 'Relations from $A$ to $B$ are sets, so they combine with $∪, ∩, −, ⊕$.' },
    { def: ['Composite S ∘ R', 'For $R ⊆ A × B$ and $S ⊆ B × C$: $S ∘ R = {(a, c) | ∃b: (a, b) ∈ R ∧ (b, c) ∈ S}$. **First $R$, then $S$** — read it right to left, like $f ∘ g$.'] },
    { def: ['Powers', '$R^1 = R$, $R^{n+1} = R^n ∘ R$. $(a, b) ∈ R^n$ iff there is a path of length $n$ from $a$ to $b$.'] },
    { p: '**Theorem:** $R$ is transitive iff $R^n ⊆ R$ for $n = 1, 2, 3, …$' },
    { tip: 'For each pair $(a, b)$ of $R$, look for every pair of $S$ that **starts with $b$** — each one gives a pair $(a, c)$. List them, then remove duplicates.', title: 'Method' },
    { ar: 'S ∘ R: امشي خطوة في R وبعدها خطوة في S. لكل زوج (a,b) في R دوّر في S على الأزواج اللي بتبدأ بـ b.' },
    { ex: ['comb-ops', 'comb-rosen', 'comb-rev14', 'comb-powers', 'comb-rev15'] }
  ]);

  const R1c = [[1, 1], [2, 2], [3, 3]], R2c = [[1, 1], [1, 2], [1, 3], [1, 4]];
  const Rr = [[1, 1], [1, 4], [2, 3], [3, 1], [3, 4]], Sr = [[1, 0], [2, 0], [3, 1], [3, 2], [4, 1]];
  const R14 = [[1, 2], [1, 3], [2, 3], [2, 4], [3, 1]], S14 = [[2, 1], [3, 1], [3, 2], [4, 2]];
  const Rp = [[1, 1], [2, 1], [3, 2], [4, 3]];
  const A5 = [1, 2, 3, 4, 5];
  const R15 = [[1, 1], [1, 2], [1, 3], [2, 3], [2, 4], [3, 1], [3, 4], [3, 5], [4, 2], [4, 5], [5, 1], [5, 2], [5, 4]];
  const whyLines = (R, S) => K.composeWhy(R, S).why.map(([a, b, c]) => '(' + a + ', ' + b + ') ∈ R,  (' + b + ', ' + c + ') ∈ S  ⇒  (' + a + ', ' + c + ')');

  DS.add.problems([
    {
      id: 'comb-ops', sec: 'ch3.comb', title: 'Union, intersection, difference', src: 'Lecture example',
      statement: 'Combine $R_1 = {(1, 1), (2, 2), (3, 3)}$ and $R_2 = {(1, 1), (1, 2), (1, 3), (1, 4)}$.',
      steps: [
        { expr: 'R_1 ∪ R_2 = ' + P(K.relUnion(R1c, R2c), A4), why: 'Union' },
        { expr: 'R_1 ∩ R_2 = ' + P(K.relInter(R1c, R2c), A4), why: 'Intersection' },
        { expr: 'R_1 − R_2 = ' + P(K.relDiff(R1c, R2c), A4), why: 'Difference' },
        { expr: 'R_2 − R_1 = ' + P(K.relDiff(R2c, R1c), A4), why: 'Difference' },
        { expr: 'R_1 ⊕ R_2 = ' + P(K.relSym(R1c, R2c), A4), why: 'Symmetric difference', note: '(R1 ∪ R2) − (R1 ∩ R2)', end: true }
      ]
    },
    {
      id: 'comb-rosen', sec: 'ch3.comb', title: 'Composite of two relations', src: 'Lecture · Composite Example 1',
      statement: '$R$ from ${1, 2, 3}$ to ${1, 2, 3, 4}$: $R = ' + P(Rr) + '$. $S$ from ${1, 2, 3, 4}$ to ${0, 1, 2}$: $S = ' + P(Sr) + '$. Find $S ∘ R$.',
      steps: [
        { text: 'For each $(a, b) ∈ R$, find every $(b, c) ∈ S$.', why: 'Method' },
        { lines: whyLines(Rr, Sr), why: 'Chains a → b → c' },
        { expr: 'S ∘ R = ' + P(K.compose(Rr, Sr), [1, 2, 3]), why: 'Collect (a, c)', end: true }
      ]
    },
    {
      id: 'comb-rev14', sec: 'ch3.comb', title: 'S ∘ R', src: 'Revision · Q14', written: true,
      statement: 'Let $R = ' + P(R14) + '$ and $S = ' + P(S14) + '$. Find $S ∘ R$.',
      steps: [
        { lines: whyLines(R14, S14), why: 'Chains a → b → c' },
        { text: '$(3, 1) ∈ R$ but no pair of $S$ starts with 1 — it contributes nothing.', why: 'Dead end' },
        { expr: 'S ∘ R = ' + P(K.compose(R14, S14), A4), why: 'Answer', end: true }
      ]
    },
    {
      id: 'comb-powers', sec: 'ch3.comb', title: 'Powers Rⁿ', src: 'Lecture · Powers Example 2',
      statement: 'Let $R = ' + P(Rp) + '$. Find $R^n$, $n = 2, 3, 4, …$',
      steps: [
        { graph: { nodes: A4, edges: Rp }, why: 'R' },
        { expr: 'R^2 = R ∘ R = ' + P(K.power(Rp, 2), A4), why: 'Paths of length 2' },
        { expr: 'R^3 = R^2 ∘ R = ' + P(K.power(Rp, 3), A4), why: 'Paths of length 3' },
        { expr: 'R^4 = R^3 ∘ R = ' + P(K.power(Rp, 4), A4), why: 'Paths of length 4' },
        { text: '$R^4 = R^3$, so $R^n = R^3$ for all $n ≥ 3$.', why: 'It stabilises', end: true }
      ]
    },
    {
      id: 'comb-rev15', sec: 'ch3.comb', title: 'R², R³, R⁴, R⁵ on {1, …, 5}', src: 'Revision · Q15', written: true,
      statement: 'Let $R$ be the relation on ${1, 2, 3, 4, 5}$ containing $' + P(R15) + '$. Find $R^2$, $R^3$, $R^4$, $R^5$.',
      steps: [
        { graph: { nodes: A5, edges: R15 }, why: 'R' },
        { mx: [M.M(K.matrixOf(A5, A5, R15), 'M_R', { rows: A5, cols: A5 })], why: 'Easiest by matrices', note: 'M_{R^n} = M_R^{[n]}' },
        { mx: [M.M(K.boolPower(K.matrixOf(A5, A5, R15), 2), 'M_{R^2}', { rows: A5, cols: A5 })], why: '$M_R ⊙ M_R$' },
        { expr: 'R^2 = ' + P(K.power(R15, 2), A5), why: 'R² — ' + K.power(R15, 2).length + ' pairs', note: 'missing only (2, 3) and (4, 5)' },
        { expr: 'R^3 = R^4 = R^5 = A × A', why: 'R³ already contains all 25 pairs' },
        { warn: 'The revision sheet’s lists for $R^2$ … $R^5$ do not match the definition: e.g. it omits $(1, 4)$ from $R^2$, but $(1, 2), (2, 4) ∈ R$ give $(1, 4) ∈ R^2$. Use the matrix method and double-check every row.', why: 'Revision sheet slip', ar: 'إجابة الـ Revision لـ R² ناقصة أزواج كتير — مثلًا (1,4) لازم تكون موجودة' }
      ]
    }
  ]);

  /* ================================================================
     3.2  REPRESENTING RELATIONS
     ================================================================ */
  DS.add.lesson('ch3.rep', [
    { def: ['Zero–one matrix', 'For $R$ from ${a_1, …, a_m}$ to ${b_1, …, b_n}$, $M_R = [m_{ij}]$ with $m_{ij} = 1$ if $(a_i, b_j) ∈ R$ and $0$ otherwise. Rows = first elements, columns = second elements.'] },
    { table: { head: ['Relation', 'Matrix'], math: [0, 1], rows: [
      ['R_1 ∪ R_2', 'M_{R_1} ∨ M_{R_2}'], ['R_1 ∩ R_2', 'M_{R_1} ∧ M_{R_2}'], ['S ∘ R', 'M_R ⊙ M_S'], ['R^n', 'M_R^{[n]}']
    ] } },
    { warn: 'The order flips: the matrix of $S ∘ R$ is $M_R ⊙ M_S$ — $R$’s matrix comes **first**.' },
    { def: ['Directed graph', 'Vertices = elements, an edge $a → b$ for each $(a, b) ∈ R$; a pair $(a, a)$ is a **loop**.'] },
    { ex: ['rep-matrix', 'rep-read', 'rep-rev16', 'rep-props', 'rep-join-meet', 'rep-compose', 'rep-rev17', 'rep-digraph'] }
  ]);

  const gt = K.rel([1, 2, 3], [1, 2], (a, b) => a > b);
  const MR5 = [[0, 1, 0, 0, 0], [1, 0, 1, 1, 0], [1, 0, 1, 0, 1]];
  const Mp = [[1, 1, 0], [1, 1, 1], [0, 1, 1]];
  const J1 = [[1, 0, 1], [1, 0, 0], [0, 1, 0]], J2 = [[1, 0, 1], [0, 1, 1], [1, 0, 0]];
  const CR = [[1, 0, 1], [1, 1, 0], [0, 0, 0]], CS = [[0, 1, 0], [0, 0, 1], [1, 0, 1]];
  const M17 = [[0, 1, 0], [0, 0, 1], [1, 1, 0]];
  const M16 = [[1, 1, 1], [1, 0, 1], [1, 1, 1]];
  const Dg = [[1, 1], [1, 3], [2, 1], [2, 3], [2, 4], [3, 1], [3, 2], [4, 1]];

  DS.add.problems([
    {
      id: 'rep-matrix', sec: 'ch3.rep', title: 'Matrix of a > b', src: 'Lecture · Representing Example 1',
      statement: 'Let $A = {1, 2, 3}$, $B = {1, 2}$ and $R = {(a, b) | a > b}$. Find $M_R$.',
      steps: [
        { expr: 'R = ' + P(gt), why: 'List the pairs' },
        { mx: [M.M(K.matrixOf([1, 2, 3], [1, 2], gt), 'M_R', { rows: [1, 2, 3], cols: [1, 2] })], why: '1 where (row, column) ∈ R', end: true }
      ]
    },
    {
      id: 'rep-read', sec: 'ch3.rep', title: 'Pairs from a matrix', src: 'Lecture · Representing Example 2',
      statement: 'Let $A = {1, 2, 3}$, $B = {a, b, c, d, e}$. Which pairs are in the relation with matrix $[[0, 1, 0, 0, 0], [1, 0, 1, 1, 0], [1, 0, 1, 0, 1]]$?',
      steps: [
        { mx: [M.M(MR5, 'M_R', { rows: [1, 2, 3], cols: ['a', 'b', 'c', 'd', 'e'] })], why: 'Label rows and columns' },
        { expr: 'R = ' + P(K.fromMatrix([1, 2, 3], ['a', 'b', 'c', 'd', 'e'], MR5)), why: 'Read each 1', end: true }
      ]
    },
    {
      id: 'rep-rev16', sec: 'ch3.rep', title: 'Pairs from a 3×3 matrix', src: 'Revision · Q16',
      statement: 'List the ordered pairs in the relation on ${1, 2, 3}$ with matrix $[[1, 1, 1], [1, 0, 1], [1, 1, 1]]$.',
      steps: [
        { mx: [M.M(M16, 'M_R', { rows: [1, 2, 3], cols: [1, 2, 3], dim: [[1, 1]] })], why: 'Only (2, 2) is 0' },
        { expr: P(K.fromMatrix([1, 2, 3], [1, 2, 3], M16)), why: 'Answer — 8 pairs', end: true }
      ]
    },
    {
      id: 'rep-props', sec: 'ch3.rep', title: 'Properties from the matrix', src: 'Lecture · Representing Example 3',
      statement: 'Is the relation with matrix $[[1, 1, 0], [1, 1, 1], [0, 1, 1]]$ reflexive, symmetric, antisymmetric?',
      steps: [
        { mx: [M.M(Mp, 'M_R', { hl: [[0, 0], [1, 1], [2, 2]] })], why: 'Diagonal all 1 → reflexive' },
        { mx: [M.M(Mp, 'M_R', { eq: false }), '=', M.M(K.transpose(Mp), 'M_R^t', { eq: false })], why: '$M_R = M_R^t$ → symmetric' },
        { mx: [M.M(Mp, 'M_R', { hl: [[0, 1], [1, 0]] })], why: 'm12 = m21 = 1 → not antisymmetric', end: true }
      ]
    },
    {
      id: 'rep-join-meet', sec: 'ch3.rep', title: 'Union and intersection by matrices', src: 'Lecture · Representing Example 4',
      statement: 'With $M_{R_1} = [[1, 0, 1], [1, 0, 0], [0, 1, 0]]$ and $M_{R_2} = [[1, 0, 1], [0, 1, 1], [1, 0, 0]]$, find the matrices of $R_1 ∪ R_2$ and $R_1 ∩ R_2$.',
      steps: [
        { mx: [M.M(J1, 'M_{R_1}', { eq: false }), '∨', M.M(J2, 'M_{R_2}', { eq: false }), '=', M.M(K.join(J1, J2))], why: 'R₁ ∪ R₂: join' },
        { mx: [M.M(J1, 'M_{R_1}', { eq: false }), '∧', M.M(J2, 'M_{R_2}', { eq: false }), '=', M.M(K.meet(J1, J2))], why: 'R₁ ∩ R₂: meet', end: true }
      ]
    },
    {
      id: 'rep-compose', sec: 'ch3.rep', title: 'S ∘ R by Boolean product', src: 'Lecture · Representing Example 5',
      statement: 'Find the matrix of $S ∘ R$ where $M_R = [[1, 0, 1], [1, 1, 0], [0, 0, 0]]$ and $M_S = [[0, 1, 0], [0, 0, 1], [1, 0, 1]]$.',
      steps: [
        { text: '$M_{S ∘ R} = M_R ⊙ M_S$ — $R$ first.', why: 'Rule' }
      ].concat(K.boolProd(CR, CS).map((row, i) => ({ mx: [M.M(CR, null, { hl: [[i, null]] }), '⊙', M.M(CS), '=', M.M(K.boolProd(CR, CS).map((r, k) => (k <= i ? r : r.map(() => '·'))), null, { hl: [[i, null]] })], why: 'Row ' + (i + 1) + ' of $M_R$ against every column of $M_S$' })), [
        { mx: [M.M(K.boolProd(CR, CS), 'M_{S ∘ R}')], why: 'Answer', end: true }
      ])
    },
    {
      id: 'rep-rev17', sec: 'ch3.rep', title: 'Matrices of R², R³, R⁴', src: 'Revision · Q17', written: true,
      statement: 'Let $R$ be the relation represented by $M_R = [[0, 1, 0], [0, 0, 1], [1, 1, 0]]$. Find the matrices that represent $R^2$, $R^3$, $R^4$.',
      steps: [
        { mx: [M.M(M17, 'M_R')], why: 'Given' },
        { mx: [M.M(M17, null), '⊙', M.M(M17, null), '=', M.M(K.boolPower(M17, 2), 'M_{R^2}', { eq: false })], why: '$M_{R^2} = M_R ⊙ M_R$' },
        { mx: [M.M(K.boolPower(M17, 2), null), '⊙', M.M(M17, null), '=', M.M(K.boolPower(M17, 3), 'M_{R^3}', { eq: false })], why: '$M_{R^3} = M_{R^2} ⊙ M_R$' },
        { mx: [M.M(K.boolPower(M17, 3), null), '⊙', M.M(M17, null), '=', M.M(K.boolPower(M17, 4), 'M_{R^4}', { eq: false })], why: '$M_{R^4} = M_{R^3} ⊙ M_R$', end: true }
      ]
    },
    {
      id: 'rep-digraph', sec: 'ch3.rep', title: 'Draw the digraph', src: 'Lecture · Digraph Example 2',
      statement: 'Draw the directed graph of $R = ' + P(Dg) + '$ on ${1, 2, 3, 4}$.',
      steps: [
        { graph: { nodes: A4, edges: Dg }, why: 'One vertex per element, one arrow per pair' },
        { text: '$(1, 1)$ is a loop. $1 ↔ 3$ and $2 ↔ 3$ go both ways; $2 → 1$, $2 → 4$, $4 → 1$ go one way.', why: 'Read it back', end: true }
      ]
    }
  ]);

  /* ================================================================
     3.3  CLOSURES
     ================================================================ */
  DS.add.lesson('ch3.clos', [
    { def: ['Closure', 'The closure of $R$ with respect to a property is the **smallest** relation that contains $R$ and has the property.'] },
    { table: { head: ['Closure', 'How to build it'], rows: [
      ['Reflexive', 'add every missing $(a, a)$:  $R ∪ Δ$, where $Δ = {(a, a) | a ∈ A}$'],
      ['Symmetric', 'add every reverse pair:  $R ∪ R^{−1}$'],
      ['Transitive', 'the connectivity relation $R^* = R ∪ R^2 ∪ ⋯ ∪ R^n$ — all pairs joined by a path of length ≥ 1']
    ] } },
    { math: ['M_{R^*} = M_R ∨ M_R^{[2]} ∨ M_R^{[3]} ∨ ⋯ ∨ M_R^{[n]}'] },
    { p: 'A **path** from $a$ to $b$ is a sequence of edges $(x_0, x_1), (x_1, x_2), …, (x_{n−1}, x_n)$ with $x_0 = a$, $x_n = b$; its length is $n$. A path of length ≥ 1 that starts and ends at the same vertex is a **circuit** (cycle).' },
    { tip: 'For “smallest relation that is reflexive **and** transitive”, take the reflexive closure first, then its transitive closure. Adding pairs for one property can break nothing else here, but always re-check transitivity last.', title: 'Combined closures' },
    { ex: ['clos-ref-sym', 'clos-infinite', 'clos-trans', 'clos-rev19'] }
  ]);

  const A3b = [1, 2, 3];
  const Rc = [[1, 1], [1, 2], [2, 1], [3, 2]];
  const MT = [[1, 0, 1], [0, 1, 0], [1, 1, 0]];
  const ct = K.closureByPowers(MT);
  const R19 = [[1, 2], [1, 4], [3, 3], [4, 1]];
  const a19 = K.transitiveClosure(A4, K.reflexiveClosure(A4, R19));
  const b19 = K.transitiveClosure(A4, K.symmetricClosure(R19));
  const c19 = K.transitiveClosure(A4, K.symmetricClosure(K.reflexiveClosure(A4, R19)));

  DS.add.problems([
    {
      id: 'clos-ref-sym', sec: 'ch3.clos', title: 'Reflexive and symmetric closures', src: 'Lecture · Closures',
      statement: 'Let $R = ' + P(Rc) + '$ on $A = {1, 2, 3}$. Find its reflexive closure and its symmetric closure.',
      steps: [
        { graph: { nodes: A3b, edges: Rc }, why: 'R — not reflexive, not symmetric' },
        { graph: { nodes: A3b, edges: Rc, add: K.relDiff(K.reflexiveClosure(A3b, Rc), Rc) }, why: 'Add the missing loops (2, 2), (3, 3)' },
        { expr: 'reflexive closure = ' + P(K.reflexiveClosure(A3b, Rc), A3b), why: 'Reflexive closure' },
        { graph: { nodes: A3b, edges: Rc, add: K.relDiff(K.symmetricClosure(Rc), Rc) }, why: 'Add the missing reverse (2, 3)' },
        { expr: 'symmetric closure = ' + P(K.symmetricClosure(Rc), A3b), why: 'Symmetric closure', end: true }
      ]
    },
    {
      id: 'clos-infinite', sec: 'ch3.clos', title: 'Closures of < and > on the integers', src: 'Lecture · Closures Examples 1–2',
      statement: 'Find the reflexive closure of $R = {(a, b) | a < b}$ on $ℤ$, and the symmetric closure of $R = {(a, b) | a > b}$ on $ℤ⁺$.',
      steps: [
        { expr: '{(a, b) | a < b} ∪ {(a, a) | a ∈ ℤ} = {(a, b) | a ≤ b}', why: 'Reflexive closure of <' },
        { expr: '{(a, b) | a > b} ∪ {(b, a) | a > b} = {(a, b) | a ≠ b}', why: 'Symmetric closure of >', end: true }
      ]
    },
    {
      id: 'clos-trans', sec: 'ch3.clos', title: 'Transitive closure by matrices', src: 'Lecture · Transitive closure Example 1',
      statement: 'Find the zero–one matrix of the transitive closure of the relation with $M_R = [[1, 0, 1], [0, 1, 0], [1, 1, 0]]$.',
      steps: [
        { mx: [M.M(MT, 'M_R')], why: '$n = 3$: we need $M_R$, $M_R^{[2]}$, $M_R^{[3]}$' },
        { mx: [M.M(MT, null), '⊙', M.M(MT, null), '=', M.M(ct.powers[1], 'M_R^{[2]}', { eq: false })], why: 'Second Boolean power' },
        { mx: [M.M(ct.powers[1], null), '⊙', M.M(MT, null), '=', M.M(ct.powers[2], 'M_R^{[3]}', { eq: false })], why: 'Third Boolean power' },
        { mx: [M.M(ct.powers[0], null), '∨', M.M(ct.powers[1], null), '∨', M.M(ct.powers[2], null), '=', M.M(ct.star, 'M_{R^*}', { eq: false })], why: 'Join them all', end: true }
      ]
    },
    {
      id: 'clos-rev19', sec: 'ch3.clos', title: 'Smallest relation with two or three properties', src: 'Revision · Q19', written: true,
      statement: 'Find the smallest relation containing $' + P(R19) + '$ (on ${1, 2, 3, 4}$) that is (a) reflexive and transitive, (b) symmetric and transitive, (c) reflexive, symmetric and transitive.',
      steps: [
        { graph: { nodes: A4, edges: R19 }, why: 'R' },
        { graph: { nodes: A4, edges: R19, add: K.relDiff(a19, R19) }, why: '(a) add loops, then close transitively', note: '(4, 1), (1, 2) force (4, 2)' },
        { expr: P(a19, A4), why: '(a) reflexive + transitive' },
        { graph: { nodes: A4, edges: R19, add: K.relDiff(b19, R19) }, why: '(b) add reverses, then close transitively', note: '1, 2, 4 become fully connected' },
        { expr: P(b19, A4), why: '(b) symmetric + transitive' },
        { expr: P(c19, A4), why: '(c) all three — an equivalence relation', note: 'classes {1, 2, 4} and {3}', end: true }
      ]
    }
  ]);

  /* ================================================================
     3.5  EQUIVALENCE RELATIONS
     ================================================================ */
  DS.add.lesson('ch3.eqv', [
    { def: ['Equivalence relation', 'A relation on $A$ that is **reflexive, symmetric and transitive**. Related elements are called equivalent: $a ∼ b$.'] },
    { def: ['Equivalence class', '$[a] = {b ∈ A | (a, b) ∈ R}$. Two classes are either equal or disjoint, and together they cover $A$ — the classes form a **partition** of $A$.'] },
    { p: 'Classic example: congruence modulo $m$, $a ≡ b (mod m)$ iff $m | (a − b)$. Its classes are the $m$ remainder classes $[0], [1], …, [m − 1]$.' },
    { tip: 'To prove “equivalence relation”, write three short paragraphs: reflexive (show $(a, a)$), symmetric (assume $(a, b)$, show $(b, a)$), transitive (assume $(a, b)$ and $(b, c)$, show $(a, c)$).', title: 'Exam template' },
    { ex: ['eqv-real', 'eqv-mod3', 'eqv-not'] }
  ]);

  const A6 = K.range(1, 6);
  const mod3 = K.rel(A6, (a, b) => (a - b) % 3 === 0);
  const notEq = [[1, 1], [2, 2], [3, 3], [1, 2], [2, 1], [2, 3], [3, 2]];

  DS.add.problems([
    {
      id: 'eqv-real', sec: 'ch3.eqv', title: 'a − b is an integer', src: 'Lecture · Equivalence Example 2', written: true,
      statement: 'Show that $R = {(a, b) | a − b  is an integer}$ on the real numbers is an equivalence relation.',
      steps: [
        { text: '$a − a = 0$ is an integer, so $(a, a) ∈ R$ for every real $a$.', why: 'Reflexive ✓' },
        { text: 'If $(a, b) ∈ R$ then $a − b$ is an integer, so $b − a = −(a − b)$ is an integer: $(b, a) ∈ R$.', why: 'Symmetric ✓' },
        { expr: '(a − b) + (b − c) = a − c', why: 'Transitive ✓', note: 'a sum of two integers is an integer, so (a, c) ∈ R' },
        { text: 'Reflexive, symmetric and transitive ⇒ **equivalence relation**. ∎', why: 'Conclusion', end: true }
      ]
    },
    {
      id: 'eqv-mod3', sec: 'ch3.eqv', title: 'Congruence mod 3 on {1, …, 6}', src: 'Rosen 9.5',
      statement: 'Let $R = {(a, b) | a ≡ b (mod 3)}$ on ${1, 2, 3, 4, 5, 6}$. Check it is an equivalence relation and find its classes.',
      steps: [
        { expr: 'R = ' + P(mod3, A6), why: 'List the pairs', note: '|R| = ' + mod3.length },
        { graph: { nodes: A6, edges: mod3 }, why: 'Digraph — three separate clusters' },
        { lines: propLines(A6, mod3, ['reflexive', 'symmetric', 'transitive']), why: 'Check the three properties' },
        { expr: K.classes(A6, mod3).map(c => '[' + c[0] + '] = ' + K.fmtSet(c)).join(',   '), why: 'Equivalence classes', note: 'a partition of {1, …, 6}', end: true }
      ]
    },
    {
      id: 'eqv-not', sec: 'ch3.eqv', title: 'Reflexive and symmetric — but not an equivalence', src: 'Practice',
      statement: 'Is $R = ' + P(notEq, A3b) + '$ on ${1, 2, 3}$ an equivalence relation?',
      steps: [
        { graph: { nodes: A3b, edges: notEq }, why: 'R' },
        { lines: propLines(A3b, notEq, ['reflexive', 'symmetric', 'transitive']), why: 'Check the three properties' },
        { text: 'Transitivity fails, so $R$ is **not** an equivalence relation. Adding $(1, 3)$ and $(3, 1)$ would fix it (one class ${1, 2, 3}$).', why: 'Conclusion', end: true }
      ]
    }
  ]);
})();
