/* Chapter 1 — Propositions, applications, equivalences. */
(function () {
  const M = DS.make, K = DS.kit;
  /* "Row k: p = T, q = F" labels for truth-table reveal steps */
  const rowWhy = tbl => (i, r) => tbl.vars.map((v, k) => v + ' = ' + r[k]).join(', ');

  /* ================================================================
     1.1  PROPOSITIONS & CONNECTIVES
     ================================================================ */
  const connectives = M.truth(['p', 'q'], ['¬p', 'p ∧ q', 'p ∨ q', 'p ⊕ q', 'p → q', 'p ↔ q'], { key: [] });

  DS.add.lesson('ch1.prop', [
    { p: 'Logic is the study of valid reasoning. Its building block is the **proposition**.' },
    { def: ['Proposition', 'A declarative sentence that is either **true** or **false**, but not both. We name propositions with letters $p, q, r, s$ and write the truth values as $T$ and $F$.'] },
    { table: { head: ['Sentence', 'Proposition?'], rows: [
      ['$2 + 3 = 5$', 'Yes — true'],
      ['$5 − 2 = 1$', 'Yes — false'],
      ['Cairo is the capital of Egypt.', 'Yes — true'],
      ['What time is it?', 'No — a question'],
      ['Read this carefully.', 'No — a command'],
      ['$x + 3 = 7$', 'No — depends on $x$ (it becomes one once $x$ is given)']
    ] } },
    { h2: 'Logical connectives' },
    { p: 'Compound propositions are built from simpler ones with connectives:' },
    { table: { head: ['Connective', 'Symbol', 'Read', 'True exactly when'], math: [1], rows: [
      ['Negation', '¬p', '“not p”', '$p$ is false'],
      ['Conjunction', 'p ∧ q', '“p and q”', 'both are true'],
      ['Disjunction (inclusive or)', 'p ∨ q', '“p or q”', 'at least one is true'],
      ['Exclusive or', 'p ⊕ q', '“p or q, not both”', 'exactly one is true'],
      ['Conditional (implication)', 'p → q', '“if p then q”', 'every case **except** $p = T, q = F$'],
      ['Biconditional', 'p ↔ q', '“p if and only if q”', '$p$ and $q$ have the same value']
    ] } },
    { viz: { tbl: connectives } },
    { tip: 'A conditional with a false hypothesis is **true** ("vacuously true"). $p → q$ is false in one row only: $T → F$.' },
    { ar: 'الجملة الشرطية p → q غلط في حالة واحدة بس: لما الشرط صح والنتيجة غلط. لو الشرط غلط تبقى صح دايمًا.' },
    { h2: 'Many ways to say p → q' },
    { list: ['if $p$, then $q$ · $p$ implies $q$', '$q$ if $p$ · $q$ when $p$ · **$q$ whenever $p$**', '**$p$ only if $q$** · $q$ unless $¬p$', '$p$ is sufficient for $q$ · $q$ is necessary for $p$', '$q$ follows from $p$'] },
    { tip: '“$p$ only if $q$” is $p → q$, **not** $q → p$. And in “$q$ whenever $p$”, the hypothesis is the part after *whenever*.' },
    { h2: 'Converse, inverse, contrapositive' },
    { table: { head: ['Name', 'Form', 'Equivalent to p → q?'], math: [1], rows: [
      ['Conditional', 'p → q', '—'],
      ['Converse', 'q → p', 'No'],
      ['Inverse', '¬p → ¬q', 'No (but ≡ converse)'],
      ['Contrapositive', '¬q → ¬p', '**Yes**']
    ] } },
    { ex: ['prop-cond-table', 'prop-cci-rain', 'prop-final20-cc'] },
    { h2: 'Precedence and truth tables' },
    { p: 'Operators bind in this order: $¬$, then $∧$, then $∨$, then $→$, then $↔$. So $p ∧ q ∨ r$ means $(p ∧ q) ∨ r$, and $¬q → p ∨ ¬a$ means $¬q → (p ∨ ¬a)$. When in doubt, write the parentheses.' },
    { p: 'A truth table with $n$ variables has $2^n$ rows. List them systematically (TT…T first) and add one column per sub-formula, innermost first.' },
    { ex: ['prop-tt-final', 'prop-translate'] }
  ]);

  const cond = M.truth(['p', 'q'], ['p → q', 'q → p', '¬p → ¬q', '¬q → ¬p'], { key: [2, 5] });
  const finalT = M.truth(['p', 'q', 'r'], ['¬q', 'p ∧ ¬q', 'r ∨ q', '(p ∧ ¬q) → (r ∨ q)']);

  DS.add.problems([
    {
      id: 'prop-cond-table', sec: 'ch1.prop', title: 'Conditional vs. converse, inverse, contrapositive',
      statement: 'Build one truth table for $p → q$, its converse, inverse and contrapositive. Which pairs are equivalent?',
      steps: M.rows(cond, rowWhy(cond)).concat([
        { text: 'Columns $p → q$ and $¬q → ¬p$ match in every row.', why: 'Compare', note: 'p → q  ≡  ¬q → ¬p', ar: 'العكس النقيض (contrapositive) دايمًا مكافئ للجملة الأصلية' },
        { text: 'The converse $q → p$ and the inverse $¬p → ¬q$ match each other — but not the original (row 2 vs. row 3).', why: 'Compare' },
        { expr: '∴ p → q ≡ ¬q → ¬p   and   q → p ≡ ¬p → ¬q', why: 'Conclusion', end: true }
      ])
    },
    {
      id: 'prop-cci-rain', sec: 'ch1.prop', title: 'Converse, inverse, contrapositive in words', src: 'Lecture · Quiz 1',
      statement: 'Give the contrapositive, the converse and the inverse of: “The home team wins whenever it is raining.”',
      steps: [
        { text: '“$q$ whenever $p$” means “if $p$ then $q$” — the condition is the part after *whenever*.', why: 'Read the sentence', ar: 'whenever = كلما. اللي بعدها هو الشرط (p).' },
        { lines: ['p : it is raining', 'q : the home team wins'], why: 'Name the parts' },
        { expr: 'p → q', why: 'The statement', note: 'If it is raining, then the home team wins.' },
        { text: '**Contrapositive** $¬q → ¬p$: If the home team does not win, then it is not raining.', why: 'Contrapositive', ar: 'ده الوحيد المكافئ للأصل' },
        { text: '**Converse** $q → p$: If the home team wins, then it is raining.', why: 'Converse' },
        { text: '**Inverse** $¬p → ¬q$: If it is not raining, then the home team does not win.', why: 'Inverse' },
        { text: 'Only the contrapositive says the same thing as the original.', why: 'Remember', end: true }
      ]
    },
    {
      id: 'prop-final20-cc', sec: 'ch1.prop', title: 'Converse & contrapositive — five sentences', src: 'Final 2020 · Q1A', written: true,
      statement: 'State the converse and contrapositive of each conditional statement.',
      given: ['a) If it snows today, I will ski tomorrow.', 'b) I come to class whenever there is going to be a quiz.', 'c) If it snows tonight, then I will stay at home.', 'd) I go to the beach whenever it is a sunny summer day.', 'e) When I stay up late, it is necessary that I sleep until noon.'],
      steps: [
        { text: 'For each one: find the hypothesis $p$ and the conclusion $q$, then converse = $q → p$, contrapositive = $¬q → ¬p$.', why: 'Plan' },
        { lines: ['Converse: If I ski tomorrow, then it snowed today.', 'Contrapositive: If I do not ski tomorrow, then it did not snow today.'], why: 'a) p = it snows today, q = I ski tomorrow' },
        { lines: ['Converse: If I come to class, then there is going to be a quiz.', 'Contrapositive: If I do not come to class, then there is not going to be a quiz.'], why: 'b) p = there is a quiz (after “whenever”)', ar: 'خلي بالك: الشرط هو «there is going to be a quiz»' },
        { lines: ['Converse: If I stay at home, then it snows tonight.', 'Contrapositive: If I do not stay at home, then it does not snow tonight.'], why: 'c) p = it snows tonight' },
        { lines: ['Converse: If I go to the beach, then it is a sunny summer day.', 'Contrapositive: If I do not go to the beach, then it is not a sunny summer day.'], why: 'd) p = it is a sunny summer day' },
        { lines: ['Converse: If I sleep until noon, then I stayed up late.', 'Contrapositive: If I do not sleep until noon, then I did not stay up late.'], why: 'e) p = I stay up late', note: '“q is necessary for p” means p → q' }
      ]
    },
    {
      id: 'prop-tt-final', sec: 'ch1.prop', title: 'Truth table with three variables', src: 'Final 2020 · Q1B', written: true,
      statement: 'Construct a truth table for $(p ∧ ¬q) → (r ∨ q)$.',
      steps: [
        { text: '3 variables → $2^3 = 8$ rows. Columns: $¬q$, then $p ∧ ¬q$, then $r ∨ q$, then the conditional.', why: 'Plan' }
      ].concat(M.rows(finalT, rowWhy(finalT)), [
        { text: 'The conditional is false only in the row $p = T, q = F, r = F$ — there $p ∧ ¬q$ is T and $r ∨ q$ is F.', why: 'Read the table' },
        { expr: '∴ (p ∧ ¬q) → (r ∨ q) is a contingency', why: 'Conclusion', note: 'neither a tautology nor a contradiction', end: true }
      ])
    },
    {
      id: 'prop-translate', sec: 'ch1.prop', title: 'From symbols to English', src: 'Lecture example',
      statement: 'Let $p$: “Mathematicians are generous” and $q$: “Spiders hate algebra”. Write in English: i) $p ∨ ¬q$  ii) $¬(q ∧ p)$  iii) $¬p → q$  iv) $¬p ↔ ¬q$',
      steps: [
        { expr: 'p ∨ ¬q', why: 'i) disjunction', note: 'Mathematicians are generous or spiders do not hate algebra (or both).' },
        { expr: '¬(q ∧ p)', why: 'ii) negation of a conjunction', note: 'It is not the case that spiders hate algebra and mathematicians are generous.' },
        { expr: '¬p → q', why: 'iii) conditional', note: 'If mathematicians are not generous, then spiders hate algebra.' },
        { expr: '¬p ↔ ¬q', why: 'iv) biconditional', note: 'Mathematicians are not generous if and only if spiders do not hate algebra.' }
      ]
    }
  ]);

  /* ================================================================
     1.3  APPLICATIONS
     ================================================================ */
  const a = K.bits('0110110110'), b = K.bits('1100011101');
  const grp = x => K.groupBits(x, [2, 4, 4]);
  const bitsT = M.table(['', 'bit string'], [
    ['a', grp(a)], ['b', grp(b)],
    ['a OR b', grp(K.bitOp(a, b, 'or'))], ['a AND b', grp(K.bitOp(a, b, 'and'))], ['a XOR b', grp(K.bitOp(a, b, 'xor'))]
  ], { key: [1] });

  DS.add.lesson('ch1.apps', [
    { h2: 'Translating English sentences' },
    { p: 'Natural language is ambiguous; logic is not. To translate, (1) pick a letter for each simple proposition, (2) find the connectives — watch for *only if*, *unless*, *whenever*, *but* (= and).' },
    { ex: ['apps-translate'] },
    { h2: 'System specifications' },
    { def: ['Consistent', 'A set of specifications is consistent if **one** assignment of truth values makes all of them true at the same time. Otherwise no system could satisfy them.'] },
    { ex: ['apps-specs'] },
    { h2: 'Logic and bit operations' },
    { p: 'Computers store information as bits (0 / 1). Treat 1 as T and 0 as F: OR, AND, XOR are $∨, ∧, ⊕$ applied bit by bit to strings of equal length.' },
    { table: { head: ['x', 'y', 'x ∨ y (OR)', 'x ∧ y (AND)', 'x ⊕ y (XOR)'], math: [0, 1, 2, 3, 4], rows: [['0', '0', '0', '0', '0'], ['0', '1', '1', '0', '1'], ['1', '0', '1', '0', '1'], ['1', '1', '1', '1', '0']] } },
    { ex: ['apps-bits'] },
    { h2: 'Logic circuits' },
    { p: 'An inverter computes $¬p$, an OR gate $p ∨ q$, an AND gate $p ∧ q$. To find a circuit’s output, write the expression at each gate output, from the inputs toward the output.' }
  ]);

  DS.add.problems([
    {
      id: 'apps-translate', sec: 'ch1.apps', title: 'Translate a sentence', src: 'Rosen 1.2',
      statement: 'Translate: “You can access the Internet from campus only if you are a computer science major or you are not a freshman.”',
      steps: [
        { lines: ['a : you can access the Internet from campus', 'c : you are a computer science major', 'f : you are a freshman'], why: 'Name the simple propositions' },
        { text: '“$X$ only if $Y$” means $X → Y$. Here $X$ is $a$ and $Y$ is “$c$ or not $f$”.', why: 'Find the connective', ar: 'only if = الشرط اللازم، يعني a → (…) مش العكس' },
        { expr: 'a → (c ∨ ¬f)', why: 'Translation', end: true }
      ]
    },
    {
      id: 'apps-specs', sec: 'ch1.apps', title: 'Are these specifications consistent?', src: 'Lecture example',
      statement: 'Determine whether these system specifications are consistent: “The diagnostic message is stored in the buffer or it is retransmitted.” “The diagnostic message is not stored in the buffer.” “If the diagnostic message is stored in the buffer, then it is retransmitted.”',
      steps: [
        { lines: ['p : the message is stored in the buffer', 'q : the message is retransmitted'], why: 'Name the parts' },
        { lines: ['p ∨ q', '¬p', 'p → q'], why: 'Write the specifications' },
        { text: 'For $¬p$ to be true, $p$ must be **F**.', why: 'Spec 2' },
        { text: 'Then $p ∨ q$ is true only if $q$ is **T**.', why: 'Spec 1' },
        { text: 'With $p = F$, $p → q$ is true (false hypothesis).', why: 'Spec 3' },
        { expr: '∴ consistent: all three are true when p = F, q = T', why: 'Conclusion', end: true }
      ]
    },
    {
      id: 'apps-bits', sec: 'ch1.apps', title: 'Bitwise OR, AND, XOR', src: 'Lecture example',
      statement: 'Find the bitwise OR, bitwise AND and bitwise XOR of the bit strings 01 1011 0110 and 11 0001 1101.',
      steps: [
        { tbl: bitsT, row: 0, why: 'First string' },
        { tbl: bitsT, row: 1, why: 'Second string' },
        { tbl: bitsT, row: 2, why: 'OR: 1 if either bit is 1' },
        { tbl: bitsT, row: 3, why: 'AND: 1 only if both bits are 1' },
        { tbl: bitsT, row: 4, why: 'XOR: 1 if the bits differ' }
      ]
    }
  ]);

  /* ================================================================
     1.4  PROPOSITIONAL EQUIVALENCES
     ================================================================ */
  DS.add.lesson('ch1.equiv', [
    { def: ['Tautology · Contradiction · Contingency', 'A compound proposition that is **always true** is a tautology (e.g. $p ∨ ¬p$); **always false** is a contradiction (e.g. $p ∧ ¬p$); anything else is a contingency.'] },
    { def: ['Logically equivalent', '$A ≡ B$ when $A ↔ B$ is a tautology — the two columns of a truth table agree in every row.'] },
    { p: 'Two ways to prove $A ≡ B$: a **truth table** (mechanical, but $2^n$ rows), or a **chain of laws** — start from one side and rewrite it, one law per line, until you reach the other side.' },
    { h2: 'The laws you need' },
    { table: { head: ['Law', 'Equivalence', ''], math: [1], rows: [
      ['Identity', 'p ∧ T ≡ p,   p ∨ F ≡ p', ''],
      ['Domination', 'p ∨ T ≡ T,   p ∧ F ≡ F', ''],
      ['Idempotent', 'p ∨ p ≡ p,   p ∧ p ≡ p', ''],
      ['Double negation', '¬(¬p) ≡ p', ''],
      ['Commutative', 'p ∨ q ≡ q ∨ p,   p ∧ q ≡ q ∧ p', ''],
      ['Associative', '(p ∨ q) ∨ r ≡ p ∨ (q ∨ r)', 'same for ∧'],
      ['Distributive', 'p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r)', 'and with ∧, ∨ swapped'],
      ['De Morgan', '¬(p ∧ q) ≡ ¬p ∨ ¬q,   ¬(p ∨ q) ≡ ¬p ∧ ¬q', ''],
      ['Absorption', 'p ∨ (p ∧ q) ≡ p,   p ∧ (p ∨ q) ≡ p', ''],
      ['Negation (complement)', 'p ∨ ¬p ≡ T,   p ∧ ¬p ≡ F', ''],
      ['Implication', 'p → q ≡ ¬p ∨ q', '**the most used**'],
      ['Contrapositive', 'p → q ≡ ¬q → ¬p', ''],
      ['Biconditional', 'p ↔ q ≡ (p → q) ∧ (q → p)', ''],
      ['', '(p → q) ∧ (p → r) ≡ p → (q ∧ r)', 'Rosen table 7'],
      ['', '(p → r) ∧ (q → r) ≡ (p ∨ q) → r', ''],
      ['', 'p → (q → r) ≡ (p ∧ q) → r', 'exportation'],
      ['', '¬(p → q) ≡ p ∧ ¬q', ''],
      ['', 'p ⊕ q ≡ (p ∨ q) ∧ ¬(p ∧ q)', '']
    ] } },
    { tip: 'In the midterm (Q1A every year) you must prove an equivalence **“using Rules”**: write one law per line and name it. Swapping the order of terms is a separate step — the **commutative** law — so name it too.', title: 'Exam pattern' },
    { ar: 'سؤال التكافؤ بييجي في Q1A كل سنة. ابدأ من الطرف الأصعب، وحوّل كل → لـ ¬ و ∨ بقانون الـ Implication، واكتب اسم القانون جنب كل سطر.' },
    { ex: ['eq-mid25a', 'eq-nfcai25a', 'eq-mid26c', 'eq-fci-c'] },
    { h2: 'Tautology or not?' },
    { ex: ['eq-taut-pqp', 'eq-ex4', 'eq-classify-6', 'eq-classify-7', 'eq-mid23-a'] },
    { h2: 'More equivalence chains' },
    { ex: ['eq-neg-imp', 'eq-ex3', 'eq-quiz3-1', 'eq-quiz3-2', 'eq-assoc-false'] },
    { h2: 'Satisfiability' },
    { def: ['Satisfiable', 'Some assignment of truth values makes the proposition true. It is **unsatisfiable** when every assignment makes it false (i.e. its negation is a tautology).'] },
    { ex: ['eq-sat'] }
  ]);

  const t6 = M.truth(['p', 'q'], ['p → q', 'p ∧ q', '(p → q) → (p ∧ q)']);
  const t7 = M.truth(['p', 'q'], ['¬p ∧ q', 'p ∨ ¬q', '(¬p ∧ q) ∧ (p ∨ ¬q)']);
  const tnp = M.truth(['p'], ['¬p', '¬p ∨ p']);
  const tas = M.truth(['p', 'q', 'r'], ['q → r', 'p → (q → r)', 'p → q', '(p → q) → r'], { key: [4, 6] });
  const tasMark = tas.raw.map((r, i) => (r[4] !== r[6] ? i : -1)).filter(i => i >= 0);
  const tsat = M.truth(['p', 'q', 'r'], ['p ∨ ¬q', 'q ∨ ¬r', 'r ∨ ¬p', '(p ∨ ¬q) ∧ (q ∨ ¬r) ∧ (r ∨ ¬p)']);
  const tsatMark = tsat.raw.map((r, i) => (r[6] ? i : -1)).filter(i => i >= 0);

  DS.add.problems([
    {
      id: 'eq-mid25a', sec: 'ch1.equiv', title: 'Equivalence by rules', src: 'Mid 2025 · Q1A', written: true,
      statement: 'Prove that the following compound propositions are logically equivalent using rules: $((¬p ∧ a) → q) ≡ (¬q → p ∨ ¬a)$',
      steps: [
        { text: 'By precedence, the right side means $¬q → (p ∨ ¬a)$. We start from the left side.', why: 'Plan', ar: 'خد بالك: ∨ أقوى من →، فالطرف اليمين معناه ¬q → (p ∨ ¬a)' },
        { expr: '(¬p ∧ a) → q', why: 'Start (left side)' },
        { expr: '≡ ¬(¬p ∧ a) ∨ q', why: 'Implication law', note: 'A → B ≡ ¬A ∨ B' },
        { expr: '≡ (¬¬p ∨ ¬a) ∨ q', why: 'De Morgan', note: '¬(A ∧ B) ≡ ¬A ∨ ¬B' },
        { expr: '≡ (p ∨ ¬a) ∨ q', why: 'Double negation', note: '¬¬p ≡ p' },
        { expr: '≡ q ∨ (p ∨ ¬a)', why: 'Commutative law' },
        { expr: '≡ ¬¬q ∨ (p ∨ ¬a)', why: 'Double negation', note: 'q ≡ ¬¬q' },
        { expr: '≡ ¬q → (p ∨ ¬a)', why: 'Implication law', note: '¬A ∨ B ≡ A → B with A = ¬q' },
        { expr: '∴ ((¬p ∧ a) → q) ≡ (¬q → p ∨ ¬a)', why: 'Conclusion', end: true }
      ]
    },
    {
      id: 'eq-nfcai25a', sec: 'ch1.equiv', title: 'Distributing over implications', src: 'NFCAI Mid 2025 · Q1A', written: true,
      statement: 'Show that $(p → q) ∧ (p → r)$ and $p → (q ∧ r)$ are logically equivalent using rules.',
      steps: [
        { expr: '(p → q) ∧ (p → r)', why: 'Start' },
        { expr: '≡ (¬p ∨ q) ∧ (¬p ∨ r)', why: 'Implication law (twice)', note: 'A → B ≡ ¬A ∨ B' },
        { expr: '≡ ¬p ∨ (q ∧ r)', why: 'Distributive law', note: '(A ∨ B) ∧ (A ∨ C) ≡ A ∨ (B ∧ C)' },
        { expr: '≡ p → (q ∧ r)', why: 'Implication law' },
        { expr: '∴ (p → q) ∧ (p → r) ≡ p → (q ∧ r)', why: 'Conclusion', end: true }
      ]
    },
    {
      id: 'eq-mid26c', sec: 'ch1.equiv', title: 'Equivalence with De Morgan', src: 'Mid 2026 · Q1C', written: true,
      statement: 'Show that the following compound propositions are logically equivalent using the rules: $((p ∨ q) → ¬a) ≡ (a → (¬q ∧ ¬p))$',
      steps: [
        { expr: '(p ∨ q) → ¬a', why: 'Start (left side)' },
        { expr: '≡ ¬(p ∨ q) ∨ ¬a', why: 'Implication law' },
        { expr: '≡ ¬a ∨ ¬(p ∨ q)', why: 'Commutative law' },
        { expr: '≡ a → ¬(p ∨ q)', why: 'Implication law', note: '¬a ∨ B ≡ a → B' },
        { expr: '≡ a → (¬p ∧ ¬q)', why: 'De Morgan', note: '¬(p ∨ q) ≡ ¬p ∧ ¬q' },
        { expr: '≡ a → (¬q ∧ ¬p)', why: 'Commutative law' },
        { expr: '∴ ((p ∨ q) → ¬a) ≡ (a → (¬q ∧ ¬p))', why: 'Conclusion', note: 'shortcut: this is just the contrapositive', end: true }
      ]
    },
    {
      id: 'eq-fci-c', sec: 'ch1.equiv', title: 'Exportation law', src: 'FCI Mid · Q1C', written: true,
      statement: 'Show that $(p → (q → r)) ≡ ((p ∧ q) → r)$ using the rules.',
      steps: [
        { expr: 'p → (q → r)', why: 'Start' },
        { expr: '≡ ¬p ∨ (q → r)', why: 'Implication law' },
        { expr: '≡ ¬p ∨ (¬q ∨ r)', why: 'Implication law' },
        { expr: '≡ (¬p ∨ ¬q) ∨ r', why: 'Associative law' },
        { expr: '≡ ¬(p ∧ q) ∨ r', why: 'De Morgan' },
        { expr: '≡ (p ∧ q) → r', why: 'Implication law' },
        { expr: '∴ p → (q → r) ≡ (p ∧ q) → r', why: 'Conclusion', end: true }
      ]
    },
    {
      id: 'eq-taut-pqp', sec: 'ch1.equiv', title: 'A tautology by laws', src: 'Lecture · Quiz 2 #4',
      statement: 'Show that $(p ∧ q) → p$ is a tautology.',
      steps: [
        { expr: '(p ∧ q) → p', why: 'Start' },
        { expr: '≡ ¬(p ∧ q) ∨ p', why: 'Implication law', note: 'A → B ≡ ¬A ∨ B' },
        { expr: '≡ (¬p ∨ ¬q) ∨ p', why: 'De Morgan', note: '¬(A ∧ B) ≡ ¬A ∨ ¬B' },
        { expr: '≡ (¬p ∨ p) ∨ ¬q', why: 'Commutative + associative laws' },
        { expr: '≡ T ∨ ¬q', why: 'Negation law', note: '¬p ∨ p ≡ T' },
        { expr: '≡ T', why: 'Domination law', note: 'T ∨ A ≡ T' },
        { expr: '∴ (p ∧ q) → p is a tautology', why: 'Conclusion', end: true }
      ]
    },
    {
      id: 'eq-ex4', sec: 'ch1.equiv', title: '(p ∧ q) → (p ∨ q) is a tautology', src: 'Lecture · Example 4',
      statement: 'Show that $(p ∧ q) → (p ∨ q)$ is a tautology.',
      steps: [
        { expr: '(p ∧ q) → (p ∨ q)', why: 'Start' },
        { expr: '≡ ¬(p ∧ q) ∨ (p ∨ q)', why: 'Implication law' },
        { expr: '≡ (¬p ∨ ¬q) ∨ (p ∨ q)', why: 'De Morgan' },
        { expr: '≡ (¬p ∨ p) ∨ (¬q ∨ q)', why: 'Commutative + associative laws' },
        { expr: '≡ T ∨ T', why: 'Negation law' },
        { expr: '≡ T', why: 'Domination law' },
        { expr: '∴ tautology', why: 'Conclusion', end: true }
      ]
    },
    {
      id: 'eq-classify-6', sec: 'ch1.equiv', title: 'Tautology, contradiction, or neither?', src: 'Lecture · Quiz 2 #6',
      statement: 'Determine whether $(p → q) → (p ∧ q)$ is a tautology, a contradiction, or neither.',
      steps: M.rows(t6, rowWhy(t6)).concat([
        { text: 'The last column has both T and F.', why: 'Read the table' },
        { expr: '∴ neither — it is a contingency', why: 'Conclusion', end: true }
      ])
    },
    {
      id: 'eq-classify-7', sec: 'ch1.equiv', title: 'A contradiction', src: 'Lecture · Quiz 2 #7',
      statement: 'Determine whether $(¬p ∧ q) ∧ (p ∨ ¬q)$ is a tautology, a contradiction, or neither.',
      steps: M.rows(t7, rowWhy(t7)).concat([
        { text: 'The last column is F in every row.', why: 'Read the table', ar: 'لما العمود الأخير كله F تبقى contradiction' },
        { expr: '∴ contradiction', why: 'Conclusion', end: true }
      ])
    },
    {
      id: 'eq-mid23-a', sec: 'ch1.equiv', title: 'Is ¬p ∨ p a tautology?', src: 'Mid 2023 · Q1A',
      statement: 'Determine whether $¬p ∨ p$ is a tautology or not.',
      steps: M.rows(tnp, rowWhy(tnp)).concat([
        { text: 'T in both rows — also directly the negation law $¬p ∨ p ≡ T$.', why: 'Read the table' },
        { expr: '∴ ¬p ∨ p is a tautology', why: 'Conclusion', end: true }
      ])
    },
    {
      id: 'eq-neg-imp', sec: 'ch1.equiv', title: 'Negating a conditional', src: 'Lecture · Example 2',
      statement: 'Show that $¬(p → q)$ and $p ∧ ¬q$ are logically equivalent.',
      steps: [
        { expr: '¬(p → q)', why: 'Start' },
        { expr: '≡ ¬(¬p ∨ q)', why: 'Implication law' },
        { expr: '≡ ¬(¬p) ∧ ¬q', why: 'De Morgan (second law)' },
        { expr: '≡ p ∧ ¬q', why: 'Double negation' },
        { expr: '∴ ¬(p → q) ≡ p ∧ ¬q', why: 'Conclusion', ar: 'نفي «لو p يبقى q» = «p حصلت و q محصلتش»', end: true }
      ]
    },
    {
      id: 'eq-ex3', sec: 'ch1.equiv', title: 'Simplify to ¬p', src: 'Lecture · Example 3',
      statement: 'Prove that $(¬p ∧ q) ∨ ¬(p ∨ q) ≡ ¬p$.',
      steps: [
        { expr: '(¬p ∧ q) ∨ ¬(p ∨ q)', why: 'Start' },
        { expr: '≡ (¬p ∧ q) ∨ (¬p ∧ ¬q)', why: 'De Morgan' },
        { expr: '≡ ¬p ∧ (q ∨ ¬q)', why: 'Distributive law' },
        { expr: '≡ ¬p ∧ T', why: 'Negation (complement) law' },
        { expr: '≡ ¬p', why: 'Identity law' },
        { expr: '∴ (¬p ∧ q) ∨ ¬(p ∨ q) ≡ ¬p', why: 'Conclusion', end: true }
      ]
    },
    {
      id: 'eq-quiz3-1', sec: 'ch1.equiv', title: 'Absorption', src: 'Lecture · Quiz 3 #1',
      statement: 'Prove that $p ∧ [(p ∨ q) ∨ (p ∨ r)] ≡ p$.',
      steps: [
        { expr: 'p ∧ [(p ∨ q) ∨ (p ∨ r)]', why: 'Start' },
        { expr: '≡ p ∧ [(p ∨ p) ∨ (q ∨ r)]', why: 'Commutative + associative laws' },
        { expr: '≡ p ∧ [p ∨ (q ∨ r)]', why: 'Idempotent law', note: 'p ∨ p ≡ p' },
        { expr: '≡ p', why: 'Absorption law', note: 'p ∧ (p ∨ A) ≡ p' },
        { expr: '∴ p ∧ [(p ∨ q) ∨ (p ∨ r)] ≡ p', why: 'Conclusion', end: true }
      ]
    },
    {
      id: 'eq-quiz3-2', sec: 'ch1.equiv', title: 'Simplify to q', src: 'Lecture · Quiz 3 #2',
      statement: 'Prove that $q ∧ [(p ∨ q) ∧ ¬(¬q ∧ ¬p)] ≡ q$.',
      steps: [
        { expr: 'q ∧ [(p ∨ q) ∧ ¬(¬q ∧ ¬p)]', why: 'Start' },
        { expr: '≡ q ∧ [(p ∨ q) ∧ (¬¬q ∨ ¬¬p)]', why: 'De Morgan' },
        { expr: '≡ q ∧ [(p ∨ q) ∧ (q ∨ p)]', why: 'Double negation' },
        { expr: '≡ q ∧ [(p ∨ q) ∧ (p ∨ q)]', why: 'Commutative law' },
        { expr: '≡ q ∧ (p ∨ q)', why: 'Idempotent law' },
        { expr: '≡ q ∧ (q ∨ p)', why: 'Commutative law' },
        { expr: '≡ q', why: 'Absorption law' },
        { expr: '∴ q ∧ [(p ∨ q) ∧ ¬(¬q ∧ ¬p)] ≡ q', why: 'Conclusion', end: true }
      ]
    },
    {
      id: 'eq-assoc-false', sec: 'ch1.equiv', title: 'Is → associative?', src: 'Quiz 2024 · Q4',
      statement: 'Which is FALSE? … $p → (q → r) ≡ (p → q) → r$. Check it with a truth table.',
      steps: M.rows(tas, rowWhy(tas)).concat([
        { tbl: tas, row: 'all', mark: tasMark, why: 'Highlight the rows that differ' },
        { text: 'The two key columns differ in ' + tasMark.length + ' rows — e.g. $p = F, q = F, r = F$: the left side is T, the right side is F.', why: 'Compare' },
        { expr: '∴ p → (q → r) ≢ (p → q) → r', why: 'Conclusion', note: '→ is NOT associative — this is the false option', end: true }
      ])
    },
    {
      id: 'eq-sat', sec: 'ch1.equiv', title: 'Satisfiability', src: 'Lecture example',
      statement: 'Is $(p ∨ ¬q) ∧ (q ∨ ¬r) ∧ (r ∨ ¬p)$ satisfiable?',
      steps: M.rows(tsat, rowWhy(tsat)).concat([
        { tbl: tsat, row: 'all', mark: tsatMark, why: 'Highlight the true rows' },
        { text: 'True exactly when $p, q, r$ all have the **same** value (TTT and FFF).', why: 'Read the table' },
        { expr: '∴ satisfiable — for example p = q = r = T', why: 'Conclusion', end: true },
        { text: 'Adding $(p ∨ q ∨ r) ∧ (¬p ∨ ¬q ∨ ¬r)$ forces “at least one T and at least one F” — that contradicts “all equal”, so the combined formula is **unsatisfiable**.', why: 'Going further' }
      ])
    }
  ]);
})();
