/* Primero la red, así siempre se ve la última versión; sin internet, la copia guardada.
   shortcut: los audios y videos no se guardan (4,5 MB); agregarlos si hace falta la narración sin internet. */
const C='bisturi-2';
const F=['./','manifest.webmanifest','css/base.css','css/app.css','vendor/three.min.js',
 ...['core','base','caso-luna','casos','quiz','quirofano','modelos','atlas3d','tecnica','tejidos','roles','repaso','ajustes','aprender','main'].map(x=>`js/${x}.js`),
 ...['CatSurgery','CatSurgery1','CatSurgery2','CatSurgery3','Cat_gassed','Intubated_Cat','Intubated_cat_2','Kastration-katze','Kastrierhaken','Spay_1','cicatriz','grip_lapiz','grip_palma','grip_porta','nudo_a','nudo_b','porta','tatuaje'].map(x=>`img/${x}.jpg`),
 ...['atlas','organos','gata-lateral','gata-ventral','luna','canela','mora','nube','pelusa','p-anestesia','p-ayudante','p-quirofano','p-sutura','p-tejidos'].map(x=>`media/${x}.jpg`),
 'audio/narracion.json','icons/icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bisturi-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url),fuente=/^fonts\.(googleapis|gstatic)\.com$/.test(u.host);
 if(r.method!=='GET'||r.headers.has('range')||(u.origin!==location.origin&&!fuente))return;
 if(fuente){e.respondWith(caches.open(C).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{c.put(r,x.clone());return x}))));return}
 e.respondWith(fetch(r).then(x=>{if(x.ok&&!/\.(mp3|mp4)$/.test(u.pathname)){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(r.mode==='navigate'?'./':r,y)))}return x})
  .catch(()=>caches.match(r.mode==='navigate'?'./':r,{ignoreSearch:true}).then(h=>h||Response.error())));
});
