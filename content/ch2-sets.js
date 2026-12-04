/* Chapter 2 — Sets, set operations & identities. */
(function () {
  const M = DS.make, K = DS.kit;
  const S = x => K.fmtSet(x);

  /* ================================================================
     2.1  SETS
     ================================================================ */
  DS.add.lesson('ch2.sets', [
    { def: ['Set', 'An **unordered** collection of distinct objects, its **elements**. $a ∈ S$: $a$ is an element of $S$; $a ∉ S$: it is not. Order and repetition do not matter: ${1, 3, 5} = {3, 5, 1} = {1, 3, 3, 5}$.'] },
    { p: 'Two ways to describe a set: **roster** $O = {1, 3, 5, 7, 9}$, or **set-builder** $O = {x ∈ ℤ⁺ | x < 10 ∧ x odd}$.' },
    { table: { head: ['Symbol', 'Set'], math: [0], rows: [['ℕ', 'natural numbers {0, 1, 2, …}'], ['ℤ', 'integers'], ['ℤ⁺', 'positive integers {1, 2, 3, …}'], ['ℚ', 'rationals {p/q | p, q ∈ ℤ, q ≠ 0}'], ['ℝ', 'real numbers'], ['[a, b], (a, b)', 'closed / open intervals']] } },
    { def: ['Empty set, singleton, cardinality', '$∅ = {}$ has no elements. ${∅}$ is **not** empty — it has one element, $∅$. $|S|$ is the number of distinct elements of a finite set.'] },
    { h2: 'Subsets' },
    { def: ['Subset', '$A ⊆ B$ iff every element of $A$ is in $B$: $∀x (x ∈ A → x ∈ B)$. $A ⊂ B$ (proper subset) when also $A ≠ B$. To show $A = B$, show $A ⊆ B$ and $B ⊆ A$.'] },
    { p: 'For every set $S$: $∅ ⊆ S$ (vacuously — $x ∈ ∅$ is always false) and $S ⊆ S$.' },
    { warn: '**∈ vs ⊆ is the classic trap.** $∅ ∈ {0}$ is false (∅ is not listed), but $∅ ⊆ {0}$ is true. ${0} ∈ {0}$ is false, ${0} ⊆ {0}$ is true. Ask: “is this thing **listed** inside?” for ∈, and “is **each element** of it inside?” for ⊆.' },
    { ar: '∈ يعني العنصر ده مكتوب جوه المجموعة بالظبط. ⊆ يعني كل عنصر من اللي على الشمال موجود في اليمين. ∅ مجموعة جزئية من أي مجموعة، لكنها مش عنصر إلا لو مكتوبة.' },
    { ex: ['sets-tf-mid26', 'sets-tf-revision', 'sets-cardinality'] },
    { h2: 'Power set and Cartesian product' },
    { def: ['Power set', '$P(S)$ is the set of **all subsets** of $S$, including $∅$ and $S$. If $|S| = n$ then $|P(S)| = 2^n$.'] },
    { def: ['Cartesian product', '$A × B = {(a, b) | a ∈ A ∧ b ∈ B}$ — ordered pairs, so $A × B ≠ B × A$ in general. $|A × B| = |A| · |B|$. Similarly $A_1 × A_2 × ⋯ × A_n$ is the set of ordered $n$-tuples.'] },
    { ex: ['sets-power', 'sets-power-mid26', 'sets-cart', 'sets-cart3'] }
  ]);

  const nested = [[], [[]], [[], [[]]]];  /* ∅, {∅}, {∅, {∅}} */
  const A2 = ['a', 'b', 'c'], B2 = ['x', 'y'], C2 = [0, 1];

  DS.add.problems([
    {
      id: 'sets-tf-mid26', sec: 'ch2.sets', title: '∈ or ⊆? Five statements', src: 'Mid 2026 · Q2B', written: true,
      statement: 'Determine whether each statement is true or false.',
      given: ['1. ∅ ∈ {0}', '2. {0} ⊂ ∅', '3. ∅ ∈ {∅}', '4. {∅} ⊂ {∅, {∅}}', '5. {x} ⊆ {x}'],
      steps: [
        { expr: '∅ ∈ {0}  —  F', why: '1. is ∅ listed?', note: 'the only element is 0' },
        { expr: '{0} ⊂ ∅  —  F', why: '2. subset of the empty set', note: '0 ∉ ∅, and ∅ has no proper subsets' },
        { expr: '∅ ∈ {∅}  —  T', why: '3. is ∅ listed?', note: 'yes — it is the only element' },
        { expr: '{∅} ⊂ {∅, {∅}}  —  T', why: '4. proper subset', note: '∅ is an element of the right side, and the sets differ' },
        { expr: '{x} ⊆ {x}  —  T', why: '5. every set is a subset of itself', end: true }
      ]
    },
    {
      id: 'sets-tf-revision', sec: 'ch2.sets', title: 'Element or subset? (13 statements)', src: 'Revision · Q1–Q2',
      statement: 'Determine whether each of these statements is true or false.',
      steps: [
        { lines: ['0 ∈ ∅  —  F', '{0} ⊂ ∅  —  F', '{0} ∈ {0}  —  F', '{∅} ⊆ {∅}  —  T', '∅ ∈ {0}  —  F', '∅ ⊂ {0}  —  T'], why: 'Q1', ar: '{0} ∈ {0} غلط لأن العنصر الوحيد هو 0 مش {0}' },
        { lines: ['∅ ∈ {∅}  —  T', '∅ ∈ {∅, {∅}}  —  T', '{∅} ∈ {∅}  —  F', '{∅} ⊂ {∅, {∅}}  —  T'], why: 'Q2 (1–4)' },
        { lines: ['{{∅}} ⊂ {{∅}, {∅}}  —  F', '{∅} ∈ {{∅}}  —  T', '{{∅}} ⊂ {∅, {∅}}  —  T'], why: 'Q2 (5–7)', note: '{{∅}, {∅}} = {{∅}} — repeats collapse, so it is not a PROPER subset' },
        { warn: 'The revision sheet marks Q2 #5 as **True**. But ${{∅}, {∅}}$ has only one distinct element, so it equals ${{∅}}$ — and no set is a *proper* subset of itself. With $⊆$ it would be true; with $⊂$ it is **false**.', why: 'Heads-up' }
      ]
    },
    {
      id: 'sets-cardinality', sec: 'ch2.sets', title: 'Cardinality of nested sets', src: 'Revision · Q4',
      statement: 'What is the cardinality of each set: $∅$, ${∅}$, ${∅, {∅}}$, ${∅, {∅}, {∅, {∅}}}$?',
      steps: [
        { expr: '|∅| = 0', why: 'no elements' },
        { expr: '|{∅}| = 1', why: 'one element: ∅' },
        { expr: '|{∅, {∅}}| = 2', why: 'elements: ∅ and {∅}' },
        { expr: '|{∅, {∅}, {∅, {∅}}}| = 3', why: 'count the top-level commas', note: 'an element that is itself a set counts as one element', end: true }
      ]
    },
    {
      id: 'sets-power', sec: 'ch2.sets', title: 'Power set of {0, 1, 2}', src: 'Lecture example',
      statement: 'Find the power set of $S = {0, 1, 2}$ and its size.',
      steps: [
        { expr: 'P(S) has 2^3 = 8 elements', why: '$|P(S)| = 2^{|S|}$' },
        { lines: ['size 0:  ∅', 'size 1:  {0}, {1}, {2}', 'size 2:  {0, 1}, {0, 2}, {1, 2}', 'size 3:  {0, 1, 2}'], why: 'List subsets by size' },
        { expr: 'P(S) = ' + S(K.powerSet([0, 1, 2])), why: 'Answer', end: true }
      ]
    },
    {
      id: 'sets-power-mid26', sec: 'ch2.sets', title: 'Power set of a set of sets', src: 'Mid 2026 · Q3B', written: true,
      statement: 'Find $P(A)$ where $A = {∅, {∅}, {∅, {∅}}}$.',
      steps: [
        { lines: ['a = ∅', 'b = {∅}', 'c = {∅, {∅}}'], why: 'Name the 3 elements', ar: 'سمّي العناصر بحروف عشان متتلخبطش في الأقواس' },
        { expr: '|P(A)| = 2^3 = 8', why: 'Count' },
        { lines: ['∅,  {a},  {b},  {c}', '{a, b},  {a, c},  {b, c}', '{a, b, c}'], why: 'Subsets in letters' },
        { lines: K.powerSet(nested).map(x => K.fmtEl(x).replace(/^∅$/, '∅')), why: 'Substitute back' },
        { warn: 'If the question instead asks whether ${∅, {∅}, {∅, {∅}}}$ **is** a power set: no — a power set always has $2^n$ elements, and 3 is not a power of 2.', why: 'Also note' }
      ]
    },
    {
      id: 'sets-cart', sec: 'ch2.sets', title: 'A × B vs B × A', src: 'Lecture example',
      statement: 'Let $A = {1, 2}$ and $B = {a, b, c}$. Find $A × B$ and $B × A$.',
      steps: [
        { expr: '|A × B| = |A| · |B| = 2 · 3 = 6', why: 'Size first' },
        { expr: 'A × B = ' + K.fmtPairs(K.cartesian([1, 2], ['a', 'b', 'c'])), why: 'First from A, second from B' },
        { expr: 'B × A = ' + K.fmtPairs(K.cartesian(['a', 'b', 'c'], [1, 2])), why: 'First from B, second from A' },
        { text: '$(1, a) ∈ A × B$ but $(1, a) ∉ B × A$, so $A × B ≠ B × A$.', why: 'Order matters', end: true }
      ]
    },
    {
      id: 'sets-cart3', sec: 'ch2.sets', title: 'Products of three sets', src: 'Revision · Q5',
      statement: 'Let $A = {a, b, c}$, $B = {x, y}$, $C = {0, 1}$. Find $A × B × C$, $C × B × A$, $C × A × B$, $B × B × B$.',
      steps: [
        { expr: '|A × B × C| = 3 · 2 · 2 = 12', why: 'Size' },
        { lines: [K.fmtPairs(K.cartesian(A2, B2, C2).slice(0, 6)).slice(0, -1) + ',', K.fmtPairs(K.cartesian(A2, B2, C2).slice(6)).slice(1)], why: 'A × B × C' },
        { lines: [K.fmtPairs(K.cartesian(C2, B2, A2).slice(0, 6)).slice(0, -1) + ',', K.fmtPairs(K.cartesian(C2, B2, A2).slice(6)).slice(1)], why: 'C × B × A' },
        { lines: [K.fmtPairs(K.cartesian(C2, A2, B2).slice(0, 6)).slice(0, -1) + ',', K.fmtPairs(K.cartesian(C2, A2, B2).slice(6)).slice(1)], why: 'C × A × B' },
        { expr: 'B × B × B = ' + K.fmtPairs(K.cartesian(B2, B2, B2)), why: 'B × B × B — 2³ = 8 triples', end: true }
      ]
    }
  ]);

  /* ================================================================
     2.2  SET OPERATIONS & IDENTITIES
     ================================================================ */
  DS.add.lesson('ch2.setops', [
    { table: { head: ['Operation', 'Symbol', 'Contains x when', 'Logic'], math: [1, 3], rows: [
      ['Union', 'A ∪ B', '$x$ is in $A$ **or** in $B$ (or both)', 'x ∈ A ∨ x ∈ B'],
      ['Intersection', 'A ∩ B', '$x$ is in both', 'x ∈ A ∧ x ∈ B'],
      ['Difference', 'A − B', '$x$ is in $A$ but not in $B$', 'x ∈ A ∧ x ∉ B'],
      ['Complement', '~A', '$x$ is in $U$ but not in $A$', 'x ∉ A'],
      ['Symmetric difference', 'A ⊕ B', 'in exactly one of them', 'x ∈ A ⊕ x ∈ B']
    ] } },
    { p: 'Sets are **disjoint** when $A ∩ B = ∅$. For finite sets: $|A ∪ B| = |A| + |B| − |A ∩ B|$ (inclusion–exclusion). $A − B$ is also called the complement of $B$ with respect to $A$.' },
    { viz: { venn: { sets: ['A', 'B'], expr: 'A ⊕ B', items: { A: [1, 2, 3], B: [2, 3, 4] } } } },
    { ex: ['setops-venn', 'setops-quiz14'] },
    { h2: 'Set identities' },
    { p: 'Every logical equivalence gives a set identity: replace $∨$ by $∪$, $∧$ by $∩$, $¬$ by complement, $T$ by $U$, $F$ by $∅$.' },
    { table: { head: ['Law', 'Identity'], math: [1], rows: [
      ['Identity', 'A ∩ U = A,   A ∪ ∅ = A'], ['Domination', 'A ∪ U = U,   A ∩ ∅ = ∅'], ['Idempotent', 'A ∪ A = A,   A ∩ A = A'],
      ['Complementation', '~{~A} = A'], ['Commutative', 'A ∪ B = B ∪ A,   A ∩ B = B ∩ A'], ['Associative', 'A ∪ (B ∪ C) = (A ∪ B) ∪ C'],
      ['Distributive', 'A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)'], ['De Morgan', '~{A ∩ B} = ~A ∪ ~B,   ~{A ∪ B} = ~A ∩ ~B'],
      ['Absorption', 'A ∪ (A ∩ B) = A,   A ∩ (A ∪ B) = A'], ['Complement', 'A ∪ ~A = U,   A ∩ ~A = ∅']
    ] } },
    { h2: 'Three ways to prove an identity' },
    { ol: ['**Set-builder notation + logical equivalences** — rewrite membership as a logical statement and use the laws of logic.', '**Membership table** — like a truth table with 1 = “in the set”, 0 = “not in”. The two columns must match.', '**Double inclusion** — show each side is a subset of the other.'] },
    { warn: 'In the lecture’s element proof, lines like “$x ∈ A ∩ x ∈ B$” mix symbols: between *statements* you need the logical $∧$ and $∨$; $∩$ and $∪$ go between *sets*. Write “$x ∈ A ∧ x ∈ B$”.' },
    { ex: ['setops-dist-builder', 'setops-membership', 'setops-demorgan'] }
  ]);

  const Av = [1, 2, 3, 4, 7], Bv = [0, 3, 5, 7, 9], Cv = [1, 2];
  const items2 = { A: Av, B: Bv };
  const vstep = (expr, why, note) => ({ venn: { sets: ['A', 'B'], expr, items: items2 }, why: why + ':  ' + K.show(expr, 'set').replace(/~/g, '') + ' = ' + S(M.sorted(K.setExpr(expr, { A: Av, B: Bv }))), note });
  const mem = M.membership(['A', 'B', 'C'], ['B ∪ C', 'A ∩ (B ∪ C)', 'A ∩ B', 'A ∩ C', '(A ∩ B) ∪ (A ∩ C)'], { key: [4, 7] });

  DS.add.problems([
    {
      id: 'setops-venn', sec: 'ch2.setops', title: 'Operations on a Venn diagram', src: 'Lecture example',
      statement: 'Let $A = {1, 2, 3, 4, 7}$, $B = {0, 3, 5, 7, 9}$, $C = {1, 2}$. Find $A ∪ B$, $A ∩ B$, $A − B$, $B − A$, $A ⊕ B$. Is $C ⊆ A$? Are $B$ and $C$ disjoint?',
      steps: [
        vstep('A ∪ B', 'Union'),
        vstep('A ∩ B', 'Intersection'),
        vstep('A − B', 'Difference'),
        vstep('B − A', 'Difference'),
        vstep('A ⊕ B', 'Symmetric difference', '= (A − B) ∪ (B − A)'),
        { expr: 'C = {1, 2} ⊆ A', why: 'Subset?', note: '1 ∈ A and 2 ∈ A' },
        { expr: 'B ∩ C = ∅', why: 'Disjoint?', note: 'so B and C are disjoint', end: true }
      ]
    },
    {
      id: 'setops-quiz14', sec: 'ch2.setops', title: '(A − B) ∪ (B − A)', src: 'Quiz 2024 · Q14',
      statement: 'Let $A = {1, 2, 3}$ and $B = {2, 3, 4}$. What is $(A − B) ∪ (B − A)$?',
      steps: [
        { expr: 'A − B = {1}', why: 'in A, not in B' },
        { expr: 'B − A = {4}', why: 'in B, not in A' },
        { venn: { sets: ['A', 'B'], expr: '(A − B) ∪ (B − A)', items: { A: [1, 2, 3], B: [2, 3, 4] } }, why: 'Union of the two' },
        { expr: '(A − B) ∪ (B − A) = {1, 4}', why: 'Answer (option B)', note: 'this is the symmetric difference A ⊕ B', end: true }
      ]
    },
    {
      id: 'setops-dist-builder', sec: 'ch2.setops', title: 'Distributive law with set-builder notation', src: 'Mid 2023 · Q2A', written: true,
      statement: 'Use set builder notation and logical equivalences to prove the second distributive law: $A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)$.',
      steps: [
        { expr: 'A ∩ (B ∪ C) = {x | x ∈ A ∩ (B ∪ C)}', why: 'Set-builder notation' },
        { expr: '= {x | x ∈ A ∧ x ∈ (B ∪ C)}', why: 'Definition of intersection' },
        { expr: '= {x | x ∈ A ∧ (x ∈ B ∨ x ∈ C)}', why: 'Definition of union' },
        { expr: '= {x | (x ∈ A ∧ x ∈ B) ∨ (x ∈ A ∧ x ∈ C)}', why: 'Distributive law (logic)', note: 'p ∧ (q ∨ r) ≡ (p ∧ q) ∨ (p ∧ r)' },
        { expr: '= {x | x ∈ (A ∩ B) ∨ x ∈ (A ∩ C)}', why: 'Definition of intersection' },
        { expr: '= {x | x ∈ (A ∩ B) ∪ (A ∩ C)}', why: 'Definition of union' },
        { expr: '= (A ∩ B) ∪ (A ∩ C)', why: 'Set-builder notation', end: true },
        { warn: 'Between statements use $∧ / ∨$ (logic); between sets use $∩ / ∪$. The lecture slide writes “$x ∈ A ∩ x ∈ B$” — in the exam write $∧$.', why: 'Notation', ar: 'بين العبارات المنطقية استخدم ∧ و ∨، وبين المجموعات ∩ و ∪' }
      ]
    },
    {
      id: 'setops-membership', sec: 'ch2.setops', title: 'Distributive law by membership table', src: 'Lecture example',
      statement: 'Use a membership table to show that $A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)$.',
      steps: [
        { text: '1 = the element is in the set, 0 = it is not. Three sets → $2^3 = 8$ rows.', why: 'Set-up' }
      ].concat(M.rows(mem, (i, r) => 'A ' + r[0] + ' · B ' + r[1] + ' · C ' + r[2]), [
        { text: 'The columns for $A ∩ (B ∪ C)$ and $(A ∩ B) ∪ (A ∩ C)$ are identical.', why: 'Compare' },
        { expr: '∴ A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)', why: 'Conclusion', end: true }
      ])
    },
    {
      id: 'setops-demorgan', sec: 'ch2.setops', title: 'De Morgan’s law for sets', src: 'Rosen 2.2',
      statement: 'Prove that $~{A ∩ B} = ~A ∪ ~B$.',
      steps: [
        { venn: { sets: ['A', 'B'], expr: '~(A ∩ B)' }, why: 'Picture the left side' },
        { expr: '~{A ∩ B} = {x | x ∉ A ∩ B}', why: 'Definition of complement' },
        { expr: '= {x | ¬(x ∈ A ∧ x ∈ B)}', why: 'Definition of intersection' },
        { expr: '= {x | ¬(x ∈ A) ∨ ¬(x ∈ B)}', why: 'De Morgan (logic)' },
        { expr: '= {x | x ∈ ~A ∨ x ∈ ~B}', why: 'Definition of complement' },
        { expr: '= {x | x ∈ ~A ∪ ~B} = ~A ∪ ~B', why: 'Definition of union', end: true }
      ]
    }
  ]);
})();
