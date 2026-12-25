/* Primero la copia guardada: abre al instante aunque la señal sea mala. Cada versión se baja entera y aparte, así nunca se mezclan archivos.
   Al publicar hay que subir el número de C; si no, nadie recibe los cambios. */
/* shortcut: la narración y los videos no se guardan (4,5 MB); agregarlos si hace falta la narración sin internet. */
const C='bisturi-5';
const F=['./','manifest.webmanifest','css/base.css','css/app.css','css/ruta.css','css/diseno.css','css/quirofano.css','fuentes/inter.woff','fuentes/poppins.woff','vendor/three.min.js',
 ...['core','base','caso-luna','casos','pacientes','quiz','quirofano','campo3d','modelos','atlas3d','tecnica','tejidos','roles','repaso','ajustes','aprender','ruta','ruta2','ruta3','fichas','guia','main','arranque'].map(x=>`js/${x}.js`),
 ...['CatSurgery','CatSurgery1','CatSurgery2','CatSurgery3','Cat_gassed','Intubated_Cat','Intubated_cat_2','Kastration-katze','Kastrierhaken','Spay_1','cicatriz','grip_lapiz','grip_palma','grip_porta','nudo_a','nudo_b','porta','tatuaje'].map(x=>`img/${x}.jpg`),
 ...['atlas','organos','gata-lateral','gata-ventral','luna','canela','mora','nube','pelusa','p-anestesia','p-ayudante','p-quirofano','p-sutura','p-tejidos'].map(x=>`media/${x}.jpg`),
 ...['adson','alba','backhaus','balde','bisturi','gasa','grasa','hemo','intestino','mano','mayo','membrana','metz','musculo','omento','ovario','piel','porta','rinon','snook','tela','tinta','utero'].map(x=>`qx/${x}.webp`),
 ...['corte','gasa','pinza','rasga','sala','tijera','tomar'].map(x=>`qx/${x}.mp3`),
 'audio/narracion.json','icons/icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bisturi-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||r.headers.has('range')||u.origin!==location.origin)return;
 const k=r.mode==='navigate'?'./':r;
 e.respondWith(caches.open(C).then(c=>c.match(k,{ignoreSearch:true}).then(h=>h||fetch(r).then(x=>{if(x.ok&&!/\.(mp3|mp4)$/.test(u.pathname))e.waitUntil(c.put(k,x.clone()));return x}))));
});
