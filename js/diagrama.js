// Listas enlazadas, paso a paso — Autor: WOLKOWYSKI, Braian Leonel — Licencia MIT
// Diagrama SVG: dibuja los nodos, los punteros internos (hilos prox/ant) y las
// variables puntero (los "pills"), y anima la transición entre dos pasos.
//
// Idea general:
//   1. geom(paso) calcula DÓNDE va cada cosa (posiciones de nodos, extremos de
//      flechas, posición de cada variable) a partir de la foto de memoria.
//   2. mix(a, b, t) interpola entre dos geometrías (t de 0 a 1).
//   3. draw(g, paso) arma el SVG con esa geometría.
// Animar es llamar a draw(mix(anterior, nueva, t)) en cada frame.
(function (L) {
const { isP, esc } = L.util;
const { reach } = L.motor;

// Medidas en unidades del viewBox.
const NH = 52;            // alto de un nodo
const GAP = 82;           // espacio entre nodos (lista simple/circular)
const NILX = 52;          // x de la cajita "nil"
const ROWY = 186;         // y de la fila principal (nodos que están en la lista)
const LOWY = 346;         // y de la fila de abajo (nodo nuevo sin enganchar o nodo desenganchado)
const VH = 480;           // alto del viewBox

const D = { run: null, svg: null, vp: null, W: 104, SP: 186, X0: 172, VBW: 800, shown: null, raf: 0 };
const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const lerp = (a, b, t) => a + (b - a) * t;
const lp = (p, q, t) => ({ x: lerp(p.x, q.x, t), y: lerp(p.y, q.y, t) });
const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
const dbl = () => D.run.A.kind === 'doble';

// Campos de un nodo y su ancho.
function fields() { return dbl() ? [['ant', 36], ['dato', 60], ['prox', 36]] : [['dato', 66], ['prox', 38]]; }
// Centro del campo f de un nodo dibujado en P (de ahí sale la flecha).
function fc(P, f) { let x = P.x - D.W / 2; for (const [k, w] of fields()) { if (k === f) return { x: x + w / 2, y: P.y + 8 }; x += w; } return { x: P.x, y: P.y }; }

// --- 1. Geometría de un paso -------------------------------------------------
function geom(sn) {
  const RUN = D.run, { W, SP, X0 } = D;
  const nodes = sn.st.nodes, vars = sn.st.vars, R = reach(nodes, vars.prim);
  // Un nodo va en la fila principal si se llega a él desde prim, o si es un
  // nodo que estaba al principio y sigue estando al final (así la fila no
  // "salta" en los pasos intermedios en que la lista está a medio enganchar).
  const inRow = id => !nodes[id].freed && (R.has(id) || (RUN.initial.has(id) && RUN.finalReach.has(id)));
  const order = RUN.merged.filter(id => nodes[id]);
  const rowIds = order.filter(inRow), pos = {};
  rowIds.forEach((id, i) => pos[id] = { x: X0 + i * SP, y: ROWY, row: true, op: 1 });
  // Los demás van abajo, entre sus vecinos de la fila.
  for (const id of order) {
    if (pos[id]) continue;
    const n = nodes[id];
    const linked = (isP(n.prox) && pos[n.prox]) || (isP(n.ant) && pos[n.ant]) || Object.values(nodes).some(m => m.id !== id && (m.prox === id || m.ant === id));
    let x = X0;
    if (!RUN.initial.has(id) && !RUN.finalReach.has(id)) {
      if (isP(n.ant) && pos[n.ant] && pos[n.ant].row) x = pos[n.ant].x + SP / 2;
      else if (isP(n.prox) && pos[n.prox] && pos[n.prox].row) x = pos[n.prox].x - SP / 2;
      else x = X0 + Math.max(rowIds.length - .5, 0) * SP;
    } else if (RUN.initial.has(id) || linked) {
      const k = order.indexOf(id); let Lx = null, Rx = null;
      for (let j = k - 1; j >= 0; j--) if (pos[order[j]] && pos[order[j]].row) { Lx = pos[order[j]].x; break; }
      for (let j = k + 1; j < order.length; j++) if (pos[order[j]] && pos[order[j]].row) { Rx = pos[order[j]].x; break; }
      x = Lx !== null && Rx !== null ? (Lx + Rx) / 2 : Lx !== null ? Lx + SP * .55 : Rx !== null ? Rx - SP * .55 : X0;
    }
    pos[id] = { x: Math.max(x, W / 2 + 14), y: LOWY, row: false, op: 1 };
  }
  // Flechas de los punteros internos.
  const arrows = {};
  for (const n of Object.values(nodes)) {
    const P = pos[n.id]; if (!P) continue;
    for (const f of dbl() ? ['prox', 'ant'] : ['prox']) {
      const v = n[f]; if (!isP(v) || !pos[v]) continue;
      const T = pos[v], s = fc(P, f);
      const t = f === 'prox' ? { x: T.x - W / 2, y: T.y + (dbl() ? -2 : 8) } : { x: T.x + W / 2, y: T.y + 18 };
      arrows['f:' + n.id + ':' + f] = { s, t, kind: f, hl: sn.ch.has('f:' + n.id + ':' + f), dead: nodes[v].freed || n.freed, op: 1, nid: n.id };
    }
  }
  // Variables puntero: se apilan arriba del nodo al que apuntan (o de la caja nil).
  const pills = {}, groups = {};
  for (const nm of RUN.A.vars) { const v = vars[nm]; if (v === undefined) continue; const k = v === null ? 'NIL' : v; (groups[k] = groups[k] || []).push(nm); }
  for (const [k, names] of Object.entries(groups)) names.forEach((nm, i) => {
    const base = { ext: RUN.A.ext.includes(nm), hl: sn.ch.has('v:' + nm), op: 1, dead: false };
    if (k === 'NIL') pills[nm] = Object.assign(base, { x: NILX, y: ROWY - 58 - i * 38, tx: NILX, ty: ROWY - 24, below: false });
    else {
      const P = pos[k]; if (!P) return;
      base.dead = nodes[k].freed;
      pills[nm] = P.row ? Object.assign(base, { x: P.x, y: P.y - NH / 2 - 42 - i * 38, tx: P.x, ty: P.y - NH / 2 - 2, below: false })
                        : Object.assign(base, { x: P.x, y: P.y + NH / 2 + 44 + i * 38, tx: P.x, ty: P.y + NH / 2 + 2, below: true });
    }
  });
  return { pos, arrows, pills };
}

// --- 2. Interpolación entre dos geometrías -----------------------------------
function mix(a, b, t) {
  if (!a) return b;
  const g = { pos: {}, arrows: {}, pills: {} };
  for (const [id, P] of Object.entries(b.pos)) { const o = a.pos[id]; g.pos[id] = o ? { x: lerp(o.x, P.x, t), y: lerp(o.y, P.y, t), row: P.row, op: lerp(o.op, 1, t) } : Object.assign({}, P, { op: t }); }
  // Flecha nueva: "crece" desde su origen. Flecha que desaparece: se encoge hacia su origen.
  for (const [k, B] of Object.entries(b.arrows)) { const o = a.arrows[k]; g.arrows[k] = o ? Object.assign({}, B, { s: lp(o.s, B.s, t), t: lp(o.t, B.t, t), op: lerp(o.op, 1, t) }) : Object.assign({}, B, { t: lp(B.s, B.t, t), op: Math.min(1, t * 2) }); }
  for (const [k, o] of Object.entries(a.arrows)) { if (b.arrows[k] || o.op < .05) continue; const P = b.pos[o.nid]; const src = P ? fc(P, o.kind) : o.s; g.arrows[k] = Object.assign({}, o, { s: lp(o.s, src, t), t: lp(o.t, src, t), op: o.op * (1 - t), hl: false }); }
  for (const [k, B] of Object.entries(b.pills)) { const o = a.pills[k]; g.pills[k] = o ? Object.assign({}, B, { x: lerp(o.x, B.x, t), y: lerp(o.y, B.y, t), tx: lerp(o.tx, B.tx, t), ty: lerp(o.ty, B.ty, t), op: lerp(o.op, 1, t) }) : Object.assign({}, B, { op: t }); }
  for (const [k, o] of Object.entries(a.pills)) { if (b.pills[k] || o.op < .05) continue; g.pills[k] = Object.assign({}, o, { op: o.op * (1 - t), hl: false }); }
  return g;
}

// --- 3. Dibujo ---------------------------------------------------------------
// Curva para prox: sale hacia la derecha y entra por la izquierda del destino.
// Si el destino está atrás (circular), da la vuelta por abajo.
function pathR(s, t) {
  const dx = t.x - s.x, dy = t.y - s.y;
  if (dx > 40 || Math.abs(dy) > 60) { const k = Math.max(46, Math.min(Math.abs(dx) * .5, 90)); return `M${s.x},${s.y} C${s.x + k},${s.y} ${t.x - k},${t.y} ${t.x},${t.y}`; }
  const d = 92 + Math.min(Math.abs(dx) * .04, 40);
  return `M${s.x},${s.y} C${s.x + 95},${s.y + d} ${t.x - 95},${t.y + d} ${t.x},${t.y}`;
}
// Curva para ant: sale hacia la izquierda y entra por la derecha del destino.
function pathL(s, t) {
  const dx = s.x - t.x, dy = t.y - s.y;
  if (dx > 40 || Math.abs(dy) > 60) { const k = Math.max(46, Math.min(Math.abs(dx) * .5, 90)); return `M${s.x},${s.y} C${s.x - k},${s.y} ${t.x + k},${t.y} ${t.x},${t.y}`; }
  return `M${s.x},${s.y} C${s.x - 95},${s.y - 90} ${t.x + 95},${t.y - 90} ${t.x},${t.y}`;
}

const DEFS = `<defs>${['prox', 'ant', 'var', 'dead'].map(k => `<marker id="m-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path class="mk-${k}" d="M0,0 L10,5 L0,10 z"/></marker>`).join('')}</defs>`;

// Un nodo: campos, orejitas de gato, dirección de memoria y, si se liberó, una X.
function nodeSVG(n, P, sn) {
  const { W } = D;
  const Lx = P.x - W / 2, T = P.y - NH / 2, isNew = !D.run.initial.has(n.id), R2 = Lx + W;
  let o = `<g class="node${n.freed ? ' freed' : ''}${isNew ? ' new' : ''}" opacity="${P.op.toFixed(3)}"><text class="addr" x="${Lx}" y="${T + NH + 15}">${n.addr}</text>`
    + `<path class="ear" d="M${Lx + 6},${T + 1} L${Lx + 17},${T - 15} L${Lx + 31},${T + 1} Z M${R2 - 31},${T + 1} L${R2 - 17},${T - 15} L${R2 - 6},${T + 1} Z"/>`
    + `<path class="ear-in" d="M${Lx + 12},${T} L${Lx + 17},${T - 9} L${Lx + 25},${T} Z M${R2 - 25},${T} L${R2 - 17},${T - 9} L${R2 - 12},${T} Z"/>`;
  let x = Lx;
  for (const [f, w] of fields()) {
    const hl = sn.ch.has('f:' + n.id + ':' + f) || (f === 'dato' && sn.ch.has('n:' + n.id));
    o += `<rect class="fld${hl ? ' hl' : ''}" x="${x}" y="${T}" width="${w}" height="${NH}"/><text class="flab" x="${x + w / 2}" y="${T + 13}">${f}</text>`;
    const v = n[f], cx = x + w / 2;
    if (f === 'dato') o += v === undefined ? `<text class="qm" x="${cx}" y="${P.y + 15}">?</text>` : `<text class="val${hl ? ' hlv' : ''}" x="${cx}" y="${P.y + 15}">${esc(v)}</text>`;
    else if (isP(v)) o += `<circle class="dot${f === 'ant' ? ' a' : ''}" cx="${cx}" cy="${P.y + 8}" r="4.5"/>`;
    else if (v === null) o += `<text class="nilt" x="${cx}" y="${P.y + 13}">nil</text>`;
    else o += `<text class="qm" x="${cx}" y="${P.y + 14}">?</text>`;
    x += w;
  }
  if (n.freed) o += `<line class="xx" x1="${Lx + 6}" y1="${T + 6}" x2="${Lx + W - 6}" y2="${T + NH - 6}"/><line class="xx" x1="${Lx + W - 6}" y1="${T + 6}" x2="${Lx + 6}" y2="${T + NH - 6}"/><text class="freelab" x="${P.x}" y="${T - 22}">liberado (Disponer)</text>`;
  return o + '</g>';
}

function draw(g, sn) {
  const nodes = sn.st.nodes;
  let halo = '', ar = '', nd = '', pills = '', pillLines = '';
  for (const a of Object.values(g.arrows)) {
    if (a.op < .02) continue;
    const d = a.kind === 'ant' ? pathL(a.s, a.t) : pathR(a.s, a.t);
    if (a.hl) halo += `<path class="halo" d="${d}" opacity="${(a.op * .85).toFixed(3)}"/>`;
    ar += `<path class="ar ${a.kind}${a.dead ? ' dead' : ''}" d="${d}" marker-end="url(#m-${a.dead ? 'dead' : a.kind})" opacity="${a.op.toFixed(3)}"/>`;
  }
  for (const [id, P] of Object.entries(g.pos)) if (nodes[id]) nd += nodeSVG(nodes[id], P, sn);
  for (const [nm, p] of Object.entries(g.pills)) {
    if (p.op < .02) continue;
    const w = 20 + nm.length * 9.5, y1 = p.below ? p.y - 13 : p.y + 13;
    // Las líneas van en una capa aparte, debajo de todos los pills, para que no los tapen.
    pillLines += `<g class="pill${p.dead ? ' dead' : ''}" opacity="${p.op.toFixed(3)}"><line class="pl" x1="${p.x}" y1="${y1}" x2="${p.tx}" y2="${p.ty}" marker-end="url(#m-${p.dead ? 'dead' : 'var'})"/></g>`;
    const ears = p.ext ? '' : `<path class="pear" d="M${p.x - w / 2 + 5},${p.y - 8} L${p.x - w / 2 + 9},${p.y - 22} L${p.x - w / 2 + 19},${p.y - 11} Z M${p.x + w / 2 - 19},${p.y - 11} L${p.x + w / 2 - 9},${p.y - 22} L${p.x + w / 2 - 5},${p.y - 8} Z"/>`;
    pills += `<g class="pill${p.ext ? ' ext' : ''}${p.hl ? ' hl' : ''}${p.dead ? ' dead' : ''}" opacity="${p.op.toFixed(3)}">${ears}<rect x="${p.x - w / 2}" y="${p.y - 13}" width="${w}" height="26" rx="13"/><text x="${p.x}" y="${p.y + 5}">${nm}</text></g>`;
  }
  const X = NILX, Y = ROWY - 20;
  const sink = `<g><path class="box" d="M${X - 26},${Y} L${X - 38},${Y - 12} L${X - 14},${Y - 12} L${X - 2},${Y} Z M${X + 26},${Y} L${X + 38},${Y - 12} L${X + 14},${Y - 12} L${X + 2},${Y} Z"/><rect class="box" x="${X - 26}" y="${Y}" width="52" height="34" rx="2"/><path class="boxd" d="M${X - 26},${Y} h52 v6 h-52 Z"/><text class="boxt" x="${X}" y="${Y + 25}">nil</text></g>`;
  const empty = Object.keys(g.pos).length ? '' : `<text class="flab" x="${D.VBW / 2}" y="${ROWY + 6}" style="font-size:16px">zzz… no hay nodos en memoria, la lista está dormida</text>`;
  // Marca de agua con la autoría, abajo a la derecha del diagrama.
  const marca = `<text class="marca" x="${D.VBW - 16}" y="${VH - 14}">WOLKOWYSKI, Braian Leonel</text>`;
  D.svg.innerHTML = DEFS + sink + marca + halo + nd + ar + pillLines + pills + empty;
}

// --- API pública -------------------------------------------------------------
function ajustarTamano() {
  if (!D.vp) return;
  const w = Math.max(D.vp.clientWidth - 3, D.VBW * .62);
  D.svg.style.width = w + 'px'; D.svg.style.height = (w * VH / D.VBW) + 'px';
}

function iniciar(svg, vp) {
  D.svg = svg; D.vp = vp;
  new ResizeObserver(ajustarTamano).observe(vp);
}

// Se llama cada vez que cambia el algoritmo o la lista.
function configurar(run) {
  D.run = run;
  D.W = dbl() ? 132 : 104; D.SP = D.W + (dbl() ? 74 : GAP); D.X0 = 112 + D.W / 2;
  D.VBW = Math.max(720, D.X0 + Math.max(run.merged.length - 1, 0) * D.SP + D.W / 2 + D.SP * .45 + 16);
  D.svg.setAttribute('viewBox', `0 0 ${D.VBW} ${VH}`);
  ajustarTamano();
  D.shown = null;
}

// Muestra el paso sn. Si animar es true, interpola desde lo que se ve ahora.
function mostrar(sn, animar, duracion) {
  const to = geom(sn);
  cancelAnimationFrame(D.raf);
  if (!animar || reduced || !D.shown) { D.shown = to; draw(to, sn); return; }
  const from = D.shown, t0 = performance.now();
  const frame = now => {
    const t = Math.min(1, (now - t0) / duracion);
    D.shown = mix(from, to, ease(t)); draw(D.shown, sn);
    if (t < 1) D.raf = requestAnimationFrame(frame); else { D.shown = to; draw(to, sn); }
  };
  D.raf = requestAnimationFrame(frame);
}

L.diagrama = { iniciar, configurar, mostrar };
})(globalThis.Listas = globalThis.Listas || {});
