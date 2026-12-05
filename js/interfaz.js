// Listas enlazadas, paso a paso — Autor: WOLKOWYSKI, Braian Leonel — Licencia MIT
// Interfaz: pestañas, entradas, panel de código, explicación, variables,
// predicción del caso y controles de reproducción. Es el último script que se
// carga y el que arranca todo.
(function (L) {
const { esc } = L.util;
const { buildRun, parseCode, travStr } = L.motor;
const ALGOS = L.algoritmos;
const $ = s => document.querySelector(s);

// Pestañas: para agregar un algoritmo nuevo, crear su archivo en js/algoritmos/,
// cargarlo en index.html y sumarlo acá.
const GRUPOS = [
  ['Lista simple', [['ins-simple', 'Inserción'], ['del-simple', 'Eliminación']]],
  ['Lista doble', [['ins-doble', 'Inserción'], ['del-doble', 'Eliminación']]],
  ['Lista circular', [['ins-circular', 'Inserción'], ['del-circular', 'Eliminación']]],
];

let KEY = 'ins-simple', RUN = null, cur = 0, timer = 0, guess = null, LINES = [], LBL = {};

// Resaltado de sintaxis del pseudocódigo.
function hiCode(t) {
  const e = esc(t); const ci = e.indexOf('//');
  let code = ci >= 0 ? e.slice(0, ci) : e; const com = ci >= 0 ? e.slice(ci) : '';
  code = code.replace(/("[^"]*")|(:=)|\b(Procedimiento|FinProcedimiento|Fin Procedimiento|Registro|FinRegistro|puntero a|Mientras|FinMientras|Fin Mientras|Hacer|hacer|Si|SiNo|FinSi|Fin Si|Entonces|entonces|Contrario|es|VAR|y|nil|NIL|Nuevo|Disponer|Leer|Escribir|ERROR)\b/g,
    (m, s, as, kw) => s ? `<span class="st">${s}</span>` : as ? `<span class="as">:=</span>` : `<span class="kw">${kw}</span>`);
  return code + (com ? `<span class="cm">${com}</span>` : '');
}
const lineaHtml = (l, i) => `<div class="ln${l.includes('✎') ? ' fix' : ''}" data-i="${i}"><i>${i + 1}</i><span>${hiCode(l) || ' '}</span></div>`;

// Definición del registro del nodo para el tipo de lista actual.
function definicion(A) {
  return ['Nodo = Registro',
    A.kind === 'doble' ? '    ant: puntero a Nodo   // ✎ puntero interno hacia atrás' : null,
    '    dato: N(3)   // en el apunte: Nombre, Apellido y Edad',
    '    prox: puntero a Nodo   // ✎ faltaba: el puntero interno',
    'FinRegistro', '',
    '// ✎ los punteros externos y auxiliares NO van adentro',
    '// del registro: son variables del programa',
    A.vars.join(', ') + ': puntero a Nodo',
    'valor: N(3)'].concat(A.kind === 'circular' ? ['', '// circular: el prox del último apunta a prim'] : []).filter(l => l !== null);
}

function setupAlgo() {
  const A = ALGOS[KEY];
  LINES = parseCode(A.code); LBL = { hdr: 0 };
  LINES.forEach((l, i) => { if (l.label) LBL[l.label] = i; });
  $('#code').innerHTML = LINES.map((l, i) => lineaHtml(l.text, i)).join('');
  $('#defcode').innerHTML = definicion(A).map(lineaHtml).join('');
  $('#algoName').textContent = A.title;
  $('#notes').innerHTML = `<b>✎ Correcciones y notas respecto al apunte</b><ul>${A.notes.map(n => `<li>${n}</li>`).join('')}</ul>`;
  $('#valLabel').textContent = A.op === 'ins' ? 'Valor a insertar' : 'Valor a eliminar';
  $('#presets').innerHTML = '<span>Casos:</span>' + A.presets.map((p, i) => `<button class="chip" data-p="${i}">${p[0]}</button>`).join('');
  $('#lgAnt').style.display = A.kind === 'doble' ? '' : 'none';
  document.querySelectorAll('.tab').forEach(b => b.setAttribute('aria-selected', b.dataset.k === KEY));
  const p = A.presets[A.def]; $('#list').value = p[1].join(', '); $('#val').value = p[2];
  rebuild();
}

function parseList() {
  const raw = $('#list').value.split(/[,;\s]+/).filter(Boolean);
  let nums = raw.map(Number).filter(Number.isFinite), warn = '';
  if (nums.length !== raw.length) warn = 'Se ignoraron valores que no son números. ';
  if (nums.some(v => !Number.isInteger(v))) { nums = nums.map(v => Math.round(v)); warn += 'Se redondearon los valores con decimales. '; }
  if (nums.length > 7) { nums = nums.slice(0, 7); warn += 'Se usan los primeros 7 valores para que entre en pantalla. '; }
  if (ALGOS[KEY].op === 'ins') {
    const s = [...nums].sort((a, b) => a - b);
    if (s.join() !== nums.join()) { nums = s; warn += 'La lista se ordenó: la inserción supone que ya está ordenada de menor a mayor.'; }
  }
  return { nums, warn };
}

// Vuelve a simular el algoritmo desde cero con la lista y el valor actuales.
function rebuild() {
  stop();
  const { nums, warn } = parseList();
  // Un campo vacío o que no es un número no se toma como 0 sin avisar.
  const txt = $('#val').value.trim();
  let v = txt === '' ? NaN : Number(txt), aviso = '';
  if (!Number.isFinite(v)) { v = 0; aviso = 'Falta el valor: se usa 0. '; }
  else if (!Number.isInteger(v)) { v = Math.round(v); aviso = `El valor se redondeó a ${v}. `; }
  $('#warn').textContent = aviso + warn;
  RUN = buildRun(KEY, nums, v); guess = null;
  L.diagrama.configurar(RUN);
  $('#scrub').max = RUN.steps.length - 1;
  go(0, false);
}

function go(i, anim = true) {
  cur = Math.max(0, Math.min(RUN.steps.length - 1, i));
  panels();
  L.diagrama.mostrar(RUN.steps[cur], anim, Math.min(620, +$('#speed').value * .5));
}

function ptrTxt(st, v) {
  if (v === undefined) return '<span style="opacity:.6">— (sin asignar)</span>';
  if (v === null) return 'nil';
  const n = st.nodes[v];
  return `${n.addr} → <span class="nd">${esc(n.dato)}</span>${n.freed ? ' <b style="color:var(--red)">liberado</b>' : ''}`;
}

// Actualiza todo lo que no es el diagrama.
function panels() {
  const sn = RUN.steps[cur], A = RUN.A, last = RUN.steps.length - 1;
  // Línea actual del código.
  document.querySelectorAll('#code .ln.cur').forEach(e => e.classList.remove('cur', 'err'));
  const li = LBL[sn.line] ?? 0, el = $(`#code .ln[data-i="${li}"]`), box = $('#code');
  if (el) {
    el.classList.add('cur'); if (sn.err) el.classList.add('err');
    if (el.offsetTop < box.scrollTop + 20 || el.offsetTop > box.scrollTop + box.clientHeight - 50) box.scrollTop = el.offsetTop - box.clientHeight / 2;
  }
  const lineTxt = LINES[li] ? LINES[li].text.trim() : '';
  // Explicación.
  let pr = '';
  if (sn.caso && guess) pr = guess === sn.caso ? `<p class="msg" style="color:var(--ok)"><b>✓ Acertaste la predicción.</b></p>` : `<p class="msg" style="color:var(--red)"><b>✗ Predijiste "${guess}", pero es "${sn.caso}".</b> Mirá la condición de arriba para ver por qué.</p>`;
  $('#explain').innerHTML = `<div class="stephead"><span class="stepn">Paso ${cur} de ${last}</span>${sn.caso ? `<span class="caso">Caso: ${sn.caso}</span>` : ''}</div>`
    + (cur === 0 ? '' : `<div class="exec${sn.err ? ' err' : ''}">${sn.final ? 'Terminó: ' : 'Se ejecutó: '}${esc(lineTxt)}</div>`)
    + `<p class="msg">${sn.msg}</p>` + (sn.cond ? `<div class="cond">${sn.cond}</div>` : '') + pr;
  // Predicción del caso.
  const reached = RUN.caseStep >= 0 && cur >= RUN.caseStep, real = RUN.caseStep >= 0 ? RUN.steps[RUN.caseStep].caso : null;
  $('#predict').innerHTML = `${reached ? 'Caso de esta ejecución:' : '¿En qué caso cae? Predecilo antes de avanzar:'}<div class="chips">${A.cases.map(c => {
    let cls = ''; if (reached) { if (c === real) cls = ' ok'; else if (c === guess) cls = ' bad'; } else if (c === guess) cls = ' sel';
    return `<button class="chip${cls}" data-g="${c}"${reached ? ' disabled' : ''}>${c}</button>`;
  }).join('')}</div>`;
  // Variables.
  const rows = A.vars.map(v => [v, ptrTxt(sn.st, sn.st.vars[v]), A.ext.includes(v) ? 'externo' : 'auxiliar'])
    .concat([['valor', sn.st.vars.valor === undefined ? '<span style="opacity:.6">— (sin leer)</span>' : esc(sn.st.vars.valor), 'dato']]);
  $('#vars').innerHTML = rows.map(r => `<tr class="${sn.ch.has('v:' + r[0]) ? 'hl' : ''}"><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('');
  // Recorrido, contador y botones.
  $('#trav').innerHTML = 'Recorrido desde prim: ' + travStr(sn.st, A.kind);
  $('#count').textContent = `${cur} / ${last}`; $('#scrub').value = cur;
  $('#bPrev').disabled = $('#bFirst').disabled = cur === 0; $('#bNext').disabled = cur === last;
}

function stop() { clearTimeout(timer); timer = 0; $('#bPlay').textContent = 'Reproducir'; }
function play() {
  if (timer) { stop(); return; }
  if (cur === RUN.steps.length - 1) go(0, false);
  $('#bPlay').textContent = 'Pausa';
  // Se detiene apenas muestra el último paso (antes el botón seguía en Pausa un intervalo más).
  const tick = () => { go(cur + 1); if (cur >= RUN.steps.length - 1) { stop(); return; } timer = setTimeout(tick, +$('#speed').value); };
  timer = setTimeout(tick, 250);
}

function elegir(k) {
  KEY = k;
  try { history.replaceState(null, '', '#' + KEY); } catch (_) { }
  try { localStorage.setItem('listas-algo', KEY); } catch (_) { }
  setupAlgo();
}

// --- Eventos -----------------------------------------------------------------
L.diagrama.iniciar($('#svg'), $('#vp'));
$('#tabs').innerHTML = GRUPOS.map(([g, items]) => `<div class="tg"><span>${g}</span>${items.map(([k, t]) => `<button class="tab" data-k="${k}" aria-selected="false">${t}</button>`).join('')}</div>`).join('');
$('#tabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (b) elegir(b.dataset.k); });
$('#presets').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; const p = ALGOS[KEY].presets[+b.dataset.p]; $('#list').value = p[1].join(', '); $('#val').value = p[2]; rebuild(); });
$('#predict').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b || b.disabled) return; guess = b.dataset.g; panels(); });
let deb = 0;
for (const id of ['#list', '#val']) {
  $(id).addEventListener('input', () => { clearTimeout(deb); deb = setTimeout(rebuild, 500); });
  $(id).addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(deb); rebuild(); } });
}
$('#bNext').onclick = () => { stop(); go(cur + 1); };
$('#bPrev').onclick = () => { stop(); go(cur - 1); };
$('#bFirst').onclick = () => { stop(); go(0, false); };
$('#bPlay').onclick = play;
$('#scrub').addEventListener('input', e => { stop(); go(+e.target.value, false); });
document.addEventListener('keydown', e => {
  if (e.target.matches('input,select,textarea')) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); stop(); go(cur + 1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); stop(); go(cur - 1); }
  else if (e.key === 'Home') { stop(); go(0, false); }
  else if (e.key === ' ' && !e.target.matches('button')) { e.preventDefault(); play(); }
});
window.addEventListener('hashchange', () => { const h = location.hash.slice(1); if (ALGOS[h] && h !== KEY) { KEY = h; setupAlgo(); } });

// Arranque: algoritmo del #hash de la URL, o el último que se usó.
let inicio = location.hash.slice(1);
if (!ALGOS[inicio]) { try { inicio = localStorage.getItem('listas-algo'); } catch (_) { inicio = null; } }
KEY = ALGOS[inicio] ? inicio : 'ins-simple';
setupAlgo();
})(globalThis.Listas = globalThis.Listas || {});
