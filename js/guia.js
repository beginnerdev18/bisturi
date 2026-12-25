/* Diseño de la app: navegación, lecciones de a una tarjeta, secciones plegadas, la gatita de ayuda y las constancias.
   No cambia contenido: toma las pantallas ya armadas y las muestra de a poco. «Ver todo» las deja enteras. */
(()=>{
const B=window.B,{esc,$,$$}=B;
const I={casa:'<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',libro:'<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2 2-2 5-2 8-2V4c-3 0-6 0-8 2zM12 6v14"/>',mano:'<path d="M20 4 9 15M9 15l-5 5M9 15l3 2 8-13"/>',yo:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',onda:'<path d="M3 12h4l2-6 4 12 2-6h6"/>',aguja:'<path d="M4 20C6 10 12 4 20 4M4 20l5-1M20 4c0 5-3 8-7 9"/>',manos:'<path d="M7 12V6a1.600 1.600 0 0 1 3.200 0v5M10.200 10V4.600a1.600 1.600 0 0 1 3.200 0V11M13.400 6a1.600 1.600 0 0 1 3.200 0v8c0 4-2 6-5 6s-4.500-2-6.500-6l1.900-2"/>',cubo:'<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',foto:'<rect x="4" y="5" width="16" height="14" rx="3"/><circle cx="9" cy="10" r="1.500"/><path d="m5 17 5-4 3 2 3-3 3 3"/>',lista:'<path d="M9 4h6v3H9zM9 5H6v15h12V5h-3M9 12h6M9 16h4"/>',env:'<path d="M5 12h14M13 6l6 6-6 6"/>',cerrar:'<path d="M6 6l12 12M18 6 6 18"/>',atras:'<path d="M14 6l-6 6 6 6"/>',estante:'<path d="M5 4h4v16H5zM9 6h4v14H9zM14 7l4-1 3 13-4 1z"/>',rueda:'<circle cx="12" cy="12" r="3.200"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.100 2.100M16.300 16.300l2.100 2.100M5.600 18.400l2.100-2.100M16.300 7.700l2.100-2.100"/>',tarjeta:'<rect x="4" y="8" width="13" height="11" rx="2.500"/><path d="M8 5h9a3 3 0 0 1 3 3v7"/>',sello:'<circle cx="12" cy="9" r="5.500"/><path d="m8.500 13.500-1.500 7 5-2.500 5 2.500-1.500-7"/>'};
B.ic=k=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
let uid=0;
// la gatita es la ayuda; no tiene nombre ni es la paciente
const GATA=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 230"><defs><clipPath id="mh"><path d="M100 28C137 28 168 50 168 86 168 121 139 140 100 140 61 140 32 121 32 86 32 50 63 28 100 28Z"/></clipPath><clipPath id="mb"><path d="M100 122C131 122 150 150 153 186 155 208 146 219 126 219H74C54 219 45 208 47 186 50 150 69 122 100 122Z"/></clipPath></defs><g class="cola"><path d="M146 204C178 206 187 184 180 164 176 152 180 143 188 140" fill="none" stroke="#2B2433" stroke-width="17" stroke-linecap="round"/><path d="M180 164C176 152 180 143 188 140" fill="none" stroke="#F0893A" stroke-width="17" stroke-linecap="round"/></g><path d="M100 122C131 122 150 150 153 186 155 208 146 219 126 219H74C54 219 45 208 47 186 50 150 69 122 100 122Z" fill="#FFFAF3"/><g clip-path="url(#mb)"><path d="M160 138C136 146 128 166 138 184 146 198 160 196 168 190Z" fill="#F0893A"/><path d="M36 176C54 172 66 184 64 200 62 214 50 222 36 222Z" fill="#2B2433"/></g><path d="M84 219V190M116 219V190" stroke="#E4D6CB" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="84" cy="215" rx="17" ry="9" fill="#FFFAF3"/><ellipse cx="116" cy="215" rx="17" ry="9" fill="#FFFAF3"/><path d="M79 219v-5M88 219v-5M112 219v-5M121 219v-5" stroke="#E4D6CB" stroke-width="2.5" stroke-linecap="round"/><g class="cabeza"><g class="oi"><path d="M38 72C32 44 34 22 41 13 44 9 49 10 53 13 65 22 78 32 86 42Z" fill="#F0893A"/><path d="M47 54C44 40 45 30 48 25 56 30 64 37 69 43Z" fill="#FFB9AE"/></g><g class="od"><path d="M162 72C168 44 166 22 159 13 156 9 151 10 147 13 135 22 122 32 114 42Z" fill="#2B2433"/><path d="M153 54C156 40 155 30 152 25 144 30 136 37 131 43Z" fill="#FFB9AE"/></g><path d="M100 28C137 28 168 50 168 86 168 121 139 140 100 140 61 140 32 121 32 86 32 50 63 28 100 28Z" fill="#FFFAF3"/><g clip-path="url(#mh)"><path d="M26 20H92C97 40 92 58 88 70 82 92 66 106 48 106 36 106 26 100 20 92Z" fill="#F0893A"/><path d="M174 20H112C106 36 108 54 113 68 120 92 134 104 152 104 164 104 172 98 180 90Z" fill="#2B2433"/></g><path d="M52 47c5 4 9 5 15 5M60 37c4 5 8 7 14 8" stroke="#C9661F" stroke-width="4" stroke-linecap="round" fill="none"/><g class="ojos"><circle cx="70" cy="84" r="19" fill="#FFFAF3"/><circle cx="130" cy="84" r="19" fill="#FFFAF3"/><g class="iris"><circle cx="71" cy="85" r="14.5" fill="#7CC29A"/><circle cx="129" cy="85" r="14.5" fill="#7CC29A"/><ellipse cx="72" cy="85" rx="8.5" ry="11" fill="#2B2433"/><ellipse cx="128" cy="85" rx="8.5" ry="11" fill="#2B2433"/><circle cx="76" cy="79" r="4" fill="#fff"/><circle cx="132" cy="79" r="4" fill="#fff"/></g></g><path d="M93 104C93 101 107 101 107 104 107 108 102 111 100 111 98 111 93 108 93 104Z" fill="#FF7F86"/><path d="M100 111V116M100 116C98 122 90 123 86 118M100 116C102 122 110 123 114 118" fill="none" stroke="#2B2433" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 110 22 106M47 117 25 121M154 110 178 106M153 117 175 121" stroke="#CDBFC9" stroke-width="2.4" stroke-linecap="round"/></g><path d="M66 134C86 145 114 145 134 134 138 138 138 144 133 147 113 157 87 157 67 147 62 144 62 138 66 134Z" fill="#6B3FE0"/><circle cx="100" cy="156" r="8" fill="#FFC64A"/></svg>`;
B.gatita=cab=>{const k='g'+uid++;return GATA.replace('viewBox="0 0 200 230"',`class="gatita${cab?' cab':''}" aria-hidden="true" viewBox="${cab?'14 2 172 141':'0 0 200 230'}"`).replace(/id="m([hb])"/g,`id="${k}$1"`).replace(/#m([hb])\)/g,`#${k}$1)`)};
B.nombre=()=>String(B.get('nombre','')||'').trim();

/* ---------- navegación ---------- */
const ayudaOn=()=>B.get('gatita','normal');
B.navega=()=>{const g=ayudaOn();$('#nav').innerHTML=[['inicio','casa','Inicio'],['aprender','libro','Aprender'],0,['practicar','mano','Practicar'],['progreso','yo','Mi avance']].map(x=>x?`<button data-go="${x[0]}">${B.ic(x[1])}<span>${x[2]}</span></button>`:g==='apagada'?`<button data-go="biblioteca">${B.ic('estante')}<span>Biblioteca</span></button>`:`<button id="ayu" class="${g}" data-ayuda aria-label="Ayuda: preguntale a la gatita">${B.gatita(1)}<span>Ayuda</span></button>`).join('');$('.util').innerHTML=`<button data-go="biblioteca" aria-label="Biblioteca">${B.ic('estante')}<span>Biblioteca</span></button><button data-go="ajustes" aria-label="Ajustes">${B.ic('rueda')}<span>Ajustes</span></button>`;$$('header [data-go]').forEach(b=>b.dataset.go===B.current?.()&&b.setAttribute('aria-current','page'))};

/* ---------- plegar: los títulos quedan a la vista y el contenido se abre al tocarlo ---------- */
// se aplica a pantallas largas de consulta; abre = qué secciones arrancan abiertas
const ABI={};
B.plegar=(m,sel='h2',abre=[])=>{let n=0;const r=B.current();$$(sel,m).filter(h=>!h.closest('details,.exp,.ahora')).forEach(h=>{const d=document.createElement('details');d.className='pleg';const k=r+h.textContent;d.open=ABI[k]??abre.includes(n);n++;d.addEventListener('toggle',()=>ABI[k]=d.open);const s=document.createElement('summary');h.before(d);let x=h.nextSibling;s.append(h);d.append(s);const c=document.createElement('div');c.className='plc';d.append(c);while(x&&!(x.nodeType===1&&(x.matches(sel)||x.matches('details.pleg')||x.querySelector(sel)))){const y=x.nextSibling;c.append(x);x=y}});
 $$('section',m).filter(s=>s.children.length&&[...s.children].every(c=>c.matches('details.pleg'))).forEach(s=>s.classList.add('plgs'))};

/* ---------- una tarjeta por vez ---------- */
let G=null;const POS={};
const junto=()=>!!B.get('junto',0);
// agrupa los hijos de una etapa: cada título o sección abre una tarjeta
const grupos=h=>{const o=[];[...h.children].forEach(c=>{const corta=c.matches('h2,section,article.tarea');if(!o.length||corta&&!(o.length===1&&!o[0].some(x=>x.matches('h2,section'))))o.push([]);o[o.length-1].push(c)});return o};
// actividades muy largas: desde este punto siguen en otra tarjeta
const CORTE={e4:'#aysal',e10:'#hojav',e11:'#casa11 .two>div:last-child'};
const partir=(l,r)=>CORTE[r]?l.flatMap(g=>{const k=g.map(e=>e.matches(CORTE[r])?e:e.querySelector(CORTE[r])).find(Boolean);if(!k)return [g];const pre=[],pos=[k];let e=k;for(;;){for(let s=e.previousElementSibling;s;s=s.previousElementSibling)pre.push(s);for(let s=e.nextElementSibling;s;s=s.nextElementSibling)pos.push(s);if(g.includes(e))break;e=e.parentElement}
 const a=[...g],b=[...g];a.sin=pos;b.sin=pre.filter(x=>x.closest('#etc'));return [a,b]}):l;
function guiar(m,k,cartas,o={}){suelta();document.body.classList.add('leccion');
 const bar=document.createElement('div');bar.className='gbar';m.prepend(bar);const pie=document.createElement('div');pie.className='gpie';m.append(pie);$('#etq')?.after(...$$(':scope>.src',m));
 G={m,k,cartas,bar,pie,o,i:POS[k]||0,uno:{},ob:null};
 if(o.vivo){G.ob=new MutationObserver(()=>pinta());G.ob.observe(o.vivo,{childList:true,subtree:true})}
 bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.gt!=null){B.set('junto',junto()?0:1);pinta();return}if(b.dataset.ga!=null){if(G.i>0&&!junto())mueve(-1);else o.sale?o.sale():B.go(o.volver)}};
 pie.onclick=e=>{const b=e.target.closest('button');if(b?.dataset.gs==null)return;const u=pend();if(u){G.uno[u.q]++;pinta();u.ul.scrollIntoView({block:'nearest'});u.ul.children[G.uno[u.q]].querySelector('button')?.focus({preventScroll:true})}else mueve(1)};
 pinta()}
function mueve(d){G.i=POS[G.k]=G.i+d;pinta();scrollTo({top:0});const h=G.cartas()[G.i]?.map(e=>e.matches('h1,h2,h3')?e:e.querySelector('h1,h2,h3')).find(Boolean);if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
// la lista de a uno que está a la vista y todavía tiene ítems: el botón de abajo la recorre antes de cambiar de tarjeta
function pend(){if(!G.o.vivo||junto())return;const ul=$$('ul.lista.uno',G.o.vivo).find(u=>!u.closest('.gno')&&G.uno[u.dataset.q]<u.children.length-1);return ul&&{ul,q:+ul.dataset.q}}
function pinta(){if(!G||!G.m.isConnected)return;const {m,o}=G,T=junto();G.ob?.disconnect();if(o.vivo)deAuno(o.vivo,T);const L=G.cartas(),n=L.length;G.i=Math.max(0,Math.min(G.i,n-1));
 const ve=new Set(L[G.i]),no=new Set(L[G.i].sin);new Set(L.flatMap(c=>[...c,...(c.sin||[])])).forEach(e=>e.classList.toggle('gno',!T&&(no.has(e)||!ve.has(e)&&L.some(c=>c.includes(e)))));document.body.classList.toggle('gsig',!T&&G.i>0);
 const p=o.parte?(o.parte[0]+(T?0:(G.i+1)/n))/o.parte[1]:(G.i+1)/n;
 G.bar.innerHTML=`<button class="qic" data-ga aria-label="${G.i>0&&!T?'Tarjeta anterior':'Salir de la lección'}">${B.ic(G.i>0&&!T?'atras':'cerrar')}</button><div class="glin" role="progressbar" aria-label="${o.que||'Lección'}" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${G.i+1}"><i style="width:${Math.max(6,p*100)}%"></i></div>${n>1?`<button class="gt" data-gt>${T?'De a una':'Ver todo'}</button>`:''}${ayudaOn()==='apagada'?'':`<button class="gg" data-ayuda aria-label="Ayuda">${B.gatita(1)}</button>`}`;
 const u=pend(),ult=T||G.i>=n-1&&!u;G.pie.innerHTML=ult?'':`<button class="btn lg" data-gs>${u?'Siguiente':'Continuar'}</button>`;G.pie.hidden=ult;m.classList.toggle('conpie',!ult);
 G.ob?.observe(o.vivo,{childList:true,subtree:true})}
// listas largas para decidir ítem por ítem: se ve uno, con su respuesta, y se avanza
function deAuno(h,T){$$('ul.lista',h).forEach((ul,q)=>{const li=[...ul.children].filter(x=>x.matches('li'));ul.nextElementSibling?.matches('.unav')&&ul.nextElementSibling.remove();
  if(li.length<4||!(G.uno[q]!=null||li.some(x=>x.querySelector('.seg'))))return;const hecho=x=>!x.querySelector('.seg')||!!x.querySelector('[aria-pressed=true]');
  if(G.uno[q]==null){const a=li.findIndex(x=>!hecho(x));G.uno[q]=a<0?0:a}const c=Math.min(G.uno[q],li.length-1);ul.dataset.q=q;li.forEach((x,i)=>x.classList.toggle('gno',!T&&i!==c));ul.classList.toggle('uno',!T);if(T)return;
  const nv=document.createElement('div');nv.className='unav';nv.innerHTML=`<button class="qic" data-u="-1" aria-label="Anterior" ${c?'':'disabled'}>${B.ic('atras')}</button><div class="upts" aria-hidden="true">${li.map((x,i)=>`<i class="${i===c?'a':hecho(x)?'h':''}"></i>`).join('')}</div><span class="unum">${c+1} de ${li.length}</span>`;
  nv.onclick=e=>{e.stopPropagation();const b=e.target.closest('[data-u]');if(b){G.uno[q]=c+ +b.dataset.u;pinta()}};ul.after(nv)})}
function suelta(){G?.ob?.disconnect();G=null;document.body.classList.remove('leccion','gsig')}
B.antes=suelta;

/* ---------- qué pantalla se arma de qué manera ---------- */
const PLIEGA={ayuda:[],fuentes:[],guias:null,ajustes:[0],expediente:[],modelos:null};
B.despues=r=>{const m=$('#app');if(!G)m.classList.remove('conpie');
 if(/^e\d+$/.test(r)){const c=$('#etc'),q=$('#etq'),nav=$('.etnav',m);guiar(m,r,()=>{const g=partir(grupos(c),r);return [Object.assign([$('.ethead',m),$('.sub',m),$('.etbar',m),...(g[0]||[])],{sin:g[0]?.sin}),...g.slice(1),[q,...$$(':scope>.src',m),nav]].map(l=>Object.assign(l.filter(Boolean),{sin:l.sin}))},{vivo:c,volver:'aprender',que:'Avance de la etapa'});return}
 if(r==='ajustes')ajustes(m);
 if(PLIEGA[r])B.plegar(m,'h2',PLIEGA[r])};
// las unidades se redibujan solas al cambiar de parte: avisan acá
B.trasUnidad=(m,u,k,go)=>{const h=$('#lbody'),cab=$('.lhead',m),K=u.id+':'+k,o={parte:[k,3],volver:'aprender',sale:()=>k?go(k-1):B.go('aprender'),que:'Avance de la unidad'};
 guiar(m,K,()=>{if(k)return [[cab,h]];const x=[...h.children],les=x.filter(e=>e.matches('.les')),fin=x.filter(e=>!e.matches('.goal,.les')),L=[[cab,...x.filter(e=>e.matches('.goal'))],...les.map(e=>[e])];L[L.length-1].push(...fin);return L},o);if(!k&&!junto()){const nx=$('[data-nx]',h);nx?.addEventListener('click',()=>{POS[K]=0})}};

/* ---------- la gatita: responde sobre la app, con enlaces. Todo sale de acá, sin internet ---------- */
const plano=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const R=[
 [/(mi|una) (gata|gato|perr\w+|mascota) (esta|tiene|sangra|no|se)|urgenc|se muere|convuls|envenen|paciente real/,'Si es un animal de verdad, no lo resuelvas con la app: llamá ya a un veterinario. Bisturí es solo para estudiar.'],
 [/reinici|empezar de nuevo la ciru|volver a empezar la ciru|repetir la ciru/,'En el quirófano, tocá la flecha circular de arriba a la derecha. En los tres puntos también podés volver al inicio de la parte en la que estás, o guardar y salir.','quirofano','Ir al quirófano'],
 [/(solo|una) (parte|paso)|desde la mitad|practicar.*(ligadura|cierre|incision)|empezar desde/,'En el quirófano elegí «Empezar desde» y la parte que quieras: abrir, un ovario, el útero o el cierre. Al terminar, también podés repetir solo los pasos que fallaste.','quirofano','Elegir una parte'],
 [/constancia|certificad|diploma|titulo/,'Hay cuatro constancias: por las once etapas de Luna, las ocho unidades, una cirugía simulada de 85 puntos o más, y el curso completo. Salen con tu nombre. No son un título ni autorizan a operar.','progreso:const','Ver mis constancias'],
 [/mi nombre|cambiar.*nombre|como me llam/,'Tu nombre se escribe en Constancias o en Ajustes. Queda solo en este teléfono.','progreso:const','Escribir mi nombre'],
 [/sutur|nudo|punto|aguja|agarre/,'En «Agarres, nudos y suturas» tenés los patrones y un entrenador que mide distancia y simetría de tus puntos.','tecnica','Practicar suturas'],
 [/3d|atlas|modelo/,'Los modelos en 3D del abdomen de la gata están en Practicar. Necesitan internet; el esquema de ovarios y útero anda sin conexión.','modelos','Abrir los modelos'],
 [/dosis|calculador|\bmg|\bml|farmac|medicament/,'Yo no doy dosis. La calculadora usa el protocolo que cargaste en Ajustes y muestra la cuenta paso a paso; la dosis la indica siempre el veterinario responsable.','repaso:dia','Abrir hoja del día y dosis'],
 [/anestesi|monitor|frecuencia|saturac/,'En Anestesia tenés un monitor en vivo con ocho situaciones y una cirugía completa.','roles:anest','Practicar anestesia'],
 [/aseps|gasa|instrumental|ayudant|esteril(?!iz)/,'En Ayudantía practicás asepsia, conteo de gasas y pase de instrumental.','roles:ayud','Abrir ayudantía'],
 [/error|fall|equivoq/,'Lo que fallaste queda en Mi avance, pestaña «Errores», con la explicación y la respuesta correcta.','progreso:err','Ver mis errores'],
 [/tarjeta|repas/,'Las tarjetas traen de vuelta tus errores y lo esencial, justo antes de que se te olviden.','repaso:cards','Repasar tarjetas'],
 [/ayuno|cuando comio|sin comer/,'El ayuno se trabaja en la etapa 4, con una línea de tiempo que compara lo que dice cada guía.','e4','Abrir la etapa 4'],
 [/alta|casa|cuidados|herida/,'El alta es la etapa 10 y los cuidados en casa, la 11. Ahí está cómo leer la herida y cuándo llamar.','e11','Abrir cuidados en casa'],
 [/internet|conexion|offline|datos moviles/,'Abrila una vez con internet y después funciona sin conexión, salvo los modelos 3D de Sketchfab, los videos y la narración.','ajustes','Ver qué funciona'],
 [/instal|pantalla principal|icono/,'En Android: menú de tres puntos de Chrome, «Instalar» o «Agregar a la pantalla principal». En iPhone: Compartir, «Agregar a inicio».','ajustes','Ver cómo se instala'],
 [/copia|respald|cambi.*telefono|perder.*avance|borrar/,'Tu avance vive en este navegador. En Ajustes, «Copia de seguridad» te da un texto para guardarlo y restaurarlo en otro teléfono.','ajustes','Ir a Ajustes'],
 [/puntaje|puntos|evaluacion|aprob|75|nota|porcentaje/,'Las unidades se aprueban con 75 %. En la cirugía arrancás con 100: cada error resta según su gravedad y cada ayuda resta 2. Un puntaje alto mide lo que hiciste en la app, no que estés lista para operar.','progreso','Ver mi avance'],
 [/fuente|guia|valid|confia|de donde sale|bibliograf/,'Cada tema cita su fuente. En «Evidencia y validación» está qué dice cada guía, dónde no coinciden y qué falta validar por un veterinario.','guias','Ver la evidencia'],
 [/sonido|silenc|ruido/,'En el quirófano, tocá los tres puntos: ahí se prende o se apaga el sonido.','quirofano','Ir al quirófano'],
 [/todo junto|una tarjeta|de a una|leer todo/,'En cualquier lección, «Ver todo» muestra la página entera. Con «De a una» volvés a las tarjetas.'],
 [/caso clinico|caso de luna|\bcaso\b/,'El caso de Luna junta todo, de la consulta al alta. Se puede pausar.','casos','Abrir el caso'],
 [/quirofano|operar|cirugia|gancho|ligar/,'La cirugía completa está en Practicar, «Quirófano». Podés hacerla guiada o realista, entera o desde una parte.','quirofano','Ir al quirófano'],
 [/luna|expediente/,'Luna es la paciente: una gata de siete meses que acompañás desde la consulta hasta su casa. Su historia está en el expediente.','expediente','Ver el expediente'],
 [/quien sos|tu nombre|gatita|sos la/,'Soy la gatita de ayuda. Sé dónde está cada cosa de la app. La paciente es Luna, no yo.'],
 [/hola|buenas|gracias/,'¡Acá estoy! Preguntame dónde está algo o qué te conviene hacer ahora.']];
const SUG={quirofano:['¿Cómo reinicio la cirugía?','¿Puedo practicar solo una parte?'],lec:['¿Puedo ver todo junto?','¿De dónde sale esta información?'],progreso:['¿Cómo consigo una constancia?','¿Cómo se calcula el puntaje?'],practicar:['¿Dónde practico suturas?','¿Dónde veo los órganos en 3D?'],x:['¿Qué hago ahora?','¿Dónde practico suturas?','¿Funciona sin internet?']};
let charla=[];
function responde(q){const t=plano(q);if(/que (hago|sigue|toca|me conviene)|como sigo|continu|seguir|empiezo|por donde/.test(t)){const n=B.next();return {t:`Te toca: ${n.t}. ${n.s}`,a:n.a,b:n.b}}
 const def=/que (es|son|significa|quiere decir)|significa|defin/.test(t),g=B.GLOS.find(x=>x[0].test(q)||plano(q).includes(plano(x[1])));if(g&&(def||t.split(' ').length<3))return {t:`${g[1]}: ${g[2]}`,a:'data-go="ayuda"',b:'Ver todas las palabras'};
 const r=R.find(x=>x[0].test(t));if(r)return {t:r[1],a:r[2]&&`data-open="${r[2]}"`,b:r[3]};
 if(g)return {t:`${g[1]}: ${g[2]}`,a:'data-go="ayuda"',b:'Ver todas las palabras'};
 const w=t.split(/[^a-z0-9]+/).filter(x=>x.length>4),L=[...B.UNITS.map((u,i)=>[u.n+' '+u.obj.join(' ')+' '+u.ex.map(e=>e[0]).join(' '),u.id,`Unidad ${i+1}: ${u.n}`]),...Object.entries(B.ET).map(([n,e])=>[e.n+' '+e.tarea+' '+e.why,'e'+n,`Etapa ${n}: ${e.n}`])].map(x=>[w.filter(y=>plano(x[0]).includes(y)).length,...x]).sort((a,b)=>b[0]-a[0])[0];
 if(L?.[0]>0)return {t:`Eso se ve en «${L[3]}».`,a:`data-go="${L[2]}"`,b:'Abrir'};
 return {t:'Eso no lo sé, y prefiero no inventar. Probá con otra palabra, o buscalo en la Biblioteca.',a:'data-go="biblioteca"',b:'Abrir la Biblioteca'}}
B.responde=responde;
const chat=()=>{const h=$('#gch');if(!h)return;h.innerHTML=charla.map(c=>`<p class="gl${c.y?' y':''}">${esc(c.t)}</p>${c.a?`<button class="btn sol" ${c.a}>${esc(c.b)}</button>`:''}`).join('');h.scrollTop=h.scrollHeight};
let antes=null;
B.ayudar=()=>{if($('#ghoja'))return;antes=document.activeElement;const r=B.current(),s=SUG[r]||(/^[ue]\d/.test(r)?SUG.lec:SUG.x);if(!charla.length)charla=[{t:`${B.nombre()?B.nombre().split(' ')[0]+', p':'P'}reguntame dónde está algo o cómo funciona la app.`}];
 const d=document.createElement('div');d.id='ghoja';d.innerHTML=`<section role="dialog" aria-modal="true" aria-label="Ayuda"><header>${B.gatita(1)}<div><b>Ayuda</b><small>Sé dónde está cada cosa</small></div><button class="qic" data-gx aria-label="Cerrar">${B.ic('cerrar')}</button></header><div id="gch" aria-live="polite"></div><div class="gsug scroll">${s.map(q=>`<button class="chip" data-gq="${esc(q)}">${esc(q)}</button>`).join('')}</div><form id="gf"><input id="gq" maxlength="160" aria-label="Tu pregunta" placeholder="Escribí tu pregunta" autocomplete="off" enterkeyhint="send"><button class="btn" aria-label="Enviar">${B.ic('env')}</button></form></section>`;document.body.append(d);chat();$('[data-gx]',d).focus();
 d.addEventListener('keydown',e=>{if(e.key==='Escape')cierra();if(e.key==='Tab'){const f=$$('button,input',d),n=f.indexOf(document.activeElement)+(e.shiftKey?-1:1);if(n<0||n>=f.length){e.preventDefault();f[(n+f.length)%f.length].focus()}}})};
const cierra=()=>{$('#ghoja')?.remove();antes?.isConnected&&antes.focus({preventScroll:true})};
const pregunta=q=>{if(!q.trim())return;charla=[...charla,{y:1,t:q},responde(q)].slice(-20);chat()};
document.addEventListener('submit',e=>{if(e.target.id!=='gf')return;e.preventDefault();pregunta($('#gq').value);$('#gq').value=''});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(e.target.id==='ghoja'||b?.dataset.gx!=null)return cierra();if(b?.dataset.ayuda!=null)return B.ayudar();if(b?.dataset.gq)return pregunta(b.dataset.gq);if(b?.closest('#ghoja')&&(b.dataset.go||b.dataset.open))cierra()});

/* ---------- constancias: solo por terminar algo grande, y dicen qué no son ---------- */
const NO='No es un título ni autoriza a operar. Contenido pendiente de validación veterinaria.';
const et=()=>Object.keys(B.ET).filter(n=>B.etapaEstado(+n)==='hecha').length,un=()=>B.UNITS.filter(u=>B.unitDone(u.id)).length,qx=()=>Math.max(B.get('qxL',0),B.get('qxF',0));
const CON=B.CONST=[['recorrido','Recorrido completo de una paciente','Acompañó a Luna, paciente simulada, por las once etapas: de la consulta a los cuidados en casa.',()=>[et(),Object.keys(B.ET).length],'etapas de Luna','data-go="aprender"'],
 ['unidades','Fundamentos de la esterilización felina','Aprobó las ocho unidades de estudio, con 75 % o más en cada una.',()=>[un(),8],'unidades aprobadas','data-open="aprender:uni"'],
 ['cirugia','Cirugía simulada completa','Completó la ovariohisterectomía simulada de principio a fin, con 85 puntos o más y sin errores críticos.',()=>[Math.min(qx(),85),85],'puntos en una cirugía entera','data-go="quirofano"'],
 ['curso','Curso completo de Bisturí','Terminó el recorrido, las unidades, la cirugía simulada y el caso clínico de Luna.',()=>[(et()>=Object.keys(B.ET).length)+(un()>=8)+(qx()>=85)+((B.get('casesDone',{}).luna||0)>=75),4],'partes del curso','data-go="aprender"']];
// la fecha es la del día en que se cumplió, y no se pierde si después abre una sesión nueva
B.constancias=()=>{const g=B.get('constancias',{})||{};let n=0;CON.forEach(c=>{const [a,b]=c[3]();if(a>=b&&!g[c[0]]){g[c[0]]=Date.now();n=1}});if(n)B.set('constancias',g);return g};
B.constHTML=()=>{const g=B.constancias(),nom=B.nombre();return `<label class="campo">Tu nombre, como querés que salga<input id="cnom" maxlength="60" autocomplete="name" value="${esc(nom)}" placeholder="Nombre y apellido"></label><p class="mute">Queda solo en este teléfono.</p><ul class="cons">${CON.map(([k,t,d,f,q,a])=>{const [x,y]=f(),ok=g[k];return `<li class="${ok?'ok':''}"><span class="csel">${B.ic('sello')}</span><div><b>${t}</b><small>${ok?`Lograda el ${B.fecha(ok)}`:`${x} de ${y} ${q}`}</small>${ok?'':`<div class="ba"><i style="width:${x/y*100}%"></i></div>`}</div>${ok?`<button class="btn sm" data-cver="${k}">Ver</button>`:`<button class="btn ghost sm" ${a}>Seguir</button>`}</li>`}).join('')}</ul><p class="mute">${NO}</p>`};
async function dibuja(k){const c=CON.find(x=>x[0]===k),nom=B.nombre()||'Tu nombre',W=1600,H=1130,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');try{await Promise.all([document.fonts.load('600 40px Poppins'),document.fonts.load('400 40px Inter')])}catch(e){}
 const cir=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()};g.fillStyle='#fff';g.fillRect(0,0,W,H);g.save();g.beginPath();g.rect(0,0,W,300);g.clip();g.fillStyle='#6b3fe0';g.fillRect(0,0,W,300);cir(90,20,190,'#ff7f86');cir(1530,250,210,'#ffc64a');cir(1290,30,70,'#a5dcc8');cir(330,280,46,'#c9b8ff');g.restore();
 const im=new Image();await new Promise(r=>{im.onload=im.onerror=r;im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(GATA.replace('<svg ','<svg width="400" height="460" '))});if(im.width)g.drawImage(im,W/2-140,70,280,322);
 g.textAlign='center';const tx=(t,y,f,col,mx=1300)=>{g.font=f;g.fillStyle=col;let s=+f.match(/(\d+)px/)[1];while(g.measureText(t).width>mx&&s>20){s-=2;g.font=f.replace(/\d+px/,s+'px')}g.fillText(t,W/2,y)};
 const parr=(t,y,f,col,mx,lh)=>{g.font=f;g.fillStyle=col;let l='';for(const p of t.split(' ')){if(g.measureText(l+p).width>mx){g.fillText(l.trim(),W/2,y);y+=lh;l=''}l+=p+' '}g.fillText(l.trim(),W/2,y);return y};
 tx('Constancia de práctica',478,'600 40px Poppins','#6b3fe0');tx(nom,590,'600 88px Poppins','#241c45');g.fillStyle='#ffc64a';g.fillRect(W/2-90,626,180,8);tx(c[1],712,'600 48px Poppins','#241c45');parr(c[2],776,'400 32px Inter','#625a85',1120,46);
 const d=B.get('constancias',{})[k];tx(new Date(d||Date.now()).toLocaleDateString('es',{day:'numeric',month:'long',year:'numeric'}),912,'600 30px Inter','#241c45');g.fillStyle='#e7e1fa';g.fillRect(180,962,W-360,2);tx('Bisturí, aplicación de estudio',1010,'600 28px Inter','#6b3fe0');tx(NO,1056,'400 26px Inter','#625a85');return cv}
B.dibujaConst=dibuja;
async function verConst(k){if(!B.nombre()){B.toast('Primero escribí tu nombre.');$('#cnom')?.focus();return}const cv=await dibuja(k),c=CON.find(x=>x[0]===k);cv.className='ccv';cv.setAttribute('role','img');cv.setAttribute('aria-label',`Constancia de práctica de ${B.nombre()}: ${c[1]}. ${NO}`);
 const blob=await new Promise(r=>cv.toBlob(r,'image/png')),f=new File([blob],`constancia-bisturi-${k}.png`,{type:'image/png'}),sh=!!navigator.canShare?.({files:[f]});
 const p=B.dialog('<h2>Tu constancia</h2><div id="ccaja"></div>',[['Cerrar',null],['Imprimir','imp'],...(sh?[['Compartir','sh']]:[]),['Guardar imagen','png']]);$('#ccaja').append(cv);const r=await p;
 if(r==='png'){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);B.toast('Imagen guardada en tus descargas.')}
 if(r==='sh')try{await navigator.share({files:[f],title:'Constancia de práctica'})}catch(e){}
 if(r==='imp'){const h=document.documentElement;cv.id='pcon';document.body.append(cv);h.classList.add('impc');print();h.classList.remove('impc');cv.remove()}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-cver]');if(b)verConst(b.dataset.cver)});
