# Listas enlazadas, paso a paso 🐾

[![Pruebas](https://github.com/wolkowyski/listas-enlazadas-paso-a-paso/actions/workflows/pruebas.yml/badge.svg)](https://github.com/wolkowyski/listas-enlazadas-paso-a-paso/actions/workflows/pruebas.yml)
[![Demo](https://img.shields.io/badge/demo-online-ff69b4)](https://wolkowyski.github.io/listas-enlazadas-paso-a-paso/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Autor:** WOLKOWYSKI, Braian Leonel ([@wolkowyski](https://github.com/wolkowyski))

Simulador interactivo para aprender **inserción y eliminación en listas enlazadas** (simples, dobles y circulares) mirando el pseudocódigo línea por línea mientras se animan los nodos y los punteros.

Pensado para **Algoritmos y Estructuras de Datos** (1er año de Ingeniería en Sistemas, UTN). El pseudocódigo sigue la notación de la cátedra (`Nuevo`, `Disponer`, `*p.prox`, `Mientras ... FinMientras`).

![Captura del simulador](docs/captura.png)

## Qué se puede hacer

- Elegir uno de los **6 algoritmos**: inserción ordenada y eliminación en lista simple, doble y circular.
- Cargar una lista propia y el valor a insertar o eliminar, o usar los **casos de ejemplo** (lista vacía, al principio, en el medio, al final, único nodo, no existe…).
- Avanzar y retroceder **paso a paso** (botones, flechas del teclado o la barra), o reproducir solo a tres velocidades.
- Ver en cada paso:
  - la **línea de código** que se ejecutó, resaltada;
  - el **diagrama de memoria**: los nodos, los punteros internos (hilo azul `prox`, hilo rosa `ant`) y las variables puntero (`prim`, `ult`, `p`, `q`, `a`…), con lo que cambió marcado en amarillo;
  - una **explicación** de qué hizo la línea. En los `Mientras` y `Si` se muestra cada parte de la condición en V/F, incluido cuándo **no se evalúa** la segunda parte de un `y` (cortocircuito);
  - la tabla de **variables**, con direcciones de memoria de ejemplo;
  - el **recorrido** actual desde `prim` (y hacia atrás desde `ult` en la doble).
- **Predecir el caso** antes de avanzar y comprobar si acertaste.

## Cómo usarlo

**Online:** [wolkowyski.github.io/listas-enlazadas-paso-a-paso](https://wolkowyski.github.io/listas-enlazadas-paso-a-paso/), sin instalar nada.

**En tu compu:** bajá `listas-enlazadas-paso-a-paso.zip` de la [última release](https://github.com/wolkowyski/listas-enlazadas-paso-a-paso/releases/latest), descomprimilo y abrí `index.html` con doble clic. No hace falta instalar nada ni levantar un servidor. Sin internet funciona igual; solo cambia la tipografía.

En cada paso, debajo del diagrama se explica la línea que se ejecutó. En las condiciones se ve cada parte en V/F, y cuándo la segunda parte de un `y` no se evalúa:

<p align="center"><img src="docs/cortocircuito.png" width="640" alt="Eliminación en lista simple: p llegó a nil y la segunda parte de la condición no se evalúa"></p>

## Estructura del proyecto

```
index.html                  la página: estructura HTML y carga de los scripts
css/estilos.css             todos los estilos (tema de gatitos, modo claro y oscuro)
js/
  motor.js                  simula la memoria y graba una "foto" por cada paso
  algoritmos/
    insercion-simple.js     un archivo por algoritmo: pseudocódigo, casos,
    eliminacion-simple.js   notas y la ejecución paso a paso
    insercion-doble.js
    eliminacion-doble.js
    insercion-circular.js
    eliminacion-circular.js
  diagrama.js               dibuja y anima el SVG de nodos y punteros
  interfaz.js               pestañas, paneles, controles; arranca todo
test/
  probar-algoritmos.js      pruebas de los 6 algoritmos con Node.js
  probar-interfaz.js        pruebas de la página en Chromium (Playwright)
docs/                       imágenes del README
package.json                solo para las pruebas de la interfaz
```

Son scripts comunes, sin módulos ni dependencias, para que `index.html` se pueda abrir con doble clic (los módulos ES no cargan desde `file://`). `package.json` existe solo para instalar Playwright y correr las pruebas de la interfaz: la página no lo usa. Todos comparten un único objeto global, `Listas`:

| Objeto                | Archivo                | Qué tiene                                                    |
|-----------------------|------------------------|--------------------------------------------------------------|
| `Listas.util`         | `motor.js`             | `esc`, `isP` y textos compartidos                            |
| `Listas.motor`        | `motor.js`             | `makeEngine`, `buildRun`, `reach`, `travStr`, `parseCode`    |
| `Listas.algoritmos`   | `js/algoritmos/*.js`   | un objeto por algoritmo, con su clave (`'ins-simple'`, …)    |
| `Listas.diagrama`     | `diagrama.js`          | `iniciar`, `configurar`, `mostrar`                           |

### Cómo funciona

```mermaid
flowchart LR
    I["interfaz.js<br/>lista, valor y controles"] -- "buildRun(clave, lista, valor)" --> M["motor.js<br/>memoria simulada"]
    M -- "ejecuta run()" --> A["js/algoritmos/*.js<br/>un generador por algoritmo"]
    A -- "yield por cada línea" --> M
    M -- "una foto del estado por paso" --> P[("pasos")]
    P --> I
    P --> D["diagrama.js<br/>SVG animado"]
```

1. `buildRun(clave, lista, valor)` arma la lista inicial en una memoria simulada y ejecuta el algoritmo.
2. Cada algoritmo tiene un `run()` escrito como **generador**. Ejecuta el algoritmo de verdad sobre el motor (`set`, `setF`, `nuevo`, `dispose`) y hace `yield` una vez por línea de pseudocódigo, con el texto de la explicación.
3. Después de cada `yield` el motor guarda una copia del estado: los nodos, las variables y qué cambió. Avanzar o retroceder es moverse por esa lista de pasos.
4. `diagrama.js` calcula la posición de cada nodo, flecha y variable para un paso, interpola entre el paso anterior y el nuevo, y redibuja el SVG en cada frame.

Los punteros se representan así: `null` es `nil`, `undefined` es basura sin inicializar (se dibuja `?`) y un string como `"n3"` es el id de un nodo.

### Cómo agregar un algoritmo

1. Copiá uno de `js/algoritmos/` como base y cambiá la clave, por ejemplo `L.algoritmos['ins-cabecera']`.
2. En `code` va el pseudocódigo. Terminá con `#etiqueta` cada línea que quieras resaltar (la etiqueta no se muestra).
3. En `run()` hacé `yield S('etiqueta', 'explicación')` después de ejecutar cada línea. Para las condiciones usá `cond([...], 'while' | 'if')`, que arma la tabla V/F.
4. Cargá el archivo en `index.html` y agregá la pestaña en `GRUPOS`, dentro de `js/interfaz.js`.
5. Corré las pruebas.

## Pruebas

**Algoritmos** (solo Node.js, sin instalar nada):

```bash
node test/probar-algoritmos.js          # o con otra semilla: node test/probar-algoritmos.js 42
```

Corre los 30 casos de ejemplo y 400 listas al azar por algoritmo, y compara el resultado con lo esperado: la lista ordenada con el valor insertado, o sin el valor eliminado. En la lista doble también verifica el recorrido hacia atrás, y en la circular que el último vuelva a `prim`. Además revisa la **memoria** al terminar: que no quede ningún nodo reservado fuera de la lista sin liberar, que la inserción reserve un solo nodo y que la eliminación libere exactamente el nodo que sacó. Las listas al azar salen de una semilla fija, así que si algo falla se puede repetir.

**Interfaz** (en Chromium, con [Playwright](https://playwright.dev/)):

```bash
npm ci
npx playwright install chromium
npm run test:interfaz
```

Abre `index.html` desde el disco, sin internet, y recorre los 6 algoritmos y todos sus ejemplos hasta el último paso. También prueba el teclado, la reproducción automática, la predicción del caso, los avisos de las entradas y el `#hash` de la URL, y falla si la página tira algún error de JavaScript (25 pruebas).

GitHub Actions corre las dos en cada push y PR (los algoritmos con Node 22 y 26). Al publicar una versión, prueba también la página del zip que se sube a la release.

## Sobre el pseudocódigo

Se usa el pseudocódigo del apunte de la materia con algunas correcciones, marcadas con ✎ en el panel de código y explicadas debajo. Por ejemplo:

- **Eliminación simple:** decía `*ant.prox := *p.ant`, pero una lista simple no tiene `ant`. Lo correcto es `*p.prox`.
- **Inserción circular:** al insertar al principio hay que buscar el **último** nodo para que apunte al nuevo primero.
- **Eliminaciones:** se agregó el control de "valor no encontrado".
- **Definición del registro:** el nodo necesita el campo `prox` (y `ant` en la doble). Los punteros `prim`, `p`, `ant`, etc. son variables del programa y no van adentro del registro.

Para que todos se lean igual, se usa la notación `*p.campo`, el campo `dato` (en el apunte: `Nombre`, `Apellido`, `Edad`) y la variable `valor`.

## Límites

- Es una herramienta para estudiar seis algoritmos concretos, no un editor de listas: hasta 7 nodos (para que entren en pantalla) y valores enteros. La inserción supone que la lista ya está ordenada, y si no lo está la ordena y avisa.
- Las direcciones de memoria (`0x1A40`…) son inventadas: sirven para ver que `p` y `prim` apuntan al mismo nodo.
- El pseudocódigo es el de la cátedra con correcciones (marcadas con ✎). Si en tu curso lo escriben distinto, las ideas son las mismas, pero las líneas pueden no coincidir.
- Está pensada para pantallas de compu. En el celular se puede usar, pero el diagrama es más ancho que la pantalla y hay que deslizarlo de costado.

## Contribuir

Issues y pull requests son bienvenidos: más algoritmos (lista con cabecera, pilas, colas), mejoras visuales, correcciones en las explicaciones. Antes de mandar un cambio en un algoritmo, corré `node test/probar-algoritmos.js`; si tocás la página, también `npm run test:interfaz`.

## Autor y licencia

Creado por **WOLKOWYSKI, Braian Leonel**.

[MIT](LICENSE): se puede usar, copiar, modificar y compartir libremente, siempre que se mantenga el aviso de copyright con el nombre del autor.

---

Parte del portafolio de [Braian Wolkowyski](https://github.com/wolkowyski).
