/* Roles: anestesista (simulador fisiológico en tiempo real) y ayudante (asepsia, conteo de gasas, pase de instrumental) */
(()=>{
const B=window.B,{esc}=B;
let tab='anest',S=null,raf=0,iv=0,ay=null;

/* ================= ANESTESISTA ================= */
// Modelo didáctico simplificado: profundidad = inyectable que decae + isoflurano con retardo − estímulo quirúrgico (no es un modelo farmacocinético real)
// Los valores que disparan alarma salen de AAFP 2018 y AAHA 2020: FC 100–180, SpO₂ 95, EtCO₂ 35–55 en plano quirúrgico, PAM 60, T 36,7
const LIM={hr:x=>x<100||x>180,sp:x=>x<95,co:x=>x<35||x>55,map:x=>x<60,t:x=>x<36.7};
/* situaciones: estado inicial, cuándo empieza el problema, qué lo resuelve y la guía de cinco puntos */
const G=(que,rev,err,ay,fte,ref)=>({que,rev,err,ay,fte,ref});
B.ESC={
 estable:{n:'Paciente estable',s:'Todo va bien. El trabajo es mirar, anotar y notar cambios chicos.',ini:{iso:1},ev:[[0,'Luna está estable. Mirá las tendencias y anotá los signos.'],[300,'Pasaron cinco minutos: anotá los signos.']],g:G('No hay un problema. Los valores suben y bajan un poco, y eso es normal.','La tendencia de cada signo y la profundidad, no solo el último número.','Distraerte porque «está estable», o ajustar algo sin motivo.','Si un signo cambia de forma sostenida, aunque todavía no llegue al límite.','AAHA 2020 pide una persona dedicada y un registro cada 5 a 15 minutos.',['AAHA','AAFP'])},
 estimulo:{n:'Se superficializa',s:'La cirujana va a traccionar el ligamento suspensorio.',ini:{iso:.75,inj:.95},t0:120,ev:[[0,'La cirugía avanza. En dos minutos empieza la tracción del suspensorio.'],[120,'Tracción del ligamento suspensorio: el estímulo más fuerte.',1.05,150]],listo:s=>s.anal>0||s.iso>=1.5,g:G('El estímulo doloroso supera la profundidad: suben la frecuencia, la presión y la respiración, y vuelve el reflejo palpebral.','Reflejo palpebral, tono de la mandíbula, movimiento, frecuencia y presión.','Subir solo el gas y olvidar el dolor, o esperar a que se mueva para actuar.','Si se mueve, o si no se estabiliza en uno o dos minutos: se frena la cirugía.','AAFP 2018 recomienda analgesia de varios tipos, que además permite usar menos gas.',['AAFP'])},
 ventila:{n:'Respira poco',s:'La respiración se vuelve lenta y el CO₂ sube.',ini:{iso:1.75,inj:1.45,hv:1},t0:30,ev:[[0,'Luna viene respirando cada vez más lento.']],listo:s=>s.ippv&&s.iso<=1.25,g:G('Está muy profunda y ventila poco. El CO₂ se acumula. La saturación puede seguir bien porque recibe oxígeno.','Curva y valor de CO₂, movimientos del tórax, profundidad y vaporizador.','Confiar en una SpO₂ normal: con oxígeno al 100 % tarda en bajar.','Si el CO₂ pasa de 60 mmHg, si deja de respirar o si no mejora al asistirla.','AAHA 2020 indica asistir la ventilación con EtCO₂ sobre 60 mmHg. Primero se revisa la profundidad.',['AAHA','AAFP'])},
 tubo:{n:'Se pierde la curva de CO₂',s:'La curva desaparece de golpe.',ini:{iso:1},t0:90,ev:[[0,'Todo estable.'],[90,'TUBO']],listo:s=>!s.kink,g:G('El tubo se acodó: el aire no entra ni sale. La saturación cae después del CO₂.','Primero el tubo y las conexiones; después si respira, y la línea del capnógrafo.','Pensar que falló el monitor sin mirar a la paciente.','Enseguida, si no vuelve la curva al revisar el tubo.','AAHA 2020 y AAFP 2018 usan el capnógrafo para confirmar la vía aérea en todo momento.',['AAHA','AAFP'])},
 hipotermia:{n:'Pierde calor',s:'La temperatura arranca en 36,6 °C y sigue bajando.',ini:{iso:1,te:36.6},t0:0,ev:[[0,'La primera temperatura es 36,6 °C. Nadie encendió el calefactor.']],listo:s=>s.heat,g:G('Luna es chica, está pelada, húmeda y con el abdomen abierto: pierde calor rápido.','Temperatura, frecuencia, tiempo de llenado capilar y profundidad.','Usar bolsas de agua o lámparas sin control, que queman, o subir de más el gas.','Si baja de 34 °C o si la frecuencia y la presión caen.','AAHA 2020 llama hipotermia a menos de 36,7 °C y pide abrigo desde la premedicación hasta la recuperación.',['AAHA','AAFP'])},
 hipotension:{n:'Presión baja por el gas',s:'El vaporizador está alto y la presión cae.',ini:{iso:2,inj:1.1,vd:26},t0:60,ev:[[0,'El vaporizador quedó en 2 %.']],listo:s=>s.iso<=1.25,g:G('El isoflurano dilata los vasos y baja la presión.','Vaporizador y profundidad, frecuencia, sangrado y tamaño del manguito.','Dar fluidos y más fluidos sin bajar el gas.','Si la presión media sigue bajo 60 mmHg después de bajar el gas.','AAFP 2018: primero se reduce el inhalatorio; después, bolos de cristaloides de 3 a 10 mL/kg y, si no alcanza, otros fármacos.',['AAFP','AAHA'])},
 hemorragia:{n:'Sangra el pedículo',s:'La presión baja y la frecuencia sube.',ini:{iso:1},t0:90,ev:[[0,'La cirujana trabaja sobre el pedículo.'],[90,'SANGRA']],listo:s=>!s.bleed,g:G('Pierde sangre: baja la presión y el corazón late más rápido para compensar.','Presión, frecuencia, encías, gasas usadas y campo quirúrgico.','Tomar la taquicardia por dolor y subir el gas: baja todavía más la presión.','Ya: quien opera tiene que controlar el sangrado y el veterinario responsable decide los fluidos.','AAFP 2018 y AAHA 2020 tratan la presión media menor de 60 mmHg; frenar el sangrado es lo primero.',['AAFP','AAHA'])},
 alfa2:{n:'Frecuencia baja con dexmedetomidina',s:'El corazón va lento, pero la presión está normal.',ini:{iso:.75,bra:1},t0:0,ev:[[0,'La frecuencia es baja desde la premedicación con dexmedetomidina.']],listo:s=>s.consult,g:G('La dexmedetomidina contrae los vasos, sube la presión y el corazón responde latiendo más lento.','Presión, ritmo en el electrocardiograma, encías y profundidad.','Dar atropina solo porque el número es bajo.','Avisá siempre. Con presión baja o ritmo irregular, es urgente.','AAFP 2018 no recomienda anticolinérgicos junto con un α2. Si la presión es normal, ofrece revertirlo con atipamezol intramuscular.',['AAFP'])},
 completa:{n:'Cirugía completa',s:'De la intubación a la extubación, con un imprevisto. Lleva más tiempo.',g:null}};
const EV0=[[0,'Paciente intubada y conectada al circuito. Mantené un plano quirúrgico estable.'],[60,'Incisión de piel.',.5,30],[300,'Tracción del ligamento suspensorio izquierdo: el estímulo más fuerte.',1.05,45],[440,'Tracción del ligamento suspensorio derecho.',1.05,45],[560,'EVENTO'],[700,'Ligadura y corte del cuerpo uterino.',.4,40],[900,'Cierre de la pared.',.3,240],[1260,'Fin de la cirugía: cerrá el isoflurano y prepará la recuperación.']];
function newSim(id=S?.id||'completa'){const E=B.ESC[id],i=E.ini||{},s=base();s.id=id;s.EV=E.ev||EV0;s.dur=E.ini?600:2100;s.g=E.g;s.iso=i.iso||0;s.isoE=s.iso;if(E.ini)s.inj=i.inj||1.2;if(i.te)s.v.t=i.te;s.hv=i.hv;s.vd=i.vd||0;s.bra=i.bra||0;s.reg=[];
 if(E.ini){for(let k=0;k<160;k++)step(.25,s);Object.assign(s,{t:0,ev:0,hist:[],log:[],score:{n:0,hr:0,sp:0,co:0,map:0,t:0,plane:0}});if(i.te)s.v.t=i.te}return s}
function base(){return {t:0,speed:4,run:false,fin:false,iso:0,isoE:0,o2:1,fl:B.proto().fluid||3,bolus:0,heat:false,ippv:false,anal:0,atr:0,inj:1.75,kink:false,bleed:0,v:{hr:150,sp:98,co:38,rr:16,map:85,t:37.8,de:1.6},hist:[],log:[],ev:0,score:{n:0,hr:0,sp:0,co:0,map:0,t:0,plane:0},ext:null,rnd:B.pick(['kink','bleed'])}}
function step(dt,s=S){const v=s.v,EV=s.EV,full=s.id==='completa';s.t+=dt;
 while(s.ev<EV.length&&s.t>=EV[s.ev][0]){const e=EV[s.ev];if(/^[A-Z]+$/.test(e[1])){if(e[1]==='TUBO'||e[1]==='EVENTO'&&s.rnd==='kink'){s.kink=true;s.g=B.ESC.tubo.g;s.log.push([s.t,'Alarma: la curva de CO₂ desapareció.'])}else{s.bleed=1;s.g=B.ESC.hemorragia.g;s.log.push([s.t,'La cirujana avisa: sangra el pedículo.'])}}else{if(full)s.g=e[2]>1?B.ESC.estimulo.g:null;s.log.push([s.t,e[1]])}s.ev++}
 const stim=EV.filter(e=>e[2]&&s.t>=e[0]&&s.t<e[0]+e[3]).reduce((m,e)=>Math.max(m,e[2]),0)*(s.anal>0?.55:1);
 s.inj*=Math.exp(-dt/(s.rev?90:1800));s.isoE+=(s.iso-s.isoE)*(1-Math.exp(-dt/70));s.anal=Math.max(0,s.anal-dt);s.atr=Math.max(0,s.atr-dt);s.bolus=Math.max(0,s.bolus-dt);
 if(s.bleed){s.bleed=Math.min(3,s.bleed+dt/120)}
 const E=B.ESC[s.id];if(E.listo&&s.ok==null&&s.t>E.t0+.5&&E.listo(s))s.ok=Math.max(s.t,E.t0);
 const de=s.inj+s.isoE*.62-stim;v.de=de;
 const vent=s.kink?0:s.ippv?12:B.clamp(18+12*(1.4-de),0,48)*(de>2.7?0:1);
 v.rr=Math.round(s.kink?0:s.ippv?12:vent);
 const o2ok=s.o2>=.5;
 v.co=B.clamp(Math.round(s.kink||vent<1?0:41+(14-Math.max(vent,4))*(s.hv?2.4:1.3)+(o2ok?0:10)),0,85);
 const spT=s.kink||vent<3?70:o2ok?(vent<8?94:99):91;v.sp=Math.round(B.clamp(v.sp+(spT-v.sp)*(1-Math.exp(-dt/(spT<v.sp?25:15))),60,100));
 const dexBrady=B.clamp(s.inj-1.2,0,1)*25+s.bra*60;
 const hrT=B.clamp(150+45*(1.35-de)-dexBrady+(37.6-Math.min(v.t,37.6))*-12+s.bleed*18+(s.atr>0?40:0)+(v.sp<88?25:0),55,250);v.hr+=(hrT-v.hr)*(1-Math.exp(-dt/8));
 const mapT=B.clamp(88-20*(de-1.4)-s.bleed*14+(s.fl>=5?4:0)+(s.bolus>0?10:0)-(s.fl===0?6:0)-s.vd*B.clamp(de-1.2,0,1)+s.bra*6,30,140);v.map+=(mapT-v.map)*(1-Math.exp(-dt/12));
 v.t=B.clamp(v.t+dt*(s.heat?(s.id==='hipotermia'?0.0006:-0.00025):-0.0011),33.5,37.8);
 if(full&&s.t>=1260&&!s.ext)s.ext='ready';
 const sc=s.score;sc.n+=dt;['hr','sp','co','map','t'].forEach(k=>{if(!LIM[k](v[k]))sc[k]+=dt});if(s.t<1260&&de>=.9&&de<=2.3)sc.plane+=dt;
 if(s.hist.length===0||s.t-s.hist[s.hist.length-1].t>=10)s.hist.push({t:s.t,hr:v.hr,map:v.map,sp:v.sp,co:v.co,te:v.t,de});
}
const plane=de=>de<.7?['Superficial','Reflejo palpebral presente, mandíbula firme: puede moverse.','bad']:de<.9?['Límite','Ojo empezando a rotar, algo de tono: profundizá antes del estímulo.','mid']:de<=2.3?['Plano quirúrgico','Ojo rotado ventral, sin reflejo palpebral, poco tono en la mandíbula.','ok']:de<=2.7?['Profundo','Ojo central, pupila dilatándose, respiración lenta.','mid']:['Demasiado profundo','Apnea, sin reflejos, pupila dilatada: reducí el anestésico ya.','bad'];
const fmt=t=>`${Math.floor(t/60)}:${String(Math.floor(t%60)).padStart(2,'0')}`;
function anest(){if(!S)S=newSim();const s=S,v=s.v,pl=plane(v.de);
 if(s.fin)return debrief();
 return `<div class="escsel"><label>Situación<select id="aesc">${Object.entries(B.ESC).map(([k,e])=>`<option value="${k}" ${k===s.id?'selected':''}>${e.n}</option>`).join('')}</select></label><p class="mute">${B.ESC[s.id].s}</p></div><div class="anes"><section class="mon"><div class="monhead"><span>Tiempo de cirugía <b id="atime">${fmt(s.t)}</b></span><span class="speed">${[1,4,8,16].map(x=>`<button class="chip" data-sp="${x}" aria-pressed="${s.speed===x}">×${x}</button>`).join('')}</span></div>
 <div class="waves"><canvas id="wecg" width="600" height="70"></canvas><canvas id="wple" width="600" height="56"></canvas><canvas id="wco2" width="600" height="56"></canvas></div>
 <div class="mnums" id="mnums"></div><div class="planebox ${pl[2]}" id="plane"><b>${pl[0]}</b> · ${pl[1]}</div><div class="alog" id="alog"></div></section>
 <div class="adcha"> <aside class="panel actl"><h2>Tus controles</h2>
 <div class="range"><label for="riso">Isoflurano <b id="viso">${s.iso.toFixed(2)} %</b></label><input id="riso" type="range" min="0" max="3" step="0.25" value="${s.iso}"></div>
 <div class="range"><label for="ro2">Oxígeno <b id="vo2">${s.o2} L/min</b></label><input id="ro2" type="range" min="0" max="2" step="0.25" value="${s.o2}"></div>
 <div class="lbl">Fluidos (mL/kg/h)</div><div class="seg">${[0,3,5,10].map(x=>`<button class="chip" data-fl="${x}" aria-pressed="${s.fl===x}">${x}</button>`).join('')}</div>
 <div class="abtns"><button class="btn ghost" data-ac="bolus">Bolo de fluidos</button><button class="btn ghost" data-ac="heat" aria-pressed="${s.heat}">Manta térmica ${s.heat?'✓':''}</button><button class="btn ghost" data-ac="ippv" aria-pressed="${s.ippv}">Ventilar a mano ${s.ippv?'✓':''}</button><button class="btn ghost" data-ac="but">Butorfanol</button><button class="btn ghost" data-ac="atr">Atropina</button><button class="btn ghost" data-ac="tube">Revisar el tubo</button><button class="btn ghost" data-ac="lig">Avisar al equipo</button><button class="btn ghost" data-ac="reg">Anotar los signos</button><button class="btn ghost" data-ac="ati">Atipamezol</button>${s.ext?`<button class="btn" data-ac="ext">Extubar</button>`:''}</div>
 <div class="acts">${s.run?'<button class="btn dark" id="apause">Pausa</button>':'<button class="btn" id="aplay">'+(s.t?'Seguir':'Empezar')+'</button>'}<button class="btn ghost" id="areset">Reiniciar</button></div>
 <p class="mute">Modelo didáctico y simplificado. No reproduce a una paciente ni reemplaza la práctica supervisada.</p></aside><div id="aguia">${guia(s.g)}</div></div></div>`}
const guia=g=>g?`<details class="wk guia"><summary>Ayuda para esta situación</summary>${guiaT(g)}</details>`:'';
const guiaT=g=>`<dl class="datos"><dt>Qué está pasando</dt><dd>${g.que}</dd><dt>Qué revisar</dt><dd>${g.rev}</dd><dt>Qué evitar</dt><dd>${g.err}</dd><dt>Cuándo pedir ayuda</dt><dd>${g.ay}</dd><dt>Qué dicen las guías</dt><dd>${g.fte}</dd></dl>${B.refs(g.ref)}`;
function nums(){const v=S.v,el=B.$('#mnums');if(!el)return;const al=(k,x)=>LIM[k]?.(x)?' al':'';
 if(S.gv!==S.g){S.gv=S.g;const a=B.$('#aguia');if(a)a.innerHTML=guia(S.g)}
 el.innerHTML=[['hr','FC',Math.round(v.hr),'lpm','#4dffa6'],['sp','SpO₂',v.sp,'%','#5ee7ff'],['co','EtCO₂',v.co,'mmHg','#ffd65e'],['rr','FR',v.rr,'rpm','#ffd65e'],['map','PAM',Math.round(v.map),'mmHg','#ff8fd0'],['t','T',B.num(v.t,1),'°C','#e3eeec']].map(([k,n,x,u,c])=>`<div class="mn${al(k,k==='t'?v.t:x)}" style="--c:${c}"><span>${n}${al(k,k==='t'?v.t:x)?' ▲':''}</span><b>${k==='co'&&x===0?'--':x}</b><small>${u}</small></div>`).join('');
 const pl=plane(v.de),p=B.$('#plane');p.className='planebox '+pl[2];p.innerHTML=`<b>${pl[0]}</b> · ${pl[1]}`;
 B.$('#atime').textContent=fmt(S.t);B.$('#alog').innerHTML=S.log.slice(-4).reverse().map(([t,m])=>`<p><b>${fmt(t)}</b> ${esc(m)}</p>`).join('')}
// ondas: corren en tiempo real; las frecuencias salen de la simulación
let ph={e:0,p:0,c:0},cx=0;
function waves(){const c1=B.$('#wecg'),c2=B.$('#wple'),c3=B.$('#wco2');if(!c1)return;const g=[c1,c2,c3].map(c=>c.getContext('2d'));
 const ecg=p=>{p%=1;return p>.12&&p<.15?-.12:p>=.15&&p<.18?1:p>=.18&&p<.21?-.28:p>.36&&p<.52?Math.sin((p-.36)/.16*Math.PI)*.22:0};
 const ple=p=>{p%=1;return p<.3?Math.sin(p/.3*Math.PI/2):p<.4?1-(p-.3)*2:.8-(p-.4)*1.3*(1-Math.min(1,(p-.4)*2))*1};
 const cap=p=>{p%=1;return p<.38?.05:p<.43?(p-.38)/.05:p<.85?1+(p-.43)*.12:Math.max(.05,1.05-(p-.85)/.04)};
 let last=performance.now(),py=[35,28,28];
 const draw=t=>{const dt=Math.min(.05,(t-last)/1000);last=t;const v=S.v,steps=Math.max(1,Math.round(dt*120));
  for(let i=0;i<steps;i++){ph.e+=v.hr/60*dt/steps;ph.p+=v.hr/60*dt/steps;ph.c+=Math.max(v.rr,0)/60*dt/steps;cx=(cx+1)%600;
   const ys=[35-ecg(ph.e)*28,48-(v.sp<75?.15:1)*ple(ph.p+.08)*36,50-(S.kink?0:v.co/45)*cap(ph.c)*38];
   g.forEach((x,k)=>{x.fillStyle='#04100f';x.fillRect(cx,0,12,80);x.strokeStyle=['#4dffa6','#5ee7ff','#ffd65e'][k];x.lineWidth=2;x.beginPath();x.moveTo(cx-1,py[k]);x.lineTo(cx,ys[k]);x.stroke();py[k]=ys[k]})}
  raf=requestAnimationFrame(draw)};
 g.forEach(x=>{x.fillStyle='#04100f';x.fillRect(0,0,600,80)});cancelAnimationFrame(raf);if(!B.reduced)raf=requestAnimationFrame(draw)}
// cada tick de 250 ms avanza speed × 0,25 s de simulación (×1 = tiempo real)
function loop(){clearInterval(iv);iv=setInterval(()=>{if(!S||!S.run)return;for(let i=0;i<S.speed;i++)step(.25);nums();
 if(S.ext==='ready'&&!S.extShown){S.extShown=1;render()}
 if(S.id!=='completa'&&S.t>=S.dur&&!S.fin)end();
 if(S.id==='completa'&&S.t>=S.dur&&!S.fin){S.log.push([S.t,'Pasaron 14 minutos y no se pudo extubar: cerrá el isoflurano al terminar y, si tu protocolo lo indica, revertí la dexmedetomidina.']);end()}},250)}
function act(k){const s=S,v=s.v;const say=m=>{s.log.push([s.t,m]);nums()};
 if(k==='bolus'){s.bolus=600;say('Bolo de 5 mL/kg en 15 minutos.')}
 if(k==='heat'){s.heat=!s.heat;say(s.heat?'Manta térmica encendida: la temperatura baja mucho más lento.':'Manta térmica apagada.');render()}
 if(k==='ippv'){s.ippv=!s.ippv;say(s.ippv?'Ventilás a mano: 12 por minuto.':'Dejás que respire sola.');render()}
 if(k==='but'){s.anal=1200;say('Butorfanol, según el protocolo: menos respuesta al dolor durante unos 20 minutos.')}
 if(k==='atr'){const baja=v.hr<100,hipo=v.map<60;if(baja&&hipo)say('Bradicardia con presión baja: la atropina está indicada en las guías. La frecuencia sube en unos minutos.');else{s.pen=(s.pen||0)+1;say(baja?'La frecuencia es baja, pero la presión está bien. Con dexmedetomidina, la atropina no está recomendada: aumenta el trabajo del corazón.':'La frecuencia no estaba baja: la atropina solo suma taquicardia.')}s.atr=600}
 if(k==='reg'){s.reg.push({...v,te:v.t,t:s.t});say(`Anotado: FC ${Math.round(v.hr)}, FR ${v.rr}, SpO₂ ${v.sp}, EtCO₂ ${v.co}, PAM ${Math.round(v.map)}, T ${B.num(v.t,1)}.`)}
 if(k==='tube'){if(s.kink){s.kink=false;say('El tubo estaba acodado: lo enderezaste y vuelve la curva de CO₂.')}else say('El tubo está bien colocado y sin pérdidas.')}
 if(k==='lig'){if(s.bleed){s.bleed=0;s.bolus=600;say('La cirujana liga el vaso y el veterinario responsable indica un bolo de fluidos: la presión se recupera.')}else if(s.bra){s.consult=1;say('El veterinario responsable revisa: ritmo regular y presión normal. Indica seguir mirando, sin atropina. Si hace falta, autoriza el atipamezol.')}else say('El equipo te escucha. Decí qué cambió y desde cuándo.')}
 if(k==='ati'){if(s.rev)return say('Ya lo diste.');s.rev=true;if(s.bra&&s.consult){s.bra=0;s.rev=false;say('Atipamezol autorizado: la frecuencia sube. También baja la sedación: vigilá la profundidad.')}else if(s.t<1260){s.pen=(s.pen||0)+3;say('¡Atipamezol en plena cirugía! Revierte la sedación y la gata se superficializa: hay que compensar con isoflurano.')}else say('Atipamezol: revierte la dexmedetomidina; se despierta en pocos minutos.')}
 if(k==='ext'){const ok=v.de<.65&&v.sp>=95&&v.rr>=8;s.ext=ok?'ok':'early';say(ok?'Extubada: respira bien, la SpO₂ es normal y traga con fuerza.':'Extubaste antes de tiempo: todavía no protege su vía aérea o no respira bien.');end()}}
function end(){S.run=false;S.fin=true;clearInterval(iv);cancelAnimationFrame(raf);const sc=S.score,p=k=>Math.round(sc[k]/Math.max(1,sc.n)*100);
 let tot=Math.round((p('hr')+p('sp')+p('co')+p('map')+p('t')+Math.round(sc.plane/Math.max(1,Math.min(sc.n,1260))*100))/6-(S.ext==='early'?15:0)-(S.pen||0)*5);const E=B.ESC[S.id];
 // en las situaciones, la mitad del puntaje es resolver el problema a tiempo; en la estable, anotar los signos
 if(E.g){S.res=E.listo?(S.ok==null?0:Math.round(B.clamp(100-Math.max(0,S.ok-E.t0-60)/3,0,100))):Math.min(100,S.reg.length*50);tot=Math.round((tot+S.res)/2)}
 S.total=B.clamp(tot,0,100);B.intento('anes:'+S.id,'Anestesia, '+E.n.toLowerCase(),S.total);if(S.id==='completa')B.set('anesBest',Math.max(B.get('anesBest',0),S.total));
 const es=B.sesD('esc')||{};es[S.id]=Math.max(es[S.id]||0,S.total);B.sesD('esc',es);B.sesD('mon',{d:Date.now(),n:E.n,p:S.total,reg:S.reg.length});B.prog('roles',Math.max(B.prog('roles'),S.total/100*.6));render()}
function debrief(){const s=S,sc=s.score,p=k=>Math.round(sc[k]/Math.max(1,sc.n)*100),pl=Math.round(sc.plane/Math.max(1,Math.min(sc.n,1260))*100);
 const row=(n,v)=>`<div class="r"><span>${n}</span><div class="t"><i style="width:${v}%"></i></div><b>${v}</b></div>`;
 return `<section class="panel"><h2>${B.ESC[s.id].n}: ${s.total} puntos</h2>${s.res!=null?`<div class="qmsg ${s.res>=60?'ok':'mid'}">${B.ESC[s.id].listo?(s.ok==null?'No llegaste a resolver el problema. Mirá abajo qué convenía hacer.':`Resolviste el problema ${s.ok-B.ESC[s.id].t0<60?'enseguida':`${fmt(s.ok-B.ESC[s.id].t0)} minutos después de que empezó`}.`):`Anotaste los signos ${s.reg.length} ${s.reg.length===1?'vez':'veces'} en 10 minutos.`}</div>`:''}<canvas id="achart" width="900" height="260" class="achart" role="img" aria-label="Gráfico de la anestesia"></canvas><p class="legend"><i style="--c:#1f9d6b"></i>FC <i style="--c:#c2185b"></i>PAM <i style="--c:#0288d1"></i>SpO₂ <i style="--c:#555"></i>Temp ×3</p>
 <div class="pbars">${row('Plano quirúrgico estable',pl)}${row('FC entre 100 y 180',p('hr'))}${row('SpO₂ ≥ 95 %',p('sp'))}${row('EtCO₂ 35–55',p('co'))}${row('PAM ≥ 60',p('map'))}${row('Temperatura ≥ 36,7 °C',p('t'))}</div>
 <div class="errs">${s.log.map(([t,m])=>`<p><b>${fmt(t)}</b> ${esc(m)}</p>`).join('')}</div>
 ${s.reg.length?`<h3>Tu registro</h3><div class="tscroll"><table class="dtab"><thead><tr><th>Hora</th><th>FC</th><th>FR</th><th>SpO₂</th><th>EtCO₂</th><th>PAM</th><th>T</th></tr></thead><tbody>${s.reg.map(r=>`<tr><td>${fmt(r.t)}</td><td>${Math.round(r.hr)}</td><td>${r.rr}</td><td>${r.sp}</td><td>${r.co}</td><td>${Math.round(r.map)}</td><td>${B.num(r.te,1)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="mute">No anotaste los signos. En una hoja real se anotan cada 5 minutos.</p>'}
 ${B.ESC[s.id].g?guiaT(B.ESC[s.id].g):''}
 ${s.id==='completa'?`<div class="qmsg ok"><b>Claves:</b> profundizá o dale analgesia <i>antes</i> de traccionar los suspensorios; la manta térmica desde el principio (las gatas pierden temperatura muy rápido); si desaparece la curva de CO₂, lo primero es revisar el tubo; extubá cuando respire bien, tenga SpO₂ normal y trague con fuerza.</div>`:''}
 <div class="acts"><button class="btn" id="areset">Repetir</button><button class="btn ghost" data-go="e8">Elegir otra situación</button></div></section>`}
function chart(){const c=B.$('#achart');if(!c)return;const g=c.getContext('2d'),h=S.hist,W=900,H=260,P=30,X=t=>P+t/Math.max(60,h[h.length-1].t)*(W-2*P);
 g.clearRect(0,0,W,H);g.strokeStyle='#ccd';g.lineWidth=1;[0,50,100,150,200,250].forEach(y=>{const yy=H-P-y/250*(H-2*P);g.beginPath();g.moveTo(P,yy);g.lineTo(W-P,yy);g.stroke();g.fillStyle='#889';g.font='11px Inter';g.fillText(y,4,yy+4)});
 S.EV.forEach(e=>{if(e[0]>h[h.length-1].t)return;g.strokeStyle='#2f669055';g.beginPath();g.moveTo(X(e[0]),P);g.lineTo(X(e[0]),H-P);g.stroke()});
 [['hr','#1f9d6b',1],['map','#c2185b',1],['sp','#0288d1',1],['te','#555',3]].forEach(([k,col,m])=>{g.strokeStyle=col;g.lineWidth=2.5;g.beginPath();h.forEach((d,i)=>{const y=H-P-(d[k]*m)/250*(H-2*P);i?g.lineTo(X(d.t),y):g.moveTo(X(d.t),y)});g.stroke()})}

/* ================= AYUDANTE ================= */
const ASEP=[[176,96,'err','Pelo afuera del gorro: todo el pelo va cubierto, también el de la nuca y las patillas.'],[330,128,'err','El barbijo no tapa la nariz: tiene que cubrir nariz y boca, ajustado.'],[318,352,'err','Manos debajo de la cintura: fuera de la zona estéril. Siempre al frente, entre la cintura y los hombros.'],[648,238,'err','La pinza cuelga fuera del borde de la mesa: lo que pasa el borde ya no es estéril.'],[470,452,'err','Una gasa del piso vuelve a la mesa: lo que cae al piso se descarta (y se cuenta).'],[700,300,'err','Alguien sin bata estéril pasa entre el equipo y la mesa de instrumental: se pasa por detrás, a distancia.'],[505,318,'err','Campo mojado: la humedad deja pasar bacterias por capilaridad. Hay que cubrirlo con otro campo seco.'],[290,352,'err','Anillo puesto: joyas y reloj se sacan antes del lavado; rompen guantes y guardan bacterias.'],[178,262,'ok','Bien: el cirujano tiene las manos al frente, por encima de la cintura.'],[585,206,'ok','Bien: el resto del instrumental está ordenado dentro de la mesa.']];
const fig=(x,o={})=>{const gown=o.gown||'#2f7d78',skin=o.skin||'#efc6a7',sh='#245f5b';
 const mask=o.maskLow?`<path d="M${x-22} 128 q22 16 44 0 v12 q-22 12 -44 0z" fill="#dfeeee" stroke="#b9cfcf"/><path d="M${x-6} 124 q6 -20 12 0z" fill="#d79a7b" stroke="#b97d60" stroke-width="1.5"/><circle cx="${x-3}" cy="123" r="1.6" fill="#7a4a35"/><circle cx="${x+3}" cy="123" r="1.6" fill="#7a4a35"/>`:`<path d="M${x-24} 112 q24 -6 48 0 v20 q-24 14 -48 0z" fill="#dfeeee" stroke="#b9cfcf"/>`;
 const hair=o.hair?`<path d="M${x-30} 92 q-10 12 -4 30 M${x-26} 90 q-14 18 -6 34 M${x+28} 92 q10 14 4 28" stroke="#5a3b22" stroke-width="6" fill="none" stroke-linecap="round"/>`:'';
 const cap=`<path d="M${x-32} 96 q32 -50 64 0 q-32 -8 -64 0z" fill="${o.nonSterile?'#7d8c91':gown}"/><path d="M${x-32} 96 q32 -8 64 0" stroke="${sh}" stroke-width="3" fill="none"/>`;
 const body=o.nonSterile?`<path d="M${x-30} 150 h60 l8 150 h-76z" fill="#8a9aa0"/><path d="M${x-10} 300 l-10 96 M${x+10} 300 l12 96" stroke="#6b7b80" stroke-width="14" stroke-linecap="round"/>`
  :`<path d="M${x-40} 152 q40 -14 80 0 l14 236 h-108z" fill="${gown}"/><path d="M${x} 150 v236" stroke="${sh}" stroke-width="2" opacity=".5"/>`;
 return `<g>${body}<circle cx="${x}" cy="112" r="30" fill="${skin}"/>${hair}${cap}${o.nonSterile?'':mask}${o.arms||''}</g>`};
function ayScene(found){
 const glove='#f3e2b8';
 const surgArms=`<path d="M140 176 q-8 50 26 80" stroke="#2f7d78" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M216 176 q8 50 -26 80" stroke="#2f7d78" stroke-width="22" fill="none" stroke-linecap="round"/><ellipse cx="178" cy="262" rx="20" ry="14" fill="${glove}" stroke="#d6c08f"/>`;
 const asstArms=`<path d="M276 176 q-10 90 12 170" stroke="#2f7d78" stroke-width="22" fill="none" stroke-linecap="round"/><path d="M344 176 q10 90 -22 170" stroke="#2f7d78" stroke-width="22" fill="none" stroke-linecap="round"/><circle cx="290" cy="352" r="13" fill="${glove}" stroke="#d6c08f"/><circle cx="320" cy="352" r="13" fill="${glove}" stroke="#d6c08f"/><circle cx="290" cy="345" r="6" fill="none" stroke="#e0b100" stroke-width="4"/>`;
 return `<svg viewBox="0 0 760 480" class="aysvg" id="aysvg" role="img" aria-label="Quirófano con errores de asepsia para encontrar">
 <defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8f0ef"/><stop offset="1" stop-color="#d4e2e0"/></linearGradient><marker id="aar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#c0392b"/></marker><radialGradient id="lampg" cx="50%" cy="0%" r="80%"><stop offset="0" stop-color="#fffbe6" stop-opacity=".9"/><stop offset="1" stop-color="#fffbe6" stop-opacity="0"/></radialGradient></defs>
 <rect width="760" height="480" fill="url(#wall)"/><rect y="400" width="760" height="80" fill="#bfcfcd"/><path d="M0 400 H760" stroke="#a9bcb9" stroke-width="3"/>
 <ellipse cx="470" cy="40" rx="70" ry="18" fill="#cfd8db" stroke="#9aa7ab" stroke-width="3"/><path d="M470 0 v22" stroke="#9aa7ab" stroke-width="6"/><path d="M420 50 L370 330 H580 L520 50Z" fill="url(#lampg)" opacity=".5"/>
 <g><rect x="372" y="300" width="250" height="16" rx="4" fill="#0f5257"/><path d="M380 316 v84 M614 316 v84" stroke="#7d8c91" stroke-width="10"/><path d="M366 300 Q497 264 628 300 L618 330 Q497 300 376 330Z" fill="#1b6a65"/><ellipse cx="505" cy="306" rx="34" ry="11" fill="#0d4a46"/><path d="M490 302 q6 -4 14 0 M512 308 q5 -3 10 0" stroke="#5fa7a1" stroke-width="2" fill="none"/><ellipse cx="460" cy="290" rx="34" ry="9" fill="#f0b9a3"/></g>
 <g><rect x="520" y="196" width="140" height="12" rx="3" fill="#aab6bb"/><path d="M590 208 v192" stroke="#8d989c" stroke-width="8"/><path d="M570 400 h40" stroke="#8d989c" stroke-width="8"/>
  <g stroke="#5c6b70" stroke-width="3" fill="none"><path d="M534 194 l34 -3 M538 190 l32 -1 M584 193 l30 -2"/><circle cx="532" cy="190" r="3"/><circle cx="582" cy="190" r="3"/></g>
  <g stroke="#5c6b70" stroke-width="3.5" fill="none"><path d="M650 200 l8 6 l-4 36"/><circle cx="650" cy="246" r="6"/><circle cx="660" cy="244" r="6"/></g></g>
 ${fig(178,{hair:1,arms:surgArms})}${fig(310,{maskLow:1,arms:asstArms})}
 ${fig(700,{nonSterile:1,skin:'#d9a988',arms:'<path d="M676 170 l-26 50" stroke="#8a9aa0" stroke-width="14" stroke-linecap="round"/>'})}<path d="M736 330 h-70" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 5" marker-end="url(#aar)"/><text x="700" y="64" text-anchor="middle" class="tlbl">sin bata</text>
 <g transform="translate(470 452) rotate(-10)"><rect x="-18" y="-11" width="36" height="22" rx="2" fill="#f7f7f2" stroke="#ccc"/><path d="M-12 -2 q12 9 24 0" stroke="#b71c1c" stroke-width="3" opacity=".5" fill="none"/></g><path d="M470 436 q20 -70 60 -120" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 6" fill="none" marker-end="url(#aar)"/>
 ${found.map(i=>{const a=ASEP[i];return `<circle cx="${a[0]}" cy="${a[1]}" r="28" fill="none" stroke="${a[2]==='err'?'#e0413a':'#1f9d6b'}" stroke-width="4"/>`}).join('')}</svg>`}
const INSTR=[['hemo','Pinza hemostática','La entregás con la curva hacia arriba y los anillos en la palma del cirujano, con un golpe firme.'],['porta','Porta con sutura','Con la aguja apuntando hacia el cirujano y el hilo controlado para que no se arrastre.'],['metz','Metzenbaum','Las tijeras se pasan cerradas, con los anillos hacia la mano del cirujano.'],['bisturi','Bisturí','Nunca de mano en mano: se apoya en una bandeja neutral, con la hoja hacia abajo.'],['adson','Pinza Adson','Las puntas hacia abajo, el cuerpo en la mano del cirujano como un lápiz.'],['snook','Gancho de Snook','Por el mango, con el gancho apuntando hacia abajo.'],['gasas','Gasa','Desplegada y contada; avisás «gasa» para que todos sepan.']];
function ayudante(){ay=ay||{sub:'asep',found:[],cnt:null,rx:null};
 const subs=B.tabs('aytabs',[['asep','Asepsia'],['gasas','Conteo de gasas'],['pase','Pasar el instrumento']],ay.sub);
 if(ay.sub==='asep'){const errs=ASEP.filter(a=>a[2]==='err').length,f=ay.found.filter(i=>ASEP[i][2]==='err').length;
  return subs+`<div class="two" style="margin-top:12px"><section class="panel">${ayScene(ay.found)}</section><section class="panel"><h2>Encontrá los ${errs} errores</h2><p>Tocá en la escena todo lo que rompe la asepsia. Ojo: también hay cosas bien hechas.</p><p><b>${f} de ${errs}</b> encontrados</p><div id="aymsg">${ay.last?`<div class="qmsg ${ay.last[0]}">${esc(ay.last[1])}</div>`:''}</div><div class="acts"><button class="btn ghost" id="ayshow">Mostrar los que faltan</button><button class="btn ghost" id="ayreset">Empezar de nuevo</button></div></section></div>`}
 if(ay.sub==='gasas'){const c=ay.cnt||(ay.cnt=gauzeSeq());return subs+`<div class="two" style="margin-top:12px"><section class="panel"><h2>Llevá la cuenta</h2><p>Vas a ver lo que pasa durante la cirugía, de a un paso. Contá de memoria y al final respondé.</p><div class="gcard">${c.i<c.seq.length?esc(c.seq[c.i][0]):'¿Cuántas gasas tiene que haber en total entre la mesa, el balde y el piso?'}</div>
  ${c.i<c.seq.length?`<div class="acts"><button class="btn" id="gnext">Siguiente</button></div>`:c.ans==null?`<div class="seg">${Array.from({length:7},(_,k)=>c.total-3+k).map(n=>`<button class="chip" data-gn="${n}">${n}</button>`).join('')}</div>`:`<div class="qmsg ${c.ans===c.total?'ok':'bad'}">${c.ans===c.total?'Exacto.':'No.'} Deben ser ${c.total}: todas las que se abrieron. Si al contar aparecen menos, no se cierra hasta encontrar la que falta.</div><div class="acts"><button class="btn" id="gagain">Otra cirugía</button></div>`}</section>
  <section class="panel"><h2>Reglas del conteo</h2><ul class="bul"><li>Se cuenta en voz alta, entre dos personas, antes de empezar, antes de cerrar la cavidad y al terminar.</li><li>Cada paquete que se abre se suma al total.</li><li>Las que caen al piso no se tiran: se separan y se cuentan igual.</li><li>Si el conteo no cierra, se busca en el abdomen antes de cerrar.</li></ul></section></div>`}
 const r=ay.rx;return subs+`<div class="two" style="margin-top:12px"><section class="panel"><h2>El cirujano pide…</h2>${!r?`<p>Diez pedidos. Tocá el instrumento correcto lo más rápido que puedas.</p><div class="acts"><button class="btn" id="rxgo">Empezar</button></div>`:r.i<r.list.length?`<div class="gcard big">«¡${esc(INSTR.find(x=>x[0]===r.list[r.i])[1])}!»</div><div class="rxtray">${B.shuffle(INSTR).map(([[k,n]])=>`<button class="qtool rx" data-rx="${k}"><span>${esc(n)}</span></button>`).join('')}</div><div id="rxmsg"></div>`:`<h3>${r.ok} de ${r.list.length} · ${B.num(r.times.reduce((a,b)=>a+b,0)/Math.max(1,r.times.length)/1000,2)} s de promedio</h3><div class="acts"><button class="btn" id="rxgo">Otra vez</button></div>`}</section>
 <section class="panel"><h2>Cómo se pasa</h2><ul class="bul">${INSTR.map(([k,n,w])=>`<li><b>${esc(n)}</b>: ${esc(w)}</li>`).join('')}</ul></section></div>`}
function gauzeSeq(){let t=0;const seq=[];const add=(n,m)=>{t+=n;seq.push([m])};add(10,'Se abre un paquete de 10 gasas.');
 const steps=[()=>seq.push(['La cirujana usa 2 y van al balde.']),()=>add(5,'Se abre otro paquete de 5.'),()=>seq.push(['Una gasa se cae al piso.']),()=>seq.push(['El ayudante seca con 1 y la deja en la mesa.']),()=>add(10,'Se abre un paquete de 10.'),()=>seq.push(['Se usan 3 más; van al balde.']),()=>add(5,'Se abre un paquete de 5.')];
 B.shuffle(steps).slice(0,5).forEach(([f])=>f());return {seq,i:0,total:t,ans:null}}

/* ================= PANTALLA ================= */
function render(){if(B.current()!=='roles')return;const m=B.$('#app');
 m.innerHTML=`<h1 class="pagehead">Anestesia y ayudante</h1><p class="sub">En tus primeras cirugías quizá te toque uno de estos dos puestos.</p>${B.tabs('rtabs',[['anest','Anestesista'],['ayud','Ayudante']],tab)}<div style="margin-top:14px">${tab==='anest'?anest():ayudante()}</div>`;
 if(tab==='anest'){if(S.fin)chart();else{nums();waves();loop()}}}
document.addEventListener('click',e=>{if(B.current()!=='roles')return;const t=e.target.closest('button');if(!t)return;
 if(t.dataset.tab&&t.closest('#rtabs')){tab=t.dataset.tab;if(S)S.run=false;render();return}
 if(t.dataset.tab&&t.closest('#aytabs')){ay.sub=t.dataset.tab;ay.rx=null;render();return}
 if(t.id==='aplay'){S.run=true;render();return}if(t.id==='apause'){S.run=false;render();return}
 if(t.id==='areset'){S=newSim();render();return}
 if(t.dataset.sp){S.speed=+t.dataset.sp;B.$$('[data-sp]').forEach(b=>b.setAttribute('aria-pressed',b===t));return}
 if(t.dataset.fl){S.fl=+t.dataset.fl;B.$$('[data-fl]').forEach(b=>b.setAttribute('aria-pressed',b===t));return}
 if(t.dataset.ac){act(t.dataset.ac);return}
 if(t.id==='ayshow'){ay.found=ASEP.map((a,i)=>i).filter(i=>ASEP[i][2]==='err'||ay.found.includes(i));ay.last=null;render();return}
 if(t.id==='ayreset'){ay.found=[];ay.last=null;render();return}
 if(t.id==='gnext'){ay.cnt.i++;render();return}if(t.dataset.gn){ay.cnt.ans=+t.dataset.gn;if(ay.cnt.ans===ay.cnt.total)B.prog('roles',Math.min(1,B.prog('roles')+.1));render();return}if(t.id==='gagain'){ay.cnt=null;render();return}
 if(t.id==='rxgo'){ay.rx={list:Array.from({length:10},()=>B.pick(INSTR)[0]),i:0,ok:0,times:[],t0:performance.now()};render();return}
 if(t.dataset.rx){const r=ay.rx,want=r.list[r.i],ok=t.dataset.rx===want,dt=performance.now()-r.t0;if(ok){r.ok++;r.times.push(dt)}
  B.$('#rxmsg').innerHTML=`<div class="qmsg ${ok?'ok':'bad'}">${ok?`Bien (${B.num(dt/1000,2)} s).`:'No es ese.'} ${esc(INSTR.find(x=>x[0]===want)[2])}</div>`;B.$$('[data-rx]').forEach(b=>b.disabled=true);
  setTimeout(()=>{if(ay.rx!==r)return;r.i++;r.t0=performance.now();if(r.i>=r.list.length)B.prog('roles',Math.min(1,B.prog('roles')+(r.ok>=8?.15:.05)));render()},ok?700:1800);return}
});
document.addEventListener('input',e=>{if(B.current()!=='roles'||!S)return;if(e.target.id==='aesc'){S=newSim(e.target.value);render();return}if(e.target.id==='riso'){S.iso=+e.target.value;B.$('#viso').textContent=S.iso.toFixed(2)+' %'}if(e.target.id==='ro2'){S.o2=+e.target.value;B.$('#vo2').textContent=S.o2+' L/min'}});
document.addEventListener('pointerdown',e=>{if(B.current()!=='roles'||tab!=='ayud'||ay?.sub!=='asep')return;const sv=e.target.closest('#aysvg');if(!sv)return;
 const p=sv.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(sv.getScreenCTM().inverse());
 const i=ASEP.map((a,k)=>[k,Math.hypot(a[0]-q.x,a[1]-q.y)]).filter(x=>x[1]<34).sort((a,b)=>a[1]-b[1])[0]?.[0];
 if(i==null){ay.last=['mid','Ahí no hay nada raro. Seguí buscando.']}else{if(!ay.found.includes(i))ay.found.push(i);ay.last=[ASEP[i][2]==='err'?'bad':'ok',ASEP[i][3]]}
 const done=ASEP.filter((a,k)=>a[2]==='err'&&ay.found.includes(k)).length===ASEP.filter(a=>a[2]==='err').length;if(done){B.prog('roles',Math.min(1,B.prog('roles')+.15));ay.last=['ok','Encontraste todos los errores. '+ASEP[i??0][3]]}
 render()});
// para las pruebas: corre la situación actual con acciones por segundo, sin esperar en tiempo real
B.simPrueba=(acc,hasta)=>{const s=S,sig={hr:0,sp:0,co:0,map:0,t:0};let puedeExt=false;for(let i=0;i<hasta*4;i++){const k=i/4;if(acc[k])[].concat(acc[k]).forEach(a=>{const m=a.match(/^iso(\d)$/);m?s.iso=+m[1]:act(a)});step(.25);Object.keys(sig).forEach(x=>{if(LIM[x](s.v[x]))sig[x]+=.25});if(s.ext==='ready'&&s.v.de<.65&&s.v.sp>=95&&s.v.rr>=8)puedeExt=true}
 const r={sig,fuera:Object.values(sig).reduce((a,b)=>a+b,0),ok:s.ok,pen:s.pen||0,puedeExt,v:{...s.v}};end();r.total=S.total;return r};
B.routes.roles={title:'Anestesia y ayudante',render(){const x=B.takeTab()||'',e=x.match(/^esc-(\w+)$/)?.[1];if(B.ESC[e]){tab='anest';S=newSim(e)}else if(/^(asep|gasas|pase)$/.test(x)){tab='ayud';ay={...(ay||{found:[],cnt:null}),sub:x,rx:null}}else tab=x||tab;render()},leave(){clearInterval(iv);cancelAnimationFrame(raf);if(S)S.run=false}};
})();
