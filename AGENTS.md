# AGENTS.md — working on Discrete Board

Instructions for AI coding agents (OpenCode, Claude Code, Codex…) and for humans adding content.

## What this is
A static, offline study platform for **Discrete Structures (CS201, FCI Minia — Dr. Rehab Emad)**.
Plain JavaScript, **no dependencies, no network, no build tools beyond Node**. The whole app ships as
one file, `docs/index.html`, which GitHub Pages serves.

## Commands
```bash
node test/validate.mjs   # must pass before every commit (checks content + math)
node build.mjs           # writes docs/index.html — commit it together with your source change
```
During development, open `src/index.html` directly in a browser (it loads the separate files).

## Layout
```
src/core/kit.js        math library — truth tables, sets, relations, matrices, exact arithmetic
src/core/fmt.js        string → typeset HTML (math, $…$ in prose)
src/core/registry.js   DS.add.* (the content API) and DS.make.* helpers
src/core/store.js      localStorage progress
src/core/ui.js         DOM helper h(), router, icons
src/views/*.js         board player, quiz card, pages, practice/exam, tools, SVG visuals
src/css/app.css        all styles (palette from the OOP-cpp site)
content/*.js           chapters, lessons, solved problems, question bank, generators, exams
```
Script order is defined in `src/index.html`; the build keeps it.

## Golden rules
1. **Never hand-type an answer the kit can compute.** Truth tables, set results, S∘R, Rⁿ, closures,
   matrix products, f∘g values — build them with `DS.kit` / `DS.make` so they are correct by construction.
2. Every step has a `why` (the law / rule name, in English). One law per line in equivalence proofs —
   commutative and associative steps get their own line or are named together.
3. English for maths and rule names; Arabic (`ar:`) only as a short helper line when it really helps.
4. Problems from a real exam or sheet get `src: 'Mid 2025 · Q1A'`. If an official model answer is wrong,
   add a `warn:` step that explains the slip calmly and gives the correct value.
5. No external fonts, CDNs, images from the web or npm packages. Must keep working from `file://`.
6. Write braces literally: `{1, 2, 3}` — never `\{`.

## Notation inside strings
| Where | Syntax |
|---|---|
| `expr`, `lines`, `note`, matrix labels | whole string is maths: `x^2`, `x^{n+1}`, `a_n`, `a_{n−1}`, `~A` / `~{A ∩ B}` (complement) |
| `statement`, `text`, `warn`, `why`, lesson prose, questions | prose with `$…$` for maths and `**bold**` |
| lone lowercase letters | become italic variables automatically (the article "a" between words stays upright) |

Use real symbols: `¬ ∧ ∨ → ↔ ⊕ ≡ ∀ ∃ ∈ ∉ ⊆ ⊂ ∪ ∩ − ∅ ℤ ℕ ℝ ≤ ≥ ≠ ∘ ⊙ ∴ ⇒`. Use `−` (U+2212) for minus.

## Content API

### Solved problem (board)
```js
DS.add.problems([{
  id: 'eq-mid25a',               // unique, used in URLs (#/solve/eq-mid25a)
  sec: 'ch1.equiv',              // section id from content/chapters.js
  title: 'Equivalence by rules',
  src: 'Mid 2025 · Q1A',         // optional: shows an exam badge
  written: true,                 // optional: can be drawn as a written question in mock exams
  numbered: true,                // optional: show line numbers (arguments) — use ref: '1, 3' on steps
  statement: 'Prove … $((¬p ∧ a) → q) ≡ (¬q → p ∨ ¬a)$',
  given: ['p : …', 'q : …'],     // optional context lines under the statement
  steps: [ /* see below */ ]
}]);
```
**Step kinds — exactly one per step**, plus `why` (required), optional `note`, `ar`, `ref`, `end: true` (final line):

| Kind | Example |
|---|---|
| `expr` | `{ expr: '≡ ¬(¬p ∧ a) ∨ q', why: 'Implication law', note: 'A → B ≡ ¬A ∨ B' }` |
| `lines` | `{ lines: ['∀x C(x)', '∀x (S(x) → C(x))'], why: 'i.' }` |
| `text` | `{ text: 'So $n^3 + 5$ is even.', why: 'Definition of even' }` |
| `warn` | `{ warn: 'The model answer says 281 …', why: 'Model answer slip' }` |
| table row | `const t = DS.make.truth(['p','q'], ['p → q']);` then `...DS.make.rows(t)` or `{ tbl: t, row: 'all', mark: [1] }` |
| `mx` | `{ mx: [DS.make.M(A, 'A'), '⊙', DS.make.M(B, 'B'), '=', DS.make.M(DS.kit.boolProd(A, B))], why: '…' }` |
| `graph` | `{ graph: { nodes: [1,2,3], edges: R, add: newPairs, hl: highlighted }, why: '…' }` |
| `venn` | `{ venn: { sets: ['A','B'], expr: 'A − B', items: { A, B } }, why: '…' }` |
| `map` | `{ map: { from: A, to: B, pairs: f, name: 'f', hl: [...] }, why: '…' }` |

Consecutive steps that use the **same table object** reveal rows of one shared table.

### Lesson
```js
DS.add.lesson('ch1.equiv', [
  { h2: 'Title' }, { p: 'Prose with $math$' }, { def: ['Term', 'definition'] },
  { tip: '…', title: 'Exam tip' }, { warn: '…' }, { ar: 'سطر عربي' },
  { list: ['…'] }, { ol: ['…'] }, { math: ['display line'] },
  { table: { head: ['Law', 'Equivalence'], math: [1], rows: [['De Morgan', '¬(p ∧ q) ≡ ¬p ∨ ¬q']] } },
  { viz: { venn: {…} } }, { ex: ['problem-id', 'other-id'] }
]);
```

### Practice question
```js
DS.add.questions([
  { id: 'quiz24-1', sec: 'ch1.prop', type: 'mcq', src: 'Quiz 2024 · Q1', q: '…', options: ['…'], answer: 2, explain: '…', solution: 'prop-cci-rain' },
  { id: 'x', sec: 'ch2.sets', type: 'tf', q: '$∅ ∈ {0}$', answer: false },
  { id: 'y', sec: 'ch2.seq', type: 'input', norm: 'num', q: '…', answer: '5050' }   // norm: num | set | expr | text
]);
```
`norm: 'expr'` accepts any logically equivalent proposition. `norm: 'set'` ignores order, spaces and repeats.

### Generator (infinite practice)
```js
DS.add.generator({ id: 'compose', sec: 'ch2.func', title: 'Evaluate (f∘g)(a)',
  make(r) { /* r.int(a,b), r.pick(arr), r.shuffle(arr), r.chance(p) */ return { type: 'input', norm: 'num', q: '…', answer: '18', explain: '…' }; } });
```
The validator runs every generator with 150 seeds — keep them deterministic for a given `r`.

### Mock exam template
See `content/exams.js`. `kind: 'written'` draws from problems with `written: true` in the given sections.

## Before you finish
- [ ] `node test/validate.mjs` passes
- [ ] `node build.mjs` run and `docs/index.html` committed
- [ ] Opened the new problem on the board (`#/solve/<id>/all`) and checked it reads well in light and dark
