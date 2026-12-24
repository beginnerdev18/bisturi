/* Ajustes: protocolo editable de la facultad, copia de seguridad, notas y borrado del progreso */
(()=>{
const B=window.B,{esc}=B;
const PROG_KEYS=['units','first','quizrun','qxrun','prog','hist','casesDone','srs','srsBaseSeen','drills','qxL','qxF','anesBest','trBest','check','tej:anat','tej:spay','tej:hook','tej:dq'];
let draft=null,pide=null;
const instalada=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true||!/^(https?:)$/.test(location.protocol)||window.top!==window;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();pide=e;render()});
addEventListener('appinstalled',()=>{pide=null;render()});
// donde no se permite (vista previa de Claude) la app funciona igual, sin copia sin internet
if('serviceWorker' in navigator&&window.top===window)navigator.serviceWorker.register('sw.js').catch(()=>{});
const field=(path,val,type='text',extra='')=>`<input class="pin" data-p="${path}" type="${type}" value="${esc(val)}" ${type==='number'?'step="any" inputmode="decimal"':''} ${extra}>`;
function drugRows(list,grp){return list.map((d,i)=>`<tr><td>${field(`${grp}.${i}.n`,d.n)}<small>${field(`${grp}.${i}.r`,d.r)}</small></td>
 <td>${d.id==='ati'?`<small>${esc(d.u)}</small>`:`${field(`${grp}.${i}.d`,d.d,'number','aria-label="Dosis"')}<select class="pin" data-p="${grp}.${i}.u" aria-label="Unidad">${['µg/kg','mg/kg'].map(u=>`<option ${u===d.u?'selected':''}>${u}</option>`).join('')}</select>`}</td>
 <td>${field(`${grp}.${i}.c`,d.c,'number','aria-label="Concentración en mg/mL"')}<small>mg/mL</small></td><td>${field(`${grp}.${i}.ru`,d.ru,'text','aria-label="Vía"')}</td></tr>`).join('')}
function render(){if(B.current()!=='ajustes')return;draft=draft||B.proto();const p=draft,notes=B.get('notes',{}),nk=Object.keys(notes);
 B.$('#app').innerHTML=`<h1 class="pagehead">Ajustes</h1><p class="sub">Poné el protocolo de tu facultad: las dosis, los cálculos de los casos y la hoja del día salen de acá.</p>
 <section class="panel"><h2>Protocolo</h2><div class="pgrid2"><label>Facultad o docente${field('uni',p.uni||'','text','placeholder="Ej.: Cirugía II, Dra. …"')}</label><label>Fluidos (mL/kg/h)${field('fluid',p.fluid,'number')}</label></div>
 <h3 class="ckh">Premedicación y analgesia</h3><div class="tscroll"><table class="dtab ptab"><thead><tr><th>Fármaco</th><th>Dosis</th><th>Concentración</th><th>Vía</th></tr></thead><tbody>${drugRows(p.drugs,'drugs')}</tbody></table></div>
 <h3 class="ckh">Emergencia y reversión</h3><div class="tscroll"><table class="dtab ptab"><thead><tr><th>Fármaco</th><th>Dosis</th><th>Concentración</th><th>Vía</th></tr></thead><tbody>${drugRows(p.emerg||[],'emerg')}</tbody></table></div>
 <h3 class="ckh">Suturas</h3><div class="pgrid2">${[['lig','Ligaduras'],['alba','Línea alba'],['sc','Subcutáneo'],['piel','Piel']].map(([k,n])=>`<label>${n}${field('sut.'+k,p.sut?.[k]||'')}</label>`).join('')}</div>
 <div class="acts"><button class="btn" id="psave">Guardar el protocolo</button><button class="btn ghost" id="preset">Volver al protocolo de ejemplo</button></div>
 <p class="mute">El protocolo de ejemplo sigue guías publicadas para gatas sanas. Cambialo por el que te indiquen: manda siempre tu docente.</p></section>
 <div class="two" style="margin-top:16px"><section class="panel"><h2>Tus notas</h2>${nk.length?`<ul class="bul">${nk.map(k=>`<li><b>${esc(k.replace(/^[^:]*:/,''))}</b>: ${esc(notes[k].t)}</li>`).join('')}</ul><div class="acts"><button class="btn ghost" id="ncopy">Copiar mis notas</button></div>`:'<p class="mute">Las notas que escribas en los casos aparecen acá.</p>'}</section>
 ${instalada()?"":`<section class="panel"><h2>Instalar en el teléfono</h2><p>Queda con su ícono, como cualquier app. Los modelos 3D de Sketchfab y la narración siguen necesitando internet.</p>${pide?'<div class="acts"><button class="btn" id="inst">Instalar Bisturí</button></div>':'<ul class="bul"><li><b>Android (Chrome):</b> menú de tres puntos, «Agregar a la pantalla principal» o «Instalar».</li><li><b>iPhone (Safari):</b> botón Compartir, «Agregar a inicio».</li></ul>'}</section>`}<section class="panel"><h2>Copia de seguridad</h2><p>Tu progreso se guarda solo en este navegador. Copiá este texto y guardalo donde quieras; para recuperarlo, pegalo y tocá «Restaurar».</p><textarea id="bk" class="bk" rows="5" spellcheck="false" aria-label="Copia de seguridad"></textarea>
 <div class="acts"><button class="btn ghost" id="bkmake">Generar y copiar</button><button class="btn ghost" id="bkload">Restaurar</button></div>
 <h3 class="ckh">Empezar de cero</h3><div class="acts" style="margin-top:6px"><button class="btn ghost danger" id="wipe">Borrar mi progreso</button><button class="btn ghost" data-go="fuentes">Fuentes y créditos</button></div></section></div>`}
