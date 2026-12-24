/* Repaso: tarjetas con repaso espaciado (Leitner), ensayo mental con narración, checklist y calculadora del día, escala de dolor felina */
(()=>{
const B=window.B,{esc}=B;
const BASE=[
 ['Ayuno de comida en una gata adulta','No hay un número único. AAHA 2020: 4 a 6 h en sanas. AAFP 2018: puede ser 3 a 4 h con una comida húmeda pequeña, a criterio clínico. Agua libre hasta la premedicación.'],
 ['Ayuno en una gatita','AAHA 2020: menos de 8 semanas o de 2 kg, no más de 1 a 2 h, con control de glucosa. ASV 2016: de 6 a 16 semanas, comida pequeña 2 a 4 h antes, nunca más de 4 h.'],
 ['¿Dónde va la incisión de línea media en la gata?','En el tercio medio entre el ombligo y el pubis, de 2 a 3 cm.'],
 ['Referencias del triángulo del flanco','Última costilla, cresta ilíaca y trocánter mayor. La incisión va en el centro.'],
 ['Fibras de los músculos del flanco','Oblicuo externo: caudoventral. Oblicuo interno: cranioventral. Transverso: dorsoventral. En Bisturí se practica separarlas; hay guías que también aceptan cortar.'],
 ['¿Por qué levantar la línea alba antes de la incisión punzante?','Para alejarla de las vísceras: el bisturí no toca vejiga, bazo ni intestino.'],
 ['¿Cómo se usa el gancho de Snook?','Pegado a la pared abdominal hacia dorsal, girando hacia la línea media y subiendo.'],
 ['¿Qué ovario cuesta más sacar y por qué?','El derecho: el riñón derecho está más craneal, así que su ovario queda más profundo.'],
 ['Técnica de tres pinzas','1.ª lejos del ovario, 2.ª junto a ella, 3.ª cerca del ovario. Se liga en el surco de la 1.ª y se corta entre la 2.ª y la 3.ª.'],
 ['Síndrome de ovario remanente','Queda tejido ovárico: la gata vuelve a tener celo después de la cirugía.'],
 ['¿Dónde se liga el cuerpo uterino?','Justo craneal al cérvix.'],
 ['Riesgo de ligar el cuerpo demasiado caudal','Atrapar los uréteres.'],
 ['Antes de soltar el muñón del pedículo…','Tomalo con la pinza, aflojá la hemostática y mirá que no sangre.'],
 ['¿Cuándo se cuentan las gasas?','Antes de empezar, antes de cerrar la cavidad y al terminar, en voz alta y entre dos.'],
 ['Capa de fuerza del cierre de línea media','La línea alba (fascia externa del recto). 3–5 mm del borde y entre puntos.'],
 ['Unidades de la escala de muecas felina (FGS)','Orejas, ojos, hocico, bigotes y posición de la cabeza. Cada una de 0 a 2.'],
 ['¿Qué indica un puntaje alto en la FGS?','Con más de 0,39 del total (4 o más de 10) sugiere evaluar analgesia. Se decide junto con el examen de la paciente.'],
 ['Volumen de atipamezol para revertir la dexmedetomidina en gatos','La mitad del volumen de dexmedetomidina (0,5 mg/mL), con atipamezol de 5 mg/mL, según la ficha europea. AAFP 2018 publica del 25 al 50 % de ese volumen.'],
 ['Fluidos de mantenimiento en gatos anestesiados','De 3 a 5 mL/kg/h para empezar, en una gata sana (AAHA 2024). La app calcula con 3.'],
 ['Momento más doloroso de la ovariohisterectomía','La tracción del ligamento suspensorio: profundizá o dale analgesia antes.'],
 ['¿Qué pasa si cortás por encima de la ligadura del pedículo?','El muñón queda sin ligar, se retrae hacia el riñón y sangra dentro del abdomen.'],
 ['Pedicle tie (Miller et al., 2016)','2136 gatas: 0,28 % de sangrado del pedículo y unos 2 minutos más rápida que la ligadura con sutura.'],
 ['Cuerno uterino en celo','Más grueso, rojo y friable, con vasos grandes en el ligamento ancho: ligalos.'],
 ['Tatuaje después de esterilizar','Una línea verde en la línea media ventral: sobre la incisión o al lado. Si se operó por el flanco, va donde habría estado esa incisión.']];
const BOXD=[0,1,2,4,8,16];
let tab=null,deck=null,aud=null,check=null;

/* ---------- tarjetas ---------- */
// v2 y v3: corrige el texto de las tarjetas ya guardadas (ayuno, escala de muecas, tatuaje, fluidos…) sin tocar su caja ni su fecha
function seed(){const v=B.get('srsBaseSeen',0);if(v>=3)return;const c=B.get('srs',{}),d=B.dayNum();
 BASE.forEach(([f,b],i)=>{const id='base:'+i;if(c[id])Object.assign(c[id],{f,b});else if(!v)c[id]={f,b,src:'Lo esencial',box:1,due:d}});
 Object.keys(c).forEach(id=>{const m=id.match(/^err:luna:(.+)$/),t=m&&B.quiz.texto(m[1]);if(t)[c[id].f,c[id].b]=t});
 if(B.set('srs',c))B.set('srsBaseSeen',3)}
if([1,2].includes(B.get('srsBaseSeen',0)))seed();
function cards(){seed();const c=B.get('srs',{}),today=B.dayNum(),ids=Object.keys(c),due=ids.filter(k=>c[k].due<=today);
 if(!deck||deck.done){deck={q:B.shuffle(due).map(x=>x[0]),i:0,show:false,ok:0,n:due.length,done:false}}
 const boxes=[1,2,3,4,5].map(b=>ids.filter(k=>c[k].box===b).length);
 const head=`<div class="boxes">${boxes.map((n,i)=>`<div><b>${n}</b><span>Caja ${i+1}${i?` · cada ${BOXD[i+1]} días`:' · todos los días'}</span></div>`).join('')}</div>`;
 if(deck.i>=deck.q.length){deck.done=deck.q.length>0;return `<section class="panel">${head}<h2>${deck.n?'¡Listo por hoy!':'No tenés tarjetas pendientes'}</h2><p>${deck.n?`Repasaste ${deck.n} tarjeta(s). Las que no sabías vuelven mañana; las que sabías, más adelante.`:'Volvé mañana. Los errores de los casos, el quirófano y el atlas se suman solos.'}</p></section>`}
 const k=deck.q[deck.i],x=c[k];
 return `<section class="panel">${head}<div class="qstep"><span>Tarjeta ${deck.i+1} de ${deck.q.length}</span><span>${esc(x.src||'')}</span></div>
 <div class="fcard${deck.show?' flip':''}"><div class="ff"><p>${esc(x.f)}</p></div><div class="fb"><p>${esc(x.b)}</p></div></div>
 <div class="acts">${deck.show?`<button class="btn ghost" data-cr="0">No me la sabía</button><button class="btn" data-cr="1">Me la sabía</button>`:`<button class="btn" id="cshow">Mostrar la respuesta</button>`}</div></section>`}
function rate(ok){const c=B.get('srs',{}),k=deck.q[deck.i],x=c[k];if(!x)return;
 if(ok){x.box=Math.min(5,x.box+1);x.due=B.dayNum()+BOXD[x.box];deck.ok++}else{x.box=1;x.due=B.dayNum()+1}
 B.set('srs',c);deck.i++;deck.show=false;const all=Object.values(c);B.prog('repaso',Math.max(B.prog('repaso'),all.filter(y=>y.box>=3).length/all.length))}

/* ---------- mis errores ---------- */
let verOk=false;
function errores(){const l=B.errores(),p=l.filter(x=>!x.ok),h=l.filter(x=>x.ok),g={};(verOk?h:p).forEach(x=>(g[x.t]=g[x.t]||[]).push(x));
 return `<section class="panel"><h2>Mis errores</h2><p>Un error se cierra cuando volvés a responder bien esa pregunta, no cuando decís que la sabías.</p><div class="seg"><button class="chip" data-eok="0" aria-pressed="${!verOk}">Pendientes (${p.length})</button><button class="chip" data-eok="1" aria-pressed="${verOk}">Corregidos (${h.length})</button></div>
 ${Object.entries(g).map(([t,xs])=>`<h3 class="ckh">${esc(t)}</h3>${xs.map(x=>`<details class="wk"><summary>${esc(x.q)}</summary><dl class="help"><dt>Respondiste</dt><dd>${x.r?esc(x.r):'No quedó guardado: es de antes de este registro.'}</dd><dt>Respuesta correcta</dt><dd>${esc(x.c)}</dd>${x.e?`<dt>Por qué</dt><dd>${esc(x.e)}</dd>`:''}${x.d?`<dt>Fecha</dt><dd>${B.fecha(x.d)}${x.ok?`. Corregido el ${B.fecha(x.ok)}`:''}</dd><dt>Intentos</dt><dd>${+x.n||1}</dd>`:''}</dl>${x.ir&&!x.ok?`<div class="acts"><button class="btn ghost" data-open="${esc(x.ir)}">Volver a practicarlo</button></div>`:''}</details>`).join('')}`).join('')||`<p class="vacio">${verOk?'Todavía no corregiste errores.':'No tenés errores pendientes.'}</p>`}</section>`}

/* ---------- ensayo mental ---------- */
async function audio(){aud=aud||{ch:0,mode:'leer',data:null};
 if(!aud.data){try{aud.data=await fetch('audio/narracion.json').then(r=>r.json())}catch(e){return '<section class="panel"><p>No se pudo cargar la narración.</p></section>'}}
 const d=aud.data,ch=d[aud.ch];
 return `<div class="two"><section class="panel"><h2>Ensayo mental</h2><p>Siete capítulos con toda la cirugía, contada en primera persona. Escuchalos con los ojos cerrados la noche anterior: imaginá cada movimiento.</p>
 <ol class="chap">${d.map((c,i)=>`<li><button class="chip" data-ch="${i}" aria-pressed="${i===aud.ch}">${i+1}. ${esc(c.titulo)} <small>${Math.round(c.dur)} s</small></button></li>`).join('')}</ol>
 <div class="choices" style="margin-top:12px"><button class="choice" data-am="leer" aria-pressed="${aud.mode==='leer'}"><b>Escuchar y leer</b><small>El texto se resalta mientras habla.</small></button><button class="choice" data-am="ensayo" aria-pressed="${aud.mode==='ensayo'}"><b>Ensayo</b><small>Se pausa después de cada paso: decí en voz alta el siguiente y después escuchalo.</small></button></div></section>
 <section class="panel"><h2>${aud.ch+1}. ${esc(ch.titulo)}</h2><audio id="nar" src="audio/${ch.id}.mp3" controls preload="metadata"></audio><div id="ensbox"></div>
 <div class="kara" id="kara">${ch.lines.map((l,i)=>`<p data-li="${i}" class="${aud.mode==='ensayo'?'hid':''}">${esc(l.x)}</p>`).join('')}</div><p class="mute">Voz sintética (ElevenLabs). El texto es el guion revisado.</p></section></div>`}
function bindAudio(){const a=B.$('#nar');if(!a)return;const ch=aud.data[aud.ch],ps=B.$$('#kara p');let cur=-1,stopAt=null;
 a.addEventListener('timeupdate',()=>{const t=a.currentTime;let i=ch.lines.findIndex((l,k)=>t>=l.t&&(k===ch.lines.length-1||t<ch.lines[k+1].t));
  if(aud.mode==='ensayo'&&stopAt!=null&&t>=stopAt){a.pause();stopAt=null;B.$('#ensbox').innerHTML=`<div class="qmsg mid">¿Qué viene ahora? Decilo en voz alta y tocá «Seguir».</div><div class="acts"><button class="btn" id="enscont">Seguir</button></div>`;return}
  if(i!==cur){cur=i;ps.forEach((p,k)=>{p.classList.toggle('on',k===i);if(k<=i)p.classList.remove('hid')});ps[i]?.scrollIntoView({block:'nearest',behavior:B.reduced?'auto':'smooth'});
   if(aud.mode==='ensayo')stopAt=ch.lines[i+1]?ch.lines[i+1].t-.05:null}});
 a.addEventListener('ended',()=>{B.prog('repaso',Math.max(B.prog('repaso'),.2));if(aud.ch<aud.data.length-1){aud.ch++;render(true)}});
 aud.cont=()=>{B.$('#ensbox').innerHTML='';a.play()}}

/* ---------- el día de la cirugía ---------- */
const CHECK=[['Paciente','Hora de la última comida anotada y ayuno confirmado por el veterinario responsable','Peso del día en la báscula','Examen físico completo y clasificación ASA','Consentimiento firmado','Que orine antes (vejiga vacía)'],
 ['Anestesia','Dosis calculadas y revisadas por otra persona','Jeringas rotuladas','Tubos endotraqueales (uno más chico y uno más grande), laringoscopio y lidocaína tópica','Oxígeno, circuito y bolsa revisados','Monitor: oxímetro, capnógrafo, presión, termómetro','Calor activo desde la premedicación','Atropina y adrenalina calculadas y a mano'],
 ['Quirófano','Instrumental estéril completo (incluido el gancho de Snook)','Gasas contadas en voz alta','Suturas según el protocolo','Tinta de tatuaje'],
 ['Después','Plan de analgesia (escala de muecas cada hora)','Jaula de recuperación caliente y tranquila','Hoja de alta para el tutor']];
function dia(){const se=B.ses();check=se.d.chk||{};const w=B.get('diaW',3.2),p=B.proto();const av=[...p.drugs,...(p.emerg||[])].flatMap(d=>B.avisos(d,w));
 const rows=[...p.drugs,...(p.emerg||[])].map(d=>{if(d.id==='ati'){const dex=p.drugs.find(x=>x.id==='dex');const v=dex?B.vol(dex,w)/2:0;return [d,'—',v]}return [d,B.mg(d,w),B.vol(d,w)]});
 const done=CHECK.flatMap(([g,...it])=>it.map(i=>g+'|'+i)).filter(k=>check[k]).length,total=CHECK.reduce((a,c)=>a+c.length-1,0);
 const tube=w<2?'menor de 3,5 mm, a definir según la laringe':'la mayoría de los gatos adultos usa de 3,5 a 5,0 mm; una gata chica puede necesitar menos';
 return `<div class="two"><section class="panel"><h2>Calculadora del día</h2><div class="range"><label for="dw">Peso de tu paciente <b>${B.num(w,2)} kg</b></label><input id="dw" type="number" min="0.5" max="12" step="0.05" value="${w}" inputmode="decimal" class="numin"></div>
 <table class="dtab"><thead><tr><th>Fármaco</th><th>Dosis</th><th>mg</th><th>mL</th></tr></thead><tbody>${rows.map(([d,mg,v])=>`<tr><td><b>${esc(d.n)}</b><small>${esc(d.r)} · ${esc(d.ru)}</small></td><td>${d.id==='ati'?'½ vol. dex':`${B.num(d.d)} ${esc(d.u)}`}<small>${B.num(d.c)} mg/mL</small></td><td>${mg==='—'?'—':B.num(mg,3)}</td><td><b>${B.num(v,3)}</b></td></tr>`).join('')}</tbody></table>
 <ul class="bul" style="margin-top:12px"><li><b>Fluidos</b>: ${B.num(p.fluid,1)} mL/kg/h = <b>${B.num(p.fluid*w,1)} mL/h</b>. Bolo de 5 mL/kg = ${B.num(5*w,1)} mL en 15 minutos.</li><li><b>Tubo endotraqueal</b> (AAFP 2018): ${tube}. Prepará varios: uno más chico y uno más grande.</li></ul>${av.length?`<div class="qmsg mid"><b>Para revisar:</b><ul class="bul">${av.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
 <p class="mute">Las dosis salen del protocolo de Ajustes${p.uni?` (${esc(p.uni)})`:''}. Que la cuenta dé un volumen no significa que el fármaco sea adecuado para esa paciente: eso lo decide el veterinario responsable.</p><details class="wk"><summary>De dónde sale cada dosis</summary><ul class="bul">${[...p.drugs,...(p.emerg||[])].filter(d=>B.RANGO[d.id]).map(d=>`<li><b>${esc(d.n)}</b>: ${B.RANGO[d.id].t}</li>`).join('')}</ul>${B.refs(['AAFP','VASG','WSAVA','ATI'])}</details><div class="acts"><button class="btn ghost" id="dcopy">Copiar la hoja</button><button class="btn ghost" data-go="ajustes">Cambiar el protocolo</button></div></section>
 <section class="panel"><h2>Checklist · ${done} de ${total}</h2><p class="mute">Paciente: <b>${esc(B.PACIENTES.luna.n)}</b>, sesión ${se.id}, del ${B.fecha(se.ini)}. Cada sesión tiene su lista.</p>${CHECK.map(([g,...it])=>`<h3 class="ckh">${esc(g)}</h3>${it.map(i=>{const k=g+'|'+i;return `<label class="ck"><input type="checkbox" data-ck="${esc(k)}" ${check[k]?'checked':''}><span>${esc(i)}</span></label>`}).join('')}`).join('')}<div class="acts"><button class="btn ghost" id="ckclr">Desmarcar todo</button></div></section></div>`}
function sheet(){const w=B.get('diaW',3.2),p=B.proto();const dex=p.drugs.find(x=>x.id==='dex');
 return [`Hoja de dosis · ${B.num(w,2)} kg${p.uni?' · '+p.uni:''}`,...[...p.drugs,...(p.emerg||[])].map(d=>d.id==='ati'?`${d.n}: ${B.num(dex?B.vol(dex,w)/2:0,3)} mL (mitad del volumen de dexmedetomidina) ${d.ru}`:`${d.n}: ${B.num(d.d)} ${d.u} → ${B.num(B.mg(d,w),3)} mg = ${B.num(B.vol(d,w),3)} mL (${B.num(d.c)} mg/mL) ${d.ru}`),`Fluidos: ${B.num(p.fluid*w,1)} mL/h`,'Revisar con el docente antes de administrar.'].join('\n')}

/* ---------- escala de muecas felina ---------- */
const AU=[['ear','Orejas',['Hacia adelante','Un poco separadas','Aplanadas y rotadas hacia afuera']],['eye','Ojos',['Abiertos','Entrecerrados','Cerrados en hendidura']],['muz','Hocico',['Relajado (redondo)','Algo tenso','Tenso (elíptico)']],['whi','Bigotes',['Sueltos y curvos','Algo curvos o rectos','Rectos y hacia adelante']],['head','Cabeza',['Por encima de la línea de los hombros','Alineada con los hombros','Por debajo de los hombros o inclinada']]];
let fg={ear:0,eye:0,muz:0,whi:0,head:0},fp=null;
function face(s){const hy=[-22,0,24][s.head],tilt=s.head===2?10:0,er=[0,14,38][s.ear],eh=[0,6,22][s.ear],ey=[13,7,1.8][s.eye],mrx=[30,26,21][s.muz],mry=[22,22,25][s.muz];
 const wh=(sd)=>[0,1,2].map(i=>{const y0=168+i*7,x0=150+sd*26;return s.whi===0?`<path d="M${x0} ${y0} q${sd*40} ${-6+i*6} ${sd*80} ${12+i*8}"/>`:s.whi===1?`<path d="M${x0} ${y0} q${sd*40} ${-3+i*2} ${sd*82} ${2+i*5}"/>`:`<path d="M${x0} ${y0} L${x0+sd*80} ${y0-14-i*4}"/>`}).join('');
 const ear=sd=>`<g transform="rotate(${sd*er} ${150+sd*58} 92)"><path d="M${150+sd*30} 100 L${150+sd*(70+eh)} ${40+eh*1.4} L${150+sd*86} 112Z" fill="#b8865f" stroke="#5b3f2a" stroke-width="3" stroke-linejoin="round"/><path d="M${150+sd*42} 102 L${150+sd*(68+eh)} ${56+eh*1.3} L${150+sd*76} 108Z" fill="#e9b5a0"/></g>`;
 return `<svg viewBox="0 0 300 280" class="fgs" role="img" aria-label="Cara de gata para la escala de muecas"><rect width="300" height="280" rx="16" fill="#eef3f2"/><path d="M20 236 C90 214 210 214 280 236 L280 280 L20 280Z" fill="#a27552"/><path d="M10 222 H290" stroke="#e0413a" stroke-width="2" stroke-dasharray="6 6"/><text x="16" y="214" class="tlbl">línea de los hombros</text>
 <g transform="translate(0 ${hy}) rotate(${tilt} 150 140)">${ear(-1)}${ear(1)}<ellipse cx="150" cy="140" rx="84" ry="74" fill="#c49167" stroke="#5b3f2a" stroke-width="3"/><path d="M110 92 q40 -14 80 0" stroke="#8a5f3e" stroke-width="5" fill="none" opacity=".5"/>
 ${[-1,1].map(sd=>`<ellipse cx="${150+sd*34}" cy="128" rx="17" ry="${ey}" fill="#d6c34a" stroke="#3a2a1c" stroke-width="2.5"/>${s.eye<2?`<ellipse cx="${150+sd*34}" cy="128" rx="4" ry="${Math.max(1,ey-3)}" fill="#1a1410"/>`:''}`).join('')}
 <ellipse cx="150" cy="172" rx="${mrx}" ry="${mry}" fill="#e3c3a6" stroke="#8a5f3e" stroke-width="2"/><path d="M142 158 h16 l-8 9z" fill="#c46a6a"/><path d="M150 167 v8 m0 0 q-8 7 -14 2 m14 -2 q8 7 14 2" stroke="#5b3f2a" stroke-width="2.4" fill="none"/>
 <g stroke="#4a3322" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".85">${wh(-1)}${wh(1)}</g></g></svg>`}
function fgsTab(){const tot=Object.values(fg).reduce((a,b)=>a+b,0);
 const pr=fp&&fp.i<fp.n?fp:null;
 return `<div class="two"><section class="panel"><h2>Escala de muecas felina</h2><p>La FGS (Evangelista y col., 2019) mira 5 rasgos de la cara, cada uno de 0 a 2. Ayuda a decidir si hay que evaluar más analgesia.</p><p class="mute">Esta cara es un dibujo para aprender los rasgos. No es una fotografía clínica ni alcanza para puntuar a una paciente real: practicá con las fotos de <a href="https://www.felinegrimacescale.com/" target="_blank" rel="noopener">la página oficial de la escala</a>.</p>${pr?face(pr.cur):face(fg)}
 ${pr?'':`<p class="fgsum"><b>${tot} / 10</b> · ${tot/10>0.39?'<span class="badt">más de 0,39: evaluar analgesia</span>':'<span class="okt">por debajo del umbral</span>'}</p>`}</section>
 <section class="panel">${pr?practice():`<div class="choices"><button class="choice" aria-pressed="true"><b>Explorar</b><small>Mové cada rasgo y mirá cómo cambia la cara.</small></button><button class="choice" id="fgsp"><b>Practicar</b><small>Cinco caras: puntuá cada una y comparamos.</small></button></div>
 ${AU.map(([k,n,o])=>`<div class="lbl">${n}</div><div class="seg">${o.map((x,i)=>`<button class="chip" data-au="${k}" data-v="${i}" aria-pressed="${fg[k]===i}">${i} · ${esc(x)}</button>`).join('')}</div>`).join('')}
 ${fp&&fp.i>=fp.n?`<div class="qmsg ok" style="margin-top:14px">Práctica: ${fp.hits} de ${fp.n*5} rasgos iguales a la clave, y ${fp.dec} de ${fp.n} decisiones correctas sobre el umbral.</div>`:''}
 <p class="src">Rasgos según la guía de la AVMA y la escala publicada (Evangelista MC et al., Sci Rep 2019).</p>`}</section></div>`}
function practice(){const p=fp;return `<div class="qstep"><span>Cara ${p.i+1} de ${p.n}</span></div><h2>Puntuá esta cara</h2>${AU.map(([k,n,o])=>`<div class="lbl">${n}</div><div class="seg">${o.map((x,i)=>`<button class="chip" data-pau="${k}" data-v="${i}" aria-pressed="${p.ans[k]===i}" ${p.shown?'disabled':''}>${i} · ${esc(x)}</button>`).join('')}</div>`).join('')}
 ${p.shown?`<div class="qmsg ${p.lastOk?'ok':'mid'}">${AU.map(([k,n,o])=>`${n}: ${p.cur[k]}${p.ans[k]===p.cur[k]?' ✓':` (pusiste ${p.ans[k]})`}`).join(' · ')}. Total ${Object.values(p.cur).reduce((a,b)=>a+b,0)}/10: ${Object.values(p.cur).reduce((a,b)=>a+b,0)/10>.39?'corresponde evaluar analgesia':'por debajo del umbral'}.</div><div class="acts"><button class="btn" id="fgnext">Siguiente</button></div>`:`<div class="acts"><button class="btn" id="fgcheck" ${Object.keys(p.ans).length<5?'disabled':''}>Comparar</button></div>`}`}
const rndFace=()=>{const base=B.pick([0,0,1,1,2]);const o={};AU.forEach(([k])=>o[k]=B.clamp(base+B.pick([-1,0,0,1]),0,2));return o};

/* ---------- pantalla ---------- */
async function render(keep){if(B.current()!=='repaso')return;const m=B.$('#app');
 if(!tab)tab='cards';
 const body=tab==='cards'?cards():tab==='audio'?await audio():tab==='dia'?dia():tab==='errores'?errores():fgsTab();
 if(B.current()!=='repaso')return;
 m.innerHTML=`<h1 class="pagehead">Repasar</h1><p class="sub">Lo que fallaste vuelve en tarjetas, cada vez más espaciadas. También podés escuchar la cirugía o preparar el día.</p>
 ${B.tabs('rptabs',[['cards','Tarjetas'],['errores','Mis errores'],['audio','Ensayo mental'],['dia','El día de la cirugía'],['fgs','Escala de dolor']],tab)}<div style="margin-top:14px">${body}</div>`;
 if(tab==='audio'){bindAudio();if(keep)B.$('#nar')?.play().catch(()=>{})}}
document.addEventListener('click',e=>{if(B.current()!=='repaso')return;const t=e.target.closest('button');if(!t)return;
 if(t.dataset.tab&&t.closest('#rptabs')){tab=t.dataset.tab;render();return}
 if(t.dataset.eok){verOk=t.dataset.eok==='1';render();return}
 if(t.id==='cshow'){deck.show=true;B.$('.fcard').classList.add('flip');t.parentNode.innerHTML=`<button class="btn ghost" data-cr="0">No me la sabía</button><button class="btn" data-cr="1">Me la sabía</button>`;return}if(t.dataset.cr){rate(t.dataset.cr==='1');render();return}
 if(t.dataset.ch){aud.ch=+t.dataset.ch;render();return}if(t.dataset.am){aud.mode=t.dataset.am;render();return}if(t.id==='enscont'){aud.cont&&aud.cont();return}
 if(t.id==='dcopy'){B.copy(sheet());return}if(t.id==='ckclr'){check={};B.sesD('chk',check);render();return}
 if(t.dataset.au){fg[t.dataset.au]=+t.dataset.v;render();return}
 if(t.id==='fgsp'){fp={n:5,i:0,hits:0,dec:0,cur:rndFace(),ans:{},shown:false};render();return}
 if(t.dataset.pau){fp.ans[t.dataset.pau]=+t.dataset.v;render();return}
 if(t.id==='fgcheck'){fp.shown=true;const h=AU.filter(([k])=>fp.ans[k]===fp.cur[k]).length;fp.hits+=h;const sum=o=>Object.values(o).reduce((a,b)=>a+b,0)/10>.39;if(sum(fp.ans)===sum(fp.cur))fp.dec++;fp.lastOk=h===5;render();return}
 if(t.id==='fgnext'){fp.i++;if(fp.i<fp.n){fp.cur=rndFace();fp.ans={};fp.shown=false}else B.prog('repaso',Math.min(1,B.prog('repaso')+.1));render();return}
});
document.addEventListener('change',e=>{if(B.current()!=='repaso')return;const t=e.target;
 if(t.dataset.ck!=null){check[t.dataset.ck]=t.checked;B.sesD('chk',check);const h=B.$$('[data-ck]'),d=h.filter(x=>x.checked).length;const hh=t.closest('.panel').querySelector('h2');hh.textContent=`Checklist · ${d} de ${h.length}`;return}
 if(t.id==='dw'){const v=parseFloat(String(t.value).replace(',','.'));if(v>=0.5&&v<=12){B.set('diaW',v);render()}else{B.toast('Escribí un peso entre 0,5 y 12 kg.');t.value=B.get('diaW',3.2)}}});
B.routes.repaso={title:'Repasar',parent:'inicio',render(){tab=B.takeTab()||tab;render()},leave(){B.$('#nar')?.pause()}};
})();
