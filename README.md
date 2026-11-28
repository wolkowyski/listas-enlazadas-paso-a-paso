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

**En tu compu:** descargá el repo (botón verde *Code → Download ZIP* o `git clone`) y abrí `index.html` con doble clic. No hace falta instalar nada ni levantar un servidor. Sin internet funciona igual; solo cambia la tipografía.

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
docs/captura.png            imagen del README
```

Son scripts comunes, sin módulos ni dependencias, para que `index.html` se pueda abrir con doble clic (los módulos ES no cargan desde `file://`). Todos comparten un único objeto global, `Listas`:

| Objeto                | Archivo                | Qué tiene                                                    |
|-----------------------|------------------------|--------------------------------------------------------------|
| `Listas.util`         | `motor.js`             | `esc`, `isP` y textos compartidos                            |
| `Listas.motor`        | `motor.js`             | `makeEngine`, `buildRun`, `reach`, `travStr`, `parseCode`    |
| `Listas.algoritmos`   | `js/algoritmos/*.js`   | un objeto por algoritmo, con su clave (`'ins-simple'`, …)    |
| `Listas.diagrama`     | `diagrama.js`          | `iniciar`, `configurar`, `mostrar`                           |

### Cómo funciona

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

```bash
node test/probar-algoritmos.js
```

Corre todos los casos de ejemplo y 400 listas al azar por algoritmo. GitHub Actions las corre en cada push. Compara el resultado con lo esperado: la lista ordenada con el valor insertado, o sin el valor eliminado. En la lista doble también verifica el recorrido hacia atrás, y en la circular que el último vuelva a `prim`.

## Sobre el pseudocódigo

Se usa el pseudocódigo del apunte de la materia con algunas correcciones, marcadas con ✎ en el panel de código y explicadas debajo. Por ejemplo:

- **Eliminación simple:** decía `*ant.prox := *p.ant`, pero una lista simple no tiene `ant`. Lo correcto es `*p.prox`.
- **Inserción circular:** al insertar al principio hay que buscar el **último** nodo para que apunte al nuevo primero.
- **Eliminaciones:** se agregó el control de "valor no encontrado".
- **Definición del registro:** el nodo necesita el campo `prox` (y `ant` en la doble). Los punteros `prim`, `p`, `ant`, etc. son variables del programa y no van adentro del registro.

Para que todos se lean igual, se usa la notación `*p.campo`, el campo `dato` (en el apunte: `Nombre`, `Apellido`, `Edad`) y la variable `valor`.

## Contribuir

Issues y pull requests son bienvenidos: más algoritmos (lista con cabecera, pilas, colas), mejoras visuales, correcciones en las explicaciones. Antes de mandar un cambio en un algoritmo, corré `node test/probar-algoritmos.js`.

## Autor y licencia

Creado por **WOLKOWYSKI, Braian Leonel**.

[MIT](LICENSE): se puede usar, copiar, modificar y compartir libremente, siempre que se mantenga el aviso de copyright con el nombre del autor.

---

Parte del portafolio de [Braian Wolkowyski](https://github.com/wolkowyski).
