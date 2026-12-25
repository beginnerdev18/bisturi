/* Núcleo de Bisturí: utilidades, guardado, protocolo editable y navegación */
window.B = {CASES:{}, routes:{}};
(()=>{
const B=window.B;
B.$=(s,r=document)=>r.querySelector(s);
B.$$=(s,r=document)=>[...r.querySelectorAll(s)];
B.esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
B.shuffle=a=>{const r=a.map((x,i)=>[x,i]);for(let i=r.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[r[i],r[j]]=[r[j],r[i]]}return r};
B.pick=a=>a[(Math.random()*a.length)|0];
B.rnd=(a,b,d=1)=>+(a+Math.random()*(b-a)).toFixed(d);
B.clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
B.num=(x,d=3)=>x==null||isNaN(x)?'—':(+x).toLocaleString('es',{maximumFractionDigits:d});
B.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
B.today=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
B.dayNum=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/864e5);

/* guardado local (puede no existir: todo en try/catch) */
// dato dañado: se aparta una copia (roto.*) y se avisa, en vez de pisarlo en silencio
B.get=(k,d)=>{let v=null;try{v=localStorage.getItem('bisturi.'+k)}catch(e){return d}
 if(v==null)return d;try{return JSON.parse(v)}catch(e){try{localStorage.setItem('bisturi.roto.'+k,v);localStorage.removeItem('bisturi.'+k)}catch(e2){}
  setTimeout(()=>B.toast('Una parte de tu avance estaba dañada. Aparté una copia y seguí con lo demás.'));return d}};
// devuelve si de verdad quedó guardado; si no, el aviso fijo se queda hasta que vuelva a funcionar
B.set=(k,v)=>{let ok=true;try{localStorage.setItem('bisturi.'+k,JSON.stringify(v))}catch(e){ok=false}noGuarda(!ok);return ok};
const noGuarda=x=>{let e=B.$('#nosave');if(!x){e?.remove();return}if(e)return;e=document.createElement('div');e.id='nosave';e.setAttribute('role','alert');
 e.innerHTML='<span><b>Tu avance no se está guardando.</b> El navegador no deja escribir: puede ser falta de espacio o el modo incógnito.</span><button class="btn ghost sm" data-go="ajustes">Qué hacer</button>';document.body.append(e)};
B.guarda=()=>{try{localStorage.setItem('bisturi.prueba','1');localStorage.removeItem('bisturi.prueba');return true}catch(e){return false}};
/* versión de los datos: antes de que una versión nueva los adapte, queda una copia entera de los anteriores */
B.VER=2;
B.datos=()=>{const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('bisturi.')&&!/^bisturi\.(roto\.|previa$|ver$)/.test(k))try{o[k.slice(8)]=JSON.parse(localStorage.getItem(k))}catch(e){}}}catch(e){}return o};
if(B.get('ver',1)<B.VER){const o=B.datos(),hay=Object.keys(o).length;if(!hay||B.set('previa',{app:'bisturi',v:1,d:new Date().toISOString().slice(0,10),data:o}))B.set('ver',B.VER)}
/* intentos con fecha: el mejor no alcanza para saber cómo está hoy */
B.intento=(k,n,p)=>{const l=B.get('intentos',[]);l.push({k,n,p,d:Date.now()});B.set('intentos',l.slice(-400))};
B.puntaje=(k,n,p)=>{B.intento(k,n,p);return B.set(k,Math.max(B.get(k,0),p))};
B.ultimo=k=>B.get('intentos',[]).filter(x=>x.k===k).pop();
B.hace=ms=>{const d=B.dayNum()-Math.floor((ms-new Date().getTimezoneOffset()*60000)/864e5);return d<=0?'hoy':d===1?'ayer':d<30?`hace ${d} días`:d<60?'hace un mes':`hace ${Math.floor(d/30)} meses`};
/* progreso por módulo: 0..1 */
B.prog=(k,v)=>{const p=B.get('prog',{});if(v!=null){p[k]=Math.max(p[k]||0,v);B.set('prog',p)}return p[k]||0};