function setPath(o,path,v){const ks=path.split('.');let x=o;ks.slice(0,-1).forEach(k=>{x=x[k]=x[k]??{}});const last=ks[ks.length-1];x[last]=v}
function backup(){const out={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('bisturi.'))out[k.slice(8)]=JSON.parse(localStorage.getItem(k))}}catch(e){}return JSON.stringify({app:'bisturi',v:2,d:new Date().toISOString().slice(0,10),data:out})}
document.addEventListener('input',e=>{if(B.current()!=='ajustes'||!e.target.dataset.p)return;const t=e.target;let v=t.value;if(t.type==='number'){v=parseFloat(String(v).replace(',','.'));if(isNaN(v))return}setPath(draft,t.dataset.p,v)});
document.addEventListener('change',e=>{if(B.current()!=='ajustes'||e.target.tagName!=='SELECT')return;setPath(draft,e.target.dataset.p,e.target.value)});
document.addEventListener('click',async e=>{if(B.current()!=='ajustes')return;const t=e.target.closest('button');if(!t)return;
 if(t.id==='psave'){const bad=[...draft.drugs,...(draft.emerg||[])].find(d=>d.id!=='ati'&&!(d.d>0&&d.c>0));if(bad){B.toast(`Revisá ${bad.n}: la dosis y la concentración tienen que ser mayores que cero.`);return}B.set('proto',draft);B.toast('Protocolo guardado.');return}
 if(t.id==='inst'){const p=pide;pide=null;await p.prompt();render();return}
 if(t.id==='preset'){const ok=await B.dialog('<h2>¿Volver al protocolo de ejemplo?</h2><p>Se reemplazan tus dosis y suturas por las de ejemplo.</p>',[['Cancelar',null],['Sí, volver',1]]);if(ok){B.set('proto',null);draft=null;render();B.toast('Protocolo de ejemplo restaurado.')}return}
 if(t.id==='ncopy'){const n=B.get('notes',{});B.copy(Object.entries(n).map(([k,v])=>`• ${k.replace(/^[^:]*:/,'')}: ${v.t}`).join('\n'));return}
 if(t.id==='bkmake'){const s=backup();B.$('#bk').value=s;B.copy(s);return}
 if(t.id==='bkload'){let o;try{o=JSON.parse(B.$('#bk').value)}catch(err){B.toast('Ese texto no es una copia de Bisturí.');return}
  if(!o||o.app!=='bisturi'||typeof o.data!=='object'){B.toast('Ese texto no es una copia de Bisturí.');return}
  const ok=await B.dialog(`<h2>¿Restaurar la copia del ${esc(o.d||'')}?</h2><p>Reemplaza el progreso, las tarjetas, las notas y el protocolo de este navegador.</p>`,[['Cancelar',null],['Restaurar',1]]);
  if(ok){Object.entries(o.data).forEach(([k,v])=>{if(/^[\w:.-]{1,40}$/.test(k))B.set(k,v)});draft=null;B.toast('Copia restaurada.');render()}return}
 if(t.id==='wipe'){const ok=await B.dialog('<h2>¿Borrar tu progreso?</h2><p>Se borran el avance de los módulos, el historial de casos, las tarjetas y tus tiempos de práctica. Tu protocolo y tus notas se quedan. No se puede deshacer (salvo que tengas una copia de seguridad).</p>',[['Cancelar',null],['Borrar',1]]);
  if(ok){try{PROG_KEYS.forEach(k=>localStorage.removeItem('bisturi.'+k))}catch(err){}B.toast('Progreso borrado.');render()}return}
});
B.routes.ajustes={title:'Ajustes',render(){draft=null;render()},leave(){}};
})();
