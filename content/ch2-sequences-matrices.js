/* Chapter 2 — Sequences, summations, matrices. */
(function () {
  const M = DS.make, K = DS.kit;

  /* ================================================================
     2.4  SEQUENCES & SUMMATIONS
     ================================================================ */
  DS.add.lesson('ch2.seq', [
    { def: ['Sequence', 'A function from $ℕ$ (or $ℤ⁺$) to a set; $a_n$ is the $n$-th **term** and ${a_n}$ the whole sequence.'] },
    { table: { head: ['Kind', 'General term', 'Example'], math: [1, 2], rows: [
      ['Geometric (initial a, ratio r)', 'a_n = a r^n', '1, −1, 1, −1, … = {(−1)^n}'],
      ['Arithmetic (initial a, difference d)', 'a_n = a + n d', '−1, 3, 7, 11, … = {−1 + 4n}'],
      ['Recurrence relation', 'a_n from earlier terms', 'f_n = f_{n−1} + f_{n−2},  f_0 = 0, f_1 = 1']
    ] } },
    { p: 'Geometric: divide a term by the previous one to get $r$. Arithmetic: subtract to get $d$. Index from $n = 0$ unless told otherwise.' },
    { h3: 'Finding the rule from the first terms' },
    { list: ['Is the same amount added each time (or an amount that depends on the position)?', 'Is each term the previous one times a fixed number?', 'Is each term a combination of earlier terms (like Fibonacci)?', 'Are there cycles or blocks that repeat and grow?', 'Compare with $n^2$, $n^3$, $2^n$, $n!$ — often the answer is one of these plus a constant.'] },
    { ex: ['seq-geo', 'seq-arith', 'seq-rec', 'seq-fib', 'seq-mid23', 'seq-rev'] },
    { h2: 'Summations' },
    { math: ['∑_{j=m}^{n} a_j = a_m + a_{m+1} + ⋯ + a_n'] },
    { p: '$j$ is the index of summation, $m$ the lower and $n$ the upper limit. To **shift the index**, substitute (e.g. $k = j − 1$) and change both limits.' },
    { table: { head: ['Sum', 'Closed form'], math: [0, 1], rows: [
      ['∑_{k=1}^{n} k', 'n(n + 1)/2'],
      ['∑_{k=1}^{n} k^2', 'n(n + 1)(2n + 1)/6'],
      ['∑_{k=1}^{n} k^3', 'n^2 (n + 1)^2 / 4'],
      ['∑_{k=0}^{n} a r^k  (r ≠ 1)', '(a r^{n+1} − a)/(r − 1)']
    ] } },
    { p: 'A **double sum** is evaluated from the inside out: do the inner sum with the outer index held fixed, then the outer sum.' },
    { ex: ['sum-squares', 'sum-geo', 'sum-double'] }
  ]);

  const recur = [-1]; for (let i = 1; i <= 5; i++) recur.push(-2 * recur[i - 1]);
  const fib = [0, 1]; for (let i = 2; i <= 6; i++) fib.push(fib[i - 1] + fib[i - 2]);
  const sq = K.range(1, 5).map(j => j * j);
  const geo = K.range(0, 4).map(j => 2 * Math.pow(3, j));
  const dbl = K.range(0, 3).map(i => K.range(0, 2).reduce((s, j) => s + 3 * i + 2 * j, 0));

  DS.add.problems([
    {
      id: 'seq-geo', sec: 'ch2.seq', title: 'Geometric progressions', src: 'Lecture examples',
      statement: 'Write each geometric progression as ${a r^n}$, $n = 0, 1, 2, …$:  (a) $1, −1, 1, −1, …$  (b) $2, 10, 50, …$  (c) $6, 2, 2/3, …$',
      steps: [
        { lines: ['a = 1,   r = −1/1 = −1', '{a r^n} = {(−1)^n}'], why: '(a)' },
        { lines: ['a = 2,   r = 10/2 = 5', '{a r^n} = {2 · 5^n}'], why: '(b)' },
        { lines: ['a = 6,   r = 2/6 = 1/3', '{a r^n} = {6 · (1/3)^n}'], why: '(c)', end: true }
      ]
    },
    {
      id: 'seq-arith', sec: 'ch2.seq', title: 'Arithmetic progressions', src: 'Lecture examples',
      statement: 'For $a_n = −1 + 4n$ and $t_n = 7 − 3n$ ($n = 0, 1, 2, …$): what kind of progression, initial term, common difference, first terms?',
      steps: [
        { lines: ['arithmetic,  a = −1,  d = 4', '−1, 3, 7, 11, …'], why: '$a_n = −1 + 4n$' },
        { lines: ['arithmetic,  a = 7,  d = −3', '7, 4, 1, −2, …'], why: '$t_n = 7 − 3n$', end: true }
      ]
    },
    {
      id: 'seq-rec', sec: 'ch2.seq', title: 'First six terms of a recurrence', src: 'Revision · Q9',
      statement: 'Find the first six terms of the sequence defined by $a_n = −2a_{n−1}$, $a_0 = −1$.',
      steps: recur.map((v, i) => ({ expr: 'a_' + i + ' = ' + (i === 0 ? '' : '−2 · (' + K.fmtNum(recur[i - 1]) + ') = ') + K.fmtNum(v), why: i === 0 ? 'Initial condition' : 'Apply the rule' }))
        .concat([{ expr: recur.map(K.fmtNum).join(', '), why: 'Answer', note: 'geometric with r = −2', end: true }])
    },
    {
      id: 'seq-fib', sec: 'ch2.seq', title: 'Fibonacci numbers', src: 'Lecture example',
      statement: 'Find $f_2, …, f_6$ for the Fibonacci sequence $f_n = f_{n−1} + f_{n−2}$, $f_0 = 0$, $f_1 = 1$.',
      steps: fib.slice(2).map((v, k) => ({ expr: 'f_' + (k + 2) + ' = f_' + (k + 1) + ' + f_' + k + ' = ' + fib[k + 1] + ' + ' + fib[k] + ' = ' + v, why: 'n = ' + (k + 2) }))
        .concat([{ expr: fib.join(', '), why: '$f_0 … f_6$', end: true }])
    },
    {
      id: 'seq-mid23', sec: 'ch2.seq', title: 'Find the rule (blocks and binary)', src: 'Mid 2023 · Q1B · Revision Q10a', written: true,
      statement: 'Give a rule for each sequence and the next terms: (a) $1, 0, 1, 1, 0, 0, 1, 1, 1, 0, 0, 0, 1, …$  (b) $1, 10, 11, 100, 101, 110, 111, 1000, 1001, 1010, 1011, …$',
      steps: [
        { text: 'Blocks: one 1 and one 0, then two 1s and two 0s, then three of each, … The block number grows by one each time.', why: '(a) rule' },
        { expr: '1, 0, 1, 1, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, …', why: '(a) next terms', note: 'the 13th term starts a block of four 1s' },
        { text: 'These are the positive integers $1, 2, 3, …$ written in **binary**.', why: '(b) rule' },
        { expr: '(1100)_2 = 8 + 4 = 12,   (1101)_2 = 13,   (1110)_2 = 14', why: '(b) next terms', note: '1100, 1101, 1110', end: true }
      ]
    },
    {
      id: 'seq-rev', sec: 'ch2.seq', title: 'Find the rule (three lists)', src: 'Revision · Q10b–Q11',
      statement: 'Give a rule and the next three terms: (a) $1, 2, 2, 3, 4, 4, 5, 6, 6, 7, 8, 8, …$  (b) $3, 6, 11, 18, 27, 38, 51, 66, 83, 102, …$  (c) $7, 11, 15, 19, 23, 27, 31, 35, 39, 43, …$',
      steps: [
        { text: 'Odd numbers appear once, even numbers twice.', why: '(a) rule' },
        { expr: '9, 10, 10', why: '(a) next three' },
        { text: 'Differences $3, 5, 7, 9, …$ are consecutive odd numbers → squares: $a_n = n^2 + 2$ ($n ≥ 1$).', why: '(b) rule', note: '1 + 2 = 3, 4 + 2 = 6, 9 + 2 = 11 ✓' },
        { expr: K.range(11, 13).map(n => n * n + 2).join(', '), why: '(b) next three', note: 'n = 11, 12, 13' },
        { text: 'Add 4 each time: arithmetic, $a_n = 4n + 3$ ($n ≥ 1$).', why: '(c) rule' },
        { expr: K.range(11, 13).map(n => 4 * n + 3).join(', '), why: '(c) next three', end: true }
      ]
    },
    {
      id: 'sum-squares', sec: 'ch2.seq', title: 'Sum of squares and an index shift', src: 'Lecture example',
      statement: 'Evaluate $∑_{j=1}^{5} j^2$, then rewrite it with the index starting at 0.',
      steps: [
        { expr: '∑_{j=1}^{5} j^2 = ' + sq.join(' + ') + ' = ' + sq.reduce((a, b) => a + b), why: 'Expand' },
        { expr: 'n(n + 1)(2n + 1)/6 = 5·6·11/6 = 55', why: 'Check with the formula' },
        { expr: 'k = j − 1:   j = 1 → k = 0,   j = 5 → k = 4', why: 'Shift the index' },
        { expr: '∑_{j=1}^{5} j^2 = ∑_{k=0}^{4} (k + 1)^2', why: 'Substitute j = k + 1', end: true }
      ]
    },
    {
      id: 'sum-geo', sec: 'ch2.seq', title: 'A geometric sum', src: 'Rosen 2.4',
      statement: 'Evaluate $∑_{j=0}^{4} 2 · 3^j$.',
      steps: [
        { expr: geo.join(' + ') + ' = ' + geo.reduce((a, b) => a + b), why: 'Expand' },
        { expr: '(a r^{n+1} − a)/(r − 1) = (2·3^5 − 2)/(3 − 1) = (486 − 2)/2 = 242', why: 'Formula, a = 2, r = 3, n = 4', end: true }
      ]
    },
    {
      id: 'sum-double', sec: 'ch2.seq', title: 'A double sum', src: 'Revision · Q12', written: true,
      statement: 'Compute $∑_{i=0}^{3} ∑_{j=0}^{2} (3i + 2j)$.',
      steps: [
        { expr: '∑_{j=0}^{2} (3i + 2j) = 3i + (3i + 2) + (3i + 4) = 9i + 6', why: 'Inner sum (i fixed)' },
        { expr: '∑_{i=0}^{3} (9i + 6) = ' + dbl.join(' + '), why: 'Outer sum: i = 0, 1, 2, 3' },
        { expr: '= ' + dbl.reduce((a, b) => a + b), why: 'Add', end: true }
      ]
    }
  ]);

  /* ================================================================
     2.6  MATRICES
     ================================================================ */
  DS.add.lesson('ch2.mat', [
    { def: ['Matrix', 'A rectangular array of numbers; $m × n$ means $m$ rows and $n$ columns. **Square** when $m = n$. $A = [a_{ij}]$: $a_{ij}$ is in row $i$, column $j$.'] },
    { table: { head: ['Operation', 'Rule', 'Size rule'], math: [1], rows: [
      ['Sum', 'A + B = [a_{ij} + b_{ij}]', 'same size'],
      ['Product', 'c_{ij} = a_{i1}b_{1j} + a_{i2}b_{2j} + ⋯ + a_{ik}b_{kj}', '$(m × k)(k × n) = m × n$ — columns of the first = rows of the second'],
      ['Transpose', 'A^t = [a_{ji}]', 'rows become columns'],
      ['Power', 'A^r = A A ⋯ A', 'square only'],
      ['Identity', 'I_n: 1 on the diagonal', 'A I_n = I_m A = A']
    ] } },
    { warn: 'Matrix multiplication is **not commutative**: usually $AB ≠ BA$ (and one of them may not even be defined).' },
    { def: ['Symmetric', 'A square matrix with $A = A^t$ — the entries mirror across the main diagonal.'] },
    { ex: ['mat-product', 'mat-rosen-prod', 'mat-transpose'] },
    { h2: 'Zero–one matrices' },
    { p: 'Entries are 0 or 1 and we use Boolean arithmetic ($1 ∨ 1 = 1$).' },
    { table: { head: ['Operation', 'Entry (i, j)'], math: [0, 1], rows: [
      ['A ∨ B  (join)', 'a_{ij} ∨ b_{ij}'],
      ['A ∧ B  (meet)', 'a_{ij} ∧ b_{ij}'],
      ['A ⊙ B  (Boolean product)', '(a_{i1} ∧ b_{1j}) ∨ (a_{i2} ∧ b_{2j}) ∨ ⋯ ∨ (a_{ik} ∧ b_{kj})'],
      ['A^{[r]}  (Boolean power)', 'A ⊙ A ⊙ ⋯ ⊙ A']
    ] } },
    { tip: 'Join and meet work entry by entry; the Boolean product works **row × column**, exactly like ordinary multiplication — just with ∧ for × and ∨ for +.', title: 'Don’t mix them up' },
    { ar: 'الـ Boolean product بيتحسب صف في عمود زي الضرب العادي، مش خانة بخانة. نموذج الـ Revision غلط في النقطة دي.' },
    { ex: ['mat-rev13', 'mat-bool-rosen', 'mat-join-meet'] }
  ]);

  /* step-by-step product: one step per entry, highlighting row i and column j */
  function productSteps(A, B, nameA, nameB, bool) {
    const Cm = bool ? K.boolProd(A, B) : K.mul(A, B);
    const steps = [];
    const partial = Cm.map(r => r.map(() => '·'));
    Cm.forEach((row, i) => row.forEach((v, j) => {
      partial[i][j] = v;
      steps.push({
        mx: [M.M(A, null, { hl: [[i, null]] }), bool ? '⊙' : '·', M.M(B, null, { hl: [[null, j]] }), '=', M.M(partial.map(r => r.slice()), null, { hl: [[i, j]] })],
        why: '$c_{' + (i + 1) + (j + 1) + '} = ' + (bool ? K.boolTerms(A, B, i, j) : K.mulTerms(A, B, i, j)) + ' = ' + v + '$'
      });
    }));
    return { steps, C: Cm };
  }
  const A1 = [[1, 1], [2, 1]], B1 = [[2, 1], [1, 1]];
  const ab = productSteps(A1, B1, 'A', 'B'), ba = productSteps(B1, A1, 'B', 'A');
  const RA = [[1, 0, 4], [2, 1, 1], [3, 1, 0], [0, 2, 2]], RB = [[2, 4], [1, 1], [3, 0]];
  const rp = productSteps(RA, RB, 'A', 'B');
  const QA = [[1, 1], [0, 1]], QB = [[0, 1], [1, 0]];
  const qb = productSteps(QA, QB, 'A', 'B', true);
  const ZA = [[1, 0], [0, 1], [1, 0]], ZB = [[1, 1, 0], [0, 1, 1]];
  const zb = productSteps(ZA, ZB, 'A', 'B', true);
  const JA = [[1, 0, 1], [0, 1, 0]], JB = [[0, 1, 0], [1, 1, 0]];

  DS.add.problems([
    {
      id: 'mat-product', sec: 'ch2.mat', title: 'AB and BA', src: 'Lecture · Example 2',
      statement: 'Let $A = [[1, 1], [2, 1]]$ and $B = [[2, 1], [1, 1]]$. Find $AB$ and $BA$. Are they equal?',
      steps: [{ mx: [M.M(A1, 'A'), M.M(B1, 'B')], why: 'The matrices' }]
        .concat(ab.steps)
        .concat([{ mx: [M.M(ab.C, 'AB')], why: 'AB' }])
        .concat(ba.steps.map(s => Object.assign({}, s, { mx: [s.mx[0], '·', s.mx[2], '=', s.mx[4]] })))
        .concat([{ mx: [M.M(ab.C, 'AB', { eq: false }), '≠', M.M(ba.C, 'BA', { eq: false })], why: 'Compare', note: 'matrix multiplication is not commutative', end: true }])
    },
    {
      id: 'mat-rosen-prod', sec: 'ch2.mat', title: 'A 4×3 times a 3×2', src: 'Rosen 2.6 · Example 3',
      statement: 'Find $AB$ for $A = [[1, 0, 4], [2, 1, 1], [3, 1, 0], [0, 2, 2]]$ and $B = [[2, 4], [1, 1], [3, 0]]$.',
      steps: [{ text: '$A$ is $4 × 3$ and $B$ is $3 × 2$: the inner sizes match (3 = 3), so $AB$ is $4 × 2$.', why: 'Check the sizes' }]
        .concat(rp.steps)
        .concat([{ mx: [M.M(rp.C, 'AB')], why: 'Answer', end: true }])
    },
    {
      id: 'mat-transpose', sec: 'ch2.mat', title: 'Transpose and symmetry', src: 'Lecture example',
      statement: 'Find the transpose of $A = [[1, 2, 3], [4, 5, 6]]$. Is $S = [[1, 1, 0], [1, 0, 1], [0, 1, 0]]$ symmetric?',
      steps: [
        { mx: [M.M([[1, 2, 3], [4, 5, 6]], 'A', { eq: true }), '→', M.M(K.transpose([[1, 2, 3], [4, 5, 6]]), 'A^t')], why: 'Rows become columns', note: '2 × 3 becomes 3 × 2' },
        { mx: [M.M([[1, 1, 0], [1, 0, 1], [0, 1, 0]], 'S'), '=', M.M(K.transpose([[1, 1, 0], [1, 0, 1], [0, 1, 0]]), 'S^t', { eq: false })], why: 'Compare S with its transpose' },
        { text: '$S = S^t$, so $S$ is **symmetric**.', why: 'Conclusion', end: true }
      ]
    },
    {
      id: 'mat-rev13', sec: 'ch2.mat', title: 'Join, meet and Boolean product', src: 'Revision · Q13', written: true,
      statement: 'Let $A = [[1, 1], [0, 1]]$ and $B = [[0, 1], [1, 0]]$. Find (a) $A ∨ B$  (b) $A ∧ B$  (c) $A ⊙ B$.',
      steps: [
        { mx: [M.M(QA, 'A', { eq: false }), '∨', M.M(QB, 'B', { eq: false }), '=', M.M(K.join(QA, QB))], why: '(a) join — entry by entry with ∨' },
        { mx: [M.M(QA, 'A', { eq: false }), '∧', M.M(QB, 'B', { eq: false }), '=', M.M(K.meet(QA, QB))], why: '(b) meet — entry by entry with ∧' },
        { text: '(c) The Boolean product works **row × column**.', why: '(c) Boolean product' }
      ].concat(qb.steps, [
        { mx: [M.M(QA, 'A', { eq: false }), '⊙', M.M(QB, 'B', { eq: false }), '=', M.M(qb.C)], why: '(c) answer' },
        { warn: 'The revision sheet’s answer for (c) is $[[0, 1], [0, 0]]$ — that is the **meet** (entry by entry), not the Boolean product. The correct $A ⊙ B$ is $[[1, 1], [1, 0]]$.', why: 'Revision sheet slip', ar: 'إجابة الـ Revision لـ A ⊙ B غلط: اتحسبت خانة بخانة' }
      ])
    },
    {
      id: 'mat-bool-rosen', sec: 'ch2.mat', title: 'Boolean product of a 3×2 and a 2×3', src: 'Rosen 2.6 · Example 8',
      statement: 'Find $A ⊙ B$ for $A = [[1, 0], [0, 1], [1, 0]]$ and $B = [[1, 1, 0], [0, 1, 1]]$.',
      steps: zb.steps.concat([{ mx: [M.M(zb.C, 'A ⊙ B')], why: 'Answer', end: true }])
    },
    {
      id: 'mat-join-meet', sec: 'ch2.mat', title: 'Join and meet', src: 'Rosen 2.6 · Example 7',
      statement: 'Find the join and the meet of $A = [[1, 0, 1], [0, 1, 0]]$ and $B = [[0, 1, 0], [1, 1, 0]]$.',
      steps: [
        { mx: [M.M(JA, 'A', { eq: false }), '∨', M.M(JB, 'B', { eq: false }), '=', M.M(K.join(JA, JB))], why: 'Join: 1 if either entry is 1' },
        { mx: [M.M(JA, 'A', { eq: false }), '∧', M.M(JB, 'B', { eq: false }), '=', M.M(K.meet(JA, JB))], why: 'Meet: 1 only if both entries are 1', end: true }
      ]
    }
  ]);
})();
