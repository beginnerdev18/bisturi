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
B.get=(k,d)=>{try{const v=localStorage.getItem('bisturi.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}};
B.set=(k,v)=>{try{localStorage.setItem('bisturi.'+k,JSON.stringify(v))}catch(e){}};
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
B.proto=()=>{const p=B.get('proto',null);return p&&p.drugs?p:JSON.parse(JSON.stringify(B.PROTO0))};
B.drug=id=>B.proto().drugs.concat(B.proto().emerg||[]).find(d=>d.id===id);
B.mg=(d,w)=>d.d*(d.u==='µg/kg'?0.001:1)*w;          // mg totales
B.vol=(d,w)=>B.mg(d,w)/d.c;                          // mL
/* filas del ejercicio de cálculo para un peso dado */
B.doseRows=(w,ids)=>ids.map(id=>{const d=B.drug(id);if(!d)return null;const a=B.vol(d,w);const ug=d.u==='µg/kg';
 return {l:d.n,s:`${B.num(d.d)} ${d.u} · ${B.num(d.c)} mg/mL`,a,tol:Math.max(0.004,a*0.06),
  how:ug?`${B.num(d.d)} µg × ${B.num(w)} kg = ${B.num(d.d*w,1)} µg = ${B.num(B.mg(d,w),4)} mg ÷ ${B.num(d.c)} mg/mL = ${B.num(a,3)} mL`
        :`${B.num(d.d)} mg × ${B.num(w)} kg = ${B.num(B.mg(d,w),3)} mg ÷ ${B.num(d.c)} mg/mL = ${B.num(a,3)} mL`}}).filter(Boolean);

/* tarjetas de repaso: los errores entran solos */
B.addCard=(id,front,back,src)=>{const c=B.get('srs',{});if(!c[id])c[id]={f:front,b:back,src,box:1,due:B.dayNum()};else{c[id].box=1;c[id].due=B.dayNum()}B.set('srs',c)};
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
B.refs=r=>r&&r.length?`<p class="src">Fuente: ${r.map(k=>{const x=B.REFS[k];if(!x)return'';const t=B.esc(x.t.split('. ')[0]);return x.u?`<a href="${x.u}" target="_blank" rel="noopener">${t}</a>`:t}).join(' · ')}</p>`:'';
B.tabs=(id,list,cur)=>`<div class="tabs scroll" role="tablist" id="${id}">${list.map(([k,n])=>`<button role="tab" data-tab="${k}" aria-selected="${k===cur}">${n}</button>`).join('')}</div>`;

/* estado que sobrevive a una recarga de la página */
B.hot={};
const snap=()=>window.claude?.hot?.snapshot?.(()=>B.hot);
B.saveHot=snap;

/* navegación por #nombre */
let cur=null;
const app=()=>B.$('#app');
// siempre se ve cómo volver: a la unidad, si viniste de una; si no, a la sección
const crumb=(r,pa)=>{const c=B.$('#crumb'),u=(pa==='practicar'||pa==='modelos')&&B.hot.from,to=u||pa;c.hidden=!pa;if(pa)c.innerHTML=`<button ${u==='qx'?'data-open="quirofano:seguir"':`data-go="${to}"`}>← Volver a ${u==='qx'?'la cirugía':u?'la unidad '+u.slice(1):B.esc(B.routes[to].title||'Inicio')}</button>`};
B.open=(name,tab,from)=>{B.hot.tab=tab||null;B.hot.from=from||null;B.go(name)};
B.takeTab=()=>{const t=B.hot.tab;B.hot.tab=null;return t};
B.go=name=>{if(location.hash.slice(1)===name)B.show(name);else location.hash=name};
B.show=name=>{
 const r=B.routes[name]?name:'inicio';
 if(cur&&B.routes[cur]?.leave)try{B.routes[cur].leave()}catch(e){}
 cur=r;B.hot.route=r;snap();
 const pa=B.routes[r].parent;B.$$('header [data-go]').forEach(b=>{b.dataset.go===r||b.dataset.go===pa?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});crumb(r,pa);
 const m=app();m.innerHTML='';m.dataset.route=r;
 B.routes[r].render(m);
 document.title=(B.routes[r].title?B.routes[r].title+' · ':'')+'Bisturí';
 scrollTo({top:0});
};
B.current=()=>cur;
addEventListener('hashchange',()=>B.show(location.hash.slice(1)));
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-go],[data-open],[data-unveil]');if(!t)return;
 if(t.dataset.open){const [r,tab]=t.dataset.open.split(':');B.open(r,tab,t.dataset.from);return}
 if(t.dataset.go){e.preventDefault();B.open(t.dataset.go)}
 else{t.parentElement.classList.remove('veil');t.remove()}
});
B.boot=()=>{const start=d=>{B.hot=d&&typeof d==='object'?d:{};B.show(location.hash.slice(1)||B.hot.route||'inicio')};
 window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{})};
})();
