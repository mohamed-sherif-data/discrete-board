/* Practice question bank — from the 2024 quiz, the revision sheet, past midterms and the lectures.
   type: 'mcq' (answer = option index) | 'tf' (answer = true/false) | 'input' (answer string, norm = 'num' | 'set' | 'text') */
DS.add.questions([
  /* ---------------- 1.1 propositions ---------------- */
  { id: 'quiz24-1', sec: 'ch1.prop', type: 'mcq', src: 'Quiz 2024 · Q1',
    q: 'What is the contrapositive of “If it rains, then the grass is wet”?',
    options: ['If the grass is wet, then it rains', 'If it doesn’t rain, then the grass is not wet', 'If the grass is not wet, then it doesn’t rain', 'If it rains, then the grass is not wet'],
    answer: 2, explain: 'Contrapositive of $p → q$ is $¬q → ¬p$: negate both parts **and** swap them. A is the converse, B the inverse.' },
  { id: 'quiz24-8', sec: 'ch1.prop', type: 'mcq', src: 'Quiz 2024 · Q8',
    q: 'The contrapositive of “If $n$ is even, then $n^2$ is even” is:',
    options: ['If $n$ is odd, then $n^2$ is odd', 'If $n^2$ is odd, then $n$ is odd', 'If $n$ is not even, then $n^2$ is not even', 'If $n^2$ is even, then $n$ is even'],
    answer: 1, explain: '$¬q → ¬p$: “$n^2$ is not even → $n$ is not even”, i.e. “$n^2$ odd → $n$ odd”. A and C are the inverse; D is the converse.', solution: 'pf-tf' },
  { id: 'prop-onlyif', sec: 'ch1.prop', type: 'mcq', q: '“$p$ only if $q$” is written as:', options: ['$q → p$', '$p → q$', '$p ↔ q$', '$¬p → ¬q$'], answer: 1, explain: '“only if” introduces the **necessary** condition, which is the conclusion: $p → q$.' },
  { id: 'prop-whenever', sec: 'ch1.prop', type: 'mcq', q: '“I come to class whenever there is going to be a quiz.” With $p$: there is a quiz, $q$: I come to class, this is:', options: ['$q → p$', '$p → q$', '$p ∧ q$', '$p ↔ q$'], answer: 1, explain: '“$q$ whenever $p$” = “if $p$ then $q$”.', solution: 'prop-final20-cc' },
  { id: 'prop-vacuous', sec: 'ch1.prop', type: 'tf', q: 'If $p$ is false, then $p → q$ is true no matter what $q$ is.', answer: true, explain: 'A conditional is false only when the hypothesis is true and the conclusion false.' },
  { id: 'prop-xor', sec: 'ch1.prop', type: 'tf', q: '$p ⊕ q$ is true when both $p$ and $q$ are true.', answer: false, explain: 'Exclusive or is true when **exactly one** is true.' },
  { id: 'prop-rows', sec: 'ch1.prop', type: 'input', norm: 'num', q: 'How many rows does the truth table of a compound proposition with 4 variables have?', answer: '16', explain: '$2^4 = 16$.' },
  { id: 'prop-proposition', sec: 'ch1.prop', type: 'tf', src: 'Mid 2018 · Q1', q: '“A proposition is a statement that is both true or false.”', answer: false, explain: 'A proposition is **either** true or false — **not both**.' },
  { id: 'prop-precedence', sec: 'ch1.prop', type: 'mcq', q: 'By precedence, $¬q → p ∨ ¬a$ means:', options: ['$(¬q → p) ∨ ¬a$', '$¬(q → p ∨ ¬a)$', '$¬q → (p ∨ ¬a)$', '$(¬q → p) ∨ a$'], answer: 2, explain: 'Order: $¬$, $∧$, $∨$, $→$, $↔$. So $∨$ binds tighter than $→$.', solution: 'eq-mid25a' },

  /* ---------------- 1.2 applications ---------------- */
  { id: 'apps-and', sec: 'ch1.apps', type: 'input', norm: 'text', q: 'Bitwise AND of $1011$ and $0110$:', answer: '0010', explain: '1∧0, 0∧1, 1∧1, 1∧0 → 0 0 1 0.' },
  { id: 'apps-xor', sec: 'ch1.apps', type: 'input', norm: 'text', q: 'Bitwise XOR of $1011$ and $0110$:', answer: '1101', explain: 'XOR is 1 where the bits differ.' },
  { id: 'apps-consistent', sec: 'ch1.apps', type: 'tf', q: 'The specifications $p ∨ q$, $¬p$, $p → q$ are consistent.', answer: true, explain: '$p = F$, $q = T$ makes all three true.', solution: 'apps-specs' },

  /* ---------------- 1.3 equivalences ---------------- */
  { id: 'quiz24-4', sec: 'ch1.equiv', type: 'mcq', src: 'Quiz 2024 · Q4', q: 'Which of these statements about logical equivalences is FALSE?',
    options: ['$p → q ≡ ¬p ∨ q$', '$¬(p → q) ≡ p ∧ ¬q$', '$p → q ≡ ¬q → ¬p$', '$p → (q → r) ≡ (p → q) → r$'], answer: 3, explain: '$→$ is not associative: at $p = q = r = F$ the left side is T and the right side is F.', solution: 'eq-assoc-false' },
  { id: 'eq-law-dm', sec: 'ch1.equiv', type: 'mcq', q: 'Which law gives $¬(p ∨ q) ≡ ¬p ∧ ¬q$?', options: ['Distributive', 'De Morgan', 'Absorption', 'Negation'], answer: 1 },
  { id: 'eq-law-abs', sec: 'ch1.equiv', type: 'mcq', q: 'Which law gives $p ∧ (p ∨ q) ≡ p$?', options: ['Idempotent', 'Domination', 'Absorption', 'Identity'], answer: 2 },
  { id: 'eq-law-dom', sec: 'ch1.equiv', type: 'mcq', q: '$p ∨ T ≡ T$ is the …', options: ['Identity law', 'Domination law', 'Negation law', 'Idempotent law'], answer: 1, explain: 'Identity: $p ∨ F ≡ p$. Domination: $p ∨ T ≡ T$.' },
  { id: 'eq-grumpy', sec: 'ch1.equiv', type: 'tf', src: 'Mid 2018 · Q2', q: '“If I am grumpy then I am hungry, and if I am hungry then I am grumpy” is equivalent to “I am grumpy if and only if I am hungry”.', answer: true, explain: '$(g → h) ∧ (h → g) ≡ g ↔ h$ — the biconditional law.' },
  { id: 'eq-taut-1', sec: 'ch1.equiv', type: 'mcq', src: 'Lecture · Quiz 2 #1', q: '$p → (p ∨ q)$ is a …', options: ['tautology', 'contradiction', 'contingency'], answer: 0, explain: '$¬p ∨ (p ∨ q) ≡ (¬p ∨ p) ∨ q ≡ T ∨ q ≡ T$.' },
  { id: 'eq-taut-2', sec: 'ch1.equiv', type: 'mcq', src: 'Lecture · Quiz 2 #2', q: '$(p → q) ∧ (¬p ∨ q)$ is a …', options: ['tautology', 'contradiction', 'contingency'], answer: 2, explain: 'Both parts equal $¬p ∨ q$, so the whole thing is $p → q$ — false when $p = T, q = F$.' },
  { id: 'eq-taut-3', sec: 'ch1.equiv', type: 'mcq', src: 'Lecture · Quiz 2 #3', q: '$(p ∨ q) ↔ (q ∨ p)$ is a …', options: ['tautology', 'contradiction', 'contingency'], answer: 0, explain: 'Commutative law: both sides always agree.' },
  { id: 'eq-taut-5', sec: 'ch1.equiv', type: 'mcq', src: 'Lecture · Quiz 2 #5', q: '$(p ∧ q) ∧ (p ∨ q)$ is a …', options: ['tautology', 'contradiction', 'contingency'], answer: 2, explain: 'It simplifies to $p ∧ q$ (absorption): true only when both are true.' },
  { id: 'eq-taut-8', sec: 'ch1.equiv', type: 'mcq', src: 'Lecture · Quiz 2 #8', q: '$(p → ¬q) ∨ (¬r → p)$ is a …', options: ['tautology', 'contradiction', 'contingency'], answer: 0, explain: '$¬p ∨ ¬q ∨ r ∨ p$ contains $¬p ∨ p ≡ T$.' },
  { id: 'eq-taut-9', sec: 'ch1.equiv', type: 'mcq', src: 'Lecture · Quiz 2 #9', q: '$[p → (q ∧ r)] ↔ [(p → q) ∧ (p → r)]$ is a …', options: ['tautology', 'contradiction', 'contingency'], answer: 0, explain: 'The two sides are equivalent (distributive law after the implication law), so the biconditional is always true.', solution: 'eq-nfcai25a' },
  { id: 'eq-taut-10', sec: 'ch1.equiv', type: 'mcq', src: 'Lecture · Quiz 2 #10', q: '$[(p ∨ q) → r] ⊕ (¬p ∨ ¬q)$ is a …', options: ['tautology', 'contradiction', 'contingency'], answer: 2, explain: 'Try $p = q = r = T$: $T ⊕ F = T$. Try $p = q = r = F$: $T ⊕ T = F$. Both values occur.' },
  { id: 'eq-input-1', sec: 'ch1.equiv', type: 'input', norm: 'expr', pad: 'logic', q: 'Write a proposition equivalent to $p → q$ using only $¬$ and $∨$.', answer: '¬p ∨ q', placeholder: 'e.g. ¬p ∨ q', explain: 'Implication law. Any equivalent answer is accepted — checked with a truth table.' },
  { id: 'eq-input-2', sec: 'ch1.equiv', type: 'input', norm: 'expr', pad: 'logic', q: 'Simplify $¬(p → q)$ to an expression with no $→$.', answer: 'p ∧ ¬q', explain: '$¬(¬p ∨ q) ≡ p ∧ ¬q$.', solution: 'eq-neg-imp' },
  { id: 'eq-unsat', sec: 'ch1.equiv', type: 'tf', q: 'A compound proposition is unsatisfiable exactly when its negation is a tautology.', answer: true },

  /* ---------------- 1.4 predicates ---------------- */
  { id: 'quiz24-2', sec: 'ch1.pred', type: 'mcq', src: 'Quiz 2024 · Q2', q: 'What is the negation of “All cats are black”?', options: ['No cats are black', 'Some cats are black', 'Some cats are not black', 'All cats are not black'], answer: 2, explain: '$¬∀x P(x) ≡ ∃x ¬P(x)$.' },
  { id: 'quiz24-3', sec: 'ch1.pred', type: 'mcq', src: 'Quiz 2024 · Q3', q: 'Let $P(x)$: “$x$ is a prime number” and $Q(x)$: “$x$ is odd”. Which represents “All prime numbers except 2 are odd”?',
    options: ['$∀x(P(x) → Q(x))$', '$∀x(P(x) ∧ Q(x))$', '$∀x(P(x) → Q(x)) ∨ x = 2$', '$∀x((P(x) ∧ x ≠ 2) → Q(x))$'], answer: 3, explain: 'The exception goes into the hypothesis: primes **other than 2** are odd.' },
  { id: 'quiz24-5', sec: 'ch1.pred', type: 'mcq', src: 'Quiz 2024 · Q5', q: '$P(x)$: “$x$ is a dog”, $Q(x)$: “$x$ has four legs”. “All dogs have four legs” is:', options: ['$∃x(P(x) ∧ Q(x))$', '$∀x(P(x) ∧ Q(x))$', '$∀x(P(x) → Q(x))$', '$∃x(P(x) → Q(x))$'], answer: 2, explain: '∀ goes with →.' },
  { id: 'quiz24-6', sec: 'ch1.pred', type: 'mcq', src: 'Quiz 2024 · Q6', q: '$P(x)$: “$x$ is a student”, $Q(x)$: “$x$ studies hard”. $∃x(P(x) ∧ Q(x))$ means:', options: ['All students study hard', 'Some students study hard', 'No students study hard', 'All students don’t study hard'], answer: 1 },
  { id: 'quiz24-7', sec: 'ch1.pred', type: 'mcq', src: 'Quiz 2024 · Q7', q: 'Let $P(x, y)$: “$x$ is greater than $y$”. What does $∀x ∃y P(x, y)$ mean?', options: ['For every $x$, there is some $y$ that is greater than $x$', 'For every $x$, there is some $y$ that $x$ is greater than', 'There exists an $x$ that is greater than all $y$', 'There exists a $y$ that is greater than all $x$'], answer: 1, explain: '$P(x, y)$ says $x > y$: every $x$ is bigger than some $y$.' },
  { id: 'quiz24-9', sec: 'ch1.pred', type: 'mcq', src: 'Quiz 2024 · Q9', q: '$D(x)$: “$x$ is a doctor”, $H(x)$: “$x$ works in a hospital”. “Not all doctors work in hospitals” is:', options: ['$∀x(D(x) → ¬H(x))$', '$∃x(D(x) ∧ ¬H(x))$', '$¬∀x(D(x) → H(x))$', 'Both B and C'], answer: 3, explain: '$¬∀x(D(x) → H(x)) ≡ ∃x ¬(D(x) → H(x)) ≡ ∃x(D(x) ∧ ¬H(x))$.' },
  { id: 'quiz24-10', sec: 'ch1.pred', type: 'mcq', src: 'Quiz 2024 · Q10', q: '$C(x)$: “$x$ is a car”, $F(x)$: “$x$ is fast”. “Only fast vehicles are cars” is:', options: ['$∀x(C(x) → F(x))$', '$∀x(F(x) → C(x))$', '$∀x(C(x) ↔ F(x))$', '$∃x(C(x) ∧ F(x))$'], answer: 0, explain: '“Only fast things are cars” = “if it is a car, it is fast”.' },
  { id: 'pred-no-one', sec: 'ch1.pred', type: 'mcq', src: 'NFCAI Mid 2025 · Q2A v', q: '“No student in your class has taken a course in logic programming” (domain: all people, $S(x)$: $x$ is in your class):', options: ['$∀x(S(x) ∧ ¬L(x))$', '$¬∃x(S(x) ∧ L(x))$', '$∃x(S(x) → ¬L(x))$', '$¬∀x(S(x) → L(x))$'], answer: 1, explain: 'Equivalently $∀x(S(x) → ¬L(x))$.', solution: 'pred-nfcai-trans' },
  { id: 'pred-some', sec: 'ch1.pred', type: 'mcq', src: 'Mid 2025 · Q2A ii', q: '“Somebody in your class has seen a foreign movie” (domain: all people):', options: ['$∃x(S(x) ∧ F(x))$', '$∃x(S(x) → F(x))$', '$∀x(S(x) → F(x))$', '$∀x(S(x) ∧ F(x))$'], answer: 0, explain: '∃ goes with ∧. $∃x(S(x) → F(x))$ would be true as soon as one person is not in your class.', solution: 'pred-mid25-trans' },
  { id: 'pred-every', sec: 'ch1.pred', type: 'mcq', q: '“Every student in this class has taken a course in Java” (domain: all people). Which is WRONG?', options: ['$∀x(S(x) → J(x))$', '$∀x(S(x) ∧ J(x))$', '$¬∃x(S(x) ∧ ¬J(x))$'], answer: 1, explain: '$∀x(S(x) ∧ J(x))$ claims everyone is a student in this class.' },
  { id: 'pred-order', sec: 'ch1.pred', type: 'tf', q: 'Over the integers, $∀x ∃y (x + y = 0)$ and $∃y ∀x (x + y = 0)$ have the same truth value.', answer: false, explain: 'The first is true (take $y = −x$); the second is false (no single $y$ works for every $x$).' },
  { id: 'pred-neg-input', sec: 'ch1.pred', type: 'mcq', q: '$¬∀x ∃y (xy = 1)$ is equivalent to:', options: ['$∃x ∀y (xy ≠ 1)$', '$∀x ∃y (xy ≠ 1)$', '$∃x ∃y (xy ≠ 1)$', '$∀x ∀y (xy ≠ 1)$'], answer: 0, solution: 'pred-neg-nested' },
  { id: 'pred-p2', sec: 'ch1.pred', type: 'tf', src: 'Mid 2023 · Q2C', q: 'For $P(x)$: “$x > 1/x$”, $P(−1/2)$ is true.', answer: true, explain: '$−1/2 > −2$.', solution: 'pred-mid23-c' },
  { id: 'pred-domain', sec: 'ch1.pred', type: 'tf', q: 'If the domain is ${3, 4, 5}$ and $P(x)$ is “$x > 2$”, then $∀x P(x)$ is true.', answer: true },
  { id: 'pred-forall-sym', sec: 'ch1.pred', type: 'mcq', src: 'Mid 2018 · Q2', q: 'The universal quantifier symbol is:', options: ['$∄$', '$∃$', '$∀$', '$∈$'], answer: 2 },

  /* ---------------- 1.5 inference ---------------- */
  { id: 'inf-mt', sec: 'ch1.infer', type: 'mcq', q: '$p → q$, $¬q$  ∴  $¬p$ is …', options: ['Modus ponens', 'Modus tollens', 'Hypothetical syllogism', 'Disjunctive syllogism'], answer: 1 },
  { id: 'inf-res', sec: 'ch1.infer', type: 'mcq', q: '$p ∨ q$, $¬p ∨ r$  ∴  $q ∨ r$ is …', options: ['Resolution', 'Addition', 'Conjunction', 'Disjunctive syllogism'], answer: 0, solution: 'inf-mid25b' },
  { id: 'inf-hs', sec: 'ch1.infer', type: 'mcq', q: '$p → q$, $q → r$  ∴  $p → r$ is …', options: ['Modus ponens', 'Resolution', 'Hypothetical syllogism', 'Simplification'], answer: 2 },
  { id: 'inf-ds', sec: 'ch1.infer', type: 'mcq', q: '$p ∨ q$, $¬p$  ∴  $q$ is …', options: ['Disjunctive syllogism', 'Modus tollens', 'Addition', 'Resolution'], answer: 0 },
  { id: 'inf-fallacy', sec: 'ch1.infer', type: 'mcq', q: '“If you study you pass. You passed. Therefore you studied.” This is …', options: ['Valid — modus ponens', 'Valid — modus tollens', 'The fallacy of affirming the conclusion', 'The fallacy of denying the hypothesis'], answer: 2, explain: '$q$, $p → q$ does **not** give $p$.' },
  { id: 'inf-mp', sec: 'ch1.infer', type: 'tf', src: 'Mid 2018 · Q1', q: '“Modus ponens says a proof of $Q$ is a proof of $P$ or a proof that $P$ implies $Q$.”', answer: false, explain: 'Modus ponens: from $P$ **and** $P → Q$, conclude $Q$.' },
  { id: 'inf-ei', sec: 'ch1.infer', type: 'mcq', q: 'From $∃x P(x)$ we conclude $P(c)$ for some element $c$. This rule is …', options: ['Universal instantiation', 'Existential instantiation', 'Existential generalization', 'Universal generalization'], answer: 1 },
  { id: 'inf-conclude', sec: 'ch1.infer', type: 'mcq', src: 'NFCAI Mid 2025 · Q1B', q: '“If I study, I pass. If I pass, I graduate.” I did **not** graduate. What follows?', options: ['I studied', 'I did not study', 'I passed', 'Nothing can be concluded'], answer: 1, explain: 'Hypothetical syllogism gives study → graduate; modus tollens with ¬graduate gives ¬study.', solution: 'inf-nfcai25b' },

  /* ---------------- 1.6 proofs ---------------- */
  { id: 'pf-tf1', sec: 'ch1.proof', type: 'tf', src: 'Mid 2025 · Q1C', q: 'When proving “If $n^2$ is odd, then $n$ is odd” by contradiction, we start by assuming $n^2$ is odd and $n$ is even.', answer: true, solution: 'pf-n2-odd' },
  { id: 'pf-contra-assume', sec: 'ch1.proof', type: 'mcq', src: 'Mid 2026 · Q1B', q: 'To prove “if $n^3 + 5$ is odd then $n$ is even” **by contraposition**, the first line is:', options: ['Assume $n^3 + 5$ is odd', 'Assume $n$ is odd', 'Assume $n^3 + 5$ is odd and $n$ is odd', 'Assume $n$ is even'], answer: 1, explain: 'Contraposition assumes the negation of the conclusion ($n$ odd) and shows the negation of the hypothesis ($n^3 + 5$ even).', solution: 'pf-mid26b' },
  { id: 'pf-iff', sec: 'ch1.proof', type: 'tf', src: 'Mid 2018 · Q1', q: 'Proving “$P$ if and only if $Q$” requires proving both $P → Q$ and $Q → P$.', answer: true },
  { id: 'pf-lemma', sec: 'ch1.proof', type: 'tf', src: 'Mid 2018 · Q1', q: 'A lemma is a preliminary proposition useful for proving later propositions.', answer: true },
  { id: 'pf-sqrt-first', sec: 'ch1.proof', type: 'mcq', q: 'The proof that $√2$ is irrational starts by assuming …', options: ['$√2$ is irrational', '$√2 = a/b$ in lowest terms', '$a^2$ is even', '$√2 > 1$'], answer: 1, solution: 'pf-sqrt2' },

  /* ---------------- 2.1 sets ---------------- */
  { id: 'quiz24-13', sec: 'ch2.sets', type: 'mcq', src: 'Quiz 2024 · Q13', q: 'The power set of ${a, b}$ contains:', options: ['2 elements', '3 elements', '4 elements', '5 elements'], answer: 2, explain: '$2^2 = 4$: $∅, {a}, {b}, {a, b}$.' },
  { id: 'rev3-1', sec: 'ch2.sets', type: 'tf', src: 'Revision · Q3', q: '$x ∈ {x}$', answer: true },
  { id: 'rev3-2', sec: 'ch2.sets', type: 'tf', src: 'Revision · Q3', q: '${x} ⊆ {x}$', answer: true },
  { id: 'rev3-3', sec: 'ch2.sets', type: 'tf', src: 'Revision · Q3', q: '${x} ∈ {{x}}$', answer: true },
  { id: 'rev3-4', sec: 'ch2.sets', type: 'tf', src: 'Revision · Q3', q: '$∅ ⊆ {x}$', answer: true, explain: 'The empty set is a subset of every set.' },
  { id: 'rev3-5', sec: 'ch2.sets', type: 'tf', src: 'Revision · Q3', q: '${x} ∈ {x}$', answer: false, explain: 'The only element of ${x}$ is $x$, not ${x}$.' },
  { id: 'rev3-6', sec: 'ch2.sets', type: 'tf', src: 'Revision · Q3', q: '$∅ ∈ {x}$', answer: false },
  { id: 'mid26-b1', sec: 'ch2.sets', type: 'tf', src: 'Mid 2026 · Q2B', q: '$∅ ∈ {0}$', answer: false, solution: 'sets-tf-mid26' },
  { id: 'mid26-b4', sec: 'ch2.sets', type: 'tf', src: 'Mid 2026 · Q2B', q: '${∅} ⊂ {∅, {∅}}$', answer: true, solution: 'sets-tf-mid26' },
  { id: 'mid23-ci', sec: 'ch2.sets', type: 'tf', src: 'Mid 2023 · Q1C', q: 'If $2^S = {∅}$, then $S = {{∅}}$.', answer: false, explain: '$P(∅) = {∅}$, so $S = ∅$. (For $S = {{∅}}$, $2^S = {∅, {{∅}}}$.)' },
  { id: 'sets-card', sec: 'ch2.sets', type: 'input', norm: 'num', src: 'Revision · Q4', q: '$|{∅, {∅}, {∅, {∅}}}| = $ ?', answer: '3', solution: 'sets-cardinality' },
  { id: 'sets-power-size', sec: 'ch2.sets', type: 'input', norm: 'num', q: 'If $|S| = 5$, how many elements does $P(S)$ have?', answer: '32' },
  { id: 'sets-cart-size', sec: 'ch2.sets', type: 'input', norm: 'num', q: '$|A| = 3$ and $|B| = 4$. What is $|A × B × B|$?', answer: '48' },
  { id: 'sets-cart-order', sec: 'ch2.sets', type: 'tf', q: 'For any sets $A$ and $B$, $A × B = B × A$.', answer: false, explain: 'Ordered pairs: $(1, a) ≠ (a, 1)$. Equality holds only in special cases (e.g. $A = B$ or one of them empty).' },

  /* ---------------- 2.2 set operations ---------------- */
  { id: 'quiz24-14', sec: 'ch2.setops', type: 'mcq', src: 'Quiz 2024 · Q14', q: 'Let $A = {1, 2, 3}$ and $B = {2, 3, 4}$. What is $(A − B) ∪ (B − A)$?', options: ['${1, 2, 3, 4}$', '${1, 4}$', '${2, 3}$', '$∅$'], answer: 1, solution: 'setops-quiz14' },
  { id: 'setops-ie', sec: 'ch2.setops', type: 'input', norm: 'num', q: '$|A| = 12$, $|B| = 9$, $|A ∩ B| = 4$. Find $|A ∪ B|$.', answer: '17', explain: '$12 + 9 − 4 = 17$.' },
  { id: 'setops-dm', sec: 'ch2.setops', type: 'mcq', q: '$~{A ∪ B}$ equals:', options: ['$~A ∪ ~B$', '$~A ∩ ~B$', '$A ∩ B$', '$~A − B$'], answer: 1, explain: 'De Morgan for sets.' },
  { id: 'setops-diff', sec: 'ch2.setops', type: 'input', norm: 'set', pad: 'set', q: '${1, 3, 5} − {1, 2, 3} = $ ?', answer: '{5}' },
  { id: 'setops-inter', sec: 'ch2.setops', type: 'input', norm: 'set', pad: 'set', q: '${1, 3, 5} ∩ {1, 2, 3} = $ ?', answer: '{1, 3}' },
  { id: 'setops-builder', sec: 'ch2.setops', type: 'mcq', q: 'In the set-builder proof of $A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)$, the step $x ∈ A ∧ (x ∈ B ∨ x ∈ C) ⇔ (x ∈ A ∧ x ∈ B) ∨ (x ∈ A ∧ x ∈ C)$ uses:', options: ['the definition of union', 'De Morgan’s law', 'the distributive law of logic', 'the absorption law'], answer: 2, solution: 'setops-dist-builder' },

  /* ---------------- 2.3 functions ---------------- */
  { id: 'quiz24-11', sec: 'ch2.func', type: 'input', norm: 'num', src: 'Quiz 2024 · Q11', q: 'If $f: ℝ → ℝ$, $f(x) = x^3 − 3x$ and $g(x) = x + 2$, then $(f ∘ g)(1) = $ ?', answer: '18', explain: '$g(1) = 3$, $f(3) = 27 − 9 = 18$. (The quiz options 0, 3, 6, 9 do not contain the right answer.)', solution: 'func-mid25-comp' },
  { id: 'quiz24-12', sec: 'ch2.func', type: 'tf', src: 'Quiz 2024 · Q12', q: '$f(x) = 1/x$ (on the nonzero reals) is its own inverse: $f^{−1} = f$.', answer: true, explain: '$f(f(x)) = 1/(1/x) = x$. The quiz lists both $f(x) = x$ and $f(x) = 1/x$; both satisfy $f^{−1} = f$.' },
  { id: 'mid25-tf3', sec: 'ch2.func', type: 'tf', src: 'Mid 2025 · Q1C', q: 'For $f(x) = x^2$ where $f: ℝ → ℝ$, $f$ is neither injective nor surjective.', answer: true, solution: 'func-x2' },
  { id: 'mid23-cii', sec: 'ch2.func', type: 'tf', src: 'Mid 2023 · Q1C', q: 'The composition $f ∘ g$ cannot be defined unless the range of $f$ is a subset of the domain of $g$.', answer: false, explain: 'It is the **range of $g$** that must lie in the **domain of $f$** ($g$ is applied first).' },
  { id: 'func-inv-mcq', sec: 'ch2.func', type: 'mcq', src: 'NFCAI Mid 2025 · Q2B', q: 'The inverse of $f(x) = x^3 + 1$ is:', options: ['$∛x − 1$', '$∛(x − 1)$', '$1/(x^3 + 1)$', '$(x − 1)^3$'], answer: 1, solution: 'func-inv-x3' },
  { id: 'func-inv-lin', sec: 'ch2.func', type: 'mcq', src: 'Mid 2025 · Q2C', q: 'The inverse of $f(x) = 2x + 3$ is:', options: ['$(x + 3)/2$', '$2x − 3$', '$(x − 3)/2$', '$1/(2x + 3)$'], answer: 2, solution: 'func-inv-2x3' },
  { id: 'func-onto-2x', sec: 'ch2.func', type: 'tf', q: '$f(x) = 2x$ from $ℤ$ to $ℤ$ is onto.', answer: false, explain: 'Odd integers have no pre-image.' },
  { id: 'func-bij-lin', sec: 'ch2.func', type: 'tf', src: 'Revision · Q6a', q: '$f(x) = −3x + 4$ is a bijection from $ℝ$ to $ℝ$.', answer: true, solution: 'func-bij-rev6' },
  { id: 'func-floor', sec: 'ch2.func', type: 'input', norm: 'num', q: '$⌊−1/2⌋ = $ ?', answer: '-1' },
  { id: 'func-ceil', sec: 'ch2.func', type: 'input', norm: 'num', q: '$⌈−1/2⌉ = $ ?', answer: '0' },

  /* ---------------- 2.4 sequences ---------------- */
  { id: 'seq-next', sec: 'ch2.seq', type: 'mcq', src: 'Revision · Q11a', q: 'Next term of $3, 6, 11, 18, 27, 38, 51, 66, 83, 102, …$ ?', options: ['121', '123', '125', '119'], answer: 1, explain: '$a_n = n^2 + 2$; $11^2 + 2 = 123$.', solution: 'seq-rev' },
  { id: 'seq-geo-r', sec: 'ch2.seq', type: 'input', norm: 'num', q: 'Common ratio of the geometric sequence $6, 2, 2/3, …$ ?', answer: '1/3', accept: ['0.3333'] },
  { id: 'seq-sum100', sec: 'ch2.seq', type: 'input', norm: 'num', q: '$∑_{k=1}^{100} k = $ ?', answer: '5050', explain: '$100 · 101 / 2$.' },
  { id: 'seq-double', sec: 'ch2.seq', type: 'input', norm: 'num', src: 'Revision · Q12', q: '$∑_{i=0}^{3} ∑_{j=0}^{2} (3i + 2j) = $ ?', answer: '78', solution: 'sum-double' },
  { id: 'seq-rec', sec: 'ch2.seq', type: 'input', norm: 'num', src: 'Revision · Q9', q: '$a_n = −2a_{n−1}$, $a_0 = −1$. Find $a_5$.', answer: '32', solution: 'seq-rec' },

  /* ---------------- 2.5 matrices ---------------- */
  { id: 'mat-size', sec: 'ch2.mat', type: 'mcq', q: 'If $A$ is $3 × 2$ and $B$ is $2 × 4$, then $AB$ is:', options: ['$2 × 2$', '$3 × 4$', '$4 × 3$', 'not defined'], answer: 1 },
  { id: 'mat-undef', sec: 'ch2.mat', type: 'mcq', q: 'If $A$ is $3 × 2$ and $B$ is $2 × 4$, then $BA$ is:', options: ['$2 × 2$', '$4 × 3$', '$3 × 4$', 'not defined'], answer: 3, explain: 'Columns of $B$ (4) ≠ rows of $A$ (3).' },
  { id: 'mat-comm', sec: 'ch2.mat', type: 'tf', q: 'For square matrices, $AB = BA$ always.', answer: false, solution: 'mat-product' },
  { id: 'mat-boolvsmeet', sec: 'ch2.mat', type: 'mcq', src: 'Revision · Q13', q: '$A = [[1, 1], [0, 1]]$, $B = [[0, 1], [1, 0]]$. $A ⊙ B = $ ?', options: ['$[[0, 1], [0, 0]]$', '$[[1, 1], [1, 0]]$', '$[[1, 1], [1, 1]]$', '$[[1, 0], [1, 1]]$'], answer: 1, explain: 'Row × column with ∧/∨. Option A is the meet $A ∧ B$ — the revision sheet’s slip.', solution: 'mat-rev13' },

  /* ---------------- 3 relations ---------------- */
  { id: 'rel-count-3', sec: 'ch3.rel', type: 'input', norm: 'num', q: 'How many relations are there on a set with 3 elements?', answer: '512', explain: '$2^{3^2} = 2^9$.', solution: 'rel-count' },
  { id: 'rel-div-sym', sec: 'ch3.rel', type: 'tf', q: 'The “divides” relation on $ℤ⁺$ is symmetric.', answer: false, explain: '$1 | 2$ but $2 ∤ 1$.', solution: 'rel-divides-props' },
  { id: 'rel-div-z', sec: 'ch3.rel', type: 'tf', q: 'The “divides” relation on $ℤ$ (all integers) is reflexive.', answer: false, explain: '$0$ does not divide $0$.' },
  { id: 'rel-empty', sec: 'ch3.rel', type: 'tf', q: 'On a nonempty set, the empty relation is symmetric, antisymmetric and transitive, but not reflexive.', answer: true },
  { id: 'rel-both', sec: 'ch3.rel', type: 'tf', q: 'A relation cannot be both symmetric and antisymmetric.', answer: false, explain: '${(1, 1), (2, 2)}$ is both.' },
  { id: 'rel-anti-matrix', sec: 'ch3.rep', type: 'mcq', q: 'In the matrix of an antisymmetric relation …', options: ['the diagonal is all 1', 'the matrix equals its transpose', 'no two entries $m_{ij}$ and $m_{ji}$ with $i ≠ j$ are both 1', 'the diagonal is all 0'], answer: 2 },
  { id: 'rep-compose', sec: 'ch3.rep', type: 'mcq', q: 'The matrix of $S ∘ R$ is:', options: ['$M_S ⊙ M_R$', '$M_R ⊙ M_S$', '$M_R ∧ M_S$', '$M_R ∨ M_S$'], answer: 1, explain: '$R$ is applied first, so its matrix comes first.', solution: 'rep-compose' },
  { id: 'comb-def', sec: 'ch3.comb', type: 'mcq', q: '$(a, c) ∈ S ∘ R$ means:', options: ['$(a, c) ∈ R$ and $(a, c) ∈ S$', 'there is $b$ with $(a, b) ∈ S$ and $(b, c) ∈ R$', 'there is $b$ with $(a, b) ∈ R$ and $(b, c) ∈ S$', '$(c, a) ∈ R ∘ S$'], answer: 2 },
  { id: 'comb-trans-thm', sec: 'ch3.comb', type: 'tf', q: '$R$ is transitive if and only if $R^n ⊆ R$ for every $n ≥ 1$.', answer: true },
  { id: 'clos-sym', sec: 'ch3.clos', type: 'mcq', q: 'The symmetric closure of $R$ is:', options: ['$R ∩ R^{−1}$', '$R ∪ R^{−1}$', '$R ∪ Δ$', '$R^2$'], answer: 1 },
  { id: 'clos-ref', sec: 'ch3.clos', type: 'input', norm: 'set', pad: 'set', q: 'Reflexive closure of ${(1, 2), (2, 2)}$ on ${1, 2, 3}$? (write the pairs)', answer: '{(1,1), (1,2), (2,2), (3,3)}', hint: 'Write pairs like (1,2), separated by commas.' },
  { id: 'eqv-def', sec: 'ch3.eqv', type: 'mcq', q: 'An equivalence relation is …', options: ['reflexive, antisymmetric, transitive', 'reflexive, symmetric, transitive', 'symmetric and transitive', 'irreflexive and transitive'], answer: 1, explain: 'Reflexive + antisymmetric + transitive is a partial order.' },
  { id: 'eqv-classes', sec: 'ch3.eqv', type: 'input', norm: 'num', q: 'How many equivalence classes does congruence modulo 5 have on $ℤ$?', answer: '5' },
  { id: 'eqv-partition', sec: 'ch3.eqv', type: 'tf', q: 'Two different equivalence classes of the same relation can share an element.', answer: false, explain: 'Classes are equal or disjoint — they partition the set.' }
]);
