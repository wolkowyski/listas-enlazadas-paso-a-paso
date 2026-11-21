// Listas enlazadas, paso a paso — Autor: WOLKOWYSKI, Braian Leonel — Licencia MIT
// Eliminación de un valor en lista doblemente enlazada.
// Cada algoritmo tiene: el pseudocódigo (code), los casos posibles, ejemplos
// (presets), notas y run(): un generador que ejecuta el algoritmo sobre el
// motor y hace "yield" una vez por cada línea que se ejecuta.
// En el pseudocódigo, "#etiqueta" al final de una línea la conecta con run().
(function (L) {
const { SHORT } = L.util;
L.algoritmos['del-doble'] = {
  title:'Eliminación en lista doble', kind:'doble', op:'del', vars:['prim','ult','p'], ext:['prim','ult'],
  cases:['Lista vacía','No existe','Único nodo','El primero','El último','Del medio'],
  presets:[['Lista vacía',[],20],['Único nodo',[10],10],['El primero',[10,20,30],10],['Del medio',[10,20,30],20],['El último',[10,20,30],30],['No existe',[10,20,30],25]], def:3,
  notes:['Se agregó <code>Si (p = nil)</code>: si el valor no está, p termina en nil. En el apunte, con una lista de un solo nodo que no era el buscado, igual se vaciaba la lista.','<code>Disponer(p)</code> se movió fuera del <code>SiNo</code>: en el apunte el caso de nodo único nunca liberaba la memoria.','En otra versión del apunte, el caso "primer nodo" dice <code>*ant.prim := nil</code>: tiene que ser <code>*prim.ant := nil</code> (el campo ant del nuevo primero).'],
  code:`Procedimiento EliminacionDoble (VAR prim, ult: puntero a Nodo_Entrada) es
    Si (prim = nil) entonces                   #if_empty
        Escribir("Error, lista vacia")         #err_empty
    SiNo
        p := prim                              #p_prim
        Mientras (p <> nil) y (*p.dato <> valor) hacer   #loop
            p := *p.prox                       #p_next
        FinMientras
        Si (p = nil) entonces // ✎ agregado    #if_nf
            Escribir("No se encontró")         #err_nf
        SiNo
            Si (prim = ult) entonces // unico nodo   #if_one
                prim := nil                    #o1
                ult := nil                     #o2
            SiNo
                Si (p = prim) entonces // primer nodo   #if_first
                    prim := *p.prox            #f1
                    *prim.ant := nil           #f2
                SiNo
                    Si (p = ult) entonces // ultimo nodo   #if_last
                        ult := *p.ant          #l1
                        *ult.prox := nil       #l2
                    SiNo // nodo del medio
                        *(*p.ant).prox := *p.prox   #m1
                        *(*p.prox).ant := *p.ant    #m2
                    FinSi
                FinSi
            FinSi
            Disponer(p) // ✎ movido            #dispose
        FinSi
    FinSi
FinProcedimiento                               #end`,
  *run(E, val){
    const {V,N,F,set,setF,cond,S} = E;
    let c = cond([{t:'prim = nil', f:()=>V('prim')===null}], 'if');
    if(c.res){ yield S('if_empty', `La lista está vacía: no hay nada para eliminar.`, {cond:c.html, caso:'Lista vacía'}); yield S('err_empty', `Se informa el error y termina.`, {err:true}); return; }
    yield S('if_empty', `La lista tiene nodos: buscamos ${val}.`, {cond:c.html});
    set('p', V('prim')); yield S('p_prim', `<b>p</b> arranca en el primero (${N(V('p'))}). A diferencia de la simple, no necesitamos un puntero "anterior": lo tenemos en <code>*p.ant</code>.`);
    for(;;){
      c = cond([{t:'p <> nil', f:()=>V('p')!==null},{t:'*p.dato <> valor', f:()=>F(V('p'),'dato')!==val, d:()=>`${F(V('p'),'dato')} ≠ ${val}`}], 'while', SHORT);
      yield S('loop', c.res ? `${N(V('p'))} no es el buscado: seguimos.` : V('p') === null ? `p llegó a <code>nil</code>: ${val} no está en la lista.` : `¡Encontrado! p apunta al nodo ${N(V('p'))}.`, {cond:c.html});
      if(!c.res) break;
      set('p', F(V('p'),'prox')); yield S('p_next', V('p') === null ? `p avanza a <code>*p.prox</code>, que es <code>nil</code>.` : `p avanza al siguiente: ${N(V('p'))}.`);
    }
    c = cond([{t:'p = nil', f:()=>V('p')===null}], 'if');
    if(c.res){ yield S('if_nf', `p es <code>nil</code>: el valor no está.`, {cond:c.html, caso:'No existe'}); yield S('err_nf', `Se informa que no se encontró. <span class="fix">✎ Verificación agregada: sin ella se seguiría trabajando con p = nil.</span>`, {err:true}); return; }
    yield S('if_nf', `p apunta al nodo a borrar. Ahora vemos en qué caso estamos.`, {cond:c.html});
    const p = V('p');
    c = cond([{t:'prim = ult', f:()=>V('prim')===V('ult')}], 'if');
    if(c.res){
      yield S('if_one', `prim y ult apuntan al mismo nodo: es el <b>único</b> de la lista.`, {cond:c.html, caso:'Único nodo'});
      set('prim', null); yield S('o1', `<b>prim := nil</b>: la lista se queda sin primero.`);
      set('ult', null); yield S('o2', `<b>ult := nil</b>: y sin último. La lista quedó vacía.`);
    } else {
      yield S('if_one', `Hay más de un nodo.`, {cond:c.html});
      c = cond([{t:'p = prim', f:()=>p===V('prim')}], 'if');
      if(c.res){
        yield S('if_first', `Es el <b>primero</b>.`, {cond:c.html, caso:'El primero'});
        set('prim', F(p,'prox')); yield S('f1', `prim pasa al segundo nodo (${N(V('prim'))}).`);
        setF(V('prim'),'ant',null); yield S('f2', `El nuevo primero ya no tiene anterior: <code>*prim.ant := nil</code>. Si no hiciéramos esto, seguiría apuntando hacia atrás al nodo que vamos a liberar.`);
      } else {
        yield S('if_first', `No es el primero.`, {cond:c.html});
        c = cond([{t:'p = ult', f:()=>p===V('ult')}], 'if');
        if(c.res){
          yield S('if_last', `Es el <b>último</b>.`, {cond:c.html, caso:'El último'});
          set('ult', F(p,'ant')); yield S('l1', `ult retrocede al anteúltimo (${N(V('ult'))}).`);
          setF(V('ult'),'prox',null); yield S('l2', `El nuevo último no tiene siguiente: <code>*ult.prox := nil</code>.`);
        } else {
          yield S('if_last', `Es un nodo <b>del medio</b>: tiene anterior (${N(F(p,'ant'))}) y siguiente (${N(F(p,'prox'))}).`, {cond:c.html, caso:'Del medio'});
          setF(F(p,'ant'),'prox',F(p,'prox')); yield S('m1', `<code>*(*p.ant).prox := *p.prox</code>: el anterior de p (${N(F(p,'ant'))}) ahora apunta hacia adelante al siguiente de p (${N(F(p,'prox'))}), salteándolo.`);
          setF(F(p,'prox'),'ant',F(p,'ant')); yield S('m2', `<code>*(*p.prox).ant := *p.ant</code>: el siguiente de p apunta hacia atrás al anterior de p. El nodo quedó aislado: sus campos todavía apuntan a los vecinos, pero nadie lo apunta a él.`);
        }
      }
    }
    E.dispose(p); yield S('dispose', `<b>Disponer(p)</b> libera la memoria del nodo. p queda colgante. <span class="fix">✎ En el apunte esta línea estaba dentro del SiNo, así que con un único nodo la memoria nunca se liberaba.</span>`);
  }
};
})(globalThis.Listas = globalThis.Listas || {});
