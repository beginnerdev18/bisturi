/* Aprender: unidades (entender, practicar, comprobar), primera actividad guiada, glosario y ayuda */
(()=>{
const B=window.B,{esc}=B;
const L=id=>B.CASES.luna.S.find(s=>s.id===id); // preguntas con fuente, reutilizadas del caso de Luna
const v=x=>typeof x==='function'?x({tec:'L'}):x;
const Q=(q,opts,exp,ref)=>({t:'mc',q,opts:opts.map(([x,ok,why])=>({x,ok,why})),exp,ref});

const UNITS=[
{id:'u1',n:'Ubicarte en el abdomen',min:12,why:'Si sabés qué está al lado de qué, encontrás el útero sin lastimar lo demás.',
 obj:['Ubicar ovarios, cuernos, cuerpo uterino y cérvix','Explicar por qué el ovario derecho cuesta más','Reconocer qué estructuras vecinas hay que proteger'],
 pre:'Nada: se empieza de cero.',
 ex:[['El recorrido del útero','Desde cada ovario baja un cuerno uterino largo. Los dos cuernos se unen en el cuerpo uterino, que termina en el cérvix. En cirugía seguís ese camino: un cuerno te lleva a la unión, y de ahí al otro ovario.',()=>B.tract()],
  ['Izquierda y derecha no son iguales','El riñón derecho está más cerca de la cabeza que el izquierdo. Cada ovario queda cerca de su riñón, del lado de la cola, así que el derecho está más profundo y cuesta más sacarlo. Ojo: con la gata boca arriba y la cabeza lejos de vos, su lado izquierdo te queda a la derecha.'],
  ['Lo que hay que proteger','El uréter lleva la orina del riñón a la vejiga y pasa cerca del cuerpo uterino. El bazo, la vejiga y el intestino quedan debajo de la pared que vas a cortar.']],ref:['UMN','FOSSUM'],
 act:[['modelo','dig','Recorré los órganos en 3D y hacé las diez preguntas','Riñones, vejiga, intestinos y grandes vasos, en un modelo realista.',()=>B.prog('atlas')>=.7],['tejidos','kast','Mirá esas partes en una foto real','El ovario y el cuerno, por partes.',()=>B.get('tej:anat',0)>=70],['atlas','ovI','Ubicá los ovarios y el útero','Un esquema los muestra entre los demás órganos.',null]],
 chk:()=>[L('anatomia'),L('contralateral'),
  Q('¿Por qué el ovario derecho suele costar más?',[['Porque el riñón derecho está más cerca de la cabeza y el ovario queda más profundo',1],['Porque es más grande',0,'El tamaño es parecido en los dos lados.'],['Porque está pegado al bazo',0,'El bazo está del lado izquierdo.']],'Cada ovario queda cerca de su riñón. El riñón derecho está más craneal, y su ovario también.',['FOSSUM']),
  Q('¿Qué estructura podés atrapar sin querer al ligar el cuerpo uterino?',[['El uréter',1],['El bazo',0,'Está mucho más craneal, a la izquierda.'],['El ligamento suspensorio',0,'Está junto al ovario, lejos del cuerpo uterino.']],'Los uréteres llegan a la vejiga cerca del cuerpo uterino. Antes de ajustar el nudo, mirá siempre qué quedó adentro.',['FOSSUM'])]},
{id:'u2',n:'Evaluar a la paciente',min:10,why:'Muchos problemas se previenen antes de anestesiar.',
 obj:['Hacer el examen físico previo','Asignar la clase ASA','Razonar el ayuno según la edad y el peso'],pre:'Nada en especial.',
 ex:[['Primero, revisar y pesar','Corazón, pulmones, color de encías, llenado capilar, temperatura y abdomen. El peso exacto es obligatorio: con ese número se calculan todas las dosis.'],
  ['La clase ASA describe la salud','No predice por sí sola las complicaciones. Va de I (sana) a V (muy grave). Una gata joven y sana es ASA I. Una con obesidad es ASA II. La «E» se agrega solo en emergencias.'],
  ['El ayuno justo','No hay un ayuno único. En adultas sanas, AAHA 2020 indica de 4 a 6 horas sin comida. AAFP 2018 acepta 3 a 4 horas con una comida húmeda pequeña. Con menos de 8 semanas o de 2 kg, AAHA pide no pasar de 1 a 2 horas. El agua queda libre hasta la premedicación. Decide el veterinario responsable.']],ref:['ASV','AAHA','AAFP'],
 act:[['e4','','Armá la línea de tiempo del ayuno','Cambiá la edad, el peso y la última comida, y compará las guías.',()=>!!B.etapaDe?.(4)],['repaso','dia','Calculá las dosis según el peso','Cambiá el peso y mirá cómo cambia cada volumen.',()=>B.get('diaW',null)!=null]],
 chk:()=>[L('asa'),L('labs'),L('ayuno'),L('meloxicam')]},
{id:'u3',n:'Anestesia y monitor',min:20,why:'En tus primeras cirugías puede tocarte este puesto.',
 obj:['Leer los números del monitor','Reaccionar antes de que un cambio sea grave','Mantener la temperatura'],pre:'Unidad 2.',
 ex:[['Lo que miden los números','FC es la frecuencia cardiaca. SpO₂ es el oxígeno en la sangre: 95 % o más. EtCO₂ es el dióxido de carbono que sale al respirar: de 35 a 45 mmHg despierta, y de 40 a 50 en plano quirúrgico según AAHA. PAM es la presión arterial media: 60 mmHg o más.'],
  ['El momento más doloroso','Estirar el ligamento suspensorio duele. La frecuencia sube de golpe. Se previene dando analgesia o profundizando un poco antes, no después.'],
  ['El frío avanza en silencio','Una gata pierde calor muy rápido. AAHA llama hipotermia a menos de 36,7 °C, y conviene actuar antes: tarda más en despertar y coagula peor. El calor se da desde la premedicación.']],ref:['AAHA','AAFP','FLUID'],
 act:[['roles','anest','Llevá una anestesia completa','Regulás el gas y los fluidos mientras otra persona opera.',()=>B.get('anesBest',0)>=60]],
 chk:()=>[L('fluidos'),L('via'),L('mascara'),
  Q('De golpe desaparece la curva de CO₂. ¿Qué revisás primero?',[['El tubo: que no esté doblado, desconectado ni fuera de lugar',1],['La temperatura',0,'El frío no borra la curva de golpe.'],['El vaporizador, para subir el isoflurano',0,'Sin ventilación, más anestésico empeora la situación.']],'Una curva plana significa que no llega aire espirado al sensor. Primero se revisa la vía aérea y si la paciente respira; después, todo lo demás.',['AAHA'])]},
{id:'u4',n:'Asepsia y ayudantía',min:12,why:'Una infección o una gasa olvidada se pueden evitar.',
 obj:['Ordenar la preparación de la piel y las manos','Detectar una ruptura de asepsia','Llevar el conteo de gasas'],pre:'Nada en especial.',
 ex:[['Del centro hacia afuera','La piel se frota desde el lugar de la incisión hacia los bordes, sin volver al centro con la misma gasa.'],
  ['Qué parte tuya es estéril','Con la bata y los guantes puestos, solo el frente, entre la cintura y los hombros. Si tocás la mascarilla, cambiás los guantes.'],
  ['Las gasas se cuentan en voz alta','Antes de empezar y antes de cerrar la cavidad, entre dos personas. Si el número no coincide, no se cierra. El conteo ayuda, pero no es infalible: también se revisa la cavidad.']],ref:['ASV','UMN','GASAS'],
 act:[['roles','ayud','Encontrá los errores en el quirófano','Después probá el conteo y el pase de instrumental.',null]],
 chk:()=>[L('contamina'),L('posicion'),
  Q('Falta una gasa en el conteo antes de cerrar. ¿Qué hacés?',[['No se cierra: se busca en la mesa, el piso y el abdomen hasta encontrarla',1],['Se cierra y se anota',0,'Una gasa olvidada causa infección y otra cirugía.'],['Se vuelve a contar al final',0,'Ya estaría cerrada adentro.']],'El conteo existe para frenar el cierre. Si no coincide, nadie cierra.',['GASAS'])]},
{id:'u5',n:'Tus manos: agarres y suturas',min:25,why:'El nudo se aprende con repetición, no mirando.',
 obj:['Tomar bien el bisturí y el portaagujas','Hacer un nudo cuadrado con instrumento','Poner puntos parejos'],pre:'Nada en especial.',
 ex:[['Dos agarres para el bisturí','De lápiz para cortes cortos y precisos. Con la mano por encima del mango para incisiones largas.',()=>B.photo('g_lapiz',1)],
  ['La aguja','Se toma pasando la mitad, hacia el lado del hilo, perpendicular al portaagujas. Entra a 90° en el tejido y sale girando la muñeca.'],
  ['Puntos parejos','En la línea alba, tomá 3 a 5 mm de borde. Ajustá hasta que los bordes se toquen, sin estrangular.']],ref:['UMN','CSU'],
 act:[['tecnica','nudos','Seguí el nudo paso a paso','Con hilo y un portaagujas en la mano, si podés.',null],['tecnica','trainer','Poné puntos en el entrenador','Te mide distancia, simetría y ángulo.',()=>B.get('trBest',0)>=70],['tecnica','casa','Practicá en casa con cronómetro','Un rato corto cada día rinde más que una sola tarde larga.',null]],
 chk:()=>[L('hilo'),L('piel'),L('fuerza')]},
{id:'u6',n:'Entrar y encontrar el útero',min:15,why:'Encontrar el cuerno por una incisión chica es de lo que más cuesta al empezar.',
 obj:['Ubicar la incisión en cada técnica','Entrar sin tocar una víscera','Distinguir cuerno uterino de intestino'],pre:'Unidades 1 y 5.',
 ex:[['Dónde se corta','Línea media: en el tercio medio entre el ombligo y el pubis, 2 a 3 cm; hay guías que la ubican un poco más adelante. Flanco: en el centro del triángulo entre la última costilla, la cresta ilíaca y el trocánter mayor.',()=>B.catVentral('','<line x1="150" y1="338" x2="150" y2="372" stroke="#d0411f" stroke-width="6" stroke-linecap="round"/>')],
  ['Levantar antes de cortar','Se eleva la línea alba con la pinza para separarla de lo que hay debajo. El filo va hacia arriba.'],
  ['¿Cuerno o intestino?','El cuerno es liso, rosado y sigue hasta un ovario. El intestino tiene vasos en abanico en su membrana.']],ref:['USASK','CSU','FLANK'],
 act:[['tejidos','dq','Practicá «¿Qué es esto?»','Tejidos que se confunden en el abdomen.',()=>B.get('tej:dq',0)>=70],['tejidos','hook','Mirá qué trae el gancho en una foto real','',()=>B.get('tej:hook',0)>=100],['modelo','esq','Ubicá las referencias de hueso','Xifoides, pubis, última costilla y cresta ilíaca: con eso decidís dónde cortar.',null]],
 chk:()=>[L('tentar'),L('gancho'),L('rejilla')]},
{id:'u7',n:'Pinzar, ligar y cerrar',min:25,why:'Un pedículo mal ligado puede causar una hemorragia mortal.',
 obj:['Aplicar la técnica de tres pinzas','Comprobar el pedículo antes de soltarlo','Cerrar por capas'],pre:'Unidades 1, 5 y 6.',
 ex:[['Tres pinzas','La 1 va lejos del ovario; la 2, junto a ella; la 3, pegada al ovario. Sacás la 1 y ligás en el surco que dejó. Cortás entre la 2 y la 3.',()=>B.photo('surg2')],
  ['Mirar antes de soltar','Tomá el pedículo con una pinza de disección sin aplastarlo, abrí la hemostática y mirá. Si lo soltás y sangra, se retrae hacia el riñón y cuesta encontrarlo.'],
  ['La capa que sostiene','En línea media, la línea alba es la que evita una hernia. Después van el tejido subcutáneo y la piel.']],ref:['USASK','UMN'],
 act:[['modelo','vasc','Seguí los vasos antes de ligar','Aorta, vena cava y venas renales: de ahí salen los vasos del ovario.',null],['quirofano','','Operá con ayuda en el quirófano','El modo guiado te marca dónde actuar y con qué instrumento.',()=>!!(B.get('qxL',0)||B.get('qxF',0))]],
 chk:()=>[L('suspensorio'),L('soltar'),L('ancho'),L('fuerza')]},
{id:'u8',n:'Despertar, dolor y alta',min:12,why:'La cirugía termina cuando la gata está bien en su casa.',
 obj:['Decidir cuándo sacar el tubo','Medir el dolor con la cara de la gata','Dar indicaciones claras'],pre:'Unidad 3.',
 ex:[['Sacar el tubo a tiempo','Cuando respira bien, la SpO₂ es normal y traga con fuerza. El balón se desinfla justo antes de sacarlo.'],
  ['El dolor se ve en la cara','La escala de muecas mira orejas, ojos, hocico, bigotes y cabeza, de 0 a 2 cada uno. Con más de 0,39 del total (4 o más de 10) sugiere evaluar analgesia. Orienta; no reemplaza el examen.'],
  ['El alta, por escrito','Collar 10 a 14 días, reposo, medicación exacta y señales de alarma: sangrado, encías pálidas, vómitos repetidos o no comer en 24 horas.']],ref:['AAFP','FGS','ASV'],
 act:[['repaso','fgs','Puntuá el dolor en la cara','Cambiá cada rasgo y después practicá.',null]],
 chk:()=>[L('extubar'),L('temp'),L('dolor'),L('comida')]}
];
B.UNITS=UNITS;
B.unit=id=>({best:0,...B.get('units',{})[id]});
// v: cuándo la abrió · l: cuándo terminó de leer · p: cuándo abrió una práctica desde la unidad
const marca=(id,k)=>{const us=B.get('units',{});us[id]={best:0,...us[id],[k]:Date.now()};B.set('units',us)};
/* ver no es practicar y practicar no es comprobar: cada cosa por separado */
B.unitInfo=u=>{const r=B.unit(u.id),x=B.ultimo(u.id),hecha=u.act.some(a=>a[4]&&a[4]());return {...r,ult:x?.p,cuando:x?.d,hecha,
 e:x?(x.p>=75?['Comprobada','ok']:['Volvé a comprobarla','prac']):r.best?['Sin dato reciente','viejo']:hecha||r.p?['Falta comprobarla','viejo']:r.l||r.v?['Solo vista','nada']:['Sin abrir','nada']}};
/* cada unidad y las etapas de Luna donde se usa */
const ETAPAS={u1:[7],u2:[1,2,3,4],u3:[5,8],u4:[6],u5:[7],u6:[7],u7:[7],u8:[9,10,11]};
B.unitDone=id=>B.unit(id).best>=75;

/* ---------- glosario ---------- */
const G=[['ASA\\b','ASA','Escala del estado de salud antes de la anestesia, de I (sana) a V (muy grave). No predice sola las complicaciones.'],['TLLC','TLLC','Tiempo de llenado capilar: cuánto tarda la encía en volver a su color después de apretarla. Normal: menos de 2 segundos.'],
['BUN\\b','BUN','Nitrógeno ureico en sangre: orienta sobre el funcionamiento del riñón.'],['EtCO₂','EtCO₂','Dióxido de carbono al final de cada espiración. Muestra si la paciente ventila bien.'],['SpO₂','SpO₂','Porcentaje de la hemoglobina que lleva oxígeno, medido con una pinza, por ejemplo en la lengua.'],['PAM\\b','PAM','Presión arterial media. En anestesia se busca 60 mmHg o más.'],
['AINE','AINE','Antiinflamatorio no esteroideo, como el meloxicam.'],['DKT\\b','DKT','Mezcla de dexmedetomidina, ketamina y un opioide (acá, butorfanol).'],['premedic','Premedicación','Fármacos que se dan antes de la anestesia para calmar y quitar dolor.'],
['epiplón|omento','Epiplón (omento)','Tela de grasa con forma de red que cubre los intestinos.'],['pedículo','Pedículo ovárico','El «tallo» que lleva los vasos hasta el ovario. Es lo que se pinza y se liga.'],['mesovario','Mesovario','Membrana que sostiene el ovario y lleva sus vasos.'],['suspensorio','Ligamento suspensorio','Banda que ancla el ovario cerca de la última costilla.'],['ligamento ancho','Ligamento ancho','Membrana que sostiene el cuerno uterino desde la pared del abdomen.'],
['línea alba','Línea alba','Unión blanca de los músculos en el centro del abdomen. Tiene pocos vasos.'],['fascia','Fascia','Lámina resistente que envuelve el músculo.'],['liga(r|dura|duras|s|n|mos)?(?![a-záéíóú])|ligo\\b|ligu','Ligar','Atar un vaso con hilo para que no sangre.'],['exterioriz','Exteriorizar','Sacar un órgano por la incisión para trabajar a la vista.'],['friable','Friable','Tejido frágil que se rompe con facilidad.'],['hemosta','Hemostasia','Detener o prevenir un sangrado.'],
['cérvix','Cérvix','Cuello del útero: el tramo firme donde termina el cuerpo uterino.'],['piometra','Piometra','Infección del útero con acumulación de pus.'],['dehiscencia','Dehiscencia','Cuando una herida cerrada se abre.'],['iatrog','Iatrogénico','Daño causado por el propio tratamiento.'],['intub|extub|endotraqueal','Intubar y extubar','Poner y sacar el tubo que lleva oxígeno y anestésico a la tráquea.'],['deglución','Deglución','Reflejo de tragar. Cuando vuelve, la gata empieza a proteger su vía aérea.'],['laringoespasmo','Laringoespasmo','Cierre brusco de la laringe que impide respirar.'],['hipoglucemia','Hipoglucemia','Azúcar baja en la sangre.'],['isoflurano','Isoflurano','Anestésico inhalado que mantiene dormida a la paciente.'],
['craneal','Craneal','Hacia la cabeza.'],['caudal','Caudal','Hacia la cola.'],['ventral','Ventral','Hacia el vientre.'],['dorsal','Dorsal','Hacia la espalda.'],['decúbito','Decúbito','Posición acostada. Dorsal: boca arriba. Lateral: de costado.'],['xifoides','Xifoides','Punta final del esternón.'],['cresta ilíaca','Cresta ilíaca','Borde alto de la cadera.'],['trocánter','Trocánter mayor','Saliente del fémur que se palpa al costado de la cadera.'],['subcutáne','Subcutáneo','Capa de grasa y tejido laxo debajo de la piel.'],['intradérmic','Intradérmico','Punto escondido dentro de la piel: no hay que retirarlo.'],['hipotermia','Hipotermia','Temperatura baja. En anestesia, AAHA usa menos de 36,7 °C.'],['bradicardia','Bradicardia','Frecuencia cardiaca demasiado baja.'],['taquicardia','Taquicardia','Frecuencia cardiaca demasiado alta.']
].map(([r,n,d])=>[new RegExp('(^|[^a-záéíóúñ])('+r+')','i'),n,d]);
B.GLOS=G;
B.terms=txt=>{const f=G.filter(g=>g[0].test(txt));return f.length?`<details class="terms"><summary>¿No conocés alguna palabra? (${f.length})</summary><dl>${f.map(g=>`<dt>${g[1]}</dt><dd>${g[2]}</dd>`).join('')}</dl></details>`:''};

/* ---------- preguntas de comprobación ---------- */
// la primera respuesta es la que cuenta; los errores van a Repasar
function mcq(host,items,src,onEnd){let i=0,ok=0,ord=null,sel=null;
 const draw=()=>{const s=items[i],opts=v(s.opts);ord=ord||B.shuffle(opts).map(x=>x[1]);const good=sel!=null&&opts[sel].ok;
  host.innerHTML=`<div class="qstep"><span>Pregunta ${i+1} de ${items.length}</span><span>${ok} ${ok===1?'acierto':'aciertos'}</span></div><h2>${esc(v(s.q))}</h2>${s.ctx?`<p class="mute">${esc(v(s.ctx))}</p>`:''}${s.img?B.photo(s.img):''}
  <div class="opts">${ord.map((k,n)=>{const o=opts[k],c=sel==null?'':o.ok?'ok':k===sel?'bad':'';return `<button class="opt ${c}" data-k="${k}" ${sel!=null?'disabled':''}><span class="k">${'ABCDE'[n]}</span><span>${esc(v(o.x))}${sel!=null&&k===sel&&o.why?`<span class="why">${esc(o.why)}</span>`:''}</span></button>`}).join('')}</div>
  ${sel!=null?`<div class="fb ${good?'ok':'bad'}" role="status" tabindex="-1"><h3>${good?'¡Correcto!':'Todavía no'}</h3><p>${esc(v(s.exp))}</p>${good?'':'<p class="mute">La guardé en Repasar, con tu respuesta y la correcta.</p>'}${B.refs(s.ref)}</div><div class="acts"><button class="btn" data-n>${i+1<items.length?'Siguiente pregunta':'Terminar'}</button></div>`:B.terms(v(s.q)+' '+opts.map(o=>v(o.x)).join(' '))}`;
  host.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{sel=+b.dataset.k;const id=`u:${src}:${i}`,bien=opts.filter(o=>o.ok).map(o=>v(o.x)).join(' · ');if(opts[sel].ok){ok++;B.acierto(id)}else B.addCard(id,v(s.q),bien+' — '+v(s.exp),src,[v(opts[sel].x),bien,[opts[sel].why,v(s.exp)].filter(Boolean).join(' ')]);draw();const f=host.querySelector('.fb');f.focus({preventScroll:true});f.nextElementSibling.scrollIntoView({block:'nearest'})});
  const n=host.querySelector('[data-n]');if(n)n.onclick=()=>{i++;ord=sel=null;i<items.length?draw():onEnd(Math.round(ok/items.length*100));host.scrollIntoView({block:'start'})}};
 draw()}

B.mcq=mcq;

/* ---------- lista de unidades ---------- */
const CHECK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg>';
const FASES=[['Antes de la cirugía',[1,2,3,4]],['Preparación',[5,6]],['Cirugía',[7,8]],['Después',[9,10,11]]];
let ver='luna';
function aprender(m){const tb=B.takeTab();if(tb)ver=tb;const nx=UNITS.find(u=>!B.unitDone(u.id)),luna=B.get('casesDone',{}).luna,act=B.etapaActual(),P=B.PACIENTES.luna;
 m.innerHTML=`<h1 class="pagehead">Aprender</h1>${B.seg('aprender',[['luna','Con Luna'],['uni','Unidades']],ver)}`+(ver==='luna'?`<button class="pac" data-go="expediente"><img src="${P.foto}" alt=""><span><b>Luna</b><small>${P.edad}, ${P.peso}. Paciente simulada.</small></span><em>Expediente</em></button>
 ${FASES.map(([t,l])=>{const h=l.filter(n=>B.etapaEstado(n)==='hecha').length,ab=l.includes(act)||(!act&&l[0]===1);return `<details class="pleg fase" ${ab?'open':''}><summary><h2>${t}</h2><small>${h} de ${l.length}</small></summary><div class="plc">${l.map(n=>{const e=B.etapaEstado(n);return `<button class="fi${n===act?' act':''}" data-go="e${n}"><i class="n ${e==='hecha'?'h':n===act?'a':''}">${e==='hecha'?'✓':n}</i><span><b>${B.ET[n].n}</b><small>${n===act?'Estás acá. ':''}${B.ET[n].tarea}</small></span></button>`}).join('')}</div></details>`}).join('')}`
 :`<p class="sub">Entender, practicar y comprobar. El orden es una sugerencia: podés entrar a cualquiera.</p><div class="mat">${UNITS.map((u,i)=>{const r=B.unit(u.id),d=B.unitDone(u.id);return `<button class="c${i%5+1}${u===nx?' next':''}" data-go="${u.id}"><i class="ic">${d?CHECK:i+1}</i><b>${u.n}</b><small>${d?`Aprobada, ${r.best} %`:u===nx?`Te toca esta, ${u.min} min`:r.best?`Mejor: ${r.best} %`:`${u.min} min`}</small></button>`}).join('')}<button class="c4" data-go="casos"><i class="ic">${luna!=null?CHECK:'9'}</i><b>El caso completo de Luna</b><small>${luna!=null?`Mejor: ${luna} %`:'Para el cierre. Se puede pausar'}</small></button></div>`)}

/* ---------- una unidad ---------- */
const STEPS=['Entender','Practicar','Comprobar'],pos={};
const unidad=(u,i)=>m=>{let k=+(B.takeTab()||pos[u.id])||0;marca(u.id,'v');
 const go=n=>{k=pos[u.id]=n;draw();scrollTo({top:0})};
 const draw=()=>{
  m.innerHTML=`<header class="lhead"><p class="kick">Unidad ${i+1} de 8, unos ${u.min} minutos</p><h1 class="pagehead">${u.n}</h1><div class="steps" role="group" aria-label="Partes de la unidad">${STEPS.map((s,n)=>`<button data-s="${n}" ${n===k?'aria-current="step"':''}><i>${n+1}</i>${s}</button>`).join('')}</div></header><section id="lbody"></section>`;
  m.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>go(+b.dataset.s));const h=B.$('#lbody');
  if(k===0)h.innerHTML=`<div class="goal"><div><h2>Al terminar vas a poder</h2><ul class="bul">${u.obj.map(o=>`<li>${o}</li>`).join('')}</ul></div><div><h2>Para qué sirve</h2><p>${u.why}</p><h2>Antes conviene saber</h2><p>${u.pre}</p></div></div>
   ${u.ex.map(([t,p,g])=>`<article class="les${g?' vis':''}"><div><h2>${t}</h2><p>${p}</p></div>${g?`<div class="lv">${g()}</div>`:''}</article>`).join('')}${B.terms(u.ex.map(e=>e[1]).join(' '))}${B.refs(u.ref)}<div class="acts"><button class="btn" data-nx>Pasar a practicar</button></div>`;
  if(k===1)h.innerHTML=`<p class="sub">Hacé al menos una actividad. Arriba de cada una te queda el botón para volver acá.</p><div class="acts2">${u.act.map(([g,t,n,d,f])=>{const ok=f&&f();return `<article class="actv"><div><h2>${n}</h2>${d?`<p>${d}</p>`:''}${ok?'<p class="okt">Ya la hiciste.</p>':''}</div><button class="btn ghost" data-open="${g}:${t}" data-from="${u.id}">${ok?'Repetir':'Abrir'}</button></article>`}).join('')}</div><div class="acts"><button class="btn ghost" data-pv>Volver a leer</button><button class="btn" data-nx>Comprobar lo aprendido</button></div><h2 class="sec">Dónde la usás con Luna</h2><ul class="filas">${ETAPAS[u.id].map(n=>`<li><button data-go="e${n}"><span><b>Etapa ${n}: ${B.ET[n].n}</b><small>${B.ET[n].tarea}</small></span>${B.etapaEstado(n)==='hecha'?'<em>Hecha</em>':''}</button></li>`).join('')}</ul>`;
  if(k===2){h.className='panel';mcq(h,u.chk(),`Unidad ${i+1}: ${u.n}`,p=>{B.intento(u.id,`Unidad ${i+1}: ${u.n}`,p);const us=B.get('units',{});us[u.id]={...us[u.id],best:Math.max(p,us[u.id]?.best||0)};B.set('units',us);const pass=p>=75,nx=UNITS[i+1];
    h.innerHTML=`<h2>${pass?'Unidad aprobada':'Falta un poco'}</h2><p class="big">${p} %</p>${pass?`<p>Lo que practicaste:</p><ul class="bul">${u.obj.map(o=>`<li>${o}</li>`).join('')}</ul>`:'<p>Se aprueba con 75 %. Volvé a leer las explicaciones y probá de nuevo sin mirarlas.</p>'}${p<100?'<p class="mute">Lo que fallaste quedó en <a href="#repaso">Repasar</a>, en «Mis errores».</p>':''}
    <div class="acts">${pass?`<button class="btn" data-go="${nx?nx.id:'casos'}">${nx?`Seguir con «${nx.n}»`:'Hacer el caso completo de Luna'}</button>`:'<button class="btn" data-pv0>Volver a leer</button>'}<button class="btn ghost" data-rt>${pass?'Repetir las preguntas':'Probar de nuevo'}</button></div>`;
    if(pass)pos[u.id]=0;
    h.querySelector('[data-pv0]')?.addEventListener('click',()=>go(0));h.querySelector('[data-rt]').onclick=()=>go(2)})}
  h.querySelector('[data-nx]')?.addEventListener('click',()=>{if(k===0)marca(u.id,'l');go(k+1)});h.querySelectorAll('.actv [data-open]').forEach(b=>b.addEventListener('click',()=>marca(u.id,'p')));h.querySelector('[data-pv]')?.addEventListener('click',()=>go(k-1));B.trasUnidad?.(m,u,k,go)};
 draw()};
