/* Técnica: agarres, nudo de instrumento animado, patrones de sutura, entrenador de puntos y práctica en casa */
(()=>{
const B=window.B,{esc}=B;
Object.assign(B.PHOTOS,{
 g_lapiz:{src:'img/grip_lapiz.jpg',cap:'Agarre de lápiz del bisturí. Foto: Rickyblax, CC BY-SA 4.0, Wikimedia Commons.'},
 g_palma:{src:'img/grip_palma.jpg',cap:'Agarre a mano llena (de arco de violín) del bisturí. Foto: Rickyblax, CC BY-SA 4.0, Wikimedia Commons.'},
 g_porta:{src:'img/grip_porta.jpg',cap:'Agarre del porta agujas con pulgar y anular en los anillos. Foto: Slashatdot, CC BY-SA 3.0, Wikimedia Commons.'},
 porta:{src:'img/porta.jpg',cap:'Porta agujas. Foto: Saltanat, dominio público, Wikimedia Commons.'},
 nudo_a:{src:'img/nudo_a.jpg',cap:'Nudo de instrumento: lazada alrededor del porta. Foto: Werneuchen, dominio público, Wikimedia Commons.'},
 nudo_b:{src:'img/nudo_b.jpg',cap:'Nudo de instrumento: tomar el cabo corto y tensar. Foto: Werneuchen, dominio público, Wikimedia Commons.'},
 cicatriz:{src:'img/cicatriz.jpg',cap:'Cicatriz de esterilización en una gata, días después. Foto: Bill Rhodes, CC BY 2.0, Wikimedia Commons.'},
 tatuaje:{src:'img/tatuaje.jpg',cap:'Tatuaje que indica que la gata ya está esterilizada. Foto: Rocky Mountain Feline Rescue, CC BY 2.0, Wikimedia Commons.'}
});
let tab='agarres',tie=0,tieT=0,pat='si',tr=null,timer=null;

/* ---------- agarres ---------- */
const GQ=[['Incisión de piel larga y recta','palma','La mano llena da un corte largo y parejo; para cortes cortos y precisos, el de lápiz.'],
 ['Incisión punzante en la línea alba','lapiz','El agarre de lápiz da control fino en la punta, con el filo hacia arriba.'],
 ['Tomar la aguja para pasar un punto','porta','Pulgar y anular en los anillos, índice apoyado en el cuerpo del porta para guiar.'],
 ['Disecar el subcutáneo con la Metzenbaum','porta','Las tijeras se toman igual que el porta: pulgar y anular en los anillos, índice estabilizando.']];
function agarres(){return `<div class="two"><section class="panel"><h2>Bisturí</h2><div class="gal2">${B.photo('g_lapiz',1)}${B.photo('g_palma',1)}</div>
 <ul class="bul"><li><b>De lápiz</b>: incisiones cortas y precisas, la incisión punzante.</li><li><b>A mano llena</b>: incisiones largas de piel, movimiento desde el hombro.</li><li>Cortá con el vientre de la hoja, no con la punta; una sola pasada firme.</li></ul></section>
 <section class="panel"><h2>Porta agujas y tijeras</h2><div class="gal2">${B.photo('g_porta',1)}${B.photo('porta',1)}</div>
 <ul class="bul"><li>Pulgar y anular en los anillos; índice extendido sobre el cuerpo.</li><li>Tomá la aguja en la unión del tercio medio y el tercio posterior, perpendicular al porta.</li><li>Pasá la aguja siguiendo su curva con un giro de muñeca, no empujando.</li></ul></section></div>
 <section class="panel" style="margin-top:16px"><h2>¿Qué agarre usás?</h2><div id="gq"></div></section>`}
function gq(i=0,ok=0){const e=B.$('#gq');if(!e)return;if(i>=GQ.length){e.innerHTML=`<p><b>${ok} de ${GQ.length}.</b> ${ok===GQ.length?'Perfecto.':'Volvé a mirar las fotos y repetí.'}</p><button class="btn ghost" id="gqr">Repetir</button>`;return}
 const [q,a,w]=GQ[i];e.innerHTML=`<p class="mute">${i+1} de ${GQ.length}</p><p><b>${esc(q)}</b></p><div class="opts">${[['lapiz','Bisturí de lápiz'],['palma','Bisturí a mano llena'],['porta','Anillos: pulgar y anular']].map(([k,n])=>`<button class="opt" data-gq="${k}" data-i="${i}" data-ok="${ok}"><span>${n}</span></button>`).join('')}</div><div id="gqm"></div>`}

/* ---------- nudo de instrumento ---------- */
const TIE=[
 {t:'Pasá el punto',x:'Con el porta pasá la aguja por los dos bordes. Dejá un cabo corto de 2 a 3 cm del otro lado.',w:0,k:0},
 {t:'Porta entre los cabos',x:'El cabo largo (con la aguja) en tu mano no dominante. Apoyá el porta paralelo a la herida, entre los dos cabos.',w:0,k:0,p:1},
 {t:'Dos vueltas: nudo de cirujano',x:'Enrollá el cabo largo dos veces alrededor del porta, alejándolo de vos. La doble vuelta frena el nudo para que no se afloje.',w:2,d:1,k:0,p:1},
 {t:'Tomá el cabo corto',x:'Abrí el porta y tomá la punta del cabo corto.',w:2,d:1,k:0,p:1,g:1},
 {t:'Tensá cruzando las manos',x:'Llevá el cabo corto a través de las vueltas. Las manos se cruzan y tiran paralelas a la herida: el nudo queda plano.',w:0,k:1,a:1},
 {t:'Segunda lazada al revés',x:'Una sola vuelta, en el sentido contrario a la primera (hacia vos). Así el nudo queda cuadrado y no se desliza.',w:1,d:-1,k:1,p:1},
 {t:'Tomá y tensá de vuelta',x:'Tomá el cabo corto y tensá con las manos de vuelta a su lado. Ya tenés un nudo cuadrado.',w:0,k:2,a:-1},
 {t:'Lazadas de seguridad y corte',x:'Una o dos lazadas más, siempre alternando. En las ligaduras del pedículo con monofilamento se suelen hacer 4 o más. Cortá dejando cabos de unos 3 mm.',w:0,k:4,c:1}];
function tieSvg(s){
 const cx=300,cy=210,knot=n=>Array.from({length:n},(_,i)=>`<path d="M${cx-10} ${cy-6-i*9} q10 -8 20 0 q-10 8 -20 0z" fill="#7442b8" stroke="#4a237f" stroke-width="1.5"/>`).join('');
 const long=s.c?`M${cx} ${cy} l-14 -10`:`M${cx} ${cy} C${cx-60} ${cy-20} ${cx-150} ${cy-110} ${cx-215} ${cy-120}`;
 const shortEnd=s.c?[cx+14,cy-10]:s.a===1?[cx-190,cy-50]:s.a===-1?[cx+190,cy-50]:s.g?[cx+120,cy-40]:[cx+120,cy-40];
 const portaTip=s.g?shortEnd:[cx+10,cy-70];
 let h=`<rect width="600" height="300" rx="16" fill="#f7d6c8"/><path d="M60 ${cy} H540" stroke="#b5645a" stroke-width="5" stroke-linecap="round"/><path d="M60 ${cy+2} H540" stroke="#8e1b17" stroke-width="1.5"/>`;
 h+=`<path d="M${cx} ${cy+14} q0 -14 0 -14" stroke="#7442b8" stroke-width="3"/>${knot(s.k)}`;
 h+=`<path d="${long}" stroke="#7442b8" stroke-width="3.5" fill="none"/>`;
 if(!s.c)h+=`<path d="M${cx-215} ${cy-120} c-14 -2 -26 8 -30 22" stroke="#9aa7ab" stroke-width="3" fill="none"/><circle cx="${cx-228}" cy="${cy-128}" r="16" fill="#f2c4ae" stroke="#c48a74"/><text x="${cx-228}" y="${cy-152}" class="tlbl" text-anchor="middle">mano no dominante</text>`;
 h+=`<path d="M${cx} ${cy} Q${(cx+shortEnd[0])/2} ${cy-6} ${shortEnd[0]} ${shortEnd[1]}" stroke="#a77be0" stroke-width="3.5" fill="none"/><text x="${shortEnd[0]+(s.a===1?-10:10)}" y="${shortEnd[1]+22}" class="tlbl" text-anchor="${s.a===1?'end':'start'}">cabo corto</text>`;
 if(s.p||s.g){const [tx,ty]=portaTip,ang=Math.atan2(ty-(cy+80),tx-(cx+150))*180/Math.PI;
  h+=`<g transform="translate(${tx} ${ty}) rotate(${ang+180})"><path d="M0 -3 L120 -12 M0 3 L120 12" stroke="#8d989c" stroke-width="6" stroke-linecap="round"/><circle cx="135" cy="-16" r="13" fill="none" stroke="#8d989c" stroke-width="5"/><circle cx="135" cy="16" r="13" fill="none" stroke="#8d989c" stroke-width="5"/>${s.g?'<path d="M-4 -6 L8 0 L-4 6" fill="#8d989c"/>':''}</g><text x="${cx+170}" y="${cy+70}" class="tlbl">porta</text>`;
  for(let i=0;i<s.w;i++){const ox=portaTip[0]+18+i*12,oy=portaTip[1]+6+i*4;h+=`<ellipse cx="${ox}" cy="${oy}" rx="9" ry="20" fill="none" stroke="#7442b8" stroke-width="3.5" transform="rotate(${s.d*20} ${ox} ${oy})"/>`}
  if(s.w)h+=`<path d="M${portaTip[0]+60} ${portaTip[1]-30} a26 26 0 1 ${s.d>0?1:0} 0 50" stroke="#ff5b3a" stroke-width="2.5" fill="none" marker-end="url(#ta)"/><text x="${portaTip[0]+92}" y="${portaTip[1]}" class="tlbl" fill="#c43">${s.d>0?'alejándose de vos':'hacia vos'}</text>`}
 if(s.a)h+=`<path d="M${cx-30} ${cy-60} h${-s.a*90}" stroke="#ff5b3a" stroke-width="3" marker-end="url(#ta)"/><path d="M${cx+30} ${cy-80} h${s.a*90}" stroke="#ff5b3a" stroke-width="3" marker-end="url(#ta)"/><text x="${cx}" y="${cy-96}" class="tlbl" text-anchor="middle">manos cruzadas, paralelas a la herida</text>`;
 if(s.c)h+=`<path d="M${cx+30} ${cy-40} l40 -40 M${cx+30} ${cy-80} l40 40" stroke="#5c6b70" stroke-width="3"/><text x="${cx+80}" y="${cy-56}" class="tlbl">cabos de 3 mm</text>`;
 return `<svg viewBox="0 0 600 300" class="tiesvg" role="img" aria-label="${esc(s.t)}"><defs><marker id="ta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#ff5b3a"/></marker></defs>${h}</svg>`;
}
function nudos(){const s=TIE[tie];return `<div class="two"><section class="panel"><h2>Nudo de instrumento</h2><div class="tie">${tieSvg(s)}</div>
 <div class="qstep"><span>Paso ${tie+1} de ${TIE.length}</span></div><h3>${esc(s.t)}</h3><p>${esc(s.x)}</p>
 <div class="acts"><button class="btn ghost" id="tprev" ${tie?'':'disabled'}>Anterior</button><button class="btn" id="tnext">${tie<TIE.length-1?'Siguiente':'Desde el principio'}</button><button class="btn ghost" id="tplay">${tieT?'Pausar':'Reproducir solo'}</button></div></section>
 <section class="panel"><h2>Lo que no puede fallar</h2><ul class="bul"><li><b>Cuadrado, no «de abuelita»</b>: cada lazada en sentido contrario a la anterior. Dos lazadas en el mismo sentido forman un nudo que se desliza.</li><li><b>Plano</b>: las manos tiran paralelas a la herida, en direcciones opuestas. Si tirás hacia arriba, el nudo se para y se afloja.</li><li><b>Tensión justa</b>: aproximar, no estrangular. En la piel, si el borde se pone blanco está demasiado apretado.</li><li><b>Ligaduras del pedículo</b>: la primera lazada no debe aflojarse mientras hacés la segunda. Preguntá a tu docente qué ligadura usa tu facultad (circunferencial, transfixiante o nudo de Miller).</li></ul>
 <div class="gal2">${B.photo('nudo_a',1)}${B.photo('nudo_b',1)}</div></section></div>`}

/* ---------- patrones de sutura ---------- */
const PAT={
 si:['Simple interrumpido','Cada punto se anuda por separado. Si uno falla, el resto aguanta.','Línea alba (absorbible), piel (no absorbible, se retira a los 10–14 días).'],
 sc:['Continuo simple','Un solo hilo en espiral, anudado en los extremos. Rápido y con tensión pareja.','Subcutáneo; también línea alba en muchos protocolos. Si se rompe el hilo se abre todo.'],
 id:['Intradérmico','Pasadas horizontales dentro de la dermis, alternando bordes. No se ve desde afuera y no hay que retirar puntos.','Piel en gatas: no queda nada que puedan arrancar. Nudos enterrados.'],
 x:['En X (cruzado)','Dos pasadas que se cruzan por encima: más resistencia a la tensión.','Piel con algo de tensión.'],
 fo:['Ford (festón)','Continuo donde cada pasada atraviesa el lazo anterior: queda una cadena en un borde.','Piel, rápido. Difícil de retirar de a partes.']};
function patSvg(k){
 const y=150,W=[90,510],seg=[];let d=0;const S=(dd,dash,extra='')=>seg.push(`<path d="${dd}" class="sseg${dash?' und':''}" style="animation-delay:${(d+=.18).toFixed(2)}s"${extra}/>`);
 const xs=[130,195,260,325,390,455];
 if(k==='si')xs.forEach(x=>{S(`M${x} ${y-28} V${y+28}`,1);S(`M${x} ${y-28} V${y+28}`);S(`M${x-7} ${y-34} l14 6 M${x-7} ${y-28} l14 -6`)});
 if(k==='x')xs.slice(0,5).map(x=>x+10).forEach(x=>{S(`M${x-18} ${y-28} L${x+18} ${y+28}`);S(`M${x-18} ${y+28} L${x+18} ${y-28}`);S(`M${x-18} ${y-28} V${y+28} M${x+18} ${y-28} V${y+28}`,1)});
 if(k==='sc'){S(`M${xs[0]-30} ${y-28} V${y+28}`,1);S(`M${xs[0]-37} ${y-34} l14 6 M${xs[0]-37} ${y-28} l14 -6`);xs.forEach((x,i)=>{S(`M${x-30} ${y+28} L${x} ${y-28}`);S(`M${x} ${y-28} V${y+28}`,1)});S(`M${xs[5]-7} ${y+34} l14 -6`)}
 if(k==='fo'){xs.forEach(x=>{S(`M${x} ${y-28} V${y+28}`,1);S(`M${x} ${y+28} C${x+14} ${y+44} ${x+40} ${y+40} ${x+62} ${y+28}`);S(`M${x} ${y-28} L${x+62} ${y+28}`)})}
 if(k==='id'){let s=0;xs.forEach((x,i)=>{const yy=i%2?y+16:y-16;S(`M${x-22} ${yy} H${x+22}`,1);if(i<5)S(`M${x+22} ${yy} L${x+43} ${i%2?y-16:y+16}`,1)})}
 return `<svg viewBox="0 0 600 300" class="patsvg" role="img" aria-label="Patrón ${esc(PAT[k][0])}"><rect width="600" height="300" rx="16" fill="#f7d6c8"/><path d="M${W[0]} ${y} H${W[1]}" stroke="#b5645a" stroke-width="6" stroke-linecap="round"/><path d="M${W[0]} ${y} H${W[1]}" stroke="#7a1d18" stroke-width="1.5"/>${seg.join('')}
 <g class="tlbl"><path d="M96 262 h30" stroke="#7442b8" stroke-width="4"/><text x="134" y="267" class="tlbl">por encima de la piel</text><path d="M330 262 h30" stroke="#7442b8" stroke-width="3" stroke-dasharray="6 5" opacity=".6"/><text x="368" y="267" class="tlbl">por debajo (no se ve)</text></g></svg>`}
function suturas(){return `${B.tabs('pats',Object.entries(PAT).map(([k,v])=>[k,v[0]]),pat)}<div class="two" style="margin-top:12px"><section class="panel"><div class="patwrap">${patSvg(pat)}</div><div class="acts"><button class="btn ghost" id="preplay">Ver de nuevo</button></div></section>
 <section class="panel"><h2>${esc(PAT[pat][0])}</h2><p>${esc(PAT[pat][1])}</p><div class="qmsg ok"><b>En la esterilización:</b> ${esc(PAT[pat][2])}</div>
 <h3 style="margin-top:14px">El cierre típico de la línea media</h3><ol class="bul"><li><b>Línea alba</b>: la capa de fuerza. Tomá la fascia externa del recto, 3–5 mm del borde y 3–5 mm entre puntos.</li><li><b>Subcutáneo</b>: continuo simple, cierra el espacio muerto.</li><li><b>Piel</b>: intradérmico o puntos simples.</li></ol><p class="mute">Calibre y material los define tu protocolo (Ajustes).</p></section></div>`}

/* ---------- entrenador de puntos ---------- */
// shortcut: 60 px = 1 cm fijo en el lienzo; con zoom del navegador la escala visual cambia pero las métricas no
const PX=60,MODES={piel:{n:'Piel · simple interrumpido',bite:[3,5],gap:[5,8]},alba:{n:'Línea alba',bite:[3,5],gap:[3,5]}};
function trainer(){tr=tr||{mode:'piel',st:[],half:null,done:false};const md=MODES[tr.mode];
 return `<div class="two"><section class="panel"><h2>Entrenador de puntos</h2><p>La herida mide 5 cm. Para cada punto tocá primero la entrada (arriba de la herida) y después la salida (abajo). Buscá: ${md.bite[0]}–${md.bite[1]} mm del borde, entrada y salida enfrentadas, y ${md.gap[0]}–${md.gap[1]} mm entre puntos.</p>
 <div class="choices">${Object.entries(MODES).map(([k,v])=>`<button class="choice" data-trm="${k}" aria-pressed="${tr.mode===k}"><b>${v.n}</b><small>Borde ${v.bite[0]}–${v.bite[1]} mm · separación ${v.gap[0]}–${v.gap[1]} mm</small></button>`).join('')}</div>
 <svg id="trs" viewBox="0 0 440 240" class="trsvg" role="img" aria-label="Herida de 5 cm para practicar puntos"><rect width="440" height="240" rx="14" fill="#f3c9b7"/>${Array.from({length:8},(_,i)=>`<path d="M${70+i*PX} 200 v10" stroke="#a46d5e"/><text x="${70+i*PX}" y="226" class="tlbl" text-anchor="middle">${i}</text>`).slice(0,6).join('')}<text x="420" y="226" class="tlbl" text-anchor="end">cm</text><path d="M70 120 H370" stroke="#8e1b17" stroke-width="3" stroke-linecap="round"/><g id="trst"></g></svg>
 <div class="acts"><button class="btn" id="trok">Terminé</button><button class="btn ghost" id="trundo">Quitar el último</button><button class="btn ghost" id="trclr">Empezar de nuevo</button></div></section>
 <section class="panel" id="trres"><h2>Cómo te fue</h2><p class="mute">Poné tus puntos y tocá «Terminé».</p></section></div>`}
function trDraw(){const g=B.$('#trst');if(!g)return;g.innerHTML=tr.st.map(s=>`<path d="M${s[0][0]} ${s[0][1]} L${s[1][0]} ${s[1][1]}" stroke="#7442b8" stroke-width="3" stroke-linecap="round"/><circle cx="${s[0][0]}" cy="${s[0][1]}" r="3" fill="#4a237f"/><circle cx="${s[1][0]}" cy="${s[1][1]}" r="3" fill="#4a237f"/>`).join('')+(tr.half?`<circle cx="${tr.half[0]}" cy="${tr.half[1]}" r="5" fill="#ff5b3a"/>`:'')}
function trScore(){const md=MODES[tr.mode],st=[...tr.st].sort((a,b)=>a[0][0]-b[0][0]);if(st.length<2)return B.$('#trres').innerHTML='<h2>Cómo te fue</h2><p>Poné al menos dos puntos.</p>';
 const mm=v=>v/PX*10,bites=st.flatMap(s=>[mm(120-s[0][1]),mm(s[1][1]-120)]),asym=st.map(s=>Math.abs(mm(120-s[0][1])-mm(s[1][1]-120))),skew=st.map(s=>Math.abs(mm(s[0][0]-s[1][0]))),xs=st.map(s=>(s[0][0]+s[1][0])/2),gaps=xs.slice(1).map((x,i)=>mm(x-xs[i])),ends=[mm(xs[0]-70),mm(370-xs[xs.length-1])];
 const pct=(arr,ok)=>Math.round(arr.filter(ok).length/arr.length*100);
 const r=[['Distancia al borde',pct(bites,b=>b>=md.bite[0]-.5&&b<=md.bite[1]+.5),`promedio ${B.num(bites.reduce((a,b)=>a+b)/bites.length,1)} mm`],
  ['Entrada y salida simétricas',pct(asym,a=>a<=1),'diferencia de menos de 1 mm'],
  ['Perpendiculares a la herida',pct(skew,s=>s<=1),'sin torcerse más de 1 mm'],
  ['Separación pareja',pct(gaps,g=>g>=md.gap[0]-.5&&g<=md.gap[1]+.5),`entre ${B.num(Math.min(...gaps),1)} y ${B.num(Math.max(...gaps),1)} mm`],
  ['Extremos cerrados',pct(ends,e=>e<=md.gap[1]),'primer y último punto cerca de las puntas']];
 const tot=Math.round(r.reduce((a,x)=>a+x[1],0)/r.length);B.set('trBest',Math.max(B.get('trBest',0),tot));B.prog('tecnica',Math.max(B.prog('tecnica'),tot>=80?.5:.25));
 const tip=r.filter(x=>x[1]<80).map(x=>x[0]);
 B.$('#trres').innerHTML=`<h2>${tot} %</h2><div class="pbars">${r.map(([n,v,d])=>`<div class="r"><span>${n}</span><div class="t"><i style="width:${v}%"></i></div><b>${v}</b></div><p class="mute" style="margin:-6px 0 4px">${d}</p>`).join('')}</div>${tip.length?`<div class="qmsg mid">Para mejorar: ${esc(tip.join(', ').toLowerCase())}.</div>`:'<div class="qmsg ok">¡Puntos parejos! Probá ahora el otro modo.</div>'}<p class="mute">Mejor puntaje: ${B.get('trBest',0)} %</p>`}

/* ---------- práctica en casa ---------- */
const DRILLS=[
 {id:'d1',n:'10 puntos simples en 5 minutos',m:'Porta, pinza, sutura vencida 3-0 y una esponja o tela tensada sobre espuma.',x:'Dibujá una línea de 5 cm. Poné 10 puntos simples con nudo de instrumento. Medí el tiempo y mirá que queden parejos.'},
 {id:'d2',n:'20 nudos cuadrados',m:'Un hilo atado entre dos patas de una silla.',x:'Hacé 20 nudos de instrumento cuadrados. Cada uno: doble vuelta, luego una vuelta al revés, luego otra.'},
 {id:'d3',n:'Ligadura que no se afloja',m:'Una manguera fina o un tubo de látex.',x:'Ligá el tubo con 4 lazadas. Si la primera se afloja mientras hacés la segunda, repetí. Al final tirá: no debe deslizarse.'},
 {id:'d4',n:'Cierre en tres capas',m:'Una pieza de pollo con piel (lavá todo y desinfectá la superficie después).',x:'Incisión de 3 cm. Cerrá el músculo con puntos simples, el subcutáneo con continuo y la piel con intradérmico.'},
 {id:'d5',n:'Mano no dominante',m:'El mismo hilo entre dos sillas.',x:'10 nudos con la mano no dominante. En el quirófano vas a necesitar las dos.'}];
const OSATS=['Respeto del tejido','Tiempo y movimientos','Manejo del instrumental','Fluidez de la técnica','Calidad del resultado'];
function casa(){const h=B.get('drills',[]);return `<p class="sub" style="margin-top:0">Cinco ejercicios con materiales baratos. Cronometrate, calificate con la escala OSATS (la que usan muchas facultades para evaluar destreza quirúrgica) y mirá cómo mejorás.</p>
 <div class="drills">${DRILLS.map(d=>{const mine=h.filter(x=>x.id===d.id),best=mine.length?Math.min(...mine.map(x=>x.s)):null;return `<section class="panel drill"><h3>${esc(d.n)}</h3><p><b>Materiales:</b> ${esc(d.m)}</p><p>${esc(d.x)}</p>${spark(mine)}<p class="mute">${mine.length?`${mine.length} vez/veces · mejor tiempo ${fmt(best)}`:'Todavía sin registrar'}</p><div class="acts"><button class="btn" data-drill="${d.id}">Empezar</button></div></section>`}).join('')}</div>`}
const fmt=s=>`${Math.floor(s/60)}:${String(Math.round(s%60)).padStart(2,'0')}`;
const spark=arr=>{if(arr.length<2)return'';const v=arr.slice(-12).map(x=>x.s),mx=Math.max(...v),mn=Math.min(...v),W=220,H=40;return `<svg viewBox="0 0 ${W} ${H}" class="spark" role="img" aria-label="Tus tiempos"><polyline fill="none" stroke="var(--drape)" stroke-width="2.5" points="${v.map((y,i)=>`${i*(W-8)/(v.length-1)+4},${4+(H-8)*(mx===mn?.5:(y-mn)/(mx-mn))}`).join(' ')}"/></svg>`};
async function runDrill(id){const d=DRILLS.find(x=>x.id===id),t0=Date.now();
 const tick=()=>{const e=B.$('#dclock');if(e)e.textContent=fmt((Date.now()-t0)/1000)};timer=setInterval(tick,500);
 const ok=await B.dialog(`<h2>${esc(d.n)}</h2><p>${esc(d.x)}</p><p class="dclock" id="dclock" aria-live="off">0:00</p>`,[['Cancelar',null],['Terminé',1]]);
 clearInterval(timer);if(!ok)return;const s=(Date.now()-t0)/1000;
 const pr=B.dialog(`<h2>Calificate (1 a 5)</h2><p class="mute">Tiempo: ${fmt(s)}. Sé honesta: sirve para ver tu progreso.</p>${OSATS.map((o,i)=>`<div class="range"><label for="os${i}">${o}<b id="ov${i}">3</b></label><input id="os${i}" type="range" min="1" max="5" value="3" data-os="${i}"></div>`).join('')}`,[['Sin calificar','skip'],['Guardar','save']]);
 // el diálogo se borra al cerrarse: guardamos los valores mientras se mueven
 const vals=OSATS.map(()=>3);B.$$('[data-os]').forEach(i=>i.addEventListener('input',()=>{vals[+i.dataset.os]=+i.value;B.$('#ov'+i.dataset.os).textContent=i.value}));
 const sc=await pr;const scores=sc==='save'?vals:null;
 const h=B.get('drills',[]);h.push({id,s:Math.round(s),o:scores,d:Date.now()});B.set('drills',h.slice(-200));
 B.prog('tecnica',Math.min(1,B.prog('tecnica')+.1));B.toast('Guardado.');render()}

/* ---------- pantalla ---------- */
function render(){const m=B.$('#app');if(B.current()!=='tecnica')return;
 m.innerHTML=`<h1 class="pagehead">Agarres, nudos y suturas</h1><p class="sub">Lo que tus manos tienen que saber antes del quirófano: cómo tomar el instrumental, el nudo de instrumento, los patrones de sutura y ejercicios para practicar en casa.</p>
 ${B.tabs('ttabs',[['agarres','Agarres'],['nudos','Nudos'],['suturas','Suturas'],['trainer','Entrenador de puntos'],['casa','Práctica en casa']],tab)}<div id="tbody" style="margin-top:14px">${({agarres,nudos,suturas,trainer,casa})[tab]()}</div>`;
 if(tab==='agarres')gq();if(tab==='trainer')trDraw();}
document.addEventListener('click',e=>{if(B.current()!=='tecnica')return;const t=e.target.closest('button');if(!t)return;
 if(t.dataset.tab&&t.closest('#ttabs')){tab=t.dataset.tab;clearInterval(tieT);tieT=0;render();return}
 if(t.dataset.tab&&t.closest('#pats')){pat=t.dataset.tab;render();return}
 if(t.dataset.gq){const i=+t.dataset.i,ok=+t.dataset.ok,[q,a,w]=GQ[i],good=t.dataset.gq===a;B.$$('[data-gq]').forEach(b=>{b.disabled=true;if(b.dataset.gq===a)b.classList.add('ok');else if(b===t)b.classList.add('bad')});
  B.$('#gqm').innerHTML=`<div class="qmsg ${good?'ok':'bad'}">${esc(w)}</div><button class="btn" id="gqn" data-i="${i+1}" data-ok="${ok+(good?1:0)}">Siguiente</button>`;return}
 if(t.id==='gqn'){gq(+t.dataset.i,+t.dataset.ok);return}if(t.id==='gqr'){gq();return}
 if(t.id==='tnext'){tie=(tie+1)%TIE.length;render();return}if(t.id==='tprev'){tie=Math.max(0,tie-1);render();return}
 if(t.id==='tplay'){if(tieT){clearInterval(tieT);tieT=0}else{tieT=setInterval(()=>{tie=(tie+1)%TIE.length;if(B.current()!=='tecnica'||tab!=='nudos'){clearInterval(tieT);tieT=0;return}render()},3200)}render();return}
 if(t.id==='preplay'){const w=B.$('.patwrap');w.innerHTML=patSvg(pat);return}
 if(t.dataset.trm){tr={mode:t.dataset.trm,st:[],half:null};render();return}
 if(t.id==='trundo'){if(tr.half)tr.half=null;else tr.st.pop();trDraw();return}
 if(t.id==='trclr'){tr.st=[];tr.half=null;trDraw();return}
 if(t.id==='trok'){trScore();return}
 if(t.dataset.drill){runDrill(t.dataset.drill);return}
});
document.addEventListener('pointerdown',e=>{if(B.current()!=='tecnica'||tab!=='trainer')return;const sv=e.target.closest('#trs');if(!sv)return;
 const p=sv.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(sv.getScreenCTM().inverse()),pt=[Math.round(q.x),Math.round(q.y)];
 if(!tr.half){if(pt[1]>=120){B.toast('La entrada va arriba de la herida.');return}tr.half=pt}else{if(pt[1]<=120){B.toast('La salida va abajo de la herida.');return}tr.st.push([tr.half,pt]);tr.half=null}trDraw()});
B.routes.tecnica={title:'Agarres, nudos y suturas',render(){tab=B.takeTab()||tab;render()},leave(){clearInterval(tieT);tieT=0;clearInterval(timer)}};
})();
