// Listas enlazadas, paso a paso — Autor: WOLKOWYSKI, Braian Leonel — Licencia MIT
// Prueba los 6 algoritmos sin navegador: node test/probar-algoritmos.js
// 1) Corre todos los casos de ejemplo de cada algoritmo.
// 2) Compara cientos de listas al azar contra el resultado esperado
//    (insertar = ordenar con el valor nuevo, eliminar = sacar la primera aparición).
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const raiz = path.join(__dirname, '..');
const archivos = ['js/motor.js', ...fs.readdirSync(path.join(raiz, 'js/algoritmos')).map(f => 'js/algoritmos/' + f)];
const ctx = vm.createContext({});
for (const f of archivos) vm.runInContext(fs.readFileSync(path.join(raiz, f), 'utf8'), ctx, { filename: f });
const { algoritmos, motor } = ctx.Listas;

const sinHtml = s => s.replace(/<[^>]+>/g, '');
let fallas = 0;

function recorrer(st, kind) {
  const datos = [];
  let c = st.vars.prim;
  const vistos = new Set();
  while (typeof c === 'string' && !vistos.has(c)) { vistos.add(c); datos.push(st.nodes[c].dato); c = st.nodes[c].prox; }
  let cierraBien = datos.length === 0 || (kind === 'circular' ? c === st.vars.prim : c === null);
  if (kind === 'doble') {
    const atras = []; let u = st.vars.ult; const v2 = new Set();
    while (typeof u === 'string' && !v2.has(u)) { v2.add(u); atras.unshift(st.nodes[u].dato); u = st.nodes[u].ant; }
    cierraBien = cierraBien && atras.join() === datos.join();
  }
  return { datos, cierraBien };
}

console.log('Casos de ejemplo:');
for (const [key, A] of Object.entries(algoritmos)) {
  for (const [nombre, lista, valor] of A.presets) {
    const run = motor.buildRun(key, lista, valor);
    const ultimo = run.steps[run.steps.length - 1];
    const error = run.steps.find(s => s.err && /tiempo de ejecución/.test(s.msg));
    const caso = (run.steps.find(s => s.caso) || {}).caso || '-';
    console.log(`  ${key.padEnd(13)} ${nombre.padEnd(14)} ${String(run.steps.length).padStart(3)} pasos  caso: ${caso.padEnd(15)} ${sinHtml(motor.travStr(ultimo.st, A.kind)).replace('hacia atrás', ' | hacia atrás')}`);
    if (error) { fallas++; console.log('    ERROR:', sinHtml(error.msg)); }
  }
}

const N = 400;
for (const [key, A] of Object.entries(algoritmos)) {
  for (let i = 0; i < N; i++) {
    const n = Math.floor(Math.random() * 7);
    let lista = Array.from({ length: n }, () => Math.floor(Math.random() * 60));
    if (A.op === 'ins') lista.sort((a, b) => a - b);
    const valor = n && Math.random() < 0.5 ? lista[Math.floor(Math.random() * n)] : Math.floor(Math.random() * 60);
    const esperado = [...lista];
    if (A.op === 'ins') { esperado.push(valor); esperado.sort((a, b) => a - b); }
    else { const j = esperado.indexOf(valor); if (j >= 0) esperado.splice(j, 1); }
    const run = motor.buildRun(key, lista, valor);
    const { datos, cierraBien } = recorrer(run.steps[run.steps.length - 1].st, A.kind);
    if (datos.join() !== esperado.join() || !cierraBien) {
      fallas++;
      console.log(`FALLA ${key} lista=[${lista}] valor=${valor} -> [${datos}] esperado [${esperado}]`);
    }
  }
}
console.log(`\nListas al azar: ${N} por algoritmo. Fallas: ${fallas}`);
process.exit(fallas ? 1 : 0);
