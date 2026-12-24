/* Evidencia: de dónde sale cada tema clínico, en qué no coinciden las guías y qué falta que valide un veterinario.
   Solo lo que se leyó en la fuente; lo que no se pudo leer se dice. */
(()=>{
const B=window.B,{esc}=B;
const CONSULTA='24/12/2026',REVISION='24/12/2026';
Object.assign(B.REFS,{
 GASAS:{t:'Burneko M. (2026). Gasas olvidadas en perros y gatos: resumen del estudio de Seger y col. Clinician’s Brief.',u:'https://www.cliniciansbrief.com/article/veterinary-gossypiboma-prevention'},
 MERCK:{t:'Scully C.M. (2023). Síndrome de ovario remanente. Manual veterinario de Merck.',u:'https://www.merckvetmanual.com/reproductive-system/reproductive-diseases-of-the-female-small-animal/ovarian-remnant-syndrome-in-small-animals'},
 UMNA:{t:'Brown A. Guía de disección de perro y gato: pared abdominal. Universidad de Minnesota.',u:'https://open.lib.umn.edu/dogcatanatomylabguide/chapter/part-3-abdominal-wall/'},
 ACVS:{t:'American College of Veterinary Surgeons. Ovariohisterectomía: información para responsables.',u:'https://www.acvs.org/small-animal/ovariohysterectomy/'}
});
/* datos de cada fuente: autor, año, contexto, población, nivel de evidencia y qué parte se leyó */
const F={
 AAHA:['Grubb T., Sager J., Gaynor J.S. y col.','2020','Clínicas de animales de compañía','Perros y gatos','Panel de expertos; no gradúa cada recomendación','Las páginas de ayuno, protocolo y complicaciones'],
 AAFP:['Robertson S.A., Gogolski S.M., Pascoe P. y col.','2018','Anestesia de gatos en clínica; aplicable a gatos comunitarios','Gatos','Panel de expertos; no gradúa cada recomendación','Las partes citadas, en el texto original'],
 ACVAA:['Bailey K. y col.','2025','Monitoreo en anestesia y sedación','Perros y gatos','Evidencia donde existe y consenso de expertos; no gradúa','Las partes citadas, en el texto original'],
 ASV:['Griffin B. y col.','2016','Programas de esterilización','Perros y gatos','Evidencia publicada y opinión de expertos','Las partes citadas, en el texto original'],
 FLUID:['Pardo M., Spencer E., Odunayo A. y col.','2024','Fluidoterapia en clínica','Perros y gatos','Panel de expertos; aclara que las tasas en anestesia no tienen un estudio formal','La sección de anestesia'],
 VASG:['Thompson D.','2005, modificada en 2013','Página de un grupo de apoyo en anestesia','Perros y gatos','Opinión de expertos','La página citada'],
 ATI:['Ficha técnica del producto','Sin fecha anotada','Uso autorizado en Europa','Perros y gatos','Información regulatoria','Se conserva de la versión anterior; no se volvió a abrir'],
 FGS:['Evangelista M.C. y col.','2019','Dolor agudo, con imágenes tomadas en un hospital universitario','35 gatos con responsable y 20 sanos','Estudio observacional de validación','Las partes citadas, en el texto original'],
 WSAVA:['Monteiro B.P., Lascelles B.D.X., Murrell J. y col.','2022','Manejo del dolor en todo el mundo','Animales de compañía','Panel de expertos','Solo la ficha bibliográfica: falta leer el texto'],
 USASK:['Western College of Veterinary Medicine','Sin fecha','Laboratorio de cirugía para estudiantes','Gata','Material docente','La página del laboratorio 6'],
 UMN:['Universidad de Minnesota','Libro en línea, con cambios frecuentes','Guía para estudiantes con supervisión','Gata','Material docente; se presenta como una de muchas formas','La guía de ovariohisterectomía'],
 FLANK:['Martins y col.','2025','Esterilización por el flanco','Gata','Artículo de procedimiento','El artículo'],
 UMNA:['Brown A.','Sin fecha','Disección anatómica','Perro y gato','Material docente','El capítulo de pared abdominal'],
 FOSSUM:['Fossum T.W.','5.ª edición','Libro de cirugía','Perros y gatos','Libro de referencia','No se abrió: hay que comprobar cada dato con el libro'],
 GASAS:['Burneko M.','2026','Comentario de un estudio en hospitales de especialidad','18 perros y 3 gatos','Resumen de una serie de casos retrospectiva','El artículo'],
 MERCK:['Scully C.M.','2023, actualizada en 2026','Manual de referencia','Perras y gatas','Revisión de una especialista, con revisión de pares','La página citada'],
 ACVS:['American College of Veterinary Surgeons','Sin fecha','Información para responsables','Perras y gatas','Material de divulgación','La página citada'],
 VCA:['VCA Animal Hospitals','2025','Hoja para responsables','Gatos','Material de divulgación','Se conserva de la versión anterior; no se volvió a abrir']
};
const NOM={AAHA:'AAHA 2020: anestesia y monitoreo',AAFP:'AAFP 2018: anestesia felina',ACVAA:'ACVAA 2025: monitoreo anestésico',ASV:'ASV 2016: programas de esterilización',FLUID:'AAHA 2024: fluidoterapia',VASG:'VASG: agonistas α2 y mezcla DKT',ATI:'Ficha técnica europea del atipamezol',FGS:'Escala de muecas felina, 2019',WSAVA:'WSAVA 2022: dolor',USASK:'Universidad de Saskatchewan: laboratorio de esterilización',UMN:'Universidad de Minnesota: guía de esterilización',FLANK:'Clinician’s Brief 2025: abordaje por flanco',UMNA:'Universidad de Minnesota: pared abdominal',FOSSUM:'Fossum: cirugía en pequeños animales',GASAS:'Clinician’s Brief 2026: gasas olvidadas',MERCK:'Manual de Merck: ovario remanente',ACVS:'ACVS: información para responsables',VCA:'VCA 2025: cuidados después de la cirugía'};
/* cada tema: nombre, pantallas donde se usa y qué dice cada fuente */
const T={
 ayuno:['Ayuno',['e3','e4','u2'],[
  ['AAHA','Adulta sana: 4 a 6 horas sin comida y agua libre. Tiene filas aparte para diabéticas, las que regurgitan y las muy chicas.'],
  ['AAFP','3 a 4 horas, con una comida húmeda pequeña a criterio clínico. Agua hasta la premedicación. Dice que 6 a 12 horas no tiene evidencia.'],
  ['ASV','De 6 a 16 semanas: comida pequeña 2 a 4 horas antes, nunca más de 4. Con más de 16 semanas: al menos 4 horas; no hace falta pasar de 6.']]],
 dosis:['Dosis y reversión',['ajustes','repaso','e5'],[
  ['AAFP','Publica rangos según el uso y la combinación. Bradicardia con presión baja: atropina de 0,01 a 0,02 mg/kg; en su tabla de emergencia, 0,04.'],
  ['VASG','Mezcla DKT intramuscular: dexmedetomidina de 12,5 a 15 µg/kg, ketamina 5 mg/kg y butorfanol 0,2 mg/kg. Si hubo ketamina, espera de 30 a 45 minutos antes de revertir.'],
  ['ATI','En gatos, la mitad del volumen de dexmedetomidina.']]],
 anestesia:['Anestesia y monitorización',['u3','e8','roles','casos'],[
  ['ACVAA','Una persona dedicada. Frecuencia, presión, SpO₂ y CO₂ anotados cada 5 minutos; temperatura al menos cada 15. SpO₂ menor de 95 % se investiga.'],
  ['AAFP','Anestesiada, frecuencia normal de 100 a 180. Presión baja: sistólica menor de 90 o media menor de 60. Anota al menos cada 15 minutos, mejor cada 5.'],
  ['AAHA','CO₂ de 40 a 50, hasta 55, en plano quirúrgico; ventilar si pasa de 60. Presión baja: media menor de 60 a 70. Hipotermia: menos de 36,7 °C.'],
  ['FLUID','En gatas sanas, empezar con 3 a 5 mL/kg/h. En anestesias inyectables cortas, una paciente bien hidratada en general no los necesita.']]],
 cirugia:['Técnica quirúrgica',['e7','u6','u7','quirofano'],[
  ['USASK','Tres pinzas en el pedículo. El cuerpo uterino se liga por delante del cérvix; en gatas muchos no lo pinzan porque es frágil. Cuidar los uréteres.'],
  ['UMN','Incisión en el tercio más craneal entre el ombligo y el pubis. Lo que sostiene el cierre es la vaina del músculo.'],
  ['ASV','Sacar completos los dos ovarios. En línea media, el cierre incluye la fascia externa del recto. En flanco, incluye el transverso y los dos oblicuos.'],
  ['FLANK','Triángulo entre el trocánter mayor, el ala del ilion y el punto medio de la incisión. Acepta cortar o separar los músculos.'],
  ['UMNA','El oblicuo interno corre hacia la cabeza y el vientre; el transverso, de lado a lado. En la gata son muy finos.'],
  ['MERCK','Si queda tejido ovárico, el celo puede volver entre 7 días y 10 años después.'],
  ['FOSSUM','Varios textos anatómicos de la app lo citan como libro de referencia.']]],
 gasas:['Conteo de gasas',['e6','u4'],[
  ['GASAS','Contar antes de empezar y antes de cerrar. El conteo no es infalible. La esterilización fue la cirugía más frecuente entre los casos.']]],
 dolor:['Recuperación y dolor',['e9','u8'],[
  ['FGS','Más de 0,39 del total sugiere evaluar analgesia: acertó en 90,7 % de las imágenes con dolor y 86,6 % de las que no tenían. Se validó con imágenes, no en vivo.'],
  ['ACVAA','Las primeras 3 horas son las de más riesgo. La temperatura se mide cada 30 minutos en la recuperación.'],
  ['AAFP','Suele despertar en 15 a 30 minutos. Vigilar las primeras 3 horas.'],
  ['WSAVA','Citada para el uso de antiinflamatorios. Falta leer el texto completo.']]],
 alta:['Alta y cuidados en casa',['e10','e11'],[
  ['ACVAA','Dar el alta con temperatura normal, orientada, caminando, sin náuseas y sin dolor.'],
  ['ACVS','Unas dos semanas de reposo. Puede necesitar collar. No es específica para gatas.'],
  ['VCA','Hoja de cuidados para gatas después de una cirugía.']]]
};
/* donde no dicen lo mismo: se muestra cada una y qué hace la app, sin fabricar un promedio */
const DIF=[
 ['Horas de ayuno en una adulta sana',[['AAHA 2020','4 a 6 horas'],['AAFP 2018','3 a 4 horas, con comida húmeda pequeña'],['ASV 2016','Al menos 4; no hace falta pasar de 6']],'Muestra las tres en la etapa 4 y no elige una.'],
 ['Cuándo la temperatura es un problema',[['AAHA 2020','Menos de 36,7 °C es hipotermia'],['ACVAA 2025','Dar calor activo por debajo de 37,8 °C'],['AAFP 2018','Menos de 34 °C es grave']],'Usa 36,7 °C como límite y pide abrigo desde la premedicación.'],
 ['Presión media que pide actuar',[['AAFP 2018','Menos de 60 mmHg'],['ACVAA 2025','Menos de 60 a 65 mmHg'],['AAHA 2020','Menos de 60 a 70 mmHg']],'El simulador usa 60. Es el valor más bajo de los tres: conviene atender la tendencia antes.'],
 ['Cada cuánto se anota',[['ACVAA 2025','Cada 5 minutos lo principal'],['AAFP 2018','Al menos cada 15, mejor cada 5']],'Enseña a mirar la tendencia, con lecturas seguidas.'],
 ['Fluidos en una gata anestesiada',[['AAHA 2013','3 mL/kg/h'],['AAHA 2024','3 a 5 mL/kg/h para empezar']],'Empieza en 3, dentro del rango nuevo. Se cambia en Ajustes.'],
 ['Volumen de atipamezol',[['AAFP 2018','25 a 50 % del volumen de dexmedetomidina'],['Ficha europea','50 %'],['VASG','50 %; su autor llegó a usar el volumen completo']],'Calcula la mitad.'],
 ['Atropina con un sedante α2',[['AAFP 2018','No combinarlos'],['VASG','Es un tema discutido; si se usa, antes o junto con el α2']],'El simulador resta puntos si no hay frecuencia baja y presión baja a la vez. La decisión es del veterinario responsable.'],
 ['Dónde va la incisión en línea media',[['Universidad de Minnesota','Tercio más craneal entre el ombligo y el pubis'],['Lo que enseña la app','Tercio medio']],'Las fuentes que la app citaba para el tercio medio no se pudieron confirmar. Preguntale a tu docente cuál usan.'],
 ['Músculos del flanco',[['Clinician’s Brief 2025','Se pueden cortar o separar'],['ASV 2016','Cerrar siempre las tres capas']],'Practica la separación y avisa que no es la única forma.']
];
B.FICHAS=T;B.FUENTE=F;
const MAPA={};Object.entries(T).forEach(([k,[,v]])=>v.forEach(r=>MAPA[r]=k));
/* aviso fijo sobre toda pantalla con contenido clínico; vive fuera de #app para que no lo borre un redibujado */
B.pval=r=>{const e=B.$('#pval'),k=MAPA[r];e.hidden=!k;if(k)e.innerHTML=`<span>Contenido clínico <b>pendiente de validación veterinaria</b>.</span> <button data-open="guias:${k}">Ver fuentes</button>`};
const dl=l=>`<dl class="help">${l.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`;
B.routes.guias={title:'Evidencia y validación',parent:'biblioteca',render(m){const ab=B.takeTab();
 m.innerHTML=`<h1 class="pagehead">Evidencia y validación</h1><p class="sub">De dónde sale cada tema clínico y qué falta revisar. Ningún veterinario validó todavía este contenido: sirve para estudiar, no para decidir sobre una paciente real.</p>
 <h2 class="sec">Los temas y sus fuentes</h2>${Object.entries(T).map(([k,[n,v,r]])=>`<details class="wk" id="fi-${k}" ${k===ab?'open':''}><summary>${n} <span class="eti prac">Pendiente de validación</span></summary>
  ${dl([['Fecha de consulta',CONSULTA],['Revisión interna',`${REVISION}: se comparó con las fuentes que se pudieron leer. No es una revisión veterinaria.`],['Responsable de la validación clínica','Sin asignar'],['Dónde se usa',v.map(x=>`<a href="#${x}">${/^u\d/.test(x)?'Unidad '+x[1]:/^e\d/.test(x)?'Etapa '+x.slice(1):esc(B.routes[x].title)}</a>`).join(', ')]])}
  ${r.map(([f,t])=>{const s=F[f],q=B.REFS[f];return `<article class="ficha"><h3>${q.u?`<a href="${q.u}" target="_blank" rel="noopener">${NOM[f]}</a>`:NOM[f]}</h3><p>${t}</p><details><summary>Autor, año y nivel de evidencia</summary>${dl([['Autor',s[0]],['Año',s[1]],['Contexto',s[2]],['Población',s[3]],['Nivel de evidencia',s[4]],['Qué se leyó',s[5]]])}</details></article>`}).join('')}</details>`).join('')}
 <h2 class="sec">Donde las guías no coinciden</h2><p class="mute">No se promedian ni se mezclan. Manda el protocolo de tu facultad y el veterinario responsable.</p>
 <div class="difs">${DIF.map(([n,l,a])=>`<article class="ficha"><h3>${n}</h3><dl class="kvs">${l.map(([g,x])=>`<div><dt>${g}</dt><dd>${x}</dd></div>`).join('')}</dl><p><b>Qué hace la app:</b> ${a}</p></article>`).join('')}</div>
 <div class="acts"><button class="btn ghost" data-go="fuentes">Todas las fuentes y créditos</button><button class="btn ghost" data-go="ajustes">Poner el protocolo de tu facultad</button></div>`;
 if(ab)setTimeout(()=>B.$('#fi-'+ab)?.scrollIntoView({block:'start'}))}};
})();
