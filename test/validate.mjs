// Content + math validator. Run: node test/validate.mjs
// Loads the math kit and all content (no browser needed) and checks that every problem,
// question, generator and exam template is well-formed and that the kit gives textbook answers.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'src', 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => !/views\/|app\.js/.test(f));

const ctx = { console, Math, JSON, Date, Set, Map, Number, String, Array, Object, Error, RegExp, parseInt, parseFloat, isNaN };
ctx.window = ctx; ctx.globalThis = ctx;
ctx.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
vm.createContext(ctx);
for (const f of scripts) vm.runInContext(readFileSync(resolve(root, 'src', f), 'utf8'), ctx, { filename: f });

const { DS } = ctx, K = DS.kit, F = DS.fmt, C = DS.content;
let errors = 0, checks = 0;
const fail = (where, msg) => { errors++; console.error(`✗ ${where}: ${msg}`); };
const ok = (cond, where, msg) => { checks++; if (!cond) fail(where, msg); };
const eq = (a, b, where) => ok(JSON.stringify(a) === JSON.stringify(b), where, `expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);

/* ---------- 1. the kit reproduces textbook answers ---------- */
eq(K.classify('(p ∧ q) → p').kind, 'tautology', 'kit classify');
eq(K.classify('(¬p ∧ q) ∧ (p ∨ ¬q)').kind, 'contradiction', 'kit classify');
eq(K.equivalent('(¬p ∧ a) → q', '¬q → (p ∨ ¬a)').equivalent, true, 'kit Mid 2025 Q1A');
eq(K.equivalent('(p ∨ q) → ¬a', 'a → (¬q ∧ ¬p)').equivalent, true, 'kit Mid 2026 Q1C');
eq(K.equivalent('p → (q → r)', '(p → q) → r').equivalent, false, 'kit quiz Q4');
eq(K.sortPairs(K.compose([[1, 1], [1, 4], [2, 3], [3, 1], [3, 4]], [[1, 0], [2, 0], [3, 1], [3, 2], [4, 1]])), [[1, 0], [1, 1], [2, 1], [2, 2], [3, 0], [3, 1]], 'kit Rosen S∘R');
eq(K.sortPairs(K.compose([[1, 2], [1, 3], [2, 3], [2, 4], [3, 1]], [[2, 1], [3, 1], [3, 2], [4, 2]])), [[1, 1], [1, 2], [2, 1], [2, 2]], 'kit Revision Q14');
eq(K.boolProd([[1, 0, 1], [1, 1, 0], [0, 0, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 1]]), [[1, 1, 1], [0, 1, 1], [0, 0, 0]], 'kit Rosen Boolean product');
eq(K.boolProd([[1, 1], [0, 1]], [[0, 1], [1, 0]]), [[1, 1], [1, 0]], 'kit Revision Q13 (corrected)');
eq(K.closureByPowers([[1, 0, 1], [0, 1, 0], [1, 1, 0]]).star, [[1, 1, 1], [0, 1, 0], [1, 1, 1]], 'kit transitive closure');
eq(K.mul([[1, 0, 4], [2, 1, 1], [3, 1, 0], [0, 2, 2]], [[2, 4], [1, 1], [3, 0]]), [[14, 4], [8, 9], [7, 13], [8, 2]], 'kit Rosen product');
eq(K.composePoly('x^2 + 1', 'x + 2'), 'x^2 + 4x + 5', 'kit f∘g');
eq(K.evalArith('3x^2 - 1', 11).toString(), '362', 'kit Mid 2023 (corrected)');
eq(K.evalArith('x^3 - 3x', 3).toString(), '18', 'kit Mid 2025 Q2B');
eq(K.powerSet([0, 1, 2]).length, 8, 'kit power set');
eq(K.props([1, 2, 3, 4], [[2, 1], [3, 1], [3, 2], [4, 1], [4, 2], [4, 3]]).transitive.ok, true, 'kit R4 transitive');
eq(K.props([1, 2, 3, 4], [[1, 1], [1, 2], [2, 1], [2, 2], [3, 4], [4, 1], [4, 4]]).transitive.ok, false, 'kit R1 not transitive');

/* ---------- 2. structure ---------- */
const KINDS = ['expr', 'lines', 'text', 'warn', 'tbl', 'mx', 'graph', 'venn', 'map'];
const dollarsBalanced = s => typeof s !== 'string' || (s.match(/\$/g) || []).length % 2 === 0;
const formats = (s, fn, where) => { try { fn(s); } catch (e) { fail(where, 'cannot format: ' + e.message); } };

ok(C.chapters.length === 3, 'chapters', 'expected 3 chapters');
for (const p of C.problems) {
  const w = `problem ${p.id}`;
  ok(!!C.sections[p.sec], w, `unknown section ${p.sec}`);
  ok(typeof p.statement === 'string' && p.statement.length > 5, w, 'missing statement');
  ok(dollarsBalanced(p.statement), w, 'unbalanced $ in statement');
  ok(!/\\[{}]/.test(p.statement), w, 'stray backslash-brace in statement');
  ok(Array.isArray(p.steps) && p.steps.length > 0, w, 'no steps');
  (p.steps || []).forEach((st, i) => {
    const sw = `${w} step ${i + 1}`;
    ok(typeof st.why === 'string' && st.why.trim().length > 0, sw, 'missing why');
    const kinds = KINDS.filter(k => st[k] != null);
    ok(kinds.length === 1, sw, `needs exactly one content kind, has [${kinds}]`);
    if (st.tbl) ok(st.row === 'all' || (Number.isInteger(st.row) && st.row >= 0 && st.row < st.tbl.rows.length), sw, 'bad row index');
    if (st.expr != null) formats(st.expr, F.math, sw);
    if (st.text != null) { ok(dollarsBalanced(st.text), sw, 'unbalanced $ in text'); formats(st.text, F.rich, sw); }
    if (st.warn != null) ok(dollarsBalanced(st.warn), sw, 'unbalanced $ in warn');
    if (st.lines) ok(st.lines.every(l => typeof l === 'string'), sw, 'lines must be strings');
    if (st.venn) formats(st.venn.expr, e => e && K.parse(e, 'set'), sw);
    if (st.mx) ok([].concat(st.mx).every(x => typeof x === 'string' || (Array.isArray(x.m) && x.m.every(r => r.length === x.m[0].length))), sw, 'bad matrix');
    if (st.graph) ok(st.graph.edges.every(e => K.has(st.graph.nodes, e[0]) && K.has(st.graph.nodes, e[1])), sw, 'edge uses an unknown node');
  });
}
for (const id in C.lessons) {
  ok(!!C.sections[id], `lesson ${id}`, 'unknown section');
  C.lessons[id].blocks.forEach((b, i) => {
    if (b.ex) [].concat(b.ex).forEach(x => ok(!!C.byId[x], `lesson ${id} block ${i + 1}`, `example ${x} not found`));
    for (const k of ['p', 'tip', 'warn']) if (b[k]) ok(dollarsBalanced(b[k]), `lesson ${id} block ${i + 1}`, 'unbalanced $');
    if (b.table) b.table.rows.forEach(r => ok(r.length === b.table.head.length, `lesson ${id} block ${i + 1}`, 'table row length'));
  });
}
DS.q.allSections().forEach(s => ok(!!C.lessons[s.id], `section ${s.id}`, 'has no lesson'));

const checkQ = (q, where) => {
  ok(!!C.sections[q.sec], where, `unknown section ${q.sec}`);
  ok(typeof q.q === 'string' && q.q.length > 3 && dollarsBalanced(q.q), where, 'bad question text');
  ok(['mcq', 'tf', 'input'].includes(q.type), where, 'bad type');
  if (q.type === 'mcq') ok(Array.isArray(q.options) && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length && new Set(q.options).size === q.options.length, where, 'bad options/answer');
  if (q.type === 'tf') ok(typeof q.answer === 'boolean', where, 'tf answer must be boolean');
  if (q.type === 'input') ok(typeof q.answer === 'string' && q.answer.length > 0, where, 'input answer must be a non-empty string');
  if (q.norm === 'expr') formats(q.answer, a => K.parse(a), where);
  if (q.solution) ok(!!C.byId[q.solution], where, `solution ${q.solution} not found`);
  if (q.explain) ok(dollarsBalanced(q.explain), where, 'unbalanced $ in explanation');
};
C.questions.forEach(q => checkQ(q, `question ${q.id}`));
let generated = 0;
for (const g of C.generators) {
  ok(!!C.sections[g.sec], `generator ${g.id}`, 'unknown section');
  for (let s = 1; s <= 150; s++) {
    try { const q = g.make(K.rng(s * 7919), s); q.sec = q.sec || g.sec; checkQ(q, `generator ${g.id} seed ${s}`); generated++; }
    catch (e) { fail(`generator ${g.id} seed ${s}`, e.message); break; }
  }
}
for (const t of C.exams) {
  t.parts.forEach(p => {
    p.secs.forEach(s => ok(!!C.sections[s], `exam ${t.id}`, `unknown section ${s}`));
    if (p.kind === 'written') ok(C.problems.filter(x => x.written && p.secs.includes(x.sec)).length >= (p.n || 1), `exam ${t.id} · ${p.label}`, 'not enough written problems');
    else ok(C.questions.filter(q => p.secs.includes(q.sec)).length + C.generators.filter(g => p.secs.includes(g.sec)).length > 0, `exam ${t.id} · ${p.label}`, 'no questions');
  });
}

console.log(`\n${C.chapters.length} chapters · ${Object.keys(C.lessons).length} lessons · ${C.problems.length} solved problems (${C.problems.filter(p => p.src).length} with a source, ${C.problems.filter(p => p.written).length} usable as written exam items)`);
console.log(`${C.questions.length} bank questions · ${C.generators.length} generators (${generated} samples checked) · ${C.exams.length} exam templates`);
console.log(errors ? `\n${errors} problem(s) found in ${checks} checks.` : `\nAll ${checks} checks passed.`);
process.exit(errors ? 1 : 0);
