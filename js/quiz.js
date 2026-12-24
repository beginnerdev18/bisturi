/* Casos clínicos: motor de preguntas (v0.1 ampliado con pacientes, errores críticos, notas y tarjetas) */
(()=>{
const B=window.B,{esc,$}=B;
let st,raf=0,vit;
const fresh=()=>({view:'home',case:'luna',tec:'L',mode:'learn',q:[],i:0,ans:{},sel:null,order:null,done:false,hint:false,P:null,note:false});
const CS=()=>B.CASES[st.case];
const allowed=c=>c.techs||['L','F'];
const steps=()=>CS().S.filter(s=>!s.tec||s.tec===st.tec).map(s=>s.id);
const get=id=>CS().S.find(s=>s.id===id)||Object.values(CS().C||{}).find(c=>c.id===id);
const val=(v,s)=>typeof v==='function'?v(s):v;
const app=()=>$('#app');
const snap=()=>{B.hot.quiz=st;if(st.view==='sim')B.set('quizrun',st);B.saveHot()}; // el caso en curso sobrevive a cerrar la app
const run=()=>{const r=B.get('quizrun',null);return r&&B.CASES[r.case]?r:null};
const pausado=()=>{const r=run();return r?`<div class="nextbar"><div><p class="kick">Caso en pausa</p><b>${esc(B.CASES[r.case].name)}, paso ${r.i+1} de ${r.q.length}</b></div><button class="btn" id="seguir">Seguir</button></div>`:''};
const TYPE={info:'Lectura',mc:'Elegí una',multi:'Elegí varias',order:'Ordená',calc:'Cálculo',hot:'Tocá la ilustración',tray:'Instrumental'};

/* ---------- monitor ---------- */
function vitAt(){let v=CS().V0||B.V0;for(let k=0;k<=st.i&&k<st.q.length;k++){const s=get(st.q[k]);if(s?.vit)v=val(s.vit,st)}return v}
function monitorHTML(v){
 const f=(x,d)=>x==null?'—':B.num(x,d);
 const box=(k,cls,lab,x)=>`<div class="${cls}${(v.al||[]).includes(k)?' al':''}"><small>${lab}</small><b>${x}</b></div>`;
 return `<div class="mon" aria-label="Monitor de signos vitales"><div class="top"><span>${v.co==null?'Paciente despierta':'Anestesia · isoflurano'}</span><span>${esc(CS().name)} · ${B.num(st.P.w,1)} kg</span></div><canvas id="ecg" width="600" height="140" aria-hidden="true"></canvas>
 <div class="vit">${box('hr','c-hr','FC lpm',f(v.hr,0))}${box('sp','c-sp','SpO₂ %',f(v.sp,0))}${box('co','c-co','EtCO₂ mmHg',f(v.co,0))}${box('t','c-t','Temp °C',f(v.t,1))}</div></div>`;
}
function ecg(){
 cancelAnimationFrame(raf);const c=$('#ecg');if(!c)return;const g=c.getContext('2d');const W=c.width,H=c.height;let x=0,py=0,last=performance.now(),ph=0;
 const wave=p=>{p%=1;if(p<.08)return Math.sin(p/.08*Math.PI)*.12;if(p>.14&&p<.17)return -(p-.14)/.03*.15;if(p>=.17&&p<.2)return -.15+(p-.17)/.03*1.15;if(p>=.2&&p<.23)return 1-(p-.2)/.03*1.25;if(p>=.23&&p<.26)return -.25+(p-.23)/.03*.25;if(p>.4&&p<.55)return Math.sin((p-.4)/.15*Math.PI)*.22;return 0};
 g.fillStyle='#04100f';g.fillRect(0,0,W,H);
 if(B.reduced){g.strokeStyle='#4dffa6';g.lineWidth=2.6;g.beginPath();for(let i=0;i<W;i++){const y=H*.55-wave(i/150)*H*.42;i?g.lineTo(i,y):g.moveTo(i,y)}g.stroke();return}
 const draw=t=>{const dt=Math.min(50,t-last);last=t;const speed=W/2400*dt;const hz=(vit.hr||60)/60;
  g.lineWidth=2.6;g.strokeStyle=(vit.al||[]).includes('hr')?'#ff8a70':'#4dffa6';
  for(let s=0;s<speed;s++){ph+=hz*(1/(W/2.4));g.fillStyle='#04100f';g.fillRect(x+1,0,12,H);
   const y=H*.55-wave(ph)*H*.42;if(x>0){g.beginPath();g.moveTo(x-1,py);g.lineTo(x,y);g.stroke()}py=y;x=(x+1)%W}
  raf=requestAnimationFrame(draw)};
 raf=requestAnimationFrame(draw);
}

/* ---------- inicio de casos ---------- */
function home(){
 st.case='luna';const c=CS(),hist=B.get('hist',[]).filter(h=>(h.c||'luna')===c.id).slice(-4).reverse();
 const ids=Object.keys(B.CASES);
 if(!allowed(c).includes(st.tec))st.tec=allowed(c)[0];
 return `<h1 class="pagehead">Casos clínicos</h1><p class="sub">Luna es el caso completo, de la consulta al alta. Las otras cuatro pacientes llegan más adelante; lo que ya hiciste con ellas sigue guardado.</p>${pausado()}
 <div class="pgrid">${ids.map(k=>{const x=B.CASES[k];const ya=k==='luna';return `<button class="pcard" data-case="${k}" aria-pressed="${k===c.id}" ${ya?'':'disabled'}>
  <span class="pvid"><video src="${x.video}" poster="${x.poster}" muted loop playsinline ${B.reduced||!ya?'':'autoplay'} preload="${ya?'metadata':'none'}"></video></span>
  <b>${esc(x.name)}</b><span>${esc(x.line)}</span><em>${ya?esc(x.tag):'Próximamente'}</em></button>`}).join('')}</div>
 <p class="ai-note">Los retratos y sus videos son imágenes generadas con IA para ilustrar cada caso; no son pacientes reales.</p>
 <div class="setup"><section class="panel"><h2>${esc(c.name)}: ${esc(c.title)}</h2><p>${c.blurb}</p>
 <div class="lbl">Técnica quirúrgica</div><div class="choices">
 ${['L','F'].map(t=>{const ok=allowed(c).includes(t);return `<button class="choice" data-tec="${t}" aria-pressed="${st.tec===t}" ${ok?'':'disabled'}><b>${t==='L'?'Línea media ventral':'Flanco izquierdo'}</b><small>${ok?(t==='L'?'Abdomen. Máxima exposición; la de elección en preñez u obesidad.':'Costado. Incisión pequeña y rápida; menos exposición.'):esc(c.noF||'No indicada en esta paciente.')}</small></button>`}).join('')}</div>
 <div class="lbl">Modo</div><div class="choices">
 <button class="choice" data-mode="learn" aria-pressed="${st.mode==='learn'}"><b>Aprender</b><small>Corrección inmediata, explicación, pistas y reintento.</small></button>
 <button class="choice" data-mode="exam" aria-pressed="${st.mode==='exam'}"><b>Examen</b><small>Sin ayudas. La nota y las correcciones van al final.</small></button></div>
 <div class="acts"><button class="btn" id="start">Empezar con ${esc(c.name)}</button><span class="mute">${steps().length} pasos</span></div></section>
 <section class="panel"><h2>Qué vas a practicar</h2><ul class="bul">${c.learn.map(x=>`<li>${x}</li>`).join('')}</ul>
 <p class="mute">Los errores marcados como <b class="critag">crítico</b> valen el triple: son los que en un quirófano real ponen en riesgo a la paciente. Cada error se guarda solo en tus tarjetas de <a href="#repaso">Repasar</a>.</p>
 ${hist.length?`<div class="lbl">Tus últimos intentos</div><ul class="hist">${hist.map(r=>`<li><span>${esc(r.d)} · ${r.tec==='L'?'Línea media':'Flanco'} · ${r.mode==='exam'?'Examen':'Aprender'}${r.cr?` · ${r.cr} crítico${r.cr>1?'s':''}`:''}</span><b class="score">${+r.p||0} %</b></li>`).join('')}</ul>`:''}</section></div>`;
}

/* ---------- caso en curso ---------- */
function sim(){
 const s=get(st.q[st.i]);vit=vitAt();
 const ph=s.f,phs=[...new Set(st.q.map(id=>get(id).f))].sort((a,b)=>a-b);
 const phaseFill=phs.map(k=>{const ids=st.q.filter(id=>get(id).f===k);const d=ids.filter(id=>st.ans[id]).length;return `<div title="${B.PHASES[k]}"><i style="transform:scaleX(${ids.length?d/ids.length:0})"></i></div>`}).join('');
 const a=st.ans[s.id];
 const pts=Object.values(st.ans).filter(x=>x.sc!=null);const pct=pts.length?Math.round(pts.reduce((x,y)=>x+y.sc,0)/pts.length*100):0;
 const nk=st.case+':'+s.id,has=!!B.note(nk);
 return `<h1 class="sr">Caso de ${esc(CS().name)}</h1><div class="sim"><section>
 <div class="simtop"><button class="btn ghost sm" id="pausa">Pausar</button><div class="phases" aria-hidden="true">${phaseFill}</div></div>
 <div class="phname"><span>Fase ${phs.indexOf(ph)+1} de ${phs.length} · <b>${B.PHASES[ph]}</b></span><span>Paso ${st.i+1} de ${st.q.length}${st.mode==='learn'&&pts.length?` · aciertos ${pct} %`:''}</span></div>
 <article class="card" id="card">${stepHTML(s,a)}
 <div class="notebar"><button class="lnk" id="noteb" aria-expanded="${st.note}">${has?'Ver tu nota':'Anotar algo de este paso'}</button>${s.crit?'<span class="critag">paso crítico</span>':''}</div>
 ${st.note?`<label class="notebox"><span class="mute">Tu nota (se guarda sola y sale en el informe para tu docente)</span><textarea id="notetx" rows="3" data-nk="${nk}">${esc(B.note(nk))}</textarea></label>`:''}</article></section>
 <aside class="side">${monitorHTML(vit)}<div class="mini"><div class="mhead"><img src="${CS().poster}" alt=""><h3>Ficha de ${esc(CS().name)}</h3></div><dl>${CS().ficha(st.P)}<dt>Técnica</dt><dd>${st.tec==='L'?'Línea media ventral':'Flanco izquierdo'}</dd><dt>Modo</dt><dd>${st.mode==='learn'?'Aprender':'Examen'}</dd></dl></div></aside></div>`;
}
function stepHTML(s,a){
 const q=val(s.q,st);
 let h=`${s.comp===1?'<span class="tag comp">Complicación</span>':`<span class="tag">${TYPE[s.t]}</span>`}<h2>${esc(q)}</h2>${s.ctx?`<p class="ctx">${esc(val(s.ctx,st))}</p>`:''}`;
 if(s.t==='info')h+=`<div class="info">${s.html(st)}</div>${s.img?B.photo(s.img):''}${B.refs(s.ref)}<div class="acts"><span class="sp"></span><button class="btn" id="next">Continuar</button></div>`;
 else{
  if(s.img&&s.t!=='order'&&s.t!=='calc')h+=B.photo(s.img);
  h+=body(s,a);
  if(st.done&&st.mode==='learn')h+=feedback(s,a);
  if(s.img&&s.t==='order'&&st.done)h+=B.photo(s.img);
  h+=`<div class="acts">${st.mode==='learn'&&!st.done?`<button class="btn ghost" id="hintb">Pista</button>`:''}<span class="sp"></span>${st.done&&st.mode==='learn'&&a&&a.last<1?`<button class="btn ghost" id="retry">Reintentar</button>`:''}${st.done?`<button class="btn" id="next">${st.i+1<st.q.length?'Siguiente':'Ver resultados'}</button>`:`<button class="btn" id="check">${st.mode==='learn'?'Comprobar':'Confirmar'}</button>`}</div>`;
  if(st.mode==='learn'&&!st.done)h+=B.terms(plain([q,s.ctx?val(s.ctx,st):'',...(s.opts?val(s.opts,st).map(o=>val(o.x,st)):s.items||[])].join(' ')));
  if(st.hint&&!st.done)h+=`<div class="hint"><b>Pista:</b> ${esc(hintOf(s))}</div>`;
 }
 return h;
}
function hintOf(s){
 if(s.hint)return val(s.hint,st);
 if(s.t==='order')return `El primer paso es: «${s.items[0]}».`;
 if(s.t==='calc')return 'Multiplicá dosis × peso y dividí entre la concentración. Pasá los µg a mg dividiendo entre 1000.';
 if(s.t==='hot')return 'Mirá las referencias anatómicas marcadas en el dibujo.';
 if(s.t==='tray')return 'Pensá en cada paso: incisión, disección, localizar el útero, pinzar, ligar, cerrar y fijar campos.';
 const n=val(s.opts,st).filter(o=>o.ok).length;return s.t==='multi'?`Hay ${n} respuestas correctas.`:'Descartá primero las opciones que pondrían en riesgo a la paciente.';
}
function body(s){
 const sel=st.sel,done=st.done&&st.mode==='learn';
 if(s.t==='mc'||s.t==='multi'){
  const opts=val(s.opts,st);if(!st.order)st.order=B.shuffle(opts).map(r=>r[1]);
  return `<div class="opts" role="${s.t==='mc'?'radiogroup':'group'}">${st.order.map((i,n)=>{const o=opts[i];const on=s.t==='mc'?sel===i:(sel||[]).includes(i);let c='';if(done){if(o.ok&&on)c='ok';else if(!o.ok&&on)c='bad';else if(o.ok)c='miss'}
   return `<button class="opt ${c}" data-o="${i}" aria-pressed="${on}" ${st.done?'disabled':''}><span class="k">${'ABCDEFGH'[n]}</span><span>${esc(val(o.x,st))}${done&&(on||o.ok)&&o.why?`<span class="why">${esc(o.why)}</span>`:''}${done&&on&&o.crit?'<span class="why critx">Error crítico</span>':''}</span></button>`}).join('')}</div>`;
 }
 if(s.t==='order'){
  if(!st.sel)st.sel=B.shuffle(s.items).map(r=>r[1]);
  return `<ol class="ord">${st.sel.map((i,n)=>`<li class="${done?(i===n?'ok':'bad'):''}"><span class="n">${n+1}</span><span>${esc(s.items[i])}${done&&i!==n?`<small style="display:block;color:var(--mute)">Va en el lugar ${i+1}</small>`:''}</span>${st.done?'':`<button data-up="${n}" aria-label="Subir">▲</button><button data-dn="${n}" aria-label="Bajar">▼</button>`}</li>`).join('')}</ol>`;
 }
 if(s.t==='calc'){
  const v=st.sel||[],rows=val(s.rows,st);
  return `<div class="calc">${rows.map((r,k)=>{const x=parseFloat(String(v[k]||'').replace(',','.'));const ok=Math.abs(x-r.a)<=r.tol;return `<div class="row ${done?(ok?'ok':'bad'):''}"><label for="c${k}"><b>${esc(r.l)}</b><small>${esc(r.s)}</small></label><input id="c${k}" data-c="${k}" inputmode="decimal" placeholder="mL" value="${esc(v[k]||'')}" ${st.done?'disabled':''} autocomplete="off">${done?`<div class="how">${ok?'✔':'✘'} ${esc(r.how)}</div>`:''}</div>`}).join('')}</div>`;
 }
 if(s.t==='hot')return `<div class="hot" id="hot">${s.svg(st)}</div>${done?'':`<p class="ctx" style="margin:0">${sel?`Elegiste la zona <b>${sel.toUpperCase()}</b>.`:'Tocá una de las zonas marcadas.'}</p>`}`;
 if(s.t==='tray'){
  const on=sel||[];
  return `<div class="tray">${s.items.map(id=>{const p=on.includes(id),ok=s.ok.includes(id);let c='';if(done){c=p&&ok?'ok':p&&!ok?'bad':ok?'miss':''}return `<button class="tool ${c}" data-t="${id}" aria-pressed="${p}" ${st.done?'disabled':''}>${B.toolSvg(id)}<span>${B.T[id][0]}</span></button>`}).join('')}</div>`;
 }
 return '';
}
const numOf=x=>parseFloat(String(x||'').replace(',','.'));
function grade(s){
 const sel=st.sel;
 if(s.t==='mc'){const o=val(s.opts,st)[sel];return o&&o.ok?1:0}
 if(s.t==='multi'){const opts=val(s.opts,st),sl=sel||[],good=opts.filter(o=>o.ok).length;const hit=sl.filter(i=>opts[i].ok).length,bad=sl.length-hit;return Math.max(0,(hit-bad)/good)}
 if(s.t==='order')return sel.filter((v,i)=>v===i).length/sel.length;
 if(s.t==='calc'){const rows=val(s.rows,st);return rows.filter((r,k)=>Math.abs(numOf((sel||[])[k])-r.a)<=r.tol).length/rows.length}
 if(s.t==='hot')return sel===s.ok?1:0;
 if(s.t==='tray'){const sl=sel||[],hit=sl.filter(i=>s.ok.includes(i)).length,bad=sl.length-hit;return Math.max(0,(hit-bad)/s.ok.length)}
 return null;
}
/* ¿el error es crítico? paso crítico, opción crítica o dosis 10 veces fuera */
function isCrit(s,sc){
 if(sc>=1)return false;
 if(s.crit)return true;
 if(s.t==='mc'){const o=val(s.opts,st)[st.sel];return !!o?.crit}
 if(s.t==='multi'){const o=val(s.opts,st);return (st.sel||[]).some(i=>o[i].crit)}
 return false;
}
function feedback(s,a){
 const sc=a.last;const cls=sc>=1?'ok':sc>0?'mid':'bad';
 let extra='';
 if(s.t==='hot'&&st.sel)extra=`<p><b>Zona ${st.sel.toUpperCase()}:</b> ${esc(s.why[st.sel])}</p>${st.sel!==s.ok?`<p><b>Zona correcta (${s.ok.toUpperCase()}):</b> ${esc(s.why[s.ok])}</p>`:''}`;
 if(s.t==='tray'){const sl=st.sel||[];const miss=s.ok.filter(i=>!sl.includes(i)),bad=sl.filter(i=>!s.ok.includes(i));extra=(miss.length?`<p><b>Faltó:</b> ${miss.map(i=>B.T[i][0]).join(', ')}.</p>`:'')+(bad.length?`<p><b>Sobra:</b> ${bad.map(i=>B.T[i][0]+' ('+B.T[i][1]+')').join(' · ')}</p>`:'')}
 const crit=a.crit&&sc<1?`<p class="critline"><b>Error crítico.</b> ${esc(val(s.critWhy,st)||'En un quirófano real, esta decisión pone en riesgo a la paciente.')}</p>`:'';
 return `<div class="fb ${cls}" role="status"><h3>${sc>=1?'¡Correcto!':sc>0?'Casi: revisá lo marcado':'Incorrecto'}</h3>${crit}${extra}<p>${esc(val(s.exp,st))}</p>${sc<1&&typeof s.comp==='string'&&a.sc<1?'<p><b>⚠ Este error tiene consecuencias:</b> más adelante vas a enfrentar una complicación.</p>':''}${B.refs(s.ref)}</div>`;
}

/* ---------- resultados ---------- */
function results(){
 const ids=st.q.filter(id=>get(id).t!=='info');
 const w=id=>get(id).crit||st.ans[id]?.crit?3:1;
 const tw=ids.reduce((x,id)=>x+w(id),0);
 const p=Math.round(ids.reduce((x,id)=>x+(st.ans[id]?.sc??0)*w(id),0)/tw*100);
 const byP=B.PHASES.map((n,k)=>{const xs=ids.filter(id=>get(id).f===k);return [n,xs.length?Math.round(xs.reduce((x,id)=>x+(st.ans[id]?.sc??0),0)/xs.length*100):null]}).filter(x=>x[1]!=null);
 const errs=ids.filter(id=>(st.ans[id]?.sc??0)<1).map(get);
 const crits=ids.filter(id=>st.ans[id]?.crit);
 const comps=st.q.filter(id=>get(id).comp===1).length;
 const R=88,L=2*Math.PI*R;
 const msg=crits.length?`${crits.length} error${crits.length>1?'es críticos':' crítico'}: repasalo antes de operar`:p>=90?'Muy buen resultado en este caso':p>=75?'Buen resultado. Repasá los errores y volvé a intentarlo':p>=60?'Vas bien, pero hay pasos clave por reforzar':'Toca repasar: usá el modo Aprender y leé las fuentes';
 return `<h1 class="pagehead">${esc(msg)}</h1><p class="sub">${esc(CS().name)} · ${st.tec==='L'?'Línea media ventral':'Flanco izquierdo'} · modo ${st.mode==='exam'?'Examen':'Aprender'} · ${ids.length} preguntas. Mide lo que decidiste acá, no tu preparación para operar${comps?` · ${comps} complicaci${comps>1?'ones':'ón'} provocada${comps>1?'s':''}`:''}</p>
 <div class="res"><section class="panel"><svg class="ring" viewBox="0 0 200 200" aria-label="Nota ${p} por ciento"><circle cx="100" cy="100" r="${R}" fill="none" stroke="var(--steel)" stroke-width="16"/><circle cx="100" cy="100" r="${R}" fill="none" stroke="${crits.length?'var(--bad)':'var(--acc)'}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${L*p/100} ${L}" transform="rotate(-90 100 100)"/><text x="100" y="112" text-anchor="middle" font-family="Inter" font-weight="700" font-size="44" fill="var(--ink)">${p}%</text></svg>
 <div class="safety ${crits.length?'bad':'ok'}"><b>Seguridad de la paciente</b><span>${crits.length?`${crits.length} decisi${crits.length>1?'ones':'ón'} crítica${crits.length>1?'s':''} equivocada${crits.length>1?'s':''}. En la nota pesan el triple.`:'Ningún error crítico.'}</span></div>
 <div class="pbars">${byP.map(([n,v])=>`<div class="r"><span>${n}</span><div class="t"><i style="width:${v}%"></i></div><b>${v}%</b></div>`).join('')}</div>
 <div class="acts"><button class="btn" id="again">Repetir</button>${allowed(CS()).length>1?`<button class="btn ghost" id="other">Probar ${st.tec==='L'?'flanco':'línea media'}</button>`:''}<button class="btn ghost" id="report">Copiar informe para tu docente</button><button class="btn ghost" id="tocases">Volver a casos</button></div></section>
 <section class="panel"><h2>Repaso de errores (${errs.length})</h2>${errs.length?`<p class="mute">Ya están en tus tarjetas de <a href="#repaso">Repasar</a>.</p><div class="errs">${errs.map(s=>{const a=st.ans[s.id];return `<details><summary>${a?.crit?'<span class="critag">crítico</span> ':''}${s.comp===1?'⚠ ':''}${esc(val(s.q,st))} · ${Math.round((a?.sc??0)*100)} %</summary>${correctOf(s)}<p>${esc(val(s.exp,st))}</p>${B.refs(s.ref)}</details>`}).join('')}</div>`:'<p>No tuviste errores en este intento.</p>'}</section></div>`;
}
// lo que respondió, en palabras, para el registro de errores
function respOf(s){const x=st.sel;
 if(s.t==='mc'||s.t==='multi')return [].concat(x).map(i=>val(val(s.opts,st)[i].x,st)).join(' · ');
 if(s.t==='order')return x.map((v,i)=>`${i+1}. ${s.items[v]}`).join(' · ');
 if(s.t==='calc')return val(s.rows,st).map((r,k)=>`${r.l}: ${x?.[k]||'vacío'}`).join(' · ');
 if(s.t==='hot')return 'Zona '+x.toUpperCase();
 return x.map(i=>B.T[i][0]).join(', ')}
function correctOf(s){
 if(s.t==='mc'||s.t==='multi')return `<p><b>Correcto:</b> ${val(s.opts,st).filter(o=>o.ok).map(o=>esc(val(o.x,st))).join(' · ')}</p>`;
 if(s.t==='order')return `<ol>${s.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`;
 if(s.t==='calc')return val(s.rows,st).map(r=>`<p>${esc(r.how)}</p>`).join('');
 if(s.t==='hot')return `<p><b>Correcto (${s.ok.toUpperCase()}):</b> ${esc(s.why[s.ok])}</p>`;
 if(s.t==='tray')return `<p><b>Bandeja correcta:</b> ${s.ok.map(i=>B.T[i][0]).join(', ')}</p>`;
 return '';
}
const plain=h=>String(h).replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
function report(){
 const ids=st.q.filter(id=>get(id).t!=='info');
 const lines=[`Bisturí · informe de práctica`,`Paciente: ${CS().name} (${B.num(st.P.w,1)} kg) · ${st.tec==='L'?'línea media':'flanco'} · ${st.mode==='exam'?'examen':'aprender'}`,`Fecha: ${new Date().toLocaleString('es')}`,''];
 ids.forEach(id=>{const s=get(id),a=st.ans[id];const n=B.note(st.case+':'+id);
  lines.push(`${(a?.sc??0)>=1?'✔':'✘'}${a?.crit?' [CRÍTICO]':''} ${plain(val(s.q,st))} (${Math.round((a?.sc??0)*100)} %)`);if(n)lines.push(`   Nota: ${n}`)});
 return lines.join('\n');
}

/* ---------- render y acciones ---------- */
function decorateHot(){
 const s=get(st.q[st.i]);if(st.view!=='sim'||s?.t!=='hot')return;
 B.$$('#hot [data-z]').forEach(z=>{z.setAttribute('tabindex',st.done?'-1':'0');z.setAttribute('role','button');z.setAttribute('aria-label','Zona '+z.dataset.z.toUpperCase());z.classList.toggle('sel',z.dataset.z===st.sel);if(st.done&&st.mode==='learn'){z.classList.toggle('ok',z.dataset.z===s.ok);z.classList.toggle('bad',z.dataset.z===st.sel&&st.sel!==s.ok)}});
}
function render(){
 cancelAnimationFrame(raf);
 const m=app();if(B.current()!=='casos')return;
 if(st.view==='sim'&&!st.P)st.view='home';
 m.innerHTML=st.view==='sim'?sim():st.view==='res'?results():home();
 if(st.view==='sim'){ecg();decorateHot()}
 snap();
}
async function begin(){
 if(run()&&!await B.dialog('<h2>¿Empezar otro caso?</h2><p>Tenés uno en pausa. Si empezás de nuevo, se pierde ese avance.</p>',[['Cancelar',null],['Empezar de nuevo',1]]))return;
 const c=CS();st.P=c.gen?c.gen():{w:3.2};st.q=steps();st.i=0;st.ans={};resetStep();st.view='sim';render();scrollTo({top:0})}
function resetStep(){st.sel=null;st.order=null;st.done=false;st.hint=false;st.note=false}
function check(){
 const s=get(st.q[st.i]);
 if(st.sel==null||(Array.isArray(st.sel)&&!st.sel.length&&s.t!=='order')){B.toast('Primero elegí una respuesta.');return}
 const sc=grade(s);const first=!st.ans[s.id];
 if(first){st.ans[s.id]={sc,resp:st.sel,crit:isCrit(s,sc)};
  const eid=`err:${st.case}:${s.id}`,bien=plain(correctOf(s));
  if(sc<1)B.addCard(eid,plain(val(s.q,st)),bien+' — '+plain(val(s.exp,st)),CS().name,[plain(respOf(s)),bien,plain(val(s.exp,st))]);else B.acierto(eid);
  if(sc<1&&typeof s.comp==='string'){const c=CS().C?.[s.comp];if(c&&!st.q.includes(c.id)){if(c.end)st.q.push(c.id);else st.q.splice(st.i+1,0,c.id)}}}
 st.ans[s.id].last=sc;
 st.done=true;
 if(st.mode==='exam'){next();return}
 render();$('#card .fb')?.scrollIntoView({behavior:B.reduced?'auto':'smooth',block:'nearest'});
}
function next(){
 if(st.i+1>=st.q.length){finish();return}
 st.i++;resetStep();render();$('#card')?.scrollIntoView({behavior:B.reduced?'auto':'smooth',block:'start'});
}
function finish(){
 const ids=st.q.filter(id=>get(id).t!=='info');const w=id=>get(id).crit||st.ans[id]?.crit?3:1;const tw=ids.reduce((x,id)=>x+w(id),0);
 const p=Math.round(ids.reduce((x,id)=>x+(st.ans[id]?.sc??0)*w(id),0)/tw*100);
 const cr=ids.filter(id=>st.ans[id]?.crit).length;
 const h=B.get('hist',[]);h.push({c:st.case,d:new Date().toLocaleDateString('es',{day:'numeric',month:'short'}),tec:st.tec,mode:st.mode,p,cr});B.set('hist',h.slice(-40));B.intento('caso:'+st.case,'Caso de '+CS().name,p);
 const done=B.get('casesDone',{});done[st.case]=Math.max(done[st.case]||0,p);B.set('casesDone',done);
 B.prog('casos',Object.keys(done).length/Object.keys(B.CASES).length);
 B.set('quizrun',null);st.view='res';render();scrollTo({top:0});
}

document.addEventListener('click',e=>{
 if(B.current()!=='casos')return;
 const t=e.target.closest('button,[data-z]');if(!t||t.dataset.go||t.hasAttribute('data-unveil'))return;
 if(t.dataset.case){st.case=t.dataset.case;render();return}
 if(t.dataset.tec){st.tec=t.dataset.tec;render();return}
 if(t.dataset.mode){st.mode=t.dataset.mode;render();return}
 if(t.id==='start'||t.id==='again')return begin();
 if(t.id==='other'){st.tec=st.tec==='L'?'F':'L';return begin()}
 if(t.id==='report'){B.copy(report());return}
 if(t.id==='pausa'){snap();st.view='home';render();scrollTo({top:0});B.toast('Guardado. Seguís cuando quieras.');return}
 if(t.id==='seguir'){st=Object.assign(fresh(),run());render();scrollTo({top:0});return}
 if(t.id==='tocases'){st.view='home';render();return}
 if(st.view!=='sim')return;
 const s=get(st.q[st.i]);
 if(t.id==='noteb'){st.note=!st.note;render();$('#notetx')?.focus();return}
 if(t.id==='next'){if(s.t==='info'&&!st.ans[s.id])st.ans[s.id]={sc:null};return next()}
 if(t.id==='check')return check();
 if(t.id==='retry'){const o=st.order;resetStep();st.order=o;render();return}
 if(t.id==='hintb'){st.hint=true;render();return}
 if(st.done)return;
 if(t.dataset.o!=null){const i=+t.dataset.o;if(s.t==='mc')st.sel=i;else{const a=st.sel||[];st.sel=a.includes(i)?a.filter(x=>x!==i):[...a,i]}render();return}
 if(t.dataset.up!=null||t.dataset.dn!=null){const n=+(t.dataset.up??t.dataset.dn),m=t.dataset.up!=null?n-1:n+1;if(m<0||m>=st.sel.length)return;[st.sel[n],st.sel[m]]=[st.sel[m],st.sel[n]];render();B.$(`[data-${t.dataset.up!=null?'up':'dn'}="${m}"]`)?.focus();return}
 if(t.dataset.t){const a=st.sel||[],id=t.dataset.t;st.sel=a.includes(id)?a.filter(x=>x!==id):[...a,id];render();return}
 if(t.dataset.z){st.sel=t.dataset.z;render();return}
});
document.addEventListener('keydown',e=>{if(B.current()==='casos'&&(e.key==='Enter'||e.key===' ')&&e.target.dataset?.z){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
document.addEventListener('input',e=>{if(B.current()!=='casos')return;
 if(e.target.dataset.c!=null){const a=st.sel||[];a[+e.target.dataset.c]=e.target.value;st.sel=a;snap()}
 if(e.target.dataset.nk){B.note(e.target.dataset.nk,e.target.value)}});

B.routes.casos={title:'Casos clínicos',
 render(){const h=B.hot.quiz;st=Object.assign(fresh(),st||{},h&&!st?h:{});if(!B.CASES[st.case])st.case='luna';if(B.takeTab()==='seguir'&&run())st=Object.assign(fresh(),run());render()},
 leave(){cancelAnimationFrame(raf);if(st?.view==='res')st.view='home'}};
B.quiz={texto(id){const s=B.CASES.luna.S.find(x=>x.id===id);return s&&!s.rows&&s.t!=='hot'?[plain(val(s.q,st)),plain(correctOf(s))+' — '+plain(val(s.exp,st))]:null},start(c){st=Object.assign(fresh(),{case:c});B.go('casos')}};
})();
