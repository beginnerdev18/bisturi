/* Ajustes: protocolo editable de la facultad, copia de seguridad, notas y borrado del progreso */
(()=>{
const B=window.B,{esc}=B;
const PROG_KEYS=['units','first','quizrun','qxrun','prog','hist','casesDone','srs','srsBaseSeen','drills','qxL','qxF','anesBest','trBest','check','pac','intentos','errores','tiempo','constancias','tej:anat','tej:spay','tej:hook','tej:dq'];
// forma esperada de cada dato: una copia mal pegada no puede romper la app
const TIPO={units:'o',prog:'o',casesDone:'o',srs:'o',notes:'o',check:'o',pac:'o',errores:'o',tiempo:'o',quizrun:'o',qxrun:'o',proto:'o',hist:'a',drills:'a',intentos:'a',m3d:'s',nombre:'s',gatita:'s',constancias:'o'};
const forma=(k,v)=>{const t=TIPO[k]||(/^(first|srsBaseSeen|qxL|qxF|anesBest|trBest|diaW|tej:\w+|junto|qson)$/.test(k)?'n':null);if(!t)return false;if(v===null)return true;
 return t==='a'?Array.isArray(v):t==='o'?typeof v==='object'&&!Array.isArray(v):t==='s'?typeof v==='string':typeof v==='number'&&isFinite(v)};
/* una copia puede venir de otra persona o estar rota por dentro: entra solo lo que tiene la forma correcta, y ningún texto puede traer etiquetas */
const num=x=>typeof x==='number'&&isFinite(x),txt=x=>typeof x==='string',obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x),nums=x=>obj(x)&&Object.values(x).every(num);
const tiene=(t,n,ot=[],on=[])=>x=>obj(x)&&t.every(k=>txt(x[k]))&&n.every(k=>num(x[k]))&&ot.every(k=>x[k]==null||txt(x[k]))&&on.every(k=>x[k]==null||num(x[k]));
const PIEZA={units:nums,constancias:num,srs:tiene(['f','b','src'],['box','due']),errores:tiene(['t','q'],['n'],['r','c','e'],['d','ok']),notes:tiene(['t'],['d']),intentos:tiene(['k','n'],['p','d']),hist:tiene(['d','tec','mode'],['p'],['c'],['cr']),
 drills:x=>tiene(['id'],['s','d'])(x)&&(x.o==null||typeof x.o==='object'),casesDone:num,prog:num,tiempo:num,check:x=>x!=null&&typeof x!=='object'};
const droga=x=>tiene(['id','n','r','ru'],['d','c'])(x)&&(x.id==='ati'||(['µg/kg','mg/kg'].includes(x.u)&&x.d>0&&x.c>0));
const ENTERO={proto:x=>obj(x)&&num(x.fluid)&&Array.isArray(x.drugs)&&x.drugs.every(droga)&&['dex','ket','but','mel'].every(i=>x.drugs.some(d=>d.id===i))&&(x.emerg==null||(Array.isArray(x.emerg)&&x.emerg.every(droga)))&&[x.uni,x.rev].every(t=>t==null||txt(t))&&(x.sut==null||(obj(x.sut)&&Object.values(x.sut).every(txt))),
 quizrun:x=>!!B.CASES[x.case],qxrun:x=>Array.isArray(x.list),
 pac:x=>Array.isArray(x.luna?.ses)&&x.luna.ses.length>0&&x.luna.ses.every(s=>obj(s)&&num(s.id)&&num(s.ini)&&(s.et==null||(obj(s.et)&&Object.values(s.et).every(nums)))&&(s.d==null||(obj(s.d)&&Object.entries(s.d).every(([k,v])=>k==='visto'?Array.isArray(v):v!=null&&!Array.isArray(v)))))};
const sinEtq=v=>txt(v)?v.replace(/<(?=[a-z/!?])/gi,'‹'):Array.isArray(v)?v.map(sinEtq):obj(v)?Object.fromEntries(Object.entries(v).map(([k,x])=>[sinEtq(k),sinEtq(x)])):v;
const limpio=(k,v)=>{if(!forma(k,v))return;if(v===null)return v;v=sinEtq(v);const f=PIEZA[k];
 if(f)return Array.isArray(v)?v.filter(f):Object.fromEntries(Object.entries(v).filter(([,x])=>f(x)));return !ENTERO[k]||ENTERO[k](v)?v:undefined};
let draft=null,pide=null,fijo=null;
navigator.storage?.persisted?.().then(async p=>{fijo=p||await navigator.storage.persist().catch(()=>false);render()}).catch(()=>{});
const instalada=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true||!/^(https?:)$/.test(location.protocol)||window.top!==window;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();pide=e;render()});
addEventListener('appinstalled',()=>{pide=null;render()});
// donde no se permite (vista previa de Claude) la app funciona igual, sin copia sin internet
if('serviceWorker' in navigator&&window.top===window){const sw=navigator.serviceWorker;
 // llegó una versión nueva: si todavía no tocó nada, se muestra ya; si está usando la app, no se la interrumpe
 if(sw.controller)sw.addEventListener('controllerchange',()=>navigator.userActivation?.hasBeenActive?B.toast('Hay una versión nueva. La ves la próxima vez que abras la app.'):location.reload(),{once:true});
 sw.register('sw.js').catch(()=>{})}
