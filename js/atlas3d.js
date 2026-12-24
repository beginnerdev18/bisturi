/* Atlas 3D: abdomen de la gata en Three.js (r187 recortado en vendor/three.min.js, cargado solo al entrar). Ejes: +x = izquierda de la gata, +y = dorsal, +z = craneal (1 unidad ≈ 1 cm) */
(()=>{
const B=window.B,{esc}=B;
const URL3='vendor/three.min.js';
let loading=null,A=null;
const load=()=>loading||(loading=new Promise((res,rej)=>{if(window.THREE)return res();const s=document.createElement('script');s.src=URL3;s.onload=res;s.onerror=()=>{loading=null;rej()};document.head.appendChild(s)}));

/* ---------- estructuras ---------- */
const L={rep:'Útero y ovarios',vas:'Vasos',uri:'Riñones y vejiga',dig:'Digestivo',hue:'Huesos',piel:'Pared e incisiones'};
const INFO={
 ovI:['Ovario izquierdo','Pequeño (≈1 cm), color crema, caudal al riñón izquierdo. Queda más caudal y suele ser más fácil de exteriorizar que el derecho.','Sacalo completo: si queda tejido ovárico, la gata vuelve a entrar en celo (síndrome de ovario remanente).'],
 ovD:['Ovario derecho','Caudal al riñón derecho, que está más craneal que el izquierdo: por eso el ovario derecho queda más profundo.','En línea media es el más difícil de alcanzar: ampliá la incisión hacia craneal si no sale.'],
 suI:['Ligamento suspensorio izquierdo','Banda blanca que une el ovario con la pared dorsal, cerca de la última costilla.','Hay que estirarlo o romperlo con el dedo para exteriorizar el ovario. Es el momento más doloroso: mirá el monitor.'],
 suD:['Ligamento suspensorio derecho','Igual que el izquierdo, pero más craneal.','Tensión suave y sostenida hacia caudal; un tirón brusco desgarra los vasos ováricos.'],
 cuI:['Cuerno uterino izquierdo','Tubo liso y rosado pálido que va del ovario al cuerpo del útero. En la gata son largos y rectos.','Lo buscás con el gancho de Snook, pegado a la pared, y lo seguís hasta el ovario.'],
 cuD:['Cuerno uterino derecho','Simétrico al izquierdo; sale de la bifurcación hacia el ovario derecho.','Para encontrarlo seguí el cuerno izquierdo hasta la bifurcación y subí por el otro.'],
 cue:['Cuerpo del útero','Corto (≈2 cm), entre la bifurcación y el cérvix, dorsal a la vejiga.','Se liga justo craneal al cérvix: más caudal arriesgás los uréteres; más craneal deja un muñón largo.'],
 cer:['Cérvix','Engrosamiento firme entre el cuerpo uterino y la vagina, dentro o al borde de la pelvis.','Es tu referencia caudal para la ligadura del cuerpo.'],
 vag:['Vagina','Continúa al cérvix dentro de la pelvis, dorsal a la uretra.','No se toca en la ovariohisterectomía.'],
 anI:['Ligamento ancho izquierdo','Membrana que cuelga el útero de la pared dorsal. Lleva grasa y los vasos uterinos.','Se rompe con el dedo antes de ligar el cuerpo. En celo o preñez sus vasos crecen: ligalos.'],
 anD:['Ligamento ancho derecho','Membrana del lado derecho, con grasa y vasos.','Igual que el izquierdo.'],
 prI:['Ligamento propio del ovario','Une el ovario con la punta del cuerno. Corre por el borde del mesovario.','La pinza más cercana al ovario va entre este ligamento y el pedículo, sin tocar el ovario.'],
 ao:['Aorta abdominal','Arteria principal, ventral a la columna y algo a la izquierda.','De ella salen las arterias ováricas que forman el pedículo.'],
 cvc:['Vena cava caudal','Vena principal, a la derecha de la aorta.','Recibe la vena ovárica derecha directamente.'],
 aoI:['Arteria ovárica izquierda','Sale de la aorta y llega al ovario dentro del pedículo.','Es lo que ligás en el pedículo ovárico. Si se suelta, se retrae hacia el riñón y sangra dentro del abdomen.'],
 aoD:['Arteria ovárica derecha','Simétrica, de la aorta al ovario derecho.','Mismo cuidado: el muñón derecho queda más profundo y cuesta recuperarlo.'],
 voI:['Vena ovárica izquierda','Desemboca en la vena renal izquierda (no directo en la cava).','Por eso un sangrado del pedículo izquierdo puede venir de cerca del riñón.'],
 voD:['Vena ovárica derecha','Desemboca directamente en la vena cava caudal.','—'],
 vrI:['Vena renal izquierda','Del riñón izquierdo a la cava; recibe la vena ovárica izquierda.','Ubicala en el atlas para entender el sangrado del pedículo izquierdo.'],
 auI:['Arteria y vena uterinas','Corren a cada lado del cuerpo y los cuernos, dentro del ligamento ancho.','Se incluyen en la ligadura del cuerpo. En celo y preñez están muy grandes.'],
 riI:['Riñón izquierdo','Más caudal que el derecho. El ovario izquierdo queda justo caudal a él.','Referencia para encontrar el ovario y su ligamento suspensorio.'],
 riD:['Riñón derecho','Más craneal, junto al hígado.','Por eso el ovario derecho está más profundo.'],
 urI:['Uréteres','Del riñón a la vejiga, dorsales, pasando cerca del cérvix.','Una ligadura del cuerpo demasiado caudal puede atraparlos.'],
 vej:['Vejiga','Ventral y caudal. Llena, sube al campo y tapa el útero.','Que la gata orine antes de la cirugía. Al cortar la línea alba cerca del pubis, cuidado con ella.'],
 col:['Colon descendente','Dorsal y a la izquierda, termina en el recto, dorsal al útero.','Puede confundirse con el cuerno si sacás algo grueso y oscuro con el gancho.'],
 duo:['Duodeno descendente','A la derecha, con el páncreas en su mesenterio.','En el lado derecho, el gancho puede traer duodeno: devolvelo y buscá de nuevo.'],
 hig:['Hígado','Ocupa la parte craneal del abdomen, contra el diafragma. Su lóbulo caudado toca el riñón derecho.','No aparece en una esterilización de rutina: si lo ves, estás demasiado craneal.'],
 est:['Estómago','A la izquierda, detrás del hígado.','Vacío casi no llega al campo. Lleno, estorba y aumenta el riesgo de regurgitación.'],
 mes:['Vasos del mesenterio','Se abren en abanico desde un tronco central hacia el intestino.','Es la pista para no confundirte: si lo que sacaste tiene vasos en abanico, es intestino y no un cuerno.'],
 int:['Intestino delgado','Asas en el centro del abdomen ventral.','Es lo primero que sale si el gancho pasa por el centro y no pegado a la pared.'],
 baz:['Bazo','Lado izquierdo, pegado a la pared, craneal.','En el flanco izquierdo y en línea media craneal puede aparecer: no lo confundas con nada ni lo pinchés.'],
 col2:['Columna lumbar','Las vértebras marcan el techo del abdomen.','—'],
 cos:['Última costilla','Límite craneal del triángulo del flanco.','Referencia para la incisión del flanco.'],
 cost:['Costillas','La gata tiene 13 pares. Acá se ven las últimas.','Palpá la última: es el límite craneal del flanco.'],
 tro:['Trocánter mayor del fémur','Saliente ósea que se palpa al costado de la cadera.','Es el tercer punto del triángulo del flanco.'],
 omb:['Ombligo','Cicatriz pequeña en la línea media.','Es la referencia craneal para ubicar la incisión de línea media.'],
 pel:['Pelvis','Encierra el cérvix, la vagina y la uretra.','El pubis marca el final caudal de la línea media.'],
 pie:['Pared abdominal (transparente)','La piel y los músculos, aquí transparentes.','Mostrá los abordajes: la línea media (tercio medio) y el triángulo del flanco izquierdo.'],
 lm:['Incisión de línea media','Tercio medio entre el ombligo y el pubis, 2–3 cm.','Mirá en la vista «Mesa» que el ovario derecho queda craneal a la incisión.'],
 fl:['Incisión de flanco','Centro del triángulo entre la última costilla, la cresta ilíaca y el trocánter.','Queda justo sobre el ovario y el cuerno izquierdos.']
};
const IDS={rep:['ovI','ovD','prI','suI','suD','cuI','cuD','cue','cer','vag','anI','anD'],vas:['ao','cvc','aoI','aoD','voI','voD','vrI','auI'],uri:['riI','riD','urI','vej'],dig:['hig','est','duo','int','mes','col','baz'],hue:['col2','cos','cost','pel','tro'],piel:['omb','lm','fl']};
function build(){
 const T=window.THREE,g=new T.Group(),meshes=[];
 const V=a=>new T.Vector3(...a);
 const mat=(c,o={})=>new T.MeshPhysicalMaterial(Object.assign({color:c,roughness:.42,clearcoat:.45,clearcoatRoughness:.4,vertexColors:true},o));
 // moteado por vértice: el tejido real nunca es de un color plano
 const noise=(x,y,z)=>Math.sin(x*3.1+y*1.7)*Math.sin(y*2.9-z*2.3)*.5+Math.sin(z*5.3+x*4.1)*Math.sin(y*6.1+z*3.7)*.3+Math.sin(x*11+z*9)*Math.sin(y*12)*.2;
 const tint=(geo,k)=>{const p=geo.attributes.position,c=[];for(let i=0;i<p.count;i++){const n=1+noise(p.getX(i),p.getY(i),p.getZ(i))*k;c.push(n,n*(1-k*.25),n*(1-k*.25))}geo.setAttribute('color',new T.Float32BufferAttribute(c,3));return geo};
 const add=(geo,m,id,layer,o={})=>{tint(geo,o.k??.12);const me=new T.Mesh(geo,m);if(o.pos)me.position.set(...o.pos);if(o.scale)me.scale.set(...o.scale);if(o.rot)me.rotation.set(...o.rot);me.userData={id,layer,a:o.a?V(o.a):null};g.add(me);meshes.push(me);return me};
 // tubo de grosor variable: r es número o función de t (0..1); fl aplana la sección
 const tube=(pts,r,m,id,layer,o={})=>{const cu=new T.CatmullRomCurve3(pts.map(V)),n=o.seg||60,w=o.w||14,fr=cu.computeFrenetFrames(n,false),pos=[],idx=[],R=typeof r==='function'?r:()=>r,fl=o.fl||1;
  for(let i=0;i<=n;i++){const t=i/n,c=cu.getPointAt(t),q=R(t);for(let j=0;j<=w;j++){const a=j/w*Math.PI*2,x=Math.cos(a)*q,y=Math.sin(a)*q*fl,N=fr.normals[i],Bn=fr.binormals[i];pos.push(c.x+N.x*x+Bn.x*y,c.y+N.y*x+Bn.y*y,c.z+N.z*x+Bn.z*y)}}
  for(let i=0;i<n;i++)for(let j=0;j<w;j++){const a=i*(w+1)+j,b=a+w+1;idx.push(a,b,a+1,b,b+1,a+1)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
  return add(geo,m,id,layer,Object.assign({a:cu.getPointAt(o.at??.5).toArray()},o))};
 // esfera deformada punto por punto
 const blob=(fn,m,id,layer,o={})=>{const geo=new T.SphereGeometry(1,o.d||40,o.d?o.d*.7|0:28),p=geo.attributes.position;for(let i=0;i<p.count;i++){const v=fn(p.getX(i),p.getY(i),p.getZ(i));p.setXYZ(i,...v)}geo.computeVertexNormals();return add(geo,m,id,layer,Object.assign({a:o.pos},o))};
 // punta redondeada para que los tubos no terminen cortados
 const cap=(base,a=.06,b=.06)=>t=>base*Math.min(1,Math.sqrt(Math.min(1,t/a+.02)),Math.sqrt(Math.min(1,(1-t)/b+.02)));

 const mU=mat(0xe39a90),mO=mat(0xeed09a,{roughness:.5}),mLig=mat(0xf1e6d6,{roughness:.65,clearcoat:.15}),mA=mat(0xb0352c),mVe=mat(0x4c5688),mK=mat(0x8a4034),mBl=mat(0xe9c9a0,{transparent:true,opacity:.88}),mCol=mat(0xb98a72),mDuo=mat(0xd99f86),mInt=mat(0xe2ab98),mSp=mat(0x742c3f),mLiv=mat(0x7c3529),mSt=mat(0xd6a08c),mBone=mat(0xeae0cc,{clearcoat:0,roughness:.85}),mUr=mat(0xf0dcb4);
 const mFat=mat(0xffdfb0,{transparent:true,opacity:.38,side:T.DoubleSide,depthWrite:false,roughness:.6});

 // --- huesos: T11–T13, L1–L7, sacro y primeras caudales
 const vert=(z,len,s,lumbar)=>{const o={k:.06,a:[0,3.2,z]};
  blob((x,y,zz)=>{const e=1-.18*(1-Math.abs(zz));return [x*.5*s*e,2.55+y*.42*s*e,z+Math.sign(zz)*Math.pow(Math.abs(zz),.5)*len*.47]},mBone,'col2','hue',{...o,d:20});
  tube([[0,2.8,z-.1],[0,3.3,z+.02],[0,3.85*(.85+.15*s),z+.28]],t=>.3*s*(1-.45*t),mBone,'col2','hue',{...o,seg:8,w:10,fl:.35});
  tube([[-.42*s,3,z],[0,3.16,z],[.42*s,3,z]],.2*s,mBone,'col2','hue',{...o,seg:8,w:8});
  if(lumbar)[-1,1].forEach(q=>tube([[.35*q,2.55,z+.1],[.95*q*s,2.35,z+.45],[1.45*q*s,2.2,z+.85]],t=>.26*s*(1-.45*t),mBone,'col2','hue',{...o,seg:10,w:8,fl:.4}))};
 for(let i=0;i<7;i++)vert(-5.5+i*1.65,1.65,1,true);
 [6.0,7.3,8.5].forEach(z=>vert(z,1.25,.85,false));
 tube([[0,2.55,-6.2],[0,2.7,-7.4],[0,2.75,-8.6]],t=>.95-.4*t,mBone,'col2','hue',{seg:16,fl:1.0,k:.06,a:[0,2.9,-7.4]});
 for(let i=0;i<5;i++)blob((x,y,z)=>[x*(.36-i*.03),2.72-i*.05+y*(.32-i*.03),-9.2-i*1.0+z*.46],mBone,'col2','hue',{d:16,k:.06,a:[0,2.7,-9]});
 [6.0,7.3,8.5].forEach((z,i)=>[-1,1].forEach(s=>tube([[.5*s,2.75,z],[1.9*s,2.7,z-.5],[3.15*s,1.4,z-1.2],[3.45*s,-.4,z-1.9],[(2.9-i*.1)*s,-1.9-i*.35,z-1.9+i*.5]],cap(.17,.02,.1),mBone,i?'cost':'cos','hue',{fl:.6,k:.06})));
 [-1,1].forEach(s=>{
  tube([[1.55*s,3.35,-5.4],[1.35*s,2.7,-6.4],[1.3*s,1.7,-7.8],[1.55*s,.85,-9.1]],t=>t<.35?.75-.9*t:.44+.12*Math.max(0,t-.7),mBone,'pel','hue',{fl:.38,k:.06});
  tube([[1.55*s,.85,-9.1],[1.45*s,.75,-10.4],[1.35*s,.55,-11.6]],t=>.42+.16*t,mBone,'pel','hue',{seg:20,fl:.5,k:.06});
  tube([[1.5*s,.6,-9.1],[.85*s,-.35,-9.0],[0,-.75,-9.1]],.26,mBone,'pel','hue',{seg:20,fl:.7,k:.06,a:[0,-.8,-9.1],at:1});
  tube([[1.3*s,.45,-11.5],[.7*s,-.35,-10.9],[0,-.75,-10.2],[0,-.75,-9.1]],.26,mBone,'pel','hue',{seg:24,fl:.6,k:.06});
  blob((x,y,z)=>[1.95*s+x*.42,.8+y*.42,-9.1+z*.42],mBone,'tro','hue',{d:18,k:.06,a:[2.6*s,1.1,-9.1]});
  tube([[1.95*s,.8,-9.1],[2.5*s,.7,-9.1],[2.65*s,-.6,-8.8],[2.75*s,-2.4,-8.4]],t=>.34-.06*t,mBone,'tro','hue',{seg:24,k:.06,a:[2.6*s,1.1,-9.1]});
  blob((x,y,z)=>[2.62*s+x*.36,1.05+y*.5,-9.15+z*.36],mBone,'tro','hue',{d:16,k:.06,a:[2.75*s,1.3,-9.1]})});

 // --- grandes vasos
 tube([[.3,1.85,9],[.32,1.82,2],[.28,1.75,-4],[.2,1.7,-6]],t=>.25-.05*t,mA,'ao','vas',{at:.62});
 [-1,1].forEach(s=>{tube([[.2,1.7,-5.9],[.5*s,1.55,-6.9],[.9*s,1.2,-8.4]],t=>.15-.04*t,mA,'ao','vas',{seg:16,a:[.3,1.8,-3]});tube([[-.35,1.6,-5.9],[.4*s-.1,1.45,-7],[.85*s,1.05,-8.4]],t=>.18-.05*t,mVe,'cvc','vas',{seg:16,a:[-.4,1.7,-3]})});
 tube([[-.5,1.75,9],[-.42,1.7,2],[-.38,1.62,-4],[-.35,1.6,-5.9]],t=>.32-.08*t,mVe,'cvc','vas',{at:.62});

 // --- riñones con hilio, el derecho más craneal
 const kid=(s,z,id)=>blob((x,y,zz)=>{const m=Math.max(0,-x*s),d=.42*m*Math.exp(-zz*zz*7)*Math.exp(-y*y*2);return [s*1.95+x*.98+s*d,1.35+y*.85,z+zz*1.72]},mK,id,'uri',{d:52,k:.16,a:[s*2.3,1.0,z]});
 const zI=.9,zD=2.3;kid(1,zI,'riI');kid(-1,zD,'riD');
 tube([[.32,1.82,1.2],[.9,1.62,1.05],[1.5,1.45,zI]],.1,mA,'ao','vas',{seg:14,a:[.3,1.8,-3]});tube([[.32,1.82,2.6],[-.7,1.6,2.45],[-1.5,1.45,zD]],.1,mA,'ao','vas',{seg:14,a:[.3,1.8,-3]});
 tube([[-.4,1.65,.7],[.5,1.45,.62],[1.5,1.3,.72]],.14,mVe,'vrI','vas',{seg:18});tube([[-.42,1.68,2.1],[-.9,1.5,2.1],[-1.5,1.32,2.2]],.14,mVe,'cvc','vas',{seg:12,a:[-.4,1.7,-3]});

 // --- ovarios con folículos chicos, ligamentos y vasos ováricos
 const oI=[2.0,.75,-1.7],oD=[-2.0,.75,-.4];
 [[oI,1,'I'],[oD,-1,'D']].forEach(([o,s,k])=>{
  blob((x,y,z)=>{const f=1+.07*Math.max(0,Math.sin(x*7+1)*Math.sin(y*8)*Math.sin(z*6+2));return [o[0]+x*.36*f,o[1]+y*.3*f,o[2]+z*.52*f]},mO,'ov'+k,'rep',{d:44,k:.14,a:o});
  tube([[o[0],o[1]+.1,o[2]+.4],[o[0]+.35*s,1.35,o[2]+2],[o[0]+.6*s,1.95,o[2]+4],[o[0]+.45*s,2.3,o[2]+6]],t=>.05+.05*Math.sin(t*Math.PI),mLig,'su'+k,'rep',{fl:.45,k:.05,at:.3});
  tube([[o[0]-.02*s,o[1]-.05,o[2]-.4],[o[0]+.04*s,o[1]-.1,o[2]-.75],[o[0]-.02*s,o[1]-.15,o[2]-1.05]],.09,mLig,'prI','rep',{seg:10,k:.05})});
 // la arteria ovárica hace ondas al acercarse al ovario
 const art=(x0,z0,o,s,id)=>{const p=[];for(let i=0;i<=16;i++){const t=i/16,w=.13*t*Math.sin(i*1.9);p.push([x0+(o[0]-.3*s-x0)*t+w*.4,1.78+(o[1]+.15-1.78)*t-Math.sin(t*3.14)*.12,z0+(o[2]+.05-z0)*t+w])}tube(p,.062,mA,id,'vas',{seg:90,w:9,at:.55})};
 art(.32,-.55,oI,1,'aoI');art(.3,.35,oD,-1,'aoD');
 tube([[oI[0]-.25,oI[1]+.12,oI[2]+.2],[1.5,1.05,-.7],[1.15,1.25,.1],[1.05,1.38,.6]],.08,mVe,'voI','vas',{seg:30,at:.4});
 tube([[oD[0]+.25,oD[1]+.12,oD[2]+.15],[-1.3,1.15,-.35],[-.42,1.62,-.3]],.08,mVe,'voD','vas',{seg:26,at:.5});

 // --- útero: cuernos largos y finos que se funden en el cuerpo
 const hI=[[1.98,.6,-2.7],[2.05,.35,-3.4],[1.7,.15,-4.5],[1.05,.05,-5.4],[.32,.05,-6.1],[.06,.1,-6.7]],hD=[[-1.98,.6,-1.4],[-2.12,.35,-2.6],[-1.85,.12,-4.1],[-1.1,.05,-5.3],[-.32,.05,-6.1],[-.06,.1,-6.7]];
 const horn=t=>.2*Math.min(1,.35+t*5)+.07*t+.012*Math.sin(t*46);
 tube(hI,horn,mU,'cuI','rep',{seg:110,w:18,k:.1,at:.42});tube(hD,horn,mU,'cuD','rep',{seg:110,w:18,k:.1,at:.42});
 [[hI,1,oI],[hD,-1,oD]].forEach(([h,s,o])=>tube([[o[0]+.2*s,o[1]-.2,o[2]+.1],[o[0]+.42*s,o[1]-.15,o[2]-.4],[o[0]+.22*s,o[1]-.05,o[2]-.85],h[0]],.05,mU,s>0?'cuI':'cuD','rep',{seg:30,w:8,a:h[2]}));
 tube([[0,.08,-6.1],[0,.14,-7],[0,.24,-8.1]],t=>.34+.03*Math.sin(t*3),mU,'cue','rep',{seg:26,w:20,k:.1,at:.45});
 tube([[0,.22,-7.9],[0,.28,-8.3],[0,.34,-8.75]],t=>.38+.1*Math.sin(t*Math.PI),mat(0xcf8076),'cer','rep',{seg:20,w:20,k:.1});
 tube([[0,.33,-8.7],[0,.5,-10],[0,.6,-11.4]],.36,mat(0xd99a90),'vag','rep',{seg:20,w:18,fl:.75});
 // arteria y vena uterinas: siguen el cuerpo y mandan ramas al cuerno
 [[hI,1],[hD,-1]].forEach(([h,s])=>{const c=new T.CatmullRomCurve3(h.map(V)),off=(t,d)=>{const p=c.getPointAt(t);return [p.x+d*.6*s*(1-t*.6),p.y+d,p.z]};
  const run=(d,m,r)=>{const p=[[.46*s,.35,-8.6],[.44*s,.3,-7.3]];for(let i=9;i>=0;i--)p.push(off(i/10,d));tube(p,r,m,'auI','vas',{seg:90,w:8,a:[.46*s,.3,-7.3]})};run(.42,mA,.05);run(.54,mVe,.06);
  for(let i=1;i<9;i++){const t=i/9.5,p=c.getPointAt(t);tube([off(t+.02,.42),off(t,.28),[p.x+.05*s,p.y+.18,p.z]],.026,mA,'auI','vas',{seg:6,w:6,a:[.46*s,.3,-7.3]})}});
 // ligamento ancho: del cuerno a la pared dorsal
 [[[oI,...hI],1,'anI'],[[oD,...hD],-1,'anD']].forEach(([h,s,id])=>{const c=new T.CatmullRomCurve3(h.map(V)),n=50,m=8,pos=[],idx=[];for(let i=0;i<=n;i++){const p=c.getPointAt(i/n);for(let j=0;j<=m;j++){const u=j/m,sag=Math.sin(u*Math.PI)*.18*Math.sin(i*.9);pos.push(p.x+(2.5*s-p.x)*u*.75+sag*.5,p.y+(2.05-p.y)*u,p.z+.5*u+sag)}}
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j,b=a+m+1;idx.push(a,b,a+1,b,b+1,a+1)}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();const q=c.getPointAt(.5);add(geo,mFat,id,'rep',{k:.25,a:[q.x+.45*s,q.y+.9,q.z+.2]})});

 // --- vejiga y uréteres
 blob((x,y,z)=>{const n=z<0?1-.62*z*z:1;return [x*1.12*n,-1.15+y*.98*n+(z<0?z*z*.45:0),-6.0+z*1.75]},mBl,'vej','uri',{d:44,k:.08,a:[0,-1.7,-5.8]});
 tube([[0,-.75,-7.6],[0,-.2,-9],[0,.05,-11]],.15,mBl,'vej','uri',{seg:16,a:[0,-1.7,-5.8]});
 [[1,zI],[-1,zD]].forEach(([s,z])=>tube([[1.35*s,1.3,z-.1],[1.15*s,1.4,z-1.6],[.95*s,1.35,-3.4],[.75*s,.8,-6.2],[.6*s,.1,-7.3],[.3*s,-.55,-7.1]],.065,mUr,'urI','uri',{seg:80,w:8,at:.45}));

 // --- digestivo
 tube([[-.6,.4,4.6],[.9,.75,4.2],[1.25,.95,2.4],[.85,1.05,0],[.55,1.15,-3],[.2,1.2,-6],[0,1.35,-8.6],[0,1.4,-11.5]],t=>.4+.05*Math.sin(t*55)*(t<.8?1:.3),mCol,'col','dig',{seg:150,w:18,at:.55});
 tube([[-.9,-.7,5.5],[-2.3,-.3,4.9],[-2.75,.0,3],[-2.7,.1,.4],[-2.2,-.1,-1.4],[-1.1,-.4,-1.6]],t=>.33+.015*Math.sin(t*70),mDuo,'duo','dig',{seg:100,w:16});
 // asas: van y vienen en dos planos, sin cruzarse
 const ip=[];for(let i=0;i<17;i++){const lay=i<9?0:1,k=lay?16-i:i,z=3.5-k*.86+(lay?.35:0),e=(i%2?-1:1)*(1.75+.45*Math.sin(i*2.1)),y=lay?-.95:-1.95;ip.push([-e*.95,y+.18*Math.sin(i*1.3),z+.18],[-e*.35,y+.22*Math.sin(i*2.7),z+.1*Math.sin(i*3)],[e*.35,y-.2*Math.sin(i*1.9),z-.1*Math.sin(i*2.2)],[e*.95,y+.15*Math.cos(i),z-.16])}
 tube(ip,t=>.31+.03*Math.sin(t*170),mInt,'int','dig',{seg:620,w:14,a:[.4,-2.3,.2]});
 // tronco y ramas en abanico del mesenterio
 tube([[.3,1.8,3.1],[.1,1,2.3],[0,.1,1.3]],t=>.15-.03*t,mA,'mes','dig',{seg:20,a:[0,.1,1.3]});
 for(let i=0;i<11;i++){const a=-1.25+i*.25;tube([[0,.1,1.3],[Math.sin(a*2.4)*.7,-.3,1.0-i*.12+.5],[Math.sin(a*2.4)*1.5,-.72,3.1-i*.62]],t=>.07-.035*t,mA,'mes','dig',{seg:16,w:7,a:[0,.1,1.3]})}
 blob((x,y,z)=>[2.05+x*.95+z*z*-.7,-.35+y*.95,5.3+z*1.75],mSt,'est','dig',{k:.1,a:[2.3,-.9,5.2]});
 tube([[1.6,-.9,4.6],[.4,-1.2,4.9],[-.9,-.7,5.5]],t=>.62-.28*t,mSt,'est','dig',{seg:24,w:16,a:[2.3,-.9,5.2]});
 [[-1.6,-.4,7.0,1.55,1.75,1.15],[1.2,-.7,7.3,1.7,1.6,.95],[-.3,-1.5,6.7,1.35,1.1,1.05],[-2.0,.9,5.4,.75,.8,1.6]].forEach(([x0,y0,z0,a,b,c])=>blob((x,y,z)=>[x0+x*a,y0+y*b,z0+(z<0?z*.75:z)*c],mLiv,'hig','dig',{k:.14,a:[-1.6,-1.2,6.6]}));
 blob((x,y,z)=>{const w=1+.35*z;return [3.05+x*.24+.25*z*z*-1,-.3+y*.72*w-.35*z,2.9+z*2.4]},mSp,'baz','dig',{k:.14,a:[3.2,-.4,2.8]});

 // --- pared: contorno del tronco y abordajes
 const SE=[[9.2,-.1,3.5,3.9,4.1],[7,-.1,3.75,3.95,3.9],[4,0,3.8,3.9,3.6],[1,.1,3.7,3.8,3.35],[-2,.25,3.55,3.65,3.1],[-5,.45,3.4,3.35,2.8],[-7.5,.6,3.3,3.1,2.3],[-9.5,.7,3.1,2.9,1.95],[-11.8,.9,2.2,2.3,1.6]];
 const sec=z=>{let i=0;while(i<SE.length-2&&z<SE[i+1][0])i++;const a=SE[i],b=SE[i+1],t=(a[0]-z)/(a[0]-b[0]);return a.map((q,k)=>q+(b[k]-q)*t)};
 {const n=60,w=48,pos=[],idx=[];for(let i=0;i<=n;i++){const z=9.2-21*i/n,[,cy,rx,u,d]=sec(z);for(let j=0;j<=w;j++){const a=j/w*Math.PI*2,sy=Math.sin(a);pos.push(Math.cos(a)*rx,cy+sy*(sy>0?u:d),z)}}for(let i=0;i<n;i++)for(let j=0;j<w;j++){const a=i*(w+1)+j,b=a+w+1;idx.push(a,a+1,b,b,a+1,b+1)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
  const m=add(geo,mat(0xf0c4ae,{transparent:true,opacity:.11,side:T.DoubleSide,depthWrite:false,clearcoat:0}),'pie','piel',{k:0});m.userData.noPick=1}
 const mInc=mat(0xe8401c,{clearcoat:0,roughness:.7}),belly=z=>{const q=sec(z);return q[1]-q[4]};
 // entre el ombligo (z=1) y el borde del pubis (z=-8,8), en el tercio medio
 blob((x,y,z)=>[x*.22,belly(1)+y*.1,1+z*.3],mat(0xb86f58),'omb','piel',{d:16});
 tube([-2.6,-3.4,-4.2,-5].map(z=>[0,belly(z)-.03,z]),.09,mInc,'lm','piel',{seg:16,k:0});
 tube([[1.25],[.65],[0],[-.55]].map(([y])=>{const q=sec(-1.7),r=(y-q[1])/(y>q[1]?q[3]:q[4]);return [q[2]*Math.sqrt(1-r*r)+.04,y,-1.7]}),.09,mInc,'fl','piel',{seg:16,k:0});
 // un poco de aire en las posiciones de los rótulos que falten
 meshes.forEach(m=>{if(!m.userData.a){m.geometry.computeBoundingBox();m.userData.a=m.geometry.boundingBox.getCenter(new T.Vector3())}});
 return {g,meshes};
}

/* ---------- escena, cámara orbital propia y selección ---------- */
const P2=Math.PI/2;
const C0=[0,.3,-1.2],VIEWS={ov:{th:0,ph:-P2+.001,n:'Ovarios y útero',c:[0,.3,-3.9]},mesa:{th:0,ph:-P2+.001,n:'Todo, boca arriba'},flanco:{th:P2,ph:0,n:'Lado izquierdo'},der:{th:-P2,ph:0,n:'Lado derecho'},dorsal:{th:Math.PI,ph:P2-.001,n:'Desde la espalda'},cra:{th:0,ph:0,n:'Desde la cabeza'},cau:{th:Math.PI,ph:0,n:'Desde la cola'}};
// rótulos por orden de importancia: si no entran todos, quedan los primeros
const TAGS=['ovI','ovD','cuI','cuD','cue','lm','fl','riI','riD','vej','cer','suI','suD','aoI','aoD','voI','voD','anI','ao','cvc','auI','int','baz','col','duo','hig','est','mes','urI','omb','cos','tro','col2'];
function start(host){
 const T=window.THREE;
 let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:true})}catch(e){return false}
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,200);
 renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
 host.appendChild(renderer.domElement);
 // reflejos de una sala con lámparas, calculados una sola vez
 const room=new T.Scene(),panel3=(c,k,p,s)=>{const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k)}));m.position.set(...p);m.scale.set(...s);room.add(m)};
 room.background=new T.Color(0x24393a);panel3(0xfff4e6,9,[0,-9,4],[7,.2,7]);panel3(0xdff1ff,4,[9,4,0],[.2,6,9]);panel3(0xffe8d8,3,[-9,3,-3],[.2,6,7]);panel3(0xffffff,3,[0,9,0],[8,.2,8]);
 const pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(room,.04).texture;scene.environmentIntensity=.75;
 const key=new T.DirectionalLight(0xfff3e4,1.9),rim=new T.DirectionalLight(0xbfe3ff,.9);cam.add(key,rim);key.position.set(5,7,6);rim.position.set(-8,-3,-4);cam.add(key.target);key.target.position.set(0,0,-20);scene.add(cam);
 const {g,meshes}=build();scene.add(g);
 const st={th:0,ph:VIEWS.mesa.ph,r:0,tth:0,tph:VIEWS.mesa.ph,tr:0,fit:34,target:new T.Vector3(...VIEWS.ov.c),tc:new T.Vector3(...VIEWS.ov.c),sel:null,focus:null,names:true,run:true,dirty:true,still:0,view:'ov',tags:[]};
 const place=()=>{const cp=Math.cos(st.ph);cam.position.set(st.target.x+st.r*cp*Math.sin(st.th),st.target.y+st.r*Math.sin(st.ph),st.target.z+st.r*cp*Math.cos(st.th));cam.lookAt(st.target)};
 // el tronco (21 de largo, 8 de ancho) entra siempre: vertical en la mesa, horizontal de costado
 const fitR=k=>{const h=2*Math.tan(cam.fov*Math.PI/360),side=k==='flanco'||k==='der',tall=k==='mesa'||k==='dorsal';const [w,l]=k==='ov'?[8.5,11.5]:side?[21,10]:tall?[9.5,20]:[10,9.5];return Math.max(l/h,w/h/cam.aspect)*1.04+3};
 const size=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const f=fitR(st.view in VIEWS?st.view:'mesa');st.tr=st.tr?st.tr*f/st.fit:f;st.fit=f;if(!st.r)st.r=st.tr;st.dirty=true};
 const ro=new ResizeObserver(size);ro.observe(host);size();
 const loop=()=>{if(!st.run)return;const k=B.reduced?1:.14,dth=st.tth-st.th,dph=st.tph-st.ph,dr=st.tr-st.r,dt=st.tc.distanceTo(st.target);
  if(Math.abs(dth)+Math.abs(dph)+Math.abs(dr)*.1+dt>2e-3||st.dirty){st.th+=dth*k;st.ph+=dph*k;st.r+=dr*k;st.target.lerp(st.tc,k);place();renderer.render(scene,cam);labels();st.dirty=false;st.still=0}
  else if(st.still===0){st.still=1;pickTags();labels()}
  requestAnimationFrame(loop)};
 // puntero: arrastrar = girar, rueda o pellizco = acercar, toque = elegir
 const ptrs=new Map();let down=null,pinch=0;
 const el=renderer.domElement;el.style.touchAction='none';
 el.tabIndex=0;el.setAttribute('role','application');el.setAttribute('aria-label','Modelo 3D del abdomen de la gata. Flechas para girar, más y menos para acercar. Para elegir una estructura con el teclado, usá la lista.');
 const zoom=f=>{st.tr=B.clamp(st.tr*f,8,60)};
 el.addEventListener('keydown',e=>{const d={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.2],ArrowDown:[0,.2]}[e.key];if(d){e.preventDefault();turn(...d)}else if(e.key==='+'||e.key==='=')zoom(.9);else if(e.key==='-')zoom(1.1)});
 const turn=(a,b)=>{st.tth+=a;st.tph=B.clamp(st.tph+b,-P2+.001,P2-.001);st.view='libre';chips()};
 el.addEventListener('pointerdown',e=>{el.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,[e.clientX,e.clientY]);down={moved:0};if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch=Math.hypot(a[0]-b[0],a[1]-b[1])}});
 el.addEventListener('pointermove',e=>{if(!ptrs.has(e.pointerId))return;const pr=ptrs.get(e.pointerId),dx=e.clientX-pr[0],dy=e.clientY-pr[1];ptrs.set(e.pointerId,[e.clientX,e.clientY]);
  if(ptrs.size===2){const [a,b]=[...ptrs.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(pinch/d);pinch=d;if(down)down.moved=99;return}
  if(down)down.moved+=Math.abs(dx)+Math.abs(dy);if(down?.moved>5)turn(-dx*.008,dy*.008)});
 const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=0;if(down&&down.moved<6&&e.type==='pointerup')pickAt(e.clientX,e.clientY);if(!ptrs.size)down=null};
 el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
 el.addEventListener('wheel',e=>{e.preventDefault();zoom(1+Math.sign(e.deltaY)*.1)},{passive:false});
 el.addEventListener('dblclick',()=>setView(VIEWS[st.view]?st.view:'mesa'));
 const ray=new T.Raycaster(),v2=new T.Vector2(),pickable=()=>meshes.filter(m=>m.visible&&!m.userData.noPick&&!m.userData.ghost);
 function pickAt(x,y){const r=el.getBoundingClientRect();v2.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);ray.setFromCamera(v2,cam);
  // la membrana transparente no tapa lo que se ve a través de ella
  const hs=ray.intersectObjects(pickable(),false),hit=hs.find(h=>!/^an/.test(h.object.userData.id))||hs[0];select(hit?hit.object.userData.id:null,true)}
 // resaltado, transparencia y aislamiento
 const hid=new Set();
 function apply(){meshes.forEach(m=>{const u=m.userData;u.m0=u.m0||m.material;const on=st.sel&&u.id===st.sel,off=st.sel&&!on&&st.focus&&!u.noPick;u.ghost=!!off;m.visible=u.on!==false&&!hid.has(u.id)&&!(off&&st.focus==='solo');
   if(on){if(!u.m1){u.m1=u.m0.clone();u.m1.emissive=new T.Color(0xff7a3c);u.m1.emissiveIntensity=.38}m.material=u.m1}
   else if(off){if(!u.m2){u.m2=u.m0.clone();u.m2.transparent=true;u.m2.opacity=.09;u.m2.depthWrite=false}m.material=u.m2}
   else m.material=u.m0});st.dirty=true}
 function select(id,user){if(A?.quiz&&user&&id){st.sel=id;apply();return quizAnswer(id)}st.sel=id;if(!id)st.focus=null;apply();panel(id);const s=B.$('#a3sel');if(s)s.value=id||''}
 const v3=new T.Vector3(),proj=p=>{v3.copy(p).project(cam);return [(v3.x+1)/2*host.clientWidth,(1-v3.y)/2*host.clientHeight]};
 // al quedar quieta la cámara se decide qué nombres mostrar: solo lo que se ve de verdad
 function pickTags(){st.tags=[];if(!st.names||A?.quiz)return;const ps=pickable(),max=host.clientWidth<520?5:9,L0=[],R0=[],W=host.clientWidth,H=host.clientHeight;
  for(const id of [st.sel,...TAGS.filter(x=>x!==st.sel)]){if(!id)continue;let best=null;for(const m of ps){if(m.userData.id!==id)continue;const a=m.userData.a,[x,y]=proj(a);if(x<20||x>W-20||y<10||y>H-10)continue;
    ray.set(cam.position,v3.copy(a).sub(cam.position).normalize().clone());const dist=a.distanceTo(cam.position),h=ray.intersectObjects(ps,false).find(q=>!/^an/.test(q.object.userData.id)||id===q.object.userData.id);
    if(id!==st.sel&&h&&h.object.userData.id!==id&&h.distance<dist-.25)continue;best=a;break}
   if(!best)continue;const side=proj(best)[0]<W/2?L0:R0;if(side.length<max)side.push([id,best])}
  st.tags=[L0,R0]}
 const short=id=>INFO[id][0].replace('Ligamento ','Lig. ').replace(' izquierdo',' izq.').replace(' izquierda',' izq.').replace(' derecho',' der.').replace(' derecha',' der.');
 function labels(){const box=B.$('#a3lbl');if(!box)return;if(!st.names||A?.quiz||!st.tags.length){box.innerHTML='';return}
  const W=host.clientWidth,H=host.clientHeight,gap=W<520?24:28;box.setAttribute('viewBox',`0 0 ${W} ${H}`);
  box.innerHTML=st.tags.map((l,s)=>{const q=l.map(([id,a])=>[id,...proj(a)]).sort((a,b)=>a[2]-b[2]);let y=18;const ys=q.map(p=>y=Math.max(p[2],y+gap));let lim=H-14;for(let i=ys.length-1;i>=0;i--){ys[i]=Math.min(ys[i],lim);lim=ys[i]-gap}
   const nm=q.map(([id])=>short(id)),tws=nm.map(n=>n.length*(W<520?5.9:6.7)+4),mw=Math.max(0,...tws),xs=q.map(p=>p[1]);
   // la columna de nombres va cerca del modelo, sin salirse del cuadro
   const col=W<520?(s?W-6-mw:6+mw):s?Math.min(W-10-mw,Math.max(...xs)+(W<520?14:60)):Math.max(10+mw,Math.min(...xs)-(W<520?14:60));
   return q.map(([id,x,py],i)=>{const n=nm[i],x0=col;return `<g class="${id===st.sel?'on':''}"><path d="M${x0+(s?-5:5)} ${ys[i]}L${x} ${py}"/><circle cx="${x}" cy="${py}" r="3"/><text x="${col}" y="${ys[i]+4}" text-anchor="${s?'start':'end'}">${esc(n)}</text></g>`}).join('')}).join('')}
 function setView(k){const v=VIEWS[k];st.view=k;st.tc.set(...(v.c||C0));st.tth=v.th;st.tph=v.ph;st.fit=fitR(k);st.tr=st.fit;
  // evita dar la vuelta larga al girar
  while(st.tth-st.th>Math.PI)st.th+=2*Math.PI;while(st.th-st.tth>Math.PI)st.th-=2*Math.PI;chips()}
 function layer(k,on){meshes.forEach(m=>{if(m.userData.layer===k)m.userData.on=on});apply()}
 requestAnimationFrame(loop);
 return {st,hid,setView,layer,select,apply,meshes,stop(){st.run=false;ro.disconnect();pm.dispose();renderer.dispose();renderer.forceContextLoss&&renderer.forceContextLoss()}};
}

