// Listas enlazadas, paso a paso — Autor: WOLKOWYSKI, Braian Leonel — Licencia MIT
// Inserción ordenada en lista simple enlazada.
// Cada algoritmo tiene: el pseudocódigo (code), los casos posibles, ejemplos
// (presets), notas y run(): un generador que ejecuta el algoritmo sobre el
// motor y hace "yield" una vez por cada línea que se ejecuta.
// En el pseudocódigo, "#etiqueta" al final de una línea la conecta con run().
(function (L) {
const { SHORT } = L.util;
L.algoritmos['ins-simple'] = {
  title:'Inserción ordenada en lista simple', kind:'simple', op:'ins', vars:['prim','p','a','q'], ext:['prim'],
  cases:['Lista vacía','Al principio','En el medio','Al final'],
  presets:[['Lista vacía',[],15],['Al principio',[10,20,30],5],['En el medio',[10,20,30],25],['Al final',[10,20,30],40]], def:2,
  notes:['Esta versión del apunte funciona tal cual. Los comentarios "caso 1 y 2" (lista vacía o al principio) y "caso 3 y 4" (medio o final) muestran que con <code>a</code> alcanza para separar los 4 casos en solo 2 ramas.','En otra versión del apunte (la que compara <code>*q.Nombre</code>), nunca se carga el dato en q antes de comparar, y el SiNo cierra con <code>FinRegistro</code> en vez de <code>FinSi</code>.'],
  code:`Procedimiento InserciónSimple (VAR prim: puntero a Nodo_Entrada) es
    a := nil                                   #init_a
    Leer(valor)                                #leer
    Nuevo(q)                                   #nuevo
    *q.dato := valor                           #dato
    p := prim                                  #p_prim

    Mientras (p <> nil) y (*p.dato < valor) Hacer   #loop
        a := p                                 #a_p
        p := *p.prox                           #p_next
    FinMientras

    Si (a = nil) Entonces // caso 1 y 2        #if_a
        *q.prox := prim                        #c1
        prim := q                              #c2
    SiNo // caso 3 y 4
        *q.prox := p                           #c3
        *a.prox := q                           #c4
    FinSi
FinProcedimiento                               #end`,
  *run(E, val){
    const {V,N,F,set,setF,cond,S} = E;
    set('a', null); yield S('init_a', `<b>a</b> arranca en <code>nil</code>. Va a ir siempre un nodo <i>detrás</i> de <b>p</b>: cuando encontremos la posición, a es el nodo que queda antes del nuevo.`);
    set('valor', val); yield S('leer', `Se lee el valor a insertar: <b>valor = ${val}</b>.`);
    const q = E.nuevo(); set('q', q);
    yield S('nuevo', `<b>Nuevo(q)</b> pide memoria para un nodo nuevo (dirección <code>${E.addr(q)}</code>) y deja a <b>q</b> apuntándolo. Sus campos todavía tienen <i>basura</i> (<code>?</code>) y no está enganchado a la lista.`);
    setF(q,'dato',val); yield S('dato', `Se guarda ${val} en el campo <b>dato</b> del nodo nuevo.`);
    set('p', V('prim'));
    yield S('p_prim', V('p') === null ? `prim vale <code>nil</code> (lista vacía), así que <b>p</b> también queda en <code>nil</code>.` : `<b>p</b> arranca en el primer nodo (${N(V('p'))}). Con p vamos a recorrer buscando dónde va ${val}.`);
    for(;;){
      const c = cond([{t:'p <> nil', f:()=>V('p')!==null},{t:'*p.dato < valor', f:()=>F(V('p'),'dato')<val, d:()=>`${F(V('p'),'dato')} &lt; ${val}`}], 'while', SHORT);
      yield S('loop', c.res ? `${N(V('p'))} es menor que ${val}: todavía no es la posición, hay que seguir avanzando.`
        : V('p') === null ? (V('a') === null ? `p ya es <code>nil</code>: no hay nodos que recorrer.` : `p llegó a <code>nil</code>: recorrimos toda la lista y ${val} es mayor que todos.`)
        : `${N(V('p'))} es el primer nodo que <b>no</b> es menor que ${val}: el nuevo va justo <b>antes</b> de él.`, {cond:c.html});
      if(!c.res) break;
      set('a', V('p')); yield S('a_p', `<b>a</b> se queda con el nodo actual (${N(V('a'))}) <i>antes</i> de que p avance. Así no perdemos al anterior.`);
      set('p', F(V('p'),'prox')); yield S('p_next', V('p') === null ? `p avanza a <code>*p.prox</code>, que es <code>nil</code>: no hay más nodos.` : `p avanza al siguiente: ${N(V('p'))}. Fijate que a quedó un paso atrás.`);
    }
    const vacia = V('prim') === null;
    const c = cond([{t:'a = nil', f:()=>V('a')===null}], 'if');
    const caso = c.res ? (vacia ? 'Lista vacía' : 'Al principio') : (V('p') === null ? 'Al final' : 'En el medio');
    yield S('if_a', c.res ? `a nunca se movió: no hay nodo anterior, así que el nuevo va <b>primero</b> (casos 1 y 2: lista vacía o insertar al principio).` : `a apunta a ${N(V('a'))}: hay un nodo anterior, el nuevo va <b>entre a y p</b> (casos 3 y 4: medio o final).`, {cond:c.html, caso});
    if(c.res){
      setF(q,'prox',V('prim')); yield S('c1', `El nuevo nodo apunta a donde apuntaba prim (${N(V('prim'))}). <b>El orden importa:</b> si hiciéramos <code>prim := q</code> primero, perderíamos la dirección del resto de la lista.`);
      set('prim', q); yield S('c2', `Ahora <b>prim</b> apunta al nodo nuevo: es el primero de la lista.`);
    } else {
      setF(q,'prox',V('p')); yield S('c3', V('p') === null ? `p es <code>nil</code>, así que <code>*q.prox := nil</code>: el nuevo nodo va a ser el último.` : `El nuevo nodo apunta a p (${N(V('p'))}), que es el que tiene que quedar después de él.`);
      setF(V('a'),'prox',q); yield S('c4', `El anterior (a = ${N(V('a'))}) ahora apunta al nuevo. Quedó enganchado entre a y p.`);
    }
  }
};
})(globalThis.Listas = globalThis.Listas || {});
