// Listas enlazadas, paso a paso — Autor: WOLKOWYSKI, Braian Leonel — Licencia MIT
// Eliminación de un valor en lista simple enlazada.
// Cada algoritmo tiene: el pseudocódigo (code), los casos posibles, ejemplos
// (presets), notas y run(): un generador que ejecuta el algoritmo sobre el
// motor y hace "yield" una vez por cada línea que se ejecuta.
// En el pseudocódigo, "#etiqueta" al final de una línea la conecta con run().
(function (L) {
const { SHORT } = L.util;
L.algoritmos['del-simple'] = {
  title:'Eliminación en lista simple', kind:'simple', op:'del', vars:['prim','p','ant'], ext:['prim'],
  cases:['Lista vacía','No existe','El primero','Medio o último'],
  presets:[['Lista vacía',[],20],['El primero',[10,20,30],10],['Del medio',[10,20,30],20],['El último',[10,20,30],30],['No existe',[10,20,30],25]], def:2,
  notes:['<code>*ant.prox := *p.prox</code>: en el apunte decía <code>*p.ant</code>, pero una lista simple no tiene campo <code>ant</code>.','Se agregó <code>Si (p = nil)</code>: si el valor no está, p termina en nil y <code>*p.prox</code> o <code>Disponer(p)</code> fallarían.','En el apunte se compara <code>*p.Nombre</code> con <code>Nombre_A_Eliminar</code>; acá se usa <code>dato</code> y <code>valor</code> como en los demás.'],
  code:`Procedimiento EliminacionSimple (VAR prim: puntero a Nodo_Lista_Simple) es
    Si (prim = nil) entonces                   #if_empty
        Escribir("Error, lista vacia :(")      #err_empty
    SiNo
        p := prim                              #p_prim
        ant := nil                             #ant_nil
        Mientras (p <> nil) y (*p.dato <> valor) hacer   #loop
            ant := p                           #ant_p
            p := *p.prox                       #p_next
        FinMientras
        Si (p = nil) entonces // ✎ agregado    #if_nf
            Escribir("No se encontró")         #err_nf
        SiNo
            Si (p = prim) entonces             #if_first
                prim := *p.prox                #first
            SiNo
                *ant.prox := *p.prox // ✎      #mid
            FinSi
            Disponer(p)                        #dispose
        FinSi
    FinSi
FinProcedimiento                               #end`,
  *run(E, val){
    const {V,N,F,set,setF,cond,S} = E;
    let c = cond([{t:'prim = nil', f:()=>V('prim')===null}], 'if');
    if(c.res){ yield S('if_empty', `La lista está vacía: no hay nada para eliminar.`, {cond:c.html, caso:'Lista vacía'}); yield S('err_empty', `Se informa el error y el procedimiento termina sin tocar nada.`, {err:true}); return; }
    yield S('if_empty', `La lista tiene nodos: vamos a buscar ${val}.`, {cond:c.html});
    set('p', V('prim')); yield S('p_prim', `<b>p</b> arranca en el primer nodo (${N(V('p'))}).`);
    set('ant', null); yield S('ant_nil', `<b>ant</b> arranca en <code>nil</code> porque el primero no tiene anterior. En una lista simple lo necesitamos: un nodo no sabe quién lo apunta, así que hay que ir recordándolo.`);
    for(;;){
      c = cond([{t:'p <> nil', f:()=>V('p')!==null},{t:'*p.dato <> valor', f:()=>F(V('p'),'dato')!==val, d:()=>`${F(V('p'),'dato')} ≠ ${val}`}], 'while', SHORT);
      yield S('loop', c.res ? `${N(V('p'))} no es el que buscamos: seguimos.` : V('p') === null ? `p llegó a <code>nil</code>: recorrimos todo y ${val} no está.` : `¡Encontrado! p apunta al nodo ${N(V('p'))}.`, {cond:c.html});
      if(!c.res) break;
      set('ant', V('p')); yield S('ant_p', `<b>ant</b> se queda con el nodo actual (${N(V('ant'))}) antes de que p avance.`);
      set('p', F(V('p'),'prox')); yield S('p_next', V('p') === null ? `p avanza a <code>*p.prox</code>, que es <code>nil</code>.` : `p avanza al siguiente: ${N(V('p'))}.`);
    }
    c = cond([{t:'p = nil', f:()=>V('p')===null}], 'if');
    if(c.res){ yield S('if_nf', `p es <code>nil</code>: el valor no está en la lista.`, {cond:c.html, caso:'No existe'}); yield S('err_nf', `Se informa que no se encontró y termina. <span class="fix">✎ Esta verificación no estaba en el apunte: sin ella, con p = nil, la línea <code>*ant.prox := *p.prox</code> haría explotar el programa.</span>`, {err:true}); return; }
    yield S('if_nf', `p apunta a un nodo: hay que desengancharlo de la lista.`, {cond:c.html});
    const p = V('p');
    c = cond([{t:'p = prim', f:()=>p===V('prim')}], 'if');
    if(c.res){
      yield S('if_first', `El nodo a borrar es el <b>primero</b>: no hay anterior, el que hay que actualizar es prim.`, {cond:c.html, caso:'El primero'});
      set('prim', F(p,'prox')); yield S('first', `prim "saltea" al nodo y pasa a apuntar a ${N(V('prim'))}. El nodo quedó fuera de la lista, pero p todavía lo apunta: lo necesitamos para liberarlo.`);
    } else {
      yield S('if_first', `No es el primero: hay un anterior (ant = ${N(V('ant'))}).`, {cond:c.html, caso:'Medio o último'});
      setF(V('ant'),'prox',F(p,'prox')); yield S('mid', `El anterior "saltea" al nodo: <code>*ant.prox := *p.prox</code>, así que ahora apunta a ${N(F(p,'prox'))}. Si era el último, *p.prox es nil y ant pasa a ser el último. <span class="fix">✎ En el apunte decía <code>*p.ant</code>, pero una lista simple no tiene campo ant.</span>`);
    }
    E.dispose(p); yield S('dispose', `<b>Disponer(p)</b> libera la memoria del nodo. p queda apuntando a memoria que ya no es nuestra (puntero <i>colgante</i>): no hay que volver a usarlo.`);
  }
};
})(globalThis.Listas = globalThis.Listas || {});
