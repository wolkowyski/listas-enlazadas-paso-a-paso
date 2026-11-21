// Listas enlazadas, paso a paso — Autor: WOLKOWYSKI, Braian Leonel — Licencia MIT
// Motor de la simulación.
// Guarda la "memoria" (nodos y variables puntero), ofrece las operaciones que
// usan los algoritmos (Nuevo, asignar variables, asignar campos, Disponer) y
// graba una foto del estado después de cada línea ejecutada. La interfaz solo
// muestra esas fotos: avanzar o retroceder es moverse por la lista de pasos.
//
// Representación de un puntero:
//   null      -> nil
//   undefined -> sin inicializar (basura, se dibuja "?")
//   "n3"      -> id de un nodo
(function (L) {
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const isP = v => typeof v === 'string';
const SHORT = 'Como es un <b>y</b> y la primera parte ya dio Falso, la segunda <b>no se evalúa</b> (cortocircuito). ¡Menos mal! Con p = nil, <code>*p.dato</code> sería un error.';
const ADDRS = ['0x1A40','0x2C08','0x3B10','0x1F88','0x4D20','0x2A70','0x5E18','0x3390','0x4410','0x6C28','0x27B0','0x51C8'];

function makeEngine(A, list, val){
  const st = {nodes:{}, vars:{}};
  let n = 0, ch = [];
  const seed = list.reduce((s,v)=>s+Math.abs(v)*7, 3 + val);
  const addrs = ADDRS.map((a,i)=>[a,(i*37+seed)%97]).sort((x,y)=>x[1]-y[1]).map(x=>x[0]);
  const E = {
    st,
    take(){ const c = ch; ch = []; return c; },
    nuevo(d){ const id = 'n'+(++n); st.nodes[id] = {id, addr:addrs[(n-1)%addrs.length], dato:d, freed:false}; ch.push('n:'+id); return id; },
    chk(p,f){
      if(p === null) throw new Error(`se intentó acceder a *X.${f} con un puntero que vale nil`);
      if(!isP(p)) throw new Error(`se intentó acceder a *X.${f} con un puntero sin inicializar`);
      if(st.nodes[p].freed) throw new Error(`se intentó usar un nodo que ya fue liberado con Disponer`);
    },
    V: k => st.vars[k],
    F(p,f){ E.chk(p,f); return st.nodes[p][f]; },
    set(k,v){ st.vars[k] = v; ch.push('v:'+k); },
    setF(p,f,v){ E.chk(p,f); st.nodes[p][f] = v; ch.push('f:'+p+':'+f); },
    dispose(p){ E.chk(p,'(Disponer)'); st.nodes[p].freed = true; ch.push('x:'+p); },
    addr: p => st.nodes[p].addr,
    N(p){ if(p === null) return '<code>nil</code>'; if(!isP(p)) return '<code>?</code>'; return `<span class="nd">${esc(st.nodes[p].dato)}</span>`; },
    S: (line,msg,extra) => Object.assign({line,msg}, extra||{}),
    cond(parts, kind, note){
      let res = true, out = [], skipped = false;
      for(const pt of parts){
        if(!res){ out.push(`<code>${esc(pt.t)}</code> → <i>no se evalúa</i>`); skipped = true; continue; }
        const b = pt.f();
        out.push(`<code>${esc(pt.t)}</code>${pt.d ? ' → '+pt.d() : ''} → <span class="tf ${b?'v':'f'}">${b?'V':'F'}</span>`);
        res = res && b;
      }
      let html = out.join('<br>') + '<br>⇒ ';
      if(kind === 'while') html += res ? '<b>Verdadero</b>: entra (o sigue) en el ciclo' : '<b>Falso</b>: sale del ciclo';
      else html += res ? '<b>Verdadero</b>: entra al <b>Entonces</b>' : '<b>Falso</b>: va al <b>SiNo</b>';
      if(skipped) html += `<span class="nt">${note || 'Como es un <b>y</b> y la primera parte ya dio Falso, la segunda no se evalúa (cortocircuito).'}</span>`;
      return {res, html};
    }
  };
  const ids = list.map(v => E.nuevo(v));
  ids.forEach((id,i) => {
    st.nodes[id].prox = i < ids.length-1 ? ids[i+1] : (A.kind === 'circular' ? ids[0] : null);
    if(A.kind === 'doble') st.nodes[id].ant = i > 0 ? ids[i-1] : null;
  });
  st.vars.prim = ids.length ? ids[0] : null;
  if(A.kind === 'doble') st.vars.ult = ids.length ? ids[ids.length-1] : null;
  if(A.op === 'del') st.vars.valor = val;
  E.take();
  return E;
}

function reach(nodes, start){
  const s = new Set(); let c = start;
  while(isP(c) && nodes[c] && !nodes[c].freed && !s.has(c)){ s.add(c); c = nodes[c].prox; }
  return s;
}
function travStr(st, kind){
  const nodes = st.nodes, prim = st.vars.prim;
  if(prim === null) return 'prim = nil (lista vacía)';
  if(!isP(prim)) return 'prim = ?';
  const seen = new Set(); let c = prim, out = ['prim'];
  for(let k=0;k<20;k++){
    if(c === null){ out.push('nil'); break; }
    if(!isP(c)){ out.push('? (basura)'); break; }
    if(nodes[c].freed){ out.push('✖ (liberado)'); break; }
    if(seen.has(c)){ out.push(`(vuelve a ${esc(nodes[c].dato)})`); break; }
    seen.add(c); out.push(`<b>${esc(nodes[c].dato)}</b>`); c = nodes[c].prox;
  }
  let s = out.join(' → ');
  if(kind === 'doble'){
    const u = st.vars.ult;
    if(isP(u) || u === null){
      const b = ['ult']; const sn = new Set(); c = u;
      for(let k=0;k<20;k++){
        if(c === null){ b.push('nil'); break; }
        if(!isP(c)){ b.push('? (basura)'); break; }
        if(nodes[c].freed){ b.push('✖ (liberado)'); break; }
        if(sn.has(c)){ b.push(`(vuelve a ${esc(nodes[c].dato)})`); break; }
        sn.add(c); b.push(`<b>${esc(nodes[c].dato)}</b>`); c = nodes[c].ant;
      }
      s += '<br>hacia atrás: ' + b.join(' → ');
    }
  }
  return s;
}

function parseCode(src){
  return src.split('\n').map(raw => {
    const m = raw.match(/\s+#(\w+)\s*$/);
    return {text: m ? raw.slice(0, m.index) : raw.replace(/\s+$/,''), label: m ? m[1] : null};
  });
}

function buildRun(key, list, val){
  const A = L.algoritmos[key]; const E = makeEngine(A, list, val);
  const initialOrder = [...reach(E.st.nodes, E.st.vars.prim)];
  const steps = [];
  const snap = o => steps.push(Object.assign({st:JSON.parse(JSON.stringify(E.st)), ch:new Set(E.take())}, o));
  const n = list.length;
  const extra = A.kind === 'doble' ? ' prim apunta al primero y ult al último.' : A.kind === 'circular' && n ? ' El último apunta otra vez al primero.' : '';
  snap({line:'hdr', msg:`Estado inicial: la lista tiene ${n} nodo${n===1?'':'s'}.${extra} Vamos a ${A.op==='ins'?'insertar':'eliminar'} <b>${val}</b>. Tocá <b>Siguiente</b> para ejecutar la primera línea.`});
  let err = null;
  try{
    const g = A.run(E, val);
    for(let r = g.next(); !r.done; r = g.next()){ snap(r.value); if(steps.length > 400) throw new Error('demasiados pasos'); }
  }catch(e){ err = e; snap({line:steps[steps.length-1].line, msg:`<span class="meow">¡Fsss!</span> <b>Error en tiempo de ejecución:</b> ${esc(e.message)}.`, err:true}); }
  if(!err) snap({line:'end', msg:`<span class="meow">¡Miau, terminó!</span> Así quedó la lista:<br><code>${travStr(E.st, A.kind)}</code>`, final:true});
  const fin = steps[steps.length-1].st;
  const finalOrder = [...reach(fin.nodes, fin.vars.prim)];
  const merged = [...initialOrder];
  finalOrder.forEach((id,i) => { if(merged.includes(id)) return; if(i === 0) merged.unshift(id); else merged.splice(merged.indexOf(finalOrder[i-1])+1, 0, id); });
  for(const id of Object.keys(fin.nodes)) if(!merged.includes(id)) merged.push(id);
  return {A, steps, initial:new Set(initialOrder), finalReach:new Set(finalOrder), merged, caseStep: steps.findIndex(s => s.caso)};
}

L.util = { esc, isP, SHORT };
L.motor = { makeEngine, reach, travStr, parseCode, buildRun };
L.algoritmos = L.algoritmos || {};
})(globalThis.Listas = globalThis.Listas || {});