/* protocolo editable (Ajustes) */
B.PROTO0={uni:'',fluid:3,
 drugs:[
  {id:'dex',n:'Dexmedetomidina',r:'Sedante α2',d:15,u:'µg/kg',c:0.5,ru:'IM'},
  {id:'ket',n:'Ketamina',r:'Disociativo',d:5,u:'mg/kg',c:100,ru:'IM'},
  {id:'but',n:'Butorfanol',r:'Opioide',d:0.2,u:'mg/kg',c:10,ru:'IM'},
  {id:'mel',n:'Meloxicam',r:'AINE, una sola dosis',d:0.2,u:'mg/kg',c:5,ru:'SC'}],
 emerg:[
  {id:'atr',n:'Atropina',r:'Bradicardia con hipotensión',d:0.02,u:'mg/kg',c:0.5,ru:'IV / IM'},
  {id:'adr',n:'Adrenalina',r:'Paro (RCP), dosis baja',d:0.01,u:'mg/kg',c:1,ru:'IV'},
  {id:'ati',n:'Atipamezol',r:'Revierte la dexmedetomidina',d:0,u:'mitad del volumen de dexmedetomidina',c:5,ru:'IM'}],
 sut:{lig:'Absorbible sintética 3-0',alba:'Absorbible sintética 3-0',sc:'Absorbible sintética 3-0 o 4-0',piel:'Intradérmica absorbible 4-0'}};
/* rango publicado de cada fármaco: sirve para avisar, no para elegir la dosis */
B.RANGO={dex:{a:2.5,b:40,u:'µg/kg',ref:['AAFP','VASG'],t:'AAFP 2018 publica de 2,5 a 40 µg/kg según el uso y la combinación.'},
 ket:{a:2,b:5,u:'mg/kg',ref:['AAFP','VASG'],t:'AAFP 2018 da de 2 a 3 mg/kg para sedación combinada. La mezcla DKT de esterilización usa más.'},
 but:{a:0.1,b:0.5,u:'mg/kg',ref:['AAFP'],t:'AAFP 2018 publica de 0,1 a 0,5 mg/kg según el uso.'},
 mel:{ref:['WSAVA'],t:'La dosis única inyectable cambia según el país y la ficha del producto. Confirmala en el prospecto.'},
 atr:{a:0.01,b:0.04,u:'mg/kg',ref:['AAFP'],t:'AAFP 2018: 0,01 a 0,02 mg/kg en bradicardia con hipotensión, y 0,04 mg/kg en su tabla de emergencia.'},
 adr:{a:0.01,b:0.01,u:'mg/kg',ref:['AAFP'],t:'AAFP 2018 indica 0,01 mg/kg como dosis baja inicial.'},
 ati:{ref:['AAFP','ATI'],t:'La ficha europea para gatos usa la mitad del volumen de dexmedetomidina 0,5 mg/mL. AAFP 2018 publica del 25 al 50 % de ese volumen.'}};
/* avisos de seguridad de una dosis; solo señalan, nunca aprueban */
B.avisos=(d,w)=>{const r=B.RANGO[d.id],o=[];if(d.id!=='ati'){
  if(r?.a!=null){const x=d.u===r.u?d.d:d.u==='mg/kg'?d.d*1000:d.d/1000;if(x<r.a||x>r.b)o.push(`${d.n}: ${B.num(d.d)} ${d.u} queda fuera del rango publicado (${B.num(r.a)} a ${B.num(r.b)} ${r.u}). Revisá la dosis y la unidad.`)}
  const v=B.vol(d,w);if(v<0.05)o.push(`${d.n}: ${B.num(v,3)} mL es muy poco para medirlo bien. Consultá si se diluye y rotulá la nueva concentración.`);if(v>2)o.push(`${d.n}: ${B.num(v,2)} mL es mucho volumen para una gata. Revisá los datos.`)}return o};
B.proto=()=>{const p=B.get('proto',null);return p&&p.drugs?p:JSON.parse(JSON.stringify(B.PROTO0))};
B.drug=id=>B.proto().drugs.concat(B.proto().emerg||[]).find(d=>d.id===id);
B.mg=(d,w)=>d.d*(d.u==='µg/kg'?0.001:1)*w;          // mg totales
B.vol=(d,w)=>B.mg(d,w)/d.c;                          // mL
/* filas del ejercicio de cálculo para un peso dado */
B.doseRows=(w,ids)=>ids.map(id=>{const d=B.drug(id);if(!d)return null;const a=B.vol(d,w);const ug=d.u==='µg/kg';
 return {l:d.n,s:`${B.num(d.d)} ${d.u} · ${B.num(d.c)} mg/mL`,a,tol:Math.max(0.004,a*0.06),
  how:ug?`${B.num(d.d)} µg × ${B.num(w)} kg = ${B.num(d.d*w,1)} µg = ${B.num(B.mg(d,w),4)} mg ÷ ${B.num(d.c)} mg/mL = ${B.num(a,3)} mL`
        :`${B.num(d.d)} mg × ${B.num(w)} kg = ${B.num(B.mg(d,w),3)} mg ÷ ${B.num(d.c)} mg/mL = ${B.num(a,3)} mL`}}).filter(Boolean);

