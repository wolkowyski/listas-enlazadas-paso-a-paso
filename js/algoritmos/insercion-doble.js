// Listas enlazadas, paso a paso — Autor: WOLKOWYSKI, Braian Leonel — Licencia MIT
// Inserción ordenada en lista doblemente enlazada.
// Cada algoritmo tiene: el pseudocódigo (code), los casos posibles, ejemplos
// (presets), notas y run(): un generador que ejecuta el algoritmo sobre el
// motor y hace "yield" una vez por cada línea que se ejecuta.
// En el pseudocódigo, "#etiqueta" al final de una línea la conecta con run().
(function (L) {
const { SHORT } = L.util;
L.algoritmos['ins-doble'] = {
  title:'Inserción ordenada en lista doble', kind:'doble', op:'ins', vars:['prim','ult','p','q'], ext:['prim','ult'],
  cases:['Lista vacía','Al principio','En el medio','Al final'],
  presets:[['Lista vacía',[],15],['Al principio',[10,20,30],5],['En el medio',[10,20,30],25],['Al final',[10,20,30],40]], def:2,
  notes:['Se agregaron <code>Leer(valor)</code> y <code>*q.dato := valor</code>: sin ellas el nodo nuevo tiene basura en dato y el ciclo compara contra cualquier cosa.','Los parámetros van con <code>VAR</code>: el procedimiento modifica prim y ult.','<b>El orden importa.</b> En otra versión del apunte, el caso final hace <code>ult := q</code> antes de <code>*ult.prox := q</code>, y el caso medio hace <code>*p.ant := q</code> antes de <code>*(*p.ant).prox := q</code>. Con ese orden se pisa un puntero que todavía hacía falta y la lista se rompe. Regla práctica: antes de pisar un puntero, preguntate si todavía lo necesitás para llegar a otro nodo.'],
  code:`Procedimiento InsercionDoble (VAR prim, ult: puntero a Nodo_Entrada) es
    Leer(valor) // ✎ agregado                  #leer
    Nuevo(q)                                   #nuevo
    *q.dato := valor // ✎ agregado             #dato
    Si (prim = nil) entonces // lista vacia    #if_empty
        prim := q                              #e_prim
        ult := q                               #e_ult
        *q.prox := nil                         #e_prox
        *q.ant := nil                          #e_ant
    SiNo
        p := prim                              #p_prim
        Mientras (p <> nil) y (*p.dato < *q.dato) hacer   #loop
            p := *p.prox                       #p_next
        FinMientras

        Si (p = prim) entonces // primer elemento   #if_first
            prim := q                          #f1
            *p.ant := q                        #f2
            *q.prox := p                       #f3
            *q.ant := nil                      #f4
        SiNo
            Si (p = nil) entonces // ultimo elemento   #if_last
                *q.prox := nil                 #l1
                *q.ant := ult                  #l2
                *ult.prox := q                 #l3
                ult := q                       #l4
            SiNo // elemento medio
                *q.prox := p                   #m1
                *q.ant := *p.ant               #m2
                *(*p.ant).prox := q            #m3
                *p.ant := q                    #m4
            FinSi
        FinSi
    FinSi
FinProcedimiento                               #end`,
  *run(E, val){
    const {V,N,F,set,setF,cond,S} = E;
    set('valor', val); yield S('leer', `Se lee el valor a insertar: <b>valor = ${val}</b>. <span class="fix">✎ Esta línea faltaba en el apunte: sin ella <code>*q.dato</code> queda con basura y la comparación del ciclo no tiene sentido.</span>`);
    const q = E.nuevo(); set('q', q);
    yield S('nuevo', `<b>Nuevo(q)</b> reserva un nodo en <code>${E.addr(q)}</code>. En la lista doble cada nodo tiene tres campos: <b>ant</b>, <b>dato</b> y <b>prox</b>. Por ahora los tres tienen basura (<code>?</code>).`);
    setF(q,'dato',val); yield S('dato', `Se guarda ${val} en <b>*q.dato</b>.`);
    let c = cond([{t:'prim = nil', f:()=>V('prim')===null}], 'if');
    if(c.res){
      yield S('if_empty', `prim es <code>nil</code>: la lista está <b>vacía</b>. El nuevo nodo va a ser el primero y el último a la vez.`, {cond:c.html, caso:'Lista vacía'});
      set('prim', q); yield S('e_prim', `<b>prim</b> apunta al nodo nuevo.`);
      set('ult', q); yield S('e_ult', `<b>ult</b> también: con un solo nodo, el primero y el último son el mismo.`);
      setF(q,'prox',null); yield S('e_prox', `No hay siguiente: <code>*q.prox := nil</code>.`);
      setF(q,'ant',null); yield S('e_ant', `No hay anterior: <code>*q.ant := nil</code>.`);
      return;
    }
    yield S('if_empty', `La lista no está vacía: hay que buscar la posición.`, {cond:c.html});
    set('p', V('prim')); yield S('p_prim', `<b>p</b> arranca en el primer nodo (${N(V('p'))}). En la lista doble no hace falta un auxiliar "anterior": cada nodo ya conoce a su anterior en <code>*p.ant</code>.`);
    for(;;){
      c = cond([{t:'p <> nil', f:()=>V('p')!==null},{t:'*p.dato < *q.dato', f:()=>F(V('p'),'dato')<val, d:()=>`${F(V('p'),'dato')} &lt; ${val}`}], 'while', SHORT);
      yield S('loop', c.res ? `${N(V('p'))} es menor que ${val}: seguimos buscando.` : V('p') === null ? `p llegó a <code>nil</code>: ${val} es mayor que todos, va al final.` : `${N(V('p'))} no es menor que ${val}: el nuevo va <b>antes</b> de p.`, {cond:c.html});
      if(!c.res) break;
      set('p', F(V('p'),'prox')); yield S('p_next', V('p') === null ? `p avanza a <code>*p.prox</code>, que es <code>nil</code>.` : `p avanza al siguiente: ${N(V('p'))}.`);
    }
    c = cond([{t:'p = prim', f:()=>V('p')===V('prim')}], 'if');
    if(c.res){
      yield S('if_first', `p sigue en el primero: el nuevo va <b>al principio</b>.`, {cond:c.html, caso:'Al principio'});
      const p = V('p');
      set('prim', q); yield S('f1', `<b>prim</b> pasa a apuntar al nodo nuevo. No se pierde la lista porque <b>p</b> todavía apunta al viejo primero.`);
      setF(p,'ant',q); yield S('f2', `El viejo primero (${N(p)}) ahora tiene como anterior al nuevo.`);
      setF(q,'prox',p); yield S('f3', `El nuevo apunta hacia adelante al viejo primero.`);
      setF(q,'ant',null); yield S('f4', `El nuevo primero no tiene anterior: <code>*q.ant := nil</code>. Los dos sentidos quedaron enganchados.`);
      return;
    }
    yield S('if_first', `p no es el primero.`, {cond:c.html});
    c = cond([{t:'p = nil', f:()=>V('p')===null}], 'if');
    if(c.res){
      yield S('if_last', `p es <code>nil</code>: va <b>al final</b>, después de ult.`, {cond:c.html, caso:'Al final'});
      setF(q,'prox',null); yield S('l1', `El nuevo va a ser el último: no tiene siguiente.`);
      setF(q,'ant',V('ult')); yield S('l2', `Su anterior es el último actual (ult = ${N(V('ult'))}). Como p ya es nil, usamos <b>ult</b> para llegar al final sin volver a recorrer.`);
      setF(V('ult'),'prox',q); yield S('l3', `El viejo último apunta hacia adelante al nuevo.`);
      set('ult', q); yield S('l4', `<b>ult</b> se actualiza: el último ahora es el nodo nuevo.`);
      return;
    }
    const p = V('p');
    yield S('if_last', `p no es nil: va <b>en el medio</b>, entre ${N(F(p,'ant'))} y ${N(p)}.`, {cond:c.html, caso:'En el medio'});
    setF(q,'prox',p); yield S('m1', `El nuevo apunta hacia adelante a p (${N(p)}).`);
    setF(q,'ant',F(p,'ant')); yield S('m2', `El anterior del nuevo es el anterior de p (${N(F(p,'ant'))}).`);
    setF(F(p,'ant'),'prox',q); yield S('m3', `<code>*(*p.ant).prox</code> es "el prox del nodo anterior a p": ese nodo (${N(F(p,'ant'))}) ahora apunta al nuevo. Esta línea va <b>antes</b> que la siguiente porque usa <code>*p.ant</code>, que todavía es el viejo anterior.`);
    setF(p,'ant',q); yield S('m4', `Recién ahora p apunta hacia atrás al nuevo. Se modificaron los 4 punteros necesarios.`);
  }
};
})(globalThis.Listas = globalThis.Listas || {});
