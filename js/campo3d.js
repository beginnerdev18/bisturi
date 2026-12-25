/* Campo quirúrgico 3D: dibuja lo que decide quirofano.js. Usa sus mismas medidas (800×600, 30 px = 1 cm en línea media) con z hacia la cámara,
   así las reglas clínicas no dependen del dibujo. Si no hay WebGL, quirofano.js sigue con el dibujo plano. */
(()=>{
const B=window.B,clamp=B.clamp;
const TEJ=['piel','grasa','alba','tela','utero','intestino','membrana','musculo','omento'],PZ=['ovario','rinon','gasa','balde','bisturi','metz','mayo','hemo','porta','adson','snook','mano','backhaus','tinta'];
// punta de cada pieza dentro de su imagen (0..1) y largo relativo en pantalla
const PUNTA={bisturi:[.004,.001,.62],metz:[.009,.007,.66],mayo:[.005,.005,.62],hemo:[.008,.005,.62],porta:[.012,.05,.62],adson:[.009,.009,.56],snook:[.036,.022,.72],mano:[.024,.017,.6],backhaus:[.02,.02,.5],tinta:[.01,.01,.5]};
const DE={dedo:'mano',gasas:'gasa'};
let T=null,rd,sc,cam,cv,env,sol,raf=0,listo=null,IM={},TX={},TC={},Q=null,paso='',G=null,firma='',svg=null,marco=null,meta=null,sucio=true,ult=0,cal=1,lentos=0,vivoHasta=0;
const t0=performance.now();

/* ---------- carga: una sola vez, con aviso de avance ---------- */
const guion=()=>window.THREE?Promise.resolve():new Promise((si,no)=>{const s=document.createElement('script');s.src='vendor/three.min.js';s.onload=si;s.onerror=()=>no(Error('three'));document.head.append(s)});
const foto=n=>new Promise((si,no)=>{const i=new Image();i.onload=()=>{IM[n]=i;si()};i.onerror=()=>no(Error(n));i.src=`qx/${n}.webp`});
let hechos=0;const avisos=new Set();
const carga=av=>{if(av)avisos.add(av);if(listo)return listo;hechos=0;const L=[guion(),...TEJ.map(foto),...PZ.map(foto)],av1=()=>{hechos++;avisos.forEach(f=>f(hechos/L.length))};L.forEach(p=>p.then(av1,()=>{}));
 return listo=Promise.all(L).then(arma).catch(e=>{listo=null;throw e})};

const U={tira:{value:null},rad:{value:95}};
function arma(){
 T=window.THREE;cv=document.createElement('canvas');cv.id='q3';cv.setAttribute('aria-hidden','true');
 rd=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});rd.toneMapping=T.ACESFilmicToneMapping;rd.toneMappingExposure=1.18;rd.shadowMap.enabled=true;rd.setClearColor(0x0a4f46);
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault()});cv.addEventListener('webglcontextrestored',()=>{firma='';sucio=true});
 U.tira.value=new T.Vector4(0,0,0,0);
 sc=new T.Scene();cam=new T.OrthographicCamera(-400,400,300,-300,1,3000);cam.position.set(400,-300,1200);cam.lookAt(400,-300,0);
 // reflejos: una lámpara de quirófano grande y dos paneles, para que el tejido se vea mojado
 const e=new T.Scene();e.background=new T.Color(0x27302f);const lz=(x,y,z,w,h,i)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,.1),new T.MeshBasicMaterial({color:new T.Color(i,i,i*.96)}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};lz(-3,4,7,2.4,2.4,16);lz(4,2,6,1,3,6);lz(0,-6,4,5,1,3);lz(-6,-1,3,1,4,3);
 const pm=new T.PMREMGenerator(rd);env=pm.fromScene(e,.02).texture;pm.dispose();sc.environment=env;
 sc.add(new T.HemisphereLight(0xffffff,0xc79a8c,.55));sol=new T.DirectionalLight(0xfff6ea,2.1);sol.castShadow=true;sol.shadow.mapSize.set(1024,1024);sol.shadow.radius=5;sol.shadow.bias=-.0008;sol.shadow.normalBias=1.2;Object.assign(sol.shadow.camera,{near:10,far:1600});sc.add(sol,sol.target);
 const mk=(n,s,lin)=>{const x=new T.CanvasTexture(IM[n]);x.colorSpace=lin?T.NoColorSpace:T.SRGBColorSpace;x.wrapS=x.wrapT=s?T.MirroredRepeatWrapping:T.ClampToEdgeWrapping;x.anisotropy=4;x.flipY=!s;return x};
 for(const n of TEJ){TC[n]=mk(n,1,0);TX[n]=mk(n,1,1)}{const c=lienzo(640,640),g=c.getContext('2d');g.drawImage(IM.omento,0,0,640,640);g.globalAlpha=.5;g.globalCompositeOperation='screen';g.drawImage(IM.omento,0,0,640,640);g.globalCompositeOperation='source-over';g.globalAlpha=.42;g.fillStyle='#f6cda6';g.fillRect(0,0,640,640);g.globalAlpha=1;IM.graso=c;TC.graso=mk('graso',1,0)}for(const n of PZ){TC[n]=mk(n,0,0);TC['s_'+n]=sombra(n)}
 fondo();mano();sangreIni();
}
// sombra suave de una pieza: su silueta, chica y desenfocada
function sombra(n){const i=IM[n],w=160,h=Math.round(w*i.height/i.width),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.filter='blur(4px)';g.drawImage(i,8,8,w-16,h-16);g.filter='none';g.globalCompositeOperation='source-in';g.fillStyle='#000';g.fillRect(0,0,w,h);const x=new T.CanvasTexture(c);return x}

/* ---------- tejido que cede: todo lo cercano al dedo acompaña el tirón ---------- */
const tiro={a:[0,0],o:[0,0],v:[0,0],m:[0,0]};
const cede=m=>{m.onBeforeCompile=s=>{s.uniforms.uP=U.tira;s.uniforms.uR=U.rad;s.vertexShader='uniform vec4 uP;uniform float uR;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvec2 dP=transformed.xy-uP.xy;transformed.xy+=uP.zw*exp(-dot(dP,dP)/(uR*uR));')};m.customProgramCacheKey=()=>'cede';return m};
const corr=p=>{const dx=p[0]-tiro.a[0],dy=p[1]-tiro.a[1],k=Math.exp(-(dx*dx+dy*dy)/(U.rad.value*U.rad.value));return [p[0]+tiro.o[0]*k,p[1]+tiro.o[1]*k]};
let prof=null;const profundo=()=>prof||(prof=cede(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})));
const mojado=(n,o={})=>cede(new T.MeshPhysicalMaterial({map:n?TC[n]:null,bumpMap:n?TC[n]:null,bumpScale:1.4,roughness:.42,clearcoat:.65,clearcoatRoughness:.28,envMapIntensity:.85,...o}));