const field=(path,val,type='text',extra='')=>`<input class="pin" data-p="${path}" type="${type}" value="${esc(val)}" ${type==='number'?'step="any" inputmode="decimal"':''} ${extra}>`;
function drugRows(list,grp){return list.map((d,i)=>`<tr><td>${field(`${grp}.${i}.n`,d.n)}<small>${field(`${grp}.${i}.r`,d.r)}</small></td>
 <td>${d.id==='ati'?`<small>${esc(d.u)}</small>`:`${field(`${grp}.${i}.d`,d.d,'number','aria-label="Dosis"')}<select class="pin" data-p="${grp}.${i}.u" aria-label="Unidad">${['µg/kg','mg/kg'].map(u=>`<option ${u===d.u?'selected':''}>${u}</option>`).join('')}</select>`}</td>
 <td>${field(`${grp}.${i}.c`,d.c,'number','aria-label="Concentración en mg/mL"')}<small>mg/mL</small></td><td>${field(`${grp}.${i}.ru`,d.ru,'text','aria-label="Vía"')}</td></tr>`).join('')}
function render(){if(B.current()!=='ajustes')return;draft=draft||B.proto();const p=draft,notes=B.get('notes',{}),nk=Object.keys(notes);
 B.$('#app').innerHTML=`<h1 class="pagehead">Ajustes</h1><p class="sub">Poné el protocolo de tu facultad: las dosis, los cálculos de los casos y la hoja del día salen de acá.</p>
 <section class="panel"><h2>Protocolo</h2><div class="pgrid2"><label>Facultad o docente${field('uni',p.uni||'','text','placeholder="Ej.: Cirugía II, Dra. …"')}</label><label>Quién lo revisó y cuándo${field('rev',p.rev||'','text','placeholder="Ej.: Dra. …, marzo"')}</label><label>Fluidos (mL/kg/h)${field('fluid',p.fluid,'number')}</label></div>
 <h3 class="ckh">Premedicación y analgesia</h3><div class="tscroll"><table class="dtab ptab"><thead><tr><th>Fármaco</th><th>Dosis</th><th>Concentración</th><th>Vía</th></tr></thead><tbody>${drugRows(p.drugs,'drugs')}</tbody></table></div>
 <h3 class="ckh">Emergencia y reversión</h3><div class="tscroll"><table class="dtab ptab"><thead><tr><th>Fármaco</th><th>Dosis</th><th>Concentración</th><th>Vía</th></tr></thead><tbody>${drugRows(p.emerg||[],'emerg')}</tbody></table></div>
 <h3 class="ckh">Suturas</h3><div class="pgrid2">${[['lig','Ligaduras'],['alba','Línea alba'],['sc','Subcutáneo'],['piel','Piel']].map(([k,n])=>`<label>${n}${field('sut.'+k,p.sut?.[k]||'')}</label>`).join('')}</div>
 <div class="acts"><button class="btn" id="psave">Guardar el protocolo</button><button class="btn ghost" id="preset">Volver al protocolo de ejemplo</button></div>
 <p class="mute">El protocolo de ejemplo sigue guías publicadas para gatas sanas. Cambialo por el que te indiquen: manda siempre tu docente.${p.d?` Última edición: ${B.fecha(p.d)}.`:' Todavía usás el de ejemplo.'}${p.rev?'':' <b>Falta anotar quién lo revisó.</b>'}</p></section>
 <div class="two" style="margin-top:16px"><section class="panel"><h2>Tus notas</h2>${nk.length?`<ul class="bul">${nk.map(k=>`<li><b>${esc(k.replace(/^[^:]*:/,''))}</b>: ${esc(notes[k].t)}</li>`).join('')}</ul><div class="acts"><button class="btn ghost" id="ncopy">Copiar mis notas</button></div>`:'<p class="mute">Las notas que escribas en los casos aparecen acá.</p>'}</section>
 ${instalada()?"":`<section class="panel"><h2>Instalar en el teléfono</h2><p>Queda con su ícono, como cualquier app. Los modelos 3D de Sketchfab y la narración siguen necesitando internet.</p>${pide?'<div class="acts"><button class="btn" id="inst">Instalar Bisturí</button></div>':'<ul class="bul"><li><b>Android (Chrome):</b> menú de tres puntos, «Agregar a la pantalla principal» o «Instalar».</li><li><b>iPhone (Safari):</b> botón Compartir, «Agregar a inicio».</li></ul>'}</section>`}<section class="panel"><h2>Qué funciona sin internet</h2><ul class="bul"><li><b>Sin conexión, después de abrir la app una vez:</b> el recorrido de Luna, las unidades, los casos, el quirófano, la anestesia, las suturas, las fotos, el repaso, el esquema 3D de ovarios y útero, y tu progreso.</li><li><b>Necesitan internet:</b> los modelos 3D de Sketchfab, los audios del ensayo mental, los videos y los enlaces a las guías.</li></ul><p class="mute">${B.guarda()?'El guardado funciona en este navegador.':'<b>Este navegador no está guardando tu avance.</b> Salí del modo incógnito o liberá espacio.'} ${fijo?'El teléfono no va a borrar tu avance por su cuenta.':'Si falta espacio, el teléfono podría borrar tu avance: hacé una copia cada tanto.'}</p></section><section class="panel"><h2>Copia de seguridad</h2><p>Tu progreso se guarda solo en este navegador. Copiá este texto y guardalo donde quieras; para recuperarlo, pegalo y tocá «Restaurar».</p><textarea id="bk" class="bk" rows="5" spellcheck="false" aria-label="Copia de seguridad"></textarea>
 <div class="acts"><button class="btn ghost" id="bkmake">Generar y copiar</button><button class="btn ghost" id="bkload">Restaurar</button></div>${B.get('previa',null)?`<p class="mute">Antes de pasar a la versión 2 se guardó una copia automática de tu avance (${B.fecha(Date.parse(B.get('previa').d))}). <button class="lnk" id="bkprev">Traerla al cuadro</button></p>`:''}
 <h3 class="ckh">Empezar de cero</h3><div class="acts" style="margin-top:6px"><button class="btn ghost danger" id="wipe">Borrar mi progreso</button><button class="btn ghost" data-go="fuentes">Fuentes y créditos</button></div></section></div>`;B.despues?.('ajustes')}
