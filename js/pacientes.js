/* Pacientes y sesiones: todo lo que se hace con Luna queda en una sesión con fecha. Las demás se conservan, bloqueadas. */
(()=>{
const B=window.B;
B.fecha=ms=>new Date(ms).toLocaleDateString('es',{day:'numeric',month:'short'});
B.PACIENTES={luna:{id:'luna',n:'Luna',foto:'media/luna.jpg',act:1,especie:'Felina',raza:'Doméstica de pelo corto',edad:'7 meses',sexo:'Hembra entera',peso:'3,2 kg',cc:'5 de 9',
  motivo:'Esterilización electiva',ant:['Triple felina y rabia al día','Desparasitada hace un mes','Sin cirugías ni anestesias anteriores','Vive dentro de la casa'],riesgos:['Es chica: pierde calor rápido','La laringe de los gatos se irrita con facilidad al intubar','Se asusta con extraños, y el estrés altera sus signos']}};
['canela','mora','nube','pelusa'].forEach(k=>{const c=B.CASES[k];B.PACIENTES[k]={id:k,n:c.name,foto:c.poster,especie:'Felina',raza:'Doméstica',edad:c.line.split(' · ')[0],sexo:'Hembra entera',linea:c.line,act:0}});

/* pac = {luna:{ses:[{id,ini,fin,et:{1:{p,d}},d:{…datos de cada etapa}}]}} */
const nueva=n=>({id:n,ini:Date.now(),fin:null,et:{},d:{}});
const todo=()=>{const t=B.get('pac',{});if(!Array.isArray(t.luna?.ses)||!t.luna.ses.length){const s=nueva(1),v=B.get('check',null);
  // el checklist viejo era uno solo para todas: pasa a la primera sesión de Luna
  if(v&&Object.keys(v).length)s.d.chk=v;t.luna={ses:[s]}}return t};
B.sesiones=()=>todo().luna.ses;
B.ses=()=>{const l=B.sesiones(),s=l[l.length-1];s.et=s.et||{};s.d=s.d||{};return s};
const escribe=f=>{const t=todo(),l=t.luna.ses,s=l[l.length-1];s.et=s.et||{};s.d=s.d||{};f(s,l);return B.set('pac',t)};
B.sesD=(k,v)=>{if(v===undefined)return B.ses().d[k];return escribe(s=>{s.d[k]=v})};
B.etapaDe=n=>B.ses().et[n];
B.etapaLista=(n,nombre,p)=>{const antes=B.etapaDe(n);escribe(s=>{s.et[n]={p:Math.max(p,s.et[n]?.p||0),u:p,d:Date.now()}});B.intento('e'+n,`Etapa ${n}: ${nombre}`,p);return !antes};
B.sesNueva=()=>escribe((s,l)=>{s.fin=Date.now();l.push(nueva(s.id+1));if(l.length>12)l.shift()}); // shortcut: guarda las últimas 12 sesiones; ampliar si hace falta más historial
})();
