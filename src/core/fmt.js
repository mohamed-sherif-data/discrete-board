/* ============================================================
   DS.fmt — turns plain strings into typeset HTML.
     math(s)  : whole string is mathematics
     rich(s)  : prose with $math$ segments and **bold**
   Notation understood inside math:
     x^2  x^{n+1}      superscript
     a_n  a_{n-1}      subscript
     ~A   ~{A ∩ B}     overline (set complement)
     lone lowercase letters become italic variables
   ============================================================ */
(function (root) {
  'use strict';
  const DS = root.DS = root.DS || {};

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* read a balanced {...} group starting at s[i] === '{' ; returns [inner, nextIndex] */
  function group(s, i) {
    let depth = 0;
    for (let j = i; j < s.length; j++) {
      if (s[j] === '{') depth++;
      else if (s[j] === '}') { depth--; if (depth === 0) return [s.slice(i + 1, j), j + 1]; }
    }
    return [s.slice(i + 1), s.length];
  }

  /* structural pass: ^ _ ~ → tags (works on raw text, escapes leaves) */
  function struct(s) {
    let out = '', i = 0;
    while (i < s.length) {
      const c = s[i];
      if ((c === '^' || c === '_') && i + 1 < s.length) {
        const tag = c === '^' ? 'sup' : 'sub';
        let inner, next;
        if (s[i + 1] === '{') { [inner, next] = group(s, i + 1); }
        else {
          const m = /^[-−+]?[0-9A-Za-z∗*′'∞]+/.exec(s.slice(i + 1));
          if (!m) { out += esc(c); i++; continue; }
          inner = m[0]; next = i + 1 + m[0].length;
        }
        out += '<' + tag + '>' + struct(inner) + '</' + tag + '>';
        i = next; continue;
      }
      if (c === '~' && i + 1 < s.length) {
        if (s[i + 1] === '{') { const [inner, next] = group(s, i + 1); out += '<span class="ov">' + struct(inner) + '</span>'; i = next; continue; }
        const m = /^[A-Za-z](_\{[^}]*\}|_[0-9A-Za-z]+)?/.exec(s.slice(i + 1));
        if (m) { out += '<span class="ov">' + struct(m[0]) + '</span>'; i += 1 + m[0].length; continue; }
      }
      out += esc(c); i++;
    }
    return out;
  }

  /* italicise lone lowercase Latin letters outside tags/entities */
  function italics(html) {
    return html.split(/(<[^>]+>|&[a-z]+;)/g).map(part => {
      if (!part || part[0] === '<' || part[0] === '&') return part;
      return part.replace(/(^|[^A-Za-z])([a-z])(?![A-Za-z])/g, (m, pre, ch, off, str) => {
        /* the English article in "… is a tautology" stays upright */
        if (ch === 'a' && /[A-Za-z]{2,}\s$/.test(str.slice(0, off + pre.length)) && /^\s[A-Za-z]{2,}/.test(str.slice(off + m.length))) return m;
        return pre + '<i>' + ch + '</i>';
      });
    }).join('');
  }

  const math = s => italics(struct(String(s == null ? '' : s)));

  /* prose with $…$ math segments and **bold** */
  function rich(s) {
    s = String(s == null ? '' : s);
    const parts = s.split(/(\$[^$]+\$)/g);
    return parts.map(p => {
      if (p.length > 1 && p[0] === '$' && p[p.length - 1] === '$') return '<span class="m">' + math(p.slice(1, -1)) + '</span>';
      return esc(p).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
    }).join('');
  }

  /* strip markup for screen readers / search */
  const plain = s => String(s == null ? '' : s).replace(/\$/g, '').replace(/\*\*/g, '').replace(/[~_^{}]/g, '');

  /* prose or maths?  "$…$" → rich; three lowercase words in a row → prose; else maths */
  const PROSE = /[a-z]{2,}[,.]?\s+[a-z]{1,}[,.]?\s+[a-z]{2,}/i;
  const isProse = s => /\$/.test(s) || PROSE.test(String(s).replace(/[A-Z]\([^)]*\)/g, ''));
  function auto(s) {
    s = String(s == null ? '' : s);
    if (!isProse(s)) return math(s);
    /* "p : it is raining" — keep the symbol part mathematical */
    const m = /^(\s*(?:[a-z]|[A-Z]\([a-z](?:,\s*[a-z])?\))\s*:)(\s.*)$/.exec(s);
    if (m) return math(m[1]) + '<span class="prose">' + rich(m[2]) + '</span>';
    return '<span class="prose">' + rich(s) + '</span>';
  }

  DS.fmt = { esc, math, rich, plain, auto, isProse };
})(typeof window !== 'undefined' ? window : globalThis);