/* ---------- interfaz ---------- */
const QUIZ=['ovI','ovD','suI','suD','cuI','cuD','cue','cer','anI','aoI','voI','vrI','auI','riI','riD','urI','vej','col','duo','baz','ao','cvc','cos','fl','lm'];
function panel(id){const p=B.$("#a3info");if(!p||A?.quiz)return;
 if(!id){p.innerHTML=`<h2>Tocá una estructura</h2><p class="mute">Arrastrá para girar, rueda o pellizco para acercar, doble toque para volver a la vista. La ves como en la mesa: cabeza arriba y su lado izquierdo a tu derecha.</p>`;return}
 const [n,d,w]=INFO[id];p.innerHTML=`<h2>${esc(n)}</h2><p>${esc(d)}</p>${w&&w!=='—'?`<div class="qmsg ok"><b>En la cirugía:</b> ${esc(w)}</div>`:''}<div class="a3layers"><button class="chip" data-a3f="ghost" aria-pressed="${A?.st.focus==='ghost'}">Transparentar lo demás</button><button class="chip" data-a3f="solo" aria-pressed="${A?.st.focus==='solo'}">Ver solo esto</button><button class="chip" id="a3hide">Ocultar esto</button></div>`}
function chips(){if(!A)return;B.$('#a3todo').hidden=!A.hid.size;B.$$('[data-a3v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a3v===A.st.view))}
function quizNext(){const q=A.quiz;if(q.i>=q.list.length){const p=B.$('#a3info');p.innerHTML=`<h2>${q.ok} de ${q.list.length}</h2><p>${q.ok>=8?'Muy bien: te ubicás en el abdomen.':'Repasá las que fallaste y volvé a intentar.'}</p><div class="acts"><button class="btn" id="a3quiz">Otra ronda</button><button class="btn ghost" id="a3stop">Explorar</button></div>`;
  B.prog('atlas',q.ok/q.list.length);A.quiz=null;return}
 const id=q.list[q.i];const p=B.$('#a3info');p.innerHTML=`<div class="qstep"><span>Pregunta ${q.i+1} de ${q.list.length}</span><span>${q.ok} aciertos</span></div><h2>Tocá: ${esc(INFO[id][0])}</h2><p class="mute">Girá el modelo y prendé o apagá capas si hace falta.</p><div id="a3fb"></div><div class="acts"><button class="btn ghost" id="a3skip">No sé, mostrame</button><button class="btn ghost" id="a3stop">Salir</button></div>`}
function quizAnswer(id){const q=A.quiz,want=q.list[q.i];const fb=B.$('#a3fb');
 if(id===want){q.ok++;B.acierto('a3:'+want);fb.innerHTML=`<div class="qmsg ok">¡Sí! ${esc(INFO[id][0])}.</div>`}
 else{fb.innerHTML=`<div class="qmsg bad">${id==='__'?'':`Eso es ${esc(INFO[id][0])}. `}Mirá dónde está ${esc(INFO[want][0])}.</div>`;B.addCard('a3:'+want,`¿Dónde está ${INFO[want][0].toLowerCase()} y por qué importa?`,INFO[want][1]+' '+INFO[want][2],'Atlas 3D',[id==='__'?'No la encontré':'Toqué: '+INFO[id][0],INFO[want][0],INFO[want][1]+' '+INFO[want][2]]);
  const m=A.meshes.find(x=>x.userData.id===want);if(m)showLayer(m.userData.layer);
  A.select(want)}
 q.i++;setTimeout(()=>{if(A&&A.quiz===q){A.select(null);quizNext()}},id===want?700:1900)}
function showLayer(k){A.layer(k,true);B.$(`[data-a3l="${k}"]`)?.setAttribute('aria-pressed','true')}
function fallback(m){B.$('#a3stage').innerHTML=`<div style="padding:16px;background:#fff;border-radius:16px">${B.tract()}</div>`;B.$('#a3info').innerHTML=`<h2>Vista en 2D</h2><p>Tu navegador no pudo abrir el modelo 3D (o no hay conexión para descargarlo). Mientras tanto, este esquema muestra las mismas estructuras.</p>`}
B.routes.atlas={title:'Atlas 3D',async render(m){
 const tab=B.takeTab();m.innerHTML=`<h1 class="pagehead">Dónde van ovarios y útero</h1><p class="sub">Girá el modelo y tocá una estructura para saber qué es y por qué importa en la cirugía.</p>
 <div class="a3"><div><div class="a3wrap"><div id="a3stage" class="a3stage"><div class="a3load">Cargando el modelo 3D…</div></div><svg id="a3lbl" class="a3lbl" aria-hidden="true"></svg></div>
<div class="a3bar scroll">${Object.entries(VIEWS).map(([k,v])=>`<button class="chip" data-a3v="${k}" aria-pressed="${k==='ov'}">${v.n}</button>`).join('')}</div></div>
 <aside class="panel"><div id="a3info"></div><label class="lbl" for="a3sel">Buscar una estructura</label><select id="a3sel"><option value="">Elegir de la lista</option>${Object.entries(L).map(([k,n])=>`<optgroup label="${n}">${(IDS[k]||[]).map(i=>`<option value="${i}">${esc(INFO[i][0])}</option>`).join('')}</optgroup>`).join('')}</select><div class="lbl">Mostrar u ocultar</div><div class="a3layers">${Object.entries(L).map(([k,n])=>`<button class="chip" data-a3l="${k}" aria-pressed="${k!=='dig'&&k!=='hue'}">${n}</button>`).join('')}</div>
 <div class="a3layers" style="margin-top:8px"><button class="chip" id="a3names" aria-pressed="true">Nombres</button><button class="chip" id="a3cen">Centrar</button><button class="chip" id="a3todo" hidden>Mostrar lo oculto</button><button class="chip" id="a3reset">Restablecer</button></div>
 <div class="acts"><button class="btn" id="a3quiz">Encontralo: 10 preguntas</button></div></aside></div><p class="warn-note">Es un esquema de estudio hecho para esta app: muestra posiciones y relaciones, con tamaños aproximados. No sale de una tomografía ni reemplaza el preparado anatómico. Para ver el tejido como es, usá <a href="#tejidos">Tejidos en fotos reales</a>.</p>`;
 panel(null);
 try{await load()}catch(e){fallback(m);return}
 if(B.current()!=='atlas')return;
 const host=B.$('#a3stage');host.innerHTML='';A=start(host);if(!A){fallback(m);return}
 A.layer('dig',false);A.layer('hue',false);
 if(tab){const x=A.meshes.find(x=>x.userData.id===tab);if(x){showLayer(x.userData.layer);A.st.focus='ghost';A.select(tab)}}
},leave(){if(A){A.stop();A=null}}};
document.addEventListener('click',e=>{if(B.current()!=='atlas'||!A)return;const t=e.target.closest('button');if(!t)return;
 if(t.dataset.a3v){A.setView(t.dataset.a3v);return}
 if(t.dataset.a3l){const on=t.getAttribute('aria-pressed')!=='true';t.setAttribute('aria-pressed',on);A.layer(t.dataset.a3l,on);return}
 if(t.dataset.a3f){A.st.focus=A.st.focus===t.dataset.a3f?null:t.dataset.a3f;A.apply();panel(A.st.sel);return}
 if(t.id==='a3cen'){A.setView(VIEWS[A.st.view]?A.st.view:'mesa');return}
 if(t.id==='a3hide'){A.hid.add(A.st.sel);A.select(null);chips();return}
 if(t.id==='a3todo'){A.hid.clear();A.apply();chips();return}
 if(t.id==='a3names'){A.st.names=!A.st.names;t.setAttribute('aria-pressed',A.st.names);A.st.dirty=true;return}
 if(t.id==='a3reset'){A.quiz=null;B.routes.atlas.leave();B.show('atlas');return}
 if(t.id==='a3quiz'){A.hid.clear();chips();A.st.focus=null;A.select(null);A.quiz={list:B.shuffle(QUIZ).slice(0,10).map(x=>x[0]),i:0,ok:0};quizNext();return}
 if(t.id==='a3skip'){quizAnswer('__');return}
 if(t.id==='a3stop'){A.quiz=null;A.select(null);panel(null);return}
});
document.addEventListener('change',e=>{if(e.target.id!=='a3sel'||!A)return;const id=e.target.value;if(!id)return;if(A.quiz){A.quiz=null}const m=A.meshes.find(x=>x.userData.id===id);A.hid.delete(id);chips();showLayer(m.userData.layer);A.select(id)});
INFO.__=['—','',''];
})();
