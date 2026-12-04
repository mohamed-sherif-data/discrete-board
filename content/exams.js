/* Mock-exam templates.
   part.kind: 'written' (a solved problem with written:true, self-graded against its board solution)
              'auto'    (bank + generated questions) · 'bank' · 'gen'                           */
DS.add.exam({
  id: 'mid', title: 'Midterm — Dr. Rehab’s format', minutes: 60,
  blurb: 'Same layout as the 2024/25 and 2025/26 midterms: an equivalence by rules, an argument, a proof, true/false, translations with quantifiers, functions and sets.',
  ar: 'نفس شكل الميدتيرم: تكافؤ بالقوانين، حجة، برهان، صح وغلط، ترجمة، دوال ومجموعات.',
  parts: [
    { label: 'Q1A · Equivalence using rules', kind: 'written', secs: ['ch1.equiv'], n: 1, marks: 3 },
    { label: 'Q1B · Rules of inference', kind: 'written', secs: ['ch1.infer'], n: 1, marks: 3 },
    { label: 'Q1C · Proof technique', kind: 'written', secs: ['ch1.proof'], n: 1, marks: 2 },
    { label: 'Q1D · True / False', kind: 'bank', secs: ['ch1.proof', 'ch2.sets', 'ch2.func'], n: 3, marks: 1 },
    { label: 'Q2A · Translate with quantifiers', kind: 'written', secs: ['ch1.pred'], n: 1, marks: 4 },
    { label: 'Q2B · Functions', kind: 'auto', secs: ['ch2.func'], n: 3, marks: 1 },
    { label: 'Q2C · Sets', kind: 'auto', secs: ['ch2.sets', 'ch2.setops'], n: 2, marks: 1 }
  ]
});
DS.add.exam({
  id: 'final', title: 'Final review — chapters 1 to 3', minutes: 120,
  blurb: 'A longer paper over the whole syllabus, including relations (composition, powers, closures, equivalence relations).',
  ar: 'امتحان أطول على المنهج كله، ومنه العلاقات.',
  parts: [
    { label: 'Equivalence using rules', kind: 'written', secs: ['ch1.equiv'], n: 1, marks: 3 },
    { label: 'Argument', kind: 'written', secs: ['ch1.infer'], n: 1, marks: 3 },
    { label: 'Proof', kind: 'written', secs: ['ch1.proof'], n: 1, marks: 3 },
    { label: 'Translation', kind: 'written', secs: ['ch1.pred'], n: 1, marks: 3 },
    { label: 'Sets & functions', kind: 'written', secs: ['ch2.sets', 'ch2.setops', 'ch2.func', 'ch2.seq', 'ch2.mat'], n: 2, marks: 3 },
    { label: 'Relations', kind: 'written', secs: ['ch3.rel', 'ch3.comb', 'ch3.rep', 'ch3.clos', 'ch3.eqv'], n: 2, marks: 4 },
    { label: 'Logic — short answers', kind: 'auto', secs: ['ch1.prop', 'ch1.equiv', 'ch1.pred', 'ch1.infer'], n: 5, marks: 1 },
    { label: 'Basic structures — short answers', kind: 'auto', secs: ['ch2.sets', 'ch2.setops', 'ch2.func', 'ch2.seq', 'ch2.mat'], n: 5, marks: 1 },
    { label: 'Relations — short answers', kind: 'auto', secs: ['ch3.rel', 'ch3.comb', 'ch3.rep', 'ch3.clos', 'ch3.eqv'], n: 5, marks: 1 }
  ]
});
DS.add.exam({
  id: 'quick-logic', title: 'Quick check — Logic', minutes: 20,
  blurb: '12 short questions on chapter 1, graded instantly.',
  parts: [{ label: 'Chapter 1', kind: 'auto', secs: ['ch1.prop', 'ch1.apps', 'ch1.equiv', 'ch1.pred', 'ch1.infer', 'ch1.proof'], n: 12, marks: 1 }]
});
DS.add.exam({
  id: 'quick-structures', title: 'Quick check — Basic Structures', minutes: 20,
  blurb: '12 short questions on sets, functions, sequences and matrices.',
  parts: [{ label: 'Chapter 2', kind: 'auto', secs: ['ch2.sets', 'ch2.setops', 'ch2.func', 'ch2.seq', 'ch2.mat'], n: 12, marks: 1 }]
});
DS.add.exam({
  id: 'quick-relations', title: 'Quick check — Relations', minutes: 20,
  blurb: '12 short questions on relations, mostly generated with fresh numbers.',
  parts: [{ label: 'Chapter 3', kind: 'auto', secs: ['ch3.rel', 'ch3.comb', 'ch3.rep', 'ch3.clos', 'ch3.eqv'], n: 12, marks: 1 }]
});