function setPath(o,path,v){const ks=path.split('.');let x=o;ks.slice(0,-1).forEach(k=>{x=x[k]=x[k]??{}});const last=ks[ks.length-1];x[last]=v}
const backup=()=>JSON.stringify({app:'bisturi',v:3,d:new Date().toISOString().slice(0,10),data:B.datos()});
document.addEventListener('input',e=>{if(B.current()!=='ajustes'||!e.target.dataset.p)return;const t=e.target;let v=t.value;if(t.type==='number'){v=parseFloat(String(v).replace(',','.'));if(isNaN(v))return}setPath(draft,t.dataset.p,v)});
document.addEventListener('change',e=>{if(B.current()!=='ajustes'||e.target.tagName!=='SELECT')return;setPath(draft,e.target.dataset.p,e.target.value)});
document.addEventListener('click',async e=>{if(B.current()!=='ajustes')return;const t=e.target.closest('button');if(!t)return;
 if(t.id==='psave'){const bad=[...draft.drugs,...(draft.emerg||[])].find(d=>d.id!=='ati'&&!(d.d>0&&d.c>0));if(bad){B.toast(`Revisá ${bad.n}: la dosis y la concentración tienen que ser mayores que cero.`);return}const raro=[...draft.drugs,...(draft.emerg||[])].flatMap(d=>B.avisos(d,B.get('diaW',3.2))).filter(x=>/rango publicado/.test(x));
  if(raro.length&&!await B.dialog(`<h2>Hay dosis para revisar</h2><ul class="bul">${raro.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p>Si tu docente la confirmó, podés guardarla igual.</p>`,[['Corregir',null],['Guardar igual',1]]))return;
  draft.d=Date.now();B.toast(B.set('proto',draft)?'Protocolo guardado.':'No se pudo guardar el protocolo.');render();return}
 if(t.id==='inst'){const p=pide;pide=null;await p.prompt();render();return}
 if(t.id==='preset'){const ok=await B.dialog('<h2>¿Volver al protocolo de ejemplo?</h2><p>Se reemplazan tus dosis y suturas por las de ejemplo.</p>',[['Cancelar',null],['Sí, volver',1]]);if(ok){B.set('proto',null);draft=null;render();B.toast('Protocolo de ejemplo restaurado.')}return}
 if(t.id==='ncopy'){const n=B.get('notes',{});B.copy(Object.entries(n).map(([k,v])=>`• ${k.replace(/^[^:]*:/,'')}: ${v.t}`).join('\n'));return}
 if(t.id==='bkmake'){const s=backup();B.$('#bk').value=s;B.copy(s);return}
 if(t.id==='bkprev'){B.$('#bk').value=JSON.stringify(B.get('previa',{}));B.toast('Ahí está. Tocá «Restaurar» si querés volver a ese avance.');return}
 if(t.id==='bkload'){let o;try{o=JSON.parse(B.$('#bk').value)}catch(err){B.toast('Ese texto no es una copia de Bisturí.');return}
  if(!o||o.app!=='bisturi'||typeof o.data!=='object'){B.toast('Ese texto no es una copia de Bisturí.');return}
  const ok=await B.dialog(`<h2>¿Restaurar la copia del ${esc(o.d||'')}?</h2><p>Reemplaza el progreso, las tarjetas, las notas y el protocolo de este navegador.</p>`,[['Cancelar',null],['Restaurar',1]]);
  if(!ok)return;const L=Object.entries(o.data||{}),buenos=L.map(([k,v])=>[k,limpio(k,v)]).filter(([,v])=>v!==undefined),antes=buenos.map(([k])=>[k,localStorage.getItem('bisturi.'+k)]);
  if(!buenos.length){B.toast('Esa copia no tiene datos que se puedan restaurar.');return}
  // o entra todo, o queda como estaba
  if(!buenos.every(([k,v])=>B.set(k,v))){antes.forEach(([k,v])=>{try{v==null?localStorage.removeItem('bisturi.'+k):localStorage.setItem('bisturi.'+k,v)}catch(e){}});B.toast('No se pudo restaurar: no hay espacio. Tu avance quedó como estaba.');return}
  draft=null;const mal=L.length-buenos.length;await B.dialog(`<h2>Copia restaurada</h2><p>Se recuperaron ${buenos.length} datos${mal?` y se descartaron ${mal} que estaban dañados o no eran de Bisturí`:''}.</p>`);render();return}
 if(t.id==='wipe'){const ok=await B.dialog('<h2>¿Borrar tu progreso?</h2><p>Se borran el avance de los módulos, el historial de casos, las tarjetas y tus tiempos de práctica. Tu protocolo y tus notas se quedan. No se puede deshacer (salvo que tengas una copia de seguridad).</p>',[['Cancelar',null],['Borrar',1]]);
  if(ok){try{PROG_KEYS.forEach(k=>localStorage.removeItem('bisturi.'+k))}catch(err){}B.toast('Progreso borrado.');render()}return}
});
B.routes.ajustes={title:'Ajustes',parent:'biblioteca',render(){draft=null;render()},leave(){}};
})();
