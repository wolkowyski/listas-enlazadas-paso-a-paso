// Listas enlazadas, paso a paso — Autor: WOLKOWYSKI, Braian Leonel — Licencia MIT
// Eliminación de un valor en lista circular (simple).
// Cada algoritmo tiene: el pseudocódigo (code), los casos posibles, ejemplos
// (presets), notas y run(): un generador que ejecuta el algoritmo sobre el
// motor y hace "yield" una vez por cada línea que se ejecuta.
// En el pseudocódigo, "#etiqueta" al final de una línea la conecta con run().
(function (L) {
const { SHORT } = L.util;
L.algoritmos['del-circular'] = {
  title:'Eliminación en lista circular', kind:'circular', op:'del', vars:['prim','q','aux','r'], ext:['prim'],
  cases:['Lista vacía','No existe','Único nodo','El primero','Medio o último'],
  presets:[['Lista vacía',[],20],['Único nodo',[10],10],['El primero',[10,20,30],10],['Del medio',[10,20,30],20],['El último',[10,20,30],30],['No existe',[10,20,30],25]], def:3,
  notes:['Se agregó <code>q := prim</code> (y <code>aux := nil</code>) antes del ciclo: en el apunte q se usaba sin inicializar.','<code>*aux.prox := *q.prox</code>: en el apunte decía <code>*p.prox</code>, pero en este procedimiento no existe p.','Se agregó el control de lista vacía: con prim = nil, <code>*q.prox</code> fallaría.'],
  code:`Procedimiento BorrarCircular (VAR prim: puntero a Nodo_Entrada) es
    Si (prim = nil) Entonces // ✎ agregado     #if_empty
        ERROR(1) // lista vacía                #err_empty
    Contrario
        q := prim // ✎ agregado                #q_prim
        aux := nil // ✎ agregado               #aux_nil
        Mientras (*q.prox <> prim) y (*q.dato <> valor) Hacer   #loop
            aux := q                           #aux_q
            q := *q.prox                       #q_next
        Fin Mientras
        Si (*q.dato <> valor) Entonces // es el último y tampoco es   #if_nf
            ERROR(2)                           #err_nf
        Contrario
            Si (q = *q.prox) Entonces // un solo elemento   #if_one
                prim := NIL                    #o1
            Contrario
                Si (q = prim) Entonces // primer elemento   #if_first
                    r := prim                  #r_prim
                    Mientras (*r.prox <> prim) Hacer   #rloop
                        r := *r.prox           #r_next
                    Fin Mientras
                    *r.prox := *q.prox         #f1
                    prim := *q.prox            #f2
                Contrario // intermedio o último
                    *aux.prox := *q.prox // ✎  #m1
                Fin Si
            Fin Si
            Disponer(q)                        #dispose
        Fin Si
    Fin Si
Fin Procedimiento                              #end`,
  *run(E, val){
    const {V,N,F,set,setF,cond,S} = E;
    let c = cond([{t:'prim = nil', f:()=>V('prim')===null}], 'if');
    if(c.res){ yield S('if_empty', `La lista está vacía.`, {cond:c.html, caso:'Lista vacía'}); yield S('err_empty', `ERROR(1): no hay nada que borrar. <span class="fix">✎ Control agregado.</span>`, {err:true}); return; }
    yield S('if_empty', `La lista tiene nodos: buscamos ${val}.`, {cond:c.html});
    set('q', V('prim')); yield S('q_prim', `<b>q</b> arranca en el primero (${N(V('q'))}). <span class="fix">✎ En el apunte faltaba inicializar q.</span>`);
    set('aux', null); yield S('aux_nil', `<b>aux</b> va a ir un nodo detrás de q (el anterior). Arranca en <code>nil</code>.`);
    for(;;){
      const q = V('q');
      c = cond([{t:'*q.prox <> prim', f:()=>F(q,'prox')!==V('prim'), d:()=>`el siguiente de q es ${N(F(q,'prox'))}${F(q,'prox')===V('prim')?', que es el primero':''}`},{t:'*q.dato <> valor', f:()=>F(q,'dato')!==val, d:()=>`${F(q,'dato')} ≠ ${val}`}], 'while', 'La primera parte dio Falso, así que la segunda no se evalúa: q es el <b>último</b> y todavía no sabemos si es el buscado. Por eso después del ciclo se pregunta <code>*q.dato &lt;&gt; valor</code>.');
      yield S('loop', c.res ? `${N(q)} no es el buscado y no es el último: seguimos.` : F(q,'prox') === V('prim') ? `q llegó al <b>último</b> nodo: el ciclo corta (en una circular nunca hay nil).` : `¡Encontrado! q apunta a ${N(q)}.`, {cond:c.html});
      if(!c.res) break;
      set('aux', q); yield S('aux_q', `<b>aux</b> se queda con el nodo actual (${N(q)}).`);
      set('q', F(q,'prox')); yield S('q_next', `q avanza a ${N(V('q'))}.`);
    }
    const q = V('q');
    c = cond([{t:'*q.dato <> valor', f:()=>F(q,'dato')!==val, d:()=>`${F(q,'dato')} ≠ ${val}`}], 'if');
    if(c.res){ yield S('if_nf', `Ni el último nodo tiene ${val}: no está en la lista.`, {cond:c.html, caso:'No existe'}); yield S('err_nf', `ERROR(2): valor no encontrado.`, {err:true}); return; }
    yield S('if_nf', `q apunta al nodo a borrar (${N(q)}).`, {cond:c.html});
    c = cond([{t:'q = *q.prox', f:()=>q===F(q,'prox')}], 'if');
    if(c.res){
      yield S('if_one', `q se apunta a sí mismo: es el <b>único</b> nodo.`, {cond:c.html, caso:'Único nodo'});
      set('prim', null); yield S('o1', `<b>prim := NIL</b>: la lista queda vacía.`);
    } else {
      yield S('if_one', `Hay más de un nodo.`, {cond:c.html});
      c = cond([{t:'q = prim', f:()=>q===V('prim')}], 'if');
      if(c.res){
        yield S('if_first', `Es el <b>primero</b>. Como el último apunta al primero, hay que buscar el último para re-enlazarlo con el segundo.`, {cond:c.html, caso:'El primero'});
        set('r', V('prim')); yield S('r_prim', `<b>r</b> arranca en prim para buscar el último.`);
        for(;;){
          const r = V('r');
          const c2 = cond([{t:'*r.prox <> prim', f:()=>F(r,'prox')!==V('prim'), d:()=>`el siguiente de r es ${N(F(r,'prox'))}`}], 'while');
          yield S('rloop', c2.res ? `r todavía no es el último.` : `r es el <b>último</b> (${N(r)}).`, {cond:c2.html});
          if(!c2.res) break;
          set('r', F(r,'prox')); yield S('r_next', `r avanza a ${N(V('r'))}.`);
        }
        setF(V('r'),'prox',F(q,'prox')); yield S('f1', `El último (${N(V('r'))}) apunta al segundo (${N(F(q,'prox'))}), salteando a q.`);
        set('prim', F(q,'prox')); yield S('f2', `<b>prim</b> pasa al segundo: es el nuevo primero. q quedó fuera del círculo.`);
      } else {
        yield S('if_first', `No es el primero: es uno del medio o el último. aux es su anterior (${N(V('aux'))}).`, {cond:c.html, caso:'Medio o último'});
        setF(V('aux'),'prox',F(q,'prox')); yield S('m1', `El anterior (aux) saltea a q y apunta a ${N(F(q,'prox'))}. Si q era el último, aux pasa a apuntar al primero y el círculo se mantiene. <span class="fix">✎ En el apunte decía <code>*p.prox</code>, pero acá no existe p.</span>`);
      }
    }
    E.dispose(q); yield S('dispose', `<b>Disponer(q)</b> libera la memoria del nodo. q queda colgante.`);
  }
};
})(globalThis.Listas = globalThis.Listas || {});
