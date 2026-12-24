/* Tejidos: reconocer estructuras en fotos reales (estudio y examen) y distinguir tejidos parecidos */
(()=>{
const B=window.B,{esc}=B;
// zonas en % de la imagen [x0,x1,y0,y1], medidas sobre cuadrículas al 10 %
const KAST=[['n1','Cuerno uterino','Tubo liso que sigue hasta el cuerpo del útero. Es lo que traés con el gancho.',[12,34,20,90]],
 ['n2','Ligamento propio del ovario','Une el ovario con la punta del cuerno.',[40,50,20,32]],
 ['n3','Ovario','Ovalado, color crema. Tiene que salir entero dentro de la pieza.',[48,64,32,58]],
 ['n4','Oviducto (trompa)','Tubo finito y enrollado alrededor del ovario.',[50,65,18,30]],
 ['n5','Mesosálpinx','Pliegue de membrana que lleva el oviducto y forma la bolsa ovárica.',[64,73,36,56]],
 ['n6','Ligamento suspensorio','Va hacia el riñón; se estira o se rompe para sacar el ovario.',[52,60,57,70]],
 ['n7','Grasa del mesovario','Rodea los vasos del pedículo; en gatas obesas tapa los vasos.',[45,60,68,84]],
 ['n8','Borde de la herida','La incisión por donde salió el órgano.',[40,60,84,92]]];
const SPAY=[['ovI','Ovario','Ovario con su pedículo, del lado izquierdo de la foto.',[22,33,38,55]],
 ['aut','Arteria uterina','Corre junto al cuerno y al cuerpo dentro del ligamento ancho.',[31,40,50,62]],
 ['quiste','Ovario con un quiste','Un quiste ovárico (bolsa con líquido). Igual se extirpa completo.',[48,62,28,45]],
 ['cuD','Cuerno uterino (derecha de la foto)','Uno de los dos cuernos, liso y rosado.',[55,68,44,72]],
 ['cuI','Cuerno uterino (centro)','El otro cuerno, que baja hacia el cuerpo.',[35,55,55,75]],
 ['cue','Cuerpo del útero','Donde se unen los cuernos; se liga craneal al cérvix.',[64,74,72,84]]];
const SPAYLBL=[[69,92,31,37],[3,12,52,58],[10,30,65,71],[74,93,49,55],[70,94,64,71]];
const HOOK=[['cuerno','El cuerno uterino','Bien: el gancho lo trae pegado a la pared. Liso, rosado, con su ligamento ancho.'],['intestino','Intestino delgado','No: el intestino es más grueso, más oscuro y sus vasos salen en abanico de un mesenterio.'],['ligamento','El ligamento suspensorio','No: el suspensorio es una banda blanca fina, no un tubo rosado.'],['vejiga','La vejiga','No: la vejiga es una bolsa redondeada, amarillenta y translúcida.']];
let tab='kast',mode='estudio',ex=null,dq=null;

/* ---------- fotos con zonas ---------- */
const box=a=>`left:${a[0]}%;top:${a[2]}%;width:${a[1]-a[0]}%;height:${a[3]-a[2]}%`;
const inside=(p,a)=>p[0]>=a[0]&&p[0]<=a[1]&&p[1]>=a[2]&&p[1]<=a[3];
const area=a=>(a[1]-a[0])*(a[3]-a[2]);
function photoHS(key,list,extra=''){const p=B.PHOTOS[key];
 return `<div class="hs veil" data-hs="${key}"><img src="${p.src}" alt="${esc(p.cap)}">${extra}<div class="spots">${mode==='estudio'?list.map(([id,n,d,a])=>`<button class="spot" data-spot="${id}" style="${box(a)}" aria-label="${esc(n)}"></button>`).join(''):''}</div><button class="veilbtn" data-unveil><span>Foto real de cirugía · tocá para verla</span></button></div><p class="src">${esc(p.cap)}</p>`}
function photoTab(key,list,intro,extra){
 const q=ex&&ex.key===key?ex:null;
 return `<div class="two"><section class="panel"><div class="choices">${[['estudio','Estudiar','Tocá cualquier zona para ver qué es.'],['examen','Examen','Te pido una estructura y la tenés que tocar.']].map(([k,n,s])=>`<button class="choice" data-tm="${k}" aria-pressed="${mode===k}"><b>${n}</b><small>${s}</small></button>`).join('')}</div>${photoHS(key,list,extra)}</section>
 <section class="panel" id="tinfo">${mode==='examen'?examPanel():`<h2>${intro[0]}</h2><p>${intro[1]}</p><div id="spotinfo" class="mute">Tocá una zona marcada en la foto.</div>`}</section></div>`}
function examPanel(){const q=ex;if(!q)return'';if(q.i>=q.list.length){const pct=Math.round(q.ok/q.list.length*100);B.puntaje('tej:'+q.key,'Tejidos en fotos',pct);progress();return `<h2>${q.ok} de ${q.list.length}</h2><p>${pct>=80?'Muy bien: reconocés las estructuras.':'Volvé al modo estudio y repetí.'}</p><div class="acts"><button class="btn" data-tm="examen">Otra vez</button></div>`}
 const it=(q.key==='anat'?KAST:SPAY).find(x=>x[0]===q.list[q.i]);return `<div class="qstep"><span>Examen · ${q.i+1} de ${q.list.length}</span><span>${q.ok} aciertos</span></div><h2>Tocá: ${esc(it[1])}</h2><div id="exfb"></div>`}
function startExam(key,list){ex={key,list:B.shuffle(list).map(x=>x[0][0]),i:0,ok:0}}
function progress(){const v=['anat','spay','hook','dq'].map(k=>B.get('tej:'+k,0)/100);B.prog('tejidos',v.reduce((a,b)=>a+b)/v.length)}

/* ---------- ¿qué es esto? (ilustraciones de tejidos parecidos) ---------- */
const TIS={
 cuerno:{n:'Cuerno uterino',why:'Liso, rosado pálido, de grosor parejo. Sus vasos corren paralelos a él dentro del ligamento ancho, que es una membrana con algo de grasa.',svg:()=>`${bgCav()}<path d="M40 70 C150 120 250 120 370 180 L370 250 L40 250Z" fill="#ffe1b8" opacity=".55"/><path d="M40 190 C140 150 250 140 370 110" stroke="#c76e62" stroke-width="30" fill="none" stroke-linecap="round"/><path d="M40 190 C140 150 250 140 370 110" stroke="#eb958a" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M40 184 C140 144 250 134 370 104" stroke="#ffd0c7" stroke-width="5" fill="none" opacity=".7"/><path d="M40 215 C140 180 250 168 370 140" stroke="#c62828" stroke-width="2.4" fill="none"/><path d="M40 222 C140 188 250 176 370 148" stroke="#3f51b5" stroke-width="2.8" fill="none"/>`},
 celo:{n:'Cuerno uterino en celo',why:'Más grueso y más rojo que en anestro, con vasos grandes y tortuosos en el ligamento ancho. El tejido es más friable: se desgarra más fácil.',svg:()=>`${bgCav()}<path d="M40 70 C150 120 250 120 370 180 L370 250 L40 250Z" fill="#ffd6a8" opacity=".6"/><path d="M40 190 C140 150 250 140 370 110" stroke="#b5483e" stroke-width="40" fill="none" stroke-linecap="round"/><path d="M40 190 C140 150 250 140 370 110" stroke="#dc6d62" stroke-width="33" fill="none" stroke-linecap="round"/><path d="M40 182 C140 142 250 132 370 102" stroke="#ffb8ad" stroke-width="6" fill="none" opacity=".6"/>${wavy(40,222,370,150,5,'#b71c1c',4)}${wavy(40,232,370,160,6,'#34449c',5)}`},
 intestino:{n:'Intestino delgado',why:'Más grueso y oscuro, con un mesenterio del que salen vasos en abanico (arcadas) que llegan perpendiculares a la pared. Se mueve solo (peristaltismo). Si aparece, devolvelo y volvé a buscar pegada a la pared.',svg:()=>`${bgCav()}<path d="M60 230 C80 120 210 60 340 90" stroke="#b9715c" stroke-width="44" fill="none" stroke-linecap="round"/><path d="M60 230 C80 120 210 60 340 90" stroke="#de9a82" stroke-width="37" fill="none" stroke-linecap="round"/><path d="M200 250 L150 140 M200 250 L190 115 M200 250 L235 100 M200 250 L280 95 M200 250 L110 170" stroke="#b3261e" stroke-width="2.2"/><path d="M150 140 q20 -12 40 -25 M190 115 q22 -8 45 -15 M235 100 q22 -4 45 -5" stroke="#b3261e" stroke-width="1.6" fill="none"/><path d="M200 250 L120 175 L150 130 L240 95 L300 100 Z" fill="#f6dcae" opacity=".45"/>`},
 vejiga:{n:'Vejiga',why:'Bolsa redondeada, amarillenta y translúcida, con vasos finos ramificados. Llena, sube y tapa el campo; está ventral y caudal.',svg:()=>`${bgCav()}<ellipse cx="200" cy="140" rx="120" ry="92" fill="#f0d083" opacity=".9"/><ellipse cx="200" cy="140" rx="120" ry="92" fill="none" stroke="#c9a14f" stroke-width="3"/><ellipse cx="170" cy="105" rx="50" ry="26" fill="#fff6d8" opacity=".55"/><g stroke="#c0392b" stroke-width="1.6" fill="none" opacity=".75"><path d="M120 210 C150 170 170 140 160 90 M160 150 l40 -30 M150 175 l-30 -40"/><path d="M280 205 C250 170 245 130 260 85 M252 150 l-35 -20"/></g>`},
 omento:{n:'Omento',why:'Red fina de grasa con agujeros, como un encaje, que cubre las asas intestinales. Si sale con el gancho, no es el útero.',svg:()=>`${bgCav()}<rect x="30" y="30" width="340" height="200" rx="40" fill="#e9a99a" opacity=".5"/><g fill="none" stroke="#f6e0a8" stroke-width="9" stroke-linejoin="round" opacity=".95">${Array.from({length:30},(_,i)=>{const x=50+(i%6)*55+((i/6|0)%2)*25,y=50+(i/6|0)*38;return `<path d="M${x} ${y} l26 6 l6 22 l-24 8 l-14 -18z"/>`}).join('')}</g>`},
 bazo:{n:'Bazo',why:'Aplanado y alargado, rojo oscuro o morado, firme y con bordes finos. Está en el lado izquierdo, craneal. Nunca lo pinches ni lo pinces.',svg:()=>`${bgCav()}<path d="M40 150 C80 90 200 70 360 100 C330 140 220 190 60 190Z" fill="#6d2140"/><path d="M60 150 C110 110 210 95 340 108" stroke="#93385d" stroke-width="10" fill="none" opacity=".7"/><path d="M40 150 C80 90 200 70 360 100" stroke="#4d1530" stroke-width="3" fill="none"/>`},
 grasa:{n:'Grasa del ligamento ancho',why:'Amarilla y en lóbulos, sin forma de tubo. En gatas obesas tapa los vasos: hay que buscarlos con cuidado antes de ligar.',svg:()=>`${bgCav()}<g fill="#f5d57a" stroke="#d8b14c" stroke-width="2">${Array.from({length:18},(_,i)=>`<ellipse cx="${70+(i%6)*52+(i%2)*10}" cy="${80+(i/6|0)*50}" rx="${26+(i%3)*5}" ry="${20+(i%2)*4}"/>`).join('')}</g>`},
 ureter:{n:'Uréter',why:'Tubo fino y blanquecino, dorsal, que va del riñón a la vejiga y se contrae en ondas. Pasa cerca del cérvix: una ligadura demasiado caudal lo puede atrapar.',svg:()=>`${bgCav()}<path d="M0 200 C100 150 200 160 400 90" stroke="#f6d27e" stroke-width="40" fill="none" opacity=".7"/><path d="M0 200 C100 150 200 160 400 90" stroke="#efe3cf" stroke-width="9" fill="none"/><path d="M0 200 C100 150 200 160 400 90" stroke="#d6c4a6" stroke-width="2" fill="none" transform="translate(0 3)"/>`}
};
const bgCav=()=>`<rect width="400" height="260" rx="16" fill="#6a1d17"/><rect width="400" height="260" rx="16" fill="url(#tcav)"/>`;
const wavy=(x0,y0,x1,y1,amp,col,w)=>{const n=40;return `<path d="M${Array.from({length:n+1},(_,i)=>{const t=i/n;return `${(x0+(x1-x0)*t).toFixed(1)} ${(y0+(y1-y0)*t+Math.sin(t*30)*amp).toFixed(1)}`}).join(' L')}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`};
function dqTab(){
 if(!dq){dq={list:B.shuffle(Object.keys(TIS)).map(x=>x[0]),i:0,ok:0,ans:null}}
 if(dq.i>=dq.list.length){const pct=Math.round(dq.ok/dq.list.length*100);B.puntaje('tej:dq','¿Qué es esto?',pct);progress();
  return `<section class="panel"><h2>${dq.ok} de ${dq.list.length}</h2><p>${pct>=80?'Distinguís bien lo que puede salir por la incisión.':'Repasá las diferencias y volvé a intentar.'}</p><div class="acts"><button class="btn" id="dqagain">Otra ronda</button></div></section>`}
 const id=dq.list[dq.i],t=TIS[id];dq.opts=dq.opts||B.shuffle([id,...B.shuffle(Object.keys(TIS).filter(k=>k!==id)).slice(0,3).map(x=>x[0])]).map(x=>x[0]);
 return `<div class="two"><section class="panel"><div class="qstep"><span>${dq.i+1} de ${dq.list.length}</span><span>${dq.ok} aciertos</span></div><svg viewBox="0 0 400 260" class="tissvg" role="img" aria-label="Tejido para reconocer"><defs><radialGradient id="tcav" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs>${t.svg()}</svg><p class="mute">Ilustración. Así lo ves cuando sale por la incisión.</p></section>
 <section class="panel"><h2>¿Qué es?</h2><div class="opts">${dq.opts.map(k=>`<button class="opt${dq.ans?(k===id?' ok':k===dq.ans?' bad':''):''}" data-dq="${k}" ${dq.ans?'disabled':''}><span>${esc(TIS[k].n)}</span></button>`).join('')}</div>
 ${dq.ans?`<div class="qmsg ${dq.ans===id?'ok':'bad'}"><b>${esc(t.n)}.</b> ${esc(t.why)}</div><div class="acts"><button class="btn" id="dqnext">Siguiente</button></div>`:''}</section></div>`}

/* ---------- pantalla ---------- */
function render(){if(B.current()!=='tejidos')return;const m=B.$('#app');
 const body={kast:()=>photoTab('anat',KAST,['El ovario y el cuerno por partes','Esta foto tiene números grabados. Tocá cada zona para saber qué estructura es y por qué importa.']),
  spay:()=>photoTab('spay',SPAY,['Una ovariohisterectomía real','La pieza completa con un quiste en un ovario. En examen tapamos las etiquetas en inglés de la foto.'],mode==='examen'?SPAYLBL.map(a=>`<i class="lblcover" style="${box(a)}"></i>`).join(''):''),
  hook:hookTab,dq:dqTab}[tab]();
 m.innerHTML=`<h1 class="pagehead">Tejidos en fotos reales</h1><p class="sub">En la cirugía real todo es rosado y húmedo. Acá entrenás el ojo: qué estructura es cada cosa en fotos reales, y cómo distinguir el cuerno uterino de lo que se le parece.</p>
 ${B.tabs('tjtabs',[['kast','Ovario por partes'],['spay','Pieza completa'],['hook','El gancho'],['dq','¿Qué es esto?']],tab)}<div style="margin-top:14px">${body}</div>`}
function hookTab(){const a=B.hot.hookAns;return `<div class="two"><section class="panel"><div class="hs veil hookhs"><img src="${B.PHOTOS.hook.src}" alt="${esc(B.PHOTOS.hook.cap)}">${a?`<i class="spot on" style="${box([20,32,64,82])}"></i>`:''}<button class="veilbtn" data-unveil><span>Foto real · tocá para verla</span></button></div><p class="src">${esc(B.PHOTOS.hook.cap)}</p></section>
 <section class="panel"><h2>¿Qué trajo el gancho?</h2><p>Mirá la punta del gancho de Snook.</p><div class="opts">${HOOK.map(([k,n])=>`<button class="opt${a?(k==='cuerno'?' ok':k===a?' bad':''):''}" data-hk="${k}" ${a?'disabled':''}><span>${esc(n)}</span></button>`).join('')}</div>${a?`<div class="qmsg ${a==='cuerno'?'ok':'bad'}">${esc(HOOK.find(h=>h[0]===a)[2])}</div><div class="acts"><button class="btn ghost" id="hkagain">Repetir</button></div>`:''}</section></div>`}
document.addEventListener('click',e=>{if(B.current()!=='tejidos')return;const t=e.target.closest('button');if(!t)return;
 if(t.dataset.tab&&t.closest('#tjtabs')){tab=t.dataset.tab;ex=null;render();return}
 if(t.dataset.tm){mode=t.dataset.tm;ex=null;if(mode==='examen')startExam(tab==='kast'?'anat':'spay',tab==='kast'?KAST:SPAY);render();
  if(mode==='examen'){const v=B.$('.hs.veil');if(v){v.classList.remove('veil');v.querySelector('.veilbtn')?.remove()}}return}
 if(t.dataset.spot){const list=tab==='kast'?KAST:SPAY,it=list.find(x=>x[0]===t.dataset.spot);B.$$('.spot').forEach(s=>s.classList.toggle('on',s===t));B.$('#spotinfo').innerHTML=`<h3>${esc(it[1])}</h3><p>${esc(it[2])}</p>`;return}
 if(t.dataset.hk){B.hot.hookAns=t.dataset.hk;B.set('tej:hook',t.dataset.hk==='cuerno'?100:B.get('tej:hook',0));progress();render();B.$('.hookhs')?.classList.remove('veil');B.$('.hookhs .veilbtn')?.remove();return}
 if(t.id==='hkagain'){B.hot.hookAns=null;render();return}
 if(t.dataset.dq){dq.ans=t.dataset.dq;if(dq.ans===dq.list[dq.i]){dq.ok++;B.acierto('tej:'+dq.ans)}else B.addCard('tej:'+dq.list[dq.i],'¿Cómo reconocés: '+TIS[dq.list[dq.i]].n.toLowerCase()+'?',TIS[dq.list[dq.i]].why,'Tejidos',[TIS[dq.ans].n,TIS[dq.list[dq.i]].n,TIS[dq.list[dq.i]].why]);render();return}
 if(t.id==='dqnext'){dq.i++;dq.ans=null;dq.opts=null;render();return}
 if(t.id==='dqagain'){dq=null;render();return}
});
// examen sobre la foto: el toque se mide en % de la imagen
document.addEventListener('pointerdown',e=>{if(B.current()!=='tejidos'||mode!=='examen'||!ex||ex.i>=ex.list.length)return;const hs=e.target.closest('.hs');if(!hs||hs.classList.contains('veil')||ex.wait)return;ex.wait=1;
 const r=hs.querySelector('img').getBoundingClientRect(),p=[(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100];
 const list=ex.key==='anat'?KAST:SPAY,want=list.find(x=>x[0]===ex.list[ex.i]),hit=list.filter(x=>inside(p,x[3])).sort((a,b)=>area(a[3])-area(b[3]))[0];
 const ok=hit&&hit[0]===want[0];if(ok){ex.ok++;B.acierto('tejf:'+want[0])}else B.addCard('tejf:'+want[0],'En la foto, ¿cómo reconocés: '+want[1].toLowerCase()+'?',want[2],'Tejidos',[hit?hit[1]:'Una zona sin estructura marcada',want[1],want[2]]);
 const fb=B.$('#exfb');hs.querySelectorAll('.spot.flash').forEach(s=>s.remove());const s=document.createElement('i');s.className='spot on flash';s.style.cssText=box(want[3]);hs.appendChild(s);
 fb.innerHTML=`<div class="qmsg ${ok?'ok':'bad'}">${ok?'¡Sí!':hit?`Eso es: ${esc(hit[1])}.`:'Ahí no hay una estructura marcada.'} ${ok?'':`Lo que buscabas está resaltado.`}</div>`;
 ex.i++;const q=ex;setTimeout(()=>{if(ex!==q)return;q.wait=0;s.remove();B.$('#tinfo').innerHTML=examPanel()},ok?800:2000)});
B.routes.tejidos={title:'Tejidos en fotos reales',render(){const t=B.takeTab();if(t){tab=t;ex=null}render()},leave(){}};
})();