UNITS.forEach((u,i)=>B.routes[u.id]={title:u.n,parent:'aprender',render:unidad(u,i)});
B.routes.aprender={title:'Aprender',render:aprender};

/* ---------- primera actividad (3 minutos) ---------- */
const Z='<ellipse data-z="ov" tabindex="0" role="button" aria-label="Zona junto al extremo del cuerno" cx="108" cy="158" rx="26" ry="20"/><ellipse data-z="ri" tabindex="0" role="button" aria-label="Zona de arriba, junto a la columna" cx="92" cy="58" rx="36" ry="46"/><ellipse data-z="cu" tabindex="0" role="button" aria-label="Zona del tubo largo" cx="150" cy="244" rx="26" ry="22"/>';
const ZW={ri:'Eso es el riñón: grande y pegado a la espalda. El ovario está cerca, hacia la cola, y es mucho más chico.',cu:'Eso es el cuerno uterino. Seguilo hacia arriba: termina en el ovario.'};
function primera(m){let k=0;const bar=()=>`<div class="fp" role="img" aria-label="Paso ${Math.min(k+1,3)} de 3">${[0,1,2].map(n=>`<i class="${n<=k?'on':''}"></i>`).join('')}</div>`;
 const draw=()=>{scrollTo({top:0});
  if(k===0){m.innerHTML=`${bar()}<div class="first"><div><p class="kick">Paso 1 de 3: mirá</p><h1 class="pagehead">Así es el aparato reproductor de la gata</h1><p>En esta cirugía se sacan los dos ovarios y el útero. Todo empieza por encontrar un <b>ovario</b>: es chico, de color crema, y está cerca del riñón, hacia la cola.</p><p class="mute">Buscalo en el dibujo y seguí con la vista el cuerno que sale de él.</p><div class="acts"><button class="btn" id="fn">Ya lo encontré</button></div></div><div class="hot">${B.tract()}</div></div>`;B.$('#fn').onclick=()=>{k=1;draw()}}
  if(k===1){m.innerHTML=`${bar()}<div class="first"><div><p class="kick">Paso 2 de 3: hacé</p><h1 class="pagehead">Ahora sin nombres: tocá el ovario</h1><p>Elegí una de las tres zonas marcadas.</p><div id="ffb" role="status"></div></div><div class="hot nolbl">${B.tract(Z)}</div></div>`;
   B.$$('[data-z]',m).forEach(z=>{const f=()=>{const ok=z.dataset.z==='ov';B.$$('[data-z]',m).forEach(q=>q.classList.remove('bad'));z.classList.add(ok?'ok':'bad');B.$('#ffb').innerHTML=ok?'<div class="fb ok"><h3>Ese es.</h3><p>Chico, color crema y cerca del riñón. En la cirugía llegás a él siguiendo el cuerno.</p></div><div class="acts"><button class="btn" id="fn2">Último paso</button></div>':`<div class="fb bad"><h3>Todavía no</h3><p>${ZW[z.dataset.z]}</p></div>`;const n=B.$('#fn2');if(n){n.onclick=()=>{k=2;draw()};n.focus({preventScroll:true})}B.$('#ffb').lastElementChild.scrollIntoView({block:'nearest'})};
    z.addEventListener('click',f);z.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}})})}
  if(k===2){m.innerHTML=`${bar()}<p class="kick">Paso 3 de 3: recordá</p><section class="panel" id="fq"></section>`;mcq(B.$('#fq'),[Q('Si en la cirugía queda un pedacito de ovario adentro, ¿qué puede pasar?',[['La gata vuelve a entrar en celo',1],['Nada: el cuerpo lo reabsorbe',0,'El tejido ovárico puede seguir vivo y producir hormonas.'],['Deja de comer',0,'No es un efecto de los restos de ovario.']],'Se llama síndrome de ovario remanente. Por eso, antes de cerrar, siempre se revisa que los dos ovarios hayan salido enteros.',['MERCK','ASV'])],'Primera actividad',()=>{k=3;draw()})}
  if(k===3){B.set('first',1);m.innerHTML=`<section class="done"><p class="kick">Primera actividad terminada</p><h1 class="pagehead">Ya ubicás un ovario y sabés por qué tiene que salir entero</h1><p>Así funciona todo en Bisturí:</p><ol class="how"><li><b>Mirás</b> una explicación corta.</li><li><b>Hacés</b> algo: tocar, cortar, ligar o decidir.</li><li><b>Recordás</b> sin mirar. Lo que falles vuelve en tarjetas.</li></ol><div class="acts"><button class="btn lg" data-go="e1">Conocer a Luna</button><button class="btn ghost" data-go="u1">Leer la unidad 1</button></div><p class="mute">Tu avance se guarda en este navegador. Lo ves en «Mi avance».</p></section>`}};
 draw()}
