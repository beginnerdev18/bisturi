/* Quirófano: la cirugía se hace con gestos sobre el campo. Acá están los pasos y sus reglas; el tejido lo dibuja campo3d.js */
(()=>{
const B=window.B,{esc}=B;
const d2=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const plen=ps=>ps.reduce((s,p,i)=>i?s+d2(p,ps[i-1]):0,0);
const segD=(p,a,b)=>{const vx=b[0]-a[0],vy=b[1]-a[1];const t=B.clamp(((p[0]-a[0])*vx+(p[1]-a[1])*vy)/(vx*vx+vy*vy),0,1);return [Math.hypot(p[0]-(a[0]+t*vx),p[1]-(a[1]+t*vy)),t]};
const inter=(p1,p2,p3,p4)=>{const d=(p2[0]-p1[0])*(p4[1]-p3[1])-(p2[1]-p1[1])*(p4[0]-p3[0]);if(!d)return null;const t=((p3[0]-p1[0])*(p4[1]-p3[1])-(p3[1]-p1[1])*(p4[0]-p3[0]))/d,u=((p3[0]-p1[0])*(p2[1]-p1[1])-(p3[1]-p1[1])*(p2[0]-p1[0]))/d;return t>=0&&t<=1&&u>=0&&u<=1?{t,u}:null};
const pathInter=(ps,a,b)=>{for(let i=1;i<ps.length;i++){const r=inter(ps[i-1],ps[i],a,b);if(r)return r}return null};
const bez=(P,t)=>{const m=1-t;return [0,1].map(k=>m*m*m*P[0][k]+3*m*m*t*P[1][k]+3*m*t*t*P[2][k]+t*t*t*P[3][k])};
const sample=(segs,n=24)=>segs.flatMap(S=>Array.from({length:n},(_,i)=>bez(S,i/(n-1))));
const near=(p,pts)=>Math.min(...pts.map(q=>d2(p,q)));
const ang=(a,b)=>{let x=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI;x=((x%180)+180)%180;return x};
const angDiff=(a,b)=>{const d=Math.abs(a-b)%180;return Math.min(d,180-d)};

/* ---------- geometría ---------- */
const U=[400,215],PUB=[400,470],T1=300,T2=385;            // línea media: ombligo, pubis y tercios
const RIB=[[250,110],[262,210],[275,300],[288,400],[300,480]],CREST=[580,130],TROCH=[600,420],CEN=[485,283]; // flanco
const PED0=[455,245],PED1=[300,30],OV=[470,250],WIN=[384,200],SUSP0=[480,235],SUSP1=[640,30];
const HORN=[[[440,570],[470,500],[520,430],[520,360]],[[520,360],[520,320],[505,300],[490,290]]],HORNP=sample(HORN);
const pedP=t=>[PED0[0]+(PED1[0]-PED0[0])*t,PED0[1]+(PED1[1]-PED0[1])*t];
const PEDANG=Math.atan2(PED1[1]-PED0[1],PED1[0]-PED0[0])*180/Math.PI;
const FIB={m1:[45,'oblicuo abdominal externo','caudoventral (hacia abajo y atrás)'],m2:[135,'oblicuo abdominal interno','cranioventral (hacia abajo y adelante)'],m3:[90,'transverso del abdomen','dorsoventral (vertical)']};

/* ---------- instrumental ---------- */
const TOOLS=['dedo','bisturi','adson','metz','mayo','snook','hemo','porta','gasas','tinta'];
const TN={dedo:'Dedo',bisturi:'Bisturí n.º 10',adson:'Pinza Adson',metz:'Metzenbaum',mayo:'Tijera de Mayo',snook:'Gancho de Snook',hemo:'Pinza hemostática',porta:'Porta + sutura',gasas:'Gasa',tinta:'Tinta de tatuaje'};
const ICON={dedo:'<path d="M14 30 C14 14 30 10 52 14 L96 18 Q108 22 96 28 L52 32 C40 36 20 40 14 30Z" fill="light-dark(#d9e7f5,#9fb6cc)"/><path d="M90 18 Q104 22 92 28" stroke-width="2"/>',
 tinta:'<rect x="10" y="16" width="70" height="12" rx="5" fill="light-dark(#e8ecec,#9aa)"/><path d="M80 16 L100 20 L104 22 L100 24 L80 28Z" fill="#1f8f4a"/><rect x="18" y="16" width="16" height="12" fill="#1f8f4a"/>'};
const icon=id=>`<svg viewBox="0 0 120 44" fill="none" stroke="var(--ink)" stroke-linecap="round" aria-hidden="true">${ICON[id]||B.T[id][2]}</svg>`;

/* ---------- estado ---------- */
let Q=null,stage=null,raf=0,tick=0,drag=null;
const CASOS={luna:{n:'Luna',w:3.2,f:{}},canela:{n:'Canela (en celo)',w:3.6,f:{celo:1}},mora:{n:'Mora (obesa)',w:6.5,f:{obesa:1}}};
function newQ(tec,diff,caso){
 const real=diff==='real';
 return {tec,diff,caso,i:0,tool:null,err:[],help:0,pts:100,t0:Date.now(),fin:false,msg:null,side:1,taps:[],
  vit:{hr:150,sp:98,co:40,t:37.6},spike:0,bleed:null,
  r:{intest:real&&Math.random()<.4,sangra:real&&Math.random()<.3,gasa:real&&Math.random()<.35},
  s:{view:tec==='L'?'abord':'flanco',marks:[],inc:null,layer:null,tent:null,o:[{},{}],ut:{},cl:{bites:[]},rem:false,found:false},
  list:buildList(tec)};
}

/* ---------- pasos ---------- */
const ok=(m)=>({ok:1,m});
const er=(m,sev='pos',cat)=>({ok:0,m,sev,cat:cat||sev});
const along=(ps,a,b,tol=18)=>{const inn=ps.filter(p=>segD(p,a,b)[0]<tol);if(inn.length<ps.length*.7)return 0;const ts=inn.map(p=>segD(p,a,b)[1]);return Math.max(...ts)-Math.min(...ts)};
const incA=()=>Q.s.inc[0],incB=()=>Q.s.inc[1];
const O=()=>Q.s.o[Q.side-1];

const S={
/* ---- línea media ---- */
marcas:{v:'abord',tool:'dedo',t:'Referencias',x:'Palpá y tocá el ombligo; después, el borde craneal del pubis.',kind:'tap',
 act(g){const p=g.p,m=Q.s.marks;
  if(!m.length){if(d2(p,U)<28){m.push(U);return {ok:0,partial:1,m:'Ombligo. Ahora el pubis.'}}return er('Eso no es el ombligo: buscá la cicatriz pequeña en la línea media.')}
  if(Math.abs(p[0]-400)<30&&Math.abs(p[1]-PUB[1])<30){m.push(PUB);return ok('Dividís la distancia en tres: la incisión va en el tercio medio.')}
  return er('El pubis está más caudal, al final del abdomen, en la línea media.')},
 hint:()=>Q.s.marks.length?ghost(PUB):ghost(U),demo:()=>[{type:'tap',p:U},{type:'tap',p:PUB}]},
piel:{v:'abord',tool:'bisturi',t:'Incisión de piel',x:'Cortá la piel sobre la línea media, en el tercio medio, de 2 a 3 cm. Arrastrá en línea recta.',kind:'drag',
 act(g){const ps=g.path,ys=ps.map(p=>p[1]),y0=Math.min(...ys),y1=Math.max(...ys),dev=Math.max(...ps.map(p=>Math.abs(p[0]-400))),L=y1-y0;
  const st=Math.max(...ps.map(p=>segD(p,ps[0],ps[ps.length-1])[0]));
  if(L<40)return er('Muy corta: con menos de 2 cm no vas a poder sacar el útero sin desgarrar.');
  if(dev>16)return er('Te saliste de la línea media: cortás sobre el músculo recto, sangra más y la línea alba queda al costado.');
  if(y0<T1-12)return er(y0<U[1]+25?'Demasiado cerca del ombligo. En la gata el cuerpo uterino queda caudal: vas a tener que ampliar hacia el pubis.':'Empezaste muy craneal: la incisión va en el tercio medio, entre ombligo y pubis.');
  if(y1>T2+14)return er('Te fuiste muy caudal: cerca del pubis la vejiga queda debajo y el abordaje al ovario es peor.');
  if(L>100)return er('Más de 3 cm: más trauma y más tiempo de cierre sin necesidad.','pos');
  if(st>12)return er('No fue recta: los bordes irregulares cicatrizan peor.');
  Q.s.inc=[[400,y0],[400,y1]];Q.s.layer='piel';return ok(`Incisión de ${B.num(L/30,1)} cm en el tercio medio.`)},
 hint:()=>`<path d="M400 ${T1+6} V${T2-6}" class="gh"/>`,demo:()=>[{type:'drag',path:line([400,T1+8],[400,T2-8])}]},
subcut:{v:'abord',tool:'metz',t:'Subcutáneo',x:'Separá el tejido subcutáneo a lo largo de la incisión hasta ver la línea alba.',kind:'drag',
 act(g){const c=along(g.path,incA(),incB(),20);if(c<.6)return er('Recorré la incisión de punta a punta, dentro de ella.');Q.s.layer='subcut';return ok('Ahí está la línea alba: blanca, brillante, en el medio.')},
 hint:()=>`<path d="M400 ${incA()[1]} V${incB()[1]}" class="gh"/>`,demo:()=>[{type:'drag',path:line(incA(),incB())}]},
tentar:{v:'abord',tool:'adson',t:'Levantar la línea alba',x:'Tomá la línea alba con la pinza y levantala para separarla de las vísceras.',kind:'tap',
 wrong:t=>t==='bisturi'?er('¡Cortar la línea alba sin levantarla! El bisturí puede entrar en la vejiga, el bazo o el intestino.','crit','seg'):null,
 act(g){const p=g.p;if(Math.abs(p[0]-400)>14||p[1]<incA()[1]-4||p[1]>incB()[1]+4)return er('Tomá la línea alba, dentro de la incisión.');Q.s.tent=[400,B.clamp(p[1],incA()[1]+10,incB()[1]-10)];Q.s.layer='tent';return ok('La levantaste: las vísceras quedan lejos de la hoja.')},
 hint:()=>ghost([400,(incA()[1]+incB()[1])/2]),demo:()=>[{type:'tap',p:[400,(incA()[1]+incB()[1])/2]}]},
punz:{v:'abord',tool:'bisturi',t:'Incisión punzante',x:'Con el filo hacia arriba, hacé una incisión punzante justo donde levantaste la línea alba.',kind:'tap',
 act(g){if(d2(g.p,Q.s.tent)>16)return er('La incisión punzante va en el punto que levantaste con la pinza.');Q.s.layer='punz';return ok('Entraste a la cavidad sin tocar nada de abajo.')},
 hint:()=>ghost(Q.s.tent),demo:()=>[{type:'tap',p:Q.s.tent}]},
ampliar:{v:'abord',tool:['mayo','metz'],t:'Ampliar la línea alba',x:'Ampliá la incisión de la línea alba con la tijera, del largo de la piel.',kind:'drag',
 act(g){const c=along(g.path,incA(),incB(),18);if(c<.6)return er('Recorré la línea alba a lo largo de la incisión.');
  const ys=g.path.map(p=>p[1]);Q.s.layer='open';
  if(Math.min(...ys)<incA()[1]-14||Math.max(...ys)>incB()[1]+14)return {ok:1,warn:1,m:'Cortaste más allá de la piel: la línea alba queda más larga y cuesta cerrarla. Seguís, pero ojo.'};
  return ok('Cavidad abierta. Protegé lo de abajo con la punta de la tijera.')},
 hint:()=>`<path d="M400 ${incA()[1]} V${incB()[1]}" class="gh"/>`,demo:()=>[{type:'drag',path:line(incA(),incB())}]},
gancho:{v:'corte',tool:'snook',t:'Gancho de Snook',x:'Esto es un corte transversal del abdomen. Entrá por la incisión, bajá pegada a la pared hasta dorsal, girá hacia la línea media y subí.',kind:'drag',
 act(g){const ps=g.path;if(d2(ps[0],[400,95])>60)return er('Empezá en la incisión (arriba, en el centro).');
  const wall=p=>{const nx=(p[0]-400)/300,ny=(p[1]-320)/230;return Math.abs(Math.hypot(nx,ny)-1)*230};
  const deep=ps.filter(p=>p[1]>330);if(!deep.length)return er('No llegaste a dorsal: el cuerno está junto a la pared, cerca del riñón.');
  const side=deep[0][0]>400?1:2;const wp=deep.filter(p=>wall(p)<60);
  if(wp.length<deep.length*.5)return er('Pasaste por el centro del abdomen: así sale intestino u omento. Bajá pegada a la pared.');
  const horn=side===1?[600,410]:[200,410];if(near(horn,ps)>45)return er('Bajaste por la pared pero no llegaste al cuerno: está dorsal, entre la pared y el riñón.');
  const end=ps[ps.length-1];if(end[1]>150)return er('Al final, levantá el gancho hasta la incisión.');
  Q.side=side;Q.s.view='organ';
  return ok(side===1?'Salió el cuerno izquierdo.':'Saliste por el lado derecho: sirve igual, empezás por el cuerno derecho.')},
 hint:()=>`<path d="M400 100 C560 120 690 260 640 380 C620 420 560 420 520 360 C470 280 420 160 400 110" class="gh"/>`,
 demo:()=>[{type:'drag',path:sample([[[400,100],[560,120],[690,260],[640,380]],[[640,380],[620,420],[560,420],[520,360]],[[520,360],[470,280],[420,160],[400,110]]],12)}]},
gancho_f:{v:'flanco',tool:['snook','adson'],t:'Sacar el cuerno',x:'El cuerno izquierdo suele estar justo debajo. Entrá por la abertura y traelo hacia afuera.',kind:'drag',
 act(g){if(d2(g.path[0],CEN)>40)return er('Empezá dentro de la abertura del flanco.');if(plen(g.path)<40)return er('Traelo hacia afuera con un movimiento más largo.');Q.s.view='organ';Q.side=1;return ok('Salió el cuerno izquierdo.')},
 hint:()=>`<path d="M${CEN[0]} ${CEN[1]} L${CEN[0]+40} ${CEN[1]-90}" class="gh"/>`,demo:()=>[{type:'drag',path:line(CEN,[CEN[0]+40,CEN[1]-90])}]},
intest:{v:'organ',kind:'choice',t:'¿Qué sacaste?',x:'Es más grueso, tiene vasos en abanico que vienen de un mesenterio y se mueve.',
 opts:()=>[['Es intestino: lo devuelvo con cuidado y vuelvo a buscar',1],['Es el cuerno uterino: sigo',0,'crit','Si pinzás o cortás intestino es una complicación grave. El cuerno es liso, rosado pálido, y sus vasos corren paralelos dentro del ligamento ancho.']],
 done(){Q.s.intest=false;return 'Bien. Lo devolviste y en el segundo intento sale el cuerno.'}},
seguir:{v:'organ',tool:['dedo','adson'],t:'Seguir el cuerno',x:'Seguí el cuerno uterino hacia arriba hasta encontrar el ovario.',kind:'drag',
 act(g){const ps=g.path;const on=ps.filter(p=>near(p,HORNP)<26).length/ps.length;if(on<.7)return er('Seguí el recorrido del cuerno, sin salirte.');if(d2(ps[ps.length-1],OV)>60)return er('Llegá hasta el ovario, al final del cuerno.');O().seg=1;return ok('Ovario a la vista, con su ligamento suspensorio tenso hacia el riñón.')},
 hint:()=>`<path d="${hornD()}" class="gh"/>`,demo:()=>[{type:'drag',path:HORNP.filter((_,i)=>i%3===0)}]},
susp:{v:'organ',tool:'dedo',t:'Ligamento suspensorio',x:'Estirá o rompé el ligamento suspensorio con el dedo: tensión firme hacia caudal (hacia abajo), sin tirones.',kind:'drag',
 act(g){const ps=g.path;if(near(ps[0],line(SUSP0,SUSP1,10))>36)return er('Empezá sobre el ligamento suspensorio: la banda blanca que va del ovario hacia el riñón.');
  const dy=ps[ps.length-1][1]-ps[0][1];if(dy<45)return er('La tensión va hacia caudal (hacia abajo), no hacia los lados.');
  Q.spike=7;const v=plen(ps)/Math.max(1,g.dur);const lim=CASOS[Q.caso].f.celo?.9:1.5;O().susp=1;
  if(v>lim){O().susp=2;startBleed(pedP(.08),'pedículo');return Object.assign(er('¡Tirón brusco! Se desgarraron vasos ováricos y sangra. Primero controlá el sangrado.','tej'),{advance:1})}
  return ok('El ovario ya se mueve libre. Mirá el monitor: la tracción del suspensorio es el estímulo más doloroso de la cirugía.')},
 hint:()=>`<path d="M${(SUSP0[0]+SUSP1[0])/2} ${(SUSP0[1]+SUSP1[1])/2} l-10 110" class="gh"/>`,demo:()=>[{type:'drag',path:line([560,132],[548,250]),dur:900}]},
ventana:{v:'organ',tool:['hemo','dedo'],t:'Ventana en el mesovario',x:'Hacé una ventana en la zona sin vasos, justo caudal a los vasos ováricos.',kind:'tap',
 act(g){const p=g.p,[dv]=segD(p,PED0,PED1);if(dv<14){startBleed(p,'vasos ováricos',1,['ventana']);return Object.assign(er('Perforaste los vasos ováricos: sangra.','tej'),{advance:1})}
  if(d2(p,OV)<34)return er('Muy pegado al ovario: ahí está el ligamento propio.');if(d2(p,WIN)>34)return er('Más cerca del pedículo: justo caudal a los vasos, donde la membrana es transparente.');
  O().win=1;return ok('Ventana hecha: las pinzas van a pasar solo alrededor del pedículo.')},
 hint:()=>ghost(WIN),demo:()=>[{type:'tap',p:WIN}]},
pinzas:{v:'organ',tool:'hemo',t:'Técnica de tres pinzas',x:'Colocá tres pinzas sobre el pedículo: la primera lejos del ovario, la segunda junto a ella y la tercera cerca del ovario, sin tocarlo.',kind:'tap',
 act(g){const o=O();o.cl=o.cl||[];const [dv,t]=segD(g.p,PED0,PED1);
  if(dv>20)return er('La pinza va cruzando el pedículo (la banda con los vasos).');
  const k=o.cl.length;
  if(k===0&&t<.42)return er('La primera pinza va lejos del ovario, hacia el riñón: así queda lugar para las otras dos.');
  if(k>0&&t>o.cl[k-1]-.06)return er('Cada pinza nueva va más cerca del ovario que la anterior, sin encimarse.');
  if(t<.12){o.cl.push(t);Q.s.rem=true;return Object.assign(er('¡Pinza sobre el ovario! Si cortás ahí queda tejido ovárico: síndrome de ovario remanente.','crit','seg'),{advance:k===2})}
  o.cl.push(t);if(o.cl.length<3)return {ok:0,partial:1,m:`Pinza ${k+1} puesta.`};return ok('Tres pinzas en su lugar.')},
 hint:()=>{const n=(O().cl||[]).length;return ghost(pedP([.6,.42,.24][n]||.24))},demo:()=>[.6,.42,.24].slice((O().cl||[]).length).map(t=>({type:'tap',p:pedP(t)}))},
ligar:{v:'organ',tool:'porta',t:'Ligadura',x:'Quitá la pinza más alejada del ovario y ligá en el surco aplastado que dejó.',kind:'tap',
 act(g){const o=O(),cl=o.cl.map(pedP);const k=cl.map(c=>d2(c,g.p)).reduce((b,d,i,a)=>d<a[b]?i:b,0);
  if(d2(cl[k],g.p)>26)return er('Tocá la pinza que vas a reemplazar por la ligadura.');
  if(k!==0)return er('Se quita la pinza más lejana del ovario (la primera) y se liga en su surco.');
  o.lig=o.cl[0];o.cl=o.cl.slice(1);return ok(CASOS[Q.caso].f.obesa?'Ligado. Con tanta grasa, una ligadura transfixiante es más segura.':'Ligadura bien ajustada en el surco aplastado.')},
 hint:()=>ghost(pedP(O().cl[0])),demo:()=>[{type:'tap',p:pedP(O().cl[0])}]},
cortar:{v:'organ',tool:'metz',t:'Cortar el pedículo',x:'Cortá entre la segunda y la tercera pinza (entre las dos que quedan).',kind:'drag',
 act(g){const o=O();const r=pathInter(g.path,PED0,PED1);if(!r)return er('Cortá atravesando el pedículo con la tijera.');
  const t=r.u,[c2,c3]=o.cl;
  if(t>o.lig){o.cut=t;startBleed(pedP(Math.min(.95,o.lig+.1)),'pedículo sin ligar',1,['religar']);return Object.assign(er('¡Cortaste por encima de la ligadura! El muñón queda sin ligar, se retrae y sangra.','crit','seg'),{advance:1})}
  if(t>c2){o.cut=t;return {ok:1,warn:1,m:'Cortaste entre la ligadura y la segunda pinza: queda muy poco muñón de seguridad.'}}
  if(t<c3){o.cut=t;Q.s.rem=true;return Object.assign(er('Cortaste junto al ovario, más allá de la tercera pinza: podés dejar tejido ovárico.','crit','seg'),{advance:1})}
  o.cut=t;return ok('Corte limpio entre las pinzas.')},
 hint:()=>{const m=pedP((O().cl[0]+O().cl[1])/2);return `<path d="M${m[0]-30} ${m[1]+22} L${m[0]+30} ${m[1]-22}" class="gh"/>`},
 demo:()=>{const m=pedP((O().cl[0]+O().cl[1])/2);return [{type:'drag',path:line([m[0]-30,m[1]+22],[m[0]+30,m[1]-22])}]}},
revisar:{v:'organ',tool:'adson',t:'Revisar el muñón',x:'Antes de soltar: tomá el muñón con la pinza de disección, aflojá la pinza y mirá si sangra.',kind:'tap',
 act(g){const o=O();if(d2(g.p,pedP(o.cl[0]))>34)return er('Tomá el muñón, junto a la pinza que queda del lado del riñón.');
  if(Q.r.sangra&&!o.rev){o.rev=1;Q.r.sangra=false;startBleed(pedP(o.lig),'ligadura floja',.6,['religar','revisar'],1);return Object.assign(er('Al aflojar, la ligadura deja salir sangre. No lo sueltes: poné otra ligadura.','tej'),{advance:1})}
  o.done=1;o.cl=o.cl.slice(1);return ok('No sangra. Lo soltás despacio y vuelve al abdomen.')},
 hint:()=>ghost(pedP(O().cl[0])),demo:()=>[{type:'tap',p:pedP(O().cl[0])}]},
contra:{v:'organ',tool:['dedo','adson'],t:'El otro cuerno',x:'Seguí el cuerno hacia abajo hasta la bifurcación y subí por el otro cuerno.',kind:'drag',
 act(g){const ps=g.path;if(near([440,560],ps)>50)return er('Bajá por el cuerno hasta la incisión (la bifurcación está ahí abajo).');
  const e=ps[ps.length-1];if(e[0]>390||e[1]>470)return er('Después subí por el otro lado: el otro cuerno sale del lado opuesto.');
  Q.side=Q.side===1?2:1;O().seg=1;return ok('Ahí está el otro ovario. Repetí la técnica.')},
 hint:()=>`<path d="M470 470 C450 560 380 580 360 500 L330 380" class="gh"/>`,demo:()=>[{type:'drag',path:sample([[[470,470],[450,560],[380,580],[360,500]],[[360,500],[350,460],[340,420],[330,380]]],10)}]},
contra_f:{v:'organ',tool:['dedo','adson'],t:'El otro cuerno',x:'Por el flanco, traccioná con suavidad el cuerno hacia la incisión hasta la bifurcación y sacá el otro cuerno.',kind:'drag',
 act(g){return S.contra.act(g)},hint:()=>S.contra.hint(),demo:()=>S.contra.demo()},
hemost:{v:null,tool:'hemo',t:'¡Sangra!',x:'Comprimí y pinzá el vaso que sangra. Tocá el centro del sangrado con la pinza hemostática.',kind:'tap',
 act(g){const b=Q.bleed;if(!b)return ok('Controlado.');if(d2(g.p,bxy())>Math.max(24,b.r*.5))return er('Pinzá en el origen, en el centro del charco, no a ciegas.');b.on=false;b.fade=1;Q.vit.hr=Math.max(150,Q.vit.hr-25);return ok(`Pinzado (${b.src}). Después lo ligás y seguís.`)},
 hint:()=>Q.bleed?ghost(bxy()):'',demo:()=>[{type:'tap',p:bxy()}]},
religar:{v:'organ',tool:'porta',t:'Nueva ligadura',x:'Poné una segunda ligadura sobre el muñón, por encima de la primera.',kind:'tap',
 act(g){const o=O();if(d2(g.p,pedP(o.cl[0]))>40)return er('Ligá el muñón, junto a la pinza.');o.lig2=1;Q.bleed&&(Q.bleed.on=false,Q.bleed.fade=1);return ok('Doble ligadura. Ahora no sangra.')},
 hint:()=>ghost(pedP(O().cl[0])),demo:()=>[{type:'tap',p:pedP(O().cl[0])}]},
ancho:{v:'utero',tool:['dedo','porta'],t:'Ligamento ancho',x:()=>CASOS[Q.caso].f.celo?'En celo los vasos del ligamento ancho están grandes: ligalos con el porta (tocá los vasos) y después rompé el ligamento con el dedo, de cada lado.':'Rompé el ligamento ancho con el dedo, de cada lado del útero (arrastrá a través de la membrana).',kind:'drag',
 act(g){const u=Q.s.ut;u.an=u.an||[0,0];
  if(g.type==='tap'){if(Q.tool!=='porta')return er('Para romper el ligamento, arrastrá con el dedo.');const sd=g.p[0]>400?0:1;if(Math.abs(Math.abs(g.p[0]-400)-95)>45||g.p[1]<280||g.p[1]>470)return er('Ligá los vasos que corren por el ligamento ancho, al costado del útero.');u.lv=u.lv||[0,0];u.lv[sd]=1;return {ok:0,partial:1,m:'Vasos ligados de ese lado.'}}
  if(Q.tool!=='dedo')return er('El ligamento ancho se rompe con el dedo; el porta es para ligar.','tool');
  const sd=g.path[0][0]>400?0:1;const xs=g.path.map(p=>Math.abs(p[0]-400));if(Math.max(...xs)-Math.min(...xs)<40)return er('Atravesá la membrana de adentro hacia afuera.');
  u.an[sd]=1;
  if(CASOS[Q.caso].f.celo&&!(u.lv||[])[sd]){startBleed([sd?305:495,380],'vasos del ligamento ancho',1,u.an[0]&&u.an[1]?[]:['ancho']);return Object.assign(er('En celo, romperlo sin ligar hace sangrar los vasos uterinos.','tej'),{advance:1})}
  if(u.an[0]&&u.an[1])return ok('Los dos ligamentos anchos están libres.');return {ok:0,partial:1,m:'Listo de este lado. Ahora del otro.'}},
 hint:()=>`<path d="M460 380 l90 -20" class="gh"/><path d="M340 380 l-90 -20" class="gh"/>`,
 demo:()=>[...(CASOS[Q.caso].f.celo?[{type:'tap',p:[495,380],tool:'porta'},{type:'tap',p:[305,380],tool:'porta'}]:[]),{type:'drag',path:line([460,380],[550,360]),tool:'dedo'},{type:'drag',path:line([340,380],[250,360]),tool:'dedo'}]},
cuerpo_lig:{v:'utero',tool:'porta',t:'Ligar el cuerpo uterino',x:'Ligá el cuerpo uterino justo craneal al cérvix (por delante de él).',kind:'tap',
 act(g){const p=g.p;if(Math.abs(p[0]-400)>18)return er('La ligadura va sobre el cuerpo uterino, en la línea media.');
  if(p[1]>488)return er('¡Sobre el cérvix o la vagina! Tan caudal podés atrapar los uréteres.','crit','seg');
  if(p[1]<425)return er('Muy craneal: queda un muñón uterino largo, que puede infectarse.');
  Q.s.ut.lig=p[1];return ok('Ligadura por delante del cérvix.')},
 hint:()=>ghost([400,460]),demo:()=>[{type:'tap',p:[400,460]}]},
cuerpo_pinza:{v:'utero',tool:'hemo',t:'Pinza en el cuerpo',x:'Colocá una pinza craneal a la ligadura (del lado de la pieza).',kind:'tap',
 act(g){const u=Q.s.ut,p=g.p;if(Math.abs(p[0]-400)>20)return er('La pinza va sobre el cuerpo uterino.');if(p[1]>u.lig-8)return er('La pinza va por encima (craneal) de la ligadura, no sobre ella ni por debajo.');if(p[1]<u.lig-60)return er('Un poco más cerca de la ligadura.');u.cl=p[1];return ok('Pinza colocada.')},
 hint:()=>ghost([400,Q.s.ut.lig-28]),demo:()=>[{type:'tap',p:[400,Q.s.ut.lig-28]}]},
cuerpo_corte:{v:'utero',tool:'metz',t:'Cortar el cuerpo',x:'Cortá el cuerpo uterino entre la ligadura y la pinza.',kind:'drag',
 act(g){const u=Q.s.ut;const r=pathInter(g.path,[400,300],[400,560]);if(!r)return er('Cortá cruzando el cuerpo uterino.');const y=300+260*r.u;
  if(y>u.lig){startBleed([400,u.lig+20],'muñón uterino');u.cut=y;return Object.assign(er('¡Cortaste caudal a la ligadura! El muñón uterino queda sin ligar.','crit','seg'),{advance:1})}
  if(y<u.cl){u.cut=y;return {ok:1,warn:1,m:'Cortaste por encima de la pinza: sangra un poco del lado de la pieza. Cortá entre ligadura y pinza.'}}
  u.cut=y;return ok('Pieza liberada.')},
 hint:()=>{const y=(Q.s.ut.lig+Q.s.ut.cl)/2;return `<path d="M370 ${y} H430" class="gh"/>`},demo:()=>{const y=(Q.s.ut.lig+Q.s.ut.cl)/2;return [{type:'drag',path:line([368,y],[432,y])}]}},
munon:{v:'utero',tool:'adson',t:'Revisar el muñón uterino',x:'Tomá el muñón con la pinza de disección, revisá que no sangre y soltalo.',kind:'tap',
 act(g){if(d2(g.p,[400,Q.s.ut.lig+10])>36)return er('Tomá el muñón, debajo del corte.');Q.s.ut.out=1;Q.s.view='pieza';return ok('El muñón no sangra y vuelve al abdomen. La pieza va a la mesa.')},
 hint:()=>ghost([400,Q.s.ut.lig+10]),demo:()=>[{type:'tap',p:[400,Q.s.ut.lig+10]}]},
pieza:{v:'pieza',kind:'choice',t:'Revisá la pieza',x:'Mirá la pieza sobre la mesa. ¿Está completa?',
 opts:()=>[['Sí: dos ovarios completos, dos cuernos y el cuerpo',Q.s.rem?0:1,'seg','Mirá bien: a uno de los ovarios le falta una parte. Quedó tejido ovárico en la paciente.'],['No: a un ovario le falta una parte',Q.s.rem?1:0,'pos','Están los dos ovarios completos.']],
 done(){return Q.s.rem?'Bien visto. En la vida real habría que buscar el tejido que quedó antes de cerrar.':'Pieza completa: dos ovarios, dos cuernos y el cuerpo.'}},
conteo:{v:'conteo',kind:'choice',t:'Conteo de gasas',x:'Abriste 10 gasas al empezar. Contá las de la mesa y las del balde.',
 opts:()=>[['Están las 10: el conteo cierra',Q.r.gasa?0:1,'seg','Contá de nuevo: hay 9. Una gasa olvidada en el abdomen es una complicación grave.'],['Falta una: no cierro hasta encontrarla',Q.r.gasa?1:0,'pos','Contá de nuevo: están las 10.']],
 done(){if(Q.r.gasa){Q.list.splice(Q.i+1,0,mk('buscar'));return 'Bien: falta una. Hay que encontrarla antes de cerrar.'}return 'Conteo completo: podés cerrar.'}},
buscar:{v:'abord2',tool:['adson','hemo'],t:'Buscar la gasa',x:'Buscá la gasa que falta y sacala con la pinza.',kind:'tap',
 act(g){const p=gauzeAt();if(d2(g.p,p)>28)return er('No está ahí. Mirá con atención dentro y alrededor de la incisión.');Q.s.found=true;return ok('¡Encontrada! Estaba dentro del abdomen. Conteo: 10 de 10.')},hint:()=>ghost(gauzeAt()),demo:()=>[{type:'tap',p:gauzeAt()}]},
alba:{v:'cierre',tool:'porta',t:'Cierre de la línea alba',x:'Poné los puntos a lo largo de la línea alba, de punta a punta, tomando la fascia externa del recto: unos 3 a 5 mm entre punto y punto. Tocá cada punto y después «Listo».',kind:'taps',
 act(g){const a=incA(),b=incB(),p=g.p;if(Math.abs(p[0]-400)>16||p[1]<a[1]-10||p[1]>b[1]+10)return er('Los puntos van sobre la incisión de la línea alba.');Q.s.cl.bites.push(p[1]);return {ok:0,partial:1,m:`${Q.s.cl.bites.length} punto${Q.s.cl.bites.length>1?'s':''}.`}},
 fin(){const a=incA()[1],b=incB()[1],ys=[...Q.s.cl.bites].sort((x,y)=>x-y);if(ys.length<3)return er('Faltan puntos: cerrá toda la línea alba.');
  const gaps=ys.slice(1).map((y,i)=>y-ys[i]);const mx=Math.max(...gaps),mn=Math.min(...gaps);
  if(ys[0]>a+12||ys[ys.length-1]<b-12)return er('Quedaron las puntas sin cerrar: ahí se forma una hernia.','seg');
  if(mx>22)return er('Hay un hueco grande entre dos puntos: riesgo de hernia. Reacomodá.','pos');
  if(mn<5)return {ok:1,warn:1,m:'Algunos puntos quedaron muy juntos: demasiados puntos isquemian el tejido. El cierre es seguro, pero espaciá más.'};
  Q.s.cl.alba=1;return ok(`${ys.length} puntos parejos. La capa de fuerza está cerrada.`)},
 hint:()=>{const a=incA()[1],b=incB()[1],n=Math.round((b-a)/12);return Array.from({length:n+1},(_,i)=>ghost([400,a+i*(b-a)/n],6)).join('')},
 demo:()=>{const a=incA()[1],b=incB()[1],n=Math.round((b-a)/12);return [...Array.from({length:n+1},(_,i)=>({type:'tap',p:[400,a+i*(b-a)/n]})),{type:'fin'}]}},
sc:{v:'cierre',tool:'porta',t:'Subcutáneo',x:'Cerrá el tejido subcutáneo con un patrón continuo: arrastrá a lo largo de la incisión.',kind:'drag',
 act(g){if(along(g.path,incA(),incB(),20)<.7)return er('Recorré toda la incisión.');Q.s.cl.sc=1;return ok('Subcutáneo cerrado, sin espacio muerto.')},
 hint:()=>`<path d="M400 ${incA()[1]} V${incB()[1]}" class="gh"/>`,demo:()=>[{type:'drag',path:line(incA(),incB())}]},
pielc:{v:'cierre',tool:'porta',t:'Piel',x:'Cerrá la piel con un patrón intradérmico: arrastrá a lo largo de la incisión.',kind:'drag',
 act(g){if(along(g.path,incA(),incB(),20)<.7)return er('Recorré toda la incisión.');Q.s.cl.skin=1;return ok('Piel cerrada sin puntos expuestos: no hay nada que la gata pueda arrancar.')},
 hint:()=>`<path d="M400 ${incA()[1]} V${incB()[1]}" class="gh"/>`,demo:()=>[{type:'drag',path:line(incA(),incB())}]},
tatuaje:{v:'cierre',tool:'tinta',t:'Tatuaje',x:'Marcá un pequeño tatuaje verde junto a la herida (al costado, no encima).',kind:'tap',
 act(g){const a=incA(),b=incB();const [d]=segD(g.p,a,b);if(d<10)return er('Al costado de la herida, no encima de ella.');if(d>50||g.p[1]<a[1]-20||g.p[1]>b[1]+20)return er('Pegado a la herida, para que se asocie con ella.');Q.s.cl.tat=g.p;return ok('Listo: cualquiera sabrá que está esterilizada.')},
 hint:()=>ghost([incA()[0]+25,(incA()[1]+incB()[1])/2]),demo:()=>[{type:"tap",p:[incA()[0]+25,(incA()[1]+incB()[1])/2]}]},
tatuaje_f:{v:'cierre',kind:'choice',t:'Tatuaje',x:'Operaste por el flanco. ¿Dónde va el tatuaje verde que avisa que está esterilizada?',
 opts:()=>[['En la línea media ventral, donde habría ido esa incisión',1],['Junto a la herida del flanco',0,'pos','Quien la examine después va a buscar la marca en el vientre. ASV 2016 la ubica ahí aunque la cirugía sea por el flanco.']],
 done(){return 'Listo: queda donde otra persona la va a buscar.'}},
/* ---- flanco ---- */
triangulo:{v:'flanco',tool:'dedo',t:'El triángulo del flanco',x:'Palpá y tocá las tres referencias: la última costilla, la cresta ilíaca y el trocánter mayor.',kind:'tap',
 act(g){const p=g.p,m=Q.s.marks;const c=[['costilla',near(p,line(RIB[0],RIB[4],14))],['cresta',d2(p,CREST)],['trocánter',d2(p,TROCH)]].sort((a,b)=>a[1]-b[1])[0];
  if(c[1]>32)return er('Eso no es una referencia ósea: buscá la costilla, la cresta ilíaca o el trocánter.');if(m.includes(c[0]))return er(`Ya marcaste ${c[0]==='costilla'?'la costilla':c[0]==='cresta'?'la cresta':'el trocánter'}.`);
  m.push(c[0]);if(m.length<3)return {ok:0,partial:1,m:`${c[0][0].toUpperCase()+c[0].slice(1)}: bien.`};return ok('El centro del triángulo es el lugar de la incisión.')},
 hint:()=>[[275,300],CREST,TROCH].map(p=>ghost(p)).join(''),demo:()=>[{type:'tap',p:[275,300]},{type:'tap',p:CREST},{type:'tap',p:TROCH}].slice(Q.s.marks.length)},
piel_f:{v:'flanco',tool:'bisturi',t:'Incisión del flanco',x:'Cortá la piel en el centro del triángulo: vertical (dorsoventral), de 1,5 a 2,5 cm.',kind:'drag',
 act(g){const ps=g.path,a=ps[0],b=ps[ps.length-1],L=d2(a,b),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  if(angDiff(ang(a,b),90)>25)return er('La incisión del flanco va vertical, perpendicular a la columna.');
  if(d2(m,CEN)>34)return er('Centrala en el triángulo: equidistante de la costilla, la cresta y el trocánter.');
  if(L<70)return er('Muy corta: menos de 1,5 cm no deja sacar el cuerno.');if(L>135)return er('Más de 2,5 cm: el flanco se hace pequeño a propósito.');
  Q.s.inc=[[CEN[0],m[1]-L/2],[CEN[0],m[1]+L/2]];Q.s.layer='m1';return ok(`Incisión de ${B.num(L/50,1)} cm. Abajo está el oblicuo externo.`)},
 hint:()=>`<path d="M${CEN[0]} ${CEN[1]-48} V${CEN[1]+48}" class="gh"/>`,demo:()=>[{type:'drag',path:line([CEN[0],CEN[1]-48],[CEN[0],CEN[1]+48])}]},
m1:{v:'flanco',tool:['metz','hemo'],t:'Oblicuo externo',x:'Separá las fibras del músculo, siguiendo su dirección: no las cortes a través.',kind:'drag',act:g=>musc(g,'m1','m2'),hint:()=>fibGhost('m1'),demo:()=>[{type:'drag',path:fibLine('m1')}]},
m2:{v:'flanco',tool:['metz','hemo'],t:'Oblicuo interno',x:'Separá la segunda capa siguiendo sus fibras. Fijate que van en otra dirección.',kind:'drag',act:g=>musc(g,'m2','m3'),hint:()=>fibGhost('m2'),demo:()=>[{type:'drag',path:fibLine('m2')}]},
m3:{v:'flanco',tool:['metz','hemo'],t:'Transverso',x:'Última capa: separá el transverso del abdomen y el peritoneo.',kind:'drag',act:g=>musc(g,'m3','open'),hint:()=>fibGhost('m3'),demo:()=>[{type:'drag',path:fibLine('m3')}]},
musc_c:{v:'cierre',tool:'porta',t:'Cerrar los músculos',x:'Cerrá las capas musculares con dos o tres puntos simples. Tocá cada punto y después «Listo».',kind:'taps',
 act(g){if(d2(g.p,CEN)>45)return er('Los puntos van sobre la abertura muscular.');Q.s.cl.bites.push(g.p[1]);return {ok:0,partial:1,m:`${Q.s.cl.bites.length} punto${Q.s.cl.bites.length>1?'s':''}.`}},
 fin(){const n=Q.s.cl.bites.length;if(n<2)return er('Con un punto no alcanza: poné dos o tres.');if(n>5)return {ok:1,warn:1,m:'Demasiados puntos para una abertura tan chica.'};Q.s.cl.alba=1;return ok('Capas musculares cerradas.')},
 hint:()=>[-20,0,20].map(d=>ghost([CEN[0],CEN[1]+d],6)).join(''),demo:()=>[{type:'tap',p:[CEN[0],CEN[1]-20]},{type:'tap',p:[CEN[0],CEN[1]+20]},{type:'fin'}]}
};
const musc=(g,k,nx)=>{const ps=g.path,a=ps[0],b=ps[ps.length-1];if(d2([(a[0]+b[0])/2,(a[1]+b[1])/2],CEN)>50)return er('Trabajá dentro de la abertura.');if(plen(ps)<30)return er('Separá con un movimiento más largo.');
 const f=FIB[k];if(angDiff(ang(a,b),f[0])>28)return er(`Cortaste las fibras del ${f[1]} en vez de separarlas: sus fibras van en dirección ${f[2]}. En esta práctica se separan, no se cortan.`);
 Q.s.layer=nx;return ok(nx==='open'?'Entraste a la cavidad.':`Separado. Abajo está el ${FIB[nx][1]}.`)};
const fibLine=k=>{const a=FIB[k][0]*Math.PI/180;return line([CEN[0]-Math.cos(a)*35,CEN[1]-Math.sin(a)*35],[CEN[0]+Math.cos(a)*35,CEN[1]+Math.sin(a)*35])};
const fibGhost=k=>{const p=fibLine(k);return `<path d="M${p[0][0]} ${p[0][1]} L${p[p.length-1][0]} ${p[p.length-1][1]}" class="gh"/>`};
const line=(a,b,n=12)=>Array.from({length:n},(_,i)=>[a[0]+(b[0]-a[0])*i/(n-1),a[1]+(b[1]-a[1])*i/(n-1)]);
const ghost=(p,r=16)=>p?`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" class="gh"/>`:'';
const gauzeAt=()=>Q.tec==='L'?[418,incB()[1]-14]:[CEN[0]+16,CEN[1]+10];
const mk=(id,side)=>Object.assign({id},S[id],side?{side}:{});
function buildList(tec){
 const org=['seguir','susp','ventana','pinzas','ligar','cortar','revisar'],org2=['susp','ventana','pinzas','ligar','cortar','revisar'];
 const ap=tec==='L'?['marcas','piel','subcut','tentar','punz','ampliar','gancho']:['triangulo','piel_f','m1','m2','m3','gancho_f'];
 const cl=tec==='L'?['alba','sc','pielc','tatuaje']:['musc_c','sc','pielc','tatuaje_f'];
 return [...ap.map(i=>mk(i)),'INTEST',...org.map(i=>mk(i,1)),mk(tec==='L'?'contra':'contra_f'),...org2.map(i=>mk(i,2)),...['ancho','cuerpo_lig','cuerpo_pinza','cuerpo_corte','munon','pieza','conteo'].map(i=>mk(i)),...cl.map(i=>mk(i))];
}

/* ---------- sangrado ---------- */
// la sangre se dibuja espejada si ocurre en el lado derecho; then = pasos que siguen al pinzado; noClamp = se resuelve ligando, sin pinza
function startBleed(p,src,rate=1,then=[],noClamp){const sd=cur().side;Q.bleed={x:p[0],y:p[1],r:8,on:true,src,rate,side2:Q.s.view==='organ'&&Q.side===2};Q.list.splice(Q.i+1,0,...(noClamp?[]:[mk('hemost')]),...then.map(id=>mk(id,sd)))}
const bxy=()=>{const b=Q.bleed;return [b.side2?800-b.x:b.x,b.y]};

/* ---------- dibujo ---------- */
const DEFS=`<defs>
<pattern id="fab" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#1b6a65"/><path d="M0 9L9 0" stroke="#175d59" stroke-width="1.4"/></pattern>
<radialGradient id="skin" cx="50%" cy="42%" r="62%"><stop offset="0" stop-color="#f7d6c8"/><stop offset=".7" stop-color="#eebaa6"/><stop offset="1" stop-color="#dba08b"/></radialGradient>
<radialGradient id="lamp" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
<radialGradient id="cav" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="#2a0807"/><stop offset=".7" stop-color="#5e1611"/><stop offset="1" stop-color="#a13a2e"/></radialGradient>
<radialGradient id="ovG" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff3cf"/><stop offset=".6" stop-color="#efcd85"/><stop offset="1" stop-color="#c99449"/></radialGradient>
<radialGradient id="kid" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#b4574a"/><stop offset="1" stop-color="#6d2a22"/></radialGradient>
<radialGradient id="blood" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#7a0b0b"/><stop offset=".65" stop-color="#a91616" stop-opacity=".95"/><stop offset="1" stop-color="#b71c1c" stop-opacity="0"/></radialGradient>
<linearGradient id="steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9eef0"/><stop offset=".5" stop-color="#aab6bb"/><stop offset="1" stop-color="#dfe6e8"/></linearGradient>
<filter id="tex" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .45 0 0 0 0 .2 0 0 0 0 .15 0 0 0 .12 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#000" flood-opacity=".35"/></filter>
<marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker>
<pattern id="gz" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#f3f2ec"/><path d="M0 2.5H5M2.5 0V5" stroke="#e4e2d8" stroke-width=".8"/></pattern>
<filter id="cloth" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="3"/><feDisplacementMap in="SourceGraphic" scale="14"/><feGaussianBlur stdDeviation=".4"/></filter>
<radialGradient id="wet" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".55" stop-color="#d9d3c4" stop-opacity="0"/><stop offset="1" stop-color="#8a7f6a" stop-opacity=".35"/></radialGradient>
<radialGradient id="mem" cx="55%" cy="55%" r="70%"><stop offset="0" stop-color="#fff1da" stop-opacity=".55"/><stop offset="1" stop-color="#f3c9a0" stop-opacity=".3"/></radialGradient>
</defs>`;
const drape=()=>`<rect width="800" height="600" fill="url(#fab)"/><path d="M0 120 C200 90 300 150 800 100 M0 470 C260 500 520 440 800 500" stroke="#145a55" stroke-width="10" fill="none" opacity=".5"/>`;
const backhaus=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})" filter="url(#sh)"><path d="M0 0 C10 -16 26 -16 30 0 M0 0 C10 16 26 16 30 0" stroke="url(#steel)" stroke-width="4" fill="none"/><path d="M30 0 L70 -6 M30 0 L70 6" stroke="#9aa7ab" stroke-width="4"/><circle cx="78" cy="-8" r="7" fill="none" stroke="#9aa7ab" stroke-width="3.5"/><circle cx="78" cy="8" r="7" fill="none" stroke="#9aa7ab" stroke-width="3.5"/></g>`;
const lens=(a,b,w,fill,edge)=>{const my=(a[1]+b[1])/2;return `<path d="M${a[0]} ${a[1]} Q${a[0]+w} ${my} ${b[0]} ${b[1]} Q${a[0]-w} ${my} ${a[0]} ${a[1]}Z" fill="${fill}" stroke="${edge}" stroke-width="2.5"/>`};
function vAbord(){
 const s=Q.s;let h=drape()+`<ellipse cx="400" cy="300" rx="175" ry="250" fill="url(#skin)"/><ellipse cx="400" cy="300" rx="175" ry="250" fill="#fff" filter="url(#tex)"/>`;
 h+=[150,230,310,390].map(y=>`<circle cx="328" cy="${y}" r="4" fill="#d48f7c"/><circle cx="472" cy="${y}" r="4" fill="#d48f7c"/>`).join('');
 h+=`<ellipse cx="400" cy="${U[1]}" rx="4" ry="7" fill="#c98472" opacity=".9"/><path d="M372 ${PUB[1]+8} Q400 ${PUB[1]-6} 428 ${PUB[1]+8}" stroke="#fff" stroke-opacity=".35" stroke-width="6" fill="none"/>`;
 h+=`<ellipse cx="400" cy="300" rx="175" ry="250" fill="url(#lamp)"/><ellipse cx="400" cy="300" rx="179" ry="254" fill="none" stroke="#124f4b" stroke-width="10"/>`;
 h+=backhaus(250,140,-40)+backhaus(550,140,220)+backhaus(250,460,40)+backhaus(550,460,140);
 if(s.marks.length)h+=s.marks.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#6a2ca0"/>`).join('');
 if(s.marks.length===2&&!s.cl.skin)h+=`<g stroke="#fff" stroke-dasharray="6 6" stroke-width="1.6" opacity=".8"><path d="M300 ${T1}H500M300 ${T2}H500"/></g><text x="508" y="${(T1+T2)/2+4}" class="qlbl">tercio medio</text>`;
 if(s.inc)h+=incision(s.inc,s.layer,s.cl);
 if(Q.list[Q.i]?.id==='buscar'&&!s.found){const g=gauzeAt();h+=`<rect x="${g[0]-8}" y="${g[1]-6}" width="16" height="12" fill="url(#gz)" transform="rotate(18 ${g[0]} ${g[1]})" opacity=".95"/>`}
 if(s.cl.tat)h+=`<path d="M${s.cl.tat[0]} ${s.cl.tat[1]-10} v20" stroke="#1f8f4a" stroke-width="4" stroke-linecap="round"/>`;
 return h;
}
function incision(inc,layer,cl){
 const [a,b]=inc;let h='';
 if(cl.skin)return `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="#b5645a" stroke-width="3"/><path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="#f3c2b3" stroke-width="9" opacity=".5"/>`;
 if(layer==='piel')return `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="#8e1b17" stroke-width="3.5" stroke-linecap="round"/>`+[.2,.45,.7].map(f=>`<circle cx="${a[0]+(f>.5?2:-2)}" cy="${a[1]+(b[1]-a[1])*f}" r="2.2" fill="#a11"/>`).join('');
 const w=cl.sc?7:layer==='open'||layer==='m3'?24:16;
 h+=lens(a,b,w,'#c55a48','#8e2a20');
 h+=lens([a[0],a[1]+4],[b[0],b[1]-4],w-5,cl.sc?'#d9806c':layer==='open'?'url(#cav)':'#f0cf7c','none');
 if(!cl.sc&&layer!=='open')h+=`<path d="M${a[0]} ${a[1]+8} L${b[0]} ${b[1]-8}" stroke="#faf6ee" stroke-width="5" stroke-linecap="round"/>`;
 if(layer==='open'&&!cl.alba)h+=`<g fill="#f2d48a" opacity=".85">${[.35,.55,.75].map((f,i)=>`<ellipse cx="${a[0]+(i%2?6:-5)}" cy="${a[1]+(b[1]-a[1])*f}" rx="5" ry="4"/>`).join('')}</g>`;
 if(layer==='tent'||layer==='punz'){const t=Q.s.tent;h+=`<path d="M${t[0]-6} ${t[1]+4} L${t[0]} ${t[1]-6} L${t[0]+6} ${t[1]+4}" fill="#fff" opacity=".9"/><g transform="translate(${t[0]} ${t[1]}) rotate(-60)" filter="url(#sh)"><path d="M0 -2 L110 -10 M0 2 L110 10" stroke="#aeb9bd" stroke-width="4"/></g>`;if(layer==='punz')h+=`<path d="M${t[0]} ${t[1]-4} v8" stroke="#2a0807" stroke-width="3"/>`}
 if(cl.alba&&!cl.sc){const ys=[...cl.bites].sort((x,y)=>x-y);h+=`<path d="${ys.map((y,i)=>`${i?'L':'M'}${a[0]+(i%2?w-4:-(w-4))} ${y}`).join(' ')}" stroke="#7442b8" stroke-width="2" fill="none"/>`}
 else if(cl.bites.length&&!cl.alba)h+=cl.bites.map(y=>`<path d="M${a[0]-10} ${y} h20" stroke="#7442b8" stroke-width="2.4"/>`).join('');
 return h;
}
// lupa ×4 de la herida del flanco: deja ver hacia dónde corren las fibras de la capa actual
const lupa=(k,layer)=>{const r=k*Math.PI/180,c=[680,470],cs=Math.cos(r),sn=Math.sin(r);
 const f=Array.from({length:35},(_,i)=>{const o=(i-17)*7;return `<path d="M${c[0]-cs*160-sn*o} ${c[1]-sn*160+cs*o} l${cs*320} ${sn*320}" stroke="${i%2?'#c4513f':'#dc7a63'}" stroke-width="6"/>`}).join('');
 return `<path d="M${CEN[0]+18} ${CEN[1]+30} L598 400" stroke="#fff" stroke-opacity=".7" stroke-dasharray="5 5" stroke-width="2"/><circle cx="${c[0]}" cy="${c[1]}" r="112" fill="#f4efe6" filter="url(#sh)"/><clipPath id="ins"><circle cx="${c[0]}" cy="${c[1]}" r="106"/></clipPath><g clip-path="url(#ins)"><rect x="560" y="350" width="240" height="240" fill="#a33a2d"/>${f}<circle cx="${c[0]-30}" cy="${c[1]-40}" r="90" fill="#fff" opacity=".08"/></g>${Q.diff==='guiado'?`<path d="M${c[0]-cs*70} ${c[1]-sn*70} l${cs*140} ${sn*140}" stroke="#fff" stroke-width="3" stroke-dasharray="8 6" marker-end="url(#arr)"/>`:''}<text x="${c[0]}" y="346" class="qlbl" text-anchor="middle">lupa ×4</text>`};
function vFlanco(){
 const s=Q.s;let h=drape()+`<ellipse cx="430" cy="290" rx="250" ry="215" fill="url(#skin)"/><ellipse cx="430" cy="290" rx="250" ry="215" fill="#fff" filter="url(#tex)"/>`;
 h+=`<path d="M${RIB.map(p=>p.join(' ')).join(' L')}" stroke="#fff" stroke-opacity=".38" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M${RIB.map(p=>(p[0]+6)+' '+p[1]).join(' L')}" stroke="#b77a68" stroke-opacity=".35" stroke-width="4" fill="none"/>`;
 h+=`<ellipse cx="${CREST[0]}" cy="${CREST[1]}" rx="26" ry="16" fill="#fff" opacity=".3"/><ellipse cx="${TROCH[0]}" cy="${TROCH[1]}" rx="22" ry="22" fill="#fff" opacity=".3"/><ellipse cx="${TROCH[0]+4}" cy="${TROCH[1]+6}" rx="20" ry="18" fill="#b77a68" opacity=".18"/>`;
 h+=`<ellipse cx="430" cy="290" rx="250" ry="215" fill="url(#lamp)"/><ellipse cx="430" cy="290" rx="254" ry="219" fill="none" stroke="#124f4b" stroke-width="10"/>`;
 h+=`<text x="210" y="70" class="qlbl">craneal ←</text><text x="600" y="70" class="qlbl">→ caudal</text><text x="400" y="40" class="qlbl">dorsal (columna)</text>`;
 if(s.marks.length===3)h+=`<path d="M275 300 L${CREST.join(' ')} L${TROCH.join(' ')}Z" stroke="#fff" stroke-dasharray="7 6" stroke-width="1.8" fill="#fff" fill-opacity=".06"/><circle cx="${CEN[0]}" cy="${CEN[1]}" r="4" fill="#6a2ca0"/>`;
 else h+=s.marks.map(m=>{const p=m==='costilla'?[275,300]:m==='cresta'?CREST:TROCH;return `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="#6a2ca0"/>`}).join('');
 if(s.inc){const [a,b]=s.inc;
  if(s.cl.skin)h+=`<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="#b5645a" stroke-width="3"/>`;
  else if(s.layer==='m1'||s.layer==='m2'||s.layer==='m3'||s.layer==='open'){
   h+=lens(a,b,s.cl.sc?7:30,'#c55a48','#8e2a20');
   if(!s.cl.sc){const k=s.layer==='open'?null:FIB[s.layer][0];h+=lens([a[0],a[1]+5],[b[0],b[1]-5],24,s.layer==='open'?'url(#cav)':'#a8382c','none');
    if(k!=null){const r=k*Math.PI/180;h+=`<g stroke="#e07a68" stroke-width="1.6" opacity=".9" clip-path="url(#lc)">${Array.from({length:14},(_,i)=>{const o=(i-7)*7;return `<path d="M${CEN[0]-Math.cos(r)*40-Math.sin(r)*o} ${CEN[1]-Math.sin(r)*40+Math.cos(r)*o} l${Math.cos(r)*80} ${Math.sin(r)*80}"/>`}).join('')}</g><clipPath id="lc"><path d="M${a[0]} ${a[1]+5} Q${a[0]+24} ${CEN[1]} ${b[0]} ${b[1]-5} Q${a[0]-24} ${CEN[1]} ${a[0]} ${a[1]+5}Z"/></clipPath><text x="${CEN[0]+40}" y="${CEN[1]-60}" class="qlbl">${FIB[s.layer][1]}</text>`+lupa(k,s.layer)}}
   if(s.cl.bites.length&&!s.cl.sc)h+=s.cl.bites.map(y=>`<path d="M${a[0]-14} ${y} h28" stroke="#7442b8" stroke-width="2.6"/>`).join('');
  } else h+=`<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="#8e1b17" stroke-width="3.5" stroke-linecap="round"/>`;}
 if(Q.list[Q.i]?.id==='buscar'&&!s.found){const g=gauzeAt();h+=`<rect x="${g[0]-8}" y="${g[1]-6}" width="16" height="12" fill="url(#gz)" transform="rotate(18 ${g[0]} ${g[1]})"/>`}
 if(s.cl.tat)h+=`<path d="M${s.cl.tat[0]} ${s.cl.tat[1]-10} v20" stroke="#1f8f4a" stroke-width="4" stroke-linecap="round"/>`;
 return h;
}
function vCorte(){
 return `<rect width="800" height="600" fill="#0e2b2c"/>
 <ellipse cx="400" cy="320" rx="318" ry="248" fill="#e8b4a0"/><ellipse cx="400" cy="320" rx="300" ry="230" fill="#b8574a"/><ellipse cx="400" cy="320" rx="286" ry="216" fill="#3b1512"/>
 <rect x="370" y="60" width="60" height="40" fill="#0e2b2c"/><path d="M370 92 L430 92" stroke="#f5efe6" stroke-width="4"/>
 <g fill="#d99c86" stroke="#9c5a4a" stroke-width="2">${[[330,210],[400,190],[470,215],[350,280],[430,270],[300,340],[390,340],[480,330],[350,400],[440,400]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${28+((x+y)%3)*4}"/>`).join('')}</g>
 <ellipse cx="270" cy="455" rx="44" ry="30" fill="url(#kid)"/><ellipse cx="530" cy="455" rx="44" ry="30" fill="url(#kid)"/>
 <circle cx="432" cy="475" r="11" fill="#c62828"/><circle cx="370" cy="478" r="13" fill="#3f51b5"/>
 <path d="M340 540 Q400 500 460 540 L440 560 L360 560Z" fill="#efe9dc"/><circle cx="400" cy="526" r="12" fill="#3b1512"/>
 <path d="M680 380 Q640 400 600 410" stroke="#f3d9b0" stroke-width="4" fill="none" opacity=".8"/><path d="M120 380 Q160 400 200 410" stroke="#f3d9b0" stroke-width="4" fill="none" opacity=".8"/>
 <circle cx="600" cy="410" r="14" fill="#e9897d" stroke="#b9564d" stroke-width="3"/><circle cx="200" cy="410" r="14" fill="#e9897d" stroke="#b9564d" stroke-width="3"/>
 <text x="400" y="48" class="qlbl" text-anchor="middle">ventral · incisión</text><text x="400" y="592" class="qlbl" text-anchor="middle">dorsal · columna</text>
 <text x="720" y="330" class="qlbl" text-anchor="middle">izquierda</text><text x="80" y="330" class="qlbl" text-anchor="middle">derecha</text>
 <text x="612" y="446" class="qlbl">cuerno</text><text x="228" y="505" class="qlbl">riñón</text><text x="368" y="232" class="qlbl" style="fill:#5a2a20;stroke:#d99c86">intestino</text>`;
}
const hornD=()=>`M${HORN[0][0].join(' ')} C${HORN[0][1].join(' ')} ${HORN[0][2].join(' ')} ${HORN[0][3].join(' ')} C${HORN[1][1].join(' ')} ${HORN[1][2].join(' ')} ${HORN[1][3].join(' ')}`;
// vaso tortuoso a lo largo del pedículo: off = desplazamiento lateral, amp = ondulación
const wig=(a,b,off,amp,n=28,ph=0)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;return 'M'+Array.from({length:n+1},(_,i)=>{const t=i/n,w=off+Math.sin(t*L/9+ph)*amp;return (a[0]+dx*t+nx*w).toFixed(1)+' '+(a[1]+dy*t+ny*w).toFixed(1)}).join(' L')};
const pedPath=(t0,t1)=>{const a=pedP(t0),b=pedP(t1);return `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`};
function clampSvg(t,col='url(#steel)'){const p=pedP(t);return `<g transform="translate(${p[0]} ${p[1]}) rotate(${PEDANG+90})" filter="url(#sh)"><path d="M-26 -2 L26 -2 M-26 2 L26 2" stroke="${col}" stroke-width="4.5"/><path d="M-26 0 l-6 0" stroke="#8d989c" stroke-width="5"/><rect x="26" y="-5" width="10" height="10" fill="#9aa7ab"/><path d="M36 -3 L110 -16 M36 3 L110 16" stroke="#aab4b8" stroke-width="4"/><circle cx="118" cy="-19" r="9" fill="none" stroke="#9aa7ab" stroke-width="4"/><circle cx="118" cy="19" r="9" fill="none" stroke="#9aa7ab" stroke-width="4"/></g>`}
function organSide(o,active){
 const celo=CASOS[Q.caso].f.celo,ob=CASOS[Q.caso].f.obesa;
 let h='';
 const cut=o.cut,stumpGone=o.done;
 // membrana (mesovario y ligamento ancho)
 h+=`<path d="M462 268 C430 205 385 130 352 92 C330 140 316 205 328 255 C350 330 388 395 420 432 C450 436 480 436 506 432 C520 385 522 345 512 322 Z" fill="url(#mem)" fill-opacity="${ob?1.6:1}" stroke="#e8b98e" stroke-opacity=".5" stroke-linejoin="round"/><g stroke="#d76a5a" stroke-width="1" fill="none" opacity=".45"><path d="M400 400 C380 330 360 260 350 180"/><path d="M430 405 C420 340 400 280 372 220"/><path d="M455 410 C450 360 440 320 420 290"/></g>`;
 if(ob)h+=`<g fill="#f5d57a" opacity=".9">${[[380,160],[360,220],[400,260],[430,320],[372,300],[410,380]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="${14}" ry="10"/>`).join('')}</g>`;
 h+=`<path d="M430 420 C450 380 470 360 500 340" stroke="#c62828" stroke-width="${celo?3:1.6}" fill="none" opacity=".7"/><path d="M420 425 C445 385 462 368 492 350" stroke="#3f51b5" stroke-width="${celo?3.4:1.8}" fill="none" opacity=".6"/>`;
 if(o.win)h+=`<ellipse cx="${WIN[0]}" cy="${WIN[1]}" rx="11" ry="8" fill="#1b6a65" stroke="#e8b98e"/>`;
 // pedículo
 const t0=cut!=null?(stumpGone?0:0):0,t1=cut!=null&&stumpGone?cut-.02:1;
 const fat=ob?44:32;
 const segs=cut!=null?[[0,cut-.02],...(stumpGone?[]:[[cut+.02,1]])]:[[0,1]];
 segs.forEach(([a,b])=>{h+=`<path d="${pedPath(a,b)}" stroke="#e9c171" stroke-width="${fat}" stroke-linecap="round"/><path d="${pedPath(a,b)}" stroke="#f7dc9c" stroke-width="${fat*.55}" stroke-linecap="round" transform="translate(-3 -2)" opacity=".8"/><path d="${wig(pedP(a),pedP(b),6,celo?4.5:3,40,1.3)}" stroke="#34449c" stroke-width="${celo?7:5}" fill="none" stroke-linecap="round"/><path d="${wig(pedP(a),pedP(b),-5,celo?3.5:2.5,40,0)}" stroke="#b71c1c" stroke-width="${celo?5:3.5}" fill="none" stroke-linecap="round"/><path d="${wig(pedP(a),pedP(b),-5.8,celo?3.5:2.5,40,0)}" stroke="#ff8a80" stroke-width="1" fill="none" opacity=".7"/>`});
 if(cut!=null&&!stumpGone){const c=pedP(cut);h+=`<circle cx="${c[0]}" cy="${c[1]}" r="6" fill="#7a0b0b" opacity=".6"/>`}
 if(stumpGone){const c=pedP(cut);h+=`<path d="${pedPath(cut+.02,1)}" stroke="#f0cf86" stroke-width="${fat}" stroke-linecap="round" opacity=".18"/><text x="${c[0]-150}" y="${c[1]-40}" class="qlbl">el muñón volvió al abdomen</text>`}
 // ligamento suspensorio
 if(o.susp)h+=`<path d="M${SUSP0.join(' ')} L515 190" stroke="#efe6d6" stroke-width="7" stroke-linecap="round"/><path d="M515 190 l6 -8 m-6 8 l9 -2" stroke="#efe6d6" stroke-width="3"/>`;
 else h+=`<path d="M${SUSP0.join(' ')} L${SUSP1.join(' ')}" stroke="#f3ece1" stroke-width="8" stroke-linecap="round"/><path d="M${SUSP0.join(' ')} L${SUSP1.join(' ')}" stroke="#d8cbb4" stroke-width="2" transform="translate(3 0)"/>`;
 // cuerno y ovario
 h+=`<path d="${hornD()}" stroke="#b9564d" stroke-width="${celo?30:25}" fill="none" stroke-linecap="round"/><path d="${hornD()}" stroke="${celo?'#e36e63':'#ea8b80'}" stroke-width="${celo?25:20}" fill="none" stroke-linecap="round"/><path d="${hornD()}" stroke="#ffd2c9" stroke-width="5" fill="none" stroke-linecap="round" transform="translate(-4 -2)" opacity=".7"/>`;
 h+=`<path d="M490 290 L478 268" stroke="#f0b0a4" stroke-width="8" stroke-linecap="round"/>`;
 h+=`<g opacity="${o.seg?1:.35}"><ellipse cx="${OV[0]}" cy="${OV[1]}" rx="${Q.s.rem&&active?20:28}" ry="19" fill="url(#ovG)" stroke="#b78543" stroke-width="2" transform="rotate(-20 ${OV[0]} ${OV[1]})"/><circle cx="462" cy="244" r="5" fill="#fff6dc"/><circle cx="478" cy="254" r="4" fill="#fff6dc"/></g>`;
 // ligadura y pinzas
 if(o.lig!=null){const p=pedP(o.lig);h+=`<g transform="translate(${p[0]} ${p[1]}) rotate(${PEDANG+90})"><rect x="-${fat/2+2}" y="-3" width="${fat+4}" height="6" rx="3" fill="#7442b8"/><path d="M${fat/2} 0 l10 -8 M${fat/2} 0 l12 4" stroke="#7442b8" stroke-width="2"/></g>`;if(o.lig2)h+=`<g transform="translate(${pedP(o.lig+.05)[0]} ${pedP(o.lig+.05)[1]}) rotate(${PEDANG+90})"><rect x="-${fat/2+2}" y="-3" width="${fat+4}" height="6" rx="3" fill="#7442b8"/></g>`}
 (o.cl||[]).forEach(t=>{if(!(stumpGone&&t>cut))h+=clampSvg(t)});
 return h;
}
function vOrgan(){
 const s=Q.s,o=O();
 let h=drape()+`<g transform="rotate(-3 400 300)" filter="url(#sh)"><rect x="150" y="90" width="500" height="420" rx="30" fill="url(#gz)" filter="url(#cloth)"/><rect x="150" y="90" width="500" height="420" rx="30" fill="url(#wet)"/></g><ellipse cx="400" cy="590" rx="170" ry="70" fill="url(#skin)"/><ellipse cx="400" cy="578" rx="86" ry="20" fill="url(#cav)" stroke="#8e2a20" stroke-width="3"/>`;
 if(s.intest)return h+`<path d="M420 575 C520 520 560 420 500 340 C450 270 360 300 330 380" stroke="#c9826e" stroke-width="34" fill="none" stroke-linecap="round"/><path d="M420 575 C520 520 560 420 500 340 C450 270 360 300 330 380" stroke="#e3a48f" stroke-width="27" fill="none" stroke-linecap="round"/><g stroke="#b3261e" stroke-width="2" fill="none">${[0,1,2,3,4,5].map(i=>`<path d="M430 470 Q${470+i*8} ${430-i*14} ${490+i*10} ${380-i*10}"/>`).join('')}</g><path d="M430 470 L420 560" stroke="#f3d9b0" stroke-width="40" opacity=".5"/><text x="560" y="300" class="qlbl">¿?</text>`;
 const mir=Q.side===2?' transform="translate(800 0) scale(-1 1)"':'';
 h+=`<g${mir}>${organSide(o,true)}</g>`;
 return h;
}
function vUtero(){
 const u=Q.s.ut,celo=CASOS[Q.caso].f.celo;
 let h=drape()+`<ellipse cx="400" cy="590" rx="170" ry="70" fill="url(#skin)"/><ellipse cx="400" cy="578" rx="86" ry="20" fill="url(#cav)" stroke="#8e2a20" stroke-width="3"/>`;
 const an=u.an||[0,0];
 [[0,1],[1,-1]].forEach(([i,sg])=>{if(!an[i])h+=`<path d="M${400+sg*170} 170 L${400+sg*250} 270 L${400+sg*210} 430 L${400+sg*20} 470 L${400+sg*12} 340Z" fill="#ffe4be" fill-opacity=".45" stroke="#e8b98e"/>`;
  else h+=`<path d="M${400+sg*250} 270 l${-sg*14} 18 l${sg*10} 10" stroke="#e8b98e" fill="none"/>`;
  h+=`<path d="M${400+sg*16} 480 C${400+sg*40} 380 ${400+sg*120} 300 ${400+sg*165} 200" stroke="#c62828" stroke-width="${celo?3.6:1.8}" fill="none" opacity=".8"/>`;
  if((u.lv||[])[i])h+=`<rect x="${400+sg*95-8}" y="372" width="16" height="6" fill="#7442b8" transform="rotate(${sg*-30} ${400+sg*95} 375)"/>`});
 const top=u.cut?u.cut:300;
 if(!u.out){
  h+=`<path d="M400 505 L400 ${u.cut?u.lig+12:330}" stroke="#b9564d" stroke-width="30" stroke-linecap="round"/><path d="M400 505 L400 ${u.cut?u.lig+12:330}" stroke="#ea8b80" stroke-width="25" stroke-linecap="round"/><ellipse cx="400" cy="500" rx="17" ry="10" fill="#c86b60"/><text x="424" y="510" class="qlbl">cérvix</text>`;
  if(!u.cut)h+=[-1,1].map(sg=>`<path d="M400 340 C${400+sg*40} 300 ${400+sg*120} 240 ${400+sg*165} 185" stroke="#b9564d" stroke-width="24" fill="none" stroke-linecap="round"/><path d="M400 340 C${400+sg*40} 300 ${400+sg*120} 240 ${400+sg*165} 185" stroke="#ea8b80" stroke-width="19" fill="none" stroke-linecap="round"/><ellipse cx="${400+sg*178}" cy="172" rx="22" ry="15" fill="url(#ovG)" stroke="#b78543"/>`).join('');
  if(u.lig)h+=`<rect x="381" y="${u.lig-3}" width="38" height="6" rx="3" fill="#7442b8"/>`;
  if(u.cl&&!u.cut)h+=`<g filter="url(#sh)"><path d="M374 ${u.cl-2} H426 M374 ${u.cl+2} H426" stroke="url(#steel)" stroke-width="4.5"/><path d="M426 ${u.cl} l70 -30 M426 ${u.cl} l76 -14" stroke="#aab4b8" stroke-width="4"/></g>`;
 }
 return h;
}
function vPieza(){
 const r=Q.s.rem;
 return `<rect width="800" height="600" fill="#0e2b2c"/><rect x="120" y="110" width="560" height="380" rx="26" fill="url(#steel)" filter="url(#sh)"/><rect x="140" y="130" width="520" height="340" rx="20" fill="#cfd8db"/>
 <path d="M400 430 L400 330" stroke="#b9564d" stroke-width="26" stroke-linecap="round"/><path d="M400 430 L400 330" stroke="#ea8b80" stroke-width="21" stroke-linecap="round"/>
 ${[-1,1].map(sg=>`<path d="M400 335 C${400+sg*40} 300 ${400+sg*120} 240 ${400+sg*165} 190" stroke="#b9564d" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M400 335 C${400+sg*40} 300 ${400+sg*120} 240 ${400+sg*165} 190" stroke="#ea8b80" stroke-width="17" fill="none" stroke-linecap="round"/>`).join('')}
 <ellipse cx="578" cy="176" rx="24" ry="16" fill="url(#ovG)" stroke="#b78543"/>${r?`<path d="M206 170 a22 15 0 0 1 22 -8 l-6 24z" fill="url(#ovG)" stroke="#b78543"/><path d="M228 162 l-6 24" stroke="#7a0b0b" stroke-width="2"/>`:`<ellipse cx="222" cy="176" rx="24" ry="16" fill="url(#ovG)" stroke="#b78543"/>`}
 <text x="400" y="460" class="qlbl" text-anchor="middle" fill="#234">cuerpo</text><text x="580" y="150" class="qlbl" style="fill:#234;stroke:#cfd8db">ovario</text><text x="180" y="150" class="qlbl" style="fill:#234;stroke:#cfd8db">ovario</text>`;
}
function vConteo(){
 const n=Q.r.gasa?9:10,mesa=6,balde=n-mesa;
 const gz=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-26" y="-18" width="52" height="36" rx="3" fill="url(#gz)" stroke="#c9c9bd"/>${r%2?'<path d="M-20 -8 Q0 6 20 -6" stroke="#b71c1c" stroke-width="5" opacity=".55" fill="none"/>':''}</g>`;
 return `<rect width="800" height="600" fill="#0e2b2c"/><rect x="40" y="90" width="430" height="300" rx="20" fill="url(#steel)" filter="url(#sh)"/><text x="60" y="80" class="qlbl">mesa de instrumental</text>
 ${Array.from({length:mesa},(_,i)=>gz(110+(i%3)*130,170+Math.floor(i/3)*130,(i*7)%20-10)).join('')}
 <ellipse cx="630" cy="420" rx="120" ry="40" fill="#5c6b70"/><path d="M510 420 L540 560 L720 560 L750 420" fill="#7d8c91"/><ellipse cx="630" cy="420" rx="110" ry="34" fill="#2f3a3d"/><text x="560" y="380" class="qlbl">balde</text>
 ${Array.from({length:balde},(_,i)=>gz(580+(i%2)*90,415+(i>1?-12:0),(i*37)%40-20)).join('')}`;
}
function scene(){
 const v=Q.list[Q.i]?.v||Q.s.view;const view=v==='abord2'||v==='cierre'?(Q.tec==='L'?'abord':'flanco'):v||Q.s.view;
 Q.s.view=view;
 return ({abord:vAbord,flanco:vFlanco,corte:vCorte,organ:vOrgan,utero:vUtero,pieza:vPieza,conteo:vConteo})[view]();
}

/* ---------- interfaz ---------- */
const cur=()=>Q.list[Q.i];
const need=st=>[].concat(st.tool||[]);
const C=()=>B.campo,con3d=()=>C()?.listo();
// la cirugía en curso se guarda; los pasos se rearman por id. Una práctica suelta no pisa la que está en pausa
const keep=()=>{if(!Q.solo)B.set('qxrun',{...Q,list:Q.list.map(s=>typeof s==='string'?s:[s.id,s.side])})};
const saved=()=>{const r=B.get('qxrun',null);if(!r||!Array.isArray(r.list))return null;r.list=r.list.map(s=>typeof s==='string'?s:mk(s[0],s[1]));return r};

/* dónde se acerca la cámara en cada paso: centro, ancho y alto en unidades del campo */
function encuadre(){
 const st=cur()||{},id=st.id,v=Q.s.view,i=Q.s.inc,F=(x,y,w,h)=>({x:v==='organ'&&Q.side===2?800-x:x,y,w,h});
 if(id==='hemost'&&Q.bleed){const [x,y]=bxy();return {x,y,w:250,h:250}}
 if(v==='abord'){if(!i)return id==='marcas'?F(400,335,300,390):F(400,342,150,150);const m=(i[0][1]+i[1][1])/2,l=i[1][1]-i[0][1];return id==='tatuaje'?F(412,m,130,l+44):F(400,m,92,l+30)}
 if(v==='flanco')return Q.s.marks.length<3?F(430,285,410,420):id==='piel_f'?F(485,283,190,170):id==='gancho_f'?F(495,245,190,220):F(485,283,110,112);
 if(v==='corte')return F(400,318,664,520);
 if(v==='organ')return Q.s.intest?F(445,425,330,370):id==='seguir'?F(470,405,250,390):id==='susp'?F(545,165,280,310):/^contra/.test(id)?F(410,460,280,290):F(385,150,260,290);
 if(v==='utero')return id==='ancho'?F(400,325,420,330):F(410,445,180,180);
 return v==='pieza'?F(400,300,610,440):F(410,320,770,520);
}
// nombres de lo que se ve, con su línea; en la modalidad realista arrancan apagados
const PED=pedP;
function nombres(){
 const st=cur()||{},id=st.id,v=Q.s.view,i=Q.s.inc,l=Q.s.layer,cl=Q.s.cl;
 if(v==='abord'){if(!i)return [['ombligo',[404,215],[34,-14]],...(Q.s.marks.length||id==='piel'?[]:[['pubis',[404,474],[34,12]]])];const m=(i[0][1]+i[1][1])/2;if(cl.skin)return [['herida cerrada',[401,m],[20,-12]]];if(cl.sc)return [['borde de la piel',[403,m],[18,-12]]];
  return l==='piel'?[['grasa subcutánea',[401,m],[20,-12]]]:l==='open'&&!cl.alba?[['epiplón (omento)',[401,m],[18,-14]],['línea alba, cortada',[408,m+16],[14,12]]]:[['línea alba',[400,m-6],[20,-14]],['músculo recto',[407,m+16],[14,12]]]}
 if(v==='flanco'){if(Q.s.marks.length<3)return [];if(!i)return [['centro del triángulo',CEN,[46,-30]]];return FIB[l]?[[FIB[l][1],[487,275],[20,-22]]]:[]}
 if(v==='organ'){if(Q.s.intest)return [];const o=O(),r=[['ovario',OV,[46,22]]];if(id==='seguir'||/^contra/.test(id))r.push(['cuerno uterino',[518,400],[-60,34]]);if(!o.susp)r.push(['ligamento suspensorio',[585,99],[-40,62]]);if(id!=='seguir'&&!/^contra/.test(id))r.push(['pedículo ovárico',PED(.72),[-26,54]]);if(id==='ventana')r.push(['mesovario',[372,250],[-24,34]]);return r}
 if(v==='utero')return [['cuerpo uterino',[400,390],[34,-20]],['cérvix',[404,500],[34,10]],...(id==='ancho'?[['ligamento ancho',[590,340],[-10,96]],['ovario',[580,172],[-54,-22]]]:[])];
 if(v==='pieza')return [['ovario',[580,172],[0,-34]],['ovario',[220,172],[0,-34]],['cuerpo uterino',[400,410],[52,24]]];
 if(v==='conteo')return [['mesa de instrumental',[90,100],[60,-22]],['balde',[630,292],[0,-22]]];
 if(v==='corte')return [['incisión (ventral)',[400,84],[64,-14]],['intestino',[400,300],[0,0]],['cuerno izquierdo',[600,410],[0,-46]],['cuerno derecho',[200,410],[0,-46]],['riñón',[540,470],[0,46]],['columna (dorsal)',[400,530],[0,38]]];
 return []}
function rotulos(f){
 const sv=B.$('#qx'),W=sv.clientWidth||360,H=sv.clientHeight||360,z=Math.max(f.w/W,f.h/(H-46)),fs=12*z,cy=f.y-23*z,x0=f.x-W*z/2+6*z,x1=f.x+W*z/2-6*z,y0=cy-H*z/2+(W>700?84:58)*z,y1=cy+H*z/2-34*z,mir=Q.s.view==='organ'&&Q.side===2;let h='';
 if(Q.s.view==='abord'){h+=Q.s.marks.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="${4*z}" fill="#6a2ca0"/>`).join('');if(Q.s.marks.length===2&&!Q.s.inc)h+=`<g class="tz"><path d="M330 ${T1}H470M330 ${T2}H470"/></g><text x="${400+20*z}" y="${T1-6*z}" font-size="${fs}" class="ql">tercio medio</text>`}
 if(Q.s.view==='flanco'&&!Q.s.inc){const L={costilla:[275,300],cresta:CREST,'trocánter':TROCH};h+=Q.s.marks.map(m=>`<circle cx="${L[m][0]}" cy="${L[m][1]}" r="${5*z}" fill="#6a2ca0"/>`).join('');if(Q.s.marks.length===3)h+=`<g class="tz"><path d="M275 300 L${CREST.join(' ')} L${TROCH.join(' ')}Z"/></g>`;h+=`<text x="250" y="${90}" font-size="${fs}" class="ql">craneal ←</text><text x="560" y="90" font-size="${fs}" class="ql">→ caudal</text>`}
 if(Q.nom)for(const [t,a,d] of nombres()){const x=mir?800-a[0]:a[0],dx=(mir?-d[0]:d[0])*Math.min(1,z*1.5),dy=d[1]*Math.min(1,z*1.5),bx=x+dx,by=B.clamp(a[1]+dy,y0,y1),an=t.length*fs*.56+12*z,q=B.clamp(d[0]===0?bx-an/2:dx<0?bx-an:bx,x0,x1-an);if(a[1]<y0-30*z||a[1]>y1+20*z)continue;if(d[0]||d[1])h+=`<path d="M${x} ${a[1]} L${B.clamp(bx,q,q+an)} ${by}" class="qg"/><circle cx="${x}" cy="${a[1]}" r="${2.2*z}" fill="#fff"/>`;h+=`<rect x="${q}" y="${by-fs*.85}" width="${an}" height="${fs*1.6}" rx="${fs*.8}" class="qc"/><text x="${q+an/2}" y="${by+fs*.32}" font-size="${fs}" text-anchor="middle" class="ql">${t}</text>`}
 return h;
}
function draw(){
 if(!stage||Q.mudo)return;
 if(!Q.fin)keep();
 const f=encuadre();
 if(con3d()){B.$('#scene').innerHTML='';C().pinta(Q,cur()?.id,f)}
 else if(sin3d){B.$('#scene').innerHTML=scene();B.$('#qx').setAttribute('viewBox','0 0 800 600')}
 const st=cur();let gh='';
 if(st&&Q.diff==='guiado'&&st.hint&&!Q.fin){try{gh=st.hint()}catch(e){}if(st.v==='organ'&&Q.side===2)gh=`<g transform="translate(800 0) scale(-1 1)">${gh}</g>`}
 B.$('#ghost').innerHTML=gh;drawBlood();hud();
 if(con3d())B.$('#etq').innerHTML=Q.fin?'':rotulos(f);   // después de la tarjeta: ella decide cuánto espacio le queda al campo
}
function drawBlood(){const b=Q.bleed,el=B.$('#fx');if(!el||con3d()){if(el)el.innerHTML='';return}if(!b){el.innerHTML='';return}
 const x=b.side2&&Q.s.view==='organ'?800-b.x:b.x;
 el.innerHTML=`<circle cx="${x}" cy="${b.y}" r="${b.r}" fill="url(#blood)" opacity="${b.fade?Math.max(0,1-b.fade/6):1}"/>`}
const vitales=()=>{const v=Q.vit;return `<span>FC<b class="${v.hr>180||v.hr<100?'al':''}">${Math.round(v.hr)}</b></span><span>SpO₂<b>${v.sp}</b></span><span>EtCO₂<b>${v.co}</b></span><span>°C<b>${B.num(v.t,1)}</b></span>`};
function hud(){
 const st=cur(),h=B.$('#hud');if(!h)return;const sala=B.$('.qroom');sala.classList.toggle('fin',!!Q.fin);
 if(Q.fin){h.innerHTML=debrief();h.scrollTop=0;return}
 const n=Q.list.length,need1=need(st),x=typeof st.x==='function'?st.x():st.x,g=Q.diff==='guiado';
 B.$('#qn').innerHTML=Q.solo?`<b>Práctica suelta</b><span>${esc(st.t)}</span>`:`<b>Paso ${Q.i+1} de ${n}</b><span>${st.side?`Ovario ${Q.side===1?'izquierdo':'derecho'}`:CASOS[Q.caso].n}</span>`;B.$('#qbar').style.width=(Q.solo?100:Q.i/n*100)+'%';
 const ab=h.querySelector('.qmas')?.open&&h.dataset.p===st.id;h.dataset.p=st.id;
 h.innerHTML=`${Q.msg?`<div class="qmsg ${Q.msg.ok?'ok':Q.msg.warn?'mid':'bad'}" role="status"><span>${Q.msg.sev==='crit'?'<b>Error crítico.</b> ':''}${esc(Q.msg.m)}</span></div>`:''}
 <h2>${esc(st.t)}</h2><p class="qx1">${esc(x)}${g&&need1.length?` <b class="needt">Usá: ${need1.map(t=>TN[t]).join(' o ')}.</b>`:''}</p>
 ${st.kind==='choice'?`<div class="opts">${st.opts().map((o,i)=>`<button class="opt" data-ch="${i}"><span class="k">${'AB'[i]}</span><span>${esc(o[0])}</span></button>`).join('')}</div>`:''}
 ${st.kind==='taps'?`<div class="acts"><button class="btn" id="qfin">Listo</button><button class="btn ghost" id="qundo">Quitar el último</button></div>`:''}
 <div class="qfila">${st.kind!=='choice'?`<button class="btn ghost sm" id="qdemo">Ver cómo se hace</button>`:''}<details class="qmas" ${ab?'open':''}><summary>Por qué</summary>${B.ANAT[st.id]?`<p>${B.ANAT[st.id][0]}</p>${B.refs(B.ANAT[st.id][2])}`:''}${B.terms(st.t+' '+x)}<div class="acts"><button class="btn ghost sm" data-open="modelo:${st.side?'dig.15':st.v==='organ'?'dig.11':Q.tec==='L'?'esq.8':'esq.7'}" data-from="qx">Ubicarme en 3D</button><span class="mute">Puntaje ${Q.pts}</span></div></details></div>`;
 const t=B.$('#qtray');t.hidden=st.kind==='choice';
 if(g&&need1.length&&st.id!==verTool){verTool=st.id;const b=t.querySelector(`[data-tool=${need1[0]}]`);if(b)t.scrollTo({left:b.offsetLeft-t.clientWidth/2+b.clientWidth/2,behavior:B.reduced?'auto':'smooth'})}
 t.querySelectorAll('.qtool').forEach(b=>b.classList.toggle('pide',g&&need1.includes(b.dataset.tool)&&!need1.includes(Q.tool)));
}
let verTool='';
const REPETIBLE=e=>e.id&&!['hemost','religar','buscar','intest'].includes(e.id);
function debrief(){
 if(Q.solo)return `<div class="qfinc"><span class="qok" aria-hidden="true"></span><h2>${Q.solo.err?'Paso resuelto':'Paso bien hecho'}</h2><p>${Q.solo.err?`Te salió después de ${Q.solo.err} ${Q.solo.err===1?'error':'errores'}. Repetilo hasta que salga a la primera.`:'A la primera. Es lo que buscamos.'}</p><p class="mute">Es práctica suelta: no cambia tu puntaje de cirugía.</p>
 <div class="acts"><button class="btn" id="qrep">Repetir este paso</button>${Q.solo.cola?.length?`<button class="btn" id="qsig">Seguir con el próximo error (${Q.solo.cola.length})</button>`:''}<button class="btn ghost" id="qmenu">Terminar</button></div></div>`;
 const by=c=>Q.err.filter(e=>e.cat===c).length,crit=Q.err.filter(e=>e.sev==='crit');
 const min=Math.round((Date.now()-Q.t0)/60000);
 const row=(n,v,max)=>`<div class="r"><span>${n}</span><div class="t"><i style="width:${Math.min(100,v*100/max)}%"></i></div><b>${v}</b></div>`;
 const rep=[...new Map(Q.err.filter(REPETIBLE).map(e=>[e.id+e.side,e])).values()];
 return `<h2>${crit.length?`${crit.length} error${crit.length>1?'es críticos':' crítico'}`:Q.pts>=85?'Cirugía terminada con pocos errores':'Cirugía terminada'}</h2>${Q.parcial?'<p class="mute">Empezaste desde la mitad: es práctica y no cuenta como cirugía completa.</p>':''}
 <div class="stat"><div><b>${Q.pts}</b><span>puntaje</span></div><div><b>${min} min</b><span>tiempo</span></div><div><b>${Q.err.length}</b><span>errores</span></div><div><b>${Q.help}</b><span>ayudas</span></div></div>
 ${rep.length?`<div class="acts"><button class="btn" id="qfallas">Practicar solo lo que falló (${rep.length})</button></div>`:''}
 <h3 class="ckh">Errores por tipo</h3><div class="pbars" style="margin-top:6px">${row('Precisión',by('pos'),6)}${row('Respeto del tejido',by('tej'),3)}${row('Instrumental',by('tool'),5)}${row('Seguridad',by('seg')+by('crit'),2)}</div>
 ${Q.err.length?`<div class="errs">${Q.err.map((e,i)=>`<details><summary>${e.sev==='crit'?'<span class="critag">crítico</span> ':''}${esc(e.st)}</summary><p>${esc(e.m)}</p>${REPETIBLE(e)?`<button class="btn ghost sm" data-rep="${i}">Repetir este paso</button>`:''}</details>`).join('')}</div>`:(Q.help?`<p>Sin errores, con ${Q.help} ${Q.help===1?'ayuda':'ayudas'}. El próximo paso es hacerla sin «Ver cómo se hace».</p>`:'<p>Sin errores ni ayudas. Mide la secuencia y las decisiones: la destreza de las manos se aprende con práctica supervisada.</p>')}
 <div class="acts"><button class="btn ${rep.length?'ghost':''}" id="qagain">Operar de nuevo</button><button class="btn ghost" id="qmenu">Cambiar técnica o paciente</button><button class="btn ghost" data-go="tecnica">Practicar nudos y suturas</button></div>`;
}

/* ---------- empezar en otro punto ---------- */
// hace en silencio los pasos previos, con sus gestos correctos, hasta llegar al pedido
function adelanta(id,side){
 Q.mudo=true;for(let n=0;n<120&&cur()&&!(cur().id===id&&(!side||cur().side===side));n++){const st=cur();if(st.kind==='choice'){st.done();advance();continue}for(const g of st.demo()){Q.tool=g.tool||need(st)[0];process({dur:600,...g},Q.tool);if(cur()!==st)break}}
 Q.mudo=false;Q.tool=null;Q.msg=null;Q.err=[];Q.pts=100;Q.help=0;Q.spike=0;Q.vit.hr=150;return cur()?.id===id}
const PARTES=tec=>[[tec==='L'?'marcas':'triangulo',0,'Abrir','Referencias, piel y capas hasta la cavidad'],['seguir',1,'Primer ovario','Ligamento suspensorio, tres pinzas, ligadura y corte'],[tec==='L'?'contra':'contra_f',0,'El otro ovario','Encontrar el otro cuerno y repetir la técnica'],['ancho',0,'Útero','Ligamento ancho y cuerpo uterino'],['pieza',0,'Revisar y cerrar','Pieza, conteo de gasas y cierre por capas']];
const parteDe=()=>{const P=PARTES(Q.tec),at=P.map(([id,s])=>Q.list.findIndex(x=>x.id===id&&(!s||x.side===s)));let k=0;at.forEach((a,i)=>{if(a>=0&&Q.i>=a)k=i});return P[k]};
function desde(tec,diff,caso,id,side){Q=newQ(tec,diff,caso);if(id&&id!=='marcas'&&id!=='triangulo'){adelanta(id,side);Q.parcial=1;Q.r=newQ(tec,diff,caso).r;Q.r.intest=false}room(B.$('#app'))}
function suelto(e,cola){const {tec,caso}=Q;Q=newQ(tec,'guiado',caso);adelanta(e.id,e.side);Q.solo={id:e.id,side:e.side||0,err:0,resta:Q.list.length-Q.i-1,cola:cola||[]};room(B.$('#app'))}

/* ---------- lógica de acciones ---------- */
function record(st,r){
 if(Q.mudo)return;if(Q.solo)Q.solo.err++;
 const pen={pos:3,tool:2,tej:8,crit:20}[r.sev]||3;Q.pts=Math.max(0,Q.pts-pen);
 Q.err.push({st:st.t,m:r.m,sev:r.sev,cat:r.cat,id:st.id,side:st.side||0});
 if(r.sev==='crit')B.addCard('qx:'+st.id,'En el quirófano: '+st.t+'. ¿Qué no hay que hacer?',r.m,'Quirófano',['Un error crítico en ese paso',typeof st.x==='function'?st.x():st.x,r.m]);
}
const SUENA={hemo:'pinza',metz:'tijera',mayo:'tijera',porta:'pinza',dedo:'gasa',adson:'tomar',gasas:'gasa',bisturi:'gasa',snook:'tomar',tinta:'gasa'};
function process(g,forced){
 const st=cur();if(!st||Q.fin||st.kind==='choice')return;
 const tool=forced||Q.tool;const fin=(r,b)=>{if(con3d()&&!Q.mudo)C().arriba(b);if(!Q.mudo&&!b)tacto(r?.sev==='crit'?[60,50,120]:45)};
 if(!tool){B.toast('Primero elegí un instrumento de la bandeja.');fin(0,1);return}
 if(g.type!=='fin'&&!need(st).includes(tool)){
  const w=st.wrong?.(tool);const r=w||er(`Ese instrumento no corresponde. Para «${st.t}» se usa: ${need(st).map(t=>TN[t]).join(' o ')}.`,'tool','tool');
  record(st,r);Q.msg=r;fin(r,0);draw();return}
 let gg=g;if(st.v==='organ'&&Q.side===2&&!forced&&g.type!=='fin')gg=g.type==='tap'?{...g,p:[800-g.p[0],g.p[1]]}:{...g,path:g.path.map(p=>[800-p[0],p[1]])};
 if(g.type!=='fin'&&st.kind==='drag'&&gg.type==='tap'&&st.id!=='ancho'){Q.msg=er('Este paso se hace arrastrando, no con un toque.');fin(0,0);draw();return}
 if(g.type!=='fin'&&st.kind==='tap'&&gg.type==='drag'){gg={type:'tap',p:gg.path[gg.path.length-1]}}
 const r=g.type==='fin'?st.fin():st.act(gg);
 if(!Q.mudo&&(r.ok||r.partial)&&g.type!=='fin'){son(SUENA[tool]);tacto(12)}
 fin(r,!!(r.ok||r.partial));
 if(r.partial){Q.msg={ok:1,m:r.m};draw();return}
 if(!r.ok){record(st,r);Q.msg=r;if(r.advance)advance();draw();return}
 if(r.warn)record(st,{m:r.m,sev:'pos',cat:'pos'});
 Q.msg={ok:!r.warn,warn:r.warn,m:r.m};advance(1);draw();
}
function advance(bien){
 Q.i++;Q.taps=[];
 const st=cur();
 if(Q.solo&&bien&&Q.list.length-Q.i<=Q.solo.resta){Q.fin=true;Q.i--;return}
 if(st==='INTEST'){if(Q.r.intest){Q.list[Q.i]=mk('intest');Q.s.intest=true}else Q.list.splice(Q.i,1)}
 if(Q.i>=Q.list.length){finish();return}
 if(cur().v&&!['cierre','abord2'].includes(cur().v))Q.s.view=cur().v;
 if(['cierre','abord2'].includes(cur().v))Q.s.view=Q.tec==='L'?'abord':'flanco';
 if(['alba','musc_c'].includes(cur().id))Q.s.cl.bites=[];
 if(Q.mudo)return;B.hot.qx={tec:Q.tec,diff:Q.diff,caso:Q.caso};B.saveHot();
}
function choose(i){
 const st=cur(),o=st.opts()[i];
 if(!o[1]){const r=er(o[3]||'No es correcto.',o[2]||'pos');record(st,r);Q.msg=r;tacto(45);draw();return}
 Q.msg={ok:1,m:st.done()};advance(1);draw();
}
function finish(){
 Q.i=Q.list.length-1;Q.fin=true;if(Q.solo)return;B.set('qxrun',null);if(Q.parcial)return;
 if(!Q.help)Q.list.forEach(s=>{if(!Q.err.some(e=>e.st===s.t&&e.sev==='crit'))B.acierto('qx:'+s.id)});
 const k=Q.tec==='L'?'qxL':'qxF';B.puntaje(k,'Quirófano, '+(Q.tec==='L'?'línea media':'flanco'),Q.pts);
 B.prog('quirofano',((B.get('qxL',0)?1:0)+(B.get('qxF',0)?1:0))/2);
}
let mostrando=false;
async function demo(){
 const st=cur();if(!st?.demo||mostrando)return;mostrando=true;Q.help++;Q.pts=Math.max(0,Q.pts-2);const q=Q;
 try{for(const g of st.demo()){
  const tool=g.tool||need(st)[0];Q.tool=tool;tray();const mir=st.v==='organ'&&Q.side===2,M=p=>mir?[800-p[0],p[1]]:p;
  if(g.type==='drag'){await animTrail(g.path.map(M),g.dur||(g.path.length>14?1500:900));if(Q!==q||!stage)return;process({type:'drag',path:g.path,dur:g.dur||600},tool)}
  else if(g.type==='tap'){await animTrail([M(g.p)],260);if(Q!==q||!stage)return;process(g,tool)}
  else process(g,tool);
  if(cur()!==st)break;
 }}finally{mostrando=false}
}
// muestra el gesto con el instrumento de verdad, a velocidad de mano
function animTrail(ps,ms){return new Promise(res=>{if(B.reduced||!con3d()){res();return}const L=[0];for(let i=1;i<ps.length;i++)L.push(L[i-1]+d2(ps[i],ps[i-1]));const T=L[L.length-1]||1,en=k=>{const x=T*k;let i=1;while(i<ps.length-1&&L[i]<x)i++;if(ps.length<2)return ps[0];const u=B.clamp((x-L[i-1])/((L[i]-L[i-1])||1),0,1);return [0,1].map(a=>ps[i-1][a]+(ps[i][a]-ps[i-1][a])*u)};
 const t0=performance.now();C().donde(ps[0]);C().foco(true);setTimeout(()=>{if(!stage)return res();C().abajo(ps[0],Q.tool,false);roce(1);const f=t=>{if(!stage)return res();const k=B.clamp((t-t0-420)/ms,0,1),e=k*k*(3-2*k);C().mueve(en(e));if(k<1)requestAnimationFrame(f);else{roce(0);setTimeout(res,120)}};requestAnimationFrame(f)},420)})}

/* ---------- sonido y tacto ---------- */
const A={ctx:null,b:{},n:null,on:()=>B.get('qson',1)!==0};
const SON=['tomar','corte','gasa','tijera','pinza','rasga','sala'];
async function oye(){if(!A.on()||!window.AudioContext)return;if(!A.ctx){A.ctx=new AudioContext();await Promise.all(SON.map(async n=>{try{A.b[n]=await A.ctx.decodeAudioData(await(await fetch(`qx/${n}.mp3`)).arrayBuffer())}catch(e){}}))}if(A.ctx.state==='suspended')A.ctx.resume();ambiente(true)}
function son(n,v=1,loop){if(!A.ctx||!A.on()||!A.b[n])return null;const s=A.ctx.createBufferSource(),g=A.ctx.createGain();s.buffer=A.b[n];s.loop=!!loop;g.gain.value=v;s.connect(g).connect(A.ctx.destination);s.start();return {s,g}}
function ambiente(si){if(si&&!A.sala&&stage)A.sala=son('sala',.35,1);if(!si&&A.sala){A.sala.s.stop();A.sala=null}}
let roza=null;
function roce(si){if(roza){const r=roza;roza=null;r.g.gain.linearRampToValueAtTime(0,A.ctx.currentTime+.12);setTimeout(()=>r.s.stop(),160)}if(!si)return;const id=cur()?.id,n=Q.tool==='bisturi'?'corte':/metz|mayo/.test(Q.tool)?'tijera':id==='ancho'||id==='susp'?'rasga':null;if(n)roza=son(n,n==='rasga'?.7:.9,1)}
// el pitido sigue la frecuencia y baja de tono con la saturación, como un monitor
let latido=0;function pip(){clearTimeout(latido);if(!stage||!Q||Q.fin)return;latido=setTimeout(pip,60000/Q.vit.hr);if(!A.ctx||!A.on()||document.hidden)return;const o=A.ctx.createOscillator(),g=A.ctx.createGain(),t=A.ctx.currentTime;o.frequency.value=880-(98-Q.vit.sp)*22;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.028,t+.008);g.gain.setValueAtTime(.028,t+.055);g.gain.linearRampToValueAtTime(0,t+.08);o.connect(g).connect(A.ctx.destination);o.start(t);o.stop(t+.09)}
const tacto=p=>{if(B.get('qson',1)!==0||B.get('qvib',1))try{navigator.userActivation?.hasBeenActive!==false&&navigator.vibrate?.(p)}catch(e){}};

/* ---------- monitor y sangrado en el tiempo ---------- */
function startEcg(){
 cancelAnimationFrame(raf);const c=B.$('#qecg');if(!c)return;const g=c.getContext('2d'),W=c.width,H=c.height;let x=0,py=H/2,ph=0,last=performance.now();
 const wave=p=>{p%=1;if(p>.15&&p<.18)return -.15;if(p>=.18&&p<.21)return 1;if(p>=.21&&p<.24)return -.3;if(p>.4&&p<.55)return Math.sin((p-.4)/.15*Math.PI)*.2;return 0};
 g.clearRect(0,0,W,H);if(B.reduced)return;
 const f=t=>{const dt=Math.min(50,t-last);last=t;if(!Q)return;for(let s=0;s<dt/16;s++){ph+=Q.vit.hr/60/(W/1.6);g.clearRect(x+1,0,8,H);const y=H*.72-wave(ph)*H*.6;g.strokeStyle=Q.vit.hr>200?'#ff8a70':'#4dffa6';g.lineWidth=2;g.beginPath();g.moveTo(x,py);g.lineTo(x+1,y);g.stroke();py=y;x=(x+1)%W}raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f);
}
function tickF(){
 if(!Q||Q.fin)return;const v=Q.vit,b=Q.bleed;
 let target=150+(b&&b.on?Math.min(70,b.r):0)+(Q.spike>0?60:0);if(Q.spike>0)Q.spike--;
 v.hr+=(target-v.hr)*.3;v.t=Math.max(35,v.t-.0015);v.co=Math.round(40+(Q.spike>0?-4:0));
 if(b){if(b.on){b.r=Math.min(70,b.r+2.2*b.rate);Q.pts=Math.max(0,Q.pts-(b.r>40?1:0))}else if(b.fade){b.fade++;if(b.fade>6)Q.bleed=null}drawBlood()}
 const q=B.$('.qv');if(q)q.innerHTML=vitales();
}

/* ---------- guía en vivo: se ve mientras la mano se mueve, no al final ---------- */
function guia(d){
 const st=cur(),el=B.$('#qviva');if(!el)return;let t='',c='';const ps=d.ps,p=ps[ps.length-1],a=ps[0];
 if(Q.diff==='guiado'&&need(st).includes(Q.tool)){
  if(st.id==='piel'){const ys=ps.map(q=>q[1]),L=(Math.max(...ys)-Math.min(...ys))/30,dv=Math.max(...ps.map(q=>Math.abs(q[0]-400)));t=B.num(L,1)+' cm';c=dv>16?'mal':L>3.33?'mal':L>=2&&L<=3?'bien':'';if(dv>16)t+=' · fuera de la línea media';else if(L>3.33)t+=' · muy larga'}
  else if(st.id==='piel_f'){const L=d2(a,p)/50;t=B.num(L,1)+' cm';c=L>=1.5&&L<=2.5?'bien':L>2.7?'mal':''}
  else if(st.id==='susp'){const v=plen(ps)/Math.max(60,performance.now()-d.t),lim=CASOS[Q.caso].f.celo?.9:1.5,k=v/lim;t=k>1?'Muy rápido: así se desgarra':k>.6?'Cuidado, más lento':'Tensión pareja';c=k>1?'mal':k>.6?'':'bien'}
  else if(FIB[st.id]&&plen(ps)>14){const b=angDiff(ang(a,p),FIB[st.id][0])<=28;t=b?'Siguiendo las fibras':'Cruzando las fibras';c=b?'bien':'mal'}
  else if(['subcut','ampliar','sc','pielc'].includes(st.id)&&Q.s.inc){const k=Math.min(1,along(ps,incA(),incB(),20));t=Math.round(k*100)+' % de la herida';c=k>=.7?'bien':''}
 }
 if(c==='mal'&&el.className!=='qviva mal')tacto(25);el.className='qviva '+c;el.textContent=t;el.hidden=!t}

/* ---------- puntero ---------- */
function pt(e){const sv=B.$('#qx');const p=sv.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const m=sv.getScreenCTM().inverse();const r=p.matrixTransform(m);return [+r.x.toFixed(1),+r.y.toFixed(1)]}
function bindStage(){
 const sv=B.$('#qx'),tr=B.$('#trail'),cu=B.$('#cur'),pl=()=>sin3d;
 sv.addEventListener('pointerdown',e=>{if(Q.fin||mostrando||cur()?.kind==='choice')return;oye();if(!Q.tool){B.toast('Primero elegí un instrumento de la bandeja.');return}e.preventDefault();try{sv.setPointerCapture(e.pointerId)}catch(x){}const p=pt(e);drag={ps:[p],t:performance.now()};if(con3d())C().abajo(p,Q.tool,e.pointerType==='touch');roce(1)});
 sv.addEventListener('pointermove',e=>{if(mostrando)return;const L=e.getCoalescedEvents?.()||[],p=pt(e);if(con3d()&&!drag){C().donde(p);C().foco(e.pointerType!=='touch')}if(pl()&&Q.tool)cu.setAttribute('transform',`translate(${p[0]} ${p[1]})`);if(!drag)return;
  for(const x of L.length?L:[e]){const q=pt(x),l=drag.ps[drag.ps.length-1];if(d2(l,q)>1.2){drag.ps.push(q);if(con3d())C().mueve(q)}}if(pl())tr.setAttribute('points',drag.ps.map(q=>q.join(',')).join(' '));guia(drag)});
 const up=e=>{if(!drag)return;const ps=drag.ps,dur=performance.now()-drag.t,tactil=e.pointerType==='touch';drag=null;roce(0);B.$('#qviva').hidden=true;setTimeout(()=>tr.setAttribute('points',''),250);if(tactil&&con3d())C().foco(false);
  // la gasa se puede usar siempre: secar no es un error
  if(Q.tool==='gasas'&&!need(cur()).includes('gasas')){if(con3d()){C().seca(ps[ps.length-1]);C().arriba(true)}son('gasa');if(Q.bleed?.on){Q.msg={warn:1,m:'Secaste el campo y ahora se ve de dónde sale. Si vuelve a llenarse hay un vaso abierto: pinzalo en su origen.'};draw()}return}
  const z=d2(pt0(ps),ps[ps.length-1]);process(plen(ps)<10&&z<10?{type:'tap',p:ps[0]}:{type:'drag',path:ps,dur})};const pt0=p=>p[0];
 sv.addEventListener('pointerup',up);sv.addEventListener('pointercancel',()=>{if(!drag)return;drag=null;roce(0);B.$('#qviva').hidden=true;tr.setAttribute('points','');if(con3d())C().arriba(false)});
 sv.addEventListener('pointerleave',()=>{cu.setAttribute('transform','translate(-200 -200)');if(!drag&&con3d())C().foco(false)});
}
const FOTO={dedo:'mano',gasas:'gasa'};
function tray(){const t=B.$('#qtray');if(!t)return;const pide=Q.diff==='guiado'&&cur()?need(cur()):[];
 if(!t.children.length)t.innerHTML=TOOLS.map((id,i)=>`<button class="qtool" data-tool="${id}" title="Tecla ${(i+1)%10}"><img src="qx/${FOTO[id]||id}.webp" alt="" width="44" height="44" decoding="async"><span>${TN[id]}</span></button>`).join('');
 t.querySelectorAll('.qtool').forEach(b=>{b.setAttribute('aria-pressed',Q.tool===b.dataset.tool);b.classList.toggle('pide',pide.includes(b.dataset.tool)&&!pide.includes(Q.tool))});
 if(con3d())C().toma(Q.tool);
 const cu=B.$('#cur');if(cu)cu.innerHTML=sin3d&&Q.tool?`<g transform="translate(-4 -40) scale(.5)" opacity=".85">${icon(Q.tool).replace('<svg','<svg width="120" height="44"')}</g>`:''}

/* ---------- pantalla ---------- */
let sin3d=false;
function menu(m){
 document.body.classList.remove('enq');C()?.carga().catch(()=>{});
 const run=saved();
 const last={tec:'L',diff:'guiado',desde:0,...B.hot.qx,caso:'luna'},P=PARTES(last.tec);
 m.innerHTML=`<h1 class="pagehead">Quirófano</h1><p class="sub">Operás a Luna con tus manos: elegís el instrumento y el tejido responde mientras te movés.</p>
 ${run?`<div class="nextbar"><div><p class="kick">Cirugía en pausa</p><b>${CASOS[run.caso].n}, paso ${run.i+1} de ${run.list.length}</b></div><div class="acts"><button class="btn" id="qseg">Seguir</button><button class="btn ghost" id="qcero">Reiniciar</button></div></div>`:''}<div class="setup"><section class="panel"><h2>Preparar la cirugía</h2>
 <div class="lbl">Técnica</div><div class="choices"><button class="choice" data-qt="L" aria-pressed="${last.tec==='L'}"><b>Línea media ventral</b><small>Referencias, piel, línea alba y gancho de Snook.</small></button><button class="choice" data-qt="F" aria-pressed="${last.tec==='F'}"><b>Flanco izquierdo</b><small>Triángulo del flanco y tres capas musculares.</small></button></div>
 <div class="lbl">Dificultad</div><div class="choices"><button class="choice" data-qd="guiado" aria-pressed="${last.diff==='guiado'}"><b>Guiada</b><small>Te marca dónde actuar, con qué, y te corrige mientras te movés.</small></button><button class="choice" data-qd="real" aria-pressed="${last.diff==='real'}"><b>Realista</b><small>Sin marcas. Pueden salir intestino, sangrados o una gasa perdida.</small></button></div>
 <div class="lbl">Empezar desde</div><div class="qpartes">${P.map((p,i)=>`<button class="qparte" data-qp="${i}" aria-pressed="${last.desde===i}"><i>${i+1}</i><span><b>${p[2]}</b><small>${p[3]}</small></span></button>`).join('')}</div>
 <div class="acts"><button class="btn" id="qgo">${last.desde?'Practicar desde acá':'Empezar la cirugía'}</button></div></section>
 <section class="panel"><details class="wk"><summary>Cómo se opera acá</summary><ul class="bul"><li>Elegí el instrumento en la bandeja (o con las teclas 1 a 0).</li><li><b>Tocá</b> para tomar, pinzar, ligar o marcar.</li><li><b>Arrastrá</b> para cortar, separar, seguir el cuerno o traccionar. La dirección y la velocidad cuentan: un tirón brusco desgarra.</li><li>Con la gasa podés secar el campo cuando quieras.</li><li>Si te trabás, «Ver cómo se hace» muestra el gesto correcto (descuenta 2 puntos).</li><li>El monitor reacciona: sangrados y tracciones suben la frecuencia cardiaca.</li><li>En los tres puntos de arriba podés reiniciar, volver al inicio de la parte o guardar y salir.</li></ul></details>
 <details class="wk"><summary>Paciente</summary><div class="choices">${Object.entries(CASOS).map(([k,c])=>`<button class="choice" data-qc="${k}" aria-pressed="${last.caso===k}" ${k==='luna'?'':'disabled'}><b>${c.n}</b><small>${k==='luna'?'Sana, tejidos normales.':'Próximamente. '+(k==='canela'?'Vasos grandes y tejidos friables: hay que ligar el ligamento ancho.':'Grasa en el pedículo y en la membrana; solo línea media.')}</small></button>`).join('')}</div></details>
 <details class="wk"><summary>Qué enseña y qué no</summary><p>Entrena el orden, las decisiones, la anatomía y a reconocer un error a tiempo. No reemplaza la fuerza ni el tacto de las manos: eso se aprende con práctica supervisada. Los tejidos y el instrumental son imágenes generadas con IA montadas en 3D, pendientes de revisión veterinaria.</p></details>
 <p class="mute">Mejores puntajes: línea media ${B.get('qxL',0)||'—'} · flanco ${B.get('qxF',0)||'—'}</p></section></div>`;
 const sel=Object.assign({},last);
 m.querySelectorAll('[data-qt],[data-qc],[data-qd],[data-qp]').forEach(b=>b.onclick=()=>{const d=b.dataset,y=scrollY,ab=[...m.querySelectorAll('details')].map(x=>x.open);if(d.qp!=null)sel.desde=+d.qp;else sel[d.qt?'tec':d.qc?'caso':'diff']=d.qt||d.qc||d.qd;if(sel.caso==='mora')sel.tec='L';B.hot.qx=sel;menu(m);m.querySelectorAll('details').forEach((x,i)=>x.open=ab[i]);scrollTo(0,y)});
 const otra=async()=>!run||await B.dialog('<h2>¿Empezar otra cirugía?</h2><p>Tenés una en pausa. Si empezás de nuevo, se pierde ese avance.</p>',[['Cancelar',null],['Empezar de nuevo',1]]);
 B.$('#qgo').onclick=async()=>{if(!await otra())return;oye();const p=PARTES(sel.tec)[sel.desde||0];B.hot.qx=sel;B.saveHot();desde(sel.tec,sel.diff,sel.caso,p[0],p[1])};
 if(run)B.$('#qcero').onclick=async()=>{if(!await reinicio())return;oye();desde(run.tec,run.diff,run.caso)};
}
const reinicio=()=>B.dialog('<h2>¿Reiniciar la cirugía?</h2><p>Vuelve al primer paso y se pierde el avance de esta. Tus puntajes anteriores quedan guardados.</p>',[['Cancelar',null],['Reiniciar',1]]);
async function opciones(){
 const q=Q,p=Q.solo?null:parteDe();const r=await B.dialog(`<h2>Pausa</h2><p>${Q.solo?'Práctica suelta de un paso.':`Vas por el paso ${Q.i+1} de ${Q.list.length}. El avance queda guardado.`}</p><label class="qsw"><input type="checkbox" id="qsn" ${A.on()?'checked':''}> Sonido del quirófano</label><label class="qsw"><input type="checkbox" id="qnm" ${Q.nom?'checked':''}> Nombres sobre el campo</label>`,[['Guardar y salir','salir'],['Reiniciar la cirugía','cero'],...(p?[[`Volver al inicio de «${p[2]}»`,'parte']]:[]),['Seguir operando',null]]);
 if(Q!==q||!stage)return;
 if(r==='parte'){const d=Q.err.length||Q.parcial;desde(q.tec,q.diff,q.caso,p[0],p[1]);if(d)B.toast('Volviste al inicio de esa parte.')}
 else if(r==='cero'){if(await reinicio())desde(q.tec,q.diff,q.caso)}
 else if(r==='salir')salir();else draw()}
function salir(){stage=null;Q=null;fuera();menu(B.$('#app'));scrollTo(0,0)}
function fuera(){cancelAnimationFrame(raf);clearInterval(tick);clearTimeout(latido);roce(0);ambiente(false);C()?.para();document.body.classList.remove('enq')}
document.addEventListener('change',e=>{if(e.target.id==='qsn'){B.set('qson',e.target.checked?1:0);if(e.target.checked)oye();else ambiente(false)}if(e.target.id==='qnm'&&Q){Q.nom=e.target.checked?1:0;draw()}});
function room(m){
 if(Q.nom==null)Q.nom=Q.diff==='guiado'?1:0;document.body.classList.add('enq');verTool='';
 m.innerHTML=`<div class="qroom"><div class="qtop"><button class="qic" id="qpausa" aria-label="Pausa y opciones"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.01M12 12h.01M19 12h.01"/></svg></button><div class="qn" id="qn"></div><button class="qic" id="qreset" aria-label="Reiniciar la cirugía"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/></svg></button><div class="qlin"><i id="qbar"></i></div></div>
 <div class="qstage" id="qstage"><svg id="qx" viewBox="0 0 800 600" role="img" aria-label="Campo quirúrgico">${DEFS}<g id="scene"></g><g id="ghost"></g><g id="fx"></g><g id="etq" pointer-events="none"></g><polyline id="trail" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="2 5" stroke-linecap="round" points=""/><g id="cur" transform="translate(-200 -200)" pointer-events="none"></g></svg>
 <div class="qmonm" aria-label="Monitor"><canvas id="qecg" width="150" height="40" aria-hidden="true"></canvas><div class="qv">${vitales()}</div></div><canvas id="qlupa" width="236" height="236" hidden aria-hidden="true"></canvas><div class="qviva" id="qviva" hidden></div><div class="qcarga" id="qcarga" hidden><b>Preparando el quirófano</b><div class="qlin"><i></i></div></div></div>
 <aside class="qhud" id="hud" aria-live="polite"></aside><div class="qtray scroll" id="qtray" role="toolbar" aria-label="Bandeja de instrumental"></div></div>`;
 stage=true;scrollTo(0,0);const q=Q,entra=()=>{C().monta(B.$('#qstage'),B.$('#qx'),B.$('#qlupa'))};if(con3d())entra();tray();bindStage();draw();startEcg();pip();ambiente(true);clearInterval(tick);tick=setInterval(tickF,1000);
 if(!con3d()&&!sin3d){const c=B.$('#qcarga');c.hidden=false;const b=c.querySelector('i');(C()?C().carga(k=>b.style.width=k*100+'%'):Promise.reject()).then(()=>{if(!stage||!c.isConnected)return;c.hidden=true;entra();tray();draw()}).catch(e=>{sin3d=true;if(!stage||!c.isConnected)return;c.hidden=true;B.toast('Este equipo no pudo abrir el 3D: seguís con el dibujo.');tray();draw()})}
}
document.addEventListener('click',async e=>{
 if(B.current()!=='quirofano')return;
 const t=e.target.closest('button');if(!t||(!Q&&t.id!=='qseg'))return;
 if(t.dataset.tool){Q.tool=t.dataset.tool;oye();son('tomar',.8);tray();if(con3d())C().foco(false);return}
 if(t.dataset.ch!=null){choose(+t.dataset.ch);return}
 if(t.dataset.rep!=null)return suelto(Q.err[+t.dataset.rep]);
 if(t.id==='qdemo')return demo();
 if(t.id==='qfin')return process({type:'fin'});
 if(t.id==='qundo'){Q.s.cl.bites.pop();Q.msg={ok:1,m:'Quitaste el último punto.'};draw();return}
 if(t.id==='qagain'){desde(Q.tec,Q.diff,Q.caso);return}
 if(t.id==='qreset'){if(Q.fin||await reinicio()){const q=Q;desde(q.tec,q.diff,q.caso)}return}
 if(t.id==='qfallas'){const l=[...new Map(Q.err.filter(REPETIBLE).map(x=>[x.id+x.side,x])).values()];return suelto(l[0],l.slice(1))}
 if(t.id==='qrep')return suelto(Q.solo,Q.solo.cola);
 if(t.id==='qsig')return suelto(Q.solo.cola[0],Q.solo.cola.slice(1));
 if(t.id==='qseg'){Q=saved();if(Q){oye();room(B.$('#app'))}return}
 if(t.id==='qpausa')return Q.fin?salir():opciones();
 if(t.id==='qmenu')salir();
});
document.addEventListener('keydown',e=>{if(B.current()!=='quirofano'||!Q||Q.fin||/INPUT|TEXTAREA/.test(e.target.tagName))return;const n='1234567890'.indexOf(e.key);if(n>=0){Q.tool=TOOLS[n];tray()}});
B.routes.quirofano={title:'Quirófano',render(m){stage=null;if(B.takeTab()==='seguir'&&(!Q||Q.fin))Q=saved();if(Q&&!Q.fin){room(m)}else{Q=null;menu(m)}},leave(){stage=null;fuera()}};
B.qx={state:()=>Q,ir:(id,side,o={})=>desde(o.tec||'L',o.diff||'guiado','luna',id,side),PARTES};
})();