document.addEventListener('input',e=>{if(/^(cnom|anom)$/.test(e.target.id))B.set('nombre',e.target.value.replace(/[<>]/g,'').slice(0,60))});

/* ---------- lo propio del diseño, dentro de Ajustes ---------- */
function ajustes(m){if($('#anom'))return;const g=ayudaOn(),s=document.createElement('section');s.className='panel';s.innerHTML=`<h2>Tu app</h2><label class="campo">Tu nombre<input id="anom" maxlength="60" autocomplete="name" value="${esc(B.nombre())}" placeholder="Nombre y apellido"></label><div class="lbl">La gatita de ayuda</div><div class="choices tresc">${[['normal','Normal','Se mueve y está siempre a mano'],['discreta','Discreta','Quieta y más chica'],['apagada','Apagada','La ayuda queda en Biblioteca']].map(([k,t,d])=>`<button class="choice" data-gat="${k}" aria-pressed="${g===k}"><b>${t}</b><small>${d}</small></button>`).join('')}</div><label class="qsw"><input type="checkbox" id="ajun" ${junto()?'':'checked'}> Lecciones de a una tarjeta</label><label class="qsw"><input type="checkbox" id="ason" ${B.get('qson',1)?'checked':''}> Sonido del quirófano</label>`;$('.sub',m)?.after(s)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-gat]');if(!b)return;B.set('gatita',b.dataset.gat);$$('[data-gat]').forEach(x=>x.setAttribute('aria-pressed',x===b));B.navega()});
document.addEventListener('change',e=>{if(e.target.id==='ajun')B.set('junto',e.target.checked?0:1);if(e.target.id==='ason')B.set('qson',e.target.checked?1:0)});
})();
