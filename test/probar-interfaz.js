// Listas enlazadas, paso a paso — Autor: WOLKOWYSKI, Braian Leonel — Licencia MIT
// Prueba la página en un navegador de verdad (Chromium, con Playwright), abriendo
// index.html desde el disco igual que con doble clic.
//   npm ci && npx playwright install chromium && npm run test:interfaz
// Recorre los 6 algoritmos y todos sus ejemplos hasta el último paso, y prueba el
// teclado, la reproducción automática, la predicción del caso, los avisos de las
// entradas y el #hash de la URL. Falla si la página tira algún error de JavaScript.
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

// PAGINA permite probar otra copia, por ejemplo la del zip de la release.
const URL_PAGINA = pathToFileURL(path.resolve(process.env.PAGINA || path.join(__dirname, '..', 'index.html'))).href;
let fallas = 0, pruebas = 0;
function revisar(ok, nombre, detalle = '') {
  pruebas++;
  if (ok) console.log('  ok    ' + nombre);
  else { fallas++; console.log(`  FALLA ${nombre}${detalle ? ': ' + detalle : ''}`); }
}

(async () => {
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage({ viewport: { width: 1400, height: 1000 } });
  const errores = [];
  pagina.on('pageerror', e => errores.push(String(e)));
  pagina.on('console', m => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)/.test(m.text() + (m.location().url || ''))) errores.push(m.text() + ' ' + (m.location().url || '')); });
  // Sin internet: las tipografías de Google Fonts no se cargan y la página tiene que andar igual.
  await pagina.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());

  await pagina.goto(URL_PAGINA);
  const texto = sel => pagina.innerText(sel);
  const paso = async () => (await texto('#count')).split('/').map(s => +s.trim());

  console.log('Todos los ejemplos hasta el final');
  const claves = await pagina.$$eval('.tab', bs => bs.map(b => b.dataset.k));
  revisar(claves.length === 6, '6 pestañas', claves.join(', '));
  for (const k of claves) {
    await pagina.click(`.tab[data-k="${k}"]`);
    const ejemplos = await pagina.$$eval('#presets .chip', cs => cs.map(c => c.textContent));
    let bien = true, detalle = '';
    for (let i = 0; i < ejemplos.length; i++) {
      await pagina.click(`#presets .chip[data-p="${i}"]`);
      // Avanza con el botón hasta que se deshabilita
      while (!(await pagina.isDisabled('#bNext'))) await pagina.click('#bNext');
      const [actual, total] = await paso();
      const svg = await pagina.innerHTML('#svg');
      const nodos = await pagina.$$eval('#svg g', gs => gs.length);
      if (actual !== total || total < 3 || /NaN|undefined/.test(svg) || !nodos) {
        bien = false; detalle += ` "${ejemplos[i]}" (${actual}/${total})`;
      }
    }
    revisar(bien, `${k}: ${ejemplos.length} ejemplos llegan al último paso y el diagrama se dibuja`, detalle);
  }

  console.log('Resultado en pantalla');
  await pagina.click('.tab[data-k="ins-doble"]');
  await pagina.click('#presets .chip[data-p="2"]'); // En el medio: [10, 20, 30] + 25
  const total = (await paso())[1];
  for (let i = 0; i < total; i++) await pagina.keyboard.press('ArrowRight');
  const recorrido = await texto('#trav');
  revisar(/prim → 10 → 20 → 25 → 30 → nil/.test(recorrido) && /ult → 30 → 25 → 20 → 10 → nil/.test(recorrido),
    'inserción doble: el recorrido de ida y de vuelta muestra el 25 en su lugar', recorrido.replace(/\n/g, ' '));
  await pagina.keyboard.press('ArrowLeft');
  revisar((await paso())[0] === total - 1, 'la flecha ← retrocede un paso');
  await pagina.keyboard.press('Home');
  revisar((await paso())[0] === 0, 'Inicio vuelve al paso 0');

  console.log('Reproducción automática');
  await pagina.selectOption('#speed', '550');
  await pagina.click('#bPlay');
  revisar(await texto('#bPlay') === 'Pausa', 'el botón pasa a Pausa');
  await pagina.waitForFunction(() => { const [a, b] = document.querySelector('#count').textContent.split('/').map(s => +s); return a === b; }, null, { timeout: 30000 });
  revisar(await texto('#bPlay') === 'Reproducir', 'llega al final y se detiene solo');

  console.log('Predicción del caso');
  await pagina.click('#presets .chip[data-p="1"]'); // Al principio
  await pagina.click('#predict .chip[data-g="Al principio"]');
  revisar(await pagina.getAttribute('#predict .chip[data-g="Al principio"]', 'class') === 'chip sel', 'la opción elegida queda marcada');
  while (!(await pagina.isDisabled('#bNext'))) await pagina.click('#bNext');
  revisar(/Acertaste/.test(await texto('#explain')) || /chip ok/.test(await pagina.innerHTML('#predict')), 'acertar muestra el caso correcto');
  await pagina.click('#presets .chip[data-p="3"]'); // Al final
  await pagina.click('#predict .chip[data-g="Al principio"]');
  while (!(await pagina.isDisabled('#bNext'))) await pagina.click('#bNext');
  revisar(await pagina.$('#predict .chip.bad[data-g="Al principio"]') !== null && await pagina.$('#predict .chip.ok[data-g="Al final"]') !== null,
    'errar marca la predicción en rojo y el caso real en verde');

  console.log('Entradas');
  const probarEntrada = async (lista, valor) => {
    await pagina.fill('#list', lista); await pagina.fill('#val', valor); await pagina.press('#val', 'Enter');
    return texto('#warn');
  };
  await pagina.click('.tab[data-k="ins-simple"]');
  revisar(/ordenó/.test(await probarEntrada('30, 10, 20', '15')), 'inserción: una lista desordenada se ordena con aviso');
  revisar(/se usan los primeros 7/i.test(await probarEntrada('1,2,3,4,5,6,7,8,9', '4')), 'más de 7 valores: se recorta con aviso');
  revisar(/no son números/.test(await probarEntrada('1, x, 3', '2')), 'valores que no son números: se ignoran con aviso');
  revisar(/redondearon/.test(await probarEntrada('1, 2.6, 4', '2')), 'decimales en la lista: se redondean con aviso');
  revisar(/Falta el valor/.test(await probarEntrada('1, 2', '')), 'valor vacío: avisa que usa 0');
  revisar(/redondeó a 3/.test(await probarEntrada('1, 2', '2.7')), 'valor con decimales: avisa el redondeo');
  revisar(await probarEntrada('1, 2', '3') === '', 'entrada correcta: sin avisos');

  console.log('Dirección de la página');
  await pagina.goto(URL_PAGINA + '#del-circular');
  revisar(await pagina.getAttribute('.tab[data-k="del-circular"]', 'aria-selected') === 'true', '#del-circular abre esa pestaña');
  await pagina.click('.tab[data-k="del-doble"]');
  revisar(pagina.url().endsWith('#del-doble'), 'elegir una pestaña cambia el #hash');

  revisar(errores.length === 0, 'sin errores de JavaScript', errores.join(' | '));
  await navegador.close();
  console.log(`\n${pruebas} pruebas de la interfaz. Fallas: ${fallas}`);
  process.exit(fallas ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
