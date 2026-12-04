/* ============================================================
   DS.store — everything a student does is saved locally.
   No accounts: one JSON object in localStorage, with export /
   import so progress can move between devices.
   ============================================================ */
(function (root) {
  'use strict';
  const DS = root.DS = root.DS || {};
  const KEY = 'discrete-board.v1';

  let ok = true;
  try { localStorage.setItem('__db', '1'); localStorage.removeItem('__db'); } catch (e) { ok = false; }

  const fresh = () => ({
    v: 1,
    theme: null,          // 'light' | 'dark' | null (follow system)
    ar: true,             // show Arabic helper lines
    speed: 0.75,
    seen: {},             // problemId → { max, done, t }
    lessons: {},          // sectionId → timestamp read
    practice: {},         // sectionId → { a: attempts, c: correct }
    log: [],              // recent answers { q, sec, ok, t }
    exams: [],            // { tpl, t, score, max, bySec }
    last: null            // { route, title, t }
  });

  let data = fresh();
  try {
    const raw = ok && localStorage.getItem(KEY);
    if (raw) data = Object.assign(fresh(), JSON.parse(raw));
  } catch (e) { /* corrupted → start fresh */ }

  let timer = 0;
  function save() {
    if (!ok) return;
    clearTimeout(timer);
    timer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }, 120);
  }

  const S = DS.store = {
    available: ok,
    get: () => data,
    set(k, v) { data[k] = v; save(); },
    save,

    markSeen(id, n, total) {
      const s = data.seen[id] || { max: 0, done: false };
      s.max = Math.max(s.max, n);
      s.done = s.done || n >= total;
      s.t = Date.now();
      data.seen[id] = s; save();
    },
    isDone: id => !!(data.seen[id] && data.seen[id].done),
    progressOf: id => data.seen[id] || null,

    markLesson(id) { data.lessons[id] = Date.now(); save(); },
    lessonRead: id => !!data.lessons[id],

    answer(sec, qid, correct) {
      const p = data.practice[sec] || { a: 0, c: 0 };
      p.a++; if (correct) p.c++;
      data.practice[sec] = p;
      data.log.push({ q: qid, sec, ok: !!correct, t: Date.now() });
      if (data.log.length > 400) data.log = data.log.slice(-400);
      save();
    },
    accuracy(sec) { const p = data.practice[sec]; return p && p.a ? p.c / p.a : null; },

    addExam(rec) { data.exams.push(rec); if (data.exams.length > 60) data.exams = data.exams.slice(-60); save(); },
    setLast(route, title) { data.last = { route, title, t: Date.now() }; save(); },

    exportJSON: () => JSON.stringify(data, null, 1),
    importJSON(txt) {
      const obj = JSON.parse(txt);
      if (!obj || typeof obj !== 'object' || !obj.seen) throw new Error('This file is not a Discrete Board backup.');
      data = Object.assign(fresh(), obj); save();
    },
    reset() { const keep = { theme: data.theme, ar: data.ar, speed: data.speed }; data = Object.assign(fresh(), keep); save(); }
  };
  return S;
})(typeof window !== 'undefined' ? window : globalThis);
