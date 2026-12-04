/* ============================================================
   DS.content + DS.add — the contract between engine and content.
   Content files (content/*.js) only call DS.add.* — see AGENTS.md.
   ============================================================ */
(function (root) {
  'use strict';
  const DS = root.DS = root.DS || {};
  const K = DS.kit;

  const C = DS.content = {
    chapters: [],          // { id, n, title, ar, blurb, sections: [{ id, title, ar }] }
    sections: {},          // id → section (+ chapter)
    lessons: {},           // sectionId → { blocks }
    problems: [],          // solved problems (board)
    byId: {},
    questions: [],         // practice bank
    qById: {},
    generators: [],        // { id, sec, title, make(rng) }
    exams: []              // exam templates
  };

  DS.add = {
    chapter(ch) {
      C.chapters.push(ch);
      ch.sections.forEach((s, i) => { s.chapter = ch.id; s.n = ch.n + '.' + (i + 1); C.sections[s.id] = s; });
    },
    lesson(sec, blocks) { C.lessons[sec] = { sec, blocks }; },
    problems(list) {
      list.forEach(p => {
        if (C.byId[p.id]) throw new Error('Duplicate problem id ' + p.id);
        C.problems.push(p); C.byId[p.id] = p;
      });
    },
    questions(list) {
      list.forEach(q => {
        if (C.qById[q.id]) throw new Error('Duplicate question id ' + q.id);
        C.questions.push(q); C.qById[q.id] = q;
      });
    },
    generator(g) { C.generators.push(g); },
    exam(tpl) { C.exams.push(tpl); }
  };

  /* -------- helpers for authors: build step payloads from data -------- */
  const make = DS.make = {
    /* truth table object shared by consecutive { tbl, row } steps */
    truth(vars, cols, opts) { return K.truthTable(vars, cols, opts); },
    membership(vars, cols, opts) { return K.truthTable(vars, cols, Object.assign({ mode: 'set' }, opts)); },
    table(head, rows, opts) { return Object.assign({ kind: 'plain', head, rows }, opts || {}); },
    /* one row of reveal steps for a table: tbl, whyFn(i) */
    rows(tbl, why, extra) {
      return tbl.rows.map((r, i) => Object.assign({ tbl, row: i, why: typeof why === 'function' ? why(i, r) : (why || 'Row ' + (i + 1)) }, extra ? extra(i, r) : null));
    },
    M(m, label, opts) { return Object.assign({ m, label }, opts || {}); },
    pairs: (R, A) => K.fmtPairs(A ? K.sortPairs(R, A) : R),
    set: S => K.fmtSet(S),
    sorted: S => S.slice().sort((a, b) => (typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b))))
  };

  /* -------- lookups -------- */
  DS.q = {
    chapterOf: secId => C.chapters.find(c => c.id === (C.sections[secId] || {}).chapter),
    problemsIn: secId => C.problems.filter(p => p.sec === secId),
    questionsIn: secId => C.questions.filter(q => q.sec === secId),
    sectionTitle: secId => (C.sections[secId] || {}).title || secId,
    allSections: () => C.chapters.reduce((a, c) => a.concat(c.sections), [])
  };
})(typeof window !== 'undefined' ? window : globalThis);
