// Listas enlazadas, paso a paso — Autor: WOLKOWYSKI, Braian Leonel — Licencia MIT
// Inserción ordenada en lista circular (simple).
// Cada algoritmo tiene: el pseudocódigo (code), los casos posibles, ejemplos
// (presets), notas y run(): un generador que ejecuta el algoritmo sobre el
// motor y hace "yield" una vez por cada línea que se ejecuta.
// En el pseudocódigo, "#etiqueta" al final de una línea la conecta con run().
(function (L) {
const { SHORT } = L.util;
L.algoritmos['ins-circular'] = {
  title:'Inserción ordenada en lista circular', kind:'circular', op:'ins', vars:['prim','p','a','q','r'], ext:['prim'],
  cases:['Lista vacía','Al principio','En el medio','Al final'],
  presets:[['Lista vacía',[],15],['Al principio',[10,20,30],5],['En el medio',[10,20,30],25],['Al final',[10,20,30],40],['Antes del último',[10,30],20]], def:2,
  notes:['El ciclo corta cuando p llega al <b>último</b> nodo sin haberlo comparado. En el apunte se usaba <code>Si (*p.prox = prim)</code> para decidir "va al final", y eso fallaba: con [10, 30] e insertando 20 lo ponía después del 30 (probalo con "Antes del último"). Ahora primero se compara <code>*p.dato &gt;= valor</code>.','Insertar al principio: el apunte hacía <code>p^.prox := prim</code>, que deja al viejo primero apuntando al nuevo y pierde el resto de la lista. Lo correcto es buscar el <b>último</b> (con r) y que él apunte al nuevo primero.','Se agregó <code>Leer(valor)</code> y se unificó la notación <code>p^.prox</code> a <code>*p.prox</code>.'],
  code:`Procedimiento InserciónCircular (VAR prim: puntero a Nodo_Entrada) es
    Leer(valor) // ✎ agregado                  #leer
    Nuevo(q)                                   #nuevo
    *q.dato := valor                           #dato
    Si (prim = nil) entonces // lista vacia    #if_empty
        prim := q                              #e1
        *q.prox := q                           #e2
    SiNo
        a := nil                               #a_nil
        p := prim                              #p_prim
        Mientras (*p.prox <> prim) y (*p.dato < valor) Hacer   #loop
            a := p                             #a_p
            p := *p.prox                       #p_next
        FinMientras
        Si (*p.dato >= valor) entonces // ✎ va antes de p   #if_before
            Si (a = nil) entonces // primer elemento   #if_first
                r := prim // ✎ buscar el último   #r_prim
                Mientras (*r.prox <> prim) Hacer   #rloop
                    r := *r.prox               #r_next
                FinMientras
                *q.prox := prim                #f1
                *r.prox := q                   #f2
                prim := q                      #f3
            SiNo // elemento intermedio
                *q.prox := p                   #m1
                *a.prox := q                   #m2
            FinSi
        SiNo // ultimo elemento: va después de p
            *p.prox := q                       #l1
            *q.prox := prim                    #l2
        FinSi
    FinSi
FinProcedimiento                               #end`,
  *run(E, val){
    const {V,N,F,set,setF,cond,S} = E;
    set('valor', val); yield S('leer', `Se lee el valor a insertar: <b>valor = ${val}</b>.`);
    const q = E.nuevo(); set('q', q);
    yield S('nuevo', `<b>Nuevo(q)</b> reserva un nodo en <code>${E.addr(q)}</code>. Sus campos tienen basura (<code>?</code>).`);
    setF(q,'dato',val); yield S('dato', `Se guarda ${val} en <b>*q.dato</b>.`);
    let c = cond([{t:'prim = nil', f:()=>V('prim')===null}], 'if');
    if(c.res){
      yield S('if_empty', `La lista está <b>vacía</b>.`, {cond:c.html, caso:'Lista vacía'});
      set('prim', q); yield S('e1', `<b>prim</b> apunta al nodo nuevo.`);
      setF(q,'prox',q); yield S('e2', `El nodo se apunta <b>a sí mismo</b>. En una circular el prox del último es el primero, y con un solo nodo ese es él mismo. ¡No hay ningún nil!`);
      return;
    }
    yield S('if_empty', `La lista tiene nodos: hay que buscar la posición.`, {cond:c.html});
    set('a', null); yield S('a_nil', `<b>a</b> arranca en <code>nil</code>: va a ir un nodo detrás de p.`);
    set('p', V('prim')); yield S('p_prim', `<b>p</b> arranca en el primero (${N(V('p'))}).`);
    for(;;){
      const p = V('p');
      c = cond([{t:'*p.prox <> prim', f:()=>F(p,'prox')!==V('prim'), d:()=>`el siguiente de p es ${N(F(p,'prox'))}${F(p,'prox')===V('prim')?', que es el primero':''}`},{t:'*p.dato < valor', f:()=>F(p,'dato')<val, d:()=>`${F(p,'dato')} &lt; ${val}`}], 'while', 'Como es un <b>y</b> y la primera parte ya dio Falso, la segunda no se evalúa: p es el <b>último</b> y su dato todavía <b>no se comparó</b>. Por eso después del ciclo hay que preguntar por <code>*p.dato</code>.');
      yield S('loop', c.res ? `${N(p)} es menor que ${val} y no es el último: seguimos.` : F(p,'prox') === V('prim') ? `p está en el <b>último</b> nodo (su prox vuelve a prim). En una circular no hay nil que nos frene: el ciclo corta acá.` : `${N(p)} no es menor que ${val}: el nuevo va <b>antes</b> de p.`, {cond:c.html});
      if(!c.res) break;
      set('a', p); yield S('a_p', `<b>a</b> se queda con el nodo actual (${N(p)}).`);
      set('p', F(p,'prox')); yield S('p_next', `p avanza al siguiente: ${N(V('p'))}.`);
    }
    const p = V('p');
    c = cond([{t:'*p.dato >= valor', f:()=>F(p,'dato')>=val, d:()=>`${F(p,'dato')} ≥ ${val}`}], 'if');
    if(c.res){
      yield S('if_before', `${N(p)} ≥ ${val}: el nuevo va <b>antes</b> de p. <span class="fix">✎ Esta pregunta reemplaza a la del apunte (ver notas): el ciclo puede cortar en el último sin haberlo comparado.</span>`, {cond:c.html});
      c = cond([{t:'a = nil', f:()=>V('a')===null}], 'if');
      if(c.res){
        yield S('if_first', `a nunca se movió: va <b>al principio</b>.`, {cond:c.html, caso:'Al principio'});
        set('r', V('prim')); yield S('r_prim', `Para insertar al principio de una circular también hay que tocar al <b>último</b>: su prox tiene que apuntar al nuevo primero. Usamos <b>r</b> para buscarlo, arrancando en prim. <span class="fix">✎ El apunte hacía <code>p^.prox := prim</code>, que rompía la lista.</span>`);
        for(;;){
          const r = V('r');
          const c2 = cond([{t:'*r.prox <> prim', f:()=>F(r,'prox')!==V('prim'), d:()=>`el siguiente de r es ${N(F(r,'prox'))}`}], 'while');
          yield S('rloop', c2.res ? `r todavía no es el último.` : `r es el <b>último</b> (${N(r)}).`, {cond:c2.html});
          if(!c2.res) break;
          set('r', F(r,'prox')); yield S('r_next', `r avanza a ${N(V('r'))}.`);
        }
        setF(q,'prox',V('prim')); yield S('f1', `El nuevo apunta al viejo primero.`);
        setF(V('r'),'prox',q); yield S('f2', `El último (${N(V('r'))}) ahora apunta al nuevo: el círculo pasa por q.`);
        set('prim', q); yield S('f3', `<b>prim</b> apunta al nuevo: es el primero.`);
      } else {
        yield S('if_first', `a apunta a ${N(V('a'))}: va <b>en el medio</b>, entre a y p.`, {cond:c.html, caso:'En el medio'});
        setF(q,'prox',p); yield S('m1', `El nuevo apunta a p (${N(p)}).`);
        setF(V('a'),'prox',q); yield S('m2', `El anterior (a = ${N(V('a'))}) apunta al nuevo. Igual que en la lista simple.`);
      }
    } else {
      yield S('if_before', `Ni siquiera el último (${N(p)}) es mayor o igual que ${val}: el nuevo va <b>al final</b>, después de p.`, {cond:c.html, caso:'Al final'});
      setF(p,'prox',q); yield S('l1', `El viejo último (${N(p)}) apunta al nuevo.`);
      setF(q,'prox',V('prim')); yield S('l2', `El nuevo último apunta al primero: se cierra el círculo.`);
    }
  }
};
})(globalThis.Listas = globalThis.Listas || {});
