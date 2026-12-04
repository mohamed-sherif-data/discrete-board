/* Chapter 2 — Functions. Every numeric answer is computed by DS.kit. */
(function () {
  const K = DS.kit;
  const ev = (f, x) => K.fmtNum(K.evalArith(f, x));
  const comp = (f, g) => K.composePoly(f, g);

  DS.add.lesson('ch2.func', [
    { def: ['Function', 'A function $f: A → B$ assigns **exactly one** element of $B$ to each element of $A$. $A$ is the **domain**, $B$ the **codomain**; if $f(a) = b$, $b$ is the **image** of $a$ and $a$ a **pre-image** of $b$. The **range** is the set of all images.'] },
    { p: 'The image of a subset $S ⊆ A$ is $f(S) = {f(s) | s ∈ S}$. Sums and products of real functions are defined pointwise: $(f_1 + f_2)(x) = f_1(x) + f_2(x)$, $(f_1 f_2)(x) = f_1(x) f_2(x)$.' },
    { ex: ['func-image'] },
    { h2: 'One-to-one, onto, bijection' },
    { table: { head: ['Property', 'Definition', 'To prove it', 'To disprove it'], rows: [
      ['**One-to-one** (injective)', '$f(a) = f(b) → a = b$', 'assume $f(x) = f(y)$, derive $x = y$', 'find $x ≠ y$ with $f(x) = f(y)$'],
      ['**Onto** (surjective)', 'every $b ∈ B$ has some $a$ with $f(a) = b$', 'take any $y ∈ B$, solve $f(x) = y$ for $x ∈ A$', 'find $y ∈ B$ with no pre-image'],
      ['**Bijection**', 'one-to-one **and** onto', 'prove both', 'disprove either']
    ] } },
    { tip: 'The **codomain** matters for onto: $f(x) = x + 1$ is onto $ℤ → ℤ$, but $f(x) = 2x$ is not onto $ℤ → ℤ$ (odd numbers are missed). For $ℝ → ℝ$, $f(x) = x^2$ is neither one-to-one ($f(1) = f(−1)$) nor onto ($−1$ is missed).' },
    { ar: 'One-to-one: مفيش عنصرين في الدومين ليهم نفس الصورة. Onto: كل عنصر في الـ codomain جاله سهم. لو الاتنين يبقى bijection وليها معكوس.' },
    { ex: ['func-x1', 'func-x2', 'func-bij-rev6', 'func-mid26-bij'] },
    { h2: 'Inverse functions' },
    { p: 'Only a bijection has an inverse $f^{−1}: B → A$, with $f^{−1}(b) = a$ exactly when $f(a) = b$. To find it: write $y = f(x)$, solve for $x$, then rename.' },
    { ex: ['func-inv-2x3', 'func-inv-x3'] },
    { h2: 'Composition' },
    { def: ['Composition', '$(f ∘ g)(x) = f(g(x))$ — apply $g$ **first**. It is defined when the range of $g$ is a subset of the domain of $f$. In general $f ∘ g ≠ g ∘ f$.'] },
    { tip: 'Work from the inside out: compute $g(1)$ first, then plug that number into $f$. You do not need the general formula to get $(f ∘ g)(1)$.', title: 'Exam tip' },
    { ex: ['func-mid25-comp', 'func-nfcai-comp', 'func-mid23-comp', 'func-rev8'] },
    { h2: 'Floor and ceiling' },
    { p: '$⌊x⌋$ is the largest integer $≤ x$; $⌈x⌉$ is the smallest integer $≥ x$. E.g. $⌊−1/2⌋ = −1$, $⌈−1/2⌉ = 0$, $⌊3.9⌋ = 3$.' },
    { ex: ['func-floor'] }
  ]);

  const A = ['a', 'b', 'c', 'd', 'e'], B = [1, 2, 3, 4];
  const f = [['a', 2], ['b', 1], ['c', 4], ['d', 1], ['e', 1]];
  const floorS = [-2, -1, 0, 1, 2, 3];

  DS.add.problems([
    {
      id: 'func-image', sec: 'ch2.func', title: 'Image of a subset', src: 'Lecture example',
      statement: 'Let $A = {a, b, c, d, e}$, $B = {1, 2, 3, 4}$ with $f(a) = 2$, $f(b) = 1$, $f(c) = 4$, $f(d) = 1$, $f(e) = 1$. Find $f(S)$ for $S = {b, c, d}$. Is $f$ one-to-one? Onto?',
      steps: [
        { map: { from: A, to: B, pairs: f, name: 'f' }, why: 'Arrow diagram' },
        { map: { from: A, to: B, pairs: f, name: 'f', hl: [['b', 1], ['c', 4], ['d', 1]] }, why: 'Follow the arrows from S = {b, c, d}' },
        { expr: 'f(S) = {1, 4}', why: 'Image of S', note: 'f(b) = f(d) = 1 is listed once' },
        { text: '$f(b) = f(d) = 1$ but $b ≠ d$ → **not one-to-one**.', why: 'One-to-one?' },
        { text: 'No arrow reaches $3$ → **not onto**.', why: 'Onto?', end: true }
      ]
    },
    {
      id: 'func-x1', sec: 'ch2.func', title: 'f(x) = x + 1 on ℤ is a bijection', src: 'Lecture example',
      statement: 'Determine whether $f(x) = x + 1$ from $ℤ$ to $ℤ$ is one-to-one, onto, and find its inverse.',
      steps: [
        { expr: 'f(a) = f(b)  ⇒  a + 1 = b + 1  ⇒  a = b', why: 'One-to-one ✓' },
        { expr: 'y ∈ ℤ:  take x = y − 1 ∈ ℤ,  f(x) = (y − 1) + 1 = y', why: 'Onto ✓' },
        { expr: 'f^{−1}(y) = y − 1', why: 'Bijection → inverse exists', end: true }
      ]
    },
    {
      id: 'func-x2', sec: 'ch2.func', title: 'f(x) = x² is neither', src: 'Lecture · Mid 2025 Q1C',
      statement: 'Is $f(x) = x^2$ one-to-one? Onto? (domain and codomain $ℤ$ — and the same for $ℝ$)',
      steps: [
        { expr: 'f(1) = 1 = f(−1),  but 1 ≠ −1', why: 'Not one-to-one', note: 'one counterexample is enough' },
        { expr: 'x^2 = −1 has no solution', why: 'Not onto', note: 'negative numbers are never squares' },
        { text: 'Same over $ℝ → ℝ$: neither injective nor surjective — so the 2025 midterm T/F item is **true**.', why: 'Conclusion', end: true }
      ]
    },
    {
      id: 'func-bij-rev6', sec: 'ch2.func', title: 'Bijections from ℝ to ℝ?', src: 'Revision · Q6', written: true,
      statement: 'Determine whether each function is a bijection from $ℝ$ to $ℝ$: (a) $f(x) = −3x + 4$  (b) $f(x) = −3x^2 + 7$',
      steps: [
        { expr: '−3a + 4 = −3b + 4  ⇒  −3a = −3b  ⇒  a = b', why: '(a) one-to-one ✓' },
        { expr: 'y = −3x + 4  ⇒  x = (4 − y)/3 ∈ ℝ', why: '(a) onto ✓', note: 'every real y has a pre-image' },
        { text: '(a) is a **bijection**, with $f^{−1}(y) = (4 − y)/3$.', why: '(a) conclusion' },
        { expr: 'f(1) = 4 = f(−1)', why: '(b) not one-to-one' },
        { expr: '−3x^2 + 7 ≤ 7,  so 8 has no pre-image', why: '(b) not onto' },
        { text: '(b) is **not a bijection**.', why: '(b) conclusion', end: true }
      ]
    },
    {
      id: 'func-mid26-bij', sec: 'ch2.func', title: 'Is (x² + 1)/(x² + 2) a bijection?', src: 'Mid 2026 · Q3A', written: true,
      statement: 'Determine whether $f(x) = (x^2 + 1)/(x^2 + 2)$ is a bijection from $ℝ$ to $ℝ$.',
      steps: [
        { expr: 'f(1) = 2/3 = f(−1)', why: 'One-to-one?', note: 'f depends only on x², so f(x) = f(−x)' },
        { text: '$1 ≠ −1$ but they have the same image → **not one-to-one**.', why: 'One-to-one ✗' },
        { expr: 'f(x) = 1 − 1/(x^2 + 2)', why: 'Rewrite to see the range' },
        { expr: 'x^2 + 2 ≥ 2  ⇒  0 < 1/(x^2 + 2) ≤ 1/2  ⇒  1/2 ≤ f(x) < 1', why: 'Bound it' },
        { text: 'So, e.g., $2$ (or $0$) has no pre-image → **not onto**.', why: 'Onto ✗' },
        { expr: '∴ f is not a bijection', why: 'Conclusion', note: 'failing either condition is enough', end: true }
      ]
    },
    {
      id: 'func-inv-2x3', sec: 'ch2.func', title: 'Inverse of 2x + 3', src: 'Mid 2025 · Q2C', written: true,
      statement: 'Find the inverse function of $f(x) = 2x + 3$.',
      steps: [
        { expr: 'y = 2x + 3', why: 'Write y = f(x)' },
        { expr: 'x = (y − 3)/2', why: 'Solve for x' },
        { expr: 'f^{−1}(x) = (x − 3)/2', why: 'Rename the variable' },
        { expr: 'f(f^{−1}(x)) = 2 · (x − 3)/2 + 3 = x  ✓', why: 'Check', end: true }
      ]
    },
    {
      id: 'func-inv-x3', sec: 'ch2.func', title: 'Inverse of x³ + 1', src: 'NFCAI Mid 2025 · Q2B', written: true,
      statement: 'Find the inverse function of $f(x) = x^3 + 1$.',
      steps: [
        { text: '$x^3$ is strictly increasing on $ℝ$ and takes every real value, so $f$ is a bijection — the inverse exists.', why: 'Check it is invertible' },
        { expr: 'y = x^3 + 1  ⇒  x^3 = y − 1  ⇒  x = ∛(y − 1)', why: 'Solve for x' },
        { expr: 'f^{−1}(x) = ∛(x − 1)', why: 'Answer', end: true }
      ]
    },
    {
      id: 'func-mid25-comp', sec: 'ch2.func', title: '(f∘g)(1) and (g∘f)(1)', src: 'Mid 2025 · Q2B', written: true,
      statement: 'If $f: ℝ → ℝ$ is defined by $f(x) = x^3 − 3x$ and $g(x) = x + 2$, find $(f ∘ g)(1)$ and $(g ∘ f)(1)$.',
      steps: [
        { expr: 'g(1) = 1 + 2 = ' + ev('x + 2', 1), why: 'Inside first: g(1)' },
        { expr: '(f ∘ g)(1) = f(3) = 3^3 − 3·3 = 27 − 9 = ' + ev('x^3 - 3x', 3), why: 'Then f' },
        { expr: 'f(1) = 1 − 3 = ' + ev('x^3 - 3x', 1), why: 'Inside first: f(1)' },
        { expr: '(g ∘ f)(1) = g(−2) = −2 + 2 = ' + ev('x + 2', -2), why: 'Then g' },
        { expr: '(f ∘ g)(x) = ' + comp('x^3 - 3x', 'x + 2'), why: 'General formula (check)', note: 'plug x = 1: 1 + 6 + 9 + 2 = 18 ✓' },
        { warn: 'The 2024 quiz (Q11) asks for $(f ∘ g)(1)$ with options 0, 3, 6, 9 — none is correct, the answer is **18**. Option A (0) is $(g ∘ f)(1)$.', why: 'Heads-up' }
      ]
    },
    {
      id: 'func-nfcai-comp', sec: 'ch2.func', title: '(f∘g)(1) for x² + 1 and x + 2', src: 'NFCAI Mid 2025 · Q2A', written: true,
      statement: 'If $f(x) = x^2 + 1$ and $g(x) = x + 2$, find $(f ∘ g)(1)$ and $(g ∘ f)(1)$.',
      steps: [
        { expr: '(f ∘ g)(1) = f(g(1)) = f(3) = 9 + 1 = ' + ev('x^2 + 1', 3), why: 'f ∘ g' },
        { expr: '(g ∘ f)(1) = g(f(1)) = g(2) = 2 + 2 = ' + ev('x + 2', 2), why: 'g ∘ f', end: true }
      ]
    },
    {
      id: 'func-mid23-comp', sec: 'ch2.func', title: 'f∘g(3) and g∘f(3)', src: 'Mid 2023 · Q2B', written: true,
      statement: 'Define composite function and find $f ∘ g(3)$ and $g ∘ f(3)$ where $f(x) = 3x^2 − 1$ and $g(x) = 5 + 2x$.',
      steps: [
        { text: '$(f ∘ g)(x) = f(g(x))$: apply $g$ first, then $f$; defined when the range of $g$ ⊆ the domain of $f$.', why: 'Definition' },
        { expr: 'g(3) = 5 + 6 = ' + ev('5 + 2x', 3), why: 'Inside: g(3)' },
        { expr: 'f ∘ g(3) = f(11) = 3·121 − 1 = ' + ev('3x^2 - 1', 11), why: 'Then f' },
        { expr: 'f(3) = 3·9 − 1 = ' + ev('3x^2 - 1', 3), why: 'Inside: f(3)' },
        { expr: 'g ∘ f(3) = g(26) = 5 + 52 = ' + ev('5 + 2x', 26), why: 'Then g' },
        { warn: 'The official model answer gives **281** for $f ∘ g(3)$: it expands $(5 + 2x)^2 = 25 + 4x^2 + 20x$ correctly but then substitutes $(3)^2$ instead of $4(3)^2$. The correct value is **362** — check: $(f ∘ g)(x) = ' + comp('3x^2 - 1', '5 + 2x') + '$, and at $x = 3$: $108 + 180 + 74 = 362$.', why: 'Model answer slip', ar: 'نموذج الإجابة نسي الـ 4 في 4x²' }
      ]
    },
    {
      id: 'func-rev8', sec: 'ch2.func', title: 'f∘g and g∘f as formulas', src: 'Revision · Q8',
      statement: 'Find $f ∘ g$ and $g ∘ f$, where $f(x) = x^2 + 1$ and $g(x) = x + 2$ are functions from $ℝ$ to $ℝ$.',
      steps: [
        { expr: 'f ∘ g(x) = f(x + 2) = (x + 2)^2 + 1 = ' + comp('x^2 + 1', 'x + 2'), why: 'f ∘ g' },
        { expr: 'g ∘ f(x) = g(x^2 + 1) = (x^2 + 1) + 2 = ' + comp('x + 2', 'x^2 + 1'), why: 'g ∘ f' },
        { text: 'Different polynomials — composition is not commutative.', why: 'Note', end: true }
      ]
    },
    {
      id: 'func-floor', sec: 'ch2.func', title: 'Image under ⌊x²/3⌋', src: 'Revision · Q7',
      statement: 'Let $f(x) = ⌊x^2/3⌋$. Find $f(S)$ if $S = {−2, −1, 0, 1, 2, 3}$.',
      steps: [
        { lines: floorS.map(x => 'f(' + K.fmtNum(x) + ') = ⌊' + (x * x) + '/3⌋ = ' + ev('floor(x^2/3)', x)), why: 'Evaluate each element' },
        { expr: 'f(S) = ' + K.fmtSet(DS.make.sorted(K.uniq(floorS.map(x => Number(K.evalArith('floor(x^2/3)', x)))))), why: 'Collect the distinct values', end: true }
      ]
    }
  ]);

})();