/* ---------- piezas ---------- */
const largo=ps=>ps.reduce((s,p,i)=>i?s+Math.hypot(p[0]-ps[i-1][0],p[1]-ps[i-1][1]):0,0);
// tubo a lo largo de una línea, con radio variable y aplastado; u corre a lo largo
function tubo(ps,r,m,o={}){
 const n=ps.length,K=o.k||14,f=o.f??.8,pos=[],nor=[],uv=[],ix=[];let s=0;
 for(let i=0;i<n;i++){const a=ps[Math.max(0,i-1)],b=ps[Math.min(n-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,p=ps[i];if(i)s+=Math.hypot(p[0]-ps[i-1][0],p[1]-ps[i-1][1]);
  const R=typeof r==='function'?r(i/(n-1)):r,z=(p[2]||0)+(o.z??12);
  for(let k=0;k<=K;k++){const w=k/K*Math.PI*2,c=Math.cos(w),d=Math.sin(w);pos.push(p[0]+nx*R*c,-(p[1]+ny*R*c),z+R*f*d);const l=Math.hypot(c,d/f);nor.push(nx*c/l,-ny*c/l,d/f/l);uv.push(s/(o.u||70),k/K*(o.v||2))}}
 for(let i=0;i<n-1;i++)for(let k=0;k<K;k++){const a=i*(K+1)+k,b=a+K+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
 const me=new T.Mesh(g,m);m.side=T.DoubleSide;me.castShadow=o.sombra!==false;me.receiveShadow=true;me.customDepthMaterial=profundo();me.frustumCulled=false;(o.en||G).add(me);return me}
const redondo=(r,a=.06,b=.06)=>t=>r*Math.sqrt(clamp(Math.min(t/a,(1-t)/b,1),.02,1));
const recta=(a,b,n=24)=>Array.from({length:n+1},(_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]);
const bez=(P,n=24)=>Array.from({length:n+1},(_,i)=>{const t=i/n,m=1-t;return [0,1].map(k=>m*m*m*P[0][k]+3*m*m*t*P[1][k]+3*m*t*t*P[2][k]+t*t*t*P[3][k])});
// vaso tortuoso al costado de una línea
const onda=(a,b,off,amp,ph=0,n=46)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;return Array.from({length:n+1},(_,i)=>{const t=i/n,w=off+Math.sin(t*L/9+ph)*amp;return [a[0]+dx*t-dy/L*w,a[1]+dy*t+dx/L*w]})};
const tuerce=(ps,off,amp,paso)=>{let s=0;return ps.map((p,i)=>{const a=ps[Math.max(0,i-1)],b=ps[Math.min(ps.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;if(i)s+=Math.hypot(p[0]-ps[i-1][0],p[1]-ps[i-1][1]);const w=off+Math.sin(s/paso)*amp;return [p[0]-(b[1]-a[1])/L*w,p[1]+(b[0]-a[0])/L*w]})};
// imagen real apoyada en el campo: p = dónde va su punta (o su centro), giro en grados, ancho en unidades
function pieza(n,p,o={}){
 const im=IM[n],an=o.w||100,al=an*im.height/im.width,c=o.centro?[.5,.5]:PUNTA[n]||[.5,.5],g=new T.PlaneGeometry(an,al);g.translate(an*(.5-c[0]),-al*(.5-c[1]),0);
 const gr=new T.Group(),z=o.z??40,fl=o.espejo?-1:1;
 const s=new T.Mesh(g,new T.MeshBasicMaterial({map:TC['s_'+n],transparent:true,opacity:o.sombra??.42,depthWrite:false,depthTest:false,toneMapped:false}));s.renderOrder=(o.orden||20)-.5;
 const m=new T.Mesh(g,new T.MeshBasicMaterial({map:TC[n],transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));m.renderOrder=o.orden||20;
 gr.add(s,m);gr.userData={p,giro:o.giro||0,z,m,s,alto:o.alto??5,ancla:o.ancla!==false,nace:o.nace?performance.now():0,fl};coloca(gr,p);(o.en||G).add(gr);return gr}
function coloca(g,p){const u=g.userData,r=-u.giro*Math.PI/180;g.position.set(p[0],-p[1],u.z);g.rotation.z=r;g.scale.set(u.fl,1,1);const c=Math.cos(-r),s=Math.sin(-r),x=u.alto*.8,y=-u.alto;u.s.position.set((x*c-y*s)*u.fl,x*s+y*c,-1)}
const telon=(can,x,y,w,h,o={})=>{const t=new T.CanvasTexture(can);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const g=new T.PlaneGeometry(w,h,o.nx||1,o.ny||1);g.translate(x+w/2,-(y+h/2),o.z||0);
 const m=o.vivo?mojado(null,{map:t,transparent:true,depthWrite:false,roughness:.34,clearcoat:.8,side:T.DoubleSide,...o.mat}):new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthWrite:false});
 const me=new T.Mesh(g,m);me.renderOrder=o.orden||1;me.receiveShadow=!!o.vivo;me.frustumCulled=false;G.add(me);me.userData.tx=t;return me};
const lienzo=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const trama=(g,n,esc)=>{const p=g.createPattern(IM[n],'repeat');p.setTransform(new DOMMatrix().scale(esc));return p};

/* ---------- la tela del fondo, siempre debajo ---------- */
function fondo(){const g=new T.PlaneGeometry(3600,3600);g.translate(400,-300,-90);const m=new T.ShaderMaterial({uniforms:{K:{value:TX.tela},lu:{value:new T.Vector2(400,300)}},vertexShader:'varying vec2 p;void main(){p=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D K;uniform vec2 lu;varying vec2 p;void main(){vec3 k=texture2D(K,p/vec2(640.,850.)).rgb*vec3(.72,.86,.9);float d=length((p-lu)/520.);gl_FragColor=vec4(k*(.42+.72*exp(-d*d)),1.);}'});const me=new T.Mesh(g,m);me.renderOrder=-5;sc.add(me);TELA=me}
let TELA;
const cubreSombra=()=>{const g=new T.PlaneGeometry(1600,1400);g.translate(400,-300,-6);const m=new T.Mesh(g,new T.ShadowMaterial({opacity:.38,depthWrite:false}));m.receiveShadow=true;m.renderOrder=2;G.add(m)};

/* ---------- pared del abdomen: piel, grasa, línea alba o músculos, en un solo sombreador ---------- */
const N=512;
const pared={c:new Float32Array(N),w:new Float32Array(N),v:new Float32Array(N),f:new Float32Array(N),a:new Float32Array(N),mw:new Float32Array(N),mf:new Float32Array(N),ma:new Float32Array(N),mc:new Float32Array(N),op:0,tent:0,cic:0,dat:null,tex:null,mat:null};
const FSP=`uniform sampler2D P,Gr,A,M,O,K,D;uniform float t,op,capa,tent,cic;uniform int modo;uniform vec2 cen,te,ry;uniform vec2 H[7];uniform float ang[3];varying vec2 p0;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15;}
vec3 luz(vec3 k,vec3 no,float br,float po){vec3 L=normalize(vec3(-.45,-.62,.85));float d=max(dot(no,L),0.),s=pow(max(dot(no,normalize(L+vec3(0.,0.,1.))),0.),po);return k*(.38+.80*d)+vec3(1.,.97,.93)*s*br;}
vec2 rel(sampler2D s,vec2 u,float e){float a=texture2D(s,u).g;return vec2(a-texture2D(s,u+vec2(e,0.)).g,a-texture2D(s,u+vec2(0.,e)).g);}
float seg(vec2 p,vec2 a,vec2 b){vec2 v=b-a;return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));}
vec2 gira(vec2 v,float a){float c=cos(a),s=sin(a);return vec2(v.x*c+v.y*s,-v.x*s+v.y*c);}
vec3 musc(vec2 p,float a){vec2 q=gira(p,a);vec2 u=q/vec2(64.,64.);vec2 r=rel(M,u,.004);return luz(texture2D(M,u).rgb*vec3(1.12,1.2,1.15),normalize(vec3(-r*2.,1.)),.4,26.);}
vec3 cavi(vec2 p){vec2 u=p*.92/82.;vec2 r=rel(O,u,.004);return luz(pow(texture2D(O,u).rgb,vec3(.8))*vec3(1.16,.98,.96),normalize(vec3(-r*1.6,1.)),.45,30.)*.9;}
float bulto(vec2 q){float b=0.;if(modo==1){float d=1e3;for(int i=0;i<4;i++)d=min(d,seg(q,H[i],H[i+1]));b+=exp(-d*d/130.)*.9;b+=exp(-dot(q-H[5],q-H[5])/500.)*1.1;b+=exp(-dot(q-H[6],q-H[6])/520.)*1.1;}
 else{for(int j=0;j<4;j++){float y=150.+80.*float(j);for(int s=0;s<2;s++){vec2 d=q-vec2(s==0?328.:472.,y);b+=exp(-dot(d,d)/7.)*.55;}}vec2 o=(q-vec2(400.,215.))/vec2(1.,1.7);float l=length(o);b+=exp(-(l-7.)*(l-7.)/9.)*.35-exp(-l*l/16.)*.5;vec2 e=(q-vec2(400.,486.))/vec2(2.4,1.);b+=exp(-dot(e,e)/260.)*.8;}return b;}
void main(){vec2 ce=modo==0?vec2(400.,305.):vec2(430.,290.),rad=modo==0?vec2(178.,262.):vec2(258.,222.);vec2 p=p0-(p0-ce)*.008*sin(t*1.9);vec2 c=(p-ce)/rad;
 vec4 d=texture2D(D,vec2((p.y+.5)/600.,.5));float cx=cen.x+(d.r-.5)*64.,w=d.g*40.,f=d.b,a=d.a*20.,dx=p.x-cx,ad=abs(dx),sg=sign(dx);
 float me=pow(pow(abs(c.x),4.)+pow(abs(c.y),4.),.25);
 float r=ad-w*exp(-max(ad-w,0.)/26.);vec2 q=vec2(cx+sg*max(r,0.),p.y);vec2 u=q/vec2(118.,157.);
 vec3 k=texture2D(P,u).rgb;k=mix(k,texture2D(P,u*.43+.31).rgb,.35);float m=fb(q/46.);k*=mix(vec3(1.05,1.,.98),vec3(.95,.86,.84),smoothstep(.35,.75,m)*.6);
 vec2 rr=rel(P,u,.0022);float e=1.2,b0=bulto(q);vec2 gb=vec2(bulto(q+vec2(e,0.))-b0,bulto(q+vec2(0.,e))-b0)/e;
 if(modo==0){for(int j=0;j<4;j++){float y=150.+80.*float(j);for(int s=0;s<2;s++){float l=length(q-vec2(s==0?328.:472.,y));k=mix(k,vec3(.80,.46,.43),(1.-smoothstep(2.,6.5,l))*.75);}}float o=length((q-vec2(400.,215.))/vec2(1.,1.7));k=mix(k,vec3(.72,.46,.42),(1.-smoothstep(1.,9.,o))*.7);}
 float lab=w>.15?exp(-pow((ad-w)/3.2,2.))*min(1.,w/3.):0.;
 vec3 no=normalize(vec3(c*vec2(.62,.42),1.)+vec3(-rr*3.4,0.)+vec3(-gb*3.2,0.)+vec3(-sg*lab*.5*step(w,ad),0.,0.));
 k=mix(k,vec3(.90,.44,.40),lab*.45);vec3 col=luz(k*vec3(1.04,.98,.96),no,.14,24.);
 if(cic>0.&&p.y>ry.x&&p.y<ry.y){float z=1.-smoothstep(.35,1.1,abs(p.x-cen.x+(n(vec2(p.y*.35,1.))-.5)*.7));col=mix(col,vec3(.62,.22,.2),z*cic*.85);float pu=exp(-pow((p.x-cen.x)/4.,2.));col=mix(col,col*vec3(1.02,.86,.84),pu*cic*.7);}
 if(w>.12){float ins=1.-smoothstep(w-.35,w+.35,ad);if(ins>0.){float de=min(3.,w*.36),i2=max(w-de,0.);
  vec2 ug=vec2(dx*.9+13.,p.y+7.)/vec2(74.,98.);vec2 g=rel(Gr,ug,.004);vec3 gc=luz(pow(texture2D(Gr,ug).rgb,vec3(.7))*vec3(1.2,1.05,.98),normalize(vec3(-g*1.7,1.)),.4,30.);vec3 inn;
  if(modo==0){vec2 ua=vec2(.5+dx/40.,p.y/53.);vec2 ga=rel(A,ua,.003);float tb=tent*exp(-dot(p-te,p-te)/90.);vec2 gt=(p-te)*tb*.16;
   vec3 al=luz(texture2D(A,ua).rgb*vec3(1.2,1.09,1.03)+tb*.1,normalize(vec3(-ga*1.6+gt,1.)),.26,30.);
   float ac=a+(n(vec2(p.y*.8,3.))-.5)*.5*step(.1,a);if(a>.08){float o=1.-smoothstep(ac-.3,ac+.3,ad);vec3 ca=cavi(p)*(.35+.65*smoothstep(0.,4.5,ac-ad));al=mix(al,vec3(.97,.94,.9),exp(-pow((ad-ac-.5)/.6,2.))*.8);al=mix(al,ca,o);}
   float an=f*i2*.94+(n(vec2(p.y*.5,sg*4.))-.5)*2.2;float vis=f*(1.-smoothstep(an-.8,an+.8,ad));inn=mix(gc,al*(1.-.22*smoothstep(an-3.,an,ad)),vis);}
  else{vec2 v=p-cen;int ic=int(capa+.5);float A0=ic<=1?ang[0]:ic==2?ang[1]:ang[2];
   if(ic>=4)inn=cavi(p);else{inn=musc(p,A0);vec2 z=gira(v,A0);float an=op*13.*sqrt(max(0.,1.-pow(z.x/(8.+op*34.),2.)))+(n(vec2(z.x*.4,2.))-.5)*1.2*op;
    if(op>.02){float o=1.-smoothstep(an-.4,an+.4,abs(z.y));vec3 sig=ic==1?musc(p,ang[1]):ic==2?musc(p,ang[2]):cavi(p);inn=mix(inn*(1.-.35*exp(-pow((abs(z.y)-an)/2.,2.))),sig*(.45+.55*smoothstep(0.,4.,an-abs(z.y))),o);}}
   inn=mix(inn,gc,smoothstep(i2-2.6,i2-1.,ad+(n(vec2(p.y*.4,sg*3.))-.5)*1.6)*(1.-f));}
  float so=smoothstep(0.,4.,i2-ad)*.38+.62;inn*=so*(dx<0.?smoothstep(0.,6.,i2-ad)*.28+.72:1.);
  float dt=clamp((ad-i2)/max(de,.01),0.,1.);vec3 der=luz(mix(vec3(.66,.2,.18),vec3(.95,.70,.64),smoothstep(.1,.8,dt)),normalize(vec3(-sg*.7,0.,.8)),.3,22.);inn=mix(inn,der,step(i2,ad));col=mix(col,inn,ins);}}
 vec3 pa=texture2D(K,p/vec2(640.,850.)).rgb*vec3(.72,.86,.9);float bo=smoothstep(.985,1.,me);vec2 dir=normalize(c+1e-4);pa*=.62+.55*(1.-smoothstep(1.,1.05,me))*(.75-.55*dot(dir,vec2(.58,.8)))+.28*smoothstep(1.03,1.16,me);
 col*=1.-.55*smoothstep(.86,1.,me)*(.6-.5*dot(dir,vec2(.58,.8)));col=mix(col,pa,bo);float dl=length((p-cen-vec2(0.,10.))/430.);col*=.66+.44*exp(-dl*dl*2.6);gl_FragColor=vec4(pow(max(col,0.),vec3(.95)),1.);}`;
function vPared(f){
 const P=pared;if(!P.mat){P.dat=new Uint8Array(N*4);P.tex=new T.DataTexture(P.dat,N,1,T.RGBAFormat);P.tex.minFilter=P.tex.magFilter=T.LinearFilter;
  P.mat=new T.ShaderMaterial({uniforms:{P:{value:TX.piel},Gr:{value:TX.grasa},A:{value:TX.alba},M:{value:TX.musculo},O:{value:TX.omento},K:{value:TX.tela},D:{value:P.tex},t:{value:0},op:{value:0},capa:{value:1},tent:{value:0},cic:{value:0},modo:{value:0},cen:{value:new T.Vector2()},te:{value:new T.Vector2()},ry:{value:new T.Vector2()},H:{value:[[250,110],[262,210],[275,300],[288,400],[300,480],[580,130],[600,420]].map(a=>new T.Vector2(...a))},ang:{value:[45,135,90].map(a=>a*Math.PI/180)}},
   vertexShader:'varying vec2 p0;void main(){p0=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:FSP})}
 const g=new T.PlaneGeometry(2600,2600);g.translate(400,-300,-80);const me=new T.Mesh(g,P.mat);me.renderOrder=-4;G.add(me);
 P.mat.uniforms.modo.value=f?1:0;P.mat.uniforms.cen.value.set(f?485:400,f?283:342);
 for(const [x,y,a] of f?[[205,120,150],[655,130,-120],[210,455,60],[652,450,-30]]:[[232,112,150],[568,112,-120],[232,498,60],[568,498,-30]])pieza('backhaus',[x,y],{w:96,giro:a-180,ancla:false,orden:4,alto:3});
}
// adónde debe ir la herida según el estado de la cirugía; el movimiento lo hace fisica()
function metaPared(){
 const P=pared,s=Q.s,f=Q.tec==='F',X0=f?485:400;const i=s.inc,y0=i?i[0][1]:0,y1=i?i[1][1]:0,l=s.layer,cl=s.cl;
 const ab=f?{m1:14,m2:14,m3:15,open:16}[l]||0:{piel:6.5,subcut:11,tent:11.5,punz:11.5,open:13.5}[l]||0;let ancho=cl.skin?0:cl.sc?2.6:cl.alba?9:ab;
 for(let k=0;k<N;k++){const y=k/(N-1)*600,z=i?clamp((y-y0)/(y1-y0),0,1):0,den=i&&y>=y0&&y<=y1;const perf=den?Math.pow(Math.sin(Math.PI*clamp(z*.94+.03,0,1)),.55):0;
  P.mw[k]=ancho*perf;P.mf[k]=!i||cl.sc?0:f?(l==='open'?1:.35):l==='piel'?0:1;P.mc[k]=0;
  let a=0;if(!f&&!cl.alba&&i){if(l==='open')a=7.4*perf;else if(l==='punz')a=1.7*Math.max(0,1-Math.pow((y-s.tent[1])/5,2))}
  if(!f&&!cl.alba&&cl.bites.length)a*=Math.min(1,Math.min(...cl.bites.map(b=>Math.abs(b-y)))/16);
  P.ma[k]=a}
 P.mTent=(l==='tent'||l==='punz')?1:0;const u=P.mat?.uniforms;if(u){if(s.tent)u.te.value.set(...s.tent);if(i)u.ry.value.set(y0,y1);u.capa.value=f&&cl.alba?3:{m1:1,m2:2,m3:3,open:4}[l]||1}P.mCic=cl.skin?1:0;if(l!==P.capa){P.op=0;P.capa=l}
}
let cortando=null;
function fisPared(dt){
 const P=pared,k=1-Math.exp(-dt*9),r=1-Math.exp(-dt*6);
 for(let i=0;i<N;i++){const m=cortando?Math.max(P.mw[i],cortando.w[i]):P.mw[i];P.v[i]+=((m-P.w[i])*170-P.v[i]*17)*dt;P.w[i]=Math.max(0,P.w[i]+P.v[i]*dt);P.f[i]+=(Math.max(P.mf[i],vivo.f[i])-P.f[i])*k;P.a[i]+=(Math.max(P.ma[i],vivo.a[i])-P.a[i])*k;const mc=cortando?cortando.c[i]:P.mc[i];P.c[i]+=(mc-P.c[i])*(cortando?1:r)}
 P.tent+=((P.mTent||0)-P.tent)*r;P.cic+=((P.mCic||0)-P.cic)*r*.6;
 const D=P.dat;for(let i=0;i<N;i++){const j=i*4;D[j]=clamp((P.c[i]/64+.5)*255,0,255);D[j+1]=clamp(P.w[i]/40*255,0,255);D[j+2]=clamp(P.f[i]*255,0,255);D[j+3]=clamp(P.a[i]/20*255,0,255)}
 P.tex.needsUpdate=true;const u=P.mat.uniforms;u.tent.value=P.tent;u.cic.value=P.cic;u.op.value=P.op;
}
const vivo={f:new Float32Array(N),a:new Float32Array(N)};
const kY=y=>clamp(Math.round(y/600*(N-1)),0,N-1);

/* ---------- sangre: una lámina que brota, corre y se seca con la gasa ---------- */
const SX=160,SY=120,SG={b:new Float32Array(SX*SY),d:null,tex:null,m:null,hay:false,c:[0,0,800,600]};
// la lámina cubre solo la zona de trabajo de cada vista: así la sangre tiene detalle de cerca
const ZONA={abord:[300,267,200,150],flanco:[365,193,240,180],organ:[120,-10,560,420],utero:[190,220,420,315]};
function zona(){const c=SG.c=ZONA[Q.s.view]||[0,0,800,600];SG.m.position.set(c[0],-c[1],0);SG.m.scale.set(c[2]/800,c[3]/600,1);SG.m.material.uniforms.e.value=c[2]/800}
function sangreIni(){SG.d=new Uint8Array(SX*SY*4);SG.tex=new T.DataTexture(SG.d,SX,SY,T.RGBAFormat);SG.tex.minFilter=SG.tex.magFilter=T.LinearFilter;
 const g=new T.PlaneGeometry(800,600);g.translate(400,-300,60);SG.m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{S:{value:SG.tex},e:{value:1}},vertexShader:'varying vec2 p;void main(){p=vec2(position.x,-position.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D S;uniform float e;varying vec2 p;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float s(vec2 q){return texture2D(S,q/vec2(800.,600.)).r;}void main(){vec2 q=p+(vec2(n(p*.16),n(p*.16+9.))-.5)*7.;float v=s(q);if(v<.02)discard;float a=v-s(q+vec2(3.4,0.)),b=v-s(q+vec2(0.,3.4));float bo=v+(n(p*.42)-.5)*.10;float ma=smoothstep(.14,.24,bo);vec3 no=normalize(vec3(a,b,.16));vec3 L=normalize(vec3(-.45,-.62,.85));float d=max(dot(no,L),0.),sp=pow(max(dot(no,normalize(L+vec3(0.,0.,1.))),0.),70.);vec3 k=mix(vec3(.60,.03,.035),vec3(.30,.005,.015),smoothstep(.2,.9,v))*(.5+.65*d)+sp*.75;float man=smoothstep(.02,.14,v)*(1.-ma)*.42;gl_FragColor=vec4(mix(vec3(.62,.12,.1),k,ma),max(ma*.95,man));}`}));SG.m.renderOrder=12;SG.m.visible=false;sc.add(SG.m)}
function brota(x,y,q){const c=SG.c,i=Math.round((x-c[0])/c[2]*SX),j=Math.round((y-c[1])/c[3]*SY);if(i<2||j<2||i>SX-3||j>SY-3)return;SG.b[j*SX+i]=Math.min(1.6,SG.b[j*SX+i]+q);SG.hay=true}
const poros=Array.from({length:N},(_,i)=>{const x=Math.sin(i*12.9898)*43758.5453;return x-Math.floor(x)});
function fisSangre(dt){const b=SG.b,bl=Q?.bleed;if(bl&&bl.on){const [x,y]=puntoSangre();brota(...corr([x,y]),dt*15*(bl.rate||1)*(1+.5*Math.sin(performance.now()/1000*2*Math.PI*(Q.vit?.hr||150)/60)))}
 if(!SG.hay)return;let mx=0;for(let y=SY-2;y>0;y--)for(let x=1;x<SX-1;x++){const k=y*SX+x,v=b[k];if(v>.3){const f=(v-.3)*dt*3.4;b[k]-=f;b[k+SX]+=f*.38;b[k-1]+=f*.23;b[k+1]+=f*.23;b[k-SX]+=f*.16}if(v>mx)mx=v}
 const d=SG.d;for(let i=0;i<b.length;i++)d[i*4]=Math.min(255,b[i]*255);SG.tex.needsUpdate=true;SG.hay=mx>.02;SG.m.visible=SG.hay}
const puntoSangre=()=>{const b=Q.bleed;return [b.side2&&Q.s.view==='organ'?800-b.x:b.x,b.y]};
const limpia=()=>{SG.b.fill(0);SG.hay=false;SG.d.fill(0);SG.tex.needsUpdate=true;SG.m.visible=false};
function seca(p){let q=0;const c=SG.c,R=(marco?marco.w:300)*.1/c[2]*SX,x0=(p[0]-c[0])/c[2]*SX,y0=(p[1]-c[1])/c[3]*SY;for(let y=Math.max(0,y0-R|0);y<Math.min(SY,y0+R);y++)for(let x=Math.max(0,x0-R|0);x<Math.min(SX,x0+R);x++){const d=Math.hypot(x-x0,y-y0);if(d<R){const k=y*SX+x,f=SG.b[k]*Math.min(1,(R-d)/4)*.6;SG.b[k]-=f;q+=f}}SG.hay=true;return q}

/* ---------- órganos ---------- */
const PED0=[455,245],PED1=[300,30],OV=[470,250],WIN=[384,200],SU0=[480,235],SU1=[640,30];
const HORN=[...bez([[440,570],[470,500],[520,430],[520,360]],26),...bez([[520,360],[520,320],[505,300],[490,290]],12).slice(1)];
const ped=t=>[PED0[0]+(PED1[0]-PED0[0])*t,PED0[1]+(PED1[1]-PED0[1])*t],PANG=Math.atan2(PED1[1]-PED0[1],PED1[0]-PED0[0])*180/Math.PI;
const lado=()=>Q.s.view==='organ'&&Q.side===2,X=p=>lado()?[800-p[0],p[1],p[2]]:p,XS=ps=>lado()?ps.map(X):ps;
const vaso=(ps,r,c,o)=>tubo(ps,r,mojado(null,{color:c,roughness:.3}),{k:8,z:20,sombra:false,...o});
// hilo de sutura que rodea una estructura, con su nudo; se aprieta al aparecer
function hilo(p,ang,R,o={}){const g=new T.Group(),m=new T.MeshPhysicalMaterial({color:0x6a35c4,roughness:.45});const u=(a,b)=>new T.Vector3(Math.cos(a)*b,Math.sin(a)*b,0);const an=ang*Math.PI/180;
 for(const k of [0,2.2]){const c=new T.CatmullRomCurve3(Array.from({length:9},(_,i)=>{const t=-1+i/4;return new T.Vector3(t*R,k+Math.sin(i*2)*.3,Math.sqrt(Math.max(0,1-t*t))*R*.72+1)}));g.add(new T.Mesh(new T.TubeGeometry(c,20,.95,6),m))}
 const nu=new T.Mesh(new T.SphereGeometry(2.1,10,8),m);nu.position.set(R*.2,1,R*.74);g.add(nu);for(const s of [-1,1]){const c=new T.CatmullRomCurve3([new T.Vector3(R*.2,1,R*.74),new T.Vector3(R*.2+s*5,6,R*.8),new T.Vector3(R*.2+s*9,9+s*2,R*.6)]);g.add(new T.Mesh(new T.TubeGeometry(c,10,.8,6),m))}
 g.children.forEach(x=>x.castShadow=true);g.userData={p,giro:0,z:o.z??12,ancla:true,hilo:true,nace:o.nace?performance.now():0};g.rotation.z=-an;g.position.set(p[0],-p[1],g.userData.z);G.add(g);return g}
// lienzo de la membrana: se le puede abrir una ventana o rasgarla en vivo
const MEM={c:null,g:null,me:null,k:1.4};
function membrana(pinta){const c=lienzo(800*MEM.k,600*MEM.k),g=c.getContext('2d');g.scale(MEM.k,MEM.k);if(lado()){g.translate(800,0);g.scale(-1,1)}MEM.c=c;MEM.g=g;pinta(g);const m=telon(c,0,0,800,600,{vivo:1,nx:48,ny:36,z:4,orden:3});const a=m.geometry.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,4+Math.sin(a.getX(i)*.06)*Math.sin(a.getY(i)*.05)*3);m.geometry.computeVertexNormals();MEM.me=m;return m}
function agujero(g,p,r){g.save();g.globalCompositeOperation='destination-out';g.beginPath();for(let i=0;i<=16;i++){const a=i/16*Math.PI*2,q=r*(.8+.35*Math.abs(Math.sin(i*2.7)));g.lineTo(p[0]+Math.cos(a)*q*1.15,p[1]+Math.sin(a)*q*.9)}g.fill();g.restore();g.strokeStyle='rgba(255,240,228,.75)';g.lineWidth=1.3;g.stroke()}
const lineaC=(g,ps,c,w)=>{g.beginPath();ps.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke()};
const velo=(g,d,al=.86)=>{const p=new Path2D(d),c=lienzo(800,600),h=c.getContext('2d');h.filter='blur(5px)';h.fill(p);h.filter='none';h.globalCompositeOperation='source-in';h.fillStyle=trama(h,'membrana',.34);h.fillRect(0,0,800,600);h.fillStyle='rgba(224,120,104,.2)';h.fillRect(0,0,800,600);h.globalCompositeOperation='source-atop';h.filter='blur(3px)';h.strokeStyle='rgba(255,226,206,.5)';h.lineWidth=9;h.stroke(p);h.filter='none';g.globalAlpha=al;g.drawImage(c,0,0);g.globalAlpha=1};
// compresas húmedas, piel y la herida por donde sale el órgano
let baseC=null;
function base(){if(!baseC){const k=2,c=lienzo(640*k,620*k),g=c.getContext('2d');g.scale(k,k);g.translate(-80,-20);const pad=(x,y,w,r)=>{g.save();g.translate(x,y);g.rotate(r);g.shadowColor='rgba(0,20,18,.55)';g.shadowBlur=26;g.shadowOffsetX=8;g.shadowOffsetY=12;g.drawImage(IM.gasa,-w/2,-w/2,w,w);g.restore()};
  pad(400,300,470,.02);pad(255,190,300,-.12);pad(545,180,310,.1);pad(250,410,290,.08);pad(560,420,300,-.09);pad(400,290,320,.03);const v=g.createRadialGradient(400,340,60,400,320,330);v.addColorStop(0,'rgba(176,120,104,.42)');v.addColorStop(.6,'rgba(176,130,112,.16)');v.addColorStop(1,'rgba(120,120,110,0)');g.globalCompositeOperation='source-atop';g.fillStyle=v;g.fillRect(0,0,900,700);g.globalCompositeOperation='source-over';
  g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=20;g.beginPath();g.ellipse(400,606,190,86,0,0,7);g.fillStyle=trama(g,'piel',.2);g.fill();g.restore();g.beginPath();g.ellipse(400,606,190,86,0,0,7);const s=g.createRadialGradient(360,560,20,400,606,200);s.addColorStop(0,'rgba(255,244,236,.28)');s.addColorStop(1,'rgba(90,30,24,.45)');g.fillStyle=s;g.fill();
  g.beginPath();g.ellipse(400,578,92,22,0,0,7);g.fillStyle='#b9483f';g.fill();g.save();g.beginPath();g.ellipse(400,579,85,17,0,0,7);g.clip();g.fillStyle=trama(g,'omento',.22);g.fillRect(300,550,200,60);g.fillStyle='rgba(40,4,4,.5)';g.fillRect(300,550,200,60);g.restore();g.beginPath();g.ellipse(400,578,92,22,0,0,7);g.strokeStyle='rgba(245,190,176,.9)';g.lineWidth=2.4;g.stroke();baseC=c}
 telon(baseC,80,20,640,620,{z:-60,orden:0});cubreSombra()}
function vOrgano(nuevo){
 const s=Q.s,o=s.o[Q.side-1],cel=Q.caso==='canela',ob=Q.caso==='mora',W=nuevo;base();
 if(s.intest){membrana(g=>{velo(g,'M420 575 C500 530 540 430 492 350 C450 290 370 310 342 380 C352 450 390 520 420 575Z',.95);for(let i=0;i<7;i++)lineaC(g,bez([[420,560],[430,480],[400+i*14,440-i*8],[352+i*24,372-Math.sin(i/6*3.1)*58]],16),i%2?'rgba(70,70,150,.75)':'rgba(176,30,34,.8)',2.2)});
  tubo(bez([[424,585],[545,510],[575,400],[505,325]],30).concat(bez([[505,325],[448,262],[352,292],[322,396]],24).slice(1)),t=>16+Math.sin(t*26)*1.4,mojado('intestino'),{z:20,u:90,v:2});return}
 const cut=o.cut,fuera=o.done;
 membrana(g=>{velo(g,'M462 268 C430 205 385 130 352 92 C330 140 316 205 328 255 C350 330 388 395 420 432 C450 436 480 436 506 432 C520 385 522 345 512 322 Z',.97);
  for(const [a,w] of [[[[400,400],[380,330],[360,260],[350,180]],1.4],[[[430,405],[420,340],[400,280],[372,220]],1.2],[[[455,410],[450,360],[440,320],[420,290]],1.2]])lineaC(g,bez(a,20),'rgba(186,48,44,.6)',w*(cel?2:1));
  if(ob)for(const [x,y] of [[380,160],[360,220],[400,260],[430,320],[372,300],[410,380]]){g.save();g.beginPath();g.ellipse(x,y,17,12,0,0,7);g.clip();g.fillStyle=trama(g,'grasa',.1);g.fillRect(x-20,y-20,40,40);g.restore()}
  if(o.win)agujero(g,WIN,11)});
 {const L=bez([[418,560],[438,470],[492,420],[494,345]],50);vaso(XS(tuerce(L,6,1.8,9)),cel?3.4:2.1,0x4b3a63,{z:9});vaso(XS(tuerce(L,0,2.6,7)),cel?3:1.7,0x9c1f22,{z:10})}
 // ligamento suspensorio: tenso hacia el riñón; roto, queda suelto
 const li=mojado('membrana',{color:0xffe6d8,bumpScale:.6});if(o.susp){tubo(XS(bez([[480,235],[494,222],[512,206],[507,186]],14)),t=>4*(1-t*.6),li,{z:16,k:8});tubo(XS(bez([[612,66],[600,84],[606,98],[594,108]],12)),t=>3.4*(1-t*.7),li,{z:10,k:8})}else{const L=recta(SU0,SU1,30);tubo(XS(L),t=>8.5-Math.sin(t*3.1)*3.6+Math.sin(t*23)*.5,li,{z:13,k:12,u:60,f:.22});for(const o of [-2.6,.4,3])tubo(XS(tuerce(L,o,.5,17)),t=>.9+Math.abs(t-.5)*.6,li,{z:14.4,k:6,u:26,sombra:false})}
 // pedículo ovárico: grasa con la arteria y la vena tortuosas; se afina donde hay pinza o ligadura
 const ap=[...(o.cl||[]),...(o.lig!=null?[o.lig]:[]),...(o.lig2?[o.lig+.05]:[])],R=ob?21:15,rp=(a,b)=>t=>{const x=a+(b-a)*t;let r=R*(1+.1*Math.sin(x*40)+.07*Math.sin(x*71));for(const c of ap)r*=1-.52*Math.exp(-Math.pow((x-c)/.032,2));return r*Math.sqrt(clamp(Math.min(t/.04,(1-t)/.04,1),.05,1))};
 const segs=cut!=null?[[0,cut-.018],[cut+.018,1]]:[[0,1]];
 segs.forEach(([a,b],i)=>{const mu=i===1||cut!=null&&a>0,en=new T.Group();G.add(en);if(mu&&fuera){if(!W)return;en.userData.seva=performance.now();en.userData.hacia=X(ped(1))}
  const ps=XS(recta(ped(a),ped(b),60));tubo(ps,rp(a,b),mojado('graso'),{z:10,u:74,v:1.2,en});for(const [off,amp,ph,g,c] of [[5,cel?4:2.6,1.3,cel?3.6:2.5,0x4b3a63],[-4.5,cel?3.4:2.4,0,cel?2.9:1.9,0x9c1f22]]){const f=rp(a,b),q=onda(ped(a),ped(b),off,amp,ph);   // el vaso va apoyado sobre la grasa, siguiendo su relieve
   q.forEach((p,i)=>{const t=i/(q.length-1),r0=f(t),x=ped(a+(b-a)*t),w=Math.min(r0*.9,Math.hypot(p[0]-x[0],p[1]-x[1]));p[2]=10+.8*Math.sqrt(r0*r0-w*w)});vaso(XS(q),t=>f(t)/R*g,c,{en,z:0})};
  if(cut!=null)tubo(XS(recta(ped(mu?a+.004:b-.004),ped(mu?a-.006:b+.006),2)),R*.62,mojado(null,{color:0x8d1512,roughness:.25}),{z:13,en,k:10})});
 // cuerno y ovario
 tubo(XS(HORN),t=>(cel?14:11)*(1+.05*Math.sin(t*30))*(t>.94?1-(t-.94)*6:1),mojado('utero',{color:cel?0xffc9c2:0xffe9e2}),{z:18,u:86,v:1.6});tubo(XS([[492,292],[486,280],[479,266]]),4.6,mojado('utero'),{z:18,k:8});
 ovario(X(OV),{giro:lado()?20:-20,w:s.rem?48:62,nace:0});
 const giro=lado()?180-(PANG+90)-45:PANG+90-45;
 if(o.lig!=null&&!fuera){hilo(X(ped(o.lig)),lado()?-(PANG+90):PANG+90,9,{nace:W&&paso!=='ligar'});if(o.lig2)hilo(X(ped(o.lig+.05)),lado()?-(PANG+90):PANG+90,9,{nace:W})}
 (o.cl||[]).forEach((t,i,a)=>{if(fuera&&t>cut)return;const p=X(ped(t)),an=(lado()?180-(PANG+90):PANG+90)*Math.PI/180;pieza('hemo',[p[0]-Math.cos(an)*26,p[1]-Math.sin(an)*26],{w:118,giro,orden:8+i*.1,nace:W&&i===a.length-1&&paso==='pinzas'})});
}
function ovario(p,o){const g=pieza('ovario',p,{w:o.w||62,centro:1,giro:o.giro||0,orden:o.orden||6,sombra:.5,alto:4,z:30,...o});return g}
const cuerno=sg=>bez([[400,338],[400+sg*40,300],[400+sg*120,240],[400+sg*165,185]],34);
function vUtero(){
 const u=Q.s.ut,cel=Q.caso==='canela';base();const an=u.an||[0,0];
 membrana(g=>{[[0,1],[1,-1]].forEach(([i,s])=>{if(!an[i]){velo(g,`M${400+s*170} 170 L${400+s*250} 270 L${400+s*210} 430 L${400+s*20} 470 L${400+s*12} 340Z`)}else{velo(g,`M${400+s*168} 178 L${400+s*196} 214 L${400+s*120} 300 L${400+s*60} 372 L${400+s*26} 410 L${400+s*12} 340Z`,.7);velo(g,`M${400+s*250} 270 L${400+s*210} 430 L${400+s*150} 446 L${400+s*205} 330Z`,.7)}
  for(const [a,b,c2] of [[90,70,30],[120,150,60],[60,30,110]])lineaC(g,bez([[400+s*(c2+16),400-c2],[400+s*(a+30),400-c2+10],[400+s*(a+70),340],[400+s*(a+100),300+b*.4]],16),'rgba(190,60,54,.5)',1.3)})});
 if(!u.out)for(const s of [-1,1]){const at=[u.lig,u.cl].filter(Boolean),L=bez([[400+s*18,512],[400+s*24,415],[400+s*96,325],[400+s*163,212]],70).map(p=>{const k=at.reduce((a,y)=>Math.max(a,Math.exp(-Math.pow((p[1]-y)/15,2))),0);return [400+(p[0]-400)*(1-.72*k),p[1],14*k]}),d=u.cut?[L.filter(p=>p[1]>Math.max(u.cut+5,u.lig-4)),L.filter(p=>p[1]<u.cut-6)]:[L];d.forEach(q=>{if(q.length<4)return;const zz=(w,z)=>w.map((p,i)=>[p[0],p[1],q[i][2]+z]);vaso(zz(tuerce(q,s*3.4,1.3,9),12),cel?3:1.6,0x4b3a63,{z:0});vaso(zz(tuerce(q,0,1.7,7),13),cel?2.6:1.2,0x9c1f22,{z:0})})}
 const m=()=>mojado('utero',{color:cel?0xffc9c2:0xffe9e2}),R=cel?17:13.5;
 if(u.out)return;const corte=u.cut;
 // muñón o cuerpo entero, con el cérvix más grueso abajo
 const y1=corte?Math.max(corte+5,u.lig-7):338,rr=y=>{let r=R*(1+.28*Math.exp(-Math.pow((y-500)/13,2)));if(u.lig)r*=1-.42*Math.exp(-Math.pow((y-u.lig)/6,2));if(u.cl&&!corte)r*=1-.45*Math.exp(-Math.pow((y-u.cl)/6,2));return r};
 tubo(recta([400,528],[400,y1],50),t=>rr(528+(y1-528)*t),m(),{z:18,u:86,v:1.8});
 if(corte)tubo(recta([400,y1+1],[400,y1-1],2),9,mojado(null,{color:0x8d1512,roughness:.25}),{z:18,k:12});
 const sube=corte?new T.Group():null;if(sube){sube.userData.sube=performance.now();G.add(sube);tubo(recta([400,corte-5],[400,338],24),t=>{const y=corte-5+(338-corte+5)*t;return R*(1-.45*Math.exp(-Math.pow((y-u.cl)/6,2)))},m(),{z:18,u:86,v:1.8,en:sube})}
 for(const s of [-1,1]){tubo(cuerno(s),t=>(cel?14:11)*(t<.12?1.12-t:1),m(),{z:18,u:86,v:1.6,...(sube?{en:sube}:{})});ovario([400+s*180,170],{w:52,giro:s*-28,en:sube||G})}
 if(u.lv)u.lv.forEach((x,i)=>x&&hilo([400+(i?-1:1)*95,375],i?30:-30,8));
 if(u.lig)hilo([400,u.lig],0,11,{z:14,nace:paso==='cuerpo_pinza'});if(u.cl)pieza('hemo',[374,u.cl],{w:150,giro:-45,orden:9,nace:paso==='cuerpo_corte',en:sube||G});
}
function bandeja(x,y,w,h){const k=1.6,c=lienzo((w+80)*k,(h+80)*k),g=c.getContext('2d');g.scale(k,k);g.translate(40,40);g.save();g.shadowColor='rgba(0,10,10,.6)';g.shadowBlur=26;g.shadowOffsetX=8;g.shadowOffsetY=14;g.beginPath();g.roundRect(0,0,w,h,26);const l=g.createLinearGradient(0,0,w,h);['#eef2f3','#b9c3c7','#dfe5e7','#a9b4b9','#d6dddf'].forEach((a,i)=>l.addColorStop(i/4,a));g.fillStyle=l;g.fill();g.restore();g.beginPath();g.roundRect(14,14,w-28,h-28,18);const d=g.createLinearGradient(0,h,w,0);['#c3cccf','#e6ebec','#b4bfc3','#d3dadd'].forEach((a,i)=>d.addColorStop(i/3,a));g.fillStyle=d;g.fill();g.strokeStyle='rgba(60,75,80,.4)';g.lineWidth=2;g.stroke();g.globalAlpha=.07;for(let i=0;i<h-30;i+=1.7){g.strokeStyle=i%3?'#fff':'#234';g.beginPath();g.moveTo(16,16+i);g.lineTo(w-16,16+i);g.stroke()}telon(c,x-40,y-40,w+80,h+80,{z:-40,orden:0})}
function vPieza(){bandeja(120,110,560,380);cubreSombra();const m=()=>mojado('utero',{color:0xffe9e2}),r=Q.s.rem;membrana(g=>{for(const s of [-1,1])velo(g,`M${400+s*160} 196 L${400+s*176} 240 L${400+s*110} 322 L${400+s*40} 392 L${400+s*12} 340Z`,.8)});
 tubo(recta([400,436],[400,336],24),redondo(13,.05,.02),m(),{z:14,u:86,v:1.8});tubo(recta([400,437],[400,434],2),9,mojado(null,{color:0x8d1512}),{z:14});for(const s of [-1,1])tubo(cuerno(s),10.5,m(),{z:14,u:86,v:1.6});
 ovario([580,174],{w:56,giro:-28});if(!r)ovario([220,174],{w:56,giro:28});else{const g=ovario([220,174],{w:56,giro:28});g.children.forEach(x=>{const a=x.geometry.attributes,p=a.position,u=a.uv;for(let i=0;i<p.count;i++)if(u.getX(i)>.5){p.setX(i,p.getX(i)*0);u.setX(i,.5)}p.needsUpdate=u.needsUpdate=true});tubo([[224,162],[219,186]],3.4,mojado(null,{color:0x8d1512}),{z:34,k:8})}}
let gasaS=null;
function gasa(x,y,w,r,mancha){if(mancha&&!gasaS){const c=lienzo(320,320),g=c.getContext('2d');g.drawImage(IM.gasa,0,0,320,320);const h=lienzo(320,320),k=h.getContext('2d');k.filter='blur(7px)';for(let i=0;i<46;i++){const t=poros[i*3],a=poros[i*5+1]*6.3,d=Math.pow(t,.7)*92;k.fillStyle=`rgba(${150-t*30},${18-t*8|0},22,${.35+poros[i+90]*.4})`;k.beginPath();k.ellipse(168+Math.cos(a)*d*1.15,165+Math.sin(a)*d*.8,8+poros[i*7+2]*30,7+poros[i*11]*20,a,0,7);k.fill()}g.globalCompositeOperation='multiply';g.drawImage(h,0,0);g.globalCompositeOperation='destination-in';g.drawImage(IM.gasa,0,0,320,320);gasaS=new T.CanvasTexture(c);gasaS.colorSpace=T.SRGBColorSpace}
 const g=pieza('gasa',[x,y],{w,centro:1,giro:r,ancla:false,orden:5});if(mancha)g.userData.m.material.map=gasaS;return g}
function vConteo(){const n=Q.r.gasa?9:10,b=n-6;bandeja(40,90,430,300);for(let i=0;i<6;i++)gasa(115+(i%3)*140,175+Math.floor(i/3)*132,92,(i*7)%20-10+90*i,i%2);pieza('balde',[630,425],{w:300,centro:1,ancla:false,orden:4,alto:12});for(let i=0;i<b;i++)gasa(585+(i%2)*88,384+Math.floor(i/2)*82,74,(i*37)%40-20+90*i,1)}
let corteC=null;
function vCorte(){if(!corteC){const k=2,c=lienzo(800*k,600*k),g=c.getContext('2d');g.scale(k,k);const el=(rx,ry)=>{g.beginPath();g.ellipse(400,320,rx,ry,0,0,7)};g.save();g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=24;g.shadowOffsetY=12;el(320,250);g.fillStyle=trama(g,'piel',.2);g.fill();g.restore();el(314,244);g.fillStyle=trama(g,'grasa',.16);g.fill();el(306,236);g.fillStyle=trama(g,'musculo',.2);g.fill();el(289,219);g.fillStyle='rgba(255,240,230,.85)';g.fill();el(286,216);g.fillStyle='#3b1210';g.fill();g.save();g.clip();g.globalAlpha=.55;g.fillStyle=trama(g,'omento',.3);g.fillRect(100,90,600,460);g.restore();
  const v=g.createRadialGradient(400,250,90,400,320,300);v.addColorStop(0,'rgba(20,2,2,0)');v.addColorStop(1,'rgba(20,2,2,.72)');el(286,216);g.fillStyle=v;g.fill();
  g.save();g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(376,40);g.lineTo(390,108);g.lineTo(410,108);g.lineTo(424,40);g.fill();g.restore();
  g.save();g.beginPath();g.moveTo(330,548);g.quadraticCurveTo(400,496,470,548);g.lineTo(444,566);g.lineTo(356,566);g.closePath();g.fillStyle='#efe6d4';g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=10;g.fill();g.beginPath();g.arc(400,530,12,0,7);g.fillStyle='#d9c3a4';g.fill();g.fillStyle='#f3e2c4';g.beginPath();g.arc(400,530,7,0,7);g.fill();g.restore();
  lineaC(g,bez([[688,372],[650,392],[625,404],[606,412]],10),'rgba(250,224,190,.8)',5);lineaC(g,bez([[112,372],[150,392],[175,404],[194,412]],10),'rgba(250,224,190,.8)',5);corteC=c}
 telon(corteC,0,0,800,600,{z:-50,orden:0});cubreSombra();const m=mojado('intestino'),bola=(x,y,r,mt,f=1)=>{const g=new T.SphereGeometry(r,28,20);const q=g.attributes.position;for(let i=0;i<q.count;i++)q.setXYZ(i,q.getX(i)*f+x,q.getY(i)-y,q.getZ(i)*.7+6);const me=new T.Mesh(g,mt);me.castShadow=me.receiveShadow=true;me.customDepthMaterial=profundo();me.frustumCulled=false;G.add(me)};
 const asa=[[300,205],[340,172],[400,168],[455,176],[500,206],[486,244],[430,238],[370,232],[312,250],[296,286],[330,304],[390,296],[450,292],[506,306],[508,350],[460,362],[400,352],[340,356],[300,372],[312,410],[366,414],[420,408],[470,416]];const cu=new T.CatmullRomCurve3(asa.map((p,i)=>new T.Vector3(p[0],p[1],Math.sin(i*1.7)*7))).getSpacedPoints(190).map(v=>[v.x,v.y,v.z]);tubo(cu,t=>25+Math.sin(t*70)*1.6,m,{z:4,u:96,v:2,f:.9});
 bola(432,478,11,mojado(null,{color:0xc42a2c,roughness:.3}));bola(370,480,13,mojado(null,{color:0x47509c,roughness:.3}),1.2);pieza('rinon',[270,455],{w:104,centro:1,orden:6,giro:-8});pieza('rinon',[530,455],{w:104,centro:1,orden:6,giro:188});
 const u=mojado('utero',{color:0xffe9e2});for(const x of [200,600]){bola(x,410,14,u);bola(x+1,409,4,mojado(null,{color:0x9a3a38}))}}

/* ---------- puntos de cierre ---------- */
function puntadas(){const s=Q.s,cl=s.cl;if(!s.inc)return;const x=s.inc[0][0],a=s.inc[0][1],b=s.inc[1][1],m=new T.MeshPhysicalMaterial({color:0x6a35c4,roughness:.42}),tb=(ps,r=.46)=>{const me=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(p=>new T.Vector3(p[0],-p[1],p[2]||2))),ps.length*8,r,6),m);me.castShadow=true;me.renderOrder=3;G.add(me)};
 if(cl.sc||cl.skin||!cl.bites.length)return;const ys=[...cl.bites].sort((p,q)=>p-q),f=Q.tec==='F',w=f?9:4.6;
 for(const y of ys){tb([[x-w,y,-1],[x-w*.6,y-.3,1.6],[x+w*.6,y+.3,1.6],[x+w,y,-1]]);const nu=new T.Mesh(new T.SphereGeometry(f||!cl.alba?1.15:.01,8,6),m);nu.position.set(x+w*.5,-y,2);G.add(nu)}
 if(!f)for(let i=1;i<ys.length;i++)tb([[x+w,ys[i-1],-1],[x,(ys[i-1]+ys[i])/2,.6],[x-w,ys[i],-1]],.34);
}

/* ---------- instrumento en la mano ---------- */
const M={g:null,tool:null,p:[0,0],alza:1,ver:false,baja:false,abre:0,mancha:0};
function mano(){M.g=new T.Group();M.g.visible=false;sc.add(M.g)}
function toma(t){if(!T||M.tool===t&&M.g.children.length)return;M.tool=t;M.g.clear();if(!t)return;const n=DE[t]||t,z=G;G=M.g;const x=pieza(n,[0,0],{w:100,centro:n==='gasa',ancla:false,orden:40,sombra:.34,z:0});G=z;M.pz=x;M.mancha=0;aviva()}
function ponMano(dt){const m=M;if(!m.pz||!marco)return;m.g.visible=m.ver&&!!m.tool&&Q&&!Q.fin;if(!m.g.visible)return;m.alza+=((m.baja?0:1)-m.alza)*(1-Math.exp(-dt*16));const n=DE[m.tool]||m.tool,e=n==='gasa'?marco.w*.2/100:marco.w*(PUNTA[n]?.[2]||.6)/100;m.g.position.set(m.p[0],-m.p[1],90);m.g.scale.setScalar(e*(1+m.alza*.05));m.pz.userData.alto=(2+m.alza*9)/1;m.pz.userData.giro=m.baja&&/metz|mayo/.test(n)?Math.sin(performance.now()/60)*2.4:0;coloca(m.pz,[0,0]);m.pz.position.z=0;m.pz.userData.s.material.opacity=.42-m.alza*.16;if(n==='gasa')m.pz.userData.m.material.color.setRGB(1,1-m.mancha*.62,1-m.mancha*.6)}

/* ---------- cámara: se acerca a donde se trabaja ---------- */
function encuadra(f,ya){meta=f;if(!marco||ya||B.reduced)marco={...f};aviva()}
function camara(dt){if(!marco||!cv.isConnected)return;const k=B.reduced?1:1-Math.exp(-dt*7);if(!gesto)for(const a of ['x','y','w','h'])marco[a]+=(meta[a]-marco[a])*k;
 const W=cv.clientWidth||1,H=cv.clientHeight||1,z=Math.max(marco.w/W,marco.h/(H-46)),w=W*z,h=H*z,cy=marco.y-23*z;marco.aw=w;marco.cy=cy;cam.left=-w/2;cam.right=w/2;cam.top=h/2;cam.bottom=-h/2;cam.position.set(marco.x,-cy,1200);cam.updateProjectionMatrix();
 sol.position.set(marco.x-330,-marco.y+430,760);sol.target.position.set(marco.x,-marco.y,0);const r=Math.max(w,h)*.62,s=sol.shadow.camera;s.left=-r;s.right=r;s.top=r;s.bottom=-r;s.updateProjectionMatrix();TELA.material.uniforms.lu.value.set(marco.x,marco.y);
 svg?.setAttribute('viewBox',`${(marco.x-w/2).toFixed(2)} ${(cy-h/2).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}`)}

/* ---------- gestos en vivo ---------- */
let gesto=null;
function abajo(p,tool,tactil){aviva();M.p=p;M.ver=true;M.baja=true;gesto={ps:[p],t:performance.now(),tool,tactil,d:0};const v=Q.s.view;
 if((v==='organ'||v==='utero')&&/dedo|adson|snook|hemo/.test(tool)){tiro.a=corr(p);tiro.m=[0,0];U.tira.value.x=p[0];U.tira.value.y=-p[1];tiro.a=p;U.rad.value=v==='organ'?100:80}
 if(paso==='piel'&&tool==='bisturi'||paso==='piel_f'&&tool==='bisturi')cortando={c:new Float32Array(N),w:new Float32Array(N),y0:p[1],y1:p[1],x:Q.tec==='F'?485:400}}
function mueve(p){M.p=p;if(!gesto)return aviva(200);aviva();const g=gesto,l=g.ps[g.ps.length-1];g.d+=Math.hypot(p[0]-l[0],p[1]-l[1]);g.ps.push(p);
 if(g.tool==='gasas'){const q=seca(p);M.mancha=Math.min(1,M.mancha+q*.012);return}
 const o=g.ps[0];if(U.rad.value&&(Q.s.view==='organ'||Q.s.view==='utero')&&/dedo|adson|snook|hemo/.test(g.tool)){const dx=(p[0]-o[0])*.5,dy=(p[1]-o[1])*.5,L=Math.hypot(dx,dy),k=L>46?46/L:1;tiro.m=paso==='ancho'?[dx*.3,dy*.3]:[dx*k,dy*k]}
 if(cortando){const c=cortando,a=kY(Math.min(l[1],p[1])),b=kY(Math.max(l[1],p[1]));for(let i=a;i<=b;i++){const y=i/(N-1)*600,s=Math.abs(p[1]-l[1])<.01?1:(y-l[1])/(p[1]-l[1]);c.c[i]=clamp(l[0]+(p[0]-l[0])*clamp(s,0,1)-c.x,-31,31)}c.y0=Math.min(c.y0,p[1]);c.y1=Math.max(c.y1,p[1]);const A=kY(c.y0),Z=kY(c.y1),L=Math.max(1,Z-A);for(let i=1;i<N;i++)if(i>Z)c.c[i]=c.c[Z];for(let i=0;i<A;i++)c.c[i]=c.c[A];const mx=Math.min(6.2,(c.y1-c.y0)*.16);for(let i=A;i<=Z;i++){c.w[i]=mx*Math.pow(Math.sin(Math.PI*clamp((i-A)/L*.94+.03,0,1)),.55);if(poros[i]>.93&&Math.random()<.12)brota(c.x+c.c[i]+(poros[(i*7)%N]>.5?.8:-.8)*c.w[i],i/(N-1)*600,.3)}return}
 const inc=Q.s.inc;if(inc){const den=Math.abs(p[0]-inc[0][0])<20,a=inc[0][1],b=inc[1][1];
  const pinta=(arr,v,r)=>{for(let i=kY(Math.max(a,p[1]-r));i<=kY(Math.min(b,p[1]+r));i++)arr[i]=Math.max(arr[i],v*Math.pow(Math.sin(Math.PI*clamp(((i/(N-1)*600)-a)/(b-a)*.94+.03,0,1)),.55))};
  if(paso==='subcut'&&g.tool==='metz'&&den){pinta(vivo.f,1,9);if(Math.random()<.12)brota(inc[0][0]+(Math.random()<.5?-6:6),p[1],.35)}
  if(paso==='ampliar'&&/mayo|metz/.test(g.tool)&&den)pinta(vivo.a,6.4,8);
  if(/^(sc|pielc)$/.test(paso)&&g.tool==='porta'&&den){const m=paso==='sc'?2.6:0;for(let i=kY(Math.max(a,p[1]-9));i<=kY(Math.min(b,p[1]+9));i++)pared.mw[i]=Math.min(pared.mw[i],m)}
  if(/^m[123]$/.test(paso)&&/metz|hemo/.test(g.tool)&&Math.hypot(p[0]-485,p[1]-283)<60)pared.op=Math.min(1,g.d/75)}
 if(paso==='ancho'&&g.tool==='dedo'&&MEM.g){agujero(MEM.g,p,8);MEM.me.userData.tx.needsUpdate=true}}
function arriba(bien){M.baja=false;gesto=null;tiro.m=[0,0];if(!bien){vivo.f.fill(0);vivo.a.fill(0);if(cortando){const c=cortando;setTimeout(()=>{if(cortando===c)cortando=null;aviva()},B.reduced?0:650)}if(/^m[123]$/.test(paso))pared.op=0;metaPared();if(paso==='ancho')firma=''}else{cortando=null}aviva()}

/* ---------- cuadro ---------- */
const aviva=(ms=900)=>{vivoHasta=Math.max(vivoHasta,performance.now()+ms);sucio=true};
let lupa=null;
function cuadro(ah){raf=requestAnimationFrame(cuadro);if(!Q||!cv.isConnected)return;const act=gesto||ah<vivoHasta||Q.bleed?.on||SG.hay&&sucio;
 if(B.reduced&&!act&&!sucio)return;if(!act&&ah-ult<33)return;   // en reposo solo respira: medio ritmo gasta menos batería
 const dt=Math.min(.05,(ah-ult)/1000||.016);if(act&&ult&&ah-ult<200){lentos=lentos*.95+(ah-ult>26?1:0)*.05;if(lentos>.6&&cal>.6){cal-=.15;lentos=0}}ult=ah;sucio=false;
 const pr=Math.min(devicePixelRatio||1,2)*cal,W=cv.clientWidth,H=cv.clientHeight;if(cv._w!==W||cv._h!==H||cv._r!==pr){cv._w=W;cv._h=H;cv._r=pr;rd.setPixelRatio(pr);rd.setSize(W,H,false)}
 for(const i of [0,1]){tiro.v[i]+=((tiro.m[i]-tiro.o[i])*130-tiro.v[i]*13)*dt;tiro.o[i]+=tiro.v[i]*dt}U.tira.value.set(tiro.a[0],-tiro.a[1],tiro.o[0],-tiro.o[1]);
 if(pared.mat&&/abord|flanco/.test(Q.s.view)){fisPared(dt);pared.mat.uniforms.t.value=B.reduced?0:(ah-t0)/1000}
 fisSangre(dt);
 G?.traverse(x=>{const u=x.userData;if(!u)return;if(u.nace){const k=clamp((ah-u.nace)/(u.hilo?420:240),0,1),e=1-Math.pow(1-k,3),s=u.hilo?1.7-.7*e:1.16-.16*e;x.scale.set(s*(u.fl||1),s,s);if(u.m)u.m.material.opacity=e;if(k>=1){u.nace=0;x.scale.set(u.fl||1,1,1)}else aviva(300)}
  if(u.ancla&&u.p){const q=corr(u.p);x.position.set(q[0],-q[1],u.z)}
  if(u.seva){const k=clamp((ah-u.seva)/1100,0,1),e=k*k;x.position.set((u.hacia[0]-400)*.5*e,170*e,-30*e);if(k<1)aviva(300);else{x.visible=false}}
  if(u.sube){const k=clamp((ah-u.sube)/700,0,1);x.position.y=34*(1-Math.pow(1-k,3));if(k<1)aviva(300)}});
 camara(dt);ponMano(dt);rd.render(sc,cam);cuenta++;
 if(lupa){const ver=gesto?.tactil;lupa.hidden=!ver;if(ver){const z=marco.aw/W,x=(M.p[0]-marco.x)/z+W/2,y=(M.p[1]-marco.cy)/z+H/2,s=lupa.width/2/1.9;lupa.classList.toggle('der',x<W*.5&&y<190);const g=lupa.getContext('2d');g.drawImage(cv,(x-s/pr)*pr,(y-s/pr)*pr,s*2,s*2,0,0,lupa.width,lupa.height);g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();const c=lupa.width/2;g.moveTo(c-9,c);g.lineTo(c+9,c);g.moveTo(c,c-9);g.lineTo(c,c+9);g.stroke()}}}
let cuenta=0;

/* ---------- sincronía con la cirugía ---------- */
const VI={abord:()=>vPared(0),flanco:()=>vPared(1),corte:vCorte,organ:vOrgano,utero:vUtero,pieza:vPieza,conteo:vConteo};
const suelta=g=>g.traverse(x=>{x.geometry?.dispose();if(x.material&&x.material!==pared.mat){const t=x.userData.tx;t?.dispose();x.material.dispose()}});
function pinta(q,id,f){if(!T)return;const antes=Q;Q=q;const v=Q.s.view,s=Q.s,cambio=!antes||antes!==q||G?.userData.v!==v+Q.side;paso=id;vivo.f.fill(0);vivo.a.fill(0);
 const fi=JSON.stringify([v,Q.side,Q.tec,Q.caso,s.intest,s.rem,s.o,s.ut,s.cl,s.found,v==='conteo'&&Q.r.gasa,/abord|flanco/.test(v)?[s.layer==='tent'||s.layer==='punz',id==='buscar']:0]);
 if(fi!==firma){firma=fi;if(G){suelta(G);sc.remove(G)}G=new T.Group();G.userData.v=v+Q.side;sc.add(G);VI[v](!cambio);
  if(/abord|flanco/.test(v)){puntadas();if(s.layer==='tent'||s.layer==='punz')pieza('adson',s.tent,{w:66,giro:78,ancla:false,orden:10,nace:s.layer==='tent',alto:3});
   if(id==='buscar'&&!s.found){const p=Q.tec==='L'?[418,s.inc[1][1]-14]:[501,293];gasa(p[0],p[1],15,18,1)}
   if(s.cl.tat){const g=new T.PlaneGeometry(2.6,20);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0x1f7a45,transparent:true,opacity:.78,toneMapped:false}));m.position.set(s.cl.tat[0],-s.cl.tat[1],-20);G.add(m)}}
  if(cambio){limpia();zona();tiro.o=[0,0];tiro.v=[0,0]}}
 if(/abord|flanco/.test(v)){metaPared();if(!antes||antes!==q)for(const [a,b] of [['w','mw'],['f','mf'],['a','ma']])pared[a].set(pared[b])}
 encuadra(f,cambio);toma(Q.tool)}
function monta(caja,sv,lp){caja.prepend(cv);svg=sv;lupa=lp;marco=null;firma='';Q=null;M.ver=false;cancelAnimationFrame(raf);ult=0;raf=requestAnimationFrame(cuadro)}
const para=()=>{cancelAnimationFrame(raf);Q=null;gesto=null;svg=null;cortando=null};
B.campo={carga,monta,pinta,para,toma,abajo,mueve,arriba,seca,corr,haySangre:()=>SG.b.reduce((a,b)=>a+(b>.2?1:0),0),limpia:()=>T&&limpia(),listo:()=>!!T,corta:()=>cortando&&{cm:(cortando.y1-cortando.y0)/(Q.tec==='F'?50:30)},foco:v=>{M.ver=v;aviva(200)},donde:p=>{M.p=p},cuadros:()=>cuenta,info:()=>rd&&{t:rd.info.render.triangles,c:rd.info.render.calls,cal}};
})();