/* tarjetas de repaso: los errores entran solos. x=[lo que respondió, lo correcto, por qué] */
B.addCard=(id,front,back,src,x)=>{if(x){const l=B.get('errores',{});l[id]={t:src,q:front,r:x[0],c:x[1],e:x[2],d:Date.now(),n:(l[id]?.n||0)+1};B.set('errores',l)}
 const c=B.get('srs',{});if(!c[id])c[id]={f:front,b:back,src,box:1,due:B.dayNum()};else{c[id].box=1;c[id].due=B.dayNum()}B.set('srs',c)};
/* un error se cierra solo si vuelve a responder bien esa pregunta; decir «me la sabía» en una tarjeta no alcanza */
B.acierto=id=>{const l=B.get('errores',{}),x=l[id];if(x&&!x.ok){x.n++;x.ok=Date.now();B.set('errores',l)}};
const DONDE=[[/^u:Unidad (\d)/,m=>'u'+m[1]+':2'],[/^u:Etapa (\d+)/,m=>'e'+m[1]],[/^u:/,()=>'primera'],[/^a3:(.+)/,m=>'atlas:'+m[1]],[/^m3:(.+)/,m=>'modelo:dig.'+m[1]],[/^qx:/,()=>'quirofano'],[/^err:/,()=>'casos'],[/^tejf:/,()=>'tejidos:kast'],[/^tej:/,()=>'tejidos:dq']];
/* todos los errores, con dónde volver a practicarlos. Los anteriores a este registro salen de la tarjeta, sin inventar lo que falta */
B.errores=()=>{const l=B.get('errores',{}),o=Object.entries(l).map(([id,x])=>({id,...x}));
 Object.entries(B.get('srs',{})).forEach(([id,c])=>{if(!l[id]&&c.box===1&&c.src!=='Lo esencial')o.push({id,t:c.src,q:c.f,c:c.b})});
 return o.map(x=>{const h=DONDE.find(([r])=>r.test(x.id));return {...x,ir:h?h[1](x.id.match(h[0])):null}}).sort((a,b)=>(b.d||0)-(a.d||0))};
/* notas por paso */
B.note=(k,v)=>{const n=B.get('notes',{});if(v!=null){if(v.trim())n[k]={t:v,d:Date.now()};else delete n[k];B.set('notes',n)}return n[k]?.t||''};

/* aviso breve */
let tt;B.toast=m=>{let e=B.$('#toast');if(!e){e=document.createElement('div');e.id='toast';e.setAttribute('role','status');document.body.append(e)}e.textContent=m;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,2600)};
/* diálogo propio (alert/confirm no funcionan en el marco) */
B.dialog=(html,btns=[['Cerrar',null]])=>new Promise(res=>{const d=document.createElement('div');d.className='dlg';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');
 d.innerHTML=`<div class="dlgbox">${html}<div class="acts"><span class="sp"></span>${btns.map((b,i)=>`<button class="btn ${i<btns.length-1?'ghost':''}" data-i="${i}">${B.esc(b[0])}</button>`).join('')}</div></div>`;
 document.body.append(d);d.querySelector('.btn:last-child').focus();
 d.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b||e.target===d){d.remove();res(b?btns[+b.dataset.i][1]:null)}});
 d.addEventListener('keydown',e=>{if(e.key==='Escape'){d.remove();res(null)}
  if(e.key==='Tab'){const f=B.$$('button,input,textarea,select,a',d),n=f.indexOf(document.activeElement)+(e.shiftKey?-1:1);if(n<0||n>=f.length){e.preventDefault();f[(n+f.length)%f.length].focus()}}});});
B.copy=async t=>{try{await navigator.clipboard.writeText(t);B.toast('Copiado.')}catch(e){B.toast('No se pudo copiar: seleccioná el texto y copialo a mano.')}};

/* foto real con velo */
B.photo=(k,open)=>{const p=B.PHOTOS[k];if(!p)return'';return `<figure class="photo ${open?'':'veil'}"><img src="${p.src}" alt="${B.esc(p.cap)}" loading="lazy">${open?'':'<button class="veilbtn" data-unveil><span>Foto real de quirófano · tocá para verla</span></button>'}<figcaption>${B.esc(p.cap)}</figcaption></figure>`};
B.refs=r=>r&&r.length?`<p class="src">Fuente: ${r.map(k=>{const x=B.REFS[k];if(!x)return'';const a=x.t.match(/^(\S+) [A-Z.]+ et al\. \((\d{4})\)/),t=B.esc(a?`${a[1]} y col., ${a[2]}`:x.t.split('. ')[0]);return x.u?`<a href="${x.u}" target="_blank" rel="noopener">${t}</a>`:t}).join(' · ')}</p>`:'';
B.tabs=(id,list,cur)=>`<div class="tabs scroll" role="tablist" id="${id}">${list.map(([k,n])=>`<button role="tab" data-tab="${k}" aria-selected="${k===cur}">${n}</button>`).join('')}</div>`;

