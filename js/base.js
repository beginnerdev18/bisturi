/* Fuentes, fotos e ilustraciones compartidas (vienen de la v0.1) */
(()=>{
const B=window.B;
const REFS={
ASV:{t:'Griffin B. et al. (2016). Guías de atención médica para programas de esterilización (Association of Shelter Veterinarians). JAVMA 249(2):165-188.',u:'https://www.aspcapro.org/sites/default/files/2023-04/asv_medical_care_guidelines_for_spay-neuter_programs.pdf'},
AAHA:{t:'AAHA (2020). Guías de anestesia y monitoreo para perros y gatos (incluye tabla de ayuno).',u:'https://www.aaha.org/resources/2020-aaha-anesthesia-and-monitoring-guidelines-for-dogs-and-cats/'},
AAFP:{t:'Robertson S. et al. (2018). AAFP Feline Anesthesia Guidelines. J Feline Med Surg 20:602-634.',u:'https://pmc.ncbi.nlm.nih.gov/articles/PMC10816483/'},
VASG:{t:'Veterinary Anesthesia & Analgesia Support Group: agonistas alfa-2 y protocolo DKT en gatos.',u:'https://www.vasg.org/alpha_2_agonists.htm'},
FLUID:{t:'AAHA (2024). Guías de fluidoterapia para perros y gatos (tasas en anestesia).',u:'https://www.aaha.org/resources/2024-aaha-fluid-therapy-guidelines-for-dogs-and-cats/'},
USASK:{t:'Western College of Veterinary Medicine, Univ. de Saskatchewan. Laboratorio de ovariohisterectomía felina (técnica de tres pinzas).',u:'https://wcvm.usask.ca/vsac205/Lab6/ovariohysterectomy.php'},
UMN:{t:'Universidad de Minnesota. Clinical Skills: ovariohisterectomía (guía para estudiantes).',u:'https://open.lib.umn.edu/clinicalskills/?p=553'},
CSU:{t:'Colorado State University. Spay-Neuter surgery notes.',u:'https://colostate.pressbooks.pub/app/uploads/sites/23/2020/06/Spay-Neuter-surgery-notes.pdf'},
FLANK:{t:'Clinician\u2019s Brief. Abordaje por flanco para esterilizar gatas.',u:'https://www.cliniciansbrief.com/article/feline-spay-procedure-flank'},
ACRS:{t:'Alley Cat Rescue. Guía de gatos comunitarios, cap. 14: técnica de flanco lateral izquierdo.',u:'https://www.saveacat.org/uploads/4/8/4/1/48413975/acrs_guide_to_managing_community_cats_-_ch._14_-_left_lateral_flank_spay_technique.pdf'},
FGS:{t:'Evangelista M.C. et al. (2019). Feline Grimace Scale: escala de dolor por expresión facial. Scientific Reports 9:19128.',u:'https://www.nature.com/articles/s41598-019-55693-8'},
WSAVA:{t:'Monteiro B.P. et al. (2022). Guías WSAVA para reconocer, evaluar y tratar el dolor. J Small Anim Pract 64:177-254.',u:'https://doi.org/10.1111/jsap.13566'},
FOSSUM:{t:'Fossum T.W. Cirugía en pequeños animales (5.ª ed.), capítulo de cirugía del aparato reproductor.',u:''},
ATI:{t:'Ficha técnica europea de atipamezol 5 mg/mL para perros y gatos: en gatos, mitad del volumen de dexmedetomidina 0,5 mg/mL.',u:''},
ACVAA:{t:'Bailey K. et al. (2025). Guías de monitoreo anestésico para perros y gatos del Colegio Americano de Anestesia Veterinaria. Vet Anaesth Analg.',u:'https://doi.org/10.1016/j.vaa.2025.03.015'},
TPR:{t:'ASPCApro. Temperatura, pulso y respiración normales de perros y gatos.',u:'https://www.aspcapro.org/sites/default/files/NormalTPRDogsCatsPoster.pdf'},
VCA:{t:'VCA (2025). Indicaciones para gatos después de una cirugía.',u:'https://vcahospitals.com/know-your-pet/post-operative-instructions-in-cats'},
VCAH:{t:'VCA (2025). Cuidado de la herida quirúrgica en gatos.',u:'https://vcahospitals.com/know-your-pet/care-of-surgical-incisions-in-cats'},
ASPCA:{t:'ASPCA. Hoja de cuidados después de la esterilización.',u:'https://www.aspca.org/sites/default/files/post-discharge-instructions-la.pdf'},
OSPCA:{t:'Ontario SPCA. Cuidados después de la cirugía.',u:'https://ontariospca.ca/postoperative-care/'},
PETMD:{t:'Kearley M. (2024). Cuidados de una gata esterilizada. PetMD.',u:'https://www.petmd.com/cat/general-health/spayed-cat-aftercare'},
FDA:{t:'FDA (2022). Analgésicos en mascotas: qué es seguro y qué no.',u:'https://www.fda.gov/animal-veterinary/animal-health-literacy/get-facts-about-pain-relievers-pets'},
CORNELL:{t:'Cornell (2024). Las cirugías simuladas mejoran la confianza de los estudiantes y los resultados en los animales.',u:'https://www.vet.cornell.edu/about-us/news/20240125/simulated-surgeries-boost-student-confidence-animal-outcomes'}
};
const PHOTOS={
gassed:{src:'img/Cat_gassed.jpg',cap:'Inducción con máscara. Foto: Bill Rhodes, CC BY 2.0, Wikimedia Commons.'},
herida:{src:'img/cicatriz.jpg',cap:'Herida de esterilización en una gata, días después. Foto: Bill Rhodes, CC BY 2.0, Wikimedia Commons.'},
intub:{src:'img/Intubated_Cat.jpg',cap:'Gata intubada para esterilización. Foto: Bill Rhodes, CC BY 2.0, Wikimedia Commons.'},
intub2:{src:'img/Intubated_cat_2.jpg',cap:'Paciente intubada y monitoreada. Foto: Bill Rhodes, CC BY 2.0, Wikimedia Commons.'},
pos:{src:'img/CatSurgery1.jpg',cap:'Paciente sujetada en la mesa antes de la cirugía. Foto: Roquex, CC0, Wikimedia Commons.'},
surg:{src:'img/CatSurgery.jpg',cap:'Cirugía de esterilización de gata con campo quirúrgico. Foto: Roquex, CC0, Wikimedia Commons.'},
surg2:{src:'img/CatSurgery2.jpg',cap:'Pinzas hemostáticas sobre el pedículo. Foto: Roquex, CC0, Wikimedia Commons.'},
surg3:{src:'img/CatSurgery3.jpg',cap:'Ligadura del pedículo. Foto: Roquex, CC0, Wikimedia Commons.'},
anat:{src:'img/Kastration-katze.jpg',cap:'Ovario y cuerno uterino exteriorizados, con números. Foto: Uwe Gille, CC BY-SA 3.0, Wikimedia Commons.'},
hook:{src:'img/Kastrierhaken.jpg',cap:'Gancho de ovariectomía (de Snook) con el cuerno uterino. Foto: Uwe Gille, CC BY-SA 4.0, Wikimedia Commons.'},
spay:{src:'img/Spay_1.jpg',cap:'Ovariohisterectomía en gata adulta: ovario, arteria uterina, cuerno y cuerpo uterino (y un quiste ovárico). Foto: Joel Mills, CC BY-SA 3.0, Wikimedia Commons.'}
};

/* ============ ILUSTRACIONES ============ */
// foto generada con IA; las zonas y las marcas se calculan sobre sus coordenadas
const tag=(x,y,t,x0,y0,e)=>`<path d="M${x+(e?4:-4)} ${y-4}L${x0} ${y0}" class="ld"/><text x="${x}" y="${y}" class="lm" ${e?'text-anchor="end"':''}>${t}</text>`;
const catVentral=(zones='',extra='')=>`<svg class="ph" viewBox="-46 -36 397 540" role="img" aria-label="Gata boca arriba, vista desde el vientre, con la cabeza arriba">
<image href="media/gata-ventral.jpg" x="-46" y="-42" width="397" height="702"/>
<path d="M150 200V404" class="ax"/><path d="M138 186L150 197L162 186M126 412Q150 400 174 412" class="mk"/><circle cx="150" cy="300" r="4" class="pt"/>
${tag(258,190,'xifoides',164,190)}${tag(258,300,'ombligo',156,300)}${tag(258,412,'pubis',178,410)}${extra}${zones}</svg>`;
const catLateral=(zones='',extra='')=>`<svg class="ph" viewBox="-104 34 688 350" role="img" aria-label="Gata acostada sobre su lado derecho: flanco izquierdo a la vista y cabeza a la izquierda">
<image href="media/gata-lateral.jpg" x="-110" y="24" width="700" height="396"/>
<path d="M262 92C268 130 262 186 236 236" class="ax"/><path d="M362 100C374 100 384 108 386 122" class="mk"/><circle cx="404" cy="174" r="5" class="pt"/>
${tag(236,64,'última costilla',262,90,1)}${tag(392,64,'cresta ilíaca',376,100)}${tag(470,226,'trocánter mayor',408,177)}${extra}${zones}</svg>`;
const KID=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s} 1)"><path d="M6 -44C-24 -46 -36 -20 -34 4C-32 30 -16 46 4 44C22 42 24 24 17 12C12 4 12 -4 17 -12C25 -26 24 -42 6 -44Z" fill="light-dark(#b06a5a,#8d4c40)" stroke="light-dark(#6f3227,#d79a8a)" stroke-width="1.6"/><path d="M-6 -34C-22 -28 -26 -10 -25 4" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-linecap="round"/></g>`;
const HORN='M110 172C112 226 158 254 200 282';
const tract=(zones='',hl='')=>`<svg viewBox="-30 0 466 380" role="img" aria-label="Esquema del aparato reproductor de la gata, vista desde el vientre, con la cabeza hacia arriba">
<path d="M203 8V352" stroke="light-dark(#6673b5,#7f8cd0)" stroke-width="9" stroke-linecap="round"/><path d="M217 8V352" stroke="light-dark(#cf4a40,#df6a5e)" stroke-width="8" stroke-linecap="round"/>
<g fill="none" stroke="light-dark(#cf4a40,#df6a5e)" stroke-width="3"><path d="M217 52H110"/><path d="M217 62H306"/><path d="M216 112C186 112 146 128 116 152"/><path d="M218 118C252 118 282 132 304 152"/></g>
<g fill="none" stroke="light-dark(#6673b5,#7f8cd0)" stroke-width="3"><path d="M203 122C176 122 146 138 118 160"/><path d="M203 74H304"/><path d="M302 158C286 140 276 112 280 76"/></g>
${KID(92,56,1)}${KID(328,66,-1)}
<g stroke="light-dark(#b79a55,#d8bf7c)" stroke-width="4" stroke-linecap="round"><path d="M102 148L60 74"/><path d="M318 148L360 84"/></g>
<path d="M110 172C112 226 158 254 210 288C262 254 308 226 310 172L292 172C286 214 252 238 210 262C168 238 134 214 128 172Z" fill="light-dark(#f3cfb0,#6b4a36)" fill-opacity=".55"/>
<g fill="none" stroke-linecap="round"><g stroke="light-dark(#a9544a,#7a352e)" stroke-width="15"><path d="${HORN}"/><path d="${HORN}" transform="translate(420 0) scale(-1 1)"/><path d="M210 284V326" stroke-width="20"/></g><g stroke="light-dark(#e9a59a,#d98d82)" stroke-width="12"><path d="${HORN}"/><path d="${HORN}" transform="translate(420 0) scale(-1 1)"/><path d="M210 284V326" stroke-width="17"/></g><path d="M112 184C118 224 156 248 196 274M308 184C302 224 264 248 224 274M206 290V320" stroke="#fff" stroke-opacity=".4" stroke-width="3"/></g>
<rect x="194" y="324" width="32" height="20" rx="9" fill="light-dark(#c0675b,#a9564b)" stroke="light-dark(#8a3d33,#e0a096)" stroke-width="1.6"/>
<g fill="light-dark(#efd59c,#cfae6c)" stroke="light-dark(#8f713a,#f1dca9)" stroke-width="1.8"><ellipse cx="108" cy="158" rx="16" ry="12"/><ellipse cx="312" cy="158" rx="16" ry="12"/></g><g fill="#fff" fill-opacity=".45"><circle cx="102" cy="154" r="3.4"/><circle cx="112" cy="160" r="2.6"/><circle cx="306" cy="160" r="2.8"/><circle cx="317" cy="154" r="3.2"/></g>
<g class="lm" style="font-size:14px"><text x="40" y="26" text-anchor="end">riñón</text><text x="40" y="40" text-anchor="end">derecho</text><text x="380" y="36">riñón</text><text x="380" y="50">izq.</text><text x="66" y="122" text-anchor="end">ligamento</text><text x="66" y="136" text-anchor="end">suspensorio</text><text x="84" y="164" text-anchor="end">ovario</text><text x="227" y="22">aorta</text><text x="194" y="22" text-anchor="end">vena cava</text><text x="342" y="126">vasos</text><text x="342" y="140">ováricos</text><text x="104" y="238" text-anchor="end">cuerno</text><text x="104" y="252" text-anchor="end">uterino</text><text x="318" y="226">ligamento</text><text x="318" y="240">ancho</text><text x="234" y="310">cuerpo uterino</text><text x="234" y="340">cérvix</text></g>
<g fill="none" stroke="var(--mute)" stroke-width="1"><path d="M330 126L282 128M314 228L284 226"/></g>${hl}${zones}</svg>`;
const T={ // instrumental: id -> [nombre, uso, svg]
bisturi:['Mango n.º 3 + hoja n.º 10','Incisión de piel y de la línea alba (incisión punzante).','<path d="M8 22 H70" stroke-width="7"/><path d="M70 22 L104 16 Q112 22 104 26 Z" fill="light-dark(#cfd8d8,#9fb0b0)"/>'],
adson:['Pinza de disección Adson-Brown','Sujetar tejido con poco trauma; tentar la línea alba.','<path d="M8 20 L110 14 M8 24 L110 30" stroke-width="3"/><path d="M8 20 L8 24"/>'],
metz:['Tijera Metzenbaum','Disección fina y cortar tejido delicado.','<circle cx="14" cy="14" r="7" fill="none"/><circle cx="14" cy="30" r="7" fill="none"/><path d="M21 16 L110 26 M21 28 L110 18" stroke-width="2.5"/>'],
mayo:['Tijera de Mayo','Ampliar la incisión de la línea alba y cortar suturas.','<circle cx="14" cy="13" r="8" fill="none"/><circle cx="14" cy="31" r="8" fill="none"/><path d="M22 15 L96 25 M22 29 L96 19" stroke-width="4"/>'],
snook:['Gancho de ovariectomía (Snook)','Localizar y extraer el cuerno uterino sin tocarlo con los dedos.','<path d="M8 22 H96 Q110 22 108 12 Q106 6 100 10" stroke-width="4" fill="none"/>'],
hemo:['Pinzas hemostáticas (mosquito, Kelly, Carmalt)','Pinzar el pedículo ovárico y el cuerpo uterino (técnica de 3 pinzas).','<circle cx="12" cy="14" r="6" fill="none"/><circle cx="12" cy="30" r="6" fill="none"/><path d="M18 16 L60 22 L110 21 M18 28 L60 22" stroke-width="3"/><path d="M40 18 l3 -3 m3 4 l3 -3 m3 4 l3 -3"/>'],
porta:['Portaagujas Mayo-Hegar','Sujetar la aguja para ligar y suturar.','<circle cx="12" cy="13" r="7" fill="none"/><circle cx="12" cy="31" r="7" fill="none"/><path d="M19 15 L80 21 L108 20 M19 29 L80 23 L108 24" stroke-width="4"/>'],
backhaus:['Pinzas de campo Backhaus','Fijar los paños de campo a la piel.','<circle cx="14" cy="22" r="7" fill="none"/><path d="M21 20 L70 14 Q92 12 92 26 M21 24 L70 30 Q92 32 92 18" stroke-width="3" fill="none"/>'],
gasas:['Compresas / gasas estériles','Secar y comprimir; se cuentan antes de cerrar.','<rect x="30" y="6" width="56" height="32" rx="3" fill="light-dark(#fff,#c9d4d4)"/><path d="M30 16 H86 M30 26 H86 M44 6 V38 M58 6 V38 M72 6 V38" stroke-width="1"/>'],
sutura:['Sutura absorbible sintética 3-0 y 4-0','Ligaduras (pedículos, cuerpo) y cierre por capas.','<path d="M20 30 Q30 6 44 20 T70 22 T100 14" fill="none" stroke-width="2"/><path d="M96 8 Q108 12 100 22" fill="none" stroke-width="3"/>'],
finochietto:['Separador de Finochietto','Separar costillas en cirugía de tórax. No va en una esterilización.','<path d="M10 8 V36 M10 8 H100 M100 8 V36" stroke-width="4" fill="none"/><path d="M30 8 V34 M80 8 V34" stroke-width="5"/>'],
liston:['Cizalla de hueso Liston','Cortar hueso en ortopedia. No va en una esterilización.','<path d="M8 16 L70 20 L106 14 M8 28 L70 24 L106 30" stroke-width="6"/>'],
cureta:['Cureta ósea','Raspar hueso o tejido en ortopedia y odontología.','<path d="M8 22 H92" stroke-width="5"/><circle cx="100" cy="22" r="7" fill="none" stroke-width="3"/>']
};
const toolSvg=id=>`<svg viewBox="0 0 120 44" fill="none" stroke="var(--ink)" stroke-linecap="round" aria-hidden="true">${T[id][2]}</svg>`;
Object.assign(B,{REFS,PHOTOS,catVentral,catLateral,tract,T,toolSvg});
})();
