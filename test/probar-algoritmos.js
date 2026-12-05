// Listas enlazadas, paso a paso — Autor: WOLKOWYSKI, Braian Leonel — Licencia MIT
// Prueba los 6 algoritmos sin navegador: node test/probar-algoritmos.js [semilla]
// 1) Corre todos los casos de ejemplo de cada algoritmo y compara el resultado y el caso.
// 2) Compara cientos de listas al azar contra el resultado esperado
//    (insertar = ordenar con el valor nuevo, eliminar = sacar la primera aparición).
// 3) Revisa la memoria al terminar: ningún nodo perdido (reservado, sin liberar y
//    fuera de la lista), la inserción reserva un solo nodo y la eliminación libera
//    exactamente el nodo que sacó.
// Las listas al azar salen de una semilla fija, así que una falla se puede repetir:
// la semilla se muestra al final y se puede pasar como argumento.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const raiz = path.join(__dirname, '..');
const archivos = ['js/motor.js', ...fs.readdirSync(path.join(raiz, 'js/algoritmos')).sort().map(f => 'js/algoritmos/' + f)];
const ctx = vm.createContext({});
for (const f of archivos) vm.runInContext(fs.readFileSync(path.join(raiz, f), 'utf8'), ctx, { filename: f });
const { algoritmos, motor } = ctx.Listas;

const sinHtml = s => s.replace(/<[^>]+>/g, '');
let fallas = 0;
const falla = msg => { fallas++; console.log('FALLA ' + msg); };

// Generador pseudoaleatorio con semilla (mulberry32).
const SEMILLA = Number(process.argv[2] ?? 20251205) >>> 0;
function azar(semilla) {
  let a = semilla;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = azar(SEMILLA);
const entero = n => Math.floor(rnd() * n);

function recorrer(st, kind) {
  const datos = [], ids = [];
  let c = st.vars.prim;
  const vistos = new Set();
  while (typeof c === 'string' && !vistos.has(c)) { vistos.add(c); ids.push(c); datos.push(st.nodes[c].dato); c = st.nodes[c].prox; }
  let cierraBien = datos.length === 0 || (kind === 'circular' ? c === st.vars.prim : c === null);
  if (kind === 'doble') {
    const atras = []; let u = st.vars.ult; const v2 = new Set();
    while (typeof u === 'string' && !v2.has(u)) { v2.add(u); atras.unshift(st.nodes[u].dato); u = st.nodes[u].ant; }
    cierraBien = cierraBien && atras.join() === datos.join() && (datos.length ? st.nodes[st.vars.ult].prox === null : st.vars.ult === null);
  }
  return { datos, ids: new Set(ids), cierraBien };
}

// Resultado esperado de aplicar el algoritmo a la lista.
function esperado(A, lista, valor) {
  const e = [...lista];
  if (A.op === 'ins') { e.push(valor); e.sort((a, b) => a - b); }
  else { const j = e.indexOf(valor); if (j >= 0) e.splice(j, 1); }
  return e;
}

// Corre el algoritmo y revisa la lista final y la memoria. Devuelve la corrida.
function verificar(key, lista, valor, etiqueta) {
  const A = algoritmos[key];
  const run = motor.buildRun(key, lista, valor);
  const ultimo = run.steps[run.steps.length - 1];
  const st = ultimo.st;
  if (ultimo.err && /tiempo de ejecución/.test(ultimo.msg)) { falla(`${etiqueta}: ${sinHtml(ultimo.msg)}`); return run; }
  const { datos, ids, cierraBien } = recorrer(st, A.kind);
  const esp = esperado(A, lista, valor);
  if (datos.join() !== esp.join()) falla(`${etiqueta}: quedó [${datos}] y se esperaba [${esp}]`);
  if (!cierraBien) falla(`${etiqueta}: la lista no cierra bien (último, ult o vuelta a prim)`);
  const nodos = Object.values(st.nodes);
  const perdidos = nodos.filter(n => !n.freed && !ids.has(n.id));
  if (perdidos.length) falla(`${etiqueta}: ${perdidos.length} nodo(s) reservados quedaron fuera de la lista sin liberar`);
  const liberados = nodos.filter(n => n.freed);
  const reservados = nodos.length - lista.length;
  if (A.op === 'ins' && (reservados !== 1 || liberados.length)) falla(`${etiqueta}: la inserción reservó ${reservados} nodo(s) y liberó ${liberados.length}`);
  if (A.op === 'del') {
    const estaba = lista.includes(valor);
    if (reservados) falla(`${etiqueta}: la eliminación reservó ${reservados} nodo(s)`);
    if (liberados.length !== (estaba ? 1 : 0)) falla(`${etiqueta}: liberó ${liberados.length} nodo(s)${estaba ? ' y tenía que liberar 1' : ' y el valor no estaba'}`);
    if (estaba && liberados[0] && liberados[0].dato !== valor) falla(`${etiqueta}: liberó el nodo ${liberados[0].dato} en vez del ${valor}`);
  }
  return run;
}

console.log('Casos de ejemplo:');
let ejemplos = 0;
for (const [key, A] of Object.entries(algoritmos)) {
  for (const [nombre, lista, valor] of A.presets) {
    ejemplos++;
    const run = verificar(key, lista, valor, `${key} "${nombre}"`);
    const caso = (run.steps.find(s => s.caso) || {}).caso || '-';
    if (!A.cases.includes(caso)) falla(`${key} "${nombre}": el caso "${caso}" no está entre los casos del algoritmo`);
    const ultimo = run.steps[run.steps.length - 1];
    console.log(`  ${key.padEnd(13)} ${nombre.padEnd(16)} ${String(run.steps.length).padStart(3)} pasos  caso: ${caso.padEnd(15)} ${sinHtml(motor.travStr(ultimo.st, A.kind)).replace('hacia atrás', ' | hacia atrás')}`);
  }
}

// Cada algoritmo pasa por todos sus casos con los ejemplos.
for (const [key, A] of Object.entries(algoritmos)) {
  const vistos = new Set(A.presets.map(([, l, v]) => (motor.buildRun(key, l, v).steps.find(s => s.caso) || {}).caso));
  const faltan = A.cases.filter(c => !vistos.has(c));
  if (faltan.length) falla(`${key}: ningún ejemplo cae en ${faltan.join(', ')}`);
}

const N = 400;
for (const [key, A] of Object.entries(algoritmos)) {
  for (let i = 0; i < N; i++) {
    const n = entero(8);
    const lista = Array.from({ length: n }, () => entero(60) - 10);
    if (A.op === 'ins') lista.sort((a, b) => a - b);
    const valor = n && rnd() < 0.5 ? lista[entero(n)] : entero(60) - 10;
    verificar(key, lista, valor, `${key} lista=[${lista}] valor=${valor}`);
  }
}
console.log(`\n${ejemplos} ejemplos y ${N} listas al azar por algoritmo (semilla ${SEMILLA}). Fallas: ${fallas}`);
process.exit(fallas ? 1 : 0);
