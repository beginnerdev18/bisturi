/* Pacientes de los casos clínicos: Luna (completo) + cuatro casos especiales */
(()=>{
const B=window.B;
Object.assign(B.REFS,{
 MILLER:{t:'Miller K.P. et al. (2016). Pedicle ties provide a rapid and safe method for feline ovariohysterectomy. J Feline Med Surg 18(2):160-164.',u:'https://doi.org/10.1177/1098612X15576589'},
 OPT:{t:'ASPCApro. La autoligadura del pedículo ovárico es segura en la esterilización felina.',u:'https://www.aspcapro.org/resource/opt'},
 RECOVER:{t:'RECOVER Initiative. Guías de reanimación cardiopulmonar en perros y gatos.',u:'https://recoverinitiative.org/'},
 AAHAW:{t:'AAHA (2014). Guías de manejo del peso en perros y gatos.',u:'https://www.aaha.org/resources/2014-aaha-weight-management-guidelines-for-dogs-and-cats/'},
 AAHAD:{t:'AAHA (2018). Guías de manejo de la diabetes en perros y gatos (hiperglucemia por estrés).',u:'https://www.aaha.org/resources/2018-aaha-diabetes-management-guidelines-for-dogs-and-cats/'},
 AVMAE:{t:'AVMA (2020). Guías para la eutanasia de animales.',u:'https://www.avma.org/resources-tools/avma-policies/avma-guidelines-euthanasia-animals'}
});
const N=B.num;
const dl=rows=>rows.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
const labs=P=>`Hto ${P.hto} % · PT ${N(P.pt,1)} · Glu ${P.glu} · BUN ${P.bun}`;
const baseLabs=()=>({hto:B.rnd(31,42,0),pt:B.rnd(6.2,7.6,1),glu:B.rnd(78,120,0),bun:B.rnd(16,30,0)});
const kv=P=>`<div class="kv">${P.map(([b,s])=>`<div><b>${b}</b><span>${s}</span></div>`).join('')}</div>`;
const calc=(id,f,wFn,q,ctx,exp,extra={})=>Object.assign({id,f,t:'calc',q,ctx,rows:s=>B.doseRows(wFn(s.P),['dex','ket','but']),exp,ref:['VASG'],crit:1,critWhy:'Un volumen mal calculado en una gata es una sobredosis o una anestesia insuficiente.'},extra);

/* ---------------- Luna ---------------- */
Object.assign(B.CASES.luna,{name:'Luna',title:'la cirugía completa',line:'7 meses · 3,2 kg · sana',tag:'Caso completo',
 video:'media/luna.mp4',poster:'media/luna.jpg',
 blurb:'Gata joven y sana, ASA I. Es el caso base: recorrés las 8 fases, de la consulta al alta, con complicaciones que aparecen si te equivocás.',
 learn:['Examen preanestésico, ASA, ayuno y análisis','Cálculo de dosis con el protocolo de tu facultad','Intubación, monitoreo e hipotermia','Asepsia, bandeja e incisión','Técnica de tres pinzas y revisión del pedículo','Cierre por capas, recuperación, dolor y alta'],
 gen:()=>({w:3.2}),
 ficha:P=>dl([['Peso','3,2 kg'],['Edad','7 meses'],['Labs','Hto 35 % · PT 6,8 · Glu 95 · BUN 22']])});

/* ---------------- Canela: en celo ---------------- */
const canela={id:'canela',name:'Canela',title:'en celo',line:'1 año · en celo',tag:'Celo',
 video:'media/canela.mp4',poster:'media/canela.jpg',
 blurb:'Carey de un año. Hace tres días maúlla fuerte, se revuelca y adopta esta postura. Sale al patio. Hay que decidir si operar hoy y qué cambia en la cirugía.',
 learn:['Reconocer el celo y descartar preñez','Decidir y explicar el riesgo a la responsable','Qué cambia en el útero y los vasos','Ligar el ligamento ancho y manejar el sangrado','La autoligadura del pedículo (solo como referencia)','Síndrome de ovario remanente'],
 gen:()=>Object.assign({w:B.rnd(3.2,3.9,1)},baseLabs()),
 ficha:P=>dl([['Peso',N(P.w,1)+' kg'],['Edad','1 año'],['CC','5/9'],['Labs',labs(P)]]),
 V0:{hr:196,sp:null,co:null,t:38.7,al:[]},
 S:[
 {id:'c-ficha',f:0,t:'info',q:'Tu paciente: Canela',ctx:'Leé la historia. El peso de hoy lo vas a usar en los cálculos.',
  html:s=>kv([['Felina, carey','Doméstica pelo corto'],['1 año','Edad'],[N(s.P.w,1)+' kg','Peso de hoy'],['5/9','Condición corporal']])+`<p>Desde hace tres días <b>maúlla mucho, se frota contra todo, se revuelca</b> y levanta la cadera con la cola de lado cuando la acarician. <b>Sale al patio</b> y hay gatos machos en el barrio. Come un poco menos.</p>`},
 {id:'c-signos',f:0,t:'multi',q:'¿Cuáles de estos signos son típicos del celo en la gata?',
  opts:[{x:'Lordosis: baja el tren delantero, levanta la cadera y desvía la cola',ok:1},{x:'Vocalización intensa',ok:1},{x:'Se frota y se revuelca',ok:1},{x:'Sangrado vaginal abundante',ok:0,why:'En la gata el celo casi no produce secreción visible. Un sangrado obliga a buscar otra causa.'},{x:'Fiebre de 40 °C',ok:0,why:'El celo no da fiebre: hay que buscar una infección.'}],
  exp:'El celo felino es sobre todo de conducta. La gata es de ovulación inducida: ovula con la cópula, así que una gata que sale al patio en celo puede estar preñada.',ref:['FOSSUM']},
 {id:'c-prenez',f:0,t:'mc',q:'Canela sale al patio. ¿Qué hacés antes de la cirugía?',
  opts:[{x:'Preguntar por contacto con machos, palpar el abdomen y avisar que, si hay una preñez temprana, se va a encontrar en la cirugía',ok:1},{x:'Nada, en celo no puede estar preñada',ok:0,why:'Puede haber copulado al principio del celo: la ovulación es inducida.'},{x:'Esperar dos meses a ver si pare',ok:0,why:'No resuelve nada y la expone a una camada no deseada.'}],
  exp:'Una preñez temprana no se palpa bien. Por eso se habla antes con la responsable y queda escrito en el consentimiento.',ref:['ASV']},
 {id:'c-decide',f:0,t:'mc',q:'¿Operás hoy, en celo?',
  opts:[{x:'Sí, con precauciones: explicar el mayor riesgo de sangrado, manejar los tejidos con más cuidado y ligar los vasos grandes',ok:1,why:'Los programas de esterilización operan gatas en celo con buenos resultados. Algunos clínicos prefieren esperar, pero no es una contraindicación absoluta.'},{x:'No, nunca se opera en celo',ok:0,why:'No es una contraindicación absoluta. Esperar también tiene riesgos: preñez, más celos.'},{x:'Sí, exactamente igual que una gata sin celo',ok:0,why:'Los vasos están más grandes y los tejidos más friables: la técnica cambia.'}],
  exp:'La decisión depende de la clínica y de la responsable, pero tenés que saber qué cambia si operás en celo.',ref:['ASV','FOSSUM']},
 calc('c-dosis',1,P=>P.w,s=>`Calculá la premedicación para Canela (${N(s.P.w,1)} kg)`,'Usá el peso de hoy. Fórmula: dosis × peso ÷ concentración.','Canela no es obesa: se dosifica con su peso real.'),
 {id:'c-cambia',f:4,t:'multi',q:'¿Qué cambia en la cirugía de una gata en celo?',
  opts:[{x:'Útero y vasos más grandes y congestionados',ok:1},{x:'Tejidos más friables: tracción suave',ok:1},{x:'Conviene ligar los vasos del ligamento ancho antes de romperlo',ok:1},{x:'Puede hacer falta una incisión un poco más larga',ok:1},{x:'Romper el ligamento suspensorio de un tirón fuerte y rápido',ok:0,crit:1,why:'Con tejidos friables, un tirón brusco desgarra los vasos ováricos.'},{x:'Ligar con sutura no absorbible gruesa',ok:0,why:'Se usa absorbible sintética; la no absorbible puede formar granulomas o fístulas.'}],
  exp:'En celo el estrógeno aumenta la irrigación del útero. Todo sangra más: ligá antes de cortar o romper, y trabajá despacio.',ref:['FOSSUM','ASV']},
 {id:'c-hot',f:4,t:'hot',q:'Tocá los vasos que conviene ligar antes de romper el ligamento ancho',
  svg:()=>B.tract([['a',262,232],['b',210,114],['c',210,335],['d',108,158]].map(([z,x,y])=>`<ellipse data-z="${z}" cx="${x}" cy="${y}" rx="24" ry="17"/><text x="${x-5}" y="${y+5}" class="zl">${z.toUpperCase()}</text>`).join(''),
   '<g stroke="#d33" stroke-width="2.4" fill="none"><path d="M240 290 C270 262 286 230 292 196"/><path d="M180 290 C150 262 134 230 128 196"/></g>'),
  ok:'a',why:{a:'Correcto: las ramas de la arteria y vena uterinas que corren por el ligamento ancho se agrandan en el celo. Se ligan antes de romper el ligamento.',b:'Ese es el origen de los vasos ováricos, junto a la aorta y la cava: no se trabaja ahí.',c:'Es el cérvix. El cuerpo uterino se liga por delante (craneal) del cérvix, no sobre él.',d:'Es el ovario: los vasos ováricos se ligan en el pedículo, con la técnica de tres pinzas.'},
  exp:'Los vasos uterinos corren a cada lado del cuerpo y de los cuernos, dentro del ligamento ancho. En celo o preñez son mucho más grandes.',ref:['FOSSUM'],comp:'ancho'},
 {id:'c-ptie',f:4,t:'info',q:'Para cuando ya domines la técnica: la autoligadura del pedículo',
  html:()=>`<p>Los cirujanos de alto volumen usan a veces la <b>autoligadura del pedículo</b> (<i>pedicle tie</i>): se hace un nudo con el propio pedículo ovárico, sin sutura.</p><p>En un estudio de <b>2 136 gatas</b> operadas así hubo sangrado del pedículo en 6 casos (0,28 %), y la cirugía fue unos 2 minutos más corta. Se usa también en celo.</p><p><b>No es para tu primera cirugía.</b> Primero dominá la técnica de tres pinzas con ligadura: es la que vas a necesitar si algo sale mal.</p>`,ref:['MILLER','OPT']},
 {id:'c-postcelo',f:7,t:'mc',q:'La responsable pregunta si Canela va a seguir en celo después de la cirugía',
  opts:[{x:'Los signos bajan en pocos días al quitar los ovarios; si vuelve a tener celo semanas o meses después, hay que revisarla',ok:1},{x:'Va a seguir en celo toda la vida',ok:0,why:'Sin ovarios no hay ciclo.'},{x:'Es normal que tenga celos cada tanto aunque esté operada',ok:0,crit:1,why:'Un celo después de la esterilización indica tejido ovárico que quedó: es una complicación quirúrgica.'}],
  exp:'Sin ovarios desaparecen las hormonas del celo. Un poco de conducta residual unos días puede pasar.',ref:['FOSSUM']},
 {id:'c-remanente',f:7,t:'mc',q:'Cuatro meses después, Canela vuelve a tener celo. ¿Qué sospechás?',
  opts:[{x:'Síndrome de ovario remanente: quedó tejido ovárico (una pinza sobre el ovario o un ovario sin revisar completo)',ok:1},{x:'Que volvió a crecer el útero',ok:0,why:'El útero no produce las hormonas del celo; los ovarios sí.'},{x:'Que es un celo normal de gata esterilizada',ok:0,why:'Una gata esterilizada no cicla.'}],
  exp:'Por eso, al terminar, se revisa la pieza en la mesa: dos ovarios completos, dos cuernos y el cuerpo. Y ninguna pinza se coloca sobre el tejido ovárico.',ref:['FOSSUM','USASK']}
 ],
 C:{ancho:{id:'cc-ancho',f:4,t:'mc',comp:1,q:'Complicación: el ligamento ancho se desgarró y sangra',vit:{hr:214,sp:97,co:34,t:37.4,al:['hr']},ctx:'Al romperlo sin ligar, un vaso uterino agrandado empezó a sangrar.',
  opts:[{x:'Comprimir con una gasa, ver el vaso, pinzarlo y ligarlo',ok:1},{x:'Seguir con el cuerpo uterino y que pare solo',ok:0,why:'En celo un vaso uterino puede sangrar mucho.'},{x:'Pinzar todo el ligamento a ciegas, junto a la pared',ok:0,why:'Podés atrapar el uréter.'}],
  exp:'Primero se controla con presión, después se identifica el vaso y se liga. Nunca se pinza a ciegas.',ref:['FOSSUM']}}
};

/* ---------------- Mora: obesa ---------------- */
const mora={id:'mora',name:'Mora',title:'obesidad',line:'4 años · condición 8/9',tag:'Obesidad',techs:['L'],noF:'Con tanta grasa en el flanco, exteriorizar el útero es muy difícil: se prefiere línea media.',
 video:'media/mora.mp4',poster:'media/mora.jpg',
 blurb:'Gata de cuatro años con obesidad marcada. Cambia el cálculo de dosis, la ventilación y la cirugía.',
 learn:['Clasificar el riesgo (ASA II)','Interpretar una glucosa alta en una gata estresada','Dosificar con el peso ideal','Ventilación en decúbito dorsal','Grasa en el pedículo y ligadura transfixiante','Plan de pérdida de peso sin lipidosis'],
 gen:()=>{const w=B.rnd(6.2,6.9,1);return Object.assign({w,ideal:+(w*0.68).toFixed(1)},baseLabs(),{glu:B.rnd(150,190,0)})},
 ficha:P=>dl([['Peso real',N(P.w,1)+' kg'],['Peso ideal',N(P.ideal,1)+' kg (estimado)'],['Edad','4 años'],['CC','8/9'],['Labs',labs(P)]]),
 V0:{hr:178,sp:null,co:null,t:38.5,al:[]},
 S:[
 {id:'m-ficha',f:0,t:'info',q:'Tu paciente: Mora',ctx:'Mirá su condición corporal: cambia casi todo.',
  html:s=>kv([['Felina, blanco y negro','Doméstica pelo corto'],['4 años','Edad'],[N(s.P.w,1)+' kg','Peso real'],['8/9','Condición corporal'],[N(s.P.ideal,1)+' kg','Peso ideal estimado']])+`<p>Vive adentro, come a libre demanda. No bebe ni orina más de lo normal y no ha adelgazado. En la consulta estuvo muy nerviosa.</p>`},
 {id:'m-asa',f:0,t:'mc',q:'Examen normal salvo la obesidad. ¿Qué clase ASA le asignás?',
  opts:[{x:'ASA II',ok:1,why:'La obesidad es una enfermedad sistémica leve.'},{x:'ASA I',ok:0,why:'ASA I es paciente sana; la obesidad cuenta.'},{x:'ASA IV',ok:0,why:'ASA IV es una enfermedad que amenaza la vida.'}],
  exp:'La obesidad aumenta el riesgo: hipoventilación, intubación más difícil, cirugía más larga y recuperación más lenta.',ref:['AAFP']},
 {id:'m-glu',f:0,t:'mc',q:s=>`La glucosa salió en ${s.P.glu} mg/dL. No bebe ni orina de más y no adelgazó. ¿Qué interpretás?`,
  opts:[{x:'Probable hiperglucemia por estrés, muy común en gatos: repetir más tranquila o medir fructosamina si hay dudas',ok:1},{x:'Diabetes confirmada: cancelar y empezar insulina',ok:0,why:'Una sola glucosa alta en una gata estresada no confirma diabetes.'},{x:'Ponerle insulina antes de la cirugía',ok:0,crit:1,why:'Insulina en ayuno sin diagnóstico: riesgo de hipoglucemia grave en anestesia.'}],
  exp:'En gatos el estrés puede subir la glucosa a 200 mg/dL o más. La fructosamina refleja las últimas 1–2 semanas y ayuda a diferenciar.',ref:['AAHAD']},
 calc('m-dosis',1,P=>P.ideal,s=>`Calculá la premedicación de Mora con su peso ideal (${N(s.P.ideal,1)} kg)`,s=>`Peso real ${N(s.P.w,1)} kg. En obesidad, los anestésicos se calculan con el peso ideal (magro).`,s=>`Con el peso real (${N(s.P.w,1)} kg) le darías casi un 50 % más de cada fármaco.`,{critWhy:'Dosificar con el peso real en una obesa es una sobredosis.'}),
 {id:'m-porque',f:1,t:'mc',q:'¿Por qué se usa el peso ideal en una gata obesa?',
  opts:[{x:'La grasa recibe poca sangre y no necesita fármaco: con el peso real se sobredosifica',ok:1},{x:'Porque la grasa destruye los fármacos',ok:0},{x:'Para ahorrar fármaco',ok:0,why:'Es por seguridad, no por costo.'}],
  exp:'Las dosis se calculan para los órganos que reciben sangre. Después se ajusta según el efecto.',ref:['AAFP']},
 {id:'m-tec',f:2,t:'mc',q:'¿Qué abordaje elegís para Mora?',
  opts:[{x:'Línea media, con una incisión algo más larga hacia craneal si hace falta',ok:1},{x:'Flanco, porque es más rápido',ok:0,crit:1,why:'La grasa del flanco hace muy difícil encontrar y sacar el útero, y si sangra un pedículo no lo vas a ver.'}],
  exp:'La línea media da más exposición. En obesas la grasa del ligamento falciforme puede tapar la línea alba: se aparta o se retira con cuidado.',ref:['FOSSUM','FLANK']},
 {id:'m-vent',f:1,t:'mc',q:'Boca arriba y anestesiada, Mora tiene EtCO₂ 58 mmHg y SpO₂ 93 %. ¿Qué hacés?',vit:{hr:150,sp:93,co:58,t:37.6,al:['co','sp']},
  opts:[{x:'Ventilar con presión positiva (con la bolsa o un ventilador) y revisar si el plano está demasiado profundo',ok:1},{x:'Subir el isoflurano',ok:0,why:'Más anestésico deprime más la respiración.'},{x:'Es normal en obesas, no hace nada',ok:0,crit:1,why:'Hipoventilación e hipoxemia: si no se corrige, empeora.'}],
  exp:'La grasa del abdomen empuja el diafragma y la paciente boca arriba respira menos. En obesas conviene tener lista la ventilación asistida.',ref:['AAFP','AAHA']},
 {id:'m-grasa',f:4,t:'mc',q:'El pedículo ovárico está envuelto en grasa. ¿Cómo lo ligás?',
  opts:[{x:'Ligadura transfixiante (la aguja atraviesa el pedículo) o doble ligadura, bien ajustada en el surco de la pinza',ok:1},{x:'Una lazada floja para no cortar la grasa',ok:0,crit:1,why:'Con grasa, una ligadura floja se desliza y el pedículo sangra dentro del abdomen.'},{x:'Cauterizar la grasa y no ligar',ok:0,crit:1,why:'La cauterización sola no es segura para un pedículo ovárico.'}],
  exp:'La grasa hace que la ligadura se deslice. Antes de soltar, siempre revisás el pedículo con la pinza de disección.',ref:['FOSSUM','USASK']},
 {id:'m-capas',f:5,t:'mc',q:'Al cerrar, ¿qué capa no podés dejar de tomar bien?',
  opts:[{x:'La fascia externa del recto en la línea alba: es la capa de fuerza',ok:1},{x:'Solo la grasa subcutánea',ok:0,crit:1,why:'La grasa no sostiene: riesgo de hernia o evisceración.'},{x:'Solo la piel',ok:0,crit:1,why:'La piel no aguanta la presión del abdomen.'}],
  exp:'En obesas la grasa puede tapar los bordes de la línea alba: secá y mirá bien antes de cada punto.',ref:['FOSSUM']},
 {id:'m-alta',f:7,t:'mc',q:'Al alta, ¿qué le recomendás sobre el peso?',
  opts:[{x:'Después de esterilizar gasta menos energía: dieta medida y bajar despacio, de 0,5 a 2 % del peso por semana',ok:1},{x:'Varios días sin comida para que adelgace rápido',ok:0,crit:1,why:'Un gato obeso sin comer puede desarrollar lipidosis hepática, que puede ser mortal.'},{x:'Comida a libre demanda, ya bajará sola',ok:0,why:'Va a seguir subiendo.'}],
  exp:'La pérdida de peso en gatos tiene que ser lenta y controlada para no causar lipidosis hepática.',ref:['AAHAW']}
 ]};

/* ---------------- Nube: preñada ---------------- */
const nube={id:'nube',name:'Nube',title:'preñada',line:'2 años · preñez de 5 semanas',tag:'Preñez',techs:['L'],noF:'En la preñez el útero es grande y frágil: el flanco no da exposición. Siempre línea media.',
 video:'media/nube.mp4',poster:'media/nube.jpg',
 blurb:'Gata blanca de dos años, preñada de unas cinco semanas. El refugio decidió esterilizarla. Es una cirugía de más riesgo: más sangrado, útero pesado y una anestesia distinta.',
 learn:['Consentimiento informado específico','Preoxigenar: la preñada desatura antes','Por qué solo línea media','Manejo del útero grávido y de sus vasos','Hipotensión al exteriorizar','Cuidados posteriores'],
 gen:()=>Object.assign({w:B.rnd(3.8,4.4,1)},baseLabs(),{hto:B.rnd(28,33,0)}),
 ficha:P=>dl([['Peso',N(P.w,1)+' kg'],['Edad','2 años'],['Preñez','~5 semanas, 4–5 fetos'],['Labs',labs(P)]]),
 V0:{hr:200,sp:null,co:null,t:38.8,al:[]},
 S:[
 {id:'n-ficha',f:0,t:'info',q:'Tu paciente: Nube',ctx:'La ecografía confirmó la preñez.',
  html:s=>kv([['Felina, blanca','Doméstica pelo corto'],['2 años','Edad'],[N(s.P.w,1)+' kg','Peso de hoy'],['~5 semanas','Gestación (dura ~63–65 días)'],['4–5','Fetos en la ecografía'],[s.P.hto+' %','Hematocrito']])+`<p>El hematocrito un poco bajo es esperable en la preñez (más volumen de plasma).</p>`},
 {id:'n-consent',f:0,t:'mc',q:'¿Qué tiene que quedar claro con la responsable antes de operar?',
  opts:[{x:'Consentimiento informado específico: la cirugía termina la preñez, sangra más y dura más',ok:1},{x:'Nada distinto a una esterilización común',ok:0,why:'El riesgo es mayor y el procedimiento tiene una implicación ética que debe constar.'},{x:'Que los gatitos se pueden salvar',ok:0,why:'A las cinco semanas los fetos no son viables.'}],
  exp:'La decisión es de la responsable o del refugio, informada y por escrito.',ref:['ASV']},
 {id:'n-preox',f:1,t:'mc',q:'¿Qué cambia en la inducción de Nube?',
  opts:[{x:'Preoxigenar unos minutos (flujo de oxígeno cerca de la nariz, sin forcejear) e intubar rápido: en la preñez desatura antes',ok:1},{x:'Inducir con máscara de isoflurano',ok:0,why:'Las guías felinas la desaconsejan, y en la preñez aumenta el riesgo de aspiración y desaturación.'},{x:'Nada cambia',ok:0}],
  exp:'El útero empuja el diafragma: menos reserva de oxígeno y más consumo. Además el estómago se vacía más lento.',ref:['AAFP']},
 calc('n-dosis',1,P=>P.w,s=>`Calculá la premedicación para Nube (${N(s.P.w,1)} kg)`,'Usá el peso de hoy. Recordá que en la preñez se necesita menos isoflurano para mantener el plano.','En la preñez baja el requerimiento de anestésico inhalado: ajustá el vaporizador al efecto.'),
 {id:'n-tec',f:2,t:'mc',q:'¿Qué abordaje usás?',
  opts:[{x:'Línea media, con una incisión más larga',ok:1},{x:'Flanco',ok:0,crit:1,why:'Por el flanco no se puede sacar un útero grávido de forma segura ni controlar sus vasos.'}],
  exp:'La preñez es una de las indicaciones claras de la línea media.',ref:['FOSSUM','FLANK']},
 {id:'n-utero',f:4,t:'multi',q:'¿Cómo manejás el útero grávido?',
  opts:[{x:'Exteriorizarlo con las manos, sosteniéndolo con gasas húmedas, sin tirar de un cuerno',ok:1},{x:'Ligar por separado los vasos agrandados del ligamento ancho',ok:1},{x:'Ligar las arterias uterinas a cada lado antes del cuerpo, o hacer una ligadura transfixiante',ok:1},{x:'Sacar el útero cerrado, sin abrirlo',ok:1},{x:'Tirar fuerte del cuerno con el gancho de Snook',ok:0,crit:1,why:'El útero grávido es pesado y frágil: se desgarra.'},{x:'Abrir el útero primero para sacar los fetos',ok:0,why:'Contamina la cavidad y sangra más.'}],
  exp:'Los vasos uterinos y ováricos están muy agrandados. Se ligan con cuidado y el útero sale entero.',ref:['FOSSUM']},
 {id:'n-hipo',f:4,t:'mc',q:'Al exteriorizar el útero, la PAS cae a 75 mmHg y la FC sube.',vit:{hr:210,sp:97,co:36,t:37.6,al:['hr']},
  opts:[{x:'Bajar el isoflurano, dar un bolo pequeño de cristaloide (5–10 mL/kg en 15 min), manipular con suavidad y reevaluar',ok:1},{x:'Subir el isoflurano por si es dolor',ok:0,why:'Más isoflurano baja más la presión.'},{x:'Esperar a terminar la cirugía',ok:0,crit:1,why:'Una hipotensión sostenida daña riñones y cerebro.'}],
  exp:'Al manipular el útero hay pérdida de sangre y cambios de presión. En gatos los bolos de fluido son pequeños y se reevalúan.',ref:['FLUID','AAHA']},
 {id:'n-fetos',f:4,t:'info',q:'El manejo humanitario',
  html:()=>`<p>El útero se retira entero y cerrado. Tu institución debe tener un protocolo humanitario escrito para el manejo de los fetos, basado en las guías de eutanasia de la AVMA. Conocelo antes de entrar a una cirugía así.</p>`,ref:['AVMAE']},
 {id:'n-post',f:7,t:'mc',q:'Dos días después, Nube tiene las mamas grandes con un poco de leche. ¿Qué le decís a la responsable?',
  opts:[{x:'Puede pasar por el cambio hormonal; no estimular las mamas y volver si se ponen calientes, duras, rojas o con dolor',ok:1},{x:'Es una complicación grave, hay que operar de nuevo',ok:0},{x:'Ordeñarla varias veces al día',ok:0,why:'Estimular las mamas mantiene la producción.'}],
  exp:'Lo que hay que vigilar es la mastitis: calor, dolor, color oscuro o fiebre.',ref:['FOSSUM']}
 ]};

/* ---------------- Pelusa: gatita ---------------- */
const pelusa={id:'pelusa',name:'Pelusa',title:'una gatita de 12 semanas',line:'12 semanas · 1,4 kg',tag:'Pediátrica',
 video:'media/pelusa.mp4',poster:'media/pelusa.jpg',
 blurb:'Gatita de refugio de 12 semanas. La esterilización pediátrica es segura y rápida, pero el ayuno, el frío y la glucosa se manejan distinto.',
 learn:['Cuándo se puede esterilizar a una gatita','Ayuno corto','Volúmenes diminutos y diluciones','Hipotermia e hipoglucemia','Tejidos finos y frágiles','Recuperación y comida temprana'],
 gen:()=>Object.assign({w:B.rnd(1.2,1.6,1)},baseLabs(),{glu:B.rnd(85,120,0),hto:B.rnd(28,34,0)}),
 ficha:P=>dl([['Peso',N(P.w,1)+' kg'],['Edad','12 semanas'],['Vacunas','1.ª dosis'],['Labs',labs(P)]]),
 V0:{hr:220,sp:null,co:null,t:38.6,al:[]},
 S:[
 {id:'p-ficha',f:0,t:'info',q:'Tu paciente: Pelusa',ctx:'Llegó al refugio hace dos semanas. Está sana y activa.',
  html:s=>kv([['Felina, atigrada','Doméstica pelo corto'],['12 semanas','Edad'],[N(s.P.w,1)+' kg','Peso de hoy'],['Activa','Come bien']])},
 {id:'p-edad',f:0,t:'mc',q:'¿Se puede esterilizar a una gatita de 12 semanas?',
  opts:[{x:'Sí: la esterilización pediátrica, desde unas 8 semanas o alrededor de 1 kg, es segura y se recomienda en refugios',ok:1},{x:'No, hay que esperar al primer celo',ok:0,why:'Esperar no da beneficios y permite camadas no deseadas.'},{x:'Solo después del año',ok:0}],
  exp:'Las gatitas se recuperan muy rápido y la cirugía es corta. Las guías ASV la apoyan con protocolos adaptados.',ref:['ASV']},
 {id:'p-ayuno',f:0,t:'mc',q:'¿Qué ayuno indicás?',
  opts:[{x:'Comida hasta 1–2 horas antes (nunca más de 3–4 horas) y agua libre',ok:1},{x:'12 horas sin comida, como un adulto',ok:0,crit:1,why:'Una gatita en ayuno largo entra en hipoglucemia.'},{x:'Sin agua desde la noche anterior',ok:0,crit:1,why:'Deshidratación e hipoglucemia.'}],
  exp:'Las gatitas tienen poca reserva de glucógeno. AAHA 2020: menos de 8 semanas o de 2 kg, no más de 1 a 2 h sin comida y agua libre. ASV 2016: de 6 a 16 semanas, una comida pequeña de 2 a 4 h antes, nunca más de 4 h. Lo decide el veterinario responsable.',ref:['AAHA','ASV']},
 calc('p-dosis',1,P=>P.w,s=>`Calculá la premedicación para Pelusa (${N(s.P.w,1)} kg)`,'Respondé el volumen sin diluir. Fijate qué tan pequeño es.','Volúmenes así de pequeños son difíciles de medir con exactitud: por eso se diluyen o se usa una jeringa de insulina de 0,3 mL.'),
 {id:'p-diluir',f:1,t:'mc',q:'La dexmedetomidina te dio unos 0,04 mL. ¿Cómo medís eso bien?',
  opts:[{x:'Diluir (por ejemplo 1 en 10 con solución salina estéril) o usar una jeringa de insulina de 0,3 mL, y anotar la dilución',ok:1},{x:'Redondear a 0,1 mL',ok:0,crit:1,why:'Sería más del doble de la dosis.'},{x:'Calcularlo a ojo',ok:0,crit:1}],
  exp:'Si diluís, rotulá la jeringa con la nueva concentración: es una fuente clásica de errores.',ref:['VASG']},
 {id:'p-calor',f:2,t:'multi',q:'¿Qué hacés para que no se enfríe ni le baje la glucosa?',
  opts:[{x:'Superficie caliente desde la premedicación',ok:1},{x:'Rasurar lo justo y no empapar la piel con alcohol',ok:1},{x:'Fluidos tibios',ok:1},{x:'Medir la glucosa y darle comida apenas se recupere',ok:1},{x:'Bolsa de agua muy caliente directo sobre la piel',ok:0,crit:1,why:'Causa quemaduras: la paciente anestesiada no puede alejarse.'},{x:'Alargar la preparación para que quede perfecta',ok:0,why:'Más tiempo es más frío.'}],
  exp:'Las gatitas pierden calor rapidísimo. La hipotermia alarga la recuperación y empeora la hipoglucemia.',ref:['AAFP','AAHA']},
 {id:'p-tejido',f:4,t:'mc',q:'¿Qué cambia en la cirugía de una gatita?',
  opts:[{x:'El útero es muy fino y frágil: se busca con suavidad y se confirma siguiéndolo hasta el ovario y la bifurcación',ok:1},{x:'Hay que tirar fuerte porque el útero es elástico',ok:0,crit:1,why:'Los tejidos pediátricos se desgarran fácil.'},{x:'No hace falta revisar la pieza',ok:0,why:'Siempre se revisan dos ovarios completos.'}],
  exp:'Un cuerno tan fino se puede confundir con un vaso o un ligamento: no lo cortes sin seguirlo hasta el ovario.',ref:['ASV','FOSSUM']},
 {id:'p-hipogl',f:6,t:'mc',q:'Ya extubada, Pelusa está decaída y fría. Glucosa 52 mg/dL.',vit:{hr:150,sp:null,co:null,t:36.2,al:['t','hr']},
  opts:[{x:'Calor activo y glucosa: jarabe de glucosa en la encía si traga, o dextrosa IV según el protocolo, y comida apenas pueda',ok:1},{x:'Dejarla dormir hasta mañana',ok:0,crit:1,why:'La hipoglucemia puede causar convulsiones.'},{x:'Darle comida aunque no trague',ok:0,crit:1,why:'Puede aspirarla.'}],
  exp:'Por eso en pediátricas se da una pequeña comida en cuanto están despiertas y tragan.',ref:['ASV']},
 {id:'p-alta',f:7,t:'multi',q:'¿Qué indicaciones das al alta?',
  opts:[{x:'Juego tranquilo unos días',ok:1},{x:'Collar o body si se lame',ok:1},{x:'Revisar la herida todos los días',ok:1},{x:'Ayuno de 24 horas',ok:0,crit:1,why:'Una gatita necesita comer pronto.'}],
  exp:'Las gatitas se recuperan muy rápido; el riesgo es que jueguen demasiado o se laman.',ref:['ASV']}
 ]};

Object.assign(B.CASES,{canela,mora,nube,pelusa});
})();