/* estado que sobrevive a una recarga de la página */
B.hot={};
const snap=()=>window.claude?.hot?.snapshot?.(()=>B.hot);
B.saveHot=snap;

/* navegación por #nombre */
let cur=null,ya=false;
const app=()=>B.$('#app');
// siempre se ve cómo volver: a la unidad, si viniste de una; si no, a la sección
const crumb=(r,pa)=>{const c=B.$('#crumb'),u=B.hot.para===r&&B.hot.from!==r&&!/^[ue]\d+$/.test(r)&&B.hot.from,to=u||pa;c.hidden=!to;if(to)c.innerHTML=`<button ${u==='qx'?'data-open="quirofano:seguir"':`data-go="${to}"`}>← Volver a ${u==='qx'?'la cirugía':/^u\d/.test(u)?'la unidad '+u.slice(1):/^e\d/.test(u)?'la etapa '+u.slice(1):B.esc(B.routes[to].title)}</button>`};
const raiz=r=>B.routes[r].parent?raiz(B.routes[r].parent):r;
B.open=(name,tab,from)=>{B.hot.tab=tab||null;B.hot.from=from||null;B.hot.para=name;B.go(name)};
B.takeTab=()=>{const t=B.hot.tab;B.hot.tab=null;return t};
B.go=name=>{if(location.hash.slice(1)===name)B.show(name);else location.hash=name};
B.show=name=>{
 const r=B.routes[name]?name:'inicio';
 if(cur&&B.routes[cur]?.leave)try{B.routes[cur].leave()}catch(e){console.error('Al salir de '+cur,e)}
 cur=r;B.hot.route=r;snap();
 const pa=B.routes[r].parent,rz=raiz(r);B.$$('header [data-go]').forEach(b=>{b.dataset.go===r||b.dataset.go===rz?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});crumb(r,pa);
 B.pval?.(r);B.antes?.();const m=app();m.innerHTML='';m.dataset.route=r;
 B.routes[r].render(m);B.despues?.(r);
 document.title=(B.routes[r].title?B.routes[r].title+' · ':'')+'Bisturí';
 scrollTo({top:0});if(ya){m.tabIndex=-1;m.focus({preventScroll:true})}ya=true;
};
B.current=()=>cur;
history.scrollRestoration='manual';
/* al redibujar una pantalla, el teclado y el lector siguen en el mismo botón (o en el que ocupa su lugar) */
const bots=()=>B.$$('#app button:not([disabled])');
addEventListener('click',e=>{const b=e.target.closest?.('#app button');if(!b)return;const r=cur,i=bots().indexOf(b),d=b.id?'#'+CSS.escape(b.id):[...b.attributes].filter(a=>a.name.startsWith('data-')).map(a=>`[${a.name}="${CSS.escape(a.value)}"]`).join('');
 setTimeout(()=>{const a=document.activeElement;if(cur!==r||(a&&a!==document.body&&a!==b)||(b.isConnected&&!b.disabled))return;const l=bots();((d&&B.$('#app button'+d+':not([disabled])'))||l[Math.min(i,l.length-1)])?.focus({preventScroll:true})})},true);
addEventListener('hashchange',()=>B.show(location.hash.slice(1)));
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-go],[data-open],[data-unveil]');if(!t)return;
 if(t.dataset.open){const [r,tab]=t.dataset.open.split(':');B.open(r,tab,t.dataset.from);return}
 if(t.dataset.go){e.preventDefault();B.open(t.dataset.go)}
 else{t.parentElement.classList.remove('veil');t.remove()}
});
/* tiempo de estudio: cuenta solo con la app a la vista y alguien tocándola en los últimos dos minutos */
let toque=Date.now();['pointerdown','keydown','wheel','touchmove'].forEach(n=>addEventListener(n,()=>toque=Date.now(),{passive:true,capture:true}));
setInterval(()=>{if(document.visibilityState==='visible'&&Date.now()-toque<12e4){const t=B.get('tiempo',{}),d=B.dayNum();t[d]=(t[d]||0)+15;B.set('tiempo',t)}},15000);
B.boot=()=>{const start=d=>{B.hot=d&&typeof d==='object'?d:{};B.show(location.hash.slice(1)||B.hot.route||'inicio')};
 window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{})};
})();
