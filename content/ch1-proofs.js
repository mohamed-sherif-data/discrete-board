/* Chapter 1 — Predicates & quantifiers, rules of inference, proof techniques. */
(function () {
  /* ================================================================
     1.5  PREDICATES & QUANTIFIERS
     ================================================================ */
  DS.add.lesson('ch1.pred', [
    { p: 'Propositional logic cannot say “every computer on the network works”. Predicate logic can.' },
    { def: ['Predicate (propositional function)', '$P(x)$: a statement with a variable, e.g. $P(x)$: “$x > 3$”. It has no truth value until $x$ gets a value from the **domain**: $P(4)$ is T, $P(2)$ is F.'] },
    { h2: 'Quantifiers' },
    { table: { head: ['Statement', 'Read', 'True when', 'False when'], math: [0], rows: [
      ['∀x P(x)', 'for all $x$, $P(x)$', '$P(x)$ is true for **every** $x$', 'there is one $x$ with $P(x)$ false — a **counterexample**'],
      ['∃x P(x)', 'there exists $x$ with $P(x)$', 'at least one $x$ makes $P(x)$ true', '$P(x)$ is false for every $x$'],
      ['∃!x P(x)', 'there is exactly one $x$', 'exactly one $x$ works', 'none, or more than one']
    ] } },
    { p: 'The truth value depends on the **domain**: with $P(x)$: “$x < 2$”, $∀x P(x)$ is false over the positive integers but true over the negative integers.' },
    { tip: 'Quantifiers bind tighter than every connective: $∀x P(x) ∨ Q(x)$ means $(∀x P(x)) ∨ Q(x)$.' },
    { h2: 'Translating — the two patterns' },
    { table: { head: ['English', 'Domain = the group itself', 'Domain = all people'], math: [1, 2], rows: [
      ['Every student … has $J$', '∀x J(x)', '∀x (S(x) → J(x))'],
      ['Some student … has $J$', '∃x J(x)', '∃x (S(x) ∧ J(x))'],
      ['Some student … does not have $J$', '∃x ¬J(x)', '∃x (S(x) ∧ ¬J(x))'],
      ['No student … has $J$', '¬∃x J(x) ≡ ∀x ¬J(x)', '¬∃x (S(x) ∧ J(x)) ≡ ∀x (S(x) → ¬J(x))']
    ] } },
    { warn: '**∀ goes with →, ∃ goes with ∧.** $∀x(S(x) ∧ J(x))$ says *everyone* is a student who has J. $∃x(S(x) → J(x))$ is true as soon as one person is not a student.' },
    { ar: 'القاعدة الذهبية: مع «كل» استخدم → ، ومع «بعض/يوجد» استخدم ∧. ده بييجي في Q2A كل سنة بصيغتين: مرة الدومين طلبة الفصل ومرة كل الناس.' },
    { ex: ['pred-mid25-trans', 'pred-nfcai-trans'] },
    { h2: 'Negating quantifiers (De Morgan)' },
    { math: ['¬∀x P(x) ≡ ∃x ¬P(x)', '¬∃x P(x) ≡ ∀x ¬P(x)'] },
    { p: 'Move the negation inward one quantifier at a time, flipping each quantifier it passes.' },
    { h2: 'Nested quantifiers' },
    { p: 'Order matters when the quantifiers are mixed: $∀x ∃y (x + y = 0)$ is true over the integers (everyone has an additive inverse), but $∃y ∀x (x + y = 0)$ is false (no single $y$ works for every $x$). Two quantifiers of the same kind can be swapped.' },
    { table: { head: ['Statement', 'Meaning'], math: [0], rows: [
      ['∀x ∀y P(x, y)', '$P$ holds for every pair'],
      ['∀x ∃y P(x, y)', 'for every $x$ there is some $y$ (may depend on $x$)'],
      ['∃x ∀y P(x, y)', 'one $x$ works with every $y$'],
      ['∃x ∃y P(x, y)', 'some pair works']
    ] } },
    { p: 'When each variable has its own domain, write it in the quantifier: $∃t ∈ T$, $∀s ∈ S$.' },
    { ex: ['pred-mid26-a', 'pred-fci-a', 'pred-neg-nested', 'pred-nested-trans'] },
    { h2: 'More solved' },
    { ex: ['pred-mid23-c', 'pred-values', 'pred-final20', 'pred-mid23-d'] }
  ]);

  DS.add.problems([
    {
      id: 'pred-mid25-trans', sec: 'ch1.pred', title: 'Translate in two ways', src: 'Mid 2025 · Q2A', written: true,
      statement: 'Translate in two ways — first with the domain = the students in your class, then with the domain = all people (let $S(x)$: “$x$ is a student in your class”).',
      given: ['i. Everyone in your class has a cellular phone.', 'ii. Somebody in your class has seen a foreign movie.', 'iii. There is a person in your class who cannot swim.', 'iv. All students in your class can solve quadratic equations.', 'v. Some students in your class do not want to be rich.'],
      steps: [
        { text: '“Every / all” → **∀ with →** in the second form. “Some / there is” → **∃ with ∧**.', why: 'Pattern', ar: 'كل → ∀ مع → ، بعض → ∃ مع ∧' },
        { lines: ['∀x C(x)', '∀x (S(x) → C(x))'], why: 'i. C(x): x has a cellular phone' },
        { lines: ['∃x F(x)', '∃x (S(x) ∧ F(x))'], why: 'ii. F(x): x has seen a foreign movie' },
        { lines: ['∃x ¬W(x)', '∃x (S(x) ∧ ¬W(x))'], why: 'iii. W(x): x can swim' },
        { lines: ['∀x Q(x)', '∀x (S(x) → Q(x))'], why: 'iv. Q(x): x can solve quadratic equations' },
        { lines: ['∃x ¬R(x)', '∃x (S(x) ∧ ¬R(x))'], why: 'v. R(x): x wants to be rich' }
      ]
    },
    {
      id: 'pred-nfcai-trans', sec: 'ch1.pred', title: 'Translate in two ways (incl. “no one”)', src: 'NFCAI Mid 2025 · Q2A', written: true,
      statement: 'Translate in two ways (domain = your class, then all people; $S(x)$: “$x$ is in your class”).',
      given: ['i. Someone in your class can speak Hindi.', 'ii. Everyone in your class is friendly.', 'iii. There is a person in your class who was not born in California.', 'iv. A student in your class has been in a movie.', 'v. No student in your class has taken a course in logic programming.'],
      steps: [
        { lines: ['∃x H(x)', '∃x (S(x) ∧ H(x))'], why: 'i. H(x): x can speak Hindi' },
        { lines: ['∀x F(x)', '∀x (S(x) → F(x))'], why: 'ii. F(x): x is friendly' },
        { lines: ['∃x ¬B(x)', '∃x (S(x) ∧ ¬B(x))'], why: 'iii. B(x): x was born in California' },
        { lines: ['∃x M(x)', '∃x (S(x) ∧ M(x))'], why: 'iv. M(x): x has been in a movie', note: '“a student” here means “some student”' },
        { lines: ['¬∃x L(x)   ≡   ∀x ¬L(x)', '¬∃x (S(x) ∧ L(x))   ≡   ∀x (S(x) → ¬L(x))'], why: 'v. L(x): x has taken logic programming', ar: '«No one» = مفيش حد = ¬∃ ، ومكافئة لـ ∀ مع نفي' }
      ]
    },
    {
      id: 'pred-mid26-a', sec: 'ch1.pred', title: 'Two-place predicate with two domains', src: 'Mid 2026 · Q1A', written: true,
      statement: 'Let $P(x, y)$: “$x$ borrowed $y$’s textbook” and $M(x)$: “$x$ is enrolled in a calculus class”. $S$ = students, $L$ = library books; the domain of $P$ is $S × L$ and of $M$ is $S$. Write symbolically:',
      given: ['i. Sarah borrowed someone’s book from the library.', 'ii. No one borrowed the Advanced Algebra textbook.', 'iii. Every calculus student borrowed someone’s book from the library.', 'iv. Every library book was borrowed by at least one student.'],
      steps: [
        { text: 'The first slot of $P$ is a student, the second a book. Name the quantified variables after their sets: $s ∈ S$, $b ∈ L$.', why: 'Plan' },
        { expr: '∃b ∈ L, P(Sarah, b)', why: 'i. some book, fixed student' },
        { lines: ['¬∃s ∈ S, P(s, AdvancedAlgebra)', '≡ ∀s ∈ S, ¬P(s, AdvancedAlgebra)'], why: 'ii. no one' },
        { expr: '∀s ∈ S, (M(s) → ∃b ∈ L, P(s, b))', why: 'iii. every calculus student', note: '∀ with →' },
        { expr: '∀b ∈ L, ∃s ∈ S, P(s, b)', why: 'iv. every book, some student', note: 'order: ∀ book first, then ∃ student' }
      ]
    },
    {
      id: 'pred-fci-a', sec: 'ch1.pred', title: 'Office hours (nested quantifiers)', src: 'FCI Mid · Q1A', written: true,
      statement: 'Let $A(x, y)$: “$x$ attended $y$’s office hours” and $E(x)$: “$x$ is enrolled in a discrete math class”. $S$ = students, $T$ = teachers. The domain of $A$ is $S × T$, of $E$ is $S$. Write symbolically:',
      given: ['i. Brit attended someone’s office hours.', 'ii. No one attended Professor Ali’s office hours.', 'iii. Every discrete math student attended someone’s office hours.', 'iv. All teachers had at least one student attend their office hours.'],
      steps: [
        { expr: '∃t ∈ T, A(Brit, t)', why: 'i.' },
        { lines: ['¬∃s ∈ S, A(s, Ali)', '≡ ∀s ∈ S, ¬A(s, Ali)'], why: 'ii.' },
        { expr: '∀s ∈ S, (E(s) → ∃t ∈ T, A(s, t))', why: 'iii.' },
        { expr: '∀t ∈ T, ∃s ∈ S, A(s, t)', why: 'iv.' }
      ]
    },
    {
      id: 'pred-neg-nested', sec: 'ch1.pred', title: 'Negating a nested statement', src: 'Lecture example',
      statement: 'Express the negation of $∀x ∃y (xy = 1)$ so that no negation is to the left of a quantifier.',
      steps: [
        { expr: '¬∀x ∃y (xy = 1)', why: 'Start' },
        { expr: '≡ ∃x ¬∃y (xy = 1)', why: 'De Morgan for quantifiers', note: '¬∀x P ≡ ∃x ¬P' },
        { expr: '≡ ∃x ∀y ¬(xy = 1)', why: 'De Morgan for quantifiers', note: '¬∃y Q ≡ ∀y ¬Q' },
        { expr: '≡ ∃x ∀y (xy ≠ 1)', why: 'Negate the predicate' },
        { text: 'In words: some $x$ has no multiplicative inverse (true over the reals: $x = 0$).', why: 'Meaning', end: true }
      ]
    },
    {
      id: 'pred-nested-trans', sec: 'ch1.pred', title: 'Math statements with nested quantifiers', src: 'Lecture · Examples 6–7',
      statement: 'Translate: (a) “The sum of two positive integers is always positive.” (b) “Every real number except zero has a multiplicative inverse.”',
      steps: [
        { expr: '∀x ∀y ((x > 0) ∧ (y > 0) → (x + y > 0))', why: '(a) domain: all integers' },
        { expr: '∀x ∀y (x + y > 0)', why: '(a) domain: positive integers', note: 'the condition moves into the domain' },
        { expr: '∀x ((x ≠ 0) → ∃y (xy = 1))', why: '(b) domain: real numbers', end: true }
      ]
    },
    {
      id: 'pred-mid23-c', sec: 'ch1.pred', title: 'Truth set of x > 1/x', src: 'Mid 2023 · Q2C', written: true,
      statement: 'Let $P(x)$ be “$x > 1/x$”. (a) Find $P(2)$, $P(1/2)$, $P(−1)$, $P(−1/2)$, $P(−8)$. (b) Find the truth set over $ℝ$. (c) Over $ℝ^+$.',
      steps: [
        { lines: ['P(2): 2 > 1/2 — T', 'P(1/2): 1/2 > 2 — F', 'P(−1): −1 > −1 — F', 'P(−1/2): −1/2 > −2 — T', 'P(−8): −8 > −1/8 — F'], why: '(a) substitute' },
        { text: 'For $x > 0$ multiply by $x$: $x^2 > 1$, so $x > 1$. For $x < 0$ multiplying flips the inequality: $x^2 < 1$, so $−1 < x < 0$.', why: '(b) solve', ar: 'لما x سالب، الضرب فيه بيقلب علامة المتباينة' },
        { expr: '{x ∈ ℝ | x > 1  or  −1 < x < 0}', why: '(b) truth set over ℝ' },
        { expr: '{x ∈ ℝ⁺ | x > 1}', why: '(c) truth set over ℝ⁺', end: true }
      ]
    },
    {
      id: 'pred-values', sec: 'ch1.pred', title: 'Connectives with predicates', src: 'Lecture example',
      statement: 'If $P(x)$ denotes “$x > 0$”, find the truth values of $P(3) ∨ P(−1)$, $P(3) ∧ P(−1)$, $P(3) → P(−1)$, $P(3) → ¬P(−1)$.',
      steps: [
        { lines: ['P(3) = T', 'P(−1) = F'], why: 'Evaluate each predicate' },
        { lines: ['P(3) ∨ P(−1) = T ∨ F = T', 'P(3) ∧ P(−1) = T ∧ F = F', 'P(3) → P(−1) = T → F = F', 'P(3) → ¬P(−1) = T → T = T'], why: 'Combine', end: true }
      ]
    },
    {
      id: 'pred-final20', sec: 'ch1.pred', title: 'Predicates in English', src: 'Final 2020 · Q2A–B',
      statement: '(A) $P(x)$: “the word $x$ contains the letter a”. Find $P(orange)$, $P(lemon)$, $P(true)$, $P(false)$. (B) $P(x)$: “$x$ spends more than five hours every weekday in class” (domain: students). Express $∃x P(x)$, $∀x P(x)$, $∃x ¬P(x)$, $∀x ¬P(x)$ in English.',
      steps: [
        { lines: ['P(orange) = T', 'P(lemon) = F', 'P(true) = F', 'P(false) = T'], why: '(A) look for the letter a' },
        { text: '$∃x P(x)$: There is a student who spends more than five hours in class every weekday.', why: '(B) ∃x P(x)' },
        { text: '$∀x P(x)$: Every student spends more than five hours in class every weekday.', why: '(B) ∀x P(x)' },
        { text: '$∃x ¬P(x)$: There is a student who does not spend more than five hours in class every weekday.', why: '(B) ∃x ¬P(x)' },
        { text: '$∀x ¬P(x)$: No student spends more than five hours in class every weekday.', why: '(B) ∀x ¬P(x)', end: true }
      ]
    },
    {
      id: 'pred-mid23-d', sec: 'ch1.pred', title: 'Every student in MFCI has an email', src: 'Mid 2023 · Q1D',
      statement: 'Express “Every student in MFCI has an email” where $P(x)$: “$x$ is in MFCI”, $F(x)$: “$x$ has an email”, and the domain is all students of Minia University.',
      steps: [
        { text: 'The domain is bigger than MFCI, so restrict it with $P(x)$ — and “every” uses →.', why: 'Pattern' },
        { expr: '∀x (P(x) → F(x))', why: 'Answer', end: true }
      ]
    }
  ]);

  /* ================================================================
     1.6  RULES OF INFERENCE
     ================================================================ */
  DS.add.lesson('ch1.infer', [
    { def: ['Valid argument', 'A list of premises and a conclusion such that whenever all premises are true, the conclusion must be true — i.e. $(p_1 ∧ p_2 ∧ … ∧ p_n) → q$ is a tautology.'] },
    { h2: 'The rules' },
    { table: { head: ['Rule', 'Premises', 'Conclusion', 'Tautology'], math: [1, 2, 3], rows: [
      ['Modus ponens', 'p,  p → q', '∴ q', '(p ∧ (p → q)) → q'],
      ['Modus tollens', '¬q,  p → q', '∴ ¬p', '(¬q ∧ (p → q)) → ¬p'],
      ['Hypothetical syllogism', 'p → q,  q → r', '∴ p → r', ''],
      ['Disjunctive syllogism', 'p ∨ q,  ¬p', '∴ q', ''],
      ['Addition', 'p', '∴ p ∨ q', ''],
      ['Simplification', 'p ∧ q', '∴ p', ''],
      ['Conjunction', 'p,  q', '∴ p ∧ q', ''],
      ['Resolution', 'p ∨ q,  ¬p ∨ r', '∴ q ∨ r', '']
    ] } },
    { h3: 'Fallacies (invalid!)' },
    { table: { head: ['Fallacy', 'Form'], math: [1], rows: [
      ['Affirming the conclusion', 'q,  p → q  ⊬  p'],
      ['Denying the hypothesis', '¬p,  p → q  ⊬  ¬q']
    ] } },
    { h3: 'Rules for quantifiers' },
    { table: { head: ['Rule', 'From', 'Get'], math: [1, 2], rows: [
      ['Universal instantiation', '∀x P(x)', 'P(c) for any c'],
      ['Universal generalization', 'P(c) for an arbitrary c', '∀x P(x)'],
      ['Existential instantiation', '∃x P(x)', 'P(c) for some (new) c'],
      ['Existential generalization', 'P(c) for some c', '∃x P(x)']
    ] } },
    { h2: 'How to write it in the exam' },
    { ol: ['Name each simple proposition with a letter and translate every premise.', 'Write the premises as numbered lines, each marked “Premise”.', 'Add one line at a time; justify it with the rule **and the line numbers** it uses.', 'Stop when the last line is the conclusion.'] },
    { tip: 'Useful moves: turn $A ↔ B$ into $(A → B) ∧ (B → A)$ then use Simplification; turn $A ∨ B$ into $¬A → B$ to use Modus ponens; Distributive law on $(p ∧ q) ∨ r$ gives $(p ∨ r) ∧ (q ∨ r)$.', title: 'Exam tip' },
    { ar: 'اكتب الحجة في سطور مترقمة، وجنب كل سطر القاعدة وأرقام السطور اللي استخدمتها. ده اللي بياخد الدرجة.' },
    { ex: ['inf-mid25b', 'inf-nfcai25b', 'inf-mid26-jo', 'inf-sunny', 'inf-pqr', 'inf-pred-book'] }
  ]);

  DS.add.problems([
    {
      id: 'inf-pqr', sec: 'ch1.infer', title: 'Two modus ponens', numbered: true,
      statement: 'Show that $p → q$, $q → r$, $p$ imply $r$.',
      steps: [
        { expr: 'p → q', why: 'Premise' },
        { expr: 'q → r', why: 'Premise' },
        { expr: 'p', why: 'Premise' },
        { expr: 'q', why: 'Modus ponens', ref: '1, 3' },
        { expr: 'r', why: 'Modus ponens', ref: '2, 4', end: true }
      ]
    },
    {
      id: 'inf-mid25b', sec: 'ch1.infer', title: 'Resolution argument', src: 'Mid 2025 · Q1B', written: true, numbered: true,
      statement: 'Show that the premises $(p ∧ q) ∨ r$ and $r → s$ imply the conclusion $p ∨ s$.',
      steps: [
        { expr: '(p ∧ q) ∨ r', why: 'Premise' },
        { expr: '(p ∨ r) ∧ (q ∨ r)', why: 'Distributive law', ref: '1' },
        { expr: 'p ∨ r', why: 'Simplification', ref: '2' },
        { expr: 'r → s', why: 'Premise' },
        { expr: '¬r ∨ s', why: 'Implication law', ref: '4' },
        { expr: 'p ∨ s', why: 'Resolution', ref: '3, 5', note: 'p ∨ r,  ¬r ∨ s  ∴  p ∨ s', end: true }
      ]
    },
    {
      id: 'inf-nfcai25b', sec: 'ch1.infer', title: 'What can we conclude?', src: 'NFCAI Mid 2025 · Q1B', written: true, numbered: true,
      statement: '“If I study, I will pass the exam.” “If I pass the exam, I will graduate.” I did not graduate. What can we conclude?',
      given: ['s : I study,   p : I pass the exam,   g : I graduate'],
      steps: [
        { expr: 's → p', why: 'Premise' },
        { expr: 'p → g', why: 'Premise' },
        { expr: '¬g', why: 'Premise' },
        { expr: 's → g', why: 'Hypothetical syllogism', ref: '1, 2' },
        { expr: '¬s', why: 'Modus tollens', ref: '3, 4' },
        { text: '**Conclusion:** I did not study (and, from 2 and 3 by modus tollens, I did not pass the exam).', why: 'Answer', ar: 'النتيجة: أنا مذاكرتش', n: false, end: true }
      ]
    },
    {
      id: 'inf-mid26-jo', sec: 'ch1.infer', title: 'Jo gets a stomach ache', src: 'Mid 2026 · Q2A', written: true, numbered: true,
      statement: 'Premises: “If Jo has a bacterial infection, she will take antibiotics.” “Jo gets a stomach ache when and only when she takes antibiotics and doesn’t eat yogurt.” “Jo has a bacterial infection.” “Jo doesn’t eat yogurt.” Conclude “Jo gets a stomach ache.”',
      given: ['b : Jo has a bacterial infection,   t : she takes antibiotics', 'y : she eats yogurt,   s : she gets a stomach ache'],
      steps: [
        { expr: 'b → t', why: 'Premise' },
        { expr: 'b', why: 'Premise' },
        { expr: 't', why: 'Modus ponens', ref: '1, 2' },
        { expr: '¬y', why: 'Premise' },
        { expr: 't ∧ ¬y', why: 'Conjunction', ref: '3, 4' },
        { expr: 's ↔ (t ∧ ¬y)', why: 'Premise', note: '“when and only when” = if and only if' },
        { expr: '(s → (t ∧ ¬y)) ∧ ((t ∧ ¬y) → s)', why: 'Biconditional equivalence', ref: '6' },
        { expr: '(t ∧ ¬y) → s', why: 'Simplification', ref: '7' },
        { expr: 's', why: 'Modus ponens', ref: '5, 8', note: 'Jo gets a stomach ache', end: true }
      ]
    },
    {
      id: 'inf-sunny', sec: 'ch1.infer', title: 'Home by sunset', src: 'Rosen 1.6 · Example 6', numbered: true,
      statement: '“It is not sunny this afternoon and it is colder than yesterday.” “We will go swimming only if it is sunny.” “If we do not go swimming, then we will take a canoe trip.” “If we take a canoe trip, then we will be home by sunset.” Show these lead to “We will be home by sunset.”',
      given: ['p : sunny this afternoon,  q : colder than yesterday,  r : we go swimming', 's : we take a canoe trip,  t : home by sunset'],
      steps: [
        { expr: '¬p ∧ q', why: 'Premise' },
        { expr: '¬p', why: 'Simplification', ref: '1' },
        { expr: 'r → p', why: 'Premise', note: '“r only if p”' },
        { expr: '¬r', why: 'Modus tollens', ref: '2, 3' },
        { expr: '¬r → s', why: 'Premise' },
        { expr: 's', why: 'Modus ponens', ref: '4, 5' },
        { expr: 's → t', why: 'Premise' },
        { expr: 't', why: 'Modus ponens', ref: '6, 7', end: true }
      ]
    },
    {
      id: 'inf-pred-book', sec: 'ch1.infer', title: 'An argument with quantifiers', src: 'Lecture example', numbered: true,
      statement: 'Show that “A student in this class has not read the book” and “Everyone in this class passed the first exam” imply “Someone who passed the first exam has not read the book.”',
      given: ['C(x): x is in this class,  B(x): x has read the book,  P(x): x passed the first exam'],
      steps: [
        { expr: '∃x (C(x) ∧ ¬B(x))', why: 'Premise' },
        { expr: 'C(a) ∧ ¬B(a)', why: 'Existential instantiation', ref: '1' },
        { expr: 'C(a)', why: 'Simplification', ref: '2' },
        { expr: '∀x (C(x) → P(x))', why: 'Premise' },
        { expr: 'C(a) → P(a)', why: 'Universal instantiation', ref: '4' },
        { expr: 'P(a)', why: 'Modus ponens', ref: '3, 5' },
        { expr: '¬B(a)', why: 'Simplification', ref: '2' },
        { expr: 'P(a) ∧ ¬B(a)', why: 'Conjunction', ref: '6, 7' },
        { expr: '∃x (P(x) ∧ ¬B(x))', why: 'Existential generalization', ref: '8', end: true }
      ]
    }
  ]);

  /* ================================================================
     1.7  PROOF TECHNIQUES
     ================================================================ */
  DS.add.lesson('ch1.proof', [
    { p: 'To prove $p → q$ there are three standard set-ups. Most of the marks are in the **first line** — choose the right assumption.' },
    { table: { head: ['Method', 'Assume', 'Show', 'Why it works'], math: [1, 2], rows: [
      ['Direct', 'p', 'q', 'definition of →'],
      ['Contraposition', '¬q', '¬p', '$p → q ≡ ¬q → ¬p$'],
      ['Contradiction', 'p ∧ ¬q', 'a contradiction r ∧ ¬r', '$¬(p → q) ≡ p ∧ ¬q$ cannot be true']
    ] } },
    { def: ['Even / odd', '$n$ is even if $n = 2k$ and odd if $n = 2k + 1$ for some integer $k$. A number is rational if it equals $p/q$ with integers $p, q$ and $q ≠ 0$.'] },
    { tip: 'Contraposition is the natural choice when the hypothesis is about something complicated (like $n^3 + 5$) and the conclusion is about $n$: assume the opposite about $n$, and compute.', title: 'When to use what' },
    { ar: 'في البرهان بالـ contraposition: افترض عكس النتيجة، ووصل لعكس الشرط. في التناقض: افترض الشرط وعكس النتيجة مع بعض، ووصل لتناقض.' },
    { ex: ['pf-mid26b', 'pf-contra-3n2', 'pf-sqrt2', 'pf-n2-odd', 'pf-squares', 'pf-rational', 'pf-tf'] }
  ]);

  DS.add.problems([
    {
      id: 'pf-mid26b', sec: 'ch1.proof', title: 'Contraposition: n³ + 5 odd ⇒ n even', src: 'Mid 2026 · Q1B', written: true,
      statement: 'Prove by contraposition that if $n$ is an integer and $n^3 + 5$ is odd, then $n$ is even.',
      steps: [
        { expr: 'n odd → n^3 + 5 even', why: 'Contrapositive to prove', note: '¬q → ¬p' },
        { expr: 'n = 2k + 1,   k ∈ ℤ', why: 'Assume n is odd', ar: 'نفترض عكس النتيجة: n فردي' },
        { expr: 'n^3 = (2k + 1)^3 = 8k^3 + 12k^2 + 6k + 1', why: 'Cube it' },
        { expr: 'n^3 + 5 = 8k^3 + 12k^2 + 6k + 6', why: 'Add 5' },
        { expr: '= 2(4k^3 + 6k^2 + 3k + 3)', why: 'Factor out 2' },
        { text: '$4k^3 + 6k^2 + 3k + 3$ is an integer, so $n^3 + 5$ is even.', why: 'Definition of even' },
        { text: 'We showed “$n$ odd → $n^3 + 5$ even”, which is the contrapositive. ∴ if $n^3 + 5$ is odd, then $n$ is even. ∎', why: 'Conclusion', end: true }
      ]
    },
    {
      id: 'pf-contra-3n2', sec: 'ch1.proof', title: 'Contraposition: 3n + 2 odd ⇒ n odd', src: 'Rosen 1.7 · Example 3',
      statement: 'Prove that if $n$ is an integer and $3n + 2$ is odd, then $n$ is odd.',
      steps: [
        { expr: 'n even → 3n + 2 even', why: 'Contrapositive to prove' },
        { expr: 'n = 2k', why: 'Assume n is even' },
        { expr: '3n + 2 = 6k + 2 = 2(3k + 1)', why: 'Substitute' },
        { text: '$3k + 1$ is an integer, so $3n + 2$ is even — the contrapositive holds, hence the original. ∎', why: 'Conclusion', end: true }
      ]
    },
    {
      id: 'pf-sqrt2', sec: 'ch1.proof', title: '√2 is irrational', src: 'Final 2018 & 2020', written: true,
      statement: 'Prove that $√2$ is irrational.',
      steps: [
        { expr: '√2 = a / b,   a, b ∈ ℤ,  b ≠ 0,  gcd(a, b) = 1', why: 'Assume the opposite', note: 'the fraction is in lowest terms', ar: 'برهان بالتناقض: نفترض إن √2 كسر مختصر' },
        { expr: '2 = a^2 / b^2   ⇒   a^2 = 2b^2', why: 'Square both sides' },
        { text: '$a^2$ is even, so $a$ is even (if $a$ were odd, $a^2$ would be odd).', why: 'Parity' },
        { expr: 'a = 2c   ⇒   4c^2 = 2b^2   ⇒   b^2 = 2c^2', why: 'Substitute' },
        { text: 'So $b^2$ is even, hence $b$ is even.', why: 'Parity' },
        { text: 'Both $a$ and $b$ are even — they share the factor 2, contradicting $gcd(a, b) = 1$.', why: 'Contradiction' },
        { text: '∴ $√2$ is irrational. ∎', why: 'Conclusion', end: true }
      ]
    },
    {
      id: 'pf-n2-odd', sec: 'ch1.proof', title: 'Contradiction: n² odd ⇒ n odd', src: 'Mid 2025 · Q1C (T/F 1)',
      statement: 'Prove by contradiction: if $n^2$ is odd, then $n$ is odd.',
      steps: [
        { text: 'Assume the hypothesis **and** the negation of the conclusion: $n^2$ is odd **and** $n$ is even.', why: 'Set-up', note: 'This is why the T/F statement in the 2025 midterm is TRUE.' },
        { expr: 'n = 2k   ⇒   n^2 = 4k^2 = 2(2k^2)', why: 'n is even' },
        { text: 'So $n^2$ is even — but we assumed $n^2$ is odd. Contradiction.', why: 'Contradiction' },
        { text: '∴ if $n^2$ is odd then $n$ is odd. ∎', why: 'Conclusion', end: true }
      ]
    },
    {
      id: 'pf-squares', sec: 'ch1.proof', title: 'Direct proof: product of perfect squares', src: 'Lecture example',
      statement: 'Give a direct proof that if $m$ and $n$ are both perfect squares, then $mn$ is also a perfect square.',
      steps: [
        { expr: 'm = s^2,   n = t^2,   s, t ∈ ℤ', why: 'Assume (definition)' },
        { expr: 'mn = s^2 t^2 = (ss)(tt) = (st)(st)', why: 'Substitute', note: 'commutativity + associativity' },
        { expr: 'mn = (st)^2', why: 'Simplify' },
        { text: '$st$ is an integer, so $mn$ is a perfect square. ∎', why: 'Conclusion', end: true }
      ]
    },
    {
      id: 'pf-rational', sec: 'ch1.proof', title: 'Direct proof: sum of rationals', src: 'Lecture example',
      statement: 'Prove that the sum of two rational numbers is rational.',
      steps: [
        { expr: 'r = p/q,   s = t/u,   q ≠ 0,  u ≠ 0', why: 'Assume r, s rational' },
        { expr: 'r + s = p/q + t/u = (pu + qt) / (qu)', why: 'Add the fractions' },
        { text: '$pu + qt$ and $qu$ are integers and $qu ≠ 0$ (since $q ≠ 0$ and $u ≠ 0$).', why: 'Check the definition' },
        { text: '∴ $r + s$ is rational. ∎', why: 'Conclusion', end: true }
      ]
    },
    {
      id: 'pf-tf', sec: 'ch1.proof', title: 'The three recurring True/False items', src: 'Mid 2025 · Q1C',
      statement: 'True or false? (1) When proving “If $n^2$ is odd, then $n$ is odd” by contradiction, we start by assuming $n^2$ is odd and $n$ is even. (2) The contrapositive of “If $n$ is even, then $n^2$ is even” is “If $n^2$ is odd, then $n$ is odd”. (3) For $f(x) = x^2$, $f: ℝ → ℝ$ is neither injective nor surjective.',
      steps: [
        { text: 'Contradiction assumes $p ∧ ¬q$: “$n^2$ odd” and “$n$ not odd = even”.', why: '(1) TRUE' },
        { text: 'Contrapositive of $p → q$ is $¬q → ¬p$: “$n^2$ not even → $n$ not even”, i.e. “$n^2$ odd → $n$ odd”.', why: '(2) TRUE' },
        { text: '$f(1) = f(−1) = 1$, so not one-to-one; $−1$ has no pre-image, so not onto.', why: '(3) TRUE', end: true }
      ]
    }
  ]);
})();
