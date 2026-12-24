/* Inicio, Practicar, Mi progreso, fuentes y arranque */
(()=>{
const B=window.B,{esc}=B;
const cnt=(n,a,b)=>`${n} ${n===1?a:b}`;
const due=()=>Object.values(B.get('srs',{})).filter(c=>c.due<=B.dayNum()).length;
/* el siguiente paso, en un solo lugar: lo usan Inicio y Mi progreso */
const next=()=>{const r=B.get('quizrun',null),x=B.get('qxrun',null);
 if(r&&B.CASES[r.case])return {k:'Tenés un caso en pausa',t:`Caso de ${B.CASES[r.case].name}`,s:`Vas por el paso ${r.i+1} de ${r.q.length}.`,b:'Seguir el caso',a:'data-open="casos:seguir"'};
 if(x)return {k:'Tenés una cirugía en pausa',t:'Quirófano',s:`Vas por el paso ${x.i+1} de ${x.list.length}.`,b:'Volver a la cirugía',a:'data-open="quirofano:seguir"'};
 const i=B.UNITS.findIndex(u=>!B.unitDone(u.id));
 if(i>=0){const u=B.UNITS[i];return {k:`Unidad ${i+1} de 8`,t:u.n,s:u.why,b:B.unit(u.id).best?'Retomar la unidad':'Empezar la unidad',a:`data-go="${u.id}"`}}
 if(B.get('casesDone',{}).luna==null)return {k:'Terminaste las ocho unidades',t:'El caso completo de Luna',s:'Juntá todo, de la consulta al alta. Podés pausarlo.',b:'Empezar el caso',a:'data-go="casos"'};
 return {k:'Ya hiciste el recorrido completo',t:'Subí la dificultad',s:'Operá en modo realista o probá otra paciente.',b:'Elegir qué practicar',a:'data-go="practicar"'}};
const pie='<p class="warn-note">Material de estudio basado en guías publicadas. Las dosis y los protocolos cambian según la facultad: confirmá siempre con tus docentes. No reemplaza la práctica supervisada. <a href="#fuentes">Fuentes y créditos</a>, <a href="#ayuda">ayuda y palabras difíciles</a>.</p>';

function inicio(m){const nuevo=!['first','units','hist','quizrun','qxrun','prog'].some(k=>B.get(k,null));
 if(nuevo){m.innerHTML=`<section class="home-hero"><div class="txt"><h1>Llegá a tu primera esterilización habiéndola practicado</h1><p>Aprendé a esterilizar una gata paso a paso: entendés, practicás y comprobás. Bisturí te dice en qué te equivocaste y por qué.</p><div class="acts"><button class="btn lg" data-go="primera">Hacer mi primera actividad</button></div><p class="small">3 minutos. No hace falta saber nada antes.</p></div><div class="vid"><video src="media/luna.mp4" poster="media/luna.jpg" muted loop playsinline ${B.reduced?'':'autoplay'} aria-label="Luna, la paciente de estudio. Imagen generada con IA."></video></div></section>
  <h2 class="sec">Qué vas a encontrar</h2><dl class="tour"><div><dt>Aprender</dt><dd>Ocho unidades cortas, en orden.</dd></div><div><dt>Modelos</dt><dd>El abdomen del gato en 3D, para girar y recorrer.</dd></div><div><dt>Practicar</dt><dd>Quirófano, suturas, anestesia y casos.</dd></div><div><dt>Repasar</dt><dd>Tus errores vuelven en tarjetas, cada vez más espaciadas.</dd></div><div><dt>Mi progreso</dt><dd>Qué dominás y qué te falta.</dd></div></dl>
  <button class="lnk" data-go="aprender">Prefiero ver primero las unidades</button>${mira()}${pie}`;return}
 const n=next(),d=due(),done=B.UNITS.filter(u=>B.unitDone(u.id)).length;
 m.innerHTML=`<h1 class="pagehead">Seguí donde quedaste</h1>
 <div class="dash"><section class="cont"><div><p class="kick">${n.k}</p><h2>${esc(n.t)}</h2><p>${esc(n.s)}</p><div class="acts"><button class="btn lg" ${n.a}>${n.b}</button></div>
 <button class="ruta" data-go="aprender" aria-label="${done} de 8 unidades aprobadas. Ver las unidades"><span class="segs">${B.UNITS.map(u=>`<i class="${B.unitDone(u.id)?'ok':''}"></i>`).join('')}</span><span>${done} de 8 unidades aprobadas</span></button></div><img src="media/luna.jpg" alt=""></section>
 <div class="hoy"><button class="yodo" data-open="repaso:cards"><b>${d}</b><span>${d===1?'tarjeta para repasar hoy':'tarjetas para repasar hoy'}</span></button><button class="menta" data-open="repaso:dia"><b>¿Operás mañana?</b><span>Lista del día y dosis según el peso</span></button></div></div>
 ${mira()}
 <div class="hd"><h2>Practicá con las manos</h2><button class="lnk" data-go="practicar">Ver todo</button></div><div class="ptiles">${[PR[0][1][0],PR[0][1][1],PR[2][1][1],PR[2][1][0]].map(tile).join('')}</div>${pie}`}
const mira=()=>`<div class="hd"><h2>El abdomen de la gata, en 3D</h2><button class="lnk" data-go="modelos">Ver todos</button></div>${B.modelosCx()}`;

const PR=[['Usar las manos',[['quirofano','','Quirófano','Hacé la cirugía completa: cortar, pinzar, ligar y cerrar.',()=>Math.max(B.get('qxL',0),B.get('qxF',0)),'puntos'],['tecnica','','Agarres, nudos y suturas','Patrones de sutura y un entrenador que mide tus puntos.',()=>B.get('trBest',0),'puntos']]],
 ['Reconocer',[['modelo','dig','Órganos en 3D','Diez preguntas sobre un modelo realista del abdomen.',()=>Math.round(B.prog('atlas')*100),'%'],['tejidos','','Tejidos en fotos reales','¿Es cuerno o intestino? Las fotos están cubiertas hasta que las toques.',()=>Math.round(B.prog('tejidos')*100),'%']]],
 ['Decidir',[['casos','','Casos clínicos','Cinco pacientes: sana, en celo, obesa, preñada y gatita.',()=>Object.keys(B.get('casesDone',{})).length,'de 5 hechos'],['roles','anest','Llevar la anestesia','Monitor en vivo. Regulás el gas y resolvés imprevistos.',()=>B.get('anesBest',0),'puntos'],['roles','ayud','Ser ayudante','Asepsia, conteo de gasas y pase de instrumental.',()=>0,'']]]];
const PIMG={quirofano:'p-quirofano',tecnica:'p-sutura',dig:'organos',tejidos:'p-tejidos',casos:'canela',anest:'p-anestesia',ayud:'p-ayudante'};
const tile=([g,tb,n,d,f,un])=>{const b=f();return `<button class="pt" data-open="${g}:${tb}"><img src="media/${PIMG[tb]||PIMG[g]}.jpg" alt="" loading="lazy"><b>${n}</b><span>${d}</span>${b?`<small>${un.startsWith('de')?'':'Mejor: '}${b} ${un}</small>`:''}</button>`};
B.routes.practicar={title:'Practicar',render(m){m.innerHTML=`<h1 class="pagehead">Practicar</h1><p class="sub">Entrá directo a cualquier simulador. Si es tu primera vez, conviene seguir el orden de <a href="#aprender">Aprender</a>.</p>${PR.map(([t,l])=>`<section class="pgroup"><h2>${t}</h2><div class="ptiles">${l.map(tile).join('')}</div></section>`).join('')}`}};

B.routes.progreso={title:'Mi progreso',render(m){const c=Object.values(B.get('srs',{})),h=B.get('hist',[]).slice(-6).reverse(),n=next();
 const weak={};c.filter(x=>x.box===1&&x.src!=='Lo esencial').forEach(x=>(weak[x.src]=weak[x.src]||[]).push(x.f));const wk=Object.entries(weak).sort((a,b)=>b[1].length-a[1].length).slice(0,4);
 m.innerHTML=`<h1 class="pagehead">Mi progreso</h1><section class="nextbar"><div><p class="kick">Lo que sigue</p><b>${esc(n.t)}</b></div><button class="btn" ${n.a}>${n.b}</button></section>
 <div class="two"><section class="panel"><h2>Unidades</h2><div class="pbars">${B.UNITS.map((u,i)=>{const b=B.unit(u.id).best;return `<div class="r"><span>${i+1}. ${u.n}</span><div class="t"><i style="width:${b}%"></i></div><b>${b?b+' %':'—'}</b></div>`}).join('')}</div><p class="mute">Se aprueba con 75 %.</p></section>
 <section class="panel"><h2>Lo que más te cuesta</h2>${wk.length?`${wk.map(([k,l])=>`<details class="wk"><summary>${esc(k)} <b>${cnt(l.length,'error','errores')}</b></summary><ul class="bul">${l.slice(0,6).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>`).join('')}<div class="acts"><button class="btn ghost" data-open="repaso:cards">Repasar estos errores</button></div>`:'<p class="mute">Todavía no hay errores guardados. Cuando falles algo en una unidad, un caso o el quirófano, aparece acá.</p>'}</section>
 <section class="panel"><h2>Simuladores</h2><dl class="kvs">${[['Quirófano, línea media',B.get('qxL',0)],['Quirófano, flanco',B.get('qxF',0)],['Anestesia',B.get('anesBest',0)],['Entrenador de puntos',B.get('trBest',0)]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b?`${b} puntos`:'Sin hacer'}</dd></div>`).join('')}</dl></section>
 <section class="panel"><h2>Últimos casos</h2>${h.length?`<ul class="hist">${h.map(r=>`<li><span>${esc(B.CASES[r.c||'luna']?.name||'')}, ${r.d}${r.cr?` (${cnt(r.cr,'error crítico','errores críticos')})`:''}</span><b class="score">${r.p} %</b></li>`).join('')}</ul>`:'<p class="mute">Todavía no terminaste un caso.</p>'}</section></div>
 <p class="warn-note">Tu avance se guarda solo en este navegador. Para no perderlo al cambiar de teléfono, hacé una <a href="#ajustes">copia de seguridad</a>.</p>`}};

function fuentes(m){
 m.innerHTML=`<h1 class="pagehead">Fuentes y créditos</h1><p class="sub">Las guías, los textos y los estudios usados.</p>
 <ul class="refs">${Object.values(B.REFS).map(r=>`<li>${r.u?`<a href="${r.u}" target="_blank" rel="noopener">${esc(r.t)}</a>`:esc(r.t)}</li>`).join('')}</ul>
 <h2 class="sec">Fotos reales (Wikimedia Commons)</h2><ul class="refs">${Object.values(B.PHOTOS).map(p=>`<li>${esc(p.cap)}</li>`).join('')}</ul>
 <h2 class="sec">Medios generados</h2><ul class="refs"><li>Retratos y videos de las pacientes, y fotos de la gata acostada en las preguntas: imágenes generadas con IA (Higgsfield: GPT Image y Kling). No son animales reales.</li><li>Narración de ensayo mental: voz sintética (ElevenLabs).</li><li>Ilustraciones, simuladores y esquema 3D de ovarios y útero: hechos para esta app. Es un esquema de estudio, no una reconstrucción de una tomografía.</li></ul><h2 class="sec">Modelos 3D</h2><p class="mute">La foto de «Órganos del abdomen» es un recorte del modelo de Pixelbeaker (CC BY 4.0).</p><ul class="refs">${B.fuentesModelos()}</ul><h2 class="sec">Software</h2><ul class="refs"><li>three.js (motor 3D del atlas), licencia MIT, © 2010–2025 three.js authors. Texto completo en vendor/three-LICENSE.txt.</li></ul>`}
B.routes.inicio={title:'',render:inicio};
B.routes.fuentes={title:'Fuentes y créditos',parent:'inicio',render:fuentes};
['casos','quirofano','tecnica','tejidos','roles'].forEach(k=>B.routes[k].parent='practicar');B.routes.atlas.parent='modelos';
B.boot();
})();