B.routes.primera={title:'Primera actividad',parent:'inicio',render:primera};

/* ---------- ayuda ---------- */
B.routes.ayuda={title:'Ayuda',parent:'biblioteca',render(m){m.innerHTML=`<h1 class="pagehead">Ayuda</h1><div class="two" style="margin-top:14px"><section class="panel"><h2>Cómo usar Bisturí</h2><dl class="help"><dt>Inicio</dt><dd>Te dice qué sigue.</dd><dt>Aprender</dt><dd>El recorrido de Luna en once etapas y las ocho unidades. Cada lección va de a una tarjeta; con «Ver todo» la leés entera.</dd><dt>La gatita</dt><dd>Tocala y preguntale dónde está algo. No es la paciente: la paciente es Luna.</dd><dt>Practicar</dt><dd>Todas las prácticas: quirófano, suturas, anestesia, ayudantía, modelos en 3D, tejidos y casos.</dd><dt>Mi avance</dt><dd>Cómo estás hoy, tus errores, tus resultados y tus constancias.</dd><dt>Biblioteca</dt><dd>Glosario, escala de dolor, la cirugía narrada, hoja del día y fuentes.</dd><dt>Ajustes</dt><dd>Las dosis de tu facultad, una copia de seguridad de tu avance y cómo instalar la app.</dd></dl><div class="acts"><button class="btn ghost" data-go="primera">Repetir la primera actividad</button></div></section>
 <section class="panel"><h2>Palabras de la cirugía</h2><dl class="help">${G.slice().sort((a,b)=>a[1].localeCompare(b[1],'es')).map(g=>`<dt>${g[1]}</dt><dd>${g[2]}</dd>`).join('')}</dl></section></div>`}};
})();
