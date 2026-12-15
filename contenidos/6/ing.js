/* Pizarra Lumi · contenidos de 6° grado · Inglés
   Fuente: Diseño Curricular PBA (Inglés, segundo ciclo) y NAP Lenguas Extranjeras. */
LUMI.contenido(6,'ing',({R,pick,mix,mc})=>{
 const IRR=[['go','went'],['eat','ate'],['see','saw'],['have','had'],['buy','bought'],['swim','swam'],['write','wrote'],['come','came'],['make','made'],['take','took']];
 const REG=[['play','played'],['watch','watched'],['visit','visited'],['walk','walked'],['cook','cooked'],['clean','cleaned'],['study','studied'],['dance','danced']];
 return {
 habilidades:[
  ['6-ING-01','Past simple: was / were',['5-ING-03']],
  ['6-ING-02','Past simple: regular and irregular verbs',['5-ING-02','6-ING-01']],
  ['6-ING-03','Comparatives and superlatives',['5-ING-05']],
  ['6-ING-04','Future plans: going to',['5-ING-02']],
  ['6-ING-05','Countries, nationalities and jobs',['5-ING-01']],
  ['6-ING-06','Reading: stories and biographies',['5-ING-07']]],
 diag:['6-ING-01','6-ING-02','6-ING-03'],
 gen:{
  '6-ING-01':()=>{const s=pick([['I','was'],['He','was'],['She','was'],['It','was'],['We','were'],['You','were'],['They','were'],['My friends','were'],['The film','was']]),c=pick(['at home yesterday.','very tired last night.','at the beach last summer.','happy on my birthday.','in Bariloche last July.']),neg=Math.random()<.3;
   if(neg)return mc(`Complete: "${s[0]} ___ at school yesterday. (negativo)"`,s[1]==='was'?"wasn't":"weren't",[s[1]==='was'?"weren't":"wasn't","didn't","isn't"],['Para negar el pasado de to be: wasn\'t o weren\'t.','I, he, she, it: wasn\'t.','We, you, they: weren\'t.']);
   return mc(`Complete: "${s[0]} ___ ${c}"`,s[1],[s[1]==='was'?'were':'was','is','are'],['El pasado de to be es was o were.','Was: I, he, she, it.','Were: we, you, they.'])},
  '6-ING-02':()=>{const reg=Math.random()<.5,v=pick(reg?REG:IRR),s=pick(['I','She','We','My dad','They','Tom']),t=pick(['yesterday.','last weekend.','two days ago.','last summer.']);
   if(Math.random()<.25)return mc(`Complete: "${s} didn't ___ ${t}" (${v[0]})`,v[0],[v[1],v[0]+'s',v[0]+'ing'],['Después de didn\'t, el verbo va en su forma base.','Didn\'t ya marca el pasado.','No se agrega -ed.']);
   const wrong=reg?[v[0],v[0]+'s',v[0]+'ing']:[v[0]==='have'?'haved':v[0]+'ed',v[0],v[0]+'s'];return mc(`Complete: "${s} ___ ${t}" (${v[0]})`,v[1],wrong,['"Yesterday", "last…", "ago" indican pasado.',reg?'Los verbos regulares agregan -ed (study → studied).':`"${v[0]}" es irregular: su pasado no termina en -ed.`,'En pasado simple el verbo es igual para todas las personas.'])},
  '6-ING-03':()=>{const A=[['tall','taller','the tallest'],['big','bigger','the biggest'],['fast','faster','the fastest'],['small','smaller','the smallest'],['happy','happier','the happiest'],['beautiful','more beautiful','the most beautiful'],['expensive','more expensive','the most expensive'],['good','better','the best'],['bad','worse','the worst']];
   const a=pick(A),sup=Math.random()<.4;
   if(sup)return mc(`Complete: "The Aconcagua is ___ mountain in America." (high)`,'the highest',['higher','the most high','highest than'],['Superlativo: "the" + adjetivo + -est.','Se usa para comparar uno con todos.','High → the highest.']);
   return mc(`Complete: "A horse is ___ than a dog." (${a[0]})`.replace('A horse is ___ than a dog.',a[0]==='good'||a[0]==='bad'?'My new bike is ___ than my old bike.':a[0]==='small'?'A mouse is ___ than a cat.':a[0]==='happy'?'Today I am ___ than yesterday.':a[0]==='beautiful'?'This garden is ___ than that one.':a[0]==='expensive'?'A car is ___ than a bike.':'A horse is ___ than a dog.'),a[1],[a[2],a[1].startsWith('more ')?a[0]+'er':'more '+a[0],a[1].startsWith('more ')?'most '+a[0]:'more '+a[1]].filter((x,i,arr)=>x!==a[1]&&arr.indexOf(x)===i),['Comparativo: adjetivo + -er + than.','Adjetivos largos: more + adjetivo.','Good → better; bad → worse.'])},
  '6-ING-04':()=>{const s=pick([['I','am'],['She','is'],['He','is'],['We','are'],['They','are'],['My parents','are']]),p=pick(['visit my grandma','play football','watch a film','travel to Salta','have a party','study for the test']);
   if(Math.random()<.6)return mc(`Complete: "${s[0]} ___ going to ${p} tomorrow."`,s[1],['am','is','are'].filter(x=>x!==s[1]).concat(['be']),['Going to: am/is/are + going to + verbo.','I am, he/she is, we/they are.','Se usa para planes futuros.']);
   return mc(`"${s[0]} ${s[1]} going to ${p} tomorrow." ¿Cuándo pasa?`,'En el futuro (es un plan)',['Ahora mismo','Pasó ayer','Pasa todos los días'],['"Tomorrow" = mañana.','Going to habla de planes.','No es una rutina ni algo pasado.'])},
  '6-ING-05':()=>{const N=[['Argentina','Argentinian'],['Brazil','Brazilian'],['Chile','Chilean'],['Italy','Italian'],['Spain','Spanish'],['England','English'],['France','French'],['Japan','Japanese'],['Mexico','Mexican']],J=[['teacher','docente'],['doctor','médico/a'],['nurse','enfermero/a'],['farmer','granjero/a'],['firefighter','bombero/a'],['cook','cocinero/a'],['vet','veterinario/a'],['police officer','policía']];
   if(Math.random()<.5){const n=pick(N.slice(1));return mc(`Complete: "Messi is from Argentina. He is Argentinian. Pablo is from ${n[0]}. He is ___."`,n[1],mix(N.filter(x=>x!==n).map(x=>x[1])).slice(0,3),['La nacionalidad viene del nombre del país.','Muchas terminan en -ian, -ish o -ese.','Las nacionalidades en inglés van con mayúscula.'])}
   const j=pick(J);return mc(`What does a "${j[0]}" do? ¿Qué es en castellano?`,j[1],mix(J.filter(x=>x!==j).map(x=>x[1])).slice(0,3),['Pensá en dónde trabaja esa persona.','Algunas se parecen al castellano: doctor, vet.','Firefighter: fire = fuego.'])}},
 banco:{
  '6-ING-06':[
   {text:'Last summer, Lucía went to Bariloche with her family. They visited a chocolate factory and swam in a cold lake. On the last day, they saw a beautiful sunset from Cerro Otto.',q:'Where did Lucía go last summer?',o:['To Mendoza','To Bariloche','To the beach','To Buenos Aires'],a:1,h:['Buscá "went to".','Went es el pasado de go.','Leé la primera oración.']},
   {text:'Last summer, Lucía went to Bariloche with her family. They visited a chocolate factory and swam in a cold lake. On the last day, they saw a beautiful sunset from Cerro Otto.',q:'What did they visit?',o:['A museum','A chocolate factory','A zoo','A school'],a:1,h:['Buscá "visited".','Factory = fábrica.','Leé la segunda oración.']},
   {text:'Manuel Belgrano was born in Buenos Aires in 1770. He studied in Spain and was a lawyer. In 1812 he created the Argentinian flag, near the Paraná River.',q:'When did Belgrano create the flag?',o:['In 1770','In 1812','In 1816','In 1810'],a:1,h:['Buscá "created the flag".','Mirá el año de esa oración.','Created = creó.']},
   {text:'Manuel Belgrano was born in Buenos Aires in 1770. He studied in Spain and was a lawyer. In 1812 he created the Argentinian flag, near the Paraná River.',q:'What was Belgrano\'s job?',o:['A teacher','A lawyer','A doctor','A farmer'],a:1,h:['Buscá "was a".','Lawyer = abogado.','Leé la segunda oración.']},
   {text:'Yesterday was a terrible day for Max. He woke up late, he missed the bus and he forgot his homework. But in the afternoon, his team won the football match and he was very happy.',q:'How did Max feel in the afternoon?',o:['Sad','Angry','Very happy','Tired'],a:2,h:['Buscá "in the afternoon".','Fijate qué pasó con su equipo.','Leé el final del texto.']},
   {text:'My name is Ana and I\'m going to be a vet. I love animals and next year I\'m going to help at an animal shelter every Saturday.',q:'What is Ana going to do next year?',o:['Study English','Help at an animal shelter','Buy a dog','Travel'],a:1,h:['Buscá "next year".','Going to = plan.','Shelter = refugio.']}]},
 expl:{
  '6-ING-01':['El pasado de to be es was (I, he, she, it) y were (we, you, they).','I was at school. They were at the park.'],
  '6-ING-02':['Los verbos regulares agregan -ed en pasado (played). Los irregulares cambian (go → went). En negativas se usa didn\'t + verbo base.','I visited my aunt. She went to the cinema. We didn\'t play.'],
  '6-ING-03':['Comparativo: adjetivo + -er + than (taller than) o more + adjetivo. Superlativo: the + -est (the tallest) o the most.','A cat is smaller than a dog. The Nile is the longest river.'],
  '6-ING-04':['Going to sirve para planes: am/is/are + going to + verbo.','I am going to visit my grandma tomorrow.'],
  '6-ING-05':['Country → nationality: Argentina → Argentinian, Italy → Italian, Japan → Japanese. Jobs: teacher, doctor, vet…','She is from Brazil. She is Brazilian. She is a nurse.'],
  '6-ING-06':['Leé la pregunta, buscá la palabra clave en el texto y fijate el tiempo verbal.','"When…?" busca una fecha o un momento; "What did…?" una acción en pasado.']},
 chk:{}
}});
