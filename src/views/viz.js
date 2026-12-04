/* ============================================================
   DS.viz — renderers shared by the board, lessons, practice and
   tools.  Every function returns an HTML string.
     table(tbl, shown, opts)      truth / membership / plain table
     matrices(parts)              [M, '⊙', M, '=', M]
     graph(g)                     directed graph of a relation
     venn(v)                      2- or 3-set Venn diagram, shaded from an expression
     map(f)                       arrow diagram of a function A → B
   ============================================================ */
(function (root) {
  'use strict';
  const DS = root.DS = root.DS || {};
  const K = DS.kit, F = DS.fmt;
  let uid = 0;
  const r1 = x => Math.round(x * 10) / 10;
  const label = x => (Array.isArray(x) ? K.fmtEl(x) : String(x).replace(/^-/, '−'));

  /* ---------- tables ---------- */
  function table(tbl, shown, opts) {
    opts = opts || {};
    const n = shown == null ? tbl.rows.length : shown;
    const keys = tbl.key || [];
    const marks = opts.mark || tbl.mark || [];
    let s = '<div class="tablewrap"><table class="tt"><thead><tr>';
    tbl.head.forEach(hd => { s += '<th>' + F.math(hd) + '</th>'; });
    s += '</tr></thead><tbody>';
    tbl.rows.forEach((row, i) => {
      if (i >= n && !opts.allRows) return;
      const cls = (i < n ? 'in' : '') + (marks.indexOf(i) >= 0 ? ' mark' : '');
      s += '<tr class="' + cls + '">';
      row.forEach((c, j) => { s += '<td class="' + (keys.indexOf(j) >= 0 ? 'key' : '') + '">' + F.math(c) + '</td>'; });
      s += '</tr>';
    });
    return s + '</tbody></table></div>';
  }

  /* ---------- matrices ---------- */
  const OPS = /^(=|≠|∨|∧|⊙|\+|−|×|·|→|⇒|∘)$/;
  function matrix(o) {
    const M = o.m, hl = o.hl || [], hl2 = o.hl2 || [], dim = o.dim || [];
    const inList = (list, i, j) => list.some(p => (p[0] === i || p[0] == null) && (p[1] === j || p[1] == null));
    let t = '<table>';
    M.forEach((row, i) => {
      t += '<tr>';
      row.forEach((v, j) => {
        const c = inList(hl, i, j) ? 'hl' : inList(hl2, i, j) ? 'hl2' : inList(dim, i, j) ? 'dim' : '';
        t += '<td class="' + c + '">' + F.math(typeof v === 'number' && v < 0 ? '−' + Math.abs(v) : String(v)) + '</td>';
      });
      t += '</tr>';
    });
    t += '</table>';
    let body = '<span class="mx">' + t + '</span>';
    if (o.rows || o.cols) {
      const cw = 'style="display:inline-block;width:3em;text-align:center"';
      const cols = o.cols ? '<div class="mx-hd" style="padding-left:.64em">' + o.cols.map(c => '<span ' + cw + '>' + F.math(label(c)) + '</span>').join('') + '</div>' : '';
      const rows = o.rows ? '<div class="mx-hd" style="display:grid;align-content:center;padding-right:.25em">' + o.rows.map(r => '<span style="display:block;line-height:2.2em">' + F.math(label(r)) + '</span>').join('') + '</div>' : '';
      body = '<span style="display:inline-grid;grid-template-columns:auto auto;align-items:end">' +
        '<span></span>' + (cols || '<span></span>') + rows + body.replace('class="mx"', 'class="mx mx-fixed"') + '</span>';
    }
    const lab = o.label ? '<span class="mxl">' + F.math(o.label) + (o.eq === false ? '' : ' =') + '</span>' : '';
    return lab + body;
  }
  function matrices(parts) {
    if (!Array.isArray(parts)) parts = [parts];
    return '<div class="mxrow">' + parts.map(p => {
      if (typeof p === 'string') return OPS.test(p.trim()) ? '<span class="mxop">' + F.math(p) + '</span>' : '<span class="mxl">' + F.math(p) + '</span>';
      return matrix(p);
    }).join('') + '</div>';
  }

  /* ---------- directed graph ---------- */
  function graph(g) {
    const id = 'g' + (++uid);
    const nodes = g.nodes, n = nodes.length;
    const W = 320, H = 300, cx = W / 2, cy = H / 2 + 4, R = n <= 1 ? 0 : n <= 3 ? 82 : n <= 5 ? 100 : 112, NR = 17;
    const pos = {};
    nodes.forEach((v, i) => {
      const a = -Math.PI / 2 + (2 * Math.PI * i) / n + (n === 2 ? Math.PI / 2 : n === 4 ? Math.PI / 4 : 0);
      pos[K.key(v)] = { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a), a };
    });
    const has = (list, a, b) => (list || []).some(p => K.key(p[0]) === K.key(a) && K.key(p[1]) === K.key(b));
    const edges = K.uniq((g.edges || []).concat(g.add || []));
    let s = '<div class="viz"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Directed graph">';
    const arrow = (x, y, dx, dy, cls) => {
      const L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, sz = 9;
      const bx = x - ux * sz, by = y - uy * sz;
      return '<path class="g-arrow ' + cls + '" d="M' + r1(x) + ' ' + r1(y) + ' L' + r1(bx - uy * sz * .5) + ' ' + r1(by + ux * sz * .5) + ' L' + r1(bx + uy * sz * .5) + ' ' + r1(by - ux * sz * .5) + 'Z"/>';
    };
    let edgeSvg = '', arrows = '';
    edges.forEach(([a, b]) => {
      const A = pos[K.key(a)], B = pos[K.key(b)];
      if (!A || !B) return;
      const cls = has(g.add, a, b) && !has(g.edges, a, b) ? 'add' : has(g.hl, a, b) ? 'hl' : (g.hl && g.hl.length && g.dimOthers) ? 'dim' : '';
      if (K.key(a) === K.key(b)) {
        const ang = n <= 1 ? -Math.PI / 2 : A.a;
        const ux = Math.cos(ang), uy = Math.sin(ang);
        const p1 = { x: A.x + NR * Math.cos(ang - .55), y: A.y + NR * Math.sin(ang - .55) };
        const p2 = { x: A.x + NR * Math.cos(ang + .55), y: A.y + NR * Math.sin(ang + .55) };
        const c1 = { x: A.x + (NR + 42) * Math.cos(ang - .75), y: A.y + (NR + 42) * Math.sin(ang - .75) };
        const c2 = { x: A.x + (NR + 42) * Math.cos(ang + .75), y: A.y + (NR + 42) * Math.sin(ang + .75) };
        edgeSvg += '<path class="g-edge ' + cls + '" d="M' + r1(p1.x) + ' ' + r1(p1.y) + ' C' + r1(c1.x) + ' ' + r1(c1.y) + ' ' + r1(c2.x) + ' ' + r1(c2.y) + ' ' + r1(p2.x) + ' ' + r1(p2.y) + '"/>';
        arrows += arrow(p2.x, p2.y, p2.x - c2.x, p2.y - c2.y, cls);
        void ux; void uy;
        return;
      }
      const dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      const both = edges.some(([c, d]) => K.key(c) === K.key(b) && K.key(d) === K.key(a));
      const off = both ? 22 : 0;
      const mx = (A.x + B.x) / 2 - uy * off, my = (A.y + B.y) / 2 + ux * off;
      const sx = A.x + ux * NR, sy = A.y + uy * NR;
      /* end point: back off along the direction from the control point */
      const ex0 = B.x, ey0 = B.y, cdx = ex0 - mx, cdy = ey0 - my, cl = Math.hypot(cdx, cdy);
      const ex = ex0 - cdx / cl * (NR + 1), ey = ey0 - cdy / cl * (NR + 1);
      const sdx = mx - A.x, sdy = my - A.y, sl = Math.hypot(sdx, sdy);
      const sx2 = both ? A.x + sdx / sl * NR : sx, sy2 = both ? A.y + sdy / sl * NR : sy;
      edgeSvg += '<path class="g-edge ' + cls + '" d="M' + r1(sx2) + ' ' + r1(sy2) + ' Q' + r1(mx) + ' ' + r1(my) + ' ' + r1(ex) + ' ' + r1(ey) + '"/>';
      arrows += arrow(ex, ey, ex - mx, ey - my, cls);
    });
    s += edgeSvg + arrows;
    nodes.forEach(v => {
      const p = pos[K.key(v)];
      const mark = (g.mark || []).some(m => K.key(m) === K.key(v));
      s += '<g class="g-node' + (mark ? ' mark' : '') + '"><circle cx="' + r1(p.x) + '" cy="' + r1(p.y) + '" r="' + NR + '"/><text x="' + r1(p.x) + '" y="' + r1(p.y) + '">' + F.esc(label(v)) + '</text></g>';
    });
    if (g.caption) s += '<text class="cap" x="' + W / 2 + '" y="' + (H - 2) + '" text-anchor="middle">' + F.esc(g.caption) + '</text>';
    void id;
    return s + '</svg></div>';
  }

  /* ---------- Venn diagrams ---------- */
  const VENN = {
    2: {
      W: 320, H: 220, U: [8, 8, 304, 204],
      c: [[118, 112, 72], [202, 112, 72]],
      name: [[66, 44], [254, 44]],
      at: { '10': [86, 112], '11': [160, 112], '01': [234, 112], '00': [282, 186] }
    },
    3: {
      W: 320, H: 262, U: [8, 8, 304, 246],
      c: [[124, 102, 64], [196, 102, 64], [160, 162, 64]],
      name: [[62, 40], [258, 40], [160, 248]],
      at: { '100': [100, 86], '010': [220, 86], '001': [160, 196], '110': [160, 76], '101': [126, 146], '011': [194, 146], '111': [160, 124], '000': [284, 232] }
    }
  };
  function venn(v) {
    const id = 'v' + (++uid);
    const names = v.sets;
    const L = VENN[names.length] || VENN[2];
    const regions = v.expr ? K.vennRegions(v.expr, names) : {};
    let defs = '<defs>';
    L.c.forEach((c, i) => { defs += '<clipPath id="' + id + 'c' + i + '"><circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '"/></clipPath>'; });
    let shade = '';
    Object.keys(regions).forEach(code => {
      if (!regions[code]) return;
      const ins = [], outs = [];
      code.split('').forEach((b, i) => (b === '1' ? ins : outs).push(i));
      if (outs.length) {
        defs += '<mask id="' + id + 'm' + code + '"><rect x="0" y="0" width="' + L.W + '" height="' + L.H + '" fill="#fff"/>' +
          outs.map(i => '<circle cx="' + L.c[i][0] + '" cy="' + L.c[i][1] + '" r="' + L.c[i][2] + '" fill="#000"/>').join('') + '</mask>';
      }
      let rect = '<rect class="v-shade" x="' + L.U[0] + '" y="' + L.U[1] + '" width="' + L.U[2] + '" height="' + L.U[3] + '"' + (outs.length ? ' mask="url(#' + id + 'm' + code + ')"' : '') + '/>';
      ins.forEach(i => { rect = '<g clip-path="url(#' + id + 'c' + i + ')">' + rect + '</g>'; });
      shade += rect;
    });
    defs += '</defs>';
    const HH = L.H + (v.expr && v.caption !== false ? 30 : 0);
    let s = '<div class="viz"><svg viewBox="0 0 ' + L.W + ' ' + HH + '" role="img" aria-label="Venn diagram' + (v.expr ? ' of ' + F.esc(v.expr) : '') + '">' + defs;
    s += '<rect class="v-uni" x="' + L.U[0] + '" y="' + L.U[1] + '" width="' + L.U[2] + '" height="' + L.U[3] + '" rx="10"/>';
    s += shade;
    L.c.forEach(c => { s += '<circle class="v-circle" cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '"/>'; });
    names.forEach((nm, i) => { s += '<text class="v-name" x="' + L.name[i][0] + '" y="' + L.name[i][1] + '" text-anchor="middle">' + F.esc(nm) + '</text>'; });
    s += '<text class="cap" x="' + (L.U[0] + 10) + '" y="' + (L.U[1] + 16) + '">U</text>';
    /* elements: v.items = { A:[…], B:[…] }  (optional, U for outside) */
    if (v.items) {
      const all = K.uniq([].concat.apply([], Object.keys(v.items).map(k => v.items[k])));
      const buckets = {};
      all.forEach(x => {
        const code = names.map(nm => (K.has(v.items[nm] || [], x) ? '1' : '0')).join('');
        (buckets[code] = buckets[code] || []).push(x);
      });
      Object.keys(buckets).forEach(code => {
        const at = L.at[code]; if (!at) return;
        const list = buckets[code];
        const perLine = code.indexOf('1') < 0 ? 4 : 2;
        const lines = [];
        for (let i = 0; i < list.length; i += perLine) lines.push(list.slice(i, i + perLine).map(label).join(', '));
        lines.forEach((ln, k) => {
          const y = at[1] + (k - (lines.length - 1) / 2) * 16 + 4;
          s += '<text class="v-el" x="' + at[0] + '" y="' + r1(y) + '"' + (code.indexOf('1') < 0 ? ' text-anchor="end"' : '') + '>' + F.esc(ln) + '</text>';
        });
      });
    }
    if (v.caption !== false && v.expr) s += '<text class="v-expr" x="' + L.W / 2 + '" y="' + (L.H + 22) + '">' + F.esc(K.show(v.expr, 'set').replace(/~\{([^}]*)\}/g, '($1)ᶜ').replace(/~([A-Z])/g, '$1ᶜ')) + '</text>';
    return s + '</svg></div>';
  }

  /* ---------- function arrow diagram ---------- */
  function map(f) {
    const A = f.from, B = f.to;
    const rows = Math.max(A.length, B.length);
    const gap = 30, top = 44, H = top + rows * gap + 18, W = 320;
    const xa = 80, xb = 240;
    const ya = i => top + (rows - A.length) * gap / 2 + i * gap + gap / 2;
    const yb = i => top + (rows - B.length) * gap / 2 + i * gap + gap / 2;
    let s = '<div class="viz"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Arrow diagram">';
    const ovalH = rows * gap + 14;
    s += '<ellipse class="f-oval" cx="' + xa + '" cy="' + (top + rows * gap / 2) + '" rx="40" ry="' + ovalH / 2 + '"/>';
    s += '<ellipse class="f-oval" cx="' + xb + '" cy="' + (top + rows * gap / 2) + '" rx="40" ry="' + ovalH / 2 + '"/>';
    s += '<text class="f-name" x="' + xa + '" y="18">' + F.esc(f.A || 'A') + '</text><text class="f-name" x="' + xb + '" y="18">' + F.esc(f.B || 'B') + '</text>';
    s += '<text class="f-name" x="' + (W / 2) + '" y="18">' + F.esc(f.name || 'f') + '</text>';
    const ia = K.key, hl = f.hl || [];
    (f.pairs || []).forEach(([a, b]) => {
      const i = A.findIndex(x => ia(x) === ia(a)), j = B.findIndex(x => ia(x) === ia(b));
      if (i < 0 || j < 0) return;
      const isH = hl.some(p => ia(p[0]) === ia(a) && ia(p[1]) === ia(b));
      const x1 = xa + 14, y1 = ya(i), x2 = xb - 16, y2 = yb(j);
      s += '<path class="f-arrow' + (isH ? ' hl' : '') + '" d="M' + x1 + ' ' + r1(y1) + ' L' + x2 + ' ' + r1(y2) + '"/>';
      const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, sz = 8;
      const bx = x2 - ux * sz, by = y2 - uy * sz;
      s += '<path class="f-arrowhead' + (isH ? ' hl' : '') + '" d="M' + x2 + ' ' + r1(y2) + ' L' + r1(bx - uy * 4) + ' ' + r1(by + ux * 4) + ' L' + r1(bx + uy * 4) + ' ' + r1(by - ux * 4) + 'Z"/>';
    });
    A.forEach((a, i) => { s += '<text class="f-el" x="' + (xa - 6) + '" y="' + r1(ya(i)) + '">' + F.esc(label(a)) + '</text><circle class="f-dot" cx="' + (xa + 12) + '" cy="' + r1(ya(i)) + '" r="2.6"/>'; });
    B.forEach((b, j) => { s += '<circle class="f-dot" cx="' + (xb - 14) + '" cy="' + r1(yb(j)) + '" r="2.6"/><text class="f-el" x="' + (xb + 6) + '" y="' + r1(yb(j)) + '">' + F.esc(label(b)) + '</text>'; });
    return s + '</svg></div>';
  }

  /* any step-like payload → HTML (used by lessons/practice/tools) */
  function any(o) {
    if (o.graph) return graph(o.graph);
    if (o.venn) return venn(o.venn);
    if (o.map) return map(o.map);
    if (o.mx) return matrices(o.mx);
    if (o.tbl) return table(o.tbl);
    return '';
  }

  DS.viz = { table, matrix, matrices, graph, venn, map, any };
})(typeof window !== 'undefined' ? window : globalThis);
